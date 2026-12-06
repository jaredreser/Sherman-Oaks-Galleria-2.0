// Ferrari relocation uses the mall's parking contract and the real movement,
// pickup, discovery, model and contact-shadow code. No controller is mocked.
import assert from 'node:assert/strict';
import * as T from '../dist/vendor/three.module.min.js';
import {SCALE,world,heightAt} from '../dist/plan.mjs';
import {fashionSquare as mall,fashionSquareFerrariParking as parking} from '../dist/fashion-square-plan.mjs';
import {hiddenVehicleHomes,hiddenVehicleAprons} from '../dist/hidden-vehicles-plan.mjs';
import {fleetHomes,createDriveState,advanceCar,carBody,carContains,carExitPoint,canEnterCar,nearestParkedCar} from '../dist/driving.mjs';
import {filmObstacle} from '../dist/movie-locations.mjs';
import {modernSiteObstacle} from '../dist/modern-galleria-plan.mjs';
import {createMotorcars} from '../dist/motorcars.mjs';
import {createExplorationProgress} from '../dist/exploration-progress.mjs';
import {explorationCatalog,createExplorationObserver,vehicleProgressId} from '../dist/exploration-catalog.mjs';
import {worldDamage} from '../dist/world-damage.mjs';

const id='ferris-ferrari',home=hiddenVehicleHomes.find(h=>h.id===id),slot=fleetHomes.findIndex(h=>h.id===id);
const oldPoint=[-297,332],oldApron=[-315,323,-279,343],priorMallPoint=[1590,350],dt=1/60;
const near=(a,b,label,tolerance=1e-6)=>assert(Number.isFinite(a)&&Math.abs(a-b)<=tolerance,label+': '+a+' vs '+b);
const inside=(p,b)=>p[0]>=b[0]&&p[0]<=b[2]&&p[1]>=b[1]&&p[1]<=b[3];
const fresh=()=>{const progress=createExplorationProgress({catalog:explorationCatalog,storage:null});return {progress,observer:createExplorationObserver(progress)}};
const visit=(era,p,cars)=>({era,gx:p[0],gz:p[1],height:0,yaw:0,cars});
assert.equal(fleetHomes.length,48,'Relocating the Ferrari preserves the complete fleet');
assert.equal(slot,37,'The Ferrari retains its stable fleet slot');
assert.equal(vehicleProgressId(home,slot),id);
assert.equal(home.profile,'Ferris Ferrari');
assert.equal(home.name,'Ferris Bueller’s Ferrari');
assert.deepEqual(home.body,{halfLength:2.26,halfWidth:1,height:1.31,wheelbase:2.6});
assert.equal(home.p,parking.p,'The parked model and mall share one point');
assert.equal(home.yaw,parking.yaw);
assert.equal(hiddenVehicleAprons[hiddenVehicleHomes.indexOf(home)],parking.apron,'The apron follows the same mall contract');
assert(hiddenVehicleAprons.every(b=>!inside(oldPoint,b)),'No hidden parking apron remains at the old location');
assert(hiddenVehicleAprons.every(b=>!inside(priorMallPoint,b)),'No Ferrari apron remains beside the removed eastern map extension');
assert(inside(home.p,parking.apron));
assert.deepEqual(parking.exitRoute[0],home.p,'The road route begins at the actual parked Ferrari');
assert(parking.exitRoute.length>=5,'The verified departure includes the public-road connection');
assert(inside(home.p,mall.bounds),'The Ferrari follows the current compact mall parcel');
assert(parking.apron[0]>=mall.bounds[0]&&parking.apron[2]<=mall.bounds[2],'Its full parking pocket stays inside the restored map');
assert.deepEqual(parking.exitRoute.at(-1),mall.southEntry,'The departure reaches the retained Ventura entrance');
assert.equal(parking.apron[2]-parking.apron[0],36,'Compaction preserves the Ferrari apron width');
assert.equal(parking.apron[3]-parking.apron[1],24,'Compaction preserves the Ferrari apron depth');

