import assert from 'node:assert/strict';
import fs from 'node:fs';
import * as T from '../dist/vendor/three.module.min.js';
import {SCALE,heightAt} from '../dist/plan.mjs';
import {pioneerChicken} from '../dist/pioneer-chicken-plan.mjs';
import {liberaceHouse,liberaceSurfaceHeight,liberaceSolidHeight} from '../dist/liberace-house-plan.mjs';
import {backgroundBuildings} from '../dist/district-scenery.mjs';
import {flightSolidHeight} from '../dist/delorean-flight.mjs';
import {fleetHomes,createDriveState,advanceCar,carExitPoint} from '../dist/driving.mjs';
import {explorationCatalog,createExplorationObserver} from '../dist/exploration-catalog.mjs';
import {createExplorationProgress} from '../dist/exploration-progress.mjs';

// Follow the real scene and movement plans. This test exercises the access
// routes, pool exit, flight obstacle, and discovery gating that can otherwise
// fail when a new landmark replaces a decorative background block.
const eras=['brick','photo','modern'];
const [w,n,e,s]=liberaceHouse.lot;
const center=b=>[(b[0]+b[2])/2,(b[1]+b[3])/2];
const [px,pz]=center(pioneerChicken.bounds),[hx,hz]=center(liberaceHouse.bounds);
assert(hx<px&&hz>pz,'The house is southwest of Pioneer Chicken');
for(const b of backgroundBuildings){
 const [bw,bn,be,bs]=b.bounds;
 assert(be<=w||bw>=e||bs<=n||bn>=s,'No generic scenery building overlaps the residential lot');
}
const route=[[-298,683],[-307,730],[-340,742],[-393,748],[-395,817],[-394,900],[-394,914],[-470,914],[-470,847],[-475,841],[-475,813],[-395,813]];
function walk(points,era,startHeight=0){
 let height=startHeight;
 for(let j=1;j<points.length;j++){
  const a=points[j-1],b=points[j],steps=Math.ceil(Math.hypot(b[0]-a[0],b[1]-a[1])*SCALE/.10);
  for(let i=0;i<=steps;i++){
   const t=i/steps,x=a[0]+(b[0]-a[0])*t,z=a[1]+(b[1]-a[1])*t;
   const next=heightAt(x,z,height,0,era==='brick',era==='modern');
   assert(Number.isFinite(next),`${era}: walking route blocked at [${x.toFixed(2)}, ${z.toFixed(2)}]`);
   assert(Math.abs(next-height)<.34,'Pool entry and exit remain within the normal walking step');
   height=next;
  }
 }
 return height;
}
for(const era of eras){
 assert.equal(walk(route,era),0,era+' allows the complete Pioneer-to-pool garden loop');
 assert.equal(walk([[-440,915],[-440,897],[-440,866],[-440,897],[-440,915]],era),0,era+' allows a shallow pool visit and exit');
 for(const p of [center(liberaceHouse.main),center(liberaceHouse.wing)]){
  assert.equal(heightAt(...p,0,0,era==='brick',era==='modern'),null,'The visible house walls are solid');
  assert(flightSolidHeight(...p,era==='modern')>=liberaceHouse.wallTop,'Flight recognizes the roof above the house');
 }
 assert.equal(heightAt(-470,820,0,0,era==='brick',era==='modern'),0,'The open inside of the L is not a solid bounding box');
 assert.equal(flightSolidHeight(-440,875,era==='modern'),Math.max(0,liberaceSolidHeight(-440,875)??0),'The pool does not inherit an invisible tall building');
 const car=createDriveState({...fleetHomes[0],p:[-380,745],y:0,yaw:Math.PI});
 for(let frame=0;frame<1800&&car.z<906;frame++)advanceCar(car,{forward:car.speed<3,brake:car.speed>3.7},1/60,era==='brick',()=>false,false,era==='modern');
 assert(car.z>=906,era+' can drive from the front along the broad east garden approach');
 for(let frame=0;frame<90;frame++)advanceCar(car,{brake:true},1/60,era==='brick',()=>false,false,era==='modern');
 assert(carExitPoint(car,era==='brick',()=>false,false,era==='modern'),'The garden approach permits leaving the car');
 assert(Math.abs(car.y)<.12,'The driveway remains at ground height');
}
assert.equal(liberaceSurfaceHeight(-440,875,0),-.16,'The pool is shallow enough to leave without a swimming mechanic');

