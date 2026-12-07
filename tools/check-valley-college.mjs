import assert from 'node:assert/strict';
import * as T from '../dist/vendor/three.module.min.js';
import {valleyCollege as site,valleyCollegeStops,valleyCollegeHeight,valleyCollegeRoofHeight,valleyCollegeFlightHeight,valleyCollegeCeiling,valleyCollegeGroundBlocked,valleyCollegeContains,valleyCollegeReservedAt,valleyCollegeAthleticsPoint,valleyCollegeAthleticsContains} from '../dist/valley-college-plan.mjs';
import {buildValleyCollege} from '../dist/valley-college.mjs';
import {northRetailSites} from '../dist/north-retail-plan.mjs';
import {fireStationPlan} from '../dist/fire-station-plan.mjs';
import {vanNuysAirport as airportPlan} from '../dist/van-nuys-airport-plan.mjs';
import {regionalAccessRoads} from '../dist/regional-access-plan.mjs';
import {regionalBounds,riverCenterZ} from '../dist/regional-roads-plan.mjs';
import {districtPalms} from '../dist/district-palms-plan.mjs';
import {heightAt,SCALE} from '../dist/plan.mjs';
import {createDriveState,fleetHomes,advanceCar,carBody,toggleVehicleFlight,carExitPoint} from '../dist/driving.mjs';
import {flightSolidHeight} from '../dist/delorean-flight.mjs';
import {worldDamage} from '../dist/world-damage.mjs';

const near=(a,b,label,t=.06)=>assert(Number.isFinite(a)&&Math.abs(a-b)<t,label+': '+a+' vs '+b);
const center=b=>[(b[0]+b[2])/2,(b[1]+b[3])/2];
const inside=(p,b)=>p[0]>=b[0]&&p[0]<=b[2]&&p[1]>=b[1]&&p[1]<=b[3];
const overlaps=(a,b)=>a[0]<b[2]&&a[2]>b[0]&&a[1]<b[3]&&a[3]>b[1];
const clear=()=>false,dt=1/60;
const sceneWalkOnly=process.argv.includes('--scene-walk-only');
assert.deepEqual(valleyCollegeStops.map(s=>s.id),['valley-college','monarch-stadium','gymnastics-building','gymnastics-interior','gymnastics-ropes']);
assert.equal(site.track.lanes,10);assert.equal(site.buildings.length,7);
assert(site.bounds[2]<regionalBounds[2]&&site.bounds[0]>fireStationPlan.bounds[2]);
assert.equal(regionalBounds[2],1595,'The college fits the original eastern world edge');
assert.deepEqual(site.grounds[0],[810,-1520,1462,-875],'The academic quad remains in place');
assert.deepEqual(site.athleticsBounds,[950,-2395,1540,-1620]);
assert.deepEqual(site.track.center,[1220,-2010]);
assert.equal(site.track.axis,'z');assert.equal(site.field.axis,'z');
const extent=points=>[Math.min(...points.map(p=>p[0])),Math.min(...points.map(p=>p[1])),Math.max(...points.map(p=>p[0])),Math.max(...points.map(p=>p[1]))];
const trackBounds=extent(site.track.outline);
near((trackBounds[2]-trackBounds[0])*SCALE,97.4,'The rotated ten-lane track retains its width',.00001);
near((trackBounds[3]-trackBounds[1])*SCALE,181.79,'The rotated ten-lane track retains its length',.00001);
near((site.field.bounds[2]-site.field.bounds[0])*SCALE,48.768,'The full-size field retains its width',.00001);
near((site.field.bounds[3]-site.field.bounds[1])*SCALE,109.728,'The full-size field retains its length',.00001);
assert(valleyCollegeAthleticsContains(...site.stadiumStop.p)&&!valleyCollegeAthleticsContains(...site.visitorStop.p),'The shared classifier separates the northern stadium from the academic quad');
for(const goal of site.goals){near(goal.a[1],goal.b[1],'Rotated goal crossbars run across the field');near(Math.hypot(goal.a[0]-goal.b[0],goal.a[1]-goal.b[1])*SCALE,5.64,'Goal width is unchanged',.00001)}
assert(site.bounds[3]<riverCenterZ(site.bounds[0])-38,'The campus stays north of the LA River');
assert(!overlaps(site.bounds,airportPlan.bounds),'The current northwestern airport is preserved');
for(const retail of northRetailSites)for(const ground of site.grounds)assert(!overlaps(ground,retail.lot),'The occupied campus grounds preserve '+retail.name);
for(const home of fleetHomes)assert(!valleyCollegeReservedAt(...home.p),'The campus overlaps an existing vehicle '+home.id);
for(const palm of districtPalms)assert(!valleyCollegeReservedAt(...palm.p),'A district palm occupies the new campus or approach');
for(const x of [1463,1490,1517])for(let z=-1510;z<-880;z+=10){
 assert.equal(valleyCollegeHeight(x,z,0),undefined,'The existing East Valley street keeps its own support');
 assert.equal(valleyCollegeFlightHeight(x,z),undefined,'No phantom campus solids cover the public street');
 assert(valleyCollegeReservedAt(x,z),'The street remains protected from new palms');
}
for(let x=501;x<=1490;x+=5)for(const z of [-1597,-1580,-1563]){
 assert.equal(valleyCollegeHeight(x,z,0),undefined,'The northern East Valley connector keeps its existing support');
 assert.equal(valleyCollegeFlightHeight(x,z),undefined,'The northern connector has no new campus obstruction');
}
for(const road of regionalAccessRoads)for(let s=1;s<road.points.length;s++){
 const a=road.points[s-1],b=road.points[s],n=Math.ceil(Math.hypot(b[0]-a[0],b[1]-a[1])/6);
 for(let i=0;i<=n;i++){
  const p=a.map((v,j)=>v+(b[j]-v)*i/n);
  assert(!valleyCollegeGroundBlocked(...p,0,3.9,.16),'Existing road blocked by campus: '+road.id+' at '+p);
 }
}

