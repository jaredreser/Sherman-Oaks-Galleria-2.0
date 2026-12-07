import assert from 'node:assert/strict';
import {createHash} from 'node:crypto';
import * as T from '../dist/vendor/three.module.min.js';
import {genestaPark as park,genestaParkPoint as point,genestaParkLocal,genestaParkContains,
 genestaParkGroundBlocked,genestaParkVehicleBlocked,genestaParkFlightHeight} from '../dist/genesta-park-plan.mjs';
import {buildGenestaPark} from '../dist/genesta-park.mjs';
import {hayvenhurstCorners} from '../dist/hayvenhurst-corners-plan.mjs';
import {hayvenhurstRoad,venturaCenterZ} from '../dist/road-grid.mjs';
import {neighborhoodBuildings} from '../dist/neighborhood-infill-plan.mjs';
import {districtPalms} from '../dist/district-palms-plan.mjs';
import {scatteredHouses,scatteredHousePoint} from '../dist/scattered-houses-plan.mjs';
import {newcastleTowers,newcastleGroundBlocked} from '../dist/newcastle-towers-plan.mjs';
import {heightAt} from '../dist/plan.mjs';
import {worldDamage} from '../dist/world-damage.mjs';
import {basinWorldBounds} from '../dist/sepulveda-basin-plan.mjs';
import {advanceCar,createDriveState,fleetHomes,carBody} from '../dist/driving.mjs';

const fixturesOnly=process.argv.includes('--fixtures-only'),sceneWalkOnly=process.argv.includes('--scene-walk-only');
const near=(a,b,message,tolerance=.025)=>assert(Number.isFinite(a)&&Math.abs(a-b)<=tolerance,`${message}: ${a} versus ${b}`);

assert(park.lot[2]<hayvenhurstCorners.buildings[0].bounds[0],'Park belongs west of 16501 Ventura');
assert(park.lot[2]<hayvenhurstRoad.centerX-hayvenhurstRoad.halfWidth-5,'Hayvenhurst and its sidewalk stay open');
assert(park.lot[0]>basinWorldBounds[0]&&newcastleTowers.bounds[0]===basinWorldBounds[0],'The apartment backs onto the unchanged western edge');
assert(park.anchor[0]===-1413&&Math.abs(park.anchor[1]-(venturaCenterZ(-1413)-43))<1e-9,'The unchanged park translates 36.27 m east along Ventura');
assert.deepEqual(park.lotLocal,[-26,0,26,60],'Park dimensions stay unchanged');
assert(newcastleTowers.bounds[1]>park.lot[1]&&newcastleTowers.bounds[3]<park.lot[3],'Apartment sits directly west along the park');
assert(park.lotOutline.every(([x,z])=>z<=venturaCenterZ(x)-42.9),'Park is north of Ventura and behind its curb');
for(const b of neighborhoodBuildings){
 const [w,n,e,s]=b.bounds;assert(e<park.lot[0]||w>park.lot[2]||s<park.lot[1]||n>park.lot[3],b.name+' overlaps the park');
}
assert.equal(park.court.length,28);assert.equal(park.court.width,15);assert.equal(park.court.hoops.length,2);
assert.deepEqual(park.court.bounds,[.5,14,15.5,42],'Full-size playing court runs north/south in the eastern park');
assert.deepEqual(park.court.apron,[-2.5,11,18.5,45],'Court keeps three metres of clear apron on every side');
assert.deepEqual(park.paths.map(p=>p.bounds),[[-14.35,0,-11.65,58],[-24,32.4,-2.5,35.1],[-24,57.4,23,59.5]],'Public paths use the western lawn and stay outside the playing court');
assert(park.tables.length>=5&&park.benches.length>=3&&park.trees.length>=9);
const digest=value=>createHash('sha256').update(JSON.stringify(value)).digest('hex');
assert.equal(digest(newcastleTowers),'4d945f9838619c7c1825073369f7b2447d9e3a835699781ff5ca31b15eeba028','Complete apartment plan and public views stay unchanged');
assert.equal(digest(districtPalms),'4b7b4c062aa381cd76a1bcd742c303c67f2dc3850a9946127534bd1c0fd4644f','All 344 existing palms retain their identity, coordinates and appearance');
assert.equal(digest(scatteredHouses),'1d45faa6df436102350fcb55ae88e7d2fee69923dbf4d7303af134a9d64bd03c','All 62 homes retain their identity and complete geometry');
const retainedParkPalms=districtPalms.filter(p=>genestaParkContains(...p.p));
assert.deepEqual(retainedParkPalms.map(p=>p.id),['district-palm-0','district-palm-2','district-palm-4','district-palm-232']);
for(const p of retainedParkPalms){
 assert(!genestaParkGroundBlocked(...p.p,0,3.8),'Retained palm intersects a new park fixture');
 const [u,v]=genestaParkLocal(...p.p),margin=p.radius+.6;
 for(const path of [...park.paths,{bounds:park.court.bounds}]){const [w,n,e,s]=path.bounds;assert(u<w-margin||u>e+margin||v<n-margin||v>s+margin,'Retained palm obstructs a park route or court');}
}
const neighbor=scatteredHouses.find(h=>h.id==='scattered-house-18-1');
const rect=b=>[[b[0],b[1]],[b[2],b[1]],[b[2],b[3]],[b[0],b[3]]];
for(const b of [neighbor.roof,neighbor.porch])for(const p of rect(b).map(q=>scatteredHousePoint(neighbor,...q)))assert(!genestaParkContains(...p),'Moved park reaches neighboring house architecture');
assert(!genestaParkGroundBlocked(...park.visitorStop.p));assert(!genestaParkGroundBlocked(...park.discoveryPoint));

