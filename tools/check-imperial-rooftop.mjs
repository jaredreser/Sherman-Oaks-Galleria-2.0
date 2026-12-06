// Inspect the actual production scene as well as its height-aware roof plan.
import assert from 'node:assert/strict';
import * as T from '../dist/vendor/three.module.min.js';
import {SCALE,world,heightAt} from '../dist/plan.mjs';
import {imperialRooftop as roof,imperialRooftopStop,imperialGloveStop,
 imperialRooftopHeight,imperialRooftopBlocked,imperialRooftopSolidHeight,
 imperialRooftopCeiling,imperialRooftopSolidsAt} from '../dist/imperial-rooftop-plan.mjs';
const noop=()=>{},gradient=()=>({addColorStop:noop}),labels=[];
globalThis.document={createElement:()=>{
 const canvas={width:0,height:0},state={canvas,createLinearGradient:gradient,createRadialGradient:gradient,
  createImageData:(width,height)=>({width,height,data:new Uint8ClampedArray(width*height*4)}),
  measureText:t=>({width:String(t).length*16,actualBoundingBoxAscent:73,actualBoundingBoxDescent:0}),
  fillText:t=>labels.push(String(t))};
 const context=new Proxy(state,{get:(o,k)=>k in o?o[k]:noop,set:(o,k,v)=>(o[k]=v,true)});
 canvas.getContext=()=>context;return canvas;
},createElementNS:()=>({addEventListener(){},removeEventListener(){}})};
const {buildMall}=await import('../dist/architecture.mjs');
const scene=new T.Group(),model=buildMall(scene),ray=new T.Raycaster(),up=new T.Vector3(0,1,0),down=up.clone().negate();
const to3=(p,y)=>{const [x,z]=world(p);return new T.Vector3(x,y,z)};
const visible=()=>{const list=[];scene.traverseVisible(n=>{if(n.isMesh)list.push(n)});return list};
let meshes=[];
function cast(p,y,direction=down,far=5,{transparent=false}={}){
 ray.set(to3(p,y),direction);ray.near=.0001;ray.far=far;
 return ray.intersectObjects(meshes,false).filter(hit=>transparent||!hit.object.material?.transparent);
}
function view(p,y,target){
 const origin=to3(p,y),end=to3([target[0],target[2]],target[1]),d=end.clone().sub(origin);
 return cast(p,y,d.clone().normalize(),d.length()+.025)[0];
}
const center=b=>[(b[0]+b[2])/2,(b[1]+b[3])/2];
assert.equal(roof.height,16*3.10);assert(Math.abs(roof.slab.bottom-48.98)<1e-10);
assert.equal(roof.pad.clearRadius,8);assert(roof.pad.clearRadius>6.25+.9,'Airwolf has ample room around its full fuselage');
assert(roof.pad.lights.every(light=>Math.hypot(light.p[0]-roof.pad.center[0],light.p[1]-roof.pad.center[1])*SCALE-light.radius>roof.pad.clearRadius),'Every pad light is outside the clear landing disk');
assert(Math.hypot(roof.glove.p[0]-roof.pad.center[0],roof.glove.p[1]-roof.pad.center[1])*SCALE>roof.pad.clearRadius+roof.glove.width+5,'The display is safely away from the landing area');
assert(imperialRooftopStop.hidden&&imperialGloveStop.hidden&&imperialRooftopStop.shared&&imperialGloveStop.shared);
assert.equal(imperialRooftopSolidsAt(0,0),imperialRooftopSolidsAt(-100,-100),'Outside queries reuse an immutable empty list');
assert(Object.isFrozen(imperialRooftopSolidsAt(0,0)));

