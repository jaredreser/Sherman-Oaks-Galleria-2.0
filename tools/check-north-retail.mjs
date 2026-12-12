import assert from 'node:assert/strict';
import * as T from '../dist/vendor/three.module.min.js';
import {northRetailSites as sites,northRetailHeight,northRetailFlightHeight,northRetailCeiling,northRetailGroundBlocked} from '../dist/north-retail-plan.mjs';
import {buildNorthRetail} from '../dist/north-retail.mjs';
import {retailBrandSpecs} from '../dist/retail-branding.mjs';
import {fireStationPlan} from '../dist/fire-station-plan.mjs';
import {regionalAccessRoads} from '../dist/regional-access-plan.mjs';
import {basinRoads} from '../dist/sepulveda-basin-plan.mjs';
import {districtPalms} from '../dist/district-palms-plan.mjs';
import {heightAt,SCALE} from '../dist/plan.mjs';
import {createDriveState,fleetHomes,advanceCar,carBody,toggleVehicleFlight,carExitPoint} from '../dist/driving.mjs';
import {flightSolidHeight} from '../dist/delorean-flight.mjs';
import {worldDamage} from '../dist/world-damage.mjs';

const clear=()=>false,dt=1/60,near=(a,b,label,t=.045)=>assert(Number.isFinite(a)&&Math.abs(a-b)<t,label+': '+a+' vs '+b);
const inside=(p,b)=>p[0]>=b[0]&&p[0]<=b[2]&&p[1]>=b[1]&&p[1]<=b[3];
const center=b=>[(b[0]+b[2])/2,(b[1]+b[3])/2];
const [target,wendys,costco]=sites;
assert.equal(sites.length,3);assert.deepEqual(sites.map(s=>s.id),['target','wendys','costco']);
assert(target.lot[3]<fireStationPlan.bounds[1]&&wendys.lot[3]<target.lot[1],'Target and Wendy\'s remain north of Station 88 in order');
assert(wendys.lot[2]<463&&costco.lot[0]>539,'Wendy\'s and Costco are on opposite Sepulveda sides');
assert.equal(wendys.entrance[1],costco.entrance[1],'Their customer entrances are directly across Sepulveda');
const costcoWidth=costco.building[2]-costco.building[0],costcoDepth=costco.building[3]-costco.building[1];
assert(costcoWidth>=505/3&&costcoWidth<=505/2,'Costco is two to three times narrower than its original 505-grid warehouse');
assert(costcoWidth*costcoDepth<(505*265)*.4,'Costco frees most of its original warehouse area');
assert(costcoWidth*costcoDepth>(target.building[2]-target.building[0])*(target.building[3]-target.building[1]),
 'Costco still reads as a warehouse beside the smaller Target');
assert(costco.lot[2]<=940&&costco.lot[1]>=-1870,'Costco leaves the approved north and east campus parcels open');
let landmarkVehicleSamples=0;
for(const s of sites){
 assert(!inside(fireStationPlan.truckHome.p,s.lot),'Station 88 truck home remains clear');
 for(const h of fleetHomes){
  if(s.id==='costco'&&h.id==='optimus-prime'){
   // The dispersed collection intentionally parks this truck at Costco.
   // Verify its entire ground footprint instead of permitting arbitrary cars.
   const car=createDriveState(h),body=carBody(car);
   for(const along of [-1,-.5,0,.5,1])for(const side of [-1,-.5,0,.5,1]){
    const a=along*body.halfLength,b=side*body.halfWidth;
    const p=[car.x+(Math.sin(car.yaw)*a+Math.cos(car.yaw)*b)/SCALE,
     car.z+(-Math.cos(car.yaw)*a+Math.sin(car.yaw)*b)/SCALE];
    assert(inside(p,s.lot),'Optimus remains within the Costco parking lot');
    near(northRetailHeight(...p,car.y,{vehicle:true,bodyHeight:body.height}),0,'Optimus has supported Costco parking ground');
    assert(!northRetailGroundBlocked(...p,car.y,body.height),'Optimus parking footprint intersects retail scenery');landmarkVehicleSamples++;
   }
  }else assert(!inside(h.p,s.lot),'The new parcel overlaps an existing vehicle: '+h.id);
 }
 for(const palm of districtPalms)assert(!inside(palm.p,s.lot),'A district palm remains in '+s.id);
}
assert.equal(landmarkVehicleSamples,25,'Only the intentional Optimus/Costco parking pair is allowed');
for(const road of [...regionalAccessRoads,...basinRoads])for(let i=1;i<road.points.length;i++){
 const a=road.points[i-1],b=road.points[i],n=Math.ceil(Math.hypot(b[0]-a[0],b[1]-a[1])/8);
 for(let j=0;j<=n;j++){
  const p=[a[0]+(b[0]-a[0])*j/n,a[1]+(b[1]-a[1])*j/n];
  assert(!northRetailGroundBlocked(...p,0,3.9),'A retained road intersects a new retail solid: '+road.id+' at '+p);
 }
}

