// Focused execution of the real unlock, bookmark, portal and era controllers.
// Usage: node tools/check-vehicle-unlock-flow.mjs [OUTPUT_RECEIPT]
import assert from 'node:assert/strict';
import {readFile,writeFile,mkdir} from 'node:fs/promises';
import {createHash} from 'node:crypto';
import path from 'node:path';
import vm from 'node:vm';
import * as T from '../dist/vendor/three.module.min.js';
import * as plan from '../dist/plan.mjs';
import * as driving from '../dist/driving.mjs';
import {createVehicleObstacleIndex} from '../dist/vehicle-obstacle-index.mjs';
import * as travel from '../dist/time-travel.mjs';
import * as district from '../dist/district-plan.mjs';
import * as modern from '../dist/modern-galleria-plan.mjs';
import * as tower from '../dist/executive-tower-plan.mjs';
import * as freeway from '../dist/freeway-plan.mjs';
import * as nature from '../dist/wilderness.mjs';
import * as roof from '../dist/roof-walk.mjs';
import * as hayvenhurst from '../dist/hayvenhurst-reveal.mjs';
import {createMotorcars} from '../dist/motorcars.mjs';
import {createExplorationProgress} from '../dist/exploration-progress.mjs';
import {explorationCatalog,createExplorationObserver,vehicleProgressId} from '../dist/exploration-catalog.mjs';
import {vehicleUnlockSteps,vehicleUnlockThreshold} from '../dist/vehicle-unlocks.mjs';
import {vehicleLocationHint} from '../dist/vehicle-location-data.mjs';
import {vehicleCurbSpots} from '../dist/vehicle-curb-plan.mjs';
import {cartoonVehicleStops} from '../dist/cartoon-vehicles-plan.mjs';
import {movieStops,movieById,filmObstacle} from '../dist/movie-locations.mjs';
import {movieVehicleStops} from '../dist/movie-vehicles-plan.mjs';
import {deloreanHome,deloreanStop} from '../dist/delorean.mjs';
import {airwolfStop} from '../dist/airwolf-plan.mjs';
import {resetAirwolfMotion} from '../dist/delorean-flight.mjs';
import {holidayObstacle} from '../dist/holiday-court.mjs';
import {modernHolidayObstacle} from '../dist/modern-holiday-court-plan.mjs';
import {encinoOakGroundBlocked} from '../dist/encino-oak-plan.mjs';
import {losEncinosGroundBlocked} from '../dist/los-encinos-plan.mjs';
import {barrysCarBlocked} from '../dist/barrys-cars-plan.mjs';
import {vanNuysAirport} from '../dist/van-nuys-airport-plan.mjs';
import {imperialRooftop,imperialRooftopHeight} from '../dist/imperial-rooftop-plan.mjs';
import {archiveViews} from '../dist/visits.mjs';

const source=await readFile(new URL('../dist/walk.mjs',import.meta.url),'utf8');
// Balanced extraction follows the existing controller checker: strings,
// templates and comments cannot terminate a production function body.
function extract(marker,arrow=false){
 const start=source.indexOf(marker);assert(start>=0,'Missing production controller '+marker);
 const opening=source.indexOf('{',arrow?start:source.indexOf(')',start)+1);
 const semicolon=source.indexOf(';',start);
 if(arrow&&semicolon<opening)return source.slice(start,semicolon+1);
 let depth=0,quote=null,comment=null;
 for(let i=opening;i<source.length;i++){
  const ch=source[i],next=source[i+1];
  if(comment==='line'){if(ch==='\n')comment=null;continue}
  if(comment==='block'){if(ch==='*'&&next==='/'){comment=null;i++}continue}
  if(quote){if(ch==='\\'){i++;continue}if(ch===quote)quote=null;continue}
  if(ch==='/'&&next==='/'){comment='line';i++;continue}
  if(ch==='/'&&next==='*'){comment='block';i++;continue}
  if(ch==='\''||ch==='"'||ch==='`'){quote=ch;continue}
  if(ch==='{')depth++;
  if(ch==='}'&&--depth===0)return source.slice(start,i+1)+(arrow?';':'');
 }
 assert.fail('Unterminated production controller '+marker);
}
const names=['isFlying','showCar','syncVehicleUnlocks','nearbyCar','park','otherObstacle','vehicleObstacle','screenPortal',
 'enterWilderness','leaveWilderness','returnToTrail','changeFinish','recordDiscovery','updateProgress',
 'walkHeight','settleEraPose','legacyPlace','onTowerRoof','inTowerLobby','setTowerCabin','syncTimeControls','updateBookmark'];
