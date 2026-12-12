// Geometry, placement, visibility and resource checks for spatial vegetation.
// Optional BASELINE_DIST compares the same authored scene against a prior build.
import assert from 'node:assert/strict';
import {createHash} from 'node:crypto';
import {resolve} from 'node:path';
import {pathToFileURL} from 'node:url';
import * as T from '../dist/vendor/three.module.min.js';
import {world} from '../dist/plan.mjs';
import {spatialCells,vegetationCellSize} from '../dist/spatial-batches.mjs';
import {buildDistrictPalms} from '../dist/district-palms.mjs';
import {createExteriorTreeGrowth,OUTDOOR_TREE_GROWTH} from '../dist/exterior-tree-growth.mjs';

const points=[-257,-256,-.001,0,255.999,256].map((x,id)=>({x,z:0,id}));
const cells=spatialCells(points,p=>p);
assert.deepEqual(cells.map(c=>c.cell),[[-2,0],[-1,0],[0,0],[1,0]],'Negative positions use the correct neighboring cells');
assert.deepEqual(cells.flatMap(c=>c.items),points,'Every instance remains once, in stable local order');
assert.throws(()=>spatialCells(points,p=>p,0),RangeError);
assert.throws(()=>spatialCells([{x:NaN,z:0}],p=>p),TypeError);