const discovery=liberaceHouse.discovery;
assert(explorationCatalog.eggs.some(egg=>egg.id===discovery.id),'The pool has one completion entry');
function fresh(){
 const progress=createExplorationProgress({catalog:explorationCatalog,storage:null});
 return {progress,observer:createExplorationObserver(progress)};
}
const state=era=>({era,gx:discovery.p[0],gz:discovery.p[1],height:discovery.height,
 yaw:Math.atan2(discovery.target[0]-discovery.p[0],discovery.p[1]-discovery.target[1])});
for(const era of eras){
 const {progress,observer}=fresh(),view=state(era);
 observer.sample({...view,yaw:view.yaw+Math.PI});
 observer.sample({...view,height:10});
 observer.sample({...view,gx:view.gx+100});
 observer.sample({...view,era:'wilderness'});
 assert(!progress.has('eggs',discovery.id),'A distant, wrong-floor, rearward, or 1880s view does not discover the pool');
 observer.sample(view);
 assert(progress.has('eggs',discovery.id),era+' discovers the pool from the actual deck');
 assert.equal(observer.sample(view),false,'A repeated view cannot add duplicate completion credit');
}

// Build the production scene with only browser canvas APIs stubbed. Geometry,
// era transitions, material batching, and pool construction remain real.
let canvasCount=0;
class Element{
 constructor(tag){this.tagName=tag.toUpperCase();this.children=[];this.dataset={};this.attributes={};this.textContent='';this.hidden=false;this.className='';}
 append(...children){this.children.push(...children)}
 replaceChildren(...children){this.children=[...children]}
 setAttribute(name,value){this.attributes[name]=value}
}
function makeCanvas(){
 const canvas=new Element('canvas');canvas.width=canvas.height=0;canvasCount++;
 const no=()=>{},gradient=()=>({addColorStop:no}),state={canvas,texts:[],createLinearGradient:gradient,createRadialGradient:gradient,
  createImageData:(width,height)=>({width,height,data:new Uint8ClampedArray(width*height*4)}),
  measureText:text=>({width:String(text).length*(parseFloat(String(state.font).match(/([\d.]+)px/)?.[1])||16)*.55,actualBoundingBoxAscent:73,actualBoundingBoxDescent:0}),
  fillText:(text,x,y)=>state.texts.push({text,x,y}),fillRect:no,clearRect:no};
 const context=new Proxy(state,{get:(o,k)=>k in o?o[k]:no,set:(o,k,v)=>(o[k]=v,true)});
 canvas.getContext=()=>context;return canvas;
}
globalThis.document={createElement:tag=>tag==='canvas'?makeCanvas():new Element(tag),createElementNS:()=>({addEventListener(){},removeEventListener(){}})};
const {buildMall}=await import('../dist/architecture.mjs');
const scene=new T.Group(),model=buildMall(scene);scene.updateMatrixWorld(true);
const shared=scene.getObjectByName('Shared neighborhood and parking');
assert(shared,'Landmark belongs to the era-managed shared neighborhood');
const parts=node=>node.material?(Array.isArray(node.material)?node.material:[node.material]):[];
const landmark=[];
shared.traverse(node=>{for(const material of parts(node))if(/^Liberace /i.test(material.name))landmark.push({node,material})});
assert(landmark.length>=4,'The house, pool, and distinctive details are in the actual scene');
for(const {node} of landmark)for(const value of node.geometry.attributes.position.array)assert(Number.isFinite(value),'Landmark geometry is finite');
for(const era of eras){
 model.setFinish(era!=='brick');model.setModern(era==='modern');
 assert(shared.visible,'House and pool remain in all three developed eras');
 assert(landmark.every(({node})=>node.parent===shared),'No landmark part is attached to the original mall or modern-only group');
}
// FrontSide triangles must actually face a visitor. A software image that
// renders both sides can hide reversed roof, window, or arch winding.
model.setModern(false);model.setSnow(false);scene.updateMatrixWorld(true);
const visible=[];shared.traverseVisible(node=>{if(node.isMesh)visible.push(node)});
function firstHit(p,y,direction){
 const origin=new T.Vector3((p[0]-150)*SCALE,y,(p[1]-195)*SCALE);
 const ray=new T.Raycaster(origin,new T.Vector3(...direction));
 return ray.intersectObjects(visible,false)[0];
}
const roofHit=firstHit([-461,786],20,[0,-1,0]);
assert(roofHit&&Math.abs(roofHit.point.y-liberaceSolidHeight(-461,786))<.04,'The front-sided hip roof is visible from above');
const [dw,dn,de]=liberaceHouse.dormers[0];
const dormerHit=firstHit([(dw+de)/2,dn+2],20,[0,-1,0]);
assert(dormerHit&&dormerHit.point.y>4.54,'The dormer roof is visible from above');
const poolHit=firstHit([-440,875],4,[0,-1,0]);
assert(poolHit&&Math.abs(poolHit.point.y-liberaceHouse.pool.waterHeight)<.005,'Water renders above the basin and below the deck');
for(const probe of [
 {p:[-400,785],y:1.9,d:[-1,0,0]},
 {p:[-522,820],y:1.9,d:[1,0,0]},
 {p:[-445,755],y:3.0,d:[0,0,1]}
]){
 const hit=firstHit(probe.p,probe.y,probe.d);
 assert(hit&&hit.object.material.name==='Liberace recessed shaded windows','Exterior window and entrance faces are visible from their approach');
}
const archHit=firstHit([-445,755],5.3,[0,0,1]);
assert(archHit&&archHit.object.material.name==='Liberace pale cream stucco','The raised entrance arch faces the street');
function resources(){
 const sets={geometries:new Set(),materials:new Set(),textures:new Set()};
 scene.traverse(node=>{if(node.geometry)sets.geometries.add(node.geometry);for(const material of parts(node)){sets.materials.add(material);for(const value of Object.values(material))if(value?.isTexture)sets.textures.add(value)}});
 return sets;
}
model.setFinish(true);model.setModern(false);const before=resources(),canvases=canvasCount;
for(let repeat=0;repeat<3;repeat++)for(const era of eras){model.setFinish(era!=='brick');model.setModern(era==='modern')}
model.setFinish(true);model.setModern(false);const after=resources();
for(const key of Object.keys(before))assert.deepEqual(after[key],before[key],key+' identities do not grow during time travel');
assert.equal(canvasCount,canvases,'Repeated visits allocate no new canvases');

