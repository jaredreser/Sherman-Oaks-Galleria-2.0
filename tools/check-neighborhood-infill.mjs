// Validate new scenery against the existing map and actual production meshes.
// The buildings deliberately have closed, decorative interiors.
import assert from 'node:assert/strict';
import * as T from '../dist/vendor/three.module.min.js';
import {SCALE,world,heightAt} from '../dist/plan.mjs';
import {districtBuildings,streetTrees,pointInOutline} from '../dist/district-plan.mjs';
import {sceneryBuildingBounds} from '../dist/district-scenery.mjs';
import {modernProperty,modernBuildings} from '../dist/modern-galleria-plan.mjs';
import {neighborhoodBuildings,infillPoint,neighborhoodGroundBlocked,neighborhoodSolidHeight} from '../dist/neighborhood-infill-plan.mjs';
import {onBoulevard,venturaCenterZ,sepulvedaCenterX,hayvenhurstAsphalt,hayvenhurstNorthAsphalt} from '../dist/road-grid.mjs';
import {regionalRoads,pointNearRiver} from '../dist/regional-roads-plan.mjs';
import {freewayDeck,westPoint,camarillo,serviceStreet} from '../dist/freeway-plan.mjs';
import {movieVehicleAprons} from '../dist/movie-vehicles-plan.mjs';
import {hiddenVehicleAprons} from '../dist/hidden-vehicles-plan.mjs';
import {createDriveState,advanceCar,fleetHomes,carExitPoint} from '../dist/driving.mjs';
import {baseFlightSolidHeight} from '../dist/delorean-flight.mjs';
import {wildernessSolidHeight} from '../dist/wilderness.mjs';

const failures=[],expect=(ok,message)=>{if(!ok)failures.push(message)};
const rect=([w,n,e,s])=>[[w,n],[e,n],[e,s],[w,s]];
const cross=(a,b,c)=>(b[0]-a[0])*(c[1]-a[1])-(b[1]-a[1])*(c[0]-a[0]);
function intersects(a,b,c,d){
 const x=cross(a,b,c),y=cross(a,b,d),u=cross(c,d,a),v=cross(c,d,b);
 return x*y<0&&u*v<0;
}
function overlaps(a,b){
 if(a.some(p=>pointInOutline(...p,b))||b.some(p=>pointInOutline(...p,a)))return true;
 return a.some((p,i)=>b.some((q,j)=>intersects(p,a[(i+1)%a.length],q,b[(j+1)%b.length])));
}
const protectedParcels=[
 ...districtBuildings.map(b=>({id:b.id,poly:b.outline||rect(b.bounds)})),
 ...sceneryBuildingBounds.map((b,i)=>({id:'existing scenery '+i,poly:rect(b)})),
 ...modernBuildings.map(b=>({id:'modern '+b.id,poly:b.poly})),
 {id:'modern mall grounds',poly:modernProperty},
 {id:'classic mall grounds',poly:rect([-30,-70,465,525])},
 ...movieVehicleAprons.map((p,i)=>({id:'movie vehicle apron '+i,poly:rect(p)})),
 ...hiddenVehicleAprons.map((p,i)=>({id:'hidden vehicle apron '+i,poly:rect(p)})),
 {id:'Hayvenhurst roadway',poly:hayvenhurstAsphalt},
 {id:'North Hayvenhurst roadway',poly:hayvenhurstNorthAsphalt}
];
const parcelModules=['castle-park','fire-station','encino-mcdonalds','encino-ihop','encino-car-wash',
 'st-cyril','ventura-76','gelsons-market','mobil-station','mcgees-storage','house-of-billiards',
 'blockbuster-video','mulberry-pizza','casa-de-cadillac','hayvenhurst-estate','liberace-house',
 'pioneer-chicken','seven-eleven','courtyard-marriott','montana-bank','genesta-park'];
