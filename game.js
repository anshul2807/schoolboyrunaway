import {surroundings} from './environment.js'
import {cameraPass} from './camera.js'
import {lightHouse} from './lighting.js'
import {preferences} from './preferences.js'
import {runner,circuit} from './desktop.js'
import {ascent,hideTrack,hidingPose} from './motion.js'
import {world,room,names,centers} from './world.js'
import {person,fpArms,finish,shadow,watchdog} from './decor.js'
import {escapeJournal,deskNote} from './journal.js'
import * as T from 'three'
const mobile=matchMedia('(pointer: coarse)').matches||navigator.maxTouchPoints>0
document.body.classList.toggle('mobile',mobile)
const $=id=>document.getElementById(id),s=new T.Scene(),cam=new T.PerspectiveCamera(69,1,.04,65),pi=Math.PI
const surface=document.createElement('canvas')
let lastRenderMode=''
let r
try{
 r=new T.WebGLRenderer({canvas:surface,antialias:false})
 document.body.append(surface)
}catch(error){
 console.warn('Unable to start WebGL 2',error)
 $('menu').hidden=true
 $('graphicsError').hidden=false
 $('retry').onclick=()=>location.reload()
 $('retry').focus()
}
const prefs=preferences($,mobile)
onresize=()=>{
 lastRenderMode=''
 const [w,h]=prefs.viewport()
 cam.aspect=w/h;cam.fov=mobile&&cam.aspect<1?86:69;cam.updateProjectionMatrix()
 if(!r)return
 r.setPixelRatio(Math.min(devicePixelRatio,mobile?1:1.5));r.setSize(w,h)
}
onresize()
const cube=new T.BoxGeometry(),sphere=new T.SphereGeometry(1,12,9),wood=0x743d2f,oak=0xc58450,linen=0xffdda7,ink=0x202543,red=0xb94c42,teal=0x267676,gold=0xffb543
const batch=new Map(),objects=[],lights=[],walls=[],parents=[],doors=[],bulbs=[]
function shape(g,c,x,y,z,w,h,d,p=s,a=0){
 let m=new T.Mesh(g,typeof c=='number'?new T.MeshStandardMaterial({color:c}):c)
 m.position.set(x,y,z);m.scale.set(w,h,d);m.rotation.z=a
 if(p==s&&typeof c=='number'){if(!batch.has(g))batch.set(g,[]);batch.get(g).push(m)}else p.add(m)
 return m
}
const box=(...a)=>shape(cube,...a),ball=(...a)=>shape(sphere,...a),lit=c=>new T.MeshBasicMaterial({color:c}),glow=lit(0xffd583)
const pt=(x,z)=>({x,z}),center=i=>pt(...centers[i]),dist=(a,b)=>Math.hypot(a.x-b.x,a.z-b.z)
function wall(x,z,w,d,c){
 walls.push({x,z,w:w/2,d:d/2})
 box(c,x,1.6,z,w,3.2,d)
 box(0x81523d,x,.52,z,w+.017,1,d+.017)
 let count=Math.floor(Math.max(w,d)/.27)
 for(let i=1;i<count;i++){
 let off=i/count-.5

 let trim=box(0x593927,x,.5,z,w>d?.012:w+.022,.94,w>d?d+.022:.012)
 trim.position.set(x+(w>d?w*off:0),.51,z+(w>d?0:d*off))
 }
 for(let y of [.09,1,3.1])box(linen,x,y,z,w+.03,y==1?.055:.15,d+.03)
}
function add(id,label,x,z,y=1.4,type=0){
 let hide=id=='door'||id=='light'
 let mat=hide?new T.MeshBasicMaterial({transparent:true,opacity:0,depthWrite:false}):lit([gold,0x72ffcf,0xff7966][type])
 let m=shape(new T.OctahedronGeometry(),mat,x,y,z,.033,.056,.033)
 objects.push({id,label,x,z,y,type,m})
}
function chest(x,z,f=1,h=1){
 walls.push({x,z,w:.74,d:.4,low:h<1.4})
 box(wood,x,h/2,z,1.48,h,.8)
 for(let k of [-1,1]){
 box(oak,x+k*.36,h*.5,z+f*.4,.68,h*.91,.04);ball(gold,x+k*.11,h*.56,z+f*.46,.055,.055,.055)}
 box(wood,x,h,z,1.58,.065,.87)
}
function plant(x,z){
 box(red,x,1.17,z,.33,.3,.33)
 for(let i=-2;i<=2;i++)ball(i%2?0x437441:0x779247,x+i*.117,1.52,z+Math.cos(i)*.15,.105,.336,.09,s,-i*.49)
}
function makeDoor(x,z,a){
 let g=new T.Group();s.add(g);g.rotation.y=-pi*a/2
 box(wood,0,1.2,0,1.57,2.38,.054,g)
 for(let side of [-1,1]){
 for(let y of [.63,1.75])for(let u of [-.35,.35]){
 box(oak,u,y,.034*side,.63,1,.015,g);box(wood,u,y,.044*side,.54,.88,.009,g)
 }
 box(gold,-.69,1.12,side*.043,.066,.26,.027,g)
 }
 add('door','Open door',x,z,1.25)
 const obj=objects.at(-1);obj.m.scale.set(.038,.066,.038)
 let d={x,z,a,g,obj};obj.door=d;doors.push(d)
}
function overlap(d,q,r){return Math.abs(d.a?q.x-d.x:q.z-d.z)<r+.068&&Math.abs(d.a?q.z-d.z:q.x-d.x)<.79+r}
function blocked(q,r){return doors.some(d=>d.t<.91&&overlap(d,q,r))}
function toggle(d,value,auto=false){
 d.open=value;d.auto=auto?3:0;d.obj.label=value?'Close door':'Open door'
 if(dist(p,d)<5)sfx('door',value)
}
function slide(dt){
 for(let d of doors){
 let occupied=[p,...parents].some(a=>overlap(d,a,.39))
 if(d.auto>0&&!occupied){d.auto-=dt;if(d.auto<=0)toggle(d,false)}
 if(!d.open&&!d.locked&&d.t>.9&&occupied)toggle(d,true,true)
 d.t=T.MathUtils.clamp(d.t+dt*(d.open?2.45:-2.45),0,1)
 let n=1.62*T.MathUtils.smoothstep(d.t,0,1)
 d.g.position.set(d.x+(1-d.a)*n,0,d.z+d.a*n)
 }
}
const {monitor,lamp,display,sash,rooms,magnetMeshes,updateCalendar,updateNote,mugLiquid,microwaveGlow,gateLatch,fridgeDoor,meatMesh,deskDrawer,deskCluePaper,nightDrawer}=world({s,shape,box,ball,lit,glow,wood,oak,linen,red,teal,gold,ink,wall,walls,add,makeDoor,doors,objects,lights,bulbs,chest,plant,shadow})
const pantry=doors.find(d=>d.x==10.5&&d.z==12.5)
for(let b of walls)shadow(s,b.x,b.z,b.w*3+.5,b.d*3+.5)
finish(s,batch)
const updateLight=lightHouse(s,r,mobile,lights,lamp)
const living=surroundings(s,mobile)
const drawView=cameraPass(r,s,cam,mobile)
for(let [name,path] of [['Mom',[3,6,4,3]],['Dad',[2,6,1,2]]])parents.push({name,path,...person(name=='Mom',s,ball,box)})
const andrey=person('child',s,ball,box)
andrey.g.position.set(2.35,0,2.15);andrey.g.rotation.y=.65
s.add(cam);const arms=fpArms(cam);arms.g.visible=false
const dogActor=watchdog(s,ball,box)
function free(q,r=.24,eyes=false){
 if(!eyes&&fridgeOpen&&Math.abs(q.x-17.52)<.24+r&&Math.abs(q.z-1.9)<.62+r)return false
 return q.x>-6+r&&q.z>-5+r&&q.x<24-r&&q.z<21-r&&!walls.some(b=>!(eyes&&b.low)&&Math.abs(q.x-b.x)<b.w+r&&Math.abs(q.z-b.z)<b.d+r)
}
function clear(a,b,eyes=true){
 let n=Math.ceil(dist(a,b)*12)
 for(let j=1;j<n;j++){
 let q=pt(a.x+(b.x-a.x)*j/n,a.z+(b.z-a.z)*j/n)
 if(!free(q,eyes?.01:.22,eyes)||(eyes&&blocked(q,.01)))return false
 }
 return true
}
const nodes=[],grid=new Map()
for(let x=-5.5;x<24;x+=.5)for(let z=-4.5;z<21;z+=.5)if(free(pt(x,z))){let n=pt(x,z);nodes.push(n);grid.set(x+','+z,n)}
for(let {x,z} of nodes)grid.get(x+','+z).links=[[.5,0],[-.5,0],[0,.5],[0,-.5]].map(([dx,dz])=>grid.get((x+dx)+','+(z+dz))).filter(Boolean)
function closest(p){return nodes.reduce((n,m)=>dist(m,p)<dist(n,p)?m:n)}
function route(a,b){
 let last=closest(b),first=closest(a),q=[last],prev=new Map([[last,null]])
 for(let v of q){if(v==first)break;for(let u of v.links)if(!prev.has(u)){prev.set(u,v);q.push(u)}}
 let path=[]
 for(let v=first;v;v=prev.get(v))path.push(v)
 return path
}
let motion=null,standing=null
let windowOpen=false,climb=null,power=true,onRoof=false
let hidingSpot=null,kettle=0,tv=false
let safeCode='1804',entered='',colorCode=[0,1,2,3],colorGuess=[0,0,0,0],pcPass='PINE'
let safeOpen=false,toolboxOpen=false,pcUnlocked=false,gateLatchOff=false
let microwaveTimer=0,microwaveDone=false,dogFed=false,dogState='idle',dogEatTimer=0,dogBarkTimer=0,dogBarkCD=0
let mugDrugged=false,fridgeOpen=false,drawerOpen=false,nightOpen=false,kitUnlocked=false,mapEscAt=-1
const palette=[
 {name:'Red',hex:0xd94848,css:'#d94848'},
 {name:'Blue',hex:0x3f88d6,css:'#3f88d6'},
 {name:'Green',hex:0x4aa865,css:'#4aa865'},
 {name:'Gold',hex:0xf2b938,css:'#f2b938'},
 {name:'White',hex:0xf4efe6,css:'#f4efe6'}
]
let p,yaw,pitch,time,hidden,sneak,near,alarm,bag,clues,msg,mode='title',keys={},audio,studying,attempts,level=1
const levels=['Practice','Normal','Strict']
const journal=escapeJournal($)
function progress(){
 return {bag,clues,safeOpen,gateLatchOff,pcUnlocked,toolboxOpen,microwaveTimer,microwaveDone,dogFed,
         mugDrugged,tv,kitUnlocked,power,onRoof,outside:room(p)>6,windowOpen}
}
const dino=runner($('dino'),beep)
let nextText,washer,bathChanged,pcAsleep
const bathroom=doors.find(d=>d.x===10.5&&d.z===8.5)
// The route stays outside the house and clears the stairs, car and doghouse.
const circuitPoints=[[-.72,18],[-.72,-1.13],[18.9,-1.13],[22.65,1],[22.65,19.8],[9,19.8]].map(([x,z])=>pt(x,z))
const piles=[[7,18],[4,17.5],[1,18.4],[3,19.6],[12,19],[15.4,17.5]].map(([x,z])=>{
 const group=new T.Group();s.add(group);group.position.set(x,.035,z);group.visible=false
 for(let i=0;i<18;i++){
  const t=i*2.4,radius=.12+.38*i/18
  const leaf=ball([0xe6a63a,0xb34517,0xffca54][i%3],radius*Math.cos(t),.055+.11*(1-i/18),radius*Math.sin(t),.19,.045,.097,group)
  leaf.rotation.y=t;leaf.rotation.x=Math.sin(i)*.48
 }
 return {x,z,group}
})
const beacon=new T.Group()
s.add(beacon);beacon.visible=false
const ring=new T.Mesh(new T.RingGeometry(.69,.79,48),lit(0xffd56a))
ring.rotation.x=-pi/2;beacon.add(ring)
const gem=new T.Mesh(new T.OctahedronGeometry(.19),lit(0xffc14d))
gem.scale.y=1.65;beacon.add(gem)
let chore=null,contextMessage=null,highlighted=null
function clearChore(){
 chore=null;beacon.visible=false;$('tuse').hidden=false
 for(const pile of piles)pile.group.visible=false
 $('hud').classList.remove('grounded')
}
function beginChore(who,kind=['laps','leaves','situps'][Math.floor(Math.random()*3)]){
 clearChore()
 keys={};releaseTouch();sneak=studying=false;near=null;clearContext();highlight(null)
 $('map').classList.remove('large');$('hud').classList.add('grounded')
 chore={kind,who,count:0,phase:0,target:null}
 p=kind==='situps'?pt(4.45,3.64):pt(9,18)
 yaw=kind==='situps'?0:-pi/2;pitch=kind==='leaves'?-.48:-.12
 for(const pile of piles)pile.group.visible=kind==='leaves'
 for(const a of parents){a.g.position.set(a.x,0,a.z);a.g.rotation.y=pi;a.animate(0,'idle',false)}
 say(who+' caught you • '+(kind==='laps'?'Run three laps':kind==='leaves'?'Clean the lawn':'Do 20 sit-ups'))
}
function finishChore(){
 clearChore();keys={};releaseTouch()
 p=pt(1.85,1.85);yaw=0;pitch=-.32;studying=true
 voice('child','chime');say('Punishment complete • back to your desk • items kept')
}
function doChore(){
 if(chore.kind==='situps'&&!chore.phase){chore.phase=.001;voice('child','effort')}
 if(chore.kind==='leaves'&&chore.target&&dist(p,chore.target)<1.65){
  arms.trigger();burst(1800,1,.3,.07);chore.target.group.visible=false;chore.target=null
  if(++chore.count===piles.length)finishChore()
 }
}
function updateChore(dt){
 const c=chore
 if(c.kind==='situps'){
  if(c.phase){
   c.phase=Math.min(1,c.phase+dt/1.05)
   if(c.phase===1){c.phase=0;beep(390+c.count*12,.1);if(++c.count===20)return finishChore()}
  }
  const lift=Math.sin(pi*c.phase)**2
  cam.position.set(p.x,.24+.58*lift,p.z+.47*(1-lift))
  cam.rotation.set(1.2-1.42*lift,0,0,'YXZ')
 }else{
  if(c.kind==='laps'){
   c.target=circuitPoints[c.count%circuitPoints.length]
   if(dist(p,c.target)<1.1){
    c.count++;beep(c.count%circuitPoints.length?510:820)
    if(c.count===3*circuitPoints.length)return finishChore()
    c.target=circuitPoints[c.count%circuitPoints.length]
   }
  }else c.target=piles.filter(o=>o.group.visible).sort((a,b)=>dist(p,a)-dist(p,b))[0]
  beacon.visible=true;beacon.position.set(c.target.x,.06,c.target.z)
  gem.position.y=1.12+.12*Math.sin(time*4);gem.rotation.y=time*2
 }
}
function choreHUD(){
 const c=chore,lap=c.kind==='laps',sit=c.kind==='situps'
 const action=mobile?'Tap Use':'Click'
 let progress=sit?'Sit-ups '+c.count+'/20':lap?'Lap '+(1+Math.floor(c.count/circuitPoints.length))+'/3 · Flag '+(1+c.count%circuitPoints.length)+'/'+circuitPoints.length:'Lawn '+c.count+'/'+piles.length
 $('danger').textContent=c.who+' · '+progress
 $('hint').textContent=sit?(c.phase?'Sit-up in progress':action+' to do a sit-up'):lap?'Run to the gold marker':dist(c.target,p)<1.65?action+' to collect leaves':'Walk to the marked leaves'
 if(c.target){
  const angle=Math.atan2(c.target.x-p.x,p.z-c.target.z)-yaw
  const arrow='↑↗→↘↓↙←↖'[(Math.round(angle*4/pi)%8+8)%8]
  $('hint').textContent+='  '+arrow+' '+Math.ceil(dist(p,c.target))+' m'
 }
 $('tuse').textContent=sit?'Sit up':'Collect'
 $('tuse').hidden=lap
}
function clearMicrowave(){
 microwaveTimer=0;microwaveDone=false;microwaveGlow.color.setHex(0x202433)
 objects.find(o=>o.id==='microwave').label='Use microwave'
}
function reset(){
 clearChore()
 journal.reset()
 $('map').classList.remove('large')
 $('msg').textContent=''
 clearContext()
 highlight(null)
 nextText=washer=0;bathChanged=pcAsleep=false
 objects.find(o=>o.id==='pc').label='Use computer'
 motion=standing=null;windowOpen=onRoof=false;climb=null;power=true;sash.position.x=0
 objects.find(o=>o.id=='window').label='Open kitchen window'
 hidingSpot=null;kettle=0;tv=false;display.color.set(0x202433)
 objects.find(o=>o.id=='tv').label='Switch on TV'
 safeCode=['1804','2307','1408','2611','1509'][Math.floor(Math.random()*5)];entered=''
 updateCalendar(safeCode)
 const idxs=[0,1,2,3,4].sort(()=>Math.random()-.5).slice(0,4)
 colorCode=idxs;colorGuess=[0,0,0,0]
 magnetMeshes.forEach((m,i)=>m.material.color.setHex(palette[colorCode[i]].hex))
 pcPass=['PINE','MOON','STAR','DAWN','LAKE'][Math.floor(Math.random()*5)]
 updateNote(pcPass)
 safeOpen=toolboxOpen=pcUnlocked=gateLatchOff=kitUnlocked=false
 gateLatch.color.setHex(0xff5a5a)
 clearMicrowave()
 dogFed=false;dogState='idle';dogEatTimer=dogBarkTimer=dogBarkCD=0
 objects.find(o=>o.id=='dog').label='Check doghouse'
 mugDrugged=false;mugLiquid.material.color.setHex(0x52301b)
 fridgeOpen=drawerOpen=nightOpen=false
 fridgeDoor.rotation.y=0;meatMesh.visible=true;objects.find(o=>o.id=='fridge').label='Open fridge'
 deskDrawer.position.z=.74;deskCluePaper.visible=true;objects.find(o=>o.id=='drawer').label='Open desk drawer'
 nightDrawer.position.z=5.56;objects.find(o=>o.id=='note').label='Open nightstand drawer'
 p=pt(4.45,3.64);yaw=-.43;pitch=-.08;time=alarm=msg=0;mapEscAt=-1;hidden=studying=sneak=false;near=null;bag=new Set();clues=new Set()
 attempts=level==2?1:3
 for(let d of doors){d.t=0;d.auto=0;d.open=false;d.locked=false;d.chained=(d.z==0||d.z==15);d.obj.label=d.z==0?'Open back door':d.z==15?'Open front door':d==pantry?'Open pantry':'Open door'}
 for(let o of objects){o.m.visible=true;o.openFor=0;if(o.closet)if(!motion||motion.kind!='hide'||hidingSpot!==o)for(let g of o.closet)g.rotation.y=0}
 lights.forEach((l,i)=>l.intensity=i==6?14:10)
 for(let a of parents)home(a)
 slide(0)
}
function home(a){
 const spot=a.name=='Mom'?pt(12.2,1.5):pt(3.6,13.25)
 Object.assign(a,spot,{
  bathLight:false,search:null,spot:null,roof:null,lastTrick:-100,searchTime:0,forgetTimer:0,
  announceCD:0,announceKind:'',pendingTask:'',nextTask:a.name=='Mom'?'Watering flowers':'Bathroom',
  next:0,angle:pi,wait:0,goal:null,alert:0,notice:0,recalc:0,anchor:null,
  lastNoise:-10,look:0,reach:0,phase:0,reason:'',saw:false,
  task:'',taskTimer:0,asleep:0,lockedIn:0,routineCD:homeDelay(),returning:false,tvDrink:0
 })
}
reset()
function beep(f,d=.24){if(!audio)return;let o=audio.createOscillator(),v=audio.createGain();o.frequency.value=f;v.gain.value=.058;v.gain.exponentialRampToValueAtTime(.001,audio.currentTime+d);o.connect(v).connect(prefs.effects);o.start();o.stop(audio.currentTime+d)}
let noiseBuf=null
function getNoiseBuf(){
 if(noiseBuf||!audio)return noiseBuf
 const n=audio.sampleRate*.5,buf=audio.createBuffer(1,n,audio.sampleRate),d=buf.getChannelData(0)
 for(let i=0;i<n;i++)d[i]=Math.random()*2-1
 return noiseBuf=buf
}
function burst(freq,q,dur,vol,delay=0){
 if(!audio)return
 const t=audio.currentTime+delay,src=audio.createBufferSource(),f=audio.createBiquadFilter(),g=audio.createGain()
 src.buffer=getNoiseBuf();f.type='bandpass';f.frequency.value=freq;f.Q.value=q
 g.gain.setValueAtTime(vol,t);g.gain.exponentialRampToValueAtTime(.001,t+dur)
 src.connect(f).connect(g).connect(prefs.effects);src.start(t);src.stop(t+dur+.02)
}
function voice(who,mood){
 if(!audio)return
 const t=audio.currentTime
 const tone=(type,f0,f1,dur,vol,formant,delay=0)=>{
  const o=audio.createOscillator(),flt=audio.createBiquadFilter(),g=audio.createGain()
  o.type=type;o.frequency.setValueAtTime(f0,t+delay);o.frequency.exponentialRampToValueAtTime(f1,t+delay+dur)
  flt.type='bandpass';flt.frequency.value=formant;flt.Q.value=2.4
  g.gain.setValueAtTime(.001,t+delay);g.gain.linearRampToValueAtTime(vol,t+delay+.02);g.gain.exponentialRampToValueAtTime(.001,t+delay+dur)
  o.connect(flt).connect(g).connect(prefs.effects);o.start(t+delay);o.stop(t+delay+dur+.02)
 }
 if(who=='mom'){
  if(mood=='notice')tone('sawtooth',295,385,.18,.07,950)
  else if(mood=='chase'){tone('sawtooth',420,315,.22,.095,1050);tone('sawtooth',390,290,.2,.08,1000,.24)}
  else if(mood=='scold'){tone('sawtooth',390,340,.13,.08,950);tone('sawtooth',415,275,.2,.085,950,.15)}
  else if(mood=='homework')tone('triangle',325,365,.22,.06,900)
  else if(mood=='trapped')tone('sawtooth',350,285,.22,.07,900)
 }else if(who=='dad'){
  if(mood=='notice')tone('sawtooth',122,154,.2,.08,520)
  else if(mood=='chase'){tone('sawtooth',175,112,.26,.11,560);tone('sawtooth',158,108,.22,.09,520,.26)}
  else if(mood=='scold'){tone('sawtooth',155,128,.14,.095,520);tone('sawtooth',165,108,.24,.1,520,.16)}
  else if(mood=='snore'){tone('sawtooth',94,72,.55,.045,380);burst(320,1.2,.45,.018,.15)}
 }else if(who=='child'){
  if(mood=='whistle'){tone('sine',910,1190,.16,.07,1100);tone('sine',1160,860,.22,.065,1050,.17)}
  else if(mood=='gasp'){tone('triangle',430,220,.2,.075,850);burst(1200,1.5,.12,.025)}
  else if(mood=='effort'){tone('triangle',185,135,.15,.045,600);burst(700,1.2,.12,.02)}
  else if(mood=='chime'){tone('sine',587,880,.14,.055,900);tone('sine',880,1174,.18,.045,1100,.09)}
  else if(mood=='paper'){burst(2200,1.1,.14,.045);burst(1700,1.4,.1,.03,.08)}
  else if(mood=='heart'){tone('sine',58,46,.1,.055,120);tone('sine',52,42,.11,.04,110,.15)}
 }
}
function stepSfx(who,kind='walk',vol=1){
 if(!audio)return
 const t=audio.currentTime,o=audio.createOscillator(),g=audio.createGain()
 if(who=='mom'){
  o.type='triangle';o.frequency.setValueAtTime(165,t);o.frequency.exponentialRampToValueAtTime(95,t+.08)
  g.gain.setValueAtTime(.042*vol,t);g.gain.exponentialRampToValueAtTime(.001,t+.09)
  burst(1600,2,.04,.012*vol)
 }else if(who=='dad'){
  o.type='sine';o.frequency.setValueAtTime(84,t);o.frequency.exponentialRampToValueAtTime(48,t+.12)
  g.gain.setValueAtTime(.065*vol,t);g.gain.exponentialRampToValueAtTime(.001,t+.13)
  burst(550,1.5,.06,.016*vol)
 }else{
  const f=kind=='sneak'?88:kind=='run'?145:115,v=kind=='sneak'?.016:kind=='run'?.055:.035
  o.type='triangle';o.frequency.setValueAtTime(f,t);o.frequency.exponentialRampToValueAtTime(f*.55,t+.08)
  g.gain.setValueAtTime(v,t);g.gain.exponentialRampToValueAtTime(.001,t+.09)
  burst(kind=='run'?1350:950,1.8,.04,v*.45)
 }
 o.connect(g).connect(prefs.effects);o.start(t);o.stop(t+.14)
}
function sfx(kind,flag=true){
 if(!audio)return
 const t=audio.currentTime
 if(kind=='door'||kind=='fridge'){
  let o=audio.createOscillator(),v=audio.createGain();o.type='triangle'
  o.frequency.setValueAtTime(flag?140:210,t);o.frequency.exponentialRampToValueAtTime(flag?220:115,t+.18)
  v.gain.setValueAtTime(.05,t);v.gain.exponentialRampToValueAtTime(.001,t+.2);o.connect(v).connect(prefs.effects);o.start(t);o.stop(t+.21)
  burst(kind=='fridge'?420:650,1.4,.12,.018);return
 }
 if(kind=='drawer'){
  let o=audio.createOscillator(),v=audio.createGain();o.type='sine'
  o.frequency.setValueAtTime(flag?240:310,t);o.frequency.linearRampToValueAtTime(flag?330:190,t+.12)
  v.gain.setValueAtTime(.035,t);v.gain.exponentialRampToValueAtTime(.001,t+.14);o.connect(v).connect(prefs.effects);o.start(t);o.stop(t+.15)
  burst(900,1.2,.11,.02);return
 }
 if(kind=='bark'){
  for(let dt of [0,.15]){
   let o=audio.createOscillator(),v=audio.createGain();o.type='sawtooth'
   o.frequency.setValueAtTime(290,t+dt);o.frequency.exponentialRampToValueAtTime(105,t+dt+.11)
   v.gain.setValueAtTime(.065,t+dt);v.gain.exponentialRampToValueAtTime(.001,t+dt+.12);o.connect(v).connect(prefs.effects);o.start(t+dt);o.stop(t+dt+.13)
  }
  return
 }
 if(kind=='cook'){burst(2400,.9,.22,.014);beep(480,.05);return}
 if(kind=='water'){burst(1450,.8,.32,.018);return}
 if(kind=='wash'){burst(1800,1.1,.25,.016);return}
 if(kind=='bell'){beep(660,.25);setTimeout(()=>beep(528,.38),130);return}
 if(kind=='tv'){beep(flag?260:150,.14);return}
 if(kind=='micro'){beep(420,.15);return}
}
function panel(title,text,state='end'){
 releaseTouch();keys={};mode=state;document.exitPointerLock?.()
 const paused=state==='pause'
 $('hud').hidden=$('lock').hidden=$('colorlock').hidden=$('pc').hidden=$('puzzle').hidden=$('watch').hidden=true
 $('menu').classList.toggle('paused',paused)
 $('menu').classList.remove('victory')
 $('menu').hidden=false;$('menu').scrollTop=0
 $('title').innerHTML=title;$('story').textContent=text
 $('journal').hidden=true;$('record').hidden=true
 $('start').textContent=paused?'Resume':'Play again'
 $('levels').hidden=paused;$('restart').hidden=!paused
 $('start').focus({preventScroll:true})
}
function plans(){
 $('map').classList.remove('large')
 if(chore)return panel('Punishment',chore.kind==='laps'?'Run three laps through the gold markers.':chore.kind==='leaves'?'Follow the gold marker and collect all six piles of leaves.':'Do 20 sit-ups. Wait for each repetition to finish before starting the next.','pause')
 panel('Escape plans','','pause')
 journal.show(progress(),level)
}
function win(route){
 voice('child','chime')
 panel('Out at<br><i>last!</i>',route+' • '+levels[level]+' • '+Math.ceil(time)+' seconds')
 journal.complete(route)
}
function play(){
 releaseTouch()
 mode='play';keys={};$('hud').hidden=false;$('menu').hidden=true;$('lock').hidden=true;$('colorlock').hidden=true;$('pc').hidden=$('puzzle').hidden=$('watch').hidden=true
 audio=prefs.enableAudio();beep(394)
 if(!mobile)surface.requestPointerLock?.()?.catch(()=>say('Drag to look around'))
}
$('restart').onclick=()=>{
 if(mode!=='pause'||!$('settings').hidden)return
 if(!confirm('Restart this run? Items and clues from this run will be lost.'))return
 reset();prefs.enter();play()
}
$('levels').onclick=()=>{level=(level+1)%3;$('levels').textContent='Mode · '+levels[level]}
$('start').onclick=()=>{
 if(!$('settings').hidden)return
 if(mode!='pause')reset()
 prefs.enter()
 play()
}
function say(t,context=null){
 $('msg').textContent=t;msg=3.5;contextMessage=context
}
function clearContext(context){
 if(contextMessage && (!context || context===contextMessage)){
  msg=0;contextMessage=null;$('msg').textContent=''
 }
}
function digit(n){
 if(mode!='lock')return
 if(n=='×'||n=='Escape')return play()
 if(n=='⌫'||n=='Backspace')entered=entered.slice(0,-1)
 if(/^\d$/.test(n))entered+=n
 if(entered.length==4){
  if(entered==safeCode){
   safeOpen=true;bag.add('Car key');objects.find(o=>o.id=='safe').m.visible=false;near=null
   beep(698);play();say('Wall safe opened! Found Car key');return
  }
  entered='';$('display').textContent='Wrong PIN';beep(120);return
 }
 $('display').textContent=entered.padEnd(4,'–')
}
for(let n of '123456789×0⌫'){let b=document.createElement('button');b.textContent=n;b.onclick=()=>digit(n);$('pad').append(b)}
function renderColorSlots(){
 const wrap=$('cslots');wrap.innerHTML=''
 colorGuess.forEach((ci,idx)=>{
  let b=document.createElement('button')
  b.style.background=palette[ci].css;b.textContent=palette[ci].name
  b.onclick=()=>{$('colorError').textContent='';colorGuess[idx]=(colorGuess[idx]+1)%palette.length;beep(310+idx*35,.08);renderColorSlots()}
  wrap.append(b)
 })
}
$('cclose').onclick=()=>play()
$('cunlock').onclick=()=>{
 if(colorGuess.every((v,i)=>v===colorCode[i])){
  toolboxOpen=true;bag.add('Screwdriver');objects.find(o=>o.id=='toolbox').m.visible=false;near=null
  beep(698);play();say('Toolbox unlocked! Found Screwdriver')
 }else{beep(120);$('colorError').textContent='Wrong order. Try again.'}
}
function updateAlarmButton(){
 const button=$('pcalarm')
 const label=alarm>0?'Disarm desk alarm ('+Math.ceil(alarm)+'s)':'Desk alarm · Clear'
 if(button.textContent!==label)button.textContent=label
 button.disabled=alarm<=0
}
function screen(view='apps'){
 for(const id of ['apps','securityview','sms','dino'])$(id).hidden=view!==id
 $('pcback').hidden=view==='apps'
 $('pcstatus').textContent=view==='apps'?'Gate alarm · '+(gateLatchOff?'Disarmed':'Armed'):''
 if(view==='securityview'){
  $('pcinput').hidden=$('pclogin').hidden=pcUnlocked
  $('pcgate').hidden=$('pcalarm').hidden=!pcUnlocked
  $('pcgate').textContent=gateLatchOff?'Arm gate':'Disarm gate'
  updateAlarmButton()
  $('pcinput').value=''
  $('pcclue').textContent=pcUnlocked?'Front gate · '+(gateLatchOff?'Disarmed':'Armed'):[...clues].find(x=>x.startsWith('PC pass:'))||'Password hint · Parents’ nightstand'
  if(!pcUnlocked)$('pcinput').focus()
 }
 if(view==='dino'){dino.reset();dino.frame(0)}
}
function openPC(){
 pcAsleep=false
 mode='pc';keys={};document.exitPointerLock?.();$('hud').hidden=true;$('pc').hidden=false
 objects.find(o=>o.id==='pc').label='Use computer'
 screen()
}
$('pcclose').onclick=()=>play()
$('pcback').onclick=()=>screen()
$('security').onclick=()=>screen('securityview')
$('message').onclick=()=>screen('sms')
$('runapp').onclick=()=>screen('dino')
$('sleep').onclick=()=>{
 pcAsleep=true;pcUnlocked=false;objects.find(o=>o.id==='pc').label='Wake computer'
 play();say('Computer asleep • security signed out')
}
$('sendmsg').onclick=()=>{
 const dad=parents[1]
 if(time<nextText)return $('pcstatus').textContent='Try again in '+Math.ceil(nextText-time)+' s'
 if(busy(dad)||dad.task==='Bathroom'||dad.task==='Washing hands')return $('pcstatus').textContent='Dad isn’t checking his phone right now.'
 nextText=time+8
 distract(dad,pt(5,8.5),'Phone')
 beep(830);$('pcstatus').textContent=dad.reason==='Phone'?'Delivered · Dad is checking his bedroom.':'Dad is suspicious of repeated messages.'
}
$('pclogin').onclick=()=>{
 if($('pcinput').value.trim().toUpperCase()===pcPass){
  pcUnlocked=true;beep(620);screen('securityview')
 }else{beep(120);$('pcstatus').textContent='Incorrect password'}
}
$('pcinput').onkeydown=e=>{if(e.key=='Enter')$('pclogin').click()}
$('pcgate').onclick=()=>{
 if(!pcUnlocked)return
 gateLatchOff=!gateLatchOff;gateLatch.color.setHex(gateLatchOff?0x4de88a:0xff5a5a)
 beep(740);play();say(!gateLatchOff?'Gate alarm armed':bag.has('Gate key')?'Gate ready • head to the front yard':'Gate disarmed • you still need the key')
}
$('pcalarm').onclick=()=>{
 if(!pcUnlocked||alarm<=0)return
 alarm=0;clearContext('alarm');beep(640);updateAlarmButton()
 $('pcstatus').textContent='Desk alarm disarmed'
}
function openBoard(id,done){
 mode='puzzle';keys={};document.exitPointerLock?.();$('hud').hidden=true;$('puzzle').hidden=false
 $('pname').textContent=id==='drain'?'DRAIN / FLUSH KEY':'HATCH / POWER RELAY'
 $('rules').textContent=id==='drain'?'Rotate the pipes to carry water from the left arrow to the right.':'Light all nine lamps. Each click flips a lamp and its direct neighbors. Three clicks can solve it.'
 circuit(id,$('board'),()=>{play();done()},beep)
}
$('leaveboard').onclick=()=>play()
function busy(a){
 return a.asleep>0||a.lockedIn>0||a.alert>0||a.search||a.roof||a.returning||a.reason==='Homework'
}
function distract(a,q,reason){
 if(busy(a))return
 const suspicious=level&&time-a.lastTrick<(level===2?30:19)
 a.lastTrick=time
 if(suspicious){
  say(a.name+' suspects a trick • checking your desk')
  seek(a,pt(2.32,2.3),'Homework')
 }else seek(a,q,reason)
}
// Shuffle independent destinations without reading the player's location.
function searchPlan(a){
 const spots=objects.filter(o=>o.id==='hide').map(o=>({
  label:o.closet?'Wardrobe':'Under bed',hide:o,
  point:o.closet?pt(o.x,o.z+.88):pt(o.x+.64,o.z)
 }))
 for(const i of [1,2,3,4,7,8,9,10])spots.push({label:names[i],point:center(i)})
 spots.push({label:'Terrace',point:pt(16.45,-1.45),terrace:true})
 if(bag.has('Pantry key')&&!pantry.locked)spots.push({label:'Pantry',point:center(5)})
 const local=spots.filter(s=>s.hide&&room(s.point)===room(a))
 const first=local.length&&Math.random()<(level===2?.92:.54)?local[Math.floor(Math.random()*local.length)]:null
 for(let j=spots.length-1;j>0;j--){
  const i=Math.floor(Math.random()*(j+1));[spots[i],spots[j]]=[spots[j],spots[i]]
 }
 if(first)spots.unshift(...spots.splice(spots.indexOf(first),1))
 return spots.slice(0,level===2?6+Math.floor(Math.random()*3):2+Math.floor(Math.random()*2))
}
function goHome(a,afterSearch=true){
 a.search=a.spot=null;a.forgetTimer=a.notice=a.alert=0;a.saw=false
 a.pendingTask=a.announceKind='';a.announceCD=0
 if(afterSearch)a.routineCD=homeDelay()
 a.returning=true
 seek(a,a.name==='Mom'?pt(12.2,1.5):pt(3.6,13.25),a.name==='Mom'?'Cooking':'TV')
}
function nextStop(a){
 // The deadline is shared by all stops in this parent's search.
 if(!a.search.length&&a.forgetTimer>0)a.search=searchPlan(a)
 if(!a.search.length)return goHome(a)
 const spot=a.search.shift()
 a.spot=spot;a.alert=0;a.saw=false
 seek(a,spot.point,'Search · '+spot.label)
 a.searchTime=18
}
function beginSearch(a,last=null){
 a.returning=false;a.announceCD=0;a.pendingTask=a.announceKind=''
 a.search=searchPlan(a);a.forgetTimer=30
 if(last)a.search.unshift({label:'Last sighting',point:pt(last.x,last.z)})
 nextStop(a)
}
function terrace(a,dt){
 const t=a.roof
 const top=pt(16.45,.77)
 const visible=t.phase==='scan'&&level&&onRoof&&!motion&&dist(a,p)<9
 if(visible){
  if(!a.alert)voice(a.name.toLowerCase(),'chase')
  t.last=pt(p.x,p.z);a.alert=1;a.notice=1;a.forgetTimer=30
 }else{
  a.alert=a.notice=0
  if(a.forgetTimer>0&&(a.forgetTimer-=dt)<=1e-8){
   a.search=[];a.forgetTimer=0;t.remaining=0;t.last=null;a.reason='Returning home'
   if(t.phase==='up')t.phase='down'
  }
 }
 let height=3.54
 if(t.phase==='up'||t.phase==='down'){
  t.progress+=dt*(t.phase==='up'?1:-1)/3
  const u=T.MathUtils.clamp(t.progress,0,1)
  height*=u;a.z=-1.45+2.22*Math.pow(u,5);a.x=16.45
  if(u>=1){t.phase='scan';t.progress=1}
  if(!u){a.roof=null;nextStop(a)}
 }else{
  if(visible)t.remaining=4
  if(a.alert&&dist(a,p)<.82)return true
  t.remaining-=dt
  const target=t.remaining<=0?top:t.last||pt(9,8)
  let d=dist(a,target)
  if(d>.1){
   a.angle=Math.atan2(target.x-a.x,target.z-a.z)
   const v=Math.min(d,dt*(a.alert?3.18:2))
   a.x+=Math.sin(a.angle)*v;a.z+=Math.cos(a.angle)*v
  }else if(t.remaining<=0)t.phase='down'
  else a.angle+=dt*1.6
 }
 a.phase+=dt*6;a.g.position.set(a.x,height,a.z);a.g.rotation.y=a.angle
 a.animate(a.phase,'walk',t.phase!=='scan')
 a.g.position.y=height
 return false
}
function seek(a,q,reason){
 a.task='';a.taskTimer=0;a.tvDrink=0
 a.goal=pt(q.x,q.z);a.wait=a.recalc=a.look=0;a.reason=reason
}
function noise(q,radius,small=false){
 // Only the closest available listener investigates an ordinary sound.
 for(let a of [...parents].sort((x,y)=>dist(x,q)-dist(y,q))){
 if(a.lockedIn>0||a.roof)continue
 if(a.asleep>0){
  if(!small&&dist(a,q)<4){
   a.asleep=0;a.reason='';say('Noise woke Dad up!')
   if(!bag.has('Escape rope')&&!mugDrugged){objects.find(o=>o.id=='mug').m.visible=true;mugLiquid.material.color.setHex(0x52301b);objects.find(o=>o.id=='cabinet').m.visible=true}
  }else continue
 }
 let d=dist(a,q)
 if(d>radius||busy(a))continue
 if(small){
  if(d>8||room(q)!=room(a)||time-a.lastNoise<.6)continue
  let repeat=time-a.lastNoise<5;a.lastNoise=time
  if(!repeat&&level!=2){a.angle=Math.atan2(q.x-a.x,q.z-a.z);a.look=1.3;return}
 }
 if(small)seek(a,q,'Footsteps')
 else if(q===p&&(keys.ShiftLeft||keys.ShiftRight))seek(a,q,'Noise')
 else distract(a,q,'Noise')
 return
 }}
