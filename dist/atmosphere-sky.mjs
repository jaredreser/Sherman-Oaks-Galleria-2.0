import * as T from './vendor/three.module.min.js';
import {celestialShader} from './sky-celestial.mjs';

// Display-referred sky colors are deliberately separate from the scene's
// illumination. Warm sunlight can touch a building without turning the whole
// sky, its shadows, and the building orange at once.
export const ATMOSPHERE_PALETTES={
 day:{horizon:0xcbe3ed,midSky:0x8abbe3,zenith:0x3476bc,cloud:0xfffdf5,shade:0x92acc5,cover:.49,sky:0xedf3ff,ground:0xc0b6a4,sun:0xfff1da,fill:0xffdfbd,ambient:1.70,key:2.85,indoor:.55,outdoor:.48,exposure:1.08,fog:0xc4d4d7,haze:0xd8dce0,direction:[-12,45,-13]},
 cloudy:{horizon:0xaeb7bd,midSky:0x858f9b,zenith:0x626e80,cloud:0xcbd1d8,shade:0x465364,cover:.94,sky:0xd0d8e3,ground:0xa0a4aa,sun:0xe3e9ef,fill:0xe9e4df,ambient:1.62,key:.24,indoor:.78,outdoor:.38,exposure:1.02,fog:0x9aa7b3,haze:0xb3bdc8,direction:[-22,47,-8]},
 sunset:{horizon:0xffae65,midSky:0xe789a4,zenith:0x605996,cloud:0xffa3c7,shade:0x85618f,cover:.49,sky:0xe2bfd6,ground:0xb59889,sun:0xffc18a,fill:0xffc3c4,ambient:1.28,key:1.90,indoor:.94,outdoor:.39,exposure:1.02,fog:0xcf9f9e,haze:0xd8aab3,direction:[-53,21,-31]},
 night:{horizon:0x2c3d59,midSky:0x182d4a,zenith:0x0a142c,cloud:0x657b9b,shade:0x293b59,cover:.57,sky:0x9badce,ground:0x636473,sun:0xc2d6f3,fill:0xffd4a0,ambient:.62,key:.42,indoor:1.0,outdoor:.24,exposure:.94,fog:0x35465d,haze:0x666b7e,direction:[-36,22,-32]}
};

export function createAtmosphereUniforms(){
 const color=()=>({value:new T.Vector3()});
 return {horizon:color(),midSky:color(),zenith:color(),litCloud:color(),darkCloud:color(),lightDir:color(),cover:{value:.49},night:{value:0},dusk:{value:0},cloudy:{value:0}};
}

// The sky is infinitely distant: changing streets or flying does not change
// the celestial bearing, intersect the dome, or clip the horizon.
export const atmosphereVertexShader=`
 varying vec3 ray;
 void main(){
  ray=position;
  vec4 clip=projectionMatrix*mat4(mat3(viewMatrix))*vec4(position,1.);
  gl_Position=clip.xyww;
 }`;

