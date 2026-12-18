import { Body, G, SOL, X, Z, empty } from './model'
import { make } from './systems'
export const schwarzschild = (mass: number) => (2 * G * mass) / 299792.458 ** 2
export function collapse(b: Body) {
  b.kind = 'hole'
  b.radius = schwarzschild(b.mass)
  b.scale.identity()
  b.lum = 0
  b.spin = 1
  b.rings = false
  b.composition = 'Event horizon'
  b.temperature = 12000
  b.accretion = 1
}
export function eventHorizon() {
  const u = empty('Event Horizon')
  const b = make(15)
  b.name = 'Nyx A*'
  b.mass = 3.6e6 * SOL
  collapse(b)
  b.q.setFromAxisAngle(Z, -0.16).multiply(b.q.clone().setFromAxisAngle(X, 0.12))
  u.bodies = [b]
  return u
}
// Screen-space thin lens and two stylized images of a luminous Keplerian disc.
export const lens = `
uniform vec4 hole;
uniform vec3 normalView;
uniform vec4 disk;
uniform float time;
vec3 accrete(vec2 q,float r,float speed){
 float angle=atan(q.y,q.x);
 float advect=angle-time*.16*speed/pow(max(r,.7),1.5);
 float f=fb(vec3(cos(advect)*2.,sin(advect)*2.,r*18.));
 float streak=fb(vec3(r*85.+f*4.,cos(advect)*4.,sin(advect)*4.));
 float filaments=.65+.32*sin(r*86.+f*9.)*(1.-smoothstep(.015,.048,fwidth(r)));
 streak=mix(streak,.5,smoothstep(.02,.08,fwidth(r)));
 float hot=(.26+.89*streak*streak+.62*filaments)*(.4+f);
 float shift=clamp(.65-.47*q.x/max(r,.5)*sign(speed),.14,1.3);
 vec3 c=mix(vec3(1.,.26,.048),vec3(1.,.81,.51),clamp(.76+shift*.6-.31*r+.19*disk.y,.05,1.));
 c=mix(c,vec3(.69,.84,1.),clamp(disk.y-1.6,0.,1.));
 return c*hot*(.46+.9*shift);
}
vec3 blackHole(vec2 uv,vec2 ratio,vec3 base){
 vec2 p=(uv-hole.xy)*ratio/hole.z;
 vec2 up=normalize(normalView.xy+vec2(.0001));
 vec2 q=vec2(dot(p,vec2(up.y,-up.x)),dot(p,up));
 if(normalView.z<0.)q.y=-q.y;
 float r=length(q),x=q.x,y=q.y;
 float tilt=clamp(abs(normalView.z),.04,1.);
 vec2 warped=uv-p/ratio*hole.z*(1.63/(r*r+.035));
 vec3 background=mix(base,sampleScene(clamp(warped,vec2(.002),vec2(.998))),1.-smoothstep(4.,8.,r));
 float spin=disk.w;
 float power=disk.x;
 float z=y/tilt;
 float dist=length(vec2(x,z));
 float arc=sqrt(x*x+y*y*(y>0.? .91:1.04));
 float ridge=1.015+.37*tilt;
 float behind=exp(-max(0.,arc-ridge)*(y>0.?2.45:5.))*smoothstep(.0,.6,abs(y));
 float a=abs(r-1.);
 vec3 glow=vec3(1.,.46,.14)*(.2*exp(-a*3.)+.32*exp(-a*19.));
 vec3 back=accrete(q,1.+(arc-1.)*3.,spin)*behind*(y>0.?.92:.52);
 vec3 photon=vec3(1.,.83,.56)*exp(-a*164.)*1.7+vec3(1.,.37,.1)*exp(-a*62.)*.53;
 float horizon=smoothstep(.988,1.,r);
 vec3 c=(background+power*(back+glow))*horizon+photon*power;
 float inner=smoothstep(1.3,1.64,dist);
 float envelope=exp(-max(0.,dist-1.55)*.76)*(1.-smoothstep(4.,6.,dist));
 float front=inner*envelope*(1.-smoothstep(-.05,.14,y)*(1.-smoothstep(1.1,2.4,abs(x)))*(1.-tilt));
 float core=exp(-abs(y+.13)*12.)*exp(-abs(x)*.54)*(1.-tilt);
 vec3 disc=accrete(vec2(x,z),dist,spin)*front*1.48;
 vec3 gas=vec3(1.,.39,.095)*exp(-abs(y)*2.1)*exp(-abs(x)*.53);
 c+=power*(disc+gas*(.7*horizon+.09)+core*vec3(1.,.79,.44)*.48);
 c+=disk.z*vec3(.26,.64,1.)*exp(-abs(x)/(abs(y)*.045+.004)-abs(y)*.45)*smoothstep(1.,1.45,abs(y));
 return c;
}`

export function tidalLimit(hole: Body, b: Body) {
  return b.radius * Math.cbrt((2 * hole.mass) / b.mass)
}
