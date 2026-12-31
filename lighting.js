import {metricUV} from './materials.js'
import * as T from 'three'

// Radiance in linear space. The reflection probe and background share the same sky.
function daylight(){
 const w=512,h=256,pixels=new Uint16Array(w*h*4)
 let seed=3087
 const grid=Float32Array.from({length:65536},()=>((seed=Math.imul(seed,1664525)+1013904223)>>>0)/4294967296)
 const at=(x,y)=>grid[(x&255)+((y&255)<<8)]
 const mix=(a,b,f)=>a+(b-a)*f*f*(3-2*f)
 function noise(x,y){
  let i=Math.floor(x),j=Math.floor(y)
  return mix(mix(at(i,j),at(i+1,j),x-i),mix(at(i,j+1),at(i+1,j+1),x-i),y-j)
 }
 for(let j=0;j<h;j++){
  const b=(j/h-.5)*Math.PI,y=Math.sin(b),l=Math.cos(b)
  for(let i=0;i<w;i++){
   const a=(i/w-.5)*Math.PI*2,x=l*Math.cos(a),z=l*Math.sin(a)
   const mu=Math.max(0,-.852*x+.504*y+.136*z)
   const haze=Math.exp(-Math.max(0,y)*3.8)
   let cloud=0
   if(y>.015){
    let u=2.7*x/(y+.07),v=2.7*z/(y+.07),f=0
    for(let k=1;k<=16;k*=2)f+=noise(u*k,v*k)/k
    cloud=T.MathUtils.smoothstep(f,.98,1.38)*Math.min(1,y*8)
   }
   const glare=mu**14*.32+mu**180*.8+mu**1400*14
   const sky=[.076+.57*haze,.254+.49*haze,.62+.32*haze]
   for(let c=0;c<3;c++){
    const value=y<0?[.24,.213,.178][c]:sky[c]*(1-cloud)+cloud*(1.06+.2*mu)+glare*(1-c*.11)
    pixels[(i+j*w)*4+c]=T.DataUtils.toHalfFloat(value)
   }
   pixels[(i+j*w)*4+3]=15360
  }
 }
 const map=new T.DataTexture(pixels,w,h,T.RGBAFormat,T.HalfFloatType)
 map.mapping=T.EquirectangularReflectionMapping;map.minFilter=map.magFilter=T.LinearFilter;map.needsUpdate=true
 return map
}
export function lightHouse(scene,renderer,mobile,lights,lamp){
 if(!renderer)return ()=>{}
 const sky=daylight()
 scene.environment=scene.background=sky
 scene.backgroundIntensity=.85;scene.environmentIntensity=.47
 scene.fog=new T.FogExp2(0xdbe3eb,.019)
 const sun=new T.DirectionalLight(0xffead0,3.85)
 sun.target.position.set(9,0,8)
 sun.position.copy(sun.target.position).add(new T.Vector3(-29,17,4.6))
 scene.add(sun,sun.target)
 const shadow=sun.shadow
 Object.assign(shadow.camera,{left:-21,right:21,bottom:-17,top:17,near:1,far:68})
 shadow.camera.updateProjectionMatrix()
 shadow.mapSize.setScalar(mobile?1024:2048)
 shadow.bias=-.00013;shadow.normalBias=.022
 sun.castShadow=true;renderer.shadowMap.enabled=true;renderer.shadowMap.type=T.PCFSoftShadowMap
 shadow.autoUpdate=false;shadow.needsUpdate=true
 // Static architecture casts; articulated actors keep their moving contact shadows.
 scene.traverse(o=>{
  if(!o.isMesh||!o.material.isMeshStandardMaterial)return
  o.receiveShadow=true
  if(o.parent===scene&&!o.material.transparent)o.castShadow=true
 })
 // Room-confined diffuse fill from the ceiling and the nearest window. This
 // also keeps the view through an open doorway independent of camera position.
 const watts={value:new Float32Array(7)}
 scene.traverse(o=>{
  if(!o.isMesh||!o.material.isMeshStandardMaterial)return
  const m=o.material
  m.customProgramCacheKey=()=>m.userData.kind||'plain'
  m.onBeforeCompile=shader=>{
   metricUV(shader,m)
   shader.uniforms.watts=watts
   shader.vertexShader='varying vec3 roomPos;\n'+shader.vertexShader.replace('#include <worldpos_vertex>','#include <worldpos_vertex>\nroomPos=worldPosition.xyz;')
   shader.fragmentShader='uniform float watts[7]; varying vec3 roomPos;\n'+shader.fragmentShader.replace('#include <lights_fragment_end>',`
    #include <lights_fragment_end>
    vec3 rp=roomPos;
    if(rp.x>0.0 && rp.x<18.0 && rp.z>0.0 && rp.z<15.0 && rp.y<3.21){
      bool left=rp.x<7.5, right=rp.x>10.5;
      int roomIndex=left?(rp.z<5.?0:rp.z<10.?1:2):right?(rp.z<6.?3:rp.z<10.5?4:5):6;
      float rz=left?2.5+floor(rp.z/5.)*5.:right?(rp.z<6.?3.:rp.z<10.5?8.25:12.75):7.5;
      vec3 L=vec3(left?3.75:right?14.25:9.,2.64,rz)-rp;
      float side=left?rp.x:18.-rp.x;
      float windowDist=min(length(vec2(side,rp.z-rz)),length(vec2(L.x,min(rp.z,15.-rp.z))));
      float daylight=(left||right)?exp(-.64*windowDist):0.;
      float falloff=1./(1.+dot(L,L));
      float corner=smoothstep(0.,.38,rp.y);
      reflectedLight.indirectDiffuse*=.46+.32*corner+.48*daylight;
      reflectedLight.indirectDiffuse+=diffuseColor.rgb*(vec3(.48,.55,.62)*daylight+vec3(1.,.85,.67)*watts[roomIndex]*(.046+.91*falloff));
    }
   `)
  }
 })
 for(const l of lights)scene.remove(l)
 lamp.color.setHex(0xffce8a)
 return (cam,power)=>{
  lights.forEach((l,i)=>watts.value[i]=power&&l.intensity?1:0)
  lamp.intensity*=.38
 }
}
