import assert from 'node:assert/strict';
import * as T from '../dist/vendor/three.module.min.js';
import {createAirwolf} from '../dist/airwolf.mjs';
import {airwolfHome as home,airwolfDimensions as dimensions,airwolfStop} from '../dist/airwolf-plan.mjs';
import {vanNuysAirport} from '../dist/van-nuys-airport-plan.mjs';
import {createMotorcars} from '../dist/motorcars.mjs';
import {fleetHomes,createDriveState,carBody,carContains} from '../dist/driving.mjs';

const material=new T.MeshStandardMaterial({vertexColors:true,roughness:.46,metalness:.16});
const aircraft=createAirwolf(material),root=aircraft.root;
root.updateMatrixWorld(true);
const body=root.children.find(o=>o.isMesh),main=root.getObjectByName('Airwolf two-blade main rotor'),tail=root.getObjectByName('Airwolf tail rotor');
assert(body&&main&&tail);assert.equal(root.userData.mainRotorBlades,2);
const meshes=[];root.traverse(o=>{if(o.isMesh)meshes.push(o);assert(!o.isLight,'Airwolf should add no dynamic lights')});
assert.equal(meshes.length,3,'Body and two independently rotating batches keep the helicopter inexpensive');
let bytes=0,triangles=0;
for(const m of meshes){
 assert.equal(m.material,material);assert(!m.material.map);
 for(const a of Object.values(m.geometry.attributes)){
  assert(a.array.every(Number.isFinite),'All actual geometry attributes must be finite');bytes+=a.array.byteLength;
 }
 triangles+=m.geometry.attributes.position.count/3;
}
assert(triangles<3500&&bytes<300_000,'Keep the helicopter within its small geometry budget');
const hull=body.geometry.boundingBox;
assert(Math.abs(hull.min.y)<1e-6,'All three landing wheels should sit on the pad');
assert(hull.max.y<home.body.height);
assert(Math.max(Math.abs(hull.min.x),Math.abs(hull.max.x))<home.body.halfWidth);
assert(Math.max(Math.abs(hull.min.z),Math.abs(hull.max.z))<home.body.halfLength);
assert(hull.max.z>5.9&&hull.min.z< -4,'Preserve the long boom and tapered nose');

function checkSweep(group,spec,axis){
 assert.deepEqual(group.position.toArray(),spec.center);
 const points=group.children[0].geometry.attributes.position;
 for(let i=0;i<points.count;i++){
  const radial=axis==='y'?Math.hypot(points.getX(i),points.getZ(i)):Math.hypot(points.getY(i),points.getZ(i));
  const thick=axis==='y'?points.getY(i):points.getX(i);
  assert(radial<=spec.radius+1e-6,'Blade tips exceed the sweep used by flight collisions');
  assert(Math.abs(thick)<=spec.halfThickness+1e-6,'Rotor thickness exceeds the sweep contract');
 }
}
checkSweep(main,dimensions.mainRotor,'y');checkSweep(tail,dimensions.tailRotor,'x');
assert(dimensions.mainRotor.center[1]-dimensions.mainRotor.halfThickness>3.3,'Main rotor must clear a visitor walking to the door');
// Inspect the real fuselage triangles at main-rotor height. Apart from its
// central mast, the main rotor must not sweep through the tail fin or pods.
const p=body.geometry.attributes.position,low=dimensions.mainRotor.center[1]-.055,high=dimensions.mainRotor.center[1]+.055;
for(let i=0;i<p.count;i+=3){
 const ys=[0,1,2].map(j=>p.getY(i+j));if(Math.min(...ys)>high||Math.max(...ys)<low)continue;
 for(let e=0;e<3;e++)for(const y of [low,high]){
  const j=i+e,k=i+(e+1)%3,ya=p.getY(j),yb=p.getY(k);if((y-ya)*(y-yb)>0||ya===yb)continue;
  const t=(y-ya)/(yb-ya),x=p.getX(j)+(p.getX(k)-p.getX(j))*t,z=p.getZ(j)+(p.getZ(k)-p.getZ(j))*t;
  const r=Math.hypot(x,z-dimensions.mainRotor.center[2]);
  assert(r<.40||r>dimensions.mainRotor.radius+.12,'Main rotor intersects a visible fixed part');
 }
}

const ray=new T.Raycaster(),colorAt=hit=>{
 if(!hit)return null;
 const c=hit.object.geometry.attributes.color,i=hit.face.a;
 return [c.getX(i),c.getY(i),c.getZ(i)].map(v=>Math.round(v*255)).join(',');
};
const paint=hex=>new T.Color(hex).toArray().map(v=>Math.round(v*255)).join(',');
const lettering=paint(0xd7e5e5),glass=paint(0x305767);
// Read the actual outward-facing pixel strokes with front-face raycasts.
// The asymmetric F and R catch mirrored lettering; every row catches flips.
const glyphs={
 A:['01110','11011','11011','11111','11011','11011','11011'],I:['11111','00100','00100','00100','00100','00100','11111'],
 R:['11110','11011','11011','11110','11100','11010','11011'],W:['11011','11011','11011','11011','11111','11111','01010'],
 O:['01110','11011','11011','11011','11011','11011','01110'],L:['11000','11000','11000','11000','11000','11000','11111'],
 F:['11111','11000','11000','11110','11000','11000','11000']
};
const label=dimensions.labels,sx=label.width/(7*6-1),sy=label.height/7;let letters=0;
for(const side of [-1,1])for(const [letter,ch] of [...'AIRWOLF'].entries())for(let row=0;row<7;row++)for(let col=0;col<5;col++){
 const u=-label.width/2+(letter*6+col+.45)*sx,z=label.z-side*u,y=label.y+label.height/2-(row+.45)*sy;
 ray.set(new T.Vector3(side*4,y,z),new T.Vector3(-side,0,0));ray.far=8;
 const hit=ray.intersectObject(root,true)[0],on=glyphs[ch][row][col]==='1';
 assert.equal(colorAt(hit)===lettering,on,`${side}: AIRWOLF glyph ${ch}, row ${row}, col ${col} is hidden, inverted or mirrored`);
 if(on){assert(hit.face.normal.x*side>.99,'Painted lettering must face outward');letters++}
}
for(const x of [-.4,.4]){
 ray.set(new T.Vector3(x,1.8,-8),new T.Vector3(0,0,1));ray.far=8;
 assert.equal(colorAt(ray.intersectObject(root,true)[0]),glass,'The cockpit windscreen must be visible above the nose, not buried inside its shell');
}

