// Use the production roof and prop triangles to verify the relocated T-1000.
// The canvas adapter only supplies static texture inputs; no WebGL is required.
import assert from 'node:assert/strict';
import * as T from '../dist/vendor/three.module.min.js';
import {world,grid,RISE,heightAt,inside,outer,places} from '../dist/plan.mjs';
import {roofPlan,roofSurfaceHeight,roofWalkHeight} from '../dist/roof-walk.mjs';
import {liquidMetalLocation,reflectionStops} from '../dist/film-reflections.mjs';

function makeCanvas(){
 const canvas={width:0,height:0},noop=()=>{},gradient=()=>({addColorStop:noop});
 const state={canvas,createLinearGradient:gradient,createRadialGradient:gradient,
  createImageData:(width,height)=>({width,height,data:new Uint8ClampedArray(width*height*4)}),
  measureText:text=>({width:String(text).length*(parseFloat(String(state.font).match(/([\d.]+)px/)?.[1])||16)*.55,
   actualBoundingBoxAscent:73,actualBoundingBoxDescent:0})};
 const context=new Proxy(state,{get:(o,k)=>k in o?o[k]:noop,set:(o,k,v)=>(o[k]=v,true)});
 canvas.getContext=()=>context;return canvas;
}
globalThis.document={createElement:tag=>{assert.equal(tag,'canvas');return makeCanvas()},
 createElementNS:(_namespace,tag)=>{assert.equal(tag,'img');return {addEventListener(){},removeEventListener(){}}}};
const {buildMall}=await import('../dist/architecture.mjs');
const parent=new T.Group(),model=buildMall(parent);
const materialNames=node=>(Array.isArray(node.material)?node.material:[node.material]).filter(Boolean).map(m=>m.name);
const isLiquid=node=>node.isMesh&&materialNames(node).some(name=>name.startsWith('T-1000 '));
const liquid=[],roof=[];
parent.traverse(node=>{
 if(isLiquid(node))liquid.push(node);
 if(node.isMesh&&materialNames(node).includes('exterior roof surface'))roof.push(node);
});
assert(liquid.length,'The actual liquid-metal prop must exist');
assert(roof.length,'The actual opaque roof must exist');
for(const mesh of roof)assert(!mesh.material.transparent&&mesh.material.opacity===1,'The supporting roof must be opaque');
model.setFinish(true);model.setModern(false);parent.updateMatrixWorld(true);

const stop=reflectionStops.find(s=>s.id==='liquid-metal');
assert.equal(stop.finish,undefined);assert.deepEqual(liquidMetalLocation.eras,['brick','photo']);assert.equal(stop.height,roofPlan.levels.main);
assert.equal(stop.height,liquidMetalLocation.height);assert.deepEqual(stop.target,liquidMetalLocation.p);
assert(!inside(...liquidMetalLocation.p,roofPlan.glassOutline),'The prop anchor must be outside the skylight');
assert.equal(roofSurfaceHeight(...liquidMetalLocation.p),roofPlan.levels.main);
assert.equal(heightAt(...stop.p,stop.height,0,false),stop.height,'The nearby view must stand on the roof');

// Every real vertex stays on flat roof, outside the complete glass aperture.
const bounds=new T.Box3(),vertex=new T.Vector3(),samples=[];
let vertices=0;
for(const mesh of liquid){
 const attribute=mesh.geometry.attributes.position;
 for(let i=0;i<attribute.count;i++){
  vertex.fromBufferAttribute(attribute,i).applyMatrix4(mesh.matrixWorld);bounds.expandByPoint(vertex);
  const p=grid([vertex.x,vertex.z]);
  assert(!inside(...p,roofPlan.glassOutline),'A liquid-metal vertex hangs over the glass');
  assert.equal(roofSurfaceHeight(...p),roofPlan.levels.main,'A liquid-metal vertex lacks flat solid roof');
  assert(vertex.y>=roofPlan.levels.main-.01,'The prop sinks into the roof');
  if(i%97===0)samples.push(vertex.clone());vertices++;
 }
}
const ray=new T.Raycaster();ray.near=.0001;
let supportChecks=0;
for(const point of samples){
 ray.set(new T.Vector3(point.x,roofPlan.levels.main+1,point.z),new T.Vector3(0,-1,0));ray.far=1.2;
 const support=ray.intersectObjects(roof,false)[0];
 assert(support&&Math.abs(support.point.y-roofPlan.levels.main)<.001,'Actual roof triangles must support every sampled part of the prop');
 supportChecks++;
}

