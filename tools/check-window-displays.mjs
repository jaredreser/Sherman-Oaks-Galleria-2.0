import assert from 'node:assert/strict';
// Verify actual storefront scale, pane bounds and clear door routes.
// Usage: node tools/check-window-displays.mjs [OUTPUT_RECEIPT]
import {writeFile,readFile,mkdir} from 'node:fs/promises';
import {resolve,dirname} from 'node:path';
import {createHash} from 'node:crypto';
import * as T from '../dist/vendor/three.module.min.js';
import {blocksForEra,shopFace,isArcadeBlock,world,SCALE,RISE} from '../dist/plan.mjs';
import {stockFor} from '../dist/store-stock.mjs';
import {createFavoriteDisplays} from '../dist/store-windows.mjs';
import {createWindowMerchandise} from '../dist/window-merchandise.mjs';

const noop=()=>{};
globalThis.document={createElement:tag=>{
 assert.equal(tag,'canvas');const canvas={width:0,height:0},state={canvas,
  createLinearGradient:()=>({addColorStop:noop}),createRadialGradient:()=>({addColorStop:noop}),
  createImageData:(w,h)=>({width:w,height:h,data:new Uint8ClampedArray(w*h*4)}),
  measureText:text=>({width:String(text).length*7,actualBoundingBoxAscent:73,actualBoundingBoxDescent:0})};
 canvas.getContext=()=>new Proxy(state,{get:(o,k)=>k in o?o[k]:noop,set:(o,k,v)=>(o[k]=v,true)});return canvas;
}};
const at=(p,y)=>{const [x,z]=world(p);return new T.Vector3(x,y,z)},up=new T.Vector3(0,1,0);
let active;
const add=(geometry,material,p=new T.Vector3(),q=new T.Quaternion(),scale=new T.Vector3(1,1,1))=>{
 const mesh=new T.Mesh(geometry,material);mesh.position.copy(p);mesh.quaternion.copy(q);mesh.scale.copy(scale);active.add(mesh);return mesh;
};
const box=(p,y,w,h,d,material,yaw=0)=>add(new T.BoxGeometry(w,h,d),material,at(p,y),new T.Quaternion().setFromAxisAngle(up,yaw));
const panel=(a,b,y,h,d,material)=>box([(a[0]+b[0])/2,(a[1]+b[1])/2],y,Math.hypot(b[0]-a[0],b[1]-a[1])*SCALE,h,d,material,-Math.atan2(b[1]-a[1],b[0]-a[0]));
const material=(name,color,options={})=>{const m=new T.MeshStandardMaterial({color,...options});m.name=name;return m};
const displays=createFavoriteDisplays({add,at,box,panel,material,sign(){},shape(){},mountedLettering(){},
 cylinder:(p,y,r,h,m)=>add(new T.CylinderGeometry(r,r,h,32),m,at(p,y))});