const bindings=['vehicleId','cars','vehicleObstacles','pendingVehicleAnnouncements'].map(name=>{
 const line=source.match(new RegExp('^const '+name+'=[^\\n]+$','m'))?.[0];assert(line,'Missing production '+name+' initialization');
 return line.replace('const '+name+'=','globalThis.'+name+'=');
});
const resetBinding=source.match(/^\$\('reset'\)\.onclick=[^\n]+$/m)?.[0];assert(resetBinding);
const program=[...bindings,...names.map(name=>extract('function '+name+'(')),extract('const go=',true),resetBinding,
 extract("$('find-car').onclick=",true),'globalThis.flow={'+names.join(',')+',go};'].join('\n');
const hash=bytes=>createHash('sha256').update(bytes).digest('hex');
const files=['walk.mjs','vehicle-unlocks.mjs','exploration-progress.mjs','exploration-catalog.mjs','driving.mjs','motorcars.mjs',
 'vehicle-curb-plan.mjs','vehicle-location-data.mjs','delorean.mjs','movie-vehicles-plan.mjs','airwolf-plan.mjs'];
const hashes=async()=>Object.fromEntries(await Promise.all(files.map(async file=>[file,hash(await readFile(new URL('../dist/'+file,import.meta.url)))])));
const before=await hashes(),noop=()=>{};
const oldDocument=globalThis.document;
// Only the dashboard's drawing surface is adapted. All vehicle meshes,
// availability, road geometry and body/exit collision remain production code.
globalThis.document={createElement(tag){assert.equal(tag,'canvas');return {width:0,height:0,getContext:()=>new Proxy({},{get:(_target,key)=>key==='measureText'?text=>({width:String(text).length*8}):noop,set:()=>true})}}};
const allScenes=[],checks=[],check=name=>checks.push(name);
function storage(initial){let value=initial;return {getItem:()=>value??null,setItem:(_key,next)=>{value=next},read:()=>value}}
function harness(saved=storage()){
 const progress=createExplorationProgress({catalog:explorationCatalog,storage:saved}),scene=new T.Scene(),motors=createMotorcars(scene);
 allScenes.push(scene);const elements=new Map(),announcements=[],notices=[],classes=new Set();
 const location=new URL('https://galleria.example/?finish=1980s'),page={};page.self=page;page.top=page;
 const history={state:{},replaceState(state,_title,next){this.state=state;location.href=new URL(next,location.href).href}};
 const element=id=>{
  if(!elements.has(id))elements.set(id,{value:'',hidden:false,disabled:false,onclick:null,querySelector:key=>element(id+key),setAttribute:noop});
  return elements.get(id);
 };
 const ctx={...plan,...driving,...travel,...district,...modern,...tower,...freeway,...nature,...roof,...hayvenhurst,
  T,progress,discoveryObserver:createExplorationObserver(progress),vehicleUnlockThreshold,vehicleLocationHint,motors,scene,createVehicleObstacleIndex,
  movieStops,movieById,filmObstacle,deloreanHome,deloreanStop,archiveViews,resetAirwolfMotion,
  holidayObstacle,modernHolidayObstacle,encinoOakGroundBlocked,losEncinosGroundBlocked,barrysCarBlocked,vanNuysAirport,
  imperialRooftop,imperialRooftopHeight,cartoonVehicleStops,URL,window:page,location,history,
  $:element,document:{hidden:false},root:{dataset:{},querySelectorAll:()=>[],classList:{toggle(name,on){on?classes.add(name):classes.delete(name)}}},
  finishChoice:element('finish-choice'),timeChoice:element('time-choice'),eraButtons:[],
  timeTravel:travel.createTimeTravelState('brick'),driving:-1,carNearby:-1,ready:true,restartingGame:false,
  x:0,z:0,y:0,eyeY:0,yaw:0,pitch:0,viewId:null,walkFov:69,lensShift:0,leavingPhoto:false,dirty:false,
  liftY:0,towerLiftY:0,executiveLift:null,modernReturn:null,boothReturn:null,towerRide:null,
  deloreanSlot:driving.fleetHomes.findIndex(home=>home.profile==='DeLorean'),
  nextProgressSample:0,nextProgressPaint:0,progressUI:{render:noop},roofMixtape:{update:noop},carMixtape:{update:noop},
  vehicleUnlockUI:{enqueue(items){announcements.push(...items.map(item=>({...item}))) }},
  renderer:{shadowMap:{needsUpdate:false}},model:{setFinish:noop,setModern:noop,setChristmas:noop,setSnow:noop},
  modernWorld:{visible:true},wilderness:{setVisible(on){this.visible=on}},encinoOakModel:null,
  worldDamage:{floorAt:()=>undefined,clears:()=>false,setEra:noop,bindScene:noop,flush:noop},
  vehicleRamp:{setEra:noop},rampModel:null,retrowaveEnvironment:null,bikeWorld:null,
  bike:{active:()=>false,closeTunnel:noop,startAtCamarillo:noop},visits:{setFinish:noop},
  panel:{open:false,close(){this.open=false}},wheel:{clear:noop},canvas:{focus:noop},redrawStill:null,
  roofPlaces:[roof.roofAccess,roof.roofSkylight],
  releaseMovement:noop,stopGymRope:noop,stopTowerRide:noop,closeArcadeGames:noop,leaveBike:noop,syncBike:noop,settleRampForEra:noop,
  projectView:noop,updateLabels:noop,
  travelNotice(...copy){notices.push(copy)},
 };
 ctx.inWilderness=()=>ctx.timeTravel.era==='wilderness';ctx.in2000s=()=>ctx.timeTravel.era==='modern';
 ctx.bikeAvailable=()=>ctx.timeTravel.era==='photo';ctx.changeTime=value=>{ctx.timeChoice.value=value};
 ctx.driveMode=slot=>{ctx.driving=slot;motors.setDriver(slot)};
 ctx.finishChoice.value='brick';ctx.timeChoice.value='day';
 vm.createContext(ctx);vm.runInContext(program,ctx,{filename:'actual-vehicle-unlock-controllers.mjs'});
 ctx.cars.forEach((_car,slot)=>ctx.flow.showCar(slot));
 const away=()=>{[ctx.x,ctx.z]=plan.world([900,1200]);ctx.eyeY=ctx.y=0;ctx.viewId=null};away();
 // Include non-vehicle Easter eggs so this fixture can reach the new final
 // 85% milestone without manufacturing any locked vehicle discovery credit.
 const goals=['areas','interactions','props','eggs'].flatMap(group=>explorationCatalog[group].map(item=>[group,item.id]));let cursor=0;
 const earnTo=percent=>{
  while(progress.snapshot().percent<percent&&cursor<goals.length){progress.discover(...goals[cursor]);cursor++}
  assert(progress.snapshot().percent>=percent,'Fixture must earn its requested milestone');
 };
 return {ctx,flow:ctx.flow,progress,motors,scene,announcements,notices,elements,away,earnTo,saved};
}
const {fleetHomes}=driving,rewardSlots=vehicleUnlockSteps.map(step=>fleetHomes.findIndex(home=>home.id===step.id));
const specialSlots=fleetHomes.flatMap((home,index)=>home.id||home.profile==='DeLorean'?[index]:[]);
function assertLocked(h){
 for(const slot of rewardSlots){
  const car=h.ctx.cars[slot],id=fleetHomes[slot].id;if(h.progress.isVehicleUnlocked(id))continue;
  assert.equal(car.available,false,id+' remains unavailable');assert.equal(h.motors.vehicleAt(slot).visible,false,id+' remains invisible');
  assert.equal(driving.carContains(car,car.x,car.z,car.y+.3),false,id+' has no locked collision');
  assert.equal(driving.canEnterCar(car,car.x,car.z,car.y),false,id+' cannot be entered');
  assert.equal(driving.carExitPoint(car,true),null);
  const before=JSON.stringify(car);driving.advanceCar(car,{forward:true,left:true},.1,true,h.flow.vehicleObstacle);
  assert.equal(JSON.stringify(car),before,id+' cannot advance while locked');
  assert.equal(driving.activateCarPower(car).ok,false);assert.equal(driving.toggleVehicleFlight(car).ok,false);
 }
}
function stopFor(slot){
 const home=fleetHomes[slot];if(home.profile==='DeLorean')return deloreanStop;
 if(home.id==='airwolf')return airwolfStop;
 return cartoonVehicleStops.find(stop=>stop.vehicleId===home.id)||movieVehicleStops.find(stop=>stop.vehicleId===home.id)||{id:'vehicle-'+home.id,vehicleId:home.id,
  p:home.p,target:[home.p[0],home.p[1]+1],height:home.y??0,level:0,pitch:0,outdoor:true,shared:true};
}
function assertArrival(h,slot){
 const car=h.ctx.cars[slot],[gx,gz]=plan.grid([h.ctx.x,h.ctx.z]);
 assert(driving.canEnterCar({...car,available:true},gx,gz,h.ctx.y),fleetHomes[slot].name+' arrival reaches its actual door');
 assert(!h.flow.otherObstacle(gx,gz,h.ctx.y,.12),'Vehicle bookmark arrival must have clear actual walking space');
 assert.equal(h.ctx.driving,-1,'A bookmark never enters the vehicle automatically');
}
const h=harness();assert.equal(h.ctx.cars.filter(car=>car.available).length,42);
assert.equal(fleetHomes.filter((_home,slot)=>h.motors.vehicleAt(slot).visible).length,42);assertLocked(h);
for(const slot of rewardSlots){Object.assign(h.ctx.cars[slot],driving.createDriveState(fleetHomes[slot]));h.flow.showCar(slot)}
assertLocked(h);check('Fresh startup shows 42 available vehicles, including both rooftop cartoons, and keeps all 16 reward physics/render gates closed after resets');

