import * as T from './vendor/three.module.min.js';
import {spatialCells,vegetationCellSize} from './spatial-batches.mjs';
import {cacheStaticTransform} from './static-transform.mjs';

// The same tree parts are reused in both decades. Each instance grows about
// its own planted base, so trunks do not wander and pots/sidewalks stay put.
export const OUTDOOR_TREE_GROWTH=1.15;
export function createExteriorTreeGrowth({parents,at,bark,greens}){
 const geometries={bark:new T.CylinderGeometry(1,1,1,10),crown:new T.IcosahedronGeometry(1,1)};
 const groups={},lists={},trees=[];
 for(const key of ['historic','shared']){
  groups[key]=new T.Group();groups[key].name=key==='historic'?'Galleria promenade and street trees':'Shared boulevard trees';
  parents[key].add(groups[key]);lists[key]=new Map();
 }
 const up=new T.Vector3(0,1,0);
 function tree(scope,p,base,draw){
  const anchor=at(p,base),entry={scope,anchor:anchor.toArray(),parts:0};trees.push(entry);
  function add(kind,mat,position,rotation,scale){
   const key=kind+':'+mat.uuid;
   if(!lists[scope].has(key))lists[scope].set(key,{kind,material:mat,items:[]});
   lists[scope].get(key).items.push({anchor,offset:position.sub(anchor),rotation,scale});entry.parts++;
  }
  draw({
   cylinder(p,y,r,h){add('bark',bark,at(p,y),new T.Quaternion(),new T.Vector3(r,h,r))},
   beam(a,ay,b,by,r){
    const start=at(a,ay),end=at(b,by),delta=end.clone().sub(start),len=delta.length();if(len<.001)return;
    add('bark',bark,start.add(end).multiplyScalar(.5),new T.Quaternion().setFromUnitVectors(up,delta.normalize()),new T.Vector3(r,len,r));
   },
   crown(p,y,size,colorIndex){add('crown',greens[colorIndex],at(p,y),new T.Quaternion(),new T.Vector3(...size))}
  });
 }
 const batches=[],matrix=new T.Matrix4(),position=new T.Vector3(),scale=new T.Vector3();
 let grown=false,built=false;
 function apply(){
  const factor=grown?OUTDOOR_TREE_GROWTH:1;
  for(const {mesh,items} of batches){
   for(let i=0;i<items.length;i++){
    const item=items[i];position.copy(item.offset).multiplyScalar(factor).add(item.anchor);
    scale.copy(item.scale).multiplyScalar(factor);matrix.compose(position,item.rotation,scale);mesh.setMatrixAt(i,matrix);
   }
   mesh.instanceMatrix.needsUpdate=true;mesh.computeBoundingBox();mesh.computeBoundingSphere();
  }
 }
 function finish(){
  if(built)return;built=true;
  for(const scope of ['historic','shared'])for(const {kind,material,items} of lists[scope].values()){
   // All parts of a tree stay in its planted-base cell in both eras. Bounds
   // are recomputed from the grown matrices below, including crown overhang.
   for(const {cell,items:local} of spatialCells(items,item=>item.anchor)){
    const mesh=cacheStaticTransform(new T.InstancedMesh(geometries[kind],material,local.length));
    mesh.name=(scope==='historic'?'Galleria':'Boulevard')+' trees · '+material.name;
    mesh.userData.spatialCell={cell,size:vegetationCellSize};
    mesh.castShadow=true;mesh.receiveShadow=true;groups[scope].add(mesh);batches.push({mesh,items:local});
   }
  }
  groups.historic.userData.treeCount=trees.filter(t=>t.scope==='historic').length;
  groups.shared.userData.treeCount=trees.filter(t=>t.scope==='shared').length;
  apply();
 }
 function setTreeGrowth(photo){
  const enabled=!!photo;if(enabled===grown)return;grown=enabled;
  if(built)apply();
 }
 return {tree,finish,setTreeGrowth,groups,trees};
}
