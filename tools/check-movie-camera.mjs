import * as T from '../dist/vendor/three.module.min.js';
import {readFile} from 'node:fs/promises';
import assert from 'node:assert/strict';
import {world,grid,heightAt,SCALE} from '../dist/plan.mjs';
import {movieVehicleHomes} from '../dist/movie-vehicles-plan.mjs';
import {createDriveState,carBody,fleetHomes,vehicleGroundHeight} from '../dist/driving.mjs';
import {inRect} from '../dist/district-plan.mjs';
import {northGarageBounds,northRoofLaunch} from '../dist/north-parking.mjs';
import {parkingDrive,lowerParking,onParkingDrive} from '../dist/lower-plaza-plan.mjs';
import {createMovieVehicle} from '../dist/movie-vehicles.mjs';
import {createTimeMachine,deloreanHome} from '../dist/delorean.mjs';
import {flightSolidHeight,vehicleSolidHeight} from '../dist/delorean-flight.mjs';
import {groundCameraSolidHeight,cameraStreetFixture} from '../dist/car-camera-clearance.mjs';
import {worldDamage} from '../dist/world-damage.mjs';
import {freewayPassageCeiling} from '../dist/freeway-plan.mjs';
import {basinDamCeiling} from '../dist/sepulveda-basin-plan.mjs';
import {northRetailCeiling} from '../dist/north-retail-plan.mjs';
import {valleyCollegeCeiling} from '../dist/valley-college-plan.mjs';
import {fashionSquareCeiling} from '../dist/fashion-square-plan.mjs';
import {losEncinosCeiling} from '../dist/los-encinos-plan.mjs';
import {twentyVideoCeiling} from '../dist/twenty-video-plan.mjs';
import {airportHouseCeiling} from '../dist/airport-house-plan.mjs';
import {collettHouseCeiling} from '../dist/collett-house-plan.mjs';
import {barrysCarBlocked} from '../dist/barrys-cars-plan.mjs';
import {ranchCeiling} from '../dist/hayvenhurst-ranch-plan.mjs';
import {endHouseCeiling} from '../dist/hayvenhurst-end-house-plan.mjs';
import {isHayvenhurstRevealed} from '../dist/hayvenhurst-reveal.mjs';
import {fireStationPlan} from '../dist/fire-station-plan.mjs';

