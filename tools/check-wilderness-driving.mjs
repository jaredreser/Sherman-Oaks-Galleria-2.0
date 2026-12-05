// Run with node tools/check-wilderness-driving.mjs.
// Exercise the real fleet scene and physics without a WebGL context.
import assert from 'node:assert/strict';
import * as T from '../dist/vendor/three.module.min.js';
import {SCALE} from '../dist/plan.mjs';
import {fleetHomes,createDriveState,advanceCar,toggleDeLoreanFlight,canEnterCar,carExitPoint} from '../dist/driving.mjs';
import {flightSolidHeight} from '../dist/delorean-flight.mjs';
import {createMotorcars} from '../dist/motorcars.mjs';
import {wildernessArrival,wildernessCarHome,wildernessBounds,wildernessHeightAt,wildernessObstacle,wildernessSolidHeight} from '../dist/wilderness.mjs';

const context={fillRect(){},fillText(){},beginPath(){},moveTo(){},lineTo(){},fill(){}};
globalThis.document={createElement(tag){assert.equal(tag,'canvas');return {getContext(){return context}}}};
const scene=new T.Scene(),motors=createMotorcars(scene);
const fleet=scene.getObjectByName('Galleria motorcars');
const shade=fleet.getObjectByName('Tire contact shadows');
const cars=fleet.children.filter(child=>child!==shade);
const slot=fleetHomes.findIndex(home=>home.profile==='DeLorean');
assert.equal(cars.length,fleetHomes.length);
assert.equal(shade.count,fleetHomes.length);
const matrix=new T.Matrix4();
const hasShadow=i=>{shade.getMatrixAt(i,matrix);return Math.abs(matrix.determinant())>0.001};

// Only the time machine travels with the visitor. Stale fleet pose updates
// cannot expose any other car or its contact shadow in this era.
cars[0].visible=false;
motors.setWilderness(true);
assert.equal(cars.filter(car=>car.visible).length,1);
assert(cars[slot].visible);
for(let i=0;i<cars.length;i++){
 assert.equal(hasShadow(i),i===slot);
 motors.setPlayer(...fleetHomes[i].p,0,0,0,i,true);
 assert.equal(hasShadow(i),i===slot);
 assert.equal(cars[i].visible,i===slot);
}
motors.setPlayer(...wildernessCarHome.p,5,wildernessCarHome.yaw,0,slot,false,1);
assert(!hasShadow(slot),'A flying DeLorean has no ground contact shadow');
motors.setPlayer(...wildernessCarHome.p,0,wildernessCarHome.yaw,0,slot,true,0);
assert(hasShadow(slot));
motors.setWilderness(false);
assert.equal(cars[0].visible,false);
assert(cars.slice(1).every(car=>car.visible));
assert(hasShadow(1));
motors.setWilderness(true);motors.setWilderness(true);motors.setWilderness(false);
assert.equal(cars[0].visible,false,'Repeated mode requests preserve prior visibility');

const makeCar=home=>createDriveState({...fleetHomes[slot],...home});
const tick=(car,seconds,controls={})=>{
 for(let t=0;t<seconds-1e-9;t+=1/60)advanceCar(car,controls,1/60,false,wildernessObstacle,true,false);
};
const car=makeCar(wildernessCarHome);
assert(canEnterCar(car,...wildernessArrival.p,0),'The arrival is within entry range');
assert(carExitPoint(car,false,wildernessObstacle,true),'The arrival has a clear exit');
assert.equal(flightSolidHeight(car.x,car.z,false,true),wildernessSolidHeight(car.x,car.z));
assert(toggleDeLoreanFlight(car,wildernessObstacle,false,true).ok);
tick(car,3);
assert.equal(car.flightMode,'hover');assert(Math.abs(car.y-1.2)<.015);
assert(!canEnterCar(car,...wildernessArrival.p,0));assert.equal(carExitPoint(car,false,wildernessObstacle,true),null);
const firstY=car.y;
tick(car,1,{rise:true});assert(car.y>firstY+2);
tick(car,1,{left:true});assert(car.yaw<wildernessCarHome.yaw-.8);
tick(car,1,{forward:true});assert(Math.hypot(car.x-wildernessCarHome.p[0],car.z-wildernessCarHome.p[1])*SCALE>1);
tick(car,1,{brake:true});assert.equal(car.speed,0);
assert(toggleDeLoreanFlight(car,wildernessObstacle,false,true).ok);
tick(car,6);assert.equal(car.flightMode,'drive');assert.equal(car.y,wildernessHeightAt(car.x,car.z));
assert(carExitPoint(car,false,wildernessObstacle,true));

// Existing mall/garage geometry must not create phantom flight floors. Find
// clear land within each historical footprint, then lift off there at ground.
for(const [name,bounds] of [['mall',[70,60,270,400]],['garage',[-55,-140,210,-90]]]){
 let point;
 for(let z=bounds[1];z<=bounds[3]&&!point;z+=12)for(let x=bounds[0];x<=bounds[2]&&!point;x+=12){
  if(flightSolidHeight(x,z)<8)continue;
  const candidate=makeCar({p:[x,z],y:0,yaw:0});
  if(toggleDeLoreanFlight(candidate,wildernessObstacle,false,true).ok)point=[x,z];
 }
 assert(point,`There is open natural ground over the former ${name}`);
 const c=makeCar({p:point,y:0,yaw:0});
 assert(toggleDeLoreanFlight(c,wildernessObstacle,false,true).ok);
 tick(c,3);assert(Math.abs(c.y-1.2)<.015,`No phantom ${name} floor`);
}

// The visible buildings and trees remain solid in flight. Sample a real low
// obstacle and verify a landing there is refused above its roof/crown.
let obstacle;
for(let z=100;z<550&&!obstacle;z+=10)for(let x=-240;x<500&&!obstacle;x+=10){
 const top=wildernessSolidHeight(x,z);
 if(top>2&&top<15)obstacle={p:[x,z],y:top+2,yaw:0};
}
assert(obstacle,'The populated scene exposes a visible flight obstacle');
const overRoof=makeCar(obstacle);overRoof.flightMode='hover';overRoof.hoverTarget=overRoof.y;
assert.equal(toggleDeLoreanFlight(overRoof,wildernessObstacle,false,true).ok,false);
assert.equal(overRoof.flightMode,'hover');
assert.equal(carExitPoint(overRoof,false,wildernessObstacle,true),null);

const [west,north,east,south]=wildernessBounds;
for(const p of [[west-1,0],[east+1,0],[0,north-1],[0,south+1]]){
 assert.equal(wildernessHeightAt(...p),null);assert.equal(flightSolidHeight(...p,false,true),Infinity);
}

console.log('Wilderness driving passed: only the DeLorean and its grounded shadow appear, arrival entry/exit, hover/flight/landing, natural-only support, roof landing rejection, and map boundaries.');
