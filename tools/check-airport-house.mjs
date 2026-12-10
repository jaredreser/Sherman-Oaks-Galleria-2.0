// Focused review of the photo-based house east of Van Nuys Airport.
// Geometry rays use the authored meshes, and route checks use real movement.
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';
import * as T from '../dist/vendor/three.module.min.js';
import {airportHouse as site,airportHousePoint as point,airportHouseGroundHeight,airportHouseGroundBlocked,airportHouseHeight,airportHouseRoofHeight,airportHouseFlightHeight,airportHouseCeiling} from '../dist/airport-house-plan.mjs';
import {buildAirportHouse} from '../dist/airport-house.mjs';
import {SCALE,world,heightAt} from '../dist/plan.mjs';
import {createDriveState,advanceCar,carExitPoint,fleetHomes,toggleVehicleFlight} from '../dist/driving.mjs';
import {baseFlightSolidHeight} from '../dist/delorean-flight.mjs';
import {groundCameraSolidHeight,cameraStreetFixture} from '../dist/car-camera-clearance.mjs';
import {worldDamage} from '../dist/world-damage.mjs';
import {vanNuysAirport} from '../dist/van-nuys-airport-plan.mjs';
import {districtPalms} from '../dist/district-palms-plan.mjs';
import {scatteredHouses} from '../dist/scattered-houses-plan.mjs';
import {wildernessHeightAt,wildernessSolidHeight} from '../dist/wilderness.mjs';
import {explorationCatalog,createExplorationObserver} from '../dist/exploration-catalog.mjs';
import {createExplorationProgress} from '../dist/exploration-progress.mjs';

const near=(a,b,label,tol=.025)=>assert(Number.isFinite(a)&&Math.abs(a-b)<=tol,label+': '+a+' versus '+b);
const overlap=(a,b)=>a[0]<b[2]&&a[2]>b[0]&&a[1]<b[3]&&a[3]>b[1];
const center=b=>[(b[0]+b[2])/2,(b[1]+b[3])/2],clear=()=>false;
assert.equal(site.facing,'west');
assert(site.bounds[0]>vanNuysAirport.bounds[2],'House lies east of the airport grounds');
assert((site.bounds[0]-vanNuysAirport.bounds[2])*SCALE<60,'House stays a short distance east of the airport');
assert(site.visitorStop.p[0]<site.building[0]&&site.visitorStop.target[0]>site.visitorStop.p[0],'Arrival looks east toward the west-facing front');
assert.equal(site.buildings.length,2,'Main and rear buildings remain separate');
assert(!overlap(site.buildings[0].bounds,site.buildings[1].bounds),'The rear house is detached');
for(const b of site.buildings){
 assert(!overlap(b.bounds,vanNuysAirport.bounds),'House intrudes into airport');
 for(const h of scatteredHouses)assert(!overlap(b.bounds,h.bounds),'House overlaps existing scattered home '+h.id);
 for(const palm of districtPalms)assert(!airportHouseGroundBlocked(...palm.p,0,1.64,palm.radius??.2),'An existing district palm lies inside an authored solid '+palm.id);
}