const scene=new T.Scene(),up=new T.Vector3(0,1,0),labels=[],scale=.31;
const at=(p,y)=>new T.Vector3(p[0]*scale,y,p[1]*scale);
function add(g,m,p=new T.Vector3(),q=new T.Quaternion(),s=new T.Vector3(1,1,1)){
 const mesh=new T.Mesh(g.clone(),m);mesh.position.copy(p);mesh.quaternion.copy(q);mesh.scale.copy(s);scene.add(mesh);
}
const material=(name,color,opts={})=>{const m=new T.MeshStandardMaterial({color,...opts});m.name=name;return m};
function box(p,y,w,h,d,m,yaw=0){const g=new T.BoxGeometry(w,h,d);add(g,m,at(p,y),new T.Quaternion().setFromAxisAngle(up,yaw));g.dispose()}
function cylinder(p,y,r,h,m,round=false){const g=new T.CylinderGeometry(r,r,h,round?32:10);add(g,m,at(p,y));g.dispose()}
function beam(a,ay,b,by,r,m,rect=false){const p=at(a,ay),q=at(b,by),d=q.clone().sub(p),g=rect?new T.BoxGeometry(r,d.length(),r):new T.CylinderGeometry(r,r,d.length(),10);add(g,m,p.add(q).multiplyScalar(.5),new T.Quaternion().setFromUnitVectors(up,d.normalize()));g.dispose()}
function panel(a,b,y,h,d,m){const dx=(b[0]-a[0])*scale,dz=(b[1]-a[1])*scale;box([(a[0]+b[0])/2,(a[1]+b[1])/2],y,Math.hypot(dx,dz),h,d,m,-Math.atan2(dz,dx))}
function shape(poly,holes,y,m){const pts=p=>p.map(([x,z])=>new T.Vector2(x*scale,-z*scale));const s=new T.Shape(pts(poly));s.holes=holes.map(p=>new T.Path(pts(p)));const g=new T.ShapeGeometry(s);g.rotateX(-Math.PI/2);add(g,m,new T.Vector3(0,y,0));g.dispose()}
function canvasMap(w,h,paint){const ctx=new Proxy({},{get:(_,k)=>k==='fillText'?s=>labels.push(s):()=>{},set:()=>true});paint(ctx,w,h);return new T.CanvasTexture({width:w,height:h})}
buildGenestaPark({material,box,panel,beam,cylinder,shape,add,at,canvasMap});scene.updateMatrixWorld(true);
const ray=new T.Raycaster(),down=new T.Vector3(0,-1,0),upward=new T.Vector3(0,1,0);
function cast(p,y,dir,max){ray.set(at(p,y),dir);ray.near=.0001;ray.far=max;return ray.intersectObject(scene,true)}
let routeSamples=0,courtSamples=0,fixtureRays=0,vacatedProbes=0,connectorSamples=0,pathWidthSamples=0,paintRays=0,vehicleStops=0,hoverStops=0,escapeCases=0,controllerFrames=0;
const surfaceMesh=scene.children.find(o=>o.isMesh&&o.material.name==='Genesta Park basketball court paving');
assert(surfaceMesh,'Actual court mesh exists');
const floorPoints=[];for(let i=0;i<surfaceMesh.geometry.attributes.position.count;i++){const q=surfaceMesh.localToWorld(new T.Vector3().fromBufferAttribute(surfaceMesh.geometry.attributes.position,i));floorPoints.push(genestaParkLocal(q.x/scale,q.z/scale));}
const actualFloorBounds=[Math.min(...floorPoints.map(p=>p[0])),Math.min(...floorPoints.map(p=>p[1])),Math.max(...floorPoints.map(p=>p[0])),Math.max(...floorPoints.map(p=>p[1]))];
near(actualFloorBounds[2]-actualFloorBounds[0],15,'Rendered court width',.0002);near(actualFloorBounds[3]-actualFloorBounds[1],28,'Rendered court length',.0002);
const apronMesh=scene.children.find(o=>o.isMesh&&o.material.name==='Genesta Park court concrete paving'),apronBox=new T.Box3().setFromObject(apronMesh),apronWest=apronBox.min.x/scale;
const frontageCrownEast=Math.max(...newcastleTowers.trees.filter(t=>t.id.startsWith('front')).map(t=>t.p[0]+t.crown/scale));
const facadeGap=(apronWest-newcastleTowers.building[2])*scale,landscapeGap=(apronWest-frontageCrownEast)*scale;
assert(facadeGap>30&&landscapeGap>24,'A substantial lawn/promenade buffer separates the actual apron and apartment planting');
const poleA=point(...park.court.hoops[0].post),poleB=point(...park.court.hoops[1].post);
assert(Math.abs(poleB[1]-poleA[1])>15*Math.abs(poleB[0]-poleA[0]),'Basket-to-basket direction is north/south');
if(!fixturesOnly){
for(const route of [park.walkRoute,park.picnicRoute])for(let i=1;i<route.length;i++){
 const a=route[i-1],b=route[i],n=Math.ceil(Math.hypot(b[0]-a[0],b[1]-a[1])*scale/.15);
 for(let j=0;j<=n;j++){
  const p=a.map((x,k)=>x+(b[k]-x)*j/n);
  assert(!genestaParkGroundBlocked(...p),'Park route blocked at '+p);
  if(genestaParkContains(...p)){
   const hit=cast(p,1.65,down,1.7)[0];assert(hit&&hit.point.y>=0&&hit.point.y<.06,'A route has no matching visible floor');
   assert(!cast(p,1.78,upward,.42).length,'A public path has low overhead geometry');
  }
  for(const [era,brick,modern] of [['brick',true,false],['photo',false,false],['modern',false,true]]){
   worldDamage.setEra(era);const height=heightAt(...p,0,0,brick,modern);assert(Number.isFinite(height)&&Math.abs(height)<.15,'Actual '+era+' route is blocked');
  }
  routeSamples++;
 }
}
for(let u=.5;u<=15.5;u+=.5)for(let v=14;v<=42;v+=.5){
 // Inset exact boundary probes by one millimetre to avoid Float32 corner
 // roundoff after translating the unchanged court toward the western edge.
 const p=point(Math.max(.501,Math.min(15.499,u)),Math.max(14.001,Math.min(41.999,v)));assert(!genestaParkGroundBlocked(...p),'Court floor is obstructed');
 const hit=cast(p,1.65,down,1.7)[0];assert(hit&&hit.point.y>.025&&hit.point.y<.055,'Court paint/floor height differs from support at '+[u,v]+': '+hit?.point.y);courtSamples++;
}
for(const path of park.paths){const [w,n,e,s]=path.bounds,longU=e-w>s-n,nSteps=Math.ceil(Math.max(e-w,s-n)/.35);
 for(let i=0;i<=nSteps;i++)for(const side of [0,.5,1]){const q=longU?[w+.002+(e-w-.004)*i/nSteps,n+.25+(s-n-.5)*side]:[w+.25+(e-w-.5)*side,n+.002+(s-n-.004)*i/nSteps],p=point(...q);
  assert(!genestaParkGroundBlocked(...p),'Useful path width meets a park fixture');const hit=cast(p,1.65,down,1.7)[0];assert(hit&&hit.object.material.name==='Genesta Park walking path paving','Promenade has continuous visible paving at '+q+': '+hit?.object.material.name);
  for(const [era,brick,modern] of [['brick',true,false],['photo',false,false],['modern',false,true]]){worldDamage.setEra(era);const h=heightAt(...p,0,0,brick,modern);assert(Number.isFinite(h)&&Math.abs(h)<.06,'Promenade edge blocked in '+era);}
  pathWidthSamples++;
 }
}
for(const q of [[3,28],[8,28],[13,28]]){const hit=cast(point(...q),.2,down,.3)[0];assert(hit&&hit.object.material.name==='Genesta Park court line paint','Actual halfway stripe crosses the short direction');paintRays++;}
for(const q of [[8,16.7],[8,39.3]]){const hit=cast(point(...q),.2,down,.3)[0];assert(hit&&hit.object.material.name==='Genesta Park painted court key paving','Both keys rotate with their baskets');paintRays++;}
for(const t of park.tables){
 const p=point(t.u,t.v+.10);assert(genestaParkGroundBlocked(...p)&&genestaParkVehicleBlocked(...p),'Picnic table lacks collision');
 const hit=cast(p,1.5,down,2)[0];assert(hit&&Math.abs(hit.point.y-genestaParkFlightHeight(...p,{ignoreTrees:true}))<.025,'Picnic tabletop matches its fixture volume beneath any oak canopy');assert(genestaParkFlightHeight(...p)>=hit.point.y-.025,'Full flight envelope retains canopy protection above the picnic table');fixtureRays++;
}
for(const b of park.benches){
 const p=point(b.u,b.v+.25);assert(genestaParkGroundBlocked(...p));const hit=cast(p,1.5,down,2)[0];
 assert(hit&&Math.abs(hit.point.y-b.top)<.025&&genestaParkFlightHeight(...p)>=b.top-.01,'Bench top or overhead canopy clearance differs from visible geometry');fixtureRays++;
}
for(const h of park.court.hoops){
 assert(genestaParkGroundBlocked(...point(...h.post)));assert(!genestaParkGroundBlocked(...point(...h.board)),'Walkers must fit below each backboard');
 assert(genestaParkVehicleBlocked(...point(...h.board),2.5,1.5),'Raised vehicle must meet the actual backboard');
 const hit=cast(point(...h.board),4.5,down,2)[0];assert(hit&&Math.abs(hit.point.y-genestaParkFlightHeight(...point(...h.board)))<.025);fixtureRays++;
 const inward=h.board[1]<park.court.center[1]?1:-1;
 for(const side of [-.8,0,.8]){const target=point(h.board[0]+side,h.board[1]),origin=point(h.board[0]+side,h.board[1]+inward*5),d=at(target,3.3).sub(at(origin,3.3)),hit=cast(origin,3.3,d.clone().normalize(),d.length()+.2)[0];assert(hit&&hit.object.material.name==='Genesta Park backboards and netting','Broad backboard face is across the short court direction');near(hit.distance,4.95,'Rendered backboard front plane',.035);assert(genestaParkVehicleBlocked(...target,2.5,1.5),'Rotated board blocks an elevated vehicle');fixtureRays++;}
 const arm=point(h.post[0],(h.post[1]+h.board[1])/2),armHit=cast(arm,4.1,down,1)[0];assert(armHit&&armHit.object.material.name==='Genesta Park park fixture steel','Support arm follows the rotated post/board axis');near(armHit.point.y,3.775,'Actual support arm height',.025);fixtureRays++;
}
for(const p of park.court.lights){const hit=cast(point(...p),8,down,1)[0];assert(hit&&Math.abs(hit.point.y-genestaParkFlightHeight(...point(...p)))<.04);fixtureRays++}
for(const t of park.trees){
 assert(genestaParkGroundBlocked(...t.p));const hit=cast(t.p,t.height+1,down,t.height+2)[0];
 assert(hit&&genestaParkFlightHeight(...t.p)>=hit.point.y-.03,'Oak canopy flight envelope clips visible leaves');fixtureRays++;
 assert.equal(genestaParkFlightHeight(...t.p,{ignoreTrees:true}),undefined,'Ground chase camera must be able to pass under the oak crowns');
}
for(const t of park.tables)assert.equal(genestaParkFlightHeight(...point(t.u,t.v),{ignoreTrees:true}),t.top,'Ignoring tree canopies must preserve furniture protection');
// The west cross-path joins the apartment's real paved entrance. Offset
// samples cover the useful pedestrian width, not only a clear centreline.
const connector=newcastleTowers.entryPath;
assert(Math.hypot(connector[0][0]-point(-24,33.8)[0],connector[0][1]-point(-24,33.8)[1])<.001);
for(let segment=1;segment<connector.length;segment++){
 const a=connector[segment-1],b=connector[segment],dx=b[0]-a[0],dz=b[1]-a[1],length=Math.hypot(dx,dz),count=Math.ceil(length/1.5);
 for(let i=0;i<=count;i++)for(const side of [-1,0,1]){
  const p=[a[0]+dx*i/count-dz/length*side*.95/scale,a[1]+dz*i/count+dx/length*side*.95/scale];
  assert(!genestaParkGroundBlocked(...p)&&!newcastleGroundBlocked(...p),'Shared connector has a visible-object obstruction');
  for(const [era,brick,modern] of [['brick',true,false],['photo',false,false],['modern',false,true]]){worldDamage.setEra(era);const h=heightAt(...p,0,0,brick,modern);assert(Number.isFinite(h)&&Math.abs(h)<.06,'Shared connector is blocked in '+era);}
  connectorSamples++;
 }
}
// Old sign and northern oak positions are clear after their exact translation.
// These points exclude the new apartment footprint and all retained houses.
const oldSign=point(park.sign.u,park.sign.v).map((v,i)=>v-[117,7.02][i]);
for(const p of [oldSign,[-1590.1370119158673,221.50071343606783],[-1446.4856746064502,229.4734721372719]]){
 assert(!newcastleGroundBlocked(...p)&&!genestaParkGroundBlocked(...p),'Vacated park fixture left a ghost obstacle');
 for(const [era,brick,modern] of [['brick',true,false],['photo',false,false],['modern',false,true]]){worldDamage.setEra(era);const h=heightAt(...p,0,0,brick,modern);assert(Number.isFinite(h)&&Math.abs(h)<.06,'Vacated park fixture is blocked in '+era);vacatedProbes++;}
 const hit=cast(p,2.3,down,2.5).find(h=>!h.object.material.name.includes('leaves'));
 assert(!hit||hit.point.y<.06,'Rendered fixture remains at its old location');
}
for(const q of [[-23,19.5],[-19.8,19.5],[-19.18,19.5],[9,19.5],[-24.7,10.5],[10.7,28.5],[-3,40],[-12,53],[-11,3.1],[7.5,45.9]]){
 const p=point(...q);assert(!genestaParkGroundBlocked(...p),'Former fixture retains a ghost ground blocker');
 for(const [era,brick,modern] of [['brick',true,false],['photo',false,false],['modern',false,true]]){worldDamage.setEra(era);near(heightAt(...p,0,0,brick,modern),0,'Former fixture is traversable in '+era,.06);vacatedProbes++;}
 const hit=cast(p,2.3,down,2.5).find(h=>!h.object.material.name.includes('leaves'));assert(!hit||hit.point.y<.06,'Former fixture remains rendered');
}
// Actual oak meshes remain clear of the nearby retained roof and porch.
const housePoints=rect(neighbor.roof).map(q=>scatteredHousePoint(neighbor,...q));
const houseBox=new T.Box3(new T.Vector3(Math.min(...housePoints.map(p=>p[0]))*scale,0,Math.min(...housePoints.map(p=>p[1]))*scale),new T.Vector3(Math.max(...housePoints.map(p=>p[0]))*scale,neighbor.height+neighbor.roofLift+.15,Math.max(...housePoints.map(p=>p[1]))*scale));
scene.traverse(o=>{if(o.isMesh&&o.material.name.includes('mature oak'))assert(!new T.Box3().setFromObject(o).intersectsBox(houseBox),'Moved oak intersects retained neighboring roof');});
}
if(!sceneWalkOnly){
 // Each start is clear of other furniture. Independent horizontal mesh rays
 // locate the visible contact face before exercising the real car controller.
 const fixtures=[];
 for(const [i,h] of park.court.hoops.entries()){
  const inward=h.board[1]<park.court.center[1]?1:-1;
  fixtures.push({name:'post '+i,start:[h.post[0]-8.5,h.post[1]],target:h.post,y:0,rayY:1.5,material:'Genesta Park park fixture steel'});
  fixtures.push({name:'backboard '+i,start:[h.board[0],h.board[1]+inward*7.5],target:h.board,y:3.65,rayY:3.7,material:'Genesta Park backboards and netting'});
  fixtures.push({name:'rim '+i,start:[h.rim[0],h.rim[1]+inward*7.18],target:h.rim,y:2.4,rayY:3.05,material:'Genesta Park basketball rims'});
 }
 for(const [i,p] of park.court.lights.entries())fixtures.push({name:'light '+i,start:p[0]>0?[p[0]-8,p[1]]:[p[0],p[1]-8],target:p,y:0,rayY:1.5,material:'Genesta Park park fixture steel'});
 const home=fleetHomes.find(h=>h.profile==='DeLorean'),dt=1/60,clear=()=>false;
 for(const era of ['brick','photo','modern'])for(const fixture of fixtures){
  worldDamage.setEra(era);worldDamage.restoreCurrentEra();const modern=era==='modern',open=era==='brick',p=point(...fixture.start),target=point(...fixture.target),dx=target[0]-p[0],dz=target[1]-p[1],distance=Math.hypot(dx,dz),yaw=Math.atan2(dx,-dz),direction=new T.Vector3(dx,0,dz).normalize();
  const face=cast(p,fixture.rayY,direction,distance*scale+.5)[0];assert(face&&face.object.material.name===fixture.material,'Approach ray first meets actual '+fixture.name);fixtureRays++;
  const car=createDriveState({...home,p,y:fixture.y,yaw});if(fixture.y)Object.assign(car,{flightMode:'hover',flightBlend:1,hoverTarget:fixture.y,flightTakeoff:false});
  for(let frame=0;frame<300;frame++){advanceCar(car,{forward:true},dt,open,clear,false,modern);controllerFrames++;}
  const moved=((car.x-p[0])*dx+(car.z-p[1])*dz)/distance*scale,gap=face.distance-moved-carBody(car).halfLength;
  assert.equal(car.speed,0,`${era} actual ${fixture.name} stops the vehicle`);assert(moved>1,'Vehicle approaches '+fixture.name+' from a clear start');
  assert(gap>=-.08&&gap<=.5,`${era} ${fixture.name} contact follows visible geometry, gap ${gap}`);near(car.y,fixture.y,'Vehicle does not jump onto '+fixture.name,.03);
  if(fixture.y)hoverStops++;else vehicleStops++;
  const before=[car.x,car.z];for(let frame=0;frame<150;frame++){advanceCar(car,{reverse:true},dt,open,clear,false,modern);controllerFrames++;}
  const escape=((before[0]-car.x)*dx+(before[1]-car.z)*dz)/distance*scale;assert(escape>1.5,'Vehicle can reverse away from '+fixture.name);escapeCases++;
 }
}
assert(labels.includes('GENESTA PARK')&&labels.includes('ENCINO'));
let triangles=0;const mats=new Set(),textures=new Set();scene.traverse(o=>{assert(!o.isLight,'The park adds no dynamic GPU lights');if(!o.isMesh)return;triangles+=(o.geometry.index?.count??o.geometry.attributes.position.count)/3;mats.add(o.material);if(o.material.map)textures.add(o.material.map)});
assert(triangles<18000,'Park exceeds the small static scenery budget');assert(textures.size===1);
worldDamage.restoreCurrentEra();
console.log(JSON.stringify({coverage:fixturesOnly?'fixtures':sceneWalkOnly?'scene-and-walking':'full',routeSamples,courtSamples,paintRays,fixtureRays,pathWidthSamples,connectorSamples,vacatedProbes,vehicleStops,hoverStops,escapeCases,controllerFrames,facadeGap,landscapeGap,triangles,materials:mats.size,textures:textures.size,hoops:2,trees:park.trees.length,tables:park.tables.length,benches:park.benches.length,retainedParkPalms:retainedParkPalms.length}));
console.log('Genesta Park passed: full-size north/south court, broad lawn/promenade, rotated paint/boards/rims/lamps, real vehicle contacts and escapes, preserved neighbors and clear former fixture locations.');