// A bounding box is more conservative than the actual head and puddle. All
// nine top samples must be hidden by real roof triangles from every test eye.
const targets=[];
for(const fx of [0,.5,1])for(const fz of [0,.5,1])targets.push(new T.Vector3(
 bounds.min.x+(bounds.max.x-bounds.min.x)*fx,bounds.max.y,
 bounds.min.z+(bounds.max.z-bounds.min.z)*fz
));
const eyes=[];
for(const floor of [0,RISE,2*RISE])for(let x=12;x<282;x+=12)for(let z=66;z<427;z+=12){
 if(!inside(x,z,outer[Math.round(floor/RISE)]))continue;
 const h=heightAt(x,z,floor,0,false);
 if(typeof h!=='number'||Math.abs(h-floor)>.02)continue;
 const [wx,wz]=world([x,z]);eyes.push(new T.Vector3(wx,h+1.64,wz));
}
for(const view of places.filter(p=>!p.outdoor&&p.level>=0&&p.level<=2)){
 const [x,z]=world(view.p);eyes.push(new T.Vector3(x,(view.height??view.level*RISE)+1.64,z));
}
let blockedViews=0;
for(const eye of eyes)for(const target of targets){
 const direction=target.clone().sub(eye);ray.far=direction.length()-.001;ray.set(eye,direction.normalize());
 assert(ray.intersectObjects(roof,false).length,
  `The T-1000 can peek into the interior from ${JSON.stringify(grid([eye.x,eye.z]))} at eye height ${eye.y}`);
 blockedViews++;
}

// The flat-side approach is still reachable by walking across the existing
// glazing sill. No platform or new barrier is required around the discovery.
let routes=0;
const approach=[[170,222],[218,222],[218,stop.p[1]],stop.p];
for(const reverse of [false,true]){
 const path=reverse?approach.slice().reverse():approach;
 let previous=roofSurfaceHeight(...path[0]);
 for(let segment=1;segment<path.length;segment++){
  const a=path[segment-1],b=path[segment],steps=Math.ceil(Math.hypot(b[0]-a[0],b[1]-a[1])/.18);
  for(let i=1;i<=steps;i++){
   const p=a.map((v,k)=>v+(b[k]-v)*i/steps),next=roofWalkHeight(...p,previous);
   assert(Number.isFinite(next)&&Math.abs(next-previous)<.245,'The skylight-to-roof approach must remain walkable');previous=next;
  }
 }
 routes++;
}
const [cameraX,cameraZ]=world(stop.p),eye=new T.Vector3(cameraX,stop.height+1.64,cameraZ);
const target=bounds.getCenter(new T.Vector3()),direction=target.clone().sub(eye);
ray.far=direction.length()+1;ray.set(eye,direction.normalize());
assert(ray.intersectObjects(liquid,false).length,'The relocated prop must be visible from its nearby rooftop view');
assert(!ray.intersectObjects(roof,false).some(hit=>hit.distance<direction.length()),'Opaque roof must not obstruct the rooftop view');

function visibleLiquid(){let count=0;parent.traverseVisible(node=>{if(isLiquid(node))count++});return count}
assert(visibleLiquid()>0,'The discovery must be visible in the 1990s');
model.setFinish(false);assert(visibleLiquid()>0,'The discovery must also be visible in the 1980s');
model.setFinish(true);model.setModern(true);assert.equal(visibleLiquid(),0,'The discovery must remain absent in the 2000s');
model.setModern(false);assert(visibleLiquid()>0,'The discovery must return with the enclosed 1990s mall');
console.log(`Roof T-1000 passed: ${vertices} actual vertices on solid roof, ${supportChecks} support rays, ${blockedViews} blocked interior sightlines from ${eyes.length} positions, ${routes} walking routes, a clear rooftop view, and both classic eras.`);