// Repeated animation only changes transforms, including smooth spool-down.
const snapshot=meshes.map(m=>({geometry:m.geometry,material:m.material,attributes:Object.values(m.geometry.attributes).map(a=>a.array)}));
const rest=main.rotation.y;assert.equal(aircraft.advance(1/60),false);assert.equal(main.rotation.y,rest);
aircraft.setOccupied(true);assert(aircraft.advance(1/60));const initialStep=main.rotation.y-rest;
for(let i=0;i<120;i++)aircraft.advance(1/60);
const running=main.rotation.y;aircraft.advance(1/60);
assert(Math.abs(Math.atan2(Math.sin(main.rotation.y-running),Math.cos(main.rotation.y-running)))>initialStep*5,'Rotor needs a gradual spin-up');
aircraft.setOccupied(false);assert(aircraft.advance(1/60),'Rotor must coast after leaving the cockpit');
let coast=0;for(;coast<900&&aircraft.advance(1/60);coast++);
assert(coast>60&&coast<900,'Rotor should smoothly stop after several seconds');
const stopped=main.rotation.y;assert.equal(aircraft.advance(1/60),false);assert.equal(main.rotation.y,stopped);
aircraft.setFlight(1);assert(aircraft.advance(1/60),'Flight keeps rotors turning without a separate rendering driver');
for(let frame=0;frame<1200;frame++)aircraft.advance(1/60);
root.visible=false;const hidden=main.rotation.y;assert.equal(aircraft.advance(1/60),false);assert.equal(main.rotation.y,hidden);root.visible=true;
for(const dt of [0,-1,NaN,Infinity])assert.equal(aircraft.advance(dt),false);
for(const [i,m] of meshes.entries()){
 assert.equal(m.geometry,snapshot[i].geometry);assert.equal(m.material,snapshot[i].material);
 for(const [k,a] of Object.values(m.geometry.attributes).entries())assert.equal(a.array,snapshot[i].attributes[k],'Animation must reuse its GPU attribute arrays');
}
assert.equal(root.children.length,3);

assert.equal(fleetHomes.at(-1),home,'Append Airwolf without renumbering any existing car');
assert.equal(fleetHomes.filter(h=>h.id===home.id).length,1);
assert.deepEqual(home.p,vanNuysAirport.airwolfPad);assert.equal(airwolfStop.id,'airwolf');assert(airwolfStop.shared);
assert.deepEqual(airwolfStop.target,home.p);assert(home.canFly);
const state=createDriveState(home);assert.equal(carBody(state),home.body);
assert(home.body.halfWidth<2&&home.body.mainRotor.radius>5,'The pilot pickup hull must stay narrower than the overhead rotor disk');
// A visitor alongside the cockpit may stand under the rotor disk.
const right=home.body.halfWidth+.4,along=home.body.doorAlong;
const point=[state.x+(Math.sin(state.yaw)*along+Math.cos(state.yaw)*right)/.31,state.z+(-Math.cos(state.yaw)*along+Math.sin(state.yaw)*right)/.31];
assert(!carContains(state,...point,0),'The rotor must not become a giant solid ground square');

let canvases=0;globalThis.document={createElement(tag){assert.equal(tag,'canvas');canvases++;
 return {width:0,height:0,getContext:()=>({fillRect(){},fillText(){},beginPath(){},moveTo(){},lineTo(){},fill(){}})};
}};
const scene=new T.Scene(),motors=createMotorcars(scene),slot=fleetHomes.indexOf(home),model=motors.vehicleAt(slot);
assert(model.userData.airwolf);assert.equal(canvases,1,'Only the existing DeLorean dashboard should request a canvas');
const ordinary=scene.getObjectByName('Galleria motorcars').children.find(m=>m.isMesh&&!m.isInstancedMesh);
model.traverse(o=>{if(o.isMesh)assert.equal(o.material,ordinary.material)});
for(const era of ['brick','photo','modern']){motors.setEra(era);assert(model.visible)}
motors.setPlayer(...home.p,12,home.yaw,.08,slot,false,1,-.12);
assert.equal(model.rotation.x,.08);assert.equal(model.rotation.z,-.12);
motors.setDriver(slot);assert(motors.advance(1/60));
motors.setWilderness(true);assert(!model.visible);assert.equal(motors.advance(1/60),false);
motors.setWilderness(false);assert(model.visible);
motors.setPlayer(...home.p,0,home.yaw,0,slot,true,0,0);motors.setDriver(-1);
for(let i=0;i<900;i++)motors.advance(1/60);
assert.equal(motors.advance(1/60),false,'Parked helicopters must stop requesting idle frames');
console.log(`Airwolf model passed: ${triangles} triangles, ${bytes} bytes, 3 shared-material meshes, ${letters} visible glyph strokes, clear rotor sweeps, exposed cockpit glass, smooth bounded animation, and fleet/era/wilderness integration.`);