// Keep the opening mall visit quiet. The production controller must leave
// reward meshes hidden and its announcement queue empty below ten percent.
{
 const quiet=harness();quiet.earnTo(9);quiet.flow.syncVehicleUnlocks();
 assert.equal(quiet.progress.snapshot().percent,9);
 assert.equal(quiet.announcements.length,0);assert.equal(quiet.ctx.pendingVehicleAnnouncements.size,0);
 assert.equal(quiet.ctx.cars.filter(car=>car.available).length,42);assertLocked(quiet);
 quiet.earnTo(10);quiet.flow.syncVehicleUnlocks();
 assert.equal(quiet.announcements.length,1);assert.equal(quiet.announcements[0].id,'ecto-1');
 assert.equal(quiet.announcements[0].percent,10);assert.equal(quiet.ctx.cars[rewardSlots[0]].available,true);
 check('Actual startup stays quiet through nine percent and reveals only Ecto-1 at ten percent');
}

// A pending restart cannot discover its current scene, save new progress or
// reveal/announce an earned vehicle while the old document is departing.
{
 const reset=harness();reset.earnTo(10);reset.ctx.restartingGame=true;
 const before={progress:reset.progress.snapshot(),saved:reset.saved.read(),cars:JSON.stringify(reset.ctx.cars),
  sample:reset.ctx.nextProgressSample,paint:reset.ctx.nextProgressPaint};
 let paints=0;reset.ctx.progressUI.render=()=>{paints++};
 assert.equal(reset.flow.recordDiscovery('eggs','roof-mixtape'),false);
 reset.flow.updateProgress(1000);reset.flow.updateProgress(10000);
 assert.deepEqual(reset.progress.snapshot(),before.progress);assert.equal(reset.saved.read(),before.saved);
 assert.equal(JSON.stringify(reset.ctx.cars),before.cars);assert.equal(reset.announcements.length,0);assert.equal(paints,0);
 assert.equal(reset.ctx.nextProgressSample,before.sample);assert.equal(reset.ctx.nextProgressPaint,before.paint);
 assert.equal(reset.motors.vehicleAt(rewardSlots[0]).visible,false);
 reset.ctx.restartingGame=false;reset.ctx.panel.open=true;reset.flow.updateProgress(10001);
 assert.equal(reset.ctx.cars[rewardSlots[0]].available,true);assert.equal(reset.announcements[0].id,'ecto-1');
 assert.equal(paints,1,'A canceled restart can resume the pending reward and journal paint');
 check('Restart guard blocks discovery, storage, sampling, rewards and announcements; resuming preserves the earned reward');
}

