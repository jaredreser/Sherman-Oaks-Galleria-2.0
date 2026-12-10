// Builds production Three.js geometry in Node. This adapter counts drawing
// calls and records text, as in check-arcade-eras; it does not rasterize or use a GPU.
import assert from 'node:assert/strict';
import {createHash} from 'node:crypto';
import * as T from '../dist/vendor/three.module.min.js';

const canvases=[],canvasRecords=new WeakMap();
function makeCanvas(){
 const canvas={width:0,height:0},record={text:[],drawCalls:0};
 const trace=()=>{record.drawCalls++},noop=()=>{};
 const gradient=()=>({addColorStop:noop});
 const state={
  canvas,createLinearGradient:gradient,createRadialGradient:gradient,
  createImageData:(width,height)=>({width,height,data:new Uint8ClampedArray(width*height*4)}),
  measureText:text=>({width:String(text).length*(parseFloat(String(state.font).match(/([\d.]+)px/)?.[1])||16)*.55,
   actualBoundingBoxAscent:73,actualBoundingBoxDescent:0}),
  fillText(text){record.text.push(String(text));trace()},
  strokeText(text){record.text.push(String(text));trace()}
 };
 const methods=new Map();
 const context=new Proxy(state,{
  get(object,key){
   if(key in object)return object[key];
   if(!methods.has(key))methods.set(key,trace);
   return methods.get(key);
  },
  set(object,key,value){object[key]=value;trace();return true}
 });
 canvas.getContext=type=>{assert.equal(type,'2d');return context};
 canvasRecords.set(canvas,record);canvases.push(canvas);return canvas;
}
globalThis.document={
 createElement:tag=>{assert.equal(tag,'canvas');return makeCanvas()},
 // Existing neighborhood billboards load images in the browser. Their image
 // downloads are unrelated to the synchronous merchandise atlas under test.
 createElementNS:(_namespace,tag)=>{
  assert.equal(tag,'img');return {addEventListener(){},removeEventListener(){}};
 }
};

