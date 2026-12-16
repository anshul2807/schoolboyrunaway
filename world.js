import * as T from 'three'
export const names=['Andrey’s room','Parents’ room','Living room','Kitchen','Bathroom','Pantry','Central hall','Backyard','Front yard','West yard','Driveway','Roof']
export const centers=[[4,2.6],[5,8.5],[5.7,12.5],[13,2.5],[14,8.5],[13,13],[9,7.5],[9,-2.5],[9,18],[-3,7],[21,7]]
export const room=({x,z})=>z<0?7:z>15?8:x<0?9:x>18?10:x<7.5?(z<5?0:z<10?1:2):x>10.5?(z<6?3:z<10.5?4:5):6
export function world({s,box,ball,lit,glow,wood,oak,linen,red,teal,gold,ink,wall,walls,add,makeDoor,doors,objects,lights,bulbs,chest,plant,shadow}){
 const cream=0xfff3dc,slate=0x556575,steel=0xb8c3c9,sage=0x85a884,blue=0x769fc2
 const block=(x,z,w,d,low=true)=>walls.push({x,z,w:w/2,d:d/2,low})
 const cylinder=new T.CylinderGeometry(1,1,1,18)
 function round(c,x,y,z,r,h){
 let m=new T.Mesh(cylinder,typeof c=='number'?new T.MeshStandardMaterial({color:c}):c);m.position.set(x,y,z);m.scale.set(r,h,r);s.add(m);return m
 }
 const rooms=[[0,0,7.5,5,0x869fbb],[0,5,7.5,5,0xcda29d],[0,10,7.5,5,0xd9b782],[10.5,0,7.5,6,0xe1c698],[10.5,6,7.5,4.5,0x96c2cc],[10.5,10.5,7.5,4.5,0x888979],[7.5,0,3,15,0xe1bd87]]
 rooms.forEach(([x,z,w,d,c],i)=>{
 let u=x+w/2,v=z+d/2
 if(i==3||i==4){
 for(let a=0;a<w;a+=.75)for(let b=0;b<d;b+=.75)box(i==4?0xa1bfc1:0xe5ceab,x+a+.375,-.046,z+b+.375,.742,.095,.742)
 }else for(let j=0;j<d*4;j++)box(i==5?slate:[0xb97649,0xd4995c,0xc28b55][j%3],u,-.05,z+j*.25+.125,w,.1,.247)
 let l=new T.PointLight(0xffd9a2,i==6?14:10,i==6?9:6.2,1.5);l.position.set(u,2.58,v);lights.push(l);s.add(l)
 box(wood,u,3,v,.04,.39,.04);bulbs.push(ball(glow.clone(),u,2.78,v,.27,.17,.27))
 if(i<3||i==6){
 for(let [j,t] of [i==6?red:teal,linen,i==6?red:teal].entries())box(t,u,.004+j*.006,v,(i==6?1.73:3.75)-j*.13,.012,(i==6?11:2.55)-j*.13)
 }
 if(i<6){
 let X=i<3?7.5:10.5,Z=[3.5,8.5,12.5,3.5,8.5,12.5][i]
 for(let [a,b] of [[z,Z-.8],[Z+.8,z+d]])wall(X,(a+b)/2,.16,b-a,c)
 opening(X,Z,1,c)
 let side=i<3?-1:1
 box(cream,X+.14*side,1.42,Z-1.11,.09,.24,.16);add('light','Toggle light',X+.21*side,Z-1.11,1.66)
 }
 })
 function opening(x,z,a,c){
 box(c,x,2.8,z,a?.16:1.61,.8,a?1.61:.16)
 for(let k of [-1,1])box(wood,x+k*(1-a)*.827,1.21,z+k*a*.827,a?.24:.1,2.42,a?.1:.24)
 box(wood,x,2.44,z,a?.25:1.76,.13,a?1.76:.25)
 makeDoor(x,z,a)
 }
 for(let z of [0,15]){
 wall(7.85,z,.7,.16,linen);wall(10.15,z,.7,.16,linen);opening(9,z,0,linen)
 doors.at(-1).obj.label=z?'Open front door':'Open back door'
 }
 for(let [x,z,c] of [[3.75,5,0xc69a91],[3.75,10,0xd9b782],[14.25,6,0x92b7be],[14.25,10.5,0x899090]])wall(x,z,7.5,.16,c)
 const sash=new T.Group();s.add(sash)
 const glass=new T.MeshStandardMaterial({color:0xbadfff,transparent:true,opacity:.17,depthWrite:false})
 function facade(x,z,len,a,c,slide=false){
 let w=1.2
 for(let k of [-1,1]){
 let t=k*(len/4+w/2)
 wall(x+(1-a)*t,z+a*t,a?.16:len/2-w,a?len/2-w:.16,c)
 let u=x+(1-a)*w*k,v=z+a*w*k
 box(cream,u,1.85,v,a?.24:.085,1.69,a?.085:.24)
 }
 for(let [y,h] of [[.51,1.02],[2.94,.52]])box(c,x,y,z,a?.16:2.4,h,a?2.4:.16)
 for(let y of [1.035,2.68])box(cream,x,y,z,a?.38:2.55,.1,a?2.55:.38)
 block(x,z,a?.16:2.4,a?2.4:.16)
 let g=slide?sash:s
 box(glass,x,1.86,z,a?.028:2.35,1.56,a?2.35:.028,g)
 box(cream,x,1.86,z,a?.09:.062,1.6,a?.062:.09,g)
 box(cream,x,2.17,z,a?.08:2.35,.054,a?2.35:.08,g)
 if(slide){
 for(let k of [-1,1])box(cream,x+k*1.14,1.86,z,.072,1.6,.085,g)
 box(gold,x,1.19,z,.31,.05,.122,g)
 add('window','Open kitchen window',x,z,1.57)
 }
 if(!a&&z==0&&!slide)for(let k of [-1,1])for(let j=0;j<5;j++)box(j%2?blue:slate,x+k*(1.04+j*.093),1.86,.17,.11,1.99,.12)
 }
 for(let [x,z,w,a,i] of [[3.75,0,7.5,0,0],[14.25,0,7.5,0,3],[3.75,15,7.5,0,2],[14.25,15,7.5,0,5],[0,2.5,5,1,0],[0,7.5,5,1,1],[0,12.5,5,1,2],[18,3,6,1,3],[18,8.25,4.5,1,4]])facade(x,z,w,a,rooms[i][4],i==3&&z==0)
 wall(18,12.75,.16,4.5,slate)
 // Continuous fascia, corner posts and exterior trim.
 for(let z of [-.14,15.14]){
 box(linen,9,3.09,z,18.38,.19,.148)
 for(let x of [0,7.5,10.5,18])box(linen,x,1.55,z,.2,3.1,.144)
 for(let x of [3.75,14.25]){
 box(wood,x,.52,z,2.41,.99,.042)
 box(linen,x,1.012,z,2.65,.113,.142)
 }
 for(let x of [7.89,10.11]){
 box(ink,x,2.07,z,.108,.42,.22)
 box(glow,x,2.08,z+(z<0?-.134:.134),.175,.258,.16)
 }
 }
 for(let x of [-.14,18.14])box(linen,x,3.09,7.5,.155,.19,15.39)
 box(cream,9,3.25,7.5,18,.1,15);box(0x804638,9,3.39,7.5,18.48,.2,15.48)
 for(let j=0;j<76;j++)box(0x9c4d39,9,3.508,j*.2,18.42,.035,.045)
 // Both bedrooms
 function wardrobe(x,z){
 block(x,z,1.6,.86,false)
 box(wood,x,1.22,z-.395,1.6,2.44,.06)
 for(let side of [-1,1]){
  box(wood,x+side*.766,1.22,z,.068,2.44,.84)
  box(wood,x,1.22+side*1.18,z,1.6,.08,.84)
  box(wood,x,1.22+side*1.168,z+.412,1.6,.105,.075)
 }
 box(steel,x,2.1,z,1.52,.033,.033)
 for(let j=0;j<3;j++)box([teal,red,linen][j],x-.65+j*.097,1.58,z,.088,1,.43)
 add('hide','Hide in wardrobe',x,z+.52,1.4,1)
 let o=objects.at(-1);o.closet=[];o.openFor=0;o.approach=1
 for(let k of [-1,1]){
 let g=new T.Group();s.add(g);g.position.set(x+k*.76,0,z+.44);g.userData.side=-k;o.closet.push(g)
 let u=-k*.38
 box(oak,u,.635,0,.739,1.105,.06,g);box(wood,u,.63,.036,.61,.94,.028,g)
 box(oak,u,2.02,0,.739,.66,.06,g);box(wood,u,2.02,.036,.61,.53,.028,g)
 for(let side of [-1,1])box(oak,u+side*.33,1.44,0,.081,.512,.06,g)
 for(let j=0;j<6;j++)box(wood,u,1.205+j*.09,0,.61,.044,.045,g)
 ball(gold,-k*.67,1.16,.1,.05,.05,.05,g)
 }}
 wardrobe(6.27,.64);wardrobe(6.2,5.65)
 function bed(x,z,w,d){
 block(x,z,w,d);box(wood,x,.478,z,w,.118,d)
 for(let k of [-1,1])for(let j of [-1,1])box(wood,x+k*(w/2-.09),.214,z+j*(d/2-.09),.13,.428,.13)
 box(cream,x,.62,z,w,.2,d)
 let side=w>d
 box(blue,x+(side?.28:0),.76,z+(side?0:.28),w-(side?.56:0),.18,d-(side?0:.56))
 if(side)ball(linen,x-w/2+.38,.82,z,.34,.13,.6)
 else for(let k of [-1,1])ball(linen,x+.54*k,.83,z-.97,.49,.14,.31)
 }
 bed(1.86,4.02,2.92,1.37);bed(2.82,6.86,2.32,2.95)
 add('hide','Hide under bed',3.16,4,1,1)
 block(1.55,.71,2.56,.96);box(oak,1.55,.92,.71,2.56,.11,.96)
 for(let x of [.43,2.67])box(wood,x,.46,.71,.15,.92,.9)
 // Andrey's recessed hollow desk drawer section for clues
 for(let sdx of [-.31,.31])box(wood,2.28+sdx,.74,.71,.04,.28,.86)
 box(wood,2.28,.59,.71,.66,.03,.86);box(wood,2.28,.74,.29,.66,.28,.04)
 const deskDrawer=new T.Group();deskDrawer.position.set(2.28,.73,.74);s.add(deskDrawer)
 box(oak,0,-.08,0,.54,.03,.72,deskDrawer);box(oak,0,-.01,-.35,.54,.15,.03,deskDrawer)
 for(let sdx of [-.255,.255])box(oak,sdx,-.01,0,.03,.15,.72,deskDrawer)
 box(wood,0,0,.38,.6,.21,.04,deskDrawer);ball(gold,0,0,.42,.055,.035,.035,deskDrawer)
 const deskCluePaper=box(new T.MeshStandardMaterial({color:0xfff4c2}),0,-.055,.08,.34,.014,.26,deskDrawer)
 add('drawer','Open desk drawer',2.35,1.24,.85)
 box(ink,1.05,1.34,.52,.085,.66,.09);box(ink,1.05,1.58,.51,1.18,.76,.078);
 const monitor=new T.Group();s.add(monitor)
 box(lit(0x466881),1.05,1.58,.56,1.07,.65,.03,monitor)
 for(let j=0;j<7;j++)box(lit(j%2?0x94d7d8:0xffd694),.84+j%3*.084,1.8-.068*j,.58,.49-j*.035,.02,.01,monitor)
 box(ink,1.09,1,1,.79,.045,.25);box(cream,1.97,1,.96,.54,.029,.31)
 round(teal,2.45,1.02,.6,.16,.1);round(gold,2.45,1.26,.6,.023,.51);ball(glow,2.45,1.54,.6,.18,.14,.18)
 let lamp=new T.PointLight(0xffb453,2,2.8);lamp.position.set(2.4,1.44,.78);s.add(lamp)
 add('study','Sit down to study',1.78,1.29,1.32)
 add('pc','Use computer',1.05,1.23,1.72)
 add('timer','Set desk alarm',.45,1.23,1.45)
 chest(4.72,5.65);ball(blue,4.72,1.32,5.65,.21,.31,.21);round(steel,4.72,1.64,5.65,.107,.19)
 add('vase','Search vase',4.72,6.16,1.92)
 // Hollow nightstand drawer with sticky note clue in Parents' room
 block(.75,5.55,.72,.62);box(wood,.75,.18,5.55,.72,.36,.62);box(oak,.75,.64,5.55,.78,.05,.68)
 for(let sdx of [-.33,.33])box(wood,.75+sdx,.48,5.55,.06,.24,.6)
 box(wood,.75,.48,5.27,.68,.24,.06)
 const nightDrawer=new T.Group();nightDrawer.position.set(.75,.47,5.56);s.add(nightDrawer)
 box(oak,0,-.07,0,.54,.03,.5,nightDrawer);box(oak,0,0,-.24,.54,.14,.03,nightDrawer)
 for(let sdx of [-.255,.255])box(oak,sdx,0,0,.03,.14,.5,nightDrawer)
 box(wood,0,0,.27,.62,.2,.04,nightDrawer);ball(gold,0,0,.31,.05,.032,.032,nightDrawer)
 const noteCanvas=document.createElement('canvas');noteCanvas.width=256;noteCanvas.height=256
 const noteTex=new T.CanvasTexture(noteCanvas);noteTex.colorSpace=T.SRGBColorSpace
 let noteMesh=new T.Mesh(new T.PlaneGeometry(.24,.24),new T.MeshStandardMaterial({map:noteTex}));noteMesh.rotation.x=-Math.PI/2;noteMesh.position.set(0,-.045,.04);nightDrawer.add(noteMesh)
 function updateNote(pass){let c=noteCanvas.getContext('2d');c.fillStyle='#ffe878';c.fillRect(0,0,256,256);c.fillStyle='#2a241b';c.font='bold 24px system-ui';c.textAlign='center';c.fillText('GATE PC',128,88);c.font='bold 52px monospace';c.fillText(pass,128,162);noteTex.needsUpdate=true}
 add('note','Open nightstand drawer',.75,5.9,.85)
 box(slate,1.2,1.38,9.84,.66,.54,.16);box(ink,1.2,1.38,9.75,.52,.4,.03);box(gold,1.36,1.38,9.73,.09,.12,.04)
 add('safe','Open wall safe',1.2,9.56,1.38)
 // Living room
 chest(3.55,10.68);box(ink,3.55,1.63,10.61,2.26,1.25,.13)
 const display=lit(0x23344a);box(display,3.55,1.63,10.686,2.15,1.13,.024);add('tv','Switch on TV',3.55,11.15,1.72)
 // Locked rope kit box near living room TV wall
 block(1.5,10.45,.78,.54);box(wood,1.5,.31,10.45,.78,.62,.54);box(oak,1.5,.63,10.45,.82,.06,.58);box(gold,1.5,.45,10.73,.14,.14,.04)
 add('kit','Unlock rope box',1.5,10.82,.95)
 for(let [x,z,w,d] of [[.87,12.9,1.22,2.86],[3.57,14.22,3.44,1.08]]){
 block(x,z,w,d);box(red,x,.46,z,w,.68,d);box(0xac4e37,x-(w<d?.46:0),.98,z+(w>d?.4:0),w<d?.29:w,.75,w<d?d:.29)
 }
 function table(x,z,w,d,h){
 block(x,z,w,d);box(oak,x,h,z,w,.11,d)
 for(let a of [-1,1])for(let b of [-1,1])box(wood,x+a*(w/2-.1),h/2,z+b*(d/2-.1),.11,h,.11)
 }
 table(3.64,12.22,1.74,.87,.58)
 round(cream,3.15,.72,12.22,.095,.18);const mugLiquid=round(0x52301b,3.15,.79,12.22,.082,.05);add('mug',"Dad's mug",3.15,12.22,.95)
 box(red,4.05,.74,12.22,.54,.22,.32);box(steel,4.05,.86,12.22,.56,.04,.34)
 for(let j=0;j<4;j++)box([red,teal,gold,cream][j],3.87+j*.12,.76,12.39,.08,.07,.03)
 add('toolbox','Unlock toolbox',4.05,12.22,.98)
 chest(6.42,14.4,-1);plant(6.42,14.4)
 // Kitchen and dining
 block(13.61,.62,5.43,1);box(oak,13.61,.49,.62,5.43,.97,1);box(cream,13.61,1,.62,5.5,.08,1.05)
 for(let i=0;i<7;i++){box(sage,11.31+i*.77,.51,1.13,.726,.87,.04);box(gold,11.31+i*.77,.8,1.17,.25,.033,.045)}
 box(steel,14.25,1.06,.71,1.27,.04,.68);box(slate,14.25,1.085,.71,1.08,.029,.53)
 round(steel,14.25,1.28,.31,.031,.46);box(steel,14.25,1.5,.49,.065,.067,.4)
 for(let i of [-1,1])for(let j of [-1,1])round(ink,12+i*.26,1.06,.64+j*.246,.204,.04)
 round(steel,12.26,1.16,.88,.18,.18);round(ink,12.26,1.26,.88,.19,.03)
 round(red,11.74,1.25,.88,.19,.36);round(ink,11.74,1.46,.88,.16,.06);add('kettle','Start kettle',11.74,1.26,1.7)
 for(let x of [11.44,12.53]){box(wood,x,2.36,.35,1.06,1.03,.59);box(oak,x,2.36,.66,.99,.96,.045);ball(gold,x+.34,2.08,.71,.047,.047,.047)}
 // Microwave on kitchen counter
 box(cream,15.55,1.25,.64,.72,.42,.52);box(ink,15.48,1.25,.91,.44,.28,.02)
 const microwaveGlow=lit(0x202433);box(microwaveGlow,15.48,1.25,.922,.38,.22,.01)
 add('microwave','Use microwave',15.55,1.15,1.35)
 // Animated fridge door, interior shelf with frozen meat, magnets, and kitchen calendar
 block(17,.76,1.31,1.13,false);box(cream,17,1.17,.71,1.31,2.34,1.03);box(0x283a4d,17,1.17,1.18,1.14,2.08,.12);box(steel,17,1.04,1.16,1.12,.035,.18)
 const meatMesh=box(new T.MeshStandardMaterial({color:red}),17,1.14,1.16,.28,.14,.18)
 const fridgeDoor=new T.Group();fridgeDoor.position.set(17.65,0,1.28);s.add(fridgeDoor)
 box(cream,-.65,1.17,0,1.31,2.34,.1,fridgeDoor);box(steel,-.65,1.49,.055,1.3,.04,.02,fridgeDoor)
 for(let y of [1,1.92])box(slate,-1.08,y,.08,.06,.55,.04,fridgeDoor)
 add('fridge','Open fridge',16.75,1.42,1.12)
 const magnetMeshes=[]
 for(let j=0;j<4;j++){let mat=new T.MeshStandardMaterial({color:0xffffff});let m=new T.Mesh(new T.BoxGeometry(.13,.13,.04),mat);m.position.set(-.88+j*.18,1.78,.06);fridgeDoor.add(m);magnetMeshes.push(m)}
 add('magnets','Check fridge magnets',17.25,1.42,1.86)
 const calCanvas=document.createElement('canvas');calCanvas.width=256;calCanvas.height=320
 const calTex=new T.CanvasTexture(calCanvas);calTex.colorSpace=T.SRGBColorSpace
 let calMesh=new T.Mesh(new T.PlaneGeometry(.76,.92),new T.MeshStandardMaterial({map:calTex}));calMesh.rotation.y=-Math.PI/2;calMesh.position.set(17.9,1.8,3);s.add(calMesh)
 function updateCalendar(code){
  let c=calCanvas.getContext('2d');c.fillStyle='#fff4db';c.fillRect(0,0,256,320);c.fillStyle='#b94c42';c.fillRect(0,0,256,78)
  c.fillStyle='white';c.font='bold 24px system-ui';c.textAlign='center';c.fillText('ANNIVERSARY',128,48)
  c.fillStyle='#202543';c.font='bold 56px monospace';c.fillText(code.slice(0,2)+'/'+code.slice(2),128,176)
  c.font='20px system-ui';c.fillText('SAFE PIN',128,236);calTex.needsUpdate=true
 }
 add('calendar','Read calendar',17.65,3,1.75)
 table(14.34,4.32,2.28,1.22,.87)
 for(let k of [-1,1]){
 round(cream,14.34+k*.62,.945,4.32,.225,.034)
 let x=14.34+k*1.48;block(x,4.32,.55,.65);box(wood,x,.46,4.32,.55,.1,.65);box(wood,x+k*.24,.72,4.32,.08,.91,.65)
 for(let j of [-1,1])box(wood,x,.22,4.32+j*.26,.38,.44,.07)
 }
 // Bathroom and pantry
 add('washer','Start washing machine',12.24,7.4,1)
 block(12.24,6.72,1.19,1.03);box(cream,12.24,.64,6.72,1.19,1.28,1.03);ball(ink,12.24,.64,7.25,.42,.42,.08);ball(slate,12.24,.64,7.29,.33,.33,.09)
 block(13.92,6.72,1,.88);round(cream,13.92,.54,6.72,.22,1.08);ball(cream,13.92,1,6.72,.61,.19,.47)
 box(steel,13.92,1.86,6.16,1.15,1.23,.075);box(0xa1c9cf,13.92,1.86,6.21,1.04,1.12,.045)
 box(cream,15.1,1.82,6.2,.66,.74,.2);box(red,15.1,1.82,6.31,.22,.06,.02);box(red,15.1,1.82,6.31,.06,.22,.02)
 add('cabinet','Search medicine cabinet',15.1,6.42,1.78)
 block(16.34,6.9,2.42,1.35);box(cream,16.34,.42,6.9,2.42,.84,1.35);box(0x83bec6,16.34,.85,6.9,2.13,.031,1.07)
 round(steel,15.77,.037,9.31,.23,.04);for(let j=-2;j<=2;j++)box(ink,15.77+j*.07,.061,9.31,.032,.01,.27)
 add('drain','Inspect drain',15.77,9.31,.38)
 block(17.22,9.64,.8,1);ball(cream,17.22,.43,9.64,.41,.42,.5);box(cream,17.22,.84,10,.73,.83,.29)
 block(13.1,11.08,3.55,.73,false)
 for(let j=0;j<5;j++){
 box(oak,13.1,.13+j*.49,11.08,3.55,.067,.73)
 if(j<4)for(let i=0;i<9;i++)box([teal,red,linen,oak][(j+i)%4],11.62+i*.37,.34+j*.49,11.08,.31,.33,.45)
 }
 for(let k of [-1,1])box(wood,13.1+k*1.73,1.09,11.08,.1,2.12,.77)
 box(wood,16.15,.05,13,1.6,.075,1.67);box(ink,16.15,.1,13,1.35,.05,1.38);box(gold,16.16,.16,13.5,.34,.09,.085)
 add('hatch','Open trapdoor',16.15,13,.48,2)
 chest(12,14.33,-1);box(red,12,1.26,14.33,.79,.42,.34);add('radio','Play radio',12,13.86,1.58)
 // Garden, fence and driveway
 box(0x688749,9,-.103,8,94,.18,90)
 for(let i=0;i<15;i++)for(let j=0;j<4;j++)box([0xa9a99c,0xb9ad99,0x9c9c93][(j+i)%3],8.42+i*.91,.002,17.09+j*.5,.89,.03,.48)
 box(steel,9,.032,15.9,2.05,.065,1.71);box(wood,9,.08,15.72,1.47,.033,.71)
 box(slate,20,.002,16.4,4,.032,9.14)
 let sun=new T.DirectionalLight(0xffddac,1.25);sun.position.set(-7,12,5);s.add(sun)
 for(let i=0;i<=75;i++){
 for(let z of [-5,21]){
 let x=-6+i*.4
 if(z==21&&(Math.abs(x-9)<1.14||Math.abs(x-20)<1.88))continue
 box(oak,x,1,z,.382,2+.06*Math.sin(i*5),.15)
 }
 if(i<=65)for(let x of [-6,24])box(oak,x,1,-5+i*.4,.15,2+.06*Math.sin(i*5),.382)
 }
 for(let y of [.42,1.42]){
 box(wood,9,y,-4.9,30,.125,.135);box(wood,.9,y,20.9,13.8,.125,.135);box(wood,14.1,y,20.9,7.9,.125,.135)
 for(let x of [-5.9,23.9])box(wood,x,y,8,.125,.125,26)
 }
 for(let i=-6;i<=6;i++)box(ink,9+i*.18,.87,20.93,.075,1.75,.09)
 for(let y of [.23,1.53])box(ink,9,y,20.93,2.35,.09,.13)
 box(gold,9,1,20.81,.28,.28,.16);add('gate','Unlock front gate',9,20.55,1.4,2)
 const gateLatch=lit(0xff5a5a);box(gateLatch,9.35,1.18,20.82,.14,.18,.12)
 box(ink,10.25,1.42,15.13,.16,.24,.09);box(gold,10.25,1.42,15.19,.07,.07,.04);add('bell','Ring doorbell',10.25,15.36,1.45)
 box(gold,9,3.7,14.52,.36,.42,.22)
 add('fence','Slip through loose fence',23.52,7.15,1.4,2)
 box(wood,23.79,1.12,7.15,.08,.25,1.33)
 for(let i=0;i<24;i++){
 let x=9+32*Math.cos(i*2.399),z=8+29*Math.sin(i*2.399),h=2.6+i%5
 box([slate,teal,wood][i%3],x,h/2,z,6,h,6)
 for(let j=-1;j<=1;j++)box(glow,x+j*1.63,h-.84,z+(z>8?-3.02:3.02),.77,.84,.08)
 }
 for(let j=0;j<24;j++){
 let a=j*2.4
 for(let k=0;k<5;k++)ball(0xfff9f0,9+Math.cos(a)*40+k*1.25,9+5*Math.sin(j*7)+Math.sin(k*.8),8+Math.sin(a)*40,2.7,1.3,2.3)
 }
 const foliage=new T.IcosahedronGeometry(1,1)
 for(let [x,z,h] of [[-3.8,17,4.6],[21.4,-2.42,4.9],[-4,6,3.8],[20.9,3,3.5],[-1.1,19.3,1.4],[5.3,16,1.3],[12,16.2,1.1],[-4,-3,1.5]]){
 block(x,z,.77,.77,false);if(h>2)round(wood,x,h*.38,z,.235,h*.76);else ball(0x52833c,x,.43,z,.83,.58,.8)
 for(let j=0;j<6;j++){
 let n=new T.Mesh(foliage,new T.MeshStandardMaterial({color:[0x46753e,0x789a44,0x568344][j%3],flatShading:true}));n.position.set(x+Math.sin(j*2.1)*h*.22,h*(.76+j*.042),z+Math.cos(j*2.1)*h*.2);n.scale.setScalar(h*.32);s.add(n)
 }
 shadow(s,x,z,h,h)
 }
 for(let i=0;i<10;i++){
 let x=i<5?1.1+i*.78:11.8+(i-5)*.78
 ball(0x58803b,x,.29,15.56,.64,.4,.44)
 for(let j=0;j<4;j++)ball(j%2?0xffb852:0xf3ac93,x+Math.sin(i+j)*.44,.62+.09*Math.sin(i*3+j),15.68+.14*Math.cos(j),.065,.057,.061)
 }
 for(let i=0;i<300;i++){
 let x=-5.7+Math.random()*29,z=-4.65+Math.random()*25
 if(x>-.2&&x<18.2&&z>-.2&&z<15.25||x>7.8&&z>15||x>18&&z>11)continue
 for(let j=-1;j<=1;j++)box(i%2?0x91ae4a:0x48733c,x+j*.06,.07,z,.039,.17,.04,s,-j*.5)
 }
 block(-2,-2.5,1.94,1.75,false);box(oak,-2,.72,-2.5,1.94,1.44,1.75);box(ink,-2,.46,-1.61,.78,.98,.04);ball(ink,-2,.94,-1.61,.39,.37,.03)
 for(let k of [-1,1])box(red,-2+k*.56,1.63,-2.5,1.37,.15,2.06,s,-k*.47)
 round(steel,-1.88,.12,-1,.31,.24);add('dog','Check dog bowl',-1.88,-1,.52)
 box(slate,11.38,1.6,-.22,.71,.86,.34);box(red,11.38,1.62,-.42,.126,.39,.1);add('power','Toggle house power',11.38,-.54,2.09)
 for(let k of [-1,1])round(steel,16.45+k*.38,2,-.43,.049,4)
 for(let i=0;i<12;i++)box(steel,16.45,.26+i*.32,-.43,.79,.058,.072)
 block(16.45,-.43,.79,.12);add('ladder','Climb to roof',16.45,-.72,1.7)
 // Exterior stair flight. Top landing overlaps the roof edge.
 block(19.04,8.1,1.72,7.22,false)
 for(let j=0;j<18;j++){
  let h=3.54*(j+1)/18,z=4.68+j*.34
  box(wood,19.04,h-.081,z,1.72,.154,.342)
  box(oak,19.04,h-.015,z-.016,1.75,.042,.365)
  if(j%3===0)box(ink,19.86,(h+.93)/2,z,.075,h+.93,.075)
 }
 box(wood,18.94,3.443,11.14,2.04,.172,1.18)
 box(ink,19.86,2.802,7.61,.09,.092,7.23).rotation.x=-Math.atan2(3.54,6.12)
 for(let z of [10.62,11.64])box(ink,19.86,2.22,z,.08,4.44,.08)
 box(ink,19.86,4.43,11.13,.09,.09,1.16)
 add('stairs','Walk up stairs',19.04,4.39,1.15)
 block(20.15,16.54,2.36,4.46,false)
 box(steel,20.15,.72,16.54,2.36,.86,4.46);box(ink,20.15,1.35,16.62,2.15,.65,2.47);box(steel,20.15,1.73,16.62,2.23,.14,2.57)
 for(let k of [-1,1]){
 box(steel,20.15+k*1.08,1.45,16.61,.08,.55,.12)
 for(let h of [-1,1]){ball(ink,20.15+k*1.13,.46,16.54+h*1.41,.218,.46,.46);ball(slate,20.15+k*1.26,.46,16.54+h*1.41,.14,.25,.25)}
 box(red,20.15+k*.78,.87,14.28,.64,.225,.05);box(glow,20.15+k*.78,.87,18.79,.64,.225,.05)
 }
 shadow(s,20.15,16.54,4.4,7);add('trunk','Search trunk',20.15,14.12,1.4)
 return {monitor,lamp,display,sash,rooms,magnetMeshes,updateCalendar,updateNote,mugLiquid,microwaveGlow,gateLatch,fridgeDoor,meatMesh,deskDrawer,deskCluePaper,nightDrawer}
}