// Build the actual production geometry for mesh/physics and sign-face checks.
const scene=new T.Scene(),up=new T.Vector3(0,1,0),maps=[];
const at=(p,y)=>new T.Vector3(p[0]*SCALE,y,p[1]*SCALE);
const material=(name,color,opts={})=>new T.MeshStandardMaterial({name,color,...opts});
function add(g,m,p=new T.Vector3(),q=new T.Quaternion(),s=new T.Vector3(1,1,1)){
 const mesh=new T.Mesh(g.clone(),m);mesh.position.copy(p);mesh.quaternion.copy(q);mesh.scale.copy(s);scene.add(mesh);
}
function box(p,y,w,h,d,m,yaw=0){const g=new T.BoxGeometry(w,h,d);add(g,m,at(p,y),new T.Quaternion().setFromAxisAngle(up,yaw));g.dispose()}
function cylinder(p,y,r,h,m,round=false){const g=new T.CylinderGeometry(r,r,h,round?32:10);add(g,m,at(p,y));g.dispose()}
function beam(a,ay,b,by,r,m,rect=false){const p=at(a,ay),q=at(b,by),v=q.clone().sub(p),g=rect?new T.BoxGeometry(r,v.length(),r):new T.CylinderGeometry(r,r,v.length(),10);add(g,m,p.add(q).multiplyScalar(.5),new T.Quaternion().setFromUnitVectors(up,v.normalize()));g.dispose()}
function panel(a,b,y,h,d,m){const dx=(b[0]-a[0])*SCALE,dz=(b[1]-a[1])*SCALE;box(center([a[0],a[1],b[0],b[1]]),y,Math.hypot(dx,dz),h,d,m,-Math.atan2(dz,dx))}
function shape(poly,holes,y,m){const points=p=>p.map(([x,z])=>new T.Vector2(x*SCALE,-z*SCALE)),s=new T.Shape(points(poly));s.holes=holes.map(p=>new T.Path(points(p)));const g=new T.ShapeGeometry(s);g.rotateX(-Math.PI/2);add(g,m,new T.Vector3(0,y,0));g.dispose()}
function canvasMap(w,h,paint){const context=new Proxy({},{get:()=>()=>{},set:()=>true});paint(context,w,h);const map=new T.CanvasTexture({width:w,height:h});maps.push(map);return map}
buildNorthRetail({material,box,panel,beam,cylinder,shape,add,at,canvasMap});scene.updateMatrixWorld(true);
const ray=new T.Raycaster(),down=new T.Vector3(0,-1,0);
function cast(p,y,direction,max){ray.set(at(p,y),direction);ray.near=.0001;ray.far=max;return ray.intersectObject(scene,true)}
let geometryRays=0,walkingSamples=0,driveRoutes=0,closedDoorStops=0,canopyStops=0,roofLandings=0;
for(const s of sites){
 for(const physical of [...s.solids,...s.roundSolids]){
  const p=physical.p||center(physical.bounds),top=northRetailFlightHeight(...p);
  const hit=cast(p,top+2,down,top+3)[0];
  assert(hit,'Missing visible solid '+physical.id);near(hit.point.y,top,'Visible top matches flight solid '+physical.id,.06);geometryRays++;
 }
 const canopyPoint=center(s.canopy.bounds),ceiling=cast(canopyPoint,1.65,up,6)[0];
 assert(ceiling,'The canopy has a visible underside');near(ceiling.point.y,northRetailCeiling(...canopyPoint,0),'Visible canopy underside matches headroom');geometryRays++;
 near(northRetailHeight(...canopyPoint,0),0,'Pedestrians fit below '+s.name+' canopy');
 assert.equal(northRetailHeight(...canopyPoint,0,{vehicle:true,bodyHeight:3.9}),null,'A tall truck cannot pass through '+s.name+' canopy');
 for(const sign of s.signs){
  const p=[sign.p[0]+sign.normal*1/SCALE,sign.p[1]],hits=cast(p,sign.bottom+sign.height/2,new T.Vector3(-sign.normal,0,0),2);
  assert(hits[0]?.object.material.name===s.name+' opaque brand sign','The genuine logo faces approaching customers at '+s.id);
  geometryRays++;
 }
 for(const cart of s.carts){assert(northRetailGroundBlocked(...cart.p),'Nested carts have body collision');near(flightSolidHeight(...cart.p),cart.top,'Nested carts have integrated flight collision')}
 const p=[s.entrance[0]-s.front*.2/SCALE,s.entrance[1]];
 assert.equal(northRetailHeight(...p,0),null,'The visible entrance remains closed: '+s.name);
}
let triangles=0,brandFaces=0;const materials=new Set();
scene.traverse(o=>{
 assert(!o.isLight,'The new stores add no dynamic lights');if(!o.isMesh)return;
 triangles+=(o.geometry.index?.count??o.geometry.attributes.position.count)/3;materials.add(o.material);
 if(o.material.name.endsWith('opaque brand sign')){
  const s=sites.find(s=>o.material.name.startsWith(s.name));
  assert(o.material.isMeshBasicMaterial&&!o.material.toneMapped&&!o.material.transparent,'Brand colors stay opaque and unwashed');
  near(o.geometry.parameters.width/o.geometry.parameters.height,retailBrandSpecs[s.id].aspect,'Actual sign plane retains logo aspect',.00001);brandFaces++;
 }
});
assert.equal(brandFaces,9);assert.equal(maps.length,4);assert(triangles<20000,'New retail geometry exceeds its static budget');

