// Real driving and pedestrian-exit queries across formerly blocked pavement
// edges, with the actual solid-building and elevation exclusions still active.
import assert from 'node:assert/strict';
import {advanceCar,createDriveState,carExitPoint,canEnterCar} from '../dist/driving.mjs';
import {SCALE,heightAt} from '../dist/plan.mjs';
import {modernSiteObstacle,modernStairs} from '../dist/modern-galleria-plan.mjs';
import {portalHouses,backgroundBuildings} from '../dist/district-scenery.mjs';
import {freewayDeck,westPoint} from '../dist/freeway-plan.mjs';
import {riverPoints,riverHalfWidth} from '../dist/regional-roads-plan.mjs';

const eras=[{name:'1980s',open:true,modern:false},{name:'1990s',open:false,modern:false},{name:'2000s',open:false,modern:true}];
const tick=1/40;
function obstacle(era){return era.modern?modernSiteObstacle:()=>false;}
function step(car,controls,era,n=1){
 for(let i=0;i<n;i++)advanceCar(car,controls,tick,era.open,obstacle(era),false,era.modern);
}
function stopAndExit(car,era){
 step(car,{brake:true},era,100);
 assert.equal(car.speed,0);
 const exit=carExitPoint(car,era.open,obstacle(era),false,era.modern);
 assert(exit,`${era.name}: no pedestrian exit from ${car.x.toFixed(2)}, ${car.z.toFixed(2)}`);
 assert(canEnterCar(car,...exit.p,exit.height),'The driver must be able to re-enter after parking');
 assert.equal(heightAt(...exit.p,exit.height,0,era.open,era.modern),exit.height,'The exit must lie on a real walking surface');
}
for(const era of eras){
 // Cross the east Sepulveda curb squarely and obliquely, then park on grass.
 for(const yaw of [Math.PI/2,Math.PI/2-.32]){
  const car=createDriveState({p:[501,200],yaw,y:-.11});
  step(car,{forward:true},era,180);
  assert(car.x>620,`${era.name}: car stopped at a sidewalk edge`);
  assert.equal(car.y,0,'Street curb must join ordinary ground');
  stopAndExit(car,era);
  const before=car.x;
  step(car,{reverse:true},era,100);
  assert(car.x<before-20,'A parked off-road car must be able to reverse out');
 }
 // The other sidewalk and open-ground locations should not require a road flag.
 for(const p of [[454,240],[350,623],[15,200],[650,0],[900,300]]){
  const car=createDriveState({p,yaw:0,y:0}),start={...car};
  step(car,{forward:true},era,65);
  assert(Math.hypot(car.x-start.x,car.z-start.z)*SCALE>3,`${era.name}: open ground blocked at ${p}`);
  stopAndExit(car,era);
 }
 // Buildings whose interiors used to be protected only by the road whitelist.
 for(const building of [portalHouses[0],backgroundBuildings[3]]){
  const [w,n,e,s]=building.bounds,p=[(w+e)/2,s+25];
  const car=createDriveState({p,yaw:0,y:0});
  step(car,{forward:true},era,180);
  assert.equal(car.speed,0,'A visible neighborhood wall must remain solid');
  assert(car.z>s&&car.z<s+10,'Car should stop at the facade rather than an invisible distant border');
  stopAndExit(car,era);
 }
 // The exposed underground ramp cannot be entered sideways from street level.
 const shaft=createDriveState({p:[38,365],yaw:Math.PI/2,y:0});
 step(shaft,{forward:true},era,120);
 assert.equal(shaft.speed,0);assert(shaft.x<50,'Car crossed the open underground shaft');
 // Drive laterally toward the low garage stair, then beneath its high end.
 // Opening the apron must not allow the car to pass through solid treads.
 const lowStair=createDriveState({p:[185,-62],yaw:-Math.PI/2,y:0});
 step(lowStair,{forward:true},era,120);
 assert.equal(lowStair.speed,0,'The lowest pedestrian stair must remain solid');
 assert(lowStair.x>155&&lowStair.x<175,'Car should stop at the low flight rather than an apron boundary');
 stopAndExit(lowStair,era);
 const highStair=createDriveState({p:[185,-73.8],yaw:-Math.PI/2,y:0});
 step(highStair,{forward:true},era,120);
 assert(highStair.x<146,'Clear headroom beneath the high treads must remain drivable');
 assert.equal(highStair.y,0,'A car passing beneath the stair must stay on the ground');
 // Ground movement still stops at freeway retaining walls and the river bank.
 const freeway=createDriveState({p:westPoint([freewayDeck.east+25,40]),yaw:-Math.PI/2,y:0});
 step(freeway,{forward:true},era,150);
 assert.equal(freeway.speed,0);assert.equal(freeway.y,0);
 const river=riverPoints.find(p=>p[0]>700&&p[0]<800);
 const bank=createDriveState({p:[river[0],river[1]+riverHalfWidth+25],yaw:0,y:0});
 step(bank,{forward:true},era,150);
 assert.equal(bank.speed,0);assert.equal(bank.y,0);
}
// The covered parking roof is normal outdoor ground in the rebuilt layout.
const modern=eras[2];
for(const p of [[150,290],[61,320]]){
 const car=createDriveState({p,yaw:0,y:0}),before={...car};
 step(car,{forward:true},modern,55);
 assert(Math.hypot(car.x-before.x,car.z-before.z)*SCALE>2,'Covered parking was mistaken for a hole');
 stopAndExit(car,modern);
}
const entrance=modernStairs.find(s=>s.id==='ventura-plaza-steps');
const raised=createDriveState({p:[entrance.a[0],entrance.a[1]+24],yaw:0,y:0});
step(raised,{forward:true},modern,120);
assert.equal(raised.speed,0);
assert(raised.z>entrance.a[1]&&raised.z<entrance.a[1]+10,'The car must stop at the actual raised plaza entrance, not an obsolete rectangular boundary');
console.log('Open-ground driving passed in all three mall eras: curbs, angled crossings, sidewalks, grass, parking and re-entry, buildings, underground shaft, freeway walls, river and raised plaza.');