const scene=new T.Group(),snowGroup=new T.Group(),materials=new Set();scene.add(snowGroup);snowGroup.visible=false;
const up=new T.Vector3(0,1,0),down=new T.Vector3(0,-1,0),at=(p,y)=>{const [x,z]=world(p);return new T.Vector3(x,y,z)};
const snow=new T.MeshStandardMaterial({name:'Airport house test snow',color:0xffffff,side:T.DoubleSide});
const material=(name,color,options={})=>{const m=new T.MeshStandardMaterial({name,color,...options});materials.add(m);return m;};
function add(g,m,p=new T.Vector3(),q=new T.Quaternion(),s=new T.Vector3(1,1,1)){
 const mesh=new T.Mesh(g.clone(),m);mesh.position.copy(p);mesh.quaternion.copy(q);mesh.scale.copy(s);(m===snow?snowGroup:scene).add(mesh);return mesh;
}
function box(p,y,w,h,d,m,yaw=0){return add(new T.BoxGeometry(w,h,d),m,at(p,y),new T.Quaternion().setFromAxisAngle(up,yaw));}
function panel(a,b,y,h,d,m){const dx=(b[0]-a[0])*SCALE,dz=(b[1]-a[1])*SCALE;return box([(a[0]+b[0])/2,(a[1]+b[1])/2],y,Math.hypot(dx,dz),h,d,m,-Math.atan2(dz,dx));}
function beam(a,ay,b,by,r,m,rect=false){const p=at(a,ay),q=at(b,by),d=q.clone().sub(p);return add(rect?new T.BoxGeometry(r,d.length(),r):new T.CylinderGeometry(r,r,d.length(),10),m,p.add(q).multiplyScalar(.5),new T.Quaternion().setFromUnitVectors(up,d.normalize()));}
function shape(poly,holes,y,m){const pts=p=>p.map(q=>{const [x,z]=world(q);return new T.Vector2(x,-z)}),s=new T.Shape(pts(poly));s.holes=holes.map(p=>new T.Path(pts(p)));const g=new T.ShapeGeometry(s);g.rotateX(-Math.PI/2);return add(g,m,new T.Vector3(0,y,0));}
function quad(points,m){const vertices=[];for(const i of points.length===3?[0,1,2]:[0,1,2,0,2,3])vertices.push(...points[i].toArray());const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(vertices,3));g.computeVertexNormals();return add(g,m);}
const stats=buildAirportHouse({material,box,panel,beam,shape,quad,add,at,snowCaps:snow});scene.updateMatrixWorld(true);
const visible=o=>{for(let p=o;p;p=p.parent)if(!p.visible)return false;return true;},ray=new T.Raycaster();
function cast(p,y,d=down,length=30){ray.set(at(p,y),d);ray.near=.001;ray.far=length;return ray.intersectObject(scene,true).filter(h=>visible(h.object));}
const hard=h=>h.object.material!==snow&&!/foliage|leaves|shrubs|lawn|hedge|cypress|garden/.test(h.object.material.name);
const roof=h=>h.object.material.name==='Airport house gray shingles';
let roofRays=0,wallRays=0,surfaceRays=0,walkSamples=0,driveFrames=0,driveTrips=0,closedStops=0,landings=0,airportSamples=0,wildernessSamples=0;
for(const r of site.roofs){const [w,n,e,s]=r.bounds;
 for(const fx of [.08,.3,.5,.7,.92])for(const fz of [.08,.3,.5,.7,.92]){
  const p=[w+(e-w)*fx,n+(s-n)*fz];
  if(site.fixtures.some(f=>f.id.includes('chimney')&&p[0]>=f.bounds[0]&&p[0]<=f.bounds[2]&&p[1]>=f.bounds[1]&&p[1]<=f.bounds[3]))continue;
  const h=airportHouseRoofHeight(...p),hit=cast(p,h+.6,down,3).find(roof);
  assert(hit,'Missing authored roof at '+p);near(hit.point.y,h,'Roof support matches the actual roof triangles',.025);assert(hit.face.normal.y>0,'Roof triangles face upward');roofRays++;
 }
}
for(const f of site.fixtures.filter(f=>/chimney-cap/.test(f.id))){const p=center(f.bounds),hit=cast(p,f.top+.4,down,.7).find(hard);assert(hit);near(hit.point.y,f.top,'Chimney cap height matches mesh');roofRays++;}
const wallProbes=[
 [[4,-7.3],[4,-5.9],1.8,'main north wall'],[[9,-1],[8,-1],1.5,'main east wall'],
 [[-2.2,4.35],[-.7,4.35],3.3,'front gable triangle'],
 [[14.2,8],[15.6,8],1.8,'rear west wall'],[[20,4.4],[20,5.8],1.8,'rear north wall'],[[26,7],[24.7,7],1.7,'rear east wall']
];
for(const [a0,b0,y,label] of wallProbes){const a=point(...a0),b=point(...b0),d=at(b,y).sub(at(a,y)),hits=cast(a,y,d.clone().normalize(),d.length()).filter(hard);
 assert(hits.length,'Missing finished '+label);assert(airportHouseGroundBlocked(...b,Math.max(0,y-.3),.6),'Collision missing at '+label);wallRays++;
}
for(const p0 of [[-5,.4],[-2,.4],[.25,.4],[3,8.5],[12,8.5]]){const p=point(...p0),h=airportHouseHeight(...p,0),hit=cast(p,1,down,2).find(hard);
 assert(hit,'Missing paving or porch surface at '+p0);near(hit.point.y,h,'Paved surface matches support',.015);surfaceRays++;
}
const porch=point(.25,.4),ceiling=airportHouseCeiling(...porch,.14),underside=cast(porch,1.9,up,2).find(hard);
assert(underside,'Recessed entry has a visible roof underside');near(underside.point.y,ceiling,'Porch clearance matches its visible ceiling',.04);surfaceRays++;
snowGroup.visible=true;
for(const p0 of [[4.2,-1.8],[-1,4.35],[20,7.5]]){const p=point(...p0),h=airportHouseRoofHeight(...p),hit=cast(p,h+.5,down,1)[0];assert.equal(hit?.object.material,snow);near(hit.point.y,h+.014,'Snow follows the pitched roof',.01);}snowGroup.visible=false;

