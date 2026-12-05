// Exercise the actual fleet, door access, collision, and throttle/steering
// integration for Station 88's ladder truck without requiring WebGL.
import assert from 'node:assert/strict';
import * as T from '../dist/vendor/three.module.min.js';
import {SCALE,RISE} from '../dist/plan.mjs';
import {fireStationPlan} from '../dist/fire-station-plan.mjs';
import {fireTruckSpec} from '../dist/fire-truck-plan.mjs';
import {fleetHomes,fireTruckHome,createDriveState,advanceCar,carBody,carContains,
 canEnterCar,carExitPoint,nearestParkedCar} from '../dist/driving.mjs';
import {filmObstacle} from '../dist/movie-locations.mjs';
import {modernSiteObstacle} from '../dist/modern-galleria-plan.mjs';
import {parkingDriveFloor} from '../dist/lower-plaza-plan.mjs';
import {createMotorcars} from '../dist/motorcars.mjs';

const home=fireTruckHome,slot=fleetHomes.indexOf(home),body=fireTruckSpec.body,dt=1/60;
const close=(a,b,message,tolerance=1e-7)=>assert(Math.abs(a-b)<tolerance,`${message}: ${a} versus ${b}`);
const clamp=(x,lo,hi)=>Math.max(lo,Math.min(hi,x));
const local=(car,x,z)=>{
 const dx=(x-car.x)*SCALE,dz=(z-car.z)*SCALE;
 return [dx*Math.sin(car.yaw)-dz*Math.cos(car.yaw),dx*Math.cos(car.yaw)+dz*Math.sin(car.yaw)];
};
const point=(car,along,side=0)=>[
 car.x+(Math.sin(car.yaw)*along+Math.cos(car.yaw)*side)/SCALE,
 car.z+(-Math.cos(car.yaw)*along+Math.sin(car.yaw)*side)/SCALE
];
assert.equal(home.id,'lafd-truck-88');
assert.equal(fleetHomes.filter(h=>h.id===home.id).length,1,'The ladder truck needs one stable fleet ID');
assert.equal(slot,41,'The ladder truck retains its original fleet slot as new vehicles are added');
assert.deepEqual(fleetHomes.slice(33,42).map(h=>h.id||h.profile),[
 'DeLorean','ecto-1','a-team-van','tmnt-van','ferris-ferrari','kitt','batmobile-1989','optimus-prime','lafd-truck-88'
],'Existing special-vehicle slots must remain stable');
assert.deepEqual(home.p,fireStationPlan.truckHome.p);
assert.equal(home.yaw,fireStationPlan.truckHome.yaw);
const initial=createDriveState(home);
assert.strictEqual(initial.camera,fireTruckSpec.camera);
assert.strictEqual(initial.body,body);
assert.strictEqual(initial.handling,fireTruckSpec.handling);
assert(!initial.canFly,'The ladder view does not give the truck DeLorean flight');
assert.equal(carBody(initial).height,3.35,'Road collision uses cab height rather than the raised ladder');

