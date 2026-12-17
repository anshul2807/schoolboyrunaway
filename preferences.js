// The background loop uses a soft plucked melody over sustained chords.
// Build it once so a slow rendering frame cannot interrupt the rhythm.
function score(ctx){
 const rate=22050,beat=.72
 const data=ctx.createBuffer(1,Math.round(rate*beat*32),rate)
 const samples=data.getChannelData(0)
 function note(at,midi,length,amp){
  const start=Math.round(at*beat*rate),omega=2*Math.PI*440*2**((midi-69)/12)
  for(let i=0;i<rate*length;i++){
   const t=i/rate
   const envelope=Math.min(1,t/.035)*Math.exp(-3*t/length)*Math.min(1,(length-t)*6)
   samples[(start+i)%samples.length]+=amp*envelope*(Math.sin(omega*t)+.17*Math.sin(2*omega*t))
  }
 }
 const chords=[[45,52,60],[41,48,57],[48,55,64],[43,50,59]]
 const tune=[76,72,71,69,72,69,67,64,67,72,76,79,74,71,67,71]
 chords.forEach((chord,i)=>{
  chord.forEach((key,j)=>note(i*8+j*.28,key,5.8,.038))
  for(let j=0;j<4;j++)note(i*8+[0,2.5,4,7][j],tune[i*4+j],2.3,.053)
 })
 const source=ctx.createBufferSource()
 source.buffer=data;source.loop=true
 return source
}

export function preferences($,mobile){
 const defaults={music:30,sound:85,response:100,fullscreen:true}
 const key='lantern-night.preferences.v1'
 const values={...defaults}
 try{
  const saved=JSON.parse(localStorage.getItem(key))
  for(const k in values)if(typeof saved?.[k]===typeof defaults[k])values[k]=saved[k]
 }catch{}
 let ctx,effects,music,track,started=false,rotated=false
 function mix(){
  if(!ctx)return
  effects.gain.setTargetAtTime(values.sound/100,ctx.currentTime,.015)
  music.gain.setTargetAtTime(values.music/100,ctx.currentTime,.04)
 }
 function enableAudio(){
  const Audio=window.AudioContext||window.webkitAudioContext
  if(!Audio)return
  if(!ctx){
   ctx=new Audio()
   effects=ctx.createGain();music=ctx.createGain()
   effects.gain.value=music.gain.value=0
   effects.connect(ctx.destination);music.connect(ctx.destination)
   mix()
  }
  if(!track&&values.music){
   track=score(ctx);track.connect(music);track.start()
  }
  ctx.resume().catch(()=>{})
  return ctx
 }
 function render(){
  for(const id of ['music','sound','response']){
   $(id).value=values[id]
   values[id]=Number($(id).value)
   $(id+'Value').textContent=values[id]===0?'Muted':values[id]+'%'
  }
  $('fullscreen').checked=values.fullscreen
 }
 function persist(){
  render();mix()
  try{localStorage.setItem(key,JSON.stringify(values))}catch{}
 }
 const full=()=>document.fullscreenElement||document.webkitFullscreenElement
 async function enter(){
  started=true
  window.onresize()
  const root=document.documentElement
  const request=root.requestFullscreen||root.webkitRequestFullscreen
  if(values.fullscreen&&!full()&&request){
   try{await request.call(root,{navigationUI:'hide'})}catch{}
  }
  if(mobile&&values.fullscreen&&full()){
   try{await screen.orientation?.lock?.('landscape')}catch{}
  }
 }
 async function leave(){
  try{screen.orientation?.unlock?.()}catch{}
  const quit=document.exitFullscreen||document.webkitExitFullscreen
  if(full()&&quit)try{await quit.call(document)}catch{}
 }
 function viewport(){
  rotated=mobile&&started&&innerHeight>innerWidth
  document.body.classList.toggle('rotated',rotated)
  document.body.classList.toggle('wide',rotated||innerWidth>=innerHeight)
  return rotated?[innerHeight,innerWidth]:[innerWidth,innerHeight]
 }
 function delta(x,y){return rotated?[y,-x]:[x,y]}
 $('openSettings').onclick=()=>{
  $('menu').inert=true
  $('settings').hidden=false
  $('doneSettings').focus({preventScroll:true})
 }
 $('settings').onkeydown=e=>{
  if(e.key!=='Tab')return
  const first=$('music'),last=$('doneSettings')
  if(e.shiftKey&&e.target===first){e.preventDefault();last.focus()}
  else if(!e.shiftKey&&e.target===last){e.preventDefault();first.focus()}
 }
 $('doneSettings').onclick=()=>{
  $('settings').hidden=true
  $('menu').inert=false
  $('openSettings').focus({preventScroll:true})
 }
 for(const id of ['music','sound','response']){
  $(id).oninput=()=>{
   values[id]=Number($(id).value);persist()
   if(id==='music')enableAudio()
  }
 }
 $('sound').onchange=()=>{
  if(!enableAudio())return
  const tone=ctx.createOscillator(),gain=ctx.createGain()
  gain.gain.value=.06;gain.gain.exponentialRampToValueAtTime(.001,ctx.currentTime+.15)
  tone.connect(gain).connect(effects);tone.start();tone.stop(ctx.currentTime+.16)
 }
 $('fullscreen').onchange=()=>{
  values.fullscreen=$('fullscreen').checked;persist()
  if(!values.fullscreen)leave()
  else if(started)enter()
 }
 $('defaults').onclick=()=>{
  Object.assign(values,defaults);persist();enableAudio()
 }
 document.addEventListener('visibilitychange',()=>{
  if(ctx)(document.hidden?ctx.suspend():ctx.resume()).catch(()=>{})
 })
 render()
 return {enter,enableAudio,viewport,delta,get effects(){return effects},get response(){return values.response/100}}
}
