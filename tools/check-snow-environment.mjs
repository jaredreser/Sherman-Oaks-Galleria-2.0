// Exercise the real scene and material transitions without requiring WebGL.
// The Canvas2D adapter lets production builders create their normal textures;
// raycasts below inspect the actual roof triangles from inside and outside.
import assert from 'node:assert/strict';
import {createHash} from 'node:crypto';
import * as T from '../dist/vendor/three.module.min.js';

const canvases=[];
function makeCanvas(){
 const canvas={width:0,height:0},noop=()=>{},gradient=()=>({addColorStop:noop});
 const state={canvas,createLinearGradient:gradient,createRadialGradient:gradient,
  createImageData:(width,height)=>({width,height,data:new Uint8ClampedArray(width*height*4)}),
  measureText:text=>({width:String(text).length*(parseFloat(String(state.font).match(/([\d.]+)px/)?.[1])||16)*.55,
   actualBoundingBoxAscent:73,actualBoundingBoxDescent:0})};
 const context=new Proxy(state,{get:(object,key)=>key in object?object[key]:noop,set:(object,key,value)=>(object[key]=value,true)});
 canvas.getContext=type=>{assert.equal(type,'2d');return context};canvases.push(canvas);return canvas;
}
// Later shared landmarks load static images and create detached UI elements.
// Keep those browser adapters available while this test inspects real meshes.
class Element{
 constructor(tag){this.tagName=tag.toUpperCase();this.children=[];this.dataset={};this.attributes={};this.textContent='';this.hidden=false;this.className='';}
 append(...children){this.children.push(...children)}
 replaceChildren(...children){this.children=[...children]}
 setAttribute(name,value){this.attributes[name]=value}
}
globalThis.document={createElement:tag=>tag==='canvas'?makeCanvas():new Element(tag),
 createElementNS:()=>({addEventListener(){},removeEventListener(){}})};
const {buildMall}=await import('../dist/architecture.mjs');
const {world,heightAt,RISE}=await import('../dist/plan.mjs');
const {roofSurfaceHeight}=await import('../dist/roof-walk.mjs');
const {skylightTriangles}=await import('../dist/skylight-plan.mjs');
const {distantBuildings}=await import('../dist/distant-neighborhood.mjs');
const {regionalBounds}=await import('../dist/regional-roads-plan.mjs');
const parent=new T.Group(),model=buildMall(parent);
assert.equal(typeof model.setSnow,'function','The scene needs a distinct snow control');
const materialsOf=node=>node.material?(Array.isArray(node.material)?node.material:[node.material]):[];
function meshesWith(name){
 const result=[];parent.traverse(node=>{if(node.isMesh&&materialsOf(node).some(m=>m.name===name))result.push(node)});return result;
}
function material(name){
 const result=new Set(meshesWith(name).flatMap(materialsOf).filter(m=>m.name===name));
 assert.equal(result.size,1,'Expected one shared material: '+name);return [...result][0];
}
const glazing=material('skylight'),outerGlazing=material('skylight outer face');
const ground=material('planted strips'),ridges=[0,1,2].map(i=>material('distant ridgeline '+i));
const roof=material('exterior roof surface');
const snowCaps=meshesWith('exterior snow caps');
assert(snowCaps.length&&snowCaps.every(mesh=>!mesh.visible),'Exterior snow caps should start hidden');
const original=parent.getObjectByName('Original enclosed Galleria');
const neighborhood=parent.getObjectByName('Distant Valley neighborhood');
assert(original&&neighborhood,'Both the original mall and distant neighborhood must be present');
const snapshotMaterial=m=>({color:m.color.getHex(),opacity:m.opacity,transparent:m.transparent,
 depthWrite:m.depthWrite,side:m.side,roughness:m.roughness,metalness:m.metalness,map:m.map});
