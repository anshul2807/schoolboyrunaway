const fs=require('fs')
;(async()=>{let b=await require('playwright-core').chromium.launch({executablePath:process.env.CHROME_BIN,channel:process.env.CHROME_BIN?undefined:'chrome',args:process.env.METAL?['--use-angle=metal','--ignore-gpu-blocklist','--enable-gpu']:['--enable-unsafe-swiftshader']})
try{let page=await b.newPage({viewport:{width:1080,height:650}})
page.setDefaultTimeout(45000)
page.on('pageerror',console.error)
if(!process.env.QUICK){
await page.route('https://lantern.test/',route=>route.fulfill({path:'index.html',contentType:'text/html; charset=utf-8'}))
await page.goto('https://lantern.test/');await page.waitForTimeout(400);await page.screenshot({path:'title.jpg'});await page.click('#start');await page.keyboard.press('c');await page.waitForTimeout(600);console.log(await page.locator('#info').innerText())
await page.screenshot({path:'play.jpg'})
}
await page.goto('about:blank')
await page.setContent(fs.readFileSync('shell.html','utf8').split('<script')[0])
let code=require('esbuild').buildSync({loader:{'.jpg':'dataurl'},stdin:{resolveDir:process.cwd(),contents:fs.readFileSync('game.js','utf8')+`
window.snap=(x,z,angle,pitch=-.13)=>{mode='preview';$('hud').hidden=true;$('menu').hidden=true;cam.position.set(x,1.6,z);cam.rotation.set(pitch,-angle,0,'YXZ')}
window.windowReady=()=>sash.position.x>=2.26
window.placeForMouse=()=>{
 reset();mode='play';level=0;keys={};parents.forEach(a=>a.wait=1000)
 p=pt(14.25,1.8);yaw=0;pitch=0;tick(.01)
}
window.preview=kind=>{
 reset();mode='play';level=0;keys={};$('menu').hidden=true;$('hud').hidden=false;parents.forEach(a=>a.wait=100)
 const o=objects.find(o=>kind=='bed'?o.id=='hide'&&!o.closet:kind=='wardrobe'?o.closet:o.id==kind)
 p=pt(o.x+(kind=='bed'?.85:0),o.z+(kind=='stairs'||kind=='ladder'?-.98:kind=='bed'?0:.95))
 yaw=Math.atan2(o.x-p.x,p.z-o.z);pitch=Math.atan2(o.y-1.52,dist(p,o));tick(.01);if(near!=o)throw Error('preview '+kind+' '+near?.id)
 interact(0)
 let count=kind=='stairs'?48:kind=='ladder'?31:38
 for(let i=0;i<count;i++)tick(.05)
 mode='preview'
}
window.test=()=>{
 function click(button){
  for(let type of ['mousedown','mouseup'])r.domElement.dispatchEvent(new MouseEvent(type,{button,bubbles:true,cancelable:true}))
 }
 function check(v,m){if(!v)throw Error(m)}
 level=0;mode='play';reset()
 let start=closest(p)
 function approach(o){
 let candidates=nodes.filter(n=>!blocked(n,.24)&&dist(n,o)<(o.id=='window'?2.6:1.64)&&(o.door||o.id=='window'&&n.z>0||room(n)==room(o)&&clear(n,o))).sort((a,b)=>dist(a,o)-dist(b,o))
 for(let q of candidates){
 p=pt(q.x,q.z);yaw=Math.atan2(o.x-p.x,p.z-o.z)
 pitch=Math.max(-1.25,Math.min(1.25,Math.atan2(o.y-(sneak?.96:1.52),dist(p,o))))
 tick(.001)
 if(near===o){check(route(start,q).at(-1)===q,'route '+o.id);return}
 }
 throw Error('unreachable '+o.id+' '+o.x+' '+o.z)
 }
 for(let o of objects)approach(o)
 const use=id=>{approach(objects.find(o=>o.id==id));click(0)}
 reset()
 sneak=true;parents.forEach(a=>a.wait=1000);for(let d of doors){
 let a=pt(d.x-d.a,d.z-(1-d.a)),b=pt(d.x+d.a,d.z+1-d.a)
 check(!clear(a,b),'sight');p={...a};yaw=Math.atan2(d.x-p.x,p.z-d.z);tick(.001);check(near===d.obj,'target '+d.x+','+d.z)
 if(d===pantry){click(0);check(!d.open,'locked');bag.add('Pantry key')}
 if(d.chained&&room(p)<=6){click(0);check(!d.open,'chained');d.chained=false}
 click(0);slide(.6);check(clear(a,b),'opened')
 keys.KeyW=true;for(let j=0;j<26;j++)tick(.05);keys.KeyW=false;check(dist(p,b)<.17,'walk '+d.x+','+d.z+' '+JSON.stringify(p))
 yaw+=pi;tick(.001);check(near===d.obj,'reverse '+d.x+' '+d.z);click(0);slide(.6);check(!clear(a,b),'close '+JSON.stringify([d.x,d.z,d.open,d.t,p,parents.map(({x,z})=>[x,z]),mode,hidden,studying,$('msg').textContent]))
 }
 reset();p=pt(14.25,1.8);yaw=0;tick(.01)
 for(let side of [-1,1]){
 check(near?.id=='window','window target '+near?.id);click(2);check(!climb,'closed window')
 click(0);for(let j=0;j<8;j++)tick(.05);click(2)
 for(let j=0;j<16;j++)tick(.05)
 check(side*p.z>1&&free(p),'climb '+JSON.stringify(p));yaw+=pi;tick(.01);click(0);for(let j=0;j<8;j++)tick(.05);check(!windowOpen,'close window')
 }
 // Route 1: Front gate (magnets -> toolbox colorlock -> drain -> drawer/note -> PC -> gate)
 mode='play';reset();parents.forEach(a=>a.wait=1000)
 use('drawer');check(drawerOpen,'drawer open');for(let j=0;j<15;j++)tick(.05);check(deskDrawer.position.z>.9,'drawer anim')
 use('drawer');check(clues.has('Desk clue'),'desk clue');use('drawer');check(!drawerOpen,'drawer close')
 colorCode=[1,2,0,3]
 use('magnets');use('toolbox');check(mode=='colorlock','colorlock open')
 const order=$('cclue').textContent
 $('cunlock').click()
 check(order.includes('Blue · Green · Red · Gold')&&$('cclue').textContent===order&&$('colorError').textContent,'magnet order preserved on retry')
 colorGuess=[...colorCode];$('cunlock').click();check(mode=='play'&&bag.has('Screwdriver'),'toolbox unlocked')
 use('drain');check(mode==='puzzle','drain puzzle')
 const tile=i=>$('board').children[i]
 for(let [i,mask] of [6,12,5,9,5,6,5,3,9].entries()){
  for(let n=0;n<4&&mode==='puzzle'&&+tile(i).dataset.mask!==mask;n++)tile(i).click()
 }
 check(bag.has('Gate key'),'gate key')
 use('note');check(nightOpen,'nightstand open');use('note');check(clues.has('PC pass: '+pcPass),'pc pass clue');use('note');check(!nightOpen,'nightstand close')
 use('pc');check(mode=='pc','pc open')
 $('runapp').click();onkeydown({code:'Space',repeat:false,preventDefault:()=>{}});dino.frame(.05);$('pcback').click()
 $('message').click();$('sendmsg').click();check(parents[1].reason==='Phone','fake text')
 $('pcback').click();$('security').click()
 alarm=5;$('pcinput').value=pcPass;$('pclogin').click();check(pcUnlocked,'pc login')
 for(let j=0;j<24;j++)tick(.05)
 check($('pcalarm').textContent.includes('4s'),'live alarm countdown')
 $('pcalarm').click();check(alarm===0&&$('pcalarm').disabled,'alarm disarmed via PC')
 alarm=.08;tick(.05);tick(.05)
 check($('pcalarm').disabled&&$('pcalarm').textContent.includes('Clear'),'expired alarm')
 $('pcgate').click();check(gateLatchOff&&mode=='play','gate latch disabled')
 check($('msg').textContent.includes('Gate ready'),'gate key already collected')
 use('gate');check(mode=='end'&&$('menu').classList.contains('victory'),'exit gate')

 // Route 2: Side fence (calendar -> safe keypad -> trunk -> fence)
 mode='play';reset();parents.forEach(a=>a.wait=1000)
 use('calendar');use('safe');check(mode=='lock','safe keypad open')
 for(let d of safeCode)digit(d);check(mode=='play'&&bag.has('Car key'),'safe unlocked')
 use('trunk');check(bag.has('Pliers'),'pliers');use('fence');check(mode=='end','exit fence')

 // Route 3: Pantry tunnel (fridge -> microwave -> dog -> crowbar + vase -> hatch)
 mode='play';reset();parents.forEach(a=>a.wait=1000)
 use('fridge');check(fridgeOpen,'fridge open');check(!free(pt(17.5,1.8)),'fridge door collision');for(let j=0;j<15;j++)tick(.05);check(fridgeDoor.rotation.y>.6,'fridge anim')
 use('fridge');check(bag.has('Frozen meat'),'meat')
 use('fridge');check(!fridgeOpen,'fridge close')
 use('microwave');check(microwaveTimer>0,'microwave started')
 for(let j=0;j<85;j++)tick(.05);check(microwaveDone,'microwave done')
 use('microwave');check(bag.has('Warm meat'),'warm meat')
 plans();$('journal').querySelectorAll('button')[2].click()
 check(journal.pinned(progress())==='Slip out through the kitchen window','get outside first')
 play();use('dog');check(dogFed&&journal.pinned(progress()).startsWith('Search the doghouse'),'dog fed, crowbar pending')
 use('dog');check(bag.has('Crowbar')&&journal.pinned(progress()).includes('vase'),'crowbar')
 use('vase');check(bag.has('Pantry key'),'pantry key')
 use('hatch');check(mode==='puzzle','hatch grid')
 for(let m=0;m<512;m++){
  let good=true
  for(let i=0;i<9;i++){
   let b=+tile(i).dataset.mask
   for(let j=0;j<9;j++)if(Math.abs(i%3-j%3)+Math.abs(Math.floor(i/3)-Math.floor(j/3))<=1)b^=(m>>j)&1
   if(!b)good=false
  }
  if(good){for(let j=0;j<9;j++)if((m>>j)&1)tile(j).click();break}
 }
 check(mode=='end','exit hatch')

 // Route 4: Roof escape (cabinet -> mug -> TV -> Dad sleeps -> kit -> ladder -> roof edge)
 mode='play';reset();parents.forEach(a=>a.wait=1000)
 use('cabinet');check(bag.has('Sleeping pills'),'pills')
 use('mug');check(mugDrugged,'mug drugged')
 use('tv');parents[1].wait=0;check(parents[1].reason=='TV','dad to TV')
 for(let j=0;j<240&&parents[1].asleep<=0;j++)tick(.05)
 check(parents[1].asleep>0,'dad asleep')
 use('kit');check(bag.has('Escape rope'),'escape rope')
 use('ladder');for(let j=0;j<120&&motion;j++)tick(.05);check(onRoof,'on roof')
 p=pt(9,14);tick(.01);click(0);check(mode=='end','exit roof')

 check($('record').querySelectorAll('.found').length===4,'four unique endings')
 mode='play';reset()
 keys={KeyW:true,ShiftRight:true};tick(.05)
 check($('info').textContent.includes('Running'),'right Shift')
 sneak=true;tick(.05);check($('info').textContent.includes('Sneaking'),'sneak overrides sprint')
 keys={};reset()
 p=pt(3.48,1.53);sneak=true;tick(.01)
 check(!near,'drawer cannot be used while facing wall')
 approach(objects.find(o=>o.id==='drawer'));check(highlighted?.m===near.m,'drawer highlighted')
 use('study');click(0);check(!studying&&!$('msg').textContent,'no stale study message')
 reset();openPC();pcUnlocked=true;$('pcgate').click()
 check($('msg').textContent.includes('need the key'),'key still needed')
 // Parent & Dog AI checks (Normal mode)
 level=1;mode='play';reset();parents.forEach(a=>a.wait=1000)
 parents[0].task='Cooking';parents[0].taskTimer=6
 use('bell');check(parents[0].reason=='Doorbell'&&parents[0].taskTimer==0,'mom interrupts task for doorbell')
 reset();hidden=true;windowOpen=true;parents[0].wait=0;parents[0].x=13;parents[0].z=2
 tick(.05);check(!windowOpen&&parents[0].reason=='Open window','mom closes open window')
 reset();hidden=true;power=false;parents[1].wait=0;tick(.05);check(parents[1].reason=='Restore power','dad notices power out')
 reset();hidden=true;bag.add('Pantry key');parents[0].x=13;parents[0].z=13;parents[0].wait=1000
 toggle(pantry,true);slide(.6);p=pt(9.2,12.5);yaw=Math.atan2(pantry.x-p.x,pantry.z-p.z);hidden=false;tick(.01)
 click(0);check(pantry.locked&&parents[0].lockedIn>0,'mom locked in pantry')
 reset();sneak=true;p=pt(-1.8,-2.0);tick(.05);check(dogState=='bark','dog barks when sneaking too close')
 // Verify Escape shrinks enlarged map without pausing
 $('map').classList.add('large');press('Escape');check(!$('map').classList.contains('large')&&mode=='play','esc closes large map')
 // Verify Mom cooks/waters and Dad watches TV/uses toilet
 reset();hidden=true;let tasks=[new Set(),new Set()]
 for(let i=0;i<3400;i++){slide(.05);parents.forEach((a,j)=>{parent(a,.05);if(a.task)tasks[j].add(a.task)})}
 check(tasks[0].has('Cooking')&&tasks[0].has('Watering flowers'),'mom tasks '+[...tasks[0]])
 check(tasks[1].has('Watching TV')&&tasks[1].has('Bathroom')&&tasks[1].has('Washing hands'),'dad tasks '+[...tasks[1]])
 level=0
function finishMove(){
 check(motion,'expected motion')
 let ys=[]
 for(let j=0;j<120&&motion;j++){tick(.05);ys.push(cam.position.y)}
 check(!motion&&ys.length>16,'duration')
 return ys
 }
 for(let id of ['ladder','stairs']){
 mode='play';reset();use(id);let heights=finishMove()
 check(onRoof&&heights.at(-1)>4.8,'ascend '+id);click(0);finishMove();check(!onRoof&&free(p),'descend '+id)
 }
 for(let o of objects.filter(o=>o.id=='hide')){
 reset();approach(o);let at={...p};press('KeyE');check(!motion,'keyboard disabled')
 click(0);let heights=finishMove()
 check(hidden&&hidingSpot==o&&heights.at(-1)<(o.closet?1.5:.31),'enter hide')
 click(0);finishMove();check(!hidden&&dist(p,at)<.01&&free(p),'exit hide');check(!contextMessage,'cover message cleared')
 }
 reset();hidden=true;let visits=[new Set(),new Set()]
 for(let i=0;i<3400;i++){slide(.05);parents.forEach((a,j)=>{parent(a,.05);visits[j].add(room(a));check(!blocked(a,.18),'clip')})}
 check(visits[0].size>=3&&visits[1].size>=3,'patrol '+visits.map(v=>[...v]))
 for(let z of [-2,17])for(let x of [-3,17])check(route(pt(-2,17),pt(x,z)).length>1,'yard')
 reset();parents.forEach(a=>a.wait=1000);sneak=true;p=pt(9,-3)
 for(let [x,z] of [[-.58,-3],[-.58,18],[17,18],[17,16.6],[19,13],[22.6,12.4],[22.6,-1],[9,-1]]){
 let goal=pt(x,z),limit=600
 while(dist(p,goal)>.09&&--limit){yaw=Math.atan2(x-p.x,p.z-z);keys.KeyW=true;tick(.05);check(room(p)>6,'entered house')}
 check(limit>0,'yard blocked '+JSON.stringify(p))
 }
 keys={};level=1;reset();mode='play'
 const mom=parents[0],dad=parents[1]
 use('washer');check(washer>0&&mom.reason!=='Laundry','delayed washer '+washer+' '+mode+' '+near?.id+' '+mom.reason+' '+studying+' '+$('msg').textContent+' '+JSON.stringify([hidden,onRoof,climb,motion]))
 studying=true;for(let j=0;j<185;j++)tick(.05)
 check(mom.reason==='Laundry','laundry trip '+mom.reason)
 reset();hidden=true;Object.assign(dad,pt(9.7,8.5));bathChanged=bathroom.open=true
 startRoutine(dad);parent(dad,.05);check(dad.reason==='Homework','disturbed bathroom')
 reset();distract(dad,center(1),'Phone');time+=9;distract(dad,center(1),'Phone');check(dad.reason==='Homework','repeat text')
 reset();openPC();pcUnlocked=true;$('sleep').click();check(pcAsleep&&!pcUnlocked&&mode==='play','sleep')
 openPC();check(!pcAsleep,'wake');Object.assign(mom,p);tick(.03);check(chore&&mode==='play'&&$('pc').hidden,'caught while gaming')
 // A catch before the beep returns exactly one raw item. A catch after
 // the beep leaves one warm pickup. Neither state creates a fridge refill.
 for(const elapsed of [0,1.5,3.95,4.1]){
  reset();level=0;mode='play'
  use('fridge');use('fridge');use('fridge');use('microwave')
  for(let t=0;t<elapsed-.00001;t+=.05)tick(.05)
  level=1;Object.assign(mom,p);parent(mom,.01)
  check(chore&&!meatMesh.visible&&!microwaveTimer,'caught with cycle at '+elapsed)
  check(bag.has('Frozen meat')===(elapsed<4)&&microwaveDone===(elapsed>=4),'meat conserved at '+elapsed)
  finishChore();studying=false;level=0
  if(elapsed<4){use('microwave');for(let j=0;j<84;j++)tick(.05)}
  use('microwave')
  check(bag.has('Warm meat')&&!bag.has('Frozen meat')&&!microwaveDone,'recovery at '+elapsed)
 }
 level=1;reset();studying=true;fridgeOpen=true
 for(let i=0;i<4;i++)tick(.05)
 check(fridgeOpen&&mom.reason==='Fridge','Mom warns before closing')
 for(let i=0;i<120&&fridgeOpen;i++)tick(.05)
 check(!fridgeOpen,'Mom reaches the fridge')
 reset();const pool=new Map()
 for(let i=0;i<64;i++){
  level=i%2+1
  const plan=searchPlan(mom)
  check(level===1?plan.length<=3:plan.length>=6,'search length')
  for(let s of plan)pool.set(s.label,s)
 }
 for(let name of ['Wardrobe','Under bed','Bathroom','Backyard','Terrace'])check(pool.has(name),'missing '+name)
 level=1
 for(let name of ['Wardrobe','Under bed']){
  reset();hidden=true;hidingSpot=pool.get(name).hide
  mom.search=[pool.get(name)];nextStop(mom)
  for(let i=0;i<640&&hidden;i++){slide(.05);parent(mom,.05)}
  check(chore,'missed '+name+' '+mom.x+' '+mom.z)
 }
 reset();onRoof=true;p=pt(15,2);dad.search=[pool.get('Terrace')];nextStop(dad)
 for(let i=0;i<800&&onRoof;i++){slide(.05);parent(dad,.05)}
 check(chore&&!onRoof,'terrace capture '+dad.x+' '+dad.z+' '+dad.reason)
 reset();hidden=true;mom.search=[pool.get('Terrace'),pool.get('Bathroom')];nextStop(mom)
 let reachedRoof=false,reachedBathroom=false
 for(let i=0;i<1300&&mom.search;i++){
  slide(.05);parent(mom,.05)
  if(mom.g.position.y>3.5)reachedRoof=true
  if(mom.task==='Inspecting'&&room(mom)===4)reachedBathroom=true
 }
 check(reachedRoof&&reachedBathroom&&!mom.search,'terrace descent '+JSON.stringify([mom.x,mom.z,mom.reason,mom.task,reachedRoof,reachedBathroom,mom.roof,mom.searchTime]))
 // Verify search timeout causes parent to forget and return to default job
 reset();hidden=true;beginSearch(mom);mom.search=[pool.get('Bathroom')];check(mom.forgetTimer===30,'forget timer set')
 for(let i=0;i<600&&mom.search;i++){slide(.05);parent(mom,.05)}
 check(mom.forgetTimer===0&&(!mom.search||mom.reason==='Returning home'),'mom forgot search')
 for(let i=0;i<800&&mom.task!=='Cooking';i++){slide(.05);parent(mom,.05)}
 check(mom.task==='Cooking','mom returned to cooking')
 // Verify 2-second departure cue announcement
 reset();hidden=true;mom.routineCD=.1;mom.task='Cooking';mom.taskTimer=6
 parent(mom,.2);check(mom.announceCD>0&&mom.announceKind==='Watering flowers','2s departure cue')
 // Schedules, chase, search, parent independence and catch consequences.
 reset()
 const delays=Array.from({length:100},homeDelay)
 check(delays.every(n=>n>=60&&n<=120)&&new Set(delays).size>90,'random routine intervals')
 for(const a of parents){
  reset();studying=true
  const other=parents.find(b=>b!==a)
  const delay=a.routineCD
  for(let i=0;i<Math.floor((delay-.1)/.05);i++)parent(a,.05)
  check(a.announceCD>0&&!a.goal,'premature departure '+a.name)
  for(let i=0;i<6;i++)parent(a,.05)
  check(a.goal&&a.nextTask==='Homework'&&a.routineCD>59&&a.routineCD<=120,'scheduled departure '+a.name)
  reset();Object.assign(a,pt(9,5));a.angle=0;p=pt(9,8)
  parent(a,.01)
  check(a.alert===1&&a.reason==='Chasing'&&!other.search&&!other.goal,'instant solo chase '+a.name)
  p=pt(4,2);parent(a,.05)
  check(a.search&&dist(a.goal,pt(9,8))<.01&&!other.search,'last known position')
  a.search=[pool.get('Bathroom'),pool.get('Under bed'),pool.get('Wardrobe')]
  hidden=true
  for(let i=1;i<599;i++){slide(.05);parent(a,.05)}
  check(a.search&&a.forgetTimer>0&&a.forgetTimer<.06,'still searching at 29.95s')
  parent(a,.05)
  check(!a.search&&a.returning&&!a.alert,'30s deadline')
  reset();hidden=true;Object.assign(a,pt(2.32,2.3))
  startRoutine(a,'Homework');parent(a,.01)
  check(a.search&&other.search,'empty desk calls partner '+a.name)
  reset();studying=true;Object.assign(a,pt(2.32,2.3))
  startRoutine(a,'Homework');parent(a,.01)
  check(!a.search&&!other.search&&a.returning,'studying prevents call')
 }
 reset();bag.add('Gate key');beginChore('Mom','laps')
 for(let lap=0;lap<3;lap++)for(const q of circuitPoints){
  let budget=200
  while(dist(p,q)>.13&&chore&&--budget){
   yaw=Math.atan2(q.x-p.x,p.z-q.z);keys.KeyW=true;tick(.05)
   check(room(p)>6||studying,'indoor shortcut')
  }
  check(budget,'blocked lap '+JSON.stringify([q,p]))
 }
 check(!chore&&studying&&bag.has('Gate key'),'three laps completed')
 beginChore('Dad','leaves');click(0);check(!chore.count,'distant pickup')
 for(const pile of piles){p=pt(pile.x,pile.z);tick(.05);click(0)}
 check(!chore&&studying&&!piles.some(x=>x.group.visible),'cleaned lawn')
 beginChore('Mom','situps')
 for(let i=0;i<20;i++){
  click(0);click(0)
  for(let j=0;j<22;j++)tick(.05)
  if(i<19)check(chore.count===i+1,'sit-up count')
 }
 check(!chore&&studying,'20 sit-ups')
 reset();attempts=1;Object.assign(dad,p);tick(.05)
 check(mode==='end'&&!chore,'no final chore')
 mode='play';reset();level=0
 // Open chained front door can be closed cleanly from inside without stale chained message.
 const frontDoor=doors.find(d=>d.z===15)
 toggle(frontDoor,true,true);slide(.6);p=pt(9,13.9);yaw=Math.atan2(frontDoor.x-p.x,p.z-frontDoor.z);tick(.01)
 click(0);slide(.6);check(!frontDoor.open,'close open chained front door')
 // Microwave pauses if house power is cut mid-cycle and resumes once power returns.
 bag.add('Frozen meat');use('microwave');check(microwaveTimer>0,'microwave active')
 power=false;for(let i=0;i<100;i++)tick(.05);check(microwaveTimer>0&&!microwaveDone,'microwave paused without power')
 power=true;for(let i=0;i<100;i++)tick(.05);check(microwaveDone&&microwaveTimer===0,'microwave resumes when power restored')
 // Parents cannot see through walls or closed doors.
 level=1;reset();p=pt(3.75,2.5);Object.assign(mom,pt(3.75,7.5));mom.angle=pi;sense(mom,.05);check(!mom.alert,'wall blocks sight')
 p=pt(6.5,3.5);Object.assign(dad,pt(8.5,3.5));dad.angle=-pi/2;sense(dad,.05);check(!dad.alert,'closed door blocks sight')
 // All three punishments can be assigned randomly.
 const choreKinds=new Set()
 for(let i=0;i<36&&choreKinds.size<3;i++){beginChore('Mom');choreKinds.add(chore.kind);clearChore()}
 check(choreKinds.size===3,'all three punishments '+[...choreKinds])
 keys={};reset();return [objects.length,doors.length,'passed']
}`},bundle:true,write:false}).outputFiles[0].text
// The quick path steps the simulation directly, without a concurrent rendering loop.
if(process.env.QUICK)await page.evaluate(()=>{window.requestAnimationFrame=()=>0})
await page.addScriptTag({content:code})
if(!process.env.QUICK){
await page.click('#start')
await page.evaluate(()=>window.placeForMouse())
console.log('Pointer locked:',await page.evaluate(()=>!!document.pointerLockElement))
await page.keyboard.press('e')
await page.waitForFunction(()=>document.querySelector('#hint').textContent.includes('Open kitchen window'))
await page.mouse.down();await page.mouse.up()
await page.waitForFunction(()=>document.querySelector('#hint').textContent.includes('Right-click'))
await page.waitForFunction(()=>window.windowReady())
await page.mouse.down({button:'right'});await page.mouse.up({button:'right'})
await page.waitForFunction(()=>document.querySelector('#info').textContent.includes('Backyard'))
console.log('Left and right click passed')
await page.evaluate(()=>document.exitPointerLock())
await page.waitForTimeout(200)
}
let results=await page.evaluate(()=>{try{return window.test()}catch(e){return e.message}})
console.log(results)
if(process.env.QUICK){if(typeof results==='string')process.exitCode=1;return}
for(let name of ['stairs','bed','wardrobe','ladder']){
 await page.evaluate(n=>window.preview(n),name);await page.waitForTimeout(220);await page.screenshot({path:name+'.jpg'})
}
for(let [name,...args] of [['kitchen',13.7,3.45,.1],['yard',13,-4.6,Math.PI-.2,.04],['lounge',6.5,13.85,-.72],['front',10,20.3,-.17,.12]]){
 await page.evaluate(a=>window.snap(...a),args);await page.waitForTimeout(300);await page.screenshot({path:name+'.jpg'})
}
if(typeof results=='string')process.exitCode=1
}finally{await b.close()}})()
