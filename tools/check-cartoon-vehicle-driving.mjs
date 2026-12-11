// Production driving and flight checks for the two north-roof discoveries.
// Run with: node tools/check-cartoon-vehicle-driving.mjs
import assert from 'node:assert/strict';
import {SCALE,heightAt} from '../dist/plan.mjs';
import {northGarageBounds,northRoofLaunch,northGarageHeight} from '../dist/north-parking.mjs';
import {cartoonVehicleBodies,cartoonVehicleHomes,cartoonVehicleStops,flintstonesHome,jetsonsHome,jetsonsFlightCeiling} from '../dist/cartoon-vehicles-plan.mjs';
import {createDriveState,fleetHomes,advanceCar,carBody,carContains,canEnterCar,carExitPoint,nearestParkedCar,toggleVehicleFlight} from '../dist/driving.mjs';
import {garageLegendHomes} from '../dist/garage-legends-plan.mjs';
import {flightCeiling,airwolfFlightCeiling,flightCeilingFor} from '../dist/delorean-flight.mjs';
import {abilityFor} from '../dist/vehicle-powers.mjs';
import {filmObstacle} from '../dist/movie-locations.mjs';
import {modernSiteObstacle} from '../dist/modern-galleria-plan.mjs';
import {worldDamage} from '../dist/world-damage.mjs';
import {executiveTower,towerPoint} from '../dist/executive-tower-plan.mjs';

