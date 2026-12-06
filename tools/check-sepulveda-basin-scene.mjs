import assert from 'node:assert/strict';
import * as T from '../dist/vendor/three.module.min.js';
import {world,SCALE,heightAt} from '../dist/plan.mjs';
import {basinDam,basinDamSurfaceAt,basinBridges,basinStructures,basinParkSolids,
 basinHeightAt,basinSolidHeight,basinInsideRect,basinDamCeiling,basinLakes,basinTrails,futureAirportParcel} from '../dist/sepulveda-basin-plan.mjs';
import {distantBuildings} from '../dist/distant-neighborhood.mjs';

// Construct the real integrated scene. GPU appearance is reviewed separately;
// this adapter records geometry without allocating browser canvas pixels.
const noop=()=>{},gradient=()=>({addColorStop:noop});
function canvas(){
 const c={width:0,height:0},state={canvas:c,createLinearGradient:gradient,createRadialGradient:gradient,
  createImageData:(w,h)=>({width:w,height:h,data:new Uint8ClampedArray(w*h*4)}),
  measureText:text=>({width:String(text).length*(parseFloat(String(state.font).match(/([\d.]+)px/)?.[1])||16)*.55,actualBoundingBoxAscent:73,actualBoundingBoxDescent:0})};
 const context=new Proxy(state,{get:(o,k)=>k in o?o[k]:noop,set:(o,k,v)=>(o[k]=v,true)});c.getContext=()=>context;return c;
}
class Element{
 constructor(tag){this.tagName=tag.toUpperCase();this.children=[];this.dataset={};this.attributes={};this.textContent='';this.hidden=false;this.className=''}
 append(...c){this.children.push(...c)}replaceChildren(...c){this.children=[...c]}setAttribute(k,v){this.attributes[k]=v}
}
globalThis.document={createElement:tag=>tag==='canvas'?canvas():new Element(tag),createElementNS:()=>({addEventListener(){},removeEventListener(){}})};
const {buildMall}=await import('../dist/architecture.mjs');
const scene=new T.Scene(),model=buildMall(scene);scene.updateMatrixWorld(true);
const shared=scene.getObjectByName('Shared neighborhood and parking');assert(shared);
const basin=[];shared.traverse(node=>{if(node.isMesh&&node.material?.name.startsWith('Sepulveda Basin '))basin.push(node)});
assert(basin.length>15,'The basin is built into the shared exterior');
const at=(p,y)=>{const [x,z]=world(p);return new T.Vector3(x,y,z)};
const ray=new T.Raycaster(),down=new T.Vector3(0,-1,0);
function cast(p,y=40,direction=down,far=90,objects=basin){ray.set(at(p,y),direction);ray.near=0;ray.far=far;return ray.intersectObjects(objects,false)}
const surface=basin.filter(node=>/dam (?:earth embankment|concrete|weathered concrete)$|road asphalt$/.test(node.material.name));
let damSamples=0,maxSurfaceError=0;
function checkSurface(p){
 if(basinStructures.some(s=>basinInsideRect(...p,s.bounds,2)))return;
 const expected=basinDamSurfaceAt(...p),hit=cast(p,40,down,90,surface)[0];
 assert(Number.isFinite(expected)&&hit,'Missing actual dam surface at '+p);
 const error=Math.abs(hit.point.y-expected);maxSurfaceError=Math.max(maxSurfaceError,error);
 assert(error<.06,'Dam geometry disagrees with support at '+p+': '+hit.point.y+' / '+expected);damSamples++;
}
const [dw,dn,de,ds]=basinDam.bounds,crestZ=basinDam.westCrest[1];
for(let x=dw+5;x<basinDam.eastLaunch.startX;x+=19)checkSurface([x,crestZ]);
for(let x=dw+9;x<de-7;x+=47)for(let z=dn+7;z<ds-4;z+=31){
 const o=basinDam.outlet.center;
 if(Math.abs(x-o[0])<83&&z>o[1]-43)continue;
 checkSurface([x,z]);
}
for(const L of basinDam.launches){
 const p=(t,side=0)=>L.axis==='x'?[L.startX+(L.lipX-L.startX)*t,L.centerZ+side*L.halfWidth]:[L.centerX+side*L.halfWidth,L.startZ+(L.lipZ-L.startZ)*t];
 for(const side of [-.8,0,.8])for(const t of [.01,.2,.4,.6,.8,.99])checkSurface(p(t,side));
 if(L.boost){
  assert.equal(L.height,basinDam.height,'The boost is painted on the original level crest');
  assert.equal(L.lipX,basinDam.crest[2],'The boost stops at the existing crest edge');
  continue;
 }
 const outside=L.axis==='x'?[L.lipX+5,L.centerZ]:[L.centerX,L.lipZ-5],direction=L.axis==='x'?new T.Vector3(-1,0,0):new T.Vector3(0,0,1);
 const hit=cast(outside,L.height-.18,direction,5,surface)[0];
 assert(hit&&Math.abs((L.axis==='x'?hit.point.x:hit.point.z)-(L.axis==='x'?world(p(1))[0]:world(p(1))[1]))<.02,L.id+' launch face is visible beyond its open lip');
}
let removedRampSamples=0;
for(const x of [-235,-190,-160,-130,-100,-60,-48])for(const z of [-225,-210,-195]){
 const hit=cast([x,z],10,new T.Vector3(0,1,0),20,surface)[0];
 assert(!hit,'No part of the removed east ramp remains above the freeway or forecourt at '+[x,z]);
 assert.equal(basinDamCeiling(x,z),Infinity,'Removed ramp has no invisible ceiling');removedRampSamples++;
}
assert(!basinStructures.some(s=>s.id.startsWith('east-launch')),'The former east-ramp piers and beams are removed');
assert(basinLakes[0].outline.every(p=>p[0]<-1060),'All Lake Balboa water remains west of Hayvenhurst');
assert(basinDam.bounds[0]>-1060,'The complete dam approach remains east of Hayvenhurst');
let trailSamples=0;
for(const trail of basinTrails)for(let i=1;i<trail.points.length;i++){
 const a=trail.points[i-1],b=trail.points[i],steps=Math.ceil(Math.hypot(b[0]-a[0],b[1]-a[1])/2);
 for(let j=0;j<=steps;j++){
  const p=a.map((q,k)=>q+(b[k]-q)*j/steps),h=heightAt(...p,trail.height??0,0,true,false);
  assert(Number.isFinite(h),'Recreation trail remains walkable across the creek: '+trail.id+' at '+p);trailSamples++;
 }
}

