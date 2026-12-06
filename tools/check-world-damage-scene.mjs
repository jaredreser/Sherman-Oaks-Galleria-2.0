// Integrate the actual enclosed/modern Galleria and lazy Christmas meshes.
// Canvas is stubbed only for procedural artwork; all production geometry,
// transforms, collision plans, material objects, and shader chunks are used.
import assert from 'node:assert/strict';
import * as T from '../dist/vendor/three.module.min.js';
class Element{
 constructor(tag){this.tagName=tag.toUpperCase();this.children=[];this.dataset={};this.attributes={};this.textContent='';this.hidden=false;this.className=''}
 append(...children){this.children.push(...children)}
 replaceChildren(...children){this.children=[...children]}
 setAttribute(name,value){this.attributes[name]=value}
}
function makeCanvas(){
 const canvas=new Element('canvas');canvas.width=canvas.height=0;
 const no=()=>{},gradient=()=>({addColorStop:no}),state={canvas,
  createLinearGradient:gradient,createRadialGradient:gradient,
  createImageData:(width,height)=>({width,height,data:new Uint8ClampedArray(width*height*4)}),
  measureText:text=>({width:String(text).length*(parseFloat(String(state.font).match(/([\d.]+)px/)?.[1])||16)*.55,actualBoundingBoxAscent:73,actualBoundingBoxDescent:0})
 };
 canvas.getContext=()=>new Proxy(state,{get:(o,k)=>k in o?o[k]:no,set:(o,k,v)=>(o[k]=v,true)});
 return canvas;
}
globalThis.document={createElement:tag=>tag==='canvas'?makeCanvas():new Element(tag),createElementNS:()=>({addEventListener(){},removeEventListener(){}})};
const [{buildMall},{worldDamage:damage,preservesDamageSupport,WORLD_DAMAGE_BOUNDS:damageBounds},{world,grid,heightAt,baseHeightAt}]=await Promise.all([
 import('../dist/architecture.mjs'),import('../dist/world-damage.mjs'),import('../dist/plan.mjs')
]);
const scene=new T.Group(),model=buildMall(scene),body={halfLength:6.55,halfWidth:1.65,height:3.9};
model.setFinish(false);model.setModern(false);damage.setEra('brick');damage.restoreCurrentEra();
damage.bindScene(scene);scene.updateMatrixWorld(true);
const visible=node=>{for(let p=node;p;p=p.parent)if(!p.visible)return false;return true};
function rayAcross(y){
 const a=world([-40,180]),b=world([120,180]);
 const ray=new T.Raycaster(new T.Vector3(a[0],y,a[1]),new T.Vector3(1,0,0),0,b[0]-a[0]);
 return ray.intersectObject(scene,true).filter(hit=>visible(hit.object));
}
const lowerHits=rayAcross(1.7),upperHits=rayAcross(7);
assert(lowerHits.length>0&&upperHits.length>0,'Probe the actual original Galleria west wall and interior, not a test box');
const baselineGeometry=new Set();scene.traverse(node=>{if(node.geometry)baselineGeometry.add(node.geometry)});
damage.carveSegment({x:-40,z:180,y:0,yaw:Math.PI/2},{x:120,z:180,y:0,yaw:Math.PI/2},body);
let openedWallPoints=0;
for(const hit of lowerHits){
 const [x,z]=grid([hit.point.x,hit.point.z]);
 assert(damage.clears(x,z,hit.point.y,0),'Every real surface at truck height is cut along the tunnel');
 if(baseHeightAt(x,z,0)===null){assert.equal(heightAt(x,z,0),0,'Real wall collision is removed with its visible fragment');openedWallPoints++}
}
assert(openedWallPoints>0,'At least one tested visible facade also had real collision before smashing');
assert(upperHits.every(hit=>!damage.clears(...grid([hit.point.x,hit.point.z]),hit.point.y,0)),'The actual upper facade stays above the opening');
const [floorX,floorZ]=world([-30,180]);
const floorRay=new T.Raycaster(new T.Vector3(floorX,1,floorZ),new T.Vector3(0,-1,0),0,2);
const floorHits=floorRay.intersectObject(scene,true).filter(hit=>visible(hit.object)&&hit.point.y<=.03);
assert(floorHits.length,'A real ground surface remains below the truck passage');

