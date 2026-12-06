// Run with node tools/check-vehicle-tap-speed.mjs. Exercise the actual vehicle
// integrators, including their collision queries, without a rendered scene.
import assert from 'node:assert/strict';
import {advanceCar,createDriveState,carBody,toggleDeLoreanFlight,activateCarPower} from '../dist/driving.mjs';
import {createBikeTrip} from '../dist/bike-trip.mjs';
import {flightCeiling} from '../dist/delorean-flight.mjs';
import {hiddenVehicleHomes} from '../dist/hidden-vehicles-plan.mjs';
import {SCALE,heightAt} from '../dist/plan.mjs';

const clear=()=>false,dt=1/60;
const close=(a,b,message,tolerance=1e-7)=>assert(Math.abs(a-b)<tolerance,`${message}: ${a} versus ${b}`);
const ground=(home={})=>createDriveState({...home,p:[500,1100],y:0,yaw:Math.PI/2});
const air=(y=50)=>Object.assign(ground({profile:'DeLorean'}),{flightMode:'hover',y,hoverTarget:y,flightBlend:1});
const bike=()=>{
 const b=createBikeTrip();
 Object.assign(b.s,{x:500,z:1100,h:0,yaw:Math.PI/2,mode:'riding',speed:0});
 return b;
};
function run(car,seconds,controls={},blocked=clear){
 for(let i=0;i<Math.round(seconds/dt);i++)advanceCar(car,controls,dt,true,blocked);
 return car;
}
function runBike(b,seconds,forward,scale=1,brake=false,blocked=clear){
 for(let i=0;i<Math.round(seconds/dt);i++)b.advance(dt,forward,0,brake,false,blocked,scale);
 return b.s;
}
const tiered=values=>{
 assert(values[0]>0,'Normal input moves');
 assert(values[1]>values[0]*1.8,'Double tap is substantially faster');
 assert(values[2]>values[1]*1.4,'Triple tap is faster again');
};
const batmobileHome=hiddenVehicleHomes.find(h=>h.id==='batmobile-1989');
const ferrariHome=hiddenVehicleHomes.find(h=>h.id==='ferris-ferrari');

// Use actual acceleration and movement on the retained clear northern verge,
// inside the compact map and north of the stadium and airport. Each
// tap tier must give the Batmobile twice the Ferrari's full Racing-mode speed
// without a power toggle, while keeping its normal reverse and strong brakes.
const speedTestZ=-2480;
for(let x=-1515;x<=1450;x+=5)for(const z of [speedTestZ-7,speedTestZ,speedTestZ+7]){
 const h=heightAt(x,z,0,0,true,false);
 assert(Number.isFinite(h)&&Math.abs(h)<.2,'The acceleration and braking lane must be clear terrain inside the map');
}
for(const scale of [1,2,3]){
 const spawn=home=>createDriveState({...home,p:[-1450,speedTestZ],y:0,yaw:Math.PI/2});
 const batmobile=spawn(batmobileHome),ferrari=spawn(ferrariHome);
 assert(activateCarPower(ferrari).ok);
 run(batmobile,3.25,{forward:true,forwardSpeedScale:scale});
 run(ferrari,3.25,{forward:true,forwardSpeedScale:scale});
 close(ferrari.speed,36*scale,'Ferrari Racing-mode speed remains unchanged');
 close(batmobile.speed,ferrari.speed*2,'Batmobile has twice the maximum Ferrari speed');
 assert(Math.abs((batmobile.x+1450)/(ferrari.x+1450)-2)<.01,'The actual acceleration path reflects the faster handling');
 assert.equal(batmobile.raceMode,false,'Batmobile speed needs no racing toggle');
 const brakeStart=batmobile.x,speed=batmobile.speed;
 run(batmobile,5,{brake:true});
 close(batmobile.speed,0,'Batmobile stops from its maximum speed');
 assert((batmobile.x-brakeStart)*SCALE<=speed*speed/(2*batmobile.handling.brake)+.18,'Stopping distance respects the stronger brakes');
 const reverse=spawn(batmobileHome);
 run(reverse,2,{reverse:true,reverseSpeedScale:scale});
 close(reverse.speed,-4.6*scale,'Batmobile retains its familiar reverse speed');
}

