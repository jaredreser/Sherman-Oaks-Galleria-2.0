import assert from 'node:assert/strict';
import {setHayvenhurstRevealed} from '../dist/hayvenhurst-reveal.mjs';
// This fixture verifies the authored house after the mailbox has revealed it.
setHayvenhurstRevealed(true);
import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';
import * as T from '../dist/vendor/three.module.min.js';
import {hayvenhurstRanch as site,ranchPoint,ranchHeight,ranchGroundHeight,ranchGroundBlocked,ranchRoofHeight,ranchFlightHeight,ranchCeiling,ranchReservedAt} from '../dist/hayvenhurst-ranch-plan.mjs';
import {buildHayvenhurstRanch} from '../dist/hayvenhurst-ranch.mjs';
import {hayvenhurstHouse} from '../dist/hayvenhurst-house-plan.mjs';
import {hayvenhurstEstate} from '../dist/hayvenhurst-estate-plan.mjs';
import {hayvenhurstRoad} from '../dist/road-grid.mjs';
import {districtPalms} from '../dist/district-palms-plan.mjs';
import {scatteredHouses} from '../dist/scattered-houses-plan.mjs';
import {SCALE,world,heightAt} from '../dist/plan.mjs';
import {createDriveState,advanceCar,carExitPoint} from '../dist/driving.mjs';
import {baseFlightSolidHeight} from '../dist/delorean-flight.mjs';
import {groundCameraSolidHeight} from '../dist/car-camera-clearance.mjs';
import {worldDamage} from '../dist/world-damage.mjs';

