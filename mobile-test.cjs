const {chromium}=require('playwright-core')
const assert=require('node:assert/strict')
const fs=require('node:fs')
const {pathToFileURL}=require('node:url')
async function test(){
 const browser=await chromium.launch({executablePath:process.env.CHROME_BIN,channel:process.env.CHROME_BIN?undefined:'chrome',args:['--enable-unsafe-swiftshader']})
 try{
 const page=await browser.newPage({viewport:{width:375,height:667},isMobile:true,hasTouch:true})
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
 await page.goto(process.env.GAME_URL||pathToFileURL(process.cwd()+'/index.html').href)
 await visible('start levels openSettings')
 await tap('openSettings')
 await visible('doneSettings defaults')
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
 await page.goto('about:blank')
 await page.setContent(fs.readFileSync('shell.html','utf8').split('<script')[0])
 const js=require('esbuild').buildSync({stdin:{resolveDir:process.cwd(),contents:fs.readFileSync('game.js','utf8')+`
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
 await show('window');await tap('tuse');await visible('tclimb tuse tsneak twhistle')
 await page.waitForFunction(()=>window.windowReady());await tap('tclimb');await page.waitForFunction(()=>state()[1]<-1)
 await show('situps');await tap('tuse');await page.waitForFunction(()=>document.querySelector('#danger').textContent.includes('1/20'))
 for(const [width,height] of [[320,568],[844,390],[568,320]]){
  await page.setViewportSize({width,height})
  await show('move');await visible('stick tuse tsneak twhistle tplans map')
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
