import assert from 'node:assert/strict';
import {createHash} from 'node:crypto';
import * as T from '../dist/vendor/three.module.min.js';
import {courtyardApartments as site,courtyardGroundHeight,courtyardGroundBlocked,courtyardRoofHeight,
 courtyardFlightHeight,courtyardCeiling,courtyardTreeBlocked,courtyardReservedAt} from '../dist/courtyard-apartments-plan.mjs';
import {buildCourtyardApartments} from '../dist/courtyard-apartments.mjs';
import {districtPalms} from '../dist/district-palms-plan.mjs';
import {buildDistrictPalms} from '../dist/district-palms.mjs';
import {scatteredHouses} from '../dist/scattered-houses-plan.mjs';
import {SCALE,heightAt,world,places} from '../dist/plan.mjs';
import {createDriveState,advanceCar,fleetHomes,toggleVehicleFlight,carExitPoint} from '../dist/driving.mjs';
import {baseFlightSolidHeight} from '../dist/delorean-flight.mjs';
import {groundCameraSolidHeight,cameraStreetFixture} from '../dist/car-camera-clearance.mjs';
import {regionalBounds,regionalTerrainBounds} from '../dist/regional-roads-plan.mjs';
import {explorationCatalog} from '../dist/exploration-catalog.mjs';
import {worldDamage} from '../dist/world-damage.mjs';

// Keep geometry, walking and driving independently repeatable after a focused fix.
const requested=process.argv.find(s=>/^--(geometry|walking|driving|roofs)-only$/.test(s));
const enabled=name=>!requested||requested===`--${name}-only`;
const near=(a,b,label,t=.025)=>assert(Number.isFinite(a)&&Math.abs(a-b)<=t,`${label}: ${a} versus ${b}`);
const center=b=>[(b[0]+b[2])/2,(b[1]+b[3])/2];
const overlaps=(a,b)=>a[0]<b[2]&&a[2]>b[0]&&a[1]<b[3]&&a[3]>b[1];
const digest=value=>createHash('sha256').update(JSON.stringify(value)).digest('hex');
const clear=()=>false,dt=1/60;
assert.deepEqual(regionalTerrainBounds,regionalBounds,'Visible green and playable boundaries stay aligned');
assert.deepEqual(regionalBounds,[-1650,-2500,1595,1520],'No map expansion');
assert.equal(districtPalms.length,344,'All existing district palms remain');
assert.equal(scatteredHouses.length,62,'All existing scattered homes remain');
assert.equal(digest(districtPalms),'4b7b4c062aa381cd76a1bcd742c303c67f2dc3850a9946127534bd1c0fd4644f','Retained palm identities, placement and appearance');
assert.equal(digest(scatteredHouses),'1d45faa6df436102350fcb55ae88e7d2fee69923dbf4d7303af134a9d64bd03c','Retained home identities, placement and geometry');
assert(site.bounds[0]>=621&&site.bounds[1]>=-1192&&site.bounds[2]<=766&&site.bounds[3]<=-1058,'Apartment stays within the verified vacant parcel');
assert(site.building[0]>539&&site.building[3]<-1052,'Building is east of Sepulveda and north of the existing access road');
assert(site.visitorStop.p[1]>site.building[3]&&site.visitorStop.target[1]<site.visitorStop.p[1],'The public view approaches the south-facing frontage');
for(const h of scatteredHouses)assert(!overlaps(site.bounds,h.bounds),'Preserve the complete neighboring home lot '+h.id);
for(const p of districtPalms)assert(!courtyardReservedAt(...p.p),'Retain district palm '+p.id);
for(const h of fleetHomes)assert(!courtyardReservedAt(...h.p),'Retain parked vehicle '+h.id);
for(const id of ['courtyard-apartments','courtyard-apartments-court']){
 const found=places.filter(p=>p.id===id);assert.equal(found.length,1,'One shared bookmark '+id);assert(found[0].shared,'Shared developed-era bookmark '+id);
}
assert.equal(explorationCatalog.areas.filter(p=>p.id===site.id).length,1,'One building discovery');
assert(!explorationCatalog.areas.some(p=>p.id==='courtyard-apartments-court'),'Court bookmark does not duplicate discovery');

