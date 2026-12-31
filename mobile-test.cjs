const {chromium}=require('playwright-core')
const assert=require('node:assert/strict')
const fs=require('node:fs')
async function test(){
 const browser=await chromium.launch({executablePath:process.env.CHROME_BIN,channel:process.env.CHROME_BIN?undefined:'chrome',args:process.env.METAL?['--use-angle=metal','--ignore-gpu-blocklist','--enable-gpu']:['--enable-unsafe-swiftshader']})
 try{
 const page=await browser.newPage({viewport:{width:375,height:667},isMobile:true,hasTouch:true})
 // Keep the actual input and animation loop while omitting expensive 3D
 // rasterization for quick control checks on machines with a software GPU.
 if(process.env.QUICK)await page.addInitScript(()=>{
  for(const draw of ['drawElements','drawElementsInstanced','drawArrays','drawArraysInstanced'])
   WebGL2RenderingContext.prototype[draw]=()=>{}
 })
 const errors=[]
 page.on('pageerror',e=>errors.push(e.message))
 page.setDefaultTimeout(45000)
 const tap=id=>page.tap('#'+id)
 const visible=async ids=>{
  for(const id of ids.split(' ')){
   assert(await page.locator('#'+id).evaluate(el=>{
    const b=el.getBoundingClientRect()
    return b.width>=40&&b.height>=38&&b.left>=0&&b.right<=innerWidth+1&&b.top>=0&&b.bottom<=innerHeight+1&&el.contains(document.elementFromPoint(b.x+b.width/2,b.y+b.height/2))
   }),id+' is unreachable')
  }
 }
 // Use a stable origin for storage on browsers that disallow file navigation.
 const local='https://lantern.test/'
 if(!process.env.GAME_URL)await page.route(local,route=>route.fulfill({path:'index.html',contentType:'text/html; charset=utf-8'}))
 await page.goto(process.env.GAME_URL||local)
 await visible('start levels openSettings')
 await tap('openSettings')
 await visible('doneSettings defaults')
 await page.keyboard.press('Tab')
 assert.equal(await page.evaluate(()=>document.activeElement.id),'music')
 await page.keyboard.press('Shift+Tab')
 assert.equal(await page.evaluate(()=>document.activeElement.id),'doneSettings')
 assert(await page.locator('#menu').evaluate(menu=>menu.inert))
 await page.evaluate(()=>{
  for(const [id,v] of [['music',0],['sound',45],['response',130]]){
   const input=document.getElementById(id);input.value=v;input.dispatchEvent(new Event('input'))
  }
 })
 await tap('doneSettings')
 await page.reload()
 await tap('openSettings')
 assert.deepEqual(await page.evaluate(()=>Array.from(document.querySelectorAll('#preferences output'),o=>o.textContent)),['Muted','45%','130%'])
 await tap('defaults');await tap('doneSettings')
 await tap('levels');await tap('levels');await tap('start')
 await visible('stick tuse tsneak twhistle tplans map')
 assert(await page.evaluate(()=>document.querySelector('body>canvas').width>document.querySelector('body>canvas').height))
 await tap('tsneak');await page.waitForFunction(()=>document.querySelector('#tsneak').textContent==='Stand')
 await tap('twhistle');await tap('map');assert(await page.locator('#map.large').count());await tap('map')
 await tap('tplans');await tap('openSettings')
 await visible('doneSettings')
 await tap('fullscreen');await tap('doneSettings');await tap('start')
 if(process.env.GAME_URL){assert.deepEqual(errors,[]);console.log('Live mobile controls passed');return}
 const unsupported=await browser.newPage()
 await unsupported.addInitScript(()=>{
  const getContext=HTMLCanvasElement.prototype.getContext
  HTMLCanvasElement.prototype.getContext=function(type,...args){
   return type==='webgl2'?null:getContext.call(this,type,...args)
  }
 })
 await unsupported.route(local,route=>route.fulfill({path:'index.html',contentType:'text/html; charset=utf-8'}))
 await unsupported.goto(local)
 assert(await unsupported.locator('#retry').isVisible())
 assert(!await unsupported.locator('#menu').isVisible())
 await unsupported.close()
 await page.goto('about:blank')
 await page.setContent(fs.readFileSync('shell.html','utf8').split('<script')[0])
 const js=require('esbuild').buildSync({loader:{'.jpg':'dataurl'},stdin:{resolveDir:process.cwd(),contents:fs.readFileSync('game.js','utf8')+`
 window.windowReady=()=>sash.position.x>=2.26
 window.state=()=>[p.x,p.z,yaw,axisX,axisY,sprinting,mode]
 window.show=id=>{
  level=0;reset();prefs.enter();mode='play';$('menu').hidden=true;$('hud').hidden=false;parents.forEach(a=>a.wait=1000)
  if(id==='window'){p=pt(14.25,1.8);yaw=0;pitch=0;tick(.01);return}
  if(id==='drain'||id==='hatch')return openBoard(id,play)
  if(id==='situps')return beginChore('Dad',id)
  if(id==='move')return
  near=objects.find(o=>o.id===id);interact(0)
 }`},bundle:true,write:false}).outputFiles[0].text
 await page.addScriptTag({content:js})
 // Resize the emulated handset with native fullscreen off to exercise the rotated fallback.
 await page.evaluate(()=>{const box=document.getElementById('fullscreen');box.checked=false;box.dispatchEvent(new Event('change'))})
 const show=id=>page.evaluate(x=>window.show(x),id)
 await show('move')
 await page.waitForFunction(()=>document.body.classList.contains('rotated'))
 const cd=await page.context().newCDPSession(page)
 const touch=(type,...touchPoints)=>cd.send('Input.dispatchTouchEvent',{type,touchPoints})
 const b=await page.locator('#stick').boundingBox()
 const left={x:b.x+b.width/2,y:b.y+b.height/2,id:1},right={x:181,y:334,id:2}
 const before=await page.evaluate(()=>state())
 await touch('touchStart',left)
 await touch('touchStart',left,right)
 await touch('touchMove',{...left,x:left.x+76},{...right,y:390})
 await page.waitForFunction(([x,z,yaw])=>{const a=state();return a[5]&&a[2]!==yaw&&Math.hypot(a[0]-x,a[1]-z)>.04},before)
 await touch('touchCancel')
 await page.waitForFunction(()=>!state()[3]&&!state()[4]&&!state()[5])
 await show('window');await tap('tuse');await page.waitForSelector('#tclimb');await visible('tclimb tuse tsneak twhistle')
 await page.waitForFunction(()=>window.windowReady());await tap('tclimb');await page.waitForFunction(()=>state()[1]<-1)
 await show('situps');await tap('tuse');await page.waitForFunction(()=>document.querySelector('#danger').textContent.includes('1/20'))
 for(const [width,height] of [[320,568],[844,390],[568,320]]){
  await page.setViewportSize({width,height})
  await show('move');await visible('stick tuse tsneak twhistle tplans map')
  const small=await page.locator('#map').boundingBox()
  await tap('map')
  const large=await page.locator('#map').boundingBox()
  assert(large.width>small.width*2 && large.width<Math.min(width,height),'readable map')
  await tap('map')
  assert.deepEqual(await page.locator('#map').boundingBox(),small)
  await tap('tplans');await visible('start openSettings restart')
  await page.locator('#journal button').nth(2).tap()
  await tap('start')
  await page.waitForSelector('.pinned')
  if(process.env.SHOTS)await page.screenshot({path:'mobile-'+width+'.jpg'})
  await show('pc');await visible('pcclose security message runapp sleep')
  await tap('runapp');await tap('dino');await tap('pcback');await tap('security');await tap('pcinput');await tap('pcclose')
  await show('safe');await page.locator('#pad button').nth(9).tap()
  await show('toolbox');await visible('cclose cunlock');await tap('cclose')
  for(const id of ['drain','hatch']){await show(id);await page.locator('#board button').last().tap();await tap('leaveboard')}
  console.log(width,height,'passed')
 }
 assert.deepEqual(errors,[])
 }finally{await browser.close()}
}
test().catch(e=>{console.error(e);process.exitCode=1})
