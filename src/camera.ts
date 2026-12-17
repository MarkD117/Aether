import {Quaternion,Vector3,Matrix4} from 'three'
import {Body,Universe,V,X,Y,Z,rad,clamp,radius} from './model'
import {camera,eye,settings,ray} from './view'
export const modes=['Free flight','Orbit','Follow','Cinematic','Surface','Object relative','Collision tracking']
export class Pilot{
 mode=1
 target=''
 pivot=V()
 keys=new Set<string>()
 velocity=V()
 pointer=-1
 speed=1
 private goal?:{p:Vector3,q:Quaternion}
 private last?:Vector3
 private orientation?:Quaternion
 set(u:Universe,at:Vector3,look:Vector3,target='',mode=1){
 eye.copy(at);camera.clearViewOffset();camera.lookAt(look.clone().sub(eye));this.pivot.copy(look)
 this.keys.clear();this.velocity.setScalar(0);this.goal=undefined
 this.track(u,target,mode)
 }
 track(u:Universe,id:string,mode:number){
 const b=u.bodies.find(b=>b.id===id)
 this.mode=mode;this.target=id;this.last=b?.pos.clone();this.orientation=b?.q.clone()
 if(b)this.pivot.copy(b.pos)
 if(b&&mode===4)this.focus(u,b,1.08,mode)
 }
 focus(u:Universe,b:Body,mult=b.rings?7:4.3,mode=2){
 if(this.target!==b.id||mode!==4)this.track(u,b.id,mode)
 const dir=eye.clone().sub(b.pos)
 if(!dir.lengthSq())dir.set(.4,.25,.9)
 const p=b.pos.clone().addScaledVector(dir.normalize(),radius(b)*mult)
 const q=new Quaternion().setFromRotationMatrix(new Matrix4().lookAt(p,b.pos,Y))
 this.goal={p,q};this.velocity.setScalar(0)
 }
 mouse(dx:number,dy:number,button:number){
 this.goal=undefined
 if(button===1){
 const s=eye.distanceTo(this.pivot)*.0015
 const v=V(-dx,dy,0).applyQuaternion(camera.quaternion).multiplyScalar(s)
 eye.add(v);this.pivot.add(v);this.mode=0;return
 }
 const prev=camera.quaternion.clone()
 camera.rotateY(-dx*.004);camera.rotateX(-dy*.004)
 if(button===0&&this.mode>0){
 const diff=camera.quaternion.clone().multiply(prev.invert())
 eye.sub(this.pivot).applyQuaternion(diff).add(this.pivot)
 }else if(button===2)this.mode=0
 }
 wheel(e:WheelEvent,u:Universe){
 this.goal=undefined
 if(e.ctrlKey||e.altKey){this.speed=clamp(this.speed*Math.exp(-e.deltaY*.002),.01,1000);return}
 const b=u.bodies.find(b=>b.id===this.target)
 const r=b?radius(b):0,d=eye.distanceTo(this.pivot)
 if(this.mode){
 const step=Math.exp(clamp(e.deltaY*.0015,-1,1))
 eye.sub(this.pivot).setLength(Math.max(r*1.002,(d-r)*step+r)).add(this.pivot)
 }else eye.addScaledVector(ray(e.clientX,e.clientY),-Math.sign(e.deltaY)*this.distance(u)*.18*this.speed)
 }
 distance(u:Universe){
 return Math.max(.001,Math.min(...u.bodies.map(b=>Math.abs(eye.distanceTo(b.pos)-radius(b))),u.bodies.length?1e15:Math.max(1e4,eye.length())))
 }
 update(u:Universe,dt:number){
 const b=u.bodies.find(o=>o.id===this.target)
 if(this.mode&&b&&this.last){
 const delta=b.pos.clone().sub(this.last)
 eye.add(delta);this.goal?.p.add(delta);this.pivot.copy(b.pos)
 if((this.mode===5||this.mode===4)&&this.orientation){
 const spin=b.q.clone().multiply(this.orientation.clone().invert())
 eye.sub(b.pos).applyQuaternion(spin).add(b.pos);camera.quaternion.premultiply(spin)
 }
 }
 this.last=b?.pos.clone();this.orientation=b?.q.clone()
 if(this.mode===3)this.mouse(dt*9,0,0)
 if(this.mode===6&&u.bodies.length>1){
 const [a,c]=u.bodies
 this.pivot.copy(a.pos).lerp(c.pos,c.fragment?0:.5);camera.lookAt(this.pivot.clone().sub(eye))
 }
 const held=(k:string)=>Number(this.keys.has(k))
 const v=V(held('d')-held('a'),held('e')-held('q'),held('s')-held('w')).normalize()
 if(v.lengthSq()){this.goal=undefined;this.mode=0}
 if(this.goal){
 const k=1-Math.exp(-dt*6.5)
 eye.lerp(this.goal.p,k);camera.quaternion.slerp(this.goal.q,k)
 if(eye.distanceTo(this.goal.p)<.00001*this.distance(u)){eye.copy(this.goal.p);camera.quaternion.copy(this.goal.q);this.goal=undefined}
 }
 camera.rotateZ((held('[')-held(']'))*dt*1.4)
 v.applyQuaternion(camera.quaternion).multiplyScalar(this.distance(u)*this.speed*(held('shift')?3.5:.6))
 this.velocity.lerp(v,settings.inertia?1-Math.exp(-dt*11):1)
 eye.addScaledVector(this.velocity,dt)
 }
}
