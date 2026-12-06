// Exercise the production support, swept driving and ballistic landing paths.
// Geometry is shared with the rendered park; no alternate physics fixture is used.
import assert from 'node:assert/strict';
import {SCALE,heightAt} from '../dist/plan.mjs';
import {createDriveState,fleetHomes,advanceCar,carBody,carExitPoint,toggleVehicleFlight} from '../dist/driving.mjs';
import {flightSolidHeight,baseFlightSolidHeight} from '../dist/delorean-flight.mjs';
import {wildernessHeightAt} from '../dist/wilderness.mjs';
import {regionalBounds,regionalRoads,pointNearRiver} from '../dist/regional-roads-plan.mjs';
import {freewayDeck,freewayDeckHeight,westPoint,westShift,camarillo} from '../dist/freeway-plan.mjs';
import {vanNuysAirport} from '../dist/van-nuys-airport-plan.mjs';
import {basinLawnPlots,basinDam,basinDamSurfaceAt,basinDamTransition,basinDamRaisedHeight,basinHeightAt,basinRoads,basinBridges,basinParkSolids,
 basinLakes,basinTrails,basinWaterAt,basinTrees,basinStops,futureAirportParcel} from '../dist/sepulveda-basin-plan.mjs';
import {worldDamage,WORLD_DAMAGE_BOUNDS,WORLD_DAMAGE_STORAGE_KEY} from '../dist/world-damage.mjs';
import {vehicleRamp} from '../dist/vehicle-ramp-plan.mjs';

const clear=()=>false,dt=1/60,L=basinDam.launch,launches=[L,basinDam.eastLaunch];
const coupe=fleetHomes[0],van=fleetHomes.find(h=>h.id==='a-team-van');
const optimus=fleetHomes.find(h=>h.id==='optimus-prime'),batmobile=fleetHomes.find(h=>h.id==='batmobile-1989');
// Keep the long truck footprint but remove its automatic destruction power.
// A collision defect therefore cannot be hidden by the smash-through branch.
const longVehicle={...optimus,id:'basin-clearance-probe',profile:'basin-clearance-probe',name:'Long vehicle clearance probe',power:null};
const near=(a,b,message,tolerance=.035)=>assert(Math.abs(a-b)<tolerance,`${message}: ${a} vs ${b}`);
let walkingSamples=0,trailSamples=0,trailTraversals=0,roadDrives=0,jumps=0,slowDepartures=0,steeredLaunches=0,aircraftLandings=0,boostTierTrips=0;
const trajectories=[];
const rampLength=r=>r.axis==='x'?r.lipX-r.startX:r.startZ-r.lipZ;
const rampPoint=(r,along)=>r.axis==='x'?[r.startX+along,r.centerZ]:[r.centerX,r.startZ-along];
const rampYaw=r=>r.axis==='x'?Math.PI/2:0;
const rampProgress=(r,a,b)=>(r.axis==='x'?b.x-a.x:a.z-b.z)*SCALE;
const center=s=>[(s.bounds[0]+s.bounds[2])/2,(s.bounds[1]+s.bounds[3])/2];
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
assert(vanNuysAirport.bounds[0]>=futureAirportParcel[0]&&vanNuysAirport.bounds[1]>=futureAirportParcel[1]&&
 vanNuysAirport.bounds[2]<=futureAirportParcel[2]&&vanNuysAirport.bounds[3]<=futureAirportParcel[3],
 'The existing airport now occupies the northern parcel');
