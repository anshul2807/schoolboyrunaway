// One checklist supplies both the paused journal and the pinned HUD objective.
export const deskNote='Check the kitchen calendar and magnets. Look for the rope box by the TV once Dad falls asleep.'
const routes=['Front gate','Side fence','Pantry tunnel','Roof escape']
const tips=[
 'The magnets are in left-to-right order. The gate needs both a physical key and a disarmed latch.',
 'The circled date is a four-digit PIN. Keep any leading zero. The car is in the driveway.',
 'The microwave needs power. Its beep attracts attention, so be ready to move. Search the doghouse again after feeding the dog.',
 'Dad drinks from his mug while he watches TV. The rope box is near the TV. Reach the roof by ladder or stairs.'
]
const endings=[
 'The latch clicks. You dash through the gate and catch up with your friends on the bridge just as the last float passes.',
 'You squeeze through the fence, brush the leaves off your shirt and follow the lanterns to your friends at the bridge.',
 'You crawl out of the tunnel with dusty knees. Your friends wave from the bridge, their lanterns glowing over the river.',
 'You slide down the rope and race to the bridge. Your friends saved you the last lantern.'
]
const symbols=[
 'M3 21V5h3v16M18 21V5h3v16M6 9Q12 2 18 9V20H6ZM12 6v14M9 9v11M15 9v11',
 'M3 21V6l2-3 2 3v15M10 21V6l2-3 2 3v15M17 21V6l2-3 2 3v15M2 10h20M2 17h20',
 'M2 21v-9a10 10 0 0 1 20 0v9ZM7 21v-9a5 5 0 0 1 10 0v9M2 12h5M17 12h5M12 2v5',
 'M2 12 12 3l10 9M5 10v11h14V10M9 21v-7h6v7M16 6V3h3v6'
]
function steps(i,state){
 const {bag,clues,toolboxOpen,gateLatchOff,pcUnlocked,safeOpen,microwaveTimer,microwaveDone,dogFed,
        mugDrugged,tv,kitUnlocked,power,outside,onRoof,windowOpen}=state
 const has=item=>bag.has(item)
 const known=prefix=>[...clues].some(s=>s.startsWith(prefix))
 const outsideStep=[outside,windowOpen?'Climb out the kitchen window':'Slip out through the kitchen window']
 const key=has('Gate key'),rope=has('Escape rope'),fed=dogFed||has('Crowbar')
 const cooked=has('Warm meat')||fed
 switch(i){
 case 0:return [
  [known('Magnets:')||toolboxOpen,'Read the fridge magnets'],
  [toolboxOpen,'Open the living room toolbox'],
  [key,'Get the gate key from the bathroom drain'],
  [known('PC pass:')||pcUnlocked||gateLatchOff,'Check the nightstand in the parents’ room'],
  [gateLatchOff,power?'Disarm the gate on Andrey’s PC':'Restore power at the backyard fuse box'],
  outsideStep,[false,'Use the key at the front gate']]
 case 1:return [
  [known('Safe PIN:')||safeOpen,'Read the kitchen calendar'],
  [safeOpen,'Open the parents’ wall safe'],
  [outside||has('Pliers'),outsideStep[1]],
  [has('Pliers'),'Search the car trunk for pliers'],
  [false,'Cut through the loose fence by the driveway']]
 case 2:return [
  [cooked||microwaveDone||microwaveTimer>0||has('Frozen meat'),'Take frozen meat from the fridge'],
  [cooked||microwaveDone,microwaveTimer>0?'Wait for the microwave beep':power?'Thaw the meat in the microwave':'Restore power at the backyard fuse box'],
  [cooked,'Collect warm meat from the microwave'],
  [outside||fed,outsideStep[1]],
  [fed,'Feed the backyard dog'],
  [has('Crowbar'),'Search the doghouse for the crowbar'],
  [has('Pantry key'),'Search the vase in the parents’ room'],
  [false,'Open the pantry trapdoor and light the grid']]
 case 3:return [
  [rope||kitUnlocked||mugDrugged||has('Sleeping pills'),'Check the bathroom medicine cabinet'],
  [rope||kitUnlocked||mugDrugged,'Put the sleeping pills in Dad’s mug'],
  [rope||kitUnlocked,tv?'Wait for Dad to fall asleep':'Switch on the living room TV'],
  [rope,'Take the rope from the box by the TV'],
  outsideStep,[onRoof,'Use the backyard ladder or outside stairs'],
  [false,'Lower the rope above the front door']]
 }
}
export function escapeJournal($){
 const store='lantern-night.escapes.v1'
 const wins=new Set()
 try{
  const saved=JSON.parse(localStorage.getItem(store))
  if(Array.isArray(saved))for(const name of routes)if(saved.includes(name))wins.add(name)
 }catch{}
 let pin=null
 function reset(){
  pin=null
  $('menu').classList.remove('victory')
 }
 function pinned(state){
  return pin===null?'':steps(pin,state).find(([done])=>!done)[1]
 }
 function show(state,level){
  const journal=$('journal')
  journal.hidden=false
  const advice=level?'Stay out of sight. Parents search for 30 seconds after losing you. Sit at your desk for homework checks. Close the pantry door behind a parent to trap them temporarily.':'Explore safely. Parents react to distractions but cannot catch you.'
  journal.innerHTML='<div class="routes"></div><div class="notes"><p><strong>'+ (level?'Stealth':'Practice')+'</strong> '+advice+'</p><p>Try the washer to draw Mom away, the PC to message Dad or the bell to bring Mom outside.</p></div>'
  const notes=journal.querySelector('.notes')
  if(state.clues.size){
   const note=document.createElement('p')
   note.textContent=[...state.clues].map(s=>s==='Desk clue'?deskNote:s).join('  •  ')
   notes.prepend(note)
  }
  routes.forEach((name,i)=>{
   const list=steps(i,state),next=list.find(([done])=>!done)[1]
   const card=document.createElement('article')
   card.innerHTML='<header><svg aria-hidden="true" viewBox="0 0 24 24"><path d="'+symbols[i]+'"/></svg>'+
    '<h2>'+name+(wins.has(name)?' <span title="Escaped before" aria-label="Escaped before">✓</span>':'')+'</h2>'+
    '<button aria-label="Pin '+name+'"></button></header><p>'+next+'</p>'+
    '<details><summary>Show steps</summary><ul>'+list.map(([done,task])=>'<li>'+(done?'<s>'+task+'</s>':task)+'</li>').join('')+
    '</ul><details><summary>Extra hint</summary><p>'+tips[i]+'</p></details></details>'
   const details=card.querySelector('details')
   details.ontoggle=()=>{details.firstChild.textContent=details.open?'Hide steps':'Show steps'}
   card.querySelector('button').onclick=()=>{pin=pin===i?null:i;refresh()}
   journal.querySelector('.routes').append(card)
  })
  function refresh(){
   journal.querySelectorAll('article button').forEach((button,i)=>{
    button.setAttribute('aria-pressed',String(pin===i))
    button.textContent=pin===i?'Pinned':'Pin'
   })
  }
  refresh()
 }
 function complete(name){
  wins.add(name)
  try{localStorage.setItem(store,JSON.stringify([...wins]))}catch{}
  $('menu').classList.add('victory')
  const record=$('record')
  record.hidden=false
  record.innerHTML='<p>'+endings[routes.indexOf(name)]+'</p><strong>Escapes found · '+wins.size+' / 4</strong><ul>'+
   routes.map(route=>'<li class="'+(wins.has(route)?'found':'')+'">'+(wins.has(route)?'✓ ':'○ ')+route+'</li>').join('')+'</ul>'
 }
 return {show,pinned,reset,complete}
}
