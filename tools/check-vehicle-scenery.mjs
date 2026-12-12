// Production vehicle paths: visible scenery and water are pass-through, while
// building structure, other vehicles, pedestrian exits and the world stay solid.
// Usage: node tools/check-vehicle-scenery.mjs [receipt.json]
import assert from 'node:assert/strict';
import {writeFile,mkdir} from 'node:fs/promises';
import {dirname,resolve} from 'node:path';
import {advanceCar,createDriveState,carBody,carContains,carExitPoint,fleetHomes,toggleVehicleFlight,vehicleGroundHeight} from '../dist/driving.mjs';
import {vehicleSolidHeight,flightSolidHeight} from '../dist/delorean-flight.mjs';
import {districtPalmGroundBlocked} from '../dist/district-palms-plan.mjs';
import {fireStationHeight} from '../dist/fire-station-plan.mjs';
import {northRetailSites,northRetailGroundBlocked} from '../dist/north-retail-plan.mjs';
import {valleyCollege} from '../dist/valley-college-plan.mjs';
import {fashionSquare} from '../dist/fashion-square-plan.mjs';
import {losEncinosPark,losEncinosParkPoint,losEncinosParkHeight} from '../dist/los-encinos-plan.mjs';
import {basinHeightAt,basinLakes} from '../dist/sepulveda-basin-plan.mjs';
import {westShift} from '../dist/freeway-plan.mjs';
import {neighborhoodGroundBlocked} from '../dist/neighborhood-infill-plan.mjs';
import {riverCenterZ,regionalBounds} from '../dist/regional-roads-plan.mjs';
import {hayvenhurstMailbox,hayvenhurstMailboxBlocked} from '../dist/hayvenhurst-reveal.mjs';
import {vanNuysAirport,airportGroundBlocked} from '../dist/van-nuys-airport-plan.mjs';
import {casaDeCadillac,cadillacVehicleBlocked} from '../dist/casa-de-cadillac-plan.mjs';
import {genestaParkPoint,genestaParkGroundBlocked} from '../dist/genesta-park-plan.mjs';
import {filmObstacle} from '../dist/movie-locations.mjs';
import {wildernessCreek,wildernessGeneralStore} from '../dist/wilderness-plan.mjs';
import {wildernessTrees,wildernessObstacle} from '../dist/wilderness.mjs';
import {worldDamage} from '../dist/world-damage.mjs';
import {vehicleHomeId} from '../dist/vehicle-curb-plan.mjs';
import {vehicleStructure} from '../dist/vehicle-scenery-policy.mjs';
const M=.31,dt=1/60,clear=()=>false,eras=['brick','photo','modern'];
const results={ok:false,groundTraversals:[],flightTraversals:[],waterLandings:[],buildingStops:[],carStops:[],structuralSamples:0,pedestrianChecks:0,reverseCases:0,exitChecks:0};
const make=(p,yaw=0,home=fleetHomes[0],y=0)=>Object.assign(createDriveState(home),{x:p[0],z:p[1],y,yaw});
const poseAlong=(p,yaw,metres)=>[p[0]+Math.sin(yaw)*metres/M,p[1]-Math.cos(yaw)*metres/M];
const travel=(from,to,yaw)=>(Math.sin(yaw)*(to.x-from.x)-Math.cos(yaw)*(to.z-from.z))*M;
function frame(car,input,era,blocked=clear,wilderness=false){advanceCar(car,input,dt,era==='brick',blocked,wilderness,era==='modern')}
function through(item,era,{home=fleetHomes[0],wilderness=false}={}){
 const yaw=item.yaw??0,body=carBody(createDriveState(home)),run=item.run??body.halfLength+2;
 const start=poseAlong(item.p,yaw,-run),car=make(start,yaw,home);
 car.y=vehicleGroundHeight(...start,0,{modern:era==='modern',wilderness,bodyHeight:body.height});
 assert(Number.isFinite(car.y),`${era} ${item.id}: initial floor must exist`);
 const before={...car};let reached=false;
 for(let i=0;i<Math.ceil(2*run/2.5/dt)+300;i++){
  frame(car,{forward:car.speed<3,brake:car.speed>3.18},era,clear,wilderness);
  assert(Number.isFinite(car.x)&&Number.isFinite(car.z)&&Number.isFinite(car.y),item.id+' finite trajectory');
  if(travel(before,car,yaw)>2*run){reached=true;break}
 }
 assert(reached,`${era} ${item.id} stopped at ${car.x},${car.z},${car.y}`);
 return {era,id:item.id,vehicle:home.id||home.profile,metres:travel(before,car,yaw),height:car.y};
}
const pond=losEncinosParkPoint(...losEncinosPark.pond.center);
const fixtures=[
 {id:'costco-streetlight',p:[595,-1785]},
 {id:'station-flagpole',p:[378,-1101]},
 {id:'station-hydrant',p:[450,-1125]},
 {id:'station-fountain',p:[416,-1090],run:6},
 {id:'ventura-palm',p:[-260,577.34]},
 {id:'hayvenhurst-signal',p:[-1085,429.84],yaw:Math.PI/2},
 {id:'hayvenhurst-mailbox',p:hayvenhurstMailbox.p,yaw:Math.PI/2},
 {id:'basin-picnic-table',p:[-1425,-554],yaw:Math.PI/2},
 {id:'genesta-picnic-table',p:genestaParkPoint(-17,40)},
 {id:'castle-garden-fence',p:[110,-778]},
 {id:'frontage-telephone',p:[229,504.5],yaw:Math.PI/2,run:4.5}
];
let bridgeZ=-1100;for(let i=0;i<20;i++)bridgeZ=riverCenterZ(-142+westShift(bridgeZ));
const bridgeX=-142+westShift(bridgeZ),riverSlope=(riverCenterZ(bridgeX+1)-riverCenterZ(bridgeX-1))/2;
const waters=[
 {id:'river-under-405',p:[bridgeX,bridgeZ],yaw:Math.atan2(1,-riverSlope)},
 {id:'la-river-bank-to-bank',p:[200,riverCenterZ(200)],run:15},
 {id:'lake-balboa-shore',p:[-1325,basinLakes[0].bounds[3]],run:5},
 {id:'lake-balboa-water',p:basinLakes[0].center},
 {id:'wildlife-lake-shore',p:[-860,basinLakes[1].bounds[3]],run:5},
 {id:'wildlife-lake-water',p:[-890,-780]},
 {id:'haskell-creek',p:[-1018,-780],yaw:Math.PI/2},
 {id:'los-encinos-pond-bank-to-bank',p:pond,yaw:Math.atan(.06),run:12}
];
for(const era of eras){
 worldDamage.setEra(era);
 for(const item of [...fixtures,...waters])results.groundTraversals.push(through(item,era));
 for(const item of [fixtures[0],fixtures[3],waters[0]])results.groundTraversals.push(through(item,era,{home:fleetHomes.find(h=>h.id==='lafd-truck-88')}));
 // A closed retail wall must stop the actual driven footprint.
 for(const item of [{id:'costco-wall',p:[690,-1750],yaw:Math.PI/2,maxX:715},{id:'fire-station-wall',p:[375,-1030],yaw:-Math.PI/2,minX:354}]){
  const car=make(item.p,item.yaw);car.speed=3;
  for(let i=0;i<170;i++)frame(car,{forward:true},era);
  assert.equal(car.speed,0,era+' '+item.id+' stops the car');
  const nose=car.x+Math.sin(car.yaw)*carBody(car).halfLength/M;
  assert(item.maxX? nose<item.maxX+.2:nose>item.minX-.2,item.id+' bumper stays outside wall');
  results.buildingStops.push({era,id:item.id,x:car.x,z:car.z});
 }
 const parked=make([655,-1775]),car=make([655,-1755]);car.speed=3;
 const parkedSnapshot=JSON.stringify(parked);
 for(let i=0;i<120;i++)frame(car,{forward:true},era,(x,z,h)=>carContains(parked,x,z,h));
 assert.equal(car.speed,0);assert(car.z>parked.z+2*carBody(car).halfLength/M-.4,'Another car remains solid');
 assert.equal(JSON.stringify(parked),parkedSnapshot,'Collision cannot move the parked vehicle');
 results.carStops.push({era,x:car.x,z:car.z});
 // Airframe and rotor probes must share the policy used on the ground.
 for(const [id,p,altitude] of [['delorean',fixtures[4].p,3],['airwolf',fixtures[0].p,5]]){
  const home=fleetHomes.find(h=>vehicleHomeId(h)===id),flying=make(poseAlong(p,0,-6),0,home,altitude);
  Object.assign(flying,{flightMode:'hover',hoverTarget:altitude,flightBlend:1,speed:5});
  const before={...flying};
  for(let i=0;i<130;i++)frame(flying,{forward:true},era);
  assert(travel(before,flying,0)>12,id+' crosses the former tree/light obstacle');
  assert(flying.y>=altitude-.1,id+' does not snap down at scenery');
  results.flightTraversals.push({era,id,metres:travel(before,flying,0),height:flying.y});
 }
 const flyer=make(basinLakes[0].center,0,fleetHomes.find(h=>vehicleHomeId(h)==='delorean'),3);
 Object.assign(flyer,{flightMode:'hover',hoverTarget:3,flightBlend:1});
 assert(toggleVehicleFlight(flyer,clear,era==='modern').ok,era+' water landing is accepted');
 for(let i=0;i<600&&flyer.flightMode!=='drive';i++)frame(flyer,{},era);
 assert.equal(flyer.flightMode,'drive');assert.equal(flyer.y,0);
 const landed={...flyer};for(let i=0;i<60;i++)frame(flyer,{forward:true},era);
 assert(travel(landed,flyer,0)>1,era+' driving resumes after a water landing');
 results.waterLandings.push({era,height:flyer.y});
 // Actual structural supports and other static vehicles are retained.
 for(const site of northRetailSites)for(const p of site.canopy.posts){assert.equal(vehicleGroundHeight(...p,0,{modern:era==='modern'}),null);results.structuralSamples++}
 const gymBeam=valleyCollege.solids.find(s=>s.id==='gym-truss-lower-0');
 assert(vehicleStructure(gymBeam));
 const canopy=fashionSquare.solids.find(s=>s.kind==='canopy');assert(vehicleStructure(canopy));
 const shopfront=fashionSquare.solids.find(s=>s.id==='display-shop-0');assert(vehicleStructure(shopfront));
 for(const point of [[800,-1750],[300,-1030]]){assert.equal(vehicleGroundHeight(...point,0,{modern:era==='modern'}),null);assert(vehicleSolidHeight(...point,era==='modern')>5);results.structuralSamples++}
 const display=casaDeCadillac.point(...casaDeCadillac.displayCars[3]);assert(cadillacVehicleBlocked(...display));assert.equal(vehicleGroundHeight(...display,0,{modern:era==='modern'}),null);results.structuralSamples++;
 const plane=vanNuysAirport.planes[0];assert(airportGroundBlocked(...plane.p,0,1.55,true));assert.equal(vehicleGroundHeight(...plane.p,0,{modern:era==='modern'}),null);results.structuralSamples++;
 const boundary=make([regionalBounds[2]-15,-2300],Math.PI/2);boundary.speed=3;
 for(let i=0;i<180;i++)frame(boundary,{forward:true},era);
 assert.equal(boundary.speed,0);assert(boundary.x+carBody(boundary).halfLength/M<=regionalBounds[2]+1e-8);
}
// Elevated structural surfaces retain their actual slabs/treads without rails.
for(const [p,modern,sceneHeight,vehicleHeight] of [
 [[561.1290322580645,-85],false,4.98,4.01],[[325,300],false,6.25,5.17],[[267.9,-51.0125],true,2.25,.6]]){
 assert(Math.abs(flightSolidHeight(...p,modern)-sceneHeight)<1e-8);
 assert(Math.abs(vehicleSolidHeight(...p,modern)-vehicleHeight)<1e-8);
}
assert(neighborhoodGroundBlocked(561.1290322580645,-85,4.05,1.3));
assert(!neighborhoodGroundBlocked(561.1290322580645,-85,4.05,1.3,true));
assert.equal(vehicleGroundHeight(bridgeX,bridgeZ,0,{bodyHeight:10}),null,'The real river bridge underside still blocks a tall body');
// The scenery remains visible and retains its pedestrian collision contract.
assert(northRetailGroundBlocked(595,-1785,0));
assert(districtPalmGroundBlocked(-260,577.34,0));
assert.equal(fireStationHeight(378,-1101,0),null);
assert(hayvenhurstMailboxBlocked(...hayvenhurstMailbox.p,0));
assert(genestaParkGroundBlocked(...genestaParkPoint(-17,40),0));
assert.equal(losEncinosParkHeight(...pond,0),null);
assert.equal(basinHeightAt(...basinLakes[0].center,0),null);
assert(filmObstacle(229,502.45,0,'brick'));
assert(flightSolidHeight(595,-1785)>7&&vehicleSolidHeight(595,-1785)===0);
results.pedestrianChecks=9;
for(const p of [fixtures[4].p,fixtures[3].p]){
 const car=make(p);const exit=carExitPoint(car,true,(x,z,h)=>filmObstacle(x,z,h,'brick'),false,false,clear);
 assert(exit,'A car parked inside scenery retains a clear pedestrian exit');
 assert(!districtPalmGroundBlocked(...exit.p,exit.height));results.exitChecks++;
}
for(const speed of [.000001,.02,.08,1]){
 const car=make([655,-1775]);car.speed=speed;
 const before={...car};for(let i=0;i<60;i++)frame(car,{reverse:true},'brick');
 if(speed<=.08){assert(car.speed<0&&!car.reverseBrake);assert(travel(before,car,0)<-1)}
 else{assert.equal(car.speed,0);assert(car.reverseBrake);frame(car,{},'brick');for(let i=0;i<60;i++)frame(car,{reverse:true},'brick');assert(car.speed<0&&!car.reverseBrake)}
 results.reverseCases++;
}
// The undeveloped era keeps its dwellings while forest and creek scenery pass.
worldDamage.setEra('wilderness');
const tree=wildernessTrees.find(t=>Math.abs(t.x)<300&&t.z>700&&t.z<1100);
assert(tree&&wildernessObstacle(tree.x,tree.z,0));
results.groundTraversals.push(through({id:'wilderness-tree',p:[tree.x,tree.z]},'brick',{wilderness:true}));
const creek=wildernessCreek.points.find(p=>p[1]>900&&p[1]<1000);
results.groundTraversals.push(through({id:'wilderness-creek',p:creek,yaw:Math.PI/2},'brick',{wilderness:true}));
const [cx,cz]=wildernessGeneralStore.p;
assert.equal(vehicleGroundHeight(cx,cz,0,{wilderness:true}),0,'The store interior remains a floor, not a solid bounding box');
assert(vehicleSolidHeight(cx,cz,false,true)>3,'The store roof is retained');
worldDamage.setEra('brick');
results.ok=true;
if(process.argv[2]){const path=resolve(process.argv[2]);await mkdir(dirname(path),{recursive:true});await writeFile(path,JSON.stringify(results,null,2)+'\n')}
console.log(JSON.stringify({...results,groundTraversals:results.groundTraversals.length,flightTraversals:results.flightTraversals.length,waterLandings:results.waterLandings.length,buildingStops:results.buildingStops.length,carStops:results.carStops.length}));