const dt=1/30,clear=()=>false,close=(a,b,message,tolerance=.025)=>assert(Math.abs(a-b)<tolerance,`${message}: ${a} versus ${b}`);
const eras=['brick','white','2000s'];
let frames=0,footprintSamples=0,approachSamples=0,doors=0,landings=0,routeFrames=0,descentFrames=0;
function run(car,seconds,controls={},modern=false,blocked=clear){
 for(let frame=0;frame<Math.ceil(seconds/dt);frame++){advanceCar(car,controls,dt,false,blocked,false,modern);frames++}
}
function obstacle(era,fleet,slot=-1){
 return (x,z,y)=>(era==='2000s'?modernSiteObstacle(x,z,y):filmObstacle(x,z,y,era))||
  fleet.some((car,i)=>i!==slot&&carContains(car,x,z,y));
}
function at(car,along,side){
 const s=Math.sin(car.yaw),c=Math.cos(car.yaw);
 return [car.x+(s*along+c*side)/SCALE,car.z+(-c*along+s*side)/SCALE];
}
function flightState(home,height){
 return Object.assign(createDriveState({...home,y:height}),{flightMode:'hover',flightBlend:1,hoverTarget:height});
}
function land(car,modern,blocked){
 const request=toggleVehicleFlight(car,blocked,modern);assert(request.ok,request.message);
 assert.equal(car.flightMode,'landing');
 for(let frame=0;frame<700&&car.flightMode!=='drive';frame++){
  advanceCar(car,{},dt,false,blocked,false,modern);frames++;
 }
 assert.equal(car.flightMode,'drive','A controlled landing must complete');
 assert.equal(car.speed,0);assert.equal(car.flightBlend,0);assert.equal(car.airborne,false);landings++;
}
function aislePath(){
 // Sweep out of the north-row stall into the wide aisle, then pass south
 // of the Jetsons car without approaching the ramp opening or east launch.
 const route=[],radius=14,[x,z]=flintstonesHome.p;
 for(let i=0;i<=80;i++){
  const a=i*Math.PI/160;route.push([x+radius*(1-Math.cos(a)),z+radius*Math.sin(a)]);
 }
 for(let px=x+radius+.5;px<=125;px+=.5)route.push([px,z+radius]);
 return route;
}
function driveAisle(car,era,blocked){
 const path=aislePath();let waypoint=0,stalled=0;
 for(let frame=0;frame<900&&waypoint<path.length-3;frame++){
  const distance=i=>Math.hypot(path[i][0]-car.x,path[i][1]-car.z);
  while(waypoint+1<path.length&&distance(waypoint+1)<distance(waypoint))waypoint++;
  const [x,z]=path[Math.min(waypoint+12,path.length-1)],dx=x-car.x,dz=z-car.z;
  const direction=Math.atan2(dx,-dz)-car.yaw,error=Math.atan2(Math.sin(direction),Math.cos(direction));
  const lock=.65-(.65-.25)*Math.min(1,Math.abs(car.speed)/18);
  const turn=Math.atan(carBody(car).wheelbase*2*Math.sin(error)/(Math.hypot(dx,dz)*SCALE))/lock;
  const before=[car.x,car.z];
  advanceCar(car,{forward:car.speed<2.2,brake:car.speed>2.7,
   right:Math.max(0,Math.min(1,turn)),left:Math.max(0,Math.min(1,-turn))},dt,era==='brick',blocked,false,era==='2000s');
  frames++;routeFrames++;
  close(car.y,northRoofLaunch.roof,'The Flintstones car stays on the top deck');
  stalled=Math.hypot(car.x-before[0],car.z-before[1])*SCALE<.002?stalled+1:0;
  assert(stalled<30,`${era}: rooftop aisle route stalled at ${car.x},${car.z}`);
 }
 assert(waypoint>=path.length-3,'The ground car reaches the open central roof aisle');
 assert(car.x>123);close(car.z,-122,'The route clears the Jetsons parking spot',.25);
 run(car,.8,{brake:true},era==='2000s',blocked);
 assert.equal(car.speed,0);assert(carExitPoint(car,era==='brick',blocked,false,era==='2000s'));
}
function garageDescent(){
 // Build a continuous forward-driving reference from the actual roof home.
 // Only keyboard controls move the car; the reference never assigns its pose.
 let [x,z]=flintstonesHome.p,heading=Math.PI/2;
 const path=[[x,z]],levels=[];
 const line=length=>{
  const count=Math.ceil(length*2);
  for(let i=0;i<count;i++){x+=Math.cos(heading)*length/count;z+=Math.sin(heading)*length/count;path.push([x,z])}
 };
 const arc=(delta,radius)=>{
  const r=radius*Math.sign(delta),cx=x-Math.sin(heading)*r,cz=z+Math.cos(heading)*r;
  const count=Math.ceil(Math.abs(delta)*radius*2);
  for(let i=0;i<count;i++){heading+=delta/count;x=cx+Math.sin(heading)*r;z=cz-Math.cos(heading)*r;path.push([x,z])}
 };
 const bend=(offset,radius)=>{
  const angle=Math.acos(1-Math.abs(offset)/(2*radius))*Math.sign(offset);arc(angle,radius);arc(-angle,radius);
 };
 arc(-Math.PI/2,14);line(100-x);bend(-4.5,20);line(120-x);
 for(let deck=4;deck>0;deck--){
  arc(Math.PI,14);line(x-(deck===1?-12:-18));
  levels.push({waypoint:path.length-1,height:(deck-1)*2.91});
  if(deck>1){arc(Math.PI,14);line(120-x)}
 }
 bend(18.5,16);line(x+67);
 const fleet=fleetHomes.map(createDriveState),slot=fleetHomes.indexOf(flintstonesHome),car=fleet[slot];
 const blocked=obstacle('brick',fleet,slot),visited=new Set();let waypoint=0,stalled=0;
 for(let frame=0;frame<8500&&waypoint<path.length-3;frame++){
  const distance=i=>Math.hypot(path[i][0]-car.x,path[i][1]-car.z);
  while(waypoint+1<path.length&&distance(waypoint+1)<distance(waypoint))waypoint++;
  const [tx,tz]=path[Math.min(waypoint+12,path.length-1)],dx=tx-car.x,dz=tz-car.z;
  const direction=Math.atan2(dx,-dz)-car.yaw,error=Math.atan2(Math.sin(direction),Math.cos(direction));
  const lock=.65-(.65-.25)*Math.min(1,Math.abs(car.speed)/18);
  const turn=Math.atan(carBody(car).wheelbase*2*Math.sin(error)/(Math.hypot(dx,dz)*SCALE))/lock;
  const before=[car.x,car.z,car.y];
  advanceCar(car,{forward:car.speed<1.8,brake:car.speed>2.1,
   right:Math.max(0,Math.min(1,turn)),left:Math.max(0,Math.min(1,-turn))},dt,true,blocked,false,false);
  frames++;descentFrames++;
  assert(!car.airborne,'The normal ramp descent never uses the rooftop launch or a fall');
  assert(car.y<=before[2]+.01&&Math.abs(car.y-before[2])<.08,'Descent follows the connected ramps without changing decks abruptly');
  stalled=Math.hypot(car.x-before[0],car.z-before[1])<.001?stalled+1:0;
  assert(stalled<30,`Flintstones ramp descent stalled near waypoint ${waypoint}: ${car.x},${car.z},${car.y}`);
  for(const level of levels)if(waypoint>=level.waypoint&&!visited.has(level.waypoint)){
   close(car.y,level.height,'The car reaches the next lower parking deck',.02);visited.add(level.waypoint);
  }
 }
 assert(waypoint>=path.length-3,'The Flintstones car completes all four normal ramp descents');
 assert.equal(visited.size,4);assert(car.x<northGarageBounds[0]-10);close(car.y,0,'The west garage exit reaches the ground',1e-9);
 run(car,.8,{brake:true},false,blocked);
 const exit=carExitPoint(car,true,blocked);assert(exit&&canEnterCar(car,...exit.p,exit.height),'The ground exit allows stopping, leaving and reentering');
}

