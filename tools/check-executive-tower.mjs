// Exercise the actual pedestrian/vehicle queries used by the walkthrough.
// The tower is shared by all three mall eras and must remain isolated from
// ordinary street-level movement at its rooftop elevation.
import assert from 'node:assert/strict';
import {heightAt,SCALE} from '../dist/plan.mjs';
import {executiveTower,towerEntranceStop,towerLobbyStop,towerRoofStop,atExecutiveLift,towerPoint} from '../dist/executive-tower-plan.mjs';
import {districtBuildings,pointInOutline} from '../dist/district-plan.mjs';
import {venturaCenterZ} from '../dist/road-grid.mjs';
import {advanceCar,createDriveState} from '../dist/driving.mjs';

const building=districtBuildings.find(b=>b.id==='valley-executive');
assert(building,'The catty-corner Valley Executive Tower must remain in the neighborhood');
assert(executiveTower.roofHeight>80,'The overview must use the high-rise roof, not a mall roof');
assert(executiveTower.rideSeconds>0&&executiveTower.rideSeconds<=4,'The express ride should take at most four seconds');
const eras=[{name:'1980s',open:true,modern:false},{name:'1990s',open:false,modern:false},{name:'2000s',open:false,modern:true}];
function floor(p,h,era){return heightAt(...p,h,0,era.open,era.modern)}
function walk(points,start,era){
 let h=start;
 for(let segment=1;segment<points.length;segment++){
  const a=points[segment-1],b=points[segment],count=Math.max(1,Math.ceil(Math.hypot(b[0]-a[0],b[1]-a[1])/.25));
  for(let i=1;i<=count;i++){
   const p=a.map((v,k)=>v+(b[k]-v)*i/count),next=floor(p,h,era);
   assert.notEqual(next,null,`${era.name} tower route is blocked at ${p.map(v=>v.toFixed(2))}, height ${h}`);
   assert(Number.isFinite(next),'A walkable tower surface must have a finite height');
   assert(Math.abs(next-h)<.34,'A walking step must not teleport between the lobby and roof');
   h=next;
  }
 }
 return h;
}
for(const era of eras){
 for(const stop of [towerEntranceStop,towerLobbyStop,towerRoofStop]){
  const h=stop.height??0;
  assert.equal(floor(stop.p,h,era),h,`${era.name}: ${stop.id} must stand on its advertised floor`);
 }
 const lobbyPath=[towerEntranceStop.p,towerLobbyStop.p,executiveTower.liftCenter];
 assert.equal(walk(lobbyPath,0,era),0,'Street entrance must reach the elevator');
 assert.equal(walk([...lobbyPath].reverse(),0,era),0,'The lobby must allow walking back out');
 const roofPath=[executiveTower.liftCenter,towerPoint(0,4.8),towerRoofStop.p];
 assert.equal(walk(roofPath,executiveTower.roofHeight,era),executiveTower.roofHeight,'The roof exit must reach the overview');
 assert.equal(walk([...roofPath].reverse(),executiveTower.roofHeight,era),executiveTower.roofHeight,'The overview must allow return to the elevator');
 assert(atExecutiveLift(...executiveTower.liftCenter,0),'The elevator must be reachable in the lobby');
 assert(atExecutiveLift(...executiveTower.liftCenter,executiveTower.roofHeight),'The elevator must also be reachable on the roof');
 assert(!atExecutiveLift(...executiveTower.liftCenter,executiveTower.roofHeight/2),'Passing office floors must not expose a landing action');
 assert.equal(floor(executiveTower.liftCenter,executiveTower.roofHeight/2,era),null,'Walking cannot stand on an unmodeled office floor');
 assert.equal(floor(towerEntranceStop.p,executiveTower.roofHeight,era),null,'The street entrance must not become a floating roof');
 // Step outward from the rooftop viewpoint until the parapet is reached.
 const [west,north,east,south]=building.bounds;
 let blocked=false;
 for(let x=towerRoofStop.p[0];x>=west-5;x-=.25){
  if(floor([x,towerRoofStop.p[1]],executiveTower.roofHeight,era)===null){blocked=true;break}
 }
 assert(blocked,'A westward roof walk must stop at its edge');
 for(const p of [[west-2,north-2],[east+2,south+2]])assert.equal(floor(p,executiveTower.roofHeight,era),null,'No invisible roof may extend outside the tower');
 // Driving toward the entrance must stop on the street before its lobby.
 const origin=[executiveTower.liftCenter[0],venturaCenterZ(executiveTower.liftCenter[0])];
 const car=createDriveState({p:origin,y:-.11,yaw:Math.atan2(executiveTower.liftCenter[0]-origin[0],origin[1]-executiveTower.liftCenter[1])});
 for(let i=0;i<240;i++)advanceCar(car,{forward:true},1/40,era.open,()=>false,false,era.modern);
 assert(!pointInOutline(car.x,car.z,building.outline),'A car must not drive through the pedestrian tower entrance');
 assert(Math.hypot(car.x-origin[0],car.z-origin[1])*SCALE>1,'The approach test must actually drive before reaching the curb');
 assert.equal(car.speed,0,'The car must stop at the boundary of its drivable surface');
 const roofCar=createDriveState({p:towerRoofStop.p,y:executiveTower.roofHeight,yaw:0});
 const roofPose=[roofCar.x,roofCar.z,roofCar.y];
 advanceCar(roofCar,{forward:true},.2,era.open,()=>false,false,era.modern);
 assert.deepEqual([roofCar.x,roofCar.z,roofCar.y],roofPose,'The rooftop pedestrian platform must not create a drivable road');
}
console.log('Executive tower passed: street-to-lift and roof-to-overlook routes in both directions, all three eras, height isolation, roof boundaries and vehicle exclusion.');