let oldGroundSamples=0,driveTrips=0,driveFrames=0,doorChecks=0,discoveries=0;
function obstacles(era,fleet,except=slot){
 return (x,z,h)=>(era==='modern'?modernSiteObstacle(x,z,h):filmObstacle(x,z,h,era))||
  fleet.some((car,i)=>i!==except&&carContains(car,x,z,h));
}
function door(car,era,fleet){
 const exit=carExitPoint(car,era==='brick',obstacles(era,fleet),false,era==='modern');
 assert(exit,era+': the parked or returned Ferrari needs a safe door');
 assert(!carContains(car,...exit.p,exit.height));
 assert(canEnterCar(car,...exit.p,exit.height));
 assert.equal(nearestParkedCar(fleet,...exit.p,exit.height),slot);
 doorChecks++;return exit;
}
function follow(car,route,era,fleet){
 const blocked=obstacles(era,fleet);let next=1,stalled=0;
 for(let frame=0;frame<9000&&next<route.length;frame++){
  const p=route[next],distance=Math.hypot(p[0]-car.x,p[1]-car.z)*SCALE;
  if(distance<(next===route.length-1?1.25:1.9)){next++;continue}
  const desired=Math.atan2(p[0]-car.x,car.z-p[1]),error=Math.atan2(Math.sin(desired-car.yaw),Math.cos(desired-car.yaw));
  const speed=Math.abs(error)>.38?2.7:4.8,turn=Math.max(-1,Math.min(1,error*4));
  advanceCar(car,{forward:car.speed<speed-.04,brake:car.speed>speed+.12,left:Math.max(0,-turn),right:Math.max(0,turn)},dt,era==='brick',blocked,false,era==='modern');
  assert([car.x,car.z,car.y,car.yaw,car.speed].every(Number.isFinite));
  assert(!car.airborne&&Math.abs(car.y)<.2,'The mall approach stays on supported ground');
  stalled=car.speed<.02?stalled+1:0;
  assert(stalled<150,`${era}: Ferrari stalled at ${car.x},${car.z} toward ${p}`);driveFrames++;
 }
 assert.equal(next,route.length,era+': the Ferrari completes the uninterrupted road route');
 for(let i=0;i<150&&Math.abs(car.speed)>0;i++)advanceCar(car,{brake:true},dt,era==='brick',blocked,false,era==='modern');
 assert.equal(car.speed,0);driveTrips++;
}
for(const era of ['brick','photo','modern']){
 worldDamage.setEra(era);worldDamage.restoreCurrentEra();
 const fleet=fleetHomes.map(createDriveState),car=fleet[slot],blocked=obstacles(era,fleet,-1);
 assert(carContains(car,...home.p,0));assert(!carContains(car,...oldPoint,0));assert(!carContains(car,...priorMallPoint,0));
 for(let x=oldApron[0];x<=oldApron[2];x+=3)for(let z=oldApron[1];z<=oldApron[3];z+=2){
  near(heightAt(x,z,0,0,era==='brick',era==='modern'),0,era+': old stall ground stays open');
  assert(!blocked(x,z,0),era+': no car or fixture remains in the vacated stall');oldGroundSamples++;
 }
 const pickup=door(car,era,fleet),discovery=fresh();
 discovery.observer.sample(visit(era,oldPoint,fleet));
 assert(!discovery.progress.has('specialFound',id),'The old location no longer discovers the Ferrari');
 discovery.observer.sample(visit('wilderness',pickup.p,fleet));
 assert(!discovery.progress.has('specialFound',id),'A natural-landscape visit does not reveal the hidden car');
 discovery.observer.sample(visit(era,pickup.p,fleet));
 assert(discovery.progress.has('specialFound',id),'The actual new door reveals the same discovery');discoveries++;
 follow(car,parking.exitRoute,era,fleet);
 const arrival=door(car,era,fleet),moved=fresh();
 moved.observer.sample(visit(era,home.p,fleet));
 assert(!moved.progress.has('specialFound',id),'Discovery does not linger at the vacated new stall');
 moved.observer.sample(visit(era,arrival.p,fleet));
 assert(moved.progress.has('specialFound',id),'Discovery follows the driven Ferrari');
 moved.observer.recordDriving(slot,2);
 assert(moved.progress.has('cars',id)&&moved.progress.has('specialDriven',id),'Driving keeps the existing progress identity');discoveries++;
 const reverse=[...parking.exitRoute].reverse(),a=reverse[0],b=reverse[1];
 const returning=createDriveState({...home,p:a,y:heightAt(...a,0,0,era==='brick',era==='modern'),yaw:Math.atan2(b[0]-a[0],a[1]-b[1])});
 fleet[slot]=returning;door(returning,era,fleet);follow(returning,reverse,era,fleet);door(returning,era,fleet);
 assert(Math.hypot(returning.x-home.p[0],returning.z-home.p[1])*SCALE<3,'The returning Ferrari reaches its parking pocket');
}
worldDamage.restoreCurrentEra();

// Rendering and the pooled tire shadow must translate together with the body.
globalThis.document={createElement(){return {width:0,height:0,getContext:()=>({fillRect(){},fillText(){},beginPath(){},moveTo(){},lineTo(){},fill(){}})}}};
const scene=new T.Scene(),motors=createMotorcars(scene),model=motors.vehicleAt(slot),expected=world(home.p),matrix=new T.Matrix4();
near(model.position.x,expected[0],'Visible Ferrari x');near(model.position.z,expected[1],'Visible Ferrari z');
near(model.position.y,0,'Ferrari tires touch the ground');near(model.rotation.y,-home.yaw,'The model faces the planned departure');
scene.getObjectByName('Tire contact shadows').getMatrixAt(slot,matrix);
near(matrix.elements[12],expected[0],'Tire shadow x',.0001);near(matrix.elements[14],expected[1],'Tire shadow z',.0001);
const meshes=[];model.traverse(o=>{if(o.isMesh)meshes.push(o)});assert.equal(meshes.length,1);
meshes[0].geometry.computeBoundingBox();const box=meshes[0].geometry.boundingBox,body=carBody(createDriveState(home));
assert(box.max.y<=body.height+.001&&box.min.y>=-.001);
assert(Math.max(Math.abs(box.min.x),Math.abs(box.max.x))<=body.halfWidth+.001);
assert(Math.max(Math.abs(box.min.z),Math.abs(box.max.z))<=body.halfLength+.001);
console.log(JSON.stringify({ok:true,vehicle:id,slot,newHome:home.p,oldGroundSamples,driveTrips,driveFrames,doorChecks,discoveries,visibleModelAndShadow:true}));
