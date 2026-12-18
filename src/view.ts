import * as T from 'three'
import {Body,Universe,V,X,Y,Z,radius,rng,rad,clamp,shape} from './model'
import * as shader from './shaders'

export const settings={antialias:false,shadows:true,particles:1,resolution:1,bloom:1,fov:45,exposure:1,contrast:1,warm:0,stars:1,detail:1,city:true,enhanced:true,atmosphere:1,inertia:true}
export const camera=new T.PerspectiveCamera(45,1,.00001,1e16)
export const eye=V(0,0,24000)
export const canvas=document.querySelector<HTMLCanvasElement>('#space')!
export const overlay=document.querySelector<HTMLCanvasElement>('#overlay')!
export const ctx=overlay.getContext('2d')!
const renderer=new T.WebGLRenderer({canvas,logarithmicDepthBuffer:true,antialias:false,preserveDrawingBuffer:true})
renderer.info.autoReset=false
const scene=new T.Scene(),screen=new T.Scene(),flat=new T.OrthographicCamera(-1,1,1,-1,0,1)
const target=new T.WebGLRenderTarget(1,1,{type:renderer.extensions.has('EXT_color_buffer_float')?T.HalfFloatType:T.UnsignedByteType})
const loader=new T.TextureLoader()
const texture=(name:string)=>{
 const t=loader.load('./'+name+'.jpg')
 t.wrapS=T.RepeatWrapping;t.anisotropy=4;return t
}
const earth=texture('earth'),lights=texture('lights')
const random=rng(126)
const data=Uint8Array.from({length:256*256*4},()=>random()*256)
for(let i=0;i<65536;i++)data[4*i+1]=data[4*(((i+256*17)%65536&65280)+((i+37)%256))]
const randomMap=new T.DataTexture(data,256,256)
randomMap.wrapT=randomMap.wrapS=T.RepeatWrapping
randomMap.magFilter=randomMap.minFilter=T.LinearFilter;randomMap.needsUpdate=true
function plane(fragmentShader:string,uniforms:Record<string,{value:any}>){
 const p=new T.Mesh(new T.PlaneGeometry(2,2),new T.ShaderMaterial({vertexShader:shader.quad,fragmentShader,uniforms,depthWrite:false,depthTest:false}))
 p.frustumCulled=false;return p
}
const sky=plane(shader.sky,{randomMap:{value:randomMap},invProj:{value:camera.projectionMatrixInverse},turn:{value:new T.Matrix3()},time:{value:0}})
sky.renderOrder=-10;scene.add(sky)
const post=plane(shader.finish,{time:{value:0},blast:{value:new T.Vector4()},hole:{value:new T.Vector4()},normalView:{value:V()},disk:{value:new T.Vector4()},randomMap:{value:randomMap},frame:{value:target.texture},res:{value:new T.Vector2()},stellarRadii:{value:new T.Vector2()},suns:{value:[new T.Vector4(),new T.Vector4()]},tints:{value:[V(),V()]},exposure:{value:1},glow:{value:1},contrast:{value:1},warm:{value:0}})
screen.add(post)
const coords=[],sizes=[]
for(let i=0;i<66000;i++){
 const y=random()*2-1,t=random()*Math.PI*2,r=Math.sqrt(1-y*y)
 coords.push(Math.sin(t)*r,y,Math.cos(t)*r)
 sizes.push(random()**8,random())
}
const field=new T.BufferGeometry()
field.setAttribute('position',new T.Float32BufferAttribute(coords,3))
field.setAttribute('size',new T.Float32BufferAttribute(sizes,2))
const stars=new T.Points(field,new T.ShaderMaterial({
 uniforms:{scale:{value:1},time:{value:0}},vertexShader:`
 uniform float scale;
 attribute vec2 size;
 varying vec2 info;
 void main(){info=size;gl_Position=projectionMatrix*viewMatrix*vec4(position,1.);gl_PointSize=(1.35+9.*pow(size.x,4.)+size.x*2.)*scale;}`,
 fragmentShader:`
 uniform float time;
 varying vec2 info;
 void main(){
 vec2 uv=gl_PointCoord-.5;float r=length(uv);
 float a=info.x;
 vec3 tint=mix(vec3(.43,.69,1.),vec3(1.,.91,.76),info.y);
 float b=exp(-r*r*(a>.5?123.:21.))+.16*a*exp(-r*7.);
 b+=pow(a,9.)*exp(-min(abs(uv.x),abs(uv.y))*66.-r*5.)*.63;
 gl_FragColor=vec4(tint*b*(.37+a*.8)*(.91+.09*sin(time*1.1+info.y*50.)),1.);
 }`,blending:T.AdditiveBlending,depthWrite:false,depthTest:false
}))
stars.renderOrder=-9;stars.frustumCulled=false;scene.add(stars)
const ringGeo=new T.RingGeometry(1.24,2.38,240)
const meshes=new Map<string,T.Group>()
const spheres=[24,64,160,320].map(s=>new T.SphereGeometry(1,s,s/2))
const kinds=['earth','rock','gas','ice','lava','star','hole','ocean','terrestrial','comet','dust']
function create(b:Body){
 const group=new T.Group()
 const uniforms=Object.fromEntries('time seed heat cover city ringed kind tint sun axis second sun2 eclipse air'.split(' ').map(k=>[k,{value:0 as any}]))
 Object.assign(uniforms,{randomMap:{value:randomMap},earth:{value:earth},lights:{value:lights}})
 const planet=new T.Mesh(spheres[2],new T.ShaderMaterial({uniforms,vertexShader:shader.surfaceVertex,fragmentShader:shader.surface}))
 const haze=new T.Mesh(spheres[2],new T.ShaderMaterial({uniforms:{...uniforms,tint:{value:V(.065,.38,1.)}},vertexShader:shader.surfaceVertex,fragmentShader:shader.halo,transparent:true,blending:T.AdditiveBlending,depthWrite:false}))
 haze.scale.setScalar(1.12)
 const ring=new T.Mesh(ringGeo,new T.ShaderMaterial({vertexShader:shader.surfaceVertex,fragmentShader:shader.rings,uniforms:{...uniforms,localSun:{value:V()}},side:T.DoubleSide,transparent:true,depthWrite:false}))
 ring.rotateX(Math.PI/2)
 group.add(planet,haze,ring)
 meshes.set(b.id,group);scene.add(group);return group
}
export const toView=(p:T.Vector3)=>p.clone().sub(eye).applyQuaternion(camera.quaternion.clone().invert())
export const project=(p:T.Vector3)=>{
 const view=toView(p),pt=view.clone().applyMatrix4(camera.projectionMatrix)
 return V((pt.x+1)*innerWidth/2,(1-pt.y)*innerHeight/2,-view.z)
}
export const ray=(x:number,y:number)=>V(x/innerWidth*2-1,1-2*y/innerHeight,.1).unproject(camera).normalize()
export const units=(distance:number)=>2*distance*Math.tan(camera.fov*rad/2)/innerHeight
export function size(b:Body,menu=false){
 const r=radius(b)
 return !menu&&settings.enhanced?Math.max(r,units(Math.max(0,-toView(b.pos).z))*Math.min(5,Math.log10(b.mass)/5)):r
}
export function pick(u:Universe,x:number,y:number){
 const dir=ray(x,y)
 let nearest=Infinity,hit:Body|undefined
 for(const b of u.bodies){
 const p=project(b.pos)
 if(p.z<=0)continue
 const visual=size(b)
 if(visual/units(p.z)<9){
 if(Math.hypot(x-p.x,y-p.y)<9&&p.z<nearest){hit=b;nearest=p.z}
 continue
 }
 // Pull the camera ray back to unit-sphere coordinates. This works even
 // when several non-uniform stretches have composed into a shear.
 const inverse=shape(b).multiplyScalar(b.radius*visual/radius(b)).invert()
 const origin=eye.clone().sub(b.pos).applyMatrix3(inverse)
 const v=dir.clone().applyMatrix3(inverse)
 const a=v.lengthSq(),d=origin.dot(v),disc=d*d-a*(origin.lengthSq()-1)
 if(disc<0)continue
 const t=(-d-Math.sqrt(disc))/a
 if(t>0&&t<nearest){hit=b;nearest=t}
 }
 return hit
}
function rgb(hex:string){const c=new T.Color(hex).convertLinearToSRGB();return V(c.r,c.g,c.b)}
export let calls=0
export function draw(u:Universe,time:number,menu=false,pixelRatio=0){
 const dpr=pixelRatio||Math.min(devicePixelRatio,1.6)*settings.resolution
 const w=Math.round(innerWidth*dpr),h=Math.round(innerHeight*dpr)
 const samples=settings.antialias&&w<=3000?4:0
 if(target.samples!==samples){target.dispose();target.samples=samples}
 if(canvas.width!==w||canvas.height!==h){
 renderer.setSize(w,h,false);target.setSize(w,h)
 post.material.uniforms.res.value.set(w,h)
 }
 if(overlay.width!==innerWidth*devicePixelRatio||overlay.height!==innerHeight*devicePixelRatio){
 overlay.width=innerWidth*devicePixelRatio;overlay.height=innerHeight*devicePixelRatio;ctx.scale(devicePixelRatio,devicePixelRatio)
 }
 ctx.clearRect(0,0,innerWidth,innerHeight)
 camera.aspect=w/h;camera.fov=menu?43:settings.fov;camera.updateProjectionMatrix();camera.updateMatrixWorld()
 renderer.info.reset()
 sky.material.uniforms.turn.value.setFromMatrix4(camera.matrixWorld)
 sky.material.uniforms.time.value=time
 stars.material.uniforms.time.value=time
 stars.material.uniforms.scale.value=dpr*Math.max(.85,innerHeight/960)
 field.setDrawRange(0,Math.floor(42000*settings.stars))
 for(const [id,g] of meshes)if(!u.bodies.some(b=>b.id===id)){
 g.children.forEach(c=>((c as T.Mesh).material as T.Material).dispose());scene.remove(g);meshes.delete(id)
 }
 const sources=u.bodies.filter(b=>b.kind==='star').sort((a,b)=>a.pos.distanceTo(eye)-b.pos.distanceTo(eye))
 const fx=post.material.uniforms
 effects(u,fx)
 fx.glow.value=settings.bloom;fx.exposure.value=settings.exposure;fx.contrast.value=settings.contrast;fx.warm.value=settings.warm
 for(let i=0;i<2;i++){
 fx.stellarRadii.value.setComponent(i,0)
 const b=sources[i];fx.suns.value[i].set(0,0,.01,0)
 if(!b)continue
 const p=project(b.pos);if(p.z<0)continue
 const r=size(b,menu)/units(p.z)/innerHeight
 const visible=menu?1:+!u.bodies.some(o=>o!==b&&project(o.pos).z>0&&project(o.pos).z<p.z&&o.pos.clone().sub(eye).cross(b.pos.clone().sub(eye).normalize()).length()<size(o))
 if(!menu||sources.length>1)fx.stellarRadii.value.setComponent(i,r)
 fx.suns.value[i].set(p.x/innerWidth,1-p.y/innerHeight,menu?.09:clamp(r*1.2,.027,.29),visible*(menu?1.18:clamp(r*28,.55,1)))
 fx.tints.value[i].copy(rgb(b.color))
 }
 const inv=camera.quaternion.clone().invert()
 fx.hole.value.z=0;fx.time.value=time
 let lensBody:Body|undefined
 for(const o of u.bodies)if(o.kind==='hole'){
 const p=project(o.pos),r=size(o,menu)/units(p.z)/innerHeight
 if(p.z>0&&r>fx.hole.value.z){
 fx.hole.value.set(p.x/innerWidth,1-p.y/innerHeight,r,1)
 fx.normalView.value.copy(Y).applyQuaternion(o.q).applyQuaternion(inv)
 fx.disk.value.set(o.accretion,o.temperature/12000,o.jets,o.spin)
 lensBody=o
 }
 }
 for(const b of u.bodies){
 const g=meshes.get(b.id)||create(b)
 g.visible=b!==lensBody;g.position.copy(b.pos).sub(eye)
 const r=size(b,menu),s=r/radius(b)
 g.matrixAutoUpdate=false
 g.matrix.setFromMatrix3(shape(b).multiplyScalar(b.radius*s)).setPosition(g.position)
 g.matrixWorldNeedsUpdate=true
 const mesh=g.children[0] as T.Mesh<T.SphereGeometry,T.ShaderMaterial>
 const haze=g.children[1] as T.Mesh<T.SphereGeometry,T.ShaderMaterial>
 const px=r/units(g.position.length())
 const detail=px>210?2: px>27?1:0
 mesh.geometry=haze.geometry=spheres[clamp(detail+(px>170&&settings.detail>1?1:0)-(settings.detail===0?1:0),0,3)]
 const m=mesh.material.uniforms
 m.time.value=time;m.kind.value=kinds.indexOf(b.kind);m.tint.value=rgb(b.color);m.seed.value=b.seed%177
 m.heat.value=b.temperature;m.cover.value=b.water;m.city.value=+settings.city;m.ringed.value=+(settings.shadows&&b.rings)
 m.axis.value=Y.clone().applyQuaternion(b.q).applyQuaternion(inv)
 m.sun.value=menu&&b.kind==='rock'?V(.75,-.42,-.75).normalize():menu&&b.kind==='gas'?V(-.76,.58,.34).normalize():menu?V(-.55,.66,-.52).normalize():sources.length?sources[0].pos.clone().sub(b.pos).normalize().applyQuaternion(inv):V(-.7,.64,.31)
 if(!menu&&sources.length&&b.kind!=='star'){
 const flux=sources[0].lum*(149597870.7/sources[0].pos.distanceTo(b.pos))**2
 m.sun.value.multiplyScalar(clamp(flux**.08,.24,1.08))
 }
 m.sun2.value=sources[1]?sources[1].pos.clone().sub(b.pos).normalize().applyQuaternion(inv):V()
 m.second.value=sources[1]?.68:0;m.eclipse.value=1
 m.air.value=settings.atmosphere*clamp(Math.sqrt(b.pressure),0,1.3)*(['earth','terrestrial','ocean'].includes(b.kind)?1:b.kind==='gas'?.34:0)
 const ring=g.children[2] as T.Mesh<T.RingGeometry,T.ShaderMaterial>
 ring.visible=b.rings
 if(b.rings)ring.material.uniforms.localSun.value.copy(m.sun.value).applyQuaternion(camera.quaternion).applyQuaternion(b.q.clone().invert())
 if(settings.shadows&&!menu&&sources.length&&b.kind!=='star'){
 const d=sources[0].pos.clone().sub(b.pos),l=d.length();d.normalize()
 for(const o of u.bodies)if(o!==b&&o!==sources[0]){
 const dp=o.pos.clone().sub(b.pos),t=dp.dot(d)
 if(t>0&&t<l&&dp.cross(d).length()<radius(o))m.eclipse.value=.12
 }
 }
 haze.visible=m.air.value>0&&px>9
 }
 renderer.setRenderTarget(target);renderer.render(scene,camera)
 renderer.setRenderTarget(null);renderer.render(screen,flat);calls=renderer.info.render.calls
}
export function opening(u:Universe,t:number){
 const [earth,moon,sun]=u.bodies
 const aspect=innerWidth/innerHeight,k=.5/Math.tan(43*rad/2)
 const r=Math.min(.8,aspect*.485)+.009*Math.sin(t*.12),cx=.45+r*.89/aspect,cy=.16+r
 camera.setViewOffset(innerWidth,innerHeight,innerWidth*(.5-cx),innerHeight*(.5-cy),innerWidth,innerHeight)
 camera.quaternion.identity()
 eye.set(0,0,earth.radius*Math.sqrt(1+(k/r)**2))
 const rise=Math.min(1,t/3),a=.65+Math.sin(t*.09)*.04
 const d=r+.014-(1-rise)**2*.14
 sun.pos.set(-Math.sin(a)*d,Math.cos(a)*d,-k).multiplyScalar(1e7)
 sun.radius=1.6e5
 moon.pos.set((.42-cx)*aspect,cy-.02-.015*Math.cos(t*.11),-k).multiplyScalar(6e4)
 moon.radius=2130
 earth.q.setFromAxisAngle(Z,-.31).multiply(new T.Quaternion().setFromAxisAngle(X,.5)).multiply(new T.Quaternion().setFromAxisAngle(Y,-2.03+.22*Math.sin(t*.023)))
}

