// Exercise the real lighting controller. Native rendering separately checks
// shader compilation, the transparent sun slots and the final composition.
import assert from 'node:assert/strict';
import {createHash} from 'node:crypto';
import * as T from '../dist/vendor/three.module.min.js';
import {createMallLighting} from '../dist/mall-lighting.mjs';

const scene=new T.Scene(),renderer={shadowMap:{needsUpdate:false}};
const apply=createMallLighting(scene,renderer);
const modes=['day','cloudy','sunset','night','xmas','retrowave'];
const ordinary=modes.slice(0,-1),materials=new Set();
const dome=scene.getObjectByName('Galleria sky'),geometry=dome.geometry;
const lights=[];scene.traverse(node=>{if(node.isLight)lights.push(node)});
assert.equal(lights.length,3,'Retrowave must reuse the three existing scene lights');
const values=value=>value?.toArray?.()??value;
const uniformState=material=>Object.fromEntries(Object.entries(material.uniforms).map(([key,uniform])=>[key,values(uniform.value)]));
const digest=array=>createHash('sha256').update(new Uint8Array(array.buffer,array.byteOffset,array.byteLength)).digest('hex');
function sky(){
 const found=[];scene.traverseVisible(node=>{if(node.isMesh)found.push(node)});
 assert.deepEqual(found,[dome],'Each mode must use the same single sky dome');
 assert.equal(dome.geometry,geometry,'Mode changes must reuse sky geometry');
 assert.equal(dome.castShadow,false,'The sky must not cast shadows onto the world');
 assert.equal(dome.frustumCulled,false,'The sky must stay available across the map');
 assert.deepEqual(dome.position.toArray(),[0,0,0]);
 const material=dome.material;materials.add(material);
 assert.equal(material.side,T.BackSide,'The sky is viewed from inside its sphere');
 assert.equal(material.depthWrite,false,'The sky must not mask buildings');
 assert.equal(material.depthTest,true,'Buildings must occlude the sky');
 for(const [key,uniform] of Object.entries(material.uniforms)){
  const data=values(uniform.value);
  assert((Array.isArray(data)?data:[data]).every(Number.isFinite),'Non-finite sky uniform: '+key);
 }
 return material;
}
function state(){
 return {
  uniforms:uniformState(sky()),renderOrder:dome.renderOrder,
  background:scene.background.getHex(),exposure:renderer.toneMappingExposure,
  fog:scene.fog.toJSON(),
  lights:lights.map(light=>({type:light.type,color:light.color.getHex(),intensity:light.intensity,
   ground:light.groundColor?.getHex(),position:light.position.toArray(),
   target:light.target?.position.toArray(),
   shadow:light.castShadow?{
    map:light.shadow.mapSize.toArray(),bias:light.shadow.bias,normalBias:light.shadow.normalBias,
    camera:light.shadow.camera.projectionMatrix.toArray()
   }:null}))
 };
}
function checkRetrowave(area,photo,natural){
 apply('retrowave',area,photo,natural);
 const material=sky();
 assert.equal(material.name,'Galleria retrowave sky','Retrowave must select its dedicated production shader');
 assert.equal(material.toneMapped,false,'The graphic sky should retain its authored colors');
 assert.equal(dome.renderOrder,-100,'The infinite sky must render behind the world');
 assert.deepEqual(material.uniforms.sunDirection.value.toArray(),[0,0,-1],'The huge sun must face due north with its center on the horizon');
 const radius=material.uniforms.sunRadius.value;
 assert(radius>=.44&&radius<=.49,'The enlarged sun must span roughly 50 to 56 degrees while staying half-set');
 assert(Math.tan(radius)/Math.tan(.34)>1.35,'The graphic sun must be visibly wider than its previous size');
 const middle=material.uniforms.midSky.value,horizon=material.uniforms.horizon.value;
 assert(middle.x>.5&&middle.x>middle.z,'The Retrowave middle sky must now favor pink over blue');
 assert(horizon.x>.8&&horizon.z>.55&&horizon.y<.25,'The low Retrowave sky must retain a bright saturated pink');
 assert.equal(material.uniforms.sunDirection.value.length(),1);
 assert(renderer.toneMappingExposure>0&&renderer.toneMappingExposure<2);
 const key=lights.find(light=>light.isDirectionalLight&&light.castShadow);
 const direction=key.position.clone().sub(key.target.position).normalize();
 assert.equal(direction.x,0,'The Retrowave key light should also come from north');
 assert(direction.y>0&&direction.z<0,'The key light must illuminate the world from above the northern horizon');
 if(natural)assert.equal(lights.find(light=>light.isDirectionalLight&&!light.castShadow).intensity,0);
 const fog=scene.fog,background=scene.background;
 renderer.shadowMap.needsUpdate=false;apply('retrowave',area,photo,natural);
 assert.equal(scene.fog,fog,'Identical Retrowave calls must not allocate fog');
 assert.equal(scene.background,background,'Identical Retrowave calls must not allocate a background');
 assert.equal(renderer.shadowMap.needsUpdate,false,'Identical Retrowave calls must not invalidate shadows');
 return material;
}

