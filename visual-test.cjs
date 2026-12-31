const fs=require('fs'),{chromium}=require('playwright-core'),{execFileSync}=require('child_process')
const dir='visual-review/',base=dir+'check',tag='check',ff=process.env.FFMPEG_BIN
fs.mkdirSync(dir,{recursive:true})
;(async()=>{
 const browser=await chromium.launch({executablePath:process.env.CHROME_BIN,channel:process.env.CHROME_BIN?undefined:'chrome',args:[...(process.env.METAL?['--use-angle=metal']:[]),'--ignore-gpu-blocklist','--enable-gpu','--disable-background-timer-throttling']})
 try{
 let page=await browser.newPage({viewport:{width:1920,height:1080}})
 page.on('pageerror',e=>console.error(e.message));page.on('console',e=>{if(e.type()==='error')console.log(e.text().slice(-650))})
 const code=require('esbuild').buildSync({loader:{'.jpg':'dataurl'},stdin:{resolveDir:process.cwd(),contents:fs.readFileSync('game.js','utf8').replace('if(r)requestAnimationFrame(frame)','').replace('requestAnimationFrame(frame)','').replace('requestAnimationFrame(frame)','')+`
 $('menu').hidden=true;$('hud').hidden=false;mode='play';level=0;reset()
 const shots=[[5.95,3.8,-.97,-.18],[11.14,5.32,1.03,-.21],[9,13.6,0,-.11],[16.4,19.86,-.51,.04],[4.8,9.25,-.57,-.22],[16.7,9.7,-.86,-.26],[6.6,13.75,-.99,-.12],[22.7,11.9,-2.72,-.08]]
 function draw(i,u,t){
  const [x,z,a,b]=shots[i]; p=pt(x+u*.32,z);yaw=a+u*.22;pitch=b
  frame(t)
 }
 window.bench=async()=>{r.info.autoReset=false;let dt=[],now=()=>new Promise(f=>requestAnimationFrame(f))
 for(let i=0;i<32;i++)draw(i%8,0,await now())
 let prev=await now();const start=performance.now()
 for(let i=0;i<720;i++){
  r.info.reset();draw(Math.floor(i/90),Math.sin(i/26),prev)
  const end=await now();dt.push(end-prev);prev=end
 }
 const gl=r.getContext()
 return {elapsed:performance.now()-start,gpu:gl.getParameter(gl.getExtension('WEBGL_debug_renderer_info').UNMASKED_RENDERER_WEBGL),size:[surface.width,surface.height],fps:+(720000/dt.reduce((a,b)=>a+b)).toFixed(2),p95:dt.sort((a,b)=>a-b)[684],p99:dt[712],max:dt[719],calls:r.info.render.calls,triangles:r.info.render.triangles}}
 let clock=performance.now()
 window.snapshot=(i,u)=>{mode='preview';const [x,z,a,b]=shots[i];cam.position.set(x+u*.35,1.54,z);cam.rotation.set(b,-a-u*.21,0,'YXZ');clock+=50;parents[0].animate(clock*.002,'cook',false);frame(clock);return surface.toDataURL('image/jpeg',.92).split(',')[1]}
 `},bundle:true,write:false}).outputFiles[0].text
 await page.route('https://visual.test/',r=>r.fulfill({contentType:'text/html',body:fs.readFileSync('shell.html','utf8').split('<script')[0]}))
 await page.goto('https://visual.test/');await page.addScriptTag({content:code})
 const stats=await page.evaluate(()=>bench());console.log(tag,stats);fs.writeFileSync(base+'.json',JSON.stringify(stats))
 for(let i=0;i<8;i++){
  const data=await page.evaluate(i=>snapshot(i,0),i)
  fs.writeFileSync(base+i+'.jpg',Buffer.from(data,'base64'))
 }
 if(!ff)return
 const run=(...args)=>execFileSync(ff,['-loglevel','error','-y',...args])
 run('-i',base+'%d.jpg','-vf','scale=416:234,tile=2x4','-frames:v','1',dir+tag+'.jpg')
 for(let i=0;i<60;i++){
  const data=await page.evaluate(i=>snapshot([0,1,3][Math.floor(i/20)],(i%20-10)/12),i)
  fs.writeFileSync(dir+'check-frame'+i+'.jpg',Buffer.from(data,'base64'))
 }
 run('-framerate','20','-i',dir+'check-frame%d.jpg','-vf','scale=1280:720','-pix_fmt','yuv420p','-c:v','libx264','-preset','veryfast',base+'.mp4')
 run('-i',base+'.mp4','-vf','fps=3,scale=240:135,tile=3x3','-frames:v','1',dir+tag+'-motion.jpg')
 for(let i=0;i<60;i++)fs.unlinkSync(dir+'check-frame'+i+'.jpg')
 }finally{await browser.close()}
})()
