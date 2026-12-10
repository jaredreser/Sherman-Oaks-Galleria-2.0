// Exercise actual KB package faces, unchanged loose models and source loading.
// This is a bounded geometry/Canvas check, not a browser GPU benchmark.
import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
import {createHash} from 'node:crypto';
import * as T from '../dist/vendor/three.module.min.js';
import {TOY_ART_ATLAS,TOY_PACKAGE_COVERS} from '../dist/toy-art-data.mjs';
import {toyStock80,toyStock90} from '../dist/stock-toys.mjs';
import {allStockItems,stockFor,storeStock,originalStock} from '../dist/store-stock.mjs';
import {createFavoriteDisplays} from '../dist/store-windows.mjs';
import {SCALE,RISE,retailRooms,inside,heightAt} from '../dist/plan.mjs';

const baseline=JSON.parse(await readFile(new URL('./reference/toy-packages-154-baseline.json',import.meta.url),'utf8'));
const oldFields=item=>Object.fromEntries(Object.entries(item).filter(([key,value])=>
 !['art','model','coverArt','toyPackage'].includes(key)&&typeof value!=='function'));
assert.equal(allStockItems.length,267);assert.equal(new Set(allStockItems).size,267);
assert.deepEqual(JSON.parse(JSON.stringify(allStockItems.map(oldFields))),baseline.catalogue,
 'All established merchandise names, dates, details, loose dimensions and catalogue positions remain exact');
const inventories={};
for(const era of ['brick','photo'])for(const id of new Set([...Object.keys(storeStock),...Object.keys(originalStock)])){
 const stock=stockFor(id,era);
 if(stock)inventories[era+':'+id]={...stock,items:stock.items.map(item=>allStockItems.indexOf(item))};
}
assert.deepEqual(JSON.parse(JSON.stringify(inventories)),baseline.inventories,
 'All era inventories, groups, labels and remembered stories remain unchanged');
assert.strictEqual(stockFor(106,'brick').items,toyStock80);assert.strictEqual(stockFor(106,'photo').items,toyStock90);
assert.equal(toyStock80.length,14);assert.equal(toyStock90.length,15);
const toys=[...toyStock80,...toyStock90];
assert.equal(Object.keys(TOY_PACKAGE_COVERS).length,29);
assert.equal(new Set(toys.map(item=>item.toyPackage.id)).size,29);
const models=toys.map(item=>{
 const calls=[];
 item.model({box:(...a)=>calls.push(['box',...a]),oval:(...a)=>calls.push(['oval',...a]),cylinder:(...a)=>calls.push(['cylinder',...a])});
 return {name:item.name,sourceHash:createHash('sha256').update(String(item.model)).digest('hex'),calls};
});
assert.deepEqual(models,baseline.models,'Every original loose toy model retains its exact source and primitive output');
for(const item of toys){
 const p=item.toyPackage,[x,y,w,h]=p.rect;
 assert.strictEqual(p.atlas,TOY_ART_ATLAS);
 assert.equal(p.width,w);assert.equal(p.height,h);assert.equal(p.aspect,w/h);
 assert(w>0&&h>0&&x>=0&&y>=0&&x+w<=TOY_ART_ATLAS.width&&y+h<=TOY_ART_ATLAS.height,
  item.name+' has a valid original package rectangle');
 assert(p.sourcePage&&p.sourceImageUrl,item.name+' has documented photographic source evidence');
}
assert(toys.some(item=>item.toyPackage.aspect>1.3),'The collection retains genuinely wide boxes');
assert(toys.some(item=>item.toyPackage.aspect<.85),'The collection retains portrait blister cards');

