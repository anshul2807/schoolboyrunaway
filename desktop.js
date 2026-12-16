// Click-to-jump runner. All time comes from the game's simulation.
export function runner(canvas,beep){
 const c=canvas.getContext('2d')
 let y,v,x,score,best=0,state
 function reset(){y=v=score=0;x=395;state='ready'}
 reset()
 function jump(){
  if(state=='over')reset()
  state='run'
  if(!y){v=301;beep(513,.08)}
 }
 canvas.onclick=jump
 function frame(dt){
  if(state=='run'){
   v-=850*dt;y=Math.max(0,y+v*dt);x-=dt*Math.min(345,170+score*9)
   if(x<76&&x>40&&y<27){state='over';beep(138)}
   if(x<-20){score++;best=Math.max(best,score);x=360+Math.random()*90}
  }
  c.fillStyle='#ffedc8';c.fillRect(0,0,440,162)
  c.fillStyle='#ffb667';c.beginPath();c.arc(349,56,25,0,7);c.fill()
  c.fillStyle='#d7aa81'
  for(let i=0;i<6;i++){c.beginPath();c.moveTo(i*97-70,131);c.lineTo(i*97,71+i%3*13);c.lineTo(i*97+68,131);c.fill()}
  c.fillStyle='#183046';c.fillRect(0,131,440,3)
  c.font='bold 14px monospace';c.fillText('SCORE '+score+'   BEST '+best,14,23)
  let h=131-Math.round(y)
  c.fillRect(52,h-20,20,14);c.fillRect(65,h-32,15,17);c.fillRect(44,h-23,10,7)
  c.fillRect(54,h-7,5,7);c.fillRect(65,h-7,5,y||Math.floor(x/20)%2?4:7)
  c.fillStyle='#fff';c.fillRect(73,h-29,3,3)
  c.fillStyle='#246359';c.fillRect(x,103,8,28);c.fillRect(x-6,115,15,5);c.fillRect(x-6,110,4,7)
  if(state!='run')c.fillText(state=='ready'?'Click to jump':'Game over · click to retry',113,57)
 }
 return {frame,reset,jump}
}

export function circuit(id,host,done,beep){
 const pipes=id=='drain'
 const rotate=m=>((m<<1)&15)|(m>>3)
 // N E S W ports, or a nine-lamp board scrambled by reversible moves.
 const cells=pipes?[6,12,5,9,5,6,5,3,9]:Array(9).fill(1)
 const adjacent=(i,j)=>Math.abs(i%3-j%3)+Math.abs(Math.floor(i/3)-Math.floor(j/3))===1
 function move(i){
  if(pipes)cells[i]=rotate(cells[i])
  else cells.forEach((_,j)=>{if(i===j||adjacent(i,j))cells[j]^=1})
 }
 if(pipes)cells.forEach((_,i)=>{for(let j=Math.floor(Math.random()*4);j;j--)move(i)})
 else for(let i of [0,1,2].map(row=>3*row+Math.floor(Math.random()*3)))move(i)
 function flow(){
  const wet=new Set()
  if(cells[3]&8)wet.add(3)
  for(let i of wet) [ -3,1,3,-1 ].forEach((delta,d)=>{
   let j=i+delta
   if(adjacent(i,j)&&(cells[i]&(1<<d))&&(cells[j]&(1<<((d+2)%4))))wet.add(j)
  })
  return wet
 }
 const solved=wet=>pipes?wet.has(5)&&(cells[5]&2):cells.every(Boolean)
 if(solved(flow()))move(3)
 function draw(){
  const wet=flow()
  host.className=pipes?'pipes':'lamps'
  host.replaceChildren()
  cells.forEach((m,i)=>{
   const b=document.createElement('button')
   b.dataset.mask=m;b.classList.toggle('lit',pipes?wet.has(i):!!m)
   b.setAttribute('aria-label',(pipes?'Rotate pipe ':'Toggle light ')+(i+1))
   if(pipes)b.innerHTML='<svg viewBox="0 0 60 60"><path stroke="currentColor" stroke-width="10" stroke-linejoin="round" fill="none" d="'+['30 0','60 30','30 60','0 30'].filter((_,d)=>m&(1<<d)).join(' L30 30 L').replace(/^/,'M')+'"/></svg>'
   else b.textContent=m?'●':'○'
   b.onclick=()=>{move(i);beep(300+i*25,.08);if(solved(flow()))done();else draw()}
   host.append(b)
  })
 }
 draw()
}