// All locked reward destinations are valid visits to empty reserved spaces.
for(const slot of rewardSlots){
 const snapshot=h.progress.snapshot(),pose=JSON.stringify(h.ctx.cars[slot]);
 assert(h.flow.go(stopFor(slot),false),fleetHomes[slot].name+' locked bookmark has a clear reserved space');
 assertArrival(h,slot);assert.equal(JSON.stringify(h.ctx.cars[slot]),pose);assert.deepEqual(h.progress.snapshot(),snapshot);
 assert.equal(h.notices.at(-1)[1],vehicleLocationHint(fleetHomes[slot].id),'Locked bookmark supplies this vehicle\'s actual landmark clue');
 assertLocked(h);
}
assert.equal(h.announcements.length,0);check('Sixteen locked bookmarks visit landmark parking and give matching clues without granting, moving or entering vehicles');
h.away();
for(let index=0;index<vehicleUnlockSteps.length;index++){
 const step=vehicleUnlockSteps[index],slot=rewardSlots[index];h.earnTo(step.percent);
 // The live one-second progress paint reaches the real sync controller even
 // while an unrelated reader is open; the UI controls its own display pause.
 h.ctx.panel.open=true;h.flow.updateProgress((index+1)*1000);h.ctx.panel.open=false;
 assert.equal(h.ctx.cars[slot].available,true,step.id+' milestone reveals the vehicle');
 assert.equal(h.motors.vehicleAt(slot).visible,true);
 assert.equal(h.announcements.length,index+1);assert.equal(h.announcements[index].id,step.id);
 h.flow.syncVehicleUnlocks();assert.equal(h.announcements.length,index+1,'Repeated paints cannot repeat announcements');assertLocked(h);
}
assert.equal(h.ctx.cars.filter(car=>car.available).length,58);check('All sixteen actual progress paints reveal one reward and drain one announcement, with no repeats');

