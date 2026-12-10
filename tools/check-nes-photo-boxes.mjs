#!/usr/bin/env node
// Exercise the real asynchronous photo loader, shelf atlas and browse renderer.
// Canvas pixels are rasterized locally; this is not a browser/GPU performance test.
import assert from 'node:assert/strict';
import {createRequire} from 'node:module';
import {readFileSync} from 'node:fs';
import {resolve} from 'node:path';
import {fileURLToPath} from 'node:url';
import {createHash} from 'node:crypto';
import vm from 'node:vm';
import * as T from '../dist/vendor/three.module.min.js';

const runtime=process.env.CODEX_PRIMARY_RUNTIME_NODE_MODULES||'/opt/codex/runtimes/codex-primary-runtime/dependencies/node/node_modules';
const require=createRequire(resolve(runtime,'nes-photo-check-loader.cjs'));
const {createCanvas,Image:NativeImage}=require('@napi-rs/canvas');
const hash=bytes=>createHash('sha256').update(bytes).digest('hex');
const pixels=canvas=>canvas.getContext('2d').getImageData(0,0,canvas.width,canvas.height).data;
let requests=0,startLoad,loadedImage,sourceUrl,finishLoad,failLoad;
const loaded=new Promise((accept,reject)=>{finishLoad=accept;failLoad=reject});
class DeferredImage extends NativeImage{
 set src(value){
  requests++;sourceUrl=value;loadedImage=this;
  const onload=this.onload,onerror=this.onerror;
  this.onload=(...args)=>{try{onload?.apply(this,args);finishLoad()}catch(error){failLoad(error)}};
  this.onerror=(...args)=>{onerror?.apply(this,args);failLoad(args[0])};
  // Hold the first request until shelves and an open reader have fallback art.
  startLoad=()=>{super.src=readFileSync(fileURLToPath(value))};
 }
 get src(){return super.src}
}
const eventHandlers=new Map();let artworkEvents=0;
globalThis.Image=DeferredImage;
globalThis.document={createElement:tag=>{assert.equal(tag,'canvas');return createCanvas(1,1)}};
globalThis.window={
 addEventListener(type,handler){eventHandlers.set(type,handler)},
 dispatchEvent(event){artworkEvents++;eventHandlers.get(event.type)?.(event);return true}
};
const {nesPhotoAtlas,nesPhotoBoxes,onNESPhotoReady}=await import('../dist/nes-photo-boxes.mjs');
const {nesPhotoStock,gameStock,gameStock1980s,gameStock1990s}=await import('../dist/stock-games.mjs');
const {allStockItems,stockFor}=await import('../dist/store-stock.mjs');
const {createFavoriteDisplays}=await import('../dist/store-windows.mjs');
const {retailRooms}=await import('../dist/plan.mjs');
const provenance=JSON.parse(readFileSync(new URL('./reference/nes-photo-boxes-147.json',import.meta.url),'utf8'));
assert.equal(nesPhotoBoxes.length,15);assert.equal(nesPhotoStock.length,15);
assert.equal(nesPhotoAtlas.width,provenance.asset.width);assert.equal(nesPhotoAtlas.height,provenance.asset.height);
for(const [i,spec] of nesPhotoBoxes.entries()){
 const source=provenance.entries[i],item=nesPhotoStock[i];
 assert.equal(spec.name,source.title);assert.equal(spec.year,source.releaseYear);
 assert.deepEqual(spec.rect,source.rect);assert.equal(item.nesPhoto,spec);
 assert(Math.abs(item.size[0]/item.size[1]-192/272)<1e-12);
 assert.equal(allStockItems.filter(candidate=>candidate===item).length,1);
}
// Existing products remain the same inventory objects, with their saved order intact.
for(const name of ['Tetris','Castlevania','Contra','Super Mario Bros. 3',"Kirby's Adventure"]){
 const original=[...gameStock,...gameStock1980s,...gameStock1990s].find(item=>item.name===name);
 assert.strictEqual(nesPhotoStock.find(item=>item.name===name),original);
}
const room=retailRooms.find(room=>room.id===238);
for(const [finish,count] of [['brick',10],['photo',15]]){
 const stock=stockFor(238,finish),photos=stock.items.filter(item=>item.nesPhoto);
 assert.equal(photos.length,count);assert.equal(new Set(stock.items).size,stock.items.length);
 if(finish==='brick')assert(photos.every(item=>item.year<1990));
 const displayed=new Set(stock.groups.flat().map(index=>stock.items[index]));
 for(const item of photos)assert(displayed.has(item),item.name+' needs a shelf position');
 stock.groups.forEach((indices,index)=>{
  const length=room.racks[index].length;
  const columns=Math.max(Math.ceil(indices.length/2),Math.floor((length-1.04)/.84),2);
  for(const itemIndex of indices)assert(stock.items[itemIndex].size[0]<(length-1.04)/columns,
   stock.items[itemIndex].name+' must fit its shelf slot');
 });
}

