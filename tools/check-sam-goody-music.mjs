// Verify the actual package faces, image readiness, source sharing and the
// established catalogue. This is geometry/Canvas logic, not a GPU benchmark.
import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
import * as T from '../dist/vendor/three.module.min.js';
import {musicAtlas,musicCoverArt} from '../dist/music-art-data.mjs';
import {licoriceAtlas} from '../dist/licorice-art-data.mjs';
import {samGoodyAlbums1980s,samGoodyAlbums1990s,samGoodyMusic1980s,samGoodyMusic1990s} from '../dist/stock-sam-goody.mjs';
import {allStockItems,stockFor,storeStock,originalStock} from '../dist/store-stock.mjs';
import {createFavoriteDisplays} from '../dist/store-windows.mjs';
import {createFilmKit} from '../dist/film-kit.mjs';
import {buildFilmShopping} from '../dist/film-shopping.mjs';
import {SCALE,RISE,retailRooms,inside,heightAt} from '../dist/plan.mjs';

const baseline=JSON.parse(await readFile(new URL('./reference/sam-goody-music-153-baseline.json',import.meta.url),'utf8'));
// Release154 adds only toyPackage metadata to the preserved toy objects. The
// toy-package check separately verifies every old field and model primitive.
const detail=item=>Object.fromEntries(Object.entries(item).filter(([key,value])=>!['art','model','coverArt','toyPackage'].includes(key)&&typeof value!=='function'));
assert.equal(baseline.catalogue.length,212);
assert.deepEqual(JSON.parse(JSON.stringify(allStockItems.slice(0,212).map(detail))),baseline.catalogue,
 'Every preexisting merchandise slot and its metadata must stay unchanged');
const otherCollections={};
for(const era of ['brick','photo'])for(const id of new Set([...Object.keys(storeStock),...Object.keys(originalStock)])){
 if(id==='375')continue;
 const stock=stockFor(id,era);
 if(stock)otherCollections[era+':'+id]={...stock,items:stock.items.map(item=>allStockItems.indexOf(item))};
}
assert.deepEqual(JSON.parse(JSON.stringify(otherCollections)),baseline.otherCollections,
 'Every other store and era must retain its inventory, groups and metadata');

assert.equal(samGoodyAlbums1980s.length,18);assert.equal(samGoodyAlbums1990s.length,19);
assert.equal(samGoodyMusic1980s.length,36);assert.equal(samGoodyMusic1990s.length,19);
assert.deepEqual(samGoodyMusic1990s.filter(item=>item.artist==='Boyz II Men').map(item=>[item.musicCoverId,item.name,item.year]),
 [['cooleyhighharmony','Cooleyhighharmony',1991]],'The requested BoyzII Men slot uses original1991 Cooleyhighharmony');
assert.equal(allStockItems.length,267);assert.equal(new Set(allStockItems).size,267);
const selected=[...samGoodyMusic1980s,...samGoodyMusic1990s];
assert.equal(new Set(selected.map(item=>item.id)).size,55);
assert.equal(new Set(selected.map(item=>item.musicCoverId)).size,37);
assert.equal(Object.keys(musicCoverArt).length,37);
for(const [id,artist,name,year] of samGoodyAlbums1980s){
 const pair=samGoodyMusic1980s.filter(item=>item.musicCoverId===id);
 assert.deepEqual(pair.map(item=>item.format),['vinyl LP','cassette'],name+' needs both early formats');
 for(const item of pair){assert.equal(item.artist,artist);assert.equal(item.name,name);assert.equal(item.year,year)}
 assert.deepEqual(pair[0].coverArt.rect,pair[1].coverArt.rect,name+' formats must share the same actual source cover');
 assert.strictEqual(pair[0].coverArt.atlas,pair[1].coverArt.atlas);
 assert(pair[1].size[0]>=.20&&pair[1].size[1]>=.30,'Cassettes must be enlarged enough to read');
}
for(const item of samGoodyMusic1990s){
 assert.equal(item.format,'CD','Later Sam Goody sells CDs only');
 assert(item.year>=1990&&item.year<2000,'Later Sam Goody uses1990s albums only');
 assert(item.size[0]>item.size[1],'CD cases preserve the hinge/spine at their left');
}
for(const item of selected){
 assert.strictEqual(item.coverArt.atlas,musicAtlas);
 assert.equal(item.coverArt.rect[2],192);assert.equal(item.coverArt.rect[3],192);
 assert(item.coverArt.sourceUrl&&item.coverArt.sourceImageUrl,item.name+' needs documented original-cover sources');
}
const licorice=stockFor(125,'brick').items;
assert.equal(licorice.length,16);
assert.deepEqual(licorice.filter(item=>item.coverArt.atlas===musicAtlas).map(item=>item.name),
 ['Thriller','Purple Rain','Never Too Much','Sports','Can’t Slow Down','Diamond Life'],
 'Exactly six existing Licorice Pizza LPs reuse the original Sam Goody fronts');
