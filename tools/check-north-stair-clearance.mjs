// Regression for the Level 2 balcony edge and planter cutting through the
// lower treads of the north stair. Verify real triangles and walking support.
import assert from 'node:assert/strict';
import * as T from '../dist/vendor/three.module.min.js';
import {world,RISE,SCALE,flights,flightPoint,treadHeight,heightAt} from '../dist/plan.mjs';

function makeCanvas(){
 const canvas={width:0,height:0},noop=()=>{},gradient=()=>({addColorStop:noop});
 const state={canvas,createLinearGradient:gradient,createRadialGradient:gradient,
  createImageData:(w,h)=>({width:w,height:h,data:new Uint8ClampedArray(w*h*4)}),
  measureText:text=>({width:String(text).length*(parseFloat(String(state.font).match(/([\d.]+)px/)?.[1])||16)*.55,
   actualBoundingBoxAscent:73,actualBoundingBoxDescent:0})};
 const context=new Proxy(state,{get:(o,k)=>k in o?o[k]:noop,set:(o,k,v)=>(o[k]=v,true)});
 canvas.getContext=()=>context;return canvas;
}
globalThis.document={
 createElement:tag=>{assert.equal(tag,'canvas');return makeCanvas()},
 createElementNS:(_namespace,tag)=>{assert.equal(tag,'img');return {addEventListener(){},removeEventListener(){}}}
};
const {buildMall}=await import('../dist/architecture.mjs');
const parent=new T.Group(),model=buildMall(parent);
const enclosed=parent.getObjectByName('Original enclosed Galleria'),ray=new T.Raycaster();
ray.near=.002;
// Keep the real production triangles, but omit distant geometry from repeated
// ray tests. Conservative triangle bounds retain faces crossing this court.
const courtBounds=new T.Box3();
for(const flight of flights)for(const r of [Math.min(flight.start,flight.end),Math.max(flight.start,flight.end)+8])for(const side of [-flight.halfWidth,flight.halfWidth]){
 const [x,z]=world(flightPoint(flight,r,side));courtBounds.expandByPoint(new T.Vector3(x,0,z));courtBounds.expandByPoint(new T.Vector3(x,2*RISE+2,z));
}
courtBounds.expandByScalar(.05);
const subsetCache=new Map();
function nearCourt(node){
 if(subsetCache.has(node))return subsetCache.get(node);
 if(node.isInstancedMesh)return node;
 const geometry=node.geometry,p=geometry.attributes.position,index=geometry.index,vertices=[];
 const count=index?index.count:p.count,v=[new T.Vector3(),new T.Vector3(),new T.Vector3()],bounds=new T.Box3();
 for(let i=0;i<count;i+=3){
  bounds.makeEmpty();
  for(let j=0;j<3;j++){v[j].fromBufferAttribute(p,index?index.getX(i+j):i+j).applyMatrix4(node.matrixWorld);bounds.expandByPoint(v[j])}
  if(!bounds.intersectsBox(courtBounds))continue;
  for(const point of v)vertices.push(point.x,point.y,point.z);
 }
 const subset=vertices.length?new T.Mesh(new T.BufferGeometry().setAttribute('position',new T.Float32BufferAttribute(vertices,3)),node.material):null;
 subset?.updateMatrixWorld();subsetCache.set(node,subset);return subset;
}
let geometryRays=0,approachRays=0,walkSamples=0,walkRoutes=0;
for(const photo of [false,true]){
 model.setFinish(photo);parent.updateMatrixWorld(true);
 const meshes=[];enclosed.traverseVisible(node=>{if(node.isMesh){const mesh=nearCourt(node);if(mesh)meshes.push(mesh)}});
 for(const [index,flight] of flights.entries()){
  const inner=flight.halfWidth-.24/SCALE;
  for(let step=0;step<flight.steps;step++){
   const along=flight.start+(flight.end-flight.start)*(step+.5)/flight.steps;
   const height=treadHeight(flight,step);
   // Cross the usable stair width above each tread. Side guards are outside
   // this corridor; an ordinary balcony guard through it is a real blockage.
   for(const above of [.10,.42,.78,1.2,1.75])for(const reverse of [false,true]){
    const ends=[-inner,inner].map(side=>{
     const [x,z]=world(flightPoint(flight,along,side));return new T.Vector3(x,height+above,z);
    });
    if(reverse)ends.reverse();
    const direction=ends[1].clone().sub(ends[0]);ray.far=direction.length();ray.set(ends[0],direction.normalize());
    const hit=ray.intersectObjects(meshes,false)[0];
    assert(!hit,`${photo?'1990s':'1980s'} north flight ${index}, tread ${step+1}, +${above}m intersects ${hit?.object.material.name}`);
    geometryRays++;
   }
  }
  const outside=Math.max(flight.start,flight.end),floor=flight.start===outside?flight.base:flight.base+RISE/2;
  // Rail segments terminate beside the landing, never across the stair mouth
  // or its eight-grid approach. Check beyond the first tread as well.
  for(const beyond of [.15,1,2,3,4,5,6,7,7.85])for(const above of [.10,.42,.78,1.2,1.75])for(const reverse of [false,true]){
   const ends=[-inner,inner].map(side=>{
    const [x,z]=world(flightPoint(flight,outside+beyond,side));return new T.Vector3(x,floor+above,z);
   });
   if(reverse)ends.reverse();
   const direction=ends[1].clone().sub(ends[0]);ray.far=direction.length();ray.set(ends[0],direction.normalize());
   const hit=ray.intersectObjects(meshes,false)[0];
   assert(!hit,`${photo?'1990s':'1980s'} north flight ${index} approach ${beyond}, +${above}m intersects ${hit?.object.material.name}`);
   approachRays++;
  }
  const direction=Math.sign(flight.end-flight.start),approach=flight.start-direction*1.2,exit=flight.end+direction*.15;
  for(const side of [-2.1,0,2.1])for(const reverse of [false,true]){
   let h=reverse?flight.base+RISE/2:flight.base;
   for(let sample=0;sample<=180;sample++){
    const u=reverse?1-sample/180:sample/180,p=flightPoint(flight,approach+(exit-approach)*u,side);
    const next=heightAt(...p,h,0,!photo);
    assert.notEqual(next,null,`Blocked north flight ${index} at ${p}`);
    assert(Math.abs(next-h)<.20,`Unexpected north flight ${index} step height`);h=next;walkSamples++;
   }
   assert(Math.abs(h-(reverse?flight.base:flight.base+RISE/2))<1e-8);walkRoutes++;
  }
 }
}
console.log(JSON.stringify({ok:true,geometryRays,approachRays,walkSamples,walkRoutes,eras:['1980s','1990s']},null,2));
