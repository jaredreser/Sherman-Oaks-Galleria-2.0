// Run with node tools/check-airwolf-glide.mjs. Observable handling and collision
// checks use the same controller as the game, including its frame subdivision.
import assert from 'node:assert/strict';
import {advanceCar,createDriveState,fleetHomes,toggleVehicleFlight} from '../dist/driving.mjs';
import {airwolfHome} from '../dist/airwolf-plan.mjs';
import {resetAirwolfMotion,airwolfFlightCeiling} from '../dist/delorean-flight.mjs';
import {SCALE} from '../dist/plan.mjs';

const clear=()=>false,origin=[0,-2200],altitude=airwolfFlightCeiling-10;
const deloreanHome=fleetHomes.find(h=>h.profile==='DeLorean');
const near=(a,b,tolerance,message)=>assert(Math.abs(a-b)<=tolerance,`${message}: ${a} versus ${b}`);
function airborne(home=airwolfHome,speed=24){
 return Object.assign(createDriveState({...home,p:origin,y:altitude,yaw:0}),
  {speed,flightMode:'hover',flightBlend:1,hoverTarget:altitude,flightTakeoff:false});
}
function run(car,seconds,controls={},dt=1/60,blocked=clear){
 for(let elapsed=0;elapsed<seconds-1e-9;elapsed+=dt)
  advanceCar(car,controls,Math.min(dt,seconds-elapsed),false,blocked,false,true);
 return car;
}

const helicopter=airborne(),hoverCar=airborne(deloreanHome);
run(helicopter,1);run(hoverCar,1);
const helicopterCoast=(origin[1]-helicopter.z)*SCALE,deloreanCoast=(origin[1]-hoverCar.z)*SCALE;
assert(helicopter.speed>hoverCar.speed*2.5,'The helicopter retains appreciably more momentum after releasing the throttle');
assert(helicopterCoast>deloreanCoast*1.5,'Its longer glide is visible in actual distance travelled');
assert.equal(helicopter.flightStatus,'Gliding');
run(helicopter,10);
assert.equal(helicopter.speed,0,'Released controls eventually capture a stationary hover');
assert.equal(helicopter.flightStatus,'Hover');
const resting=[helicopter.x,helicopter.z,helicopter.y];run(helicopter,1);
assert.deepEqual([helicopter.x,helicopter.z,helicopter.y],resting,'Hover has no unattended drift');

const turning=airborne();run(turning,1.2,{forward:true,right:.7});
const travelHeading=Math.atan2(turning.flightVX,-turning.flightVZ);
assert(turning.yaw-travelHeading>.15,'The nose banks into a turn before the flight path catches up');
assert(turning.roll<-.03&&turning.pitch<-.04,'The model visibly banks and leans into forward flight');
assert(Math.abs(turning.roll)<=.12&&Math.abs(turning.pitch)<=.12,'Tilt stays inside the protected rotor envelope');
const turningYaw=turning.yaw,yawRate=turning.flightYawRate;
run(turning,.12);assert(turning.yaw>turningYaw+.015&&turning.flightYawRate<yawRate,'Yaw eases out smoothly after steering is released');
const brakeStart=[turning.x,turning.z];run(turning,2,{brake:true});
assert.equal(turning.speed,0,'The existing brake control arrests the glide');
assert(Math.hypot(turning.x-brakeStart[0],turning.z-brakeStart[1])*SCALE<24,'Braking remains predictable and bounded');
run(turning,2);assert(Math.abs(turning.roll)<.001&&Math.abs(turning.pitch)<.001,'A stopped hover returns to a level attitude');

// DeLorean keeps its immediate heading control and has no helicopter state.
const direct=airborne(deloreanHome);run(direct,.4,{right:true});
const directYaw=direct.yaw;run(direct,.12);near(direct.yaw,directYaw,1e-12,'DeLorean steering still stops immediately');
const beforeReset=JSON.stringify(direct);resetAirwolfMotion(direct);
assert.equal(JSON.stringify(direct),beforeReset,'Helicopter resets do not alter other vehicles');

// Combined movement at normal, slow and deliberately long frame intervals.
const sequence=[{seconds:2,controls:{forward:true}},
 {seconds:1,controls:{forward:true,right:.6,rise:true}},
 {seconds:1,controls:{}},{seconds:1,controls:{brake:true}}];
const rates=[1/120,1/30,.25],states=rates.map(dt=>{
 const car=airborne(airwolfHome,0);for(const phase of sequence)run(car,phase.seconds,phase.controls,dt);return car;
});
for(const car of states.slice(1)){
 assert(Math.hypot(car.x-states[0].x,car.z-states[0].z)*SCALE<.03,'The same glide follows the same path across frame rates');
 near(car.y,states[0].y,.01,'Altitude response is stable across frame rates');
 near(car.yaw,states[0].yaw,.002,'Bank-turn yaw is stable across frame rates');
 assert.equal(car.speed,0);
}

// Momentum may be sideways relative to the helicopter nose. A 12 cm barrier
// must stop its real rotor sweep at triple-tap speed even with 250 ms frames.
const lateral=airborne(airwolfHome,0);
Object.assign(lateral,{flightVX:96,flightVZ:0,flightMotionReady:true});
const barrierX=100,wall=(x,z,h)=>x>=barrierX&&x<barrierX+.12/SCALE&&z>origin[1]-100&&z<origin[1]+100&&h>=altitude-2&&h<altitude+9;
run(lateral,1,{},.25,wall);
assert.equal(lateral.speed,0);assert.equal(lateral.flightVX,0);assert.equal(lateral.flightVZ,0);
assert(lateral.x>20&&lateral.x<barrierX-5.2/SCALE,'Sideways travel advances, then stops before the rotor crosses the wall');

// A released steering input still has yaw momentum. Its full tail sweep is
// checked while stationary, even though the current key state requests no turn.
const yawing=airborne(airwolfHome,0);
Object.assign(yawing,{flightMotionReady:true,flightYawRate:1.3});
const tailWall=(x,z,h)=>x>=-2.72/SCALE&&x<=-2.6/SCALE&&z>=origin[1]+4/SCALE&&z<=origin[1]+7/SCALE&&h>=altitude-1&&h<altitude+2;
run(yawing,1.25,{},.25,tailWall);
assert(yawing.yaw>.02&&yawing.yaw<.07,'Residual yaw stops before the tail reaches the nearby wall');
assert.equal(yawing.flightYawRate,0);

// Reset paths use Object.assign, so all momentum fields must overwrite old
// values rather than surviving a trip home or an era change.
const reset=airborne();run(reset,.7,{forward:true,right:true});
Object.assign(reset,createDriveState(airwolfHome));
assert.equal(reset.flightVX,0);assert.equal(reset.flightVZ,0);assert.equal(reset.flightYawRate,0);
assert.equal(reset.flightMotionReady,false);assert(toggleVehicleFlight(reset,clear,true).ok);
const takeoff=[reset.x,reset.z];run(reset,2);
near(reset.x,takeoff[0],1e-10,'Reset takeoff stays in place');near(reset.z,takeoff[1],1e-10,'Reset takeoff has no old momentum');
near(reset.y,1.2,.03,'Airwolf captures its initial hover height');

console.log(`Airwolf glide passed: ${helicopterCoast.toFixed(2)} m helicopter coast versus ${deloreanCoast.toFixed(2)} m DeLorean coast in one second, bank/path lag, finite hover settling, brake/attitude recovery, three frame rates, lateral 96 m/s wall stop, residual-yaw tail protection and clean reset/takeoff.`);
