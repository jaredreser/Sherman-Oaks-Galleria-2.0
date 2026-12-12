// Compare the optimized story query with the pre-optimization hit rules on the
// production scene, then change occluders without changing the viewing ray.
import assert from 'node:assert/strict';
import {writeFile} from 'node:fs/promises';
import {createHash} from 'node:crypto';
import * as T from '../dist/vendor/three.module.min.js';
import {buildMall} from '../dist/architecture.mjs';
import {createMotorcars} from '../dist/motorcars.mjs';
import {createEncinoOak} from '../dist/encino-oak.mjs';
import {valleyTributes} from '../dist/valley-tributes.mjs';
import {world,grid} from '../dist/plan.mjs';
import {worldDamage} from '../dist/world-damage.mjs';
import {baselinePicker} from './tribute-visibility-baseline.mjs';

const noop=()=>{},gradient=()=>({addColorStop:noop});
globalThis.document={createElement(){
 const canvas={width:2,height:2};canvas.getContext=()=>new Proxy({canvas,createLinearGradient:gradient,createRadialGradient:gradient,
  measureText:s=>({width:s.length*16,actualBoundingBoxAscent:73,actualBoundingBoxDescent:0}),
  createImageData:(w,h)=>({data:new Uint8ClampedArray(w*h*4),width:w,height:h})},{get:(o,k)=>k in o?o[k]:noop});return canvas;
},createElementNS:()=>({addEventListener:noop,removeEventListener:noop})};