const text=await readFile(new URL('../dist/walk.mjs',import.meta.url),'utf8');
const source=text.slice(text.indexOf('function positionCarCamera(car){'),text.indexOf('\nlet prevTime=',text.indexOf('function positionCarCamera(car){')));
const flightSource=text.match(/function isFlying\(car\)\{[^\n]+\}/)?.[0];
assert(flightSource,'The test must exercise the production flight-mode predicate');
const runSource=new Function('s','const {carBody,inRect,northGarageBounds,northRoofLaunch,inWilderness,in2000s,parkingDrive,lowerParking,onParkingDrive,grid,walkHeight,flightSolidHeight,vehicleGroundHeight,vehicleSolidHeight,groundCameraSolidHeight,cameraStreetFixture,worldDamage,camera,gaze,x,y,z,yaw,freewayPassageCeiling,basinDamCeiling,northRetailCeiling,valleyCollegeCeiling,fashionSquareCeiling,losEncinosCeiling,twentyVideoCeiling,airportHouseCeiling,collettHouseCeiling,barrysCarBlocked,ranchCeiling,endHouseCeiling,isHayvenhurstRevealed}=s;'+flightSource+source+';positionCarCamera(s.car)');
const run=s=>runSource({in2000s:()=>false,lowerParking,onParkingDrive,flightSolidHeight,vehicleGroundHeight,vehicleSolidHeight,groundCameraSolidHeight,cameraStreetFixture,worldDamage,freewayPassageCeiling,basinDamCeiling,northRetailCeiling,valleyCollegeCeiling,fashionSquareCeiling,losEncinosCeiling,twentyVideoCeiling,airportHouseCeiling,collettHouseCeiling,barrysCarBlocked,ranchCeiling,endHouseCeiling,isHayvenhurstRevealed,...s});
const sceneryPoint=[360.9513440860215,507.3600000000001],shortPoint=[fireStationPlan.building[2]+3/SCALE,-1080],coveredHome=fleetHomes.find(h=>h.y<-.22);
const near=(a,b)=>Math.abs(a-b)<1e-8;
for(const authored of movieVehicleHomes){
 const home=fleetHomes.find(h=>h.id===authored.id);assert(home,'Use the current relocated movie vehicle home');
 for(const mode of ['spawn','scenery','short','covered']){
  const car=createDriveState(mode==='spawn'?home:{...home,...(mode==='short'||mode==='scenery'?{p:mode==='short'?shortPoint:sceneryPoint,yaw:Math.PI/2,y:0}:{p:coveredHome.p,yaw:coveredHome.yaw,y:coveredHome.y})});
  if(car.power==='ghost')car.y=0;
  const [x,z]=world([car.x,car.z]),y=car.y,yaw=car.yaw;
  const camera=new T.PerspectiveCamera(69,4/3,.065,2250);camera.rotation.order='YXZ';
  run({car,carBody,inRect,northGarageBounds,northRoofLaunch,inWilderness:()=>false,parkingDrive,grid,walkHeight:(a,b)=>heightAt(a,b,y,0,false,false),camera,gaze:new T.Vector3(),x,y,z,yaw});
  camera.updateMatrixWorld(true);
  const delta=camera.position.clone().sub(new T.Vector3(x,y,z)),along=delta.x*Math.sin(yaw)-delta.z*Math.cos(yaw);
  const expected=car.power==='ghost'?-6.5:mode==='spawn'||mode==='scenery'?-(4.95+(home.body.halfLength-2.18)*1.45):home.body.halfLength+.18;
  assert(near(along,expected),home.profile+' '+mode+' position changed: '+along+' vs '+expected);
  const model=createMovieVehicle(home.profile,new T.MeshBasicMaterial({vertexColors:true}));model.position.set(x,y,z);model.rotation.set(car.pitch,-yaw,0,'YXZ');model.updateMatrixWorld(true);
  const ray=new T.Raycaster(camera.position,camera.getWorldDirection(new T.Vector3()),.065,100),hit=ray.intersectObject(model,true)[0];
  if(car.power==='ghost')assert(near(camera.position.y,3.7),'Ghost chase ignores obstacles and terrain height');
  else if(mode==='short'||mode==='covered'){assert(near(delta.y,1.72));assert(!hit,home.profile+' '+mode+' forward view hits own body')}
  console.log(JSON.stringify({profile:home.profile,mode,planPoint:[car.x,car.z],cameraAlongMetres:along,cameraHeightMetres:delta.y,heroMeshInForwardRay:!!hit}));
 }
}
// Ordinary cars retain a close chase at a genuine structural facade.
const ordinary=createDriveState({p:shortPoint,yaw:Math.PI/2}),[x,z]=world(shortPoint),camera=new T.PerspectiveCamera();camera.rotation.order='YXZ';
run({car:ordinary,carBody,inRect,northGarageBounds,northRoofLaunch,inWilderness:()=>false,parkingDrive,grid,walkHeight:(a,b)=>heightAt(a,b,0,0,false,false),camera,gaze:new T.Vector3(),x,y:0,z,yaw:ordinary.yaw});
const ordinaryDistance=x-camera.position.x;
assert(ordinaryDistance>=1.1&&ordinaryDistance<4.95,'A structural facade still shortens the ordinary chase arm');
assert(near(camera.position.y,1.45+ordinaryDistance*.31));

