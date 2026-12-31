import * as T from 'three'
import {FullScreenQuad} from 'three/addons/postprocessing/Pass.js'

const vertexShader='varying vec2 tc; void main(){tc=uv;gl_Position=vec4(position.xy,0.,1.);}'
const gather=`
 varying vec2 tc;
 uniform sampler2D sceneTex;
 uniform vec2 px;
 void main(){
  vec3 glow=vec3(0.);
  for(int j=-1;j<=1;j++)for(int i=-1;i<=1;i++){
   vec3 c=texture2D(sceneTex,tc+vec2(float(i),float(j))*px*3.).rgb;
   float l=max(c.r,max(c.g,c.b));
   glow+=min(c,vec3(4.))*smoothstep(.76,1.6,l);
  }
  gl_FragColor=vec4(glow/9.,1.);
 }`
const grade=`
 varying vec2 tc;
 uniform sampler2D sceneTex,depthTex,highlights;
 uniform mat4 invProj,projection,eye;
 uniform vec2 px,planes;
 uniform float clock;
 float depthAt(vec2 uv){
  float d=texture2D(depthTex,uv).x;
  return planes.x*planes.y/(planes.y-d*(planes.y-planes.x));
 }
 vec3 pointAt(vec2 uv){
  vec4 q=invProj*vec4(uv*2.-1.,1.,1.);
  return q.xyz*depthAt(uv);
 }
 float random(vec2 xy){return fract(52.982*fract(dot(xy,vec2(.06711056,.00583715))));}
 float obscurance(vec3 p,vec3 n){
  float sum=0.;
  vec2 v=vec2(.91,.42);
  for(int i=0;i<8;i++){
   float r=(.04+float(i)*.024)*(.86+.28*random(gl_FragCoord.xy));
   vec2 uv=tc+v*px*clamp(r*projection[1][1]/(-p.z*px.y)*.5,2.,45.);
   vec3 d=pointAt(uv)-p;
   float len=length(d)+.0001;
   sum+=max(0.,dot(n,d)/len-.095)*(1.-smoothstep(.035,.45,len));
   v=mat2(-.737,.676,-.676,-.737)*v;
  }
  return clamp(1.-sum*.145,.56,1.);
 }
 // Short screen-space ray against the scene depth, limited to polished floors.
 vec3 reflections(vec3 p,vec3 n,vec3 base){
  vec3 ray=reflect(normalize(p),n);
  for(int i=1;i<=12;i++){
   vec3 hit=p+ray*(.05*float(i*i)+.045);
   vec4 projected=projection*vec4(hit,1.);
   vec2 uv=projected.xy/projected.w*.5+.5;
   if(hit.z>-.05||any(greaterThan(abs(uv-.5),vec2(.5))))break;
   float delta=-hit.z-depthAt(uv);
   if(delta>0.&&delta<.5){
    float fade=1.-smoothstep(.32,.5,max(abs(uv.x-.5),abs(uv.y-.5)));
    return mix(base,texture2D(sceneTex,uv).rgb,.095*fade);
   }
  }
  return base;
 }
 void main(){
  vec3 p=pointAt(tc);
  vec3 n=normalize(cross(dFdx(p),dFdy(p)));
  vec3 world=(eye*vec4(p,1.)).xyz;
  vec3 c=texture2D(sceneTex,tc).rgb;
  float focus=smoothstep(7.,24.,-p.z)+1.-smoothstep(.08,.34,-p.z);
  vec2 b=px*(.55+focus*1.15);
  vec3 avg=(texture2D(sceneTex,tc+b).rgb+texture2D(sceneTex,tc-b).rgb+
            texture2D(sceneTex,tc+vec2(-b.x,b.y)).rgb+texture2D(sceneTex,tc+vec2(b.x,-b.y)).rgb)*.25;
  c=mix(c,avg,.12+.45*focus);
  #ifndef LIGHTWEIGHT
   if(world.x>10.52&&world.x<18.&&world.z>.1&&world.z<10.5&&abs(world.y)<.012&&(mat3(eye)*n).y>.9)
    c=reflections(p,n,c);
   if(p.z> -19.)c*=obscurance(p,n);
  #endif
  vec3 bloom=texture2D(highlights,tc).rgb;
  for(int i=0;i<6;i++){
   float a=float(i)*1.0472;
   bloom+=texture2D(highlights,tc+vec2(cos(a),sin(a))*px*11.).rgb;
  }
  c+=bloom*.014;
  c=mix(vec3(dot(c,vec3(.2126,.7152,.0722))),c,.925);
  c*=vec3(1.022,1.,.978)*(1.-.38*dot(tc-.5,tc-.5));
  gl_FragColor=vec4(c,1.);
  #include <tonemapping_fragment>
  #include <colorspace_fragment>
  gl_FragColor.rgb+=(random(gl_FragCoord.xy+clock)-.5)*.009;
 }`
export function cameraPass(r,scene,cam,mobile){
 if(!r)return ()=>{}
 r.toneMapping=T.ACESFilmicToneMapping;r.toneMappingExposure=1.07
 if(!r.extensions.has('EXT_color_buffer_float'))return ()=>r.render(scene,cam)
 const target=new T.WebGLRenderTarget(1,1,{type:T.HalfFloatType,samples:mobile?0:2,depthTexture:new T.DepthTexture(1,1)})
 const glow=new T.WebGLRenderTarget(1,1,{type:T.HalfFloatType,depthBuffer:false})
 const resolution=new T.Vector2()
 const uniforms={sceneTex:{value:target.texture},depthTex:{value:target.depthTexture},highlights:{value:glow.texture},
  invProj:{value:cam.projectionMatrixInverse},projection:{value:cam.projectionMatrix},eye:{value:cam.matrixWorld},
  px:{value:new T.Vector2()},planes:{value:new T.Vector2(cam.near,cam.far)},clock:{value:0}}
 const quad=fragmentShader=>new FullScreenQuad(new T.ShaderMaterial({vertexShader,fragmentShader,uniforms,defines:mobile?{LIGHTWEIGHT:1}:{},depthTest:false,depthWrite:false}))
 const blur=quad(gather),output=quad(grade)
 return t=>{
  const {x,y}=r.getDrawingBufferSize(resolution)
  target.setSize(x,y);glow.setSize(Math.ceil(x/5),Math.ceil(y/5))
  uniforms.px.value.set(1/x,1/y);uniforms.clock.value=(t*.001)%60
  r.setRenderTarget(target);r.render(scene,cam)
  r.setRenderTarget(glow);blur.render(r)
  r.setRenderTarget(null);output.render(r)
 }
}
