// Run with node tools/check-airwolf-flight.mjs. These are the production
// driving, hover, collision and landing integrators used by the browser.
import assert from 'node:assert/strict';
import {advanceCar,createDriveState,canEnterCar,carContains,carExitPoint,fleetHomes,
 nearestParkedCar,toggleVehicleFlight,toggleDeLoreanFlight,carBody} from '../dist/driving.mjs';
import {airwolfHome,airwolfDimensions} from '../dist/airwolf-plan.mjs';
import {vanNuysAirport,airportPoint,airportFlightHeight,airportGroundBlocked} from '../dist/van-nuys-airport-plan.mjs';
import {executiveParking,executiveParkingPoint} from '../dist/executive-parking-plan.mjs';
import {flightSolidHeight,flightCeiling} from '../dist/delorean-flight.mjs';
import {worldDamage} from '../dist/world-damage.mjs';
import {abilityFor} from '../dist/vehicle-powers.mjs';
import {SCALE} from '../dist/plan.mjs';
import {regionalRiverBridges,regionalAccessSolids} from '../dist/regional-access-plan.mjs';
import {genestaPark,genestaParkPoint} from '../dist/genesta-park-plan.mjs';

const clear=()=>false,tick=1/40;
const near=(a,b,message,tolerance=.03)=>assert(Math.abs(a-b)<tolerance,`${message}: ${a} versus ${b}`);
function run(car,seconds,controls={},modern=false,blocked=clear,dt=tick){
 for(let i=0;i<Math.ceil(seconds/dt);i++)advanceCar(car,controls,dt,false,blocked,false,modern);
 return car;
}
function airborne(p=airportPoint(1100,-1060),y=20,yaw=0){
 return Object.assign(createDriveState({...airwolfHome,p,y,yaw}),
  {flightMode:'hover',flightBlend:1,hoverTarget:y,flightTakeoff:false});
}
function land(car,modern,blocked=clear){
 const result=toggleVehicleFlight(car,blocked,modern);
 assert(result.ok&&result.mode==='landing',`Landing request failed: ${result.message}`);
 for(let i=0;i<650&&car.flightMode!=='drive';i++)advanceCar(car,{},tick,false,blocked,false,modern);
 assert.equal(car.flightMode,'drive','F finishes a controlled landing');
 assert.equal(car.speed,0);assert.equal(car.airborne,false);assert.equal(car.flightBlend,0);
}
function local(car,side,along){
 const s=Math.sin(car.yaw),c=Math.cos(car.yaw);
 return [car.x+(c*side+s*along)/SCALE,car.z+(s*side-c*along)/SCALE];
}
function assertRotorClear(car){
 const rotor=airwolfDimensions.mainRotor,cp=Math.cos(car.pitch),sp=Math.sin(car.pitch),cr=Math.cos(car.roll),sr=Math.sin(car.roll),cy=Math.cos(car.yaw),sy=Math.sin(car.yaw);
 // Independent projection of the rendered YXZ rotation, including the
 // elevated hub's movement when the helicopter pitches and banks.
 for(const radius of [0,.5,1])for(let i=0;i<64;i++){
  const a=i/64*Math.PI*2,x=rotor.center[0]+radius*rotor.radius*Math.cos(a),y=rotor.center[1],z=rotor.center[2]+radius*rotor.radius*Math.sin(a);
  const rx=x*cr-y*sr,ry=x*sr+y*cr,py=ry*cp-z*sp,pz=ry*sp+z*cp;
  assert(!airportGroundBlocked(car.x+(rx*cy-pz*sy)/SCALE,car.z+(rx*sy+pz*cy)/SCALE,car.y+py,.02),'The banked rendered rotor remains clear of airport geometry');
 }
}

