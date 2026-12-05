import * as T from './vendor/three.module.min.js';
import {world} from './plan.mjs';
import {trailArrival} from './ventura-trail.mjs';
import {gelsonsMarket} from './gelsons-market-plan.mjs';
import {animationStudio} from './animation-studio-plan.mjs';

// The sky and the light entering the atrium share a palette. The third light
// represents indirect light from shop windows and ceiling fixtures after dark.
export function createMallLighting(scene,renderer){
 const palettes={
  day:{horizon:0xded6c2,zenith:0x4a87bd,cloud:0xfffbef,shade:0xc7ccd3,cover:.49,sky:0xf0f5ff,ground:0xcdae9b,sun:0xffeed3,fill:0xffd8b2,ambient:1.8,key:3.05,indoor:.55,outdoor:.55,exposure:1.12,fog:0xc1c5b5,haze:0xe1d9c4,direction:[-12,45,-13]},
  cloudy:{horizon:0xcececb,zenith:0x8996a2,cloud:0xe6e6df,shade:0x86929e,cover:.31,sky:0xd6e1ee,ground:0xa5a7b0,sun:0xe2e8ee,fill:0xffe2c1,ambient:1.85,key:.60,indoor:.72,outdoor:.30,exposure:1.0,fog:0xaeb9bb,haze:0xcad1d3,direction:[-22,47,-8]},
  sunset:{horizon:0xffa139,zenith:0xfb7419,cloud:0xff8ca5,shade:0xdd3d5d,cover:.46,sky:0xffc38b,ground:0xc48061,sun:0xffab61,fill:0xffc696,ambient:1.43,key:2.55,indoor:.94,outdoor:.43,exposure:1.04,fog:0xf7a05e,haze:0xe6aa83,direction:[-53,15,6]},
  xmas:{horizon:0xc8d0db,zenith:0x718197,cloud:0xf2f4f4,shade:0xb7c1cd,cover:.54,sky:0xe7efff,ground:0xc4cdd8,sun:0xffeedb,fill:0xffce93,ambient:1.35,key:1.30,indoor:1.04,outdoor:.45,exposure:1.05,fog:0xc5ced9,haze:0xd5dbe1,direction:[-31,24,9]},
  night:{horizon:0x48485e,zenith:0x101c3a,cloud:0x475574,shade:0x273650,cover:.55,sky:0x91a5cf,ground:0x6d6576,sun:0x9cb6e8,fill:0xffd4a0,ambient:.62,key:.42,indoor:1.0,outdoor:.24,exposure:.94,fog:0x394157,haze:0x726879,direction:[26,35,-15]}
 };
 const hemi=new T.HemisphereLight(),sun=new T.DirectionalLight(),fill=new T.DirectionalLight();
 sun.castShadow=true;sun.shadow.mapSize.set(2048,2048);sun.shadow.normalBias=.026;sun.shadow.bias=-.00013;
 fill.position.set(14,12,25);
 scene.add(hemi,sun,sun.target,fill);
 const indoorFocus={
  'gelsons-market':world(gelsonsMarket.interiorCenter),
  'animation-studio':world(animationStudio.labelPoint),
  'record-store':world([402.36,425])
 };
 const color=()=>({value:new T.Vector3()});
 const uniforms={horizon:color(),zenith:color(),litCloud:color(),darkCloud:color(),lightDir:color(),cover:{value:.49},night:{value:0},dusk:{value:0},daySun:{value:0}};
 const sky=new T.ShaderMaterial({side:T.BackSide,depthWrite:false,uniforms,
  vertexShader:'varying vec3 ray; void main(){ray=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
  fragmentShader:`varying vec3 ray;
   uniform vec3 horizon,zenith,litCloud,darkCloud,lightDir;
   uniform float cover,night,dusk,daySun;
   float hash(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);}
   float noise(vec2 p){vec2 i=floor(p),u=fract(p);u=u*u*(3.-2.*u);
    return mix(mix(hash(i),hash(i+vec2(1,0)),u.x),mix(hash(i+vec2(0,1)),hash(i+1.),u.x),u.y);}
   float cloud(vec2 p){return .52*noise(p)+.27*noise(p*2.07)+.14*noise(p*4.13)+.07*noise(p*8.29);}
   void main(){vec3 d=normalize(ray);float h=max(d.y,0.);
    float gradient=mix(clamp(sqrt(h)*1.35,0.,1.),smoothstep(.02,.84,h),dusk);
    vec3 sky=mix(horizon,zenith,gradient);
    float facing=max(0.,dot(d,lightDir));
    float glow=pow(facing,35.);
    sky+=dusk*(vec3(.19,.12,.035)*glow+vec3(.46,.48,.32)*smoothstep(.99989,.99997,facing));
    sky+=vec3(.60,.64,.70)*night*smoothstep(.9997,.99986,facing);
    sky+=daySun*(vec3(.16,.13,.06)*pow(facing,180.)+vec3(1.50,1.30,.86)*smoothstep(.99989,.99997,facing));
    vec2 p=d.xz*(2.1/max(.12,h+.10))+vec2(17.3,9.6);
    p*=mix(vec2(1.),vec2(.83,1.34),dusk);
    float field=cloud(p),density=smoothstep(cover,cover+.19,field)*smoothstep(.02,.17,h);
    vec3 vapor=mix(darkCloud,litCloud,clamp(.55+3.*(field-cloud(p+vec2(.16,.11))),0.,1.));
    gl_FragColor=vec4(mix(sky,vapor,density*.94),1.);}`
 });
 scene.add(new T.Mesh(new T.SphereGeometry(1750,48,24),sky));
 let last='';
 function setColor(uniform,hex){uniform.value.set((hex>>16)/255,((hex>>8)&255)/255,(hex&255)/255)}
 return function apply(mode,area,photo,natural=false){
  const outside=natural||area==='outdoor',lower=!natural&&area==='lower',key=[mode,area,photo,natural].join('/');
  if(key===last)return;
  last=key;
  const p=palettes[mode]||palettes.day;
  const tileDay=mode==='day'&&photo&&!outside;
  hemi.color.set(p.sky);hemi.groundColor.set(natural?(mode==='night'?0x364131:mode==='sunset'?0x87765c:0x748761):tileDay?0xbfc5ca:p.ground);
  hemi.intensity=lower?1.35:p.ambient;
  fill.color.set(natural?p.sky:lower&&mode!=='sunset'?0xffddae:tileDay?0xeef2fa:p.fill);
  fill.intensity=natural?0:lower?1.05:outside?p.outdoor:p.indoor;
  sun.color.set(tileDay?0xfff8ec:p.sun);sun.intensity=lower?.38:p.key;
  renderer.toneMappingExposure=p.exposure;
  scene.background=new T.Color(p.horizon);
  scene.fog=outside?new T.Fog(p.fog,mode==='cloudy'?70:140,mode==='night'?730:1500):new T.FogExp2(p.haze,lower?.010:.0053);
  const span=outside?138:38;
  const focus=natural?world(trailArrival.p):outside?world([365,405]):indoorFocus[area]??[0,-2];
  const dir=new T.Vector3(...p.direction);
  if(outside&&mode==='day')dir.set(-51,106,78);
  else if(outside)dir.multiplyScalar(2.8);
  sun.target.position.set(focus[0],0,focus[1]);sun.position.copy(sun.target.position).add(dir);
  Object.assign(sun.shadow.camera,{left:-span,right:span,top:span,bottom:-span,near:1,far:outside?415:140});
  sun.shadow.camera.updateProjectionMatrix();renderer.shadowMap.needsUpdate=true;
  setColor(uniforms.horizon,p.horizon);setColor(uniforms.zenith,p.zenith);
  setColor(uniforms.litCloud,p.cloud);setColor(uniforms.darkCloud,p.shade);
  uniforms.lightDir.value.copy(dir).normalize();uniforms.cover.value=p.cover;
  uniforms.night.value=mode==='night'?1:0;uniforms.dusk.value=mode==='sunset'?1:0;
  uniforms.daySun.value=natural&&mode==='day'?1:0;
 };
}
