// Focused rooftop discovery, persistence and real vehicle-entry controller checks.
import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
import vm from 'node:vm';
import {fleetHomes,createDriveState,nearestParkedCar,carExitPoint,canEnterCar,carContains} from '../dist/driving.mjs';
import {cartoonVehicleHomes,cartoonVehicleStops} from '../dist/cartoon-vehicles-plan.mjs';
import {explorationCatalog,vehicleProgressId,createExplorationObserver} from '../dist/exploration-catalog.mjs';
import {createExplorationProgress} from '../dist/exploration-progress.mjs';
import {vehicleUnlockSteps,isRewardVehicle} from '../dist/vehicle-unlocks.mjs';
import {vehicleCurbHome,vehicleCurbSpots} from '../dist/vehicle-curb-plan.mjs';
import {northRoofLaunch} from '../dist/north-parking.mjs';
import {garageDeckRise} from '../dist/north-garage-stairs.mjs';
import {world,grid} from '../dist/plan.mjs';
import {createTimeTravelState,unlockTimeTravel,requestEraChange} from '../dist/time-travel.mjs';

const establishedIds=[...Array.from({length:33},(_,i)=>'car-'+i),
 'delorean','ecto-1','a-team-van','tmnt-van','ferris-ferrari','kitt','batmobile-1989','optimus-prime',
 'lafd-truck-88','angelyne-corvette','montana-realty-van','car-44','car-45','car-46','airwolf',
 'jurassic-explorer','thundertank','benny-cab','mystery-machine','simpsons-sedan','inspectormobile','kaneda-bike','cobra-hiss'];
assert.deepEqual(fleetHomes.slice(0,56).map(vehicleProgressId),establishedIds,'All prior journal identities keep their fleet slots');
assert.deepEqual(fleetHomes.slice(56).map(vehicleProgressId),['flintstones-car','jetsons-car']);
assert.equal(fleetHomes.length,58);assert.equal(vehicleUnlockSteps.length,16);assert.equal(vehicleCurbSpots.length,20);
assert.equal(explorationCatalog.cars.length,58);assert.equal(explorationCatalog.specials.length,22);
const saved=new Map(),storage={getItem:key=>saved.get(key)??null,setItem:(key,value)=>saved.set(key,value)};
const fresh=storage=>{
 const progress=createExplorationProgress({catalog:explorationCatalog,storage});
 return {progress,observer:createExplorationObserver(progress)};
};
const gatedCars=progress=>fleetHomes.map((home,index)=>({...createDriveState(home),available:progress.isVehicleUnlocked(vehicleProgressId(home,index))}));
let rooftopCases=0;
for(const era of ['brick','photo','modern'])for(const home of cartoonVehicleHomes){
 const {progress,observer}=fresh(null),cars=gatedCars(progress),slot=fleetHomes.findIndex(item=>item.id===home.id),stop=cartoonVehicleStops.find(item=>item.vehicleId===home.id);
 assert.equal(vehicleCurbHome(home),home,'The new roof home is not relocated to Ventura');
 assert.equal(home.y,northRoofLaunch.roof);assert.equal(home.y,4*garageDeckRise);
 assert.equal(isRewardVehicle(home.id),false);assert(progress.isVehicleUnlocked(home.id));
 assert.equal(cars.filter(car=>car.available).length,42);assert.equal(cars.filter(car=>!car.available).length,16);
 assert.equal(explorationCatalog.cars.find(item=>item.id===home.id)?.label,home.name);
 assert.equal(explorationCatalog.specials.find(item=>item.id===home.id)?.label,home.name);
 assert(stop&&stop.shared&&stop.outdoor&&stop.regional,'The shared roof bookmark describes the actual vehicle');
 assert.equal(stop.height,home.y);assert(canEnterCar(cars[slot],...stop.p,stop.height),'The bookmark reaches the vehicle entrance');
 const state={era,gx:stop.p[0],gz:stop.p[1],height:home.y,yaw:0,cars};
 for(const height of [0,home.y-garageDeckRise,home.y+garageDeckRise]){
  observer.sample({...state,height});assert.equal(progress.has('specialFound',home.id),false,'Another deck cannot discover '+home.id);
 }
 observer.sample({...state,era:'wilderness'});assert.equal(progress.has('specialFound',home.id),false,'The developed-era car stays hidden from wilderness discoveries');
 observer.sample(state);assert(progress.has('specialFound',home.id),'The rooftop car is found from its door in '+era);
 assert.equal(progress.has('cars',home.id),false,'Finding a car is not driving it');
 assert.equal(observer.recordDriving(slot,1.3),false);assert.equal(observer.recordDriving(slot,.69),false);
 assert.equal(observer.recordDriving(slot,.01),true);assert(progress.has('cars',home.id));assert(progress.has('specialDriven',home.id));
 assert.equal(observer.recordDriving(slot,10),false,'Repeated driving adds no duplicate credit');rooftopCases++;
}

