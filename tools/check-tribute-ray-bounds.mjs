// Compare actual nearby-story visibility with the production geometry's bounds
// enabled and disabled. Count triangle work, without asserting GPU/FPS gains.
import assert from 'node:assert/strict';
import {readFile,writeFile} from 'node:fs/promises';
import {createHash} from 'node:crypto';
import * as T from '../dist/vendor/three.module.min.js';
import {buildMall} from '../dist/architecture.mjs';
import {createMotorcars} from '../dist/motorcars.mjs';
import {world} from '../dist/plan.mjs';
import {valleyTributes} from '../dist/valley-tributes.mjs';
import {createEncinoOak} from '../dist/encino-oak.mjs';
import {baselinePicker} from './tribute-visibility-baseline.mjs';

const noop=()=>{},gradient=()=>({addColorStop:noop});
globalThis.document={createElement(tag){
 assert.equal(tag,'canvas');const canvas={width:2,height:2};
 const context=new Proxy({canvas,createLinearGradient:gradient,createRadialGradient:gradient,
  measureText:s=>({width:s.length*16,actualBoundingBoxAscent:73,actualBoundingBoxDescent:0}),
  createImageData:(w,h)=>({data:new Uint8ClampedArray(w*h*4),width:w,height:h})},
  {get:(target,key)=>key in target?target[key]:noop});
 canvas.getContext=()=>context;return canvas;
},createElementNS:()=>({addEventListener:noop,removeEventListener:noop})};
const scene=new T.Scene(),neighborhood=new T.Group();scene.add(neighborhood);
const mall=buildMall(neighborhood),oak=createEncinoOak(scene);createMotorcars(scene);
// Keep this construction-bounds comparison independent of the newer cache and
// short-range broad phase, which have their own baseline-equivalence tests.
const find=baselinePicker(scene.getObjectByName('Shared neighborhood and parking'));
const camera=new T.PerspectiveCamera(69,390/844,.14,2250),up=new T.Vector3(0,1,0);
const geometries=new Set();scene.traverse(o=>{if(o.isMesh&&o.geometry)geometries.add(o.geometry)});
const bounds=new Map([...geometries].filter(g=>g.boundingBox).map(g=>[g,g.boundingBox]));
assert(bounds.size>100,'Static batches receive local bounds during construction');
const geometryDigest=()=>{
 const hash=createHash('sha256');
 for(const g of geometries){
  for(const name of Object.keys(g.attributes).sort()){
   const array=g.attributes[name].array;hash.update(name);hash.update(new Uint8Array(array.buffer,array.byteOffset,array.byteLength));
  }
  if(g.index){const a=g.index.array;hash.update(new Uint8Array(a.buffer,a.byteOffset,a.byteLength))}
 }
 return hash.digest('hex');
};
const geometryBefore=geometryDigest();
let triangleTests=0;
const intersectTriangle=T.Ray.prototype.intersectTriangle;
T.Ray.prototype.intersectTriangle=function(...args){triangleTests++;return intersectTriangle.apply(this,args)};
function measure(enabled){
 for(const [g,box] of bounds)g.boundingBox=enabled?box:null;
 triangleTests=0;const observations=[];
 for(const era of ['brick','photo','modern']){
  mall.setFinish(era!=='brick');mall.setModern(era==='modern');oak.setEra(era);scene.updateMatrixWorld(true);
  for(const t of valleyTributes){
   if(!t.eras.includes(era))continue;
   const [x,z]=world(t.p),aim=new T.Vector3(...t.aim).applyAxisAngle(up,t.yaw).add(new T.Vector3(x,t.y,z));
   const pool=t.id==='liberace';
   for(const distance of pool?[14,28]:[2.1,4]){
    const front=new T.Vector3(Math.sin(t.yaw),0,Math.cos(t.yaw));
    camera.position.copy(aim).addScaledVector(front,pool?distance*.45:distance);
    camera.position.y=pool?distance:t.y+1.62;camera.lookAt(aim);camera.updateMatrixWorld();
    const player=camera.position.clone();if(!pool)player.y=t.y;
    const start=triangleTests,seen=find(camera,era,player,scene,null);
    assert.equal(seen?.id,t.id,era+' '+t.id+' stays discoverable');
    observations.push({era,id:t.id,distance,seen:seen.id,triangleTests:triangleTests-start});
    camera.rotateY(Math.PI);camera.updateMatrixWorld();
    assert.equal(find(camera,era,player,scene,null),null,'Facing away retains hidden prompt');
   }
  }
 }
 return {observations,triangleTests};
}
let withoutBounds,withBounds;
try{withoutBounds=measure(false);withBounds=measure(true)}finally{T.Ray.prototype.intersectTriangle=intersectTriangle;for(const [g,box] of bounds)g.boundingBox=box}
assert.deepEqual(withBounds.observations.map(({triangleTests,...r})=>r),withoutBounds.observations.map(({triangleTests,...r})=>r));
assert(withBounds.triangleTests<withoutBounds.triangleTests*.9,'Bounds eliminate at least 10% of tested triangles');
assert.equal(geometryDigest(),geometryBefore,'Bounds do not modify any vertex, normal, UV, color or index bytes');
const architecture=await readFile(new URL('../dist/architecture.mjs',import.meta.url));
const receipt={status:'PASS',observations:withBounds.observations.length,awayChecks:withBounds.observations.length*2,
 boundedGeometries:bounds.size,totalGeometries:geometries.size,geometrySha256:geometryBefore,
 architectureSha256:createHash('sha256').update(architecture).digest('hex'),
 withoutBounds:withoutBounds.triangleTests,withBounds:withBounds.triangleTests,
 reduction:1-withBounds.triangleTests/withoutBounds.triangleTests,
 cases:withBounds.observations,limitations:['Same production scene compared with its bounds disabled and enabled; triangle counts are not GPU frame rates.']};
if(process.argv[2])await writeFile(process.argv[2],JSON.stringify(receipt,null,2)+'\n');
console.log(JSON.stringify(receipt,null,2));
