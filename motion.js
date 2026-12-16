// First-person poses are [x, eye height, z, yaw, pitch, roll].
const pi=Math.PI
const mix=(a,b,t)=>a+(b-a)*t
const ease=t=>t*t*(3-2*t)
const angle=(a,b,t)=>a+Math.atan2(Math.sin(b-a),Math.cos(b-a))*t
function blend(a,b,t){
 return a.map((x,i)=>i===3?angle(x,b[i],t):mix(x,b[i],t))
}
function track(frames,t){
 let i=1
 while(i<frames.length-1&&frames[i][0]<t)i++
 const [begin,a]=frames[i-1],[end,b]=frames[i]
 return blend(a,b,ease(Math.max(0,Math.min(1,(t-begin)/(end-begin)))))
}
export function hidingPose(o){
 return o.closet?[o.x+.15,1.416,o.z-.54,pi,0,0]:[2.52,.205,3.89,1.18,-.01,0]
}
export function hideTrack(o,start,leaving,standing){
 const rest=hidingPose(o)
 const outside=leaving?standing:start
 let frames
 if(o.closet){
  frames=[[0,outside],[.22,[o.x,1.34,o.z+.93,0,-.17,-.025]],
    [.56,[o.x+.15,1.36,o.z-.54,0,-.11,.02]],[.87,rest],[1,rest]]
 }else{
  const side=start[2]<3.29&&!leaving||leaving&&standing[2]<3.29
  const open=side?[2.67,.205,3.08,-.06,-.05,-.096]:[3.54,.205,3.95,pi/2,-.06,-.096]
  frames=[[0,outside],[.23,[outside[0],.78,outside[2],open[3],-.44,-.049]],
    [.48,open],[.84,rest],[1,rest]]
 }
 return t=>{
  const u=leaving?1-t:t
  if(o.closet)for(const g of o.closet){
   const openness=ease(Math.min(1,u/.24,(1-u)/.28))
   g.rotation.y=-g.userData.side*openness*1.45
  }
  let view=track(frames,u)
  return leaving&&t<.14?blend(start,view,ease(t/.14)):view
 }
}
export function ascent(kind,start,down,eye){
 const stairs=kind=='stairs',count=stairs?18:11
 const ground=stairs?[19.04,eye,3.78,pi,-.13,0]:[16.45,eye,-1.45,pi,.14,0]
 const roof=stairs?[17.16,3.54+eye,11.1,-pi/2,-.11,0]:[16.45,3.54+eye,.77,pi,-.14,0]
 return {duration:stairs?4.4:3.35,count,ground,roof,pose(t){
  const u=down?1-t:t
  let f=Math.max(0,Math.min(1,(u-.15)/.65)),step=f*count,cycle=step%1
  let height=(Math.floor(step)+ease(cycle))*3.54/count
  let sway=Math.sin(step*pi),bounce=Math.sin(cycle*pi)
  let view=stairs?
   [19.04+.032*sway,eye+height+.027*bounce,4.39+6.14*f,down?0:pi,down?-.58:.05,.015*sway]:
   [16.45+.055*sway,eye+height+.034*bounce,-.92,pi,down?-.9:.66,.03*sway]
  if(u<.15)view=blend(down?ground:start,view,ease(u/.15))
  if(u>.8)view=blend(view,down?start:roof,ease((u-.8)/.2))
  return view
 }}
}
