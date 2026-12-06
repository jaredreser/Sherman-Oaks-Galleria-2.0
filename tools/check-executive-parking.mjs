import assert from 'node:assert/strict';
import * as T from '../dist/vendor/three.module.min.js';
import {buildExecutiveParking} from '../dist/executive-parking.mjs';
import {executiveTower} from '../dist/executive-tower-plan.mjs';
import {movieVehicleHomes} from '../dist/movie-vehicles-plan.mjs';
import {heightAt,SCALE} from '../dist/plan.mjs';
import {advanceCar,createDriveState,canEnterCar,carContains,carExitPoint,
 fleetHomes,nearestParkedCar,toggleDeLoreanFlight} from '../dist/driving.mjs';
import {executiveParking as plan,executiveParkingPoint as point,executiveParkingHeight as height,
 executiveParkingLocal as local,
 executiveParkingCeiling as ceiling,executiveParkingSolidHeight as solid,executiveParkingRoute,
 executiveParkingStops,executiveParkedCars} from '../dist/executive-parking-plan.mjs';

// Replay the production builder with the same plan-to-world geometry helpers.
// Actual ramp/deck triangles are checked independently against the support API.
const batches=new Map(),group=new T.Group(),up=new T.Vector3(0,1,0),boxG=new T.BoxGeometry();
const at=(p,y)=>new T.Vector3((p[0]-150)*.31,y,(p[1]-195)*.31);
function add(geometry,material,position=new T.Vector3(),rotation=new T.Quaternion(),scale=new T.Vector3(1,1,1)){
 const matrix=new T.Matrix4().compose(position,rotation,scale),vertex=new T.Vector3();
 if(!batches.has(material))batches.set(material,[]);const vertices=batches.get(material),p=geometry.attributes.position;
 for(let i=0;i<(geometry.index?.count??p.count);i++){
  vertex.fromBufferAttribute(p,geometry.index?geometry.index.getX(i):i).applyMatrix4(matrix);vertices.push(...vertex.toArray());
 }
}
function box(p,y,w,h,d,mat,rot=0){add(boxG,mat,at(p,y),new T.Quaternion().setFromAxisAngle(up,rot),new T.Vector3(w,h,d))}
function panel(a,b,y,h,thick,mat){
 const dx=(b[0]-a[0])*.31,dz=(b[1]-a[1])*.31;
 box(a.map((v,i)=>(v+b[i])/2),y,Math.hypot(dx,dz),h,thick,mat,-Math.atan2(dz,dx));
}
function shape(poly,holes,y,mat){
 const points=list=>list.map(p=>{const v=at(p,0);return new T.Vector2(v.x,-v.z)});
 const s=new T.Shape(points(poly));s.holes=holes.map(p=>new T.Path(points(p)));
 const g=new T.ShapeGeometry(s);g.rotateX(-Math.PI/2);add(g,mat,new T.Vector3(0,y,0));g.dispose();
}
function quad(points,mat){
 const vertices=[];for(const i of [0,1,2,0,2,3])vertices.push(...points[i].toArray());
 const g=new T.BufferGeometry().setAttribute('position',new T.Float32BufferAttribute(vertices,3));add(g,mat);g.dispose();
}
function beam(a,ay,b,by,r,mat){
 const p=at(a,ay),q=at(b,by),delta=q.clone().sub(p),length=delta.length();
 add(boxG,mat,p.add(q).multiplyScalar(.5),new T.Quaternion().setFromUnitVectors(up,delta.normalize()),new T.Vector3(r,length,r));
}
function material(name,color,extra={}){const m=new T.MeshStandardMaterial({color,...extra});m.name=name;return m}
const snow=material('test snow',0xffffff,{side:T.DoubleSide});
buildExecutiveParking({material,at,shape,panel,box,quad,beam,sign(){},lettering(){},snowCaps:snow});
let triangles=0;
for(const [m,vertices] of batches){
 const geometry=new T.BufferGeometry().setAttribute('position',new T.Float32BufferAttribute(vertices,3));geometry.computeVertexNormals();
 const mesh=new T.Mesh(geometry,m);mesh.name=m.name;group.add(mesh);triangles+=vertices.length/9;
}
group.updateMatrixWorld(true);
const floorMesh=group.getObjectByName('Executive garage deck');
assert(floorMesh,'The open decks must have real floor geometry');
assert.equal(plan.outline,executiveTower.garage,'The requested garage must preserve the original parcel');
assert.equal(plan.decks,5);assert.equal(plan.roof,11.64);
assert(triangles<10000,'The garage should stay a small batched landmark');
const ray=new T.Raycaster(),down=new T.Vector3(0,-1,0),above=new T.Vector3(0,1,0);
const realMeshes=group.children.filter(m=>m.material!==snow);
function supported(p,y,label){
 ray.set(at(p,y+.07),down);ray.near=0;ray.far=.13;
 const hit=ray.intersectObject(floorMesh,false)[0];
 assert(hit&&Math.abs(hit.point.y-y)<.004,label+' must stand on an actual deck or ramp triangle');
}
function clearHeadroom(p,y,bodyHeight,label){
 ray.set(at(p,y+.10),above);ray.near=0;ray.far=bodyHeight-.10;
 assert.equal(ray.intersectObjects(realMeshes,false).length,0,label+' must have real mesh headroom');
}
const route=executiveParkingRoute();let samples=0;
function walk(path,initial,bodyHeight=1.64,margin=.34){
 let previous=initial;
 for(let index=1;index<path.length;index++){
  const a=path[index-1],b=path[index],count=Math.max(1,Math.ceil(at(a.p,0).distanceTo(at(b.p,0))/.12));
  for(let i=1;i<=count;i++){
   const p=a.p.map((v,k)=>v+(b.p[k]-v)*i/count);
   const next=height(...p,previous,{bodyHeight,margin});
   assert(Number.isFinite(next),'Continuous route blocked at '+JSON.stringify({p,previous,bodyHeight}));
   assert(Math.abs(next-previous)<.34,'The ramp may not teleport between floors');
   if(i===count||i%8===0){
    // The paved apron outside the parcel is ordinary ground supplied by the
    // surrounding terrain; every internal sample must hit the garage mesh.
    if(p[0]>=point(25.8,0)[0])supported(p,next,'Route sample');
    clearHeadroom(p,next,bodyHeight,'Route sample');samples++;
   }
   previous=next;
  }
 }
 return previous;
}
assert(Math.abs(walk(route,0)-plan.roof)<.001,'The gate must reach the roof');
assert(Math.abs(walk([...route].reverse(),plan.roof))<.001,'The same route must descend and leave');
assert(Math.abs(walk(route,0,2.55,.16)-plan.roof)<.001,'The van-height route must fit actual deck clearance');
for(const stop of executiveParkingStops){
 assert.equal(heightAt(...stop.p,stop.height,0,true,false),stop.height,'A garage bookmark needs its advertised floor');
 if(stop.height>0)supported(stop.p,stop.height,stop.name);
}
// Every ramp has a real open well: no horizontal slab crosses its middle.
for(let flight=0;flight<4;flight++)for(const v of [69,79,92,97]){
 const p=point(49,v),h=flight*plan.rise+(v-plan.ramp.north)*plan.rise/(plan.ramp.south-plan.ramp.north);
 assert(Math.abs(height(...p,h)-h)<1e-9);supported(p,h,'Ramp flight');
 assert.equal(height(...point(45.2,v),h),null,'Ramp sides need matching safety guards');
}
// Lower and upper clearances are distinct, including the usable high-end
// passage beneath the first ramp and flush lamps beneath horizontal slabs.
assert.equal(height(...point(49,96),0),0,'Pedestrians can walk beneath the high end of the first ramp');
assert.equal(height(...point(49,96),0,{bodyHeight:2.55,margin:.16}),null,'A tall van must not clip the low underside');
assert.equal(height(...point(63,85),0,{bodyHeight:3.9,margin:.16}),null,'A full-height truck does not fit a covered deck');
assert(Math.abs(ceiling(...point(64,85),0)-(plan.rise-plan.thickness-.02))<1e-9,'Flush lamps participate in clearance');
assert.equal(height(...point(49,64.9),plan.roof),null,'The unused roof ramp entrance is guarded');
assert.equal(height(...point(75.8,105),plan.roof),null,'The roof edge is guarded');
assert.equal(height(...point(63,85),plan.rise/2),null,'An arbitrary altitude must not create an invisible floor');
for(const [u,v] of plan.columns)assert.equal(height(...point(u,v),0),null,'Visible columns block ground movement');
assert.equal(height(...point(...plan.columns[0]),plan.roof),plan.roof,'Columns ending under the roof do not become invisible rooftop obstructions');
assert.equal(solid(...point(63,85)),plan.roof,'Flight support uses the real roof height');
assert(solid(...point(75.95,105))>plan.roof,'Flight clearance includes perimeter guards');
const van=movieVehicleHomes.find(h=>h.id==='a-team-van');
assert.equal(height(...van.p,0),undefined,'The hidden A-Team van remains outside this garage');
assert.equal(solid(...van.p),undefined,'The new structure must not cover the hidden van');
for(const car of executiveParkedCars){
 assert.equal(height(...car.p,car.y,{bodyHeight:1.55,margin:.16}),car.y,'Optional parked cars need supported bays');
 supported(car.p,car.y,'Parked-car bay');
}
// Exercise the actual application support order, rather than just the new
// helper. Each era must reach every deck and return through the west gate.
const eras=[{name:'1980s',open:true,modern:false},{name:'1990s',open:false,modern:false},{name:'2000s',open:false,modern:true}];
for(const era of eras){
 let y=0;
 for(const path of [route,[...route].reverse()])for(let j=1;j<path.length;j++){
  const a=path[j-1],b=path[j],steps=Math.max(1,Math.ceil(at(a.p,0).distanceTo(at(b.p,0))/.25));
  for(let i=1;i<=steps;i++){
   const p=a.p.map((v,k)=>v+(b.p[k]-v)*i/steps),next=heightAt(...p,y,0,era.open,era.modern);
   assert(Number.isFinite(next)&&Math.abs(next-y)<.34,era.name+' production walking route is blocked');
   y=next;
  }
  assert(Math.abs(y-b.y)<.001,era.name+' walking route reached the wrong deck');
 }
 assert.equal(y,0,era.name+' walking route must return to ground');
 for(const stop of executiveParkingStops)assert.equal(heightAt(...stop.p,stop.height,0,era.open,era.modern),stop.height);
}