assert.equal(fleetHomes.length,48,'The original 47 fleet slots remain, followed by Airwolf');
assert.equal(fleetHomes.at(-1),airwolfHome);
assert.equal(fleetHomes.filter(h=>h.profile==='DeLorean').length,1);
assert.equal(toggleDeLoreanFlight,toggleVehicleFlight,'Old integrations retain the same flight entry point');
assert.equal(abilityFor(airwolfHome)?.kind,'flight');
assert.equal(toggleVehicleFlight(createDriveState()).ok,false,'Ordinary cars gain no flight ability');
const originalEra=worldDamage.activeEra;

for(const era of ['brick','white','2000s']){
 worldDamage.setEra(era);
 const modern=era==='2000s',fleet=fleetHomes.map(createDriveState),car=fleet.at(-1);
 const peers=(x,z,y)=>fleet.some((other,i)=>i!==fleet.length-1&&carContains(other,x,z,y));
 assert.equal(car.vehicleId,'airwolf');assert.equal(car.profile,'Airwolf');assert.equal(car.name,'Airwolf helicopter');
 assert.equal(car.canFly,true);assert.equal(car.camera.type,'aircraft');
 const door=carExitPoint(car,false,peers,false,modern);
 assert(door,'The helipad has a walkable cabin door');
 assert(canEnterCar(car,...door.p,door.height));
 assert.equal(nearestParkedCar(fleet,...door.p,door.height),fleet.length-1);
 const underRotor=local(car,3.2,1);
 assert(!carContains(car,...underRotor,0),'Visitors can walk beneath the stopped rotor');
 assert(carContains(car,...underRotor,airwolfDimensions.mainRotor.center[1]),'The same elevated point sees the rotor');
 assert(carContains(car,car.x,car.z,0),'The real fuselage remains solid');

 const origin=[car.x,car.z];run(car,1.4,{forward:true},modern,peers);run(car,.8,{brake:true},modern,peers);
 assert(Math.hypot(car.x-origin[0],car.z-origin[1])*SCALE>1.5,'The helicopter taxis off its pad');
 assert(carExitPoint(car,false,peers,false,modern),'Taxiing ends with a safe exit');
 assert(toggleVehicleFlight(car,peers,modern).ok);
 run(car,2.0,{},modern,peers);
 near(car.y,1.2,'Hover stabilizes above the apron');
 assert.equal(car.flightMode,'hover');
 assert.equal(carExitPoint(car,false,peers,false,modern),null,'An airborne pilot cannot exit');
 assert(!canEnterCar(car,car.x,car.z,car.y),'An airborne helicopter cannot be boarded');
 run(car,1.5,{rise:true},modern,peers);assert(car.y>7,'R gains altitude');
 const before=[car.x,car.z],yaw=car.yaw;
 run(car,1.1,{forward:true,right:.25},modern,peers);
 assert(Math.hypot(car.x-before[0],car.z-before[1])*SCALE>3,'Flight uses the existing throttle');
 assert(car.yaw>yaw+.15,'Flight steering turns the helicopter');
 assert(car.roll<0,'Airwolf banks when steering');
 run(car,.8,{brake:true},modern,peers);
 const high=car.y;run(car,.65,{descend:true},modern,peers);assert(car.y<high-1,'C descends');
 land(car,modern,peers);near(car.y,0,'The apron is ground level');
 const exit=carExitPoint(car,false,peers,false,modern);
 assert(exit&&canEnterCar(car,...exit.p,exit.height),'Landing restores exit and reentry');

 const runway=airborne(airportPoint(1100,-1250),9);land(runway,modern);near(runway.y,0,'The runway is landable');
 const roof=airborne(executiveParkingPoint(63,102),executiveParking.roof+6);
 land(roof,modern);near(roof.y,executiveParking.roof,'The existing safe garage roof is landable');
 assert(carExitPoint(roof,false,clear,false,modern),'A roof landing restores a safe pedestrian exit');
}

