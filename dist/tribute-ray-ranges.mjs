import * as T from './vendor/three.module.min.js';

// Material batches can span much of the city. Retain their exact buffers and
// triangle order, but ask Three.js to test only contiguous ranges whose bounds
// intersect the short story ray. The geometry view is never attached to a scene.
export function createTributeRayRanges(){
 const entries=new WeakMap(),proxy=new T.Mesh(),inverse=new T.Matrix4(),localRay=new T.Ray(),point=new T.Vector3(),end=new T.Vector3();
 function data(o){
  const g=o.geometry,p=g.attributes.position,index=g.index,count=index?.count??p?.count??0,draw=g.drawRange;
  if(o.isInstancedMesh||Array.isArray(o.material)||count<768*3||draw.start%3!==0||Number.isFinite(draw.count)&&draw.count%3!==0)return null;
  let entry=entries.get(g);
  if(entry&&entry.position===p&&entry.positionArray===p.array&&entry.positionVersion===p.version&&entry.positionDataVersion===p.data?.version&&
   entry.index===index&&entry.indexArray===index?.array&&entry.indexVersion===index?.version&&entry.count===count)return entry;
  const ranges=[];
  for(let start=0;start<count;start+=128*3){
   const stop=Math.min(count,start+128*3),bounds=new T.Box3();
   for(let i=start;i<stop;i++){const n=index?index.getX(i):i;point.fromBufferAttribute(p,n);bounds.expandByPoint(point)}
   const scale=Math.max(1,Math.abs(bounds.min.x),Math.abs(bounds.min.y),Math.abs(bounds.min.z),Math.abs(bounds.max.x),Math.abs(bounds.max.y),Math.abs(bounds.max.z));
   bounds.expandByScalar(scale*1e-7);ranges.push({start,stop,bounds});
  }
  const view=Object.create(g);view.drawRange={start:0,count:Infinity};
  entry={position:p,positionArray:p.array,positionVersion:p.version,positionDataVersion:p.data?.version,index,indexArray:index?.array,indexVersion:index?.version,count,ranges,view,sphere:null};
  entries.set(g,entry);return entry;
 }
 function cast(o,ray,hits){
  const entry=data(o);
  if(!entry||o.matrixWorld.determinant()===0){o.raycast(ray,hits);return}
  inverse.copy(o.matrixWorld).invert();localRay.copy(ray.ray).applyMatrix4(inverse);
  ray.ray.at(ray.far,end).applyMatrix4(inverse);const far=end.distanceTo(localRay.origin);
  if(!Number.isFinite(far)){o.raycast(ray,hits);return}
  const g=o.geometry,view=entry.view,first=hits.length,start=g.drawRange.start,stop=Math.min(entry.count,start+g.drawRange.count);
  proxy.geometry=view;proxy.material=o.material;proxy.matrixWorld.copy(o.matrixWorld);
  view.boundingBox=g.boundingBox;view.boundingSphere=g.boundingSphere??entry.sphere;
  let rangeStart=-1,rangeStop=-1;
  function flush(){
   if(rangeStart<0)return;
   view.drawRange.start=rangeStart;view.drawRange.count=rangeStop-rangeStart;
   proxy.raycast(ray,hits);rangeStart=-1;
  }
  for(const range of entry.ranges){
   if(range.stop<=start||range.start>=stop)continue;
   const intersects=range.bounds.containsPoint(localRay.origin)||localRay.intersectBox(range.bounds,point)!==null&&point.distanceTo(localRay.origin)<=far+1e-7;
   if(!intersects){flush();continue}
   if(rangeStart<0)rangeStart=Math.max(start,range.start);
   rangeStop=Math.min(stop,range.stop);
  }
  flush();entry.sphere=view.boundingSphere;
  for(let i=first;i<hits.length;i++)hits[i].object=o;
 }
 return {cast,prepare:data};
}
