// Exercise the long truck against the production world, collision, doors,
// camera, model, and completion catalog. No WebGL renderer is needed here.
import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
import * as T from '../dist/vendor/three.module.min.js';
import {SCALE,RISE,heightAt,world,grid} from '../dist/plan.mjs';
import {hiddenVehicleHomes} from '../dist/hidden-vehicles-plan.mjs';
import {createOptimusPrime} from '../dist/optimus-prime.mjs';
import {createDriveState,advanceCar,carBody,carContains,carExitPoint,canEnterCar,fleetHomes} from '../dist/driving.mjs';
import {filmObstacle} from '../dist/movie-locations.mjs';
import {modernSiteObstacle} from '../dist/modern-galleria-plan.mjs';
import {inRect} from '../dist/district-plan.mjs';
import {northGarageBounds,northRoofLaunch} from '../dist/north-parking.mjs';
import {parkingDrive,parkingDriveFloor,lowerParking,onParkingDrive} from '../dist/lower-plaza-plan.mjs';
import {flightSolidHeight} from '../dist/delorean-flight.mjs';
import {explorationCatalog} from '../dist/exploration-catalog.mjs';

const home=hiddenVehicleHomes.find(h=>h.id==='optimus-prime');
assert(home,'Optimus Prime must have one fleet home');
assert.equal(fleetHomes.filter(h=>h.id===home.id).length,1);
const body=home.body,dt=1/60;
assert(body.halfLength>=6&&body.height>=3.5,'The truck must keep its large cab-and-trailer proportions');
assert.equal(body.doorAlong,4.6,'Entry belongs beside the cab, toward the front of the long body');
assert(!createDriveState(home).canFly,'The truck drives without DeLorean flight or transformation');
for(const category of ['cars','specials'])assert.equal(explorationCatalog[category].filter(x=>x.id===home.id).length,1,'The truck must have a stable '+category+' discovery');

const point=(car,along,side=0)=>[
 car.x+(Math.sin(car.yaw)*along+Math.cos(car.yaw)*side)/SCALE,
 car.z+(-Math.cos(car.yaw)*along+Math.sin(car.yaw)*side)/SCALE
];
const local=(car,x,z)=>{
 const dx=(x-car.x)*SCALE,dz=(z-car.z)*SCALE;
 return [dx*Math.sin(car.yaw)-dz*Math.cos(car.yaw),dx*Math.cos(car.yaw)+dz*Math.sin(car.yaw)];
};
const obstacle=(era,fleet,except)=>(x,z,h)=>(era==='modern'?modernSiteObstacle(x,z,h):filmObstacle(x,z,h,era))||fleet.some((c,i)=>i!==except&&carContains(c,x,z,h));
const turnWaypoints=[[1000,500],[1060,500],[1100,540],[1100,610],[1210,610]],turnPath=[];
for(let j=1;j<turnWaypoints.length;j++){
 const a=turnWaypoints[j-1],b=turnWaypoints[j],steps=Math.ceil(Math.hypot(b[0]-a[0],b[1]-a[1]));
 for(let i=0;i<steps;i++)turnPath.push([a[0]+(b[0]-a[0])*i/steps,a[1]+(b[1]-a[1])*i/steps]);
}
turnPath.push(turnWaypoints.at(-1));