for(const slot of specialSlots){assert(h.flow.go(stopFor(slot),false),fleetHomes[slot].name+' unlocked bookmark succeeds');assertArrival(h,slot)}
check('All twenty-two specialty bookmarks, including both rooftop cartoons and twenty distributed vehicles, reach their actual doors');
for(const stop of cartoonVehicleStops){
 const rooftop=harness(),slot=fleetHomes.findIndex(home=>home.id===stop.vehicleId);
 assert(rooftop.flow.go(stop),'The rooftop bookmark starts in the 1980s');
 const pose=[rooftop.ctx.x,rooftop.ctx.z,rooftop.ctx.y];assert.equal(rooftop.ctx.y,stop.height);
 assert.equal(rooftop.ctx.location.hash,'#'+stop.id);
 for(const [era,year] of [['modern','2000s'],['brick','1980s']]){
  assert(rooftop.flow.changeFinish(era,true),'The rooftop bookmark can change to '+year);
  assert.equal(rooftop.ctx.viewId,stop.id,'Shared cartoon bookmark keeps its view identity across eras');
  assert.equal(rooftop.ctx.location.hash,'#'+stop.id,'The actual bookmark writer keeps the cartoon URL hash');
  assert.equal(rooftop.ctx.location.searchParams.get('finish'),year);
  assert.deepEqual([rooftop.ctx.x,rooftop.ctx.z,rooftop.ctx.y],pose,'Era changes retain the actual top-deck arrival');
  assertArrival(rooftop,slot);
 }
}
check('Both cartoon bookmarks retain their view ID, URL hash, roof height and actual door through 1980s to 2000s to 1980s');
{
 const slot=fleetHomes.findIndex(home=>home.id==='a-team-van'),car=h.ctx.cars[slot],home={...car},ordinary={...h.ctx.cars[0]};
 Object.assign(h.ctx.cars[0],{x:home.x,z:home.z,y:home.y,yaw:home.yaw});h.flow.showCar(0);
 Object.assign(car,{x:ordinary.x,z:ordinary.z,y:ordinary.y,yaw:ordinary.yaw});h.flow.showCar(slot);
 assert(h.flow.go(stopFor(slot),false));assertArrival(h,slot);
 assert.equal(car.x,ordinary.x);assert.equal(car.z,ordinary.z,'A moved bookmark must not reset the vehicle to its curb');
 Object.assign(car,home);Object.assign(h.ctx.cars[0],ordinary);h.flow.showCar(slot);h.flow.showCar(0);
}
check('Moved unlocked bookmarks follow the actual parked pose without resetting the car');