assert.equal(fleetHomes.indexOf(flintstonesHome),56,'The first 56 fleet slots keep their established identities');
assert.equal(fleetHomes.indexOf(jetsonsHome),57,'The second rooftop discovery appends after Flintstones');
assert.equal(fleetHomes[47].id,'airwolf');
assert.deepEqual(fleetHomes.slice(48,56).map(home=>home.id),garageLegendHomes.map(home=>home.id));
assert.equal(new Set(fleetHomes.filter(home=>home.id).map(home=>home.id)).size,fleetHomes.filter(home=>home.id).length,'No duplicate saved vehicle identities');
assert.equal(cartoonVehicleHomes.length,2);
assert.equal(flightCeiling,120);assert.equal(airwolfFlightCeiling,70);assert.equal(jetsonsFlightCeiling,70);
assert.equal(flightCeilingFor(createDriveState(fleetHomes.find(home=>home.profile==='DeLorean'))),120);
assert.equal(flightCeilingFor(createDriveState(fleetHomes[47])),70);
assert.equal(flightCeilingFor(createDriveState(jetsonsHome)),70);
assert.equal(abilityFor(flintstonesHome),null);assert.equal(abilityFor(jetsonsHome)?.kind,'flight');
assert.equal(toggleVehicleFlight(createDriveState(flintstonesHome)).ok,false,'The prehistoric car remains a ground vehicle');

