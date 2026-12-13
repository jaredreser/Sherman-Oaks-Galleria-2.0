// Photo-house placement, actual mesh surfaces and production movement checks.
// Usage: node tools/check-collett-house.mjs [receipt.json]
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';
import * as T from '../dist/vendor/three.module.min.js';
import {collettHouse as site,collettHousePoint as point,collettHouseLocal as local,collettHouseGroundHeight,
 collettHouseGroundBlocked,collettHouseHeight,collettHouseRoofHeight,collettHouseFlightHeight,collettHouseCeiling,
 collettHouseInPolygon} from '../dist/collett-house-plan.mjs';
import {buildCollettHouse} from '../dist/collett-house.mjs';
import {SCALE,world,heightAt} from '../dist/plan.mjs';
import {createDriveState,advanceCar,carExitPoint,carBody,vehicleGroundHeight} from '../dist/driving.mjs';
import {baseFlightSolidHeight,vehicleSolidHeight} from '../dist/delorean-flight.mjs';
import {groundCameraSolidHeight,cameraStreetFixture} from '../dist/car-camera-clearance.mjs';
import {worldDamage} from '../dist/world-damage.mjs';
import {sevenEleven} from '../dist/seven-eleven-plan.mjs';
import {courtyardHotel} from '../dist/courtyard-marriott-plan.mjs';
import {losEncinosParkContains,losEncinosPark} from '../dist/los-encinos-plan.mjs';
import {districtPalms} from '../dist/district-palms-plan.mjs';
import {scatteredHouses} from '../dist/scattered-houses-plan.mjs';
import {wildernessHeightAt,wildernessSolidHeight} from '../dist/wilderness.mjs';
import {explorationCatalog} from '../dist/exploration-catalog.mjs';
import {createExplorationProgress} from '../dist/exploration-progress.mjs';
import {vehicleStructure} from '../dist/vehicle-scenery-policy.mjs';

const near=(actual,expected,label,tolerance=.025)=>assert(Number.isFinite(actual)&&Math.abs(actual-expected)<=tolerance,
 `${label}: ${actual} versus ${expected}`);
const overlap=(a,b)=>a[0]<b[2]&&a[2]>b[0]&&a[1]<b[3]&&a[3]>b[1];
const center=b=>[(b[0]+b[2])/2,(b[1]+b[3])/2],clear=()=>false;
const count={lotSamples:0,roofRays:0,wallRays:0,surfaceRays:0,snowRays:0,walkSamples:0,driveFrames:0,driveTrips:0,
 turnTrips:0,wallStops:0,reverseCases:0,exitChecks:0,scenerySamples:0,sceneryTraversals:0,roofChecks:0,neighborSamples:0,wildernessSamples:0,progressCases:0};
assert.equal(site.facing,'east');
assert(site.bounds[3]<Math.min(...sevenEleven.lot.map(p=>p[1])),'House lot lies north of the complete 7-Eleven lot');
assert((sevenEleven.bounds[1]-site.building[3])*SCALE<30,'The house stays close to 7-Eleven');
assert(!overlap(site.building,sevenEleven.bounds),'The store building is unchanged and clear');
assert(!overlap(site.bounds,courtyardHotel.bounds),'The house avoids the Marriott building');
assert.equal(site.garageDoors.length,2,'One double opening and one single opening');
const [double,single]=site.garageDoors;
assert(double.width>single.width*1.9&&double.width<single.width*2.2,'Double garage retains the reference width relationship');
assert(double.p[1]>single.p[1],'Photo-left double garage is geographically south');
assert(double.p[0]>=site.building[2]&&single.p[0]>=site.building[2],'Garage openings are on the east face');
for(let x=site.bounds[0];x<=site.bounds[2];x+=1.5)for(let z=site.bounds[1];z<=site.bounds[3];z+=1.5){
 assert(!losEncinosParkContains(x,z),'New lot must not cover Los Encinos Park');
 assert(!collettHouseInPolygon(x,z,sevenEleven.lot),'New lot must not cover 7-Eleven paving');
 assert(!collettHouseInPolygon(x,z,courtyardHotel.apron),'New lot must not cover the hotel apron');count.lotSamples++;
}
for(const h of scatteredHouses)assert(!overlap(site.bounds,h.bounds),'New lot overlaps an existing home '+h.id);
for(const palm of districtPalms){
 assert(!collettHouseGroundBlocked(...palm.p,0,1.64,palm.radius),'Existing palm lies inside the house '+palm.id);
 for(const r of site.roofs){const b=r.bounds,x=Math.max(b[0],Math.min(b[2],palm.p[0])),z=Math.max(b[1],Math.min(b[3],palm.p[1]));
  assert(Math.hypot(x-palm.p[0],z-palm.p[1])*SCALE>palm.crown+.1,'Roof intersects an existing palm crown '+palm.id);
 }
}

