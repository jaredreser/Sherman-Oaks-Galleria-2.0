import assert from 'node:assert/strict';
import * as T from '../dist/vendor/three.module.min.js';
import {scatteredHouses as houses,scatteredHouseFields as fields,scatteredHouseSpacing,
 scatteredHousePoint as point,scatteredHouseLocal as local,scatteredHouseSiteClear,
 scatteredHouseHeight,scatteredHouseGroundBlocked,scatteredHouseSolidHeight} from '../dist/scattered-houses-plan.mjs';
import {buildScatteredHouses} from '../dist/scattered-houses.mjs';
import {districtBuildings,streetTrees,pointInOutline} from '../dist/district-plan.mjs';
import {world,heightAt,SCALE} from '../dist/plan.mjs';
import {createDriveState,advanceCar,carExitPoint} from '../dist/driving.mjs';
import {baseFlightSolidHeight} from '../dist/delorean-flight.mjs';
import {worldDamage} from '../dist/world-damage.mjs';

assert(houses.length>=55&&houses.length<=85,'Keep sparse acre-spaced homes inside the compact district');
assert.equal(new Set(houses.map(h=>h.style)).size,4);
assert(Math.abs(scatteredHouseSpacing-63.6149)<.01);
const restoredIds=['5-0','7-2','7-3','5-5','7-0','9-2','7-4','7-5'].map(id=>'scattered-house-'+id);
const restored=restoredIds.map(id=>{const h=houses.find(h=>h.id===id);assert(h,'Missing restored northwest house '+id);return h});
assert.equal(new Set(houses.map(h=>h.id)).size,houses.length,'Restoring homes must not duplicate a saved house identity');
const rect=b=>[[b[0],b[1]],[b[2],b[1]],[b[2],b[3]],[b[0],b[3]]];
let minCentreGap=Infinity,minBuildingGap=Infinity,placementChecks=0;
for(let i=0;i<houses.length;i++){
 const h=houses[i];assert(scatteredHouseSiteClear(h),h.id+' violates a maintained landmark/road/tree reservation');placementChecks++;
 for(const b of districtBuildings){
  const outline=b.outline||rect(b.bounds);
  for(const p of h.outline)assert(!pointInOutline(...p,outline),h.id+' overlaps existing '+b.id);
  for(const p of outline)assert(!pointInOutline(...p,h.outline),h.id+' surrounds existing '+b.id);
 }
 for(const p of streetTrees)assert(!pointInOutline(...p,h.outline),h.id+' surrounds an existing street tree');
 for(const other of houses.slice(i+1)){
  const gap=Math.hypot(h.p[0]-other.p[0],h.p[1]-other.p[1])*SCALE;
  minCentreGap=Math.min(minCentreGap,gap);
  const envelope=h=>Math.hypot(h.width/2+h.eave,h.depth/2+1.75);
  minBuildingGap=Math.min(minBuildingGap,gap-envelope(h)-envelope(other));
 }
}
assert(minCentreGap>55&&minBuildingGap>34,'Keep broad off-road gaps between the houses');
for(const field of fields)for(let x=field.bounds[0];x<=field.bounds[2];x+=12)for(let z=field.bounds[1];z<=field.bounds[3];z+=12)
 assert(!scatteredHouseGroundBlocked(x,z,0,4),'A reserved field contains a house');