const routeSamples=route=>{const out=[];for(let k=1;k<route.length;k++){const a=route[k-1],b=route[k],n=Math.max(1,Math.ceil(Math.hypot(b[0]-a[0],b[1]-a[1])*SCALE/.16));for(let i=0;i<=n;i++)out.push([a[0]+(b[0]-a[0])*i/n,a[1]+(b[1]-a[1])*i/n]);}return out;};
const yardRoute=[point(10,-4),point(13,-4),point(13,3.9),point(13,8.5)],roofPoints=[[4.2,-1.8],[20,7.5]].map(p=>point(...p));
for(const era of ['brick','photo','modern']){
 worldDamage.setEra(era);const modern=era==='modern',open=era==='brick';
 near(heightAt(...site.visitorStop.p,site.visitorStop.height,0,open,modern),site.visitorStop.height,'Public bookmark has ground support');
 for(const path of [site.walkRoute,yardRoute])for(const reverse of [false,true]){const route=reverse?[...path].reverse():path;let y=airportHouseHeight(...route[0],0)??0;
  for(const p of routeSamples(route)){const next=heightAt(...p,y,0,open,modern);assert(Number.isFinite(next),'Walking route blocked '+JSON.stringify({era,reverse,p,y,next}));assert(Math.abs(next-y)<=.34,'Ordinary step too high');y=next;walkSamples++;}
 }
 for(const b of site.buildings)assert.equal(heightAt(...center(b.bounds),0,0,open,modern),null,'Finished house remains closed');
 for(const p of roofPoints){const h=airportHouseRoofHeight(...p);near(heightAt(...p,h,0,open,modern),h,'Roof walking agrees with visible surface');near(baseFlightSolidHeight(...p,modern),h,'Flight agrees with visible roof');near(groundCameraSolidHeight(...p,modern),h,'Camera agrees with visible roof');}
 for(const t of site.trees){assert(airportHouseGroundBlocked(...t.p,0),'Visible stem blocks bodies');assert(cameraStreetFixture(...t.p),'Chase camera recognizes narrow stem');near(airportHouseFlightHeight(...t.p),t.stemHeight,'Flight includes stem');}
 for(const reverse of [false,true]){const route=site.driveRoute,[a,b]=reverse?[[...route].at(-1),route[0]]:[route[0],route.at(-1)];
  const yaw=Math.atan2(b[0]-a[0],a[1]-b[1]),car=createDriveState({p:a,y:airportHouseGroundHeight(...a)??0,yaw,profile:'coupe'});let best=Infinity;
  for(let i=0;i<1100&&best>.75;i++){advanceCar(car,{forward:true},1/60,open,clear,false,modern);driveFrames++;best=Math.min(best,Math.hypot(car.x-b[0],car.z-b[1])*SCALE);}
  assert(best<=.75,'Car cannot traverse driveway '+JSON.stringify({era,reverse,best,x:car.x,z:car.z}));car.speed=0;assert(carExitPoint(car,open,clear,false,modern),'Driver can exit on the driveway');driveTrips++;
 }
 for(const [p0,label] of [[[10,8.5],'rear house'],[[-4,-3],'main house']]){
  const p=point(...p0),car=createDriveState({p,y:airportHouseGroundHeight(...p)??0,yaw:Math.PI/2,profile:'coupe'}),limit=label==='rear house'?point(15,8.5)[0]:point(0,-3)[0];
  for(let i=0;i<180;i++){advanceCar(car,{forward:true},1/60,open,clear,false,modern);driveFrames++;}assert.equal(car.speed,0,'Car stops at '+label);assert(car.x<limit,'Car crossed closed '+label);const x=car.x;
  for(let i=0;i<100;i++){advanceCar(car,{reverse:true},1/60,open,clear,false,modern);driveFrames++;}assert(car.x<x-3,'Car reverses from '+label);closedStops++;
 }
 const p=roofPoints[0],h=airportHouseRoofHeight(...p),home=fleetHomes.find(h=>h.profile==='DeLorean'),car=createDriveState({...home,p,y:h+5,yaw:Math.PI});Object.assign(car,{flightMode:'hover',flightBlend:1,hoverTarget:car.y});
 const request=toggleVehicleFlight(car,clear,modern);assert(request.ok&&request.mode==='landing','Roof landing can start');for(let i=0;i<900&&car.flightMode!=='drive';i++){advanceCar(car,{},1/60,open,clear,false,modern);driveFrames++;}assert.equal(car.flightMode,'drive','DeLorean lands on the main roof');near(car.y,h,'Roof landing height',.28);landings++;
 for(const p of routeSamples(vanNuysAirport.driveRoute)){assert(!airportHouseGroundBlocked(...p),'New house blocks airport route');assert(Number.isFinite(heightAt(...p,0,0,open,modern)),'Airport route remains walkable');airportSamples++;}
}
worldDamage.setEra('wilderness');
for(const p of roofPoints){near(wildernessHeightAt(...p),0,'No house ground collision in 1880s');near(baseFlightSolidHeight(...p,false,true),wildernessSolidHeight(...p),'1880s flight uses wilderness alone');assert(baseFlightSolidHeight(...p,false,true)<airportHouseRoofHeight(...p),'No invisible developed roof in 1880s');wildernessSamples++;}
const goal=explorationCatalog.areas.filter(a=>a.id===site.id);assert.equal(goal.length,1,'One saved discovery covers both buildings');assert.deepEqual(goal[0].eras,['brick','photo','modern']);assert.equal(goal[0].region,'neighborhoods');assert(!goal[0].requires,'New home does not depend on Hayvenhurst mailbox');
let discoveryCases=0;
for(const era of ['brick','photo','modern','wilderness']){worldDamage.setEra(era);const progress=createExplorationProgress({catalog:explorationCatalog,storage:null}),observer=createExplorationObserver(progress),p=point(-2,.35),height=era==='wilderness'?wildernessHeightAt(...p):heightAt(...p,0,0,era==='brick',era==='modern');observer.sample({era,gx:p[0],gz:p[1],height,yaw:Math.PI/2});assert.equal(progress.has('areas',site.id),era!=='wilderness','Actual discovery observer respects era '+era);discoveryCases++;}
const priorAreas=explorationCatalog.areas.filter(a=>a.id!==site.id).map(a=>a.id),saved={version:1,discovered:{areas:priorAreas,eggs:explorationCatalog.eggs.map(a=>a.id)}};
let journal=JSON.stringify(saved);const storage={getItem:()=>journal,setItem:(key,value)=>{assert.equal(key,'galleria-exploration-v1');journal=value;}},restored=createExplorationProgress({catalog:explorationCatalog,storage});
assert.deepEqual(restored.snapshot().discovered.areas,priorAreas,'Prior area discoveries survive the expansion');assert.deepEqual(restored.snapshot().discovered.eggs,saved.discovered.eggs,'Prior eggs and Valley stories survive');assert(restored.discover('areas',site.id));assert(!restored.discover('areas',site.id),'Both buildings save only once');assert(createExplorationProgress({catalog:explorationCatalog,storage}).has('areas',site.id),'New visit survives reload');discoveryCases+=5;
let meshes=0,triangles=0;scene.traverse(o=>{assert(!o.isLight,'Static house adds no lights');if(o.isMesh&&o.material!==snow){meshes++;triangles+=(o.geometry.index?.count??o.geometry.attributes.position.count)/3;for(const v of o.geometry.attributes.position.array)assert(Number.isFinite(v),'Finite authored geometry');}});
for(const m of materials)assert(!m.map,'House has no new image textures');assert(triangles<24000,'Compact static geometry budget');
const hash=file=>crypto.createHash('sha256').update(fs.readFileSync(new URL('../'+file,import.meta.url))).digest('hex');
const sourceHashes=Object.fromEntries(['dist/airport-house-plan.mjs','dist/airport-house.mjs','dist/district-plan.mjs','dist/driving.mjs','dist/delorean-flight.mjs','dist/car-camera-clearance.mjs'].map(file=>[file,hash(file)]));
const result={release:145,status:'PASS',scope:'Actual photo-house geometry, normal approaches, closed walls, full-body driving, roof landing and airport clearance',facing:site.facing,bounds:site.bounds,roofRays,wallRays,surfaceRays,walkSamples,driveFrames,driveTrips,closedStops,landings,airportSamples,wildernessSamples,discoveryCases,meshes,triangles,materials:materials.size,newTextures:0,newLights:0,stats,sourceHashes};
if(process.argv[2]){fs.mkdirSync(path.dirname(process.argv[2]),{recursive:true});fs.writeFileSync(process.argv[2],JSON.stringify(result,null,2)+'\n');}console.log(JSON.stringify(result,null,2));
