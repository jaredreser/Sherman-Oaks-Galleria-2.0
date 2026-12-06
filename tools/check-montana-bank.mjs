import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {createHash} from 'node:crypto';
import * as T from '../dist/vendor/three.module.min.js';
import {SCALE,heightAt} from '../dist/plan.mjs';
import {venturaCenterZ,onBoulevard} from '../dist/road-grid.mjs';
import {montanaBank as site,montanaVanSpec as home,montanaBankInside,montanaBankGroundBlocked,montanaBankVehicleBlocked,montanaBankFlightHeight} from '../dist/montana-bank-plan.mjs';
import {encinoMcdonalds,mcdonaldsGroundBlocked} from '../dist/encino-mcdonalds-plan.mjs';
import {encinoCarWash,carWashGroundBlocked,carWashCanopyCeiling} from '../dist/encino-car-wash-plan.mjs';
import {buildMontanaBank} from '../dist/montana-bank.mjs';
import {createMontanaRealtyVan} from '../dist/montana-realty-van.mjs';
import {createMotorcars} from '../dist/motorcars.mjs';
import {fleetHomes,angelyneCorvetteHome,createDriveState,advanceCar,carExitPoint,carContains,carBody,canEnterCar} from '../dist/driving.mjs';
import {worldDamage} from '../dist/world-damage.mjs';

