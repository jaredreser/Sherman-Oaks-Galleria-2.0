import assert from 'node:assert/strict';
import {setHayvenhurstRevealed} from '../dist/hayvenhurst-reveal.mjs';
// This fixture verifies the authored house after the mailbox has revealed it.
setHayvenhurstRevealed(true);
import * as T from '../dist/vendor/three.module.min.js';
import {hayvenhurstHouse as site,southernHouseReservedAt,southernHouseHeight,southernHouseGroundHeight,
 southernHouseGroundBlocked,southernHouseRoofHeight,southernHouseCeiling,southernHouseInPolygon} from '../dist/hayvenhurst-house-plan.mjs';
import {buildHayvenhurstHouse} from '../dist/hayvenhurst-house.mjs';
import {buildDistrictPalms} from '../dist/district-palms.mjs';
import {districtPalms,districtPalmSolidHeight} from '../dist/district-palms-plan.mjs';
import {SCALE,heightAt,world} from '../dist/plan.mjs';
import {createDriveState,advanceCar,fleetHomes,toggleVehicleFlight,carExitPoint} from '../dist/driving.mjs';
import {baseFlightSolidHeight} from '../dist/delorean-flight.mjs';
import {groundCameraSolidHeight,cameraStreetFixture} from '../dist/car-camera-clearance.mjs';
import {hayvenhurstRoad} from '../dist/road-grid.mjs';
import {scatteredHouses} from '../dist/scattered-houses-plan.mjs';
import {worldDamage} from '../dist/world-damage.mjs';
const near=(a,b,what,tolerance=.025)=>assert(Number.isFinite(a)&&Math.abs(a-b)<=tolerance,what+': '+a+' versus '+b);
const clear=()=>false;
assert(site.building[0]>hayvenhurstRoad.centerX+hayvenhurstRoad.turnRadius,'House is east of the southern turnaround');
assert(site.bounds[3]<1520,'House remains inside the existing southern map edge');
for(const p of districtPalms)if(southernHouseReservedAt(...p.p,6))assert(site.palms.includes(p),'Generated stem survives inside new house garden');
assert.equal(districtPalms.length,343,'The ranch across the street reserves one former garden palm; all four original house palms remain');
assert.equal(scatteredHouses.length,62,'All 62 retained scattered homes remain');
const scene=new T.Group(),snowGroup=new T.Group(),materials=new Set(),up=new T.Vector3(0,1,0),down=new T.Vector3(0,-1,0);
scene.add(snowGroup);snowGroup.visible=false;
const at=(p,y)=>{const a=world(p);return new T.Vector3(a[0],y,a[1])};
const snow=new T.MeshStandardMaterial({name:'Hayvenhurst test snow',color:0xffffff,side:T.DoubleSide});
const material=(name,color,options={})=>{const m=new T.MeshStandardMaterial({name,color,...options});materials.add(m);return m};
function add(g,m,p=new T.Vector3(),q=new T.Quaternion(),s=new T.Vector3(1,1,1)){
 const mesh=new T.Mesh(g.clone(),m);mesh.position.copy(p);mesh.quaternion.copy(q);mesh.scale.copy(s);(m===snow?snowGroup:scene).add(mesh);return mesh;
}
function box(p,y,w,h,d,m,yaw=0){add(new T.BoxGeometry(w,h,d),m,at(p,y),new T.Quaternion().setFromAxisAngle(up,yaw))}
function panel(a,b,y,h,d,m){const dx=(b[0]-a[0])*SCALE,dz=(b[1]-a[1])*SCALE;box([(a[0]+b[0])/2,(a[1]+b[1])/2],y,Math.hypot(dx,dz),h,d,m,-Math.atan2(dz,dx))}
function beam(a,ay,b,by,r,m,rect=false){const p=at(a,ay),q=at(b,by),d=q.clone().sub(p);add(rect?new T.BoxGeometry(r,d.length(),r):new T.CylinderGeometry(r,r,d.length(),10),m,p.add(q).multiplyScalar(.5),new T.Quaternion().setFromUnitVectors(up,d.normalize()))}
function shape(poly,holes,y,m){const pts=p=>p.map(q=>{const a=world(q);return new T.Vector2(a[0],-a[1])}),s=new T.Shape(pts(poly));s.holes=holes.map(p=>new T.Path(pts(p)));const g=new T.ShapeGeometry(s);g.rotateX(-Math.PI/2);add(g,m,new T.Vector3(0,y,0))}
function quad(points,m){const positions=[];for(const i of points.length===3?[0,1,2]:[0,1,2,0,2,3])positions.push(...points[i].toArray());const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(positions,3));g.computeVertexNormals();add(g,m)}
const stats=buildHayvenhurstHouse({material,box,panel,beam,shape,quad,add,at,snowCaps:snow});
const palms=buildDistrictPalms({parent:scene,at});scene.updateMatrixWorld(true);
const ray=new T.Raycaster(),visible=o=>{for(let p=o;p;p=p.parent)if(!p.visible)return false;return true};
function cast(p,y,direction,distance){ray.set(at(p,y),direction);ray.near=.001;ray.far=distance;return ray.intersectObject(scene,true).filter(h=>visible(h.object))}
let roofRays=0,wallRays=0,surfaceRays=0,accessRays=0,walkingSamples=0,routes=0,stops=0,landings=0,controllerFrames=0;
// Actual hip meshes, their overhangs and chimney are compared with the shared
// walking/flight formula, including intersections between the two lower roofs.
for(const r of site.roofs){
 const [w,n,e,s]=r.bounds;
 for(const fx of [.03,.18,.5,.82,.97])for(const fz of [.04,.22,.5,.78,.96]){
  const p=[w+(e-w)*fx,n+(s-n)*fz],h=southernHouseRoofHeight(...p);
  const hit=cast(p,h+1,down,2).find(h=>h.object.material.name?.includes('Hayvenhurst house'));
  assert(hit,'Missing actual hip roof at '+p);near(hit.point.y,h,'Exact hip roof support',.018);roofRays++;
 }
}
const chimney=cast([-897.5,1376.5],7,down,4)[0];near(chimney.point.y,5.52,'Chimney cap shared top');roofRays++;
for(const [a,b,y] of [[[-990,1312],[-980,1312],1.2],[[-992,1312],[-980,1312],4.6],
 [[-892,1288],[-892,1305],1.5],[[-876,1360],[-890,1360],1.5],[[-919,1385],[-900,1385],1.5]]){
 const d=at(b,y).sub(at(a,y)),hit=cast(a,y,d.clone().normalize(),d.length()).find(h=>['Hayvenhurst house warm tan stucco','Hayvenhurst house cream fascia and garage','Hayvenhurst house shaded corner glass'].includes(h.object.material.name));
 assert(hit,'Actual wall missing at '+a);const gx=hit.point.x/SCALE+150,gz=hit.point.z/SCALE+195;
 assert(southernHouseGroundBlocked(gx,gz,Math.max(0,y-.5),1),'Visible wall must have matching body collision '+JSON.stringify({a,gx,gz,y}));wallRays++;
}
// Verify the cream-framed blank upper panel is stucco, not a glass wall.
const panelHit=cast([-993,1312.5],4.62,new T.Vector3(1,0,0),4)[0];
assert.equal(panelHit.object.material.name,'Hayvenhurst house warm tan stucco');
for(const x of [-1030,-1020,-1010,-1000,-989])for(const z of [1305,1312,1319]){
 const hit=cast([x,z],.7,down,1)[0];assert(hit,'Driveway has no visible support');
 near(hit.point.y,southernHouseGroundHeight(x,z),'Driveway mesh follows actual slope',.008);surfaceRays++;
}
for(const p of site.stairs){
 const x=(p.bounds[0]+p.bounds[2])/2,z=1343,hit=cast([x,z],2,down,3)[0];
 near(hit.point.y,p.top,'Stone stair tread matches support',.009);surfaceRays++;
}
for(const p of [[-984,1343],[-999,1343]]){
 const expected=p[0]>-988?1.2:.6,hit=cast(p,3.4,down,4)[0];near(hit.point.y,expected,'Stair landing support');surfaceRays++;
}
for(const z of [1340,1343,1346]){
 const hits=cast([-1027,z],1.9,new T.Vector3(1,0,0),(-979+1027)*SCALE);
 assert.equal(hits.length,0,'Clear head-level entrance approach '+z);accessRays++;
}
const header=cast([-986.5,1312],1.7,up,2)[0];near(header.point.y,southernHouseCeiling(-986.5,1312,0),'Visible garage overhang clearance',.04);
const gateHit=cast([-980,1343],2.21,new T.Vector3(1,0,0),2)[0];assert(gateHit,'Closed entry gate has visible metal');
assert(southernHouseGroundBlocked(-977,1343,1.2),'Closed gate must stop an approaching walker');
// The deck hole, water, basin and coping must each be physically present. A
// plan coordinate inside the kidney cutout cannot have a rectangle over it.
const pool=site.pool;
for(const p of [[-940,1374],[-940,1365],[-942,1385]]){
 assert(southernHouseInPolygon(...p,pool.outline));
 const hits=cast(p,1,down,2).filter(h=>h.object.material.name?.includes('Hayvenhurst house'));
 near(hits[0].point.y,pool.waterHeight,'Visible open water surface');
 const basin=hits.find(h=>h.object.material.name==='Hayvenhurst house pool basin');assert(basin);near(basin.point.y,pool.floorHeight,'Actual pool basin support');
 near(southernHouseGroundHeight(...p),pool.floorHeight,'Shared shallow pool basin');surfaceRays+=2;
}
for(const i of [2,13,26,38]){
 const a=pool.outline[i],b=pool.coping[i],p=[(a[0]+b[0])/2,(a[1]+b[1])/2],hit=cast(p,1,down,2)[0];
 near(hit.point.y,pool.copingHeight,'Kidney coping matches support',.008);surfaceRays++;
}
for(const p of [[-967,1359],[-919,1368],[-945,1397]]){
 const hit=cast(p,1,down,2)[0];near(hit.point.y,pool.deckHeight,'Open pool deck',.008);surfaceRays++;
}
snowGroup.visible=true;
for(const p of [[-970,1312.5],[-925,1312],[-896.5,1360]]){
 const h=southernHouseRoofHeight(...p),hit=cast(p,h+.5,down,1)[0];assert.equal(hit.object.material,snow);near(hit.point.y,h+.014,'Hip snow follows roof',.003);
}snowGroup.visible=false;