const coupe=fleetHomes[0],baseTruck=fleetHomes.find(h=>h.id==='optimus-prime');
const truck={...baseTruck,id:'north-retail-truck-probe',profile:'north-retail-truck-probe',power:null};
function finite(car){assert([car.x,car.z,car.y,car.yaw,car.speed].every(Number.isFinite),'Controller stays finite')}
function follow(home,route,era){
 const modern=era==='modern',p=route[0],next=route[1];
 const car=createDriveState({...home,p,y:heightAt(...p,0,0,era==='brick',modern),yaw:Math.atan2(next[0]-p[0],p[1]-next[1])});
 let target=1,stalled=0;
 for(let frame=0;frame<4200&&target<route.length;frame++){
  const p=route[target],distance=Math.hypot(p[0]-car.x,p[1]-car.z)*SCALE;
  if(distance<(target===route.length-1?1.75:2.2)){target++;continue}
  const desired=Math.atan2(p[0]-car.x,car.z-p[1]),error=Math.atan2(Math.sin(desired-car.yaw),Math.cos(desired-car.yaw));
  const speed=Math.abs(error)>.38?3:5,turn=Math.max(-1,Math.min(1,error*4));
  advanceCar(car,{forward:car.speed<speed-.04,brake:car.speed>speed+.12,left:Math.max(0,-turn),right:Math.max(0,turn)},dt,era==='brick',clear,false,modern);finite(car);
  assert(!car.airborne&&Math.abs(car.y)<.2,'Store parking routes remain on the ground');
  stalled=car.speed<.02?stalled+1:0;
  assert(stalled<150,`${era} ${home.name} stalled on retail route at ${car.x},${car.z} heading ${car.yaw}, target ${p}`);
 }
 assert.equal(target,route.length,`${era} ${home.name} completes the continuous parking route`);driveRoutes++;
}
for(const era of ['brick','photo','modern']){
 const modern=era==='modern';worldDamage.setEra(era);worldDamage.restoreCurrentEra();
 for(const s of sites){
  for(const route of [s.walkRoute,[...s.walkRoute].reverse()]){
   let previous=0;
   for(let segment=1;segment<route.length;segment++){
    const a=route[segment-1],b=route[segment],n=Math.ceil(Math.hypot(b[0]-a[0],b[1]-a[1])/2);
    for(let i=0;i<=n;i++){
     const p=[a[0]+(b[0]-a[0])*i/n,a[1]+(b[1]-a[1])*i/n],h=heightAt(...p,previous,0,era==='brick',modern);
     near(h,0,era+' actual '+s.name+' walking approach');previous=h;walkingSamples++;
     if(era==='brick'){
      const floor=cast(p,1.65,down,1.8)[0];assert(floor&&floor.point.y>=0&&floor.point.y<.06,'Walking route has real flush paving');geometryRays++;
     }
    }
   }
  }
  for(const route of s.driveRoutes)for(const direction of [1,-1])for(const home of [coupe,truck])follow(home,direction===1?route:[...route].reverse(),era);
  if(s.driveThrough)follow(coupe,s.driveThrough,era);
  for(const home of [coupe,truck]){
   const outer=s.front>0?s.canopy.bounds[2]:s.canopy.bounds[0],p=[outer+s.front*12/SCALE,s.entrance[1]];
   const car=createDriveState({...home,p,y:0,yaw:-s.front*Math.PI/2});
   for(let i=0;i<720;i++){advanceCar(car,{forward:true},dt,era==='brick',clear,false,modern);finite(car)}
   assert.equal(car.speed,0,'The closed facade or low canopy stops the real car');
   const nose=car.x-s.front*carBody(car).halfLength/SCALE;
   const edge=home===truck?outer:s.entrance[0];
   assert(s.front*(nose-edge)>-.7,'The body does not enter the closed wall or canopy');
   assert(s.front*(nose-edge)<2,'The stop agrees with visible geometry');
   if(home===truck)canopyStops++;else closedDoorStops++;
  }
  for(const home of fleetHomes.filter(h=>h.canFly||h.profile==='DeLorean')){
   const p=center(s.building),car=createDriveState({...home,p,y:s.roof+6,yaw:0});
   Object.assign(car,{flightMode:'hover',flightBlend:1,hoverTarget:car.y});
   const request=toggleVehicleFlight(car,clear,modern);assert(request.ok&&request.mode==='landing',s.name+' requests a real roof landing');
   for(let i=0;i<900&&car.flightMode!=='drive';i++)advanceCar(car,{},dt,era==='brick',clear,false,modern);
   assert.equal(car.flightMode,'drive',home.name+' lands on '+s.name);near(car.y,s.roof,'Landing uses the physical roof');
   assert(carExitPoint(car,era==='brick',clear,false,modern),'A roof landing restores a safe walking exit');roofLandings++;
  }
  assert.equal(heightAt(...center(s.building),0,0,era==='brick',modern),null,'The store has no enterable interior in '+era);
 }
}
for(const s of sites)near(flightSolidHeight(...center(s.building),false,true),0,'Wilderness has no phantom retail roof');
worldDamage.restoreCurrentEra();
console.log(JSON.stringify({ok:true,stores:sites.length,landmarkVehicleSamples,walkingSamples,driveRoutes,closedDoorStops,canopyStops,roofLandings,geometryRays,triangles,materials:materials.size,textures:maps.length,brandFaces}));