// Render the actual builder to compare visible volumes and sign faces with the
// shared plan, without needing a browser GPU for these geometric assertions.
const scene=new T.Scene(),up=new T.Vector3(0,1,0),maps=[],loaded=[];
const at=(p,y)=>new T.Vector3(p[0]*SCALE,y,p[1]*SCALE);
const material=(name,color,opts={})=>new T.MeshStandardMaterial({name,color,...opts});
function add(g,m,p=new T.Vector3(),q=new T.Quaternion(),scale=new T.Vector3(1,1,1)){
 const mesh=new T.Mesh(g.clone(),m);mesh.position.copy(p);mesh.quaternion.copy(q);mesh.scale.copy(scale);scene.add(mesh);
}
function box(p,y,w,h,d,m,yaw=0){const g=new T.BoxGeometry(w,h,d);add(g,m,at(p,y),new T.Quaternion().setFromAxisAngle(up,yaw));g.dispose()}
function cylinder(p,y,r,h,m){const g=new T.CylinderGeometry(r,r,h,12);add(g,m,at(p,y));g.dispose()}
function beam(a,ay,b,by,r,m,rect=false){const p=at(a,ay),q=at(b,by),v=q.clone().sub(p),g=rect?new T.BoxGeometry(r,v.length(),r):new T.CylinderGeometry(r,r,v.length(),10);add(g,m,p.add(q).multiplyScalar(.5),new T.Quaternion().setFromUnitVectors(up,v.normalize()));g.dispose()}
function panel(a,b,y,h,d,m){const dx=(b[0]-a[0])*SCALE,dz=(b[1]-a[1])*SCALE;box([(a[0]+b[0])/2,(a[1]+b[1])/2],y,Math.hypot(dx,dz),h,d,m,-Math.atan2(dz,dx))}
function shape(poly,holes,y,m){const points=p=>p.map(([x,z])=>new T.Vector2(x*SCALE,-z*SCALE)),s=new T.Shape(points(poly));s.holes=holes.map(p=>new T.Path(points(p)));const g=new T.ShapeGeometry(s);g.rotateX(-Math.PI/2);add(g,m,new T.Vector3(0,y,0));g.dispose()}
function canvasMap(w,h,paint){const g=new Proxy({},{get:()=>()=>{},set:()=>true});paint(g,w,h);const t=new T.CanvasTexture({width:w,height:h});maps.push(t);return t}
function loadTexture(url){loaded.push(url);const t=new T.Texture();t.userData.assetUrl=url;maps.push(t);return t}
buildValleyCollege({material,box,panel,beam,cylinder,shape,add,at,canvasMap,loadTexture});scene.updateMatrixWorld(true);
const ray=new T.Raycaster(),down=new T.Vector3(0,-1,0);
function cast(p,y,direction,max){ray.set(at(p,y),direction);ray.near=.0001;ray.far=max;return ray.intersectObject(scene,true)}
let geometryRays=0,walkingSamples=0,driveRoutes=0,wallStops=0,canopyStops=0,roofLandings=0,underpassChecks=0;
let accessWidthSamples=0;
// The new route is a full-width pedestrian connection around the unchanged
// academic buildings and trees, across the retained northern public road.
for(const route of [site.paths.find(p=>p.id==='north-campus-link'),site.drives[1]])for(let segment=1;segment<route.points.length;segment++){
 const a=route.points[segment-1],b=route.points[segment],dx=b[0]-a[0],dz=b[1]-a[1],length=Math.hypot(dx,dz),n=Math.ceil(length/2),bodyHeight=route===site.drives[1]?3.95:1.64;
 for(let i=0;i<=n;i++)for(const side of [-1,-.5,0,.5,1]){
  const offset=side*route.width/2,p=[a[0]+dx*i/n-dz/length*offset,a[1]+dz*i/n+dx/length*offset];
  assert(!valleyCollegeGroundBlocked(...p,0,bodyHeight,.16),'New campus access has a blocked paved edge at '+p);
  near(heightAt(...p,0,0,false,false),0,'The new route has continuous ground support');accessWidthSamples++;
  if(i%16===0){const hits=cast(p,bodyHeight-.12,down,bodyHeight+.1),floor=hits.find(h=>h.point.y<=.06);assert(floor,'New route paving is visibly continuous at '+p);geometryRays++}
 }
}
for(const s of [...site.solids,...site.roundSolids]){
 const p=s.p||center(s.bounds),top=valleyCollegeFlightHeight(...p),hit=cast(p,top+2,down,top+3)[0];
 assert(hit,'Missing visible solid '+s.id);
 near(hit.point.y,top,'Visible top matches shared solid '+s.id,s.kind==='tree'?.35:s.kind==='rail'?.075:.07);geometryRays++;
}
for(const c of site.crowns){const top=valleyCollegeFlightHeight(...c.p),hit=cast(c.p,top+2,down,top+3)[0];assert(hit);near(hit.point.y,top,'Tree crown matches shared flight volume '+c.id,.35);geometryRays++}
for(const p of [[1172,-1346],[985,-1325],[1325,-1070]]){
 const ceiling=valleyCollegeCeiling(...p,0),hit=cast(p,1.65,up,12)[0];
 assert(hit,'Open canopy has a visible underside');near(hit.point.y,ceiling,'Actual underside matches walking/driving ceiling');
 near(valleyCollegeHeight(...p,0),0,'Pedestrians pass below an open canopy');
 assert.equal(valleyCollegeHeight(...p,0,{vehicle:true,bodyHeight:3.9}),null,'Tall trucks cannot enter the low canopy');geometryRays++;underpassChecks++;
}
for(const sign of site.signs){
 const normal=new T.Vector3(sign.normal[0],0,sign.normal[1]);
 const p=sign.p.map((v,i)=>v+sign.normal[i]*1/SCALE),hit=cast(p,(sign.bottom+sign.top)/2,normal.negate(),2)[0];
 assert.equal(hit?.object.material.name,'Valley College exact '+sign.art+' artwork','The supplied image faces approaching visitors');geometryRays++;
}
for(const p of [[1900,-1210],[2281,-1365],[2281,-1480],[2281,-1140]]){
 assert(!valleyCollegeContains(...p),'The old eastern stadium no longer claims ground');
 assert.equal(valleyCollegeHeight(...p,0),undefined,'The previous stadium leaves no phantom floor');
 assert.equal(valleyCollegeFlightHeight(...p),undefined,'The previous stadium leaves no phantom aircraft obstacle');
 assert.equal(valleyCollegeCeiling(...p,0),Infinity);
}
const crownPoint=[site.trees[20].p[0]+4,site.trees[20].p[1]];
assert(valleyCollegeFlightHeight(...crownPoint)>5&&valleyCollegeCeiling(...crownPoint,0)<10,'Rotated foliage keeps its real aircraft and overhead collision');
assert.equal(valleyCollegeFlightHeight(...crownPoint,{ignoreTrees:true}),0,'The camera-only tree exemption retains the campus ground');
assert.equal(valleyCollegeCeiling(...crownPoint,0,{ignoreTrees:true}),Infinity);
assert(new T.Box3().setFromObject(scene).max.x/SCALE<1595,'All actual campus geometry fits inside the restored eastern boundary');
let triangles=0,artFaces=0;const materials=new Set();
scene.traverse(o=>{
 assert(!o.isLight,'The campus adds no dynamic lights');if(!o.isMesh)return;
 triangles+=(o.geometry.index?.count??o.geometry.attributes.position.count)/3;materials.add(o.material);
 if(o.material.name.startsWith('Valley College exact ')){
  assert(o.material.isMeshBasicMaterial&&!o.material.toneMapped&&!o.material.transparent&&o.material.alphaTest>0,'Exact artwork remains opaque with transparent pixels cut out over its backing');
  const aspect=o.material.name.includes('institutional')?716/200:1110/740;
  near(o.geometry.parameters.width/o.geometry.parameters.height,aspect,'Exact supplied artwork aspect',.00001);artFaces++;
 }
});
assert.equal(artFaces,4);assert.equal(maps.length,4);assert.equal(loaded.length,2);
assert(loaded.some(s=>s.endsWith('/valley-college-art/institutional.png'))&&loaded.some(s=>s.endsWith('/valley-college-art/athletics.jpeg')));
// Release127 adds the hollow gym, its apparatus,726 foam cubes and two modeled
// ropes. Keep a bounded combined-campus budget above the former closed-block cap.
assert(triangles<85000,'Campus and gymnastics building exceed the static triangle budget: '+triangles);

