// Focused release128 street topology, actual pavement and production driving.
import assert from 'node:assert/strict';
import {readFileSync,writeFileSync} from 'node:fs';
import {resolve} from 'node:path';
import {pathToFileURL} from 'node:url';
import {createHash} from 'node:crypto';
import * as T from '../dist/vendor/three.module.min.js';
import {combineStreetRegions,streetRingArea,streetShapes,streetStroke,roundStreetPath,insideStreetRegion,onStreetSurface,offsetStreetPath,clipStreetLine} from '../dist/street-geometry.mjs';
import {surfaceStreets,surfaceStreetNetwork,surfaceStreetHeight} from '../dist/surface-streets-plan.mjs';
import {buildSurfaceStreets} from '../dist/surface-streets.mjs';
import {prepareLocalStreets,buildLocalStreets,buildJoinedWalks} from '../dist/local-street-paving.mjs';
import {regionalAccessRoads,regionalRiverBridges,regionalAccessSolids,regionalAccessHeight} from '../dist/regional-access-plan.mjs';
import {basinRoads,basinTrees} from '../dist/sepulveda-basin-plan.mjs';
import {districtPalms} from '../dist/district-palms-plan.mjs';
import {hayvenhurstAsphalt,hayvenhurstNorthAsphalt,onHayvenhurst} from '../dist/road-grid.mjs';
import {hayvenhurstHouse} from '../dist/hayvenhurst-house-plan.mjs';
import {valleyCollege} from '../dist/valley-college-plan.mjs';
import {gymnasticsBuilding} from '../dist/gymnastics-plan.mjs';
import {fashionSquare} from '../dist/fashion-square-plan.mjs';
import {vanNuysAirport} from '../dist/van-nuys-airport-plan.mjs';
import {freewayVehiclePassages,freewayPassageCeiling,freewayDeck,westPoint} from '../dist/freeway-plan.mjs';
import {SCALE,world,heightAt} from '../dist/plan.mjs';
import {createDriveState,carBody,fleetHomes,advanceCar} from '../dist/driving.mjs';
import {worldDamage} from '../dist/world-damage.mjs';

const args=process.argv.slice(2),arg=name=>{const i=args.indexOf(name);return i<0?null:args[i+1]};
const hash=value=>createHash('sha256').update(typeof value==='string'?value:JSON.stringify(value)).digest('hex');
const rect=([w,n,e,s])=>[[w,n],[e,n],[e,s],[w,s]],area=rings=>rings.reduce((a,r)=>a+streetRingArea(r),0);
const stats={topologyCases:0,roadCrossSectionRays:0,junctionRays:0,duplicatePavementSamples:0,walkingSamples:0,controllerRoutes:0,controllerFrames:0,bridgeChecks:0,doorwayRays:0};
for(const [name,polys,exclude,expected] of [
 ['cross',[rect([-5,-1,5,1]),rect([-1,-5,1,5])],[],36],
 ['T',[rect([-5,-1,5,1]),rect([-1,0,1,5])],[],28],
 ['collinear',[rect([0,0,10,10]),rect([5,0,15,10])],[],150],
 ['shared edge',[rect([0,0,10,10]),rect([10,0,20,10])],[],200],
 ['point contact',[rect([0,0,10,10]),rect([10,10,20,20])],[],200],
 ['hole',[rect([0,0,20,20])],[rect([5,5,15,15])],300],
 ['containment',[rect([0,0,20,20]),rect([5,5,15,15])],[],400],
 ['butt junction',[rect([0,0,20,20])],[rect([10,-5,30,25])],200]
]){
 const rings=combineStreetRegions(polys.map(p=>[p]),exclude.map(p=>[p]));
 assert(Math.abs(area(rings)-expected)<1e-5,name+' exact area');assert(streetShapes(rings).length);stats.topologyCases++;
}
const straight=streetStroke([[0,0],[100,0]],20);
assert(insideStreetRegion(50,19.9,straight));assert(!insideStreetRegion(-1,0,straight));assert(!insideStreetRegion(101,0,straight));
assert(!onHayvenhurst(-1060,1370),'Former southern circle is removed');
assert(!onHayvenhurst(-1096,195),'Former northern circle is removed');
assert(onHayvenhurst(-1030,1312)&&onHayvenhurst(-1030,1343),'House driveway and step approach meet new apron');
const closed=streetStroke(roundStreetPath([[0,0],[100,0],[100,100],[0,100],[0,0]],12),12);
assert.equal(streetShapes(closed)[0].holes.length,1,'Closed parking loop keeps its open middle');stats.topologyCases+=3;
console.log('Street topology and flat-end checks passed.');