const requested=[],events=[];
globalThis.Image=class{set src(value){this.url=value;requested.push(this)}};
globalThis.window={dispatchEvent:event=>events.push(event.type)};
function makeCanvas(){
 const canvas={width:0,height:0},calls={text:[],images:[]},noop=()=>{};
 const state={canvas,font:'16px Arial',createLinearGradient:()=>({addColorStop:noop}),
  createRadialGradient:()=>({addColorStop:noop}),
  createImageData:(width,height)=>({width,height,data:new Uint8ClampedArray(width*height*4)}),
  measureText:text=>({width:String(text).length*7}),
  fillText:text=>calls.text.push(String(text)),strokeText:text=>calls.text.push(String(text)),
  drawImage:(...args)=>calls.images.push(args)};
 const ctx=new Proxy(state,{get:(object,key)=>key in object?object[key]:noop});
 canvas.getContext=()=>ctx;canvas.calls=calls;return canvas;
}
globalThis.document={createElement:tag=>{assert.equal(tag,'canvas');return makeCanvas()}};
const root=new T.Group(),groups={brick:new T.Group(),photo:new T.Group()},up=new T.Vector3(0,1,0);
root.add(groups.brick,groups.photo);let active;
const at=([x,z],y)=>new T.Vector3(x*SCALE,y,z*SCALE);
const add=(geometry,material,p=new T.Vector3(),q=new T.Quaternion(),scale=new T.Vector3(1,1,1))=>{
 const mesh=new T.Mesh(geometry,material);mesh.position.copy(p);mesh.quaternion.copy(q);mesh.scale.copy(scale);active.add(mesh);return mesh;
};
const box=(p,y,w,h,d,material,yaw=0)=>add(new T.BoxGeometry(w,h,d),material,at(p,y),new T.Quaternion().setFromAxisAngle(up,yaw));
const panel=(a,b,y,h,d,material)=>box([(a[0]+b[0])/2,(a[1]+b[1])/2],y,
 Math.hypot(b[0]-a[0],b[1]-a[1])*SCALE,h,d,material,-Math.atan2(b[1]-a[1],b[0]-a[0]));
const material=(name,color,options={})=>{const m=new T.MeshStandardMaterial({color,...options});m.name=name;return m};
const displays=createFavoriteDisplays({add,at,box,panel,material,shape(){},sign(){},mountedLettering(){},
 cylinder:(p,y,r,h,m)=>add(new T.CylinderGeometry(r,r,h,8),m,at(p,y))});
const room=retailRooms.find(room=>room.id===106),base=room.level*RISE;
for(const era of ['brick','photo']){active=groups[era];displays.interior(room,base,era)}
root.updateMatrixWorld(true);
const textures=new Set();root.traverse(node=>{if(node.material?.map)textures.add(node.material.map)});
assert.equal(textures.size,1,'All toy package prints continue to use the shared merchandise texture');
const [texture]=textures;
assert.deepEqual([texture.image.width,texture.image.height],[2040,2040]);
assert.equal(requested.filter(image=>image.url===TOY_ART_ATLAS.source).length,1,'All29packages share one source request');
assert.equal(texture.image.calls.images.length,0,'Unloaded photographs retain a working illustrated fallback');
for(const item of toys)assert(texture.image.calls.text.some(text=>String(text).includes(item.name.toUpperCase().split(' ')[0]))||texture.image.calls.text.includes(item.name),
 item.name+' remains readable during image loading');
const source=requested.find(image=>image.url===TOY_ART_ATLAS.source),version=texture.version;
source.width=TOY_ART_ATLAS.width;source.height=TOY_ART_ATLAS.height;source.onload();
assert.equal(texture.version,version+1,'One completion updates the existing merchandise texture once');
assert.equal(texture.image.calls.images.length,29,'All29package cells repaint when the sheet finishes loading');
assert(texture.image.calls.images.every(call=>call[0]===source));
assert.deepEqual(events,['galleria:stock-artwork'],'Existing open readers receive the source-ready event');
const browse=makeCanvas();browse.height=560;
for(const item of toys){browse.width=Math.round(560*item.toyPackage.aspect);item.art(browse.getContext('2d'),browse.width,560)}
assert.equal(browse.calls.images.length,29,'Browsing all toys reuses the same decoded source');
assert.equal(requested.filter(image=>image.url===TOY_ART_ATLAS.source).length,1);