const highway=regionalRoads.find(r=>r.id==='us101');
for(const [x,z] of basinLawnPlots.flat()){
 const right=highway.points.findIndex(p=>p[0]>x),a=highway.points[Math.max(0,right-1)],b=highway.points[right]||highway.points.at(-1);
 const roadZ=right<0?b[1]:a[1]+(b[1]-a[1])*Math.max(0,Math.min(1,(x-a[0])/(b[0]-a[0]||1)));
 assert(z>roadZ+highway.halfWidth,'The relocated park lawns lie south of the real US 101 deck');
}
assert(WORLD_DAMAGE_BOUNDS[0]<=regionalBounds[0]&&WORLD_DAMAGE_BOUNDS[1]<=regionalBounds[1]&&
 WORLD_DAMAGE_BOUNDS[2]>=regionalBounds[2]&&WORLD_DAMAGE_BOUNDS[3]>=regionalBounds[3],'The aligned damage mask covers the playable map');
assert.equal(WORLD_DAMAGE_STORAGE_KEY,'galleria-world-damage-v1','Saved destruction retains its original storage key');
assert(futureAirportParcel[1]>regionalBounds[1]&&futureAirportParcel[0]>regionalBounds[0],'The northern airport parcel fits inside the extended world');
for(const r of launches){
 const length=rampLength(r),[x,z]=rampPoint(r,length-.01),[tx,tz]=rampPoint(r,length+.01);
 assert.equal(basinDamTransition({x,z,y:0},{x:tx,z:tz}),null,`${r.id}: ground below the lip cannot acquire launch altitude`);
 assert.equal(basinDamTransition({x:tx,z:tz,y:r.height},{x,z}),null,`${r.id}: crossing the lip backward does not launch`);
}

