// Check the actual Level 2 entrance triangles, not just walkable heights.
// The old southeast column intersected the right side of this approach.
import assert from 'node:assert/strict';
import * as T from '../dist/vendor/three.module.min.js';
import {world,RISE,escalatorPoint,heightAt} from '../dist/plan.mjs';

function makeCanvas(){
 const canvas={width:0,height:0},noop=()=>{},gradient=()=>({addColorStop:noop});
 const state={canvas,createLinearGradient:gradient,createRadialGradient:gradient,
  createImageData:(w,h)=>({width:w,height:h,data:new Uint8ClampedArray(w*h*4)}),
  measureText:text=>({width:String(text).length*(parseFloat(String(state.font).match(/([\d.]+)px/)?.[1])||16)*.55,
   actualBoundingBoxAscent:73,actualBoundingBoxDescent:0})};
 const context=new Proxy(state,{get:(o,k)=>k in o?o[k]:noop,set:(o,k,v)=>(o[k]=v,true)});
 canvas.getContext=()=>context;return canvas;
}
globalThis.document={createElement:tag=>{assert.equal(tag,'canvas');return makeCanvas()}};
const {buildMall}=await import('../dist/architecture.mjs');
const parent=new T.Group(),model=buildMall(parent);
const original=parent.getObjectByName('Original enclosed Galleria');
const ray=new T.Raycaster();ray.near=.002;
let clearRays=0,clearRoutes=0;
for(const photo of [false,true]){
 model.setFinish(photo);parent.updateMatrixWorld(true);
 const meshes=[];original.traverseVisible(node=>{if(node.isMesh)meshes.push(node)});
 for(const side of [-.42,0,.42]){
  const [ax,az]=world(escalatorPoint(-.34,side));
  const [bx,bz]=world(escalatorPoint(.001,side));
  for(const height of [.5,.9,1.3,1.8])for(const reverse of [false,true]){
   const ends=[new T.Vector3(ax,RISE+height,az),new T.Vector3(bx,RISE+height,bz)];
   if(reverse)ends.reverse();
   const direction=ends[1].clone().sub(ends[0]);ray.far=direction.length();
   ray.set(ends[0],direction.normalize());
   const hit=ray.intersectObjects(meshes,false)[0];
   assert(!hit,`${photo?'1990s':'1980s'} entrance blocked at side ${side}, height ${height}: ${hit?.object.material.name}`);
   clearRays++;
  }
  for(const reverse of [false,true]){
   let height=reverse?2*RISE:RISE;
   for(let i=0;i<=330;i++){
    const t=reverse?1.30-i/330*1.64:-.34+i/330*1.64;
    const next=heightAt(...escalatorPoint(t,side),height,0,!photo);
    assert.notEqual(next,null,'Blocked escalator approach or exit at '+t);
    assert(Math.abs(next-height)<.20,'An escalator step exceeds the normal walking rise');
    height=next;
   }
   assert.equal(height,reverse?RISE:2*RISE);clearRoutes++;
  }
 }
}
console.log(`Level 2 escalator clearance passed: ${clearRays} real entrance-geometry rays and ${clearRoutes} full approach/ascent/exit routes in both classic eras.`);
