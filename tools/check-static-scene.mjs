// Actual production scenes, with Canvas drawing stubbed only for artwork.
// Optional DIST makes the same audit runnable against a frozen prior release.
// Run with --expose-gc to include isolated JavaScript heap measurements.
import assert from 'node:assert/strict';
import {createHash} from 'node:crypto';
import {readFileSync,existsSync} from 'node:fs';
import {resolve} from 'node:path';
import {fileURLToPath,pathToFileURL} from 'node:url';

const dist=resolve(process.argv[2]||fileURLToPath(new URL('../dist',import.meta.url)));
const mod=name=>import(pathToFileURL(resolve(dist,name)).href);
const T=await mod('vendor/three.module.min.js');
const optimized=existsSync(resolve(dist,'static-transform.mjs'));
const sourceFiles=['architecture.mjs','film-kit.mjs','modern-galleria.mjs','modern-holiday-court.mjs','static-transform.mjs','geometry-index.mjs','geometry-buffers.mjs','walk.mjs'];
const sourceSnapshot=()=>Object.fromEntries(sourceFiles.filter(name=>existsSync(resolve(dist,name))).map(name=>[name,createHash('sha256').update(readFileSync(resolve(dist,name))).digest('hex')]));
const sourceHashes=sourceSnapshot(),walkSource=readFileSync(resolve(dist,'walk.mjs'),'utf8');
if(optimized){
 assert.match(walkSource,/scene=new T\.Scene\(\);scene\.matrixAutoUpdate=false;/,'Production scene root retains its fixed identity transform');
 assert.match(walkSource,/modernWorld=new T\.Group\(\);modernWorld\.name='Galleria and modern neighborhood';modernWorld\.matrixAutoUpdate=false;/,'Production world container retains its fixed identity transform');
}
const noop=()=>{},gradient=()=>({addColorStop:noop});
globalThis.document={createElement(tag){
 if(tag!=='canvas')return {children:[],append:noop,replaceChildren:noop,setAttribute:noop,addEventListener:noop};
 const canvas={width:2,height:2},state={canvas,createLinearGradient:gradient,createRadialGradient:gradient,
  measureText:s=>({width:String(s).length*16,actualBoundingBoxAscent:73,actualBoundingBoxDescent:0}),
  createImageData:(w,h)=>({data:new Uint8ClampedArray(w*h*4),width:w,height:h})};
 canvas.getContext=()=>new Proxy(state,{get:(target,key)=>key in target?target[key]:noop});return canvas;
},createElementNS:()=>({addEventListener:noop,removeEventListener:noop})};