// These rays inspect the actual production triangles, independently of the
// height and obstacle formulas used by the walking and vehicle controllers.
const scene=new T.Group(),snowGroup=new T.Group(),materials=new Set();
const up=new T.Vector3(0,1,0),down=new T.Vector3(0,-1,0);scene.add(snowGroup);snowGroup.visible=false;
const at=(p,y)=>{const q=world(p);return new T.Vector3(q[0],y,q[1])};
const snow=new T.MeshStandardMaterial({name:'Courtyard test snow',color:0xffffff,side:T.DoubleSide});
const material=(name,color,options={})=>{const m=new T.MeshStandardMaterial({name,color,...options});materials.add(m);return m};
function add(g,m,p=new T.Vector3(),q=new T.Quaternion(),s=new T.Vector3(1,1,1)){const mesh=new T.Mesh(g.clone(),m);mesh.position.copy(p);mesh.quaternion.copy(q);mesh.scale.copy(s);(m===snow?snowGroup:scene).add(mesh);return mesh;}
function box(p,y,w,h,d,m,yaw=0){add(new T.BoxGeometry(w,h,d),m,at(p,y),new T.Quaternion().setFromAxisAngle(up,yaw));}
function panel(a,b,y,h,d,m){const dx=(b[0]-a[0])*SCALE,dz=(b[1]-a[1])*SCALE;box([(a[0]+b[0])/2,(a[1]+b[1])/2],y,Math.hypot(dx,dz),h,d,m,-Math.atan2(dz,dx));}
function beam(a,ay,b,by,r,m,rect=false){const p=at(a,ay),q=at(b,by),d=q.clone().sub(p);add(rect?new T.BoxGeometry(r,d.length(),r):new T.CylinderGeometry(r,r,d.length(),10),m,p.add(q).multiplyScalar(.5),new T.Quaternion().setFromUnitVectors(up,d.normalize()));}
function shape(poly,holes,y,m){const pts=p=>p.map(q=>{const a=world(q);return new T.Vector2(a[0],-a[1])}),s=new T.Shape(pts(poly));s.holes=holes.map(p=>new T.Path(pts(p)));const g=new T.ShapeGeometry(s);g.rotateX(-Math.PI/2);add(g,m,new T.Vector3(0,y,0));}
function quad(points,m){const p=[];for(const i of points.length===3?[0,1,2]:[0,1,2,0,2,3])p.push(...points[i].toArray());const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(p,3));g.computeVertexNormals();add(g,m);}
const stats=buildCourtyardApartments({material,box,panel,beam,shape,quad,add,at,snowCaps:snow});scene.updateMatrixWorld(true);
const ray=new T.Raycaster(),visible=o=>{for(let p=o;p;p=p.parent)if(!p.visible)return false;return true};
const soft=o=>/hedges|leaves/.test(o.material?.name||'');
function cast(p,y,direction,distance,{hard=false}={}){ray.set(at(p,y),direction);ray.near=.001;ray.far=distance;return ray.intersectObject(scene,true).filter(h=>visible(h.object)&&(!hard||!soft(h.object)));}
let triangles=0;scene.traverse(o=>{assert(!o.isLight,'No new dynamic lights');if(o.isMesh)triangles+=(o.geometry.index?.count??o.geometry.attributes.position.count)/3;});
assert(materials.size<=28,'Bounded shared material palette');for(const m of materials)assert(!m.map,'No new image textures');
assert(triangles<65000,'Bounded static apartment geometry budget: '+triangles);
let roofRays=0,wallRays=0,surfaceRays=0,clearanceRays=0,treeRays=0,railChecks=0,walkingSamples=0,walkingRoutes=0,driveRoutes=0,vehicleStops=0,roofLandings=0,roofRejections=0,controllerFrames=0;

