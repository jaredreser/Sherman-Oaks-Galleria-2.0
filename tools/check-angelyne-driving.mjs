// Exercise the actual curbside placement, walking route, vehicle controls,
// discovery credit and era visibility of Angelyne's pink Corvette.
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {runInNewContext} from 'node:vm';
import * as T from '../dist/vendor/three.module.min.js';
import {SCALE,heightAt,world} from '../dist/plan.mjs';
import {onVentura,venturaCenterZ} from '../dist/road-grid.mjs';
import {roadsideDisplays} from '../dist/tribute-residential-and-roadside.mjs';
import {busStops} from '../dist/bus-stops.mjs';
import {intersectionFurnitureSolids} from '../dist/intersection-furniture-plan.mjs';
import {filmObstacle} from '../dist/movie-locations.mjs';
import {modernSiteObstacle} from '../dist/modern-galleria-plan.mjs';
import {angelyneCorvetteSpec} from '../dist/angelyne-corvette-plan.mjs';
import {fleetHomes,angelyneCorvetteHome,createDriveState,advanceCar,carBody,
 carContains,canEnterCar,carExitPoint,nearestParkedCar} from '../dist/driving.mjs';
import {createMotorcars} from '../dist/motorcars.mjs';
import {createExplorationProgress} from '../dist/exploration-progress.mjs';
import {explorationCatalog,vehicleProgressId,createExplorationObserver} from '../dist/exploration-catalog.mjs';

const home=angelyneCorvetteHome,slot=fleetHomes.indexOf(home),dt=1/60;
const near=(a,b,message)=>assert(Math.abs(a-b)<1e-7,`${message}: ${a} versus ${b}`);
const clamp=(v,a,b)=>Math.max(a,Math.min(b,v));
const point=(car,along,side=0)=>[
 car.x+(Math.sin(car.yaw)*along+Math.cos(car.yaw)*side)/SCALE,
 car.z+(-Math.cos(car.yaw)*along+Math.sin(car.yaw)*side)/SCALE
];
const meters=(a,b)=>Math.hypot(a.x-b.x,a.z-b.z)*SCALE;

assert.equal(home.id,'angelyne-corvette');
assert.equal(slot,42,'Append the Corvette after the existing fire truck without moving saved slots');
assert.equal(fleetHomes.length,48);
assert.equal(fleetHomes.filter(h=>h.id===home.id).length,1);
assert.deepEqual(fleetHomes.slice(0,2).map(h=>h.name),['Garnet touring coupe','Pacific teal touring coupe']);
assert.deepEqual(fleetHomes.slice(33,42).map(h=>vehicleProgressId(h,fleetHomes.indexOf(h))),[
 'delorean','ecto-1','a-team-van','tmnt-van','ferris-ferrari','kitt','batmobile-1989','optimus-prime','lafd-truck-88'
],'All previous specialty vehicle slots remain unchanged');
assert.deepEqual(fleetHomes.slice(0,33).map(vehicleProgressId),Array.from({length:33},(_,i)=>'car-'+i));
assert.strictEqual(home.body,angelyneCorvetteSpec.body);
assert(onVentura(...home.p),'The Corvette belongs on the existing Ventura road surface');
near(home.y,-.11,'Curbside road height');
const cleaners=roadsideDisplays.find(site=>site.id==='eastwood'),[parkX,parkZ]=home.p;
assert(parkX>770&&parkX<=850,'Park east of Sepulveda beside the developed north sidewalk');
assert(parkX<cleaners.p[0]-20&&Math.hypot(parkX-cleaners.p[0],parkZ-cleaners.p[1])*SCALE<26,
 'The Corvette sits along the dry cleaner’s block, to the west of its window sightline');
