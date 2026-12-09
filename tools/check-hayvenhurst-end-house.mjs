import assert from 'node:assert/strict';
import {setHayvenhurstRevealed} from '../dist/hayvenhurst-reveal.mjs';
// This fixture verifies the authored house after the mailbox has revealed it.
setHayvenhurstRevealed(true);
import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';
import * as T from '../dist/vendor/three.module.min.js';
import {hayvenhurstEndHouse as site,endHouseHeight,endHouseGroundHeight,endHouseGroundBlocked,endHouseRoofHeight,endHouseFlightHeight,endHouseCeiling,endHouseReservedAt,endHouseInPolygon,endHouseDrivewayHeight,endHouseApproachHeight} from '../dist/hayvenhurst-end-house-plan.mjs';
import {buildHayvenhurstEndHouse} from '../dist/hayvenhurst-end-house.mjs';
import {hayvenhurstHouse} from '../dist/hayvenhurst-house-plan.mjs';
import {hayvenhurstRanch} from '../dist/hayvenhurst-ranch-plan.mjs';
import {hayvenhurstRoad} from '../dist/road-grid.mjs';
import {districtPalms} from '../dist/district-palms-plan.mjs';
import {scatteredHouses} from '../dist/scattered-houses-plan.mjs';
import {SCALE,world,heightAt} from '../dist/plan.mjs';
import {createDriveState,advanceCar,carExitPoint,fleetHomes,toggleVehicleFlight} from '../dist/driving.mjs';
import {baseFlightSolidHeight} from '../dist/delorean-flight.mjs';
import {groundCameraSolidHeight,cameraStreetFixture} from '../dist/car-camera-clearance.mjs';
import {worldDamage} from '../dist/world-damage.mjs';

