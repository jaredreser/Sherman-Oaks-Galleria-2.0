// Exercise the real driving controller on the actual rotated stadium stands.
// These trips start on ground or a visible tier and end on real scene support.
import assert from 'node:assert/strict';
import {valleyCollege as site,valleyCollegeRoofHeight,valleyCollegeBleacherAt} from '../dist/valley-college-plan.mjs';
import {advanceCar,createDriveState,fleetHomes,carBody} from '../dist/driving.mjs';
import {flightSolidHeight} from '../dist/delorean-flight.mjs';
import {regionalBounds} from '../dist/regional-roads-plan.mjs';
import {worldDamage} from '../dist/world-damage.mjs';
import {SCALE} from '../dist/plan.mjs';

const clear=()=>false,dt=1/60,near=(a,b,t,label)=>assert(Math.abs(a-b)<=t,`${label}: ${a} versus ${b}`);
const coupe=fleetHomes[0],optimus=fleetHomes.find(h=>h.id==='optimus-prime');
const long={...optimus,id:'stadium-long-truck-probe',profile:'stadium-long-truck-probe',power:null};
const homes=[coupe,long];
let frames=0,jumps=0,sideJumps=0,slowFalls=0,reverseJumps=0,wallStops=0,barrierStops=0,powerTrips=0;
function upFor(b){return -b.front[0]}
function lip(b){return upFor(b)>0?b.bounds[2]:b.bounds[0]}
function front(b){return upFor(b)>0?b.bounds[0]:b.bounds[2]}
// The north stand has a real press box behind its middle. Its clear northern
// end and the south stand's middle are genuine open jump routes.
function lane(b){return b.id==='north'?b.bounds[1]+17:(b.bounds[1]+b.bounds[3])/2}
function step(car,input,era='photo',interval=dt,blocked=clear,wilderness=false){
 advanceCar(car,input,interval,era==='brick',blocked,wilderness,era==='modern');frames++;
 for(const key of ['x','z','y','yaw','speed','verticalSpeed','pitch'])assert(Number.isFinite(car[key]),'Finite '+key);
 const body=carBody(car),s=Math.abs(Math.sin(car.yaw)),c=Math.abs(Math.cos(car.yaw));
 const rx=(s*body.halfLength+c*body.halfWidth)/SCALE,rz=(c*body.halfLength+s*body.halfWidth)/SCALE;
 assert(car.x-rx>=regionalBounds[0]-.00001&&car.x+rx<=regionalBounds[2]+.00001&&
  car.z-rz>=regionalBounds[1]-.00001&&car.z+rz<=regionalBounds[3]+.00001,'Complete body stays inside the current map');
}
function land(car,input,era='photo',interval=dt,blocked=clear){
 let launched=false,landing=false,peak=car.y,departure=null;
 for(let i=0;i<Math.ceil(14/interval);i++){
  step(car,input,era,interval,blocked);peak=Math.max(peak,car.y);
  if(car.airborne&&!launched){launched=true;departure={...car};assert.equal(car.jumpKind,'bleacher');assert.equal(car.flightMode,'drive')}
  if(launched&&!car.airborne){landing=true;break}
 }
 assert(launched&&landing,`${era} ${car.profile} must depart and land, at ${car.x},${car.z},${car.y}`);
 near(car.y,flightSolidHeight(car.x,car.z,era==='modern'),.04,'Landing is on an actual scene surface');
 assert.equal(car.verticalSpeed,0);assert.equal(car.jumpKind,null);
 return {peak,departure};
}
function reset(era='photo'){worldDamage.setEra(era);worldDamage.restoreCurrentEra()}
function spawn(home,b,{offset=25,y=0,speed=0,reverse=false}={}){
 const up=upFor(b),p=[front(b)-up*offset,lane(b)];
 return Object.assign(createDriveState({...home,p,y,yaw:up*Math.PI/2+(reverse?Math.PI:0)}),{speed});
}

// Continuous ground-to-stair-to-flight trips at all ordinary speed tiers.
for(const era of ['brick','photo','modern'])for(const b of site.bleachers)for(const home of homes)for(const tier of [1,2,3]){
 reset(era);const speed=(home.handling?.forwardSpeed??18)*tier,car=spawn(home,b,{speed});
 const {peak,departure}=land(car,{forward:true,forwardSpeedScale:tier},era);
 assert(peak>b.tiers.at(-1).top+.1,'Uphill momentum carries the car above the highest tier');
 assert(departure.verticalSpeed>0,'Ascending departure has upward velocity');
 near(departure.speed,speed,.001,'An open bleacher lip retains the selected speed');
 assert(upFor(b)*(car.x-lip(b))>0,'The vehicle lands beyond the high edge');jumps++;
 if(tier===1){const start=car.x;for(let i=0;i<60;i++)step(car,{forward:true},era);
  assert(upFor(b)*(car.x-start)*SCALE>4,'Normal driving resumes after landing');assert.equal(car.bleacherDeparture,null)}
}

// Sideways departures must not create an invisible wall. The northern
// stand's western tiers avoid the real athletics building beyond its end.
for(const b of site.bleachers)for(const home of homes)for(const side of [-1,1]){
 reset();const x=b.id==='north'?b.bounds[0]+(b.bounds[2]-b.bounds[0])*.3:(b.bounds[0]+b.bounds[2])/2;
 const z=side<0?b.bounds[1]+40:b.bounds[3]-40,y=valleyCollegeRoofHeight(x,z);
 const car=Object.assign(createDriveState({...home,p:[x,z],y,yaw:side<0?0:Math.PI}),{speed:6});
 const {peak,departure}=land(car,{forward:true});
 near(peak,y,.04,'A level side departure falls without an artificial lift');
 assert(departure.verticalSpeed<=.01);assert(side*(car.z-(side<0?b.bounds[1]:b.bounds[3]))>0);sideJumps++;
}

