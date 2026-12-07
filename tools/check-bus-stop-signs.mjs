// Ray-test both printed faces of all eight actual bus-stop models. A pole
// penetrating the board is the nearest surface and fails these checks.
import assert from 'node:assert/strict';
import * as T from '../dist/vendor/three.module.min.js';
import {buildBusStops,busStops,busStopPoint} from '../dist/bus-stops.mjs';
import {world,SCALE} from '../dist/plan.mjs';

const previousDocument=globalThis.document;
const group=new T.Group(),up=new T.Vector3(0,1,0);
const at=(p,y)=>{const [x,z]=world(p);return new T.Vector3(x,y,z)};
const yaw=q=>new T.Quaternion().setFromAxisAngle(up,q);
const add=(g,m,p,q,s)=>{const mesh=new T.Mesh(g.clone(),m);mesh.position.copy(p);mesh.quaternion.copy(q);mesh.scale.copy(s);group.add(mesh)};
const box=(p,y,w,h,d,m,rot=0)=>add(new T.BoxGeometry(),m,at(p,y),yaw(rot),new T.Vector3(w,h,d));
const beam=(a,ay,b,by,r,m)=>{
 const start=at(a,ay),end=at(b,by),v=end.clone().sub(start);
 add(new T.CylinderGeometry(1,1,1,10),m,start.add(end).multiplyScalar(.5),new T.Quaternion().setFromUnitVectors(up,v.clone().normalize()),new T.Vector3(r,v.length(),r));
};
try{
 globalThis.document={createElement(tag){assert.equal(tag,'canvas');const canvas={width:0,height:0};canvas.getContext=()=>new Proxy({canvas},{get:(o,k)=>k in o?o[k]:()=>{},set:(o,k,v)=>(o[k]=v,true)});return canvas}};
 buildBusStops({material:(name,color,extra={})=>{const m=new T.MeshStandardMaterial({color,...extra});m.name=name;return m},box,beam,add,at,SCALE});
}finally{if(previousDocument===undefined)delete globalThis.document;else globalThis.document=previousDocument}
group.updateMatrixWorld(true);
let rays=0;const ray=new T.Raycaster();
for(const stop of busStops)for(const reverse of [false,true]){
 const normal=new T.Vector3(Math.sin(stop.yaw),0,Math.cos(stop.yaw)).multiplyScalar(reverse?-1:1);
 for(const offset of [-.15,0,.15])for(const y of [2.32,2.64,2.96]){
  const target=at(busStopPoint(stop,1.91+offset,reverse?-.163:-.077),y);
  ray.set(target.clone().addScaledVector(normal,3),normal.clone().negate());ray.near=.001;ray.far=3.05;
  const hit=ray.intersectObjects(group.children,false)[0];
  assert.equal(hit?.object.material.name,'RTD period-style bus stop sign',`${stop.id} ${reverse?'back':'front'} lettering is covered at ${offset},${y}`);rays++;
 }
}
console.log(JSON.stringify({status:'PASS',stops:busStops.length,printedFaces:busStops.length*2,unobstructedSignRays:rays}));
