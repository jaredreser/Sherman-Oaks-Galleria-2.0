// Verify the real painted approach, open crest railing and vehicle traversal.
// Optional argument: a frozen prior dist directory for the unchanged ramp guard.
import assert from 'node:assert/strict';
import {resolve} from 'node:path';
import {pathToFileURL} from 'node:url';
import * as T from '../dist/vendor/three.module.min.js';
import {world,grid,SCALE,heightAt} from '../dist/plan.mjs';
import {basinDam,basinDamSurfaceAt,basinLawnPlots,basinInsidePolygon,basinInsideRect} from '../dist/sepulveda-basin-plan.mjs';
import {createDriveState,fleetHomes,advanceCar,carBody} from '../dist/driving.mjs';

const {launch,northApproach}=basinDam;
assert.equal(northApproach.centerX,launch.centerX);
assert.equal(northApproach.direction,launch.direction);
assert.equal(northApproach.joinZ,launch.startZ);
assert.equal(northApproach.arrows.length,8);
assert(northApproach.arrows.every(a=>a.p[0]===launch.centerX&&a.p[1]>launch.startZ));
assert(northApproach.arrows.every((a,i,all)=>!i||a.p[1]<all[i-1].p[1]));
if(process.argv[2]){
 const previous=await import(pathToFileURL(resolve(process.argv[2],'sepulveda-basin-plan.mjs')).href);
 const {northApproach:paintOnly,...current}=basinDam;
 assert.deepEqual(current,previous.basinDam,'Ramp, crest, boost and launch data must remain exact');
}

// The paint follows visible ground, including the existing shallow paving.
function surface(p){
 const h=basinDamSurfaceAt(...p);
 return h===undefined?(basinLawnPlots.some(poly=>basinInsidePolygon(...p,poly))?-.17:-.19):h+(basinInsideRect(...p,basinDam.crest)?.025:0);
}
const noop=()=>{},gradient=()=>({addColorStop:noop});
function canvas(){
 const c={width:0,height:0},state={canvas:c,createLinearGradient:gradient,createRadialGradient:gradient,
  createImageData:(w,h)=>({width:w,height:h,data:new Uint8ClampedArray(w*h*4)}),
  measureText:text=>({width:String(text).length*(parseFloat(String(state.font).match(/([\d.]+)px/)?.[1])||16)*.55,actualBoundingBoxAscent:73,actualBoundingBoxDescent:0})};
 const context=new Proxy(state,{get:(o,k)=>k in o?o[k]:noop,set:(o,k,v)=>(o[k]=v,true)});c.getContext=()=>context;return c;
}
globalThis.document={createElement:tag=>{assert.equal(tag,'canvas');return canvas()},createElementNS:()=>({addEventListener(){},removeEventListener(){}})};
const {buildMall}=await import('../dist/architecture.mjs');
const scene=new T.Scene(),model=buildMall(scene);scene.updateMatrixWorld(true);
const arrows=[],railings=[],ground=[];
scene.traverse(node=>{
 if(!node.isMesh)return;
 const name=node.material?.name||'';
 if(name==='Sepulveda Basin north jump approach arrows')arrows.push(node);
 if(name==='Sepulveda Basin park rail metal')railings.push(node);
 if(name==='planted strips'||/^Sepulveda Basin (?:recreation grass|dam earth embankment|dam concrete|road asphalt)$/.test(name))ground.push(node);
});
assert(arrows.length&&railings.length&&ground.length);
const vertex=new T.Vector3(),normal=new T.Vector3(),ray=new T.Raycaster(),down=new T.Vector3(0,-1,0);
let vertices=0,triangles=0,maxPaintOffset=0,supportRays=0,clearanceRays=0;
const arrowVertices=northApproach.arrows.map(()=>[]);
for(const mesh of arrows){
 const positions=mesh.geometry.attributes.position,normals=mesh.geometry.attributes.normal;
 assert.equal(mesh.geometry.index,null,'Integrated world batches use expanded vertices');
 triangles+=positions.count/3;
 for(let i=0;i<positions.count;i++){
  vertex.fromBufferAttribute(positions,i).applyMatrix4(mesh.matrixWorld);
  normal.fromBufferAttribute(normals,i).transformDirection(mesh.matrixWorld);
  const p=grid([vertex.x,vertex.z]);
  const mark=northApproach.arrows.findIndex(a=>Math.abs(p[1]-a.p[1])*SCALE<=a.length/2+.001);
  assert(mark>=0,'Every paint vertex belongs to a planned arrow');
  assert(Math.abs(p[0]-launch.centerX)*SCALE<=northApproach.arrows[mark].width/2+.001);
  assert(normal.y>.94,'Paint follows the upward-facing existing slope');
  const offset=vertex.y-surface(p);maxPaintOffset=Math.max(maxPaintOffset,offset);
  assert(Math.abs(offset-.012)<.00006,'Paint stays 12 mm above the existing visible surface');
  arrowVertices[mark].push([p[0],vertex.y,p[1]]);vertices++;
 }
}
assert.equal(triangles,40,'Eight seven-vertex arrows need forty surface triangles');
for(const [i,mark] of northApproach.arrows.entries()){
 const pts=arrowVertices[i],minZ=Math.min(...pts.map(p=>p[2]));
 const tip=pts.filter(p=>Math.abs(p[2]-minZ)<.001);
 assert(tip.length&&tip.every(p=>Math.abs(p[0]-launch.centerX)<.001),'Every arrow points north on the ramp centerline');
 const [x,z]=world(mark.p),height=surface(mark.p);
 ray.set(new T.Vector3(x,height+1,z),down);ray.near=0;ray.far=2;
 const paintHit=ray.intersectObjects(arrows,false)[0],groundHit=ray.intersectObjects(ground,false)[0];
 assert(paintHit&&groundHit,'Every arrow sits on actual scene ground');
 assert(Math.abs(paintHit.point.y-groundHit.point.y-.012)<.002,'Paint is flush with the drawn pavement or grass');
 supportRays++;
}

