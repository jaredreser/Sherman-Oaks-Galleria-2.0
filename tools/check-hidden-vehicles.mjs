// Focused checks for discoverable vehicles. Use the production walking floors,
// parking fleet, vehicle physics, exit logic, geometry, and era visibility.
import assert from 'node:assert/strict';
import * as T from '../dist/vendor/three.module.min.js';
import {SCALE,heightAt,places} from '../dist/plan.mjs';
import {streetPlaces} from '../dist/district-plan.mjs';
import {modernPlaces,modernSiteObstacle} from '../dist/modern-galleria-plan.mjs';
import {movieStops,filmObstacle} from '../dist/movie-locations.mjs';
import {hiddenVehicleHomes} from '../dist/hidden-vehicles-plan.mjs';
import {fashionSquareFerrariParking} from '../dist/fashion-square-plan.mjs';
import {createMotorcars} from '../dist/motorcars.mjs';
import {createDriveState,advanceCar,carBody,carContains,carExitPoint,canEnterCar,nearestParkedCar,fleetHomes} from '../dist/driving.mjs';

const eras=['brick','photo','modern'],tick=1/60;
const approaches=new Map([
 ['tmnt-van',[[-1060,-300],[-1515,-300],[-1515,-520],[-1150,-520],[-1150,-479],[-1210,-479]]],
 ['ferris-ferrari',fashionSquareFerrariParking.approachRoute],
 ['kitt',[[760,550],[760,420]]],
 // The photographed Valley Center garage occupies the former direct line.
 // Follow its open south side from Sepulveda to the hidden parking apron.
 ['batmobile-1989',[[461,630],[461,800],[288,800],[288,749],[208,749]]],
 ['optimus-prime',[[1050,590],[1050,480]]]
]);
const distance=(a,b)=>Math.hypot(a.x-b.x,a.z-b.z)*SCALE;
const point=(car,along,side=0)=>[
 car.x+(Math.sin(car.yaw)*along+Math.cos(car.yaw)*side)/SCALE,
 car.z+(-Math.cos(car.yaw)*along+Math.sin(car.yaw)*side)/SCALE
];
const local=(car,x,z)=>{
 const dx=(x-car.x)*SCALE,dz=(z-car.z)*SCALE;
 return [dx*Math.sin(car.yaw)-dz*Math.cos(car.yaw),dx*Math.cos(car.yaw)+dz*Math.sin(car.yaw)];
};
function obstacle(era,fleet,except=-1){
 return (x,z,h)=>(era==='modern'?modernSiteObstacle(x,z,h):filmObstacle(x,z,h,era))||
  fleet.some((car,i)=>i!==except&&carContains(car,x,z,h));
}
function footRoute(points,era,fleet){
 const blocked=obstacle(era,fleet),original=era==='brick',modern=era==='modern';
 let h=heightAt(...points[0],0,0,original,modern);
 assert(Number.isFinite(h),'The road approach must begin on a walkable surface');
 assert(!blocked(...points[0],h),'The road approach must begin outside fixtures and parked cars');
 for(let j=1;j<points.length;j++){
  const a=points[j-1],b=points[j],count=Math.ceil(Math.hypot(b[0]-a[0],b[1]-a[1])/.35);
  for(let i=1;i<=count;i++){
   const p=a.map((v,k)=>v+(b[k]-v)*i/count),next=heightAt(...p,h,0,original,modern);
   assert(Number.isFinite(next)&&Math.abs(next-h)<.34,`${era}: walking route blocked at ${p}`);
   assert(!blocked(...p,next),`${era}: a fixture or parked car blocks the walking route at ${p}`);
   h=next;
  }
 }
 return h;
}

assert.equal(hiddenVehicleHomes.length,5,'All five requested discoveries must exist');
assert.deepEqual(new Set(hiddenVehicleHomes.map(h=>h.id)),new Set(approaches.keys()));
for(const home of hiddenVehicleHomes){
 assert.equal(fleetHomes.filter(h=>h.id===home.id).length,1,home.name+' must appear exactly once in the drivable fleet');
 for(const [name,stops] of Object.entries({places,streetPlaces,modernPlaces,movieStops})){
  assert(!stops.some(stop=>stop.id===home.id||stop.vehicleId===home.id||stop.name===home.name||
   stop.directoryName===home.name||(stop.p?.[0]===home.p[0]&&stop.p?.[1]===home.p[1])),
  `${home.name} must remain undisclosed in ${name}`);
 }
 const car=createDriveState(home),body=carBody(car);
 assert.equal(car.body,home.body,'Drive state must retain the vehicle-specific dimensions');
 assert(Object.values(body).every(v=>Number.isFinite(v)&&v>0),'Body dimensions must be finite and positive');
 for(const direction of [-1,1]){
  assert(carContains(car,...point(car,direction*(body.halfLength-.025)),body.height-.025),'Collision must cover both full-length bumpers');
  assert(carContains(car,...point(car,0,direction*(body.halfWidth-.025)),0),'Collision must cover the complete body width');
  assert(!carContains(car,...point(car,direction*(body.halfLength+.025)),0));
  assert(!carContains(car,...point(car,0,direction*(body.halfWidth+.025)),0));
 }
 assert(!carContains(car,car.x,car.z,body.height+.025));
}
const batmobile=hiddenVehicleHomes.find(h=>h.id==='batmobile-1989');
assert(batmobile.body.halfLength>3.25,'The Batmobile must retain its long film-car proportions');

