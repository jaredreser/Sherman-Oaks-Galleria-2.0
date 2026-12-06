// The campus and mall fit the compact playable world. Exercise its northern
// and river/gray edges, retained roads, moved airport and complete fleet.
import assert from 'node:assert/strict';
import * as T from '../dist/vendor/three.module.min.js';
import {SCALE,world,heightAt} from '../dist/plan.mjs';
import {valleyCollege,valleyCollegeStops} from '../dist/valley-college-plan.mjs';
import {fashionSquare,fashionSquareStops} from '../dist/fashion-square-plan.mjs';
import {northRetailSites} from '../dist/north-retail-plan.mjs';
import {basinWorldBounds,basinRoads} from '../dist/sepulveda-basin-plan.mjs';
import {regionalBounds,regionalTerrainBounds,regionalRoads,pointNearRiver,riverPoints,riverCenterZ,riverbedHeight,waterHalfWidth,riverHalfWidth} from '../dist/regional-roads-plan.mjs';
import {regionalAccessRoads} from '../dist/regional-access-plan.mjs';
import {wildernessBounds,wildernessHeightAt} from '../dist/wilderness.mjs';
import {distantBuildings} from '../dist/distant-neighborhood.mjs';
import {vanNuysAirport,airportLocalLayout,airportGroundBlocked,airportFlightHeight} from '../dist/van-nuys-airport-plan.mjs';
import {createDriveState,advanceCar,carBody,fleetHomes} from '../dist/driving.mjs';
import {flightSolidHeight} from '../dist/delorean-flight.mjs';
import {worldDamage,WORLD_DAMAGE_BOUNDS,WORLD_DAMAGE_STORAGE_KEY} from '../dist/world-damage.mjs';

const [west,north,east,south]=regionalBounds,clear=()=>false,dt=1/60;
const inside=([x,z],bounds=regionalBounds,margin=0)=>x>=bounds[0]+margin&&x<=bounds[2]-margin&&z>=bounds[1]+margin&&z<=bounds[3]-margin;
const overlaps=(a,b)=>a[0]<b[2]&&a[2]>b[0]&&a[1]<b[3]&&a[3]>b[1];
const center=b=>[(b[0]+b[2])/2,(b[1]+b[3])/2];
assert.strictEqual(regionalBounds,basinWorldBounds);
assert.strictEqual(wildernessBounds,regionalBounds);
assert.deepEqual(regionalBounds,[-1650,-2500,1595,1520],'Trim only the northern extension');
assert.equal(regionalTerrainBounds[1],north,'The northern grass and movement edge must agree');
assert.equal(regionalTerrainBounds[2],east,'The visible gray edge and movement edge must agree');
assert(riverPoints.at(-1)[0]>=east,'The river must reach the eastern off-map scenery');
for(const site of [valleyCollege,fashionSquare]){
 assert(inside([site.bounds[0],site.bounds[1]],regionalBounds,20),site.name+' west/north edge is outside the original map');
 assert(inside([site.bounds[2],site.bounds[3]],regionalBounds,20),site.name+' east/south edge is outside the original map');
}
const costco=northRetailSites.find(site=>site.id==='costco');
for(const grounds of valleyCollege.grounds)assert(!overlaps(grounds,costco.lot),'The compact campus must not occupy the Costco lot');
assert(WORLD_DAMAGE_BOUNDS[0]<=regionalBounds[0]&&WORLD_DAMAGE_BOUNDS[1]<=regionalBounds[1]&&
 WORLD_DAMAGE_BOUNDS[2]>=regionalBounds[2]&&WORLD_DAMAGE_BOUNDS[3]>=regionalBounds[3],'The padded destruction mask covers the unchanged playable bounds');
assert.equal(WORLD_DAMAGE_STORAGE_KEY,'galleria-world-damage-v1');
assert(inside([valleyCollege.bounds[0],valleyCollege.bounds[1]],regionalBounds,30));
assert(inside([valleyCollege.bounds[2],valleyCollege.bounds[3]],regionalBounds,30));
assert(!overlaps(valleyCollege.bounds,vanNuysAirport.bounds),'The northern airport remains separate from the new campus');
assert(Math.abs(center(vanNuysAirport.bounds)[1]-center(costco.building)[1])*SCALE<10,'The airport now sits about as far south as Costco');
for(const b of airportLocalLayout.buildings){
 const p=center(b.bounds);
 assert(!airportGroundBlocked(...p,0),'Old airport buildings must leave no ground collision');
 assert.equal(airportFlightHeight(...p),undefined,'Old airport buildings must leave no flight collision');
}
for(const p of [...valleyCollegeStops,...fashionSquareStops].map(s=>s.p))assert(inside(p),'Campus and mall bookmarks remain inside the original map');
for(let x=valleyCollege.bounds[0];x<=1600;x+=25)assert(!pointNearRiver(x,valleyCollege.bounds[3]),'The campus southern frontage stays north of the river channel');

