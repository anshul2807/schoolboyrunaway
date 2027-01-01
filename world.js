import {RoundedBoxGeometry} from 'three/addons/geometries/RoundedBoxGeometry.js'
import * as T from 'three'
export const names=['Andrey’s room','Parents’ room','Living room','Kitchen','Bathroom','Pantry','Central hall','Backyard','Front yard','West yard','Driveway','Roof']
export const centers=[[4,2.6],[5,8.5],[5.7,12.5],[13,2.5],[14,8.5],[13,13],[9,7.5],[9,-2.5],[9,18],[-3,7],[21,7]]
export const room=({x,z})=>z<0?7:z>15?8:x<0?9:x>18?10:x<7.5?(z<5?0:z<10?1:2):x>10.5?(z<6?3:z<10.5?4:5):6
export function world({s,shape,box,ball,lit,glow,wood,oak,linen,red,teal,gold,ink,wall,walls,add,makeDoor,doors,objects,lights,bulbs,chest,plant,shadow}){
 const cream=0xfff3dc,slate=0x556575,steel=0xb8c3c9,sage=0x85a884,blue=0x769fc2
 const block=(x,z,w,d,low=true)=>walls.push({x,z,w:w/2,d:d/2,low})
 const cylinder=new T.CylinderGeometry(1,1,1,18)
 const round=(c,x,y,z,r,h)=>shape(cylinder,c,x,y,z,r,h,r)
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
 box(0x81523d,x,.52,z,a?.177:2.4,1,a?2.4:.177)
 for(let y of [.09,1,3.1])box(linen,x,y,z,a?.19:2.4,y==1?.055:.15,a?2.4:.19)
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

 }
 for(let [x,z,w,a,i] of [[3.75,0,7.5,0,0],[14.25,0,7.5,0,3],[3.75,15,7.5,0,2],[14.25,15,7.5,0,5],[0,2.5,5,1,0],[0,7.5,5,1,1],[0,12.5,5,1,2],[18,3,6,1,3],[18,8.25,4.5,1,4]])facade(x,z,w,a,rooms[i][4],i==3&&z==0)
 wall(18,12.75,.16,4.5,slate)
 // Continuous fascia, corner posts and exterior trim.
 for(let z of [-.14,15.14]){
 box(linen,9,3.09,z,18.38,.19,.148)
 for(let x of [0,7.5,10.5,18])box(linen,x,1.55,z,.2,3.1,.144)
 for(let x of [3.75,14.25]){
 box(0xe8e1d5,x,.52,z,2.41,.99,.042).userData.finish="siding"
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
 // Curtain mounts sit just above the lintels.
 for(const [x,z,along] of [[3.75,.265,false],[.265,2.5,true],[.265,7.5,true],[3.75,14.735,false],[17.735,3,true]]){
  box(0x594737,x,2.87,z,along?.04:3.21,.041,along?3.21:.04)
  for(const k of [-1,1])ball(gold,x+(along?0:k*1.62),2.87,z+(along?k*1.62:0),.052,.052,.052)
 }
 // Andrey's room vertical-striped sage-cream wallpaper (preserving shared walls in adjacent rooms)
 const wpC=document.createElement('canvas');wpC.width=128;wpC.height=128
 const wpc=wpC.getContext('2d');wpc.fillStyle='#dad6c6';wpc.fillRect(0,0,128,128)
 for(let i=0;i<128;i+=8){wpc.fillStyle=i%16?'#cfcbb9':'#e3dfd0';wpc.fillRect(i,0,4,128)}
 const wpTex=new T.CanvasTexture(wpC);wpTex.colorSpace=T.SRGBColorSpace;wpTex.wrapS=wpTex.wrapT=T.RepeatWrapping
 const wpMat=(w,h)=>{const t=wpTex.clone();t.needsUpdate=true;t.repeat.set(Math.max(1,Math.round(w*2)),Math.max(1,Math.round(h)));return new T.MeshStandardMaterial({map:t,roughness:.92})}
 for(const [x,y,z,w,h,d,span] of [
  [1.275,1.6,.09,2.55,3.2,.014,2.55],[6.225,1.6,.09,2.55,3.2,.014,2.55],
  [3.75,.51,.09,2.4,1.02,.014,2.4],[3.75,2.94,.09,2.4,.52,.014,2.4],
  [.09,1.6,.65,.014,3.2,1.3,1.3],[.09,1.6,4.35,.014,3.2,1.3,1.3],
  [.09,.51,2.5,.014,1.02,2.4,2.4],[.09,2.94,2.5,.014,.52,2.4,2.4],
  [3.75,1.6,4.91,7.5,3.2,.014,7.5],
  [7.41,1.6,1.35,.014,3.2,2.7,2.7],[7.41,1.6,4.65,.014,3.2,.7,.7],[7.41,2.8,3.5,.014,.8,1.6,1.6]
 ])box(wpMat(span,h),x,y,z,w,h,d)
 for(const [x,z,w,d] of [[3.75,.095,7.3,.02],[.095,2.5,.02,4.8],[3.75,4.905,7.3,.02],[7.405,1.35,.02,2.7],[7.405,4.65,.02,.7]])box(linen,x,.06,z,w,.12,d)
 // Both bedrooms
 function wardrobe(x,z,light=false){
 block(x,z,1.6,.86,false)
 const bodyCol=light?oak:wood,trimCol=light?oak:wood,handleCol=light?steel:gold
 box(bodyCol,x,1.22,z-.395,1.6,2.44,.06)
 for(let side of [-1,1]){
  box(bodyCol,x+side*.766,1.22,z,.068,2.44,.84)
  box(bodyCol,x,1.22+side*1.18,z,1.6,.08,.84)
  box(bodyCol,x,1.22+side*1.168,z+.412,1.6,.105,.075)
 }
 if(light){
  box(oak,x,.6,z,.14,.04,.82);box(oak,x,.59,z+.39,1.5,.04,.06)
  for(let dy of [.18,.44]){box(oak,x,dy,z+.41,1.46,.23,.04);box(steel,x,dy,z+.445,.34,.025,.025)}
  box(steel,x,2.08,z,1.48,.03,.03)
  for(let j=0;j<4;j++){
   const hx=x-.45+j*.18
   box(ink,hx,2.04,z,.018,.08,.018);box(ink,hx,1.98,z,.018,.03,.32)
   box([0xc96b6b,0x5a9aa8,0x8c9ca5,0xd28b67][j],hx,1.65,z,.07,.62,.36)
  }
  box(red,x+.26,.67,z+.08,.36,.08,.38);box(0x283546,x-.22,.66,z+.08,.42,.06,.34)
 }else{
  box(steel,x,2.1,z,1.52,.033,.033)
  for(let j=0;j<3;j++)box([teal,red,linen][j],x-.65+j*.097,1.58,z,.088,1,.43)
 }
 add('hide','Hide in wardrobe',x,z+.52,1.4,1)
 let o=objects.at(-1);o.closet=[];o.openFor=0;o.approach=1
 for(let k of [-1,1]){
 let g=new T.Group();s.add(g);g.position.set(x+k*.76,0,z+.44);g.userData.side=-k;o.closet.push(g)
 let u=-k*.38
 if(light){
  box(oak,u,1.49,0,.74,1.76,.045,g)
  box(steel,-k*.67,1.38,.038,.025,.28,.028,g)
 }else{
  box(oak,u,.635,0,.739,1.105,.06,g);box(trimCol,u,.63,.036,.61,.94,.028,g)
  box(oak,u,2.02,0,.739,.66,.06,g);box(trimCol,u,2.02,.036,.61,.53,.028,g)
  for(let side of [-1,1])box(oak,u+side*.33,1.44,0,.081,.512,.06,g)
  for(let j=0;j<6;j++)box(trimCol,u,1.205+j*.09,0,.61,.044,.045,g)
  ball(handleCol,-k*.67,1.16,.1,.05,.05,.05,g)
 }
 }}
 wardrobe(6.27,.64,true);wardrobe(6.2,5.65,false)
 const stripeC=document.createElement('canvas');stripeC.width=128;stripeC.height=128
 const sc=stripeC.getContext('2d');sc.fillStyle='#cfd3cf';sc.fillRect(0,0,128,128)
 for(let i=0;i<128;i+=16){sc.fillStyle='#81989b';sc.fillRect(i,0,8,128)}
 const stripeTex=new T.CanvasTexture(stripeC);stripeTex.colorSpace=T.SRGBColorSpace;stripeTex.wrapS=stripeTex.wrapT=T.RepeatWrapping;stripeTex.repeat.set(4,2)
 const stripeMat=new T.MeshStandardMaterial({map:stripeTex,roughness:.88})
 function bed(x,z,w,d,striped=false){
 block(x,z,w,d);const frameCol=striped?oak:wood
 box(frameCol,x,.478,z,w,.118,d)
 for(let k of [-1,1])for(let j of [-1,1])box(frameCol,x+k*(w/2-.09),.214,z+j*(d/2-.09),.13,.428,.13)
 if(striped){
  box(oak,x-w/2+.04,.64,z,.08,.96,d);box(oak,x+w/2-.04,.41,z,.08,.48,d)
  box(0xe0ddd5,x,.62,z,w-.08,.2,d-.04)
  box(stripeMat,x+.28,.755,z,w-.62,.13,d+.024)
  box(stripeMat,x-.86,.795,z,.18,.09,d+.028)
  ball(0xf2efe7,x-w/2+.39,.79,z,.32,.11,.66)
 }else{
  box(cream,x,.62,z,w,.2,d)
  let side=w>d
  box(blue,x+(side?.28:0),.765,z+(side?0:.28),w-(side?.54:.024),.15,d-(side?.024:.54)).userData.finish="bedding"
  if(side)ball(linen,x-w/2+.38,.82,z,.34,.13,.6)
  else for(let k of [-1,1])ball(linen,x+.54*k,.83,z-.97,.49,.14,.31)
 }
 }
 bed(1.86,4.02,2.92,1.37,true);bed(2.82,6.86,2.32,2.95,false)
 add('hide','Hide under bed',3.16,4,1,1)
 // Andrey's nightstand beside the bed with top bottle and open lower shelf
 block(4.15,4.60,.58,.54)
 box(oak,4.15,.60,4.60,.58,.05,.54);box(oak,4.15,.06,4.60,.56,.05,.52)
 for(let sx of [-.26,.26])box(oak,4.15+sx,.33,4.60,.04,.52,.5)
 box(oak,4.15,.33,4.84,.54,.52,.04);box(oak,4.15,.36,4.60,.54,.04,.5)
 box(oak,4.15,.48,4.34,.5,.18,.04);box(steel,4.15,.48,4.31,.18,.02,.02)
 const nsDoor=box(oak,4.41,.2,4.22,.04,.28,.44);nsDoor.rotation.y=-.5
 box(0x98a586,4.12,.14,4.60,.2,.05,.28);round(0xcfdce0,4.02,.13,4.52,.035,.07)
 round(0x8a302b,4.24,.69,4.60,.032,.14);round(red,4.24,.78,4.60,.018,.03)
 // Andrey's L-shaped light-oak desk, chair, trash can, backpack, and wall pegs
 block(1.55,.71,2.56,.96);block(.42,1.45,.42,.52)
 box(oak,1.55,.92,.71,2.56,.11,.96);box(oak,.46,.92,1.45,.48,.11,.52);box(oak,.26,.46,1.45,.08,.92,.50)
 for(let x of [.43,2.67])box(oak,x,.46,.71,.15,.92,.9)
 round(0x28543d,.38,.21,1.94,.15,.42);round(ink,.38,.41,1.94,.145,.02)
 // Wooden desk chair tucked cleanly at the desk
 box(oak,1.58,.47,1.24,.44,.045,.44);box(0xc7bfa9,1.58,.50,1.24,.4,.03,.4)
 for(let kx of [-.18,.18])for(let kz of [-.18,.18])box(oak,1.58+kx,.23,1.24+kz,.045,.46,.045)
 for(let kx of [-.18,.18])box(oak,1.58+kx,.76,1.44,.045,.56,.045)
 for(let ry of [.76,.96])box(oak,1.58,ry,1.44,.40,.08,.035)
 // Andrey's recessed hollow desk drawer section for clues
 for(let sdx of [-.31,.31])box(oak,2.28+sdx,.74,.71,.04,.28,.86)
 box(oak,2.28,.59,.71,.66,.03,.86);box(oak,2.28,.74,.29,.66,.28,.04)
 const deskDrawer=new T.Group();deskDrawer.position.set(2.28,.73,.74);s.add(deskDrawer)
 box(oak,0,-.08,0,.54,.03,.72,deskDrawer);box(oak,0,-.01,-.35,.54,.15,.03,deskDrawer)
 for(let sdx of [-.255,.255])box(oak,sdx,-.01,0,.03,.15,.72,deskDrawer)
 box(oak,0,0,.38,.6,.21,.04,deskDrawer);box(steel,0,0,.415,.18,.025,.025,deskDrawer)
 const deskCluePaper=box(new T.MeshStandardMaterial({color:0xfff4c2}),0,-.055,.08,.34,.014,.26,deskDrawer)
 add('drawer','Open desk drawer',2.35,1.24,.85)
 // Monitor with teal-blue retro OS screen, speakers, keyboard, mousepad, mouse & PC tower
 box(ink,1.05,1.34,.52,.085,.66,.09);box(ink,1.05,1.58,.51,1.18,.76,.078)
 const pcC=document.createElement('canvas');pcC.width=256;pcC.height=160
 const pcc=pcC.getContext('2d');pcc.fillStyle='#1b7691';pcc.fillRect(0,0,256,160)
 pcc.fillStyle='#d9dfe3';pcc.fillRect(0,140,256,20);pcc.fillStyle='#24313c';pcc.font='bold 10px system-ui';pcc.fillText('Menu Start',10,153);pcc.fillText('18.05.2015',188,153)
 pcc.strokeStyle='#eef7f9';pcc.lineWidth=2
 for(let i=0;i<4;i++){pcc.strokeRect(12,12+i*30,18,18)}
 pcc.strokeRect(222,102,22,18);pcc.fillStyle='#b83939';pcc.fillRect(222,12,22,22)
 const pcTex=new T.CanvasTexture(pcC);pcTex.colorSpace=T.SRGBColorSpace
 const monitor=new T.Group();s.add(monitor)
 box(new T.MeshBasicMaterial({map:pcTex}),1.05,1.58,.56,1.07,.65,.025,monitor)
 for(let sx of [.58,1.62])box(ink,sx,1.08,.56,.10,.22,.10)
 box(ink,1.02,1,.88,.66,.032,.22);box(0x2b313a,1.48,.985,.88,.24,.012,.21);box(ink,1.48,1.005,.88,.07,.03,.11)
 // Open study notebook, pen, stacked books, pencil cup, ruler, PC tower & wall outlet
 box(cream,1.90,.99,.94,.46,.025,.30);box(0x8899aa,1.90,1.004,.94,.01,.005,.29)
 box(0x3a6fb5,.48,1.01,1.38,.24,.05,.32);box(0xe2a03f,.48,1.06,1.38,.22,.05,.30)
 box(0x2e6f40,.64,.995,1.04,.24,.025,.30);box(0xd8d840,.88,.988,.66,.28,.012,.035)
 round(0xe5bf3b,.42,1.04,.98,.05,.13)
 for(let [dx,col] of [[-.02,red],[0,0x3a72c4],[.02,0x3e9e56]])round(col,.42+dx,1.11,.98,.008,.07)
 box(ink,1.38,.27,.55,.24,.50,.48);box(red,1.38,.27,.80,.20,.44,.02)
 box(cream,1.0,.28,.11,.18,.11,.02)
 // Black articulated desk lamp
 round(ink,.45,.99,.56,.11,.03);box(ink,.45,1.22,.52,.025,.46,.025);box(ink,.45,1.44,.62,.025,.025,.24)
 const lampHead=new T.Mesh(new T.CylinderGeometry(.04,.11,.17,16),new T.MeshStandardMaterial({color:ink}));lampHead.position.set(.45,1.41,.75);lampHead.rotation.x=.55;s.add(lampHead)
 ball(glow,.45,1.35,.79,.065,.065,.065)
 let lamp=new T.PointLight(0xffb453,2,2.8);lamp.position.set(.48,1.32,.84);s.add(lamp)
 // Red backpack and 3 coat hooks near doorway
 box(red,7.12,.25,2.02,.30,.46,.22);box(0x8a2c24,7.12,.22,1.90,.24,.28,.04);box(ink,7.12,.49,2.02,.08,.05,.05)
 box(oak,7.38,1.58,1.98,.04,.10,.46);for(let hz of [1.82,1.98,2.14])ball(oak,7.34,1.58,hz,.03,.03,.03)
 add('study','Sit down to study',1.78,1.29,1.32)
 add('pc','Use computer',1.05,1.23,1.72)
 add('timer','Set desk alarm',.45,1.23,1.45)
 chest(4.72,5.65);ball(0x668398,4.72,1.32,5.65,.21,.31,.21);round(steel,4.72,1.64,5.65,.107,.19)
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
 block(x,z,w,d)
 const upholstery=new T.MeshStandardMaterial({color:0x90483b,roughness:.92})
 const horizontal=w>d
 function pad(dx,y,dz,w,h,d){
  const m=new T.Mesh(new RoundedBoxGeometry(w,h,d,2,.095),upholstery)
  m.position.set(x+dx,y,z+dz);s.add(m)
 }
 pad(0,.34,0,w,.42,d)
 for(let j=-1;j<=1;j++){
  pad(horizontal?j*1.03:0,.66,horizontal?0:j*.87,horizontal?1.017:.99,.245,horizontal?.93:.857)
  pad(horizontal?j*1.03:-.46,1,horizontal?.4:j*.87,horizontal?1.021:.3,.8,horizontal?.31:.858)
 }
 for(let j of [-1,1])pad(horizontal?j*(w/2-.095):0,.7,horizontal?0:j*(d/2-.095),horizontal?.19:w,.63,horizontal?d:.19)
 }
 function table(x,z,w,d,h){
 block(x,z,w,d);box(oak,x,h,z,w,.11,d)
 for(let a of [-1,1])for(let b of [-1,1])box(wood,x+a*(w/2-.1),h/2,z+b*(d/2-.1),.11,h,.11)
 }
 table(3.64,12.22,1.74,.87,.58)
 round(cream,3.15,.72,12.22,.095,.18);const mugLiquid=round(new T.MeshStandardMaterial({color:0x52301b}),3.15,.79,12.22,.082,.05);add('mug',"Dad's mug",3.15,12.22,.95)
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
 let calMesh=new T.Mesh(new T.PlaneGeometry(.76,.92),new T.MeshStandardMaterial({map:calTex}));calMesh.rotation.y=-Math.PI/2;calMesh.position.set(17.89,1.8,4.83);s.add(calMesh)
 function updateCalendar(code){
  let c=calCanvas.getContext('2d');c.fillStyle='#fff4db';c.fillRect(0,0,256,320);c.fillStyle='#b94c42';c.fillRect(0,0,256,78)
  c.fillStyle='white';c.font='bold 24px system-ui';c.textAlign='center';c.fillText('ANNIVERSARY',128,48)
  c.fillStyle='#202543';c.font='bold 56px monospace';c.fillText(code.slice(0,2)+'/'+code.slice(2),128,176)
  c.font='20px system-ui';c.fillText('SAFE PIN',128,236);calTex.needsUpdate=true
 }
 add('calendar','Read calendar',17.65,4.83,1.75)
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
 block(16.34,6.9,2.42,1.35);box(cream,16.34,.42,6.9,2.42,.84,1.35)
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
 // Overlapping exterior clapboards. Leave all glass and door openings clear.
 function siding(side,edge,length,windows,entrance){
  for(let row=0;row<15;row++){
   let y=.11+.204*row,begin=0
   const spans=windows.filter(()=>row>=5&&row<=12).map(x=>[x-1.21,x+1.21])
   if(entrance&&row<12)spans.push([8.17,9.83])
   spans.push([length,length])
   for(const [left,right] of spans.sort((a,b)=>a[0]-b[0])){
    const w=left-begin,u=begin+w/2
    if(w>0){
     const strip=box(row%3===1?0xf5f0df:0xeeeae1,side?edge:u,y,side?u:edge,side?.041:w,.196,side?w:.041)
     strip.userData.finish='siding'
    }
    begin=right
   }
  }
 }
 for(let z of [-.116,15.116])siding(false,z,18,[3.75,14.25],true)
 siding(true,-.116,15,[2.5,7.5,12.5],false)
 siding(true,18.116,15,[3,8.25],false)
 // Ceramic wainscot, mirror frame, towel rail and wash supplies.
 for(let j=0;j<6;j++)for(let i=0;i<29;i++){
  const x=10.69+.25*i,y=.135+.25*j
  box((i+j)%3?0x82a3bb:0x8aacc0,x,y,6.105,.242,.242,.038).userData.finish='porcelain'
 }
 for(const x of [13.32,14.52])box(steel,x,1.86,6.238,.03,1.26,.05)
 for(let i=0;i<3;i++){
  let x=11.92+i*.22,h=.22+.06*i
  round([0x648eaa,0xd6efff,0x395f86][i],x,1.28+h/2,6.68,.074,h)
  round(cream,x,1.31+h,6.68,.041,.055)
 }
 // Compartmentalized oak cubby shelves above desk with diplomas, cactus, photo, Rubik's cube & books
 for(let y of [2.02,2.34,2.66])box(oak,1.225,y,.25,1.91,.035,.32)
 for(let x of [.27,.76,1.22,1.58,1.88,2.18])box(oak,x,2.34,.25,.035,.66,.32)
 box(oak,.99,2.18,.25,.44,.025,.28)
 for(let x of [.51,1.22,1.93]){
  box(wood,x,2.83,.18,.28,.32,.028);box(cream,x,2.83,.198,.23,.27,.01)
  box(red,x,2.89,.206,.14,.028,.006);box(ink,x,2.78,.206,.16,.016,.006)
 }
 round(0x9a5634,.99,2.41,.24,.048,.10);round(0x4b8744,.99,2.50,.24,.034,.11)
 box(wood,.98,2.12,.23,.14,.17,.025);box(cream,.98,2.12,.245,.11,.14,.008);box(teal,.98,2.12,.251,.08,.10,.005)
 box(ink,1.40,2.095,.25,.10,.10,.10)
 for(let r=0;r<3;r++)for(let c=0;c<3;c++){
  box([red,0x3a72c4,0x3e9e56,0xf0c430,0xee7b2f,cream][(r*3+c)%6],1.368+c*.032,2.063+r*.032,.303,.026,.026,.006)
  box([0xf0c430,red,cream,0x3a72c4,0x3e9e56,0xee7b2f][(r*2+c)%6],1.368+c*.032,2.148,.218+r*.032,.026,.006,.026)
 }
 for(let k=0;k<4;k++){
  let h=.21+.04*(k%2),x=.39+k*.075
  box([0x485f68,0xa56545,0x395462,0x754746][k],x,2.36+h/2,.25,.058,h,.19)
 }
 for(let k=0;k<3;k++)box([0x3a6fb5,0x4b8744,0xd99b38][k],2.03,2.06+k*.045,.25,.20,.038,.18)
 // Reading lamps on the long hall wall, brass hardware and shades.
 for(const z of [2,6,10,14]){
  box(0x43312c,7.61,2.05,z,.065,.24,.14)
  box(gold,7.72,2.05,z,.21,.033,.033)
  round(glow,7.82,2.21,z,.094,.29)
  round(gold,7.82,2.065,z,.099,.03)
 }
 // Domestic details at the dining table.
 round(cream,14.34,1.04,4.32,.23,.2)
 for(let i=0;i<6;i++)ball([0x9cbb58,0xc26334,0x719246][i%3],14.34+Math.sin(i*1.2)*.145,1.185,4.32+.143*Math.cos(i*1.2),.088,.084,.09)
 for(let x of [13.72,14.96])for(let k of [-1,1]){
  box(steel,x+k*.29,.95,4.32,.028,.014,.38)

 }
 // Timber shutters, eaves and rain gutters.
 for(let z of [-.218,15.218]){
  box(0x604736,9,3.19,z,18.54,.118,.144)
  for(let x of [.13,17.87])box(0x948b82,x,1.6,z,.09,3.15,.092)
 }
 // Garden, fence and driveway
 box(0x688749,9,-.103,8,94,.18,90)
 for(let i=0;i<15;i++)for(let j=0;j<4;j++)box([0xa9a99c,0xb9ad99,0x9c9c93][(j+i)%3],8.42+i*.91,.002,17.09+j*.5,.89,.03,.48)
 box(steel,9,.032,15.9,2.05,.065,1.71);box(wood,9,.08,15.72,1.47,.033,.71)
 box(slate,20,.002,16.4,4,.032,9.14)
 for(let i=0;i<=75;i++){
 for(let z of [-5,21]){
 let x=-6+i*.4
 if(z==21&&(Math.abs(x-9)<1.14||Math.abs(x-20)<1.88))continue
 box(oak,x,1,z,.312,2+.06*Math.sin(i*5),.15)
 }
 if(i<=65)for(let x of [-6,24])box(oak,x,1,-5+i*.4,.15,2+.06*Math.sin(i*5),.312)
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
 const roofEnd=new T.Shape()
 roofEnd.moveTo(-3,0);roofEnd.lineTo(0,1.34);roofEnd.lineTo(3,0);roofEnd.closePath()
 const gableGeometry=new T.ExtrudeGeometry(roofEnd,{depth:6,bevelEnabled:false})
 for(let i=0;i<20;i++){
  const a=i*2.399,x=9+29*Math.cos(a),z=8+29*Math.sin(a),h=3.1+(i%3)*.68
  const stucco=[0xd8c6a5,0xece7dc,0xc7c4a4][i%3]
  box(stucco,x,h/2,z,6,h,6)
  shape(gableGeometry,stucco,x,h-.02,z-3,1,1,1)
  for(const k of [-1,1]){
   box(0x9b4e37,x+1.57*k,h+.69,z,3.55,.19,6.55,s,-k*.41)
   for(let j=-1;j<=1;j++){
    box(0x65747b,x+j*1.63,h-1.13,z+3.02*k,.84,1.17,.08)
    box(0x65747b,x+3.02*k,h-1.13,z+j*1.63,.08,1.17,.84)
   }
  }
  box(0x895642,x+1.7,h+1,z+1.2,.43,1.72,.41)
 }
 for(let [x,z,h] of [[-3.8,17,4.6],[21.4,-2.42,4.9],[-4,6,3.8],[20.9,3,3.5],[-1.1,19.3,1.4],[5.3,16,1.3],[12,16.2,1.1],[-4,-3,1.5]]){
 block(x,z,.77,.77,false)
 shadow(s,x,z,h,h)
 }
 for(let i=0;i<10;i++){
 let x=i<5?1.1+i*.78:11.8+(i-5)*.78
 ball(0x435f2c,x,.23,15.56,.49,.28,.36)
 for(let j=0;j<4;j++)ball(j%2?0xffb852:0xf3ac93,x+Math.sin(i+j)*.33,.34+.09*Math.abs(Math.sin(i*3+j)),15.58+.15*Math.cos(j),.065,.057,.061)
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
 // Rounded panels retain the original collision envelope and trunk target.
 const carPaint=new T.MeshStandardMaterial({color:0x687583,roughness:.27,metalness:.72})
 const windshield=new T.MeshStandardMaterial({color:0x192731,roughness:.16,metalness:.5})
 const tailMat=new T.MeshStandardMaterial({color:0x951f11,roughness:.21,emissive:0x470500})
 const headMat=new T.MeshStandardMaterial({color:0xdbe4ed,roughness:.15})
 const wheelParts=[[0x16171c,.435,.24,0],[0xb4b8bd,.29,.04,.124],[0x424850,.245,.02,.146],[0xc7cbd1,.095,.03,.16]].map(([color,radius,width,offset])=>({
  geo:new T.CylinderGeometry(radius,radius,width,32),
  mat:new T.MeshStandardMaterial({color,metalness:radius<.4?.71:0,roughness:radius<.4?.37:.91}),
  offset
 }))
 function panel(mat,x,y,z,w,h,d,radius,angle=0){
  const panel=new T.Mesh(new RoundedBoxGeometry(w,h,d,2,radius),mat)
  panel.position.set(20.15+x,y,16.54+z);panel.rotation.x=angle;s.add(panel)
 }
 panel(carPaint,0,.7,0,2.35,.85,4.47,.23)
 panel(windshield,0,1.27,-.06,2.04,.73,2.35,.29)
 panel(carPaint,0,1.6,-.08,2.07,.2,1.94,.1)
 panel(windshield,0,1.33,-1.29,1.92,.8,.12,.048,.86)
 panel(windshield,0,1.32,1.23,1.92,.85,.12,.05,-.86)
 panel(carPaint,0,1.08,-1.8,2.19,.15,.88,.07)
 panel(carPaint,0,1.04,1.79,2.16,.14,.9,.07,.09)
 for(let k of [-1,1]){
  panel(carPaint,k*1.02,1.32,0,.07,.58,.1,.03)
  panel(carPaint,k*1.12,1.23,.83,.32,.16,.22,.07)
  for(let h of [-1,1]){
   const x=20.15+k*1.14,z=16.54+h*1.39
   for(const {geo,mat,offset} of wheelParts){
    const wheel=new T.Mesh(geo,mat)
    wheel.rotation.z=Math.PI/2;wheel.position.set(x+k*offset,.437,z);s.add(wheel)
   }
   for(let i=0;i<6;i++)box(steel,x+k*.162,.437,z,.011,.505,.042).rotation.x=i*Math.PI/6
   box(steel,20.15+k*1.175,.96,16.54+h*.55,.034,.038,.245)
  }
  for(let h of [-1,1]){
   panel(carPaint,k*.994,1.32,h*1.27,.088,.88,.114,.038,-h*.85)
   if(k===1)panel(carPaint,0,.485,h*2.21,2.26,.24,.2,.086)
  }
  panel(tailMat,k*.78,.856,-2.2,.642,.218,.11,.045)
  box(cream,20.15+k*.78,.846,14.274,.44,.037,.016)
  panel(headMat,k*.78,.856,2.2,.627,.209,.105,.044)
 }
 box(ink,20.15,.73,14.29,.69,.214,.052);box(linen,20.15,.73,14.25,.61,.154,.025)
 box(steel,20.15,.974,14.28,.28,.037,.06)
 shadow(s,20.15,16.54,4.4,7);add('trunk','Search trunk',20.15,14.12,1.4)
 return {monitor,lamp,display,sash,rooms,magnetMeshes,updateCalendar,updateNote,mugLiquid,microwaveGlow,gateLatch,fridgeDoor,meatMesh,deskDrawer,deskCluePaper,nightDrawer}
}