export const atmosphereFragmentShader=`
 varying vec3 ray;
 uniform vec3 horizon,midSky,zenith,litCloud,darkCloud,lightDir;
 uniform float cover,night,dusk,cloudy;
 float skyHash(vec2 p){
  vec3 q=fract(vec3(p.xyx)*vec3(.1031,.1030,.0973));
  q+=dot(q,q.yzx+33.33);
  return fract((q.x+q.y)*q.z);
 }
 float skyNoise(vec2 p){
  vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);
  return mix(mix(skyHash(i),skyHash(i+vec2(1.,0.)),f.x),mix(skyHash(i+vec2(0.,1.)),skyHash(i+1.),f.x),f.y);
 }
 float skyHash3(vec3 p){
  p=fract(p*.1031);p+=dot(p,p.yzx+33.33);
  return fract((p.x+p.y)*p.z);
 }
 float skyNoise3(vec3 p){
  vec3 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);
  float a=mix(mix(skyHash3(i),skyHash3(i+vec3(1.,0.,0.)),f.x),mix(skyHash3(i+vec3(0.,1.,0.)),skyHash3(i+vec3(1.,1.,0.)),f.x),f.y);
  float b=mix(mix(skyHash3(i+vec3(0.,0.,1.)),skyHash3(i+vec3(1.,0.,1.)),f.x),mix(skyHash3(i+vec3(0.,1.,1.)),skyHash3(i+1.),f.x),f.y);
  return mix(a,b,f.z);
 }
 // Cloudy has an unbroken, lower stratus ceiling rather than extra fair-
 // weather cumulus. Domain-warped layers build broad rain banks and finer
 // scud, with no blue holes or sharp solar disc through the cloud deck.
 float rainField(vec2 p){
  vec2 warp=vec2(skyNoise(p*.48+6.1),skyNoise(p*.48+28.7))-.5;
  p+=warp*1.25;
  return skyNoise(p)*.55+skyNoise(p*2.07+4.3)*.27+skyNoise(p*4.13+17.2)*.13+skyNoise(p*8.29)*.05;
 }
 vec3 rainCeiling(vec3 d){
  float h=max(d.y,0.);
  vec2 p=d.xz*(3.25/max(.20,h+.20))+vec2(11.6,24.1);
  float banks=rainField(p*.77);
  float nearby=rainField(p*1.52+vec2(18.4,-7.3));
  float lightSlope=banks-rainField(p*.77+vec2(-.18,.12));
  float silver=clamp(.37+banks*.47+lightSlope*1.65,0.,1.);
  vec3 ceiling=mix(darkCloud,litCloud,silver);
  float underbelly=smoothstep(.39,.67,nearby)*smoothstep(.08,.28,h);
  ceiling=mix(ceiling,darkCloud,underbelly*.58);
  float rim=pow(clamp(1.-abs(nearby-.48)*8.,0.,1.),2.);
  ceiling+=vec3(.048,.050,.052)*rim*(1.-underbelly);
  float lightDistance=length(d-lightDir);
  float veiledSun=exp(-lightDistance*lightDistance/.19);
  ceiling=mix(ceiling,litCloud,veiledSun*.17);
  // Humid distant air softens the storm banks into a pale gray horizon.
  return mix(horizon,ceiling,smoothstep(-.025,.22,h));
 }
 void cloudPuff(vec2 p,vec2 center,vec2 radius,float depth,inout vec4 surface,inout float opacity){
  vec2 q=(p-center)/radius;
  float r2=dot(q,q);
  if(r2>=1.)return;
  float z=sqrt(max(.001,1.-r2));
  float front=z*depth;
  vec3 normal=normalize(vec3(q/radius*depth, z));
  float blend=smoothstep(-.08,.08,front-surface.x);
  surface=vec4(mix(surface.x,front,blend),normalize(mix(surface.yzw,normal,blend)));
  opacity=max(opacity,smoothstep(0.,.18,1.-r2));
 }
 vec4 cumulus(vec3 d,vec3 light){
  float elevation=asin(clamp(d.y,0.,1.));
  vec2 uv=vec2(atan(d.z,d.x)*2.8647890,elevation*5.7);
  vec2 cell=floor(uv);
  vec3 tangent=normalize(vec3(-d.z,0.,d.x)+vec3(.00001,0.,0.));
  vec3 up=normalize(cross(tangent,d));
  vec3 sunLocal=normalize(vec3(dot(light,tangent),dot(light,up),.65));
  vec3 cloudColor=vec3(0.);float cloudAlpha=0.;
  for(int y=-1;y<=1;y++)for(int x=-1;x<=1;x++){
   vec2 id=cell+vec2(float(x),float(y));
   if(id.y<0.||id.y>8.)continue;
   vec2 seed=vec2(mod(id.x,18.),id.y);
   float chance=skyHash(seed+3.7);
   if(chance>clamp(.67+1.5*(.49-cover)+.17*cloudy,.30,.98))continue;
   vec2 center=id+vec2(.5)+vec2(skyHash(seed+8.4)-.5,skyHash(seed+21.9)-.5)*.58;
   vec2 p=(uv-center)/mix(.68,1.12,skyHash(seed+40.2));
   if(abs(p.x)>1.10||abs(p.y)>1.00)continue;
   p.x*=mix(.78,1.28,skyHash(seed+72.3));
   p.x*=mix(-1.,1.,step(.5,skyHash(seed+45.8)));
   p.y*=mix(.80,1.25,skyHash(seed+26.8));
   p+=vec2(skyNoise(p*7.+seed*11.),skyNoise(p*7.+seed*11.+17.))*.12-.06;
   p+=vec2(skyNoise(p*21.+seed*11.),skyNoise(p*21.+seed*11.+17.))*.03-.015;
   vec4 surface=vec4(-1.,0.,0.,1.);float opacity=0.;
   cloudPuff(p,vec2(0.,-.13),vec2(.62,.20),.22,surface,opacity);
   cloudPuff(p,vec2(-.34,-.04),vec2(.26,.23),.27,surface,opacity);
   cloudPuff(p,vec2(-.14,.12),vec2(.28,.30),.36,surface,opacity);
   cloudPuff(p,vec2(.12,.10+chance*.16),vec2(.28,.28+chance*.15),.40,surface,opacity);
   cloudPuff(p,vec2(.38,-.01),vec2(.27,.24),.29,surface,opacity);
   cloudPuff(p,vec2(.56,-.13),vec2(.20,.15),.20,surface,opacity);
   if(opacity<.001)continue;
   vec3 n=surface.yzw;
   float shade=clamp(.54+.30*n.y+.28*max(dot(n,sunLocal),0.),0.,1.);
   float grain=skyNoise3(vec3(p*12.,chance*7.));
   shade=clamp(shade+(grain-.5)*.16,0.,1.);
   vec3 color=mix(darkCloud,litCloud,shade);
   float rim=pow(1.-max(n.z,0.),3.)*pow(max(dot(d,light),0.),6.);
   color+=rim*mix(vec3(.13,.14,.14),vec3(.16,.08,.02),dusk)*(1.-.6*night);
   float alpha=opacity*smoothstep(.005,.07,d.y)*(1.-smoothstep(1.25,1.51,elevation));
   cloudColor=mix(cloudColor,color,alpha/(max(.0001,cloudAlpha+alpha)));
   cloudAlpha=max(cloudAlpha,alpha);
  }
  return vec4(cloudColor,cloudAlpha);
 }
 ${celestialShader}
 void main(){
  vec3 d=normalize(ray);
  float h=max(d.y,0.);
  if(cloudy>.5){gl_FragColor=vec4(clamp(rainCeiling(d),0.,1.),1.);return;}
  vec3 sky=mix(horizon,midSky,smoothstep(0.,.31,h));
  sky=mix(sky,zenith,smoothstep(.18,.93,h));
  vec2 bearing=normalize(d.xz+vec2(.00001));
  vec2 lightBearing=normalize(lightDir.xz+vec2(.00001));
  float sunSide=pow(max(dot(bearing,lightBearing),0.),3.);
  // Broad orange afterglow rises into rose, then violet overhead. Its warmth
  // peaks near the setting sun; pink billows keep their violet undersides.
  if(dusk>.5){
   vec3 duskHorizon=mix(vec3(.96,.46,.47),horizon,.54+.46*sunSide);
   sky=mix(duskHorizon,midSky,smoothstep(0.,.49,h));
   sky=mix(sky,zenith,smoothstep(.29,.96,h));
   sky+=sunSide*(1.-smoothstep(.03,.48,h))*vec3(.10,.018,-.035);
  }
  float lightDistance=length(d-lightDir);
  if(night>.5){
   sky=nightCelestials(sky,d,lightDir);
  }else{
   float sunRadius=mix(.010,.016,dusk);
   float sunDisc=1.-smoothstep(sunRadius-.0008,sunRadius+.0008,lightDistance);
   float glow=exp(-lightDistance*lightDistance/mix(.012,.033,dusk));
   float corona=exp(-lightDistance*lightDistance/.0008);
   sky+=vec3(.14,.105,.055)*glow*(1.-.35*cloudy);
   sky+=vec3(.12,.10,.065)*corona;
   sky=mix(sky,mix(vec3(1.,.985,.88),vec3(1.,.89,.63),dusk),sunDisc);
  }

  // Analytic clustered billows give cumulus a rounded silhouette and modeled
  // underside. Only neighboring clusters are evaluated; no volume marching.
  vec4 clouds=cumulus(d,lightDir);
  float density=clouds.a;
  vec3 vapor=clouds.rgb;
  float horizonVeil=(1.-smoothstep(.07,.25,h))*.42;
  vapor=mix(vapor,sky,horizonVeil);
  float lightOpening=exp(-lightDistance*lightDistance/.0028);
  density*=1.-lightOpening*mix(.65,.82,night);
  sky=mix(sky,vapor,density*mix(.94,.68,night));

  // A sparse, fine high veil keeps large blue openings from looking empty.
  vec2 plane=d.xz*(2.8/max(.24,h+.24))+vec2(15.1,8.7);
  vec2 wisps=vec2(plane.x*.38+plane.y*.20,plane.y*3.7-plane.x*.12);
  float veil=smoothstep(.63,.85,skyNoise(wisps)*.72+skyNoise(wisps*2.3)*.28);
  veil*=smoothstep(.10,.50,h)*(1.-density)*mix(.045,.015,night);
  sky=mix(sky,litCloud,veil);
  gl_FragColor=vec4(clamp(sky,0.,1.),1.);
 }`;