const genericRoot=new T.Group(),wood=material('wood',0x89442e),black=material('black',0x242d29),cream=material('cream',0xf2e8d8),brass=material('brass',0xcb9e56),trim=material('trim',0xc8bfa7);
const goods=[0xc88859,0x6a9391,0xccad7d,0xb35b54,0xeee0bd,0x809073,0x687c8e].map((c,i)=>material('goods'+i,c));
const generic=createWindowMerchandise({scene:genericRoot,at,wood,black,cream,brass,trim,goods});
const cases=[],doorFaces=[],groups={},sourceFiles=['store-windows.mjs','window-artwork.mjs','window-ad-data.mjs','window-cover-data.mjs','window-merchandise.mjs','window-display-fit.mjs','toy-window-figures.mjs','plan.mjs','stock-toys.mjs'];
const hash=bytes=>createHash('sha256').update(bytes).digest('hex');
const hashes=Object.fromEntries(await Promise.all(sourceFiles.map(async file=>[file,hash(await readFile(new URL('../dist/'+file,import.meta.url)))])));
let vertices=0,parts=0;
function checkCase(group,face,point,length,spans,base,label){
 group.updateMatrixWorld(true);
 const origin=at(point(0,0),base),tangent=at(point(1,0),base).sub(origin).normalize(),normal=at(point(0,1),base).sub(origin).normalize();
 const all=new T.Box3(),perPane=Array.from({length:spans},()=>new T.Box3());
 group.traverse(mesh=>{
  if(!mesh.isMesh)return;
  const p=mesh.geometry.getAttribute('position'),matrix=new T.Matrix4(),v=new T.Vector3(),bounds=new T.Box3();
  for(let instance=0;instance<(mesh.isInstancedMesh?mesh.count:1);instance++){
   if(mesh.isInstancedMesh){mesh.getMatrixAt(instance,matrix);matrix.premultiply(mesh.matrixWorld)}else matrix.copy(mesh.matrixWorld);
   bounds.makeEmpty();
   for(let i=0;i<p.count;i++){
    v.fromBufferAttribute(p,i).applyMatrix4(matrix).sub(origin);
    const local=new T.Vector3(v.dot(tangent),v.y,v.dot(normal));bounds.expandByPoint(local);vertices++;
   }
   assert(bounds.min.x>=-.00001&&bounds.max.x<=length+.00001,label+' reaches a door/window end');
   assert(bounds.min.y>=.82198&&bounds.max.y<=2.98202,label+' intersects its plinth or upper fascia');
   assert(bounds.min.z>=-.73002&&bounds.max.z<=-.16998,label+' crosses the back wall or glass');
   const pane=Math.max(0,Math.min(spans-1,Math.floor((bounds.min.x+bounds.max.x)/2/(length/spans))));
   assert(bounds.min.x>pane*length/spans+.07*length/spans,label+' hits a mullion on the left');
   assert(bounds.max.x<(pane+1)*length/spans-.07*length/spans,label+' hits a mullion on the right');
   perPane[pane].union(bounds);all.union(bounds);parts++;
  }
 });
 return {bounds:all.isEmpty()?null:[...all.min.toArray(),...all.max.toArray()],paneDimensions:perPane.filter(b=>!b.isEmpty()).map(b=>b.getSize(new T.Vector3()).toArray())};
}
for(const era of ['brick','photo'])for(const [level,rows] of blocksForEra(era).entries()){
 const groupKey=era+':'+level;groups[groupKey]=new T.Group();
 for(const block of rows){
  if(isArcadeBlock(block))continue;
  for(const [index,id] of block.ids.entries()){
   if([251,350,399,149,343,355].includes(id)||block.renovatedFoodBank)continue;
   const face=shopFace(block,index),base=level*RISE;
   if(face.open)doorFaces.push({era,level,id,face});
   for(const [lo,hi] of face.windows){
    const point=(u,depth=0)=>face.point(lo+(hi-lo)*u,depth),length=face.w*(hi-lo),spans=Math.max(1,Math.ceil(length/2.5));
    const a=point(0),b=point(1),yaw=-Math.atan2(b[1]-a[1],b[0]-a[0]);
    active=new T.Group();
    const favorite=displays.window(id,point,length,spans,yaw,base,lo,era);
    if(!favorite){
     const section=2*(index-block.ids.indexOf(id))+(lo===0?0:1);
     for(let pane=0;pane<spans;pane++)generic.dress(id,point,length,pane,spans,yaw,base,section,[.4,.6,.5],era);
     generic.finish();for(const mesh of [...genericRoot.children])active.add(mesh);
    }
    const result=checkCase(active,face,point,length,spans,base,era+' '+id+' '+index+' '+lo);
    if(!result.bounds)continue;
    cases.push({era,level,id,index,side:lo,kind:favorite?stockFor(id,era).kind:'generic',width:length,panes:spans,...result});
    groups[groupKey].add(active);
   }
  }
 }
}
let doorRays=0;
const ray=new T.Raycaster();
for(const {era,level,id,face} of doorFaces){
 const root=groups[era+':'+level];root.updateMatrixWorld(true);
 const meshes=[];root.traverse(node=>{if(node.isMesh)meshes.push(node)});
 for(const lane of [-.32,0,.32])for(const height of [.65,1.64,2.90]){
  const u=.5+lane/face.w,origin=at(face.point(u,.50),level*RISE+height),end=at(face.point(u,-1.0),level*RISE+height),direction=end.clone().sub(origin);
  ray.near=.002;ray.far=direction.length();ray.set(origin,direction.normalize());
  const hit=ray.intersectObjects(meshes,false)[0];
  assert(!hit,`${era} ${id} doorway contains window merchandise at lane${lane}, height${height}`);doorRays++;
 }
}
const finalHashes=Object.fromEntries(await Promise.all(sourceFiles.map(async file=>[file,hash(await readFile(new URL('../dist/'+file,import.meta.url)))])));
assert.deepEqual(hashes,finalHashes,'Window runtime changed while verifying');
const byKind={};for(const c of cases){byKind[c.kind]??={windows:0,panes:0};byKind[c.kind].windows++;byKind[c.kind].panes+=c.panes}
const heroes=cases.filter(c=>c.id===106).map(c=>({...c,name:c.era==='brick'?(c.side===0?'Optimus Prime':'Luke Skywalker'):(c.side===0?'Dino Megazord':'Iron Man')}));
for(const entry of cases.filter(c=>c.id===114))for(const [width,height] of entry.paneDimensions)
 assert(width>=.26&&width<=.35&&height<=.20,'Foot Locker window shoes must stay at normal wearable dimensions');
for(const hero of heroes)assert(hero.paneDimensions[0][1]>1.8,'KB Toys retains its enlarged display figures');
const result={status:'passed',sourceHashes:hashes,storeEraPairs:new Set(cases.map(c=>c.era+':'+c.id)).size,windowSections:cases.length,panes:cases.reduce((sum,c)=>sum+c.panes,0),parts,vertices,doorways:doorFaces.length,doorRays,byKind,heroes,cases,
 limits:{sideMarginFraction:.09,minimumY:.822,maximumY:2.982,minimumDepth:-.73,maximumDepth:-.17},note:'Actual model/primitive vertices and production door poses; bounded Node geometry review, not GPU performance.'};
if(process.argv.length>3)throw new Error('Usage: node tools/check-window-displays.mjs [OUTPUT_RECEIPT]');
if(process.argv[2]){
 const output=resolve(process.argv[2]);await mkdir(dirname(output),{recursive:true});
 await writeFile(output,JSON.stringify(result,null,2)+'\n');
}
console.log(JSON.stringify({...result,cases:undefined,heroes:heroes.map(h=>({era:h.era,name:h.name,size:h.paneDimensions[0]}))}));