for(const era of ['brick','photo','modern']){
 const modern=era==='modern';worldDamage.setEra(era);worldDamage.restoreCurrentEra();
 vehicleRamp.setEra(era);vehicleRamp.clear({force:true});
 for(const stop of basinStops)near(heightAt(...stop.p,stop.height,0,true,modern),stop.height,`${era} ${stop.name} has a safe arrival`);
 // Walk each complete route in both directions, carrying the height through
 // every joint and creek crossing. Raised boardwalks start on their shared
 // deck elevation; closed promenade loops must return to that same surface.
 for(const trail of basinTrails)for(const direction of [1,-1]){
  const points=direction===1?trail.points:[...trail.points].reverse();
  let previous=heightAt(...points[0],trail.height??0,0,true,modern);
  assert(Number.isFinite(previous),`${era} ${trail.name} has a walkable ${direction===1?'forward':'reverse'} start`);
  const startHeight=previous;walkingSamples++;trailSamples++;
  for(let segment=1;segment<points.length;segment++){
   const a=points[segment-1],b=points[segment],steps=Math.max(1,Math.ceil(Math.hypot(b[0]-a[0],b[1]-a[1])/2));
   for(let i=1;i<=steps;i++){
    const x=a[0]+(b[0]-a[0])*i/steps,z=a[1]+(b[1]-a[1])*i/steps;
    const h=heightAt(x,z,previous,0,true,modern);
    assert(Number.isFinite(h)&&Math.abs(h-previous)<=.46,
     `${era} ${trail.name} direction ${direction} must walk continuously at ${x},${z}: ${previous} to ${h}`);
    previous=h;walkingSamples++;trailSamples++;
   }
  }
  if(points[0][0]===points.at(-1)[0]&&points[0][1]===points.at(-1)[1])near(previous,startHeight,`${trail.name} closes its walking loop`);
  trailTraversals++;
 }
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
  h=heightAt(x,basinDam.westToe[1],h,0,true,modern);assert(Number.isFinite(h),'Walk continuously from the western toe to the crest');walkingSamples++;
 }
 for(const r of launches){
  h=basinDam.height;
  for(let along=0;along<=rampLength(r);along+=2){
   const p=rampPoint(r,along);
   h=heightAt(...p,h,0,true,modern);assert(Number.isFinite(h),`Walk continuously up the ${r.id} launch spur`);walkingSamples++;
  }
  near(h,r.height,`Walking reaches the visible ${r.id} lip`);
 }
 for(const lake of basinLakes){
  const p=lake.outline.map(q=>[(q[0]+lake.center[0])/2,(q[1]+lake.center[1])/2]).find(p=>basinWaterAt(...p)===lake);
  assert(p&&heightAt(...p,0,0,true,modern)===null,`${lake.name} remains water rather than invisible ordinary ground`);
 }
 const tree=basinTrees[0];assert(tree);
 assert.equal(heightAt(...tree.p,0,0,true,modern),null,'Visible native trunks have matching pedestrian collision');
 near(flightSolidHeight(...tree.p,modern),tree.height,'Aircraft retain native-tree clearance');
 for(const r of launches)near(flightSolidHeight(...rampPoint(r,rampLength(r)),modern),r.height,`Flight clearance includes the ${r.id} launch spur`);
 assert(baseFlightSolidHeight(...center(basinDam.controlHouse),modern)>=basinDam.controlHouse.height,'The control house remains solid to aircraft');
 const table=basinParkSolids.find(s=>s.id==='picnic-table-0'),shelter=basinParkSolids.find(s=>s.id==='picnic-shelter-roof');
 assert.equal(heightAt(...center(table),0,0,true,modern),null,'Picnic tables have physical collision');
 near(heightAt(...center(shelter),0,0,true,modern),0,'Visitors can walk beneath the open shelter');
 assert.equal(basinHeightAt(...center(shelter),0,{vehicle:true,bodyHeight:4}),null,'The shelter roof stops a tall truck');
 near(flightSolidHeight(...center(shelter),modern),shelter.height,'The shelter roof remains solid to aircraft');

 // Removing the east ramp restores open sky over both freeway lanes and
 // the ground east of them. Its former piers have no phantom collision.
 const E=basinDam.eastLaunch;
 for(const lane of [freewayDeck.west+23,freewayDeck.east-23])for(const direction of [-1,1]){
  const a=westPoint([lane,E.centerZ-direction*50]),b=westPoint([lane,E.centerZ+direction*50]);
  const under=straight(longVehicle,a,b,modern,freewayDeck.height);
  near(under.y,freewayDeck.height,'The tall truck retains the freeway deck after removal of the east ramp');
 }
 const below=[-70,E.centerZ];
 assert.equal(basinDamSurfaceAt(...below),undefined,'The former ramp has no raised surface');
 assert.equal(basinDamRaisedHeight(...below,20,{vehicle:true,bodyHeight:3.9}),undefined,'No invisible deck remains at the former ramp height');
 near(heightAt(...below,0,0,true,modern),0,'Pedestrians can walk through the former ramp footprint');
 assert.notEqual(basinHeightAt(...below,0,{vehicle:true,bodyHeight:20}),null,'No invisible ramp ceiling remains');
 for(const direction of [-1,1]){
  const a=[below[0],E.centerZ-direction*(E.halfWidth+40)],b=[below[0],E.centerZ+direction*(E.halfWidth+40)];
  near(straight(longVehicle,a,b,modern).y,0,'The tall truck can use clear ground through the former east ramp');
 }
 const camOpen=era==='brick',camEnd=(camOpen?freewayDeck.east+16:freewayDeck.west-2)+westShift(camarillo.center);
 let camHeight=0;
 for(let x=camarillo.west;x<=camEnd;x+=2){
  camHeight=heightAt(x,camarillo.center,camHeight,0,camOpen,modern);
  assert(Number.isFinite(camHeight)&&camHeight<.1,`${era}: the existing Camarillo footway remains clear at ${x},${camarillo.center}: ${camHeight}`);walkingSamples++;
 }
 if(!camOpen)assert.equal(heightAt((freewayDeck.west+freewayDeck.east)/2+westShift(camarillo.center),camarillo.center,0,0,false,modern),null,'Later eras preserve the closed Camarillo tunnel');
 const camCar=straight(longVehicle,[camarillo.west,camarillo.center],
  [freewayDeck.west+westShift(camarillo.center)-42,camarillo.center],modern);
 run(camCar,240,{forward:true},modern);
 assert(camCar.x<freewayDeck.west+westShift(camarillo.center)-12,'The narrow Camarillo footway still blocks vehicles');

 const access=basinRoads.find(r=>r.id==='basin-west-access'),burbank=basinRoads.find(r=>r.id==='burbank');
 straight(coupe,access.points[0],access.points[1],modern);
 straight(longVehicle,[bx,bridge.bounds[3]+40],[bx,bridge.bounds[1]-20],modern);
 straight(coupe,burbank.points[0],burbank.points[1],modern);
 const crest=straight(longVehicle,[basinDam.westToe[0]-20,basinDam.westToe[1]],
  [L.centerX-10,L.startZ],modern);
 near(crest.y,basinDam.height,'The long vehicle climbs the earth dam');
 run(crest,120,{brake:true},modern);
 assert(carExitPoint(crest,true,clear,false,modern),'A driver can leave the car on the broad crest');

 for(const r of launches)for(const home of [coupe,van,longVehicle,optimus,batmobile]){
  worldDamage.restoreCurrentEra();
  const p=r.axis==='x'?[basinDam.westToe[0]-20,basinDam.westToe[1]]:rampPoint(r,-8);
  const car=createDriveState({...home,p,y:basinDamSurfaceAt(...p)??0,yaw:rampYaw(r)});
  let launched=false,landed=false,maximum=car.y,launchSpeed=0,crossedFreeway=false,minFreewayClearance=Infinity;
  for(let frame=0;frame<2000;frame++){
   advanceCar(car,{forward:true},dt,true,clear,false,modern);finite(car);maximum=Math.max(maximum,car.y);
   if(car.airborne){
    if(!launched)launchSpeed=car.speed;launched=true;assert.equal(car.jumpKind,'dam');assert(!car.canFly||car.flightMode==='drive','A jump does not activate flight');
    if(r.boost){
     assert(car.damBoostActive,'The east jump exposes its temporary boost status');
     const body=carBody(car),nose=body.halfLength/SCALE;
     if(car.x+nose>=freewayDeck.west+westShift(car.z)&&car.x-nose<=freewayDeck.east+westShift(car.z)){
      crossedFreeway=true;minFreewayClearance=Math.min(minFreewayClearance,car.y-freewayDeckHeight(car.z)-1.2);
     }
    }
   }
   if(launched&&!car.airborne){landed=true;break}
  }
  assert(launched&&landed,`${era} ${home.name} must launch ${r.id} and return to a real surface, stopped at ${car.x},${car.z},${car.y}`);
  assert(maximum>r.height,'The ascending launch carries momentum above the lip');
  if(r.boost){
   assert(launchSpeed>=r.boost.forwardSpeed,'The east pad accelerates ordinary cars automatically');
   assert(crossedFreeway&&minFreewayClearance>1,'The complete car body clears the 405 parapets');
   assert(car.x-carBody(car).halfLength/SCALE>freewayDeck.east+westShift(car.z),'The entire body lands beyond the east freeway edge');
   assert(!car.damBoostActive,'Boost feedback ends on touchdown');
  }
  near(car.y,flightSolidHeight(car.x,car.z,modern),'A normal jump lands on a real visible surface');
  trajectories.push({era,vehicle:home.id||home.profile,launch:r.id,speed:launchSpeed,maximum,landing:[car.x,car.z,car.y]});
  const before={x:car.x,z:car.z};run(car,90,{forward:true},modern);
  assert(rampProgress(r,before,car)>8,`${era} ${home.name} can drive after ${r.id} landing: ${JSON.stringify(before)} to ${car.x},${car.z},${car.y}`);jumps++;
 }
 // Optimus can traverse the part of the dam that lies in its original saved
 // damage grid without destroying the supporting walking surface.
 const truck=straight(optimus,[basinDam.westToe[0]-20,basinDam.westToe[1]],
  [basinDam.westCrest[0]+40,basinDam.westCrest[1]],modern);
 near(truck.y,basinDam.height,'Optimus follows the crest');
 const rampProbe=[basinDam.westCrest[0]-30,basinDam.westCrest[1]],rampHeight=basinDamSurfaceAt(...rampProbe);
 near(heightAt(...rampProbe,rampHeight,0,true,modern),rampHeight,'Walking survives a truck crossing the sloped support');
}

