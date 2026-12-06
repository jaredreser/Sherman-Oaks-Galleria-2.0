// The retained Imperial tower must be the same actual facade in every built
// era, with an unobstructed studio entrance and a connected modern forecourt.
import assert from 'node:assert/strict';
import {createHash} from 'node:crypto';
import * as T from '../dist/vendor/three.module.min.js';
import {heightAt,world,SCALE} from '../dist/plan.mjs';
import {animationStudio,animationStudioStop,animationStudioDiscoveries} from '../dist/animation-studio-plan.mjs';
import {modernBuildings,modernShopSigns,modernStairs,modernSurfaces,modernInside,modernSiteObstacle} from '../dist/modern-galleria-plan.mjs';
import {baseFlightSolidHeight} from '../dist/delorean-flight.mjs';
const noop=()=>{},gradient=()=>({addColorStop:noop});
globalThis.document={createElement:()=>{
 const canvas={width:0,height:0};
 const state={canvas,createLinearGradient:gradient,createRadialGradient:gradient,
  createImageData:(w,h)=>({width:w,height:h,data:new Uint8ClampedArray(w*h*4)}),
  measureText:t=>({width:String(t).length*16,actualBoundingBoxAscent:73,actualBoundingBoxDescent:0})};
 const context=new Proxy(state,{get:(o,k)=>k in o?o[k]:noop,set:(o,k,v)=>(o[k]=v,true)});
 canvas.getContext=()=>context;return canvas;
},createElementNS:()=>({addEventListener(){},removeEventListener(){}})};
const {buildMall}=await import('../dist/architecture.mjs');
const scene=new T.Group(),mall=buildMall(scene),ray=new T.Raycaster(),v=new T.Vector3();
const visible=()=>{const list=[];scene.traverseVisible(n=>{if(n.isMesh)list.push(n)});return list};
const select=era=>{mall.setFinish(era!=='brick');mall.setModern(era==='modern');scene.updateMatrixWorld(true)};
const to3=(p,y)=>{const[x,z]=world(p);return new T.Vector3(x,y,z)};
const [west,north]=world([324,3]),[east,south]=world([445,98]);
function facadeSignature(){
 const records=[];
 for(const mesh of visible()){
  if(mesh.isInstancedMesh)continue;
  const geometry=mesh.geometry,p=geometry.attributes.position,idx=geometry.index,n=idx?.count??p.count;
  if(!geometry.boundingBox)geometry.computeBoundingBox();
  const box=geometry.boundingBox.clone().applyMatrix4(mesh.matrixWorld);
  if(box.max.x<west||box.min.x>east||box.max.z<north||box.min.z>south||box.max.y<5)continue;
  const material=Array.isArray(mesh.material)?mesh.material[0]:mesh.material;
  for(let i=0;i<n;i+=3){
   const points=[0,1,2].map(j=>new T.Vector3().fromBufferAttribute(p,idx?idx.getX(i+j):i+j).applyMatrix4(mesh.matrixWorld));
   const center=points[0].clone().add(points[1]).add(points[2]).multiplyScalar(1/3);
   if(center.y<5||center.x<west-.05||center.x>east+.05||center.z<north-.05||center.z>south+.05)continue;
   records.push([material.name,material.color?.getHex(),material.map?.uuid??'',...points.flatMap(point=>point.toArray().map(n=>n.toFixed(5)))].join('|'));
  }
 }
 records.sort();assert(records.length>500,'The actual classic tower facade must be present');
 return {triangles:records.length,hash:createHash('sha256').update(records.join('\n')).digest('hex')};
}
function floor(p,h,era){
 ray.set(to3(p,h+.08),new T.Vector3(0,-1,0));ray.near=.001;ray.far=.16;
 const found=ray.intersectObjects(visible(),false).find(hit=>Math.abs(hit.point.y-h)<.045);
 assert(found,era+' actual floor missing at '+p+' height '+h);
 // The motion resolver permits a 0.34 m step. Start above that band so the
 // next 0.15 m tread at an exact staircase boundary is not an overhead wall.
 ray.set(to3(p,h+.36),new T.Vector3(0,1,0));ray.near=.001;ray.far=1.64;
 const overhead=ray.intersectObjects(visible(),false).find(hit=>!hit.object.material?.transparent);
 assert(!overhead,era+' low overhead obstruction '+overhead?.object.material?.name+' at '+p);
}
let walkingSamples=0,floorSamples=0;
function walk(points,start,era,checkGeometry=true){
 let h=start;
 for(let segment=1;segment<points.length;segment++){
  const a=points[segment-1],b=points[segment],steps=Math.ceil(Math.hypot(b[0]-a[0],b[1]-a[1])*SCALE/.12);
  for(let i=0;i<=steps;i++){
   const p=a.map((n,j)=>n+(b[j]-n)*i/steps),next=heightAt(...p,h,0,era==='brick',era==='modern');
   assert(Number.isFinite(next),era+' studio approach blocked at '+p+' from '+h);
   assert(Math.abs(next-h)<=.34,era+' unsupported step');h=next;walkingSamples++;
   if(checkGeometry&&(i===0||i===steps||i%15===0)){floor(p,h,era);floorSamples++}
  }
 }
 return h;
}
assert(animationStudioStop.shared,'Studio bookmark must preserve the selected developed era');
for(const egg of Object.values(animationStudioDiscoveries))assert(egg.eras.includes('modern'),'Retained studio discovery must remain available in modern era');
assert(!modernBuildings.some(b=>b.id==='comerica'),'Shifted modern tower must not duplicate the retained Imperial tower');
assert(!modernShopSigns.some(s=>s.id==='comerica'),'Removed tower must not leave floating signs');
for(let x=325;x<=444;x+=9)for(let z=4;z<=97;z+=7){
 assert(!modernBuildings.some(b=>modernInside(x,z,b.poly)),'A rebuilt building overlaps the retained tower');
 assert(!modernSurfaces.some(s=>s.height>.1&&modernInside(x,z,s.poly)&&!(s.holes||[]).some(h=>modernInside(x,z,h))),'Raised plaza must not fill the retained studio');
}
const stairs=modernStairs.find(s=>s.id==='imperial-studio-steps');
assert(stairs&&stairs.steps===8&&stairs.low===0&&stairs.high===1.2,'Studio connection must have eight ordinary treads');
const entry=[459,105],approach=[entry,[446,105],[382,105],animationStudio.entrance,animationStudio.entry,[382,70],animationStudioDiscoveries.acme.p,[382,70],animationStudioDiscoveries.batman.p];
let baseline,roofBaseline;
for(const era of ['brick','photo','modern']){
 select(era);
 const signature=facadeSignature();baseline??=signature;assert.deepEqual(signature,baseline,era+' changed the original tower facade');
 const roof=[];
 for(const p of [[333,15],[434,15],[434,89],[360,85]]){
  ray.set(to3(p,80),new T.Vector3(0,-1,0));ray.near=.01;ray.far=40;
  const hit=ray.intersectObjects(visible(),false)[0];assert(hit,'Missing Imperial roof in '+era);
  roof.push([hit.point.y.toFixed(5),hit.object.material.name]);
  assert.equal(baseFlightSolidHeight(...p,era==='modern'),baseFlightSolidHeight(...p,false),'Flight clearance must retain original tower roof');
 }
 roofBaseline??=roof;assert.deepEqual(roof,roofBaseline,era+' changed the rendered Imperial roof');
 assert.equal(walk(approach,0,era),0);assert.equal(walk([...approach].reverse(),0,era),0);
 if(era==='modern'){
  const route=[[382,143],[382,129],[382,109],animationStudio.entrance,animationStudio.entry];
  assert.equal(walk(route,1.2,era),0);assert.equal(walk([...route].reverse(),0,era),1.2);
  for(const p of [[382,128],[382,120],[382,111]])assert(!modernSiteObstacle(...p,heightAt(...p,p[1]>127?1.2:p[1]>118?.6:.15,0,false,true)),'Actual new staircase remains clear');
 }
}
console.log(`Imperial preservation passed: ${baseline.triangles} identical tower triangles in 3 eras, shared roof clearance, ${walkingSamples} studio/stair route samples and ${floorSamples} actual-floor/headroom probes.`);