const previousEra=worldDamage.activeEra;
for(const era of eras)for(const home of cartoonVehicleHomes){
 worldDamage.setEra(era);
 const modern=era==='2000s',fleet=fleetHomes.map(createDriveState),slot=fleetHomes.indexOf(home),car=fleet[slot];
 const blocked=obstacle(era,fleet,slot),allBlocked=obstacle(era,fleet),body=carBody(car),stop=cartoonVehicleStops.find(s=>s.id===home.id);
 assert.equal(car.vehicleId,home.id);assert.equal(car.body,cartoonVehicleBodies[home.id]);
 assert.equal(car.available,true);assert.equal(home.y,northRoofLaunch.roof);
 assert(!('flightVX' in car),'The new flying car does not inherit helicopter glide state');
 for(const along of [-1,-.5,0,.5,1])for(const side of [-1,-.5,0,.5,1]){
  const p=at(car,body.halfLength*along,body.halfWidth*side);
  assert(p[0]>northGarageBounds[0]+1.35&&p[0]<northGarageBounds[2]-1.35);
  assert(p[1]>northGarageBounds[1]+1.35&&p[1]<northGarageBounds[3]-1.35);
  close(northGarageHeight(...p,home.y),home.y,'The complete parked footprint is supported',1e-9);
  for(const h of [home.y,home.y+body.height*.5,home.y+body.height])assert(!blocked(...p,h),'Parked models clear existing objects');
  footprintSamples++;
 }
 assert.equal(stop.vehicleId,home.id);assert.equal(stop.height,home.y);
 assert.equal(heightAt(...stop.p,home.y,0,era==='brick',modern),home.y);
 assert(canEnterCar(car,...stop.p,stop.height),'The directory destination reaches the actual car');
 const door=carExitPoint(car,era==='brick',blocked,false,modern);
 assert(door&&canEnterCar(car,...door.p,door.height));
 assert.equal(nearestParkedCar(fleet,...door.p,door.height),slot);doors++;
 // Walk from the roof aisle to the chosen side door without crossing a car.
 for(let i=0;i<=48;i++){
  const p=[door.p[0],-122+(door.p[1]+122)*i/48];
  assert.equal(heightAt(...p,home.y,0,era==='brick',modern),home.y);
  assert(!allBlocked(...p,home.y),'The rooftop approach does not cross either parked car');approachSamples++;
 }
 if(home===flintstonesHome){
  driveAisle(car,era,blocked);
  const reset=createDriveState(home);assert.deepEqual([reset.x,reset.z,reset.y], [...home.p,home.y]);
  continue;
 }
 assert(toggleVehicleFlight(car,blocked,modern).ok,'Jetsons can take off from its actual roof home');
 run(car,2,{},modern,blocked);close(car.y,home.y+1.2,'The hover settles above the top deck');
 assert.equal(carExitPoint(car,false,blocked,false,modern),null,'Exit is disabled while flying');
 assert(!canEnterCar(car,car.x,car.z,car.y),'A flying saucer cannot be boarded from mid-air');
 run(car,1.2,{rise:true},modern,blocked);assert(car.y>home.y+6,'Rise gains altitude');
 const before=[car.x,car.z,car.yaw];run(car,.75,{forward:true,right:.25},modern,blocked);
 assert(Math.hypot(car.x-before[0],car.z-before[1])*SCALE>1,'Jetsons flies forward');
 assert(car.yaw>before[2]+.1&&car.roll<0,'Steering banks the saucer');
 run(car,.8,{brake:true},modern,blocked);
 const high=car.y;run(car,.5,{descend:true},modern,blocked);assert(car.y<high-.5,'Descend lowers the flying car');
 land(car,modern,blocked);close(car.y,home.y,'Jetsons lands back on the top deck');
 const exit=carExitPoint(car,era==='brick',blocked,false,modern);
 assert(exit&&canEnterCar(car,...exit.p,exit.height),'Landing restores exit and reentry');
}
worldDamage.setEra('brick');
garageDescent();
for(const tier of [1,2,3]){
 const car=flightState(jetsonsHome,jetsonsFlightCeiling-4);
 for(let frame=0;frame<160;frame++){
  advanceCar(car,{rise:true,riseSpeedScale:tier},dt,false,clear);frames++;
  assert(car.y<=jetsonsFlightCeiling&&car.hoverTarget<=jetsonsFlightCeiling,'Every rise tier obeys the Jetsons ceiling');
 }
 close(car.y,jetsonsFlightCeiling,'The saucer reaches its own ceiling',1e-6);
 assert.match(car.flightStatus,/Maximum altitude.*230 ft/);
 run(car,.8,{descend:true,descendSpeedScale:tier});assert(car.y<jetsonsFlightCeiling-1);
}
assert(executiveTower.roofHeight>jetsonsFlightCeiling);
const towerStart=towerPoint(0,-45),towerEnd=towerPoint(0,15);
const towerYaw=Math.atan2(towerEnd[0]-towerStart[0],-(towerEnd[1]-towerStart[1]));
const towerCar=flightState({...jetsonsHome,p:towerStart,yaw:towerYaw},jetsonsFlightCeiling);
run(towerCar,6,{forward:true});
assert.equal(towerCar.speed,0,'The capped saucer stops before the tall tower');
assert.match(towerCar.flightStatus,/Fly around/);close(towerCar.y,jetsonsFlightCeiling,'The tower cannot lift the saucer over its ceiling',1e-6);
const bypassStart=towerPoint(50,-45),bypassEnd=towerPoint(50,65);
const bypassYaw=Math.atan2(bypassEnd[0]-bypassStart[0],-(bypassEnd[1]-bypassStart[1]));
const bypass=flightState({...jetsonsHome,p:bypassStart,yaw:bypassYaw},jetsonsFlightCeiling);
run(bypass,4,{forward:true});
assert(bypass.speed>10&&Math.hypot(bypass.x-bypassStart[0],bypass.z-bypassStart[1])*SCALE>25,'A clear path remains beside the tall tower');
const legacy=flightState(fleetHomes.find(home=>home.profile==='DeLorean'),flightCeiling-2);
run(legacy,3,{rise:true,riseSpeedScale:3});close(legacy.y,flightCeiling,'The DeLorean still reaches 120 metres',1e-6);
worldDamage.setEra(previousEra);
console.log(JSON.stringify({status:'PASS',homes:cartoonVehicleHomes.map(home=>({id:home.id,slot:fleetHomes.indexOf(home),p:home.p,y:home.y})),
 frames,footprintSamples,approachSamples,doors,landings,routeFrames,descentFrames,
 checks:['Stable existing fleet IDs','Top-deck support and clear doors in all three eras','Full roof aisle driving route',
  'Four normal forward garage-ramp descents and west ground exit','Jetsons takeoff, forward flight, banking, braking, descent, landing and reentry','No airborne exit or boarding',
  '70 m ceiling at all three rise tiers','Tall tower collision and bypass','Unchanged DeLorean ceiling','Separate helicopter inertia state']}));
