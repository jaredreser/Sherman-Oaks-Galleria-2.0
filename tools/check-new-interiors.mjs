// Exercise the real movement resolver and production triangles for both new
// rooms. The lightweight canvas adapter records allocations, not rendered pixels.
import assert from 'node:assert/strict';
import * as T from '../dist/vendor/three.module.min.js';
import {heightAt,SCALE,world} from '../dist/plan.mjs';
import {animationStudio,animationStudioDiscoveries,animationStudioPoint,insideAnimationStudio} from '../dist/animation-studio-plan.mjs';
import {animationAtlasRegions} from '../dist/animation-studio-art.mjs';
import {towerRecordsInterior,insideTowerRecords} from '../dist/tower-records-plan.mjs';

const canvases=[];
function makeCanvas(){
 const canvas={width:0,height:0};
 const noop=()=>{},gradient=()=>({addColorStop:noop});
 const state={canvas,createLinearGradient:gradient,createRadialGradient:gradient,
  createImageData:(width,height)=>({width,height,data:new Uint8ClampedArray(width*height*4)}),
  measureText:text=>({width:String(text).length*(parseFloat(String(state.font).match(/([\d.]+)px/)?.[1])||16)*.55,
   actualBoundingBoxAscent:73,actualBoundingBoxDescent:0})};
 const context=new Proxy(state,{get:(o,k)=>k in o?o[k]:noop,set:(o,k,v)=>(o[k]=v,true)});
 canvas.getContext=type=>{assert.equal(type,'2d');return context};
 canvases.push(canvas);return canvas;
}
globalThis.document={
 createElement:tag=>{assert.equal(tag,'canvas');return makeCanvas()},
 // The outdoor restaurant sign loads an image in the browser. This geometry
 // test does not need that image request or a browser renderer.
 createElementNS:(_namespace,tag)=>{
  assert.equal(tag,'img');return {addEventListener(){},removeEventListener(){}};
 }
};
const {buildMall}=await import('../dist/architecture.mjs');
const scene=new T.Group(),mall=buildMall(scene);
const ray=new T.Raycaster();
const v3=(p,h)=>{const[x,z]=world(p);return new T.Vector3(x,h,z)};
const mix=(a,b,t)=>a.map((v,i)=>v+(b[i]-v)*t);
const materials=node=>node.material?(Array.isArray(node.material)?node.material:[node.material]):[];
const select=era=>{mall.setModern(era==='modern');mall.setFinish(era==='photo');scene.updateMatrixWorld(true)};
const visibleMeshes=()=>{const meshes=[];scene.traverseVisible(n=>{if(n.isMesh)meshes.push(n)});return meshes};
let movementSamples=0,floorRays=0,clearanceRays=0;

function walk(route,start,era,label){
 let h=start;
 for(let j=1;j<route.length;j++){
  const a=route[j-1],b=route[j],steps=Math.max(1,Math.ceil(Math.hypot(b[0]-a[0],b[1]-a[1])*SCALE/.08));
  for(let i=1;i<=steps;i++){
   const p=mix(a,b,i/steps),next=heightAt(...p,h,0,era==='brick',era==='modern');
   assert(Number.isFinite(next),`${label}: blocked at ${p}, h=${h}`);
   assert(Math.abs(next-h)<.34,`${label}: unsupported floor jump ${h} to ${next}`);
   h=next;movementSamples++;
  }
 }
 assert(Math.abs(h-start)<.025,`${label}: changed level unexpectedly`);
}
function renderedRoute(route,height,meshes,label){
 for(let j=1;j<route.length;j++){
  const a=route[j-1],b=route[j],distance=Math.hypot(b[0]-a[0],b[1]-a[1])*SCALE;
  if(distance<.001)continue;
  // Probe below, through and above furniture height. A render-only facade,
  // filled building mass or threshold cannot hide behind a correct plan.
  for(const eye of [.34,.94,1.66]){
   const origin=v3(a,height+eye),direction=v3(b,height+eye).sub(origin).normalize();
   ray.set(origin,direction);ray.near=.015;ray.far=Math.max(.015,distance-.015);
   const hit=ray.intersectObjects(meshes,false)[0];
   assert(!hit,`${label}: rendered obstruction ${hit?.object.material?.name} at ${hit?.distance?.toFixed(3)}m on ${a} to ${b}, eye=${eye}`);
   clearanceRays++;
  }
  // Several samples along every leg catch unsupported corners and a slab
  // intruding above the floor, including both sides of each real doorway.
  const steps=Math.max(1,Math.ceil(distance/2));
  for(let i=0;i<=steps;i++){
   const p=mix(a,b,i/steps);
   ray.set(v3(p,height+1.8),new T.Vector3(0,-1,0));ray.near=0;ray.far=1.90;
   const hit=ray.intersectObjects(meshes,false)[0];
   assert(hit,`${label}: missing rendered floor at ${p}`);
   assert(Math.abs(hit.point.y-height)<.035,`${label}: rendered floor ${hit.point.y} disagrees with walking ${height} at ${p}`);
   floorRays++;
  }
 }
}
function bothWays(route,height,era,label){
 walk(route,height,era,label);walk([...route].reverse(),height,era,label+' return');
 renderedRoute(route,height,visibleMeshes(),label);
 renderedRoute([...route].reverse(),height,visibleMeshes(),label+' return');
}
function wallAt(p,approach,height,era,label){
 assert.equal(heightAt(...p,height,0,era==='brick',era==='modern'),null,label+' must block walking');
 const direction=v3(p,height+1.65).sub(v3(approach,height+1.65)),distance=direction.length();
 ray.set(v3(approach,height+1.65),direction.normalize());ray.near=0;ray.far=distance+.3;
 assert(ray.intersectObjects(visibleMeshes(),false).length,label+' must have a real visible wall');
}
function studioArtTriangles(region){
 const r=animationAtlasRegions[region],lo=[r.x/1024,1-(r.y+r.h)/1024],hi=[(r.x+r.w)/1024,1-r.y/1024];
 let count=0;
 scene.traverseVisible(node=>{
  if(!node.isMesh||!materials(node).some(m=>m.name==='animation studio shared picture atlas'))return;
  const g=node.geometry,uv=g.attributes.uv,index=g.index,total=index?index.count:uv.count;
  for(let t=0;t<total;t+=3){
   let u=0,v=0;
   for(let j=0;j<3;j++){const i=index?index.getX(t+j):t+j;u+=uv.getX(i)/3;v+=uv.getY(i)/3}
   if(u>lo[0]+.0001&&u<hi[0]-.0001&&v>lo[1]+.0001&&v<hi[1]-.0001)count++;
  }
 });
 return count;
}