const tick=1/40,clamp=(x,lo,hi)=>Math.max(lo,Math.min(hi,x)),angle=a=>Math.atan2(Math.sin(a),Math.cos(a));
function track(u,v,heading){
 const path=[point(u,v)];
 const line=length=>{
  const n=Math.ceil(length/.25);
  for(let i=0;i<n;i++){u+=Math.cos(heading)*length/n;v+=Math.sin(heading)*length/n;path.push(point(u,v))}
 };
 const arc=(delta,radius)=>{
  const r=radius*Math.sign(delta),cu=u-Math.sin(heading)*r,cv=v+Math.cos(heading)*r,n=Math.ceil(Math.abs(delta)*radius/.25);
  for(let i=0;i<n;i++){heading+=delta/n;u=cu+Math.sin(heading)*r;v=cv-Math.cos(heading)*r;path.push(point(u,v))}
 };
 return {path,line,arc,get u(){return u},get v(){return v}};
}
// A real steering-radius route, including the tightest south turnaround.
// Every sample is a target for normal controls, never a teleported car pose.
const driveRoute=track(18,72,0);
driveRoute.line(16);driveRoute.arc(-Math.PI/2,5);driveRoute.line(5);
driveRoute.arc(Math.PI/2,5);driveRoute.arc(Math.PI/2,5);
for(let flight=0;flight<4;flight++){
 driveRoute.line(101-driveRoute.v);driveRoute.arc(-Math.PI,7);
 driveRoute.line(driveRoute.v-61);driveRoute.arc(-Math.PI,7);
}
function stop(car,era,blocked=()=>false){for(let i=0;i<100;i++)advanceCar(car,{brake:true},tick,era.open,blocked,false,era.modern)}
let drivingFrames=0;
function follow(car,path,era,reverse=false){
 let nearest=0,stalled=0;
 for(let frame=0;frame<23000;frame++){
  const distance=j=>Math.hypot(path[j][0]-car.x,path[j][1]-car.z);
  while(nearest+1<path.length&&distance(nearest+1)<=distance(nearest))nearest++;
  if(nearest>=path.length-3)return;
  const [tx,tz]=path[Math.min(nearest+11,path.length-1)],dx=tx-car.x,dz=tz-car.z;
  const error=angle(Math.atan2(dx,-dz)-car.yaw+(reverse?Math.PI:0));
  const curvature=2*Math.sin(error)/(Math.hypot(dx,dz)*SCALE),lock=.65-.39*Math.min(1,Math.abs(car.speed)/18);
  const steer=Math.atan(2.42*curvature)/lock*(reverse?-1:1),speed=reverse?2.7:3.2;
  const previous=car.y;
  advanceCar(car,{forward:!reverse&&Math.abs(car.speed)<speed,reverse:reverse&&Math.abs(car.speed)<speed,
   brake:Math.abs(car.speed)>speed+.8,right:clamp(steer,0,1),left:clamp(-steer,0,1)},tick,era.open,()=>false,false,era.modern);
  assert(!car.airborne&&Math.abs(car.y-previous)<.12,'The car must remain supported continuously on every ramp');
  drivingFrames++;stalled=car.speed===0?stalled+1:0;
  assert(stalled<15,era.name+' car stuck at '+JSON.stringify({local:local(car.x,car.z),y:car.y,target:local(tx,tz)}));
 }
 assert.fail(era.name+' garage steering route timed out');
}
for(const era of [eras[0],eras[2]]){
 const [a,b]=driveRoute.path,car=createDriveState({p:a,yaw:Math.atan2(b[0]-a[0],a[1]-b[1])});
 follow(car,driveRoute.path,era);stop(car,era);
 assert.equal(car.y,plan.roof,era.name+' car must reach the roof via all four ramps');
 const exit=carExitPoint(car,era.open,()=>false,false,era.modern);
 assert(exit&&canEnterCar(car,...exit.p,exit.height),'Rooftop parking must allow exiting and re-entry');
 follow(car,[...driveRoute.path].reverse(),era,true);stop(car,era);
 assert.equal(car.y,0,era.name+' car must descend through all four ramps');
 assert(local(car.x,car.z)[0]<plan.gate.west,'Car must leave through the original west gate');
}