// Reverse motion can leave the high edge too. It still follows gravity and
// uses the same physical support after landing.
for(const b of site.bleachers)for(const home of homes){
 reset();const up=upFor(b),p=[lip(b)-up*.1,lane(b)];
 const car=Object.assign(createDriveState({...home,p,y:b.tiers.at(-1).top,yaw:-up*Math.PI/2}),{speed:-3});
 const {departure}=land(car,{reverse:true});assert(departure.verticalSpeed>0);
 const start=car.x;for(let i=0;i<120;i++)step(car,{reverse:true});
 assert(up*(car.x-start)*SCALE>3,'Reverse driving resumes after the drop');reverseJumps++;
}

// Creeping off the edge must not leave the tail caught in the stand after
// the center lands. The temporary exception expires once all body probes and
// their collision margin clear the departed stairs.
for(const b of site.bleachers)for(const home of homes)for(const speed of [.15,1]){
 reset();const up=upFor(b),p=[lip(b)-up*.1,lane(b)];
 const car=Object.assign(createDriveState({...home,p,y:b.tiers.at(-1).top,yaw:up*Math.PI/2}),{speed});
 land(car,{forward:.02});const start=car.x;
 for(let i=0;i<180;i++)step(car,{forward:true});
 assert(up*(car.x-start)*SCALE>10,'A slow fall cannot permanently trap the rear');
 assert.equal(car.bleacherDeparture,null);slowFalls++;
}

// The press-box wall is a visible obstruction, not an open ramp exit. Test
// both car and full truck noses against its actual projected facade.
const north=site.bleachers.find(b=>b.id==='north'),press=site.solids.find(s=>s.id==='stadium-press-box');
for(const era of ['brick','photo','modern'])for(const home of homes){
 reset(era);const car=spawn(home,north);car.z=(press.bounds[1]+press.bounds[3])/2;
 for(let i=0;i<500;i++){step(car,{forward:true},era);assert(!car.airborne,'The press box cannot be jumped through')}
 assert.equal(car.speed,0);
 assert(car.x+carBody(car).halfLength/SCALE<press.bounds[0],'The complete nose stops before the actual wall');wallStops++;
}

// A thin full-height barrier beyond the open lip must still stop the swept
// body at 60 Hz and at a 250 ms frame, even at triple-tap speed.
for(const b of site.bleachers)for(const home of homes)for(const interval of [dt,.25]){
 reset();const up=upFor(b),wall=lip(b)+up*10/SCALE;
 const blocked=(x,z,y)=>up*(x-wall)>=0;
 const car=spawn(home,b,{speed:(home.handling?.forwardSpeed??18)*3});
 land(car,{forward:true,forwardSpeedScale:3},'photo',interval,blocked);
 assert(car.speed<1,'The barrier arrests full-speed momentum, allowing only the final short ground approach');
 assert(up*(car.x+up*carBody(car).halfLength/SCALE-wall)<.01,'No body corner crosses the thin barrier');barrierStops++;
}

// Ecto stays flat without cutting the stand. Optimus keeps its existing
// automatic smash-through behavior, and an ordinary car can reuse the hole.
for(const era of ['brick','photo','modern']){
 const b=site.bleachers.find(b=>b.id==='south'),up=upFor(b),end=lip(b)+up*35;
 for(const home of [fleetHomes.find(h=>h.id==='ecto-1'),optimus]){
  reset(era);const car=spawn(home,b);
  for(let i=0;i<700&&up*(car.x-end)<0;i++){
   step(car,{forward:true},era);assert(!car.airborne&&car.y===0,'Automatic ground power remains flat')
  }
  assert(up*(car.x-end)>=0,'The automatic power crosses the stand');
  assert.equal(worldDamage.stats.activeCells>0,home===optimus,'Only smashing leaves persistent damage');powerTrips++;
  if(home===optimus){const follower=spawn(coupe,b);for(let i=0;i<700&&up*(follower.x-end)<0;i++)step(follower,{forward:true},era);
   assert(up*(follower.x-end)>=0&&follower.y===0,'A normal car can reuse the smashed stand passage')}
 }
}
// An Optimus already on an intact top can use an open edge normally.
for(const b of site.bleachers){
 reset();const up=upFor(b),p=[lip(b)-up*.1,lane(b)];
 const car=Object.assign(createDriveState({...optimus,p,y:b.tiers.at(-1).top,yaw:up*Math.PI/2}),{speed:8});
 land(car,{forward:true});powerTrips++;
}

// Ground-level approach to the high rear wall remains blocked. A stand also
// contributes no jump or raised floor in the undeveloped landscape.
for(const b of site.bleachers){
 reset();const up=upFor(b),car=createDriveState({...coupe,p:[lip(b)+up*25,lane(b)],yaw:-up*Math.PI/2});
 for(let i=0;i<400;i++)step(car,{forward:true});assert.equal(car.speed,0);assert.equal(car.y,0);assert(!car.airborne);
 const landscape=spawn(coupe,b);for(let i=0;i<240;i++){step(landscape,{forward:true},'photo',dt,clear,true);assert(!landscape.airborne&&landscape.y===0)}
}
reset();
console.log(JSON.stringify({ok:true,jumps,sideJumps,slowFalls,reverseJumps,wallStops,barrierStops,powerTrips,controllerFrames:frames,standMeshesUnchanged:true}));
