// Exercise the production lighting controller and its real Three.js resources.
// Pixel appearance and GLSL compilation are reviewed separately with the
// production shader; this check protects mode wiring and the existing Xmas.
import assert from 'node:assert/strict';
import {createHash} from 'node:crypto';
import * as T from '../dist/vendor/three.module.min.js';
import {createMallLighting} from '../dist/mall-lighting.mjs';
import {ATMOSPHERE_PALETTES} from '../dist/atmosphere-sky.mjs';

const scene=new T.Scene(),renderer={shadowMap:{needsUpdate:false}};
const apply=createMallLighting(scene,renderer);
const hash=text=>createHash('sha256').update(text).digest('hex');
const legacyFragment='bc841d6c08a6122dfa16e599b64cbe490d6ca967f31bd31a40ae69737f2cd6e0';
const legacyVertex='d0d4fd57ee198441dd0596abe89d0e054ae0bb1a1c3654dc1761db8d8a129e53';
const materialsOf=node=>node.material?(Array.isArray(node.material)?node.material:[node.material]):[];
function activeSky(){
 const sky=[];scene.traverseVisible(node=>{
  if(node.isMesh&&materialsOf(node).some(material=>material.isShaderMaterial&&material.uniforms.lightDir))sky.push(node);
 });
 assert.equal(sky.length,1,'Exactly one atmosphere should render in each mode');
 const mesh=sky[0],material=materialsOf(mesh).find(m=>m.uniforms?.lightDir);
 assert.equal(material.depthWrite,false,'The atmosphere must not mask world geometry');
 assert.equal(material.depthTest,true,'Buildings must occlude the sky');
 assert.equal(material.side,T.BackSide,'The sky must be viewed from inside');
 assert.equal(mesh.castShadow,false,'The atmosphere must not render into the shadow map');
 return {mesh,material,uniforms:material.uniforms};
}
function lights(){
 const all=[];scene.traverse(node=>{if(node.isLight)all.push(node)});
 const hemi=all.find(node=>node.isHemisphereLight),sun=all.find(node=>node.isDirectionalLight&&node.castShadow);
 const fill=all.find(node=>node.isDirectionalLight&&!node.castShadow);
 assert.equal(all.length,3,'The sky should reuse the existing three scene lights');
 assert(hemi&&sun&&fill,'The existing ambient, directional and interior lighting must remain available');
 return {hemi,sun,fill};
}
function uniformState(uniforms){
 return Object.fromEntries(Object.entries(uniforms).map(([key,entry])=>[key,entry.value?.toArray?.()??entry.value]));
}
function resources(){
 const result={nodes:new Set(),geometries:new Set(),materials:new Set(),textures:new Set(),arrays:new Set()};
 scene.traverse(node=>{
  result.nodes.add(node);
  if(node.geometry){
   result.geometries.add(node.geometry);
   for(const attribute of [...Object.values(node.geometry.attributes),node.geometry.index].filter(Boolean))result.arrays.add(attribute.array);
  }
  for(const material of materialsOf(node)){
   result.materials.add(material);
   for(const value of Object.values(material))if(value?.isTexture)result.textures.add(value);
   for(const entry of Object.values(material.uniforms||{}))if(entry.value?.isTexture)result.textures.add(entry.value);
  }
 });
 return result;
}
const toRgb=hex=>[(hex>>16)/255,((hex>>8)&255)/255,(hex&255)/255];
// Weather revisions must preserve the approved fair-weather and lunar modes.
// Their GLSL output is also compared pixel-for-pixel in the native review.
assert.deepEqual(ATMOSPHERE_PALETTES.day,{horizon:0xcbe3ed,midSky:0x8abbe3,zenith:0x3476bc,cloud:0xfffdf5,shade:0x92acc5,cover:.49,sky:0xedf3ff,ground:0xc0b6a4,sun:0xfff1da,fill:0xffdfbd,ambient:1.70,key:2.85,indoor:.55,outdoor:.48,exposure:1.08,fog:0xc4d4d7,haze:0xd8dce0,direction:[-12,45,-13]});
assert.deepEqual(ATMOSPHERE_PALETTES.night,{horizon:0x2c3d59,midSky:0x182d4a,zenith:0x0a142c,cloud:0x657b9b,shade:0x293b59,cover:.57,sky:0x9badce,ground:0x636473,sun:0xc2d6f3,fill:0xffd4a0,ambient:.62,key:.42,indoor:1.0,outdoor:.24,exposure:.94,fog:0x35465d,haze:0x666b7e,direction:[-36,22,-32]});
const storm=ATMOSPHERE_PALETTES.cloudy,sunset=ATMOSPHERE_PALETTES.sunset;
assert(storm.cover>=.90,'Rain-cloud mode must retain an overcast deck');
assert(storm.key<=.30&&storm.ambient>=1.4,'Overcast must use diffuse readable lighting, without strong direct sunlight');
for(const key of ['horizon','midSky','zenith']){
 const rgb=toRgb(storm[key]);
 assert(Math.max(...rgb)-Math.min(...rgb)<.16,'Rain clouds must keep a muted slate-gray '+key);
}
const orange=toRgb(sunset.horizon),pink=toRgb(sunset.cloud),rose=toRgb(sunset.midSky);
assert(orange[0]>.95&&orange[0]-orange[2]>.5,'Sunset must retain a visibly orange horizon');
assert(pink[0]>.95&&pink[2]-pink[1]>.10,'Sunset cloud highlights must remain pink');
assert(rose[0]-rose[1]>.25&&rose[2]>rose[1],'The sunset middle sky must retain its rose transition');
let christmasChecks=0,modeChecks=0;
function checkChristmas(area='outdoor',photo=true){
 apply('xmas',area,photo,false);
 const {mesh,material,uniforms}=activeSky(),{hemi,sun,fill}=lights();
 assert.equal(hash(material.fragmentShader),legacyFragment,'The approved Christmas cloud rendering changed');
 assert.equal(hash(material.vertexShader),legacyVertex,'The approved Christmas sky projection changed');
 assert.equal(mesh.geometry.parameters.radius,1750,'Christmas must retain its original sky sphere');
 assert.deepEqual(mesh.position.toArray(),[0,0,0],'Christmas sky placement changed');
 for(const [name,color] of Object.entries({horizon:0xc8d0db,zenith:0x718197,litCloud:0xf2f4f4,darkCloud:0xb7c1cd})){
  assert.deepEqual(uniforms[name].value.toArray(),toRgb(color),'Christmas '+name+' changed');
 }
 assert.equal(uniforms.cover.value,.54);
 assert.equal(uniforms.night.value,0);assert.equal(uniforms.dusk.value,0);assert.equal(uniforms.daySun.value,0);
 assert.equal(hemi.color.getHex(),0xe7efff);assert.equal(hemi.groundColor.getHex(),0xc4cdd8);assert.equal(hemi.intensity,1.35);
 assert.equal(sun.color.getHex(),0xffeedb);assert.equal(sun.intensity,area==='lower'?.38:1.30);
 assert.equal(fill.color.getHex(),area==='lower'?0xffddae:0xffce93);
 assert.equal(fill.intensity,area==='outdoor'?.45:area==='lower'?1.05:1.04);
 assert.equal(renderer.toneMappingExposure,1.05);
 assert.equal(scene.background.getHex(),0xc8d0db);
 if(area==='outdoor'){
  assert(scene.fog.isFog);assert.equal(scene.fog.color.getHex(),0xc5ced9);assert.equal(scene.fog.near,140);assert.equal(scene.fog.far,1500);
 }else{
  assert(scene.fog.isFogExp2);assert.equal(scene.fog.color.getHex(),0xd5dbe1);assert.equal(scene.fog.density,area==='lower'?.010:.0053);
 }
 const actualDirection=sun.position.clone().sub(sun.target.position).normalize();
 assert(actualDirection.distanceTo(uniforms.lightDir.value)<1e-12,'Christmas light and sky directions diverged');
 christmasChecks++;
 return {material,geometry:mesh.geometry,uniforms:uniformState(uniforms)};
}

