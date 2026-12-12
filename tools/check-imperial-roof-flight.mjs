// Production movement from an airborne approach to the retained studio roof,
// then on foot to the hidden glove and back to either aircraft.
import assert from 'node:assert/strict';
import {SCALE,heightAt} from '../dist/plan.mjs';
import {advanceCar,createDriveState,carBody,carContains,carExitPoint,canEnterCar,
 fleetHomes,nearestParkedCar,toggleVehicleFlight,toggleDeLoreanFlight} from '../dist/driving.mjs';
import {airwolfHome,airwolfDimensions} from '../dist/airwolf-plan.mjs';
import {imperialRooftop as roof,imperialRooftopHeight,imperialRooftopBlocked} from '../dist/imperial-rooftop-plan.mjs';
import {animationStudio} from '../dist/animation-studio-plan.mjs';
import {flightSolidHeight,vehicleSolidHeight,rotorClear} from '../dist/delorean-flight.mjs';
import {wildernessHeightAt,wildernessSolidHeight} from '../dist/wilderness.mjs';
import {worldDamage} from '../dist/world-damage.mjs';

const clear=()=>false,dt=1/40;
const deloreanHome=fleetHomes.find(home=>home.profile==='DeLorean');
const eras=[{name:'brick',damage:'brick',modern:false,open:true},
 {name:'photo',damage:'white',modern:false,open:false},
 {name:'modern',damage:'2000s',modern:true,open:false}];
const near=(a,b,message,tolerance=.025)=>assert(Math.abs(a-b)<tolerance,`${message}: ${a} versus ${b}`);
let movementFrames=0,walkingSamples=0,bodySamples=0,rotorSamples=0;
function tick(car,controls,era,blocked=clear,wilderness=false){
 advanceCar(car,controls,dt,era.open,blocked,wilderness,era.modern);movementFrames++;
 assert(Number.isFinite(car.x+car.z+car.y+car.yaw),'Movement must remain finite');
}
function run(car,seconds,controls,era,blocked=clear,wilderness=false){
 for(let i=0;i<Math.ceil(seconds/dt);i++)tick(car,controls,era,blocked,wilderness);
}
function hover(home,p=roof.pad.center,y=roof.height+8,yaw=roof.pad.yaw){
 return Object.assign(createDriveState({...home,p,y,yaw}),
  {flightMode:'hover',flightBlend:1,hoverTarget:y,flightTakeoff:false});
}
function local(car,side,along){
 const s=Math.sin(car.yaw),c=Math.cos(car.yaw);
 return [car.x+(side*c+along*s)/SCALE,car.z+(side*s-along*c)/SCALE];
}
function volumeClear(car){
 const body=carBody(car),longitudinal=Math.ceil(body.halfLength*2/.25),lateral=Math.ceil(body.halfWidth*2/.25);
 // Independent dense samples cover the entire parked body, including the
 // tail. A center-only landing check would miss all four roof edges.
 for(let i=0;i<=longitudinal;i++)for(let j=0;j<=lateral;j++){
  const p=local(car,-body.halfWidth+j*body.halfWidth*2/lateral,-body.halfLength+i*body.halfLength*2/longitudinal);
  assert.equal(imperialRooftopHeight(...p,car.y,{vehicle:true,bodyHeight:body.height,margin:0}),roof.height,'Every part of the landed footprint must have the actual deck below it');
  assert(!imperialRooftopBlocked(...p,car.y,body.height,0,true),'Aircraft body intersects a rooftop obstacle');bodySamples++;
 }
 if(!body.mainRotor)return;
 assert(rotorClear(car,car.x,car.z,car.y,car.yaw,clear,false,body),'Production rotor clearance must accept the parked pad');
 const cp=Math.cos(car.pitch),sp=Math.sin(car.pitch),cr=Math.cos(car.roll),sr=Math.sin(car.roll),cy=Math.cos(car.yaw),sy=Math.sin(car.yaw);
 const freePoint=([x,y,z])=>{
  // Independent YXZ projection of the rendered helicopter, not the cached
  // disk probes in the movement resolver.
  const rx=x*cr-y*sr,ry=x*sr+y*cr,py=ry*cp-z*sp,pz=ry*sp+z*cp;
  assert(!imperialRooftopBlocked(car.x+(rx*cy-pz*sy)/SCALE,car.z+(rx*sy+pz*cy)/SCALE,car.y+py-.04,.08,0,true),'A rendered rotor intersects the glove, service block or parapet');rotorSamples++;
 };
 for(const r of [0,.25,.5,.75,1])for(let i=0;i<96;i++){
  const a=i/96*Math.PI*2,rotor=airwolfDimensions.mainRotor;
  freePoint([rotor.center[0]+r*rotor.radius*Math.cos(a),rotor.center[1],rotor.center[2]+r*rotor.radius*Math.sin(a)]);
 }
 for(let i=0;i<96;i++){
  const a=i/96*Math.PI*2,rotor=airwolfDimensions.tailRotor;
  freePoint([rotor.center[0],rotor.center[1]+rotor.radius*Math.cos(a),rotor.center[2]+rotor.radius*Math.sin(a)]);
 }
}
function walk(points,car,era){
 let y=car.y;
 for(let segment=1;segment<points.length;segment++){
  const a=points[segment-1],b=points[segment],steps=Math.ceil(Math.hypot(b[0]-a[0],b[1]-a[1])*SCALE/.10);
  for(let i=0;i<=steps;i++){
   const p=a.map((v,j)=>v+(b[j]-v)*i/steps),next=heightAt(...p,y,0,era.open,era.modern);
   assert(Number.isFinite(next),`${era.name} roof walking blocked at ${p}`);
   near(next,roof.height,'Walking remains on the roof');
   assert(!carContains(car,...p,next,.20),'The path to the glove crosses the aircraft body');
   assert(!imperialRooftopBlocked(...p,next,1.64,.20),'The path to the glove crosses rooftop furniture');
   y=next;walkingSamples++;
  }
 }
 return y;
}
function approach(car,era){
 // Arrive under normal flight controls from outside the tower's footprint.
 // Brake according to the existing 22 m/s² flight braking acceleration.
 for(let i=0;i<800;i++){
  const distance=(car.z-roof.pad.center[1])*SCALE;
  if(distance<.35&&Math.abs(car.speed)<.025)break;
  const stopping=car.speed*car.speed/44+Math.abs(car.speed)*dt+.12;
  tick(car,distance>Math.max(.20,stopping)?{forward:true}:{brake:true},era);
 }
 assert(Math.hypot(car.x-roof.pad.center[0],car.z-roof.pad.center[1])*SCALE<.5,'Flight approach must stop on the helipad');
 assert.equal(car.flightMode,'hover');
}
function land(car,era,blocked=clear,wilderness=false){
 const result=toggleVehicleFlight(car,blocked,era.modern,wilderness);
 assert(result.ok&&result.mode==='landing',`${era.name} landing request failed: ${result.message}`);
 for(let i=0;i<1000&&car.flightMode!=='drive';i++)tick(car,{},era,blocked,wilderness);
 assert.equal(car.flightMode,'drive','F completes a controlled landing');
 assert.equal(car.flightBlend,0);assert.equal(car.speed,0);assert.equal(car.airborne,false);
}

