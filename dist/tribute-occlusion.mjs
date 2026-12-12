import * as T from './vendor/three.module.min.js';
import {worldDamage} from './world-damage.mjs';
import {createTributeRayRanges} from './tribute-ray-ranges.mjs';

// Story rays keep the exact Three.js hit test. A conservative box rejects only
// meshes outside their short segment; render geometry and collision stay intact.
export function createTributeOcclusion(){
 const state=[],candidates=[],nearby=[],rays=new Map(),geometryBounds=new WeakMap(),objectBounds=new WeakMap();
 const point=new T.Vector3(),instance=new T.Matrix4(),box=new T.Box3();
 const ranges=createTributeRayRanges();
 let lastScene=null,lastOwnCar=null,cacheable=true;
 const ordinary=o=>!o.isSkinnedMesh&&!o.geometry?.morphAttributes?.position?.length&&
  o.getVertexPosition===T.Mesh.prototype.getVertexPosition&&
  o.raycast===(o.isInstancedMesh?T.InstancedMesh.prototype.raycast:T.Mesh.prototype.raycast);
 function begin(scene,ownCar){
  let at=0,changed=scene!==lastScene||ownCar!==lastOwnCar;
  const stamp=value=>{if(state[at]!==value){state[at]=value;changed=true}at++};
  const materials=new Set(),geometries=new Set();
  function material(m){
   stamp(m);if(!m||materials.has(m))return;materials.add(m);
   for(const value of [m.visible,m.transparent,m.opacity,m.side,m.name,m.userData?.tributeId,m.userData?.worldDamageSupportSurface])stamp(value);
  }
  function geometry(g){
   stamp(g);if(!g||geometries.has(g))return;geometries.add(g);
   for(const a of [g.attributes.position,g.index]){
    stamp(a);if(a)for(const value of [a.array,a.version,a.count,a.itemSize,a.normalized,a.data?.version])stamp(value);
   }
   stamp(g.drawRange.start);stamp(g.drawRange.count);stamp(g.groups.length);
   for(const group of g.groups){stamp(group.start);stamp(group.count);stamp(group.materialIndex)}
   stamp(g.boundingBox);
   if(g.boundingBox)for(const v of [g.boundingBox.min,g.boundingBox.max]){stamp(v.x);stamp(v.y);stamp(v.z)}
   stamp(g.boundingSphere);
   if(g.boundingSphere){const s=g.boundingSphere;stamp(s.center.x);stamp(s.center.y);stamp(s.center.z);stamp(s.radius)}
  }
  stamp(worldDamage.activeEra);stamp(worldDamage.revision);
  candidates.length=0;cacheable=true;
  scene.traverseVisible(o=>{
   // Hierarchy markers also invalidate cached damage exemptions and target IDs.
   stamp(o);stamp(o.parent);stamp(o.userData.noWorldDamage);stamp(o.userData.tributeId);
   if(!o.isMesh)return;
   stamp(o.layers.mask);stamp(o.raycast);geometry(o.geometry);
   if(Array.isArray(o.material)){stamp(o.material.length);for(const m of o.material)material(m)}else material(o.material);
   for(const n of o.matrixWorld.elements)stamp(n);
   if(o.isInstancedMesh){
    stamp(o.count);stamp(o.instanceMatrix);stamp(o.instanceMatrix.version);stamp(o.instanceMatrix.array);stamp(o.boundingSphere);
    if(o.boundingSphere){const s=o.boundingSphere;stamp(s.center.x);stamp(s.center.y);stamp(s.center.z);stamp(s.radius)}
   }
   if(o.material?.visible===false||o.material?.transparent&&o.material.opacity<.70)return;
   if(ownCar){for(let p=o;p;p=p.parent)if(p===ownCar)return}
   candidates.push(o);
   // Custom raycasts and deformed meshes may depend on state outside the normal
   // transform/geometry contract. They always receive the original live query.
   if(!ordinary(o))cacheable=false;
  });
  if(state.length!==at){state.length=at;changed=true}
  if(changed||!cacheable)rays.clear();
  lastScene=scene;lastOwnCar=ownCar;
 }
 function localBounds(g){
  if(g.boundingBox)return g.boundingBox;
  const position=g.attributes.position;if(!position)return null;
  let entry=geometryBounds.get(g);
  if(!entry||entry.position!==position||entry.array!==position.array||entry.version!==position.version||entry.dataVersion!==position.data?.version){
   entry={position,array:position.array,version:position.version,dataVersion:position.data?.version,box:new T.Box3().setFromBufferAttribute(position)};
   geometryBounds.set(g,entry);
  }
  return entry.box;
 }
 function bounds(o){
  if(!ordinary(o))return null;
  const local=localBounds(o.geometry);if(!local)return null;
  let entry=objectBounds.get(o);
  if(!entry||entry.geometry!==o.geometry||!entry.local.equals(local)||!entry.matrix.equals(o.matrixWorld)||
   entry.instances!==o.instanceMatrix||entry.version!==o.instanceMatrix?.version||entry.count!==o.count){
   entry={geometry:o.geometry,local:local.clone(),matrix:o.matrixWorld.clone(),instances:o.instanceMatrix,version:o.instanceMatrix?.version,count:o.count,box:new T.Box3()};
   if(o.isInstancedMesh){
    for(let i=0;i<o.count;i++){o.getMatrixAt(i,instance);box.copy(local).applyMatrix4(instance);entry.box.union(box)}
    entry.box.applyMatrix4(o.matrixWorld);
   }else entry.box.copy(local).applyMatrix4(o.matrixWorld);
   // The broad phase must include shared edges and transformed-coordinate
   // rounding; exact triangle tests still decide the result inside this margin.
   const size=Math.max(1,...entry.box.min.toArray().map(Math.abs),...entry.box.max.toArray().map(Math.abs));
   entry.box.expandByScalar(size*1e-7);objectBounds.set(o,entry);
  }
  return entry.box;
 }
 function intersects(ray,bounds){
  if(!bounds||bounds.isEmpty())return !bounds;
  if(!Number.isFinite(bounds.min.x+bounds.min.y+bounds.min.z+bounds.max.x+bounds.max.y+bounds.max.z))return true;
  ray.ray.at(ray.near,point);if(bounds.containsPoint(point))return true;
  return ray.ray.intersectBox(bounds,point)!==null&&point.distanceTo(ray.ray.origin)<=ray.far+1e-7;
 }
 function intersect(ray,key){
  const old=rays.get(key),r=ray.ray;
  if(cacheable&&old&&old.origin.equals(r.origin)&&old.direction.equals(r.direction)&&old.near===ray.near&&old.far===ray.far&&old.layers===ray.layers.mask)return old.hits;
  nearby.length=0;for(const o of candidates)if(intersects(ray,bounds(o)))nearby.push(o);
  const hits=[];
  for(const o of nearby)if(o.layers.test(ray.layers)){
   if(ordinary(o))ranges.cast(o,ray,hits);else o.raycast(ray,hits);
  }
  hits.sort((a,b)=>a.distance-b.distance);
  if(cacheable)rays.set(key,{origin:r.origin.clone(),direction:r.direction.clone(),near:ray.near,far:ray.far,layers:ray.layers.mask,hits});
  return hits;
 }
 function prepare(scene){scene.traverse(o=>{if(o.isMesh&&ordinary(o)){bounds(o);ranges.prepare(o)}})}
 return {begin,intersect,prepare};
}