assert.equal(licorice.filter(item=>item.coverArt.atlas===licoriceAtlas).length,10);
for(const item of licorice){
 assert.equal(item.format,'vinyl LP');assert.deepEqual(item.size,[.315,.315,.009]);
 assert.deepEqual(item.coverArt.rect.slice(2),[192,192]);
 assert(item.coverArt.sourceUrl&&item.coverArt.sourceImageUrl);
}

const requested=[],events=[],canvases=[];
globalThis.Image=class{
 set src(value){this.url=value;requested.push(this)}
};
globalThis.window={dispatchEvent:event=>events.push(event.type)};
function makeCanvas(){
 const canvas={width:0,height:0},calls={text:[],images:[]},noop=()=>{};
 const state={canvas,font:'16px Arial',
  createLinearGradient:()=>({addColorStop:noop}),createRadialGradient:()=>({addColorStop:noop}),
  createImageData:(width,height)=>({width,height,data:new Uint8ClampedArray(width*height*4)}),
  measureText:text=>({width:String(text).length*7}),
  fillText:text=>calls.text.push(String(text)),strokeText:text=>calls.text.push(String(text)),
  drawImage:(...args)=>calls.images.push(args)};
 const ctx=new Proxy(state,{get:(object,key)=>key in object?object[key]:noop});
 canvas.getContext=()=>ctx;canvas.calls=calls;canvases.push(canvas);return canvas;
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
const room=retailRooms.find(room=>room.id===375),base=room.level*RISE;
for(const era of ['brick','photo']){active=groups[era];displays.interior(room,base,era)}
root.updateMatrixWorld(true);
const textures=new Set();root.traverse(node=>{if(node.material?.map)textures.add(node.material.map)});
assert.equal(textures.size,1,'Every format and both eras share one existing merchandise texture');
const [texture]=textures;
assert.deepEqual([texture.image.width,texture.image.height],[2040,2040],
 'More products must not expand the existing2040pixel merchandise texture');
assert.equal(requested.filter(image=>image.url===musicAtlas.source).length,1,'The whole album sheet is requested once');
const source=requested.find(image=>image.url===musicAtlas.source),before=texture.version;
assert.equal(texture.image.calls.images.length,0,'Loading fallback should not require any decoded photograph');
source.width=musicAtlas.width;source.height=musicAtlas.height;source.onload();
assert.equal(texture.version,before+1,'One source completion repaints the existing texture once');
assert.equal(texture.image.calls.images.length,61,'One source paints55Sam Goody packages and six reused Licorice Pizza LPs');
assert(texture.image.calls.images.every(call=>call[0]===source),'No separate per-album source image is created');
assert.deepEqual(events,['galleria:stock-artwork'],'Ready artwork refreshes the existing reader');
const licoriceSource=requested.find(image=>image.url===licoriceAtlas.source),afterShared=texture.version;
assert.equal(requested.filter(image=>image.url===licoriceAtlas.source).length,1,'Ten further LP fronts use one additional source request');
licoriceSource.width=licoriceAtlas.width;licoriceSource.height=licoriceAtlas.height;licoriceSource.onload();
assert.equal(texture.version,afterShared+1,'The Licorice source refreshes the same merchandise texture once');
assert.equal(texture.image.calls.images.filter(call=>call[0]===licoriceSource).length,10);
assert.equal(texture.image.calls.images.length,71,'All original album sources repaint their existing cells');
assert.deepEqual(events,['galleria:stock-artwork','galleria:stock-artwork']);
const browse=makeCanvas();browse.width=385;browse.height=560;
samGoodyMusic1980s[18].art(browse.getContext('2d'),385,560);
assert.equal(browse.calls.images.length,1,'Browsing reuses the decoded album source');
assert.equal(requested.filter(image=>image.url===musicAtlas.source).length,1);

const columns=texture.userData.atlasColumns;
// Include the existing Plimsouls fixture from its actual production builder.
// It is built separately from the stock shelves in the full mall and can hide
// a cover even when the unadorned shelf's center ray remains clear.
const movie=new T.Group();root.add(movie);active=movie;
const filmKit=createFilmKit({at,material,variant:(_batch,draw)=>draw(),add:(geometry,mat,p,q,scale)=>{
 if(p.y>base&&p.y<base+4&&inside(p.x/SCALE,p.z/SCALE,room.poly))add(geometry,mat,p,q,scale);
}});
filmKit.build(buildFilmShopping,28);root.updateMatrixWorld(true);
assert(movie.children.length>10,'The real projecting Plimsouls sleeve, board and label must be included');
function decode(mesh){
 const uv=mesh.geometry.getAttribute('uv');if(!uv||mesh.material?.map!==texture)return null;
 let u=0,v=0;for(let i=0;i<uv.count;i++){u+=uv.getX(i)/uv.count;v+=uv.getY(i)/uv.count}
 const row=Math.floor((1-v)*texture.image.height/(texture.image.width/columns));
 return allStockItems[row*columns+Math.floor(u*columns)];
}
const ray=new T.Raycaster();let faces=0,sightlines=0,walkingPositions=0;
for(const era of ['brick','photo']){
 const stock=stockFor(375,era),meshes=groups[era].children;
 for(const item of stock.items){
  const facings=meshes.filter(mesh=>decode(mesh)===item&&
   Math.abs(mesh.scale.x-item.size[0])<1e-6&&Math.abs(mesh.scale.y-item.size[1])<1e-6&&
   mesh.position.y>base+.95);
  assert(facings.length>0,item.name+' '+item.format+' must have a full-size upright shelf facing');
  const facing=facings[0],target=facing.position.clone(),normal=new T.Vector3(0,0,1).applyQuaternion(facing.quaternion);
  assert(inside(target.x/SCALE,target.z/SCALE,room.poly),'All package fronts remain inside the existing room');
  const origin=target.clone().addScaledVector(normal,.93);origin.y=base+1.65;
  assert.equal(heightAt(origin.x/SCALE,origin.z/SCALE,base,0,era==='brick'),base,
   item.name+' has a normal clear shelf-browsing position');walkingPositions++;
  // Sample the whole printed front, including its top corners. A partial
  // overlap with the preserved movie display must fail rather than hide.
  for(const u of [-.4,.013,.4])for(const v of [-.4,.009,.4]){
   const spot=target.clone().add(new T.Vector3(item.size[0]*u,item.size[1]*v,0).applyQuaternion(facing.quaternion));
   ray.set(origin,spot.clone().sub(origin).normalize());ray.near=.01;ray.far=origin.distanceTo(spot)+.003;
   const first=ray.intersectObjects([...meshes,...movie.children],false)[0];
   assert(first?.object===facing,item.name+' '+item.format+' is blocked from eye height at '+[u,v]);
   sightlines++;
  }
  faces++;
 }
}
console.log(JSON.stringify({status:'passed',originalCatalogueSlots:212,unchangedOtherCollections:Object.keys(otherCollections).length,
 earlyAlbums:18,earlyVinyl:18,earlyCassettes:18,laterCDs:19,actualAlbumCrops:37,
 packageFronts:faces,unobstructedSightlines:sightlines,clearBrowsingPositions:walkingPositions,
 sharedMerchandiseTextures:textures.size,merchandiseAtlas:[texture.image.width,texture.image.height],
 musicImageRequests:requested.filter(image=>image.url===musicAtlas.source).length,sourceCompletionPaints:61,
 licoriceAlbums:16,reusedLicoriceFronts:6,newLicoriceFronts:10,
 licoriceImageRequests:requested.filter(image=>image.url===licoriceAtlas.source).length}));
