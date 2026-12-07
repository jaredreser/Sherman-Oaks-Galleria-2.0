import assert from 'node:assert/strict';
import * as T from '../dist/vendor/three.module.min.js';
import {fashionSquare as site,fashionSquarePoint as A,fashionSquareZ as Z,fashionSquareStops,fashionSquareFerrariParking,fashionSquareHeight,fashionSquareInside,fashionSquareContains,fashionSquareReservedAt,fashionSquareGroundBlocked,fashionSquareRoofHeight,fashionSquareFlightHeight,fashionSquareCeiling,fashionSquareCameraFixture} from '../dist/fashion-square-plan.mjs';
import {backgroundBuildings} from '../dist/district-scenery.mjs';
import {buildFashionSquare} from '../dist/fashion-square.mjs';
import {casaDeCadillac} from '../dist/casa-de-cadillac-plan.mjs';
import {mcgeesStorage,mcgeesGroundBlocked} from '../dist/mcgees-storage-plan.mjs';
import {buildMcgeesStorage} from '../dist/mcgees-storage.mjs';
import {districtPalms} from '../dist/district-palms-plan.mjs';
import {regionalAccessRoads} from '../dist/regional-access-plan.mjs';
import {regionalRoads} from '../dist/regional-roads-plan.mjs';
import {heightAt,SCALE} from '../dist/plan.mjs';
import {createDriveState,fleetHomes,advanceCar,carBody,toggleVehicleFlight,carExitPoint} from '../dist/driving.mjs';
import {flightSolidHeight} from '../dist/delorean-flight.mjs';
import {worldDamage} from '../dist/world-damage.mjs';

const near=(a,b,label,t=.055)=>assert(Number.isFinite(a)&&Math.abs(a-b)<t,label+': '+a+' vs '+b);
const center=b=>[(b[0]+b[2])/2,(b[1]+b[3])/2],clear=()=>false;
const sceneWalkOnly=process.argv.includes('--scene-walk-only');
assert.deepEqual(fashionSquareStops.map(s=>s.id),['fashion-square','fashion-square-court']);
assert.equal(site.courtStop.outdoor,false);assert.equal(site.visitorStop.outdoor,true);
assert.deepEqual(site.bounds,[850,-395,1570,360],'The inland mall clears the original frontage and the freeway');
assert.deepEqual(site.northEntry,[1490,-360],'The retained East Valley road connection does not move');
assert.equal(site.southEntry[0],1360,'The Ventura connection continues to clear named frontage');
assert.deepEqual(site.drives.map(d=>d.width),[28,36,36],'Lane widths stay full-size');
assert.equal(site.fountain.radius,5.2,'The fountain stays round and full-size');
assert.equal(site.storefronts.length,20,'The occupied retail fronts belong to the shared plan');
assert.equal(site.storefronts.filter(s=>s.court).length,10,'Ten display fronts face the fountain court');
assert.deepEqual(new Set(site.storefronts.filter(s=>s.court).map(s=>s.category)),new Set(site.shopCategories),'Every court frontage has a distinct useful display category');
assert(!site.paths.some(p=>p.id==='concourse-west'||p.id==='concourse-east'),'No path still directs visitors into a former blind arm');
for(const p of [[1520,40],[1610,40],[1830,40],[1920,40]].map(A)){
 assert(fashionSquareGroundBlocked(...p),'The old blind hallway is occupied by its retail wing');
 assert(!fashionSquareInside(...p),'The old blind hallway is no longer public circulation');
}
for(const side of [-230,284].map(Z)){
 const posts=site.bollards.filter(b=>b.p[1]===side);assert.equal(posts.length,8,'A narrower entrance uses fewer full-size posts');
 near((posts[1].p[0]-posts[0].p[0])*SCALE,1.86,'Original bollard spacing stays accessible',1e-9);
}
assert.equal(fashionSquareFerrariParking.apron[2]-fashionSquareFerrariParking.apron[0],36,'The Ferrari parking pocket is not narrowed');
for(const s of site.solids)assert(s.bounds[0]>=site.bounds[0]&&s.bounds[2]<=site.bounds[2],'Mall fixture lies inside restored parcel: '+s.id);
const frontage=[{bounds:[815,405.5,935,486.5],height:9},{bounds:[965,371,1105,451],height:8}];
for(const original of frontage){
 assert.deepEqual(backgroundBuildings.find(b=>b.bounds.every((v,i)=>v===original.bounds[i])),original,'Restore the original frontage dimensions and height');
 for(const p of [center(original.bounds),[original.bounds[0],original.bounds[1]],[original.bounds[2],original.bounds[3]]]){
  assert(!fashionSquareContains(...p),'Mall ownership must not override restored Ventura frontage');
  assert.equal(fashionSquareHeight(...p,0),undefined);
 }
}
for(const road of regionalRoads)for(const [x,z] of road.points)for(const dz of [-road.halfWidth,0,road.halfWidth])
 assert(!fashionSquareContains(x,z+dz),'The north parking parcel must not claim freeway support');