// Sweep the real transport slopes. The mask's earliest floor can be below a
// later point on the same incline, so simply retaining y <= floor is not
// sufficient. The fragment's real up-normal must preserve these road tops.
const {freewayRamps,rampSection}=await import('../dist/freeway-plan.mjs');
const {parkingDriveFloor}=await import('../dist/lower-plaza-plan.mjs');
const {sepulvedaParkingFloor}=await import('../dist/sepulveda-parking-plan.mjs');
const asphaltRamp=t=>{const s=rampSection(freewayRamps[0],.2+.4*t);return {x:s.x,z:s.z,y:s.height,yaw:0}};
const transportRoutes=[
 {name:'405 entrance grade',at:asphaltRamp,material:'weathered asphalt'},
 {name:'north garage concrete grade',at:t=>({x:5+75*t,z:-98.5,y:(10+75*t)/95*2.91,yaw:Math.PI/2}),material:'sidewalk concrete'},
 {name:'west basement asphalt grade',at:t=>({x:61,z:310+75*t,y:parkingDriveFloor(310+75*t,5.15),yaw:Math.PI}),material:'garage asphalt'},
 {name:'east basement asphalt grade',at:t=>({x:345+100*t,z:280,y:sepulvedaParkingFloor(345+100*t,5.15),yaw:Math.PI/2}),material:'garage asphalt'}
];
function hitMaterial(hit){return Array.isArray(hit.object.material)?hit.object.material[hit.face.materialIndex]:hit.object.material}
function pointRange(point){
 const [x,z]=grid([point.x,point.z]),{width,height}=damage.texture.image,[west,north,east,south]=damageBounds;
 const ix=Math.floor((x-west)/(east-west)*width),iz=Math.floor((z-north)/(south-north)*height),offset=(iz*width+ix)*4;
 const bytes=damage.texture.image.data,floor=(bytes[offset]*256+bytes[offset+1])/256-32,ceiling=(bytes[offset+2]*256+bytes[offset+3])/256-32;
 return {floor,ceiling,cut:ceiling>floor&&point.y>floor+.03&&point.y<=ceiling};
}
const rangeCutsPoint=point=>pointRange(point).cut;
function normalUp(hit){return hit.face.normal.clone().applyNormalMatrix(new T.Matrix3().getNormalMatrix(hit.object.matrixWorld)).y}
function fragmentCutsHit(hit){
 const range=pointRange(hit.point),support=preservesDamageSupport(hitMaterial(hit))&&normalUp(hit)>.65;
 const clipped=range.cut&&!(support&&hit.point.y<=range.floor+1.40);
 assert.equal(damage.surfaceRemoved(...grid([hit.point.x,hit.point.z]),hit.point.y,{support}),clipped,'Public surface query equals the actual shader range and support exception');
 return clipped;
}
let protectedSlopePoints=0,maxGradeRise=0;
const supportMismatches=[];
for(const route of transportRoutes){
 let last=route.at(0);
 for(let i=1;i<=16;i++){const next=route.at(i/16);damage.carveSegment(last,next,body);last=next}
 let probed=0;
 for(let i=1;i<64;i++){
  const p=route.at(i/64),[x,z]=world([p.x,p.z]);
  const ray=new T.Raycaster(new T.Vector3(x,p.y+.25,z),new T.Vector3(0,-1,0),0,.5);
  const hit=ray.intersectObject(scene,true).find(hit=>visible(hit.object)&&hitMaterial(hit).name===route.material&&normalUp(hit)>.65);
  assert(hit,'Actual '+route.name+' mesh exists at its physics elevation');
  assert(!fragmentCutsHit(hit),route.name+' remains visibly driveable after smashing');
  const base=baseHeightAt(p.x,p.z,p.y),walk=heightAt(p.x,p.z,p.y);
  if(Number.isFinite(base)&&Math.abs(walk-base)>.03)supportMismatches.push({route:route.name,x:p.x,z:p.z,base,walk});
  if(rangeCutsPoint(hit.point)){probed++;protectedSlopePoints++;maxGradeRise=Math.max(maxGradeRise,hit.point.y-pointRange(hit.point).floor)}
 }
 assert(probed>0,route.name+' tests the former invisible-road condition, not a harmless flat patch');
}
// The boulevard sits 11 cm below the adjacent sidewalk. Crossing it must not
// cut the entire upward sidewalk plane because that plane is above the mask.
damage.carveSegment({x:430,z:450,y:-.11,yaw:Math.PI/2},{x:470,z:450,y:-.11,yaw:Math.PI/2},body);
const curbPoint=world([455,450]);
const curbRay=new T.Raycaster(new T.Vector3(curbPoint[0],.2,curbPoint[1]),new T.Vector3(0,-1,0),0,.4);
const curb=curbRay.intersectObject(scene,true).find(hit=>visible(hit.object)&&hitMaterial(hit).name==='sidewalk concrete'&&normalUp(hit)>.65);
assert(curb&&rangeCutsPoint(curb.point),'Probe the actual sidewalk above the road-floor cut');
assert(!fragmentCutsHit(curb),'Adjacent ground remains visible');