const near=(a,b,label,tol=.025)=>assert(Number.isFinite(a)&&Math.abs(a-b)<=tol,label+': '+a+' versus '+b);
const overlap=(a,b)=>a[0]<b[2]&&a[2]>b[0]&&a[1]<b[3]&&a[3]>b[1];
assert.equal(site.facing,'east');
assert(site.building[2]<hayvenhurstRoad.centerX-hayvenhurstRoad.halfWidth-25,'House remains west of roadway');
assert(overlap([site.building[0],site.building[1],site.building[2],site.building[3]],[-1200,hayvenhurstHouse.building[1],-1080,hayvenhurstHouse.building[3]]),'New house is opposite the existing southern house');
assert(!overlap(site.bounds,hayvenhurstEstate.lot),'Ranch must remain clear of the Jackson estate');
assert(site.bounds[3]<1520&&site.bounds[0]>-1600,'House stays inside established map bounds');
for(const h of scatteredHouses)assert(!overlap(site.bounds,h.bounds),'Authored ranch overlaps existing house '+h.id);
for(const p of districtPalms)assert(!ranchReservedAt(...p.p,6),'Old generated palm intrudes in ranch parcel: '+p.id);
assert.equal(site.roofs.filter(r=>r.axis==='v').length,2,'Both photographed front gables are present');
assert.equal(site.trees.length,2);assert.equal(site.steppingStones.length,8);
const scene=new T.Group(),snowGroup=new T.Group();scene.add(snowGroup);snowGroup.visible=false;
const up=new T.Vector3(0,1,0),down=new T.Vector3(0,-1,0),materials=new Set();
const at=(p,y)=>{const [x,z]=world(p);return new T.Vector3(x,y,z)};
const snow=new T.MeshStandardMaterial({name:'Ranch test snow',color:0xffffff,side:T.DoubleSide});
const material=(name,color,opts={})=>{const m=new T.MeshStandardMaterial({name,color,...opts});materials.add(m);return m;};
function add(g,m,p=new T.Vector3(),q=new T.Quaternion(),s=new T.Vector3(1,1,1)){
 const mesh=new T.Mesh(g.clone(),m);mesh.position.copy(p);mesh.quaternion.copy(q);mesh.scale.copy(s);(m===snow?snowGroup:scene).add(mesh);return mesh;
}
function box(p,y,w,h,d,m,yaw=0){return add(new T.BoxGeometry(w,h,d),m,at(p,y),new T.Quaternion().setFromAxisAngle(up,yaw));}
function panel(a,b,y,h,d,m){const dx=(b[0]-a[0])*SCALE,dz=(b[1]-a[1])*SCALE;return box([(a[0]+b[0])/2,(a[1]+b[1])/2],y,Math.hypot(dx,dz),h,d,m,-Math.atan2(dz,dx));}
function beam(a,ay,b,by,r,m,rect=false){const p=at(a,ay),q=at(b,by),d=q.clone().sub(p);return add(rect?new T.BoxGeometry(r,d.length(),r):new T.CylinderGeometry(r,r,d.length(),10),m,p.add(q).multiplyScalar(.5),new T.Quaternion().setFromUnitVectors(up,d.normalize()));}
function shape(poly,holes,y,m){const pts=p=>p.map(q=>{const [x,z]=world(q);return new T.Vector2(x,-z)}),s=new T.Shape(pts(poly));s.holes=holes.map(p=>new T.Path(pts(p)));const g=new T.ShapeGeometry(s);g.rotateX(-Math.PI/2);return add(g,m,new T.Vector3(0,y,0));}
function quad(points,m){const vertices=[];for(let i=1;i<points.length-1;i++)vertices.push(...points[0].toArray(),...points[i].toArray(),...points[i+1].toArray());const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(vertices,3));g.computeVertexNormals();return add(g,m);}
const stats=buildHayvenhurstRanch({material,box,panel,beam,shape,add,at,quad,snowCaps:snow});scene.updateMatrixWorld(true);
const visible=o=>{for(let p=o;p;p=p.parent)if(!p.visible)return false;return true;},ray=new T.Raycaster();
function cast(p,y,d,length){ray.set(at(p,y),d);ray.near=.001;ray.far=length;return ray.intersectObject(scene,true).filter(h=>visible(h.object));}
const hardNames=['weathered shingles','shingle seams','brick mortar','red brick','white trim','gray green siding','stepping stones','pale concrete'];
const hard=h=>hardNames.some(n=>h.object.material.name?.includes(n));
let roofRays=0,surfaceRays=0,bodyRays=0,walkSamples=0,driveFrames=0,driveTrips=0;
for(const r of site.roofs){
 const [w,n,e,s]=r.bounds;
 for(const fx of [.03,.17,.34,.5,.66,.83,.97])for(const fz of [.03,.18,.36,.5,.64,.82,.97]){
  const p=[w+(e-w)*fx,n+(s-n)*fz],h=ranchRoofHeight(...p),hit=cast(p,h+.5,down,1).find(hard);
  assert(hit,'No actual roof surface at '+p);near(hit.point.y,h,'Exact roof triangles match support',.014);roofRays++;
 }
}
for(const f of site.fixtures.filter(f=>f.id.endsWith('chimney-cap'))){
 const p=[(f.bounds[0]+f.bounds[2])/2,(f.bounds[1]+f.bounds[3])/2],hit=cast(p,f.top+.5,down,1).find(hard);
 near(hit.point.y,ranchRoofHeight(...p),'Chimney collision matches visible cap',.008);roofRays++;
}
for(const [u,v,du,dv] of [[-9.6,-1,0,2],[-1.7,-1,0,2],[8,-1.2,0,2],[-14,5,2,0],[14,6,-2,0],[0,11,0,-3]]){
 const p=ranchPoint(u,v),q=ranchPoint(u+du,v+dv),d=at(q,1.3).sub(at(p,1.3));
 assert(cast(p,1.3,d.clone().normalize(),d.length()).some(hard),'Closed exterior has missing actual wall');
 assert(ranchGroundBlocked(...q,0),'Visible wall lacks collision');bodyRays++;
}
for(const s of site.steppingStones){
 for(const du of [-.20,0,.20]){const p=ranchPoint(s.u+du,s.v),hit=cast(p,.5,down,.6).find(hard);assert(hit);near(hit.point.y,s.top,'Actual stepping stone top',.004);surfaceRays++;}
}
for(const f of site.fixtures.filter(f=>f.finish==='stone')){const p=[(f.bounds[0]+f.bounds[2])/2,(f.bounds[1]+f.bounds[3])/2];near(cast(p,1,down,1.1).find(hard).point.y,f.top,'Actual entry step support',.004);surfaceRays++;}
for(const x of [-1123,-1115,-1107,-1099,-1091,-1083])for(const z of [1341,1347,1352]){
 const p=[x,z],hit=cast(p,.5,down,1).find(hard);assert(hit);near(hit.point.y,ranchGroundHeight(...p),'Driveway slope geometry',.005);surfaceRays++;
}
// Soft garden clusters may overlap at foliage height; the actual walkway and
// driveway remain clear of opaque structural surfaces at visitor head height.
for(const route of [site.walkRoute,site.driveRoute])for(let i=1;i<route.length;i++){
 const a=route[i-1],b=route[i],d=at(b,1.4).sub(at(a,1.4));
 assert(!cast(a,1.4,d.clone().normalize(),d.length()).some(h=>hard(h)&&!h.object.material.name.includes('stepping stones')),'Access route has structural obstruction');
}
for(const era of ['brick','photo','modern']){
 worldDamage.setEra(era);const modern=era==='modern',open=era==='brick';
 near(heightAt(...site.visitorStop.p,site.visitorStop.height,0,open,modern),site.visitorStop.height,'Supported public bookmark',.002);
 near(heightAt(...hayvenhurstHouse.visitorStop.p,0,0,open,modern),0,'Retained opposite-house bookmark remains supported',.025);
 for(const direction of [1,-1]){
  const route=direction===1?site.walkRoute:[...site.walkRoute].reverse();let y=direction===1?-.11:.28;
  for(let k=1;k<route.length;k++){
   const a=route[k-1],b=route[k],steps=Math.ceil(Math.hypot(b[0]-a[0],b[1]-a[1])*.6);
   for(let j=0;j<=steps;j++){const t=j/steps,p=[a[0]+(b[0]-a[0])*t,a[1]+(b[1]-a[1])*t],h=heightAt(...p,y,0,open,modern);assert(Number.isFinite(h),'Real walk route blocked '+JSON.stringify({era,p,y,h}));assert(Math.abs(h-y)<=.34,'Excessive entry step');y=h;walkSamples++;}
  }
  near(y,direction===1?.28:-.11,'Walk route endpoint',.012);
 }
 for(const w of site.walls){const p=[(w.bounds[0]+w.bounds[2])/2,(w.bounds[1]+w.bounds[3])/2];assert.equal(heightAt(...p,0,0,open,modern),null,'Closed house stays non-enterable');}
 for(const p of [ranchPoint(-10,5),ranchPoint(-1,5),ranchPoint(8,6)]){
  const h=ranchRoofHeight(...p);near(heightAt(...p,h,0,open,modern),h,'Roof walking support');near(baseFlightSolidHeight(...p,modern),h,'Aircraft use exact roof');near(groundCameraSolidHeight(...p,modern),h,'Chase camera uses roof');
 }
 for(const t of site.trees){assert.equal(heightAt(...t.p,0,0,open,modern),null,'Visible trunk blocks walking');near(ranchFlightHeight(...t.p),t.stemHeight,'Stem flight clearance');}
 for(const reversed of [false,true]){
  const route=reversed?[[-1110,1346.5],[-1060,1346.5]]:[[-1060,1346.5],[-1110,1346.5]],a=route[0],b=route[1];
  const car=createDriveState({p:a,y:heightAt(...a,0,0,open,modern),yaw:Math.atan2(b[0]-a[0],a[1]-b[1]),profile:'coupe'});let best=Infinity;
  for(let i=0;i<700&&best>1.4;i++){advanceCar(car,{forward:true},1/60,open,()=>false,false,modern);best=Math.min(best,Math.hypot(car.x-b[0],car.z-b[1])*SCALE);driveFrames++;}
  assert(best<1.4,'Real car cannot use ranch driveway '+era);car.speed=0;assert(carExitPoint(car,open,()=>false,false,modern),'No clear car exit on driveway');driveTrips++;
 }
 const car=createDriveState({p:[-1094,1346.5],y:ranchGroundHeight(-1094,1346.5),yaw:-Math.PI/2,profile:'coupe'});
 for(let i=0;i<360;i++){advanceCar(car,{forward:true},1/60,open,()=>false,false,modern);driveFrames++;}
 assert(car.x>-1122,'Car penetrated closed garage');assert(Math.abs(car.speed)<.5,'Car did not stop at visible garage');
}
let meshes=0,triangles=0;scene.traverse(o=>{if(o.isMesh&&o.material!==snow){meshes++;triangles+=(o.geometry.index?o.geometry.index.count:o.geometry.attributes.position.count)/3;}});
assert(meshes<1200&&triangles<16000,'Ranch geometry exceeds focused scenery budget');
const output=process.argv[2];
const hash=file=>crypto.createHash('sha256').update(fs.readFileSync(new URL(file,import.meta.url))).digest('hex');
const receipt={release:130,status:'PASS',scope:'Photo-inspired east-facing ranch, closed exterior, supported access and exact roof collision',facing:site.facing,bounds:site.bounds,building:site.building,roofRays,surfaceRays,bodyRays,walkSamples,driveTrips,driveFrames,meshes,triangles,materials:materials.size,stats,visitorStop:site.visitorStop,preservedOppositeHouseBookmark:hayvenhurstHouse.visitorStop.p,sourceHashes:{'dist/hayvenhurst-ranch-plan.mjs':hash('../dist/hayvenhurst-ranch-plan.mjs'),'dist/hayvenhurst-ranch.mjs':hash('../dist/hayvenhurst-ranch.mjs')}};
if(output){fs.mkdirSync(path.dirname(output),{recursive:true});fs.writeFileSync(output,JSON.stringify(receipt,null,2)+'\n');}
console.log(JSON.stringify(receipt,null,2));