// Each direction has its own tier. The large truck retains its own handling.
for(const home of [{},{profile:'DeLorean'},hiddenVehicleHomes.find(h=>h.id==='optimus-prime')]){
 for(const reverse of [false,true]){
  const distances=[];
  for(const scale of [1,2,3]){
   const c=ground(home),base=reverse?(home.handling?.reverseSpeed??4.6):(home.handling?.forwardSpeed??18);
   run(c,5,{[reverse?'reverse':'forward']:true,[reverse?'reverseSpeedScale':'forwardSpeedScale']:scale});
   close(Math.abs(c.speed),base*scale,'Ground vehicle reaches the requested tier');
   distances.push(Math.abs(c.x-500)*SCALE);
  }
  tiered(distances);
 }
}
for(const reverse of [false,true]){
 const distances=[];
 for(const scale of [1,2,3]){
  const c=air();c.x=0;
  run(c,5.25,{[reverse?'reverse':'forward']:true,[reverse?'reverseSpeedScale':'forwardSpeedScale']:scale});
  close(Math.abs(c.speed),(reverse?8:32)*scale,'Flight reaches the requested horizontal tier');
  close(c.y,50,'Horizontal flight keeps its altitude');
  distances.push(Math.abs(c.x)*SCALE);
 }
 tiered(distances);
}
for(const reverse of [false,true]){
 const distances=[];
 for(const scale of [1,2,3]){
  const b=bike(),s=runBike(b,2,reverse?-1:1,scale);
  close(Math.abs(s.speed),6.6*(reverse?.42:1)*scale,'Bike reaches the requested tier');
  distances.push(Math.abs(s.x-500)*SCALE);
 }
 tiered(distances);
}
for(const descend of [false,true]){
 const distances=[];
 for(const scale of [1,2,3]){
  const c=air();
  run(c,2,{[descend?'descend':'rise']:true,[descend?'descendSpeedScale':'riseSpeedScale']:scale});
  distances.push(Math.abs(c.y-50));
 }
 tiered(distances);
}

// Omitted/invalid tiers are normal; finite inputs are bounded to 1..3.
for(const value of [undefined,NaN,Infinity,-Infinity,-2,0,1]){
 const normal=run(ground(),1,{forward:true}),candidate=run(ground(),1,{forward:true,forwardSpeedScale:value});
 close(candidate.speed,normal.speed,'Default driving acceleration');
 close(candidate.x,normal.x,'Default driving path');
 const normalAir=run(air(),1,{rise:true}),candidateAir=run(air(),1,{rise:true,riseSpeedScale:value});
 close(candidateAir.y,normalAir.y,'Default rise rate');
 const normalBike=runBike(bike(),1,1),candidateBike=runBike(bike(),1,1,value);
 close(candidateBike.x,normalBike.x,'Default bike movement');
}
const clamped=run(ground(),1,{forward:true,forwardSpeedScale:99}),triple=run(ground(),1,{forward:true,forwardSpeedScale:3});
close(clamped.x,triple.x,'Oversized driving tier is clamped');
close(run(air(),1,{descend:true,descendSpeedScale:99}).y,run(air(),1,{descend:true,descendSpeedScale:3}).y,'Oversized descent tier is clamped');

// Braking, direction changes and coasting keep their familiar rates.
for(const make of [ground,air]){
 const a=make(),b=make();a.speed=b.speed=27;
 run(a,.5,{brake:true});run(b,.5,{brake:true,forwardSpeedScale:3,reverseSpeedScale:3});
 close(a.speed,b.speed,'Brake is independent of the speed tier');
 const c=make(),d=make();c.speed=d.speed=27;
 run(c,.5,{reverse:true});run(d,.5,{reverse:true,reverseSpeedScale:3});
 close(c.speed,d.speed,'Opposite direction brakes before reversing');
 const e=make(),f=make();e.speed=f.speed=27;
 run(e,.5);run(f,.5,{forwardSpeedScale:3,reverseSpeedScale:3});
 close(e.speed,f.speed,'Released throttle coasts normally');
 const g=make();g.speed=27;run(g,dt,{forward:true});
 assert(g.speed>26,'Returning to normal speed does not clamp momentum instantly');
}
const slowBike=bike(),fastBike=bike();slowBike.s.speed=fastBike.s.speed=19.8;
runBike(slowBike,.5,0,1,true);runBike(fastBike,.5,0,3,true);
close(slowBike.s.speed,fastBike.s.speed,'Bike brakes retain their rate');

