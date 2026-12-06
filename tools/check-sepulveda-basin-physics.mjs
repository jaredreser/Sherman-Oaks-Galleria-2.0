// Exercise the production support, swept driving and ballistic landing paths.
// Geometry is shared with the rendered park; no alternate physics fixture is used.
import assert from 'node:assert/strict';
import {SCALE,heightAt} from '../dist/plan.mjs';
import {createDriveState,fleetHomes,advanceCar,carBody,carExitPoint,toggleVehicleFlight} from '../dist/driving.mjs';
import {flightSolidHeight,baseFlightSolidHeight} from '../dist/delorean-flight.mjs';
import {wildernessHeightAt} from '../dist/wilderness.mjs';
import {regionalBounds,pointNearRiver} from '../dist/regional-roads-plan.mjs';
import {vanNuysAirport} from '../dist/van-nuys-airport-plan.mjs';
import {basinDam,basinDamSurfaceAt,basinDamTransition,basinHeightAt,basinRoads,basinBridges,basinParkSolids,
 basinLakes,basinWaterAt,basinTrees,basinStops,futureAirportParcel} from '../dist/sepulveda-basin-plan.mjs';
import {worldDamage,WORLD_DAMAGE_BOUNDS,WORLD_DAMAGE_STORAGE_KEY} from '../dist/world-damage.mjs';
import {vehicleRamp} from '../dist/vehicle-ramp-plan.mjs';

const clear=()=>false,dt=1/60,L=basinDam.launch;
const coupe=fleetHomes[0],van=fleetHomes.find(h=>h.id==='a-team-van');
const optimus=fleetHomes.find(h=>h.id==='optimus-prime');
// Keep the long truck footprint but remove its automatic destruction power.
// A collision defect therefore cannot be hidden by the smash-through branch.
const longVehicle={...optimus,id:'basin-clearance-probe',profile:'basin-clearance-probe',name:'Long vehicle clearance probe',power:null};
const near=(a,b,message,tolerance=.035)=>assert(Math.abs(a-b)<tolerance,`${message}: ${a} vs ${b}`);
let walkingSamples=0,roadDrives=0,jumps=0,slowDepartures=0,steeredLaunches=0,aircraftLandings=0;
function finite(car){assert([car.x,car.z,car.y,car.yaw,car.speed,car.verticalSpeed].every(Number.isFinite),'Movement stays finite')}
function run(car,frames,controls={},modern=false,wilderness=false){
 for(let i=0;i<frames;i++){advanceCar(car,controls,dt,true,clear,wilderness,modern);finite(car)}
}
function straight(home,a,b,modern=false,y=0){
 const dx=b[0]-a[0],dz=b[1]-a[1],length=Math.hypot(dx,dz);
 const car=createDriveState({...home,p:a,y,yaw:Math.atan2(dx,-dz)});
 let progress=0;
 for(let frame=0;frame<2400&&progress<length;frame++){
  advanceCar(car,{forward:true},dt,true,clear,false,modern);finite(car);
  assert(!car.airborne,'Ordinary approaches must remain grounded');
  progress=((car.x-a[0])*dx+(car.z-a[1])*dz)/length;
 }
 assert(progress>=length,`${home.name} must complete ${a} to ${b}, stopped at ${car.x},${car.z},${car.y}`);
 roadDrives++;return car;
}

assert.equal(fleetHomes.length,48,'The existing fleet is unchanged');
assert.deepEqual(vanNuysAirport.bounds,[675,-1480,1435,-930],'The existing airport remains in place');
assert.deepEqual(WORLD_DAMAGE_BOUNDS,[-1500,-1550,1500,1520],'The previous destruction grid is preserved');
assert.equal(WORLD_DAMAGE_STORAGE_KEY,'galleria-world-damage-v1','Saved destruction retains its original storage format');
assert(futureAirportParcel[1]>regionalBounds[1]&&futureAirportParcel[0]>regionalBounds[0],'Future northern land fits inside the extended world');
assert.equal(basinDamTransition({x:L.centerX,z:L.lipZ+.01,y:0},{x:L.centerX,z:L.lipZ-.01}),null,'Ground below the lip cannot acquire launch altitude');
assert.equal(basinDamTransition({x:L.centerX,z:L.lipZ-1,y:L.height},{x:L.centerX,z:L.lipZ+1}),null,'Crossing the lip backward does not launch');

