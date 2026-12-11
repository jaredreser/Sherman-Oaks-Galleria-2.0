// Exercise real P1 pickup, parking, bumper clearance and keyboard driving.
import assert from 'node:assert/strict';
import {writeFile,mkdir} from 'node:fs/promises';
import {dirname,resolve} from 'node:path';
import {SCALE,RISE,heightAt} from '../dist/plan.mjs';
import {garageLegendHomes} from '../dist/garage-legends-plan.mjs';
import {createDriveState,advanceCar,carBody,carContains,carExitPoint,canEnterCar,nearestParkedCar,fleetHomes} from '../dist/driving.mjs';
import {filmObstacle} from '../dist/movie-locations.mjs';
import {modernSiteObstacle} from '../dist/modern-galleria-plan.mjs';
import {lowerParking,lowerColumns} from '../dist/lower-plaza-plan.mjs';
import {explorationCatalog,vehicleProgressId} from '../dist/exploration-catalog.mjs';
import {handlingFor} from '../dist/vehicle-powers.mjs';
import {sepulvedaParking} from '../dist/sepulveda-parking-plan.mjs';

const dt=1/30,eras=['brick','photo','modern'];
assert.equal(garageLegendHomes.length,8);
assert.equal(new Set(garageLegendHomes.map(h=>h.id)).size,8);
assert.deepEqual(fleetHomes.slice(-8),garageLegendHomes,'Append the new cars without shifting established slots');
assert.equal(fleetHomes[47].id,'airwolf','Existing fleet indices and saved progress must remain stable');
const at=(car,along,side)=>[car.x+(Math.sin(car.yaw)*along+Math.cos(car.yaw)*side)/SCALE,
 car.z+(-Math.cos(car.yaw)*along+Math.sin(car.yaw)*side)/SCALE];