// Every speed tier keeps its existing road speed, receives a boost only when
// needed, and passes the complete body over the freeway. The slow-roll cases
// below separately start almost at rest to exercise the minimum impulse.
for(const era of ['brick','photo','modern'])for(const home of [coupe,longVehicle,batmobile])for(const tier of [1,2,3]){
 worldDamage.setEra(era);worldDamage.restoreCurrentEra();vehicleRamp.setEra(era);vehicleRamp.clear({force:true});
 const modern=era==='modern',r=basinDam.eastLaunch,p=rampPoint(r,-8),body=carBody(home);
 const speed=(home.handling?.forwardSpeed??18)*tier;
 const car=createDriveState({...home,p,y:basinDam.height,yaw:Math.PI/2});car.speed=speed;
 let launched=false,landed=false,crossedFreeway=false,minClearance=Infinity;
 for(let frame=0;frame<1000;frame++){
  advanceCar(car,{forward:true,forwardSpeedScale:tier},dt,true,clear,false,modern);finite(car);
  if(car.airborne){
   if(!launched)near(car.speed,Math.max(speed,r.boost.forwardSpeed),'The boost retains faster vehicle speeds');
   launched=true;assert(car.damBoostActive);
   if(car.x+body.halfLength/SCALE>=freewayDeck.west+westShift(car.z)&&car.x-body.halfLength/SCALE<=freewayDeck.east+westShift(car.z)){
    crossedFreeway=true;minClearance=Math.min(minClearance,car.y-freewayDeckHeight(car.z)-1.2);
   }
  }
  if(launched&&!car.airborne){landed=true;break}
 }
 assert(launched&&landed&&crossedFreeway&&minClearance>1,`${era} ${home.name} tier${tier} clears the freeway and lands`);
 assert(car.x-body.halfLength/SCALE>freewayDeck.east+westShift(car.z),'Landing is completely east of the405');
 near(car.y,flightSolidHeight(car.x,car.z,modern),'The boosted tier lands on actual scene support');
 assert(!car.damBoostActive,'Temporary boost status ends after every landing');boostTierTrips++;
}

