// Production walking and driving integration for the A-Team ramp, including a
// long truck and a slow high-edge departure that cannot leave a car suspended.
import assert from 'node:assert/strict';
import {vehicleRamp,rampPoint,rampIntersectsFootprint} from '../dist/vehicle-ramp-plan.mjs';
import {createDriveState,fleetHomes,advanceCar,carBody} from '../dist/driving.mjs';
import {baseHeightAt,heightAt,SCALE} from '../dist/plan.mjs';
import {baseFlightSolidHeight} from '../dist/delorean-flight.mjs';
import {filmObstacle} from '../dist/movie-locations.mjs';
import {modernSiteObstacle} from '../dist/modern-galleria-plan.mjs';
import {worldDamage} from '../dist/world-damage.mjs';

const tick=1/60,vanHome=fleetHomes.find(h=>h.id==='a-team-van');
const clear=()=>false;
const fixture=(era,x,z,h)=>era==='modern'?modernSiteObstacle(x,z,h,.25):filmObstacle(x,z,h,era);
let drives=0,walkingSamples=0;
function build(era='brick',yaw=0){
 vehicleRamp.clear({force:true});vehicleRamp.setEra(era);
 worldDamage.setEra(era);worldDamage.restoreCurrentEra();
 const builder=createDriveState({...vanHome,p:[1000,1000],y:0,yaw});
 const environment={
  floorAt:(x,z)=>baseHeightAt(x,z,0,0,era==='brick',era==='modern'),
  blocked:(x,z,bottom,top)=>baseFlightSolidHeight(x,z,era==='modern',false)>bottom+.22||
   [bottom,(bottom+top)/2,top].some(h=>fixture(era,x,z,h)),
  occupied:ramp=>rampIntersectsFootprint(ramp,builder.x,builder.z,builder.body.halfWidth,builder.body.halfLength,builder.yaw,.2)
 };
 const result=vehicleRamp.deploy(builder,environment);
 assert(result.ok,`${era} ${yaw}: production placement failed: ${result.message}`);
 return vehicleRamp.current;
}
for(const era of ['brick','modern'])for(const yaw of [0,.65]){
 const ramp=build(era,yaw);
 let height=0;
 for(let step=0;step<=100;step++){
  const p=rampPoint(ramp,ramp.length*step/100);
  height=heightAt(p.x,p.z,height,0,era==='brick',era==='modern');
  assert(Number.isFinite(height),'The player must be able to walk continuously up the production ramp');
  assert(Math.abs(height-ramp.height*step/100)<1e-6);walkingSamples++;
 }
 for(const home of [vanHome,fleetHomes[0],fleetHomes.find(h=>h.id==='optimus-prime')]){
  worldDamage.restoreCurrentEra();
  const body=home.body||carBody({}),start=rampPoint(ramp,-Math.max(3.55,body.halfLength+1));
  const car=createDriveState({...home,p:[start.x,start.z],y:0,yaw});
  let climbed=false,launched=false,landed=false,maxHeight=0;
  for(let frame=0;frame<600;frame++){
   advanceCar(car,{forward:true},tick,era==='brick',clear,false,era==='modern');
   assert([car.x,car.z,car.y,car.speed].every(Number.isFinite),'All movement state must remain finite');
   if(!car.airborne&&car.y>.5)climbed=true;
   if(car.airborne)launched=true;
   maxHeight=Math.max(maxHeight,car.y);
   const local=vehicleRamp.local(car.x,car.z);
   if(launched&&!car.airborne&&car.y<=.12&&local.along>ramp.length+body.halfLength+.2){landed=true;break}
  }
  assert(climbed,`${home.name}: must climb the incline before leaving it`);
  assert(launched,`${home.name}: the high edge must launch the vehicle`);
  assert(maxHeight>ramp.height,`${home.name}: launch must clear the visible high end`);
  assert(landed,`${era} ${home.name}: must return to actual ground after clearing the ramp, y=${car.y}, local=${JSON.stringify(vehicleRamp.local(car.x,car.z))}`);
  const before={x:car.x,z:car.z};
  for(let frame=0;frame<60;frame++)advanceCar(car,{forward:true},tick,era==='brick',clear,false,era==='modern');
  assert(Math.hypot(car.x-before.x,car.z-before.z)*SCALE>3,'A ramp landing must not trap the car');
  assert(Math.abs(car.y)<.15,'A long truck must not create a floating support surface over open ground');
  drives++;
 }
}

for(const home of [vanHome,fleetHomes[0]]){
 const ramp=build(),p=rampPoint(ramp,ramp.length-.01);
 const car=createDriveState({...home,p:[p.x,p.z],y:vehicleRamp.surfaceAt(p.x,p.z),yaw:0});
 car.speed=.3;car.pitch=Math.atan(ramp.height/ramp.length);
 let launched=false;
 for(let frame=0;frame<300;frame++){
  advanceCar(car,{},tick,true,clear);launched||=car.airborne;
 }
 assert(launched,'A slow roll over the high edge must still leave the ramp');
 assert(!car.airborne&&Math.abs(car.y)<.15,`${home.name}: a slow exit must settle on real ground, y=${car.y}`);
 const before={x:car.x,z:car.z};
 for(let frame=0;frame<150;frame++)advanceCar(car,{forward:true},tick,true,clear);
 assert(Math.hypot(car.x-before.x,car.z-before.z)*SCALE>5,`${home.name}: rear overlap must not trap a car that rolled off the high edge`);
 assert(Math.abs(car.y)<.15);drives++;
}
worldDamage.restoreCurrentEra();vehicleRamp.clear({force:true});vehicleRamp.setEra('brick');
console.log(JSON.stringify({ok:true,drives,walkingSamples}));