const {storeStock,originalStock,stockFor,allStockItems}=await import('../dist/store-stock.mjs');
const {softwareScreensFor}=await import('../dist/software-game-art.mjs');
const {comicStock80,comicStock90}=await import('../dist/stock-comics.mjs');
const {gameStock1980s}=await import('../dist/stock-games.mjs');
const {bookStock1980s}=await import('../dist/stock-books.mjs');
const {retailRooms,retailRoomActive,RISE,SCALE,grid,inside}=await import('../dist/plan.mjs');
const {heightAt}=await import('../dist/plan.mjs');
const {electronicsStop}=await import('../dist/district-plan.mjs');
const {buildMall}=await import('../dist/architecture.mjs');
const eras=[
 {finish:'brick',label:'1980s',photo:false,cutoff:1990,groupName:'1980s interiors and storefronts'},
 {finish:'photo',label:'1990s',photo:true,cutoff:2000,groupName:'1990s interiors and storefronts'}
];
const ids=new Set([...Object.keys(storeStock),...Object.keys(originalStock)]);
const datedKinds=new Set(['games','comics','books','toys','music','shoes']);
const names=items=>[...items].map(item=>item.name).sort().join(', ');
function sameMembers(actual,expected,message){
 const missing=[...expected].filter(value=>!actual.has(value));
 const unexpected=[...actual].filter(value=>!expected.has(value));
 assert(!missing.length&&!unexpected.length,message+'; missing: '+names(missing)+'; unexpected: '+names(unexpected));
}
assert.equal(new Set(allStockItems).size,allStockItems.length,'Atlas catalogue contains duplicate item objects');
for(const era of eras){
 era.items=new Set();
 for(const id of ids){
  const stock=stockFor(id,era.finish);if(!stock)continue;
  assert(stock.items.length>0,era.label+' '+id+' has empty stock');
  assert.equal(new Set(stock.items.map(item=>item.name+(item.musicPackage?'|'+item.format:''))).size,stock.items.length,era.label+' '+id+' duplicates product identities');
  for(const item of stock.items){
   assert(allStockItems.includes(item),item.name+' is missing from the production atlas catalogue');
   assert.equal(typeof item.art,'function',item.name+' has no artwork');
   assert.equal(item.size.length,3,item.name+' must have three dimensions');
   assert(item.size.every(n=>Number.isFinite(n)&&n>0),item.name+' has invalid dimensions');
   if(datedKinds.has(stock.kind))assert(Number.isInteger(item.year),item.name+' needs a release year');
   const nesCollection=id==='238'&&era.finish==='brick'&&stock.nesGenerationCollection&&item.nesPhoto;
   if(item.year!==undefined)assert(Number.isInteger(item.year)&&item.year>0&&(item.year<era.cutoff||nesCollection),
    era.label+' contains a future or invalid release: '+item.name+' ('+item.year+')');
   if(stock.kind==='comics'&&era.photo&&item.year<1990)assert(item.backIssue,item.name+' must be identified as a back issue');
   era.items.add(item);
  }
  if(stock.groups){
   assert.equal(stock.groups.length,3,era.label+' '+id+' must supply three shelf sections');
   const covered=new Set();
   for(const group of stock.groups){
    assert(group.length>0,era.label+' '+id+' has an empty shelf section');
    for(const index of group){
     assert(Number.isInteger(index)&&index>=0&&index<stock.items.length,era.label+' '+id+' has an invalid shelf index '+index);
     covered.add(stock.items[index]);
    }
   }
   sameMembers(covered,new Set(stock.items),era.label+' '+id+' shelf groups must cover every selected product');
  }
 }
}
for(const [id,finish] of [[125,'brick'],[121,'brick']]){
 const room=retailRooms.find(room=>room.id===id);assert(room,'Missing era-specific retail room '+id);
 for(const era of eras){
  assert.equal(retailRoomActive(room,era.finish),era.finish===finish,id+' room uses the wrong period');
  assert.equal(Boolean(stockFor(id,era.finish)),era.finish===finish,id+' stock uses the wrong period');
 }
}
for(const id of [106,144,238,375]){
 const room=retailRooms.find(room=>room.id===id);assert(room,'Shared retail room must remain: '+id);
 for(const era of eras)assert(retailRoomActive(room,era.finish)&&stockFor(id,era.finish),id+' must exist in both classic eras');
}
assert.deepEqual(stockFor(144,'brick').items.slice(0,comicStock80.length),comicStock80,'Original Comic City must retain every established early issue');
assert.deepEqual(stockFor(144,'photo').items.slice(0,comicStock90.length),comicStock90,'Later Comic City must retain every established later issue');
assert.equal(stockFor(144,'brick').items.length,20);assert.equal(stockFor(144,'photo').items.length,24);
assert(!allStockItems.some(item=>/Watchmen|Dark Knight Returns/i.test(item.name)),'Removed comics must be absent from every active selection and atlas cell');
for(const finish of ['brick','photo']){
 const stock=stockFor(144,finish);
 assert.deepEqual(stock.featuredCovers.map(index=>stock.items[index].name),finish==='brick'?
  ['Avengers #223','Fantastic Four #249','Justice League of America #200']:
  ['Avengers #1 (1998)','Fantastic Four #1 (1998)','JLA #1']);
 assert(stock.featuredCovers.every(index=>stock.groups[1].includes(index)),'The mainstream featured covers belong on the center wall');
}
assert.equal(stockFor(121,'brick').kind,'books','B. Dalton must sell ordinary books');
assert.strictEqual(stockFor(121,'brick').items,bookStock1980s,'B. Dalton must use the period bookseller collection');
assert(bookStock1980s.length>=12&&bookStock1980s.every(item=>item.author&&item.year<1990),'Period books need authors and valid publication dates');
assert(bookStock1980s.every(item=>!comicStock80.includes(item)),'Comics must not remain in B. Dalton');
for(const item of gameStock1980s)assert(stockFor(238,'brick').items.includes(item),'Early Software Etc. must include existing game artwork: '+item.name);
assert(stockFor(238,'brick').items.some(item=>item.name==='Rambo'),'Early Software Etc. must include the existing Rambo box');
for(const item of stockFor(279,'photo').items)assert(!eras[0].items.has(item),'Metropolis clothing must not appear in the 1980s');
const ninetiesOnly=new Set([...eras[1].items].filter(item=>!eras[0].items.has(item)));