const baseline=arg('--baseline');
let preservation=null;
if(baseline){
 const mod=file=>import(pathToFileURL(resolve(baseline,file)).href);
 const [oldPalms,oldBasin,oldAccess]=await Promise.all([mod('district-palms-plan.mjs'),mod('sepulveda-basin-plan.mjs'),mod('regional-access-plan.mjs')]);
 assert.deepEqual(districtPalms,oldPalms.districtPalms,'All palm identities, coordinates and styles retained');
 assert.deepEqual(basinTrees,oldBasin.basinTrees,'All basin trees retained');
 assert.deepEqual(regionalRiverBridges,oldAccess.regionalRiverBridges);assert.deepEqual(regionalAccessSolids,oldAccess.regionalAccessSolids);
 for(const name of ['driving.mjs','regional-roads.mjs','regional-roads-plan.mjs','freeway.mjs','freeway-plan.mjs','van-nuys-airport-plan.mjs','fashion-square-plan.mjs','valley-college-plan.mjs','gymnastics-plan.mjs'])
  assert.equal(hash(readFileSync(new URL('../dist/'+name,import.meta.url),'utf8')),hash(readFileSync(resolve(baseline,name),'utf8')),name+' preserved');
 preservation={palms:districtPalms.length,basinTrees:basinTrees.length,bridges:regionalRiverBridges.length,bridgeRails:regionalAccessSolids.length,unchangedModuleCount:9};
}