for(const era of ['brick','photo','modern']){
 worldDamage.setEra(era);const modern=era==='modern',open=era==='brick';
 near(heightAt(...site.visitorStop.p,0,0,open,modern),0,'Bookmark is on real level ground');
 for(const direction of [1,-1])for(const z of [1340.1,1343,1345.9]){
  let y=direction===1?-.11:1.2;
  for(let i=0;i<=98;i++){
   const x=direction===1?-1028+i*.5:-979-i*.5,next=heightAt(x,z,y,0,open,modern);
   assert(Number.isFinite(next),'Actual stair route blocked '+JSON.stringify({era,x,z,y,next}));
   assert(Math.abs(next-y)<=.34,'Stair route contains an excessive step');y=next;walkingSamples++;
  }
  near(y,direction===1?1.2:-.11,'Stair route reaches expected endpoint',.015);
 }
 for(let x=-972;x<=-914;x+=1)for(const z of [1356,1374,1392]){
  const h=heightAt(x,z,0,0,open,modern);
  assert(Number.isFinite(h),'Open courtyard or shallow pool has an invisible blocker');walkingSamples++;
 }
 for(const p of [[-1000,1405],[-980,1420],[-870,1370],[-981,1280]]){
  near(heightAt(...p,0,0,open,modern),0,'Clear outside garden passage');walkingSamples++;
 }
 for(const p of [[-980,1312],[-925,1312],[-895,1360]])assert.equal(heightAt(...p,0,0,open,modern),null,'Solid house body blocks walking');
 assert.equal(heightAt(-977,1343,1.2,0,open,modern),null,'Gate remains closed');
 for(const p of [[-970,1312.5],[-925,1314],[-896.5,1360]]){
  const h=southernHouseRoofHeight(...p);near(heightAt(...p,h,0,open,modern),h,'Walking support follows actual hip roof');
  near(baseFlightSolidHeight(...p,modern),h,'Flight and camera share hip roof');near(groundCameraSolidHeight(...p,modern),h,'Chase camera uses actual roof');
 }
 for(const palm of site.palms){
  assert.equal(heightAt(...palm.p,0,0,open,modern),null,'Visible palm stem blocks walking');
  assert(southernHouseGroundBlocked(...palm.p),'House car support includes authored stems');
  near(districtPalmSolidHeight(...palm.p),palm.height,'Exact palm stem flight height');assert(cameraStreetFixture(...palm.p));
 }
 // Real full-body trips cover arrival from the street and both open yard
 // passages. Both bodies reverse along the short sloping garage approach.
 for(const body of [undefined,{halfLength:4.7,halfWidth:1.23,height:3.8,wheelbase:5.1}]){
  for(const route of [[[-1060,1250],[-1060,1365]],[[-1053,1312],[-1007,1312]],[[-1017,1438],[-853,1438]],[[-858,1285],[-858,1432]]])for(const backwards of [false,true]){
   const [a,b]=backwards?[route[1],route[0]]:route,yaw=Math.atan2(b[0]-a[0],a[1]-b[1]);
   const car=createDriveState({p:a,y:heightAt(...a,0,0,open,modern),yaw,profile:body?'truck':'coupe',...(body?{body}:{})});
   let best=Infinity;
   for(let i=0;i<950&&best>1.8;i++){
    advanceCar(car,{forward:true},1/60,open,clear,false,modern);controllerFrames++;
    best=Math.min(best,Math.hypot(car.x-b[0],car.z-b[1])*SCALE);
   }
   assert(best<=1.8,'Full-body approach/yard route blocked '+JSON.stringify({era,truck:!!body,a,b,best}));
   car.speed=0;assert(carExitPoint(car,open,clear,false,modern),'Safe exit from house approach');routes++;
  }
 }
 for(const [p,y,label,maxX,body] of [
  [[-1038,1312],-.11,'closed garage',-991,undefined],
  [[-1038,1312],-.11,'projecting upper floor',-1002,{halfLength:4.7,halfWidth:1.23,height:3.8,wheelbase:5.1}],
  [[-1033,1354],0,'tall front palm',-1009,undefined],
  [[-997,1343],.6,'closed raised gate',-981,undefined]
 ]){
  const car=createDriveState({p,y,yaw:Math.PI/2,profile:body?'truck':'coupe',...(body?{body}:{})});
  for(let i=0;i<240;i++){advanceCar(car,{forward:true},1/60,open,clear,false,modern);controllerFrames++}
  assert.equal(car.speed,0,'Car stops at '+label);assert(car.x<maxX,'Car passes through '+label+' '+car.x);
  const stoppedX=car.x;for(let i=0;i<180;i++){advanceCar(car,{reverse:true},1/60,open,clear,false,modern);controllerFrames++}
  assert(car.x<stoppedX-8,'Cannot reverse away from '+label);stops++;
 }
 const home=fleetHomes.find(h=>h.profile==='DeLorean'),p=[-925,1314],h=southernHouseRoofHeight(...p);
 const car=createDriveState({...home,p,y:h+5,yaw:Math.PI/2});Object.assign(car,{flightMode:'hover',flightBlend:1,hoverTarget:car.y});
 const request=toggleVehicleFlight(car,clear,modern);assert(request.ok&&request.mode==='landing');
 for(let i=0;i<900&&car.flightMode!=='drive';i++){advanceCar(car,{},1/60,open,clear,false,modern);controllerFrames++}
 assert.equal(car.flightMode,'drive','DeLorean lands on actual lower hip roof');near(car.y,h,'Hip roof landing elevation',.28);landings++;
}
let triangles=0;for(const mesh of scene.children)if(mesh.isMesh)triangles+=(mesh.geometry.index?.count??mesh.geometry.attributes.position.count)/3;
assert.equal(materials.size,16);for(const m of materials)assert(!m.map,'No new image textures for the house');
assert(triangles<15000,'Modest exterior geometry budget');assert.equal(new Set(palms.children.map(mesh=>mesh.geometry)).size,5,'Authored palms reuse the five existing shapes across spatial batches');
console.log(JSON.stringify({ok:true,...stats,triangles,roofRays,wallRays,surfaceRays,accessRays,walkingSamples,routes,stops,landings,controllerFrames,districtPalms:districtPalms.length}));
