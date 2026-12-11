// Actual parked geometry, availability and keyboard egress for the curb fleet.
// Usage: node tools/check-vehicle-curb.mjs [OUTPUT_RECEIPT]
import assert from 'node:assert/strict';
import {readFile,writeFile,mkdir} from 'node:fs/promises';
import {createHash} from 'node:crypto';
import {dirname,resolve} from 'node:path';
import * as T from '../dist/vendor/three.module.min.js';
import {fleetHomes,createDriveState,carBody,carContains,canEnterCar,carExitPoint,nearestParkedCar,
 canRevealCar,advanceCar,toggleVehicleFlight,activateCarPower} from '../dist/driving.mjs';
import {vehicleHomeId,vehicleCurbSpots,vehicleCurbHome,vehicleCurbYaw} from '../dist/vehicle-curb-plan.mjs';
import {vehicleUnlockSteps,isRewardVehicle} from '../dist/vehicle-unlocks.mjs';
import {heightAt,SCALE,world} from '../dist/plan.mjs';
import {venturaCenterZ} from '../dist/road-grid.mjs';
import {filmObstacle} from '../dist/movie-locations.mjs';
import {modernSiteObstacle} from '../dist/modern-galleria-plan.mjs';
import {handlingFor} from '../dist/vehicle-powers.mjs';
import {createMotorcars} from '../dist/motorcars.mjs';

const eras=['brick','photo','modern'],dt=1/30,ids=new Set(vehicleCurbSpots.map(spot=>spot.id));
const rows=fleetHomes.map((home,slot)=>({home,slot,id:vehicleHomeId(home)})).filter(row=>ids.has(row.id));
const at=(car,along,side)=>[car.x+(Math.sin(car.yaw)*along+Math.cos(car.yaw)*side)/SCALE,
 car.z+(-Math.cos(car.yaw)*along+Math.sin(car.yaw)*side)/SCALE];
const round=n=>Math.round(n*1e5)/1e5;
const sourcePaths=['driving.mjs','motorcars.mjs','vehicle-curb-plan.mjs','vehicle-unlocks.mjs','vehicle-powers.mjs',
 'road-grid.mjs','delorean.mjs','delorean-flight.mjs','movie-vehicles-plan.mjs','hidden-vehicles-plan.mjs',
 'garage-legends-plan.mjs','cartoon-vehicles-plan.mjs','fire-truck-plan.mjs','airwolf-plan.mjs','plan.mjs','district-plan.mjs'];
const hashes=async()=>Object.fromEntries(await Promise.all(sourcePaths.map(async name=>[name,
 createHash('sha256').update(await readFile(new URL('../dist/'+name,import.meta.url))).digest('hex')])));
const testedSources=await hashes();
assert.equal(fleetHomes.length,58);assert.equal(rows.length,20);assert.equal(fleetHomes.length-rows.length,38);
const stableSlots={'delorean':33,'ecto-1':34,'a-team-van':35,'tmnt-van':36,'ferris-ferrari':37,'kitt':38,
 'batmobile-1989':39,'optimus-prime':40,'lafd-truck-88':41,'angelyne-corvette':42,'montana-realty-van':43,
 'airwolf':47,'jurassic-explorer':48,'thundertank':49,'benny-cab':50,'mystery-machine':51,
 'simpsons-sedan':52,'inspectormobile':53,'kaneda-bike':54,'cobra-hiss':55};
for(const {home,slot,id}of rows){
 assert.equal(slot,stableSlots[id],id+' changed its saved fleet slot');
 assert.equal(vehicleCurbHome(home),home,'Relocation must be idempotent');
 assert.equal(home.y,-.11);assert.equal(home.yaw,vehicleCurbYaw);assert(Math.sin(home.yaw)>.99,'South curb must face eastbound');
 assert(home.p[1]>venturaCenterZ(home.p[0]),id+' must use the south half of Ventura');
}
for(const home of fleetHomes)if(!ids.has(vehicleHomeId(home)))assert.equal(vehicleCurbHome(home),home,'Ordinary cars must retain their homes');
assert.equal(rows.filter(({home})=>home.p[0]>0&&home.p[0]<463).length,15);
assert.equal(rows.filter(({home})=>home.p[0]>539).length,5);