// A support-material column and a slab underside must still disappear. The
// exception protects only the visible driving surface, not all concrete.
damage.carveSegment({x:-15,z:-144,y:0,yaw:Math.PI/2},{x:22,z:-144,y:0,yaw:Math.PI/2},body);
const colPoint=world([-15,-144]);
const colRay=new T.Raycaster(new T.Vector3(colPoint[0],1.5,colPoint[1]),new T.Vector3(1,0,0),0,37*.31);
const column=colRay.intersectObject(scene,true).find(hit=>visible(hit.object)&&hitMaterial(hit).name==='sidewalk concrete'&&Math.abs(normalUp(hit))<.1);
assert(column&&fragmentCutsHit(column),'Concrete column walls remain destructible');
damage.carveSegment({x:140,z:-120,y:0,yaw:Math.PI/2},{x:160,z:-120,y:0,yaw:Math.PI/2},body);
const slabPoint=world([150,-120]);
const slabRay=new T.Raycaster(new T.Vector3(slabPoint[0],1,slabPoint[1]),new T.Vector3(0,1,0),0,2);
const ceiling=slabRay.intersectObject(scene,true).find(hit=>visible(hit.object)&&hitMaterial(hit).name==='sidewalk concrete'&&normalUp(hit)<-.65);
assert(ceiling&&fragmentCutsHit(ceiling),'Downward concrete ceilings remain destructible');
const slabTopRay=new T.Raycaster(new T.Vector3(slabPoint[0],4,slabPoint[1]),new T.Vector3(0,-1,0),0,1.5);
const slabTop=slabTopRay.intersectObject(scene,true).find(hit=>visible(hit.object)&&hitMaterial(hit).name==='sidewalk concrete'&&normalUp(hit)>.65);
assert(slabTop&&fragmentCutsHit(slabTop),'The same overhead slab also loses its upward face, leaving a complete hole');
assert(maxGradeRise<=1.40,'The support allowance covers every real grade across the truck footprint');
assert.deepEqual(supportMismatches,[],'Walking support stays on the preserved actual grade (maximum rendered grade offset '+maxGradeRise.toFixed(3)+' m)');