let roadPoints=0;
for(const road of [...regionalRoads,...regionalAccessRoads,...basinRoads])for(const p of road.points){
 assert(inside(p,regionalBounds,road.halfWidth),'A retained road leaves the playable world: '+road.id);roadPoints++;
}
assert.equal(fleetHomes.length,48,'World compaction must retain every existing vehicle');
function bodyInside(car){
 const body=carBody(car),s=Math.abs(Math.sin(car.yaw)),c=Math.abs(Math.cos(car.yaw));
 const rx=(s*body.halfLength+c*body.halfWidth)/SCALE,rz=(c*body.halfLength+s*body.halfWidth)/SCALE;
 return car.x-rx>=west-.0001&&car.x+rx<=east+.0001&&car.z-rz>=north-.0001&&car.z+rz<=south+.0001;
}
for(const home of fleetHomes)assert(bodyInside(createDriveState(home)),'An existing parked body exceeds the new map: '+(home.id||home.profile));

const openEast=[east-45,-1050],coupe=fleetHomes[0],helicopter=fleetHomes.find(h=>h.id==='airwolf'),delorean=fleetHomes.find(h=>h.profile==='DeLorean');
let walkingSamples=0,boundaryStops=0;
for(const era of ['brick','photo','modern']){
 worldDamage.setEra(era);const modern=era==='modern';
 for(const z of [-1490,-1320,-1140,-945])for(const x of [1490-12,1490,1490+12,east-45,east-2]){
  assert(Number.isFinite(heightAt(x,z,0,0,era==='brick',modern)),'Retained road or east margin is blocked at '+[x,z]);walkingSamples++;
 }
 for(const x of [east-2,east+2]){
  assert.equal(heightAt(x,openEast[1],0,0,era==='brick',modern)!==null,x<east,'Walking uses the restored exact east boundary');
  assert.equal(Number.isFinite(flightSolidHeight(x,openEast[1],modern)),x<east,'Flight uses the same east boundary');
 }
 for(const [home,flying] of [[coupe,false],[helicopter,true],[delorean,true]]){
  const car=createDriveState({...home,p:[east-100,openEast[1]],yaw:Math.PI/2,y:flying?18:0});
  car.speed=flying?18:14;
  if(flying)Object.assign(car,{flightMode:'hover',flightBlend:1,hoverTarget:18,flightTakeoff:false});
  for(let frame=0;frame<300;frame++)advanceCar(car,{forward:true},dt,era==='brick',clear,false,modern);
  assert(bodyInside(car),'A complete ground or aircraft body crossed the restored east edge');
  assert(car.x>east-70&&car.speed===0,'The restored world edge must stop the vehicle after a real approach');
  assert([car.x,car.z,car.y].every(Number.isFinite));boundaryStops++;
 }
 for(const x of [-1350,-500,0,550,1100])for(const z of [north+2,north-2]){
  assert.equal(heightAt(x,z,0,0,era==='brick',modern)!==null,z>north,'Walking respects the compact north edge');
  assert.equal(Number.isFinite(flightSolidHeight(x,z,modern)),z>north,'Flight shares the compact north edge');
  walkingSamples++;
 }
 for(const [home,flying] of [[coupe,false],[helicopter,true],[delorean,true]]){
  const car=createDriveState({...home,p:[0,north+100],yaw:0,y:flying?18:0});
  car.speed=flying?18:14;
  if(flying)Object.assign(car,{flightMode:'hover',flightBlend:1,hoverTarget:18,flightTakeoff:false});
  for(let frame=0;frame<300;frame++)advanceCar(car,{forward:true},dt,era==='brick',clear,false,modern);
  assert(bodyInside(car),'A complete ground or aircraft body crossed the compact north edge');
  assert(car.z<north+70&&car.speed===0,'The compact north edge stops a real approach');
  assert([car.x,car.z,car.y].every(Number.isFinite));boundaryStops++;
 }
}
assert.equal(wildernessHeightAt(east-2,openEast[1]),0,'Wilderness inherits the original walkable area');
assert.equal(wildernessHeightAt(east+2,openEast[1]),null);
assert(Number.isFinite(flightSolidHeight(east-2,openEast[1],false,true)));
assert.equal(flightSolidHeight(east+2,openEast[1],false,true),Infinity);
assert.equal(wildernessHeightAt(0,north+2),0);
assert.equal(wildernessHeightAt(0,north-2),null);
assert(Number.isFinite(flightSolidHeight(0,north+2,false,true)));
assert.equal(flightSolidHeight(0,north-2,false,true),Infinity);