// The three added cars must be selectable and usable amid the live fleet,
// including the car on the upper deck. Keep the older fleet indices stable.
assert.deepEqual(executiveParkedCars.map(parked=>fleetHomes.find(home=>home.p[0]===parked.p[0]&&home.p[1]===parked.p[1])?.p),executiveParkedCars.map(h=>h.p));
for(const era of [eras[0],eras[2]]){
 const fleet=fleetHomes.map(createDriveState);
 for(let index=fleet.length-3;index<fleet.length;index++){
  const car=fleet[index],blocked=(x,z,y)=>fleet.some((other,j)=>j!==index&&carContains(other,x,z,y));
  const pickup=carExitPoint(car,era.open,blocked,false,era.modern);
  assert(pickup,'Executive parked car lacks a walkable door');
  assert.equal(nearestParkedCar(fleet,...pickup.p,pickup.height),index,'New parked car cannot be selected');
  const attempts=[false,true].map(reverse=>{
   const moved={...car};
   for(let i=0;i<110;i++)advanceCar(moved,{forward:!reverse,reverse},1/60,era.open,blocked,false,era.modern);
   return moved;
  });
  const distance=c=>SCALE*Math.hypot(c.x-car.x,c.z-car.z),moved=attempts.sort((a,b)=>distance(b)-distance(a))[0];
  assert(distance(moved)>3,'New parked car must be able to leave its marked bay');
  stop(moved,era,blocked);assert(Math.abs(moved.y-car.y)<.01,'Parked-car bay must remain supported');
  const exit=carExitPoint(moved,era.open,blocked,false,era.modern);
  assert(exit,'New car needs a walkable exit after use');
  assert(!carContains(moved,car.x,car.z,car.y),'Moving the car must release its old bay');
  assert(carContains(moved,moved.x,moved.z,moved.y),'Moved car must retain collision');
  const relocated=fleet.slice();relocated[index]=moved;
  assert.equal(nearestParkedCar(relocated,...exit.p,exit.height),index,'New parked car cannot be reentered');
 }
}

