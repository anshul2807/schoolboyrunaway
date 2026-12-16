import * as T from 'three'
export function furnish({s,box,ball,walls,add,plant,glow,wood,oak,linen,red,ink,teal,gold}){
 const cream=0xffefd0,sage=0x75957d,steel=0x909b9b,blue=0x3f6584
 const block=(x,z,w,d,low=true)=>walls.push({x,z,w:w/2,d:d/2,low})
 const cylinder=new T.CylinderGeometry(1,1,1,24)
 function round(c,x,y,z,r,h){
  let m=new T.Mesh(cylinder,typeof c=='number'?new T.MeshStandardMaterial({color:c}):c)
  m.position.set(x,y,z);m.scale.set(r,h,r);s.add(m);return m
 }
 function print(x,y,z,w,h,angle,kind){
  let canvas=document.createElement('canvas');canvas.width=480;canvas.height=560
  let c=canvas.getContext('2d')
  c.fillStyle='#fce9bd';c.fillRect(0,0,480,560)
  c.fillStyle=kind=='calendar'?'#b3452d':'#24465b';c.fillRect(22,22,436,420)
  c.fillStyle='#ffca64';c.beginPath();c.arc(304,146,76,0,7);c.fill()
  for(let j=0;j<3;j++){
   c.fillStyle=['#b06544','#548278','#193a40'][j];c.beginPath();c.moveTo(22,442)
   for(let i=0;i<12;i++)c.lineTo(22+i*39,224+66*j+49*Math.sin(i*1.32+2*j))
   c.lineTo(458,442);c.fill()
  }
  c.fillStyle='#233844';c.font='bold 35px Georgia';c.textAlign='center';c.fillText(kind,240,514)
  if(kind=='calendar'){
   c.fillStyle='#fff5dc';c.fillRect(0,0,480,560);c.fillStyle='#bd5142';c.fillRect(0,0,480,128)
   c.fillStyle='white';c.fillText('PARADE NIGHT',240,78)
   c.fillStyle='#202539';c.font='25px system-ui'
   for(let i=0;i<31;i++)c.fillText(i+1,52+i%7*62,202+Math.floor(i/7)*70)
  }
  let t=new T.CanvasTexture(canvas);t.colorSpace=T.SRGBColorSpace
  let m=new T.Mesh(new T.PlaneGeometry(w,h),new T.MeshStandardMaterial({map:t}));m.position.set(x,y,z);m.rotation.y=angle;s.add(m)
  let f=box(wood,x-.035*Math.sin(angle),y,z-.035*Math.cos(angle),w+.09,h+.09,.06);f.rotation.y=angle
 }
 // Desk, exercise books and reading light
 block(3.84,12.66,2.45,.92)
 box(oak,3.84,.92,12.66,2.45,.09,.92)
 for(let k of [-1,1])box(wood,3.84+k*1.13,.46,12.66,.09,.92,.83)
 for(let j=0;j<3;j++){
 box(wood,4.62,.19+j*.255,12.7,.62,.24,.77);box(oak,4.62,.19+j*.255,13.1,.57,.21,.05);ball(gold,4.62,.19+j*.255,13.15,.045,.045,.035)
 }
 for(let j=0;j<6;j++){
 box([blue,red,sage,linen][j%4],2.82+j*.092,1.16,12.55,.088,.4+j%3*.047,.25)
 box(gold,2.82+j*.092,1.04,12.55,.09,.016,.26)
 }
 for(let k of [-1,1]){
 box(cream,3.76+k*.172,.98,12.85,.34,.022,.39)
 for(let j=0;j<7;j++)box(0x89999e,3.76+k*.172,.993,12.7+j*.045,.26,.002,.004)
 }
 box(red,4.2,.985,12.85,.022,.02,.31).rotation.y=.25
 round(teal,4.69,1,12.59,.17,.07);round(gold,4.69,1.24,12.59,.022,.5)
 let shade=new T.Mesh(new T.CylinderGeometry(.105,.232,.26,28),new T.MeshStandardMaterial({color:teal}));shade.position.set(4.69,1.55,12.59);s.add(shade)
 ball(glow,4.69,1.42,12.59,.12,.06,.12)
 let lamp=new T.PointLight(0xffbd6d,2,2.5,1.7);lamp.position.set(4.58,1.35,12.76);s.add(lamp)
 print(5.28,2.05,12.156,.79,1.03,0,'PINE RIDGE')
 print(.126,1.98,13.83,1.18,1.47,Math.PI/2,'NORTH PEAK')
 box(wood,1.24,.75,12.4,1.83,1.5,.13)
 for(let i=0;i<7;i++)box(oak,.53+i*.236,1.2,12.48,.19,.46,.031)
 for(let j=0;j<6;j++){
 box(blue,1.24,.826,13.21+j*.294,1.76,.01,.088)
 box(blue,.56+j*.27,.835,14,.055,.01,1.88)
 }
 box(linen,1.24,.845,13.24,1.76,.041,.29)
 ball(red,1.61,.25,15.22,.235,.235,.235)
 // Kitchen appliances
 block(9,.6,2.12,.89)
 box(sage,9,.49,.6,2.12,.98,.89);box(cream,9,1,.6,2.16,.07,.94)
 for(let j=0;j<4;j++){box(0x9cb299,8.22+j*.52,.52,1.06,.49,.83,.044);box(gold,8.22+j*.52,.84,1.1,.23,.043,.04)}
 box(steel,8.57,1.04,.64,.82,.04,.59);box(ink,8.57,1.064,.64,.7,.01,.49)
 round(steel,8.58,1.25,.342,.031,.42);box(steel,8.58,1.46,.47,.065,.066,.32)
 for(let i of [-1,1])for(let j of [-1,1])round(ink,9.57+i*.198,1.061,.65+j*.2,.139,.04)
 round(red,9.37,1.19,.45,.169,.23);round(steel,9.37,1.32,.45,.18,.044)
 add('kettle','Start the kettle',9.51,1.1,1.48)
 block(10.87,.7,1.21,1.04,false)
 box(cream,10.87,1.14,.7,1.21,2.28,1.04)
 box(steel,10.87,1.56,1.23,1.2,.04,.06)
 for(let y of [1.16,1.89])box(wood,10.45,y,1.27,.05,.39,.07)
 for(let k=0;k<4;k++)ball([red,teal,gold,blue][k],10.7+.16*k,1.77+.24*(k%2),1.24,.055,.06,.025)
 print(6.92,1.78,.18,.84,1,0,'calendar')
 // Hall mirror, entry coat pegs, workshop board
 for(let x of [7.15,10.8])print(x,2.15,6.16,.91,1.07,0,x<9?'EAST BANK':'LATE SUMMER')
 box(wood,7.17,2.13,17.84,1.84,.25,.09)
 for(let j=0;j<3;j++){
 let x=6.65+j*.5;ball(gold,x,2.1,17.76,.05,.05,.08);box([blue,red,sage][j],x,1.55,17.72,.38,.89,.12)
 for(let k of [-1,1])box([blue,red,sage][j],x+k*.2,1.68,17.68,.12,.61,.16,s,k*.21)
 }
 block(7.12,17.52,1.7,.6);box(wood,7.12,.34,17.52,1.7,.64,.6);box(sage,7.12,.7,17.52,1.75,.13,.64)
 box(wood,13.21,2.04,12.15,1.77,1.05,.1)
 for(let j=0;j<7;j++){
 box(steel,12.57+j*.213,2.12,12.23,.042,.5,.05)
 box(j%2?teal:red,12.57+j*.213,1.89,12.23,.109,.26,.12)
 }
 // Tall shelves in the study and pantry
 for(let z of [3,9]){
 block(.44,z,.66,2.33,false);box(wood,.22,1.26,z,.19,2.52,2.33)
 for(let j=0;j<6;j++){
 box(oak,.44,.12+j*.47,z,.66,.066,2.35)
 if(j==5)continue
 for(let k=0;k<12;k++){
 let h=.25+((j*3+k*7)%5)*.035,c=[red,sage,blue,linen,teal][(k+j)%5]
 if(z==9){box(c,.48,.155+j*.47+h/2,z-1+k*.18,.39,h,.16);box(gold,.683,.22+j*.47,z-1+k*.18,.02,.025,.15)}
 else if(k%2==0){round(c,.5,.155+j*.47+h/2,z-.94+k*.18,.139,h);round(cream,.5,.165+j*.47+h,z-.94+k*.18,.143,.03)}
 }
 }
 }
 // Television and armrests
 block(16.55,11.48,2,.73)
 box(wood,16.55,.36,11.48,2,.72,.73)
 box(ink,16.55,1.42,11.58,1.94,1.17,.13);box(ink,16.55,.82,11.58,.13,.21,.11)
 let display=new T.MeshBasicMaterial({color:0x202433})
 box(display,16.55,1.42,11.502,1.84,1.07,.03);add('tv','Switch on TV',16.33,11,1.58)
 for(let k of [-1,1])box(teal,16.91,.77,9+k*1.28,1.24,.44,.22)
 print(17.85,1.97,9,1.41,1.34,-Math.PI/2,'THE VALLEY')
 for(let x of [13.05,16.86]){box(wood,x,.46,5.55,1.37,.88,.66);block(x,5.55,1.37,.66);plant(x,5.55)}
 return {lamp,display}
}
