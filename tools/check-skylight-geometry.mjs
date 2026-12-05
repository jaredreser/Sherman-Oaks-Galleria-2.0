// Check the supplied aerial silhouette against the actual production meshes.
// The independent trace below catches a return to the former diagonal oval.
import assert from 'node:assert/strict';
import * as T from '../dist/vendor/three.module.min.js';
import {world,grid,outer} from '../dist/plan.mjs';
import {roofPlan,roofSurfaceHeight} from '../dist/roof-walk.mjs';
import {skylightOutline,skylightTriangles} from '../dist/skylight-plan.mjs';

const reference=[[100,102],[133.92,102],[133.92,135.12],[168.9,135.12],
 [168.9,175.60],[206,175.60],[206,258.40],[169.96,286],[100,219.76]];
const area=poly=>Math.abs(poly.reduce((sum,p,i)=>{
 const q=poly[(i+1)%poly.length];return sum+p[0]*q[1]-q[0]*p[1];
},0)/2);
function inReference(x,z){
 let inside=false;
 for(let i=0,j=reference.length-1;i<reference.length;j=i++){
  const a=reference[j],b=reference[i],dx=b[0]-a[0],dz=b[1]-a[1];
  const t=Math.max(0,Math.min(1,((x-a[0])*dx+(z-a[1])*dz)/(dx*dx+dz*dz)));
  if(Math.hypot(x-a[0]-t*dx,z-a[1]-t*dz)<.0002)return true;
  if((a[1]>z)!==(b[1]>z)&&x<(b[0]-a[0])*(z-a[1])/(b[1]-a[1])+a[0])inside=!inside;
 }
 return inside;
}
assert.equal(skylightOutline.length,reference.length,'The aerial trace must have two right-angle shoulders and the pointed south end');
skylightOutline.forEach((p,i)=>p.forEach((value,k)=>assert(Math.abs(value-reference[i][k])<1e-7,'The traced aerial corner moved')));
assert.deepEqual(roofPlan.glassOutline,skylightOutline,'The roof opening and roof map must use that same traced silhouette');
assert.deepEqual(roofPlan.mainOutline,outer[2],'The original building perimeter must remain unchanged');
let plannedArea=0;
for(const face of skylightTriangles){
 const projected=face.map(p=>p.slice(0,2)),a=area(projected);
 assert(a>1e-8,'Every planned pane triangle must have a nonzero footprint');plannedArea+=a;
 for(const p of face){
  assert(inReference(p[0],p[1]),'A planned pane vertex leaves the traced opening');
  assert(p[2]>=roofPlan.levels.eave-1e-8&&p[2]<=roofPlan.levels.eave+1.800001,'The profile must remain a shallow roof');
 }
 const center=face[0].map((v,i)=>(v+face[1][i]+face[2][i])/3);
 assert(inReference(...center),'A planned pane crosses a stepped cutout');
}
assert(Math.abs(plannedArea-area(reference))<.001,'Planned panes must cover the aperture once without excess area');

function makeCanvas(){
 const canvas={width:0,height:0},noop=()=>{},gradient=()=>({addColorStop:noop});
 const state={canvas,createLinearGradient:gradient,createRadialGradient:gradient,
  createImageData:(width,height)=>({width,height,data:new Uint8ClampedArray(width*height*4)}),
  measureText:text=>({width:String(text).length*(parseFloat(String(state.font).match(/([\d.]+)px/)?.[1])||16)*.55,
   actualBoundingBoxAscent:73,actualBoundingBoxDescent:0})};
 const context=new Proxy(state,{get:(o,k)=>k in o?o[k]:noop,set:(o,k,v)=>(o[k]=v,true)});
 canvas.getContext=()=>context;return canvas;
}
globalThis.document={createElement:tag=>{assert.equal(tag,'canvas');return makeCanvas()}};
const {buildMall}=await import('../dist/architecture.mjs');
const scene=new T.Group(),model=buildMall(scene);
model.setModern(false);model.setFinish(false);scene.updateMatrixWorld(true);
const byMaterial=name=>{
 const result=[];scene.traverse(node=>{
  if(node.isMesh&&(Array.isArray(node.material)?node.material:[node.material]).some(m=>m.name===name))result.push(node);
 });return result;
};
const outerGlass=byMaterial('skylight outer face'),innerGlass=byMaterial('skylight'),solid=byMaterial('exterior roof surface');
assert(outerGlass.length&&innerGlass.length&&solid.length,'The complete roof needs glazing on both sides and a solid surround');
for(const mesh of [...outerGlass,...innerGlass])assert(!mesh.material.map,'The glazing should reuse plain materials without image textures');
let actualArea=0,actualTriangles=0;
const vertex=new T.Vector3();
for(const mesh of outerGlass){
 const positions=mesh.geometry.attributes.position,index=mesh.geometry.index,count=index?.count??positions.count;
 for(let i=0;i<count;i+=3){
  const face=[];
  for(let k=0;k<3;k++){
   vertex.fromBufferAttribute(positions,index?index.getX(i+k):i+k).applyMatrix4(mesh.matrixWorld);
   const p=grid([vertex.x,vertex.z]);face.push(p);
   assert(inReference(...p),'A rendered glass vertex spills into a solid stepped cutout');
  }
  const a=area(face);assert(a>1e-8,'Rendered glazing must not contain collapsed faces');actualArea+=a;actualTriangles++;
  assert(inReference(...[0,1].map(k=>(face[0][k]+face[1][k]+face[2][k])/3)),'A rendered pane fills a reentrant cutout');
 }
}
assert(Math.abs(actualArea-area(reference))<.025,'Rendered glazing must cover exactly the traced aperture');

const samples=[];
for(let x=86.37;x<=221;x+=3.9)for(let z=91.29;z<=298;z+=3.9)samples.push([x,z]);
// Independent spots in each width and on the solid side of each shoulder.
samples.push([128,109],[142,121],[158,150],[183,153],[196,192],[103,211],[106,240],[169.9,279],[195,277]);
const ray=new T.Raycaster();ray.near=0;ray.far=25;
let glassChecks=0,solidChecks=0;
for(const p of samples){
 const [x,z]=world(p),height=roofSurfaceHeight(...p);
 assert(Number.isFinite(height),'Every sample must remain on the existing roof footprint');
 ray.set(new T.Vector3(x,35,z),new T.Vector3(0,-1,0));
 const glassHit=ray.intersectObjects(outerGlass,false)[0],roofHit=ray.intersectObjects(solid,false)[0];
 if(inReference(...p)){
  assert(glassHit,'Visible glazing missing within the aerial outline at '+p);
  assert(Math.abs(glassHit.point.y-height)<.0001,'Visible glass and walking surface disagree at '+p);
  assert(!roofHit||roofHit.point.y<glassHit.point.y-.0001,'Opaque roof overlaps the glass at '+p);
  ray.set(new T.Vector3(x,14,z),new T.Vector3(0,1,0));
  assert(ray.intersectObjects(innerGlass,false).length,'The pane must also be visible from inside at '+p);glassChecks++;
 }else{
  assert(!glassHit,'Glass remains outside the stepped aerial footprint at '+p);
  assert(roofHit&&Math.abs(roofHit.point.y-height)<.0001,'Solid roof or sill is missing beside the glass at '+p);solidChecks++;
 }
}
console.log(`Stepped skylight geometry passed: ${actualTriangles} actual pane triangles, exact aerial footprint area, ${glassChecks} glass probes and ${solidChecks} surrounding-roof probes, with matched walking support and unchanged building perimeter.`);