const bridge=basinBridges.find(b=>b.id==='river-access-bridge'),bx=(bridge.bounds[0]+bridge.bounds[2])/2;
let bridgeSamples=0;
for(let z=bridge.bounds[1]+3;z<bridge.bounds[3]-3;z+=5){
 const hit=cast([bx,z],3)[0];assert(hit&&hit.point.y>=0&&hit.point.y<.07,'River access bridge has a visible pavement gap');
 assert.equal(basinHeightAt(bx,z,0),0,'River bridge must preserve ground walking elevation');bridgeSamples++;
}
for(const s of basinStructures){
 const p=[(s.bounds[0]+s.bounds[2])/2,(s.bounds[1]+s.bounds[3])/2];
 const beam=s.id.startsWith('east-launch-beam'),hit=beam?cast(p,s.base-1,new T.Vector3(0,1,0),2)[0]:cast(p)[0];
 assert(hit&&Math.abs(hit.point.y-(beam?s.base:s.height))<.055,'Visible dam structure disagrees with plan: '+s.id);
 assert(basinSolidHeight(...p)>=s.height-.035,'Aircraft solid height is below '+s.id);
}
for(const s of basinParkSolids){
 const p=[(s.bounds[0]+s.bounds[2])/2,(s.bounds[1]+s.bounds[3])/2],hit=cast(p)[0];
 assert(hit&&basinSolidHeight(...p)>=hit.point.y-.04,'Park furniture lacks matching flight collision: '+s.id);
 if(s.id==='picnic-shelter-roof')assert.notEqual(basinHeightAt(...p,0),null,'The picnic shelter must retain pedestrian headroom');
}

// Recreation vertices stay outside the relocated airport. Background
// buildings also remain wholly outside it; the northern horizon is tested by
// triangle/rectangle separation in check-retrowave-environment.mjs.
const overlap=(a,b)=>a[0]<b[2]&&a[2]>b[0]&&a[1]<b[3]&&a[3]>b[1];
for(const b of distantBuildings)assert(!overlap(b.bounds,futureAirportParcel),'Background building occupies the reserved airport parcel');
const v=new T.Vector3();
for(const mesh of basin){
 const a=mesh.geometry.attributes.position;
 for(let i=0;i<a.count;i++){
  v.fromBufferAttribute(a,i).applyMatrix4(mesh.matrixWorld);
  assert(!basinInsideRect(v.x/SCALE+150,v.z/SCALE+195,futureAirportParcel),'New basin scenery entered the reserved airport parcel');
 }
}
const original=new Set(basin);
for(const era of ['brick','photo','modern','photo']){
 model.setFinish(era!=='brick');model.setModern(era==='modern');
 const visible=new Set();scene.traverseVisible(node=>{if(node.isMesh&&node.material?.name.startsWith('Sepulveda Basin '))visible.add(node)});
 assert.equal(visible.size,original.size,era+' must preserve the shared basin');for(const m of original)assert(visible.has(m));
}
const lawn=basin.find(node=>node.material.name==='Sepulveda Basin recreation grass').material;
const water=basin.find(node=>node.material.name==='Sepulveda Basin Lake Balboa water').material;
const lawnColor=lawn.color.getHex(),waterColor=water.color.getHex();
model.setSnow(true);assert.notEqual(lawn.color.getHex(),lawnColor);assert.equal(water.color.getHex(),waterColor);
model.setSnow(false);assert.equal(lawn.color.getHex(),lawnColor);
const triangles=basin.reduce((sum,m)=>sum+(m.geometry.index?.count??m.geometry.attributes.position.count)/3,0);
assert(triangles<60000,'The compact static landscape exceeds its triangle budget');
console.log(`Sepulveda Basin scene passed: ${damSamples} actual dam rays, maximum support deviation ${maxSurfaceError.toFixed(4)} m, ${bridgeSamples} river-bridge rays, ${removedRampSamples} clear former-ramp rays, ${trailSamples} trail walking samples, shared eras, park solids, clear future airport and ${triangles} static triangles.`);