for(const kind of ['walker','car']){
 const occupied=harness(),slot=rewardSlots[0],candidate=occupied.ctx.cars[slot];
 const blocker=occupied.ctx.cars[0],original={...blocker};
 if(kind==='walker'){[occupied.ctx.x,occupied.ctx.z]=plan.world([candidate.x,candidate.z]);occupied.ctx.y=occupied.ctx.eyeY=candidate.y}
 else{Object.assign(blocker,{x:candidate.x,z:candidate.z,y:candidate.y,yaw:candidate.yaw});occupied.flow.showCar(0)}
 occupied.earnTo(10);occupied.flow.syncVehicleUnlocks();
 assert(occupied.progress.isVehicleUnlocked('ecto-1'));assert.equal(candidate.available,false);assert.equal(occupied.motors.vehicleAt(slot).visible,false);
 assert.equal(occupied.announcements.length,0,'An occupied empty space must not announce a vehicle before it appears');
 assert(occupied.ctx.pendingVehicleAnnouncements.has('ecto-1'),'The earned announcement waits for a clear parking space');
 occupied.flow.syncVehicleUnlocks();assert.equal(occupied.announcements.length,0);
 if(kind==='walker')occupied.away();else{Object.assign(blocker,original);occupied.flow.showCar(0)}
 occupied.flow.syncVehicleUnlocks();assert.equal(candidate.available,true);assert.equal(occupied.motors.vehicleAt(slot).visible,true);
 assert.equal(occupied.announcements.length,1);assert.equal(occupied.announcements[0].id,'ecto-1');
 assert.equal(occupied.ctx.pendingVehicleAnnouncements.has('ecto-1'),false);
 occupied.flow.syncVehicleUnlocks();assert.equal(occupied.announcements.length,1,'A revealed car announces only once');
 check('Occupied '+kind+' space defers both the real vehicle and its announcement until clear, then announces once');
}

const eras=harness();eras.earnTo(10);eras.flow.syncVehicleUnlocks();eras.ctx.timeTravel=travel.unlockTimeTravel(eras.ctx.timeTravel);
for(const era of ['photo','modern','brick']){
 for(const slot of rewardSlots.slice(1))eras.ctx.cars[slot].airborne=true;
 assert(eras.flow.changeFinish(era));assertLocked(eras);assert(eras.motors.vehicleAt(rewardSlots[0]).visible);
 const saved=eras.progress.snapshot();eras.elements.get('reset').onclick();assert.deepEqual(eras.progress.snapshot(),saved);assertLocked(eras);
 eras.elements.get('find-car').onclick();assert.deepEqual(eras.progress.snapshot(),saved);assertLocked(eras);
}
assert(eras.flow.changeFinish('wilderness'));
for(let slot=0;slot<fleetHomes.length;slot++)assert.equal(eras.motors.vehicleAt(slot).visible,slot===eras.ctx.deloreanSlot);
eras.earnTo(15);eras.flow.syncVehicleUnlocks();assert.equal(eras.motors.vehicleAt(rewardSlots[1]).visible,false,'A newly earned reward stays hidden in the 1880s');
const wildernessSaved=eras.progress.snapshot();eras.elements.get('reset').onclick();assert.deepEqual(eras.progress.snapshot(),wildernessSaved);
assert(eras.flow.changeFinish('photo'));assert(eras.motors.vehicleAt(rewardSlots[0]).visible&&eras.motors.vehicleAt(rewardSlots[1]).visible);assertLocked(eras);
check('Actual era changes, wilderness travel, reset-view and find-car preserve earned and locked states');