// Build the exact production street meshes, independent of the footprint
// predicates. No fabricated floor is used for the road coverage assertions.
const scene=new T.Group(),up=new T.Vector3(0,1,0),down=new T.Vector3(0,-1,0),counts={};
const material=(name,color,extra={})=>new T.MeshStandardMaterial({name,color,...extra});
const at=(p,y)=>{const [x,z]=world(p);return new T.Vector3(x,y,z)};
function add(g,m,p=new T.Vector3(),q=new T.Quaternion(),s=new T.Vector3(1,1,1)){
 const mesh=new T.Mesh(g.clone(),m);mesh.position.copy(p);mesh.quaternion.copy(q);mesh.scale.copy(s);scene.add(mesh);
 counts[m.name]=(counts[m.name]||0)+(g.index?.count||g.attributes.position.count)/3;return mesh;
}
function shape(poly,holes,y,m){
 const path=r=>r.map(p=>{const [x,z]=world(p);return new T.Vector2(x,-z)}),s=new T.Shape(path(poly));s.holes=holes.map(r=>new T.Path(path(r)));
 const g=new T.ShapeGeometry(s);g.rotateX(-Math.PI/2);add(g,m,new T.Vector3(0,y,0));g.dispose();
}
function panel(a,b,y,h,w,m){const dx=(b[0]-a[0])*SCALE,dz=(b[1]-a[1])*SCALE,g=new T.BoxGeometry(Math.hypot(dx,dz),h,w);add(g,m,at([(a[0]+b[0])/2,(a[1]+b[1])/2],y),new T.Quaternion().setFromAxisAngle(up,-Math.atan2(dz,dx)));g.dispose()}
const asphalt=material('fixture asphalt',0x777777),buff=material('fixture shoulder paving',0xbbbbbb),paint=material('fixture road paint',0xffffff),gold=material('fixture lane paint',0xeeb444);
const buildStart=performance.now();buildSurfaceStreets({material,at,add,shape,asphalt,buff,paint,gold});
const streetBuildMs=performance.now()-buildStart,network=surfaceStreetNetwork(),local=[];
for(const site of [fashionSquare,valleyCollege]){
 const roads=prepareLocalStreets(site.drives);local.push(...roads);
 buildLocalStreets({roads,shape,panel,asphalt,paving:buff,paint,parking:(site.parking||[]).map(p=>[rect(p.bounds||p)])});
}
shape(vanNuysAirport.accessOutline,[],.04,asphalt);
// Local street test geometry also includes the retained doorway thresholds.
const doorPaths={'student-patio-walk':'student-union','athletic-center-walk':'athletic-center'};
const collegeWalks=valleyCollege.paths.map(p=>doorPaths[p.id]?{...p,points:[...p.points,valleyCollege.buildings.find(b=>b.id===doorPaths[p.id]).door.p]}:p);
const walkStart=scene.children.length;buildJoinedWalks(collegeWalks,shape,.027,buff);const walks=scene.children.slice(walkStart);
scene.updateMatrixWorld(true);
const pavement=scene.children.filter(m=>/asphalt/.test(m.material.name)),ray=new T.Ray(),indices=new WeakMap();
// Index actual exported vertices into small cells, so the test does not scan
// every street triangle in the district for each downward ray.
function hits(p,objects=pavement){
 let cells=indices.get(objects);const cell=12;
 if(!cells){
  cells=new Map();indices.set(objects,cells);
  for(const mesh of objects){
   const g=mesh.geometry,position=g.attributes.position,index=g.index,count=index?.count||position.count;
   for(let i=0;i<count;i+=3){
    const vertices=[0,1,2].map(k=>new T.Vector3().fromBufferAttribute(position,index?index.getX(i+k):i+k).applyMatrix4(mesh.matrixWorld));
    const bounds=[Math.min(...vertices.map(v=>v.x)),Math.min(...vertices.map(v=>v.z)),Math.max(...vertices.map(v=>v.x)),Math.max(...vertices.map(v=>v.z))];
    const triangle={vertices,mesh};
    for(let x=Math.floor(bounds[0]/cell);x<=Math.floor(bounds[2]/cell);x++)for(let z=Math.floor(bounds[1]/cell);z<=Math.floor(bounds[3]/cell);z++){
     const key=x+','+z;if(!cells.has(key))cells.set(key,[]);cells.get(key).push(triangle);
    }
   }
  }
 }
 const origin=at(p,2),key=Math.floor(origin.x/cell)+','+Math.floor(origin.z/cell),found=[];ray.set(origin,down);
 for(const {vertices,mesh} of cells.get(key)||[]){
  const point=ray.intersectTriangle(...vertices,true,new T.Vector3());
  if(point&&point.y>=-.3&&point.y<=2)found.push({point,object:mesh});
 }
 return found.sort((a,b)=>b.point.y-a.point.y);
}
const all=[...surfaceStreets,...local.map(r=>({...r,halfWidth:r.width/2}))];
for(const road of all){
 for(const side of [-.72,0,.72]){
  const path=offsetStreetPath(road.points,road.halfWidth*side);
  for(let i=1;i<path.length;i++){
   const a=path[i-1],b=path[i],length=Math.hypot(b[0]-a[0],b[1]-a[1]),samples=Math.max(1,Math.ceil(length/13));
   for(let j=0;j<samples;j++){
    const t=(j+.381966)/samples,p=a.map((v,k)=>v+(b[k]-v)*t),found=hits(p);
    assert(found.length,road.id+' visible pavement missing at '+p);stats.roadCrossSectionRays++;
    const h=found[0].point.y;assert(h>=-.114&&h<=.045,road.id+' finite ground pavement height');
    if(surfaceStreets.includes(road)&&!insideStreetRegion(...p,[vanNuysAirport.accessOutline])&&!local.some(r=>insideStreetRegion(...p,r.surface)))
     assert(Math.abs(h-surfaceStreetHeight(...p))<.006,road.id+' rendered junction grade follows plan at '+p+': '+h);
    assert(onStreetSurface(road,...p),road.id+' rendered lane has matching outline support');
   }
  }
 }
}
// Intersection probes deliberately avoid triangle edges. A second pavement
// face at the same point would expose a coplanar overlap after unioning.
for(const center of [[-1060,-415],[-1060,-300],[-1515,-300],[501,-415],[501,569],[-1060,195],[-1060,1332]]){
 for(let x=-27;x<=27;x+=6)for(let z=-27;z<=27;z+=6){
  const p=[center[0]+x+.173,center[1]+z+.291],found=hits(p);if(!found.length)continue;
  assert.equal(found.length,1,'Overlapping pavement faces at '+p);stats.duplicatePavementSamples++;stats.junctionRays++;
 }
}
for(const [id,x,z] of [['student-union',1363,-1067],['athletic-center',1412,-1775]]){
 for(const side of [-4,0,4]){assert(hits([x,z+side],walks).length,id+' flat threshold remains connected');stats.doorwayRays++}
}
for(const door of gymnasticsBuilding.doors)for(const side of [-4,0,4]){
 assert(hits([door.p[0]+side,door.p[1]+door.normal[1]*.1],walks).length,'Gym '+door.id+' flat threshold remains connected');stats.doorwayRays++;
}
// Lane paint cannot cross another road's actual junction footprint.
for(const road of network.roads){
 const other=network.roads.filter(r=>r!==road).map(r=>r.paintClearance);
 for(let i=1;i<road.road.points.length;i++)for(const [a,b] of clipStreetLine(road.road.points[i-1],road.road.points[i],other)){
  const p=a.map((v,k)=>(v+b[k])/2);assert(!other.some(r=>insideStreetRegion(...p,r)),'Interior junction paint escaped clipping');
 }
}
console.log('Actual road coverage, duplicate-face, junction and doorway mesh checks passed: '+stats.roadCrossSectionRays+' cross-section rays.');

