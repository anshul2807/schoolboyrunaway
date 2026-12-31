import * as T from 'three'
import grass_path_2_arm from './textures/grass_path_2_arm.jpg'
import grass_path_2_diff from './textures/grass_path_2_diff.jpg'
import grass_path_2_nor_gl from './textures/grass_path_2_nor_gl.jpg'
import painted_plaster_wall_arm from './textures/painted_plaster_wall_arm.jpg'
import painted_plaster_wall_diff from './textures/painted_plaster_wall_diff.jpg'
import painted_plaster_wall_nor_gl from './textures/painted_plaster_wall_nor_gl.jpg'
import stone_pavers_arm from './textures/stone_pavers_arm.jpg'
import stone_pavers_diff from './textures/stone_pavers_diff.jpg'
import stone_pavers_nor_gl from './textures/stone_pavers_nor_gl.jpg'
import weathered_brown_planks_arm from './textures/weathered_brown_planks_arm.jpg'
import weathered_brown_planks_diff from './textures/weathered_brown_planks_diff.jpg'
import weathered_brown_planks_nor_gl from './textures/weathered_brown_planks_nor_gl.jpg'
import wooden_floor_02_arm from './textures/wooden_floor_02_arm.jpg'
import wooden_floor_02_diff from './textures/wooden_floor_02_diff.jpg'
import wooden_floor_02_nor_gl from './textures/wooden_floor_02_nor_gl.jpg'
import wool_boucle_arm from './textures/wool_boucle_arm.jpg'
import wool_boucle_diff from './textures/wool_boucle_diff.jpg'
import wool_boucle_nor_gl from './textures/wool_boucle_nor_gl.jpg'
const sources={
 wood:[wooden_floor_02_diff,wooden_floor_02_nor_gl,wooden_floor_02_arm],
 plaster:[painted_plaster_wall_diff,painted_plaster_wall_nor_gl,painted_plaster_wall_arm],
 paving:[stone_pavers_diff,stone_pavers_nor_gl,stone_pavers_arm],
 timber:[weathered_brown_planks_diff,weathered_brown_planks_nor_gl,weathered_brown_planks_arm],
 fabric:[wool_boucle_diff,wool_boucle_nor_gl,wool_boucle_arm],
 grass:[grass_path_2_diff,grass_path_2_nor_gl,grass_path_2_arm],
}
const cache={},loader=new T.TextureLoader()
function maps(id){
 if(cache[id])return cache[id]
 const [map,normalMap,arm]=sources[id].map((file,i)=>{
  const tex=loader.load(file)
  tex.wrapS=tex.wrapT=T.RepeatWrapping
  if(!i)tex.colorSpace=T.SRGBColorSpace
  tex.anisotropy=2
  return tex
 })
 return cache[id]={map,normalMap,roughnessMap:arm,metalnessMap:arm,aoMap:arm}
}
function tile(){
 const sheet=document.createElement('canvas');sheet.width=sheet.height=256
 const c=sheet.getContext('2d')
 c.fillStyle='#655e58';c.fillRect(0,0,256,256)
 c.fillStyle='#d7d2c4';c.fillRect(2,2,252,252)
 c.translate(128,128)
 const octagon=(radius,color,width)=>{
  c.strokeStyle=color;c.lineWidth=width;c.beginPath()
  for(let i=0;i<8;i++)c.lineTo(Math.cos((i+.5)*Math.PI/4)*radius,Math.sin((i+.5)*Math.PI/4)*radius)
  c.closePath();c.stroke()
 }
 octagon(129,'#707978',7);octagon(118,'#7d7870',2)
 for(let j=0;j<8;j++){
  c.rotate(Math.PI/4);c.fillStyle='#79898a';c.beginPath()
  c.moveTo(0,28);c.quadraticCurveTo(34,64,0,93);c.quadraticCurveTo(-34,64,0,28);c.fill()
  c.fillStyle='#e5e0d4';c.fillRect(-2,39,4,42)
  c.fillStyle='#8c7658';c.beginPath();c.arc(0,19,6,0,7);c.fill()
 }
 const t=new T.CanvasTexture(sheet);t.colorSpace=T.SRGBColorSpace;t.wrapS=t.wrapT=T.RepeatWrapping;t.anisotropy=4
 return t
}
const types={
 siding:['timber',2.1,.48],bedding:['fabric',1.36,.26],
 wood:['wood',2.3,.37],floor:['wood',3.5,.5],timber:['timber',1.75,.75],fence:['timber',2.2,.65],
 plaster:['plaster',1.9,.48],paving:['paving',2.8,.8],grass:['grass',3.4,.7],
 fabric:['fabric',1.18,.44],rug:['fabric',.72,.45],tile:['plaster',.75,.08],porcelain:['plaster',1.2,.06],
 metal:['plaster',1,.09],paint:['plaster',1.5,.17]
}
const library=new Map()
function surface(id){
 if(library.has(id))return library.get(id)
 const [file,scale,strength]=types[id]
 const m=new T.MeshStandardMaterial({...maps(file),normalScale:new T.Vector2(strength,strength),metalness:id==='metal'?.85:0,roughness:id==='metal'?.37:id==='porcelain'||id==='tile'?.35:id==='wood'?.68:1})
 if(id==='metal')m.metalnessMap=null
 if(id==='tile')m.map=tile()
 m.userData.meters=scale;m.userData.kind=id
 library.set(id,m)
 return m
}
function classify(o){
 const color=o.material.color,n=color.getHex(),{x,y,z}=o.position,{x:w,y:h,z:d}=o.scale
 const set=(v,id)=>{color.setHex(v);return id}
 if(o.userData.finish)return o.userData.finish
 if(n===0x688749)return set(0x9ac268,'grass')
 if(y<0&&y>-.09&&h<.15){
  if(x>10.5&&z<6)return set(0xffffff,'tile')
  if(x>10.5&&z<10.5)return set(0xa6c5cf,'porcelain')
  return set(0xd2b99d,'floor')
 }
 if(n===0x81523d||n===0x593927)return set(0xb8a48e,'plaster')
 if(n===0x85a884)return set(0xeac8a3,'wood')
 if([0x869fbb,0xcda29d,0xd9b782,0xe1c698,0x96c2cc,0x888979,0xe1bd87,0xc69a91,0x92b7be,0x899090].includes(n))
  return set(n===0x96c2cc?0xdce9ef:n===0x888979?0xaba89b:0xfff4de,'plaster')
 if(n===0x743d2f||n===0xc58450){
  if(x<=-5.8||x>=23.8||z<=-4.8||z>=20.8)return set(0xffffff,h>1?'fence':'timber')
  return set(n===0xc58450?0xffe2bb:0xb0907b,'wood')
 }
 if([0xa9a99c,0xb9ad99,0x9c9c93].includes(n)||x===20&&y<.01)return set(0xffffff,'paving')
 if(n===0xb8c3c9||n===0xffb543)return 'metal'
 if(h<.018&&y<.04&&w>1)return set(z<5?0xffbf4c:z>10?0xab3037:0xa99280,'rug')
 if(n===0xfff3dc)return set(0xfffdf6,'porcelain')
 if(n===0xffdda7)return set(0xf2e7ce,'paint')
 if(h<.018&&y<.04)return set(z<5?0xffcc6e:z>10?0xad4041:0xa99280,'rug')
 if(n===0x769fc2)return set(y<1?0xb4b8ab:0xb6cfce,'fabric')
 if(n===0xb94c42||n===0xac4e37)return 'fabric'
 return 'paint'
}
export function staticMaterials(scene,batch){
 for(const [geometry,items] of batch){
  const groups=new Map()
  for(const item of items){
   const id=classify(item)
   if(!groups.has(id))groups.set(id,[])
   groups.get(id).push(item)
  }
  for(const [id,items] of groups){
   const mesh=new T.InstancedMesh(geometry,surface(id),items.length)
   items.forEach((o,i)=>{o.updateMatrix();mesh.setMatrixAt(i,o.matrix);mesh.setColorAt(i,o.material.color)})
   scene.add(mesh)
  }
 }
 // Keep moving parts separate from the static batches and preserve gameplay color clues.
 scene.traverse(o=>{
  if(!o.isMesh||o.isInstancedMesh||!o.material.isMeshStandardMaterial||o.material.map||o.material.transparent)return
  const m=o.material,n=m.color.getHex()
  if(n===0x743d2f||n===0xc58450||n===0xb8c3c9||n===0xffb543||n===0xfff3dc){
   const id=classify(o)
   o.material=surface(id).clone();o.material.color.copy(m.color)
  }
 })
}
export function metricUV(shader,m){
 if(!m.userData.meters)return
 const id=m.userData.kind
 const blend={rug:.17,fabric:.13,bedding:.52,plaster:.58,paint:.32,porcelain:.14,siding:.39,fence:.44,timber:.6,wood:.48,metal:.14,paving:.68}[id]??1
 const tint=id==='wood'?'vec3(.52,.30,.15)':id==='fence'||id==='timber'?'vec3(.82,.82,.78)':id==='rug'?'vec3(.83,.76,.65)':'vec3(1.)'
 shader.fragmentShader=shader.fragmentShader.replace('#include <map_fragment>',`
  vec3 grainColor=texture2D(map,vMapUv).rgb;
  diffuseColor.rgb*=mix(${tint},grainColor,${blend.toFixed(2)});
 `)
 // Object coordinates prevent grain from sliding when doors and drawers move.
 const turn=id==='fence'?'uvm=uvm.yx;':id==='wood'?'uvm=uvm.yx*vec2(.74,.20);':''
 shader.vertexShader=shader.vertexShader.replace('#include <uv_vertex>',`
 #include <uv_vertex>
 mat4 basis=modelMatrix;
 #ifdef USE_INSTANCING
 basis=instanceMatrix;
 #endif
 vec3 coord=(basis*vec4(position,1.)).xyz;
 vec3 axis=abs(normal);
 vec2 uvm=axis.y>.5?coord.xz:axis.x>.5?coord.zy:coord.xy;
 ${turn}
 vMapUv=uvm/${m.userData.meters.toFixed(3)};
 vNormalMapUv=vAoMapUv=vRoughnessMapUv=vMapUv;
 #ifdef USE_METALNESSMAP
 vMetalnessMapUv=vMapUv;
 #endif
 `)
}
