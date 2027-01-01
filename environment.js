import * as T from 'three'
import {mergeGeometries} from 'three/addons/utils/BufferGeometryUtils.js'

// Separate random stream keeps vegetation independent of item and AI randomization.
export function surroundings(scene,mobile){
 let state=973
 const rnd=()=>((state=Math.imul(state,1664525)+1013904223)>>>0)/4294967296
 const clock={value:0}
 function breeze(m,kind,code){
  m.customProgramCacheKey=()=>kind
  m.onBeforeCompile=shader=>{
   shader.uniforms.seasonTime=clock
   shader.vertexShader='uniform float seasonTime;\n'+shader.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\n'+code)
  }
 }
 const data=[],rgb=[],stems=[],stemColors=[],twigs=[],branchGeos=[]
 function vertex(p,c,list=data,colors=rgb){
  list.push(...p);colors.push(c.r,c.g,c.b)
 }
 function sprig(x,y,z,size,shade){
  const t=rnd()*6.28,dx=Math.cos(t)*size,dz=Math.sin(t)*size
  const rise=size*(rnd()-.32)
  const col=new T.Color().setHSL(.193+rnd()*.086,.35+rnd()*.32,shade,T.SRGBColorSpace)
  const a=[x,y,z],b=[x+dx*.48+dz*.29,y+rise*.6,z+dz*.48-dx*.29]
  const c=[x+dx,y+rise,z+dz],d=[x+dx*.48-dz*.29,y+rise*.39,z+dz*.48+dx*.29]
  for(const v of [a,b,c,c,d,a])vertex(v,col)
 }
 const bark=new T.MeshStandardMaterial({color:0x685040,roughness:1})
 const upVec=new T.Vector3(0,1,0),quatTmp=new T.Quaternion(),posTmp=new T.Vector3(),sclTmp=new T.Vector3(1,1,1),matTmp=new T.Matrix4()
 function branch(a,b,r){
  const dir=b.clone().sub(a)
  const g=new T.CylinderGeometry(r*.4,r,dir.length(),6)
  quatTmp.setFromUnitVectors(upVec,dir.normalize())
  posTmp.lerpVectors(a,b,.5)
  matTmp.compose(posTmp,quatTmp,sclTmp)
  g.applyMatrix4(matTmp)
  branchGeos.push(g)
 }
 function cluster(cx,cy,cz,w,h,count,size){
  for(let i=0;i<count;i++){
   let a=rnd()*6.28,k=rnd()*2-1,rad=(.3+.7*Math.sqrt(rnd())),r=rad*Math.sqrt(1-k*k)
   const px=cx+w*r*Math.cos(a),py=cy+k*rad*h,pz=cz+w*r*Math.sin(a)
   const tint=.27+.08*k+rnd()*.21
   if(h>.6)twigs.push(cx,cy,cz,px,py,pz)
   sprig(px,py,pz,size*(.6+rnd()*.7),tint)
   if(h>.6)sprig(px,py,pz,size*.8,tint*.82)
  }
 }
 for(const [x,z,h] of [[-3.8,17,4.6],[21.4,-2.42,4.9],[-4,6,3.8],[20.9,3,3.5],[-9,-6,6],[-13,1,7],[5,-12,5],[11,-9,6],[24,24,6],[-6,25,7],[10,29,6],[29,5,6]]){
  const far=x<-6||x>24||z<-5||z>21
  branch(new T.Vector3(x,0,z),new T.Vector3(x,h*.84,z),h*.036)
  for(let j=0;j<10;j++){
   const t=j*2.4,len=h*(.3-.014*j)
   const end=new T.Vector3(x+len*Math.sin(t),h*(.6+j*.044),z+len*Math.cos(t))
   branch(new T.Vector3(x,h*(.31+.046*j),z),end,h*.015)
   cluster(end.x,end.y,end.z,h*.187,h*.175,(mobile?80:157)*(far?.72:1),h*(mobile?.065:.054))
  }
 }
 if(branchGeos.length){
  const mergedBranches=mergeGeometries(branchGeos,false)
  branchGeos.forEach(g=>g.dispose())
  const trunkMesh=new T.Mesh(mergedBranches,bark)
  trunkMesh.castShadow=trunkMesh.receiveShadow=true
  scene.add(trunkMesh)
 }
 for(const [x,z] of [[-1.1,19.3],[5.3,16],[12,16.2],[-4,-3]])cluster(x,.57,z,.85,.6,mobile?260:540,.195)
 for(let i=0;i<10;i++)cluster(i<5?1.1+i*.78:11.8+(i-5)*.78,.32,15.56,.58,.39,mobile?110:226,.137)
 function field(points,colors,kind,code){
  const g=new T.BufferGeometry()
  g.setAttribute('position',new T.Float32BufferAttribute(points,3))
  g.setAttribute('color',new T.Float32BufferAttribute(colors,3))
  g.computeVertexNormals()
  const m=new T.MeshStandardMaterial({side:T.DoubleSide,roughness:.94,vertexColors:true})
  breeze(m,kind,code)
  const mesh=new T.Mesh(g,m);mesh.castShadow=kind==='leaves';mesh.receiveShadow=true;scene.add(mesh)
 }
 const twigGeometry=new T.BufferGeometry()
 twigGeometry.setAttribute('position',new T.Float32BufferAttribute(twigs,3))
 const twigm=new T.LineBasicMaterial({color:0x413c1b,transparent:true,opacity:.4,depthWrite:false})
 const wind=`
  float wind=sin(position.x*1.2+seasonTime*1.25+position.z)*.038+sin(position.y*4.+seasonTime*2.4)*.014;
  transformed.x+=wind*min(position.y,2.);
  transformed.z+=wind*.64;`
 breeze(twigm,'twig',wind)
 scene.add(new T.LineSegments(twigGeometry,twigm))
 field(data,rgb,'leaves',wind)
 for(let i=0;i<(mobile?4200:11200);i++){
  let x=rnd()*30-6,z=rnd()*26-5
  if(x>-.15&&x<18.18&&z>-.18&&z<15.18||x>7.8&&z>15.2||x>17.8&&z>11.8&&x<22.2)continue
  const border=x<-5.45||x>23.4||z<-4.4||z>20.3
  let h=(border?.19:.044)+rnd()*(border?.28:.12)
  const col=new T.Color().setHSL(.194+rnd()*.07,.52,.19+rnd()*.24,T.SRGBColorSpace)
  for(let j=-1;j<=1;j++){
   let dx=j*h*.46,x0=x+j*.036
   vertex([x0-.014,-.018,z],col,stems,stemColors)
   vertex([x0+dx,h,z+h*.21],col.clone().multiplyScalar(1.5),stems,stemColors)
   vertex([x0+.014,-.018,z+.012],col,stems,stemColors)
  }
 }
 field(stems,stemColors,'grass','transformed.x+=max(0.,position.y)*.2*sin(position.x*2.+position.z+seasonTime*2.2);')
 // Window drapes are fixed along the rod. Only the lower folds move.
 const drapeCanvas=document.createElement('canvas');drapeCanvas.width=128;drapeCanvas.height=64
 const dc=drapeCanvas.getContext('2d');dc.fillStyle='#a8bcc1';dc.fillRect(0,0,128,64)
 for(let i=0;i<128;i+=8){dc.fillStyle=i%16?'#90a6ac':'#c3d1d4';dc.fillRect(i,0,4,64)}
 const drapeTex=new T.CanvasTexture(drapeCanvas);drapeTex.colorSpace=T.SRGBColorSpace;drapeTex.wrapS=drapeTex.wrapT=T.RepeatWrapping;drapeTex.repeat.set(2,1)
 const cloth=new T.MeshStandardMaterial({map:drapeTex,roughness:.92,side:T.DoubleSide})
 breeze(cloth,'curtains',`
  float edge=1.-uv.y;
  transformed.z+=.022*sin(uv.x*29.)+edge*edge*.032*sin(uv.x*4.+seasonTime*.96);
  transformed.x+=edge*.02*sin(uv.y*3.+seasonTime);`)
 const drapeGeo=new T.PlaneGeometry(.56,2.74,44,10)
 for(let [x,z,angle] of [[3.75,.265,0],[.265,2.5,Math.PI/2],[.265,7.5,Math.PI/2],[3.75,14.735,Math.PI],[17.735,3,-Math.PI/2]]){
  for(let side of [-1,1]){
   const drape=new T.Mesh(drapeGeo,cloth)
   drape.position.set(x+side*1.26*Math.cos(angle),1.49,z-side*1.26*Math.sin(angle))
   drape.rotation.y=angle;drape.receiveShadow=true;scene.add(drape)
  }
 }
 const water=new T.MeshStandardMaterial({color:0x8ab8b9,roughness:.13,metalness:.16})
 water.onBeforeCompile=shader=>{
  shader.uniforms.seasonTime=clock
  shader.fragmentShader='uniform float seasonTime;\n'+shader.fragmentShader.replace('#include <normal_fragment_maps>',`
   #include <normal_fragment_maps>
   float r=length(vViewPosition);
   normal=normalize(normal+vec3(.036*sin(r*42.-seasonTime*1.5),.029*sin(r*18.+seasonTime),0.));`)
 }
 const pool=new T.Mesh(new T.PlaneGeometry(2.13,1.07),water)
 pool.rotation.x=-Math.PI/2;pool.position.set(16.34,.855,6.9);pool.receiveShadow=true;scene.add(pool)
 const anchors=[]
 for(let i=0;i<385;i++){
  const x=i%2?1.05:12.2,z=i%3===0?11.4:.45
  anchors.push(x+rnd()*4,.24+rnd()*2.45,z+rnd()*2.95)
 }
 const particles=new T.BufferGeometry()
 particles.setAttribute('position',new T.Float32BufferAttribute(anchors,3))
 const dust=new T.ShaderMaterial({uniforms:{clock},transparent:true,depthWrite:false,blending:T.AdditiveBlending,
  vertexShader:`uniform float clock; varying float fade;
  void main(){
   vec3 p=position+vec3(.13*sin(clock*.32+position.z*6.),.18*sin(clock*.43+position.x*3.),.09*cos(clock*.51+position.y*4.));
   vec4 v=modelViewMatrix*vec4(p,1.);
   fade=(1.-smoothstep(2.,6.,-v.z))*smoothstep(.25,1.,-v.z)*(.11+.08*sin(position.x*14.+clock));
   gl_Position=projectionMatrix*v;gl_PointSize=clamp(5./-v.z,1.,4.);
  }`,fragmentShader:`varying float fade;void main(){gl_FragColor=vec4(1.,.92,.72,fade*(1.-smoothstep(.08,.5,length(gl_PointCoord-.5))));}`})
 scene.add(new T.Points(particles,dust))
 return t=>{clock.value=t*.001}
}
