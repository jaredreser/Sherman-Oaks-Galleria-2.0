// Keep the visible green/gray seams honest and verify that actual complete
// vehicles can back and steer away from every world edge after contact.
import assert from 'node:assert/strict';
import * as T from '../dist/vendor/three.module.min.js';
import {SCALE,world,heightAt} from '../dist/plan.mjs';
import {regionalBounds,regionalTerrainBounds,pointNearRiver} from '../dist/regional-roads-plan.mjs';
import {createDriveState,advanceCar,carBody,fleetHomes} from '../dist/driving.mjs';
import {worldDamage} from '../dist/world-damage.mjs';

const [west,north,east,south]=regionalBounds,clear=()=>false,dt=1/60;
assert.strictEqual(regionalTerrainBounds,regionalBounds,'Every green/gray seam uses the existing movement boundary');
const truckHome=fleetHomes.find(h=>h.id==='optimus-prime');
assert(truckHome?.body?.halfLength>6&&truckHome.body.height>3.5,'Exercise a genuinely long and tall truck');
// Keep the truck geometry and handling, with its destruction power disabled.
const homes=[fleetHomes[0],{...truckHome,id:'periphery-truck',profile:'periphery-truck',power:null}];
const edges=[
 {name:'west',p:[west+80,-2200],yaw:-Math.PI/2,distance:c=>c.x-west,axis:'x'},
 {name:'east',p:[east-80,-1080],yaw:Math.PI/2,distance:c=>east-c.x,axis:'x'},
 {name:'north',p:[0,north+80],yaw:0,distance:c=>c.z-north,axis:'z'},
 {name:'south',p:[-1200,south-80],yaw:Math.PI,distance:c=>south-c.z,axis:'z'}
];
function extents(car){
 const b=carBody(car),s=Math.abs(Math.sin(car.yaw)),c=Math.abs(Math.cos(car.yaw));
 return {x:(s*b.halfLength+c*b.halfWidth)/SCALE,z:(c*b.halfLength+s*b.halfWidth)/SCALE};
}
function inside(car){
 const r=extents(car);
 return car.x-r.x>=west-.00001&&car.x+r.x<=east+.00001&&car.z-r.z>=north-.00001&&car.z+r.z<=south+.00001;
}
let frames=0,contacts=0,straightEscapes=0,steeringEscapes=0,minStraight=Infinity,minSteered=Infinity;
for(const era of ['brick','photo','modern']){
 worldDamage.setEra(era);
 const move=(car,controls)=>{
  advanceCar(car,controls,dt,era==='brick',clear,false,era==='modern');frames++;
  assert(inside(car),'The full body crossed the '+era+' movement boundary');
  assert([car.x,car.z,car.y,car.yaw].every(Number.isFinite),'A contact created an invalid vehicle pose');
 };
 for(const home of homes)for(const edge of edges)for(const angle of [0,-.55,.55]){
  const label=[era,home.profile,edge.name,angle].join(' / ');
  const car=createDriveState({...home,p:edge.p,yaw:edge.yaw+angle,y:0});car.speed=12;
  let approach=0;
  for(;approach<240;approach++){move(car,{forward:true});if(car.speed===0)break}
  assert(approach>10&&approach<240,'A real open approach must reach the edge: '+label);
  const gap=edge.distance(car)-extents(car)[edge.axis];
  assert(gap>=-.00001&&gap<.65,'The stop must be at the visible boundary, not an interior grass obstacle: '+label);
  const contact={...car};contacts++;
  for(let i=0;i<180;i++)move(car,{reverse:true});
  const straight=Math.hypot(car.x-contact.x,car.z-contact.z)*SCALE;
  assert(straight>7&&car.speed<0,'Backing straight must leave the boundary: '+label);
  minStraight=Math.min(minStraight,straight);straightEscapes++;
  for(const turn of ['left','right']){
   const steered={...contact};
   for(let i=0;i<90;i++)move(steered,{reverse:true,[turn]:true});
   const distance=Math.hypot(steered.x-contact.x,steered.z-contact.z)*SCALE;
   assert(distance>2&&Math.abs(steered.yaw-contact.yaw)>.25&&steered.speed<0,
    'Backing with '+turn+' steering must escape the boundary: '+label);
   minSteered=Math.min(minSteered,distance);steeringEscapes++;
  }
 }
}