const landmarkRoutes=[];
for(const module of parcelModules){
 const exports=await import('../dist/'+module+'-plan.mjs');
 for(const value of Object.values(exports)){
  if(!value||typeof value!=='object'||Array.isArray(value))continue;
  const outline=value.lotOutline||value.apronOutline||
   (Array.isArray(value.lot)?rect(value.lot):undefined)||
   (Array.isArray(value.apron)&&typeof value.apron[0]==='number'?rect(value.apron):undefined);
  if(outline)protectedParcels.push({id:module+' grounds',poly:outline});
  for(const [name,route] of Object.entries(value))if(/Route$|^route$/.test(name)&&Array.isArray(route)&&route.length>1&&Array.isArray(route[0]))
   landmarkRoutes.push({id:module+' '+name,route});
 }
}
const segmentSamples=(a,b,spacing=.4)=>{
 const count=Math.max(1,Math.ceil(Math.hypot(b[0]-a[0],b[1]-a[1])*SCALE/spacing));
 return Array.from({length:count+1},(_,i)=>a.map((v,k)=>v+(b[k]-v)*i/count));
};
let protectedChecks=0,circulationSamples=0,roadSamples=0;
for(const [index,b] of neighborhoodBuildings.entries()){
 for(const site of protectedParcels){expect(!overlaps(b.lotOutline,site.poly),b.id+' overlaps '+site.id);protectedChecks++}
 for(const other of neighborhoodBuildings.slice(index+1))expect(!overlaps(b.lotOutline,other.lotOutline),b.id+' overlaps '+other.id);
 const w=b.width/2,d=b.depth/2;
 for(const u of [-w-.6,0,w+.6])for(const v of [-d-3.5,0,d+.6]){
  const p=infillPoint(b,u,v);expect(!onBoulevard(...p),b.id+' crosses a boulevard');
  expect(!pointNearRiver(...p),b.id+' crosses the river');
 }
 for(const tree of streetTrees)expect(!pointInOutline(...tree,b.outline),b.id+' surrounds an existing street tree');
 for(const route of landmarkRoutes)for(let j=1;j<route.route.length;j++){
  // Whole segment crossing matters even if both route endpoints lie outside.
  const a=route.route[j-1],c=route.route[j];
  expect(!pointInOutline(...a,b.outline)&&!pointInOutline(...c,b.outline)&&
   !b.outline.some((p,i)=>intersects(a,c,p,b.outline[(i+1)%b.outline.length])),b.id+' blocks '+route.id);
 }
}

// Sample both lane edges as well as centre lines. These also cover the narrow
// service road and Camarillo tunnel approaches where the movie cars live.
const roads=[];
for(const offset of [-35,0,35])roads.push(Array.from({length:161},(_,i)=>{const x=-1450+i*18;return [x,venturaCenterZ(x)+offset]}));
for(const offset of [-32,0,32])roads.push(Array.from({length:151},(_,i)=>{const z=-1450+i*19;return [sepulvedaCenterX(z)+offset,z]}));
for(const x of [freewayDeck.west+3,(freewayDeck.west+freewayDeck.east)/2,freewayDeck.east-3,serviceStreet.center])
 roads.push(Array.from({length:146},(_,i)=>westPoint([x,-1400+i*19])));
roads.push([[-600,camarillo.center],[463,camarillo.center]]);
for(const road of regionalRoads)for(const offset of [-road.halfWidth+2,0,road.halfWidth-2]){
 roads.push(road.points.map((p,i)=>{
  const a=road.points[Math.max(0,i-1)],b=road.points[Math.min(road.points.length-1,i+1)],dx=b[0]-a[0],dz=b[1]-a[1],length=Math.hypot(dx,dz);
  return [p[0]-dz/length*offset,p[1]+dx/length*offset];
 }));
}
for(const route of roads)for(let i=1;i<route.length;i++)for(const p of segmentSamples(route[i-1],route[i],1.5)){
 expect(!neighborhoodGroundBlocked(...p,0,4.0),'Infill closes an existing road at '+p);roadSamples++;
}