assert.equal(fleetHomes.filter(h=>h.id==='ferris-ferrari').length,1);
assert.deepEqual(fleetHomes.find(h=>h.id==='ferris-ferrari').p,fashionSquareFerrariParking.p);
assert(casaDeCadillac.lot[0]-site.southApproach[2]>40,'The entire south road stays west of Casa de Cadillac');
for(const p of districtPalms)assert(!fashionSquareReservedAt(...p.p),'Unreserved district palm at '+p.p);
for(const h of fleetHomes.filter(h=>h.id!=='ferris-ferrari'))assert(!fashionSquareContains(...h.p),'Mall occupies existing vehicle home '+h.id);
for(const road of regionalAccessRoads)for(let i=1;i<road.points.length;i++){
 const a=road.points[i-1],b=road.points[i],count=Math.ceil(Math.hypot(b[0]-a[0],b[1]-a[1])/8);
 for(let j=0;j<=count;j++){const p=a.map((v,k)=>v+(b[k]-v)*j/count);assert(!fashionSquareGroundBlocked(...p,0,3.9,.16),'Mall blocks retained road '+road.id)}
}
for(const road of site.drives)for(let i=1;i<road.points.length;i++){
 const a=road.points[i-1],b=road.points[i],dx=b[0]-a[0],dz=b[1]-a[1],length=Math.hypot(dx,dz),steps=Math.ceil(length/3);
 for(let j=0;j<=steps;j++)for(const offset of [0,road.width/2-.8,-road.width/2+.8]){
  const p=[a[0]+dx*j/steps-dz/length*offset,a[1]+dz*j/steps+dx/length*offset];
  assert(!fashionSquareGroundBlocked(...p,0,3.9,.16),'Visible fixture intrudes into full mall road width '+road.id+' at '+p);
 }
}

