import {Vector3,Quaternion} from 'three'
export const V = (x=0,y=0,z=0)=>new Vector3(x,y,z)
export const X=V(1), Y=V(0,1), Z=V(0,0,1)
export const axes=[X,Y,Z]
export const G=6.67430e-20, AU=149597870.7, SOL=1.98847e30, EARTH=5.9722e24, DAY=86400, YEAR=365.25*DAY
export const rad=Math.PI/180
export const clamp=(n:number,min:number,max:number)=>Math.max(min,Math.min(max,n))
export const rng=(seed:number)=>()=>{seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed/4294967296}
export type Kind='earth'|'rock'|'gas'|'ice'|'lava'|'star'|'hole'|'ocean'|'terrestrial'|'comet'|'dust'
export function body(name:string,kind:Kind='earth',mass=EARTH,radius=6371,color='#71b5e3',seed=42){
 return {id:crypto.randomUUID() as string,name,kind,mass,radius,color,seed,pos:V(),vel:V(),scale:V(1,1,1),q:new Quaternion(),
  spin:kind==='hole'?0:24,temperature:kind==='star'?5778:288,albedo:.3,greenhouse:33,water:.7,pressure:1,autoClimate:false,age:4.5e9,lum:kind==='star'?1:0,
  composition:kind==='star'?'Hydrogen, helium':'Silicate, iron',rings:false,frozen:false,accretion:1,jets:0,fragment:false,stage:'',overrides:[] as string[]}
}
export type Body=ReturnType<typeof body>
export const radius=(b:Body)=>b.radius*Math.max(b.scale.x,b.scale.y,b.scale.z)
export type Universe={name:string,bodies:Body[],time:number,gravity:number,seed:number}
export function empty(name='Genesis',seed=42):Universe{return {name,bodies:[],time:0,gravity:1,seed}}
export function sample(){
 const u=empty('Earth orbit'),earth=body('Earth'),moon=body('Luna','rock',7.342e22,1737,'#b9beca'),sun=body('Sun','star',SOL,696340,'#ffb96a')
 earth.q.setFromAxisAngle(Y,-1.69);sun.pos.set(-.83,.56,.45).normalize().multiplyScalar(AU)
 moon.pos.set(-120000,38000,-360000)
 u.bodies=[earth,moon,sun];return u
}