// The fuselage clears this hangar's east wall, but the left rotor arc does
// not. This diagonal corner approach therefore isolates rotor protection.
worldDamage.setEra('2000s');
const wall=vanNuysAirport.hangars[1],rotorOnly=airborne(airportPoint(806,-1170),2);
assert(rotorOnly.x-airwolfDimensions.body.halfWidth/SCALE>wall.bounds[2]);
run(rotorOnly,5,{forward:true},true);
assert.equal(rotorOnly.speed,0);assert.equal(rotorOnly.flightStatus,'Rise to clear the obstacle');
near(rotorOnly.y,2,'A stopped helicopter does not teleport up a wall');
const [cx,cz]=local(rotorOnly,0,.65),[w,n,e,s]=wall.bounds;
const dx=cx-Math.max(w,Math.min(e,cx)),dz=cz-Math.max(n,Math.min(s,cz));
assert(Math.hypot(dx,dz)*SCALE>=airwolfDimensions.mainRotor.radius-.03,'The rotor disk cannot cut the hangar corner');
assertRotorClear(rotorOnly);
run(rotorOnly,3,{rise:true},true);run(rotorOnly,2,{forward:true},true);
assert(rotorOnly.z<wall.bounds[3]-15&&rotorOnly.speed>0,'R clears the actual hangar roof and allows onward flight');

const taxi=createDriveState({...airwolfHome,p:airportPoint(806,-1170),yaw:0});
run(taxi,6,{forward:true},true);
assert.equal(taxi.speed,0);assert(taxi.z>wall.bounds[3],'The main rotor is protected during taxi as well');
assert(airportFlightHeight((w+e)/2,(n+s)/2)>7);
near(flightSolidHeight((w+e)/2,(n+s)/2,true),airportFlightHeight((w+e)/2,(n+s)/2),'Airport roof enters global flight collision',1e-8);

// Reverse at triple-tap speed with deliberately long frames. The tail, not
// the smaller rotor arc or car-sized hull, must stop before the thin barrier.
const tail=airborne(airportPoint(1100,-1100),10),barrierNW=airportPoint(1094,-1075),barrierSE=airportPoint(1106,-1073);
const barrier=(x,z,h)=>x>barrierNW[0]&&x<barrierSE[0]&&z>barrierNW[1]&&z<barrierSE[1]&&h>=9&&h<14;
run(tail,4,{reverse:true,reverseSpeedScale:3},true,barrier,.25);
assert.equal(tail.speed,0);assert(tail.z<airportPoint(1100,-1095)[1],'The full tail length stops behind the barrier');
assert(tail.z>airportPoint(1100,-1099.8)[1],'Reverse flight approached the barrier');

const normal=airborne(),fast=airborne();
run(normal,1,{forward:true});run(fast,1,{forward:true,forwardSpeedScale:3});
assert(fast.speed>normal.speed*2.8,'Repeated taps retain their existing forward-speed tiers');
const high=airborne(airportPoint(1100,-1100),flightCeiling-1);run(high,2.5,{rise:true,riseSpeedScale:3});
near(high.y,flightCeiling,'Airwolf obeys the shared altitude ceiling',.001);

// A focused legacy regression exercises the same production entry point.
const delorean=createDriveState({...fleetHomes.find(h=>h.profile==='DeLorean'),p:airportPoint(1100,-1120),y:0,yaw:0});
assert.equal(delorean.profile,'DeLorean');assert.equal(delorean.canFly,true);
assert(toggleDeLoreanFlight(delorean).ok);run(delorean,2);near(delorean.y,1.2,'DeLorean hover is preserved');
run(delorean,1,{rise:true});run(delorean,1,{forward:true});
assert(delorean.z<airportPoint(1100,-1128)[1]&&delorean.y>5,'DeLorean flight still moves and rises');
run(delorean,.6,{brake:true});land(delorean,false);assert(carExitPoint(delorean,false));

// New river crossings supply real deck landings, rather than the old blanket
// river rejection. Their narrow guardrails still stop driving and low flight.
const deloreanHome=fleetHomes.find(h=>h.profile==='DeLorean');
const hoverCar=(p,y,yaw=0)=>Object.assign(createDriveState({...deloreanHome,p,y,yaw}),
 {flightMode:'hover',flightBlend:1,hoverTarget:y,flightTakeoff:false});