// Observe consumed construction arrays without retaining them or changing
// their lifetimes. Numbers count actual array slots, not inferred heap bytes.
const releasedArrays=new WeakSet();let releasedNumbers=0,releasedArrayCount=0;
let drainedNumbers=0,restoreDrain=()=>{};
if(existsSync(resolve(dist,'geometry-buffers.mjs'))){
 const {Float32Builder}=await mod('geometry-buffers.mjs'),drain=Float32Builder.prototype.drain;
 Float32Builder.prototype.drain=function(){
  const count=this.length,result=drain.call(this);drainedNumbers+=count;
  assert.equal(this.chunks.length,0);assert.equal(this.tail,null);return result;
 };
 restoreDrain=()=>{Float32Builder.prototype.drain=drain};
}
function observeBatch(value){
 if(!value||typeof value!=='object')return;
 if(value.batch instanceof Map)for(const batch of value.batch.values())observeBatch(batch);
 for(const key of ['p','n','uv','colors','c','indices']){
  const array=value[key];
  if(!Array.isArray(array)||releasedArrays.has(array)||array.length&&typeof array[0]!=='number')continue;
  releasedArrays.add(array);releasedArrayCount++;releasedNumbers+=array.length;
 }
}
const clear=Map.prototype.clear;
const remove=Map.prototype.delete;
Map.prototype.clear=function(){for(const value of this.values())observeBatch(value);return clear.call(this)};
Map.prototype.delete=function(key){observeBatch(this.get(key));return remove.call(this,key)};
const [{buildMall},{createMotorcars},{createExecutiveLift},{worldDamage},{fleetHomes}]=await Promise.all([
 mod('architecture.mjs'),mod('motorcars.mjs'),mod('valley-executive.mjs'),mod('world-damage.mjs'),mod('driving.mjs')
]);
const scene=new T.Scene(),neighborhood=new T.Group();scene.add(neighborhood);
if(optimized){scene.updateMatrix();scene.matrixAutoUpdate=false;neighborhood.updateMatrix();neighborhood.matrixAutoUpdate=false}
const model=buildMall(neighborhood),motors=createMotorcars(scene),executiveLift=createExecutiveLift(neighborhood);
model.setFinish(false);model.setModern(false);model.setHayvenhurstRevealed(false);
const digest=()=>createHash('sha256');
const bytes=a=>Buffer.from(a.buffer,a.byteOffset,a.byteLength);
function snapshot(){
 const geometry=digest(),appearance=digest(),transforms=digest();let nodes=0,meshes=0,triangles=0,cached=0;
 scene.traverse(node=>{
  nodes++;if(!node.matrixAutoUpdate)cached++;
  transforms.update(JSON.stringify([node.type,node.name,node.visible,node.matrixWorld.elements]));
  if(!node.isMesh)return;meshes++;
  const g=node.geometry,index=g.index;
  triangles+=(index?.count??g.attributes.position.count)/3*(node.isInstancedMesh?node.count:1);
  for(const [key,attribute] of Object.entries(g.attributes))geometry.update(key).update(bytes(attribute.array));
  if(index)geometry.update(bytes(index.array));
  if(node.instanceMatrix)geometry.update(bytes(node.instanceMatrix.array));
  if(node.instanceColor)geometry.update(bytes(node.instanceColor.array));
  for(const material of [].concat(node.material))appearance.update(JSON.stringify({
   type:material.type,name:material.name,color:material.color?.toArray(),emissive:material.emissive?.toArray(),
   roughness:material.roughness,metalness:material.metalness,opacity:material.opacity,
   transparent:material.transparent,side:material.side,depthWrite:material.depthWrite,
   map:material.map?.name,cast:node.castShadow,receive:node.receiveShadow
  }));
 });
 return {nodes,meshes,triangles,cached,geometry:geometry.digest('hex'),appearance:appearance.digest('hex'),transforms:transforms.digest('hex')};
}
let matrixComparisons=0;
function verifyMatrices(label){
 scene.updateMatrixWorld();
 const nodes=[],expected=[];scene.traverse(node=>{nodes.push(node);expected.push(node.matrixWorld.elements.slice())});
 const flags=nodes.map(node=>node.matrixAutoUpdate);
 // The reference path is Three's ordinary automatic local/world propagation,
 // at the exact same production state, including all animated descendants.
 nodes.forEach(node=>{node.matrixAutoUpdate=true});scene.updateMatrixWorld();
 nodes.forEach((node,index)=>{
  assert.deepEqual(node.matrixWorld.elements,expected[index],label+' '+node.name+' world matrix');
  node.matrixAutoUpdate=flags[index];matrixComparisons++;
 });
 scene.updateMatrixWorld();
}
const phases=[];
function capture(label){
 verifyMatrices(label);globalThis.gc?.();
 phases.push({label,...snapshot(),heapUsed:globalThis.gc?process.memoryUsage().heapUsed:null,
  releasedArrayCount,releasedNumbers,drainedNumbers});
}
capture('1980s initial');
const initial=snapshot();
let matrixCalls=0;const update=T.Object3D.prototype.updateMatrix;
T.Object3D.prototype.updateMatrix=function(){matrixCalls++;return update.call(this)};
const matrixStart=performance.now();for(let i=0;i<1000;i++)scene.updateMatrixWorld();
const matrixMilliseconds=performance.now()-matrixStart;T.Object3D.prototype.updateMatrix=update;
const dynamicCases=[];
function dynamic(label,act){const before=snapshot().transforms;act();verifyMatrices(label);assert.notEqual(snapshot().transforms,before,label+' must visibly move');dynamicCases.push(label)}
dynamic('glass lift',()=>model.moveCabin(3.2));
dynamic('express lift',()=>executiveLift.setHeight(24));
model.windowBooth.pop();dynamic('fries bounce',()=>model.windowBooth.advance(.18));
dynamic('arcade motion seat',()=>model.refreshScreens(5));
const airwolf=fleetHomes.findIndex(car=>car.profile==='Airwolf');
assert(airwolf>=0);motors.setDriver(airwolf);dynamic('Airwolf rotors',()=>motors.advance(.08));
const delorean=fleetHomes.findIndex(car=>car.profile==='DeLorean');
dynamic('DeLorean flight and body',()=>motors.setPlayer(260,300,9,.8,.2,delorean,false,1,.12));
model.setFinish(true);capture('1990s');
model.setChristmas(true);model.setSnow(true);capture('1990s Christmas');
model.setChristmas(false);model.setSnow(false);model.setModern(true);capture('2000s');
model.setChristmas(true);model.setSnow(true);capture('2000s Christmas');
model.setHayvenhurstRevealed(true);capture('mailbox reveal');
worldDamage.setEra('modern');worldDamage.bindScene(neighborhood);
worldDamage.carveSegment({x:280,z:310,y:0,yaw:0},{x:280,z:318,y:0,yaw:0},{halfLength:6.55,halfWidth:1.65,height:3.9});
capture('world damage binding');
const retained=snapshot();
model.setChristmas(false);model.setSnow(false);model.setModern(false);model.setFinish(false);
model.setFinish(true);model.setModern(true);model.setChristmas(true);model.setSnow(true);worldDamage.bindScene(neighborhood);
capture('repeat era and holiday');
assert.equal(phases.at(-1).geometry,retained.geometry,'Repeated modes do not rebuild geometry or instanced data');
assert.equal(phases.at(-1).nodes,retained.nodes,'Repeated modes do not accumulate scene nodes');
assert.equal(phases.at(-1).releasedNumbers,phases.at(-2).releasedNumbers,'No consumed geometry batches are recreated on repeated modes');
assert.equal(phases.at(-1).drainedNumbers,phases.at(-2).drainedNumbers,'No consumed typed chunks are recreated on repeated modes');
assert.equal(initial.triangles,phases[0].triangles);
if(optimized){
 assert(initial.cached>2000,'Known static batches should avoid repeat composition');
 assert(matrixCalls<500000,'Fewer than 500 local recompositions per camera redraw');
 assert(releasedNumbers+drainedNumbers>20000000,'Consumed numeric construction arrays and typed chunks should be released');
}
Map.prototype.clear=clear;
Map.prototype.delete=remove;
restoreDrain();
assert.deepEqual(sourceSnapshot(),sourceHashes,'Production source stayed unchanged during the audit');
console.log(JSON.stringify({status:'PASS',optimized,sourceHashes,rootInitialization:{sceneMatrixAutoUpdate:!optimized,worldMatrixAutoUpdate:!optimized},phases,dynamicCases,matrixComparisons,
 matrixBenchmark:{frames:1000,matrixCalls,matrixMilliseconds,description:'Isolated CPU matrix update workload; not browser GPU or FPS.'}},null,2));