// Replay the real developed scene. The canvas adapter only supplies sign art;
// the ground, structures, palms and their era visibility are production meshes.
const no=()=>{},gradient=()=>({addColorStop:no});
globalThis.document={createElement:()=>{
 const canvas={width:0,height:0},state={canvas,createLinearGradient:gradient,createRadialGradient:gradient,
  createImageData:(w,h)=>({width:w,height:h,data:new Uint8ClampedArray(w*h*4)}),
  measureText:t=>({width:String(t).length*16,actualBoundingBoxAscent:73,actualBoundingBoxDescent:0})};
 canvas.getContext=()=>new Proxy(state,{get:(o,k)=>k in o?o[k]:no,set:(o,k,v)=>(o[k]=v,true)});return canvas;
},createElementNS:()=>({addEventListener(){},removeEventListener(){}})};
const {buildMall}=await import('../dist/architecture.mjs');
const scene=new T.Group(),model=buildMall(scene),ray=new T.Raycaster(),down=new T.Vector3(0,-1,0);
let seamRays=0,groundSamples=0,visibleStops=0,riverStops=0;
for(const era of ['brick','photo','modern']){
 worldDamage.setEra(era);model.setModern(era==='modern');model.setFinish(era!=='brick');scene.updateMatrixWorld(true);
 const meshes=[];scene.traverseVisible(m=>{if(m.isMesh)meshes.push(m)});
 const surfaceAt=(p,high=1)=>{
  const [x,z]=world(p);ray.set(new T.Vector3(x,high,z),down);ray.near=0;ray.far=high+3;
  return ray.intersectObjects(meshes,false)[0];
 };
 const seams=[];
 for(const z of [-2300,-1400,1000])for(const x of [west-2,west+2])seams.push([[x,z],x>west]);
 for(const x of [-1400,-800,700])for(const z of [south-2,south+2])seams.push([[x,z],z<south]);
 for(const z of [-1490,-1050,-480])for(const x of [east-2,east+2])seams.push([[x,z],x<east]);
 for(const x of [-1400,0,700])for(const z of [north-2,north+2])seams.push([[x,z],z>north]);
 for(const [p,playable] of seams){
  const hit=surfaceAt(p);assert(hit,'Missing '+era+' perimeter ground at '+p);
  assert(Math.abs(hit.point.y+.19)<.025,'The perimeter ground must remain continuous');
  if(playable)assert.equal(hit.object.material.name,'planted strips','Visible green must meet the movement edge');
  else assert.equal(hit.object.name,'Distant roof caps and terrain','Gray must start immediately outside the movement edge');
  assert.equal(heightAt(...p,0,0,era==='brick',era==='modern')!==null,playable,'Walking and visible edge disagree');
  seamRays++;
 }
 // Scan four inset bands. Any blocked point inside the boundary must belong
 // to the actual river or to nearby visible geometry. Small margins include
 // the conservative body bounds around the shorter modern showroom cars.
 const points=[];
 for(const inset of [10,20,40,70]){
  for(let z=north+100;z<south-100;z+=20)points.push([west+inset,z],[east-inset,z]);
  for(let x=west+100;x<east-100;x+=20)points.push([x,north+inset],[x,south-inset]);
 }
 for(const p of points){
  groundSamples++;
  if(heightAt(...p,0,0,era==='brick',era==='modern')!==null)continue;
  if(pointNearRiver(...p)){riverStops++;continue}
  const offsets=[[0,0],[.55/SCALE,0],[-.55/SCALE,0],[0,.55/SCALE],[0,-.55/SCALE]];
  assert(offsets.some(([dx,dz])=>(surfaceAt([p[0]+dx,p[1]+dz],60)?.point.y??-Infinity)>.15),
   'An unexplained invisible perimeter collider remains at '+era+' / '+p);
  visibleStops++;
 }
}
console.log(`Regional periphery passed: ${contacts} full-body boundary approaches, ${straightEscapes} straight escapes (minimum ${minStraight.toFixed(2)} m), ${steeringEscapes} left/right steering escapes (minimum ${minSteered.toFixed(2)} m), ${frames} controller frames, ${seamRays} actual green/gray seam rays, and ${groundSamples} perimeter samples with ${visibleStops} visible-object stops and ${riverStops} river stops across all three eras. Existing map bounds and driving rules are unchanged.`);