function pathThrough(points){
 const path=[];
 for(let j=1;j<points.length;j++){
  const a=points[j-1],b=points[j],steps=Math.ceil(Math.hypot(b[0]-a[0],b[1]-a[1]));
  for(let i=0;i<steps;i++)path.push([a[0]+(b[0]-a[0])*i/steps,a[1]+(b[1]-a[1])*i/steps]);
 }
 path.push(points.at(-1));return path;
}
const routes=[
 {name:'northbound left turn',path:pathThrough([home.p,[451,-1030],[480,-1059],[480,-1185]])},
 {name:'southbound right turn',path:pathThrough([home.p,[481,-1030],[519,-992],[519,-840]])}
];
function follow(car,path,original,blocked,modern){
 let nearest=0,stalled=0;
 for(let frame=0;frame<6000&&nearest<path.length-3;frame++){
  const distance=j=>Math.hypot(path[j][0]-car.x,path[j][1]-car.z);
  while(nearest+1<path.length&&distance(nearest+1)<=distance(nearest))nearest++;
  const [tx,tz]=path[Math.min(nearest+18,path.length-1)],dx=tx-car.x,dz=tz-car.z;
  const direction=Math.atan2(dx,-dz)-car.yaw,error=Math.atan2(Math.sin(direction),Math.cos(direction));
  const curvature=2*Math.sin(error)/(Math.hypot(dx,dz)*SCALE),lock=.65-.39*Math.min(1,Math.abs(car.speed)/18);
  const turn=Math.atan(body.wheelbase*curvature)/lock;
  advanceCar(car,{forward:car.speed<3,brake:car.speed>3.8,right:clamp(turn,0,1),left:clamp(-turn,0,1)},dt,original,blocked,false,modern);
  stalled=car.speed===0?stalled+1:0;
  assert(stalled<20,`Drive-out stalled at [${car.x}, ${car.z}] near route point ${nearest}`);
 }
 assert(nearest>=path.length-3,'The truck must complete the full apron-to-boulevard turn');
 for(let i=0;i<90;i++)advanceCar(car,{brake:true},dt,original,blocked,false,modern);
 assert.equal(car.speed,0);
}

let doorChecks=0,turnChecks=0,clearanceChecks=0,speedChecks=0;
for(const era of ['brick','photo','modern']){
 const original=era==='brick',modern=era==='modern',fleet=fleetHomes.map(createDriveState),car=fleet[slot];
 const blocked=(x,z,h)=>(modern?modernSiteObstacle(x,z,h):filmObstacle(x,z,h,era))||
  fleet.some((other,i)=>i!==slot&&carContains(other,x,z,h));
 const exit=carExitPoint(car,original,blocked,false,modern);
 assert(exit,`${era}: the parked truck needs a reachable ground-level cab door`);
 const [along,side]=local(car,...exit.p);
 close(along,body.doorAlong,'Door exit aligns with the cab');
 assert(Math.abs(side)>body.halfWidth&&!carContains(car,...exit.p,exit.height));
 assert(Math.abs(exit.height-car.y)<.12,'Leaving the ladder camera returns to the ground beside the cab');
 assert(canEnterCar(car,...exit.p,exit.height));
 assert.equal(nearestParkedCar(fleet,...exit.p,exit.height),slot,'The cab prompt selects the fire truck');
 assert(!canEnterCar(car,...point(car,-body.halfLength-.4),0),'The equipment rear must not count as the distant cab');
 const oneDoorBlocked=(x,z,h)=>blocked(x,z,h)||local(car,x,z)[1]<-body.halfWidth+.01;
 const otherExit=carExitPoint(car,original,oneDoorBlocked,false,modern);
 assert(otherExit&&local(car,...otherExit.p)[1]>body.halfWidth,'A blocked driver door falls back to the passenger side');
 assert(canEnterCar(car,...otherExit.p,otherExit.height));
 assert.equal(carExitPoint(car,original,()=>true,false,modern),null,'An entirely blocked truck cannot teleport out');
 doorChecks++;

 for(const route of routes){
  const drive=createDriveState(home);follow(drive,route.path,original,blocked,modern);
  assert(drive.x>=463&&drive.x<=539,`${era}: ${route.name} must join Sepulveda`);
  const stoppedExit=carExitPoint(drive,original,blocked,false,modern);
  assert(stoppedExit&&canEnterCar(drive,...stoppedExit.p,stoppedExit.height),'Drive, brake, leave the cab and re-enter');
  assert(Math.abs(drive.y)<.12,'The ground rig remains on the boulevard');
  turnChecks++;
 }

 // Real parking slabs are lower than this truck's cab. Ordinary street and
 // freeway clearance must not be confused with the playful extended ladder.
 for(const route of [
  {p:[-90,-117],yaw:Math.PI/2,y:0,arrived:c=>c.x>-49},
  {p:[61,380],yaw:0,y:parkingDriveFloor(380,RISE),arrived:c=>c.z<315}
 ]){
  const drive=createDriveState({...home,...route});
  for(let frame=0;frame<600&&!route.arrived(drive);frame++)advanceCar(drive,{forward:true},dt,original,()=>false,false,modern);
  assert(!route.arrived(drive),`${era}: the tall cab must stop before a low parking slab`);
  assert.equal(drive.speed,0);clearanceChecks++;
 }
 for(const reverse of [false,true]){
  const distances=[];
  for(const scale of [1,2,3]){
   const drive=createDriveState({...home,p:[500,1100],y:0,yaw:Math.PI/2});
   for(let frame=0;frame<300;frame++)advanceCar(drive,{
    [reverse?'reverse':'forward']:true,[reverse?'reverseSpeedScale':'forwardSpeedScale']:scale
   },dt,original,blocked,false,modern);
   close(drive.speed,(reverse?-home.handling.reverseSpeed:home.handling.forwardSpeed)*scale,`${era}: speed tier ${scale}`);
   distances.push(Math.abs(drive.x-500)*SCALE);speedChecks++;
  }
  assert(distances[1]>distances[0]*1.8,'Double-tap driving is substantially faster');
  assert(distances[2]>distances[1]*1.4,'Triple-tap driving is faster again');
 }
}

