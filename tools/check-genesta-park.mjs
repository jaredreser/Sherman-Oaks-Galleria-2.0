import assert from 'node:assert/strict';
import * as T from '../dist/vendor/three.module.min.js';
import {genestaPark as park,genestaParkPoint as point,genestaParkContains,
 genestaParkGroundBlocked,genestaParkVehicleBlocked,genestaParkFlightHeight} from '../dist/genesta-park-plan.mjs';
import {buildGenestaPark} from '../dist/genesta-park.mjs';
import {hayvenhurstCorners} from '../dist/hayvenhurst-corners-plan.mjs';
import {hayvenhurstRoad,venturaCenterZ} from '../dist/road-grid.mjs';
import {neighborhoodBuildings} from '../dist/neighborhood-infill-plan.mjs';
import {districtPalms} from '../dist/district-palms-plan.mjs';
import {heightAt} from '../dist/plan.mjs';
import {worldDamage} from '../dist/world-damage.mjs';
import {basinWorldBounds} from '../dist/sepulveda-basin-plan.mjs';

assert(park.lot[2]<hayvenhurstCorners.buildings[0].bounds[0],'Park belongs west of 16501 Ventura');
assert(park.lot[2]<hayvenhurstRoad.centerX-hayvenhurstRoad.halfWidth-5,'Hayvenhurst and its sidewalk stay open');
assert(park.lot[0]>basinWorldBounds[0]&&park.lot[0]-basinWorldBounds[0]<45,'The full park belongs near the unchanged western map edge');
assert(park.lotOutline.every(([x,z])=>z<=venturaCenterZ(x)-42.9),'Park is north of Ventura and behind its curb');
for(const b of neighborhoodBuildings){
 const [w,n,e,s]=b.bounds;assert(e<park.lot[0]||w>park.lot[2]||s<park.lot[1]||n>park.lot[3],b.name+' overlaps the park');
}
assert.equal(park.court.length,28);assert.equal(park.court.width,15);assert.equal(park.court.hoops.length,2);
assert(park.tables.length>=5&&park.benches.length>=3&&park.trees.length>=9);
for(const p of districtPalms)assert(!genestaParkContains(...p.p,2.1),'An old district palm remains inside the park');
assert(!genestaParkGroundBlocked(...park.visitorStop.p));assert(!genestaParkGroundBlocked(...park.discoveryPoint));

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
buildGenestaPark({material,box,panel,beam,cylinder,shape,add,at,canvasMap});scene.updateMatrixWorld(true);
const ray=new T.Raycaster(),down=new T.Vector3(0,-1,0),upward=new T.Vector3(0,1,0);
function cast(p,y,dir,max){ray.set(at(p,y),dir);ray.near=.0001;ray.far=max;return ray.intersectObject(scene,true)}
let routeSamples=0,courtSamples=0,fixtureRays=0;
for(const route of [park.walkRoute,park.picnicRoute])for(let i=1;i<route.length;i++){
 const a=route[i-1],b=route[i],n=Math.ceil(Math.hypot(b[0]-a[0],b[1]-a[1])*scale/.15);
 for(let j=0;j<=n;j++){
  const p=a.map((x,k)=>x+(b[k]-x)*j/n);
  assert(!genestaParkGroundBlocked(...p),'Park route blocked at '+p);
  if(genestaParkContains(...p)){
   const hit=cast(p,1.65,down,1.7)[0];assert(hit&&hit.point.y>=0&&hit.point.y<.06,'A route has no matching visible floor');
   assert(!cast(p,1.78,upward,.42).length,'A public path has low overhead geometry');
  }
  for(const [era,brick,modern] of [['brick',true,false],['photo',false,false],['modern',false,true]]){
   worldDamage.setEra(era);const height=heightAt(...p,0,0,brick,modern);assert(Number.isFinite(height)&&Math.abs(height)<.15,'Actual '+era+' route is blocked');
  }
  routeSamples++;
 }
}
for(let u=-21;u<=7;u+=.5)for(let v=12;v<=27;v+=.5){
 // Inset exact boundary probes by one millimetre to avoid Float32 corner
 // roundoff after translating the unchanged court toward the western edge.
 const p=point(Math.max(-20.999,Math.min(6.999,u)),Math.max(12.001,Math.min(26.999,v)));assert(!genestaParkGroundBlocked(...p),'Court floor is obstructed');
 const hit=cast(p,1.65,down,1.7)[0];assert(hit&&hit.point.y>.025&&hit.point.y<.055,'Court paint/floor height differs from support at '+[u,v]+': '+hit?.point.y);courtSamples++;
}
for(const t of park.tables){
 const p=point(t.u,t.v+.10);assert(genestaParkGroundBlocked(...p)&&genestaParkVehicleBlocked(...p),'Picnic table lacks collision');
 const hit=cast(p,1.5,down,2)[0];assert(hit&&Math.abs(hit.point.y-genestaParkFlightHeight(...p))<.025);fixtureRays++;
}
for(const b of park.benches){
 const p=point(b.u,b.v+.25);assert(genestaParkGroundBlocked(...p));const hit=cast(p,1.5,down,2)[0];
 assert(hit&&Math.abs(hit.point.y-b.top)<.025&&genestaParkFlightHeight(...p)>=b.top-.01,'Bench top or overhead canopy clearance differs from visible geometry');fixtureRays++;
}
for(const h of park.court.hoops){
 assert(genestaParkGroundBlocked(...point(...h.post)));assert(!genestaParkGroundBlocked(...point(...h.board)),'Walkers must fit below each backboard');
 assert(genestaParkVehicleBlocked(...point(...h.board),2.5,1.5),'Raised vehicle must meet the actual backboard');
 const hit=cast(point(...h.board),4.5,down,2)[0];assert(hit&&Math.abs(hit.point.y-genestaParkFlightHeight(...point(...h.board)))<.025);fixtureRays++;
}
for(const p of park.court.lights){const hit=cast(point(...p),8,down,1)[0];assert(hit&&Math.abs(hit.point.y-genestaParkFlightHeight(...point(...p)))<.04);fixtureRays++}
for(const t of park.trees){
 assert(genestaParkGroundBlocked(...t.p));const hit=cast(t.p,t.height+1,down,t.height+2)[0];
 assert(hit&&genestaParkFlightHeight(...t.p)>=hit.point.y-.03,'Oak canopy flight envelope clips visible leaves');fixtureRays++;
 assert.equal(genestaParkFlightHeight(...t.p,{ignoreTrees:true}),undefined,'Ground chase camera must be able to pass under the oak crowns');
}
for(const t of park.tables)assert.equal(genestaParkFlightHeight(...point(t.u,t.v),{ignoreTrees:true}),t.top,'Ignoring tree canopies must preserve furniture protection');
assert(labels.includes('GENESTA PARK')&&labels.includes('ENCINO'));
let triangles=0;const mats=new Set(),textures=new Set();scene.traverse(o=>{assert(!o.isLight,'The park adds no dynamic GPU lights');if(!o.isMesh)return;triangles+=(o.geometry.index?.count??o.geometry.attributes.position.count)/3;mats.add(o.material);if(o.material.map)textures.add(o.material.map)});
assert(triangles<18000,'Park exceeds the small static scenery budget');assert(textures.size===1);
console.log(JSON.stringify({routeSamples,courtSamples,fixtureRays,triangles,materials:mats.size,textures:textures.size,hoops:2,trees:park.trees.length,tables:park.tables.length,benches:park.benches.length}));
console.log('Genesta Park passed: open three-era routes and court, exact furniture/hoop/light clearance, oak canopy envelope, north-Ventura placement, district palm exclusions, no extra GPU lights.');