const christmas=checkChristmas();
const modes=['day','cloudy','sunset','night'];
const fingerprints=new Set();
for(const mode of modes){
 for(const area of ['outdoor','atrium','lower','record-store']){
  for(const photo of [false,true]){
   apply(mode,area,photo,false);
   const {mesh,material,uniforms}=activeSky(),{sun}=lights();
   assert.notEqual(material,christmas.material,'New modes must not alter the preserved Christmas material');
   assert.equal(mesh.frustumCulled,false,'The infinite sky must remain available across the full map');
   assert.equal(uniforms.night.value,Number(mode==='night'),'The moon/stars control has the wrong mode');
   assert.equal(uniforms.dusk.value,Number(mode==='sunset'),'The sunset control has the wrong mode');
   assert.equal(uniforms.cloudy.value,Number(mode==='cloudy'),'The diffuse sun/cloud control has the wrong mode');
   for(const [name,entry] of Object.entries(uniforms)){
    const values=entry.value?.toArray?.()??[entry.value];
    assert(values.every(Number.isFinite),'Non-finite sky uniform: '+name);
   }
   assert(Math.abs(uniforms.lightDir.value.length()-1)<1e-12,'Celestial direction must be normalized');
   assert(uniforms.lightDir.value.y>0,'Sun/moon must remain above the horizon');
   const actualDirection=sun.position.clone().sub(sun.target.position).normalize();
   assert(actualDirection.distanceTo(uniforms.lightDir.value)<1e-12,'Visible sun/moon and directional light must align');
   assert(renderer.toneMappingExposure>0&&renderer.toneMappingExposure<2,'Exposure must stay finite and usable');
   if(area==='outdoor'&&photo)fingerprints.add(JSON.stringify(uniformState(uniforms)));
   const fog=scene.fog,background=scene.background;
   renderer.shadowMap.needsUpdate=false;apply(mode,area,photo,false);
   assert.equal(scene.fog,fog,'Repeated identical mode should not allocate new fog');
   assert.equal(scene.background,background,'Repeated identical mode should not allocate a new background');
   assert.equal(renderer.shadowMap.needsUpdate,false,'Repeated identical mode should not rebuild the shadow map');
   modeChecks++;
  }
 }
}
assert.equal(fingerprints.size,4,'Day, cloudy, sunset and night must have distinct atmospheric settings');