const curbGap=(parkZ-venturaCenterZ(parkX)+40)*SCALE/Math.hypot(1,.06)-home.body.halfWidth;
assert(curbGap>.14&&curbGap<.45,'The passenger side is parked close and parallel to the actual curb');
for(const fixture of [...busStops,...intersectionFurnitureSolids]){
 assert(Math.hypot(parkX-fixture.p[0],parkZ-fixture.p[1])*SCALE>7,'The car and its pullout leave '+fixture.id+' clear');
}
near(home.yaw,-Math.PI/2+Math.atan(.06),'Westbound heading follows Ventura geometry');
for(const group of ['cars','specials']){
 assert.equal(explorationCatalog[group].filter(entry=>entry.id===home.id).length,1,`One stable ${group} discovery ID`);
}
let minimumCarDistance=Infinity;
for(const other of fleetHomes.slice(0,slot)){
 const distance=Math.hypot(other.p[0]-home.p[0],other.p[1]-home.p[1])*SCALE;
 minimumCarDistance=Math.min(minimumCarDistance,distance);
 if(Math.abs((other.y??0)-home.y)>.65)continue;
 const body=other.body||{halfLength:2.18,halfWidth:.98};
 assert(distance>Math.hypot(home.body.halfLength,home.body.halfWidth)+Math.hypot(body.halfLength,body.halfWidth)+1.5,
  'Existing parked vehicles must leave the complete Corvette and both doors clear');
}

function walk(points,era,fleet){
 const original=era==='brick',modern=era==='modern';
 const blocked=(x,z,h)=>(modern?modernSiteObstacle(x,z,h):filmObstacle(x,z,h,era))||fleet.some(car=>carContains(car,x,z,h));
 let height=heightAt(...points[0],0,0,original,modern);
 assert(Number.isFinite(height),'The Ventura approach starts on supported ground');
 for(let j=1;j<points.length;j++){
  const a=points[j-1],b=points[j],steps=Math.ceil(Math.hypot(b[0]-a[0],b[1]-a[1])/.3);
  for(let i=1;i<=steps;i++){
   const p=a.map((v,k)=>v+(b[k]-v)*i/steps),next=heightAt(...p,height,0,original,modern);
   assert(Number.isFinite(next)&&Math.abs(next-height)<.34,`${era}: walking surface at ${p}`);
   assert(!blocked(...p,next),`${era}: walking clearance at ${p}`);height=next;
  }
 }
 return height;
}
function pathThrough(points){
 const path=[];
 for(let j=1;j<points.length;j++){
  const a=points[j-1],b=points[j],steps=Math.ceil(Math.hypot(b[0]-a[0],b[1]-a[1]));
  for(let i=0;i<steps;i++)path.push(a.map((v,k)=>v+(b[k]-v)*i/steps));
 }
 path.push(points.at(-1));return path;
}
const westboundLane=x=>[x,venturaCenterZ(x)-10];
const mergePath=pathThrough([home.p,[parkX-22,venturaCenterZ(parkX-22)-25],
 westboundLane(parkX-51),westboundLane(544)]);
function merge(car,original,blocked,modern){
 let nearest=0,stalled=0;
 for(let frame=0;frame<4000&&nearest<mergePath.length-3;frame++){
  const distance=j=>Math.hypot(mergePath[j][0]-car.x,mergePath[j][1]-car.z);
  while(nearest+1<mergePath.length&&distance(nearest+1)<=distance(nearest))nearest++;
  const [tx,tz]=mergePath[Math.min(nearest+12,mergePath.length-1)],dx=tx-car.x,dz=tz-car.z;
  const delta=Math.atan2(dx,-dz)-car.yaw,error=Math.atan2(Math.sin(delta),Math.cos(delta));
  const curvature=2*Math.sin(error)/(Math.hypot(dx,dz)*SCALE),lock=.65-.39*Math.min(1,Math.abs(car.speed)/18);
  const turn=Math.atan(carBody(car).wheelbase*curvature)/lock;
  advanceCar(car,{forward:car.speed<3,brake:car.speed>3.8,right:clamp(turn,0,1),left:clamp(-turn,0,1)},dt,original,blocked,false,modern);
  stalled=car.speed===0?stalled+1:0;
  assert(stalled<20,`Curb-to-Ventura drive stalled at ${[car.x,car.z]}`);
 }
 assert(nearest>=mergePath.length-3,'The Corvette must pull into westbound Ventura, pass the parked sedan and approach Sepulveda');
}