assert.equal(fleetHomes.indexOf(home),fleetHomes.indexOf(angelyneCorvetteHome)+1,'Append the van after the prior fleet tail without renumbering existing vehicles');
assert.equal(fleetHomes.filter(f=>f.id===home.id).length,1);
assert(site.lotLocal[2]<encinoMcdonalds.lotLocal[0]);
assert(site.lotOutline.every(([x,z])=>z>=venturaCenterZ(x)+40-1e-7));
assert(onBoulevard(...site.visitorStop.p));assert(montanaBankInside(...site.interiorStop.p));
const records=[],labels=[],scene=new T.Scene(),up=new T.Vector3(0,1,0);
const at=(p,y)=>new T.Vector3(p[0]*SCALE,y,p[1]*SCALE);
function add(g,m,p=new T.Vector3(),q=new T.Quaternion(),s=new T.Vector3(1,1,1)){
 const mesh=new T.Mesh(g.clone(),m);mesh.position.copy(p);mesh.quaternion.copy(q);mesh.scale.copy(s);scene.add(mesh);return mesh;
}
const material=(name,color,options={})=>{const m=new T.MeshStandardMaterial({color,...options});m.name=name;return m};
function box(p,y,w,h,d,m,yaw=0){const g=new T.BoxGeometry(w,h,d);add(g,m,at(p,y),new T.Quaternion().setFromAxisAngle(up,yaw));g.dispose()}
function cylinder(p,y,r,h,m){const g=new T.CylinderGeometry(r,r,h,10);add(g,m,at(p,y));g.dispose()}
function panel(a,b,y,h,d,m){const dx=(b[0]-a[0])*SCALE,dz=(b[1]-a[1])*SCALE;box([(a[0]+b[0])/2,(a[1]+b[1])/2],y,Math.hypot(dx,dz),h,d,m,-Math.atan2(dz,dx))}
function beam(a,ay,b,by,r,m){const p=at(a,ay),q=at(b,by),d=q.clone().sub(p),g=new T.CylinderGeometry(r,r,d.length(),8);add(g,m,p.add(q).multiplyScalar(.5),new T.Quaternion().setFromUnitVectors(up,d.normalize()));g.dispose()}
function shape(poly,holes,y,m){const pts=p=>p.map(([x,z])=>new T.Vector2(x*SCALE,-z*SCALE)),s=new T.Shape(pts(poly));s.holes=holes.map(p=>new T.Path(pts(p)));const g=new T.ShapeGeometry(s);g.rotateX(-Math.PI/2);add(g,m,new T.Vector3(0,y,0));g.dispose()}
function canvasMap(width,height,draw){const ctx=new Proxy({fillText:text=>labels.push(text)},{get:(o,k)=>o[k]||(()=>{}),set:()=>true});draw(ctx,width,height);return new T.CanvasTexture({width,height})}
buildMontanaBank({material,box,panel,beam,cylinder,shape,add,at,canvasMap});scene.updateMatrixWorld(true);
const ray=new T.Raycaster();
function cast(p,y,dir,far){ray.set(at(p,y),dir);ray.near=0;ray.far=far;return ray.intersectObject(scene,true)}
function samples(path,spacing=.12){const points=[];for(let i=1;i<path.length;i++){
 const a=path[i-1],b=path[i],steps=Math.max(1,Math.ceil(Math.hypot(b[0]-a[0],b[1]-a[1])*SCALE/spacing));
 for(let j=0;j<=steps;j++)points.push(a.map((v,k)=>v+(b[k]-v)*j/steps));
}return points}
let footSamples=0;
for(const p of samples(site.walkRoute)){
 const local=site.local(...p);
 assert(!montanaBankGroundBlocked(...p),'Bank public route blocked');assert(!carWashGroundBlocked(...p));assert(!mcdonaldsGroundBlocked(...p));
 if(local[1]>.01){
  const floor=cast(p,1.64,new T.Vector3(0,-1,0),2)[0];assert(floor&&Math.abs(floor.point.y)<.06,'Walkable model floor is missing at '+local+': '+floor?.point.y);
  const head=cast(p,1.72,up,4)[0];assert(!head||head.point.y>2.8,'Model blocks the walking headroom at '+local+': '+head?.point.y);
 }
 for(const era of ['brick','photo','modern']){
  worldDamage.setEra(era);assert(Number.isFinite(heightAt(...p,0,0,era==='brick',era==='modern')),'Production walking resolver blocks the bank approach');
 }
 footSamples++;
}
const a=site.point(-26.15,15),b=site.point(-26.15,18.4),dir=at(b,1.64).sub(at(a,1.64));
assert.equal(cast(a,1.64,dir.clone().normalize(),dir.length()).length,0,'The central bank door must be visibly open');
for(const p of [[-30.5,22],[-22,22],[-26,32.9],[-26,25.3],[-29.26,20.5],[-22.83,16.13]])assert(montanaBankGroundBlocked(...site.point(...p)),'Visible bank fixture needs a collision');
for(const p of [[-26,20],[-26,16.7],[-26,16.3],[-26,15.3],[-27.2,28.95],[-30.45,22]]){
 const grid=site.point(...p),top=montanaBankFlightHeight(...grid),hit=cast(grid,8,new T.Vector3(0,-1,0),10)[0];
 assert(hit&&Math.abs(hit.point.y-top)<.035,'Flight top must agree with visible geometry at '+p+': '+hit?.point.y+' / '+top);
}
// Front lettering must face the street, and must be the first visible surface.
for(const mesh of scene.children.filter(m=>m.material.name==='Valley Bank VALLEY BANK sign')){
 const center=new T.Box3().setFromObject(mesh).getCenter(new T.Vector3());
 const origin=at(site.point(-26.25,8),center.y),dir=center.clone().sub(origin);
 ray.set(origin,dir.clone().normalize());ray.far=dir.length()+.05;
 assert.equal(ray.intersectObject(scene,true)[0]?.object,mesh,'Bank name must face Ventura without a backing board covering it');
}
assert(labels.includes('VALLEY BANK')&&labels.includes('NEIGHBORHOOD BANKING')&&labels.includes('ATM'));
// Existing car-wash service route stays open, even through the new collision gate.
for(const p of samples(encinoCarWash.route))assert(!montanaBankVehicleBlocked(...p,0,home.body.height));