for(const era of ['brick','photo','modern']){
 const modern=era==='modern';worldDamage.setEra(era);worldDamage.restoreCurrentEra();
 vehicleRamp.setEra(era);vehicleRamp.clear({force:true});
 for(const stop of basinStops)near(heightAt(...stop.p,stop.height,0,true,modern),stop.height,`${era} ${stop.name} has a safe arrival`);
 for(const road of basinRoads)for(let segment=1;segment<road.points.length;segment++){
  const a=road.points[segment-1],b=road.points[segment],dx=b[0]-a[0],dz=b[1]-a[1],length=Math.hypot(dx,dz);
  const count=Math.ceil(length/5);
  for(let i=0;i<=count;i++)for(const side of [-road.halfWidth+4,0,road.halfWidth-4]){
   const x=a[0]+dx*i/count-dz/length*side,z=a[1]+dz*i/count+dx/length*side;
   const h=heightAt(x,z,0,0,true,modern);
   assert(Number.isFinite(h)&&Math.abs(h)<.25,`${era} ${road.name} must be continuous at ${x},${z}: ${h}`);walkingSamples++;
  }
 }
 // The bridge is the real production exception to the existing river bank.
 const bridge=basinBridges.find(b=>b.id==='river-access-bridge');
 const bx=(bridge.bounds[0]+bridge.bounds[2])/2;
 assert(Array.from({length:30},(_,i)=>bridge.bounds[1]+i*(bridge.bounds[3]-bridge.bounds[1])/29).some(z=>pointNearRiver(bx,z)),'The access bridge really crosses the river');
 let h=0;
 for(let x=basinDam.westToe[0];x<=L.centerX;x+=2){
  h=heightAt(x,-1500,h,0,true,modern);assert(Number.isFinite(h),'Walk continuously from the western toe to the crest');walkingSamples++;
 }
 for(let z=L.startZ;z>=L.lipZ;z-=2){
  h=heightAt(L.centerX,z,h,0,true,modern);assert(Number.isFinite(h),'Walk continuously up the launch spur');walkingSamples++;
 }
 near(h,L.height,'Walking reaches the visible lip');
 for(const lake of basinLakes){
  const p=lake.outline.map(q=>[(q[0]+lake.center[0])/2,(q[1]+lake.center[1])/2]).find(p=>basinWaterAt(...p)===lake);
  assert(p&&heightAt(...p,0,0,true,modern)===null,`${lake.name} remains water rather than invisible ordinary ground`);
 }
 const tree=basinTrees[0];assert(tree);
 assert.equal(heightAt(...tree.p,0,0,true,modern),null,'Visible native trunks have matching pedestrian collision');
 near(flightSolidHeight(...tree.p,modern),tree.height,'Aircraft retain native-tree clearance');
 near(flightSolidHeight(L.centerX,L.lipZ,modern),L.height,'Flight clearance includes the launch spur');
 assert(baseFlightSolidHeight(-540,-1535,modern)>=basinDam.controlHouse.height,'The control house remains solid to aircraft');
 const table=basinParkSolids.find(s=>s.id==='picnic-table-0'),shelter=basinParkSolids.find(s=>s.id==='picnic-shelter-roof');
 const center=s=>[(s.bounds[0]+s.bounds[2])/2,(s.bounds[1]+s.bounds[3])/2];
 assert.equal(heightAt(...center(table),0,0,true,modern),null,'Picnic tables have physical collision');
 near(heightAt(...center(shelter),0,0,true,modern),0,'Visitors can walk beneath the open shelter');
 assert.equal(basinHeightAt(...center(shelter),0,{vehicle:true,bodyHeight:4}),null,'The shelter roof stops a tall truck');
 near(flightSolidHeight(...center(shelter),modern),shelter.height,'The shelter roof remains solid to aircraft');

 straight(coupe,[-1060,-1050],[-1060,-1260],modern);
 straight(longVehicle,[bx,-1290],[bx,-1480],modern);
 straight(coupe,[490,-1480],[-265,-1480],modern);
 const crest=straight(longVehicle,[-1280,-1500],[-860,-1500],modern);
 near(crest.y,basinDam.height,'The long vehicle climbs the earth dam');
 run(crest,120,{brake:true},modern);
 assert(carExitPoint(crest,true,clear,false,modern),'A driver can leave the car on the broad crest');

 for(const home of [coupe,van,longVehicle,optimus]){
  worldDamage.restoreCurrentEra();
  const p=[L.centerX,L.startZ+8],car=createDriveState({...home,p,y:basinDamSurfaceAt(...p),yaw:0});
  let launched=false,landed=false,maximum=car.y;
  for(let frame=0;frame<1000;frame++){
   advanceCar(car,{forward:true},dt,true,clear,false,modern);finite(car);maximum=Math.max(maximum,car.y);
   if(car.airborne){launched=true;assert.equal(car.jumpKind,'dam');assert(!car.canFly||car.flightMode==='drive','A jump does not activate flight')}
   if(launched&&!car.airborne){landed=true;break}
  }
  assert(launched&&landed,`${era} ${home.name} must launch and return to ground`);
  assert(maximum>L.height,'The ascending launch carries momentum above the lip');
  near(car.y,0,'A normal jump lands on the open basin floor');
  const z=car.z;run(car,90,{forward:true},modern);
  assert((z-car.z)*SCALE>8,'Landing permits continued driving');near(car.y,0,'Continued driving remains grounded');jumps++;
 }
 // Optimus can traverse the part of the dam that lies in its original saved
 // damage grid without destroying the supporting walking surface.
 const truck=straight(optimus,[-1280,-1500],[-930,-1500],modern);
 near(truck.y,basinDam.height,'Optimus follows the crest');
 near(heightAt(-1000,-1500,basinDamSurfaceAt(-1000,-1500),0,true,modern),basinDamSurfaceAt(-1000,-1500),'Walking survives a truck crossing the sloped support');
}