let walks=0,trips=0,merges=0,discoveries=0;
for(const era of ['brick','photo','modern']){
 const original=era==='brick',modern=era==='modern',fleet=fleetHomes.map(createDriveState),car=fleet[slot];
 const initial={...car},others=fleet.slice(0,slot).map(c=>({...c}));
 const blocked=(x,z,h)=>(modern?modernSiteObstacle(x,z,h):filmObstacle(x,z,h,era))||
  fleet.some((other,i)=>i!==slot&&carContains(other,x,z,h));
 const pickup=carExitPoint(car,original,blocked,false,modern);
 assert(pickup,`${era}: the parked Corvette needs a ground-level door`);
 assert(canEnterCar(car,...pickup.p,pickup.height));
 assert(!carContains(car,...pickup.p,pickup.height),'Door point lies outside the full visible body');
 assert.equal(nearestParkedCar(fleet,...pickup.p,pickup.height),slot,'The nearby prompt selects the Corvette');
 // Leave the dry cleaner’s window, cross its forecourt, then round the rear
 // bumper to reach the driver's door in the westbound curb lane.
 const footpath=[[cleaners.p[0],cleaners.p[1]+7],[parkX+13,venturaCenterZ(parkX+13)-47],
  point(car,-3.6,home.body.halfWidth+.44),point(car,-3.6,-home.body.halfWidth-.44),pickup.p];
 near(walk(footpath,era,fleet),pickup.height,`${era}: frontage-to-door walking height`);walks++;

 const progress=createExplorationProgress({catalog:explorationCatalog,storage:null}),observer=createExplorationObserver(progress);
 const state={gx:pickup.p[0],gz:pickup.p[1],height:pickup.height,cars:fleet};
 observer.sample({...state,era:'wilderness'});
 assert(!progress.has('specialFound',home.id),'The Corvette cannot be discovered in the 1880s');
 observer.sample({...state,era});
 assert(progress.has('specialFound',home.id),'Walking to the curbside car earns its stable specialty discovery');
 const found=progress.snapshot().counts.specialFound.found;
 observer.sample({...state,era});
 assert.equal(progress.snapshot().counts.specialFound.found,found,'Repeated visits do not duplicate discovery');

 for(const reverse of [false,true]){
  Object.assign(car,initial);
  for(let frame=0;frame<115;frame++)advanceCar(car,{[reverse?'reverse':'forward']:true},dt,original,blocked,false,modern);
  const moved=meters(car,initial);
  assert(moved>home.body.halfLength+.8,`${era}: ${reverse?'reverse':'forward'} clears the parked footprint`);
  assert(!canEnterCar(car,...pickup.p,pickup.height),'Moving cars do not accept entry');
  assert.equal(carExitPoint(car,original,blocked,false,modern),null,'Moving cars do not accept exit');
  for(let frame=0;frame<100;frame++)advanceCar(car,{brake:true},dt,original,blocked,false,modern);
  assert.equal(car.speed,0);
  const exit=carExitPoint(car,original,blocked,false,modern);
  assert(exit&&canEnterCar(car,...exit.p,exit.height),`${era}: stop, exit and re-enter`);
  assert.equal(nearestParkedCar(fleet,...exit.p,exit.height),slot);
  assert(!carContains(car,initial.x,initial.z,initial.y),'Driving frees the old parked footprint');
  near(car.y,-.11,'The road keeps the low Corvette at its proper height');
  if(!reverse){
   assert(!observer.recordDriving(slot,1),'Driving credit waits for the real 2m threshold');
   assert(observer.recordDriving(slot,moved-1));
   assert(progress.has('cars',home.id)&&progress.has('specialDriven',home.id),'Driving earns both ordinary and specialty credit');
   assert(!observer.recordDriving(slot,5),'Driving credit is awarded once');discoveries++;
  }
  trips++;
 }
 Object.assign(car,initial);merge(car,original,blocked,modern);merges++;
 assert(onVentura(car.x,car.z));
 assert.deepEqual(fleet.slice(0,slot),others,'Testing the Corvette never moves another parked vehicle');
}