function press(k){
 if(mode!='play')return
 if(k=='Escape'){
  if($('map').classList.contains('large')){$('map').classList.remove('large');mapEscAt=time+.35;return}
  if(time<mapEscAt)return
  return plans()
 }
 if(k=='KeyQ'){$('map').classList.remove('large');return plans()}
 if(k=='KeyM')return $('map').classList.toggle('large')
 if(chore||climb||motion||hidden||studying||onRoof)return
 if(k=='KeyC')sneak=!sneak
 if(k=='Space'){voice('child','whistle');noise(p,10);say('Whistled • move away quietly')}
}
const stairTop=pt(17.2,11.1),ladderTop=pt(16.45,.65)
function cameraPose(){return [cam.position.x,cam.position.y,cam.position.z,yaw,pitch,0]}
function travel(kind,down){
 const move=ascent(kind,cameraPose(),down,sneak?.96:1.52)
 motion={...move,t:0,kind,down,step:0}
 near=null;voice('child','effort')
}
function conceal(o,leaving){
 if(!leaving){standing=cameraPose();hidingSpot=o}
 motion={pose:hideTrack(o,cameraPose(),leaving,standing),duration:o.closet?1.55:1.24,t:0,kind:'hide',leaving}
 near=null;voice('child','effort');sfx('door',!leaving)
}
function animateMotion(dt){
 const m=motion
 m.t=Math.min(1,m.t+dt/m.duration)
 let [x,y,z,heading,tilt,roll]=m.pose(m.t)
 cam.position.set(x,y,z);cam.rotation.set(tilt,-heading,roll,'YXZ')
 if(m.count){
  let step=Math.floor(T.MathUtils.clamp((m.t-(m.down?.2:.15))/.65,0,1)*m.count)
  if(step>m.step){m.step=step;beep((m.kind=='stairs'?88:157)+14*(step%2),.1)}
 }
 if(m.t<1)return
 if(m.kind=='hide'){
  hidden=!m.leaving
  if(!hidden){clearContext('hide');hidingSpot=standing=null;for(let a of parents)a.anchor=null}
  else say(hidingSpot.closet?'Inside wardrobe • stay quiet':'Under the bed','hide')
 }else{onRoof=!m.down;p=pt(x,z);say(onRoof?'On the roof • walk to the front edge':'Back in the yard')}
 yaw=heading;pitch=tilt;motion=null
}
function interact(button){
 if(mode!='play'||motion||climb)return
 if($('map').classList.contains('large')){$('map').classList.remove('large');return}
 if(chore){if(button===0)doChore();return}
 if(button===2&&near?.id=='window'&&!hidden&&!studying){
 if(!windowOpen)return say('Left-click to open the window first','window')
 if(sash.position.x<2.26)return say('Wait for the window to slide open','window')
 clearContext('window')
 climb={start:{...p},end:pt(14.25,p.z>0?-1.15:1.79),t:0};voice('child','effort')
 return
 }
 if(button!==0)return
 arms.trigger()
 if(onRoof){
 if(dist(p,ladderTop)<1.72)return travel('ladder',true)
 if(dist(p,stairTop)<1.55)return travel('stairs',true)
 if(p.z>13&&Math.abs(p.x-9)<2){
  if(!bag.has('Escape rope'))return say('Too high to jump! Find the Escape rope in the living room rope box')
  win('Roof escape')
 }
 return
 }
 if(hidden)return conceal(hidingSpot,true)
 if(studying){studying=false;clearContext('study');return}
 if(!near)return
 let o=near
 function take(t){bag.add(t);o.m.visible=false;near=null;voice('child','chime');say('Found '+t)}
 switch(o.id){
 case 'window':clearContext('window');windowOpen=!windowOpen;o.label=windowOpen?'Close window　·　Right-click to climb':'Open kitchen window';sfx('drawer',windowOpen);return
 case 'ladder':case 'stairs':return travel(o.id,false)
 case 'power':power=!power;beep(155);return say(power?'House power restored':'House power off')
 case 'calendar':{const d=safeCode.slice(0,2)+'/'+safeCode.slice(2);clues.add('Safe PIN: '+d);voice('child','paper');return say('Calendar anniversary circled: '+d)}
 case 'note':
  if(!nightOpen){nightOpen=true;sfx('drawer',true);o.label=clues.has('PC pass: '+pcPass)?'Close nightstand drawer':'Read sticky note';return say('Opened nightstand drawer')}
  if(!clues.has('PC pass: '+pcPass)){clues.add('PC pass: '+pcPass);voice('child','paper');o.label='Close nightstand drawer';return say('Sticky note reads: PC password '+pcPass)}
  nightOpen=false;sfx('drawer',false);o.label='Open nightstand drawer';return say('Closed nightstand drawer')
 case 'drawer':
  if(!drawerOpen){drawerOpen=true;sfx('drawer',true);o.label=deskCluePaper.visible?'Read desk clue':'Close desk drawer';return say('Opened desk drawer')}
  if(deskCluePaper.visible){deskCluePaper.visible=false;clues.add('Desk clue');voice('child','paper');o.label='Close desk drawer';return say(deskNote)}
  drawerOpen=false;sfx('drawer',false);o.label='Open desk drawer';return say('Closed desk drawer')
 case 'magnets':{const seq=colorCode.map(i=>palette[i].name).join(' · ');clues.add('Magnets: '+seq);voice('child','paper');return say('Fridge magnets: '+seq)}
 case 'safe':if(safeOpen)return say('Safe already opened');mode='lock';keys={};entered='';document.exitPointerLock?.();$('hud').hidden=true;$('lock').hidden=false;$('display').textContent='––––';$('clue').textContent=[...clues].find(x=>x.startsWith('Safe PIN:'))||'Check the kitchen wall calendar';return
 case 'toolbox':if(toolboxOpen)return say('Toolbox already opened');mode='colorlock';$('colorError').textContent='';keys={};colorGuess=[0,0,0,0];document.exitPointerLock?.();$('hud').hidden=true;$('colorlock').hidden=false;$('cclue').textContent=[...clues].find(x=>x.startsWith('Magnets:'))||'Match the 4 kitchen fridge magnets (left to right)';renderColorSlots();return
 case 'pc':if(!power)return say('No power • check the backyard fuse box');openPC();return
 case 'fridge':
  if(!fridgeOpen){fridgeOpen=true;sfx('fridge',true);o.label=meatMesh.visible?'Take frozen meat':'Close fridge';return say('Opened fridge')}
  if(meatMesh.visible){meatMesh.visible=false;bag.add('Frozen meat');beep(698);o.label='Close fridge';return say('Found Frozen meat')}
  fridgeOpen=false;sfx('fridge',false);o.label='Open fridge';return say('Closed fridge')
 case 'microwave':
  if(!power)return say('No power • check the backyard fuse box')
  if(microwaveTimer>0)return say('Thawing meat… '+Math.ceil(microwaveTimer)+'s')
  if(microwaveDone){clearMicrowave();return take('Warm meat')}
  if(!bag.has('Frozen meat'))return say('Find Frozen meat in the kitchen fridge first')
  bag.delete('Frozen meat');microwaveTimer=4;microwaveGlow.color.setHex(0xffa64d);o.label='Thawing meat…';sfx('micro');return say('Microwave started (4s) — watch out for the beep!')
 case 'dog':
  if(dogFed)return take('Crowbar')
  if(bag.has('Warm meat')){bag.delete('Warm meat');dogFed=true;dogState='eat';dogEatTimer=6;o.label='Search doghouse';beep(520);return say('Dog is eating happily! Search the doghouse again')}
  if(bag.has('Frozen meat'))return say('Meat is frozen solid • thaw it in the kitchen microwave')
  dogState='bark';dogBarkTimer=3;sfx('bark');noise(p,14);return say('Dog is barking! Calm it with Warm meat')
 case 'cabinet':return take('Sleeping pills')
 case 'mug':
  if(mugDrugged)return say("Sleeping pills already mixed • turn on the TV")
  if(!bag.has('Sleeping pills'))return say("Dad's mug • check the bathroom medicine cabinet")
  bag.delete('Sleeping pills');mugDrugged=true;mugLiquid.material.color.setHex(0x7c8ea8);o.m.visible=false;near=null;beep(480);return say("Mixed sleeping pills into Dad's mug! Turn on the TV")
 case 'kit':
  if(!kitUnlocked&&parents[1].asleep<=0)return say('Locked • Dad keeps the key on him. Put him to sleep first!')
  return take('Escape rope')
 case 'bell':
  sfx('bell');if(parents[0].asleep<=0&&parents[0].lockedIn<=0&&parents[0].alert<=0)distract(parents[0],pt(9,16.2),'Doorbell')
  return say('Doorbell rang • Mom is checking the front door')
 case 'trunk':return bag.has('Car key')?(noise(p,7,true),take('Pliers')):say('Locked • find the Car key in the parents’ wall safe')
 case 'fence':return bag.has('Pliers')?win('Side fence'):say('Find Pliers in the car trunk')
 case 'drain':return bag.has('Screwdriver')?openBoard('drain',()=>take('Gate key')):say('Need a Screwdriver from the living room toolbox')
 case 'vase':noise(p,10);return take('Pantry key')
 case 'gate':
  if(!bag.has('Gate key'))return say('Locked • find the Gate key in the bathroom drain')
  if(!gateLatchOff)return say('Electronic latch active • disable it on Andrey’s PC')
  return win('Front gate')
 case 'hatch':return bag.has('Crowbar')?openBoard('hatch',()=>win('Pantry tunnel')):say('Trapdoor is nailed shut • find a Crowbar in the backyard doghouse')
 case 'door':
  if(o.door==pantry&&!bag.has('Pantry key'))return say('Locked • check the vase in the parents’ room')
  if(o.door.chained){
   if(room(p)<=6&&!o.door.open)return say('Chained shut by Dad — sneak out the kitchen window!')
   if(room(p)>6){o.door.chained=false;say('Unlatched exterior door from outside')}
  }
  if(o.door==pantry&&o.door.locked){o.door.locked=false;toggle(o.door,true);for(let a of parents)if(a.lockedIn>0){a.lockedIn=0;a.reason=''}return say('Unlocked pantry door')}
  if(o.door.open&&[p,...parents].some(a=>overlap(o.door,a,.35)))return say('Step clear of the doorway')
  toggle(o.door,!o.door.open);if(o.door===bathroom)bathChanged=bathroom.open;if(!sneak)noise(p,5,true)
  if(o.door==pantry&&!o.door.open&&room(p)!=5){
   let trapped=parents.filter(a=>room(a)==5)
   if(trapped.length){o.door.locked=true;trapped.forEach(a=>{a.lockedIn=35;a.goal=a.search=a.spot=null;a.task='';a.taskTimer=0;a.alert=0;a.notice=0;a.reason='Locked in pantry'});say('Locked '+trapped.map(a=>a.name).join(' & ')+' inside the pantry!')}
  }
  break
 case 'study':case 'hide':
  if(parents.some(a=>(a.alert>0||a.notice>.2)&&clear(a,p)))return say('Get out of sight first')
  if(o.id=='study'){studying=true;yaw=0;pitch=-.32;say('Studying • keep up appearances','study')}else conceal(o,false)
  break
 case 'light':{if(!power)return say('Check the fuse box in the backyard');let l=lights[room(o)];l.intensity=l.intensity?0:9;if(room(o)===4)parents[1].bathLight=true;beep(216);return say(l.intensity?'Light on':'Dark • stand still to stay concealed')}
 case 'washer':
  if(washer>0)return say('Wash finishes in '+Math.ceil(washer)+' seconds')
  washer=9;sfx('wash');return say('Washer started • chime in 9 seconds')
 case 'timer':alarm=6;beep(535);return say('Alarm rings in six seconds','alarm')
 case 'kettle':kettle=5;beep(360);return say('Kettle whistles in five seconds')
 case 'tv':tv=!tv;display.color.set(tv?0x819bcb:0x202433);o.label=tv?'Switch off TV':'Switch on TV';sfx('tv',tv)
  if(tv){if(!busy(parents[1])&&parents[1].alert<=0&&parents[1].asleep<=0&&parents[1].lockedIn<=0)seek(parents[1],pt(3.6,13.25),'TV')}
  else if(parents[1].task=='Watching TV'){parents[1].task='';parents[1].taskTimer=0;parents[1].wait=1.6;parents[1].notice=Math.max(parents[1].notice,.35);return say('Dad: Hey! Who turned off the TV?')}
  return say(tv?'Dad is drawn to the TV':'TV off')
 case 'radio':noise(p,13);beep(700);return say('Radio playing • get moving')
 }
}
let pointer=null
surface.oncontextmenu=e=>e.preventDefault()
surface.onmousedown=e=>{
 if(e.button!==0&&e.button!==2)return
 e.preventDefault()
 if(document.pointerLockElement===surface)interact(e.button)
 else pointer={x:e.clientX,y:e.clientY,button:e.button}
}
surface.onmouseup=e=>{
 if(!pointer)return
 const click=pointer;pointer=null
 if(Math.hypot(e.clientX-click.x,e.clientY-click.y)<6)interact(click.button)
}
onkeydown=e=>{
 if(!$('settings').hidden){if(e.code==='Escape')$('doneSettings').click();return}
 if(e.repeat)return
 if(mode=='lock')return digit(e.key)
 if(mode=='colorlock'){if(e.code=='Escape')play();return}
 if(mode=='pc'||mode=='puzzle'){
  if(mode==='pc'&&!$('dino').hidden&&(e.code==='Space'||e.code==='ArrowUp')){e.preventDefault();dino.jump();return}
  if(e.code==='Escape')play();return
 }
 if(mode=='pause'&&e.code=='KeyQ')return play()
 press(e.code);keys[e.code]=true
}
onkeyup=e=>keys[e.code]=false
onblur=()=>{releaseTouch();keys={};press('Escape')}
document.onpointerlockchange=()=>{if(!document.pointerLockElement&&mode=='play'&&time>mapEscAt)press('Escape')}
onmousemove=e=>{if(mode=='play'&&!motion&&!climb&&(document.pointerLockElement||e.buttons)){
 rotateView(e.movementX*.004,e.movementY*.004)
 }}