// Flight collision and the actual landing resolver must recognize the same
// roof, then hand the DeLorean back to ordinary driving and pedestrian exit.
const delorean=fleetHomes.find(h=>h.profile==='DeLorean');assert(delorean);
const flying=createDriveState({...delorean,p:point(63,102),y:plan.roof+6,yaw:0});
Object.assign(flying,{flightMode:'hover',flightBlend:1,hoverTarget:flying.y});
const landing=toggleDeLoreanFlight(flying,()=>false,true);
assert(landing.ok&&landing.mode==='landing','DeLorean must accept the garage roof as a landing surface');
for(let frame=0;frame<600&&flying.flightMode!=='drive';frame++)advanceCar(flying,{},tick,false,()=>false,false,true);
assert.equal(flying.flightMode,'drive','DeLorean must finish its descent');assert.equal(flying.y,plan.roof);
const landed=[flying.x,flying.z];
for(let frame=0;frame<80;frame++)advanceCar(flying,{forward:true},1/60,false,()=>false,false,true);
stop(flying,eras[2]);assert.equal(flying.y,plan.roof);
assert(SCALE*Math.hypot(flying.x-landed[0],flying.z-landed[1])>2,'Landed DeLorean must drive on the roof');
assert(carExitPoint(flying,false,()=>false,false,true),'Landed DeLorean must allow a pedestrian exit');
console.log(`Executive parking passed: five connected decks, ${samples} mesh-backed route/headroom probes, three-era production walking, ${drivingFrames} production steering frames, all three new car pickups and re-entry, DeLorean roof landing/driving, ${triangles} triangles, unchanged tower footprint and hidden-van access.`);