function crossScreen(run){
 const room=plan.pacificAuditorium;
 run.ctx.timeTravel=travel.createTimeTravelState('brick');run.ctx.finishChoice.value='brick';run.ctx.driving=-1;run.ctx.y=run.ctx.eyeY=2*plan.RISE;
 const from=room.point(room.middle,room.portal.depth-.06),to=room.point(room.middle,room.portal.depth+.04);
 [run.ctx.x,run.ctx.z]=plan.world(from);run.ctx.viewId='cinema-screen';
 assert(room.portalEntered(...from,...to));return run.flow.screenPortal(...from,...to);
}
const portal=harness(),timeSlot=portal.ctx.deloreanSlot;
assert(portal.flow.go(deloreanStop,false));assertArrival(portal,timeSlot);
assert.equal(portal.ctx.y,-.11,'The time-machine bookmark uses the actual Ventura curb height');
assert(crossScreen(portal));assertArrival(portal,timeSlot);
assert.deepEqual([portal.ctx.cars[timeSlot].x,portal.ctx.cars[timeSlot].z],fleetHomes[timeSlot].p);
assert(portal.progress.has('portals','cinema-screen')&&portal.progress.has('eggs','theater-portal'));
check('The time-machine bookmark and actual cinema screen crossing arrive beside the relocated curb DeLorean');
{
 const occupied=harness(),slot=occupied.ctx.deloreanSlot,timeCar=occupied.ctx.cars[slot],blocker=occupied.ctx.cars[0],oldOrdinary={...blocker};
 Object.assign(blocker,{x:timeCar.x,z:timeCar.z,y:timeCar.y,yaw:timeCar.yaw});occupied.flow.showCar(0);
 Object.assign(timeCar,{x:oldOrdinary.x,z:oldOrdinary.z,y:oldOrdinary.y,yaw:oldOrdinary.yaw});occupied.flow.showCar(slot);
 const kept=[timeCar.x,timeCar.z,timeCar.y,timeCar.yaw];
 assert(crossScreen(occupied));assertArrival(occupied,slot);assert.deepEqual([timeCar.x,timeCar.z,timeCar.y,timeCar.yaw],kept);
 assert(occupied.progress.has('portals','cinema-screen'));
 check('An occupied DeLorean curb preserves the moved car and takes the portal visitor to its real parked position');
}
{
 const blocked=harness();blocked.earnTo(85);blocked.flow.syncVehicleUnlocks();
 const slot=blocked.ctx.deloreanSlot,timeCar=blocked.ctx.cars[slot],ordinary=blocked.ctx.cars[0],oldOrdinary={...ordinary};
 Object.assign(ordinary,{x:timeCar.x,z:timeCar.z,y:timeCar.y,yaw:timeCar.yaw});blocked.flow.showCar(0);
 Object.assign(timeCar,{x:oldOrdinary.x,z:oldOrdinary.z,y:oldOrdinary.y,yaw:oldOrdinary.yaw});blocked.flow.showCar(slot);
 const truckSlot=fleetHomes.findIndex(home=>home.id==='optimus-prime');
 Object.assign(blocked.ctx.cars[truckSlot],{x:timeCar.x,z:timeCar.z,y:timeCar.y,yaw:timeCar.yaw});blocked.flow.showCar(truckSlot);
 const old=[timeCar.x,timeCar.z,timeCar.y,timeCar.yaw],snapshot=blocked.progress.snapshot();
 assert(crossScreen(blocked),'A blocked crossing is consumed without pushing through the screen');
 assert.equal(blocked.ctx.viewId,'cinema-screen');assert.equal(blocked.ctx.y,2*plan.RISE);
 assert.deepEqual([timeCar.x,timeCar.z,timeCar.y,timeCar.yaw],old);assert.deepEqual(blocked.progress.snapshot(),snapshot);
 assert(!blocked.notices.some(([title])=>title.startsWith('Back to')),'Failed arrival cannot show a success announcement');
 check('A blocked real DeLorean exit leaves the visitor at the screen without moving the car or granting portal credit');
}

const catchupStore=storage(JSON.stringify({version:1,discovered:{areas:explorationCatalog.areas.map(area=>area.id)}}));
const catchup=harness(catchupStore);catchup.flow.syncVehicleUnlocks();assert.equal(catchup.announcements.length,9);
const reloaded=harness(catchupStore);reloaded.flow.syncVehicleUnlocks();assert.equal(reloaded.announcements.length,0);
check('Migrated saved progress opens its nine eligible rewards and announcements do not replay on reload');
assert.deepEqual(await hashes(),before,'Controller or geometry sources changed during the focused flow check');
globalThis.document=oldDocument;
const result={release:174,status:'PASS',sourceFiles:before,checks:checks.length,details:checks,
 startup:{available:42,locked:16,firstRewardPercent:10,lastRewardPercent:85},milestones:16,lockedBookmarks:16,specialBookmarks:22,landmarkHomes:vehicleCurbSpots.length,
 actualControllers:names.concat('go','reset binding','find-car binding'),actualMotorcars:true,actualDrivingPhysics:true,
 limitations:['Canvas, unrelated UI/scenery controls and damage persistence use adapters; this does not measure GPU rendering or browser layout.']};
if(process.argv[2]){const output=path.resolve(process.argv[2]);await mkdir(path.dirname(output),{recursive:true});await writeFile(output,JSON.stringify(result,null,2)+'\n')}
console.log(JSON.stringify(result));
