import * as T from './vendor/three.module.min.js';

// The graphic sun is an intentional synthwave composition, fixed due north
// with its centre on the horizon. Its upper semicircle remains above ground.
export const RETROWAVE_SUN=Object.freeze({direction:Object.freeze([0,0,-1]),radius:.46});
export const RETROWAVE_PALETTE={
 horizon:0xda319f,midSky:0x932d88,zenith:0x080d2b,
 cloud:0xd398ed,shade:0x411d6b,cover:.5,
 sky:0xc4acff,ground:0x843d96,sun:0xff92cb,fill:0x76cfe9,
 ambient:1.22,key:1.65,indoor:.88,outdoor:.50,exposure:1.02,
 fog:0x35194f,haze:0x4a2b65,direction:[0,28,-55]
};

export function createRetrowaveUniforms(){
 const color=()=>({value:new T.Vector3()});
 return {horizon:color(),midSky:color(),zenith:color(),
  sunDirection:{value:new T.Vector3(...RETROWAVE_SUN.direction)},
  sunRadius:{value:RETROWAVE_SUN.radius}};
}

export const retrowaveVertexShader=`
 varying vec3 ray;
 void main(){
  ray=position;
  vec4 clip=projectionMatrix*mat4(mat3(viewMatrix))*vec4(position,1.);
  gl_Position=clip.xyww;
 }`;

export const retrowaveFragmentShader=`
 varying vec3 ray;
 uniform vec3 horizon,midSky,zenith,sunDirection;
 uniform float sunRadius;
 float retroHash(vec2 p){
  vec3 q=fract(vec3(p.xyx)*vec3(.1031,.1030,.0973));
  q+=dot(q,q.yzx+33.33);
  return fract((q.x+q.y)*q.z);
 }
 float retroSlot(float height,float center,float halfWidth,float aa){
  return 1.-smoothstep(halfWidth-aa,halfWidth+aa,abs(height-center));
 }
 void main(){
  vec3 d=normalize(ray);
  float elevation=asin(clamp(d.y,-1.,1.));
  float h=max(d.y,0.);
  vec3 sky=mix(horizon,midSky,smoothstep(0.,.34,h));
  sky=mix(sky,zenith,smoothstep(.23,.91,h));

  // A seamless low-poly color field wraps around the whole sky. Adjacent
  // triangular faces alternate cool cobalt, violet and magenta, becoming
  // quieter overhead so the stars and the warm sun retain their contrast.
  float azimuth=atan(d.x,-d.z)*.159154943+.5;
  vec2 facets=vec2(azimuth*24.,elevation*5.729578);
  vec2 cell=floor(facets),local=fract(facets);
  float flip=step(.5,retroHash(vec2(mod(cell.x,24.),cell.y)+17.));
  float triangle=step(mix(local.x,1.-local.x,flip),local.y);
  vec2 seed=vec2(mod(cell.x,24.),cell.y*2.+triangle);
  float tint=retroHash(seed+5.31),brightness=retroHash(seed+43.8);
  vec3 facet=mix(vec3(.23,.15,.65),vec3(.87,.15,.62),tint);
  facet=mix(facet,vec3(.42,.09,.59),step(.72,tint)*.38);
  float faceStrength=.16+.20*brightness;
  faceStrength*=smoothstep(.01,.11,h)*(1.-smoothstep(.72,.96,h));
  sky=mix(sky,facet,faceStrength);
  float diagonal=abs(local.y-mix(local.x,1.-local.x,flip));
  float edge=1.-smoothstep(.001,.008,diagonal);
  sky+=vec3(.11,.055,.19)*edge*.11*faceStrength;

  // A soft magenta horizon gives the grid a luminous vanishing point without
  // filling the upper sky with a flat neon wash.
  float horizonGlow=exp(-h*h/.0038);
  sky+=vec3(.16,.012,.09)*horizonGlow;
  float facing=dot(d,sunDirection);
  float sunDistance=max(0.,2.-2.*facing);
  float glow=exp(-sunDistance/.19)*smoothstep(-.04,.015,d.y);
  sky+=vec3(.13,.025,.055)*glow;

  // Pinpoint stars are static, modest and sparse. Their spherical coordinates
  // repeat exactly across the azimuth seam and fade near the bright horizon.
  vec2 stars=vec2(azimuth*768.,elevation*203.718327);
  vec2 starCell=floor(stars),starLocal=fract(stars);
  starCell.x=mod(starCell.x,768.);
  float starSeed=retroHash(starCell+71.4);
  vec2 starCenter=vec2(retroHash(starCell+11.7),retroHash(starCell+89.3))*.64+.18;
  float starSize=mix(.055,.14,retroHash(starCell+23.1));
  float star=(1.-smoothstep(starSize*.12,starSize,length(starLocal-starCenter)))*step(.992,starSeed);
  star*=smoothstep(.055,.26,h)*(1.-glow*.75);
  sky+=mix(vec3(.56,.76,1.),vec3(1.,.84,.95),retroHash(starCell+41.))*star*.66;

  // Compose only the upper half of the disc. Slots remove sun coverage, so
  // the real faceted sky (and its glow/stars) shows through each opening.
  vec3 right=normalize(cross(sunDirection,vec3(0.,1.,0.)));
  vec3 up=normalize(cross(right,sunDirection));
  // Project onto the vertical plane facing north. Its horizontal slots stay
  // straight in perspective instead of curving along spherical latitudes.
  vec2 q=vec2(dot(d,right),dot(d,up))/(max(.001,facing)*tan(sunRadius));
  float aa=max(fwidth(q.y)*.80,.0012);
  float circle=1.-smoothstep(1.-aa,1.+aa,length(q));
  float disc=circle*step(0.,facing)*step(0.,d.y);
  float slots=retroSlot(q.y,.080,.037,aa);
  slots=max(slots,retroSlot(q.y,.215,.031,aa));
  slots=max(slots,retroSlot(q.y,.345,.026,aa));
  slots=max(slots,retroSlot(q.y,.470,.022,aa));
  slots=max(slots,retroSlot(q.y,.590,.019,aa));
  slots=max(slots,retroSlot(q.y,.705,.016,aa));
  vec3 sun=mix(vec3(1.,.12,.55),vec3(1.,.55,.19),smoothstep(0.,.53,q.y));
  sun=mix(sun,vec3(1.,.94,.65),smoothstep(.36,1.,q.y));
  sky=mix(sky,sun,disc*(1.-slots));
  sky=mix(vec3(.018,.009,.047),sky,smoothstep(-.12,0.,d.y));
  gl_FragColor=vec4(clamp(sky,0.,1.),1.);
 }`;
