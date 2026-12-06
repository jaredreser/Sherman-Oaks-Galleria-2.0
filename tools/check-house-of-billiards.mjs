import assert from 'node:assert/strict';
import * as T from '../dist/vendor/three.module.min.js';
import {houseOfBilliards as site,billiardsGroundBlocked,billiardsVehicleBlocked,billiardsHeight,billiardsFlightHeight,insideHouseOfBilliards} from '../dist/house-of-billiards-plan.mjs';
import {buildHouseOfBilliards} from '../dist/house-of-billiards.mjs';
import {laReinaPlan} from '../dist/la-reina-plan.mjs';
import {venturaCenterZ,onBoulevard} from '../dist/road-grid.mjs';
import {backgroundBuildings} from '../dist/district-scenery.mjs';

assert(site.anchor[0]<laReinaPlan.anchor[0]);
assert(site.lot[2]<1240,'Billiards must leave the neighboring Mulberry parcel clear');
assert(site.lotOutline.every(([x,z])=>z>=venturaCenterZ(x)+40-1e-7));
for(const {bounds:[w,n,e,s]} of backgroundBuildings)assert(site.lot[0]>e||site.lot[2]<w||site.lot[1]>s||site.lot[3]<n);
assert(onBoulevard(...site.visitorStop.p));
assert(insideHouseOfBilliards(...site.interiorStop.p));
assert.equal(billiardsHeight(...site.interiorStop.p),0);
assert.equal(site.tables.length,6);

// Build the same geometry through the production helper contracts, then probe
// floor, headroom, open doorway, table rails, walls and pole-sign clearance.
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
buildHouseOfBilliards({material,box,panel,beam,cylinder,shape,add,at,canvasMap});scene.updateMatrixWorld(true);
const ray=new T.Raycaster(),down=new T.Vector3(0,-1,0),upward=new T.Vector3(0,1,0);
function cast(p,y,dir,max){ray.set(at(p,y),dir);ray.near=0;ray.far=max;return ray.intersectObject(scene,true)}
let walked=0;
for(const route of [site.walkRoute.slice(1),site.aisleRoute])for(let i=1;i<route.length;i++){
 const a=route[i-1],b=route[i],n=Math.ceil(Math.hypot(b[0]-a[0],b[1]-a[1])*scale/.11);
 for(let j=0;j<=n;j++){
  const p=a.map((x,k)=>x+(b[k]-x)*j/n);assert(!billiardsGroundBlocked(...p),'Public walking aisle blocked at '+p);
  assert.equal(billiardsHeight(...p),0);const hit=cast(p,1.64,down,2)[0];
  assert(hit&&Math.abs(hit.point.y)<.02,'Walking route must match actual floor at '+p);
  const head=cast(p,1.72,upward,2)[0];assert(!head||head.point.y>=2.3,'Insufficient visible headroom');walked++;
 }
}
const doorStart=site.point(0,3),doorEnd=site.point(0,6),direction=at(doorEnd,1.64).sub(at(doorStart,1.64));
assert.equal(cast(doorStart,1.64,direction.clone().normalize(),direction.length()).length,0,'No invisible or glazed panel across the doorway');
for(const t of site.tables){const p=site.point(t.u,t.v);assert(billiardsGroundBlocked(...p));assert(billiardsVehicleBlocked(...p));const hit=cast(p,1.6,down,2)[0];assert(hit.point.y>.82&&hit.point.y<.94,'Table bed must be rendered at playable height')}
for(const local of [[-7.18,17],[7.18,17],[0,28.18],[-3,4.3]])assert(billiardsGroundBlocked(...site.point(...local)),'Wall/window must block walking');
assert(billiardsGroundBlocked(...site.point(...site.sign.post)),'Signpost must have ground collision');
assert(!billiardsGroundBlocked(...site.point(0,1.72)),'Walkers must pass underneath the pole sign');
assert(!billiardsVehicleBlocked(...site.point(0,1.72),0,3),'Normal vehicle must fit below sign');
assert(billiardsVehicleBlocked(...site.point(0,1.72),0,6),'Tall body must collide with sign panel');
for(const p of [site.point(0,13),site.point(5,24.2),site.point(0,1.72)]){
 const top=billiardsFlightHeight(...p),hit=cast(p,10,down,12)[0];assert(hit&&Math.abs(hit.point.y-top)<.03,'Flight limit must match rendered solid roof/sign');
}
assert(labels.includes('HOUSE')&&labels.includes('BILLIARDS')&&labels.includes('OF'));
assert(labels.includes('OPEN'));
console.log(`House of Billiards passed: ${walked} actual floor/headroom probes, six tables, open doorway, clear aisles, solid walls and furniture, sign height and roof/flight agreement.`);