// The new south railing opening matches the ramp's full 16.12 m width.
// Its round end caps are excluded by a 0.12 m edge allowance.
const south=basinDam.crest[3],halfClear=launch.halfWidth*SCALE-.12;
for(let offset=-halfClear;offset<=halfClear;offset+=.25)for(const elevation of [.3,.76,1.15]){
 const [x,z]=world([launch.centerX+offset/SCALE,south+2]);
 ray.set(new T.Vector3(x,basinDam.height+elevation,z),new T.Vector3(0,0,-1));ray.near=0;ray.far=4*SCALE;
 assert.equal(ray.intersectObjects(railings,false).length,0,'No railing remains across the marked approach');clearanceRays++;
}

let walkingSamples=0,driveFrames=0;
const drives=[],truck=fleetHomes.find(h=>h.id==='optimus-prime');
const longVehicle={...truck,id:'dam-approach-clearance-probe',profile:'dam-approach-clearance-probe',power:null};
assert(carBody(createDriveState(longVehicle)).halfLength>6,'The clearance probe retains the actual long truck body');
for(const era of ['brick','photo','modern']){
 const early=era==='brick',modern=era==='modern';
 for(const side of [-2,0,2]){
  let y=0;
  for(let z=northApproach.startZ;z>=launch.startZ;z-=.5){
   const h=heightAt(launch.centerX+side/SCALE,z,y,0,early,modern);
   assert(Number.isFinite(h)&&Math.abs(h-y)<=.46,'Walking must follow the marked existing slope');y=h;walkingSamples++;
  }
 }
 for(const home of [fleetHomes[0],longVehicle]){
  const car=createDriveState({...home,p:[launch.centerX,northApproach.startZ],y:0,yaw:0});let count=0;
  while(car.z>launch.startZ-1&&count<1800){
   advanceCar(car,{forward:true},1/60,early,()=>false,false,modern);count++;
   assert([car.x,car.z,car.y,car.speed].every(Number.isFinite));
   assert(!car.airborne,'The approach must remain grounded before reaching the ramp');
  }
  assert(car.z<=launch.startZ-1&&car.y>=basinDam.height,'Car and long truck reach the existing ramp without destruction');
  assert(Math.abs(car.x-launch.centerX)<.001);driveFrames+=count;
  drives.push({era,vehicle:home.name,frames:count,end:[car.x,car.y,car.z]});
 }
}
console.log(JSON.stringify({status:'PASS',arrows:northApproach.arrows.length,triangles,vertices,supportRays,clearanceRays,
 maxPaintOffset,walkingSamples,driveFrames,drives},null,2));