assert.equal(toggleVehicleFlight,toggleDeLoreanFlight,'Legacy DeLorean flight entry point remains exact');
assert.equal(fleetHomes.indexOf(deloreanHome),33);assert.equal(fleetHomes.findIndex(home=>home.profile==='Airwolf'),47);
assert.equal(fleetHomes.length,58,'The current fleet includes both new cartoons without replacing the prior aircraft');
const originalEra=worldDamage.activeEra;
for(const era of eras){
 worldDamage.setEra(era.damage);
 near(flightSolidHeight(...roof.pad.center,era.modern),roof.height,'Flight floor matches the original roof',1e-9);
 near(flightSolidHeight(...roof.glove.p,era.modern),roof.glove.top,'Walking scenery retains the glass glove display',1e-9);
 near(vehicleSolidHeight(...roof.glove.p,era.modern),roof.height,'Vehicle clearance ignores the glass display',1e-9);
 const overDisplay=hover(deloreanHome,roof.glove.p);land(overDisplay,era);near(overDisplay.y,roof.height,'The DeLorean lands through the display onto the true roof');
 const service=roof.service.bounds,p=service.slice(0,2).map((v,i)=>(v+service[i+2])/2);
 near(flightSolidHeight(...p,era.modern),roof.service.top,'Flight retains the original service block',1e-9);
 assert.equal(heightAt(...animationStudio.entry,0,0,era.open,era.modern),0,'The ground-floor WB entrance remains usable');
 assert.equal(imperialRooftopHeight(...animationStudio.entry,0),undefined,'Ground-level movement sees no phantom rooftop');
 for(const home of [airwolfHome,deloreanHome]){
  const start=[roof.pad.center[0],roof.pad.center[1]+40/SCALE],car=hover(home,start);
  assert(start[1]>roof.bounds[3],'Approach starts off the roof');
  approach(car,era);land(car,era);
  near(car.y,roof.height,`${era.name} ${home.profile} lands at the actual roof elevation`);
  volumeClear(car);
  const exit=carExitPoint(car,era.open,clear,false,era.modern);
  assert(exit,`${era.name} ${home.profile} needs a safe cabin exit`);
  near(exit.height,roof.height,'Exit uses the same roof floor');
  assert(canEnterCar(car,...exit.p,exit.height),'The parked aircraft can be reentered');
  assert.equal(nearestParkedCar([car],...exit.p,exit.height),0,'On-foot pickup finds the rooftop aircraft');
  const path=[exit.p,...roof.approach];
  near(walk(path,car,era),roof.height,'The glove approach is connected');
  assert(Math.hypot(path.at(-1)[0]-roof.glove.p[0],path.at(-1)[1]-roof.glove.p[1])*SCALE<roof.discovery.radius,'Walking reaches the hidden glove discovery radius');
  near(walk([...path].reverse(),car,era),roof.height,'The return path stays connected');
  assert(canEnterCar(car,...exit.p,exit.height),'Reentry remains available after visiting the glove');
  const result=toggleVehicleFlight(car,clear,era.modern);
  assert(result.ok,`${era.name} ${home.profile} must take off from the roof`);
  run(car,2.5,{},era);assert(car.y>roof.height+1.1,'Takeoff clears the roof');
  assert.equal(carExitPoint(car,era.open,clear,false,era.modern),null,'A pilot cannot step out in midair');
  assert(!canEnterCar(car,...exit.p,exit.height),'A flying aircraft cannot be boarded');
  run(car,1.2,{rise:true},era);assert(car.y>roof.height+6,'R climbs away from the helipad');
  for(const bad of [p,[roof.bounds[2]-carBody(car).halfWidth/(2*SCALE),roof.pad.center[1]]]){
   const unsafe=hover(home,bad),rejected=toggleVehicleFlight(unsafe,clear,era.modern);
   assert(!rejected.ok&&unsafe.flightMode==='hover','Landing must reject the service block or a partially unsupported footprint');
  }
 }
}