// Optional mesh export feeds a CPU rasterizer for visual review on hosts that
// do not provide WebGL. These are the actual integrated, batched triangles.
if(process.argv[2]){
 const triangles=[],v=new T.Vector3(),pad=5;
 const inLot=([x,y,z])=>x>=(w-150-pad)*SCALE&&x<=(e-150+pad)*SCALE&&z>=(n-195-pad)*SCALE&&z<=(s-195+pad)*SCALE&&y>-1&&y<14;
 shared.traverseVisible(node=>{
  if(!node.isMesh||node.isInstancedMesh)return;
  const material=parts(node)[0];if(!material||material.opacity===0)return;
  const p=node.geometry.attributes.position,index=node.geometry.index,count=index?index.count:p.count;
  const color=material.color.clone().convertLinearToSRGB().toArray();
  for(let i=0;i<count;i+=3){
   const points=[];for(let j=0;j<3;j++)points.push(v.fromBufferAttribute(p,index?index.getX(i+j):i+j).applyMatrix4(node.matrixWorld).toArray());
   if(points.every(inLot))triangles.push({p:points,c:color,name:material.name,side:material.side});
  }
 });
 fs.writeFileSync(process.argv[2],JSON.stringify({lot:[w,n,e,s],scale:SCALE,triangles}));
 console.log('Exported '+triangles.length+' actual local scene triangles for CPU visual review.');
}
console.log('Liberace landmark passed: southwest placement, clear garden loop, shallow pool exit, solid L-shaped house, ordinary-car approach, flight footprint, era/facing-gated discovery, integrated geometry, and stable time-travel resources.');