const studioRoute=[animationStudio.entrance,animationStudio.entry,animationStudioPoint([391.5,467]),
 animationStudioDiscoveries.acme.p,animationStudioPoint([391.5,467]),animationStudioPoint([438.8,467]),animationStudioDiscoveries.batman.p];
for(const era of ['brick','photo','modern']){
 select(era);
 bothWays(studioRoute,0,era,era+' Imperial Bank studio');
 assert(insideAnimationStudio(...animationStudio.entry),'Studio bookmark must be inside its room');
 for(const offset of [-1.4,-.7,0,.7,1.4]){
  const x=391.5+offset/SCALE;
  bothWays([[x,500],[x,490]].map(animationStudioPoint),0,era,era+' studio entrance lane '+offset);
 }
 wallAt(animationStudioPoint([375,494.4]),animationStudioPoint([375,500]),0,era,era+' front glazing beside open door');
 wallAt(animationStudioPoint([391,440]),animationStudioPoint([391,445]),0,era,era+' studio rear wall');
 assert(studioArtTriangles('looney')>0,era+' must show classic Looney Tunes art');
 assert(studioArtTriangles('batman')>=2,era+' must show Batman artwork');
 assert.equal(studioArtTriangles('animaniacs'),era==='photo'?2:0,era+' Animaniacs artwork visibility');
}

select('modern');
const tower=towerRecordsInterior;
assert(insideTowerRecords(...tower.bookmark.p,tower.floor),'Tower bookmark must be inside the record shop');
const main=[[tower.door.x,460],tower.bookmark.p,[tower.door.x,400]];
bothWays(main,tower.floor,'modern','Tower Records main aisle');
bothWays([[tower.door.x,404],[378,404]],tower.floor,'modern','Tower Records west rear aisle');
bothWays([[tower.door.x,404],[420,404]],tower.floor,'modern','Tower Records east rear aisle');
for(const offset of [-.8,0,.8]){
 const x=tower.door.x+offset/SCALE;
 bothWays([[x,458],[x,445]],tower.floor,'modern','Tower Records entrance lane '+offset);
}
wallAt([tower.door.x+5,tower.door.z],[tower.door.x+5,458],tower.floor,'modern','Tower front beside doorway');
wallAt([405,394],[405,400],tower.floor,'modern','Tower rear partition');
assert(studioArtTriangles('looney')>0,'The retained studio must keep its Looney Tunes art in the 2000s');
assert(studioArtTriangles('batman')>=2,'The retained studio must keep its Batman art in the 2000s');
assert(visibleMeshes().some(n=>materials(n).some(m=>m.name.startsWith('Tower Records'))),'The modern room must draw its interior');

// Lazy modern geometry is now allocated. Repeated era changes must reuse it,
// including the two bounded art atlases, rather than grow memory each visit.
function resources(){
 const result={nodes:new Set(),geometries:new Set(),materials:new Set(),textures:new Set(),canvases:new Set(canvases)};
 scene.traverse(node=>{
  result.nodes.add(node);if(node.geometry)result.geometries.add(node.geometry);
  for(const m of materials(node)){result.materials.add(m);for(const value of Object.values(m))if(value?.isTexture)result.textures.add(value)}
 });
 return result;
}
const before=resources();
for(let i=0;i<10;i++)for(const era of ['brick','photo','modern'])select(era);
const after=resources();
for(const key of Object.keys(before)){
 assert.equal(after[key].size,before[key].size,key+' grew during repeated room visits');
 for(const item of before[key])assert(after[key].has(item),key+' identity changed during repeated room visits');
}
const studioTextures=[...after.textures].filter(t=>t.name==='animation studio shared picture atlas');
assert.equal(studioTextures.length,1,'The studio must share one picture atlas across all three developed eras');
select('brick');
assert(!visibleMeshes().some(n=>materials(n).some(m=>m.name.startsWith('Tower Records'))),'Tower interior must remain hidden in the 1980s');
select('photo');
assert(!visibleMeshes().some(n=>materials(n).some(m=>m.name.startsWith('Tower Records'))),'Tower interior must remain hidden in the 1990s');
console.log(`New interiors passed: ${movementSamples} movement samples, ${floorRays} actual floor rays, ${clearanceRays} actual clearance rays, both doorway lane sets, solid room boundaries, correct era art, and stable resources over 30 era changes.`);