// Compare observable production outputs before and after Retrowave, including
// the legacy Christmas shader, lighting, interior rules, fog and exposure.
let roundTrips=0,retrowaveMaterial;
for(const mode of ordinary){
 const contexts=['outdoor','atrium','lower','record-store'].flatMap(area=>[false,true].map(photo=>[area,photo,false]));
 contexts.push(['outdoor',false,true]);
 for(const [area,photo,natural] of contexts){
  apply(mode,area,photo,natural);
  const material=sky(),before=state();
  const retro=checkRetrowave(area,photo,natural);
  retrowaveMaterial??=retro;
  assert.equal(retro,retrowaveMaterial,'All Retrowave contexts must share one sky material');
  assert.notEqual(retro,material,'Retrowave must preserve the ordinary sky materials');
  apply(mode,area,photo,natural);
  assert.equal(sky(),material,'The prior mode must restore its original sky material');
  assert.deepEqual(state(),before,mode+' did not restore exactly after Retrowave in '+area);
  roundTrips++;
 }
}

function resources(){
 const result={nodes:new Set(),geometries:new Set(),materials:new Set(),textures:new Set(),arrays:new Set()};
 scene.traverse(node=>{
  result.nodes.add(node);
  if(node.geometry){
   result.geometries.add(node.geometry);
   for(const attribute of [...Object.values(node.geometry.attributes),node.geometry.index].filter(Boolean))result.arrays.add(attribute.array);
  }
  for(const material of node.material?(Array.isArray(node.material)?node.material:[node.material]):[]){
   result.materials.add(material);
   for(const value of Object.values(material))if(value?.isTexture)result.textures.add(value);
   for(const entry of Object.values(material.uniforms||{}))if(entry.value?.isTexture)result.textures.add(entry.value);
  }
 });
 return result;
}
const reachable=new Map();
for(const mode of modes){apply(mode,'outdoor',true,false);sky();reachable.set(mode,resources())}
assert.equal(materials.size,3,'Six modes need only the established, natural and Retrowave materials');
assert.equal(reachable.get('retrowave').geometries.size,1,'All modes must share one sphere');
assert.equal(reachable.get('retrowave').textures.size,0,'The procedural Retrowave sky needs no texture allocations');
const arrays=[...reachable.get('retrowave').arrays],buffers=arrays.map(digest);
let disposals=0;geometry.addEventListener('dispose',()=>disposals++);
for(const material of materials)material.addEventListener('dispose',()=>disposals++);
for(let cycle=0;cycle<32;cycle++)for(const mode of modes){
 apply(mode,cycle%2?'atrium':'outdoor',cycle%3===0,cycle%5===0);
 const current=resources();
 for(const [kind,expected] of Object.entries(reachable.get(mode))){
  assert.equal(current[kind].size,expected.size,'Mode cycles allocated extra '+kind);
  for(const value of expected)assert(current[kind].has(value),'Mode cycles replaced '+kind);
 }
}
assert.equal(disposals,0,'Mode changes must retain shared resources instead of disposing and rebuilding them');
assert.deepEqual(arrays.map(digest),buffers,'Mode cycles must not mutate the shared sky buffers');
console.log(`Retrowave sky passed: ${roundTrips} exact existing-mode round trips, due-north half-set sun, safe shared geometry, and 32 allocation-stable six-mode cycles.`);