let families=new Set(),compiled=0,instanced=0;
function verifyMaterials(){
 const materials=new Set();
 scene.traverse(node=>{
  if(!node.isMesh)return;
  if(node.isInstancedMesh)instanced++;
  const list=Array.isArray(node.material)?node.material:[node.material];
  for(const material of list)if(material&&!material.isShaderMaterial)materials.add(material);
  assert(node.customDepthMaterial&&node.customDistanceMaterial,'Every world mesh has matching shadow cuts');
  materials.add(node.customDepthMaterial);materials.add(node.customDistanceMaterial);
 });
 for(const material of materials){
  const family=material.isMeshDepthMaterial?'depth':material.isMeshDistanceMaterial?'distanceRGBA':
   material.isMeshStandardMaterial?'standard':material.isMeshBasicMaterial?'basic':
   material.isMeshLambertMaterial?'lambert':material.isMeshPhongMaterial?'phong':null;
  assert(family,'Production material family is known: '+material.type);families.add(family);
  const source=T.ShaderLib[family],shader={vertexShader:source.vertexShader,fragmentShader:source.fragmentShader,uniforms:{}};
  material.onBeforeCompile(shader,null);
  assert.equal(shader.uniforms.uGalleriaDamageMask?.value,damage.texture,'Production material uses the shared active-era mask');
  assert(shader.fragmentShader.includes('damageCeilingCode>damageFloorCode'));
  assert(shader.vertexShader.includes('instanceMatrix*galleriaDamagePosition'));compiled++;
  if(preservesDamageSupport(material)){
   assert(shader.vertexShader.includes('#define GALLERIA_DAMAGE_SUPPORT_SURFACE'));
   assert(shader.fragmentShader.includes('#define GALLERIA_DAMAGE_SUPPORT_SURFACE'));
  }
 }
}
verifyMaterials();
model.setModern(true);damage.setEra('modern');damage.bindScene(scene);verifyMaterials();
assert(!damage.clears(36,180,0),'The rebuilt site starts intact');
model.setModern(false);model.setFinish(true);damage.setEra('photo');model.setChristmas(true);damage.bindScene(scene);verifyMaterials();
assert(instanced>0,'Lazy holiday InstancedMeshes exercise their special position transform');
const resources=()=>{
 const result={geometries:new Set(),materials:new Set(),depth:new Set(),distance:new Set()};
 scene.traverse(node=>{if(node.geometry)result.geometries.add(node.geometry);if(node.isMesh){
  for(const material of Array.isArray(node.material)?node.material:[node.material])result.materials.add(material);
  result.depth.add(node.customDepthMaterial);result.distance.add(node.customDistanceMaterial);
 }});return result;
};
const warm=resources();
for(let i=0;i<4;i++)for(const era of ['brick','photo','modern']){
 damage.setEra(era);model.setFinish(era!=='brick');model.setModern(era==='modern');model.setChristmas(era==='brick');
 damage.bindScene(scene);damage.carveSegment({x:-40,z:180,y:0,yaw:Math.PI/2},{x:120,z:180,y:0,yaw:Math.PI/2},body);
}
const after=resources();
for(const key of Object.keys(warm))assert.deepEqual(after[key],warm[key],key+' remain stable after destruction and era travel');
damage.setEra('brick');assert(damage.clears(36,180,0),'Original holes survive later lazy construction and era round trips');

// The newly occupied northern and side parcels lie beyond the legacy mask.
// Probe real house mesh fragments there, including rectangular texture rows.
const {scatteredHouses,scatteredHousePoint}=await import('../dist/scattered-houses-plan.mjs');
let newHouseCuts=0;
for(const era of ['brick','photo','modern']){
 damage.setEra(era);model.setFinish(era!=='brick');model.setModern(era==='modern');model.setChristmas(false);scene.updateMatrixWorld(true);
 for(const id of ['scattered-house-0-11','scattered-house-23-0','scattered-house-24-15']){
  const house=scatteredHouses.find(h=>h.id===id);assert(house);
  const a=scatteredHousePoint(house,-house.width/2-2,0),b=scatteredHousePoint(house,house.width/2+2,0);
  const aw=world(a),bw=world(b),start=new T.Vector3(aw[0],1.7,aw[1]),finish=new T.Vector3(bw[0],1.7,bw[1]);
  const ray=new T.Raycaster(start,finish.clone().sub(start).normalize(),0,start.distanceTo(finish));
  const hits=ray.intersectObject(scene,true).filter(hit=>visible(hit.object)&&hitMaterial(hit).name.startsWith('Scattered homes'));
  assert(hits.length>=2,id+' has actual entry and exit wall fragments');
  assert(hits.some(hit=>!fragmentCutsHit(hit)),'The new house starts visibly intact');
  const yaw=Math.atan2(b[0]-a[0],-(b[1]-a[1]));
  damage.carveSegment({x:a[0],z:a[1],y:0,yaw},{x:b[0],z:b[1],y:0,yaw},body);
  for(const hit of hits){assert(fragmentCutsHit(hit),id+' fragment uses the extended GPU mask');newHouseCuts++}
  assert.equal(heightAt(...house.p,0,0,era==='brick',era==='modern'),0,'The visible house passage also opens walking collision');
 }
}
console.log('Full destruction scene passed: '+lowerHits.length+' real wall/interior intersections, '+openedWallPoints+' actual blocked facade points opened, '+upperHits.length+' upper surfaces preserved; '+protectedSlopePoints+' real freeway/garage/basement grade points (maximum '+maxGradeRise.toFixed(3)+' m above cut floor) and raised sidewalk retained while concrete columns and BOTH overhead slab faces cut; '+compiled+' production surface/depth/distance material bindings; '+newHouseCuts+' actual northern/western/eastern house fragments cut in all eras; lazy modern and instanced Christmas geometry; stable warmed resources.');
