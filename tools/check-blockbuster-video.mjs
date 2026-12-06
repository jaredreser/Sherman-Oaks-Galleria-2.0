import assert from 'node:assert/strict';
import * as T from '../dist/vendor/three.module.min.js';
import {blockbusterVideo as site,blockbusterGroundBlocked,blockbusterVehicleBlocked,blockbusterHeight,blockbusterFlightHeight,insideBlockbusterVideo} from '../dist/blockbuster-video-plan.mjs';
import {buildBlockbusterVideo} from '../dist/blockbuster-video.mjs';
import {houseOfBilliards} from '../dist/house-of-billiards-plan.mjs';
import {hiddenVehicleHomes,hiddenVehicleAprons} from '../dist/hidden-vehicles-plan.mjs';
import {venturaCenterZ,onBoulevard} from '../dist/road-grid.mjs';
import {backgroundBuildings} from '../dist/district-scenery.mjs';
import {heightAt} from '../dist/plan.mjs';
import {worldDamage} from '../dist/world-damage.mjs';

assert(site.anchor[0]<houseOfBilliards.anchor[0]);
assert(site.lot[2]<houseOfBilliards.lot[0],'Blockbuster remains west of the pool hall without overlap');
const optimus=hiddenVehicleHomes.find(h=>h.id==='optimus-prime');
assert.deepEqual(optimus.p,[1000,500],'Moving the video store must preserve the hidden truck home');
assert.equal(site.anchor[0],optimus.p[0],'Blockbuster belongs directly south of Optimus Prime');
assert(site.lot[1]>optimus.p[1]+optimus.body.halfWidth/.31+8,'The video store leaves the truck and its pullout clear');
for(const [w,n,e,s] of hiddenVehicleAprons)assert(site.lot[0]>e||site.lot[2]<w||site.lot[1]>s||site.lot[3]<n);
assert(site.lotOutline.every(([x,z])=>z>=venturaCenterZ(x)+40-1e-7));
for(const {bounds:[w,n,e,s]} of backgroundBuildings)assert(site.lot[0]>e||site.lot[2]<w||site.lot[1]>s||site.lot[3]<n);
assert(onBoulevard(...site.visitorStop.p));
assert(insideBlockbusterVideo(...site.interiorStop.p));
assert.equal(blockbusterHeight(...site.interiorStop.p),0);
assert.equal(site.racks.length,2);

// Cross the new Mulberry block and continue along Ventura to Blockbuster.
// Check the real resolver beyond both parcels as well as the store approach,
// so replacing generic background blocks cannot silently close the sidewalk.
let approachSamples=0;
for(const era of ['brick','photo','modern']){
 worldDamage.setEra(era);
 const west=780,east=site.anchor[0],steps=Math.ceil((east-west)*.31/.12);
 for(let i=0;i<=steps;i++){
  const x=west+(east-west)*i/steps,z=venturaCenterZ(x)+44.4;
  assert.equal(heightAt(x,z,0,0,era==='brick',era==='modern'),0,
   `${era} west sidewalk approach blocked at ${x},${z}`);
  approachSamples++;
 }
}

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
buildBlockbusterVideo({material,box,panel,beam,cylinder,shape,add,at,canvasMap});scene.updateMatrixWorld(true);
const ticketFace=scene.children.find(o=>o.material?.name==='Blockbuster classic ticket face');
assert(ticketFace?.material.isMeshBasicMaterial,'Backlit sign artwork must retain its ink colors independently of scene lights');
assert.equal(ticketFace.material.toneMapped,false,'Exposure and tone mapping must not bleach the ticket colors');
assert.equal(ticketFace.material.transparent,false,'The ticket colors remain solid rather than translucent');
assert.equal(ticketFace.material.opacity,1);
assert(ticketFace.material.map&&ticketFace.geometry.index.count>0,'The actual ticket front cap carries the colored artwork');
const ray=new T.Raycaster(),down=new T.Vector3(0,-1,0),upward=new T.Vector3(0,1,0);
function cast(p,y,dir,max){ray.set(at(p,y),dir);ray.near=0;ray.far=max;return ray.intersectObject(scene,true)}
let walked=0;
for(const route of [site.walkRoute,site.aisleRoute,site.sidewalkRoute])for(let i=1;i<route.length;i++){
 const a=route[i-1],b=route[i],n=Math.ceil(Math.hypot(b[0]-a[0],b[1]-a[1])*scale/.12);
 for(let j=0;j<=n;j++){
  const p=a.map((x,k)=>x+(b[k]-x)*j/n);assert(!blockbusterGroundBlocked(...p),'Public route blocked at '+p);
  assert.equal(blockbusterHeight(...p),0);const hit=cast(p,1.64,down,2)[0];
  assert(hit&&Math.abs(hit.point.y)<.025,'Route must match the actual floor at '+p);
  const head=cast(p,1.72,upward,3)[0];assert(!head||head.point.y>=3.0,'Insufficient visible headroom');walked++;
 }
}
const doorStart=site.point(0,3),doorEnd=site.point(0,6),direction=at(doorEnd,1.64).sub(at(doorStart,1.64));
assert.equal(cast(doorStart,1.64,direction.clone().normalize(),direction.length()).length,0,'Central door must be physically open');
for(const r of site.racks){const p=site.point(r.u,r.v);assert(blockbusterGroundBlocked(...p));assert(blockbusterVehicleBlocked(...p));const hit=cast(p,2.5,down,3)[0];assert(hit.point.y>1.59&&hit.point.y<1.64,'Shelf collision should match rendered height')}
for(const local of [[-5.8,12],[5.8,12],[0,20.5],[-3,4.1],[4.2,6.0],[0,20.0]])assert(blockbusterGroundBlocked(...site.point(...local)),'Solid fixture/wall must block walking');
assert(!blockbusterVehicleBlocked(...site.point(0,3.0),0,2.9),'Ordinary cars clear the awning height');
assert(blockbusterVehicleBlocked(...site.point(0,3.0),0,3.3),'Tall bodies must hit the awning');
assert(blockbusterVehicleBlocked(...site.point(0,3.65),4.0,2.0),'Flying body must hit the ticket sign');
assert(!blockbusterGroundBlocked(...site.point(0,3.65)),'Walking route must stay open under the sign');
for(const p of [site.point(0,12),site.point(3.5,17.3),site.point(0,3.65)]){
 const top=blockbusterFlightHeight(...p),hit=cast(p,9,down,11)[0];assert(hit&&Math.abs(hit.point.y-top)<.065,'Flight roof/sign height must match rendered solid geometry');
}
assert(labels.includes('VIDEO RENTALS')&&labels.includes('RETURNS')&&labels.includes('BE KIND · REWIND'));
assert(labels.includes('NEW RELEASES')&&labels.includes('CHECKOUT'));
assert.equal(site.interiorStop.shared,true);
let triangles=0;const mats=new Set(),textures=new Set();scene.traverse(o=>{if(!o.isMesh)return;triangles+=(o.geometry.index?.count??o.geometry.attributes.position.count)/3;mats.add(o.material);if(o.material.map)textures.add(o.material.map)});
console.log(`Blockbuster passed: ${walked} actual floor/headroom probes, ${approachSamples} west sidewalk approach samples across three eras, two clear VHS aisles, open doorway, solid racks/walls/checkout, sign and awning flight clearance, ${triangles} triangles, ${mats.size} materials, ${textures.size} textures.`);