const columns=texture.userData.atlasColumns,cell=texture.image.width/columns;
function decode(mesh){
 const uv=mesh.geometry.getAttribute('uv');if(!uv||mesh.material?.map!==texture)return null;
 let u=0,v=0;for(let i=0;i<uv.count;i++){u+=uv.getX(i)/uv.count;v+=uv.getY(i)/uv.count}
 const y=(1-v)*texture.image.height,row=Math.floor(y/cell),index=row*columns+Math.floor(u*columns);
 return {item:allStockItems[index],tag:(y-row*cell)/cell*256>200};
}
let packageFaces=0,shelfItems=0,sightlines=0,walkingPositions=0;
const ray=new T.Raycaster();
for(const era of ['brick','photo']){
 const stock=stockFor(106,era),meshes=groups[era].children;
 const printed=meshes.map(mesh=>({mesh,...decode(mesh)})).filter(entry=>entry.item?.toyPackage&&!entry.tag);
 assert.deepEqual(new Set(printed.map(entry=>entry.item)),new Set(stock.items),'Visible package fronts must match their era');
 for(const {mesh,item} of printed){
  assert(Math.abs(mesh.scale.x/mesh.scale.y-item.toyPackage.aspect)<1e-9,
   item.name+' is stretched on a shelf, low bin or featured display');
  for(const corner of [new T.Vector3(-.5,-.5,0),new T.Vector3(.5,-.5,0),new T.Vector3(-.5,.5,0),new T.Vector3(.5,.5,0)]){
   corner.applyMatrix4(mesh.matrixWorld);
   assert(inside(corner.x/SCALE,corner.z/SCALE,room.poly),'Package corners remain inside the unchanged shop');
  }
  packageFaces++;
 }
 for(const item of stock.items){
  const entry=printed.find(({mesh,item:shown})=>shown===item&&mesh.position.y>base+.95&&mesh.position.y<base+2.05);
  assert(entry,item.name+' needs an actual upright package next to its loose model');
  const {mesh}=entry,center=mesh.position.clone(),normal=new T.Vector3(0,0,1).applyQuaternion(mesh.quaternion);
  const tangent=new T.Vector3(1,0,0).applyQuaternion(mesh.quaternion),targets=[];
  for(const u of [-.4,.013,.4])for(const v of [-.4,.009,.4])
   targets.push(center.clone().add(new T.Vector3(mesh.scale.x*u,mesh.scale.y*v,0).applyQuaternion(mesh.quaternion)));
  // KB occupies an angled bay. A corner package can be viewed obliquely from
  // the aisle even when its exact perpendicular approach enters the next rack.
  let clearOrigin=null;
  for(const distance of [.93,.75,1.10])for(const side of [0,.23,-.23]){
   const origin=center.clone().addScaledVector(normal,distance).addScaledVector(tangent,side);origin.y=base+1.65;
   if(heightAt(origin.x/SCALE,origin.z/SCALE,base,0,era==='brick')!==base)continue;
   if(targets.every(target=>{
    ray.set(origin,target.clone().sub(origin).normalize());ray.near=.01;ray.far=origin.distanceTo(target)+.003;
    return ray.intersectObjects(meshes,false)[0]?.object===mesh;
   })){clearOrigin=origin;break}
  }
  assert(clearOrigin,item.name+' needs a supported aisle view of its full photo without loose-figure or shelf obstruction');
  walkingPositions++;sightlines+=targets.length;
  shelfItems++;
 }
}
console.log(JSON.stringify({status:'passed',catalogueSlots:267,unchangedStoreEraInventories:Object.keys(inventories).length,
 unchangedLooseToyModels:models.length,earlierPackages:14,laterPackages:15,sourcePackagePhotos:29,
 actualProportionateFronts:packageFaces,uprightItems:shelfItems,unobstructedFrontRays:sightlines,
 supportedBrowsingPositions:walkingPositions,sourceRequests:1,sourceCompletionPaints:29,
 merchandiseTextures:1,merchandiseAtlas:[texture.image.width,texture.image.height]}));
