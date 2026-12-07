import assert from 'node:assert/strict';
import {createHash} from 'node:crypto';
import * as T from '../dist/vendor/three.module.min.js';
import {newcastleTowers as site,newcastleHeight,newcastleGroundHeight,newcastleGroundBlocked,newcastleRoofHeight,newcastleFlightHeight,newcastleCeiling,newcastleTreeBlocked,newcastleReservedAt,newcastleInPolygon} from '../dist/newcastle-towers-plan.mjs';
import {buildNewcastleTowers} from '../dist/newcastle-towers.mjs';
import {SCALE,heightAt,world,places} from '../dist/plan.mjs';
import {createDriveState,advanceCar,fleetHomes,toggleVehicleFlight,carExitPoint,carBody} from '../dist/driving.mjs';
import {baseFlightSolidHeight} from '../dist/delorean-flight.mjs';
import {groundCameraSolidHeight,cameraStreetFixture} from '../dist/car-camera-clearance.mjs';
import {regionalBounds,regionalTerrainBounds} from '../dist/regional-roads-plan.mjs';
import {districtPalms} from '../dist/district-palms-plan.mjs';
import {scatteredHouses} from '../dist/scattered-houses-plan.mjs';
import {genestaPark,genestaParkPoint,genestaParkContains} from '../dist/genesta-park-plan.mjs';
import {explorationCatalog} from '../dist/exploration-catalog.mjs';
import {worldDamage} from '../dist/world-damage.mjs';

// Sections can be repeated independently after a focused production fix.
const requested=process.argv.find(s=>/^--(geometry|walking|driving)-only$/.test(s));
const enabled=name=>!requested||requested===`--${name}-only`;
const near=(a,b,label,t=.025)=>assert(Number.isFinite(a)&&Math.abs(a-b)<=t,`${label}: ${a} versus ${b}`);
const center=b=>[(b[0]+b[2])/2,(b[1]+b[3])/2];
const overlaps=(a,b)=>a[0]<b[2]&&a[2]>b[0]&&a[1]<b[3]&&a[3]>b[1];
const point=p=>[p[0]-6,p[1]+191],route=ps=>ps.map(point);
const corners=b=>[[b[0],b[1]],[b[2],b[1]],[b[2],b[3]],[b[0],b[3]]];
const digest=value=>createHash('sha256').update(JSON.stringify(value)).digest('hex');
const clear=()=>false,dt=1/60;
assert.deepEqual(regionalTerrainBounds,regionalBounds,'Visible green and the driving boundary stay aligned');
assert.deepEqual(regionalBounds,[-1650,-2500,1595,1520],'No world expansion');
assert.equal(scatteredHouses.length,62,'All scattered homes remain');
assert.equal(districtPalms.length,344,'All district palms remain');
assert.equal(digest(districtPalms),'4b7b4c062aa381cd76a1bcd742c303c67f2dc3850a9946127534bd1c0fd4644f','Every retained palm keeps its identity, position and appearance');
assert.equal(digest(scatteredHouses),'1d45faa6df436102350fcb55ae88e7d2fee69923dbf4d7303af134a9d64bd03c','Every retained home keeps its identity, position and geometry');
const neighbor=scatteredHouses.find(h=>h.id==='scattered-house-17-0');
assert(neighbor);near(neighbor.p[0],-1549.8782836748069,'Northern neighbor stays in place',1e-8);near(neighbor.p[1],-12.203524250502142,'Northern neighbor stays in place',1e-8);
near(genestaPark.lot[1],212.93583778427952,'Park moves east along Ventura',1e-8);
assert.deepEqual(site.bounds,[-1650,246,-1496,381],'Lawn meets the unchanged western boundary');
assert.deepEqual(site.building,[-1648,256,-1518,371],'Unchanged building is translated directly west of the park');
assert(site.bounds[1]>genestaPark.lot[1]&&site.bounds[3]<genestaPark.lot[3],'Apartment and park overlap along the entire apartment north-south extent');
near(site.entrance[1],(genestaPark.lot[1]+genestaPark.lot[3])/2,'Entrance faces the middle of the park',.1);
for(const p of corners(site.bounds))assert(!genestaParkContains(...p),'Apartment lawn does not cover the actual rotated park polygon');
for(const h of scatteredHouses)assert(!overlaps(site.bounds,h.bounds),'Retain home '+h.id);
for(const p of districtPalms)assert(!newcastleReservedAt(...p.p),'Retain district palm '+p.id);
for(const h of fleetHomes)assert(!newcastleReservedAt(...h.p),'Retain parked vehicle '+h.id);
for(const s of site.solids)for(const p of corners(s.bounds))assert(!genestaParkContains(...p),'Building solid overlaps actual park '+s.id);
assert(site.visitorStop.p[0]>site.building[2]&&site.visitorStop.target[0]<site.visitorStop.p[0],'Bookmark approaches the east-facing front');
for(const id of ['newcastle-towers','newcastle-courtyard']){const stops=places.filter(p=>p.id===id);assert.equal(stops.length,1,'One bookmark: '+id);assert(stops[0].shared,'Bookmark is shared across developed eras: '+id);}
assert.equal(explorationCatalog.areas.filter(p=>p.id===site.id).length,1,'One building discovery');
assert(!explorationCatalog.areas.some(p=>p.id==='newcastle-courtyard'),'Courtyard does not duplicate the building discovery');