function rotateView(dx,dy){
 yaw+=dx;pitch=T.MathUtils.clamp(pitch-dy,-1.25,1.25)
 if(hidden&&hidingSpot){
 const rest=hidingPose(hidingSpot)
 yaw=T.MathUtils.clamp(yaw,rest[3]-1,rest[3]+1);pitch=T.MathUtils.clamp(pitch,-.28,.28)
 }
}
function sense(a,dt){
 if(a.asleep>0||a.lockedIn>0)return false
 let d=dist(a,p),dot=((p.x-a.x)*Math.sin(a.angle)+(p.z-a.z)*Math.cos(a.angle))/Math.max(d,.01)
 let climbingExposed=(climb||(motion&&motion.kind!='hide'))&&a.alert>0&&d<2.5
 let sight=(!(motion||climb)||climbingExposed)&&!onRoof&&!hidden&&!studying&&clear(a,p)&&(d<1.04||dot>.65&&d<(sneak?5:8))
 if(!sight||room(p)>6||power&&lights[room(p)].intensity)a.anchor=null
 else if(!a.anchor)a.anchor=pt(p.x,p.z)
 let darkSafe=a.anchor&&dist(a.anchor,p)<=.01&&!a.saw
 let sees=level>0&&sight&&!darkSafe
 if(sees){
  if(!a.alert){voice(a.name.toLowerCase(),'chase');voice('child','gasp');a.recalc=0}
  a.returning=false;a.pendingTask=a.announceKind='';a.announceCD=0
  a.task='';a.taskTimer=0;a.spot=a.search=null;a.forgetTimer=0
  a.goal=pt(p.x,p.z);a.notice=a.alert=1;a.saw=true;a.wait=a.look=0;a.reason='Chasing'
 }else if(a.alert){
  a.notice=0
  beginSearch(a,a.goal)
 }else{
  a.notice=Math.max(0,a.notice-dt*.3)
  if(!a.notice)a.saw=false
 }
 return sees&&d<.82
}
function homeDelay(){return 60+Math.random()*60}
function startRoutine(a,kind){
 const task=kind||(a.name==='Mom'?'Watering flowers':'Bathroom')
 a.routineCD=homeDelay()
 a.nextTask=task==='Homework'?(a.name==='Mom'?'Watering flowers':'Bathroom'):'Homework'
 a.pendingTask=''
 if(task==='Watering flowers')seek(a,pt(11.8,17.5),task)
 else if(task==='Homework')seek(a,pt(2.32,2.3),task)
 else seek(a,pt(16.2,9.64),'Bathroom')
}
function queueRoutine(a){
 const task=level?a.nextTask:(a.name==='Mom'?'Watering flowers':'Bathroom')
 a.pendingTask=task;a.announceKind=task;a.announceCD=2
 voice(a.name.toLowerCase(),task==='Homework'?'homework':'notice')
 say(a.name+(task==='Watering flowers'?': Going outside to water the flowers':task==='Homework'?': Coming to check your homework':': Gotta use the bathroom'))
}
function checkEvidence(a){
 if(level==0||busy(a)||a.alert>0||a.asleep>0||a.lockedIn>0||a.wait>10)return
 if(a.name==='Dad'&&a.reason==='Bathroom'&&dist(a,bathroom)<2.1&&((bathChanged&&bathroom.open)||a.bathLight)){
  bathChanged=a.bathLight=false;say('Dad noticed the bathroom was disturbed');seek(a,pt(2.32,2.3),'Homework');return
 }
 if(!power&&a.name==='Dad'&&room(a)<=6&&a.reason!='Restore power'){
  say(a.name+': Power is out — heading to the fuse box')
  seek(a,pt(11.38,-1.1),'Restore power');return
 }
 if(!climb&&windowOpen&&(room(a)==3||room(a)==7&&dist(a,pt(14.25,-1))<5)){
  windowOpen=false;objects.find(o=>o.id=='window').label='Open kitchen window'
  a.saw=true;say(a.name+': Who opened the kitchen window?!');voice(a.name.toLowerCase(),'scold')
  seek(a,pt(14.25,-1.2),'Open window');return
 }
 if(a.name==='Mom'&&fridgeOpen&&room(a)===3&&a.reason!=='Fridge'&&a.task==='Cooking'){
  say('Mom: Who left the fridge open?');voice('mom','notice')
  seek(a,pt(16.4,2.55),'Fridge')
  a.angle=Math.atan2(a.goal.x-a.x,a.goal.z-a.z);a.look=.8
 }
 if(pantry.open&&!pantry.auto&&room(a)==6&&a.reason!='Checking pantry'&&bag.has('Pantry key')){
  say(a.name+': Why is the pantry open?')
  seek(a,center(5),'Checking pantry');return
 }
 if(room(a)==6&&!a.goal){
  for(let d of doors)if(d!=pantry&&d.open&&!d.auto&&dist(a,d)<2.2&&![p,...parents].some(x=>overlap(d,x,.39))){toggle(d,false);break}
 }
}
function parent(a,dt){
 const partner=parents.find(x=>x!==a)
 if(a.lockedIn>0){
  a.lockedIn-=dt;a.angle=-pi/2;a.reach=(a.lockedIn%4.5)<.55?.45:0;a.phase+=dt*2
  if(Math.floor((a.lockedIn+dt)/8)!=Math.floor(a.lockedIn/8)){say(a.name+': Let me out of the pantry!');if(dist(a,p)<8)voice(a.name.toLowerCase(),'trapped')}
  if(a.lockedIn<=0){pantry.locked=false;toggle(pantry,true,true);a.reason='';say(a.name+' broke out of the pantry!')}
  let vx=a.x,vz=a.z
 if(a.task=='Watching TV'){vx=3.6;vz=13.85}
 else if(a.task=='Bathroom'){vx=17.02;vz=9.64}
 a.g.position.set(vx,0,vz);a.g.rotation.y+=Math.atan2(Math.sin(a.angle-a.g.rotation.y),Math.cos(a.angle-a.g.rotation.y))*Math.min(1,dt*12)
  a.animate(a.phase,'idle',a.reach>0);return
 }
 if(a.asleep>0){
  let beforeS=a.asleep
  a.asleep-=dt;a.phase+=dt;a.g.position.set(3.6,0,13.85)
  a.animate(a.phase,'sleep',false)
  if(Math.floor(beforeS/3.2)!=Math.floor(a.asleep/3.2)&&dist(a,p)<8)voice('dad','snore')
  if(a.asleep<=0){
   a.reason='';a.wait=1.5;say(a.name+' woke up!')
   if(!bag.has('Escape rope')&&!mugDrugged){
    objects.find(o=>o.id=='mug').m.visible=true;mugLiquid.material.color.setHex(0x52301b)
    objects.find(o=>o.id=='cabinet').m.visible=true
   }
  }
  return
 }
 let found=false
 if(a.roof){
  if(!terrace(a,dt))return
  found=true
 }else if(a.search&&a.goal&&dist(a,a.goal)<.37){
  const o=a.spot.hide
  if(o){
   if(o.closet)o.openFor=2.3
   a.angle=Math.atan2(o.x-a.x,o.z-a.z);a.reach=.65
   found=hidden&&hidingSpot===o&&level>0
  }
 }
 if(found||sense(a,dt)){
  if(mode==='pc'||mode==='puzzle'){mode='play';$('pc').hidden=$('puzzle').hidden=$('watch').hidden=true;$('hud').hidden=false;keys={}}
  onRoof=false;bathChanged=false
  motion=null;hidden=false;hidingSpot=null;climb=null
  voice(a.name.toLowerCase(),'scold');voice('child','gasp')
  if(--attempts==0)return panel('Back to<br><i>bed</i>',a.name+' caught you. Try a delayed distraction or another route.')
  parents.forEach(home);alarm=washer=0
  // Only a running cycle has consumed the raw item without producing a pickup.
  if(microwaveTimer>0){bag.add('Frozen meat');clearMicrowave()}
  kettle=0;dogBarkTimer=0;dogState=dogFed?'sleep':'idle';windowOpen=false;sash.position.x=0
  objects.find(o=>o.id=='window').label='Open kitchen window';power=true;fridgeOpen=false;objects.find(o=>o.id=='fridge').label='Open fridge'
  for(let d of doors){d.open=false;d.auto=0;d.locked=false;d.obj.label=d.z==0?'Open back door':d.z==15?'Open front door':d==pantry?'Open pantry':'Open door'}
  beginChore(a.name);return
 }
 if(a.search){
  if(a.forgetTimer>0&&(a.forgetTimer-=dt)<=1e-8){
   goHome(a);say(a.name+' stopped searching');return
  }
  if((a.searchTime-=dt)<=0){nextStop(a);return}
 }
 checkEvidence(a)
 // Separate clocks run between scheduled departures. A chase takes priority.
 if(!a.search&&!a.alert)a.routineCD-=dt
 if(!busy(a)){
  const atHome=a.task==='Cooking'||a.task==='Watching TV'
  if(atHome&&a.announceCD<=0&&a.routineCD<=2)queueRoutine(a)
  else if(a.announceCD>0){
   a.announceCD-=dt
   if(a.announceCD<=0){const k=a.announceKind;a.announceKind='';startRoutine(a,k)}
  }
 }
 const homeSpot=a.name=='Mom'?pt(12.2,1.5):pt(3.6,13.25)
 if(!a.goal&&!a.task&&a.alert<=0&&a.wait<=0&&a.announceCD<=0){
  if(dist(a,homeSpot)>.45)seek(a,homeSpot,a.name=='Mom'?'Cooking':'TV')
  else{
   if(a.name=='Mom'){a.task='Cooking';a.taskTimer=6;a.angle=pi}
   else{if(!tv){tv=true;display.color.set(0x819bcb);objects.find(o=>o.id=='tv').label='Switch off TV'}a.task='Watching TV';a.taskTimer=6;a.angle=pi}
  }
 }
 let dest=a.goal||homeSpot,walk=false
 a.reach-=dt
 if(a.look>0)a.look-=dt
 else if(a.wait>0){a.wait-=dt;a.angle+=dt*.96}
 else if(a.taskTimer>0){
  a.taskTimer-=dt
  if(a.task==='Inspecting'&&!a.spot.hide)a.angle+=dt*2.6
  if(a.task=='Watching TV'){
   a.angle=pi
   if(a.name=='Dad'&&mugDrugged){
    a.tvDrink+=dt
    if(a.tvDrink>=3.2){
     mugDrugged=false;mugLiquid.material.color.setHex(0x52301b);kitUnlocked=true
     a.asleep=55;a.task='';a.taskTimer=0;a.goal=null;a.alert=0;a.notice=0;a.reason='Asleep'
     beep(110,.4);say('Dad drank from his mug and fell fast asleep!');return
    }
   }
  }else if(a.task=='Cooking'||a.task=='Watering flowers'||a.task=='Washing hands')a.angle=pi
  else if(a.task=='Bathroom')a.angle=-pi/2
  if(a.taskTimer<=0){
   let finished=a.task;a.task='';a.reason=''
   if(finished==='Inspecting'){nextStop(a);return}
   if(finished==='Phone'||finished==='Laundry'){seek(a,homeSpot,a.name==='Mom'?'Cooking':'TV');return}
   if(finished=='Bathroom'){seek(a,pt(13.9,7.6),'Washing hands');return}
   if(finished=='Watering flowers'){
    seek(a,homeSpot,'Cooking');return
   }
   if(finished=='Washing hands'){
    seek(a,homeSpot,'TV');return
   }
   if(finished=='Cooking'){a.task='Cooking';a.taskTimer=6}
   else if(finished=='Watching TV'){a.task='Watching TV';a.taskTimer=6}
  }
 }else if(dist(a,dest)<.37){
  if(a.search){
   if(a.spot.terrace){a.roof={phase:'up',progress:0,remaining:8};a.goal=null;return}
   a.task='Inspecting';a.taskTimer=2;a.goal=null;return
  }
  if(['Phone','Laundry'].includes(a.reason)){a.task=a.reason;a.taskTimer=4;a.goal=null;return}
  if(a.reason=='Homework'){
   if(studying){
    say(a.name+' saw you studying and left');voice(a.name.toLowerCase(),'homework')
    goHome(a,false);return
   }
   else{
    say(a.name+' found your desk empty • calling '+partner.name+'!');voice(a.name.toLowerCase(),'scold')
    a.saw=true
    if(!partner.alert&&!partner.search&&!partner.roof&&partner.asleep<=0&&partner.lockedIn<=0)beginSearch(partner)
    beginSearch(a);return
   }
  }
  if(a.reason==='Fridge'){
   if(fridgeOpen){
    fridgeOpen=false;sfx('fridge',false);objects.find(o=>o.id==='fridge').label='Open fridge'
    a.reach=.55;say('Mom closed the fridge')
   }
   seek(a,homeSpot,'Cooking');return
  }
  if(a.reason=='Restore power'){power=true;beep(155);say(a.name+' restored house power')}
  if(a.reason=='Checking pantry'&&pantry.open&&![p,...parents].some(x=>overlap(pantry,x,.39)))toggle(pantry,false)
  if(a.reason=='TV'){a.returning=false;if(!tv){tv=true;display.color.set(0x819bcb);objects.find(o=>o.id=='tv').label='Switch off TV'}a.goal=null;a.task='Watching TV';a.taskTimer=7;a.tvDrink=0;a.angle=pi;return}
  if(a.reason=='Cooking'){a.returning=false;a.goal=null;a.task='Cooking';a.taskTimer=7;a.angle=pi;return}
  if(a.reason=='Watering flowers'){a.goal=null;a.task='Watering flowers';a.taskTimer=12;a.angle=pi;return}
  if(a.reason=='Bathroom'){a.goal=null;a.task='Bathroom';a.taskTimer=10;a.angle=-pi/2;return}
  if(a.reason=='Washing hands'){a.goal=null;a.task='Washing hands';a.taskTimer=3.5;a.angle=pi;return}
  if(level&&['Noise','Footsteps','Open window'].includes(a.reason)){
   beginSearch(a);a.wait=.85;return
  }
  if(a.goal){a.goal=null;a.alert=0}
  a.wait=a.reason?2.4:1.2;a.reason='';a.recalc=0
 }else{
  a.recalc-=dt
  if(a.recalc<=0){a.route=route(a,dest);a.recalc=.35}
  let t=clear(a,dest,false)?dest:a.route.findLast(n=>clear(a,n,false))||dest
  a.angle=Math.atan2(t.x-a.x,t.z-a.z)
  let v=Math.min(dist(a,t),dt*(a.alert>0?3.18:a.goal?1.86:a.name=='Mom'?1.17:1.04))
  let n=pt(a.x+v*Math.sin(a.angle),a.z+v*Math.cos(a.angle))
  let door=doors.find(o=>!o.open&&overlap(o,n,.65)&&(o!==pantry||room(dest)==5))
  if(door===pantry&&(door.locked||!bag.has("Pantry key"))){if(a.search){nextStop(a);return}a.goal=null;a.reason="";a.recalc=0;a.wait=1;return}
  if(door){toggle(door,true,true);if(door===bathroom&&a.reason==='Bathroom'){door.auto=0;bathChanged=false}a.reach=.48}
  if(free(n,.205)&&!blocked(n,.22)){Object.assign(a,n);walk=v>0}
 }
 let vx=a.x,vz=a.z
 if(a.task=='Watching TV'){vx=3.6;vz=13.85}
 else if(a.task=='Bathroom'){vx=17.02;vz=9.64}
 a.g.position.set(vx,0,vz);a.g.rotation.y+=Math.atan2(Math.sin(a.angle-a.g.rotation.y),Math.cos(a.angle-a.g.rotation.y))*Math.min(1,dt*12)
 let last=a.phase;a.phase+=dt*(walk?(a.alert?11:6.4):1.6)
 if(walk&&dist(a,p)<9&&Math.floor(last/pi)!=Math.floor(a.phase/pi))stepSfx(a.name.toLowerCase(),a.alert?'run':'walk',Math.max(.2,1-dist(a,p)/10))
 if(!walk&&dist(a,p)<7.5&&Math.floor(last/4.2)!=Math.floor(a.phase/4.2)){
  if(a.task=='Cooking')sfx('cook')
  else if(a.task=='Watering flowers')sfx('water')
  else if(a.task=='Washing hands')sfx('wash')
  else if(a.task=='Watching TV'&&tv)sfx('tv',true)
 }
 const anim=walk?(a.alert>0?'chase':'walk'):a.task=='Cooking'?'cook':a.task=='Watering flowers'?'water':a.task=='Watching TV'?'tv':a.task=='Bathroom'?'toilet':a.task=='Washing hands'?'wash':'idle'
 a.animate(a.phase,anim,a.reach>0)
}
function highlight(o){
 if((highlighted?.m??null)===(o?.m??null))return
 if(highlighted){
  const {m,scale,color,opacity}=highlighted
  m.scale.copy(scale);m.material.color.copy(color);m.material.opacity=opacity
 }
 highlighted=null
 if(!o)return
 const m=o.m
 highlighted={m,scale:m.scale.clone(),color:m.material.color.clone(),opacity:m.material.opacity}
 m.material.opacity=1;m.material.color.setHex(0xfff8cb);m.scale.multiplyScalar(1.45)
}
function target(){
 let best=null,score=Infinity
 for(const o of objects){
 if(!o.m.visible)continue
 let d=dist(o,p)
 if(d>(o.id=='window'?2.65:1.65))continue
 if(o.id=='stairs'&&(p.z>4.52||Math.abs(p.x-o.x)>1.15))continue
 if(!o.door&&o.id!='window'&&!clear(p,o))continue
 if(o.id=='window'&&Math.abs(p.x-o.x)>1.35)continue
 const forward=(o.x-p.x)*Math.sin(yaw)-(o.z-p.z)*Math.cos(yaw)
 // Use angular error so close objects beside the camera cannot steal focus.
 const across=(o.x-p.x)*Math.cos(yaw)+(o.z-p.z)*Math.sin(yaw)
 const horizontal=Math.abs(Math.atan2(across,forward))
 const vertical=Math.abs(Math.atan2(o.y-cam.position.y,d)-pitch)
 const large=o.door||['hide','window','stairs','ladder','gate','fence'].includes(o.id)
 const margin=large?.39:mobile?.26:.21
 if(horizontal>margin||vertical>(large?.72:.45))continue
 const rank=Math.hypot(horizontal,vertical)+d*.035
 if(rank<score){score=rank;best=o}
 }
 return best
}
let foot=0,heartCD=0,lastInfo='',lastStatus=''
function tick(dt){
 time+=dt;slide(dt)
 sash.position.x=T.MathUtils.damp(sash.position.x,windowOpen?2.42:0,12,dt)
 if(sash.position.x>=2.26)clearContext('window')
 fridgeDoor.rotation.y=T.MathUtils.damp(fridgeDoor.rotation.y,fridgeOpen?1.45:0,8,dt)
 deskDrawer.position.z=T.MathUtils.damp(deskDrawer.position.z,drawerOpen?1.16:.74,10,dt)
 nightDrawer.position.z=T.MathUtils.damp(nightDrawer.position.z,nightOpen?5.92:5.56,10,dt)
 if(climb){
 climb.t=Math.min(1,climb.t+dt*1.35)
 let u=T.MathUtils.smoothstep(climb.t,0,1)
 p=pt(T.MathUtils.lerp(climb.start.x,climb.end.x,u),T.MathUtils.lerp(climb.start.z,climb.end.z,u))
 if(climb.t>=1)climb=null
 }
 if(kettle>0&&(kettle-=dt)<=0){noise(pt(11.8,1.65),14);beep(1160,.9);say('Kettle whistling in the kitchen')}
 if(microwaveTimer>0){
  microwaveGlow.color.setHex(power?0xffa64d:0x202433)
  if(power&&(microwaveTimer-=dt)<=0){
   microwaveTimer=0;microwaveDone=true;microwaveGlow.color.setHex(0x66ff99)
   objects.find(o=>o.id=='microwave').label='Take warm meat'
   noise(pt(15.5,1.5),10);beep(1040,.4);say('Microwave beeped! Take the Warm meat')
  }
 }
 dogBarkCD=Math.max(0,dogBarkCD-dt)
 if(dogFed){
  if(dogEatTimer>0){dogEatTimer-=dt;dogState='eat'}else dogState='sleep'
 }else{
  if(dogBarkTimer>0)dogBarkTimer-=dt
  if(!chore&&level>0&&!onRoof&&!motion&&dist(p,pt(-2,-1.5))<(sneak?2:4.2)){
   dogState='bark';dogBarkTimer=2
   if(dogBarkCD<=0){dogBarkCD=6;sfx('bark');noise(pt(-2,-1.5),14);say('The dog is barking!')}
  }else if(dogBarkTimer<=0)dogState='idle'
 }
 dogActor.animate(time,dogState)
 for(let o of objects)if(o.closet){
 o.openFor=Math.max(0,o.openFor-dt)
 if(!motion||motion.kind!='hide'||hidingSpot!==o)for(let g of o.closet)g.rotation.y=T.MathUtils.damp(g.rotation.y,o.openFor?-g.userData.side*1.38:0,7,dt)
 }
 if(msg>0&&(msg-=dt)<=0){$('msg').textContent='';contextMessage=null}
 if(washer>0&&(washer-=dt)<=0){
  beep(820);say('The washer finished')
  if(!busy(parents[0]))distract(parents[0],pt(12.25,8.05),'Laundry')
 }
 if(alarm>0){
  alarm=Math.max(0,alarm-dt)
  if(!alarm){noise(pt(1.9,1.72),16);beep(930);say('The desk alarm rang')}
  if(mode==='pc'&&!$('securityview').hidden)updateAlarmButton()
 }
 if(mode!=='play')releaseTouch()
 let f=+!!keys.KeyW-!!keys.KeyS+axisY,h=+!!keys.KeyD-!!keys.KeyA+axisX,run=((keys.ShiftLeft||keys.ShiftRight)||sprinting)&&!sneak
 if(chore?.kind==='laps')run=true
 let v=dt*(motion||hidden||studying||climb||chore?.kind==='situps'?0:sneak?1.55:run?5:3.2)/Math.max(1,Math.hypot(f,h))
 let x=p.x+v*(f*Math.sin(yaw)+h*Math.cos(yaw)),z=p.z+v*(-f*Math.cos(yaw)+h*Math.sin(yaw))
 let old=pt(p.x,p.z)
 if(onRoof){p.x=T.MathUtils.clamp(x,.29,17.71);p.z=T.MathUtils.clamp(z,.31,14.7)}
 else {if(free(pt(x,p.z))&&!blocked(pt(x,p.z),.24))p.x=x
 if(free(pt(p.x,z))&&!blocked(pt(p.x,z),.24))p.z=z}
 let moving=dist(p,old)>.0001
 if(!onRoof&&!climb&&(foot-=dt)<=0&&moving){
  if(!chore&&!sneak)noise(p,run?7:4,!run)
  foot=sneak?.62:run?.36:.65
  stepSfx('child',sneak?'sneak':run?'run':'walk')
 }
 if(level>0&&parents.some(a=>a.notice>.45||a.alert>0)){if((heartCD-=dt)<=0){voice('child','heart');heartCD=.75}}
 arms.update(dt,time,moving,sneak,run)
 if(motion)animateMotion(dt)
 else{
 const rest=hidden&&hidingSpot?hidingPose(hidingSpot):null
 const porch=!onRoof&&Math.abs(p.x-9)<1.05&&p.z>15&&p.z<16.8?Math.min((p.z-15)*.7,(16.8-p.z)*.36,.21):0
 cam.position.set(rest?rest[0]:p.x,rest?rest[1]:(onRoof?3.54:climb?.78*Math.sin(pi*climb.t):porch)+(studying?1.13:sneak?.96:1.52)+(moving?.024*Math.sin(time*11):0),rest?rest[2]:p.z)
 cam.rotation.set(pitch,-yaw,0,'YXZ')
 }
 if(chore)updateChore(dt)
 near=chore||motion||climb||onRoof||hidden||studying?null:target()
 highlight(near)
 const roofAction=dist(p,ladderTop)<1.72?'Descend ladder':dist(p,stairTop)<1.55?'Walk down stairs':p.z>13&&Math.abs(p.x-9)<2?(bag.has('Escape rope')?'Lower rope & escape':'Need Escape rope (living room box)'):''
 const label=motion||climb?'':onRoof?roofAction:hidden?'Leave hiding place':studying?'Get up':near?.label
 if(mobile){
  $('tclimb').hidden=!(near?.id==='window'&&windowOpen)
  $('tsneak').setAttribute('aria-pressed',sneak)
  $('tsneak').textContent=sneak?'Stand':'Sneak'
  $('tuse').textContent=hidden?'Leave':studying?'Get up':'Use'
 }
 $('dot').classList.toggle('ready',!!label)
 $('hint').textContent=motion?(motion.kind=='hide'?(motion.leaving?'Leaving cover…':'Getting into cover…'):motion.down?'Descending…':'Climbing…'):label?(mobile?'Use • '+label.replace('Right-click to climb','Tap Climb'):'Left-click • '+label):onRoof?'Walk to the front edge above the main door':''
 if(!chore)for(let a of parents){parent(a,dt);if(mode==='end'||chore)return}
 const statusHTML=parents.map(a=>'<div>'+a.name+' · '+(a.asleep>0?'Asleep ('+Math.ceil(a.asleep)+'s)':a.lockedIn>0?'Trapped ('+Math.ceil(a.lockedIn)+'s)':a.alert?'Chasing':a.notice>.2?'Suspicious':a.look>0?'Listening':a.search&&a.forgetTimer>0?a.reason+' '+Math.ceil(a.forgetTimer)+'s':a.task||a.reason||(a.wait>0?'Looking':'Patrol'))+'<meter value="'+a.notice+'" max="1"></meter></div>').join('')
 if(statusHTML!==lastStatus||chore){$('danger').innerHTML=statusHTML;lastStatus=chore?'':statusHTML}
 const pin=chore?'':journal.pinned(progress())
 const infoHTML='<b>'+names[onRoof?11:room(p)]+' • '+(hidden?'Hidden':studying?'Studying':sneak?'Sneaking':run?'Running':'Walking')+'</b>'+(pin?'<div class="pinned">'+pin+'</div>':'')+'<br>'+([...bag].join(' · ')||(mobile?'Tap Plans':'Q • Escape plans'))+(clues.size?'<div id="clues">Clues: '+[...clues].join(' · ')+'</div>':'')+'<br><small>'+levels[level]+'　'+(level?'♥ '.repeat(attempts):'Free exploration')+(alarm>0?'　Alarm '+Math.ceil(alarm):'')+'</small>'
 if(infoHTML!==lastInfo){$('info').innerHTML=infoHTML;lastInfo=infoHTML}
 if(mode==='pc'||mode==='puzzle'){
  $('watch').hidden=false
  $('watch').textContent=($('msg').textContent||'')+'   '+Array.from($('danger').children,x=>x.textContent).join('  /  ')
 }
 if(chore)choreHUD()
 $('hud').classList.toggle('concealed',hidden)
 const activeRoom=onRoof?-1:room(p)
 if(activeRoom!==lastMapRoom||mobile!==lastMapMobile)drawMapBg(activeRoom)
 let m=$('map').getContext('2d')
 m.drawImage(mapBg,0,0)
 m.save();m.translate(69,79);m.scale(9,9)
 for(let d of doors){m.fillStyle=d.open?'#97d7ac':'#f4a76f';m.fillRect(d.x-(d.a?.13:.8),d.z-(d.a?.8:.13),d.a?.26:1.6,d.a?1.6:.26)}
 m.fillStyle=windowOpen?'#92ffbf':'#78d6fc';m.fillRect(13,-.16,2.5,.32)
 for(let o of objects)if(o.m.visible&&!o.door&&o.id!='light'){m.fillStyle='#'+o.m.material.color.getHexString();m.fillRect(o.x-.27,o.z-.27,.54,.54)}
 if(chore?.target){m.fillStyle='#ffc15e';m.beginPath();m.arc(chore.target.x,chore.target.z,.82,0,2*pi);m.fill()}
 for(let n of [...parents,p]){m.save();m.translate(n.x,n.z);m.rotate(n==p?yaw:pi-n.angle);m.fillStyle=n==p?'white':n.name=='Mom'?'#ff86ad':'#6ebaff';m.beginPath();m.moveTo(0,-.93);m.lineTo(.54,.61);m.lineTo(-.54,.61);m.fill();m.restore()}
 m.restore()
}
let mapBg=null,lastMapRoom=-2,lastMapMobile=null,lastBulbMask=-1
function drawMapBg(activeRoom){
 if(!mapBg){mapBg=document.createElement('canvas');mapBg.width=mapBg.height=300}
 const c=mapBg.getContext('2d')
 c.fillStyle='#101b2c';c.fillRect(0,0,300,300)
 c.save();c.translate(69,79);c.scale(9,9)
 c.fillStyle='#476246';c.fillRect(-6,-5,30,26)
 c.fillStyle='#838786';c.fillRect(18,12,4,9)
 rooms.forEach(([x,z,w,d],i)=>{c.fillStyle=activeRoom===i?'#856247':'#31445e';c.fillRect(x,z,w,d)})
 c.fillStyle='#131d2f';for(let b of walls)c.fillRect(b.x-b.w,b.z-b.d,b.w*2+.055,b.d*2+.055)
 c.textAlign='center';c.font='1px system-ui';c.fillStyle='white'
 for(let [x,z,label] of [[3.8,2.66,'Andrey'],[3.8,9.23,'Parents'],[4,11.99,'Living'],[14,2.91,'Kitchen'],[14,8.74,'Bath'],[13.7,13.39,'Pantry'],[9,7.5,'Hall'],[9,-2.8,'Backyard'],[9,18.55,'Front yard'],[20,19.85,'Car'],[-2,-3.7,'Doghouse'],[16,-2.5,'Ladder'],[20,3.5,'Stairs']])c.fillText(label,x,z)
 c.restore();c.fillStyle='#ffdf9c';c.font='bold 11px system-ui';c.textAlign='center';c.fillText(mobile?'N  ↑      •      TAP TO RESIZE':'N  ↑      •      M   TOGGLE MAP',150,21);c.fillText('GATE',150,284)
 lastMapRoom=activeRoom;lastMapMobile=mobile
}
let last=performance.now()
function frame(t){
 // Paused and finished scenes sit behind static menus. Only the SVG lanterns move.
 if((mode==='pause'||mode==='end'||mode==='lock'||mode==='colorlock')&&lastRenderMode===mode){
  last=t;requestAnimationFrame(frame);return
 }
 lastRenderMode=mode
 if(mode=='title'){cam.position.set(6.32,1.68,4.13);cam.lookAt(2.13,1.31,1.88);andrey.animate(t*.0015,'idle')}
 andrey.g.visible=mode=='title'
 arms.g.visible=mode=='play'&&!hidden&&!motion&&!studying&&!climb
 if(['play','pc','puzzle'].includes(mode)){
  const dt=Math.min(.25,(t-last)/1000)
  // Keep timers close to elapsed play time on slower phones without skipping collisions.
  const steps=Math.max(1,Math.ceil(dt/.05))
  for(let i=0;i<steps&&mode!=='end';i++)tick(dt/steps)
  if(mode==='pc'&&!$('dino').hidden)dino.frame(dt)
 }
 for(let o of objects){o.m.rotation.y=t*.002;if(o.id=='hide')o.m.visible=o!==hidingSpot}
 monitor.visible=power&&!pcAsleep
 lamp.intensity=power&&lights[0].intensity?2:0
 let bulbMask=0;for(let i=0;i<lights.length;i++)if(power&&lights[i].intensity)bulbMask|=1<<i
 if(bulbMask!==lastBulbMask){
  lastBulbMask=bulbMask
  lights.forEach((l,i)=>{const on=(bulbMask&(1<<i))!==0;l.visible=power;bulbs[i].material.color.set(on?0xffecbf:0x544044).multiplyScalar(on?2.8:1)})
 }
 last=t;updateLight(cam,power);living(t);drawView(t);requestAnimationFrame(frame)
}
if(r)requestAnimationFrame(frame)
// Track the two thumbs independently, including touches that leave the pad.
const stick=$('stick'),knob=stick.firstElementChild
let moveId=null,look=null,axisX=0,axisY=0,sprinting=false
function releaseStick(){
 moveId=null;axisX=axisY=0;sprinting=false
 knob.style.transform='';stick.classList.remove('fast')
}
function releaseTouch(){releaseStick();look=null}
function steer(e){
 if(e.pointerId!==moveId)return
 const b=stick.getBoundingClientRect(),[x,y]=prefs.delta(e.clientX-b.left-b.width/2,e.clientY-b.top-b.height/2)
 const d=Math.hypot(x,y),r=b.width*.34,scale=Math.min(1,r/Math.max(1,d))
 knob.style.transform='translate('+x*scale+'px,'+y*scale+'px)'
 const magnitude=Math.min(1,Math.max(0,(d/r-.12)/.88))/Math.max(d,1)
 axisX=x*magnitude;axisY=-y*magnitude
 sprinting=d>b.width*.51;stick.classList.toggle('fast',sprinting&&!sneak)
}
stick.onpointerdown=e=>{
 if(mode!=='play'||moveId!==null)return
 e.preventDefault();moveId=e.pointerId;stick.setPointerCapture(moveId);steer(e)
}
stick.onpointermove=steer
stick.onpointercancel=stick.onlostpointercapture=stick.onpointerup=e=>{if(moveId===e.pointerId)releaseStick()}
surface.onpointerdown=e=>{
 if(e.pointerType==='mouse'||mode!=='play')return
 e.preventDefault()
 if(look)return
 surface.setPointerCapture(e.pointerId)
 look={id:e.pointerId,x:e.clientX,y:e.clientY}
}
surface.onpointermove=e=>{
 if(look?.id!==e.pointerId||mode!=='play')return
 const sensitivity=prefs.response*2.5/Math.min(620,Math.max(350,Math.min(innerWidth,innerHeight)))
 const [dx,dy]=prefs.delta(e.clientX-look.x,e.clientY-look.y)
 if(!motion&&!climb)rotateView(dx*sensitivity,dy*sensitivity)
 look.x=e.clientX;look.y=e.clientY
}
surface.onpointercancel=surface.onlostpointercapture=surface.onpointerup=e=>{if(look?.id===e.pointerId)look=null}
for(const [id,action] of Object.entries({
 tuse:()=>interact(0),tclimb:()=>interact(2),tsneak:()=>press('KeyC'),
 tplans:()=>press('KeyQ'),twhistle:()=>press('Space'),map:()=>press('KeyM')
})){
 $(id).onclick=()=>{if(mobile&&mode==='play')action()}
}
document.addEventListener('visibilitychange',()=>{
 if(document.hidden){keys={};releaseTouch();if(mode==='play')plans()}
})