const near=(a,b,label,tol=.025)=>assert(Number.isFinite(a)&&Math.abs(a-b)<=tol,label+': '+a+' versus '+b);
const overlap=(a,b)=>a[0]<b[2]&&a[2]>b[0]&&a[1]<b[3]&&a[3]>b[1];
const center=b=>[(b[0]+b[2])/2,(b[1]+b[3])/2];
assert.equal(site.facing,'north');
assert.equal(site.visitorStop.p[0],hayvenhurstRoad.centerX,'Arrival is centered on the existing road');
assert(site.visitorStop.p[1]<site.building[1]&&site.visitorStop.target[1]>site.visitorStop.p[1],'North-facing facade is approached from the north');
assert(site.building[0]<hayvenhurstRoad.centerX&&site.building[2]>hayvenhurstRoad.centerX,'House closes the street end between the retained east and west houses');
assert(site.bounds[3]<=1462&&site.building[3]<=1432,'South wall leaves the existing east-neighbor truck route open');
assert.equal(site.stairs.length,8);assert.equal(site.trees.length,3);
assert(site.stairs[0].bounds[1]>=1381.5,'First riser clears the retained north-facing truck at the street end');
for(const w of site.walls){assert(!overlap(w.bounds,hayvenhurstHouse.bounds));assert(!overlap(w.bounds,hayvenhurstRanch.bounds));}
for(const h of scatteredHouses)assert(!overlap(site.building,h.bounds),'New building overlaps existing scattered house '+h.id);
for(const p of districtPalms)assert(!endHouseReservedAt(...p.p,6),'Generated palm intrudes into new parcel '+p.id);
assert.equal(districtPalms.length,343,'All existing district palms remain');
const scene=new T.Group(),snowGroup=new T.Group();scene.add(snowGroup);snowGroup.visible=false;
const up=new T.Vector3(0,1,0),down=new T.Vector3(0,-1,0),materials=new Set();
const at=(p,y)=>{const [x,z]=world(p);return new T.Vector3(x,y,z)};
const snow=new T.MeshStandardMaterial({name:'End house test snow',color:0xffffff,side:T.DoubleSide});
const material=(name,color,opts={})=>{const m=new T.MeshStandardMaterial({name,color,...opts});materials.add(m);return m;};
function add(g,m,p=new T.Vector3(),q=new T.Quaternion(),s=new T.Vector3(1,1,1)){
 const mesh=new T.Mesh(g.clone(),m);mesh.position.copy(p);mesh.quaternion.copy(q);mesh.scale.copy(s);(m===snow?snowGroup:scene).add(mesh);return mesh;
}
function box(p,y,w,h,d,m,yaw=0){return add(new T.BoxGeometry(w,h,d),m,at(p,y),new T.Quaternion().setFromAxisAngle(up,yaw));}
function panel(a,b,y,h,d,m){const dx=(b[0]-a[0])*SCALE,dz=(b[1]-a[1])*SCALE;return box([(a[0]+b[0])/2,(a[1]+b[1])/2],y,Math.hypot(dx,dz),h,d,m,-Math.atan2(dz,dx));}
function beam(a,ay,b,by,r,m,rect=false){const p=at(a,ay),q=at(b,by),d=q.clone().sub(p);return add(rect?new T.BoxGeometry(r,d.length(),r):new T.CylinderGeometry(r,r,d.length(),10),m,p.add(q).multiplyScalar(.5),new T.Quaternion().setFromUnitVectors(up,d.normalize()));}
function shape(poly,holes,y,m){const pts=p=>p.map(q=>{const [x,z]=world(q);return new T.Vector2(x,-z)}),s=new T.Shape(pts(poly));s.holes=holes.map(p=>new T.Path(pts(p)));const g=new T.ShapeGeometry(s);g.rotateX(-Math.PI/2);return add(g,m,new T.Vector3(0,y,0));}
const stats=buildHayvenhurstEndHouse({material,box,panel,beam,shape,add,at,snowCaps:snow});scene.updateMatrixWorld(true);
const visible=o=>{for(let p=o;p;p=p.parent)if(!p.visible)return false;return true;},ray=new T.Raycaster();
function cast(p,y,d,length){ray.set(at(p,y),d);ray.near=.001;ray.far=length;return ray.intersectObject(scene,true).filter(h=>visible(h.object));}
const hard=h=>h.object.material.name?.startsWith('Hayvenhurst end house ')&&!/shade tree|garden leaves|garden shrubs/.test(h.object.material.name);
let roofRays=0,surfaceRays=0,wallRays=0,walkSamples=0,driveFrames=0,driveTrips=0,garageStops=0,landings=0;
for(const r of site.roofs){
 const [w,n,e,s]=r.bounds;
 for(const fx of [.03,.15,.3,.5,.7,.85,.97])for(const fz of [.03,.16,.33,.5,.67,.84,.97]){
  const p=[w+(e-w)*fx,n+(s-n)*fz],h=endHouseRoofHeight(...p),hit=cast(p,h+.45,down,1).find(hard);
  assert(hit,'Missing actual roof surface at '+p);near(hit.point.y,h,'Actual hip triangles match roof support',.018);roofRays++;
 }
}
for(const f of site.fixtures.filter(f=>f.id.endsWith('chimney-cap'))){const p=center(f.bounds),hit=cast(p,f.top+.5,down,1).find(hard);near(hit.point.y,endHouseRoofHeight(...p),'Chimney cap support',.008);roofRays++;}
for(const [a,b,y] of [
 [[-1033,1393],[-1033,1401],2.2],[[-1071,1394],[-1071,1403],2.2],[[-1060,1394],[-1060,1404],2.2],
 [[-1093,1396],[-1093,1405],2.4],[[-1017,1415],[-1027,1415],2.4],[[-1112,1414],[-1102,1414],2.4],[[-1064,1438],[-1064,1427],2.4]
]){
 const d=at(b,y).sub(at(a,y));assert(cast(a,y,d.clone().normalize(),d.length()).some(hard),'Closed exterior wall missing at '+a);
 assert(endHouseGroundBlocked(...b,1.2),'Visible house wall lacks matching collision');wallRays++;
}
for(const f of [...site.stairs,...site.gardens,site.fixtures.find(f=>f.id==='entry-terrace')]){
 for(const fx of [.2,.5,.8]){const p=[f.bounds[0]+(f.bounds[2]-f.bounds[0])*fx,(f.bounds[1]+f.bounds[3])/2],hit=cast(p,f.top+.30,down,.6).find(hard);assert(hit);near(hit.point.y,f.top,'Actual raised surface and brick tread match support',.012);surfaceRays++;}
}
for(const [poly,height,xs,zs] of [[site.driveway.outline,endHouseDrivewayHeight,[-1098,-1090,-1082,-1073],[1357,1365,1373,1378,1385,1390,1395]],[site.approach.outline,endHouseApproachHeight,[-1062,-1056,-1050],[1357,1365,1375,1380]]]){
 for(const x of xs)for(const z of zs)if(endHouseInPolygon(x,z,poly)&&!site.fixtures.some(f=>x>=f.bounds[0]-.5&&x<=f.bounds[2]+.5&&z>=f.bounds[1]-.5&&z<=f.bounds[3]+.5)){
  const expected=height(z),hit=cast([x,z],expected+.28,down,.6).find(hard);assert(hit,'Missing paved surface');near(hit.point.y,expected,'Piecewise grade matches rendered surface',.012);surfaceRays++;
 }
}
snowGroup.visible=true;
for(const p of [[-1093,1413],[-1065,1414],[-1030,1412]]){const h=endHouseRoofHeight(...p),hit=cast(p,h+.5,down,1)[0];assert.equal(hit.object.material,snow);near(hit.point.y,h+.015,'Snow follows exact low hip roof',.006);}snowGroup.visible=false;
const clamp=(v,a,b)=>Math.max(a,Math.min(b,v)),angle=a=>Math.atan2(Math.sin(a),Math.cos(a));
for(const era of ['brick','photo','modern']){
 worldDamage.setEra(era);const modern=era==='modern',open=era==='brick';
 near(heightAt(...site.visitorStop.p,site.visitorStop.height,0,open,modern),site.visitorStop.height,'Supported public arrival',.002);
 for(const direction of [1,-1]){
  const route=direction===1?site.walkRoute:[...site.walkRoute].reverse();let y=direction===1?-.11:1.2;
  for(let k=1;k<route.length;k++){const a=route[k-1],b=route[k],steps=Math.ceil(Math.hypot(b[0]-a[0],b[1]-a[1])*2);
   for(let i=0;i<=steps;i++){const t=i/steps,p=[a[0]+(b[0]-a[0])*t,a[1]+(b[1]-a[1])*t],h=heightAt(...p,y,0,open,modern);assert(Number.isFinite(h),'Actual walking route blocked '+JSON.stringify({era,p,y,h}));assert(Math.abs(h-y)<=.34);y=h;walkSamples++;}
  }near(y,direction===1?1.2:-.11,'Supported arrival and return endpoints',.01);
 }
 for(const w of site.walls)assert.equal(heightAt(...center(w.bounds),1.2,0,open,modern),null,'Closed house stays non-enterable');
 for(const p of [[-1093,1413],[-1065,1414],[-1030,1412]]){
  const h=endHouseRoofHeight(...p);near(heightAt(...p,h,0,open,modern),h,'Walking matches the roof');near(baseFlightSolidHeight(...p,modern),h,'Flight uses the exact hip roof');near(groundCameraSolidHeight(...p,modern),h,'Ground camera uses the roof');
 }
 for(const t of site.trees){
  assert.equal(heightAt(...t.p,t.base,0,open,modern),null,'Visible mature stem blocks walking');assert(cameraStreetFixture(...t.p),'Ground camera treats the slender stem as a street fixture');near(endHouseFlightHeight(...t.p),t.stemHeight,'Tree flight clearance');
  assert(groundCameraSolidHeight(...t.p,modern)<t.stemHeight,'Ground camera can pass the slender stem');
 }
 // Actual car dynamics follow the curved, sloped garage approach in both
 // directions. No test teleportation or manual heading updates are used.
 for(const backwards of [false,true]){
  const route=backwards?[...site.driveRoute].reverse():site.driveRoute,[a,b]=route;
  const car=createDriveState({p:a,y:endHouseGroundHeight(...a)??heightAt(...a,0,0,open,modern),yaw:Math.atan2(b[0]-a[0],a[1]-b[1]),profile:'coupe'});
  let index=1,reached=false;
  for(let i=0;i<1800;i++){
   while(index<route.length-1&&Math.hypot(car.x-route[index][0],car.z-route[index][1])*SCALE<1.65)index++;
   const goal=route[index],distance=Math.hypot(car.x-goal[0],car.z-goal[1])*SCALE;
   if(index===route.length-1&&distance<.8){reached=true;break;}
   const turn=clamp(angle(Math.atan2(goal[0]-car.x,car.z-goal[1])-car.yaw)*2.2,-1,1);
   advanceCar(car,{forward:Math.abs(car.speed)<2.1,left:Math.max(0,-turn),right:Math.max(0,turn),brake:Math.abs(car.speed)>2.5},1/60,open,()=>false,false,modern);driveFrames++;
  }
  assert(reached,'Real car cannot follow the garage approach '+JSON.stringify({era,backwards,x:car.x,z:car.z}));car.speed=0;assert(carExitPoint(car,open,()=>false,false,modern),'No safe exit after stopping on the house approach');driveTrips++;
 }
 const garageCar=createDriveState({p:[-1093,1386],y:endHouseGroundHeight(-1093,1386),yaw:Math.PI,profile:'coupe'});
 for(let i=0;i<240;i++){advanceCar(garageCar,{forward:true},1/60,open,()=>false,false,modern);driveFrames++;}
 assert.equal(garageCar.speed,0,'Car stops at closed garage');assert(garageCar.z<1394,'Car entered closed garage');const stopped=garageCar.z;
 for(let i=0;i<130;i++){advanceCar(garageCar,{reverse:true},1/60,open,()=>false,false,modern);driveFrames++;}
 assert(garageCar.z<stopped-3,'Car can reverse away from garage');garageStops++;
 const home=fleetHomes.find(h=>h.profile==='DeLorean');
 for(const [p,h,label,yaw] of [[[-1093,1389],endHouseGroundHeight(-1093,1389),'cross-slope driveway',Math.PI/2],[[-1065,1414],endHouseRoofHeight(-1065,1414),'low hip roof',Math.PI]]){
  const car=createDriveState({...home,p,y:h+5,yaw});Object.assign(car,{flightMode:'hover',flightBlend:1,hoverTarget:car.y});
  const request=toggleVehicleFlight(car,()=>false,modern);assert(request.ok&&request.mode==='landing','DeLorean cannot begin landing on '+label);
  for(let i=0;i<900&&car.flightMode!=='drive';i++){advanceCar(car,{},1/60,open,()=>false,false,modern);driveFrames++;}
  assert.equal(car.flightMode,'drive','DeLorean completes landing on '+label);near(car.y,h,'Landing height matches '+label,.28);landings++;
 }
}
let meshes=0,triangles=0;scene.traverse(o=>{if(o.isMesh&&o.material!==snow){meshes++;triangles+=(o.geometry.index?o.geometry.index.count:o.geometry.attributes.position.count)/3;}});
for(const m of materials)assert(!m.map,'No new image textures for this house');assert(triangles<18000,'Bounded scenery geometry budget');
const hash=file=>crypto.createHash('sha256').update(fs.readFileSync(new URL(file,import.meta.url))).digest('hex');
const receipt={release:131,status:'PASS',scope:'North-facing end house, actual mesh surfaces, stairs, curved vehicle approaches, closed garage and flight landings',facing:site.facing,bounds:site.bounds,building:site.building,roofRays,surfaceRays,wallRays,walkSamples,driveTrips,driveFrames,garageStops,landings,meshes,triangles,materials:materials.size,newTextures:0,stats,visitorStop:site.visitorStop,sourceHashes:{'dist/hayvenhurst-end-house-plan.mjs':hash('../dist/hayvenhurst-end-house-plan.mjs'),'dist/hayvenhurst-end-house.mjs':hash('../dist/hayvenhurst-end-house.mjs'),'dist/driving.mjs':hash('../dist/driving.mjs'),'dist/delorean-flight.mjs':hash('../dist/delorean-flight.mjs')}};
if(process.argv[2]){fs.mkdirSync(path.dirname(process.argv[2]),{recursive:true});fs.writeFileSync(process.argv[2],JSON.stringify(receipt,null,2)+'\n');}
console.log(JSON.stringify(receipt,null,2));