// The builder is exercised through the production geometry conventions.
// Ray intersections test finished surfaces independently of collision queries.
const scene=new T.Group(),snowGroup=new T.Group(),materials=new Set();scene.add(snowGroup);snowGroup.visible=false;
const up=new T.Vector3(0,1,0),down=new T.Vector3(0,-1,0),at=(p,y)=>{const [x,z]=world(p);return new T.Vector3(x,y,z)};
const snow=new T.MeshStandardMaterial({name:'Collett test snow',color:0xffffff,side:T.DoubleSide});
const material=(name,color,options={})=>{const m=new T.MeshStandardMaterial({name,color,...options});materials.add(m);return m;};
function add(g,m,p=new T.Vector3(),q=new T.Quaternion(),s=new T.Vector3(1,1,1)){
 const mesh=new T.Mesh(g.clone(),m);mesh.position.copy(p);mesh.quaternion.copy(q);mesh.scale.copy(s);(m===snow?snowGroup:scene).add(mesh);return mesh;
}
function box(p,y,w,h,d,m,yaw=0){return add(new T.BoxGeometry(w,h,d),m,at(p,y),new T.Quaternion().setFromAxisAngle(up,yaw));}
function panel(a,b,y,h,d,m){const dx=(b[0]-a[0])*SCALE,dz=(b[1]-a[1])*SCALE;return box([(a[0]+b[0])/2,(a[1]+b[1])/2],y,Math.hypot(dx,dz),h,d,m,-Math.atan2(dz,dx));}
function beam(a,ay,b,by,r,m,rect=false){const p=at(a,ay),q=at(b,by),d=q.clone().sub(p);return add(rect?new T.BoxGeometry(r,d.length(),r):new T.CylinderGeometry(r,r,d.length(),10),m,p.add(q).multiplyScalar(.5),new T.Quaternion().setFromUnitVectors(up,d.normalize()));}
function shape(poly,holes,y,m){const pts=p=>p.map(q=>{const [x,z]=world(q);return new T.Vector2(x,-z)}),s=new T.Shape(pts(poly));s.holes=holes.map(p=>new T.Path(pts(p)));const g=new T.ShapeGeometry(s);g.rotateX(-Math.PI/2);return add(g,m,new T.Vector3(0,y,0));}
function quad(points,m){const vertices=[];for(const i of points.length===3?[0,1,2]:[0,1,2,0,2,3])vertices.push(...points[i].toArray());const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(vertices,3));g.computeVertexNormals();return add(g,m);}
function slab(b,top,depth,m){return box(center(b),top-depth/2,(b[2]-b[0])*SCALE,depth,(b[3]-b[1])*SCALE,m);}
const stats=buildCollettHouse({material,box,panel,beam,shape,quad,slab,add,at,snowCaps:snow});scene.updateMatrixWorld(true);
const visible=o=>{for(let p=o;p;p=p.parent)if(!p.visible)return false;return true;},ray=new T.Raycaster();
function cast(p,y,d=down,length=30){ray.set(at(p,y),d);ray.near=.001;ray.far=length;return ray.intersectObject(scene,true).filter(h=>visible(h.object));}
const hard=h=>h.object.material!==snow&&!/foliage|leaves|shrubs|lawn|hedge|cypress|garden/.test(h.object.material.name);
const roof=h=>/roof|shingle|tile/.test(h.object.material.name)&&h.object.material!==snow;
for(const r of site.roofs){const [w,n,e,s]=r.bounds;
 for(const fx of [.12,.34,.56,.78,.91])for(const fz of [.13,.35,.57,.79,.90]){
  const p=[w+(e-w)*fx,n+(s-n)*fz];
  if(site.fixtures.some(f=>f.id.includes('chimney')&&p[0]>=f.bounds[0]&&p[0]<=f.bounds[2]&&p[1]>=f.bounds[1]&&p[1]<=f.bounds[3]))continue;
  const h=collettHouseRoofHeight(...p),hit=cast(p,h+.6,down,1).find(roof);
  assert(hit,'Missing roof mesh at '+p);near(hit.point.y,h,'Sloped roof support matches finished roof',.045);
  assert(hit.face.normal.y>0,'Roof faces point upward');count.roofRays++;
 }
}
for(const door of site.garageDoors){
 const p=door.p,start=[p[0]+1.5/SCALE,p[1]],end=[p[0]-.35/SCALE,p[1]],d=at(end,1.3).sub(at(start,1.3));
 assert(cast(start,1.3,d.clone().normalize(),d.length()).some(hard),'Missing solid visible '+door.id);
 assert(collettHouseGroundBlocked(...end,0),'Garage must have matching structural collision');count.wallRays++;
}
for(const [a,b] of [[[-7,-7.8],[-7,-7.05]],[[-10.7,0],[-9.8,0]]]){
 const start=point(...a),end=point(...b),d=at(end,1.8).sub(at(start,1.8));
 assert(cast(start,1.8,d.clone().normalize(),d.length()).some(hard),'Missing finished side/rear wall');
 assert(collettHouseGroundBlocked(...end,0),'Visible side/rear wall remains solid');count.wallRays++;
}
for(const p of [point(4,.95),point(7,0),...site.walk.centerline.filter((_,i)=>i%4===0),point(-1.65,-5.05)]){
 const h=collettHouseHeight(...p,0),hit=cast(p,.8,down,1).find(hard);
 assert(hit,'Missing concrete or entry surface at '+p);near(hit.point.y,h,'Paving matches support',.025);count.surfaceRays++;
}
const entry=point(-1.65,-5.05),entryCeiling=collettHouseCeiling(...entry,.14),underside=cast(entry,1.9,up,4).find(hard);
assert(underside,'Entry has a finished roof underside');near(underside.point.y,entryCeiling,'Covered entry has matching headroom',.045);count.surfaceRays++;
const roofPoints=[[-6.7,-4.4],[-2.5,4.6],[-2.5,-1.05],[.1,3.3]].map(p=>point(...p));
snowGroup.visible=true;
for(const p of roofPoints){const h=collettHouseRoofHeight(...p),hit=cast(p,h+.4,down,.8)[0];assert.equal(hit?.object.material,snow,'Snow covers the roof');near(hit.point.y,h+.014,'Snow follows roof slope',.025);count.snowRays++;}
snowGroup.visible=false;