worldDamage.setEra('brick');worldDamage.restoreCurrentEra();vehicleRamp.setEra('brick');
for(const home of [coupe,longVehicle]){
 const p=[L.centerX,L.lipZ+.01],car=createDriveState({...home,p,y:basinDamSurfaceAt(...p),yaw:0});car.speed=.3;
 let launched=false;
 for(let frame=0;frame<300;frame++){advanceCar(car,{},dt,true,clear);finite(car);launched||=car.airborne}
 assert(launched&&!car.airborne&&car.y<2,'A slow roll falls onto the real earth below the high lip');
 const z=car.z;run(car,180,{forward:true});
 assert((z-car.z)*SCALE>10,'Rear overlap cannot trap a vehicle after a slow departure');near(car.y,0,'Slow departure returns to ordinary ground');slowDepartures++;
}
const fast=createDriveState({...coupe,p:[L.centerX,L.startZ+8],y:basinDam.height,yaw:0});fast.speed=54;
let fastLaunched=false,fastLanded=false;
for(let frame=0;frame<800;frame++){
 advanceCar(fast,{forward:true,forwardSpeedScale:3},dt,true,clear);finite(fast);fastLaunched||=fast.airborne;
 if(fastLaunched&&!fast.airborne){fastLanded=true;break}
}
assert(fastLaunched&&fastLanded&&fast.y<.25,'The fastest ordinary speed tier still reaches a grounded landing');jumps++;

// Approach from the west-facing crest, then use the actual steering controls
// to turn onto the north spur. Long rear corners must not snag its side seam.
for(const home of [coupe,longVehicle]){
 const radius=carBody(home).wheelbase/Math.tan(.56)/SCALE;
 const car=createDriveState({...home,p:[L.centerX-radius-3,L.startZ],y:basinDam.height,yaw:Math.PI/2});car.speed=4;
 let turned=false,launched=false,landed=false;
 for(let frame=0;frame<1200;frame++){
  let controls;
  if(!turned){
   controls={left:true,forward:car.speed<4,brake:car.speed>4.1};
   if(car.yaw<.03){turned=true;controls={brake:true}}
  }else{
   const desired=Math.atan2(L.centerX-car.x,car.z-(L.lipZ-250));
   const error=Math.atan2(Math.sin(desired-car.yaw),Math.cos(desired-car.yaw));
   controls={forward:true,left:Math.max(0,-error*5),right:Math.max(0,error*5)};
  }
  advanceCar(car,controls,dt,true,clear);finite(car);launched||=car.airborne;
  if(launched&&!car.airborne){landed=true;break}
 }
 assert(turned&&launched&&landed,`${home.name} can steer from the crest onto the launch spur and land`);steeredLaunches++;
}

const emptyNorth=straight(coupe,[-1100,-3000],[-1100,-3300]);near(emptyNorth.y,0,'The future airport parcel remains clear ground');
const wild=createDriveState({...coupe,p:[L.centerX,L.startZ+8],y:0,yaw:0});run(wild,480,{forward:true},false,true);
assert(!wild.airborne&&wild.y===0&&wild.z<L.lipZ,'The wilderness has no phantom dam or launch');
assert.equal(wildernessHeightAt(-1100,-3300),0,'The expanded wilderness remains walkable');
assert.equal(flightSolidHeight(L.centerX,L.lipZ,false,true),0,'The developed dam is absent from wilderness flight clearance');
const ghost=createDriveState({...fleetHomes.find(h=>h.id==='ecto-1'),p:[L.centerX,L.startZ+8],y:0,yaw:0});run(ghost,480,{forward:true});
assert(!ghost.airborne&&ghost.y===0&&ghost.z<L.lipZ,'Ecto-1 retains its flat ghost drive');

for(const home of fleetHomes.filter(h=>h.canFly||h.profile==='DeLorean')){
 const car=createDriveState({...home,p:[-760,-1500],y:basinDam.height+6,yaw:Math.PI/2});
 Object.assign(car,{flightMode:'hover',flightBlend:1,hoverTarget:car.y});
 const result=toggleVehicleFlight(car,clear,false);assert(result.ok&&result.mode==='landing','Existing aircraft can request a crest landing');
 for(let frame=0;frame<900&&car.flightMode!=='drive';frame++)advanceCar(car,{},dt,true,clear);
 assert.equal(car.flightMode,'drive',`${home.name} must finish a controlled crest landing`);
 near(car.y,basinDam.height,'Aircraft use the real crest height');
 assert(carExitPoint(car,true,clear),'A crest landing restores a safe exit');aircraftLandings++;
}
worldDamage.restoreCurrentEra();vehicleRamp.clear({force:true});
console.log(JSON.stringify({ok:true,walkingSamples,roadDrives,jumps,slowDepartures,steeredLaunches,aircraftLandings,fleet:fleetHomes.length}));
