// Run with node tools/check-wilderness-driving.mjs.
// Exercise actual vehicle movement and fleet scene visibility in the 1800s.
import assert from 'node:assert/strict';
import * as T from '../dist/vendor/three.module.min.js';
import {advanceCar,createDriveState,carExitPoint,fleetHomes} from '../dist/driving.mjs';
import {createMotorcars} from '../dist/motorcars.mjs';
import {districtBounds} from '../dist/district-plan.mjs';
import {northRoofLaunch} from '../dist/north-parking.mjs';

const clear=()=>false;
const tick=(car,seconds,blocked=clear,wilderness=true)=>{
 for(let i=0;i<seconds*60;i++)advanceCar(car,{forward:true},1/60,false,blocked,wilderness);
};
const spawn=(p,yaw=Math.PI/2,y=0)=>createDriveState({p,yaw,y});

// A former department-store floor is freely drivable only in the landscape era.
const oldStore=spawn([185,460]),modernStore=spawn([185,460]);
tick(oldStore,2);tick(modernStore,2,clear,false);
assert(oldStore.x>205,'DeLorean can cross ground once occupied by Robinson’s');
assert.equal(modernStore.x,185,'Normal driving still respects the building');
assert.equal(oldStore.y,0);
oldStore.speed=0;
const exit=carExitPoint(oldStore,false,clear,true);
assert(exit);assert.equal(exit.height,0);
assert.equal(carExitPoint(oldStore,false,()=>true,true),null,'Trees can block an exit');
oldStore.speed=1;
assert.equal(carExitPoint(oldStore,false,clear,true),null,'Must stop before exiting');

// Reaching the vanished rooftop ramp must not launch or leave a suspended car.
const roof=spawn([northRoofLaunch.lip-5,-118],Math.PI/2,northRoofLaunch.roof);
Object.assign(roof,{airborne:true,verticalSpeed:-4,pitch:.3,landedOffroad:true});
tick(roof,2);
assert(roof.x>northRoofLaunch.lip);
assert.equal(roof.y,0);assert.equal(roof.airborne,false);
assert.equal(roof.verticalSpeed,0);assert.equal(roof.pitch,0);
assert.equal(roof.landedOffroad,false);

// Swept body probes honor natural obstacles and the walkable district edge.
const blocked=spawn([210,250]);
tick(blocked,4,(x,z,y)=>{assert.equal(y,0);return x>=235});
assert(blocked.x>210&&blocked.x<229,'Vehicle nose stops before the obstacle');
assert.equal(blocked.speed,0);
const edge=spawn([districtBounds[2]-25,250]);
tick(edge,4);
assert(edge.x<districtBounds[2]-6,'The whole car stays inside the world');
assert.equal(edge.speed,0);

// Three.js scene objects work without WebGL. Stub only the dashboard canvas ink.
const context={fillRect(){},fillText(){},beginPath(){},moveTo(){},lineTo(){},fill(){}};
globalThis.document={createElement(tag){assert.equal(tag,'canvas');return {getContext(){return context}}}};
const scene=new T.Scene(),motors=createMotorcars(scene);
const fleet=scene.getObjectByName('Galleria motorcars');
const shade=fleet.getObjectByName('Tire contact shadows');
const cars=fleet.children.filter(child=>child!==shade);
const timeSlot=fleetHomes.findIndex(home=>home.profile==='DeLorean');
const matrix=new T.Matrix4();
// A pre-existing hidden car must remain hidden after a round trip.
cars[0].visible=false;
motors.setWilderness(true);
assert.deepEqual(cars.filter(car=>car.visible).map(car=>car.name),['DeLorean time machine']);
for(let slot=0;slot<cars.length;slot++){
 shade.getMatrixAt(slot,matrix);
 assert.equal(matrix.elements[0]!==0||matrix.elements[2]!==0,slot===timeSlot,'Only the DeLorean leaves a contact shadow');
}
motors.setPlayer(150,200,0,0,0,1,true);
shade.getMatrixAt(1,matrix);assert.equal(matrix.elements[0],0,'Moving a hidden modern car cannot restore its shadow');
motors.setWilderness(false);
assert.equal(cars[0].visible,false);
assert(cars.slice(1).every(car=>car.visible),'Modern fleet returns with its prior visibility');
shade.getMatrixAt(1,matrix);assert.equal(matrix.elements[0],1);
motors.setWilderness(true);motors.setWilderness(true);motors.setWilderness(false);
assert.equal(cars[0].visible,false,'Repeated mode requests preserve visibility');

console.log('Wilderness driving passed: flat terrain, vanished buildings/roof, obstacle and edge stops, safe exits, fleet visibility and contact shadows.');