let accessChecks=0,clearanceChecks=0;
for(const era of ['brick','photo','modern']){
 const fleet=fleetHomes.map(createDriveState),slot=fleetHomes.indexOf(home),car=fleet[slot];
 const blocked=obstacle(era,fleet,slot),original=era==='brick',modern=era==='modern';
 const exit=carExitPoint(car,original,blocked,false,modern);
 assert(exit,'The parked truck needs a clear cab door in '+era);
 const [along,side]=local(car,...exit.p);
 assert(Math.abs(along-body.doorAlong)<.01,'The door exit must align with the actual cab');
 assert(Math.abs(side)>body.halfWidth&&!carContains(car,...exit.p,exit.height));
 assert(canEnterCar(car,...exit.p,exit.height),'The same clear door must allow entry');
 assert(!canEnterCar(car,...point(car,-body.halfLength-.4),0),'Approaching the trailer rear must not enter the distant cab');
 assert(!canEnterCar(car,...point(car,0,body.halfWidth+.5),0),'Trailer-side approach must not trigger a cab prompt');
 const wall=(x,z,h)=>blocked(x,z,h)||local(car,x,z)[1]<-body.halfWidth+.01;
 const otherDoor=carExitPoint(car,original,wall,false,modern);
 assert(otherDoor&&local(car,...otherDoor.p)[1]>body.halfWidth,'A blocked driver door must fall back to the passenger side');
 for(const direction of [-1,1]){
  const drive=createDriveState(home),start={...drive};
  const bumperWall=(x,z,h)=>blocked(x,z,h)||direction*local(start,x,z)[0]>=body.halfLength+.55;
  for(let frame=0;frame<240;frame++)advanceCar(drive,{forward:direction===1,reverse:direction<0},dt,original,bumperWall,false,modern);
  const moved=direction*local(start,drive.x,drive.z)[0];
  assert(moved>.40&&moved<=.551,'The truck must stop on its full '+(direction>0?'front':'rear')+' bumper');
  assert.equal(drive.speed,0);
 }
 // Low parking entrances remain solid for this tall vehicle.
 for(const route of [
  {p:[-90,-117],yaw:Math.PI/2,y:0,arrived:c=>c.x>-49},
  {p:[61,380],yaw:0,y:parkingDriveFloor(380,RISE),arrived:c=>c.z<315}
 ]){
  const drive=createDriveState({...home,...route});
  for(let frame=0;frame<600&&!route.arrived(drive);frame++)advanceCar(drive,{forward:true},dt,original,()=>false,false,modern);
  assert(!route.arrived(drive),'The tall truck must stop outside a low parking slab');
  assert.equal(drive.speed,0);clearanceChecks++;
 }
 // Leave the parking apron, make two turns, and join Ventura using actual
 // throttle, brake, and steering inputs rather than resetting the truck pose.
 const turnDrive=createDriveState(home);let nearest=0;
 for(let frame=0;frame<5000&&nearest<turnPath.length-3;frame++){
  const distance=j=>Math.hypot(turnPath[j][0]-turnDrive.x,turnPath[j][1]-turnDrive.z);
  while(nearest+1<turnPath.length&&distance(nearest+1)<=distance(nearest))nearest++;
  const [tx,tz]=turnPath[Math.min(nearest+18,turnPath.length-1)],dx=tx-turnDrive.x,dz=tz-turnDrive.z;
  const direction=Math.atan2(dx,-dz)-turnDrive.yaw,error=Math.atan2(Math.sin(direction),Math.cos(direction));
  const curvature=2*Math.sin(error)/(Math.hypot(dx,dz)*SCALE),lock=.65-.39*Math.min(1,Math.abs(turnDrive.speed)/18);
  const turn=Math.atan(body.wheelbase*curvature)/lock;
  advanceCar(turnDrive,{forward:turnDrive.speed<3,brake:turnDrive.speed>3.8,right:Math.max(0,Math.min(1,turn)),left:Math.max(0,Math.min(1,-turn))},dt,original,blocked,false,modern);
 }
 assert(nearest>=turnPath.length-3,'The complete cab and trailer must turn out onto Ventura in '+era);
 assert.equal(turnDrive.y,-.11,'The truck must reach the boulevard surface');
 accessChecks++;
}