function obstacle(era,fleet,slot=-1){
 return (x,z,h)=>(era==='modern'?modernSiteObstacle(x,z,h):filmObstacle(x,z,h,era))||
  fleet.some((car,i)=>i!==slot&&car.power!=='ghost'&&carContains(car,x,z,h));
}
function tick(car,controls,era,blocked){advanceCar(car,controls,dt,era==='brick',blocked,false,era==='modern')}
function stop(car,era,blocked){for(let i=0;i<75;i++)tick(car,{brake:true},era,blocked);assert.equal(car.speed,0)}
function route(car){
 // A leftward S turn joins the eastbound traffic lane. The outer parked
 // ordinary cars remain present, so this lane lies beyond their full bodies.
 const body=carBody(car),offset=10.4-body.halfWidth-.35,radius=body.wheelbase/Math.tan(.57);
 const angle=Math.acos(1-offset/(2*radius)),steps=Math.ceil(angle*radius/.12),path=[at(car,0,0)];
 for(let i=1;i<=steps;i++){
  const a=angle*i/steps;path.push(at(car,radius*Math.sin(a),-radius*(1-Math.cos(a))));
 }
 const x=radius*Math.sin(angle),y=radius*(1-Math.cos(angle));
 for(let i=1;i<=steps;i++){
  const a=angle*i/steps;
  path.push(at(car,x+radius*(Math.sin(angle)-Math.sin(angle-a)),-y-radius*(Math.cos(angle-a)-Math.cos(angle))));
 }
 for(let x=.12;x<=14;x+=.12)path.push(at(car,2*radius*Math.sin(angle)+x,-offset));
 return path;
}
function drive(car,path,era,blocked,fleet,id){
 let nearest=0,stalled=0,lastAdvance=0,frames=0;
 const distance=i=>Math.hypot(path[i][0]-car.x,path[i][1]-car.z);
 for(;frames<1500&&nearest<path.length-4;frames++){
  const oldNearest=nearest,old=[car.x,car.z];
  while(nearest+1<path.length&&distance(nearest+1)<=distance(nearest))nearest++;
  if(nearest>oldNearest)lastAdvance=frames;
  const [tx,tz]=path[Math.min(nearest+9,path.length-1)],dx=tx-car.x,dz=tz-car.z;
  const direction=Math.atan2(dx,-dz)-car.yaw,error=Math.atan2(Math.sin(direction),Math.cos(direction));
  const handling=handlingFor(car);let lock=.65-(.65-(handling?.fastSteer??.26))*Math.min(1,Math.abs(car.speed)/18);
  if(handling?.steerSpeedLimit&&Math.abs(car.speed)>handling.steerSpeedLimit)lock*=handling.steerSpeedLimit/Math.abs(car.speed);
  const turn=Math.atan(carBody(car).wheelbase*2*Math.sin(error)/(Math.hypot(dx,dz)*SCALE))/lock;
  tick(car,{forward:car.speed<1.8,brake:car.speed>2.2,
   right:Math.max(0,Math.min(1,turn)),left:Math.max(0,Math.min(1,-turn))},era,blocked);
  assert(canRevealCar(car,fleet),era+' '+id+' body touched '+fleet.map((other,i)=>other!==car&&!canRevealCar(car,[other])?(vehicleHomeId(fleetHomes[i])||fleetHomes[i].name):null).filter(Boolean).join(', ')+' during pullout');
  stalled=Math.hypot(car.x-old[0],car.z-old[1])*SCALE<.002?stalled+1:0;
  assert(stalled<25&&frames-lastAdvance<120,`${era} ${id} stalled at ${[car.x,car.z,car.y].map(round)} (${nearest}/${path.length})`);
 }
 assert(nearest>=path.length-4,era+' '+id+' failed to join the road');return frames;
}