// Assemble the real production builder. Rays below inspect rendered triangles,
// independently of the support, ceiling and obstacle implementations.
const scene=new T.Group(),snowGroup=new T.Group(),materials=new Set(),maps=[],signText=[];
const up=new T.Vector3(0,1,0),down=new T.Vector3(0,-1,0);scene.add(snowGroup);snowGroup.visible=false;
const at=(p,y)=>{const q=world(p);return new T.Vector3(q[0],y,q[1])};
const snow=new T.MeshStandardMaterial({name:'Newcastle test snow',color:0xffffff,side:T.DoubleSide});
const material=(name,color,options={})=>{const m=new T.MeshStandardMaterial({name,color,...options});materials.add(m);return m};
function add(g,m,p=new T.Vector3(),q=new T.Quaternion(),s=new T.Vector3(1,1,1)){const mesh=new T.Mesh(g.clone(),m);mesh.position.copy(p);mesh.quaternion.copy(q);mesh.scale.copy(s);(m===snow?snowGroup:scene).add(mesh);return mesh}
function box(p,y,w,h,d,m,yaw=0){add(new T.BoxGeometry(w,h,d),m,at(p,y),new T.Quaternion().setFromAxisAngle(up,yaw))}
function panel(a,b,y,h,d,m){const dx=(b[0]-a[0])*SCALE,dz=(b[1]-a[1])*SCALE;box([(a[0]+b[0])/2,(a[1]+b[1])/2],y,Math.hypot(dx,dz),h,d,m,-Math.atan2(dz,dx))}
function beam(a,ay,b,by,r,m,rect=false){const p=at(a,ay),q=at(b,by),d=q.clone().sub(p);add(rect?new T.BoxGeometry(r,d.length(),r):new T.CylinderGeometry(r,r,d.length(),10),m,p.add(q).multiplyScalar(.5),new T.Quaternion().setFromUnitVectors(up,d.normalize()))}
function shape(poly,holes,y,m){const pts=p=>p.map(q=>{const a=world(q);return new T.Vector2(a[0],-a[1])}),s=new T.Shape(pts(poly));s.holes=holes.map(p=>new T.Path(pts(p)));const g=new T.ShapeGeometry(s);g.rotateX(-Math.PI/2);add(g,m,new T.Vector3(0,y,0))}
function quad(points,m){const p=[];for(const i of points.length===3?[0,1,2]:[0,1,2,0,2,3])p.push(...points[i].toArray());const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(p,3));g.computeVertexNormals();add(g,m)}
function canvasMap(w,h,paint){const g=new Proxy({fillText:t=>signText.push(t)},{get:(o,k)=>o[k]??(()=>{}),set:(o,k,v)=>{o[k]=v;return true}});paint(g,w,h);const map=new T.CanvasTexture({width:w,height:h});maps.push(map);return map}
const stats=buildNewcastleTowers({material,box,panel,beam,shape,quad,add,at,canvasMap,snowCaps:snow});scene.updateMatrixWorld(true);
const ray=new T.Raycaster(),visible=o=>{for(let p=o;p;p=p.parent)if(!p.visible)return false;return true};
function cast(p,y,direction,distance){ray.set(at(p,y),direction);ray.near=.001;ray.far=distance;return ray.intersectObject(scene,true).filter(h=>visible(h.object))}
const extent=new T.Box3().setFromObject(scene),west=extent.min.x/SCALE+150;
near(west,regionalBounds[0],'Actual rear roof and lawn meet western green edge',.0001);
let triangles=0;scene.traverse(o=>{assert(!o.isLight,'No additional dynamic lights');if(o.isMesh)triangles+=(o.geometry.index?.count??o.geometry.attributes.position.count)/3});
assert(triangles<80000,'Compact static architecture triangle budget: '+triangles);
assert.equal(maps.length,1,'One hanging-sign texture');assert.deepEqual(signText,['5415','NEWCASTLE','TOWERS','Spacious 1, 2 & 3 Bedroom Apts','• Air Conditioning','• Modern Kitchens • Pool','• Gated Covered Parking','NO VACANCY']);
let roofRays=0,wallRays=0,surfaceRays=0,clearanceRays=0,treeRays=0,railChecks=0,walkingSamples=0,walkingRoutes=0,driveRoutes=0,vehicleStops=0,roofLandings=0,controllerFrames=0,vacatedProbes=0;

