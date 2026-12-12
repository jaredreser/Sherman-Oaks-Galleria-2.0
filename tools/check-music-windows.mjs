// Verify album identities from the actual printed window fronts, including
// repeated/changed render order, while preserving the full shelf catalogue.
// Usage: node tools/check-music-windows.mjs [OUTPUT_RECEIPT]
import assert from 'node:assert/strict';
import {readFile,writeFile,mkdir} from 'node:fs/promises';
import {resolve,dirname} from 'node:path';
import {createHash} from 'node:crypto';
import * as T from '../dist/vendor/three.module.min.js';
import {blocksForEra,shopFace,RISE,world} from '../dist/plan.mjs';
import {stockFor,allStockItems} from '../dist/store-stock.mjs';
import {createFavoriteDisplays} from '../dist/store-windows.mjs';

if(process.argv.length>3)throw new Error('Usage: node tools/check-music-windows.mjs [OUTPUT_RECEIPT]');
const noop=()=>{};
globalThis.document={createElement:tag=>{
 assert.equal(tag,'canvas');const canvas={width:0,height:0},state={canvas,
  createLinearGradient:()=>({addColorStop:noop}),createRadialGradient:()=>({addColorStop:noop}),
  createImageData:(w,h)=>({width:w,height:h,data:new Uint8ClampedArray(w*h*4)}),
  measureText:text=>({width:String(text).length*7})};
 canvas.getContext=()=>new Proxy(state,{get:(o,k)=>k in o?o[k]:noop,set:(o,k,v)=>(o[k]=v,true)});return canvas;
}};
const sourceFiles=['store-windows.mjs','window-artwork.mjs','window-cover-data.mjs','window-ad-data.mjs','store-stock.mjs','stock-sam-goody.mjs','stock-music.mjs','plan.mjs'];
const hashes=()=>Promise.all(sourceFiles.map(async file=>[file,createHash('sha256').update(await readFile(new URL('../dist/'+file,import.meta.url))).digest('hex')])).then(Object.fromEntries);
const sourceHashes=await hashes();
const catalogue=[...allStockItems],metadata=JSON.stringify(allStockItems),art=allStockItems.map(item=>item.art),models=allStockItems.map(item=>item.model);
const sections=[];
for(const era of ['brick','photo'])for(const [level,rows] of blocksForEra(era).entries())for(const block of rows){
 for(const [index,id] of block.ids.entries()){
  const stock=stockFor(id,era);if(stock?.kind!=='music')continue;
  const face=shopFace(block,index);
  for(const [lo,hi] of face.windows){
   const point=(u,depth=0)=>face.point(lo+(hi-lo)*u,depth),length=face.w*(hi-lo),a=point(0),b=point(1);
   const key=[era,id,level,index,lo].join(':');
   sections.push({key,era,id,level,index,lo,hi,point,length,preferred:index===(block.signFaces?.[id]??block.ids.indexOf(id)),
    spans:Math.max(1,Math.ceil(length/2.5)),yaw:-Math.atan2(b[1]-a[1],b[0]-a[0]),base:level*RISE});
  }
 }
}
const identity=item=>item.artist.toLocaleLowerCase()+'|'+item.name.toLocaleLowerCase();
let active,draws=0;const printedSizes=new Map();
const at=(p,y)=>{const [x,z]=world(p);return new T.Vector3(x,y,z)};
const add=(geometry,material,position,rotation,scale)=>{
 const texture=material.map;if(!texture)return;
 const uv=geometry.getAttribute('uv');let u=0,v=0;
 for(let i=0;i<uv.count;i++){u+=uv.getX(i)/uv.count;v+=uv.getY(i)/uv.count}
 assert(texture.userData.windowArtwork,'Music windows must use their dedicated higher-resolution artwork');
 const px=u*texture.image.width,py=(1-v)*texture.image.height;
 const tile=texture.userData.windowTiles.find(({rect:[x,y,w,h]})=>px>=x&&px<=x+w&&py>=y&&py<=y+h);
 const item=tile?.item;
 assert(item,'Printed window front must resolve to an existing catalogue item');
 assert(tile.sourceSpec?.atlas&&tile.sourceSpec.rect,'Music window needs its selected original HD source');
 assert.strictEqual(geometry.userData.windowItem,item,'UV crop and runtime window identity must agree');
 const [x,y,w,h]=tile.rect;
 for(let i=0;i<uv.count;i++){
  const tx=uv.getX(i)*texture.image.width,ty=(1-uv.getY(i))*texture.image.height;
  assert(tx>=x+.49&&tx<=x+w-.49&&ty>=y+.49&&ty<=y+h-.49,'All window UV corners must stay inside the intended artwork tile');
 }
 active.push({item,scale});draws++;
};
const create=()=>createFavoriteDisplays({add,at,box:noop,panel:noop,sign:noop,shape:noop,cylinder:noop,mountedLettering:noop,
 material:(name,color,options={})=>new T.MeshStandardMaterial({name,color,...options})});
