import {staticMaterials} from './materials.js'
import * as T from 'three'
function tex(w,h,fn){
 let c=document.createElement('canvas');c.width=w;c.height=h
 fn(c.getContext('2d'),w,h)
 let t=new T.CanvasTexture(c);t.colorSpace=T.SRGBColorSpace;t.anisotropy=4;return t
}
const cloth=tex(256,256,c=>{
 c.fillStyle='#fdf6ec';c.fillRect(0,0,256,256);c.fillStyle='#53263730'
 for(let i=0;i<256;i+=3){c.fillRect(i,0,1,256);c.fillRect(0,i,256,1)}
})
const shade=tex(128,128,c=>{
 let g=c.createRadialGradient(64,64,0,64,64,64);g.addColorStop(0,'#100718c0');g.addColorStop(1,'#10071800');c.fillStyle=g;c.fillRect(0,0,128,128)
})
const staticShadows=[]
const unitShadowGeo=new T.PlaneGeometry(1,1)
const shadowMat=new T.MeshBasicMaterial({map:shade,transparent:true,depthWrite:false})
export const finish=(scene,batch)=>{
 staticMaterials(scene,batch)
 if(staticShadows.length){
  const mesh=new T.InstancedMesh(unitShadowGeo,shadowMat,staticShadows.length)
  const q=new T.Quaternion().setFromAxisAngle(new T.Vector3(1,0,0),-Math.PI/2)
  const pos=new T.Vector3(),scl=new T.Vector3(),mat=new T.Matrix4()
  staticShadows.forEach(({x,z,w,d},i)=>{
   pos.set(x,.038,z);scl.set(w,d,1);mat.compose(pos,q,scl);mesh.setMatrixAt(i,mat)
  })
  staticShadows.length=0
  scene.add(mesh)
 }
}
export function shadow(p,x,z,w,d){
 if(p.isScene){staticShadows.push({x,z,w,d});return}
 let m=new T.Mesh(unitShadowGeo,shadowMat)
 m.rotation.x=-Math.PI/2;m.scale.set(w,d,1);m.position.set(x,.038,z);p.add(m)
}
export const sky=new T.MeshBasicMaterial({map:tex(768,512,(c,w,h)=>{
 let g=c.createLinearGradient(0,0,0,h);g.addColorStop(0,'#121945');g.addColorStop(.55,'#855688');g.addColorStop(.86,'#ff9e55');c.fillStyle=g;c.fillRect(0,0,w,h)
 for(let i=0;i<140;i++){c.fillStyle='#ffe6c5';c.fillRect(Math.random()*w,Math.random()*320,2,2)}
 c.shadowColor='#ffbb59';c.shadowBlur=25;c.beginPath();c.arc(526,124,40,0,7);c.fill();c.shadowBlur=0
 for(let i=0;i<34;i++){
  let x=i*24,y=281+Math.random()*141;c.fillStyle='#262343';c.fillRect(x,y,32,h)
  for(let j=y+9;j<h;j+=14)if(Math.random()<.56){c.fillStyle='#ffb961';c.fillRect(x+5,j,6,7)}
 }
 for(let i=0;i<20;i++){
  let x=Math.random()*w,y=230+Math.random()*235;c.fillStyle='#0e1631'
  for(let j=1;j<=17;j++){c.beginPath();c.moveTo(x,y+j*14-52);c.lineTo(x-j*3,y+j*14);c.lineTo(x+j*3,y+j*14);c.fill()}
 }
})})
const skinTex=tex(128,128,(c,w,h)=>{
 c.fillStyle='#ffffff';c.fillRect(0,0,w,h)
 for(let i=0;i<180;i++){c.fillStyle=i%2?'#00000006':'#ffffff0a';c.fillRect(Math.random()*w,Math.random()*h,6,6)}
})
function mat(color,rough=.78,metal=.04,map=null){
 return new T.MeshStandardMaterial({color,roughness:rough,metalness:metal,map})
}
export function person(role,s,ball,box){
 const kind=role===true||role==='mom'?'mom':role===false||role==='dad'?'dad':'child'
 const mom=kind==='mom',dad=kind==='dad',child=kind==='child'
 let group=(p,x=0,y=0,z=0)=>{let g=new T.Group();g.position.set(x,y,z);p.add(g);return g}
 let g=group(s),hip=group(g,0,.89),body=group(hip),head=group(body,0,.69),limbs=[]
 const skin=mom?0xe9b086:dad?0xd19069:0xeec09b
 const hair=mom?0x5a2820:dad?0x2b2120:0x4b3222
 const shirt=mom?0xb63b52:dad?0x236775:0x36698e
 const pants=mom?0x2b3044:dad?0x23293a:0x2d4363
 const shoeCol=mom?0x5c2c28:dad?0x241d1c:0xc95a3f
 const skinM=mat(skin,.62,.02,skinTex),hairM=mat(hair,.72,.05),shirtM=mat(shirt,.86,.02,cloth),pantsM=mat(pants,.88,.02,cloth),shoeM=mat(shoeCol,.48,.08),beltM=mat(0x2a1d18,.45,.15),metalM=mat(0xdcb45c,.28,.75),whiteM=mat(0xf7efe2,.84,.02,cloth)
 function addMesh(geo,m,p,x=0,y=0,z=0,sx=1,sy=1,sz=1,rx=0,ry=0,rz=0){
  let o=new T.Mesh(geo,m);o.position.set(x,y,z);o.scale.set(sx,sy,sz);o.rotation.set(rx,ry,rz);p.add(o);return o
 }
 function form(n,m,points,depth,segs=24){
  let outline=new T.SplineCurve(points.map(([y,r])=>new T.Vector2(r,y))).getPoints(24)
  let o=new T.Mesh(new T.LatheGeometry(outline,segs).scale(1,1,depth),m);n.add(o);return o
 }
 const cap=(r,len)=>new T.CapsuleGeometry(r,len,6,14)
 // Anatomical torso with shoulder taper, ribcage, waist, and collar
 form(body,shirtM,[[0,.172],[.07,.162],[.19,mom?.136:child?.148:.168],[.33,mom?.168:.188],[.44,.192],[.50,.108],[.52,0]],.72)
 // Shirt collar + front placket/pocket + apron/hoodie details
 addMesh(new T.TorusGeometry(.082,.018,8,20),mom||dad?whiteM:shirtM,body,0,.498,.01,1,1,.85,Math.PI/2.2)
 if(mom){
  // Kitchen apron bib, waist strap, and front pocket
  addMesh(new T.BoxGeometry(.20,.26,.02),whiteM,body,0,.22,.122,1,1,1,-.06)
  addMesh(new T.BoxGeometry(.31,.03,.23),whiteM,body,0,.09,0)
  addMesh(new T.BoxGeometry(.18,.18,.02),whiteM,hip,0,-.06,.122)
  addMesh(new T.BoxGeometry(.12,.09,.024),mat(0xe7dcc9,.85),body,0,.18,.138)
  for(let y of [.28,.36,.44])addMesh(new T.SphereGeometry(.01,8,8),whiteM,body,0,y,.142)
 }else if(dad){
  // Polo placket, chest pocket, leather belt, and brass buckle
  addMesh(new T.BoxGeometry(.032,.14,.02),whiteM,body,0,.41,.132)
  addMesh(new T.BoxGeometry(.075,.08,.018),mat(0x1b525e,.88),body,-.08,.36,.13)
  addMesh(new T.CylinderGeometry(.175,.175,.04,20),beltM,hip,0,.035,0,1,1,.75)
  addMesh(new T.BoxGeometry(.052,.042,.025),metalM,hip,0,.035,.134)
 }else{
  // Hoodie collar, back hood fold, and front kangaroo pocket
  addMesh(new T.TorusGeometry(.095,.035,8,18),shirtM,body,0,.51,-.04,1.1,.9,1,Math.PI/2.6)
  addMesh(new T.BoxGeometry(.22,.12,.03),mat(0x285170,.88),body,0,.13,.125)
  addMesh(new T.CylinderGeometry(.16,.16,.035,18),beltM,hip,0,.03,0,1,1,.74)
 }
 // Neck & sculpted anatomical head (jaw, cheekbones, forehead)
 addMesh(cap(.054,.08),skinM,body,0,.545,0)
 form(head,skinM,[[-.155,0],[-.145,.045],[-.11,.086],[-.055,.114],[.02,.128],[.105,.124],[.158,.082],[.175,0]],1.08,28)
 // Sculpted brow ridge, cheekbones, nose bridge + nostrils, and lips
 addMesh(cap(.016,.032),skinM,head,0,-.008,.134,1,1,.9,-.28)
 addMesh(new T.SphereGeometry(.021,10,10),skinM,head,0,-.03,.142,1.15,.8,.9)
 for(let k of [-1,1]){
  addMesh(new T.SphereGeometry(.011,8,8),skinM,head,k*.015,-.034,.136)
  addMesh(new T.SphereGeometry(.032,10,10),skinM,head,k*.064,-.025,.104,1.1,.85,.8)
  // Detailed ears with inner shadow
  addMesh(cap(.018,.025),skinM,head,k*.132,-.005,-.005,1,1,.65,0,0,-k*.12)
  addMesh(new T.SphereGeometry(.011,8,8),mat(0xb87654,.7),head,k*.134,-.005,.002,.5,1,.4)
  // Eyes: socket, white sclera, colored iris, pupil, catchlight, eyelid & shaped brow
  addMesh(new T.SphereGeometry(.023,12,10),mat(0xfff5ea,.25,.05),head,k*.046,.024,.114,1.15,.72,.65)
  addMesh(new T.SphereGeometry(.013,10,10),mat(mom?0x3a6e54:dad?0x465b73:0x3f6484,.2,.1),head,k*.046,.024,.125,1,1,.55)
  addMesh(new T.SphereGeometry(.007,8,8),mat(0x141318,.1),head,k*.046,.024,.131,1,1,.5)
  addMesh(new T.SphereGeometry(.003,6,6),mat(0xffffff,.05),head,k*.049,.028,.134)
  addMesh(cap(.006,.036),mat(0xba8060,.7),head,k*.046,.037,.122,1,1,.6,0,0,Math.PI/2)
  let brow=addMesh(cap(.007,.038),hairM,head,k*.048,.055,.122,1,1,.7,0,0,Math.PI/2-k*.09)
  brow.userData.k=k
 }
 // Mouth (upper/lower lip contour) + Dad mustache / Mom lipstick
 addMesh(cap(.007,.034),mat(mom?0xa4383b:0x9b574c,.55),head,0,-.072,.121,1,1,.7,0,0,Math.PI/2)
 addMesh(cap(.006,.028),mat(mom?0x932d31:0x8c4b42,.55),head,0,-.081,.118,1,1,.7,0,0,Math.PI/2)
 // Hair sculpting per character
 form(head,hairM,[[.084,.122],[.104,.136],[.142,.118],[.177,.081],[.19,0]],1.1,24)
 addMesh(new T.SphereGeometry(.134,20,16),hairM,head,0,.061,-.045,1,.98,.84)
 if(mom){
  addMesh(new T.SphereGeometry(.088,16,14),hairM,head,0,.13,-.12,1.05,.95,.9)
  addMesh(new T.TorusGeometry(.055,.014,8,16),mat(0xc9525c,.6),head,0,.12,-.085,1,1,1,Math.PI/2.4)
  for(let k of [-1,1])addMesh(cap(.048,.12),hairM,head,k*.105,.04,-.065,1,1,.85,.15,0,-k*.25)
  addMesh(cap(.042,.09),hairM,head,.025,.128,.075,1,.7,.9,0,.2,1.35)
 }else if(dad){
  addMesh(cap(.046,.1),hairM,head,.015,.138,.055,1,.65,.95,0,.15,1.42)
  addMesh(cap(.012,.062),hairM,head,0,-.051,.128,1,.85,.7,0,0,Math.PI/2)
  for(let k of [-1,1]){
   let glass=new T.Mesh(new T.TorusGeometry(.034,.0035,8,24),mat(0x1f2433,.3,.6));glass.position.set(k*.046,.024,.14);head.add(glass)
  }
  addMesh(new T.BoxGeometry(.026,.005,.006),mat(0x1f2433,.3,.6),head,0,.028,.142)
 }else{
  for(let i=-2;i<=2;i++)addMesh(cap(.032,.075),hairM,head,i*.035,.142,.068+Math.abs(i)*-.01,1,.75,.9,.4,i*.2,i*.32)
 }
 // Pelvis / hips
 form(hip,pantsM,[[-.06,.162],[0,.174],[.065,.168]],.75,20)
 let rightHand=null,leftHand=null,brows=head.children.filter(c=>c.userData.k)
 for(let k of [-1,1]){
  let arm=group(body,k*(mom?.195:child?.185:.212),.435)
  addMesh(new T.SphereGeometry(.068,12,10),shirtM,arm,0,-.008,0)
  addMesh(cap(.061,.175),shirtM,arm,0,-.105,0)
  addMesh(new T.CylinderGeometry(.058,.055,.028,14),mom?whiteM:shirtM,arm,0,-.195,0)
  addMesh(cap(.043,.054),skinM,arm,0,-.232,0)
  let elbow=group(arm,0,-.265)
  addMesh(cap(.044,.15),skinM,elbow,0,-.095,0)
  if(dad&&k==-1)addMesh(new T.CylinderGeometry(.047,.047,.022,14),metalM,elbow,0,-.165,0)
  // Sculpted hand (palm + thumb + fingers)
  let hand=group(elbow,0,-.205)
  addMesh(new T.BoxGeometry(.048,.062,.028),skinM,hand,0,-.025,0)
  addMesh(cap(.009,.028),skinM,hand,-k*.028,-.02,.015,1,1,1,.3,0,-k*.45)
  for(let f=0;f<3;f++)addMesh(cap(.007,.024),skinM,hand,(f-1)*.014,-.066,.004)
  if(k==1)rightHand=elbow;else leftHand=elbow

  let leg=group(hip,k*(mom?.092:child?.088:.104),-.02)
  addMesh(new T.CylinderGeometry(.088,.071,.42,16),pantsM,leg,0,-.21,0)
  let knee=group(leg,0,-.42)
  addMesh(new T.SphereGeometry(.072,12,10),pantsM,knee,0,0,0)
  addMesh(new T.CylinderGeometry(.071,.062,.37,16),pantsM,knee,0,-.177,0)
  addMesh(new T.CylinderGeometry(.065,.068,.032,14),pantsM,knee,0,-.35,0)
  // Sculpted shoe with heel, upper, toe cap, and white sole
  let foot=group(knee,0,-.398)
  addMesh(new T.BoxGeometry(.092,.022,.195),whiteM,foot,0,-.038,.038)
  addMesh(cap(.044,.095),shoeM,foot,0,-.006,.042,1,.78,1,Math.PI/2)
  addMesh(new T.BoxGeometry(.084,.045,.095),shoeM,foot,0,-.005,-.01)
  limbs.push({arm,elbow,leg,knee,k})
 }
 let spoonProp=null,canProp=null,remoteProp=null
 if(mom){
  spoonProp=group(rightHand,0,-.24,.1);addMesh(cap(.01,.24),mat(0xc58450,.7),spoonProp,0,0,.07,1,1,1,Math.PI/2);addMesh(new T.SphereGeometry(.032,10,8),mat(0x925439,.7),spoonProp,0,0,.21,1,.4,1.3)
  canProp=group(rightHand,0,-.25,.12);addMesh(new T.CylinderGeometry(.065,.075,.15,14),mat(0x2d7f8f,.45,.2),canProp,0,0,.05);addMesh(new T.CylinderGeometry(.012,.018,.18,10),mat(0x2d7f8f,.45,.2),canProp,0,.03,.18,1,1,1,-Math.PI/3);addMesh(new T.ConeGeometry(.028,.035,10),mat(0x72d6ff,.3,.4),canProp,0,.08,.26,1,1,1,-Math.PI/3)
  spoonProp.visible=canProp.visible=false
 }else if(dad){
  remoteProp=group(rightHand,0,-.23,.07);addMesh(new T.BoxGeometry(.042,.018,.13),mat(0x1f2433,.4,.2),remoteProp,0,0,.04);addMesh(new T.SphereGeometry(.009,8,8),mat(0xb94c42,.4),remoteProp,0,.01,.08)
  remoteProp.visible=false
 }
 shadow(g,0,0,child?.85:1,child?.65:.75);g.scale.setScalar(mom?.98:child?.76:1.05)
 function animate(t,state,reach=false){
  if(spoonProp)spoonProp.visible=state=='cook'
  if(canProp)canProp.visible=state=='water'
  if(remoteProp)remoteProp.visible=state=='tv'
  for(let b of brows)b.rotation.z=Math.PI/2-b.userData.k*(state=='chase'?-.26:.09)
  g.rotation.x=0;g.position.y=0;body.rotation.y=0;head.rotation.x=0
  if(state=='sleep'){
   g.rotation.x=-Math.PI/2.2;g.position.y=.42
   hip.position.y=.89;body.rotation.x=0;head.rotation.y=.18*Math.sin(t*.7)
   for(let {arm,elbow,leg,knee} of limbs){leg.rotation.x=-.3;knee.rotation.x=.55;arm.rotation.x=-.15;arm.rotation.z=0;elbow.rotation.x=-.4}
   return
  }
  if(state=='tv'||state=='toilet'){
   hip.position.y=state=='tv'?.56:.52;body.rotation.x=state=='tv'?-.08:.16
   head.rotation.x=state=='tv'?.04*Math.sin(t*1.2):.28;head.rotation.y=state=='tv'?.06*Math.sin(t*.5):.12*Math.sin(t*.8)
   for(let {arm,elbow,leg,knee,k} of limbs){
    leg.rotation.x=state=='tv'?-1.38:-1.34;knee.rotation.x=1.35
    if(state=='tv'){arm.rotation.z=k*.14;arm.rotation.x=k==1?-.55-.2*Math.max(0,Math.sin(t*.6)): -.45;elbow.rotation.x=k==1?-.85:-.7}
    else{arm.rotation.z=k*.08;arm.rotation.x=-.62;elbow.rotation.x=-.95}
   }
   return
  }
  if(state=='cook'){
   hip.position.y=.89;body.rotation.x=.08;head.rotation.x=.16;head.rotation.y=.08*Math.sin(t*1.5)
   for(let {arm,elbow,leg,knee,k} of limbs){
    leg.rotation.x=knee.rotation.x=0
    if(k==1){arm.rotation.x=-1.05+.18*Math.sin(t*5);arm.rotation.z=-.14+.16*Math.cos(t*5);elbow.rotation.x=-.62}
    else{arm.rotation.x=-.58+.06*Math.sin(t*3);arm.rotation.z=-.12;elbow.rotation.x=-.68}
   }
   return
  }
  if(state=='water'){
   hip.position.y=.89;body.rotation.x=.14;body.rotation.y=.18*Math.sin(t*1.6);head.rotation.x=.22;head.rotation.y=.1*Math.sin(t*1.6)
   for(let {arm,elbow,leg,knee,k} of limbs){
    leg.rotation.x=knee.rotation.x=0
    if(k==1){arm.rotation.x=-.95+.14*Math.sin(t*3);arm.rotation.z=.05;elbow.rotation.x=-.45}
    else{arm.rotation.x=-.25;arm.rotation.z=-.16;elbow.rotation.x=-.35}
   }
   return
  }
  if(state=='wash'){
   hip.position.y=.89;body.rotation.x=.07;head.rotation.x=.18;head.rotation.y=0
   for(let {arm,elbow,leg,knee,k} of limbs){
    leg.rotation.x=knee.rotation.x=0
    arm.rotation.x=-.88;arm.rotation.z=k*(.07+.05*Math.sin(t*9));elbow.rotation.x=-.55+.1*Math.sin(t*9)
   }
   return
  }
  let walk=state=='walk'||state=='chase',chase=state=='chase'
  hip.position.y=.89-(walk?(chase?.144:.061)*Math.sin(t)**2:0);body.rotation.x=chase?.11:.014*Math.sin(t)
  head.rotation.y=walk?0:.34*Math.sin(t*.7)
  for(let {arm,elbow,leg,knee,k} of limbs){
   let a=walk?k*Math.sin(t):0,b=walk?Math.max(0,k*Math.cos(t)):0
   leg.rotation.x=-a*(chase?.65:.41)-.21*b;knee.rotation.x=.04+b*.74
   arm.rotation.z=k*.13;arm.rotation.x=.38*a-(reach&&k==1?1.2:0);elbow.rotation.x=chase?-.89:-.28
  }
 }
 return {g,animate}
}
export function fpArms(cam){
 let g=new T.Group();cam.add(g)
 const sleeveM=mat(0x36698e,.86,.02,cloth),skinM=mat(0xeec09b,.62,.02,skinTex),cap=new T.CapsuleGeometry(.03,.15,6,12)
 let sides=[]
 for(let k of [-1,1]){
  let arm=new T.Group();arm.position.set(k*.27,-.32,-.16);g.add(arm)
  let sl=new T.Mesh(cap,sleeveM);sl.rotation.x=Math.PI/2.4;sl.position.set(0,0,.03);arm.add(sl)
  let fa=new T.Mesh(new T.CapsuleGeometry(.023,.11,6,10),skinM);fa.rotation.x=Math.PI/2.3;fa.rotation.z=k*.22;fa.position.set(-k*.035,.015,-.09);arm.add(fa)
  let hand=new T.Group();hand.position.set(-k*.058,.024,-.16);hand.rotation.set(.15,k*.25,k*.15);arm.add(hand)
  let palm=new T.Mesh(new T.CapsuleGeometry(.02,.025,6,10),skinM);palm.rotation.x=Math.PI/2;palm.scale.set(1.1,.75,1);hand.add(palm)
  let th=new T.Mesh(new T.CapsuleGeometry(.007,.02,5,8),skinM);th.position.set(-k*.02,.005,.004);th.rotation.set(Math.PI/2.4,0,-k*.5);hand.add(th)
  for(let f=0;f<3;f++){let fg=new T.Mesh(new T.CapsuleGeometry(.006,.022,5,8),skinM);fg.position.set((f-1)*.011,-.002,-.028);fg.rotation.x=Math.PI/2.1;hand.add(fg)}
  sides.push({arm,k})
 }
 let reach=0
 function trigger(){reach=1}
 function update(dt,t,moving,sneak,run){
  reach=Math.max(0,reach-dt*4)
  const bob=moving?Math.sin(t*(run?13:9))*(run?.022:.01):Math.sin(t*2)*.003
  for(let {arm,k} of sides){
   const r=k==1?Math.sin(reach*Math.PI):0
   arm.position.set(k*(sneak?.23:.27)-(k==1?r*.09:0),(sneak?-.26:-.31)+bob+(k==1?r*.1:0),-.15-(k==1?r*.14:0))
   arm.rotation.set(r*.36+(sneak?.14:0),0,k*(sneak?.12:0))
  }
 }
 return {g,trigger,update}
}
export function watchdog(s,ball,box){
 let g=new T.Group();g.position.set(-2.05,0,-1.25);s.add(g)
 const furM=mat(0xa4663c,.86),darkM=mat(0x54301b,.85),snoutM=mat(0xdab086,.78),collarM=mat(0xb43b3b,.5),goldM=mat(0xebbd54,.25,.8)
 const addM=(geo,m,p,x=0,y=0,z=0,sx=1,sy=1,sz=1,rx=0,ry=0,rz=0)=>{let o=new T.Mesh(geo,m);o.position.set(x,y,z);o.scale.set(sx,sy,sz);o.rotation.set(rx,ry,rz);p.add(o);return o}
 let body=new T.Group();body.position.set(0,.29,0);g.add(body)
 // Sculpted ribcage, waist, and haunches
 addM(new T.CapsuleGeometry(.155,.32,8,16),furM,body,0,0,0,1.08,1,1,Math.PI/2)
 addM(new T.SphereGeometry(.175,14,12),furM,body,0,.02,.13,1.05,.96,1)
 addM(new T.CylinderGeometry(.125,.135,.045,16),collarM,body,0,.06,.24,1.1,1,1,Math.PI/3.2)
 addM(new T.SphereGeometry(.025,8,8),goldM,body,0,-.06,.31)
 let head=new T.Group();head.position.set(0,.18,.28);body.add(head)
 addM(new T.SphereGeometry(.135,16,14),furM,head,0,0,0,1,.95,1.08)
 addM(new T.CapsuleGeometry(.056,.08,8,12),snoutM,head,0,-.035,.12,1.15,.85,1,Math.PI/2)
 addM(new T.SphereGeometry(.028,10,8),mat(0x1d1a1f,.25),head,0,-.01,.185,1.15,.85,.9)
 for(let k of [-1,1]){
  addM(new T.CapsuleGeometry(.032,.085,6,10),darkM,head,k*.115,.01,-.01,1,1,.55,.15,0,-k*.28)
  addM(new T.SphereGeometry(.022,10,8),mat(0xfff5ea,.2),head,k*.058,.038,.112)
  addM(new T.SphereGeometry(.013,8,8),mat(0x1b191d,.1),head,k*.058,.038,.125)
  // Articulated front & hind legs + paws
  for(let fz of [.16,-.16]){
   let leg=addM(new T.CapsuleGeometry(.04,.16,6,10),furM,body,k*.1,-.14,fz,1,1,fz<0?1.15:1)
   addM(new T.SphereGeometry(.046,8,8),snoutM,leg,0,-.11,.02,1,.65,1.25)
  }
 }
 let tail=addM(new T.CapsuleGeometry(.026,.18,6,10),darkM,body,0,.08,-.29,1,1,1,-.65)
 shadow(g,0,0,.9,.75)
 function animate(t,state){
  if(state=='sleep'){body.position.y=.16;body.rotation.x=0;head.position.y=.04;head.rotation.x=.38;tail.rotation.z=0}
  else if(state=='eat'){body.position.y=.25;body.rotation.x=.22;head.position.y=.08+.04*Math.sin(t*8);head.rotation.x=.45;tail.rotation.z=.45*Math.sin(t*12)}
  else if(state=='bark'){body.position.y=.31+Math.abs(Math.sin(t*9))*.07;body.rotation.x=-.08;head.position.y=.18;head.rotation.x=-.15+.18*Math.sin(t*14);tail.rotation.z=.5*Math.sin(t*14)}
  else{body.position.y=.27;body.rotation.x=0;head.position.y=.15;head.rotation.x=.06*Math.sin(t*2);tail.rotation.z=.22*Math.sin(t*4)}
 }
 return {g,animate}
}