const scene=new T.Scene(),neighborhood=new T.Group();scene.add(neighborhood);
const mall=buildMall(neighborhood),oak=createEncinoOak(scene);createMotorcars(scene);
const surroundings=scene.getObjectByName('Shared neighborhood and parking'),baseline=baselinePicker(surroundings);
const camera=new T.PerspectiveCamera(69,390/844,.14,2250),up=new T.Vector3(0,1,0);
let era='brick',player,aim,comparisons=0,baselineTriangles=0,optimizedTriangles=0,turnCacheHits=0;
const checks=[];
const digest=()=>{
 const hash=createHash('sha256'),seen=new Set();scene.traverse(o=>{if(!o.isMesh||seen.has(o.geometry))return;seen.add(o.geometry);
  for(const a of [...Object.values(o.geometry.attributes),o.geometry.index].filter(Boolean)){const v=a.array;hash.update(new Uint8Array(v.buffer,v.byteOffset,v.byteLength))}
 });return hash.digest('hex');
};
const geometryDigests={};
let triangles=0;const originalTriangle=T.Ray.prototype.intersectTriangle;
T.Ray.prototype.intersectTriangle=function(...args){triangles++;return originalTriangle.apply(this,args)};
function setEra(next){era=next;mall.setFinish(era!=='brick');mall.setModern(era==='modern');oak.setEra(era);worldDamage.setEra(era);scene.updateMatrixWorld(true)}
function position(t,distance=4){
 const [x,z]=world(t.p);aim=new T.Vector3(...t.aim).applyAxisAngle(up,t.yaw).add(new T.Vector3(x,t.y,z));
 const pool=t.id==='liberace';camera.position.copy(aim).addScaledVector(new T.Vector3(Math.sin(t.yaw),0,Math.cos(t.yaw)),pool?6.3:distance);
 camera.position.y=pool?14:t.y+1.62;camera.lookAt(aim);camera.updateMatrixWorld();player=camera.position.clone();if(!pool)player.y=t.y;
}
function compare(label,expected,ownCar=null){
 const start=triangles,old=baseline(camera,era,player,scene,ownCar)?.id??null;baselineTriangles+=triangles-start;
 const nextStart=triangles,next=mall.tributes.find(camera,era,player,scene,ownCar)?.id??null;optimizedTriangles+=triangles-nextStart;
 assert.equal(next,old,label+' matches release 174');if(expected!==undefined)assert.equal(next,expected,label);
 comparisons++;return {id:next,triangles:triangles-nextStart};
}
try{
 for(const nextEra of ['brick','photo','modern']){
  setEra(nextEra);
  // The modern mall is built lazily by setModern. Compare each scene only after
  // its era has been constructed, then ensure the queries leave it unchanged.
  geometryDigests[era]=digest();
  for(const t of valleyTributes){
   if(!t.eras.includes(era))continue;
   position(t);compare(era+' '+t.id,t.id);
   // Populate after the baseline's lazy sphere calculations, then turn only.
   mall.tributes.find(camera,era,player,scene,null);mall.tributes.find(camera,era,player,scene,null);
   camera.rotateY(.035);camera.updateMatrixWorld();
   const turned=compare(era+' '+t.id+' small turn',t.id);assert.equal(turned.triangles,0,'Unchanged rays reuse occlusion after turning');turnCacheHits++;
   camera.rotateY(Math.PI);camera.updateMatrixWorld();compare(era+' '+t.id+' away',null);
   position(t);camera.position.x+=.12;camera.lookAt(aim);camera.updateMatrixWorld();player.x+=.12;
   compare(era+' '+t.id+' translated',t.id);
  }
  assert.equal(digest(),geometryDigests[era],'Visibility acceleration never changes render attributes or indices');
 }
 checks.push('93 era/target poses, in-place turns, facing away and camera translations');

 setEra('brick');const target=valleyTributes.find(t=>t.id==='janet');position(target);
 const blockerGroup=new T.Group(),blocker=new T.Mesh(new T.BoxGeometry(2.8,4,.28),new T.MeshBasicMaterial({color:0x333333,side:T.DoubleSide}));
 blockerGroup.name='Moving car or lift test';blockerGroup.add(blocker);surroundings.add(blockerGroup);
 const middle=camera.position.clone().lerp(aim,.5);blockerGroup.position.copy(middle);scene.updateMatrixWorld(true);
 compare('Opaque wall appears at unchanged camera',null);
 blockerGroup.position.x+=8;scene.updateMatrixWorld(true);compare('Moving car clears ray','janet');
 blockerGroup.position.copy(middle);scene.updateMatrixWorld(true);compare('Moving car enters ray',null);
 compare('Own car excluded','janet',blockerGroup);compare('Own car exclusion removed',null);
 blockerGroup.position.y+=8;scene.updateMatrixWorld(true);compare('Lift rises above ray','janet');
 blockerGroup.position.copy(middle);scene.updateMatrixWorld(true);compare('Lift returns to ray',null);
 blockerGroup.visible=false;compare('Hidden parent removes blocker','janet');blockerGroup.visible=true;compare('Revealed parent restores blocker',null);
 blocker.material.transparent=true;blocker.material.opacity=.69;compare('Clear glazing is ignored','janet');
 blocker.material.opacity=.70;compare('Opacity threshold remains exact',null);
 blocker.material.visible=false;compare('Invisible material is ignored','janet');blocker.material.visible=true;compare('Visible material blocks again',null);
 checks.push('Moving cars/lifts, own-car exclusion, hidden parents, material visibility and exact .70 opacity threshold');

 blocker.material.transparent=false;
 const [gx,gz]=grid([middle.x,middle.z]),pose={x:gx,z:gz,y:target.y,yaw:0};
 worldDamage.carveSegment(pose,pose,{halfLength:.5,halfWidth:.6,height:3});
 compare('New wall opening at identical ray','janet');
 blockerGroup.userData.noWorldDamage=true;compare('Damage-exempt blocker restores occlusion',null);
 delete blockerGroup.userData.noWorldDamage;compare('Removed exemption restores opening','janet');
 setEra('photo');position(target);compare('Other era retains its intact wall',null);
 setEra('brick');position(target);compare('Returning era retains its opening','janet');
 worldDamage.restoreCurrentEra();compare('Restored wall blocks immediately',null);
 checks.push('Damage revisions, ancestor exemptions, independent eras and restored walls');

 blockerGroup.remove(blocker);
 const instanceBlocker=new T.InstancedMesh(new T.BoxGeometry(2.8,4,.28),new T.MeshBasicMaterial({side:T.DoubleSide}),1),matrix=new T.Matrix4();
 blockerGroup.add(instanceBlocker);instanceBlocker.setMatrixAt(0,matrix.makeTranslation(8,0,0));instanceBlocker.instanceMatrix.needsUpdate=true;instanceBlocker.computeBoundingSphere();scene.updateMatrixWorld(true);
 compare('Instanced blocker away','janet');instanceBlocker.setMatrixAt(0,matrix.identity());instanceBlocker.instanceMatrix.needsUpdate=true;instanceBlocker.computeBoundingSphere();
 compare('Instanced blocker moves into ray',null);
 blockerGroup.remove(instanceBlocker);blockerGroup.add(blocker);blockerGroup.position.copy(middle);scene.updateMatrixWorld(true);
 blocker.geometry.translate(8,0,0);compare('Versioned geometry changes invalidate bounds','janet');
 blocker.geometry.translate(-8,0,0);compare('Geometry can return to the ray',null);
 blockerGroup.remove(blocker);compare('Removed object clears occlusion','janet');blockerGroup.add(blocker);compare('Added object restores occlusion',null);
 checks.push('Instance matrix updates, geometry updates, scene additions and removals');

 // A rebuilt scene can contain the same object identities in a new hierarchy.
 const replacement=new T.Scene();scene.remove(neighborhood);replacement.add(neighborhood);replacement.updateMatrixWorld(true);
 const old=baseline(camera,era,player,replacement,null)?.id??null,next=mall.tributes.find(camera,era,player,replacement,null)?.id??null;
 assert.equal(next,old,'Scene replacement invalidates cached results');comparisons++;
 checks.push('Scene replacement');
}finally{T.Ray.prototype.intersectTriangle=originalTriangle;worldDamage.restoreCurrentEra();worldDamage.setEra('brick')}
assert(optimizedTriangles<baselineTriangles*.25,`Conservative short-segment filtering substantially reduces exact triangle work (${optimizedTriangles}/${baselineTriangles})`);
const receipt={status:'PASS',comparisons,turnCacheHits,baselineTriangles,optimizedTriangles,triangleReduction:1-optimizedTriangles/baselineTriangles,geometrySha256:geometryDigests,checks,
 limitations:['Node checks production geometry and visibility semantics; it does not measure browser FPS or GPU time.']};
if(process.argv[2])await writeFile(process.argv[2],JSON.stringify(receipt,null,2)+'\n');
console.log(JSON.stringify(receipt,null,2));