// After landing, taxi/driving keeps the true supporting roof. A visible
// parapet passes through the vehicle, but no floor is invented off the edge.
const modern=eras.at(-1);worldDamage.setEra(modern.damage);
for(const home of [airwolfHome,deloreanHome]){
 const car=createDriveState({...home,p:roof.pad.center,y:roof.height,yaw:0});
 run(car,7,{forward:true},modern);
 assert.equal(car.speed,0,'The unsupported roof edge stops ground movement');
 near(car.y,roof.height,'Roof-edge support keeps the true roof elevation');
 assert((car.z-roof.bounds[1])*SCALE>carBody(car).halfLength,'The complete tail/nose envelope remains supported by the roof');
 assert((roof.pad.center[1]-car.z)*SCALE>4,'The vehicle actually approached the roof edge');
 volumeClear(car);
}

// Wilderness uses its own natural surface. There is no retained human roof,
// helipad, service block or glove collision in that era.
for(const p of [roof.pad.center,roof.glove.p,[350,30]]){
 near(flightSolidHeight(...p,false,true),wildernessSolidHeight(...p),'No phantom rooftop flight solid in wilderness',1e-9);
 assert(flightSolidHeight(...p,false,true)<roof.height-20);
}
const natural=hover(deloreanHome,roof.pad.center,roof.height+8);
land(natural,eras[0],clear,true);
near(natural.y,wildernessHeightAt(natural.x,natural.z),'Wilderness landing reaches natural ground');
assert(natural.y<10,'Wilderness cannot land on the absent Imperial roof');
assert(carExitPoint(natural,false,clear,true),'Natural-ground landing still permits exit');
worldDamage.setEra(originalEra);
console.log(`Imperial roof flight passed: Airwolf and DeLorean arrivals, landings, glove walks, reentry and takeoff in all three eras; ${movementFrames} production movement frames, ${walkingSamples} pedestrian samples, ${bodySamples} full-footprint probes, ${rotorSamples} rendered rotor projections; service/edge rejection, display pass-through, supported taxi stops, preserved studio and wilderness ground.`);