// Replay the actual developed scene, with a canvas stub only for artwork.
const no=()=>{},gradient=()=>({addColorStop:no});
globalThis.document={createElement:()=>{
 const canvas={width:0,height:0},state={canvas,createLinearGradient:gradient,createRadialGradient:gradient,
  createImageData:(w,h)=>({width:w,height:h,data:new Uint8ClampedArray(w*h*4)}),
  measureText:t=>({width:String(t).length*16,actualBoundingBoxAscent:73,actualBoundingBoxDescent:0})};
 canvas.getContext=()=>new Proxy(state,{get:(o,k)=>k in o?o[k]:no,set:(o,k,v)=>(o[k]=v,true)});return canvas;
},createElementNS:()=>({addEventListener(){},removeEventListener(){}})};
const {buildMall}=await import('../dist/architecture.mjs');
const scene=new T.Group(),model=buildMall(scene);model.setModern(false);model.setFinish(true);scene.updateMatrixWorld(true);
const meshes=[];scene.traverseVisible(n=>{if(n.isMesh)meshes.push(n)});
const ray=new T.Raycaster(),down=new T.Vector3(0,-1,0);let terrainRays=0,airportBatches=0;
for(const p of [[east-2,-1490],[east-2,-1050],[east-2,-580],[east-2,-480],[east-45,-945]]){
 const [x,z]=world(p);ray.set(new T.Vector3(x,1,z),down);ray.near=0;ray.far=2;
 const hit=ray.intersectObjects(meshes,false)[0];
 assert(hit&&Math.abs(hit.point.y+.19)<.025,'Actual eastern ground is absent, floating, or capped incorrectly at '+p);terrainRays++;
}
// Use actual scene rays across the bank, channel, low-flow ribbon and gray
// scenery. Restoring physics alone must not leave the old green end cap.
let riverEdgeRays=0;
const surfaceAt=p=>{const [x,z]=world(p);ray.set(new T.Vector3(x,1,z),down);ray.near=0;ray.far=4;return ray.intersectObjects(meshes,false)[0]};
for(const x of [east-30,east-2])for(const offset of [-riverHalfWidth-3,-waterHalfWidth-3,0,waterHalfWidth+3,riverHalfWidth+3]){
 const hit=surfaceAt([x,riverCenterZ(x)+offset]);assert(hit,'Missing river-edge geometry');
 const material=hit.object.material.name;
 if(Math.abs(offset)>riverHalfWidth)assert.equal(material,'planted strips','Green bank ends beside the channel');
 else if(offset===0){assert.equal(material,'Los Angeles River low flow');assert(Math.abs(hit.point.y-(riverbedHeight+.025))<.005)}
 else {assert.equal(material,'Los Angeles River concrete');assert(Math.abs(hit.point.y-riverbedHeight)<.005)}
 assert.equal(heightAt(x,riverCenterZ(x)+offset,0),Math.abs(offset)>riverHalfWidth?0:null,'The channel has no green driving shortcut');
 riverEdgeRays++;
}
for(const x of [east+2,east+55])for(const offset of [-riverHalfWidth-3,0,riverHalfWidth+3]){
 const p=[x,riverCenterZ(east)+offset],hit=surfaceAt(p);
 assert(hit&&hit.object.name==='Distant roof caps and terrain','The river must meet gray scenery immediately at the map edge');
 assert.equal(heightAt(...p,0),null,'Gray scenery remains undrivable');riverEdgeRays++;
}
let northEdgeRays=0;
for(const x of [-1400,0,700])for(const z of [north+2,north-2]){
 const hit=surfaceAt([x,z]);assert(hit,'Missing compact northern edge ground');
 if(z>north)assert.equal(hit.object.material.name,'planted strips','Green ground reaches the compact northern edge');
 else assert.equal(hit.object.name,'Distant roof caps and terrain','Gray scenery starts at the compact northern edge');
 northEdgeRays++;
}
const campusWorldX=world([valleyCollege.bounds[0],0])[0];
for(const mesh of meshes)if(mesh.material?.name?.startsWith('Van Nuys Airport ')){
 const bounds=new T.Box3().setFromObject(mesh);
 assert(bounds.max.x<campusWorldX,'Actual airport geometry must stay west of the campus');airportBatches++;
}
assert(airportBatches>10,'The real relocated airport remains rendered');
for(const sector of ['east','west','north','south'])assert(distantBuildings.some(b=>b.sector===sector),'Missing distant scenery sector '+sector);
for(const b of distantBuildings)assert(!overlaps(b.bounds,regionalBounds),'A distant scenery building intrudes into playable ground');
const terrain=scene.getObjectByName('Distant roof caps and terrain'),matrix=new T.Matrix4(),scale=new T.Vector3();
assert(terrain?.isInstancedMesh);
for(let i=terrain.count-4;i<terrain.count;i++){
 terrain.getMatrixAt(i,matrix);scale.setFromMatrixScale(matrix);
 assert(scale.x>0&&scale.z>0&&matrix.determinant()>0,'A distant ground strip became negative after restoring the east edge');
}
console.log(`Compact world passed: north boundary ${north}, retained east boundary ${east}, ${roadPoints} road stations, 48 fleet extents, ${walkingSamples} walking samples, ${boundaryStops} actual car/aircraft boundary stops, ${terrainRays} ground rays, ${riverEdgeRays} river/gray-edge rays, ${northEdgeRays} north/gray-edge rays, ${airportBatches} moved airport batches, four positive distant terrain strips, all scenery sectors, and unchanged saved damage bounds.`);
