// Exercise the actual integrator in the retained northwest meadow. Positions
// are production terrain; checks measure travel/body angles and full-body
// collision rather than merely checking the chosen tuning constants.
import assert from 'node:assert/strict';
import {advanceCar,createDriveState,carBody} from '../dist/driving.mjs';
import {angelyneCorvetteSpec as home} from '../dist/angelyne-corvette-plan.mjs';
import {SCALE} from '../dist/plan.mjs';

const angle=a=>Math.atan2(Math.sin(a),Math.cos(a));
const close=(a,b,tolerance,message)=>assert(Math.abs(a-b)<=tolerance,`${message}: ${a} / ${b}`);
const clear=()=>false;
const spawn=(extra={})=>Object.assign(createDriveState({...home,p:[-985,-2200],y:0,yaw:0}),extra);
function run(car,seconds,input={},dt=1/60,era='photo',blocked=clear,wilderness=false){
 const count=Math.ceil(seconds/dt),step=seconds/count;
 for(let i=0;i<count;i++)advanceCar(car,input,step,era==='brick',blocked,wilderness,era==='modern');
 return car;
}
const travelYaw=(a,b)=>Math.atan2(b.x-a.x,a.z-b.z);
const displacement=(a,b)=>Math.hypot(a.x-b.x,a.z-b.z)*SCALE;
let turnCases=0,collisionCases=0,comparisons=0;

for(const era of ['brick','photo','modern'])for(const tier of [1,2,3])for(const direction of [-1,1]){
 const car=spawn({speed:18*tier}),input={forward:true,forwardSpeedScale:tier,[direction>0?'right':'left']:1};
 run(car,.8,input,1/60,era);
 assert(car.driftActive,'Turning at road speed automatically drifts');
 assert(car.driftAngle*direction>.30&&Math.abs(car.driftAngle)<.45,'Controllable, bounded slip angle');
 close(car.speed,18*tier,1e-8,'Drifting retains the selected road speed');
 const before={...car};run(car,1/60,input,1/60,era);
 const slip=angle((car.yaw+before.yaw)/2-travelYaw(before,car));
 assert(slip*direction>.30&&Math.abs(slip)<.45,'The traveled path really differs from the body heading');
 close(displacement(before,car),car.speed/60,.003,'Sideways slip redistributes, rather than adds, velocity');
 const counter={forward:true,forwardSpeedScale:tier,[direction>0?'left':'right']:1};
 run(car,.22,counter,1/60,era);
 assert(Math.abs(car.driftAngle)<.16,'Countersteering promptly catches the slide');
 run(car,.8,{},1/60,era);
 assert(!car.driftActive&&Math.abs(car.driftAngle)<.01,'Lifting the throttle smoothly restores grip');
 turnCases++;
}

// Braking from each road tier cancels the slide, stops predictably and never
// leaves latent sideways velocity after a stop or a reused-state reset.
for(const tier of [1,2,3]){
 const car=spawn({x:-1235,z:-2320,yaw:Math.PI/2,speed:18*tier,driftAngle:.38,driftActive:true}),before={...car};
 run(car,.4,{brake:true});
 assert(Math.abs(car.driftAngle)<.008&&!car.driftActive,'Braking catches the rear quickly');
 run(car,5,{brake:true});
 assert.equal(car.speed,0);assert.equal(car.driftAngle,0);assert.equal(car.driftActive,false);
 assert(displacement(before,car)<=before.speed**2/(2*11)+.2,'Drift braking retains the ordinary stopping distance');
 const stopped={...car};run(car,1,{});close(displacement(stopped,car),0,1e-10,'Stopped car cannot creep sideways');
 Object.assign(car,createDriveState(home));assert.equal(car.driftAngle,0);assert.equal(car.driftActive,false);
}

// Parking and reversing use the exact same path as a matching non-drift body.
for(const reverse of [false,true]){
 const a=spawn({speed:reverse?-4:4}),b=createDriveState({...home,handling:undefined,p:[a.x,a.z],y:0,yaw:0});b.speed=a.speed;
 for(let i=0;i<90;i++){
  const input={right:.65,brake:Math.abs(a.speed)>5,[reverse?'reverse':'forward']:Math.abs(a.speed)<4};
  advanceCar(a,input,1/60,true);advanceCar(b,input,1/60,true);
 }
 for(const key of ['x','z','yaw','speed','steer'])close(a[key],b[key],1e-10,'Low-speed/reverse full grip: '+key);
 assert.equal(a.driftAngle,0);assert.equal(a.driftActive,false);comparisons++;
}

