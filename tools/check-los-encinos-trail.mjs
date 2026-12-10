import assert from 'node:assert/strict';
import * as T from '../dist/vendor/three.module.min.js';
import {world} from '../dist/plan.mjs';
import {createVenturaTrail,losEncinosTrailLink} from '../dist/ventura-trail.mjs';
import {overlayDepth} from '../dist/render-depth.mjs';

const makeCanvas=()=>{
 const canvas={width:1,height:1},noop=()=>{};
 canvas.getContext=()=>new Proxy({canvas},{get:(o,k)=>k in o?o[k]:noop,set:(o,k,v)=>(o[k]=v,true)});
 return canvas;
};
const parent=new T.Group(),{trail}=createVenturaTrail(parent,makeCanvas);parent.updateMatrixWorld(true);
const position=trail.geometry.attributes.position,index=trail.geometry.index;
for(const [key,value] of Object.entries(overlayDepth))assert.equal(trail.material[key],value,'The existing overlay depth helper is applied to the original trail material');
assert.equal(trail.material.depthTest,true);assert.equal(trail.material.depthWrite,true);
for(let i=0;i<position.count;i++)assert(position.getY(i)>=.025&&position.getY(i)<=.04,'The trail has a small real separation from the wilderness grass');
for(let i=0;i<index.count;i+=3){
 const a=new T.Vector3().fromBufferAttribute(position,index.getX(i)),b=new T.Vector3().fromBufferAttribute(position,index.getX(i+1)),c=new T.Vector3().fromBufferAttribute(position,index.getX(i+2));
 assert(b.sub(a).cross(c.sub(a)).y>1e-7,'Every trail triangle faces upward and has positive area');
}
const [a,b]=losEncinosTrailLink.points.map(world),dx=b[0]-a[0],dz=b[1]-a[1],length=Math.hypot(dx,dz),right=[-dz/length,dx/length];
const ray=new T.Raycaster(),down=new T.Vector3(0,-1,0);let continuitySamples=0,junctionSamples=0;
function hits(x,z){ray.set(new T.Vector3(x,2,z),down);ray.near=0;ray.far=3;return ray.intersectObject(trail,false)}
// Sample the actual triangles from the old main trail through the entire
// branch. Irrational offsets avoid testing shared triangle boundaries.
for(let step=0;step<=100;step++)for(const offset of [-1.1,.013,1.1]){
 const t=(step+.117)/101,x=a[0]+dx*t+right[0]*offset,z=a[1]+dz*t+right[1]*offset;
 assert.equal(hits(x,z).length,1,'The connector is continuous and has no coplanar overlaps');continuitySamples++;
}
// The three-metre junction previously overlaid two full coplanar surfaces.
// Dense ground rays must now hit exactly one triangle on both sides of it.
for(let along=-.6;along<2;along+=.083)for(let across=-1.35;across<1.35;across+=.091){
 const x=a[0]+dx/length*(along+.007)+right[0]*(across+.013),z=a[1]+dz/length*(along+.007)+right[1]*(across+.013);
 assert.equal(hits(x,z).length,1,'The main trail and connector meet at a single continuous boundary');junctionSamples++;
}
console.log(JSON.stringify({check:'Los Encinos wilderness connector geometry',passed:true,triangles:index.count/3,continuitySamples,junctionSamples,materialCount:1,surfaceY:position.getY(0),overlayDepth},null,2));