// A previously saved journal keeps its IDs and earned rewards as the catalogue grows.
storage.setItem('galleria-exploration-v1',JSON.stringify({version:2,
 discovered:{cars:['car-0','delorean','airwolf'],specialFound:['delorean','airwolf'],specialDriven:['delorean','airwolf'],areas:['classic-atrium']},
 unlockedVehicles:['airwolf','ecto-1']}));
const restored=fresh(storage);
for(const id of ['car-0','delorean','airwolf'])assert(restored.progress.has('cars',id));
for(const id of ['airwolf','ecto-1'])assert(restored.progress.isVehicleUnlocked(id));
for(const home of cartoonVehicleHomes){
 const slot=fleetHomes.findIndex(item=>item.id===home.id);
 assert(restored.progress.isVehicleUnlocked(home.id));assert.equal(restored.progress.has('cars',home.id),false);
 assert(restored.observer.recordDriving(slot,2));
}
const reloaded=fresh(storage);
for(const home of cartoonVehicleHomes){assert(reloaded.progress.has('cars',home.id));assert(reloaded.progress.has('specialDriven',home.id))}
reloaded.progress.reset();
assert.equal(reloaded.observer.recordDriving(56,1.25),false);reloaded.progress.reset();
assert.equal(reloaded.observer.recordDriving(56,.75),false,'Reset also clears the observer partial-distance accumulator');
assert.equal(reloaded.observer.recordDriving(56,1.25),true);
reloaded.progress.reset();
for(const home of cartoonVehicleHomes){assert(reloaded.progress.isVehicleUnlocked(home.id));assert.equal(reloaded.progress.has('cars',home.id),false)}
assert.equal(gatedCars(reloaded.progress).filter(car=>car.available).length,42);
assert.equal(reloaded.progress.snapshot().unlockedVehicles.length,0);

// Run the actual entry branch, with real parked-car selection and door physics.
// Rendering callbacks are adapters; the DeLorean identity guard is production code.
const source=await readFile(new URL('../dist/walk.mjs',import.meta.url),'utf8');
const start=source.indexOf('function toggleCar('),end=source.indexOf('\n}',start);
assert(start>=0&&end>start,'Production toggleCar is extractable');
const toggleSource=source.slice(start,end+2),noop=()=>{};
function enter(home){
 const {progress}=fresh(null),cars=gatedCars(progress),slot=fleetHomes.findIndex(item=>home.id?item.id===home.id:item.profile==='DeLorean');
 const blockers=(x,z,y)=>cars.some((car,index)=>index!==slot&&carContains(car,x,z,y));
 const door=carExitPoint(cars[slot],true,blockers,false,false);assert(door,'A physical entry door exists');
 const [x,z]=world(door.p),records=[],notices=[];
 const ctx={ready:true,driving:-1,cars,x,z,y:door.height,eyeY:door.height,yaw:0,pitch:0,
  timeTravel:createTimeTravelState(),deloreanSlot:fleetHomes.findIndex(item=>item.profile==='DeLorean'),
  grid,world,unlockTimeTravel,carExitPoint,otherObstacle:blockers,finishChoice:{value:'brick'},
  inWilderness:()=>false,in2000s:()=>false,park:noop,walkFov:69,lensShift:0,leavingPhoto:false,dirty:false,
  recordDiscovery:(group,id)=>records.push([group,id]),syncTimeControls:noop,
  travelNotice:(...args)=>notices.push(args),projectView:noop,updateLabels:noop,canvas:{focus:noop}};
 ctx.nearbyCar=(gx,gz)=>nearestParkedCar(cars,gx,gz,ctx.y);ctx.driveMode=index=>{ctx.driving=index};
 vm.createContext(ctx);vm.runInContext(toggleSource+'\ntoggleCar();',ctx);
 assert.equal(ctx.driving,slot,'Actual entry chooses '+home.name);
 return {ctx,records,notices};
}
for(const home of cartoonVehicleHomes){
 const {ctx,records,notices}=enter(home);
 assert.equal(ctx.timeTravel.unlocked,false,'Entering '+home.name+' does not unlock time travel');
 assert.equal(requestEraChange(ctx.timeTravel,'wilderness').allowed,false);
 assert.equal(records.some(([,id])=>id==='pines-sign'),false);assert.equal(notices.length,0);
}
const timeMachine=enter(fleetHomes.find(home=>home.profile==='DeLorean'));
assert.equal(timeMachine.ctx.timeTravel.unlocked,true,'The original DeLorean entry still unlocks time travel');
assert(timeMachine.records.some(([,id])=>id==='pines-sign'));assert.equal(timeMachine.notices.length,1);
console.log(JSON.stringify({status:'PASS',fleet:58,existingIdentities:56,newVehicles:2,rooftopEraCases:rooftopCases,
 availableFromStart:42,lockedRewards:16,specialtyGoals:22,
 checks:['All prior vehicle identities remain stable','Real rooftop bookmarks and door discovery in all three eras',
  'Wrong-floor and wilderness discovery guards','Two-metre driving threshold and duplicate guard',
  'Saved progress migration, reload and reset','Actual entry controller keeps Jetsons and Flintstones separate from DeLorean time travel']}));