// Run the same Reset parked cars click handler used in the live controls.
const walkSource=readFileSync(new URL('../dist/walk.mjs',import.meta.url),'utf8');
const resetBinding=walkSource.match(/^\$\('find-car'\)\.onclick=\(\)=>\{[\s\S]*?^\};/m)?.[0];
assert(resetBinding,'The UI binds the parked-car reset button');
const button={},resetFleet=fleetHomes.map(createDriveState),shown=[];
Object.assign(resetFleet[slot],{x:166,z:516.9,speed:7,yaw:0});
runInNewContext(resetBinding,{
 $:id=>{assert.equal(id,'find-car');return button},inWilderness:()=>false,park(){},go(){},
 places:[{id:'drive'}],cars:resetFleet,fleetHomes,createDriveState,showCar:i=>shown.push(i)
});
button.onclick();
assert.deepEqual(resetFleet[slot],createDriveState(home),'The reset control returns the moved Corvette to its new curb facing west');
assert(shown.includes(slot),'The reset refreshes the visible car at the new home');

// Production fleet rendering and its existing 1880s visibility switch.
let canvases=0;
const priorDocument=globalThis.document;
try{
 globalThis.document={createElement(tag){
  assert.equal(tag,'canvas');canvases++;
  return {width:0,height:0,getContext:()=>({fillRect(){},fillText(){},beginPath(){},moveTo(){},lineTo(){},fill(){}})};
 }};
 const scene=new T.Scene(),motors=createMotorcars(scene),fleet=scene.getObjectByName('Galleria motorcars');
 const model=fleet.getObjectByName(home.name),ordinary=fleet.children.find(n=>n.isMesh&&!n.isInstancedMesh);
 assert(model,'The actual production fleet includes the Corvette model');
 assert.equal(model.rotation.order,'YXZ');
 model.traverse(node=>{if(node.isMesh)assert.strictEqual(node.material,ordinary.material,'Reuse the shared fleet material')});
 assert.equal(canvases,1,'Only the existing DeLorean dashboard allocates a canvas');
 const [wx,wz]=world(home.p);near(model.position.x,wx,'Rendered curb x');near(model.position.z,wz,'Rendered curb z');near(model.position.y,home.y,'Rendered tire height');
 const shadows=fleet.getObjectByName('Tire contact shadows'),matrix=new T.Matrix4();
 assert.equal(shadows.count,fleetHomes.length);
 const hasShadow=()=>{shadows.getMatrixAt(slot,matrix);return Math.abs(matrix.determinant())>.001};
 for(const era of ['brick','photo','modern']){
  motors.setEra(era);assert(model.visible&&hasShadow(),'Car and contact shadow appear in each developed era');
  motors.setWilderness(true);assert(!model.visible&&!hasShadow(),'The 1880s hide the Corvette and shadow');
  motors.setPlayer(...home.p,home.y,home.yaw,0,slot,true);
  assert(!model.visible&&!hasShadow(),'A stale pose update cannot reveal the hidden car');
  motors.setWilderness(false);assert(model.visible&&hasShadow(),'Returning to a developed era restores the car and shadow');
 }
}finally{
 if(priorDocument===undefined)delete globalThis.document;else globalThis.document=priorDocument;
}
console.log('Angelyne Corvette integration passed: preserved fleet slots, clear Ventura curb home, frontage-to-cab walk, enter/drive/brake/exit/re-enter in all three developed eras, westbound merge past the parked sedan, functional car reset, stable discovery credit, and 1880s hiding/restoration.');
console.log(JSON.stringify({slot,minimumCarDistance,walks,trips,merges,discoveries,canvases}));