// Build the complete production fleet. The only mocked browser API is the
// established dashboard canvas; this truck must allocate no new one.
let canvases=0;
const priorDocument=globalThis.document;
globalThis.document={createElement(tag){
 assert.equal(tag,'canvas');canvases++;
 return {width:0,height:0,getContext:()=>({fillRect(){},fillText(){},beginPath(){},moveTo(){},lineTo(){},fill(){}})};
}};
const scene=new T.Scene(),motors=createMotorcars(scene),fleet=scene.getObjectByName('Galleria motorcars');
const ordinary=fleet.children.find(n=>n.isMesh&&!n.isInstancedMesh),truck=fleet.getObjectByName(home.name);
assert(truck,'The integrated fleet builds the actual LAFD truck model');
assert.equal(truck.rotation.order,'YXZ');
assert.strictEqual(truck.children[0].material,ordinary.material,'The fire truck reuses the ordinary fleet material');
assert.strictEqual(truck.userData.camera,fireTruckSpec.camera);
assert.equal(canvases,1,'Only the existing DeLorean dashboard allocates a canvas');
const shadows=fleet.getObjectByName('Tire contact shadows'),matrix=new T.Matrix4();
assert.equal(shadows.count,fleetHomes.length);
const hasShadow=()=>{shadows.getMatrixAt(slot,matrix);return Math.abs(matrix.determinant())>.001};
for(const era of ['brick','photo','modern']){
 motors.setEra(era);assert(truck.visible&&hasShadow(),'Truck and ground contact appear in every developed era');
 motors.setWilderness(true);assert(!truck.visible&&!hasShadow(),'The 1880s hide both the truck and its contact shadow');
 motors.setPlayer(...home.p,0,home.yaw,0,slot,true);
 assert(!truck.visible&&!hasShadow(),'A stale pose update cannot reveal the truck in the 1880s');
 motors.setWilderness(false);assert(truck.visible&&hasShadow(),'Returning to a built era restores the truck');
}
if(priorDocument===undefined)delete globalThis.document;else globalThis.document=priorDocument;
console.log('Fire truck driving passed: stable appended fleet slot, shared model/material, ground cab entry and exits, north/south apron turns onto Sepulveda, low parking clearance, three forward/reverse speed tiers, and wilderness hiding/restoration.');
console.log(JSON.stringify({slot,doorChecks,turnChecks,clearanceChecks,speedChecks,canvases}));