function render(displays,order){
 const result=new Map();
 for(const section of order){
  active=[];
  const {id,era,point,length,spans,yaw,base,lo}=section;
  assert.equal(displays.window(id,point,length,spans,yaw,base,lo,era),true);
  assert.equal(active.length,spans,'Each music pane needs one complete printed front');
  const sizes=active.map(({scale})=>[scale.x,scale.y]);
  if(printedSizes.has(section.key))assert.deepEqual(sizes,printedSizes.get(section.key),'Poster sizes must also be stable across render order');
  else printedSizes.set(section.key,sizes);
  const items=active.map(({item,scale})=>{
   assert(stockFor(id,era).items.includes(item.sourceItem||item),'Window must use its existing era collection');
   assert(Math.abs(scale.x/scale.y-item.size[0]/item.size[1])<1e-6,'Package proportions must remain intact');
   assert(item.coverArt?.rect&&item.coverArt.atlas,'Window must retain its approved original cover art');
   if(id===375){
    assert(item.windowAlbum&&!item.musicPackage,'All Sam Goody window displays use the cover alone');
    assert.equal(item.format,'album cover poster');
    assert(Math.abs(scale.x-scale.y)<1e-6,'All album fronts must be square without packaging graphics');
    const expected=Math.min(section.preferred?1.1439:Infinity,2.16,.82*length/spans);
    assert(Math.abs(scale.y-expected)<1e-6,'Front albums match the existing side size; other frontages retain their safe fit');
   }
   return item;
  });
  result.set(section.key,items);
 }
 return result;
}
const displays=create(),forward=render(displays,sections),reverse=render(create(),[...sections].reverse());
const interleaved=[];
for(let i=0;i<Math.max(...['brick','photo'].map(era=>sections.filter(s=>s.era===era).length));i++)
 for(const era of ['photo','brick']){const section=sections.filter(s=>s.era===era)[i];if(section)interleaved.push(section)}
const mixed=render(create(),interleaved),repeated=render(displays,[...sections].reverse());
for(const section of sections)for(const result of [reverse,mixed,repeated])
 assert.deepEqual(result.get(section.key),forward.get(section.key),'A pane must retain its album across builds, era interleaving and repeated calls');
const stores=[];
for(const key of new Set(sections.map(s=>s.era+':'+s.id))){
 const matching=sections.filter(s=>s.era+':'+s.id===key),era=matching[0].era,id=matching[0].id;
 const entries=matching.flatMap(section=>forward.get(section.key).map((item,pane)=>({frontage:section.index,preferred:section.preferred,side:section.lo,pane,
  artist:item.artist,title:item.name,format:item.format,identity:identity(item),size:printedSizes.get(section.key)[pane]})));
 assert.equal(new Set(entries.map(e=>e.identity)).size,entries.length,key+' repeats an album across its outside windows');
 const selected=matching.flatMap(section=>forward.get(section.key));
 if(id===375){
  assert.equal(new Set(matching.map(s=>s.index)).size,3,'Sam Goody coverage must include all three frontages');
  assert(selected.every(item=>item.windowAlbum&&item.format==='album cover poster'));
  if(era==='brick')assert(selected.every(item=>['vinyl LP','cassette'].includes(item.sourceItem.format)));
  else assert(selected.every(item=>item.sourceItem.format==='CD'));
  const referenceNames=era==='brick'?['Thriller','Purple Rain']:['Millennium','Spice'];
  const references=entries.filter(entry=>referenceNames.includes(entry.title)),fronts=entries.filter(entry=>entry.preferred);
  assert.equal(references.length,2);assert.equal(fronts.length,4);
  for(const reference of references){
   assert(!reference.preferred,'The requested reference albums remain on the side frontage');
   assert(Math.abs(reference.size[0]-1.1439)<1e-6&&Math.abs(reference.size[1]-1.1439)<1e-6,'Reference side albums retain their physical size');
   for(const front of fronts)assert(front.size.every((n,i)=>Math.abs(n-reference.size[i])<1e-6),'Actual front geometry must match both reference side covers');
  }
 }
 stores.push({era,id,frontages:new Set(matching.map(s=>s.index)).size,windows:matching.length,panes:entries.length,uniqueAlbums:entries.length,entries});
}
assert.equal(allStockItems.length,catalogue.length,'Rendering must retain every catalogue slot');
allStockItems.forEach((item,index)=>assert.strictEqual(item,catalogue[index],'Rendering must retain each catalogue object identity'));
assert.equal(JSON.stringify(allStockItems),metadata,'Rendering must leave shelf metadata and sizes unchanged');
assert.deepEqual(allStockItems.map(item=>item.art),art,'Shelf artwork functions must remain unchanged');
assert.deepEqual(allStockItems.map(item=>item.model),models,'Shelf figure models must remain unchanged');
assert.deepEqual(await hashes(),sourceHashes,'Music/window runtime changed during verification');
const result={status:'passed',sourceHashes,catalogueItems:allStockItems.length,storeEraPairs:stores.length,windowSections:sections.length,
 panes:stores.reduce((sum,store)=>sum+store.panes,0),renderPasses:4,printedFrontsChecked:draws,callOrders:['forward','fresh reverse','fresh interleaved eras','same-instance reverse replay'],stores,
 note:'Album identity is artist plus title, independent of package format. Checks decode actual runtime artwork UVs, not a mirrored selection list.'};
if(process.argv[2]){const path=resolve(process.argv[2]);await mkdir(dirname(path),{recursive:true});await writeFile(path,JSON.stringify(result,null,2)+'\n')}
console.log(JSON.stringify(result));