if(enabled('geometry')){
 for(const r of site.roofs){const [w,n,e,s]=r.bounds;for(const fx of [.12,.31,.52,.73,.88])for(const fz of [.12,.31,.52,.73,.88]){
  const p=[w+(e-w)*fx,n+(s-n)*fz],hit=cast(p,10.2,down,1.0).find(h=>h.object.material.name==='Newcastle Towers flat gray roof');
  assert(hit,'Rendered flat roof missing '+p);near(hit.point.y,9.58,'Actual roof top',.008);near(newcastleRoofHeight(...p),hit.point.y,'Roof support matches triangles',.008);assert(hit.face.normal.y>0,'Roof top faces outward');roofRays++;
 }}
 for(const s of [...site.steps,...site.gallerySlabs]){
  const p=center(s.bounds),hit=cast(p,s.top+.10,down,.32).find(h=>h.object.material.name.includes(s.finish==='step'?'stair treads':s.finish==='balcony'?'balcony fascia':'gallery concrete'));
  assert(hit,'Rendered stair or gallery missing '+s.id);near(hit.point.y,s.top,'Exact supported tread/slab '+s.id,.008);surfaceRays++;
 }
 for(const [reference,floor,ceiling] of [[[ -1522,123.5],.02,2.98],[[-1570,89.5],.02,2.98],[[-1570,89.5],3.2,6.18],[[-1570,89.5],6.4,9.38],[[-1590,103.5],.02,2.98],[[-1610,103.5],0,1.38]]){const p=point(reference);
  const start=floor+.3,hit=cast(p,start,up,11)[0];assert(hit,'Rendered overhead surface missing '+p);near(hit.point.y,ceiling,'Actual slab or header underside',.008);near(newcastleCeiling(...p,floor),hit.point.y,'Ceiling follows actual underside',.008);clearanceRays++;
 }
 for(const [referenceA,referenceB,y] of [[[-1490,99],[-1520,99],1.5],[[-1490,148],[-1520,148],1.5],[[-1630,50],[-1630,75],1.5],[[-1643.5,130],[-1630,130],4.7],[[-1575,194],[-1575,172],7.7]]){const a=point(referenceA),b=point(referenceB);
  const d=at(b,y).sub(at(a,y)),hit=cast(a,y,d.clone().normalize(),d.length()).find(h=>h.object.material.name.includes('stucco'));
  assert(hit,'Closed exterior wall is absent '+a);const p=[hit.point.x/SCALE+150,hit.point.z/SCALE+195];assert(newcastleGroundBlocked(...p,y-.5,1),'Visible wall blocks a body');wallRays++;
 }
 for(const z of [120.5,123.5,126.5]){
  const hits=cast(point([-1490,z]),1.5,new T.Vector3(-1,0,0),47*SCALE);assert.equal(hits.length,0,'The real east passage is open at pedestrian height '+z);clearanceRays++;
 }
 const pool=site.pool;
 for(const p of route([[-1581,124],[-1570,132],[-1558,126]])){
  assert(newcastleInPolygon(...p,pool.outline));const hits=cast(p,1,down,2);assert(hits.length,'Pool is rendered');
  near(hits[0].point.y,pool.waterHeight,'Water is exposed through every ground cutout',.006);assert(hits[0].object.material.name.includes('water'),'Water is the first pool surface');
  const basin=hits.find(h=>h.object.material.name.includes('shallow pool basin'));assert(basin,'Pool basin is rendered');near(basin.point.y,newcastleGroundHeight(...p),'Pool support matches actual basin',.006);surfaceRays+=2;
 }
 for(const i of [0,2,4,6]){const a=pool.outline[i],b=pool.coping[i],p=[(a[0]+b[0])/2,(a[1]+b[1])/2];near(cast(p,1,down,2)[0].point.y,.06,'Visible coping top',.008);surfaceRays++;}
 const gateHits=cast(point([-1543,124.5]),1,new T.Vector3(-1,0,0),2.1);assert.equal(gateHits.length,0,'Pool gate has a genuine open passage');clearanceRays++;
 const rails=site.solids.filter(s=>s.id.includes('-bar-')&&(s.id.startsWith('pool-fence-')||s.id.includes('-gallery-rail-')));
 for(const s of rails.filter((_,i)=>i%Math.max(1,Math.floor(rails.length/24))===0)){
  const p=center(s.bounds),y=(s.base+s.top)/2,hit=cast([p[0]+1,p[1]],y,new T.Vector3(-1,0,0),.65).find(h=>h.object.material.name.includes('black ironwork'));
  assert(hit,'Actual protective iron bar missing '+s.id);assert(newcastleGroundBlocked(...p,Math.max(.02,s.base-.1),1.64),'Protective rail has collision '+s.id);railChecks++;
 }
 for(const t of site.trees){
  const y=Math.min(1.7,t.stemHeight*.6),origin=[t.p[0]+(t.radius+.30)/SCALE,t.p[1]],hit=cast(origin,y,new T.Vector3(-1,0,0),.65).find(h=>h.object.material.name.includes(t.style==='pale'?'garden trunks':'palm bark'));
  assert(hit,'Actual tree stem missing '+t.id);const hitX=hit.point.x/SCALE+150;near((hitX-t.p[0])*SCALE,t.radius,'Rendered stem uses collision radius',.025);assert(newcastleTreeBlocked(...t.p),'Rendered trunk blocks walking');treeRays++;
 }
 // A short palm crown must not pass through any of the exterior balcony slabs.
 const balconies=site.gallerySlabs.filter(s=>s.id.startsWith('front-balcony'));
 scene.traverse(o=>{if(!o.isMesh||!o.material.name.includes('foliage'))return;const b=new T.Box3().setFromObject(o);if(b.min.x/SCALE+150<-1521||b.max.y>7)return;
  const grid=[b.min.x/SCALE+150,b.min.z/SCALE+195,b.max.x/SCALE+150,b.max.z/SCALE+195];
  for(const s of balconies)assert(!(overlaps(grid,s.bounds)&&b.min.y<s.top&&b.max.y>s.base),'Front palm foliage intersects a balcony slab');
 });
 const sign=cast(point([-1490,113.6]),1.625,new T.Vector3(-1,0,0),4).find(h=>h.object.material.name==='Newcastle Towers name lettering');assert(sign,'Readable sign faces east');clearanceRays++;
 snowGroup.visible=true;for(const p of route([[-1630,130],[-1570,75],[-1522,148]])){const hit=cast(p,9.9,down,1)[0];assert.equal(hit.object.material,snow,'Snow covers the actual roof');near(hit.point.y,9.594,'Snow cap follows roof',.003);roofRays++;}snowGroup.visible=false;
 for(const z of [260,295,335,365]){const p=[-1649.9,z],hit=cast(p,10.1,down,1)[0];assert(hit&&hit.object.material.name.includes('trim'),'The visible rear parapet reaches the western boundary');near(hit.point.y,newcastleFlightHeight(...p),'Rear edge collision follows actual visible trim');roofRays++;}
 for(let j=1;j<site.entryPath.length;j++){
  const a=site.entryPath[j-1],b=site.entryPath[j],dx=b[0]-a[0],dz=b[1]-a[1],length=Math.hypot(dx,dz),count=Math.ceil(length/3);
  for(let i=0;i<=count;i++)for(const side of [-1,0,1]){const p=[a[0]+dx*i/count-dz/length*side*.95/SCALE,a[1]+dz*i/count+dx/length*side*.95/SCALE],hit=cast(p,1.6,down,1.7)[0];assert(hit&&hit.object.material.name.includes('courtyard and approach'),'Connector paving is visually continuous');near(hit.point.y,.02,'Connector uses its actual visible floor',.006);surfaceRays++;}
 }
 for(let x=-1640;x<=-1495;x+=15)for(let z=60;z<=185;z+=15){assert.equal(cast([x,z],16,down,17).length,0,'No rendered architecture remains in vacated parcel');vacatedProbes++;}
}

