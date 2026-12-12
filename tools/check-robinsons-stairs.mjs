// The complete classic Robinson's stair route through the actual walking
// controller, followed by clearance/support rays against production meshes.
import assert from 'node:assert/strict';
import {readFile,writeFile} from 'node:fs/promises';
import {createHash} from 'node:crypto';
import * as T from '../dist/vendor/three.module.min.js';
import {SCALE,RISE,world,grid,heightAt} from '../dist/plan.mjs';
import {districtHeight} from '../dist/district-plan.mjs';
import {robinsonsStairs as s,robinsonsStairFlights,robinsonsStairLandings,robinsonsStairGuards,robinsonsTreadHeight,robinsonsTreadPoint} from '../dist/robinsons-stairs-plan.mjs';
import {buildRobinsonsStairs} from '../dist/robinsons-stairs.mjs';

const flowURL=new URL('./check-time-travel-flow.mjs',import.meta.url),flowText=await readFile(flowURL,'utf8');
const boundary='// Exercise the actual URL/embedded-start bootstrap';
assert.equal(flowText.split(boundary).length,2,'The controller foundation has one bounded endpoint');
const foundation=flowText.slice(0,flowText.indexOf(boundary))
 .replace(/from\s*(['"])\.\.\/dist\//g,(_,quote)=>'from '+quote+new URL('../dist/',import.meta.url).href)
 .replaceAll('import.meta.url',JSON.stringify(flowURL.href));
const {harness}=await import('data:text/javascript;base64,'+Buffer.from(foundation+'\nexport {harness};').toString('base64'));
const h=harness(),e=h.ctx,counts={routes:0,walkingSteps:0,railStops:0,preservedRoutes:0,modernSamples:0,
 supportRays:0,clearanceRays:0,landingRays:0,labelChecks:0};
const close=(actual,expected,label,tolerance=1e-7)=>assert(Number.isFinite(actual)&&Math.abs(actual-expected)<=tolerance,`${label}: ${actual} / ${expected}`);
function era(finish){
 e.timeTravel={...e.timeTravel,era:finish};e.finishChoice.value=finish;e.ready=true;e.driving=-1;e.towerRide=null;
 e.worldDamage.setEra(finish);e.worldDamage.restoreCurrentEra();e.vehicleRamp.setEra(finish);e.vehicleRamp.clear({force:true});
}
function place(p,height){[e.x,e.z]=world(p);e.y=e.eyeY=height;e.viewId=null}
function walk(route,height,label,spacing=.085){
 place(route[0],height);
 close(h.flow.walkHeight(...route[0],height),height,label+' starts on a real floor');
 for(let segment=1;segment<route.length;segment++){
  const a=route[segment-1],b=route[segment],n=Math.ceil(Math.hypot(b[0]-a[0],b[1]-a[1])*SCALE/spacing);
  for(let i=1;i<=n;i++){
   const p=a.map((v,j)=>v+(b[j]-v)*i/n),target=world(p),before=e.y;
   h.flow.step(target[0]-e.x,target[1]-e.z);
   close(e.x,target[0],label+' reaches x');close(e.z,target[1],label+' reaches z');
   assert(Math.abs(e.y-before)<=RISE/30+.000001,label+' cannot jump to another floor');
   close(h.flow.walkHeight(...p,e.y),e.y,label+' remains supported');
   assert(!h.flow.otherObstacle(...p,e.y),label+' remains clear of actual props and vehicles');counts.walkingSteps++;
  }
 }
 counts.routes++;return e.y;
}
function flightLoop(side=0){return [[s.westCenter+side,s.north-3],[s.westCenter+side,s.turn+3.5],
 [s.eastCenter+side,s.turn+3.5],[s.eastCenter+side,s.north-3]]}
for(const finish of ['brick','photo']){
 era(finish);
 for(const offset of [-2.7,0,2.7])for(const spacing of [.055,.16]){
  const loop=flightLoop(offset),up=[...loop,...loop],down=[...up].reverse();
  close(walk(up,0,finish+' complete ascent '+offset,spacing),2*RISE,'First to third floor');
  close(walk(down,2*RISE,finish+' complete descent '+offset,spacing),0,'Third to first floor');
 }
 // Both upper-floor mouths connect to the existing sales-floor apron. The
 // intermediate floor can be left in either direction without a forced tour.
 for(const [from,to] of [[0,1],[1,2]])for(const reverse of [false,true]){
  const loop=flightLoop(),route=[[220,s.north-3],...loop,[270,s.north-3]];
  close(walk(reverse?[...route].reverse():route,(reverse?to:from)*RISE,
   finish+' floor '+from+' to '+to+' '+reverse),(reverse?from:to)*RISE,'Both connected floor exits');
 }
 // A walker may look over each railing but cannot cross it into an opening.
 for(const level of [1,2]){
  place([s.west-2,399],level*RISE);
  for(let i=0;i<30;i++)h.flow.step(.06,0);
  assert(grid([e.x,e.z])[0]<s.west-.5,'The upper west guard stops walking into the void');
  close(e.y,level*RISE,'The railing does not change floors');counts.railStops++;
 }
 assert.equal(heightAt(s.westCenter,s.north,2*RISE,0,finish==='brick'),null,'Level 3 closes the unused upper west mouth');
 const center=(s.westLane[1]+s.eastLane[0])/2;
 assert.equal(heightAt(center,399,RISE,0,finish==='brick'),null,'No invisible slab fills the central well');
 assert.equal(heightAt(s.westCenter,397,0,0,finish==='brick'),null,'Low stair underside blocks a standing visitor');
 close(heightAt(s.eastCenter,399,0,0,finish==='brick'),0,'High return flight leaves supported ground underneath');
 for(const level of [0,1,2]){
  close(walk([[220,386],[229,400],[229,418],[274,418]],level*RISE,finish+' preserved south foyer'),level*RISE,'Existing foyer route');
  counts.preservedRoutes++;
 }
 close(walk([[200,380],[200,410],[200,440],[200,490]],0,finish+' Ventura aisle'),0,'Main Ventura route');counts.preservedRoutes++;
 for(const run of [robinsonsStairFlights[0],robinsonsStairFlights[2]]){
  const p=robinsonsTreadPoint(run,.5),height=robinsonsTreadHeight(run,7);place(p,height);
  h.flow.actualUpdateLabels();assert.equal(h.get('location-name').textContent,'Robinson’s stairs');counts.labelChecks++;
 }
}
era('modern');
for(const run of robinsonsStairFlights)for(const t of [.1,.5,.9]){
 const p=robinsonsTreadPoint(run,t);
 for(const previous of [0,RISE/2,RISE,1.5*RISE,2*RISE]){
  assert.equal(heightAt(...p,previous,0,false,true),districtHeight(...p,previous,RISE,false,true),
   'The vanished Robinson’s stairs do not alter modern support');counts.modernSamples++;
 }
}

// Count the new component's bounded primitives. All material identities are
// existing static batches; the renderer has no texture or light allocator.
const resource={boxes:0,panels:0,beams:0,shapes:0,signs:0,triangles:0,materials:new Set()};
buildRobinsonsStairs({SCALE,stairMat:'treads',cream:'porcelain',trim:'anodized metal',brass:'brass',wood:'walnut',
 box:(_p,_y,_w,_h,_d,m)=>{resource.boxes++;resource.triangles+=12;resource.materials.add(m)},
 panel:(_a,_b,_y,_h,_t,m)=>{resource.panels++;resource.triangles+=12;resource.materials.add(m)},
 beam:(_a,_y,_b,_z,_r,m,rect)=>{assert(rect);resource.beams++;resource.triangles+=12;resource.materials.add(m)},
 shape:(_p,holes,_y,m)=>{assert.equal(holes.length,0);resource.shapes++;resource.triangles+=2;resource.materials.add(m)},
 sign:()=>{resource.signs++;resource.triangles+=2;resource.materials.add('existing wayfinding atlas')}
});
assert(resource.triangles<5000,'The complete three-floor connection remains a small static addition');
assert.equal(resource.signs,3);assert.equal(resource.materials.size,6);

function makeCanvas(){
 const canvas={width:0,height:0},noop=()=>{},gradient=()=>({addColorStop:noop});
 const state={canvas,createLinearGradient:gradient,createRadialGradient:gradient,
  createImageData:(w,h)=>({width:w,height:h,data:new Uint8ClampedArray(w*h*4)}),
  measureText:text=>({width:String(text).length*(parseFloat(String(state.font).match(/([\d.]+)px/)?.[1])||16)*.55,
   actualBoundingBoxAscent:73,actualBoundingBoxDescent:0})};
 const context=new Proxy(state,{get:(o,k)=>k in o?o[k]:noop,set:(o,k,v)=>(o[k]=v,true)});
 canvas.getContext=()=>context;return canvas;
}
globalThis.document={createElement:tag=>{assert.equal(tag,'canvas');return makeCanvas()},
 createElementNS:(_namespace,tag)=>{assert.equal(tag,'img');return {addEventListener(){},removeEventListener(){}}}};
const {buildMall}=await import('../dist/architecture.mjs');
const parent=new T.Group(),model=buildMall(parent),enclosed=parent.getObjectByName('Original enclosed Galleria');
parent.updateMatrixWorld(true);
const [wx,wz]=world([s.west-3,s.north-4]),[ex,ez]=world([s.east+3,s.south+3]);
const bounds=new T.Box3(new T.Vector3(wx,-.1,wz),new T.Vector3(ex,2*RISE+2.15,ez)),cache=new Map();
function subset(node){
 if(cache.has(node))return cache.get(node);
 if(node.isInstancedMesh)return node;
 const p=node.geometry.attributes.position,index=node.geometry.index,vertices=[],count=index?index.count:p.count;
 const v=[new T.Vector3(),new T.Vector3(),new T.Vector3()],triangle=new T.Box3();
 for(let i=0;i<count;i+=3){
  triangle.makeEmpty();
  for(let j=0;j<3;j++){v[j].fromBufferAttribute(p,index?index.getX(i+j):i+j).applyMatrix4(node.matrixWorld);triangle.expandByPoint(v[j])}
  if(triangle.intersectsBox(bounds))for(const q of v)vertices.push(q.x,q.y,q.z);
 }
 const mesh=vertices.length?new T.Mesh(new T.BufferGeometry().setAttribute('position',new T.Float32BufferAttribute(vertices,3)),node.material):null;
 mesh?.updateMatrixWorld();cache.set(node,mesh);return mesh;
}
const ray=new T.Raycaster();ray.near=.001;
for(const finish of ['brick','photo']){
 model.setFinish(finish==='photo');parent.updateMatrixWorld(true);const meshes=[];
 enclosed.traverseVisible(node=>{if(node.isMesh){const mesh=subset(node);if(mesh)meshes.push(mesh)}});
 function cast(a,b){const delta=b.clone().sub(a);ray.far=delta.length();ray.set(a,delta.normalize());return ray.intersectObjects(meshes,false)[0]}
 function support(p,height,label){
  const [x,z]=world(p),hit=cast(new T.Vector3(x,height+.07,z),new T.Vector3(x,height-.10,z));
  assert(hit,label+' has a real tread/floor below the walking support');close(hit.point.y,height,label+' geometric support',.025);counts.supportRays++;
 }
 for(const run of robinsonsStairFlights)for(let i=0;i<run.steps;i++){
  const t=(i+.5)/run.steps,height=robinsonsTreadHeight(run,i);
  for(const across of [.15,.5,.85]){
   const p=robinsonsTreadPoint(run,t,across);support(p,height,finish+' '+run.id+' tread '+i);
   const [x,z]=world(p),hit=cast(new T.Vector3(x,height+.06,z),new T.Vector3(x,height+1.86,z));
   assert(!hit,`${finish} ${run.id} tread ${i} lacks headroom: ${hit?.object.material.name}`);counts.clearanceRays++;
  }
  for(const above of [.10,.80,1.72]){
   const endpoints=[.12,.88].map(across=>{const [x,z]=world(robinsonsTreadPoint(run,t,across));return new T.Vector3(x,height+above,z)});
   const hit=cast(...endpoints);assert(!hit,`${finish} ${run.id} tread ${i} has a cross-path obstruction: ${hit?.object.material.name}`);counts.clearanceRays++;
  }
 }
 for(const landing of robinsonsStairLandings)for(const x of [s.westCenter,s.eastCenter,(s.west+s.east)/2])for(const z of [s.turn+1.3,s.turn+3.5,s.south-1.3]){
  support([x,z],landing.height,'Turning landing');
  const [wx,wz]=world([x,z]),hit=cast(new T.Vector3(wx,landing.height+.06,wz),new T.Vector3(wx,landing.height+1.86,wz));
  assert(!hit,'The full turning landing has standing clearance');counts.landingRays++;
 }
 for(const level of [0,1,2])for(const x of [s.westCenter,s.eastCenter])for(const z of [s.north-.25,s.north-1,s.north-2.8]){
  support([x,z],level*RISE,'Floor approach');
  const [wx,wz]=world([x,z]),hit=cast(new T.Vector3(wx,level*RISE+.06,wz),new T.Vector3(wx,level*RISE+1.86,wz));
  assert(!hit,'Existing floor aprons stay clear of slabs and railings');counts.clearanceRays++;
 }
}
model.setModern(true);assert.equal(enclosed.visible,false,'The classic staircase is hidden with the vanished enclosed mall');
const hashes={};
for(const file of ['dist/robinsons-stairs-plan.mjs','dist/robinsons-stairs.mjs','dist/plan.mjs','dist/architecture.mjs','dist/walk.mjs'])
 hashes[file]=createHash('sha256').update(await readFile(new URL('../'+file,import.meta.url))).digest('hex');
const receipt={ok:true,eras:['1980s','1990s'],...counts,flights:robinsonsStairFlights.length,treads:robinsonsStairFlights.length*s.steps,
 intermediateLandings:robinsonsStairLandings.length,guards:robinsonsStairGuards.length,
 addedComponent:{...resource,materials:[...resource.materials]},hashes};
if(process.argv[2])await writeFile(process.argv[2],JSON.stringify(receipt,null,2)+'\n');
console.log(JSON.stringify(receipt,null,2));