// Exercise real entrances, shelf clearances and the era-aware collision selector.
let floorSamples=0,shelfSamples=0;
function clearSegment(a,b,y,era,label){
 const steps=Math.max(1,Math.ceil(Math.hypot(b[0]-a[0],b[1]-a[1])*SCALE/.12));
 for(let i=0;i<=steps;i++){
  const t=i/steps,p=[a[0]+(b[0]-a[0])*t,a[1]+(b[1]-a[1])*t];
  assert.equal(heightAt(...p,y,0,!era.photo),y,label+' has a blocked walking route in '+era.label+' at '+p);
  floorSamples++;
 }
}
for(const room of retailRooms)for(const era of eras){
 const active=retailRoomActive(room,era.finish),y=room.level*RISE;
 assert.equal(active,Boolean(stockFor(room.id,era.finish)),room.id+' collision and inventory disagree in '+era.label);
 const center=[0,1].map(axis=>room.poly.reduce((sum,p)=>sum+p[axis]/room.poly.length,0));
 assert(inside(...center,room.poly),room.id+' interior center lies outside its footprint');
 for(const rack of room.racks){
  assert(Number.isFinite(rack.length)&&rack.length>.9,room.id+' has invalid shelf bounds');
  for(const u of [.3,.5,.7]){
   const blocked=rack.point(u,.25),approach=rack.point(u,.93);
   assert.equal(heightAt(...blocked,y,0,!era.photo),active?null:y,
    room.id+' shelving must collide only when its room is active in '+era.label);
   shelfSamples++;
   if(active){
    assert(inside(...approach,room.poly),room.id+' shelf approach lies outside the room');
    clearSegment(center,approach,y,era,String(room.id));
   }
  }
 }
 if(active){
  assert(inside(...room.view.p,room.poly),room.id+' viewpoint lies outside the room');
  clearSegment(room.front.point(.5,.55),room.view.p,y,era,String(room.id));
  clearSegment(room.view.p,center,y,era,String(room.id));
 }
}