worldDamage.setEra('brick');worldDamage.restoreCurrentEra();vehicleRamp.setEra('brick');
{
 const r=basinDam.eastLaunch,p=rampPoint(r,rampLength(r)-.01);
 const reverse=createDriveState({...coupe,p,y:basinDam.height,yaw:-Math.PI/2});reverse.speed=-.3;
 run(reverse,1,{});
 assert(!reverse.damBoostActive&&Math.abs(reverse.speed)<1,'A reversing car cannot receive the eastward boost');
 const stopped=createDriveState({...coupe,p,y:basinDam.height,yaw:Math.PI/2});run(stopped,60,{});
 assert(!stopped.airborne&&!stopped.damBoostActive&&stopped.speed===0,'Standing on the boost strip does not launch a vehicle');
}
for(const r of launches)for(const home of [coupe,longVehicle]){
 const p=rampPoint(r,rampLength(r)-.01),car=createDriveState({...home,p,y:basinDamSurfaceAt(...p),yaw:rampYaw(r)});car.speed=.3;
 let launched=false;
 for(let frame=0;frame<300;frame++){
  advanceCar(car,{},dt,true,clear);finite(car);launched||=car.airborne;
  if(launched&&!car.airborne)break;
 }
 assert(launched&&!car.airborne&&car.y<2,`${home.name}: a slow ${r.id} roll returns to real ground`);
 if(r.boost)assert(car.x-carBody(car).halfLength/SCALE>freewayDeck.east+westShift(car.z),'Even a slow east roll receives enough boost to clear the complete freeway');
 const before={x:car.x,z:car.z};run(car,180,{forward:true});
 assert(rampProgress(r,before,car)>10,`${home.name}: rear overlap cannot trap a vehicle after a slow ${r.id} departure`);
 near(car.y,0,'Slow departure returns to ordinary ground');slowDepartures++;
}
for(const r of launches)for(const [home,speed,tier] of [[coupe,54,3],[batmobile,72,1],[batmobile,216,3]]){
 const p=rampPoint(r,-8),fast=createDriveState({...home,p,y:basinDamSurfaceAt(...p),yaw:rampYaw(r)});fast.speed=speed;
 let launched=false,landed=false,maximum=fast.y;
 for(let frame=0;frame<1200;frame++){
  advanceCar(fast,{forward:true,forwardSpeedScale:tier},dt,true,clear);finite(fast);maximum=Math.max(maximum,fast.y);
  if(fast.airborne){launched=true;assert.equal(fast.jumpKind,'dam','Fast dam launches retain the garage-stunt scoring exclusion')}
  if(launched&&!fast.airborne){landed=true;break}
 }
 assert(launched&&landed,`${home.name} at ${speed} m/s launches ${r.id} and lands on a real surface`);
 near(fast.y,flightSolidHeight(fast.x,fast.z),'Fast jumps use visible terrain, roads or roofs for landing');
 assert(fast.x>regionalBounds[0]&&fast.x<regionalBounds[2]&&fast.z>regionalBounds[1]&&fast.z<regionalBounds[3],'Fast jumps remain in the playable world');
 trajectories.push({era:'brick',vehicle:home.id||home.profile,launch:r.id,speed,maximum,landing:[fast.x,fast.z,fast.y]});jumps++;
}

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