// Outdoors in the 1880s uses the same sun/moon, without interior fill.
for(const mode of modes){
 apply(mode,'outdoor',false,true);const {uniforms}=activeSky(),{sun,fill}=lights();
 assert.equal(fill.intensity,0,'Natural landscape must not inherit the indoor fill');
 assert(sun.position.clone().sub(sun.target.position).normalize().distanceTo(uniforms.lightDir.value)<1e-12);
 modeChecks++;
}
for(const area of ['atrium','lower','record-store'])for(const photo of [false,true])checkChristmas(area,photo);

// Switching back and forth must reuse sky geometry, materials and any maps.
const reachable=new Map(),combined={geometries:new Set(),materials:new Set()};
for(const mode of [...modes,'xmas']){
 apply(mode,'outdoor',true,false);const state=resources();reachable.set(mode,state);
 for(const kind of Object.keys(combined))for(const value of state[kind])combined[kind].add(value);
}
assert(combined.geometries.size<=2,'Atmosphere modes should need at most two shared sky geometries');
assert(combined.materials.size<=2,'Atmosphere modes should need at most two shared sky materials');
const baseline=reachable.get('xmas');
const buffers=[...baseline.arrays].map(array=>hash(new Uint8Array(array.buffer,array.byteOffset,array.byteLength)));
for(let cycle=0;cycle<24;cycle++){
 for(const mode of [...modes,'xmas']){
  apply(mode,cycle%2?'atrium':'outdoor',cycle%3===0,false);
  const current=resources();
  for(const [kind,expected] of Object.entries(reachable.get(mode))){
   assert.equal(current[kind].size,expected.size,'Mode changes allocated extra '+kind);
   for(const value of expected)assert(current[kind].has(value),'Mode changes replaced '+kind);
  }
 }
}
assert.deepEqual([...baseline.arrays].map(array=>hash(new Uint8Array(array.buffer,array.byteOffset,array.byteLength))),buffers,'Mode changes mutated sky geometry');
const restored=checkChristmas();
assert.equal(restored.material,christmas.material);assert.equal(restored.geometry,christmas.geometry);
assert.deepEqual(restored.uniforms,christmas.uniforms,'Christmas uniforms did not restore after all sky modes');
console.log(`Sky lighting passed: ${modeChecks} production light/atmosphere configurations, ${christmasChecks} exact preserved Christmas configurations, and 24 allocation-stable mode cycles.`);
