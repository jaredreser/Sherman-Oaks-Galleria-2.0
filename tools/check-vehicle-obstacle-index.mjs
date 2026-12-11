// Compare the production broad phase with the original full-fleet query.
import assert from 'node:assert/strict';
import {performance} from 'node:perf_hooks';
import {createDriveState,fleetHomes,carBody,carContains} from '../dist/driving.mjs';
import {SCALE} from '../dist/plan.mjs';
import {createVehicleObstacleIndex} from '../dist/vehicle-obstacle-index.mjs';

const cars=fleetHomes.map(createDriveState);
let narrowCalls=0,bruteCalls=0,cases=0;
const index=createVehicleObstacleIndex(cars,{contains:(...args)=>{narrowCalls++;return carContains(...args)}});
function brute(x,z,y,margin=0,exclude=-1,ignore=-1){
 return cars.some((car,slot)=>slot!==exclude&&slot!==ignore&&car.power!=='ghost'&&(bruteCalls++,carContains(car,x,z,y,margin)));
}
function compare(...args){assert.equal(index.blocked(...args),brute(...args),JSON.stringify(args));cases++}
function checkCar(slot){
 const car=cars[slot],body=carBody(car),rotor=body.mainRotor;
 const reach=Math.max(body.halfLength+body.halfWidth,rotor?rotor.radius+Math.abs(rotor.center[0])+Math.abs(rotor.center[2]):0);
 const heights=[car.y,car.y-body.height,car.y+body.height,car.y+body.height+1e-8,
  car.y+body.height*.5,car.y+70,...(rotor?[car.y+rotor.center[1],car.y+rotor.center[1]-rotor.halfThickness,car.y+rotor.center[1]+rotor.halfThickness]:[])];
 for(const margin of [0,.16,.4,1.2])for(const y of heights){
  for(const side of [-1,0,1])for(const along of [-1,-.5,0,.5,1]){
   const across=side*(body.halfWidth+margin),length=along*(body.halfLength+margin);
   const x=car.x+(across*Math.cos(car.yaw)+length*Math.sin(car.yaw))/SCALE;
   const z=car.z+(across*Math.sin(car.yaw)-length*Math.cos(car.yaw))/SCALE;
   compare(x,z,y,margin);compare(x,z,y,margin,slot);compare(x,z,y,margin,-1,slot);
  }
  for(let angle=0;angle<32;angle++){
   const a=angle*Math.PI/16;
   for(const epsilon of [-1e-8,0,1e-8]){
    const radius=(reach+1.42*margin+epsilon)/SCALE;
    compare(car.x+Math.cos(a)*radius,car.z+Math.sin(a)*radius,y,margin);
   }
  }
 }
}
cars.forEach((_car,slot)=>checkCar(slot));

// Cell edges, live flags, changed footprints and moved/helicopter-height cars.
const slot=cars.findIndex(car=>car.profile==='Airwolf'),car=cars[slot];
for(const pose of [{x:64,z:128,y:0,yaw:0},{x:-64,z:-128,y:49.6,yaw:Math.PI/4},
 {x:64-1e-9,z:128+1e-9,y:70,yaw:Math.PI/2}]){
 Object.assign(car,pose);index.update(slot);checkCar(slot);
 for(const available of [false,true])for(const power of ['ghost',null]){
  car.available=available;car.power=power;compare(car.x,car.z,car.y);compare(car.x,car.z,car.y+3.48,.4);
 }
 car.available=true;car.power=null;
}
const oldBody=car.body;
car.body={...oldBody,halfLength:2000};index.update(slot);compare(car.x,car.z,car.y);compare(car.x+4000,car.z,car.y);
car.body=oldBody;index.update(slot);
for(const margin of [-.2,Infinity,NaN,32])compare(car.x,car.z,car.y,margin);
for(const x of [Infinity,NaN])compare(x,car.z,car.y);
Object.assign(car,createDriveState(fleetHomes[slot]));index.update(slot);checkCar(slot);

// Deterministic scattered probes exercise all rows, plus large margins that
// can reach a car indexed in a neighboring cell.
let seed=166;
function random(){seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed/4294967296}
for(let i=0;i<18000;i++){
 const pick=cars[Math.floor(random()*cars.length)],x=pick.x+(random()-.5)*160,z=pick.z+(random()-.5)*160;
 compare(x,z,pick.y+(random()-.3)*16,random()*8,i%7===0?Math.floor(random()*cars.length):-1,i%11===0?Math.floor(random()*cars.length):-1);
}

// Representative moving high-flight and low-curb rotor queries. Counting
// actual carContains calls is stable; timings are supplemental CPU evidence.
const airwolf=fleetHomes.find(home=>home.profile==='Airwolf'),samples=[];
for(const height of [2,20,70])for(let frame=0;frame<60;frame++)for(let point=0;point<234;point++){
 const a=point/234*Math.PI*2,r=5.8/SCALE;
 samples.push([airwolf.p[0]-frame*24/60/SCALE+Math.cos(a)*r,airwolf.p[1]+Math.sin(a)*r,height+3.48,0,slot]);
}
for(const args of samples.slice(0,300))compare(...args);
narrowCalls=0;bruteCalls=0;
const before=performance.now();for(const args of samples)brute(...args);const bruteMs=performance.now()-before;
const indexedBefore=performance.now();for(const args of samples)index.blocked(...args);const indexedMs=performance.now()-indexedBefore;
assert(narrowCalls<bruteCalls*.02,'The representative rotor workload should avoid at least 98% of full-fleet narrow checks');
console.log(JSON.stringify({status:'PASS',cases,fleet:cars.length,workload:{samples:samples.length,bruteCalls,indexedCalls:narrowCalls,
 avoidedPercent:Number((100*(1-narrowCalls/bruteCalls)).toFixed(3)),bruteMs:Number(bruteMs.toFixed(2)),indexedMs:Number(indexedMs.toFixed(2))},
 checks:['All actual vehicle footprints and heights','Rotor edges and below-rotor walking','Cell and broad-boundary edges','Positive margins and fallback inputs',
 'Moved and elevated cars','Live locked and ghost flags','Ignored driver and arrival vehicle','Oversized body fallback','Deterministic scattered probes'],
 limitations:['CPU query work counts and Node timings are not browser FPS or GPU performance.']}));