const material=new T.MeshStandardMaterial({vertexColors:true}),model=createOptimusPrime(material),meshes=[];
model.traverse(node=>{assert(!node.isLight,'The truck must not add lights');if(node.isMesh)meshes.push(node)});
assert.equal(meshes.length,1,'All truck parts should use one merged mesh');
assert.equal(meshes[0].material,material,'Reuse the ordinary fleet material');
for(const value of Object.values(material))assert(!value?.isTexture,'The model must not introduce image textures');
const geometry=meshes[0].geometry;
assert.equal(model.userData.wheelCount,16,'The cartoon truck has sixteen actual tires');
assert.equal(model.userData.wheelCenters.length,16);
assert.equal(new Set(model.userData.wheelCenters.map(p=>p.join('/'))).size,16,'Each tire has a separate physical center');
model.updateMatrixWorld(true);
for(const [x,,z] of model.userData.wheelCenters){
 const ray=new T.Raycaster(new T.Vector3(x,-.1,z),new T.Vector3(0,1,0),0,.13);
 assert(ray.intersectObject(model,true).length,'Every advertised tire must have actual mesh touching the road');
}
for(const attribute of Object.values(geometry.attributes))assert(attribute.array.every(Number.isFinite));
geometry.computeBoundingBox();const bounds=geometry.boundingBox;
assert(bounds.min.y>=-.001&&bounds.min.y<.01,'Tires must sit on the ground');
assert(bounds.max.y<=body.height+.001);
assert(Math.max(Math.abs(bounds.min.x),Math.abs(bounds.max.x))<=body.halfWidth+.001);
assert(Math.max(Math.abs(bounds.min.z),Math.abs(bounds.max.z))<=body.halfLength+.001);
const bytes=Object.values(geometry.attributes).reduce((sum,a)=>sum+a.array.byteLength,0);
assert(bytes<1_000_000,'The additional truck must stay below 1 MB of vertex attributes');

// Use the production chase-camera function and the entire actual truck mesh.
const source=await readFile(new URL('../dist/walk.mjs',import.meta.url),'utf8');
const cameraSource=source.slice(source.indexOf('function positionCarCamera(car){'),source.indexOf('\nlet prevTime=',source.indexOf('function positionCarCamera(car){')));
const flightSource=source.match(/function isFlying\(car\)\{[^\n]+\}/)?.[0];
const cameraRun=new Function('s','const {carBody,inRect,northGarageBounds,northRoofLaunch,inWilderness,in2000s,parkingDrive,lowerParking,onParkingDrive,grid,walkHeight,flightSolidHeight,camera,gaze,x,y,z,yaw}=s;'+flightSource+cameraSource+';positionCarCamera(s.car)');
const fractions=[];
for(const aspect of [4/3,16/9]){
 const car=createDriveState(home),[x,z]=world(home.p),y=car.y,yaw=car.yaw;
 const camera=new T.PerspectiveCamera(69,aspect,.065,2250);camera.rotation.order='YXZ';
 cameraRun({car,carBody,inRect,northGarageBounds,northRoofLaunch,inWilderness:()=>false,in2000s:()=>false,parkingDrive,lowerParking,onParkingDrive,grid,flightSolidHeight,
  walkHeight:(a,b)=>heightAt(a,b,y,0,false,false),camera,gaze:new T.Vector3(),x,y,z,yaw});
 model.position.set(x,y,z);model.rotation.set(car.pitch,-yaw,0,'YXZ');model.updateMatrixWorld(true);camera.updateMatrixWorld(true);
 const vertices=geometry.attributes.position,projected=new T.Vector3();let visible=0;
 for(let i=0;i<vertices.count;i++){
  projected.fromBufferAttribute(vertices,i).applyMatrix4(meshes[0].matrixWorld).project(camera);
  if(Math.abs(projected.x)<1&&Math.abs(projected.y)<1&&Math.abs(projected.z)<1)visible++;
 }
 const fraction=visible/vertices.count;fractions.push(fraction);
 assert(fraction>.97,'The chase view must frame the complete cab and trailer');
 const relative=camera.position.clone().sub(new T.Vector3(x,y,z));
 assert(relative.x*Math.sin(yaw)-relative.z*Math.cos(yaw)<-body.halfLength-.5,'The chase camera must remain behind the trailer');
}
console.log('Optimus access and driving passed: cab-specific entry, both door exits, trailer rejection, full bumpers, lot-to-Ventura turns, and tall parking clearance in all three developed eras.');
console.log(JSON.stringify({accessChecks,clearanceChecks,meshes:meshes.length,triangles:geometry.attributes.position.count/3,geometryBytes:bytes,textures:0,cameraVisibleFractions:fractions}));