function obstacle(era,fleet,except=-1){
 return (x,z,h)=>(era==='modern'?modernSiteObstacle(x,z,h):filmObstacle(x,z,h,era))||
  fleet.some((car,i)=>i!==except&&carContains(car,x,z,h));
}
function pathToEast(home){
 // Leave the stall, then sweep into the broad central aisle. The previous
 // z271 lane clipped the north columns with the turning front corner.
 const route=[],x0=home.p[0],r=15,turnZ=293;
 for(let z=home.p[1];z>=turnZ;z-=.5)route.push([x0,z]);
 for(let i=1;i<=40;i++){
  const a=i*Math.PI/80;route.push([x0+r-r*Math.cos(a),turnZ-r*Math.sin(a)]);
 }
 for(let x=x0+r+.5;x<=470;x+=.5)route.push([x,turnZ-r]);
 return route;
}
const round=n=>Math.round(n*1000)/1000;
function blockedProbe(car,era,blocked){
 const body=carBody(car),ahead={...car,x:car.x+Math.sin(car.yaw)*.12/SCALE,z:car.z-Math.cos(car.yaw)*.12/SCALE};
 const failures=[];
 for(const along of [-body.halfLength,0,body.halfLength])for(const side of [-body.halfWidth,0,body.halfWidth]){
  const p=at(ahead,along,side),height=heightAt(...p,car.y,0,era==='brick',era==='modern'),fixture=blocked(...p,car.y);
  if(height===null||fixture)failures.push({p:p.map(round),floor:height,fixture,
   column:lowerColumns.find(([x,z])=>Math.hypot(x-p[0],z-p[1])<1.75)||null});
 }
 return failures;
}
function driveRoute(car,path,era,blocked){
 let nearest=0,frames=0,stalled=0,lastWaypointFrame=0;
 const distance=index=>Math.hypot(path[index][0]-car.x,path[index][1]-car.z);
 for(;frames<3000&&nearest<path.length-4;frames++){
  const before=nearest,oldX=car.x,oldZ=car.z;
  while(nearest+1<path.length&&distance(nearest+1)<=distance(nearest))nearest++;
  if(nearest>before)lastWaypointFrame=frames;
  const [x,z]=path[Math.min(nearest+12,path.length-1)],dx=x-car.x,dz=z-car.z;
  const direction=Math.atan2(dx,-dz)-car.yaw,error=Math.atan2(Math.sin(direction),Math.cos(direction));
  const handling=handlingFor(car),fast=Math.min(1,Math.abs(car.speed)/18);
  let lock=.65-(.65-(handling?.fastSteer??.26))*fast;
  if(handling?.steerSpeedLimit&&Math.abs(car.speed)>handling.steerSpeedLimit)lock*=handling.steerSpeedLimit/Math.abs(car.speed);
  const curvature=2*Math.sin(error)/(Math.hypot(dx,dz)*SCALE);
  const turn=Math.atan(carBody(car).wheelbase*curvature)/lock;
  const speed=nearest<65?2.2:3.0;
  advanceCar(car,{forward:car.speed<speed,brake:car.speed>speed+.5,
   right:Math.max(0,Math.min(1,turn)),left:Math.max(0,Math.min(1,-turn))},dt,era==='brick',blocked,false,era==='modern');
  stalled=Math.hypot(car.x-oldX,car.z-oldZ)*SCALE<.002?stalled+1:0;
  assert(stalled<30&&frames-lastWaypointFrame<120,`${era}: ${car.name} stalled ${JSON.stringify({pose:[car.x,car.z,car.y].map(round),yaw:round(car.yaw),speed:round(car.speed),steer:round(car.steer),waypoint:nearest,total:path.length,target:[x,z].map(round),probes:blockedProbe(car,era,blocked)})}`);
 }
 assert(nearest>=path.length-4,`${era}: ${car.name} route stopped at ${car.x.toFixed(2)},${car.z.toFixed(2)},${car.y.toFixed(2)} (waypoint ${nearest}/${path.length})`);
 return frames;
}
let walkSamples=0,parkedSamples=0,bumperStops=0,doors=0,streetTrips=0;
const trips=[];
for(const home of garageLegendHomes){
 assert.equal(home.y,-RISE);assert.equal(home.yaw,0);
 assert.equal(fleetHomes.filter(h=>h.id===home.id).length,1);
 assert(home.body.height<2.70,'All vehicles must fit below the P1 beams and ramp headers');
 const slot=fleetHomes.indexOf(home),id=vehicleProgressId(home,slot);
 assert(explorationCatalog.cars.some(e=>e.id===id),'New vehicle driving must have a stable journal entry');
 assert(explorationCatalog.specials.some(e=>e.id===id),'New vehicle discovery must have a stable journal entry');
}
for(const era of eras)for(const home of garageLegendHomes){
 const fleet=fleetHomes.map(createDriveState),slot=fleetHomes.indexOf(home),car=fleet[slot],body=carBody(car);
 const blocked=obstacle(era,fleet,slot),allBlocked=obstacle(era,fleet);
 assert.equal(car.vehicleId,home.id);assert.equal(car.power,null);assert.equal(car.canFly,false);
 // The actual complete envelope clears all walls, columns and other parked cars.
 for(const a of [-1,-.5,0,.5,1])for(const s of [-1,-.5,0,.5,1]){
  const p=at(car,a*body.halfLength,s*body.halfWidth);
  assert(p[0]>lowerParking[0]+.75&&p[0]<lowerParking[2]-.75&&p[1]>lowerParking[1]+.75&&p[1]<lowerParking[3]-.75,home.id+' outside P1');
  assert.equal(heightAt(...p,-RISE,0,era==='brick',era==='modern'),-RISE,home.id+' unsupported parked body');
  assert(!blocked(...p,-RISE),home.id+' overlaps another car or fixture');parkedSamples++;
 }
 const pickup=carExitPoint(car,era==='brick',blocked,false,era==='modern');
 assert(pickup,era+': '+home.id+' needs a clear door');
 assert(!carContains(car,...pickup.p,pickup.height));assert(canEnterCar(car,...pickup.p,pickup.height));
 assert.equal(nearestParkedCar(fleet,...pickup.p,pickup.height),slot,home.id+' door selects its own vehicle');doors++;
 // Reach its side from the shared north driving aisle without walking through a car.
 const start=[pickup.p[0],280],steps=Math.ceil(Math.hypot(pickup.p[0]-start[0],pickup.p[1]-start[1])/.28);
 for(let i=0;i<=steps;i++){
  const p=start.map((v,k)=>v+(pickup.p[k]-v)*i/steps);
  assert.equal(heightAt(...p,-RISE,0,era==='brick',era==='modern'),-RISE,home.id+' has blocked pedestrian approach');
  assert(!allBlocked(...p,-RISE),home.id+' pedestrian approach crosses a parked vehicle');walkSamples++;
 }
 // Reverse into the real back wall: the full rear bumper stops before it.
 const reverse=createDriveState(home),reverseFleet=fleet.slice();reverseFleet[slot]=reverse;
 for(let i=0;i<150;i++)advanceCar(reverse,{reverse:true},dt,era==='brick',obstacle(era,reverseFleet,slot),false,era==='modern');
 assert(reverse.z>home.p[1],home.id+' did not reverse');
 assert(reverse.z+body.halfLength/SCALE<315-.50,home.id+' rear bumper crossed the wall');
 assert(Math.abs(reverse.y+RISE)<.01);assert(Math.abs(reverse.speed)<.12,home.id+' did not stop at rear wall');bumperStops++;
 const frames=driveRoute(car,pathToEast(home),era,blocked);
 assert(car.x>467&&car.y>-.15,home.id+' did not leave via the Sepulveda ramp');
 for(let i=0;i<90;i++)advanceCar(car,{brake:true},dt,era==='brick',blocked,false,era==='modern');
 assert.equal(car.speed,0,home.id+' brake must stop the car after exiting');
 const exit=carExitPoint(car,era==='brick',blocked,false,era==='modern');
 assert(exit&&canEnterCar(car,...exit.p,exit.height),home.id+' cannot exit and reenter after driving');
 assert.equal(nearestParkedCar(fleet,...exit.p,exit.height),slot,home.id+' must select its own moved vehicle on reentry');
 const rear=at(reverse,-body.halfLength,0),nearColumn=lowerColumns.find(([x,z])=>Math.abs(x-reverse.x)<body.halfWidth/SCALE+1.5&&Math.abs(z-rear[1])<2.1);
 trips.push({era,id:home.id,frames,end:[car.x,car.z,car.y],rearStop:{pose:[reverse.x,reverse.z,reverse.y],rearZ:rear[1],fixture:nearColumn?{column:nearColumn}:{wallZ:lowerParking[3]}}});streetTrips++;
 console.log(`${era} ${home.id}: P1 → Sepulveda, ${(frames*dt).toFixed(1)}s; stopped and reentered.`);
}
const receipt={version:1,vehicles:garageLegendHomes.map(h=>({id:h.id,name:h.name,home:h.p,body:h.body})),
 eras,parkedSamples,walkSamples,doors,bumperStops,streetTrips,trips,
 referenceRoute:{turnStartZ:293,radius:15,aisleZ:278,exitRamp:sepulvedaParking,controls:'production throttle, steering and brake only'},
 preservedFleetSlots:48,newFleetCount:fleetHomes.length,oldVehiclesRemain:true};
if(process.argv[2]){const file=resolve(process.argv[2]);await mkdir(dirname(file),{recursive:true});await writeFile(file,JSON.stringify(receipt,null,2)+'\n')}
console.log(JSON.stringify({parkedSamples,walkSamples,doors,bumperStops,streetTrips,fleet:fleetHomes.length}));