// A control sequence sampled at 15, 30, 60 and 120 Hz must produce essentially
// the same slide and recovery, including the highest triple-tap speed.
for(const tier of [1,3]){
 const states=[];
 for(const dt of [1/15,1/30,1/60,1/120]){
  const c=spawn({speed:18*tier});
  run(c,.8,{forward:true,forwardSpeedScale:tier,right:.8},dt);
  run(c,.3,{forward:true,forwardSpeedScale:tier,left:.6},dt);
  run(c,.4,{},dt);states.push(c);
 }
 for(const c of states.slice(0,-1)){
  const ref=states.at(-1);assert(displacement(c,ref)<.08,'Frame rate does not change the actual slide');
  close(c.yaw,ref.yaw,.006,'Frame-independent body turn');close(c.driftAngle,ref.driftAngle,.003,'Frame-independent grip recovery');comparisons++;
 }
}

// Offset the wall toward each side of the moving car. At a 250 ms frame and
// the highest tier, corner probes must stop the rotated body before it crosses
// the barrier, even while travel points sideways relative to the bonnet.
for(const era of ['brick','photo','modern'])for(const sign of [-1,1])for(const dt of [1/60,.25]){
 const c=spawn({speed:54,yaw:sign*.55,driftAngle:sign*.35,driftActive:true});
 const start={...c},heading=c.yaw-c.driftAngle,nx=Math.sin(heading),nz=-Math.cos(heading),wall=12;
 const depth=(x,z)=>((x-start.x)*nx+(z-start.z)*nz)*SCALE;
 const blocked=(x,z)=>depth(x,z)>=wall;
 run(c,1,{forward:true,forwardSpeedScale:3,[sign>0?'right':'left']:.35},dt,era,blocked);
 assert.equal(c.speed,0,'A drifting Corvette still stops at a real barrier');
 assert.equal(c.driftAngle,0);assert.equal(c.driftActive,false);
 const body=carBody(c);
 for(const along of [-body.halfLength,0,body.halfLength])for(const side of [-body.halfWidth,0,body.halfWidth]){
  const x=c.x+(Math.sin(c.yaw)*along+Math.cos(c.yaw)*side)/SCALE;
  const z=c.z+(-Math.cos(c.yaw)*along+Math.sin(c.yaw)*side)/SCALE;
  assert(depth(x,z)<wall+.001,'The complete rotated body remains on the near side');
 }
 collisionCases++;
}

// The lateral component survives a ballistic departure, then tires regain
// grip when they touch the real ground. It never enables aircraft movement.
const airborne=spawn({y:5,speed:18,yaw:.75,driftAngle:.30,driftActive:true,airborne:true,jumpKind:'ramp',verticalSpeed:0});
const airStart={...airborne};run(airborne,.1,{});
close(travelYaw(airStart,airborne),.45,1e-8,'A jump preserves its horizontal departure direction');
run(airborne,1.2,{});assert(!airborne.airborne&&airborne.y===0);assert.equal(airborne.driftAngle,0);assert.equal(airborne.driftActive,false);

// Recorded before the change, this generic-car sequence must remain bit-for-
// bit the same. The undeveloped flat ground isolates ordinary steering from
// unrelated new buildings while using the unmodified production controller.
// Translate the old reference 500 grid units south into the compact map;
// retain its exact recorded displacement, yaw, speed, steering and pitch.
const ordinary=createDriveState({p:[0,-2000],yaw:0});
for(const [seconds,input] of [[3,{forward:true}],[.8,{forward:true,right:.8}],[.6,{}],[.4,{brake:true,left:.5}],[.3,{reverse:true}]])
 run(ordinary,seconds,input,1/60,'photo',clear,true);
for(const [key,value] of Object.entries({x:77.57807625632338,z:-2622.1333366312397+500,y:0,yaw:.8776205213253168,speed:9.590998695660426,steer:0,pitch:0}))
 close(ordinary[key],value,1e-10,'Unchanged ordinary vehicle: '+key);
console.log('Angelyne drift passed: real lateral slip, three tap tiers and eras, left/right turns, countersteering, lift/brake grip recovery, parking/reverse, 15–120 Hz behavior, full-body barrier stops and ballistic landing.');
console.log(JSON.stringify({turnCases,collisionCases,comparisons}));