let bridgeLandings=0,bridgeRailStops=0,parkFixtureStops=0;
for(const modern of [false,true])for(const bridge of regionalRiverBridges){
 const [w,n,e,s]=bridge.bounds,p=[(w+e)/2,(n+s)/2],yaw=bridge.axis==='x'?Math.PI/2:0;
 const arrival=hoverCar(p,8,yaw);land(arrival,modern);
 near(arrival.y,0,'The new river span supports a ground-level landing');
 assert(carExitPoint(arrival,false,clear,false,modern),'The clear span permits a safe exit after landing');bridgeLandings++;
 const rail=regionalAccessSolids.find(r=>r.id===bridge.id+'-rail-0');
 const center=[(rail.bounds[0]+rail.bounds[2])/2,(rail.bounds[1]+rail.bounds[3])/2];
 near(flightSolidHeight(...center,modern),rail.height,'The rendered guardrail enters flight clearance',1e-7);
 for(const flying of [false,true]){
  const towardRail=bridge.axis==='x'?0:-Math.PI/2;
  const car=flying?hoverCar(p,.6,towardRail):createDriveState({...deloreanHome,p,y:0,yaw:towardRail});
  run(car,4,{forward:true},modern);
  assert.equal(car.speed,0,'The actual river guardrail stops the vehicle');
  const front=(bridge.axis==='x'?car.z:car.x)-carBody(car).halfLength/SCALE;
  assert(front>(bridge.axis==='x'?rail.bounds[3]:rail.bounds[2]),'The full vehicle stays on the deck side of the rail');
  if(flying)near(car.y,.6,'Low flight does not jump onto a guardrail');bridgeRailStops++;
 }
}

// Genesta's court fixtures use the same ground and flight geometry. These
// drives approach the real hoop post, light pole, picnic table and hoop rim.
const hoop=genestaPark.court.hoops[1],rim=genestaPark.court.hoops[0].rim;
const lamp=genestaPark.court.lights[0],table=genestaPark.tables[0];
const fixtureCases=[
 {name:'hoop post',start:[hoop.post[0]-8.5,hoop.post[1]],target:hoop.post,pad:.11,y:0},
 {name:'court light',start:[lamp[0]-6.5,lamp[1]],target:lamp,pad:.12,y:0},
 {name:'picnic table',start:[table.u,table.v-6],target:[table.u,table.v],pad:.93,y:0},
 {name:'hoop in flight',start:[rim[0],rim[1]+7.18],target:rim,pad:.25,y:2.4}
];
for(const modern of [false,true])for(const fixture of fixtureCases){
 const p=genestaParkPoint(...fixture.start),target=genestaParkPoint(...fixture.target);
 const dx=target[0]-p[0],dz=target[1]-p[1],distance=Math.hypot(dx,dz),yaw=Math.atan2(dx,-dz);
 const car=fixture.y?hoverCar(p,fixture.y,yaw):createDriveState({...deloreanHome,p,y:0,yaw});
 run(car,4,{forward:true},modern);
 const moved=((car.x-p[0])*dx+(car.z-p[1])*dz)/distance*SCALE;
 assert.equal(car.speed,0,fixture.name+' stops the real vehicle controller');
 assert(moved>1,'The fixture is approached rather than blocked at the starting position');
 assert(moved+carBody(car).halfLength<=distance*SCALE-fixture.pad+.08,'The front bumper stays outside '+fixture.name);
 assert(moved+carBody(car).halfLength>=distance*SCALE-fixture.pad-.45,'The collider follows the visible '+fixture.name);
 near(car.y,fixture.y,'The vehicle retains its actual height at '+fixture.name);parkFixtureStops++;
}
worldDamage.setEra(originalEra);
console.log(`Airwolf flight passed: 48 stable slots, cabin access, taxi, hover/rise/steer/descend/land/exit in all three eras, runway/garage roofs, rotor/tail collision, tap-speed tiers, ceiling, DeLorean regression, ${bridgeLandings} river-span landings, ${bridgeRailStops} real guardrail stops and ${parkFixtureStops} Genesta fixture stops.`);