const wild=createDriveState({...coupe,p:[L.centerX,L.startZ+8],y:0,yaw:0});run(wild,480,{forward:true},false,true);
assert(!wild.airborne&&wild.y===0&&wild.z<L.lipZ,'The wilderness has no phantom dam or launch');
assert.equal(wildernessHeightAt(-1100,-3300),0,'The expanded wilderness remains walkable');
assert.equal(flightSolidHeight(L.centerX,L.lipZ,false,true),0,'The developed dam is absent from wilderness flight clearance');
const ghost=createDriveState({...fleetHomes.find(h=>h.id==='ecto-1'),p:[L.centerX,L.startZ+8],y:0,yaw:0});run(ghost,480,{forward:true});
assert(!ghost.airborne&&ghost.y===0&&ghost.z<L.lipZ,'Ecto-1 retains its flat ghost drive');

for(const home of fleetHomes.filter(h=>h.canFly||h.profile==='DeLorean')){
 const car=createDriveState({...home,p:[L.centerX+90,L.startZ],y:basinDam.height+6,yaw:Math.PI/2});
 Object.assign(car,{flightMode:'hover',flightBlend:1,hoverTarget:car.y});
 const result=toggleVehicleFlight(car,clear,false);assert(result.ok&&result.mode==='landing','Existing aircraft can request a crest landing');
 for(let frame=0;frame<900&&car.flightMode!=='drive';frame++)advanceCar(car,{},dt,true,clear);
 assert.equal(car.flightMode,'drive',`${home.name} must finish a controlled crest landing`);
 near(car.y,basinDam.height,'Aircraft use the real crest height');
 assert(carExitPoint(car,true,clear),'A crest landing restores a safe exit');aircraftLandings++;
}
worldDamage.restoreCurrentEra();vehicleRamp.clear({force:true});
console.log(JSON.stringify({ok:true,walkingSamples,trailSamples,trailTraversals,roadDrives,jumps,boostTierTrips,slowDepartures,steeredLaunches,aircraftLandings,fleet:fleetHomes.length,trajectories}));