const at=(p,y)=>{const [x,z]=world(p);return new T.Vector3(x,y,z)};
function signature(root){
 const records=[],geometryHashes=new Map(),materialKeys=new Map(),matrix=new T.Matrix4(),combined=new T.Matrix4();
 root.updateMatrixWorld(true);
 root.traverse(o=>{
  if(!o.isInstancedMesh)return;
  if(!geometryHashes.has(o.geometry)){
   const h=createHash('sha256');
   for(const [name,a] of Object.entries(o.geometry.attributes).sort())h.update(JSON.stringify([name,a.itemSize,a.normalized,a.array.constructor.name])).update(Buffer.from(a.array.buffer,a.array.byteOffset,a.array.byteLength));
   const index=o.geometry.index;if(index)h.update(Buffer.from(index.array.buffer,index.array.byteOffset,index.array.byteLength));
   geometryHashes.set(o.geometry,h.digest('hex'));
  }
  if(!materialKeys.has(o.material)){
   const m=o.material;materialKeys.set(m,JSON.stringify([m.type,m.name,m.color?.toArray(),m.roughness,m.metalness,m.opacity,m.transparent,m.side,m.vertexColors,m.depthWrite]));
  }
  for(let i=0;i<o.count;i++){
   o.getMatrixAt(i,matrix);combined.multiplyMatrices(o.matrixWorld,matrix);
   const c=o.instanceColor?Array.from(o.instanceColor.array.slice(i*3,i*3+3)):null;
   records.push(JSON.stringify([geometryHashes.get(o.geometry),materialKeys.get(o.material),combined.elements,c,o.castShadow,o.receiveShadow]));
  }
 });
 return {hash:createHash('sha256').update(records.sort().join('\n')).digest('hex'),instances:records.length,geometryObjects:geometryHashes.size,materialObjects:materialKeys.size};
}
function verifyBounds(root){
 let checked=0;const m=new T.Matrix4(),box=new T.Box3(),point=new T.Vector3();
 root.updateMatrixWorld(true);root.traverse(o=>{
  if(!o.isInstancedMesh)return;
  assert(o.frustumCulled&&o.boundingBox&&o.boundingSphere,'Each chunk keeps real frustum bounds');
  assert.equal(o.matrixAutoUpdate,false,'Final identity transforms are cached');
  o.geometry.computeBoundingBox();
  for(let i=0;i<o.count;i++){
   o.getMatrixAt(i,m);box.copy(o.geometry.boundingBox).applyMatrix4(m);
   assert(o.boundingBox.clone().expandByScalar(1e-5).containsBox(box),'Chunk bounds contain its complete grown instances');
   // Test the actual geometry vertices against the sphere used by Three.js,
   // including rotated fronds crossing cell boundaries.
   const p=o.geometry.attributes.position;
   for(let k=0;k<p.count;k++){
    point.fromBufferAttribute(p,k).applyMatrix4(m);
    assert(point.distanceTo(o.boundingSphere.center)<=o.boundingSphere.radius+1e-4,'Culling sphere excludes a visible vertex');
   }
   checked++;
  }
 });return checked;
}
function treeFixture(create){
 const root=new T.Group(),historic=new T.Group(),shared=new T.Group();root.add(historic,shared);
 const bark=new T.MeshStandardMaterial({name:'fixture bark',color:0x6f6354}),greens=[0x3a5844,0x526b46].map((color,i)=>new T.MeshStandardMaterial({name:'fixture crown '+i,color}));
 const growth=create({parents:{historic,shared},at:(p,y)=>new T.Vector3(p[0],y,p[1]),bark,greens});
 const anchors=[[-520,-520],[-256,12],[-.01,0],[0,0],[255.99,128],[256,128],[540,510]];
 for(const [i,p] of anchors.entries())growth.tree(i%2?'shared':'historic',p,i%3,tree=>{
  tree.cylinder(p,i%3+2,.2,4);
  tree.beam(p,i%3+2,[p[0]+2,p[1]+1],i%3+4,.08);
  tree.crown([p[0]+3,p[1]-2],i%3+5,[2,3,2],i%2);
 });
 growth.finish();return {root,growth,historic,shared};
}
const palmParent=new T.Group(),palms=buildDistrictPalms({parent:palmParent,at});
const palmSignature=signature(palmParent),palmMeshes=palms.children;
assert.equal(palmSignature.geometryObjects,5,'No detailed palm shape is copied or simplified');
assert.equal(palmSignature.materialObjects,3,'All cells share the existing palm materials');
assert.equal(palmMeshes.filter(m=>m.name.endsWith('trunks')).reduce((n,m)=>n+m.count,0),palms.userData.palmCount);
assert(palmMeshes.every(m=>m.userData.palmIds.length===m.count),'Authored palm identity survives repartitioning');
let boundInstances=verifyBounds(palmParent);
const fixture=treeFixture(createExteriorTreeGrowth),states=[];
const meshes=[];
fixture.root.traverse(o=>{if(o.isInstancedMesh)meshes.push(o)});
for(const grown of [false,true,false,true]){
 fixture.growth.setTreeGrowth(grown);states.push(signature(fixture.root));boundInstances+=verifyBounds(fixture.root);
}
assert.equal(states[0].hash,states[2].hash);assert.equal(states[1].hash,states[3].hash);
assert.notEqual(states[0].hash,states[1].hash,'The later era still grows every tree');
assert.equal(OUTDOOR_TREE_GROWTH,1.15);
const retained=meshes.map(m=>[m.geometry,m.material,m.instanceMatrix.array]);
fixture.growth.finish();fixture.growth.setTreeGrowth(false);fixture.growth.setTreeGrowth(true);
meshes.forEach((m,i)=>[m.geometry,m.material,m.instanceMatrix.array].forEach((value,k)=>assert.equal(value,retained[i][k],'Era switches reuse the same resources')));
fixture.root.position.set(19,4,-31);fixture.root.rotation.y=.37;fixture.root.updateMatrixWorld(true);
const cached=meshes.map(m=>m.matrixWorld.elements.slice());
meshes.forEach(m=>{m.matrixAutoUpdate=true});fixture.root.updateMatrixWorld(true);
meshes.forEach((m,i)=>{assert.deepEqual(m.matrixWorld.elements,cached[i],'Cached chunks still follow transformed parents');m.matrixAutoUpdate=false});
fixture.historic.visible=false;let visibleInstances=0;fixture.root.traverseVisible(o=>{if(o.isInstancedMesh)visibleInstances+=o.count});
assert.equal(visibleInstances,9,'Parent visibility hides the entire historical planting');

let baseline=null;
if(process.argv[2]){
 const base=resolve(process.argv[2]),mod=name=>import(pathToFileURL(resolve(base,name)).href);
 const oldPalms=(await mod('district-palms.mjs')).buildDistrictPalms,oldTrees=(await mod('exterior-tree-growth.mjs')).createExteriorTreeGrowth;
 const p=new T.Group();oldPalms({parent:p,at});assert.equal(signature(p).hash,palmSignature.hash,'Every production palm vertex, transform, color, and shadow flag matches the prior scene');
 const old=treeFixture(oldTrees);
 for(const [i,grown] of [false,true].entries()){
  old.growth.setTreeGrowth(grown);assert.equal(signature(old.root).hash,states[i].hash,'Tree placement, detail, paint, and growth match the prior scene');
 }
 baseline={palmSignature,treeSignatures:states.slice(0,2),path:base};
}
console.log(JSON.stringify({pass:true,cellSize:vegetationCellSize,palmMeshes:palmMeshes.length,palmSignature,treeFixtureMeshes:meshes.length,treeFixtureInstances:states[0].instances,boundInstances,baseline},null,2));