if(enabled('geometry')){
 for(const r of site.roofs){const [w,n,e,s]=r.bounds;
  for(const fx of [.06,.28,.50,.72,.94])for(const fz of [.06,.28,.50,.72,.94]){
   const p=[w+(e-w)*fx,n+(s-n)*fz],height=courtyardFlightHeight(...p,{ignoreTrees:true});
   const hit=cast(p,site.roofTop+1.5,down,5,{hard:true})[0];
   assert(hit,'Missing roof surface at '+p);near(hit.point.y,height,'Roof and hard rooftop fixture support '+p,.035);
   assert(hit.face.normal.clone().applyMatrix3(new T.Matrix3().getNormalMatrix(hit.object.matrixWorld)).y>0,'Roof surface faces upward '+p);roofRays++;
  }
 }
 for(const s of [...site.steps,...site.gallerySlabs]){
  const p=center(s.bounds),hit=cast(p,s.top+.10,down,.35,{hard:true})[0];
  assert(hit,'Missing actual stair or gallery '+s.id);near(hit.point.y,s.top,'Exact visible tread/slab '+s.id,.009);surfaceRays++;
 }
 for(const [a,b] of [[[635,-1078],[635,-1092]],[[750,-1078],[750,-1092]],[[620,-1145],[635,-1145]],[[766,-1145],[750,-1145]],[[692,-1191],[692,-1170]]]){
  const y=1.9,d=at(b,y).sub(at(a,y)),hit=cast(a,y,d.clone().normalize(),d.length(),{hard:true})[0];
  assert(hit,'A visible exterior wall is missing '+a);const p=[hit.point.x/SCALE+150,hit.point.z/SCALE+195];
  assert(courtyardGroundBlocked(...p,y-.7,1.2),'A rendered wall lacks matching collision '+p);wallRays++;
 }
 for(const x of [689.5,692,694.5]){
  assert.equal(cast([x,-1080],2.0,new T.Vector3(0,0,-1),23*SCALE,{hard:true}).length,0,'The raised entrance remains visibly open '+x);clearanceRays++;
 }
 for(const [p,floor] of [[[692,-1093],.64],[[677,-1140],.64],[[677,-1140],3.84]]){
  const hit=cast(p,floor+.35,up,9,{hard:true})[0];assert(hit,'Missing visible overhead surface '+p);
  near(hit.point.y,courtyardCeiling(...p,floor),'Headroom follows the real underside '+p,.012);clearanceRays++;
 }
 for(const p of [[692,-1111],[692,-1135],[692,-1154]]){
  const hit=cast(p,1.3,down,1.5,{hard:true})[0];assert(hit);near(hit.point.y,.64,'Open court is supported by the visible floor',.012);
  assert.equal(cast(p,2.5,up,7,{hard:true}).length,0,'The central court has open sky '+p);surfaceRays++;clearanceRays++;
 }
 for(let z=-1068;z<=-1053;z+=3)for(const x of [689.5,692,694.5]){
  const hit=cast([x,z],.4,down,.8,{hard:true})[0];assert(hit);near(hit.point.y,courtyardGroundHeight(x,z),'Visible entrance paving connects to road',.012);surfaceRays++;
 }
 for(const rail of site.railRuns.filter(r=>r.id.startsWith('upper-'))){
  const p=[(rail.a[0]+rail.b[0])/2,(rail.a[1]+rail.b[1])/2],dx=rail.b[0]-rail.a[0],dz=rail.b[1]-rail.a[1],len=Math.hypot(dx,dz),normal=[-dz/len,dx/len];
  const origin=[p[0]+normal[0]*.35/SCALE,p[1]+normal[1]*.35/SCALE];
  const hits=cast(origin,rail.base+rail.height,new T.Vector3(-normal[0],0,-normal[1]),.75,{hard:true});
  assert(hits.some(h=>h.object.material.name.includes('metalwork')),'Missing actual gallery handrail '+rail.id);
  assert(courtyardGroundBlocked(...p,rail.base),'Real gallery rail must stop a walker '+rail.id);railChecks++;
 }
 for(const t of site.trees){
  const y=(t.base||0)+1.3,origin=[t.p[0]+(t.radius+.30)/SCALE,t.p[1]],hit=cast(origin,y,new T.Vector3(-1,0,0),.7,{hard:true}).find(h=>h.object.material.name.includes('trunks'));
  assert(hit,'Missing actual tree stem '+t.id);near(hit.point.x-at(t.p,0).x,t.radius,'Stem collision radius matches actual trunk',.025);
  assert(courtyardTreeBlocked(...t.p,t.base||0),'Visible trunk blocks the body '+t.id);treeRays++;
 }
 // Inspect actual leaf vertices, not just the planned crown radius. Nothing
 // may intrude into the adjacent parcels or the usable upper gallery strips.
 const foliage=[];scene.traverse(o=>{if(!o.isMesh||!soft(o))return;const b=new T.Box3().setFromObject(o);foliage.push(b);
  const points=o.geometry.attributes.position,v=new T.Vector3();for(let i=0;i<points.count;i++){
   v.fromBufferAttribute(points,i).applyMatrix4(o.matrixWorld);const x=v.x/SCALE+150,z=v.z/SCALE+195;
   assert(x>=site.bounds[0]-.001&&x<=site.bounds[2]+.001&&z>=site.bounds[1]-.001&&z<=site.bounds[3]+.001,'Local foliage spills beyond the approved parcel');
  }
 });
 const galleryCenters=[[677,-1144],[707,-1144],[692,-1160],[692,-1104]];
 for(const p of galleryCenters)for(const b of foliage){const q=at(p,4.65);assert(!b.containsPoint(q),'Foliage blocks a usable upper-gallery center');}
 // Existing instanced palm crowns are measured independently from their
 // actual rendered geometry, preserving their clearance to the new parcel.
 const palmRoot=buildDistrictPalms({parent:new T.Group(),at});
 for(const p of districtPalms.filter(p=>p.p[0]>570&&p.p[0]<810&&p.p[1]>-1230&&p.p[1]<-1000)){
  const mesh=palmRoot.children.find(c=>c.name==='District palms · '+p.style+' crowns'&&c.userData.palmIds.includes(p.id)),index=mesh.userData.palmIds.indexOf(p.id),m=new T.Matrix4();mesh.getMatrixAt(index,m);mesh.geometry.computeBoundingBox();
  const b=mesh.geometry.boundingBox.clone().applyMatrix4(m),grid=[b.min.x/SCALE+150,b.min.z/SCALE+195,b.max.x/SCALE+150,b.max.z/SCALE+195];
  assert(!overlaps(grid,site.bounds),'Existing rendered palm crown overlaps the new parcel '+p.id);
 }
 snowGroup.visible=true;for(const p of [[650,-1145],[659.5,-1094.5],[726,-1094.5]]){
  const hit=cast(p,site.roofTop+1.5,down,5)[0];assert.equal(hit?.object.material,snow,'Snow follows both flat and tile roofs');near(hit.point.y,courtyardRoofHeight(...p)+.014,'Actual snow height',.003);roofRays++;
 }snowGroup.visible=false;
}