// Build the actual production house geometry without the rest of the city.
const scene=new T.Group(),up=new T.Vector3(0,1,0),down=new T.Vector3(0,-1,0);
const at=(p,y)=>{const q=world(p);return new T.Vector3(q[0],y,q[1])};
function add(g,m,p=new T.Vector3(),q=new T.Quaternion(),s=new T.Vector3(1,1,1)){
 const mesh=new T.Mesh(g,m);mesh.position.copy(p);mesh.quaternion.copy(q);mesh.scale.copy(s);scene.add(mesh);return mesh;
}
const material=(name,color,extra={})=>{const m=new T.MeshStandardMaterial({color,...extra});m.name=name;return m};
const box=(p,y,w,h,d,m,yaw=0)=>add(new T.BoxGeometry(w,h,d),m,at(p,y),new T.Quaternion().setFromAxisAngle(up,yaw));
function panel(a,b,y,h,d,m){const dx=(b[0]-a[0])*SCALE,dz=(b[1]-a[1])*SCALE;box([(a[0]+b[0])/2,(a[1]+b[1])/2],y,Math.hypot(dx,dz),h,d,m,-Math.atan2(dz,dx))}
function beam(a,ay,b,by,r,m,square=false){const p=at(a,ay),q=at(b,by),v=q.clone().sub(p);add(square?new T.BoxGeometry(r,v.length(),r):new T.CylinderGeometry(r,r,v.length(),10),m,p.add(q).multiplyScalar(.5),new T.Quaternion().setFromUnitVectors(up,v.normalize()))}
function shape(poly,holes,y,m){const pts=p=>p.map(q=>{const a=world(q);return new T.Vector2(a[0],-a[1])});const s=new T.Shape(pts(poly));s.holes=holes.map(p=>new T.Path(pts(p)));const g=new T.ShapeGeometry(s);g.rotateX(-Math.PI/2);add(g,m,new T.Vector3(0,y,0))}
function quad(points,m){const a=[];for(const i of points.length===3?[0,1,2]:[0,1,2,0,2,3])a.push(...points[i].toArray());const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(a,3));g.computeVertexNormals();add(g,m)}
buildScatteredHouses({material,box,panel,beam,shape,quad,at});scene.updateMatrixWorld(true);
const meshes=scene.children,box3=new T.Box3(),centre=new T.Vector3();
const localMeshes=new Map(houses.map(h=>[h,[]]));
for(const mesh of meshes){
 box3.setFromObject(mesh);box3.getCenter(centre);const p=[centre.x/SCALE+150,centre.z/SCALE+195];
 for(const h of houses){const [u,v]=local(h,...p);if(u>=h.lot[0]&&u<=h.lot[2]&&v>=h.lot[1]&&v<=h.lot[3]){localMeshes.get(h).push(mesh);break}}
}
const ray=new T.Raycaster();let roofRays=0,wallRays=0,porchRays=0,walkSamples=0,maxRoofError=0;
for(const h of houses){
 const parts=localMeshes.get(h),w=h.width/2,d=h.depth/2;
 for(const u of [-w-.25,-w+.12,-w*.5,0,w*.5,w-.12,w+.25])for(const v of [-d+.15,0,d-.15]){
  const p=point(h,u,v);ray.set(at(p,h.highest+2),down);ray.near=.001;ray.far=h.highest+2;
  const hit=ray.intersectObjects(parts,false)[0];assert(hit,h.id+' is missing a rendered roof');
  const solid=scatteredHouseSolidHeight(...p),error=Math.abs(hit.point.y-solid);maxRoofError=Math.max(maxRoofError,error);
  assert(error<.055,h.id+' roof/query mismatch '+error+' at '+[u,v]);
  assert(!scatteredHouseGroundBlocked(...p,solid),'Its own rooftop must be walkable');
  assert.equal(scatteredHouseHeight(...p,solid),solid);roofRays++;
 }
 if(h.chimney){
  const p=point(h,(h.chimney[0]+h.chimney[2])/2,(h.chimney[1]+h.chimney[3])/2);
  ray.set(at(p,h.highest+1),down);ray.far=2;
  const hit=ray.intersectObjects(parts,false)[0];assert(hit&&Math.abs(hit.point.y-h.chimneyTop)<.015);roofRays++;
 }
 const under=point(h,(h.porch[0]+h.porch[2])/2,-d-.85);
 assert(!scatteredHouseGroundBlocked(...under,0,1.64),'A walker cannot pass under the porch');
 assert(scatteredHouseGroundBlocked(...under,0,3.0),'A tall truck must hit the porch');
 ray.set(at(under,1.64),up);ray.near=.001;ray.far=2;
 const ceiling=ray.intersectObjects(parts,false)[0];assert(ceiling&&Math.abs(ceiling.point.y-(h.porchTop-.14))<.025);porchRays++;
 for(const [u,v] of h.posts)assert(scatteredHouseGroundBlocked(...point(h,u,v)),'Porch post has no collision');
 for(const side of [-1,1]){
  const from=point(h,side*(w+2),0),to=point(h,side*(w-.5),0),direction=at(to,1.4).sub(at(from,1.4));
  ray.set(at(from,1.4),direction.normalize());ray.far=3;assert(ray.intersectObjects(parts,false)[0],h.id+' side wall is not visible');wallRays++;
 }
 const loop=[[-w-2.2,-d-3.5],[w+2.2,-d-3.5],[w+2.2,d+2.2],[-w-2.2,d+2.2],[-w-2.2,-d-3.5]].map(p=>point(h,...p));
 for(let i=1;i<loop.length;i++){
  const a=loop[i-1],b=loop[i],n=Math.ceil(Math.hypot(a[0]-b[0],a[1]-b[1])*SCALE/.5);
  for(let j=0;j<=n;j++){
   const p=a.map((v,k)=>v+(b[k]-v)*j/n);
   assert(!scatteredHouseGroundBlocked(...p,0,4),h.id+' has a hidden wall in its open side yard');walkSamples++;
  }
 }
}