let trips=0,walks=0,bumperChecks=0,endExits=0;
for(const era of eras){
 const fleet=fleetHomes.map(createDriveState),initial=fleet.map(car=>({...car}));
 for(const home of hiddenVehicleHomes){
  const slot=fleetHomes.findIndex(h=>h.id===home.id),car=fleet[slot];
  const blocked=obstacle(era,fleet,slot),original=era==='brick',modern=era==='modern';
  const pickup=carExitPoint(car,original,blocked,false,modern);
  assert(pickup,`${era}: ${home.name} needs an accessible door`);
  assert(!carContains(car,...pickup.p,pickup.height),'The pickup point must clear the visible body');
  assert(canEnterCar(car,...pickup.p,pickup.height));
  assert.equal(nearestParkedCar(fleet,...pickup.p,pickup.height),slot);
  const walk=approaches.get(home.id).map(p=>[...p]);
  if(home.id==='tmnt-van'||home.id==='ferris-ferrari'){
   // These east-facing vehicles have their default driver door on the north.
   // Walk around the front bumper from the south without crossing the body.
   const clearFront=carBody(car).halfLength+.8;
   walk.push(point(car,clearFront,3.41),point(car,clearFront,-carBody(car).halfWidth-.44));
  }
  walk.push(pickup.p);
  assert(Math.abs(footRoute(walk,era,fleet)-pickup.height)<.01,'The walking route must reach the actual pickup level');walks++;

  const start={...car};
  // Stop the departure probe after clearing the parking footprint. A faster
  // vehicle can reach the next real building within the old fixed duration.
  for(let frame=0;frame<(home.id==='optimus-prime'?150:110)&&distance(car,start)<carBody(car).halfLength+1;frame++)
   advanceCar(car,{forward:true},tick,original,blocked,false,modern);
  assert(distance(car,start)>carBody(car).halfLength+.7,`${era}: ${home.name} cannot drive clear of its hiding place`);
  assert(!canEnterCar(car,...pickup.p,pickup.height),'A moving vehicle must not allow entry');
  assert.equal(carExitPoint(car,original,blocked,false,modern),null,'A moving vehicle must not allow exit');
  for(let frame=0;frame<100;frame++)advanceCar(car,{brake:true},tick,original,blocked,false,modern);
  assert.equal(car.speed,0,'Brake must bring the discovered vehicle to rest');
  const exit=carExitPoint(car,original,blocked,false,modern);
  assert(exit,`${era}: ${home.name} needs an exit after driving`);
  assert(!carContains(car,...exit.p,exit.height),'Exit must clear the moved vehicle');
  assert(canEnterCar(car,...exit.p,exit.height),'The player must be able to reenter');
  assert.equal(nearestParkedCar(fleet,...exit.p,exit.height),slot,'The moved vehicle must be selected on reentry');
  assert(!carContains(car,start.x,start.z,start.y),'The old parking footprint must be released');
  assert(carContains(car,car.x,car.z,car.y),'The new parking footprint must become solid');
  Object.assign(car,start);trips++;

  // Blocking both doors forces an end exit. For the long Batmobile, that
  // point lies beyond the ordinary coupe's 3.25 m pickup radius.
  const sideBlocked=(x,z,h)=>blocked(x,z,h)||Math.abs(local(car,x,z)[1])>carBody(car).halfWidth*.8;
  const end=carExitPoint(car,original,sideBlocked,false,modern);
  assert(end,`${era}: ${home.name} needs a fallback when both doors are blocked`);
  assert(Math.abs(local(car,...end.p)[0])>carBody(car).halfLength+.45,'End exit must clear the full bumper');
  assert(!carContains(car,...end.p,end.height));assert(canEnterCar(car,...end.p,end.height));
  assert.equal(nearestParkedCar(fleet,...end.p,end.height),slot,'End exits must remain in the correct pickup radius');
  if(home.id===batmobile.id)assert(Math.hypot(end.p[0]-car.x,end.p[1]-car.z)*SCALE>3.25);
  endExits++;
  for(const direction of [-1,1]){
   const test=createDriveState(home),barrier=carBody(test).halfLength+.55;
   const wall=(x,z,h)=>blocked(x,z,h)||direction*local(start,x,z)[0]>=barrier;
   for(let frame=0;frame<180;frame++)advanceCar(test,{forward:direction===1,reverse:direction===-1},tick,original,wall,false,modern);
   const moved=direction*local(start,test.x,test.z)[0];
   if(home.id==='optimus-prime'){
    assert(moved>barrier,'Optimus must smash through front and rear barriers');
    assert(Math.abs(test.speed)>0,'Smashing must retain forward momentum');continue;
   }
   assert(moved>.40&&moved<=.551,`${era}: ${home.name} must stop at its actual ${direction===1?'front':'rear'} bumper; moved ${moved} m`);
   assert.equal(test.speed,0);bumperChecks++;
  }
 }
 assert.deepEqual(fleet,initial,'Testing one discovered vehicle must not move another parked car');
}

