import { lens } from './hole'
export const noise = /* glsl */ `
uniform sampler2D randomMap;
float n(vec3 p){
 vec3 i=floor(p),f=fract(p); f=f*f*(3.-2.*f);
 vec2 uv=i.xy+f.xy+i.z*vec2(37.,17.);
 vec2 r=texture(randomMap,(uv+.5)/256.).rg;
 return mix(r.x,r.y,f.z);
}
float fb(vec3 p){
 float a=.5,r=0.;for(int i=0;i<7;i++){r+=a*n(p);p=p.yzx*2.03+3.1;a*=.51;} return r;
}
`
export const quad = `
varying vec2 vUv;
void main(){vUv=uv; gl_Position=vec4(position.xy,0.,1.);}
`
export const sky =
  `
varying vec2 vUv;
uniform mat4 invProj;
uniform mat3 turn;
uniform float time;
` +
  noise +
  `
void main(){
 vec3 d=normalize(turn*(invProj*vec4(vUv*2.-1.,1.,1.)).xyz);
 vec3 p=d*4.8+vec3(3.4,8.,9.1);
 float w=fb(p);
 float band=dot(d,normalize(vec3(-.57,1.,.04)))-.097+(w-.5)*.24;
 float f=fb(p*3.+vec3(w*3.,w*1.6,time*.001));
 float gas=fb(p*10.+w*3.+f*1.9);
 float stars=pow(n(p*170.),5.)*.7+pow(n(p*430.),3.)*.8;
 float r=abs(band);
 float cloud=pow(max(0.,w*.47+f*.42+gas*.32-.21),2.6);
 float dust=1.-.86*smoothstep(.35,.68,gas*.5+f*.5)*exp(-r*22.);
 vec3 col=mix(vec3(.24,.23,.46),vec3(.16,.42,.69),smoothstep(.24,.67,w));
 vec3 base=vec3(.006,.011,.029)+col*(.022+w*.046);
 col=base+col*(.33+2.35*exp(-r*10.)+.55*exp(-r*2.))*cloud*dust+vec3(.42,.55,.69)*stars*exp(-r*13.)*cloud;
 col+=vec3(.34,.21,.19)*exp(-r*27.)*dust*cloud;
 gl_FragColor=vec4(col,1.);
}`
export const surfaceVertex =
  `
#include <common>
#include <logdepthbuf_pars_vertex>
varying vec3 N,P,D;
varying vec2 coords;
#ifdef TERRAIN
uniform float relief, seed;
` +
  noise +
  `
#endif
void main(){
 vec3 displaced=position;
 #ifdef TERRAIN
 if(relief>0.)displaced*=1.+relief*(fb(position*13.+seed)-.48);
 #endif
 vec4 mvPosition=modelViewMatrix*vec4(displaced,1.);
 P=position;N=normalMatrix*normal; D=-mvPosition.xyz;coords=uv;
 gl_Position=projectionMatrix*mvPosition;
 #include <logdepthbuf_vertex>
}`
export const surface =
  `
#include <logdepthbuf_pars_fragment>
varying vec3 N,P,D;
varying vec2 coords;
uniform float time,seed,heat,cover,eclipse,city,ringed,air;
uniform int kind;
uniform sampler2D earth,lights;
uniform vec3 tint,sun,sun2,axis;
uniform float second;
` +
  noise +
  `
void main(){
 #include <logdepthbuf_fragment>
 vec3 v=normalize(D),m=normalize(N),p=normalize(P);
 float mu=max(0.,dot(m,v)),s=dot(m,sun),l=max(0.,s);
 float facing=clamp(s*.65+.55,.03,1.);
 float rim=1.-mu;
 vec3 a=p*5.+seed;
 float f=fb(a);
 if(kind==6){gl_FragColor=vec4(0.,0.,0.,1.);return;}
 if(kind==5){
  float plasma=fb(p*34.+f*5.+time*.13);
  float cell=n(p*230.+plasma*4.+time*.23);
  float flare=smoothstep(.45,.86,f*.4+plasma*.64+cell*.12);
  vec3 c=tint*(.47+plasma*.61+cell*.15)+vec3(.43,.36,.19)*flare;
  c*=.81+.22*mu-.47*smoothstep(.68,.77,f+plasma*.14);
  gl_FragColor=vec4(c+vec3(.45,.28,.13)*pow(rim,5.),1.);return;
 }
 vec3 albedo=tint*(.2+f*1.02);
 vec3 emission=vec3(0.);
 vec3 atm=vec3(.105,.47,1.);
 float spec=0.;
 if(kind==0){
  vec3 map=texture(earth,coords).rgb;
  float cloud=smoothstep(.27,.97,min(map.r,map.g));
  float ocean=smoothstep(.0,.13,map.b-map.r);
  float swirls=fb(p*23.+f*6.+time*.009);
  float high=fb(p*154.+swirls*8.);
  float clouds=smoothstep(.46,.79,swirls+high*.1);
  cloud=clamp(cloud*.94+clouds*.42,0.,1.);
  albedo=mix(map*vec3(.66,.8,.93),vec3(.008,.08,.23)+map*.32,ocean);
  albedo=mix(albedo,vec3(.94,.965,1.)*(.41+high*.71),cloud);
  albedo*=tint/vec3(.518,.73,.9);
  albedo=mix(albedo,vec3(.75,.89,.97),1.-smoothstep(235.,266.,heat));
  albedo=mix(albedo,vec3(.39,.24,.14)*f*2.,smoothstep(350.,440.,heat)*ocean);
  float night=texture(lights,coords).r;
  float lightsOut=pow(max(0.,night-.085),1.25);
  emission+=vec3(1.,.59,.23)*lightsOut*(1.9-cloud)*city*(1.-smoothstep(-.32,.1,s));
  spec=ocean*(1.-cloud)*.85;
 }else if(kind==2){
  float y=p.y+.041*(fb(a*2.+time*.007)-.5)+.008*(fb(a*11.+time*.023)-.5);
  float spot=length((p.xy-vec2(-.26,-.23))*vec2(4.,8.));
 if(p.z>0.)y+=.069*sin(spot*7.+time*.13)*exp(-spot*spot);
 float b=fb(vec3(p.x*1.4+seed,y*58.,p.z+time*.03));
  albedo=mix(tint*.49,tint*.74+vec3(.41,.37,.31),b*.92+sin(y*45.)*.13+.11);
  if(p.z>0.)albedo*=1.-vec3(.02,.23,.32)*exp(-spot*spot);
  atm=tint;
 }else{
  float g=fb(a*3.+f*.45),detail=fb(a*16.);
  albedo=tint*(.18+f*.44+g*.67+detail*.32);
  if(kind==1){
   albedo*=.56+.51*smoothstep(.32,.68,f+g*.06);atm=tint;
   float nearSurface=1.-smoothstep(.0001,.0014,length(fwidth(p)));
   if(nearSurface>0.){
    float grain=fb(p*930.+detail*.8)+.4*n(p*4700.);
    albedo*=mix(1.,.12+.92*grain,nearSurface);
    vec3 surfaceNormal=normalize(cross(dFdx(-D),dFdy(-D)));
    l=mix(l,max(0.,dot(surfaceNormal,sun)),nearSurface*.72);
   }
  }
  if(kind==3){
 float crevasse=1.-smoothstep(.0,.015,abs(f+g*.21-.56));
 spec=.5;albedo*=1.24-crevasse*.43;
 }
  if(kind==4){
   float crack=abs(g+detail*.09-.51);
   emission=vec3(1.,.24,.033)*(.065/(.023+crack*6.))*smoothstep(.27,.51,f)*clamp(heat/800.,.1,2.);
  }
  if(kind==8||kind==7){
   float land=smoothstep(cover*.39+.275,cover*.39+.29,f+g*.055);
   albedo=mix(vec3(.012,.19,.37),mix(vec3(.16,.29,.12),tint,g),land);
   albedo=mix(albedo,vec3(.93),smoothstep(.58,.8,g)+smoothstep(.87,1.02,abs(p.y)+detail*.12));
   spec=.68*(1.-land);
   albedo=mix(albedo,vec3(.75,.86,.98),1.-smoothstep(225.,274.,heat));
   albedo=mix(albedo,tint*.42,smoothstep(360.,480.,heat)*(1.-land));
  }
 }
 if(ringed>.5){
 float t=-dot(m,axis)/dot(sun,axis);
 float r=length(m+t*sun);
 if(t>0.&&r>1.3&&r<2.35&&abs(r-1.955)>.036)l*=.23;
 }
 float sunlit=pow(l,.68)*eclipse+pow(max(dot(m,sun2),0.),.72)*second;
 vec3 indirect=albedo*vec3(.035,.06,.115);
 vec3 c=albedo*sunlit*1.1+indirect+emission;
 c+=spec*vec3(1.,.94,.8)*pow(max(0.,dot(reflect(-sun,m),v)),44.)*eclipse;
 float scatter=pow(rim,3.8)*facing;
 c+=air*(atm*(scatter*.91+pow(rim,1.7)*sunlit*.27)+vec3(.63,.86,1.)*pow(rim,12.)*facing);
 gl_FragColor=vec4(c,1.);
}`
export const halo = `
#include <logdepthbuf_pars_fragment>
varying vec3 N,D;
uniform vec3 sun,tint;
uniform float air;
void main(){
 #include <logdepthbuf_fragment>
 vec3 m=normalize(N),v=normalize(D);
 float h=1.-1.12*length(cross(m,v));
 if(h>0.)discard;
 float strength=clamp(dot(m,sun)*.65+.51,.035,1.);
 float a=exp(min(0.,h)*48.)*.4+exp(min(0.,h)*155.)*.72;
 gl_FragColor=vec4(mix(tint,vec3(.62,.93,1.),exp(min(0.,h)*190.))*a*strength*air,1.);
}`
export const finish =
  `
uniform sampler2D frame;
uniform vec2 res;
uniform float glow,exposure,contrast,warm;
uniform vec4 blast;
uniform vec4 suns[2];
uniform vec2 stellarRadii;
uniform vec3 tints[2];
varying vec2 vUv;
vec3 sampleScene(vec2 uv){return texture(frame,uv).rgb;}
` +
  noise +
  lens +
  `
void main(){
 vec2 uv=vUv,ratio=vec2(res.x/res.y,1.);
 vec3 color=sampleScene(uv);
 for(int i=0;i<2;i++){
  vec2 d=(uv-suns[i].xy)*ratio;
  float r=length(d),a=suns[i].z;
  float flare=pow(a/(a+r),2.6)*1.46+.13*exp(-r*4./a);
  float rays=.53+.19*sin(atan(d.y,d.x)*21.)+.08*sin(atan(d.y,d.x)*55.);
  float streak=exp(-abs(d.y)*320.)*exp(-r*6.);
  vec3 light=tints[i]*(flare+.29*streak+exp(-r*23.)*rays*.52)+vec3(.94,.95,1.)*pow(a/(a+r),5.)*3.;
  float sr=stellarRadii[i];
  if(sr>.015&&r<sr*1.9){
   float outside=(r-sr)/sr;
   vec2 norm=d/sr;
   float plasma=fb(vec3(norm*6.,time*.17));
   float filaments=fb(vec3(norm*23.,time*.11+plasma*4.));
   float loop=exp(-abs(outside-.055+plasma*.12)*28.);
   float wake=loop*plasma*filaments+exp(-abs(outside)*8.)*(filaments*.39+plasma*.26);
   light*=.035+.45*smoothstep(-.09,.035,outside)+.515*smoothstep(.04,.87,outside);
   light+=tints[i]*wake*smoothstep(-.07,0.,outside)*1.7*(1.-smoothstep(.58,.88,outside));
  }
  color+=light*suns[i].w*glow;
 }
 if(hole.z>0.)color=blackHole(uv,ratio,color);
 if(blast.z>0.){
 vec2 p=(uv-blast.xy)*ratio/blast.z;
 float t=blast.w;
 float r=length(p);
 float shock=.62+pow(t,.82)*1.95;
 float a=atan(p.y,p.x);
 float ash=fb(vec3(p*2.,t*1.8));
 float haze=fb(vec3(p*6.,ash*3.+t));
 float shell=abs(r-shock+.05*(ash-.5));
 float cloud=pow(haze*.78+ash*.52,3.)*exp(-r*r/(shock*shock));
 float fire=exp(-r*r*1.6)*exp(-t*1.6);
 float wave=exp(-shell*75.)+.46*exp(-shell*11.);
 vec3 dust=vec3(1.,.27,.048)*cloud*1.48+vec3(1.,.65,.3)*wave;
 color+=dust*exp(-t*.78)+vec3(1.,.68,.37)*(fire*3.1+exp(-t*7.)*.97);
 color+=vec3(1.,.53,.22)*exp(-abs(p.y)*42.-abs(p.x)*.8-t*2.);
 }
 vec2 off=(uv-.5);
 color=pow(max(vec3(0.),color*exposure),vec3(contrast))*vec3(1.+warm,1.,1.-warm);
 color*=1.-.44*dot(off,off);
 color+=.005*(fract(sin(dot(gl_FragCoord.xy,vec2(5.32,68.2)))*27963.)-.5);
 gl_FragColor=vec4(color,1.);
}`

export const rings =
  `
#include <logdepthbuf_pars_fragment>
varying vec3 P;
uniform vec3 tint,localSun;
` +
  noise +
  `
void main(){
 #include <logdepthbuf_fragment>
 float r=length(P.xy);
 float den=smoothstep(1.23,1.58,r)*(1.-smoothstep(2.16,2.38,r));
 float bands=.41+.55*fb(vec3(r*98.,0.,0.))+.07*sin(162.*r);
 float gap=smoothstep(.021,.028,abs(r-1.955))*smoothstep(.004,.006,abs(r-2.203));
 float a=(.16+.84*den)*gap*bands;
 vec3 p=vec3(P.x,0.,P.y);
 float shade=dot(localSun,p)<0.?smoothstep(.91,1.02,length(cross(p,localSun))):1.;
 vec3 lit=mix(tint,vec3(.92,.9,.89),.37)*(.48+bands*.79)*(.13+.87*shade);
 gl_FragColor=vec4(lit,a);
}`