const parent=new T.Group(),model=buildMall(parent);
parent.updateMatrixWorld(true);
const original=parent.getObjectByName('Original enclosed Galleria');assert(original,'Missing original mall');
for(const era of eras){era.group=parent.getObjectByName(era.groupName);assert(era.group,'Missing '+era.groupName)}
assert.notStrictEqual(eras[0].group,eras[1].group,'Retail eras must have separate visibility groups');
const materialList=node=>node.material?(Array.isArray(node.material)?node.material:[node.material]):[];
const atlasTextures=new Set(),retailMeshes=new Set(),triangles=[];
function decode(texture,u,v){
 const columns=texture.userData.atlasColumns,cell=texture.image.width/columns;
 assert(Number.isFinite(u)&&Number.isFinite(v)&&u>=0&&u<=1&&v>=0&&v<=1,'Invalid merchandise UV');
 const x=u*texture.image.width,y=(1-v)*texture.image.height,col=Math.floor(x/cell),row=Math.floor(y/cell);
 const index=row*columns+col,item=texture.userData.stockItems[index];
 const screen=texture.userData.demoScreens?.[index-texture.userData.stockItems.length];
 assert(item||screen,'Merchandise UV points to an unused atlas cell '+index);
 return {item,screen,tag:Boolean(item)&&(y-row*cell)/cell*256>200};
}
parent.traverse(node=>{
 for(const material of materialList(node)){
  const texture=material.map;if(!texture?.userData.stockItems)continue;
  atlasTextures.add(texture);retailMeshes.add(node);
  assert.strictEqual(texture.userData.stockItems,allStockItems,'Shelf texture must use the production catalogue');
  assert(Number.isInteger(texture.userData.atlasColumns)&&texture.userData.atlasColumns>0,'Atlas columns metadata is invalid');
  assert(texture.image.width<=2048&&texture.image.height<=2048,'Merchandise atlas exceeds the intended 2048-pixel bound');
  assert(canvasRecords.get(texture.image)?.drawCalls>0,'Merchandise atlas was not drawn');
  assert(!Array.isArray(node.material),'Retail UV check expects the single-material production batch');
  let ancestor=node;while(ancestor&&ancestor!==original)ancestor=ancestor.parent;
  assert.strictEqual(ancestor,original,'Original-mall merchandise escaped its parent visibility group');
  const geometry=node.geometry,position=geometry?.attributes.position,uv=geometry?.attributes.uv;
  assert(position&&uv&&position.count===uv.count,'Merchandise batch is missing matching position/UV data');
  const index=geometry.index,count=index?index.count:position.count;
  assert.equal(count%3,0,'Merchandise batch must have complete triangles');
  for(let i=0;i<count;i+=3){
   const point=new T.Vector3(),mapped=[];
   for(let j=0;j<3;j++){
    const k=index?index.getX(i+j):i+j,v=new T.Vector3().fromBufferAttribute(position,k).applyMatrix4(node.matrixWorld);
    assert([v.x,v.y,v.z].every(Number.isFinite),'Merchandise contains non-finite geometry');
    point.add(v);mapped.push(decode(texture,uv.getX(k),uv.getY(k)));
   }
   point.multiplyScalar(1/3);
   assert(mapped.every(entry=>entry.item===mapped[0].item),'A merchandise triangle crosses product atlas cells');
   assert(mapped.every(entry=>entry.screen===mapped[0].screen),'A TV triangle crosses screenshot atlas cells');
   assert(mapped.every(entry=>entry.tag===mapped[0].tag),'A merchandise triangle crosses artwork and label regions');
   triangles.push({node,item:mapped[0].item,screen:mapped[0].screen,tag:mapped[0].tag,p:grid([point.x,point.z]),y:point.y});
  }
 }
});
assert.equal(atlasTextures.size,1,'Both retail periods should share one merchandise atlas');
assert(retailMeshes.size>0&&triangles.length>0,'No physical merchandise was constructed');
const [atlas]=atlasTextures,drawnLabels=new Set(canvasRecords.get(atlas.image).text);
for(const item of allStockItems)assert(drawnLabels.has(item.name),'Atlas label was never drawn for '+item.name);

function assertVisibleEra(era){
 const visibleNodes=new Set();parent.traverseVisible(node=>visibleNodes.add(node));
 assert.equal(era.group.visible,true,era.label+' retail group is hidden');
 assert.equal(eras.find(other=>other!==era).group.visible,false,'Inactive retail group is visible');
 const visible=triangles.filter(record=>visibleNodes.has(record.node));
 const displayed=new Set(visible.filter(record=>record.item).map(record=>record.item));
 sameMembers(displayed,era.items,era.label+' actual visible UVs must match selected stock');
 if(!era.photo)for(const item of displayed)assert(!ninetiesOnly.has(item),'1990s-only merchandise leaked into 1980s geometry: '+item.name);
 for(const room of retailRooms){
  const tags=visible.filter(record=>record.tag&&record.y>room.level*RISE+.4&&record.y<room.level*RISE+2.5&&inside(...record.p,room.poly));
  const displayedHere=new Set(tags.map(record=>record.item));
  const stock=stockFor(room.id,era.finish);
  const labeled=[144,375].includes(room.id)?[]:room.id===238?stock?.items.filter(item=>item.model):stock?.items;
  sameMembers(displayedHere,new Set(labeled||[]),era.label+' '+room.id+' actual shelf labels must match its intended products');
  if([144,238,375].includes(room.id)&&stock){
   const shelfArt=visible.filter(record=>record.item&&!record.tag&&!record.item.model&&
    record.y>room.level*RISE+.4&&record.y<room.level*RISE+2.5&&inside(...record.p,room.poly));
   sameMembers(new Set(shelfArt.map(record=>record.item)),new Set(stock.items.filter(item=>!item.model)),
    era.label+' '+room.id+' must show every selected cover without redundant shelf tags');
   if(room.id===238){
    const screens=visible.filter(record=>record.screen&&inside(...record.p,room.poly));
    sameMembers(new Set(screens.map(record=>record.screen)),new Set(softwareScreensFor(era.finish)),
     era.label+' Software Etc. CRTs must show the correct three gameplay stills');
   }
  }
 }
 const [cx,cz]=electronicsStop.target;
 const endcap=visible.filter(record=>record.tag&&record.y>.4&&record.y<2.3&&Math.abs(record.p[0]-cx)*SCALE<1.75&&Math.abs((record.p[1]-cz)*SCALE-.44)<.02);
 sameMembers(new Set(endcap.map(record=>record.item)),new Set(stockFor('electronics',era.finish).items),
  era.label+' Robinson’s endcap must physically display every selected game');
 return displayed.size;
}