const scene=new T.Scene(),common=new T.Group(),historic=new T.Group(),modern=new T.Group(),snowGroup=new T.Group();
scene.add(common,historic,modern,snowGroup);modern.visible=false;snowGroup.visible=false;
let active=common;const up=new T.Vector3(0,1,0),maps=[],texts=[];
const snow=new T.MeshBasicMaterial({name:'Test shared snow caps',color:0xffffff,side:T.DoubleSide});
const at=(p,y)=>new T.Vector3(p[0]*SCALE,y,p[1]*SCALE);
const material=(name,color,opts={})=>new T.MeshStandardMaterial({name,color,...opts});
function add(g,m,p=new T.Vector3(),q=new T.Quaternion(),scale=new T.Vector3(1,1,1)){
 const mesh=new T.Mesh(g.clone(),m);mesh.position.copy(p);mesh.quaternion.copy(q);mesh.scale.copy(scale);(m===snow?snowGroup:active).add(mesh);
}
function box(p,y,w,h,d,m,yaw=0){const g=new T.BoxGeometry(w,h,d);add(g,m,at(p,y),new T.Quaternion().setFromAxisAngle(up,yaw));g.dispose()}
function cylinder(p,y,r,h,m,round=false){const g=new T.CylinderGeometry(r,r,h,round?32:10);add(g,m,at(p,y));g.dispose()}
function beam(a,ay,b,by,r,m,rect=false){const p=at(a,ay),q=at(b,by),v=q.clone().sub(p),g=rect?new T.BoxGeometry(r,v.length(),r):new T.CylinderGeometry(r,r,v.length(),10);add(g,m,p.add(q).multiplyScalar(.5),new T.Quaternion().setFromUnitVectors(up,v.normalize()));g.dispose()}
function panel(a,b,y,h,d,m){const dx=(b[0]-a[0])*SCALE,dz=(b[1]-a[1])*SCALE;box([(a[0]+b[0])/2,(a[1]+b[1])/2],y,Math.hypot(dx,dz),h,d,m,-Math.atan2(dz,dx))}
function shape(poly,holes,y,m){const points=p=>p.map(([x,z])=>new T.Vector2(x*SCALE,-z*SCALE)),s=new T.Shape(points(poly));s.holes=holes.map(p=>new T.Path(points(p)));const g=new T.ShapeGeometry(s);g.rotateX(-Math.PI/2);add(g,m,new T.Vector3(0,y,0));g.dispose()}
function canvasMap(w,h,paint){const g=new Proxy({font:'',measureText:t=>({width:t.length*48}),fillText:t=>texts.push(t)},{get:(obj,k)=>k in obj?obj[k]:()=>{},set:(obj,k,v)=>(obj[k]=v,true)});paint(g,w,h);const map=new T.CanvasTexture({width:w,height:h});maps.push(map);return map}
function variant(group,fn){const old=active;active=group;fn();active=old}
const stats=buildFashionSquare({material,box,panel,beam,cylinder,shape,add,at,canvasMap,snowCaps:snow,historic:fn=>variant(historic,fn),modernOnly:fn=>variant(modern,fn)});
scene.updateMatrixWorld(true);const ray=new T.Raycaster(),down=new T.Vector3(0,-1,0);
const visible=o=>{for(let p=o;p;p=p.parent)if(!p.visible)return false;return true};
function cast(p,y,direction,max){ray.set(at(p,y),direction);ray.near=.0001;ray.far=max;return ray.intersectObject(scene,true).filter(h=>visible(h.object))}
let geometryRays=0,walkingSamples=0,drives=0,closedStops=0,canopyStops=0,bollardStops=0,landings=0,snowRays=0,retainedStorageStops=0;
for(const s of [...site.solids,...site.roundSolids]){
 const p=s.p||center(s.bounds),top=fashionSquareFlightHeight(...p),hit=cast(p,top+2,down,top+3)[0];
 assert(hit,'Missing actual solid '+s.id);near(hit.point.y,top,'Shared and rendered top '+s.id,.065);geometryRays++;
}
for(const p of [[1720,160],[1720,-140],[1720,0],[1670,0],[1770,90],[1720,270],[2085,268],[2050,263]].map(A)){
 const expected=fashionSquareCeiling(...p,0),hit=cast(p,1.64,up,16)[0];assert(hit,'Missing real overhead surface');near(hit.point.y,expected,'Exact roof/canopy underside');geometryRays++;
}
for(const p of [[2047,274],[2123,274]].map(A)){
 assert.equal(fashionSquareCeiling(...p,0),Infinity,'The curved canopy does not occupy its old rectangle corners');
 near(fashionSquareHeight(...p,0,{vehicle:true,bodyHeight:3.95}),0,'A tall truck fits beside the curved canopy');
 assert(!cast(p,1.64,up,6).length,'There is no invisible canopy at an open corner');geometryRays++;
}
for(const p of [[1660,-10],[1670,0],[1720,0],[1770,90],[1780,100]].map(A)){
 const top=fashionSquareRoofHeight(...p),hit=cast(p,top+1,down,2)[0];near(hit.point.y,top,'Gabled skylight surface uses the true slope');geometryRays++;
}
// Exact-era face groups and UV crop ratios protect legibility without stretching
// atlas words to each signboard's different physical aspect ratio.
for(const era of ['brick','photo','modern']){
 historic.visible=era!=='modern';modern.visible=era==='modern';
 for(const sign of site.signs.filter(s=>s.art!=='fashion-square')){
  const p=sign.p.map((v,i)=>v+sign.normal[i]/SCALE),dir=new T.Vector3(-sign.normal[0],0,-sign.normal[1]);
  const hit=cast(p,sign.bottom+sign.height/2,dir,2)[0];assert(hit?.object.material===undefined||hit.object.material.name==='Fashion Square opaque legible signs');
  assert(hit&&hit.object.parent===(era==='modern'?modern:historic),'Only the correct era anchor lettering faces the viewer');geometryRays++;
 }
}
historic.visible=true;modern.visible=false;
scene.traverse(o=>{if(!o.isMesh||o.material.name!=='Fashion Square opaque legible signs')return;
 const uv=o.geometry.attributes.uv,us=[],vs=[];for(let i=0;i<uv.count;i++){us.push(uv.getX(i));vs.push(uv.getY(i))}
 const aspect=(Math.max(...us)-Math.min(...us))*2048/((Math.max(...vs)-Math.min(...vs))*maps[0].image.height);
 near(aspect,o.geometry.parameters.width/o.geometry.parameters.height,'Sign glyphs retain physical aspect',.0003);
 assert(o.material.isMeshBasicMaterial&&!o.material.toneMapped&&!o.material.transparent,'Sign materials remain legible');
});
assert(texts.includes('The Broadway')&&texts.includes('Bullock’s')&&texts.includes('bloomingdale’s')&&texts.includes('macy’s'));
for(const shop of site.storefronts){
 const n=shop.normal,front=shop.p.map((v,i)=>v+n[i]*(shop.depth+.25)/SCALE),dir=new T.Vector3(-n[0],0,-n[1]);
 const window=cast(front,1.3,dir,.6)[0];
 assert(window&&window.object.material.name==='Fashion Square display window glazing','An actual glazed merchandise case faces the public space: '+shop.id);
 near(window.distance,.25,'Glazing follows the real case projection',.015);geometryRays++;
 assert(fashionSquareGroundBlocked(...shop.p.map((v,i)=>v+n[i]*(shop.depth-.03)/SCALE)), 'Visible case stops walking: '+shop.id);
 const signEye=shop.p.map((v,i)=>v+n[i]*1.4/SCALE),sign=cast(signEye,4.57,dir,1.6)[0];
 assert(sign&&sign.object.material===letteringMaterial(),'Every occupied front has its visible category sign: '+shop.id);geometryRays++;
}
function letteringMaterial(){let result;scene.traverse(o=>{if(o.isMesh&&o.material.name==='Fashion Square opaque legible signs')result=o.material});return result}
for(const light of site.lights){
 assert(fashionSquareCameraFixture(...light.p));assert(fashionSquareGroundBlocked(...light.p));
 assert(fashionSquareFlightHeight(...light.p)>7);
 near(fashionSquareFlightHeight(...light.p,{ignoreStreetFixtures:true}),0,'Camera-only lamp exception');
 assert.equal(fashionSquareCeiling(...light.p,0,{ignoreStreetFixtures:true}),Infinity);
}
for(const p of [[1720,270],[1520,40],[1720,160],[1670,0],[1720,0],[1770,90],[1350,-60],[2085,268]].map(A)){
 snowGroup.visible=true;const top=fashionSquareRoofHeight(...p),hit=cast(p,top+1,down,2)[0];assert(hit?.object.material===snow);near(hit.point.y,top+.015,'Snow follows the actual roof',.002);snowRays++;
}snowGroup.visible=false;
assert(!cast(site.ferrariParking.p,1.6,down,2).length,'The existing Ferrari apron owns its exact parking surface hole');
// Body and floor rays cover the Ferrari's departure branch, not just its spawn.
for(const [a,b] of [[[site.ferrariParking.apron[2]+2,site.ferrariParking.p[1]],site.ferrariParking.exitRoute[1]],[site.ferrariParking.exitRoute[1],site.ferrariParking.exitRoute[2]]]){
 const steps=Math.ceil(Math.hypot(b[0]-a[0],b[1]-a[1])/3);
 for(let i=0;i<=steps;i++){
  const p=a.map((v,j)=>v+(b[j]-v)*i/steps),floor=cast(p,1.6,down,1.8)[0];assert(floor&&floor.point.y>=0&&floor.point.y<.06,'Ferrari exit has real pavement');
  for(const dir of [new T.Vector3(1,0,0),new T.Vector3(-1,0,0),new T.Vector3(0,0,1),new T.Vector3(0,0,-1)])assert(!cast(p,.7,dir,.95).length,'Ferrari body clearance matches the actual mesh');geometryRays+=5;
 }
}
const storageRearWall=mcgeesStorage.point(-8,29.9),openMallPavement=[1280,Z(460)];
assert(mcgeesGroundBlocked(...storageRearWall));
assert(!fashionSquareContains(...storageRearWall),'The retained storage rear corner is outside mall ownership');
assert.equal(fashionSquareHeight(...storageRearWall,0),undefined,'Mall ground cannot override the retained wall');
for(const snowy of [false,true]){
 snowGroup.visible=snowy;
 assert(!cast(storageRearWall,1.64,down,2).length,'No mall grass or Snow triangles fill the storage notch');geometryRays++;
 const hit=cast(openMallPavement,1.64,down,2)[0];assert(hit&&hit.point.y>=0&&hit.point.y<.06,'Adjacent mall parking remains paved');geometryRays++;
}
snowGroup.visible=false;
const storageGroup=new T.Group();scene.add(storageGroup);
variant(storageGroup,()=>buildMcgeesStorage({material,box,panel,beam,cylinder,shape,add,at,canvasMap:(w,h)=>new T.CanvasTexture({width:w,height:h})}));
scene.updateMatrixWorld(true);
const storageRoofHit=cast(storageRearWall,mcgeesStorage.roof+1,down,2)[0];
assert(storageRoofHit&&storageRoofHit.object.parent===storageGroup,'The retained storage shell owns its rear corner mesh');
near(storageRoofHit.point.y,mcgeesStorage.roof,'The original storage roof remains at its real height',.05);geometryRays++;
scene.remove(storageGroup);
let triangles=0;const materials=new Set();scene.traverse(o=>{assert(!o.isLight);if(o.isMesh){triangles+=(o.geometry.index?.count??o.geometry.attributes.position.count)/3;materials.add(o.material)}});
assert(triangles<40000,'Mall static geometry exceeds its budget: '+triangles);assert.equal(maps.length,1);