const channels=m=>{const hex=m.color.getHex();return [hex>>16&255,hex>>8&255,hex&255]};
function pale(m,label){
 const c=channels(m);assert(Math.min(...c)>=185&&Math.max(...c)-Math.min(...c)<=30,label+' should have a pale, nearly neutral snow color');
}
function snowyGlass(m,label){
 assert.equal(m.opacity,1,label+' must hide the sky completely');
 assert.equal(m.transparent,false,label+' must be opaque');
 assert.equal(m.depthWrite,true,label+' must write depth');pale(m,label);
}
// Every actual pane is covered, including the two stepped shoulders and the
// south point. Samples no longer assume a symmetric barrel-vault footprint.
const roofSamples=skylightTriangles.map(face=>[0,1].map(i=>(face[0][i]+face[1][i]+face[2][i])/3));
const knownWalkHeights=roofSamples.map(p=>roofSurfaceHeight(...p));
let paneChecks=0;
function checkClassicSnow(){
 snowyGlass(glazing,'Interior skylight');snowyGlass(outerGlazing,'Exterior skylight');
 assert(snowCaps.every(mesh=>mesh.visible),'Christmas should reveal the existing exterior snow caps');
 assert.equal(glazing.side,T.FrontSide);assert.equal(outerGlazing.side,T.BackSide);
 for(const [m,label] of [[ground,'Grass'],[roof,'Exterior roof'],...ridges.map((r,i)=>[r,'Ridge '+i])])pale(m,label);
 const inner=meshesWith('skylight'),outer=meshesWith('skylight outer face');
 for(const node of [...inner,...outer])assert(node.castShadow,'Snow-covered glazing should cast its solid roof shadow');
 parent.updateMatrixWorld(true);const ray=new T.Raycaster();ray.near=0;ray.far=30;
 for(const [i,p] of roofSamples.entries()){
  const [x,z]=world(p),h=knownWalkHeights[i];
  assert(Number.isFinite(h),'Every pane sample must have a walkable roof elevation');
  ray.set(new T.Vector3(x,3*RISE-1,z),new T.Vector3(0,1,0));
  assert(ray.intersectObjects(inner,false).length,'Snow pane missing when viewed from inside at '+p);
  ray.set(new T.Vector3(x,h+8,z),new T.Vector3(0,-1,0));
  assert(ray.intersectObjects(outer,false).length,'Snow pane missing when viewed from outside at '+p);
  for(const early of [true,false])assert.equal(heightAt(...p,h,0,early),h,'Snow must not alter the walkable skylight');
  paneChecks+=2;
 }
}

// Era changes normally recolor the interior glazing. They must not undo an
// active snow cover, and leaving Christmas must restore the selected finish.
for(const photo of [false,true]){
 model.setSnow(false);model.setModern(false);model.setFinish(photo);
 const watched=[glazing,outerGlazing,ground,roof,...ridges],before=watched.map(snapshotMaterial);
 model.setSnow(true);checkClassicSnow();
 model.setFinish(!photo);snowyGlass(glazing,'Skylight after era change');
 model.setFinish(photo);model.setSnow(false);
 assert(snowCaps.every(mesh=>!mesh.visible),'Exterior snow caps should disappear after Christmas');
 watched.forEach((m,i)=>assert.deepEqual(snapshotMaterial(m),before[i],'Normal finish was not restored: '+m.name));
}

// The first 2000s build happens lazily. Starting it while snow is active must
// cover its overhead glass but preserve the vertical elevator glazing.
model.setSnow(true);model.setModern(true);
const modern=parent.getObjectByName('2000s open-air Galleria');assert(modern?.visible);
const modernRoofGlass=material('2000s roof glazing');
const liftGlass=material('2000s canopy glass');
const modernRoofNames=['2000s roof finish','modern roof finish'];
const modernRoofName=modernRoofNames.find(name=>meshesWith(name).length);assert(modernRoofName,'The rebuilt roofs need a distinct finish');
const modernRoof=material(modernRoofName),liftNormal=snapshotMaterial(liftGlass);
snowyGlass(modernRoofGlass,'Modern overhead glazing');pale(modernRoof,'Modern roof');
assert(liftGlass.transparent&&liftGlass.opacity<1,'Snow must leave the elevator shaft glass transparent');
assert.equal(original.visible,false);
model.setSnow(false);
assert(modernRoofGlass.transparent&&modernRoofGlass.opacity<1,'The modern glass canopy must clear after Christmas');
const modernNormal=[modernRoofGlass,modernRoof].map(snapshotMaterial);
model.setSnow(true);assert.deepEqual(snapshotMaterial(liftGlass),liftNormal,'Vertical lift glazing changed with the weather');
model.setSnow(false);
[modernRoofGlass,modernRoof].forEach((m,i)=>assert.deepEqual(snapshotMaterial(m),modernNormal[i],'Modern roof finish was not restored'));