const coupe=fleetHomes[0],baseTruck=fleetHomes.find(h=>h.id==='optimus-prime');
const truck={...baseTruck,id:'college-long-truck-probe',profile:'college-long-truck-probe',power:null};
const finite=car=>assert([car.x,car.z,car.y,car.yaw,car.speed].every(Number.isFinite),'Controller stays finite');
function follow(home,route,era){
 const modern=era==='modern',p=route[0],next=route[1];
 const car=createDriveState({...home,p,y:heightAt(...p,0,0,era==='brick',modern),yaw:Math.atan2(next[0]-p[0],p[1]-next[1])});
 let target=1,stalled=0;
 for(let frame=0;frame<6400&&target<route.length;frame++){
  const p=route[target],distance=Math.hypot(p[0]-car.x,p[1]-car.z)*SCALE;
  if(distance<(target===route.length-1?1.75:2.4)){target++;continue}
  const desired=Math.atan2(p[0]-car.x,car.z-p[1]),error=Math.atan2(Math.sin(desired-car.yaw),Math.cos(desired-car.yaw));
  const speed=Math.abs(error)>.36?3:5,turn=Math.max(-1,Math.min(1,error*4));
  advanceCar(car,{forward:car.speed<speed-.04,brake:car.speed>speed+.12,left:Math.max(0,-turn),right:Math.max(0,turn)},dt,era==='brick',clear,false,modern);
  finite(car);assert(!car.airborne&&Math.abs(car.y)<.20,'Campus driving approaches remain on the ground');
  stalled=car.speed<.02?stalled+1:0;assert(stalled<150,`${era} ${home.name} stalled at ${car.x},${car.z}, heading ${car.yaw}, target ${p}`);
 }
 assert.equal(target,route.length,era+' '+home.name+' completes the continuous campus route');driveRoutes++;
}
for(const era of ['brick','photo','modern']){
 const modern=era==='modern';worldDamage.setEra(era);worldDamage.restoreCurrentEra();
 for(const route of site.walkRoutes)for(const direction of [route,[...route].reverse()]){
  let previous=site.bleachers.some(b=>inside(direction[0],b.bounds))?valleyCollegeRoofHeight(...direction[0]):0;
  for(let segment=1;segment<direction.length;segment++){
   const a=direction[segment-1],b=direction[segment],count=Math.ceil(Math.hypot(b[0]-a[0],b[1]-a[1])/2);
   for(let i=0;i<=count;i++){
    const p=a.map((v,j)=>v+(b[j]-v)*i/count),expected=valleyCollegeHeight(...p,previous)??0,h=heightAt(...p,previous,0,era==='brick',modern);
    near(h,expected,era+' full campus walking path at '+p);previous=h;walkingSamples++;
    if(era==='brick'&&valleyCollegeContains(...p)&&i%5===0){const floor=cast(p,h+1.65,down,1.8)[0];assert(floor&&Math.abs(floor.point.y-h)<.06,'The walking/bleacher support matches the actual mesh');geometryRays++}
   }
  }
 }
 for(const stop of valleyCollegeStops)near(heightAt(...stop.p,stop.height,0,era==='brick',modern),stop.height,'The saved bookmark uses its true ground or bleacher height');
 if(!sceneWalkOnly){
 for(const route of site.driveRoutes)for(const direction of [route,[...route].reverse()])for(const home of [coupe,truck])follow(home,direction,era);
 // Ground-level passage beneath the elevated Union wing remains open while
 // both the low colonnade and the closed library facade stop full car bodies.
 for(const home of [coupe,truck]){
  const car=createDriveState({...home,p:[1167,-1295],y:0,yaw:0});
  for(let i=0;i<720;i++){advanceCar(car,{forward:true},dt,era==='brick',clear,false,modern);finite(car)}
  assert.equal(car.speed,0,'The visible facade/canopy stops an actual vehicle');
  const nose=car.z-carBody(car).halfLength/SCALE,edge=home===truck?-1337:-1358;
  assert(nose>edge-.7&&nose<edge+2,'The body stops at the actual visible edge: '+nose+' vs '+edge);
  if(home===truck)canopyStops++;else wallStops++;
 }
 for(const b of site.buildings.filter(b=>!['union','gymnastics'].includes(b.style)))assert.equal(heightAt(...center(b.volumes[0].bounds),0,0,era==='brick',modern),null,'Closed exterior has no enterable interior: '+b.id);
 near(heightAt(1325,-1070,0,0,era==='brick',modern),0,'The Union upper wing has a real open ground passage');
 for(const [p,roof] of [[[1058,-1420],8.4],[valleyCollegeAthleticsPoint(2015,-1450),8.7]])for(const home of fleetHomes.filter(h=>h.canFly||h.profile==='DeLorean')){
  const car=createDriveState({...home,p,y:roof+6,yaw:0});Object.assign(car,{flightMode:'hover',flightBlend:1,hoverTarget:car.y});
  const request=toggleVehicleFlight(car,clear,modern);assert(request.ok&&request.mode==='landing','A clear real campus roof accepts landing');
  for(let i=0;i<900&&car.flightMode!=='drive';i++)advanceCar(car,{},dt,era==='brick',clear,false,modern);
  assert.equal(car.flightMode,'drive',home.name+' lands on the campus roof');near(car.y,roof,'Aircraft use actual roof support');
  assert(carExitPoint(car,era==='brick',clear,false,modern),'Aircraft roof landing has a safe walking exit');roofLandings++;
 }
 }
}
for(const building of site.buildings)near(flightSolidHeight(...center(building.bounds),false,true),0,'Wilderness hides the campus collision');
worldDamage.restoreCurrentEra();
console.log(JSON.stringify({ok:true,coverage:sceneWalkOnly?'scene-and-walking':'full',buildings:site.buildings.length,trees:site.trees.length,walkingSamples,accessWidthSamples,driveRoutes,wallStops,canopyStops,roofLandings,underpassChecks,geometryRays,triangles,materials:materials.size,textures:maps.length,artFaces}));