const coupe=fleetHomes[0],baseTruck=fleetHomes.find(h=>h.id==='optimus-prime');
const truck={...baseTruck,id:'fashion-square-truck-probe',profile:'fashion-square-truck-probe',power:null};
function follow(home,route,era){
 const modern=era==='modern',p=route[0],n=route[1],car=createDriveState({...home,p,y:heightAt(...p,0,0,era==='brick',modern),yaw:Math.atan2(n[0]-p[0],p[1]-n[1])});
 let target=1,stalled=0;
 for(let frame=0;frame<12000&&target<route.length;frame++){
  const p=route[target],distance=Math.hypot(p[0]-car.x,p[1]-car.z)*SCALE;
  if(distance<(target===route.length-1?1.9:2.5)){target++;continue}
  const wanted=Math.atan2(p[0]-car.x,car.z-p[1]),error=Math.atan2(Math.sin(wanted-car.yaw),Math.cos(wanted-car.yaw)),turn=Math.max(-1,Math.min(1,error*4)),speed=Math.abs(error)>.35?3:7;
  advanceCar(car,{forward:car.speed<speed-.07,brake:car.speed>speed+.15,left:Math.max(0,-turn),right:Math.max(0,turn)},1/30,era==='brick',clear,false,modern);
  assert([car.x,car.z,car.y,car.yaw,car.speed].every(Number.isFinite));assert(!car.airborne&&Math.abs(car.y)<.2);
  stalled=car.speed<.02?stalled+1:0;assert(stalled<90,`${era} ${home.name} stalled at ${car.x},${car.z}, heading ${car.yaw}, target ${p}`);
 }
 assert.equal(target,route.length,'Continuous full mall route completes');drives++;
}
for(const era of ['brick','photo','modern']){
 const modern=era==='modern';worldDamage.setEra(era);worldDamage.restoreCurrentEra();
 for(const route of site.walkRoutes)for(const direction of [route,[...route].reverse()]){
  let previous=0;
  for(let s=1;s<direction.length;s++){
   const a=direction[s-1],b=direction[s],count=Math.ceil(Math.hypot(b[0]-a[0],b[1]-a[1])/2);
   for(let i=0;i<=count;i++){
    const p=a.map((v,j)=>v+(b[j]-v)*i/count),h=heightAt(...p,previous,0,era==='brick',modern);near(h,0,era+' actual mall walk at '+p);previous=h;walkingSamples++;
    if(era==='brick'&&i%5===0){const floor=cast(p,1.65,down,1.8)[0];assert(floor&&floor.point.y>=0&&floor.point.y<.06,'Walk route has real floor or paving');geometryRays++}
   }
  }
 }
 for(const stop of fashionSquareStops)near(heightAt(...stop.p,0,0,era==='brick',modern),0,'Bookmark is on real open support');
 for(const p of [[1520,40],[1610,40],[1830,40],[1920,40]].map(A))assert.equal(heightAt(...p,0,0,era==='brick',modern),null,'All developed eras fill the former blind arms with visible retail wings');
 for(const original of frontage)assert.equal(heightAt(...center(original.bounds),0,0,era==='brick',modern),null,'Restored Ventura buildings stop walking through their real walls');
 for(const p of [[1035,365.5],[875,385],[1140,450]])near(heightAt(...p,0,0,era==='brick',modern),0,'Vacated mall grass and frontage gaps remain open');
 assert(fashionSquareInside(...site.courtStop.p));assert(!fashionSquareInside(...site.visitorStop.p));
 assert.equal(heightAt(...A([1350,-60]),0,0,era==='brick',modern),null,'West anchor remains closed');
 assert.equal(heightAt(...A([2085,-60]),0,0,era==='brick',modern),null,'East anchor remains closed');
 assert.equal(heightAt(...site.fountain.p,0,0,era==='brick',modern),null,'The fountain blocks walking through its basin');
 assert.equal(heightAt(...storageRearWall,0,0,era==='brick',modern),null,'Production walking respects the retained rear wall');
 near(heightAt(...openMallPavement,0,0,era==='brick',modern),0,'The nearby mall parking remains open');
 const start=mcgeesStorage.point(-5,36),target=mcgeesStorage.point(-5,29),yaw=Math.atan2(target[0]-start[0],start[1]-target[1]);
 const storageCar=createDriveState({...coupe,p:start,y:0,yaw});let stationary=0;
 for(let i=0;i<720&&stationary<45;i++){advanceCar(storageCar,{forward:true},1/60,era==='brick',clear,false,modern);stationary=i>45&&storageCar.speed===0?stationary+1:0}
 assert.equal(storageCar.speed,0,'The actual controller stops at the retained rear wall');
 const front=carBody(storageCar).halfLength+.4;
 assert(mcgeesGroundBlocked(storageCar.x+Math.sin(storageCar.yaw)*front/SCALE,storageCar.z-Math.cos(storageCar.yaw)*front/SCALE,0),'The car stops close to the actual storage wall');retainedStorageStops++;
 if(sceneWalkOnly)continue;
 for(const route of site.driveRoutes)for(const direction of [route,[...route].reverse()])for(const home of [coupe,truck])follow(home,direction,era);
 for(const [home,p,edge,kind] of [[coupe,A([2085,320]),260,'wall'],[truck,A([2085,320]),276,'canopy'],[coupe,A([1720,330]),284,'bollard']]){
  const car=createDriveState({...home,p,y:0,yaw:0});let stationary=0;
  for(let i=0;i<720&&stationary<45;i++){advanceCar(car,{forward:true},1/60,era==='brick',clear,false,modern);stationary=i>45&&car.speed===0?stationary+1:0}
  assert.equal(car.speed,0,'Real '+kind+' stops the vehicle');const nose=car.z-carBody(car).halfLength/SCALE;
  assert(nose>Z(edge)-1&&nose<Z(edge)+2.2,'The car stops at the visible '+kind+': '+nose);
  if(kind==='wall')closedStops++;else if(kind==='canopy')canopyStops++;else bollardStops++;
 }
 for(const [p,h] of [[A([1350,-60]),15.2],[A([2085,-60]),15.6]])for(const home of fleetHomes.filter(h=>h.canFly||h.profile==='DeLorean')){
  const car=createDriveState({...home,p,y:h+6,yaw:0});Object.assign(car,{flightMode:'hover',flightBlend:1,hoverTarget:car.y});
  const requested=toggleVehicleFlight(car,clear,modern);assert(requested.ok&&requested.mode==='landing');
  for(let i=0;i<900&&car.flightMode!=='drive';i++)advanceCar(car,{},1/60,era==='brick',clear,false,modern);
  assert.equal(car.flightMode,'drive');near(car.y,h,'Aircraft land on the real anchor roof');assert(carExitPoint(car,era==='brick',clear,false,modern));landings++;
 }
}
for(const p of [[1350,-60],[1720,0],[2085,-60]].map(A))near(flightSolidHeight(...p,false,true),0,'Wilderness has no mall collision');
worldDamage.restoreCurrentEra();
console.log(JSON.stringify({ok:true,coverage:sceneWalkOnly?'scene-and-walking':'full',...stats,walkingSamples,drives,closedStops,canopyStops,bollardStops,landings,retainedStorageStops,geometryRays,snowRays,triangles,materials:materials.size,textures:maps.length}));
