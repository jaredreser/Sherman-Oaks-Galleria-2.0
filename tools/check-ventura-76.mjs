// Verify the rendered station as well as its shared movement plan after a move.
import assert from 'node:assert/strict';
import * as T from '../dist/vendor/three.module.min.js';
import {SCALE,world,places} from '../dist/plan.mjs';
import {venturaCenterZ} from '../dist/road-grid.mjs';
import {freewayDeck,westShift} from '../dist/freeway-plan.mjs';
import {ventura76 as site,station76GroundBlocked,station76VehicleBlocked,station76FlightHeight} from '../dist/ventura-76-plan.mjs';
import {buildVentura76} from '../dist/ventura-76.mjs';
import {carBody,createDriveState} from '../dist/driving.mjs';

const scene=new T.Scene(),up=new T.Vector3(0,1,0),down=new T.Vector3(0,-1,0);
const at=(p,y)=>{const [x,z]=world(p);return new T.Vector3(x,y,z)};
function add(g,m,p=new T.Vector3(),q=new T.Quaternion(),s=new T.Vector3(1,1,1)){
 const mesh=new T.Mesh(g.clone(),m);mesh.position.copy(p);mesh.quaternion.copy(q);mesh.scale.copy(s);scene.add(mesh);return mesh;
}
const material=(name,color,extra={})=>{const m=new T.MeshStandardMaterial({color,...extra});m.name=name;return m};
function box(p,y,w,h,d,m,yaw=0){const g=new T.BoxGeometry(w,h,d);add(g,m,at(p,y),new T.Quaternion().setFromAxisAngle(up,yaw));g.dispose()}
function cylinder(p,y,r,h,m){const g=new T.CylinderGeometry(r,r,h,20);add(g,m,at(p,y));g.dispose()}
function panel(a,b,y,h,d,m){const dx=(b[0]-a[0])*SCALE,dz=(b[1]-a[1])*SCALE;box([(a[0]+b[0])/2,(a[1]+b[1])/2],y,Math.hypot(dx,dz),h,d,m,-Math.atan2(dz,dx))}
function beam(a,ay,b,by,r,m){const p=at(a,ay),q=at(b,by),d=q.clone().sub(p),g=new T.CylinderGeometry(r,r,d.length(),10);add(g,m,p.add(q).multiplyScalar(.5),new T.Quaternion().setFromUnitVectors(up,d.normalize()));g.dispose()}
function shape(poly,holes,y,m){const points=p=>p.map(q=>{const [x,z]=world(q);return new T.Vector2(x,-z)}),s=new T.Shape(points(poly));s.holes=holes.map(p=>new T.Path(points(p)));const g=new T.ShapeGeometry(s);g.rotateX(-Math.PI/2);add(g,m,new T.Vector3(0,y,0));g.dispose()}
function canvasMap(width,height,draw){
 const ctx=new Proxy({createLinearGradient:()=>({addColorStop(){}})},{get:(o,k)=>o[k]||(()=>{}),set:(o,k,v)=>(o[k]=v,true)});
 draw(ctx,width,height);return new T.CanvasTexture({width,height});
}
buildVentura76({material,box,panel,beam,cylinder,shape,add,at,canvasMap});scene.updateMatrixWorld(true);
const ray=new T.Raycaster();
function cast(p,y,direction=down,far=20,meshes=scene.children){ray.set(at(p,y),direction);ray.near=0;ray.far=far;return ray.intersectObjects(meshes,false)}
function samples(path,spacing=.3){const result=[];for(let i=1;i<path.length;i++){
 const a=path[i-1],b=path[i],dx=b[0]-a[0],dz=b[1]-a[1],distance=Math.hypot(dx,dz),n=Math.ceil(distance*SCALE/spacing);
 for(let j=0;j<=n;j++)result.push({p:[a[0]+dx*j/n,a[1]+dz*j/n],right:[dz/distance,-dx/distance]});
}return result}