// The distant blocks add depth in every direction, without blocking any of
// the established regional road or river play area. They share three batches.
assert(distantBuildings.length>=40,'The neighborhood needs more than a handful of isolated blocks');
for(const sector of ['north','east','south','west'])assert(distantBuildings.some(b=>b.sector===sector),'Missing developed view toward '+sector);
const [rw,rn,re,rs]=regionalBounds;
for(const b of distantBuildings){
 const [w,n,e,s]=b.bounds;
 assert(e<rw||w>re||s<rn||n>rs,'Distant building intrudes into the existing playable region: '+b.id);
}
const skylineMeshes=[];neighborhood.traverse(node=>{if(node.isMesh)skylineMeshes.push(node)});
assert(skylineMeshes.length<=3,'Distant development should use at most three render batches');
for(const node of skylineMeshes){
 assert(node.isInstancedMesh,'Distant buildings should share repeated geometry');
 assert.equal(node.castShadow,false,'Distant buildings need no extra shadow rendering');
 for(const m of materialsOf(node))assert(!m.map,'The distant neighborhood should add no image textures');
}
const distantRoof=material('Distant neighborhood roofs and ground'),distantNormal=snapshotMaterial(distantRoof);
model.setSnow(true);pale(distantRoof,'Distant roof caps');
model.setSnow(false);assert.deepEqual(snapshotMaterial(distantRoof),distantNormal,'Distant rooftops failed to restore');

// Prime lazy holiday decorations once, then require stable resources through
// repeated weather changes and both era families. Material values may change;
// geometry, textures, instance buffers and their contents must remain shared.
model.setModern(false);model.setChristmas(true);model.setChristmas(false);model.setSnow(false);
function resources(){
 const sets={nodes:new Set(),geometries:new Set(),materials:new Set(),textures:new Set(),attributes:new Set(),arrays:new Set(),buffers:new Set()};
 const addAttribute=attribute=>{
  if(!attribute)return;sets.attributes.add(attribute);const array=attribute.array||attribute.data?.array;
  assert(array&&ArrayBuffer.isView(array),'Geometry attribute has no typed buffer');sets.arrays.add(array);sets.buffers.add(array.buffer);
 };
 parent.traverse(node=>{
  sets.nodes.add(node);
  if(node.geometry){sets.geometries.add(node.geometry);Object.values(node.geometry.attributes).forEach(addAttribute);addAttribute(node.geometry.index)}
  addAttribute(node.instanceMatrix);addAttribute(node.instanceColor);
  for(const m of materialsOf(node)){
   sets.materials.add(m);for(const value of Object.values(m))if(value?.isTexture)sets.textures.add(value);
  }
 });
 return sets;
}
// The brick and polished-stone eras intentionally use different existing
// floor maps. Record both reachable texture sets before cycling the weather.
model.setFinish(false);const earlyResources=resources();
model.setFinish(true);const initial=resources(),canvasCount=canvases.length;
function sameResources(actual,expected){
 for(const name of Object.keys(expected)){
  assert.equal(actual[name].size,expected[name].size,'Snow changes allocated extra '+name);
  for(const value of expected[name])assert(actual[name].has(value),'Snow changes replaced '+name);
 }
}
const bufferHash=sets=>{
 const hash=createHash('sha256');for(const array of sets.arrays)hash.update(new Uint8Array(array.buffer,array.byteOffset,array.byteLength));return hash.digest('hex');
};
const originalHash=bufferHash(initial);
for(let i=0;i<20;i++){
 model.setSnow(true);model.setFinish(i%2===0);model.setModern(i%3===0);
 assert.equal(neighborhood.visible,true,'Distant development should remain available in every mall era');
 model.setSnow(false);model.setChristmas(i%2===0);model.setChristmas(false);
 sameResources(resources(),i%2===0?initial:earlyResources);
}
model.setFinish(true);
const final=resources();
sameResources(final,initial);
assert.equal(canvases.length,canvasCount,'Snow changes allocated extra canvases');
assert.equal(bufferHash(final),originalHash,'Snow changed geometry or instance buffers');
model.setSnow(false);model.setModern(false);model.setFinish(true);
console.log(`Snow environment passed: ${paneChecks} interior/exterior pane checks, restored 1980s/1990s glazing, lazy 2000s snow with clear elevator glass, ${distantBuildings.length} distant buildings in ${skylineMeshes.length} batches, and 20 allocation-stable weather/era cycles.`);