const noop=()=>{},gradient=()=>({addColorStop:noop});
globalThis.document={createElement:()=>{
 const canvas={width:0,height:0},state={canvas,createLinearGradient:gradient,createRadialGradient:gradient,
  createImageData:(w,h)=>({width:w,height:h,data:new Uint8ClampedArray(w*h*4)}),
  measureText:t=>({width:String(t).length*16,actualBoundingBoxAscent:73,actualBoundingBoxDescent:0})};
 const context=new Proxy(state,{get:(o,k)=>k in o?o[k]:noop,set:(o,k,v)=>(o[k]=v,true)});
 canvas.getContext=()=>context;return canvas;
},createElementNS:()=>({addEventListener(){},removeEventListener(){}})};
const {buildMall}=await import('../dist/architecture.mjs');
const scene=new T.Group(),mall=buildMall(scene),ray=new T.Raycaster();
const to3=(p,y)=>{const [x,z]=world(p);return new T.Vector3(x,y,z)};
const visibleMeshes=()=>{const a=[];scene.traverseVisible(n=>{if(n.isMesh)a.push(n)});return a};
const infillMeshes=()=>visibleMeshes().filter(n=>n.material?.name.startsWith('Neighborhood '));
const select=era=>{mall.setFinish(era!=='brick');mall.setModern(era==='modern');scene.updateMatrixWorld(true)};
const down=new T.Vector3(0,-1,0),up=new T.Vector3(0,1,0);
function vertical(p,y,direction,distance,meshes){
 ray.set(to3(p,y),direction);ray.near=.001;ray.far=distance;return ray.intersectObjects(meshes,false);
}
function walk(route,era){
 let h=0;
 for(let i=1;i<route.length;i++)for(const p of segmentSamples(route[i-1],route[i])){
  const next=heightAt(...p,h,0,era==='brick',era==='modern');
  expect(Number.isFinite(next)&&Math.abs(next-h)<.34,era+' new frontage route blocked at '+p);
  if(Number.isFinite(next))h=next;circulationSamples++;
 }
}
let wallRays=0,roofRays=0,headroomRays=0,vehicleStops=0;
const eraSignatures=[];
for(const era of ['brick','photo','modern']){
 select(era);const meshes=infillMeshes();expect(meshes.length>0,'Infill meshes missing in '+era);
 const signature=[];
 for(const b of neighborhoodBuildings){
  const w=b.width/2,d=b.depth/2,front=infillPoint(b,0,-d-2),inside=infillPoint(b,0,-d+.6);
  expect(heightAt(...b.p,0,0,era==='brick',era==='modern')===null,era+' can walk inside closed '+b.id);
  const direction=to3(inside,1.64).sub(to3(front,1.64)),distance=direction.length();
  ray.set(to3(front,1.64),direction.normalize());ray.near=0;ray.far=distance;
  const facade=ray.intersectObjects(meshes,false)[0];
  expect(facade,era+' '+b.id+' has an invisible front wall');wallRays++;
  if(facade)signature.push([b.id,facade.distance.toFixed(4),facade.object.material.name]);
  // A complete ring outside each building must stay walkable. It includes
  // the unobstructed pavement below awnings and both side passages.
  const loop=[[-w-1.1,-d-1.6],[w+1.1,-d-1.6],[w+1.1,d+1.1],[-w-1.1,d+1.1],[-w-1.1,-d-1.6]].map(([u,v])=>infillPoint(b,u,v));
  walk(loop,era);walk([...loop].reverse(),era);
  const samples=[];
  for(const u of [-w+.08,-w*.5,0,w*.5,w-.08])for(const v of [-d-.08,-d+.1,0,d-.1,d+.08])samples.push([u,v]);
  if(b.style==='spanish-office')for(let u=-w+.1;u<w;u+=.5)samples.push([u,0]);
  if(b.awning)for(const u of [-w+.6,0,w-.6])for(const v of [-d-.87,-d-.80,-d-.50,-d-.20])samples.push([u,v]);
  for(const [u,v] of samples){
   const p=infillPoint(b,u,v),hit=vertical(p,b.roofHeight+2,down,b.roofHeight+2,meshes).find(hit=>hit.point.y>.2);
   if(!hit)continue;
   const actual=hit.point.y,solid=neighborhoodSolidHeight(...p),flight=baseFlightSolidHeight(...p,era==='modern');
   expect(Number.isFinite(solid)&&solid+.012>=actual,era+' '+b.id+' solid height '+solid+' misses actual '+actual.toFixed(4)+' at local '+[u,v]);
   expect(flight+.012>=actual,era+' '+b.id+' flight clearance misses actual roof/overhang');roofRays++;
   signature.push([b.id,u.toFixed(3),v.toFixed(3),actual.toFixed(4)]);
  }
  if(b.awning){
   const p=infillPoint(b,0,-d-.5);
   expect(!neighborhoodGroundBlocked(...p,0,1.64),b.id+' awning should admit a walker');
   expect(neighborhoodGroundBlocked(...p,0,3.9),b.id+' awning must stop a tall truck');
   // Side is doubled only for ray probes, so a top-only canopy mesh cannot
   // conceal an underside from the headroom check.
   const materials=[...new Set(meshes.map(m=>m.material))],sides=materials.map(m=>m.side);
   materials.forEach(m=>m.side=T.DoubleSide);
   const ceiling=vertical(p,1.64,up,1.6,meshes)[0];
   materials.forEach((m,i)=>m.side=sides[i]);
   expect(ceiling&&ceiling.point.y>2.6,b.id+' awning has insufficient walking headroom');headroomRays++;
   if(b.style==='walkup'){
    const underRail=infillPoint(b,0,-d-.80);
    expect(neighborhoodGroundBlocked(...underRail,3.9,.7),b.id+' balcony guard must block elevated bodies');
    expect(neighborhoodGroundBlocked(...p,3.7,.5),b.id+' balcony slab must block elevated bodies');
   }
  }
  // Production driving must stop an ordinary car at the facade. Use actual
  // controls and body probes; these cars cannot smash or ghost through walls.
  // Start on the frontage inside the planted verge, with enough clear room
  // to approach the wall instead of spawning the test car around a palm stem.
  const car=createDriveState({p:infillPoint(b,0,-d-4),yaw:Math.PI-b.yaw,profile:'sedan'}),start={...car};
  for(let frame=0;frame<180;frame++)advanceCar(car,{forward:true},1/60,era==='brick',()=>false,false,era==='modern');
  expect(Math.hypot(car.x-start.x,car.z-start.z)*SCALE>.3,era+' car cannot approach '+b.id);
  expect(!neighborhoodGroundBlocked(car.x,car.z,car.y),era+' car drives into '+b.id);
  expect(car.speed===0,era+' car does not stop at '+b.id+' facade');vehicleStops++;
 }
 eraSignatures.push(signature);
}
expect(JSON.stringify(eraSignatures[0])===JSON.stringify(eraSignatures[1])&&JSON.stringify(eraSignatures[1])===JSON.stringify(eraSignatures[2]),'Infill changes geometry between developed eras');
for(const b of neighborhoodBuildings)expect(baseFlightSolidHeight(...b.p,false,true)===wildernessSolidHeight(...b.p),b.id+' leaves a phantom solid in wilderness');
for(const home of fleetHomes){
 const car=createDriveState(home);
 expect(!neighborhoodGroundBlocked(car.x,car.z,car.y,car.body?.height??1.55),'Infill blocks parked '+home.name);
 const door=carExitPoint(car,true,()=>false,false,false);
 expect(door&&!neighborhoodGroundBlocked(...door.p,door.height),'Infill blocks the door of '+home.name);
}
assert.equal(failures.length,0,failures.slice(0,32).join('\n')+(failures.length>32?'\n... '+failures.length+' total failures':''));
console.log(`Neighborhood infill passed: ${neighborhoodBuildings.length} scenery parcels, ${protectedChecks} protected-lot checks, ${roadSamples} road samples, ${circulationSamples} production walking samples, ${wallRays} facade rays, ${roofRays} actual roof/overhang rays, ${headroomRays} headroom rays, ${vehicleStops} controlled car stops and all ${fleetHomes.length} parked vehicle doors across 3 eras.`);