// Luminous dust is a GPU effect. The dynamics solver owns all massive fragments.
const spray=new T.BufferGeometry(),specks=[]
for(let i=0;i<9600;i++){
 const a=random()*Math.PI*2,y=random()*2-1,r=Math.sqrt(1-y*y),speed=.35+random()**3*1.6
 specks.push(Math.cos(a)*r*speed,y*speed,Math.sin(a)*r*speed)
}
spray.setAttribute('position',new T.Float32BufferAttribute(specks,3))
const plume=new T.Points(spray,new T.ShaderMaterial({
 uniforms:{age:{value:0}},transparent:true,blending:T.AdditiveBlending,depthWrite:false,depthTest:false,
 vertexShader:`
 uniform float age;varying float alpha;
 void main(){
 float r=length(position);
 vec3 pos=position*(.56+pow(age,.7)*2.1);
 gl_Position=projectionMatrix*modelViewMatrix*vec4(pos,1.);
 alpha=(1.-smoothstep(.2,4.5,age))*(.4+r*.42);
 gl_PointSize=(1.+5.*fract(position.x*319.))*alpha;
 }`,
 fragmentShader:`
 varying float alpha;
 void main(){float d=length(gl_PointCoord-.5);gl_FragColor=vec4(1.,.51,.18,alpha*exp(-16.*d*d));}`
}))
plume.frustumCulled=false;plume.visible=false;scene.add(plume)
let blast:{pos:T.Vector3,vel:T.Vector3,start:number,scale:number,stamp:number}|undefined
export function burst(b?:Body,r=1,stamp=0){
 blast=b?{pos:b.pos.clone(),vel:b.vel.clone(),start:performance.now(),scale:r,stamp}:undefined
}
export function particleCount(){return plume.visible?spray.drawRange.count:0}
function effects(u:Universe,fx:T.ShaderMaterial['uniforms']){
 const age=blast?Math.max(0,(performance.now()-blast.start)/1000):9
 fx.blast.value.z=0;plume.visible=false
 if(!blast||age>5)return
 const p=blast.pos.clone().addScaledVector(blast.vel,u.time-blast.stamp)
 const center=project(p)
 if(center.z<=0)return
 fx.blast.value.set(center.x/innerWidth,1-center.y/innerHeight,blast.scale/units(center.z)/innerHeight,age)
 plume.visible=true;plume.material.uniforms.age.value=age
 spray.setDrawRange(0,Math.floor(9600*settings.particles))
 plume.position.copy(p).sub(eye);plume.scale.setScalar(blast.scale)
}