// The DeLorean already uses one small dashboard canvas. Hidden models must
// reuse the ordinary fleet material and add no canvas or texture allocations.
let canvases=0;
globalThis.document={createElement(tag){
 assert.equal(tag,'canvas');canvases++;
 return {width:0,height:0,getContext:()=>({fillRect(){},fillText(){},beginPath(){},moveTo(){},lineTo(){},fill(){}})};
}};
const scene=new T.Scene(),motors=createMotorcars(scene),fleet=scene.getObjectByName('Galleria motorcars');
const ordinary=fleet.children.find(n=>n.isMesh&&!n.isInstancedMesh),stats=[];
assert(ordinary,'The ordinary fleet must provide the shared vehicle material');
const roots=hiddenVehicleHomes.map(home=>{
 const root=fleet.getObjectByName(home.name);assert(root,home.name+' has no visible model');
 assert(root.visible);assert.equal(root.rotation.order,'YXZ');
 const meshes=[];root.traverse(n=>{assert(!n.isLight,'Hidden models must not add dynamic lights');if(n.isMesh)meshes.push(n)});
 assert.equal(meshes.length,1,'Each hidden model must use a single merged mesh');
 const mesh=meshes[0],geometry=mesh.geometry;
 assert.equal(mesh.material,ordinary.material,'Hidden models must share the ordinary fleet material');
 for(const value of Object.values(mesh.material))assert(!value?.isTexture,'Hidden models must not add textures');
 for(const attribute of Object.values(geometry.attributes))assert(attribute.array.every(Number.isFinite),'Mesh attributes must be finite');
 geometry.computeBoundingBox();const box=geometry.boundingBox,body=home.body;
 assert(box.min.y>=-.001&&box.max.y<=body.height+.001,home.name+' visible height exceeds its collision profile');
 assert(Math.abs(box.min.y)<.001,home.name+' tires must contact y=0');
 assert(Math.max(Math.abs(box.min.x),Math.abs(box.max.x))<=body.halfWidth+.001,home.name+' visible width exceeds its collision profile');
 assert(Math.max(Math.abs(box.min.z),Math.abs(box.max.z))<=body.halfLength+.001,home.name+' visible bumpers exceed its collision profile');
 const triangles=(geometry.index?.count??geometry.attributes.position.count)/3;
 const bytes=Object.values(geometry.attributes).reduce((sum,a)=>sum+a.array.byteLength,0)+(geometry.index?.array.byteLength??0);
 stats.push({name:home.name,meshes:1,triangles,geometryBytes:bytes,textures:0});return root;
});
assert.equal(canvases,1,'Only the existing DeLorean dashboard should allocate a canvas');
assert(stats.reduce((sum,s)=>sum+s.geometryBytes,0)<2_000_000,'Five hidden vehicles must stay below 2 MB of vertex attributes');
const shadow=fleet.getObjectByName('Tire contact shadows'),matrix=new T.Matrix4();
for(const era of eras){
 motors.setEra(era);for(const root of roots)assert(root.visible,'All hidden vehicles must be available in every built era');
 motors.setWilderness(true);
 const carRoots=fleet.children.filter(n=>!n.isInstancedMesh);
 assert.deepEqual(carRoots.filter(n=>n.visible).map(n=>n.name),['DeLorean time machine'],'Only the DeLorean remains in the 1880s');
 for(const home of hiddenVehicleHomes){
  shadow.getMatrixAt(fleetHomes.findIndex(h=>h.id===home.id),matrix);
  assert.equal(matrix.elements[0],0);assert.equal(matrix.elements[10],0);
 }
 motors.setWilderness(false);for(const root of roots)assert(root.visible,'Returning from the 1880s must restore all five discoveries');
}
console.log(`Hidden vehicle access passed: ${walks} road-to-door walks, ${trips} pickup/drive/brake/exit/reentry trips, ${endExits} end exits, and ${bumperChecks} full-body bumper stops.`);
console.log('Discovery and rendering passed: no directory/map destinations, one shared-material mesh each, no added textures or dynamic lights, full geometry enclosed by body dimensions, and hidden vehicles absent from the 1880s.');
console.log(JSON.stringify(stats));