let parkedSamples=0,walkSamples=0,doors=0,roadTrips=0,flightTrips=0,lockedChecks=0;
const trips=[];
for(const era of eras){
 for(const {home,slot,id}of rows){
  const fleet=fleetHomes.map(createDriveState),car=fleet[slot],body=carBody(car),blocked=obstacle(era,fleet,slot);
  assert(canRevealCar(car,fleet),era+' '+id+' home overlaps another body or rotor');
  for(const a of [-1,-.5,0,.5,1])for(const side of [-1,-.5,0,.5,1]){
   const p=at(car,a*body.halfLength,side*body.halfWidth);
   assert.equal(heightAt(...p,car.y,0,era==='brick',era==='modern'),car.y,era+' '+id+' lacks road support');
   assert(!blocked(...p,car.y),era+' '+id+' overlaps a fixture');parkedSamples++;
  }
  // The passenger side faces the sidewalk. Walk from the curb to that door,
  // keeping the ordinary parked cars and the complete special fleet present.
  const pickup=at(car,body.doorAlong??0,body.halfWidth+.44);
  const start=[pickup[0],venturaCenterZ(pickup[0])+40+.5];
  let height=0;const samples=Math.max(1,Math.ceil(Math.hypot(start[0]-pickup[0],start[1]-pickup[1])/.35));
  for(let j=0;j<=samples;j++){
   const p=start.map((value,k)=>value+(pickup[k]-value)*j/samples),next=heightAt(...p,height,0,era==='brick',era==='modern');
   assert(next!==null&&next!==undefined&&Math.abs(next-height)<.35,era+' '+id+' blocks the curb approach');height=next;
   assert(!obstacle(era,fleet)(...p,height),era+' '+id+' requires walking through a vehicle');walkSamples++;
  }
  assert(canEnterCar(car,...pickup,height));assert.equal(nearestParkedCar(fleet,...pickup,height),slot,id+' door selects another car');
  const firstExit=carExitPoint(car,era==='brick',blocked,false,era==='modern');assert(firstExit&&canEnterCar(car,...firstExit.p,firstExit.height));doors++;
  if(isRewardVehicle(id)){
   const locked=createDriveState(home);locked.available=false;const snapshot=structuredClone(locked);
   assert(!carContains(locked,locked.x,locked.z,locked.y));assert(!canEnterCar(locked,...pickup,height));
   assert.equal(carExitPoint(locked,true),null);assert.equal(toggleVehicleFlight(locked).ok,false);assert.equal(activateCarPower(locked).ok,false);
   advanceCar(locked,{forward:true,right:true,rise:true},.25,true);assert.deepEqual(locked,snapshot);
   assert(!canRevealCar(locked,[],{x:locked.x,z:locked.z,y:locked.y}),'Walker must delay an earned spawn');
   assert(!canRevealCar(locked,[car]),'Active car must delay an earned spawn');
   assert(canRevealCar(locked,[{...car,available:false}]),'Locked cars must not occupy another earned space');lockedChecks++;
  }
  if(id==='airwolf'){
   assert(toggleVehicleFlight(car,blocked,era==='modern').ok);
   let frames=0;for(;frames<120&&car.y<.95;frames++)tick(car,{},era,blocked);
   assert(car.y>.90&&car.flightMode==='hover',era+' Airwolf could not lift clear of its parked home');
   assert(toggleVehicleFlight(car,blocked,era==='modern').ok);
   for(let i=0;i<240&&car.flightMode!=='drive';i++,frames++)tick(car,{},era,blocked);
   assert.equal(car.flightMode,'drive');assert(Math.abs(car.y-home.y)<.01);flightTrips++;
   trips.push({era,id,flight:true,frames,end:[car.x,car.z,car.y].map(round)});continue;
  }
  const reverse=id==='ferris-ferrari'?4.5:id==='batmobile-1989'?3.85:['delorean','a-team-van','inspectormobile'].includes(id)?2.45:0;
  if(reverse){
   let frames=0;const start=[car.x,car.z];
   for(;frames<500&&Math.hypot(car.x-start[0],car.z-start[1])*SCALE<reverse;frames++){
    tick(car,{reverse:Math.abs(car.speed)<.9,brake:Math.abs(car.speed)>1.15},era,blocked);
    assert(canRevealCar(car,fleet),id+' reverse maneuver touched another car');
   }
   assert(frames<500,id+' could not back into its clear parking gap');stop(car,era,blocked);
  }
  const frames=drive(car,route(car),era,blocked,fleet,id);stop(car,era,blocked);
  const exit=carExitPoint(car,era==='brick',blocked,false,era==='modern');assert(exit&&canEnterCar(car,...exit.p,exit.height));
  assert.equal(nearestParkedCar(fleet,...exit.p,exit.height),slot,id+' reentry selected another vehicle');
  trips.push({era,id,reverseMetres:reverse,frames,end:[car.x,car.z,car.y].map(round)});roadTrips++;
 }
 console.log(era+': 20 clear homes and doors, 19 keyboard pullouts, one Airwolf takeoff and landing.');
}