const clamp=(v,a,b)=>Math.max(a,Math.min(b,v)),angle=v=>Math.atan2(Math.sin(v),Math.cos(v));
function densify(points){
 const path=[];
 for(let i=1;i<points.length;i++){const a=points[i-1],b=points[i],n=Math.max(1,Math.ceil(Math.hypot(b[0]-a[0],b[1]-a[1])));for(let j=0;j<n;j++)path.push(a.slice(0,2).map((v,k)=>v+(b[k]-v)*j/n))}
 path.push(points.at(-1).slice(0,2));return path;
}
function curveRoutes(road){
 const pts=road.points,groups=[];
 for(let i=1;i<pts.length-1;i++){
  const a=pts[i-1],p=pts[i],b=pts[i+1],turn=angle(Math.atan2(b[1]-p[1],b[0]-p[0])-Math.atan2(p[1]-a[1],p[0]-a[0]));
  if(Math.abs(turn)<.015)continue;
  const last=groups.at(-1);
  if(!last||i-last.at(-1)>1||Math.hypot(p[0]-pts[last.at(-1)][0],p[1]-pts[last.at(-1)][1])>65)groups.push([i]);else last.push(i);
 }
 return groups.map((g,i)=>{
  const first=g[0],last=g.at(-1),trim=(a,b)=>{const d=Math.hypot(b[0]-a[0],b[1]-a[1]),t=Math.min(1,55/d);return a.slice(0,2).map((v,k)=>v+(b[k]-v)*t)};
  return {id:road.id+' bend '+i,points:[trim(pts[first],pts[first-1]),...pts.slice(first,last+1),trim(pts[last],pts[last+1])]};
 });
}
const routes=[...all.flatMap(curveRoutes),
 {id:'Hayvenhurst north continuity',points:[[-1060,265],[-1060,125]]},
 // The long truck stops before the retained house/palm collision. A closer
 // target stops at the identical pose in the release127 baseline as well.
 {id:'Hayvenhurst house driveway',points:roundStreetPath([[-1060,1240],[-1060,1312],[-1020,1312]],20),truckPoints:[[-1060,1240],[-1060,1312],[-1035,1312]]},
 {id:'Sepulveda north junction',points:[[420,-415],[600,-415]]},
 {id:'Basin western junction',points:[[-1135,-415],[-990,-415]]},
 ...regionalRiverBridges.map(b=>{const [w,n,e,s]=b.bounds;return {id:b.id,points:b.axis==='x'?[[w-25,(n+s)/2],[e+25,(n+s)/2]]:[[(w+e)/2,n-25],[(w+e)/2,s+25]]}})
];
const coupe=fleetHomes[0],truckBase=fleetHomes.find(h=>h.id==='optimus-prime'),truck={...truckBase,id:'road-truck-probe',profile:'road-truck-probe',name:'Long truck',power:null};
const routeLog=[];
for(const era of ['brick','photo','modern']){
 worldDamage.setEra(era);worldDamage.restoreCurrentEra();
 for(const road of surfaceStreets)for(let i=1;i<road.points.length;i++){
  const a=road.points[i-1],b=road.points[i],n=Math.max(1,Math.ceil(Math.hypot(b[0]-a[0],b[1]-a[1])/18));
  for(let j=0;j<=n;j++){const p=a.slice(0,2).map((v,k)=>v+(b[k]-v)*j/n),h=heightAt(...p,0,0,era==='brick',era==='modern');assert(Number.isFinite(h)&&Math.abs(h)<.2,era+' walk support '+road.id+' '+p);stats.walkingSamples++}
 }
 for(const route of routes)for(const home of [coupe,truck])for(const reverse of [false,true]){
  const points=home===truck&&route.truckPoints?route.truckPoints:route.points;
  const path=densify(reverse?[...points].reverse():points),first=path[0],next=path[1];
  const car=createDriveState({...home,p:first,y:0,yaw:Math.atan2(next[0]-first[0],first[1]-next[1])}),body=carBody(car);
  let nearest=0,stalled=0,frames=0;
  for(;frames<4500;frames++){
   const distance=i=>Math.hypot(path[i][0]-car.x,path[i][1]-car.z);
   while(nearest+1<path.length&&distance(nearest+1)<=distance(nearest))nearest++;
   if(nearest>=path.length-4)break;
   const target=path[Math.min(path.length-1,nearest+14)],dx=target[0]-car.x,dz=target[1]-car.z;
   const error=angle(Math.atan2(dx,-dz)-car.yaw),curvature=2*Math.sin(error)/(Math.hypot(dx,dz)*SCALE);
   const lock=.65-.39*Math.min(1,Math.abs(car.speed)/18),steer=Math.atan(body.wheelbase*curvature)/lock;
   advanceCar(car,{forward:car.speed<3.5,brake:car.speed>4.3,right:clamp(steer,0,1),left:clamp(-steer,0,1)},1/40,era==='brick',()=>false,false,era==='modern');
   assert([car.x,car.z,car.y,car.speed].every(Number.isFinite)&&!car.airborne,route.id+' stays finite and grounded');
   stalled=car.speed===0?stalled+1:0;
   assert(stalled<16,era+' '+home.name+' stalled '+route.id+' '+reverse+' at '+[car.x,car.z,car.y]);
  }
  assert(frames<4500,era+' '+home.name+' route timed out '+route.id+' '+reverse+' '+nearest+'/'+path.length);
  assert(Math.abs(car.y)<.2,route.id+' stays at ground level');
  stats.controllerRoutes++;stats.controllerFrames+=frames;routeLog.push({era,road:route.id,body:home.name,reverse,frames});
 }
 for(const passage of freewayVehiclePassages){const p=westPoint([(freewayDeck.west+freewayDeck.east)/2,passage.z]);assert(freewayPassageCeiling(...p)>4.7);stats.bridgeChecks++}
 for(const bridge of regionalRiverBridges){const [w,n,e,s]=bridge.bounds;assert.equal(regionalAccessHeight((w+e)/2,(n+s)/2,0),0);stats.bridgeChecks++}
 console.log(era+' completed '+routes.length*4+' actual car/truck routes.');
}
const files=['street-geometry.mjs','surface-streets-plan.mjs','surface-streets.mjs','local-street-paving.mjs','road-grid.mjs','regional-access-plan.mjs','regional-access.mjs','sepulveda-basin-plan.mjs','sepulveda-basin.mjs','hayvenhurst-road.mjs','exterior.mjs','district-palms-plan.mjs','fashion-square.mjs','valley-college.mjs'];
const sourceHashes=Object.fromEntries(files.map(name=>[name,hash(readFileSync(new URL('../dist/'+name,import.meta.url),'utf8'))]));
const report={passed:true,scope:'Actual public and local street meshes, topology, junction paint, route support, entrances and full-body controller bends in all three developed eras',stats,streetBuildMs,trianglesByMaterial:counts,preservation,sourceHashes,routeLog,
 limitations:['Native scene lighting review is separate. This check uses production road meshes and movement controllers, not a browser GPU benchmark.','Existing 101/405 grade meshes and vehicle physics are unchanged and their full historical regression suites are not rerun.']};
if(arg('--output'))writeFileSync(arg('--output'),JSON.stringify(report,null,2)+'\n');
console.log(JSON.stringify({...stats,streetBuildMs,preservation,routesPerEra:routes.length*4,passed:true}));