const routeSamples=route=>{const out=[];for(let k=1;k<route.length;k++){const a=route[k-1],b=route[k],n=Math.max(1,Math.ceil(Math.hypot(b[0]-a[0],b[1]-a[1])*SCALE/.14));for(let i=0;i<=n;i++)out.push([a[0]+(b[0]-a[0])*i/n,a[1]+(b[1]-a[1])*i/n]);}return out;};
function frame(car,input,era){advanceCar(car,input,1/60,era==='brick',clear,false,era==='modern');count.driveFrames++;}
function driveStraight(a,b,era,label,{reverse=false}={}){
 const travelYaw=Math.atan2(b[0]-a[0],a[1]-b[1]),yaw=travelYaw+(reverse?Math.PI:0),car=createDriveState({p:a,y:vehicleGroundHeight(...a,0,{modern:era==='modern'}),yaw,profile:'coupe'});
 assert(Number.isFinite(car.y),label+' starts on supported ground');
 const metres=Math.hypot(b[0]-a[0],b[1]-a[1])*SCALE;let travelled=0;
 for(let i=0;i<Math.ceil(metres/2.5*60)+300&&travelled<metres-.09;i++){
  const pedal=reverse?'reverse':'forward',input={};input[pedal]=Math.abs(car.speed)<3;input.brake=Math.abs(car.speed)>3.2;
  frame(car,input,era);travelled=(Math.sin(travelYaw)*(car.x-a[0])-Math.cos(travelYaw)*(car.z-a[1]))*SCALE;
 }
 assert(travelled>=metres-.09,`${era} ${label} stopped after ${travelled.toFixed(3)} of ${metres.toFixed(3)} m at ${car.x},${car.z}`);
 assert(Math.abs(Math.cos(travelYaw)*(car.x-a[0])+Math.sin(travelYaw)*(car.z-a[1]))*SCALE<.05,'Straight route stays on its centreline');
 car.speed=0;assert(carExitPoint(car,era==='brick',clear,false,era==='modern',clear),label+' permits a safe exit');count.exitChecks++;count.driveTrips++;return car;
}
// Barry's two fixed cars now occupy the garage-centred bays. Retain the
// original access checks through the clear aisle between those parked cars.
const access=[[ -370,492],[-370,340]],driveIn=[point(8.5,.95),point(2.8,.95)];
const walkAccess=[[-370,492],[-370,345],point(9.5,8),point(9.5,-8.15),site.walkRoute[0]];
const mailbox=site.fixtures.find(f=>f.kind==='mailbox'),frontTree=site.trees.find(t=>t.id==='south-front-shade-tree');
const scenery=[...site.fixtures.filter(f=>!vehicleStructure(f)).map(f=>({id:f.id,p:center(f.bounds)})),...site.trees.map(t=>({id:t.id,p:t.p}))];
for(const era of ['brick','photo','modern']){
 worldDamage.setEra(era);const modern=era==='modern',open=era==='brick';
 for(const route of [walkAccess,site.walkRoute])for(const reverse of [false,true]){
  const ps=reverse?[...route].reverse():route;let y=collettHouseHeight(...ps[0],0)??0;
  for(const p of routeSamples(ps)){const next=heightAt(...p,y,0,open,modern);assert(Number.isFinite(next),`${era} walking path blocked at ${p}`);assert(Math.abs(next-y)<=.34,'Entry uses ordinary steps');y=next;count.walkSamples++;}
 }
 for(const [a,b] of [access,[...access].reverse(),driveIn,[...driveIn].reverse()])driveStraight(a,b,era,'south access/driveway');
 driveStraight(...[...driveIn].reverse(),era,'backing out of driveway',{reverse:true});
 // A continuous approach from Ventura turns left into the east-facing drive.
 // Real steering and the whole car footprint must fit the corner, not just
 // independent straight-line samples or a teleported change of heading.
 const approach=point(11,58),turning=createDriveState({p:approach,y:vehicleGroundHeight(...approach,0,{modern}),yaw:0,profile:'coupe'});
 let turningIn=false,reachedGarage=false;
 for(let i=0;i<2200;i++){
  const [u,v]=local(turning.x,turning.z);if(v<5.1)turningIn=true;
  const input={forward:turning.speed<2.5,brake:turning.speed>2.7};
  if(turningIn){const error=-Math.PI/2-turning.yaw;input.left=Math.max(0,Math.min(1,-error*3));input.right=Math.max(0,Math.min(1,error*3));}
  frame(turning,input,era);
  if(turningIn&&turning.speed===0&&u<3){reachedGarage=true;break;}
 }
 assert(reachedGarage,'Continuous south approach and driveway turn reaches the closed garage');
 near(turning.yaw,-Math.PI/2,'Car finishes facing the garage',.025);
 near(local(turning.x,turning.z)[1],.95,'Car finishes aligned with the clear inter-car aisle',.15);
 const atGarage=turning.x;frame(turning,{},era);for(let i=0;i<100;i++)frame(turning,{reverse:true},era);
 assert(turning.x>atGarage+1.2/SCALE,'Car backs out after the continuous turn');count.turnTrips++;count.reverseCases++;
 for(const door of [{id:'clear-garage-aisle',p:point(.035,.95)}]){
  const p=[door.p[0]+8.2/SCALE,door.p[1]],car=createDriveState({p,y:.012,yaw:-Math.PI/2,profile:'coupe'});
  for(let i=0;i<240;i++)frame(car,{forward:true},era);
  assert.equal(car.speed,0,door.id+' stops the actual car');
  assert(car.x-carBody(car).halfLength/SCALE>site.origin[0]-.2,'Bumper remains outside the closed garage');
  const stoppedX=car.x;frame(car,{},era);for(let i=0;i<100;i++)frame(car,{reverse:true},era);
  assert(car.x>stoppedX+1.2/SCALE,'Car reverses freely after touching the garage');count.wallStops++;count.reverseCases++;
 }
 for(const s of scenery){
  assert(!collettHouseGroundBlocked(...s.p,0,1.55,.16,true),s.id+' must be pass-through for vehicles');
  near(vehicleSolidHeight(...s.p,modern),collettHouseGroundHeight(...s.p)??0,'Vehicle/camera clearance ignores '+s.id,.025);count.scenerySamples++;
 }
 for(const s of [{id:mailbox.id,p:center(mailbox.bounds)},frontTree]){
  // Cross east-west, clear of the two fixed parked cars in the garage bays.
  const [u,v]=local(...s.p),a=point(u-4.5,v),b=point(u+4.5,v);
  driveStraight(a,b,era,'through '+s.id);count.sceneryTraversals++;
 }
 for(const t of site.trees){assert(collettHouseGroundBlocked(...t.p,0),'Tree stems remain pedestrian obstacles');assert(cameraStreetFixture(...t.p),'Camera recognizes slender tree stems');}
 for(const p of roofPoints){const h=collettHouseRoofHeight(...p);
  near(heightAt(...p,h,0,open,modern),h,'Roof walking support');near(baseFlightSolidHeight(...p,modern),h,'Flight roof height');
  near(vehicleSolidHeight(...p,modern),h,'Vehicle flight roof height');near(groundCameraSolidHeight(...p,modern,false,true),h,'Vehicle camera roof height');count.roofChecks++;
 }
 for(const p of routeSamples([[-375,460],[-375,354],[-350,354],[-350,470]])){
  assert(Number.isFinite(heightAt(...p,0,0,open,modern)),'7-Eleven/hotel access remains walkable');
  assert(Number.isFinite(vehicleGroundHeight(...p,0,{modern})),'7-Eleven/hotel access remains drivable');count.neighborSamples++;
 }
 for(const route of losEncinosPark.walkRoutes)for(const p of routeSamples(route)){
  assert(!collettHouseGroundBlocked(...p,0),'House cannot interfere with existing park routes');count.neighborSamples++;
 }
}
worldDamage.setEra('wilderness');
for(const p of [...roofPoints,...site.garageDoors.map(d=>[d.p[0]-.3/SCALE,d.p[1]])]){
 near(baseFlightSolidHeight(...p,false,true),wildernessSolidHeight(...p),'1880s flight excludes the developed house');
 near(vehicleGroundHeight(...p,0,{wilderness:true}),wildernessHeightAt(...p,0,{vehicle:true}),'1880s driving excludes the developed house');count.wildernessSamples++;
}
assert(!explorationCatalog.areas.some(a=>a.id===site.id),'This visual addition does not change the exploration denominator');
const saved={version:2,discovered:{areas:explorationCatalog.areas.map(a=>a.id),eggs:explorationCatalog.eggs.map(a=>a.id)}};
let journal=JSON.stringify(saved);const storage={getItem:key=>key==='galleria-exploration-v1'?journal:null,setItem:(key,value)=>{assert.equal(key,'galleria-exploration-v1');journal=value;}};
const restored=createExplorationProgress({catalog:explorationCatalog,storage});
assert.deepEqual(restored.snapshot().discovered.areas,saved.discovered.areas,'Saved area discoveries survive');
assert.deepEqual(restored.snapshot().discovered.eggs,saved.discovered.eggs,'Saved stories survive');count.progressCases+=3;
worldDamage.setEra('brick');
let meshes=0,triangles=0;scene.traverse(o=>{assert(!o.isLight,'The house adds no light sources');if(o.isMesh&&o.material!==snow){meshes++;triangles+=(o.geometry.index?.count??o.geometry.attributes.position.count)/3;for(const v of o.geometry.attributes.position.array)assert(Number.isFinite(v),'Finite geometry');}});
for(const m of materials)assert(!m.map,'The house uses geometry and colors with no new image textures');
assert(triangles<24000,'Static house geometry remains compact');
const hash=file=>crypto.createHash('sha256').update(fs.readFileSync(new URL('../'+file,import.meta.url))).digest('hex');
const sourceHashes=Object.fromEntries(['dist/collett-house-plan.mjs','dist/collett-house.mjs','dist/district-plan.mjs','dist/driving.mjs','dist/delorean-flight.mjs','dist/car-camera-clearance.mjs'].map(file=>[file,hash(file)]));
const result={release:177,status:'PASS',scope:'East-facing photo house north of 7-Eleven, exact mesh/support agreement, production driving and neighbor preservation',
 facing:site.facing,bounds:site.bounds,...count,meshes,triangles,materials:materials.size,newImageTextures:0,newLights:0,stats,sourceHashes};
if(process.argv[2]){fs.mkdirSync(path.dirname(process.argv[2]),{recursive:true});fs.writeFileSync(process.argv[2],JSON.stringify(result,null,2)+'\n');}
console.log(JSON.stringify(result,null,2));