// Exercise shared production queries in all three eras, including walls and
// uninterrupted wide routes between neighboring homes with full vehicle bodies.
let carRoutes=0,controllerFrames=0;
const examples=['ranch','spanish','midcentury','craftsman'].map(style=>houses.find(h=>h.style===style&&h.p[0]>-500&&h.p[0]<350&&h.p[1]<-1850));
for(const era of ['brick','photo','modern']){
 worldDamage.setEra(era);
 // Every restored building must participate in the production collision
 // queries as well as the mesh/roof checks above, including both new rows.
 for(const h of restored){
  assert.equal(heightAt(...h.p,0,0,era==='brick',era==='modern'),null,era+': restored house wall is absent from walking');
  assert(baseFlightSolidHeight(...h.p,era==='modern')>=scatteredHouseSolidHeight(...h.p)-.01,era+': restored house roof is absent from flight');
 }
 for(const h of examples){
  const w=h.width/2,d=h.depth/2;
  assert.equal(heightAt(...h.p,0,0,era==='brick',era==='modern'),null,'Production walking omits house walls');
  assert(baseFlightSolidHeight(...h.p,era==='modern')>=scatteredHouseSolidHeight(...h.p)-.01,'Production flight misses a house');
  for(const side of [-1,1]){
   const start=point(h,side*(w+9),-d-20),end=point(h,side*(w+9),d+20),yaw=Math.atan2(end[0]-start[0],-(end[1]-start[1]));
   for(const reverse of [false,true]){
    const a=reverse?end:start,b=reverse?start:end;
    const car=createDriveState({p:a,yaw:yaw+(reverse?Math.PI:0),profile:'truck',body:{halfLength:5.0,halfWidth:1.23,height:3.8,wheelbase:5.2}});
    const initial=Math.hypot(b[0]-a[0],b[1]-a[1])*SCALE;let closest=initial;
    for(let frame=0;frame<900&&closest>2;frame++){
     advanceCar(car,{forward:true},1/60,era==='brick',()=>false,false,era==='modern');controllerFrames++;
     closest=Math.min(closest,Math.hypot(car.x-b[0],car.z-b[1])*SCALE);
    }
    assert(closest<2,era+' truck cannot drive through open grass beside '+h.id+' '+side+' '+reverse+' remaining '+closest);
    car.speed=0;assert(carExitPoint(car,era==='brick',()=>false,false,era==='modern'),'Cannot exit on the open grass');carRoutes++;
   }
  }
  const start=point(h,0,d+5.5),car=createDriveState({p:start,yaw:-h.yaw,profile:'sedan'});
  for(let frame=0;frame<150;frame++){advanceCar(car,{forward:true},1/60,era==='brick',()=>false,false,era==='modern');controllerFrames++}
  assert.equal(car.speed,0,'Car does not stop at house rear');assert(!scatteredHouseGroundBlocked(car.x,car.z,car.y));
 }
}
let triangles=0;const mats=new Set();scene.traverse(o=>{if(o.isLight)assert.fail('Homes add a GPU light');if(!o.isMesh)return;triangles+=(o.geometry.index?.count??o.geometry.attributes.position.count)/3;mats.add(o.material);assert(!o.material.map,'Homes should not add image downloads')});
assert(triangles<65000,'Static houses exceed the geometry budget');assert(mats.size<=22,'Keep the houses in a small shared material set');
console.log(JSON.stringify({houses:houses.length,restoredNorthwest:restored.length,styles:4,fields:fields.length,placementChecks,minCentreGap,minBuildingGap,roofRays,wallRays,porchRays,walkSamples,carRoutes,controllerFrames,maxRoofError,triangles,materials:mats.size,textures:0}));
console.log('Scattered homes passed: acre-spaced placement, full-lot landmark clearance, retained open fields, broad drivable gaps, exact production roof/porch/chimney geometry, shared three-era walking/driving/flight queries and static rendering budget.');