const textures=new Set(),noop=()=>{};
const displays=createFavoriteDisplays({
 add(_geometry,material){if(material.map)textures.add(material.map)},
 at:(p,y)=>new T.Vector3(p[0],y,p[1]),
 material:(_name,color,options)=>new T.MeshStandardMaterial({color,...options}),
 box:noop,panel:noop,sign:noop,shape:noop,cylinder:noop,mountedLettering:noop
});
displays.window(238,(u,depth=0)=>[u*10,depth],5,2,0,0,1,'photo');
assert.equal(textures.size,1,'All shelf fronts must use one shared GPU texture');
const texture=[...textures][0],atlasCanvas=texture.image,initialVersion=texture.version;
assert(atlasCanvas.width<=2048&&atlasCanvas.height<=2048);
const initialAtlasHash=hash(pixels(atlasCanvas));
assert.equal(requests,1,'Drawing many boxes must request only one image');

// Execute the production reader and its event listener in a small DOM adapter.
const walk=readFileSync(new URL('../dist/walk.mjs',import.meta.url),'utf8');
const showItem=walk.match(/function showItem\(index\)\{[\s\S]*?\n\}/)?.[0];
const refresh=walk.match(/window\.addEventListener\('galleria:stock-artwork',[\s\S]*?\n\}\);/)?.[0];
assert(showItem&&refresh,'Find the production shelf reader and photo-ready listener');
const art=createCanvas(1,1),attributes={};art.setAttribute=(key,value)=>{attributes[key]=value};
const elements={
 'stock-content':{hidden:false},'stock-select':{selectedIndex:0},'stock-name':{},
 'stock-detail':{},'stock-count':{},'stock-art':art
};
const context=vm.createContext({window:globalThis.window,$:id=>elements[id],stockFor,
 browsing:{id:238},finishChoice:{value:'photo'},panel:{open:true},dirty:false});
const initialSelection=stockFor(238,'photo').items.indexOf(nesPhotoStock[0]);
vm.runInContext(showItem+'\n'+refresh+'\nshowItem('+initialSelection+');',context);
const initialReaderHash=hash(pixels(art)),selectedName=elements['stock-name'].textContent;
let readyCalls=0;onNESPhotoReady(()=>{readyCalls++});
assert.equal(requests,1);
startLoad();await loaded;
assert.equal(loadedImage.width,980);assert.equal(loadedImage.height,828);
assert.equal(sourceUrl,nesPhotoAtlas.source);assert.equal(requests,1);assert.equal(readyCalls,1);
assert.equal(artworkEvents,1);assert(context.dirty);
assert.strictEqual(texture.image,atlasCanvas);assert.equal(texture.version,initialVersion+1);
assert.notEqual(hash(pixels(atlasCanvas)),initialAtlasHash,'The original shelf texture must repaint');
assert.notEqual(hash(pixels(art)),initialReaderHash,'An already-open reader must repaint after decoding');
assert.equal(elements['stock-name'].textContent,selectedName,'Loading must preserve the selected title');
assert.equal(attributes['aria-label'],selectedName+' original NES box cover');
onNESPhotoReady(()=>{readyCalls++});assert.equal(readyCalls,2);assert.equal(requests,1);

for(const item of nesPhotoStock){
 const actual=createCanvas(192,272),expected=createCanvas(192,272);
 item.art(actual.getContext('2d'),192,272);
 expected.getContext('2d').drawImage(loadedImage,...item.nesPhoto.rect,0,0,192,272);
 assert.equal(hash(pixels(actual)),hash(pixels(expected)),item.name+' must draw its exact photo crop');
}
// A closed reader is left alone while the next world render is requested.
context.panel.open=false;context.dirty=false;const readerHash=hash(pixels(art));
eventHandlers.get('galleria:stock-artwork')();
assert(context.dirty);assert.equal(hash(pixels(art)),readerHash);
console.log('All 15 supplied NES crops, era selection, shelf spacing and shared-image loading passed.');
console.log('Delayed decoding repainted the existing shelf texture and open reader without changing the selection.');
console.log(JSON.stringify({photoRequests:requests,photos1980s:10,photos1990s:15,
 catalogueItems:allStockItems.length,atlasSize:[atlasCanvas.width,atlasCanvas.height],gpuTextures:textures.size}));
