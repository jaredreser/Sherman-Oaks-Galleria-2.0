// Measure the actual generated counter meshes, not a second copy of their
// dimensions. The Canvas stub only supplies the print texture; every vertex
// and transform below comes from the production Three.js counter generator.
import assert from 'node:assert/strict';
import * as T from '../dist/vendor/three.module.min.js';
import {foodCourtFace,world,RISE} from '../dist/plan.mjs';
import {createFoodCounterDetails} from '../dist/food-counter-details.mjs';

const noop=()=>{};
globalThis.document={createElement(tag){
 assert.equal(tag,'canvas');
 const canvas={width:0,height:0},state={canvas,
  createLinearGradient:()=>({addColorStop:noop}),
  createRadialGradient:()=>({addColorStop:noop}),
  measureText:text=>({width:String(text).length*10})};
 const ctx=new Proxy(state,{get:(o,k)=>k in o?o[k]:noop,set:(o,k,v)=>{o[k]=v;return true;}});
 canvas.getContext=()=>ctx;return canvas;
}};

const receipts=[];
for(const id of [353,355])assert.equal(foodCourtFace(id,'photo'),undefined,
 'Retired 1990s restaurants have no counter frontage: '+id);
for(const era of ['brick','photo'])for(const id of era==='brick'?[343,355]:[343]){
 const f=foodCourtFace(id,era),start=world(f.point(0)),end=world(f.point(1));
 const dx=(end[0]-start[0])/f.w,dz=(end[1]-start[1])/f.w;
 const along=p=>(p.x-start[0])*dx+(p.z-start[1])*dz;
 const windows=f.windows.map(([lo,hi])=>({lo:lo*f.w,hi:hi*f.w,meshes:0,vertices:0,clearance:Infinity}));
 const fixedFittings=[];
 const drawer=createFoodCounterDetails({
  at(p,y){const [x,z]=world(p);return new T.Vector3(x,y,z);},
  material(name,color,options){return new T.MeshBasicMaterial(options?.map?{color,map:options.map}:{color});},
  add(geometry,_material,position,rotation,scale){
   const center=along(position),bay=windows.find(b=>center>=b.lo-1e-5&&center<=b.hi+1e-5);
   assert(bay,'Every counter mesh belongs to a serving window');
   const matrix=new T.Matrix4().compose(position,rotation,scale),v=new T.Vector3();
   const positions=geometry.getAttribute('position');bay.meshes++;
   for(let i=0;i<positions.count;i++){
    v.fromBufferAttribute(positions,i).applyMatrix4(matrix);
    const u=along(v),clearance=Math.min(u-bay.lo,bay.hi-u);
    assert(clearance>=-1e-6,`${era} ${id} fitting crosses its counter edge by ${-clearance} m`);
    bay.vertices++;bay.clearance=Math.min(bay.clearance,clearance);
   }
   // Small free-standing drink equipment retains the same meshes and sizes
   // in both eras even when its placement changes with the counter width.
   if(id===343&&scale.x<=.60&&scale.y<=.65&&scale.z<=.65)
    fixedFittings.push([geometry.type,positions.count,scale.x,scale.y,scale.z]);
  }
 });
 assert(drawer(id,f.point,f.w,2*RISE,f.windows));
 for(const bay of windows){
  assert(bay.meshes>0&&bay.vertices>100,'Real counter geometry was measured');
  assert(bay.clearance>=.01,'Counter fittings have at least one centimetre of side clearance');
 }
 receipts.push({era,id,frontageMetres:f.w,windows:windows.map(b=>({
  widthMetres:b.hi-b.lo,meshes:b.meshes,vertices:b.vertices,minimumSideClearanceMetres:b.clearance
 })),fixedFittings});
}
const original=receipts.find(r=>r.id===343&&r.era==='brick');
const renovated=receipts.find(r=>r.id===343&&r.era==='photo');
assert.deepEqual(renovated.fixedFittings,original.fixedFittings,
 'The renovated Julius bay keeps the original equipment meshes and full-size scale');
console.log(JSON.stringify({counters:receipts.map(({fixedFittings,...r})=>r),
 unchangedJuliusFittings:original.fixedFittings.length},null,2));