function walk(route,start,era,label,end=start){
 let y=start;const open=era==='brick',modern=era==='modern';
 for(let j=1;j<route.length;j++){
  const a=route[j-1],b=route[j],steps=Math.ceil(Math.hypot(b[0]-a[0],b[1]-a[1])/.42);
  for(let i=0;i<=steps;i++){
   const x=a[0]+(b[0]-a[0])*i/steps,z=a[1]+(b[1]-a[1])*i/steps,h=heightAt(x,z,y,0,open,modern);
   assert(Number.isFinite(h),`${era} ${label} blocked at ${x},${z}, previous ${y}`);assert(Math.abs(h-y)<=.341,`${era} ${label} has an excessive step`);y=h;walkingSamples++;
  }
 }near(y,end,era+' '+label+' endpoint',.025);walkingRoutes++;return y;
}
function advance(car,input,era){advanceCar(car,input,dt,era==='brick',clear,false,era==='modern');controllerFrames++;}
function drive(a,b,body,era){
 const car=createDriveState({p:a,y:heightAt(...a,0,0,era==='brick',era==='modern'),yaw:Math.atan2(b[0]-a[0],a[1]-b[1]),profile:body?'truck':'coupe',...(body?{body}:{})});let best=Infinity;
 for(let i=0;i<1100&&best>1.7;i++){advance(car,{forward:true},era);best=Math.min(best,Math.hypot(car.x-b[0],car.z-b[1])*SCALE);}
 assert(best<=1.7,'Full-body road/yard route blocked '+JSON.stringify({era,truck:!!body,a,b,best}));
 assert(!car.airborne,'Level road/yard travel remains grounded');car.speed=0;assert(carExitPoint(car,era==='brick',clear,false,era==='modern'),'Safe exit beside the apartments');driveRoutes++;
}
const stairRoute=[[692,-1110],[692,-1129],[684.5,-1129],[684.5,-1131],[684.5,-1155],[684.5,-1160]];
const galleryLoop=[[684.5,-1160],[707,-1160],[707,-1104],[677,-1104],[677,-1160],[684.5,-1160]];
for(const era of ['brick','photo','modern']){
 worldDamage.setEra(era);worldDamage.restoreCurrentEra();const open=era==='brick',modern=era==='modern';
 if(enabled('walking')){
  for(const stop of [site.visitorStop,site.courtyardStop])near(heightAt(...stop.p,stop.height,0,open,modern),stop.height,'Bookmark has actual support '+stop.id);
  for(const dx of [-2.3,0,2.3]){
   const route=site.walkRoute.map(([x,z])=>[x+dx,z]);walk(route,0,era,'road to courtyard',.64);walk([...route].reverse(),.64,era,'courtyard to road',0);
  }
  walk(stairRoute,.64,era,'gallery stair ascent',3.84);walk(galleryLoop,3.84,era,'complete upper gallery');walk([...stairRoute].reverse(),3.84,era,'gallery stair descent',.64);
  for(const p of [[650,-1145],[659.5,-1094.5]]){
   const h=courtyardRoofHeight(...p);near(heightAt(...p,h,0,open,modern),h,'Actual flat/hip roof supports walking');
   near(baseFlightSolidHeight(...p,modern),h,'Aircraft uses actual apartment roof');near(groundCameraSolidHeight(...p,modern),h,'Chase camera uses actual apartment roof');
  }
  for(const p of [[692,-1111],[692,-1135],[692,-1154]]){
   near(baseFlightSolidHeight(...p,modern),.64,'No invisible full-footprint roof over the open court');near(groundCameraSolidHeight(...p,modern),.64,'Camera can enter the open court');
  }
  for(const t of site.trees){assert.equal(heightAt(...t.p,t.base||0,0,open,modern),null,'Visible trunk blocks walking');assert(cameraStreetFixture(...t.p),'Slender tree stems use the camera exemption');}
  for(const p of [[635,-1087],[650,-1145],[750,-1087]])assert.equal(heightAt(...p,.64,0,open,modern),null,'Private apartment walls remain solid');
 }
 if(enabled('driving')){
  for(const body of [undefined,{halfLength:4.7,halfWidth:1.23,height:3.8,wheelbase:5.1}])
   for(const [a,b] of [[[550,-1030],[827,-1030]],[[616,-1197],[616,-1050]],[[771,-1197],[771,-1050]],[[615,-1197],[772,-1197]]])
    for(const backwards of [false,true])drive(backwards?b:a,backwards?a:b,body,era);
  for(const [p,yaw,label] of [[[635,-1030],0,'south facade'],[[790,-1145],-Math.PI/2,'east wall'],[[642,-1040],0,'front tree']]){
   const car=createDriveState({p,y:0,yaw,profile:'coupe'});for(let i=0;i<260;i++)advance(car,{forward:true},era);
   assert.equal(car.speed,0,'Car must stop at the actual '+label);const stopped=[car.x,car.z];
   assert(label==='east wall'?car.x>758:car.z>(label==='front tree'?-1069:-1085),'Car must remain outside the visible '+label);
   for(let i=0;i<180;i++)advance(car,{reverse:true},era);
   assert(Math.hypot(car.x-stopped[0],car.z-stopped[1])*SCALE>2.5,'Car can reverse away from '+label);vehicleStops++;
  }
 }
 if(enabled('roofs')||requested==='--driving-only'){
  const home=fleetHomes.find(h=>h.profile==='DeLorean');
  // The steeper street caps retain the controller's existing slope limits.
  // Their diagonal footprint has supported samples; the axial one does not.
  const hips=site.roofs.filter(r=>r.kind==='hip');
  const landings=[{id:'west-flat-deck',p:[650,-1145],yaw:0},{id:'east-flat-deck',p:[719,-1145],yaw:0},
   ...hips.map(r=>({id:r.id,p:center(r.bounds),yaw:r.id.includes('court-canopy')?0:Math.PI/4}))];
  for(const {id,p,yaw} of landings){
   const h=courtyardRoofHeight(...p),car=createDriveState({...home,p,y:h+5,yaw});
   near(heightAt(...p,h,0,open,modern),h,'Roof walking support '+id);
   near(baseFlightSolidHeight(...p,modern),h,'Flight roof support '+id);near(groundCameraSolidHeight(...p,modern),h,'Camera roof support '+id);
   Object.assign(car,{flightMode:'hover',flightBlend:1,hoverTarget:car.y});const request=toggleVehicleFlight(car,clear,modern);assert(request.ok&&request.mode==='landing');
   for(let i=0;i<900&&car.flightMode!=='drive';i++)advance(car,{},era);
   assert.equal(car.flightMode,'drive','DeLorean lands on actual apartment roof '+id);near(car.y,h,'Roof landing support '+id,.025);roofLandings++;
  }
  for(const r of hips.filter(r=>r.id.startsWith('front-'))){
   const p=center(r.bounds),car=createDriveState({...home,p,y:courtyardRoofHeight(...p)+5,yaw:0});
   Object.assign(car,{flightMode:'hover',flightBlend:1,hoverTarget:car.y});
   const pose=()=>({x:car.x,z:car.z,y:car.y,yaw:car.yaw,hoverTarget:car.hoverTarget}),before=pose();
   const request=toggleVehicleFlight(car,clear,modern);assert(!request.ok&&request.mode==='hover','Unsupported roof orientation is rejected '+r.id);
   assert.deepEqual(pose(),before,'Refused landing preserves hover position');
   for(let i=0;i<120;i++)advance(car,{forward:true,rise:true},era);
   assert.equal(car.flightMode,'hover','Refused landing keeps flight control');
   assert(Math.hypot(car.x-before.x,car.z-before.z)*SCALE>5&&car.y>before.y+2,'Rise and forward escape remain available '+r.id);roofRejections++;
  }
 }
}
console.log(JSON.stringify({ok:true,...stats,materials:materials.size,triangles,roofRays,wallRays,surfaceRays,clearanceRays,treeRays,railChecks,walkingSamples,walkingRoutes,driveRoutes,vehicleStops,roofLandings,roofRejections,controllerFrames,palms:districtPalms.length,homes:scatteredHouses.length}));