// All speed tiers still respect the ceiling, hover floor, and normal landing.
const high=air(flightCeiling-1);
run(high,2,{rise:true,riseSpeedScale:3});close(high.y,flightCeiling,'Flight ceiling',.001);assert(high.y<=flightCeiling);
const low=air(2);
run(low,3,{descend:true,descendSpeedScale:3});close(low.y,.52,'Hover clearance',.001);
assert(toggleDeLoreanFlight(low).ok);run(low,3,{descend:true,descendSpeedScale:3});
assert.equal(low.flightMode,'drive');close(low.y,0,'Landing reaches ground');
const landingA=air(5),landingB=air(5);
assert(toggleDeLoreanFlight(landingA).ok);assert(toggleDeLoreanFlight(landingB).ok);
run(landingA,.5,{descend:true});run(landingB,.5,{descend:true,descendSpeedScale:3});
close(landingA.y,landingB.y,'Automatic landing is not boosted',.015);

// A slow frame at maximum speed must still stop before a thin solid wall.
for(const make of [ground,()=>ground(hiddenVehicleHomes.find(h=>h.id==='optimus-prime')),()=>ground(batmobileHome),air]){
 for(const reverse of [false,true]){
  const c=make(),body=carBody(c),direction=reverse?-1:1;
  const max=c.flightMode==='hover'?(reverse?8:32):reverse?(c.handling?.reverseSpeed??4.6):(c.handling?.forwardSpeed??18);
  c.speed=direction*max*3;
  const wall=c.x+direction*(body.halfLength+Math.abs(c.speed)*.1)/SCALE;
  const blocked=x=>direction*(x-wall)>=0&&direction*(x-wall)<=.20/SCALE;
  advanceCar(c,{[reverse?'reverse':'forward']:true,[reverse?'reverseSpeedScale':'forwardSpeedScale']:3},.25,true,blocked);
  if(c.power==='smash'){
   assert(direction*(c.x+direction*body.halfLength/SCALE-wall)>0,'Optimus smashes through a thin wall even at the highest tap tier');
   close(Math.abs(c.speed),max*3,'Smashing preserves boosted speed');continue;
  }
  assert(direction*(c.x+direction*body.halfLength/SCALE-wall)<0,'Vehicle stays on its side of the thin wall');
  assert(Math.abs(c.speed)<max*3*.25,'Impact removes fast momentum');
  for(let i=0;i<4;i++)advanceCar(c,{[reverse?'reverse':'forward']:true,[reverse?'reverseSpeedScale':'forwardSpeedScale']:3},.25,true,blocked);
  assert(direction*(c.x+direction*body.halfLength/SCALE-wall)<0,'Held throttle stays behind the wall');
 }
}
const ceiling=air(52);ceiling.verticalSpeed=21;ceiling.hoverTarget=70;
const ceilingBlock=(x,z,y)=>y>=55&&y<=55.20;
advanceCar(ceiling,{rise:true,riseSpeedScale:3},.25,true,ceilingBlock);
assert(ceiling.y+carBody(ceiling).height<55,'Boosted ascent cannot pass through a thin ceiling');
const platform=air(49);platform.verticalSpeed=-18.6;platform.hoverTarget=25;
advanceCar(platform,{descend:true,descendSpeedScale:3},.25,true,(x,z,y)=>y<=45&&y>=44.8);
assert(platform.y>45,'Boosted descent cannot pass through a thin platform');
const fast=bike();fast.s.speed=19.8;
const wall=fast.s.x+3/SCALE;
fast.advance(.25,1,0,false,false,x=>x>=wall&&x<=wall+.20/SCALE,3);
assert(fast.s.x+.8/SCALE<wall,'Boosted bike stops before a thin wall');
assert.equal(fast.s.speed,0);

console.log('Vehicle tap speeds passed: Batmobile reaches twice Ferrari Racing-mode speed at all three tap tiers, brakes to rest and cannot skip thin walls; forward/reverse tiers for cars, truck, bike and flight; rise/descend tiers; defaults and bounds; braking/coasting; hover, ceiling and landing; overhead sweeps.');