// The forecourt remains on Ventura's south curb and leaves a usable margin
// before the curved 405 wall, including the rear corner nearest the freeway.
for(const [x,z] of site.lotOutline){
 assert(z>=venturaCenterZ(x)+40-1e-6,'The forecourt must not spill onto Ventura');
 assert((freewayDeck.west+westShift(z)-x)*SCALE>15,'The station needs clearance from the curved 405 wall');
}
assert.equal(places.find(p=>p.id===site.id),site.visitorStop,'Directory and discovery use the moved station bookmark');

const globe=scene.children.find(m=>m.material.name==='Ventura 76 illuminated orange globe');
assert(globe,'The orange 76 landmark is present');
assert(globe.position.distanceTo(at(site.sign.p,site.sign.centerY))<1e-8);
assert(Math.abs(new T.Box3().setFromObject(globe).max.y-site.sign.height)<.001);
assert(Math.abs(cast(site.sign.p,12)[0].point.y-station76FlightHeight(...site.sign.p))<.001);
assert(station76GroundBlocked(...site.sign.p),'The moved pole retains its collision');
const signApproach=[site.sign.p[0],site.sign.p[1]-9/SCALE];
assert.equal(cast(signApproach,site.sign.centerY,new T.Vector3(0,0,1),12)[0]?.object,globe,'The orange globe is visible from Ventura');

for(const [u,v] of site.islands){
 assert(station76GroundBlocked(...site.point(u,v)),'The canopy support retains its collision');
 for(const side of [-1,1]){
  const p=site.point(u,v+side*1.66),hit=cast(p,3,down,3)[0];
  assert(hit&&hit.point.y>2.15&&hit.point.y<2.19,'A dispenser must be visible at every relocated pump collider');
  assert(station76VehicleBlocked(...p),'The relocated dispenser needs collision');
 }
}
for(const p of [site.roofSample,site.canopySample]){
 const hit=cast(p,10)[0];assert(hit&&Math.abs(hit.point.y-station76FlightHeight(...p))<.003,'Visible roof and flight collision must agree');
}
assert(Math.abs(cast(site.canopySample,1.55,up,6)[0].point.y-site.canopyBottom)<.012,'The fuel lane retains its actual canopy headroom');

// Cast through the actual rendered walking and full-width driving lanes. A
// renderer-only stray pole or pump would be missed by movement-only tests.
let walkingRays=0,drivingRays=0;
for(const {p} of samples(site.walkRoute)){
 assert(!station76GroundBlocked(...p));
 const ground=cast(p,1.64,down,1.8)[0];assert(ground&&ground.point.y>=.01&&ground.point.y<.12,'Walking route lacks continuous clear pavement');
 walkingRays++;
}
const body=carBody(createDriveState({p:site.driveRoute[0]}));
for(const {p,right} of samples(site.driveRoute))for(const offset of [-body.halfWidth,0,body.halfWidth]){
 const edge=[p[0]+right[0]*offset/SCALE,p[1]+right[1]*offset/SCALE];
 assert(!cast(edge,.21,up,body.height-.21)[0],'Visible station geometry obstructs the driving lane at '+edge);
 assert(!station76VehicleBlocked(...edge),'The full-width driveway lane is blocked at '+edge);
 drivingRays++;
}

// These two former solid columns must be empty after moving the station.
// The old sign now falls in open forecourt and the old shop center is grass.
const previousCenter=-244,previousCurb=venturaCenterZ(previousCenter)+40;
const previousPoint=(u,v)=>[previousCenter+u/SCALE,previousCurb+v/SCALE];
for(const p of [previousPoint(site.sign.u,site.sign.v),previousPoint(0,33.8)]){
 assert(!cast(p,12,down,11.85)[0],'A station mesh was left at its old position');
 assert(!station76GroundBlocked(...p),'A station ground collider was left at its old position');
 assert.equal(station76FlightHeight(...p),undefined,'A station flight collider was left at its old position');
}
assert.equal(new Set(scene.children.map(m=>m.material.map).filter(Boolean)).size,2,'The moved station keeps its existing shared artwork');
console.log(`76 station passed: six relocated dispensers, visible globe and pole, matched roof/canopy collision, ${walkingRays} paved walking samples, ${drivingRays} actual driving-clearance rays, clear former shop/sign columns, and at least 15 m clearance from the 405.`);