const stairRoute=route([[-1593,98.5],[-1610,98.5],[-1610,107.5],[-1590,107.5],[-1590,90.5]]);
const galleryLoop=route([[-1590,90.5],[-1536.5,90.5],[-1536.5,155.5],[-1616.5,155.5],[-1616.5,90.5],[-1590,90.5]]);
const gardenRoute=route([[-1543,123.5],[-1543,149],[-1594.5,149],[-1594.5,132],[-1616.5,132],[-1616.5,114],[-1616.5,149],[-1543,149],[-1543,124.5],[-1550,124.5]]);
function walk(route,initial,era,label,expected){
 const modern=era==='modern',open=era==='brick';let y=initial;
 for(let j=1;j<route.length;j++){const a=route[j-1],b=route[j],n=Math.ceil(Math.hypot(b[0]-a[0],b[1]-a[1])/.5);
  for(let i=0;i<=n;i++){const p=a.map((v,k)=>v+(b[k]-v)*i/n),h=heightAt(...p,y,0,open,modern);
   assert(Number.isFinite(h),`${era} ${label} blocked at ${p}, previous ${y}`);assert(Math.abs(h-y)<=.341,`${era} ${label} has an excessive step at ${p}`);y=h;walkingSamples++;
   if(era==='brick'&&newcastleReservedAt(...p)&&i%17===0&&!label.includes('western edge')){
    const hits=cast(p,y+1.65,down,1.95).filter(h=>!h.object.material.name.includes('foliage')&&!h.object.material.name.includes('flowers'));
    // A foot may meet the next riser just before its centre crosses the edge.
    // Probe that same small footprint against triangles, never a height formula.
    if(!hits.some(h=>Math.abs(h.point.y-y)<.06))for(const [dx,dz] of [[.12,0],[-.12,0],[0,.12],[0,-.12]])hits.push(...cast([p[0]+dx/SCALE,p[1]+dz/SCALE],y+.24,down,.5));
    const hit=hits.sort((a,b)=>Math.abs(a.point.y-y)-Math.abs(b.point.y-y))[0];assert(hit,`No actual support for ${label} at ${p}`);near(hit.point.y,y,`Actual foot support on ${label} at ${p} (${hit.object.material.name})`,.06);surfaceRays++;
   }
  }
 }
 if(expected!==undefined)near(y,expected,`${era} ${label} destination`,.025);walkingRoutes++;return y;
}
const van={halfLength:2.6,halfWidth:.95,height:2.5,wheelbase:3.2},truck={halfLength:4.7,halfWidth:1.23,height:3.8,wheelbase:5.1};
function advance(car,controls,era){advanceCar(car,controls,dt,era==='brick',clear,false,era==='modern');controllerFrames++;assert([car.x,car.z,car.y,car.yaw,car.speed].every(Number.isFinite),'Finite vehicle controller');}
function straight(a,b,era,body,{reverse=false,yaw,initial,tolerance=.65,maxFrames=1400}={}){
 const modern=era==='modern',open=era==='brick';const car=createDriveState({p:a,y:initial??heightAt(...a,0,0,open,modern),yaw:yaw??Math.atan2(b[0]-a[0],a[1]-b[1]),profile:body?'newcastle-probe':'coupe',...(body?{body}:{})});let best=Infinity;
 for(let i=0;i<maxFrames&&best>tolerance;i++){advance(car,reverse?{reverse:true}:{forward:true},era);best=Math.min(best,Math.hypot(car.x-b[0],car.z-b[1])*SCALE);}
 assert(best<=tolerance,`${era} full vehicle route blocked ${JSON.stringify({a,b,body,reverse,best,x:car.x,z:car.z})}`);car.speed=0;assert(carExitPoint(car,open,clear,false,modern),'Safe vehicle exit');driveRoutes++;return car;
}
function follow(route,era,body){
 const p=route[0],q=route[1],car=createDriveState({p,y:heightAt(...p,0,0,era==='brick',era==='modern'),yaw:Math.atan2(q[0]-p[0],p[1]-q[1]),profile:body?'newcastle-probe':'coupe',...(body?{body}:{})});let target=1,stalled=0;
 for(let frame=0;frame<4200&&target<route.length;frame++){
  const q=route[target],distance=Math.hypot(q[0]-car.x,q[1]-car.z)*SCALE;if(distance<(target===route.length-1?1:2.1)){target++;continue;}
  const desired=Math.atan2(q[0]-car.x,car.z-q[1]),error=Math.atan2(Math.sin(desired-car.yaw),Math.cos(desired-car.yaw)),speed=Math.abs(error)>.36?2.7:4.5,turn=Math.max(-1,Math.min(1,error*4));
  advance(car,{forward:car.speed<speed-.04,brake:car.speed>speed+.12,left:Math.max(0,-turn),right:Math.max(0,turn)},era);
  assert(!car.airborne&&Math.abs(car.y)<.21,'Approach remains on level ground');stalled=car.speed<.02?stalled+1:0;assert(stalled<150,`${era} approach stalled near ${car.x},${car.z}, target ${q}`);
 }
 assert.equal(target,route.length,`${era} continuous approach reaches the east frontage`);driveRoutes++;
}
for(const era of ['brick','photo','modern']){
 worldDamage.setEra(era);worldDamage.restoreCurrentEra();const modern=era==='modern',open=era==='brick';
 if(enabled('walking')){
  for(const stop of [site.visitorStop,site.courtyardStop])near(heightAt(...stop.p,stop.height,0,open,modern),stop.height,'Bookmark has real support '+stop.id);
  for(const r of [site.entryPath,site.walkRoute,gardenRoute]){const end=walk(r,0,era,'ground court and park route');walk([...r].reverse(),end,era,'reverse ground court and park route');}
  const poolWalk=route([[-1543,124.5],[-1550,124.5],[-1578,124.5]]);walk(poolWalk,.02,era,'open pool gate and basin',-.14);walk([...poolWalk].reverse(),-.14,era,'pool basin return',.02);
  const parkRoute=[genestaParkPoint(15.8,2.2),genestaParkPoint(15.8,33.8),...site.entryPath];walk(parkRoute,0,era,'translated park path',.02);
  for(const level of [0,3.2]){
   walk(stairRoute,level,era,'ascending switchback stair',level+3.2);walk(galleryLoop,level+3.2,era,'upper gallery loop',level+3.2);walk([...stairRoute].reverse(),level+3.2,era,'descending switchback stair',level+.16);
  }
  // Continue directly between stacked flights, without teleporting floors.
  walk([...stairRoute,point([-1590,98.5]),...stairRoute],0,era,'continuous two-story stair ascent',6.4);
  walk([[-1649.5,242],[-1497,242]],0,era,'northern edge walking',0);
  walk([[-1649.5,385],[-1497,385]],0,era,'southern edge walking',0);
  walk([[-1649,246],[-1649,381]],0,era,'rear foot passage',0);
  for(const z of [270,300,340,365])assert.equal(heightAt(-1647.5,z,0,0,open,modern),null,'Rear building edge has visible wall collision');
  for(const level of [3.2,6.4])for(const p of route([[-1570,93],[-1570,152],[-1613,130],[-1540,130]]))assert.equal(heightAt(...p,level,0,open,modern),null,'Gallery rails prevent walking off the edge');
  assert.equal(heightAt(...point([-1522,100]),0,0,open,modern),null,'Private apartments remain closed');
  assert.equal(heightAt(...point([-1610,103.5]),0,0,open,modern),null,'A real low stair landing blocks a standing body');
  assert.equal(newcastleHeight(...point([-1522,123.5]),.02,{bodyHeight:3.8}),null,'Tall truck cannot fit the entry header');
  near(newcastleHeight(...point([-1522,123.5]),.02,{bodyHeight:2.5}),.02,'Van clears the true header');
  for(const t of site.trees){assert.equal(heightAt(...t.p,0,0,open,modern),null,'Visible stem stops walking');near(baseFlightSolidHeight(...t.p,modern),t.stemHeight,'Flight sees exact stem');assert(cameraStreetFixture(...t.p),'Chase camera exempts a narrow tree stem');}
  for(const p of route([[-1630,130],[-1570,75],[-1522,148]])){near(heightAt(...p,9.58,0,open,modern),9.58,'Roof walking support');near(baseFlightSolidHeight(...p,modern),9.58,'Aircraft sees the real roof');near(groundCameraSolidHeight(...p,modern),9.58,'Camera sees the real roof');}
  for(let x=-1640;x<=-1495;x+=15)for(let z=60;z<=185;z+=15){
   near(heightAt(x,z,0,0,open,modern),0,'Vacated parcel has real open ground');near(baseFlightSolidHeight(x,z,modern),0,'Vacated roofs leave no aircraft obstacle');assert.equal(newcastleHeight(x,z,0),undefined);assert.equal(newcastleCeiling(x,z,0),Infinity);vacatedProbes++;
  }
 }
 if(enabled('driving')){
  for(const body of [undefined,van]){
   const car=straight(point([-1455,123.5]),point([-1537.5,123.5]),era,body,{yaw:-Math.PI/2,tolerance:.45});
   straight([car.x,car.z],point([-1455,123.5]),era,body,{reverse:true,yaw:-Math.PI/2,initial:car.y});
   follow([[-1497,440],[-1497,326],[-1512,314.5],[-1537,314.5]],era,body);
  }
  // Long bodies remain free around the parcel and stop only at visible edges.
  for(const path of [[[-1497,235],[-1630,235]],[[-1497,430],[-1497,245]]])for(const body of [undefined,truck])straight(...path,era,body,{tolerance:1.4});
  for(const [reference,body,label,localLimit] of [[[-1455,123.5],truck,'low entrance balcony/header',-1505],[[-1455,134],undefined,'closed frontage wall',-1512]]){const p=point(reference),limit=localLimit-6;
   const car=createDriveState({p,y:0,yaw:-Math.PI/2,profile:body?'newcastle-probe':'coupe',...(body?{body}:{})});for(let i=0;i<420;i++)advance(car,{forward:true},era);
   assert.equal(car.speed,0,'Vehicle stops at '+label);const nose=car.x-carBody(car).halfLength/SCALE;assert(nose>limit-1&&nose<limit+2,`${label} stops at rendered edge: ${nose} vs ${limit}`);
   const x=car.x;for(let i=0;i<210;i++)advance(car,{reverse:true},era);assert(car.x>x+8,'Vehicle reverses away from '+label);vehicleStops++;
  }
  const boundaryCar=createDriveState({p:[-1630,235],y:0,yaw:-Math.PI/2,profile:'coupe'});for(let i=0;i<300;i++)advance(boundaryCar,{forward:true},era);assert.equal(boundaryCar.speed,0,'The visible western world edge stops the car');assert(boundaryCar.x>regionalBounds[0]&&boundaryCar.x<regionalBounds[0]+12,'World stop is at the actual edge');const bx=boundaryCar.x;for(let i=0;i<180;i++)advance(boundaryCar,{reverse:true},era);assert(boundaryCar.x>bx+8,'Reverse escape from western boundary');vehicleStops++;
  for(const p of route([[-1630,130],[-1570,75]])){
   const home=fleetHomes.find(h=>h.profile==='DeLorean'),car=createDriveState({...home,p,y:14.58,yaw:Math.PI/2});Object.assign(car,{flightMode:'hover',flightBlend:1,hoverTarget:car.y});const request=toggleVehicleFlight(car,clear,modern);assert(request.ok&&request.mode==='landing','Real unobstructed roof accepts landing');
   for(let i=0;i<900&&car.flightMode!=='drive';i++)advance(car,{},era);assert.equal(car.flightMode,'drive','DeLorean lands on real roof');near(car.y,9.58,'Roof landing altitude',.04);assert(carExitPoint(car,open,clear,false,modern),'Safe roof exit');roofLandings++;
  }
 }
}
worldDamage.restoreCurrentEra();
console.log(JSON.stringify({ok:true,coverage:requested??'full',...stats,triangles,materials:materials.size,textures:maps.length,westernmostGeometry:west,westernGreenMarginMeters:(west-regionalBounds[0])*SCALE,roofRays,wallRays,surfaceRays,clearanceRays,treeRays,railChecks,walkingSamples,walkingRoutes,driveRoutes,vehicleStops,roofLandings,controllerFrames,vacatedProbes}));