function snapshot(){
 const nodes=new Set(),geometries=new Set(),attributes=new Set(),buffers=new Set(),materials=new Set(),textures=new Set();
 parent.traverse(node=>{
  nodes.add(node);
  if(node.geometry){
   geometries.add(node.geometry);
   for(const attr of [...Object.values(node.geometry.attributes),node.geometry.index].filter(Boolean)){
    attributes.add(attr);buffers.add((attr.array||attr.data?.array).buffer);
   }
  }
  for(const material of materialList(node)){
   materials.add(material);
   for(const value of Object.values(material))if(value?.isTexture)textures.add(value);
  }
 });
 return {nodes,geometries,attributes,buffers,materials,textures,canvases:new Set(canvases)};
}
function unchanged(before,after){
 for(const key of Object.keys(before)){
  assert.equal(after[key].size,before[key].size,key+' count changed during era switches');
  for(const value of before[key])assert(after[key].has(value),key+' identity changed during era switches');
 }
}
function geometryFingerprint(){
 const hash=createHash('sha256');
 for(const node of retailMeshes)for(const name of ['position','uv']){
  const array=node.geometry.attributes[name].array;
  hash.update(Buffer.from(array.buffer,array.byteOffset,array.byteLength));
 }
 return hash.digest('hex');
}
// Prewarm both existing floor-map choices before taking per-era resource baselines.
model.setFinish(false);const earlyCount=assertVisibleEra(eras[0]),earlyResources=snapshot();
model.setFinish(true);const lateCount=assertVisibleEra(eras[1]),lateResources=snapshot();
const resources=[earlyResources,lateResources],canvasCount=canvases.length,fingerprint=geometryFingerprint();
for(let i=0;i<20;i++){
 const index=i%2,era=eras[index];model.setFinish(era.photo);assertVisibleEra(era);
 unchanged(resources[index],snapshot());
 assert.equal(canvases.length,canvasCount,'Retail era switch allocated a new canvas');
}
assert.equal(geometryFingerprint(),fingerprint,'Switching periods modified merchandise positions or UVs in place');
console.log('Production buildMall passed: merchandise UVs match each era; Comic City shows every comic cover; Software Etc. retains its covers, console labels and gameplay stills.');
console.log('Shared Comic City/Software Etc./KB Toys/Sam Goody and original B. Dalton books/Licorice Pizza passed.');
console.log('Era selection, the explicit original-shop NES collection, complete shelf groups, Robinson’s endcap and shelf collisions passed.');
console.log('Twenty era flips preserved scene, geometry, buffer, material, texture and canvas identities.');
console.log(JSON.stringify({catalogueItems:allStockItems.length,visible1980s:earlyCount,visible1990s:lateCount,
 atlasSize:[atlas.image.width,atlas.image.height],merchandiseTriangles:triangles.length,shelfSamples,floorSamples,totalCanvases:canvasCount}));
console.log('This is a Node geometry/state regression check, not a GPU render or visual-appearance test.');