let padSamples=0,routeSamples=0;
for(const era of ['brick','photo','modern']){
 model.setFinish(era!=='brick');model.setModern(era==='modern');model.setSnow(false);scene.updateMatrixWorld(true);meshes=visible();
 const rooftop=meshes.filter(mesh=>/^Imperial rooftop /.test(mesh.material?.name));
 assert(rooftop.length>=12,'The actual rooftop scene is present in '+era);
 for(const mesh of rooftop){
  for(const value of mesh.geometry.attributes.position.array)assert(Number.isFinite(value));
  const b=new T.Box3().setFromObject(mesh),[w,n]=world([roof.bounds[0],roof.bounds[1]]),[e,s]=world([roof.bounds[2],roof.bounds[3]]);
  assert(b.min.y>=roof.height-.005&&b.max.y<=roof.glove.top+.005,'Roof additions stay above the roof and within their planned height');
  assert(b.min.x>=w-.005&&b.max.x<=e+.005&&b.min.z>=n-.005&&b.max.z<=s+.005,'Roof additions preserve the tower outline');
 }
 for(const [p,h] of [[[330,80],roof.height],[center(roof.service.bounds),roof.service.top]]){
  const hit=cast(p,54,down,6)[0];assert(hit&&Math.abs(hit.point.y-h)<.035,'The original deck or service block was changed');
 }
 for(let r=0;r<=roof.pad.clearRadius+.001;r+=.5)for(let i=0;i<48;i++){
  const a=i*Math.PI/24,p=[roof.pad.center[0]+Math.cos(a)*r/SCALE,roof.pad.center[1]+Math.sin(a)*r/SCALE];
  assert.equal(imperialRooftopHeight(...p,roof.height,{bodyHeight:3.75,margin:0}),roof.height,'Every point inside the clear landing disk must have uniform support');
  // The production pedestrian resolver reserves a body-width margin. Keep
  // its centre inside that boundary rather than sampling beyond the disk.
  if(r<roof.pad.clearRadius-.4)assert.equal(heightAt(...p,roof.height,0,era==='brick',era==='modern'),roof.height,'Production walking ignores the roof');
  const floor=cast(p,roof.height+1.64)[0];assert(floor&&Math.abs(floor.point.y-roof.height)<.045,'Visible helipad surface and support disagree');
  assert(!cast(p,roof.height+.10,up,4.1)[0],'The clear landing disk has a vertical obstruction');padSamples++;
 }
 for(let j=1;j<roof.approach.length;j++){
  const a=roof.approach[j-1],b=roof.approach[j],steps=Math.ceil(Math.hypot(b[0]-a[0],b[1]-a[1])*SCALE/.15);
  for(let i=0;i<=steps;i++){
   const p=a.map((n,k)=>n+(b[k]-n)*i/steps);
   assert.equal(heightAt(...p,roof.height,0,era==='brick',era==='modern'),roof.height,'The glove has no continuous walkable approach');
   assert(!cast(p,roof.height+.35,up,1.64)[0],'The approach has an unseen head obstruction');routeSamples++;
  }
 }
 for(const stop of [imperialRooftopStop,imperialGloveStop])assert.equal(heightAt(...stop.p,roof.height,0,era==='brick',era==='modern'),roof.height,'Hidden inspection bookmark must stand on the roof');
 for(const guard of roof.parapets){
  const p=center(guard.bounds);assert.equal(imperialRooftopHeight(...p,roof.height),null);
  assert.equal(imperialRooftopSolidHeight(...p),guard.top);
  assert(Math.abs(cast(p,54,down,5)[0].point.y-guard.top)<.015,'Guard geometry and flight collision disagree');
 }
 for(const s of [roof.service,roof.glove]){
  assert.equal(imperialRooftopHeight(...center(s.bounds),roof.height),null);
  assert.equal(imperialRooftopSolidHeight(...center(s.bounds)),s.top);
 }
 const figure=view(roof.discovery.p,roof.height+1.52,[roof.glove.p[0]-.03/SCALE,roof.height+1.52,roof.glove.p[1]]);
 assert(figure&&/white glove|silver sequins|pearl highlights/.test(figure.object.material?.name),'The five-finger glove must face the visitor, outside its backing and glass');
 for(const [point,y] of [[roof.glove.plaquePoint,roof.glove.plaqueY],[[roof.glove.p[0]+.128/SCALE,roof.glove.p[1]],roof.height+2.535]]){
  const hit=view(roof.discovery.p,roof.height+1.64,[point[0],y,point[1]]);
  assert(hit&&hit.object.material.name==='Imperial rooftop hidden glove captions','The display plaque is hidden or faces backward');
 }
 assert(!meshes.some(mesh=>/Hayvenhurst memorabilia white glove/.test(mesh.material?.name)),'The glove must move instead of duplicating');
}
// Roof queries must never turn their x/z footprint into a ground-level wall.
for(let x=roof.bounds[0];x<=roof.bounds[2];x+=4)for(let z=roof.bounds[1];z<=roof.bounds[3];z+=4){
 assert.equal(imperialRooftopHeight(x,z,0),undefined);
 assert(!imperialRooftopBlocked(x,z,0,3.75,.3));
}
assert.equal(imperialRooftopCeiling(...roof.pad.center,roof.height),Infinity);
assert.equal(imperialRooftopCeiling(...roof.pad.center,47),roof.slab.bottom);
assert.equal(imperialRooftopHeight(...roof.pad.center,roof.height+1),null,'Walking cannot snap down from arbitrary altitude');
for(const name of ['MICHAEL JACKSON','THE WHITE GLOVE','Sequined stage-style tribute','MUSIC & MOVEMENT'])assert(labels.includes(name));
const rooftop=meshes.filter(mesh=>/^Imperial rooftop /.test(mesh.material?.name));
const triangles=rooftop.reduce((n,mesh)=>n+(mesh.geometry.index?.count??mesh.geometry.attributes.position.count)/3,0);
assert(triangles<5000,'A small rooftop needs modest geometry');
assert.equal(new Set(rooftop.map(mesh=>mesh.material.map).filter(Boolean)).size,1,'One small atlas supplies the rooftop captions');
console.log(`Imperial rooftop passed: ${padSamples} actual clear-pad samples in three eras, ${routeSamples} walking-route samples, original roof/service retained, bounded height-aware guards and display, readable outward-facing glove/plaque, no ground phantom collisions, ${triangles} added triangles.`);