// Full rectangle SAT must catch crossing vehicles without enclosed corners.
const crossing=createDriveState(rows.find(row=>row.id==='optimus-prime').home);
assert(!canRevealCar(crossing,[{...crossing,yaw:crossing.yaw+Math.PI/2}]));
assert(canRevealCar(crossing,[{...crossing,y:crossing.y+carBody(crossing).height+1}]));
const aircraft=createDriveState(rows.find(row=>row.id==='airwolf').home),rotor=carBody(aircraft).mainRotor;
const beneath=at(aircraft,-rotor.center[2],3.8);
assert(canRevealCar(aircraft,[],{x:beneath[0],z:beneath[1],y:aircraft.y}),'Overhead rotor must allow a person underneath');
assert(!canRevealCar(aircraft,[],{x:beneath[0],z:beneath[1],y:aircraft.y+2.5}),'Elevated walker must delay a rotor spawn');

let canvases=0;
globalThis.document={createElement(tag){assert.equal(tag,'canvas');canvases++;
 return {width:0,height:0,getContext:()=>new Proxy({}, {get:(object,key)=>object[key]??(()=>{})})};
}};
const scene=new T.Scene(),motors=createMotorcars(scene),fleetRoot=scene.getObjectByName('Galleria motorcars');
const snapshot=()=>{
 const nodes=[],geometry=new Set(),materials=new Set(),textures=new Set();
 fleetRoot.traverse(node=>{nodes.push(node.uuid);if(node.geometry)geometry.add(node.geometry.uuid);
  for(const material of node.material?(Array.isArray(node.material)?node.material:[node.material]):[]){
   materials.add(material.uuid);for(const value of Object.values(material))if(value?.isTexture)textures.add(value.uuid);
  }
 });return {nodes:nodes.sort(),geometry:[...geometry].sort(),materials:[...materials].sort(),textures:[...textures].sort()};
};
const initialResources=snapshot(),actualModels=[];
for(const {home,slot,id}of rows){
 const model=motors.vehicleAt(slot),[x,z]=world(home.p);assert.equal(model.position.x,x);assert.equal(model.position.z,z);assert.equal(model.rotation.y,-home.yaw);
 model.updateWorldMatrix(true,true);const inverse=model.matrixWorld.clone().invert(),bounds=new T.Box3();
 model.traverse(node=>{
  for(let p=node;p&&p!==model.parent;p=p.parent)if(!p.visible)return;
  if(node.isMesh){node.geometry.computeBoundingBox();bounds.union(node.geometry.boundingBox.clone().applyMatrix4(new T.Matrix4().multiplyMatrices(inverse,node.matrixWorld)))}
 });
 assert([...bounds.min.toArray(),...bounds.max.toArray()].every(Number.isFinite));
 // Airwolf includes its broad overhead rotor; Truck 88 retains its tall aerial.
 // Both are measured rather than silently truncating the visible model to the
 // smaller conventional driving envelope.
 const halfWidth=Math.max(Math.abs(bounds.min.x),Math.abs(bounds.max.x));
 const offset=(venturaCenterZ(home.p[0])+40-home.p[1])*SCALE/Math.hypot(1,.06);
 assert(offset-halfWidth>.05,id+' visible model extends over the curb');
 assert(offset+halfWidth<12.4,id+' parked model extends beyond its side of Ventura');
 actualModels.push({id,slot,min:bounds.min.toArray().map(round),max:bounds.max.toArray().map(round)});
}
const shade=fleetRoot.getObjectByName('Tire contact shadows'),matrix=new T.Matrix4();
for(const {slot,id}of rows)if(isRewardVehicle(id))motors.setAvailable(slot,false);
for(const era of eras){
 motors.setEra(era);
 for(const {slot,id}of rows){assert.equal(motors.vehicleAt(slot).visible,!isRewardVehicle(id));shade.getMatrixAt(slot,matrix);
  assert.equal(matrix.elements[0]===0&&matrix.elements[5]===0&&matrix.elements[10]===0,isRewardVehicle(id));
 }
 motors.setWilderness(true);for(const {slot,id}of rows)assert.equal(motors.vehicleAt(slot).visible,id==='delorean');
 motors.setWilderness(false);
 for(const {slot,id}of rows)assert.equal(motors.vehicleAt(slot).visible,!isRewardVehicle(id));
}
for(const {id}of vehicleUnlockSteps){const slot=stableSlots[id];motors.setAvailable(slot,true);assert(motors.vehicleAt(slot).visible)}
const helicopter=stableSlots.airwolf,root=motors.vehicleAt(helicopter);
motors.setDriver(helicopter);assert(motors.advance(dt));motors.setAvailable(helicopter,false);
const stoppedTransforms=[];root.traverse(node=>stoppedTransforms.push(node.matrix.toArray().join(',')));
for(let i=0;i<60;i++)assert.equal(motors.advance(dt),false,'Locked Airwolf must not animate');
const afterTransforms=[];root.traverse(node=>afterTransforms.push(node.matrix.toArray().join(',')));assert.deepEqual(afterTransforms,stoppedTransforms);
motors.setWilderness(true);motors.setWilderness(false);assert(!root.visible);motors.setAvailable(helicopter,true);
assert.deepEqual(snapshot(),initialResources,'Availability must reuse every model, geometry, material and texture');
assert.equal(canvases,1,'Only the existing DeLorean dashboard creates a Canvas');
assert.deepEqual(await hashes(),testedSources,'Tested runtime changed while the checker was running');
const receipt={version:2,fleet:58,ordinaryCars:36,roofVehicles:2,specialVehicles:20,westOfSepulveda:15,eastOfSepulveda:5,
 orientation:'eastbound on the south Ventura curb',eras,parkedSamples,walkSamples,doors,roadTrips,flightTrips,lockedChecks,
 unchangedSlots:stableSlots,homes:rows.map(({home,slot,id})=>({id,slot,p:home.p,y:home.y,yaw:home.yaw})),
 trips,actualModels,availability:{defaultAvailable:true,normalCarsRetained:true,lockedCollisionEntryMotionPowerFlightRejected:true,
  occupiedSpawnDelayed:true,overheadRotorChecked:true,wildernessPreservesLocks:true,lockedAirwolfAnimationStopped:true,
  pooledShadowsHidden:true,resourcesStable:true,canvases},sourceFiles:testedSources,
 limitations:['Headless geometry and production physics checks; native photographs provide the separate visual review.']};
if(process.argv[2]){const output=resolve(process.argv[2]);await mkdir(dirname(output),{recursive:true});await writeFile(output,JSON.stringify(receipt,null,2)+'\n')}
console.log(JSON.stringify({fleet:58,specialVehicles:20,parkedSamples,walkSamples,doors,roadTrips,flightTrips,lockedChecks,resourcesStable:true}));
