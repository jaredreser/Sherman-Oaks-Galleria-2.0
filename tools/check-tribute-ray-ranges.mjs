// Verify the broad phase preserves full stock-Three hit records and leaves the
// render geometry/draw range untouched, including nonuniform world transforms.
import assert from 'node:assert/strict';
import {writeFile} from 'node:fs/promises';
import * as T from '../dist/vendor/three.module.min.js';
import {createTributeRayRanges} from '../dist/tribute-ray-ranges.mjs';
import {createTributeOcclusion} from '../dist/tribute-occlusion.mjs';

const source=new T.BoxGeometry(1,1,1),positions=[],normals=[],uvs=[],indices=[],centers=[];
for(let i=0;i<96;i++){
 const x=(i%12-5.5)*3,y=(Math.floor(i/12)-3.5)*3,z=i%3*.8,base=positions.length/3;centers.push(new T.Vector3(x,y,z));
 for(let v=0;v<source.attributes.position.count;v++){
  positions.push(source.attributes.position.getX(v)+x,source.attributes.position.getY(v)+y,source.attributes.position.getZ(v)+z);
  normals.push(source.attributes.normal.getX(v),source.attributes.normal.getY(v),source.attributes.normal.getZ(v));
  uvs.push(source.attributes.uv.getX(v),source.attributes.uv.getY(v));
 }
 for(const index of source.index.array)indices.push(index+base);
}
const geometry=new T.BufferGeometry();geometry.setAttribute('position',new T.Float32BufferAttribute(positions,3));
geometry.setAttribute('normal',new T.Float32BufferAttribute(normals,3));geometry.setAttribute('uv',new T.Float32BufferAttribute(uvs,2));geometry.setIndex(indices);
const mesh=new T.Mesh(geometry,new T.MeshBasicMaterial({side:T.DoubleSide})),ranges=createTributeRayRanges(),ray=new T.Raycaster();
const rows=[],originalTriangle=T.Ray.prototype.intersectTriangle;let triangles=0,baselineTriangles=0,optimizedTriangles=0,checks=0;
T.Ray.prototype.intersectTriangle=function(...args){triangles++;return originalTriangle.apply(this,args)};
function summary(hit){return {distance:hit.distance,point:hit.point.toArray(),faceIndex:hit.faceIndex,face:{...hit.face,normal:hit.face.normal.toArray()},uv:hit.uv?.toArray(),normal:hit.normal?.toArray(),instanceId:hit.instanceId}}
function compare(label,localOrigin,localTarget,near=.04,far=100){
 mesh.updateMatrixWorld(true);const origin=localOrigin.clone().applyMatrix4(mesh.matrixWorld),target=localTarget.clone().applyMatrix4(mesh.matrixWorld);
 ray.set(origin,target.sub(origin).normalize());ray.near=near;ray.far=far;
 const draw={...mesh.geometry.drawRange},start=triangles,expected=ray.intersectObject(mesh,false);baselineTriangles+=triangles-start;
 const nextStart=triangles,actual=[];ranges.cast(mesh,ray,actual);actual.sort((a,b)=>a.distance-b.distance);optimizedTriangles+=triangles-nextStart;
 assert.deepEqual(actual.map(summary),expected.map(summary),label+' preserves all hit fields and order');
 assert(actual.every(hit=>hit.object===mesh),label+' preserves the original object identity');
 assert.deepEqual(mesh.geometry.drawRange,draw,label+' leaves the rendered draw range unchanged');checks++;return actual.length;
}
try{
 for(const transform of ['identity','rotated-scaled','negative-scale']){
  mesh.position.set(4,1,-3);mesh.rotation.set(.16,.41,-.12);mesh.scale.set(1.7,.6,1.2);
  if(transform==='identity'){mesh.position.set(0,0,0);mesh.rotation.set(0,0,0);mesh.scale.set(1,1,1)}
  if(transform==='negative-scale')mesh.scale.x=-1.7;
  for(let i=0;i<centers.length;i+=3){const center=centers[i].clone().add(new T.Vector3(.13,.21,0));compare(transform,center.clone().add(new T.Vector3(0,0,8)),center)}
  rows.push(transform);
 }
 mesh.position.set(0,0,0);mesh.rotation.set(0,0,0);mesh.scale.set(1,1,1);
 const center=centers[8];
 compare('Shared triangle edge',center.clone().add(new T.Vector3(.5,.5,8)),center.clone().add(new T.Vector3(.5,.5,0)));
 compare('Origin inside box',center,center.clone().add(new T.Vector3(0,0,8)));
 compare('Far clip before box',center.clone().add(new T.Vector3(0,0,8)),center,.04,7.4);
 compare('Near clip inside box',center.clone().add(new T.Vector3(0,0,8)),center,8,8.5);
 geometry.setDrawRange(36*8,36*3);compare('Partial draw range',center.clone().add(new T.Vector3(.13,.21,8)),center);
 geometry.setDrawRange(1,36*20);compare('Unaligned draw range fallback',center.clone().add(new T.Vector3(.13,.21,8)),center);
 geometry.setDrawRange(0,Infinity);
 mesh.geometry=geometry.toNonIndexed();compare('Nonindexed geometry',center.clone().add(new T.Vector3(.13,.21,8)),center);
 mesh.geometry=geometry;geometry.translate(1,0,0);compare('Versioned position changes',center.clone().add(new T.Vector3(1.13,.21,8)),center.clone().add(new T.Vector3(1,0,0)));
 geometry.translate(-1,0,0);
 mesh.material=[new T.MeshBasicMaterial({side:T.FrontSide}),new T.MeshBasicMaterial({side:T.DoubleSide})];
 geometry.clearGroups();geometry.addGroup(0,36*48,0);geometry.addGroup(36*48,36*48,1);
 compare('Material groups preserve exact fallback',center.clone().add(new T.Vector3(.13,.21,8)),center);
 mesh.material=mesh.material[1];
 rows.push('shared edges','inside origins','near/far clipping','aligned and unaligned draw ranges','nonindexed and versioned geometry','material-group fallback');

 // Custom raycasts can read arbitrary mutable state. They must bypass result
 // reuse even if all ordinary transforms and material fields are unchanged.
 const scene=new T.Scene(),occlusion=createTributeOcclusion();scene.add(mesh);mesh.updateMatrixWorld(true);
 let enabled=true;mesh.raycast=function(r,hits){if(enabled)T.Mesh.prototype.raycast.call(this,r,hits)};
 ray.set(center.clone().add(new T.Vector3(.13,.21,8)),new T.Vector3(0,0,-1));ray.near=.04;ray.far=20;
 occlusion.begin(scene,null);assert(occlusion.intersect(ray,'custom').length>0);
 enabled=false;occlusion.begin(scene,null);assert.equal(occlusion.intersect(ray,'custom').length,0);
 enabled=true;occlusion.begin(scene,null);assert(occlusion.intersect(ray,'custom').length>0);checks+=3;
 delete mesh.raycast;
 const morph=geometry.attributes.position.clone();for(let i=0;i<morph.count;i++)morph.setX(i,morph.getX(i)+2);
 geometry.morphAttributes.position=[morph];mesh.updateMorphTargets();geometry.computeBoundingSphere();
 for(const weight of [0,1,0]){
  mesh.morphTargetInfluences[0]=weight;occlusion.begin(scene,null);
  assert.deepEqual(occlusion.intersect(ray,'morph').map(summary),ray.intersectObject(mesh,false).map(summary),'Live morphs retain stock fallback');checks++;
 }
 rows.push('custom raycast mutable-state fallback','live morph fallback');
}finally{T.Ray.prototype.intersectTriangle=originalTriangle}
assert(optimizedTriangles<baselineTriangles*.4,'Range bounds remove most triangle work without changing hits');
const receipt={status:'PASS',checks,baselineTriangles,optimizedTriangles,triangleReduction:1-optimizedTriangles/baselineTriangles,cases:rows};
if(process.argv[2])await writeFile(process.argv[2],JSON.stringify(receipt,null,2)+'\n');console.log(JSON.stringify(receipt,null,2));