let drives=0;
const path=samples(site.driveRoute,.40),tick=1/60;
for(const era of ['brick','photo','modern']){
 worldDamage.setEra(era);const original=era==='brick',modern=era==='modern',cars=fleetHomes.map(createDriveState),slot=fleetHomes.indexOf(home),car=cars[slot];
 const blocked=(x,z,h)=>cars.some((other,i)=>i!==slot&&carContains(other,x,z,h));
 const pickup=carExitPoint(car,original,blocked,false,modern);
 assert(pickup&&canEnterCar(car,...pickup.p,pickup.height),'The van needs an accessible door');
 for(const p of samples([...site.vanDoorApproach,pickup.p])){
  assert(Number.isFinite(heightAt(...p,0,0,original,modern)),'Walking route to the driver door is blocked');
  assert(!blocked(...p,0)&&!carContains(car,...p,0),'Door approach clips a parked vehicle');
 }
 let nearest=0;
 for(let frame=0;frame<4500&&nearest<path.length-3;frame++){
  let best=Infinity;
  for(let j=nearest;j<Math.min(path.length,nearest+20);j++){
   const distance=Math.hypot(path[j][0]-car.x,path[j][1]-car.z);if(distance<best){best=distance;nearest=j}
  }
  const target=path[Math.min(path.length-1,nearest+8)],dx=target[0]-car.x,dz=target[1]-car.z;
  const wanted=Math.atan2(dx,-dz),error=Math.atan2(Math.sin(wanted-car.yaw),Math.cos(wanted-car.yaw));
  const curvature=2*Math.sin(error)/Math.max(.001,Math.hypot(dx,dz)*SCALE),lock=.65-.39*Math.min(1,Math.abs(car.speed)/18);
  const turn=Math.atan(carBody(car).wheelbase*curvature)/lock;
  advanceCar(car,{forward:car.speed<2.5,brake:car.speed>3.4,right:Math.max(0,Math.min(1,turn)),left:Math.max(0,Math.min(1,-turn))},tick,original,blocked,false,modern);
 }
 assert(nearest>=path.length-3,`${era}: van cannot turn onto Ventura (${nearest}/${path.length})`);
 for(let frame=0;frame<100;frame++)advanceCar(car,{brake:true},tick,original,blocked,false,modern);
 assert.equal(car.speed,0);assert(carExitPoint(car,original,blocked,false,modern),'Van needs a safe door after driving');drives++;
}

const ordinary=new T.MeshStandardMaterial({vertexColors:true});
delete globalThis.document;
const fallback=createMontanaRealtyVan(ordinary);
fallback.updateMatrixWorld(true);let bounds=new T.Box3().setFromObject(fallback);
assert(bounds.min.y>=-1e-6&&Math.abs(bounds.min.y)<1e-6);
assert(Math.max(Math.abs(bounds.min.x),Math.abs(bounds.max.x))<home.body.halfWidth);
assert(Math.max(Math.abs(bounds.min.z),Math.abs(bounds.max.z))<home.body.halfLength);
assert(bounds.max.y<home.body.height);
assert.equal(fallback.children.length,1,'The offline badge fallback shares the body batch');
// Use a synchronous image adapter for geometry review; the production loader
// still reads the unmodified supplied JPEG in a browser.
globalThis.document={createElementNS(){},createElement(){return {width:0,height:0,getContext:()=>new Proxy({},{get:()=>()=>{}})}}};
const oldLoad=T.TextureLoader.prototype.load;let textures=0,href='';
T.TextureLoader.prototype.load=function(url){textures++;href=url;return new T.Texture({width:889,height:612})};
const textured=createMontanaRealtyVan(ordinary);T.TextureLoader.prototype.load=oldLoad;
assert.equal(textures,1);assert(href.endsWith('/vehicle-art/montana-realty.jpeg'));
const signs=textured.children.filter(m=>m.name.startsWith('Montana Realty supplied badge'));
assert.equal(signs.length,2);assert.equal(signs[0].material,signs[1].material);assert.equal(signs[0].geometry,signs[1].geometry);
textured.updateMatrixWorld(true);
for(const sign of signs){
 const normal=new T.Vector3(0,0,1).transformDirection(sign.matrixWorld);assert(normal.x*sign.position.x>0,'Both logo faces must point outward');
 const right=new T.Vector3(1,0,0).transformDirection(sign.matrixWorld);assert(right.z*sign.position.x<0,'Both logo faces must be upright and readable');
}
const bytes=readFileSync(new URL('../dist/vehicle-art/montana-realty.jpeg',import.meta.url));
assert.equal(createHash('sha256').update(bytes).digest('hex'),'9c103fa1ff5fa998ad6c51de1ae6914259499f8ef3e6763e43858cf45ce48185');
// A Node adapter without image surfaces must preserve existing vehicle tests.
delete document.createElementNS;
const motorScene=new T.Scene(),motors=createMotorcars(motorScene),van=motors.vehicleAt(slotForHome());
function slotForHome(){return fleetHomes.indexOf(home)}
assert(van.userData.montanaRealty);assert.equal(van.name,home.name);
for(const era of ['brick','photo','modern']){motors.setEra(era);assert(van.visible)}
motors.setWilderness(true);assert(!van.visible);motors.setWilderness(false);assert(van.visible);
console.log(`Montana bank passed: ${footSamples} actual floor/headroom samples, readable frontage, protected car-wash route, ${drives} production van pickup/turn/brake/exit routes, two outward supplied logo faces, and correct era visibility.`);