// The time machine's dashboard uses a canvas, but this check concerns actual
// projected geometry and requires neither browser rendering nor a canvas package.
const ink=new Proxy({},{get:()=>()=>{}});
globalThis.document={createElement(tag){assert.equal(tag,'canvas');return {getContext:()=>ink}}};
const timeMachine=createTimeMachine();timeMachine.setOccupied(true);timeMachine.setFlight(1);
const carVertices=[];
timeMachine.root.updateMatrixWorld(true);
timeMachine.root.traverseVisible(mesh=>{
 if(!mesh.isMesh||mesh.isInstancedMesh)return; // The transparent halo is not the vehicle's body.
 const p=mesh.geometry.attributes.position;
 for(let i=0;i<p.count;i++)carVertices.push(new T.Vector3().fromBufferAttribute(p,i).applyMatrix4(mesh.matrixWorld));
});
assert(carVertices.length>10000,'Use the detailed production DeLorean, not a proxy box');
const projected=new T.Vector3(),pose=new T.Matrix4(),rotation=new T.Quaternion(),unit=new T.Vector3(1,1,1);
let flightViews=0,shortenedViews=0,leastVisible=1;
for(const modern of [false,true])for(const mode of ['open','wall']){
 // The old corner office and the rebuilt Tower Records facade have different
 // footprints. Test a real wall in each era, with full-body turning clearance.
 const home=mode==='open'?{...deloreanHome,y:deloreanHome.y+1.5}:
  {...deloreanHome,p:[modern?446:457,modern?310:400],y:1.3,yaw:Math.PI/2};
 for(let step=0;step<24;step++){
  const car=createDriveState(home);car.flightMode=step===23?'landing':'hover';car.flightBlend=1;
  car.yaw+=step*Math.PI/12;car.roll=.08*Math.sin(car.yaw);
  const [x,z]=world([car.x,car.z]),y=car.y,yaw=car.yaw;
  const camera=new T.PerspectiveCamera(69,4/3,.065,2250);camera.rotation.order='YXZ';
  run({car,carBody,inRect,northGarageBounds,northRoofLaunch,inWilderness:()=>false,in2000s:()=>modern,
   parkingDrive,grid,walkHeight:(a,b)=>heightAt(a,b,y,0,false,modern),camera,gaze:new T.Vector3(),x,y,z,yaw});
  camera.updateMatrixWorld(true);
  const label=(modern?'modern':'classic')+' '+mode+' heading '+step;
  const distance=Math.hypot(camera.position.x-x,camera.position.z-z);
  assert(Number.isFinite(distance)&&distance>.5,label+': finite external chase camera');
  if(mode==='open')assert(distance>7,label+': preserve a broad view in open air');
  if(mode==='wall'&&distance<6)shortenedViews++;
  // Check the camera and the entire boom, not just its final sample. The camera
  // must stay clear of the actual roof/wall columns while the car turns in place.
  const start=new T.Vector3(x,y+1.1,z);
  for(let i=0;i<=80;i++){
   projected.lerpVectors(start,camera.position,i/80);
   const [gx,gz]=grid([projected.x,projected.z]);
   assert(projected.y>vehicleSolidHeight(gx,gz,modern)+.10,label+': chase boom enters a wall or roof');
  }
  rotation.setFromEuler(new T.Euler(car.pitch,-yaw,car.roll,'YXZ'));
  pose.compose(new T.Vector3(x,y,z),rotation,unit);
  let visible=0;
  for(const vertex of carVertices){
   projected.copy(vertex).applyMatrix4(pose).project(camera);
   if(Math.abs(projected.x)<1&&Math.abs(projected.y)<1&&Math.abs(projected.z)<1)visible++;
  }
  const fraction=visible/carVertices.length;
  assert(fraction>(mode==='open'?.99:.68),label+': flying car is lost or clipped excessively: '+fraction);
  leastVisible=Math.min(leastVisible,fraction);flightViews++;
 }
}
assert(shortenedViews>=16,'The wall scenarios must actually shorten the chase arm');
console.log(JSON.stringify({flightViews,shortenedViews,minimumVisibleBodyFraction:leastVisible}));
console.log('PASS: production camera and flight predicate, old movie-car/ordinary-car behavior, full DeLorean visibility in open air, and wall clearance through complete hover/landing turns in both built layouts.');
