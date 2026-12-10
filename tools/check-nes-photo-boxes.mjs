#!/usr/bin/env node
// Exercise the shared photo/cover/screenshot loader, shelf atlas and browse renderer.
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
let requests=0;const pending=new Map();
class DeferredImage extends NativeImage{
 set src(value){
  requests++;assert(!pending.has(value),'Each artwork source should be requested only once');
  let finishLoad,failLoad;
  const ready=new Promise((accept,reject)=>{finishLoad=accept;failLoad=reject});
  const onload=this.onload,onerror=this.onerror;
  this.onload=(...args)=>{try{onload?.apply(this,args);finishLoad()}catch(error){failLoad(error)}};
  this.onerror=(...args)=>{onerror?.apply(this,args);failLoad(args[0])};
  // Hold each request until shelves and an open reader have fallback artwork.
  pending.set(value,{image:this,ready,start:()=>{super.src=readFileSync(fileURLToPath(value))}});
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
const {gameCoverAtlas,gameCovers,gameScreenAtlas,gameScreens}=await import('../dist/game-art-data.mjs');
const {softwareDemoScreens}=await import('../dist/software-game-art.mjs');
const {nesPhotoStock,gameStock,gameStock1980s,gameStock1990s}=await import('../dist/stock-games.mjs');
const {gameStockExpansion1990s}=await import('../dist/stock-games-1990s.mjs');
const {allStockItems,stockFor}=await import('../dist/store-stock.mjs');
const {createFavoriteDisplays}=await import('../dist/store-windows.mjs');
const {retailRooms,SCALE}=await import('../dist/plan.mjs');
const provenance=JSON.parse(readFileSync(new URL('./reference/nes-photo-boxes-147.json',import.meta.url),'utf8'));
const sourcedArt=JSON.parse(readFileSync(new URL('./reference/software-artwork-149.json',import.meta.url),'utf8'));
assert.equal(nesPhotoBoxes.length,15);assert.equal(nesPhotoStock.length,15);
assert.equal(gameCovers.length,44);assert.equal(gameScreens.length,6);assert.equal(sourcedArt.release,149);
for(const spec of [...gameCovers,...gameScreens]){
 const source=sourcedArt.entries.find(entry=>entry.id===spec.id);
 assert(source,'Every sourced artwork must have current provenance');
 assert.equal(spec.name,source.name);assert.equal(spec.platform,source.platform);assert.deepEqual(spec.rect,source.rect);
}
assert.equal(nesPhotoAtlas.width,provenance.asset.width);assert.equal(nesPhotoAtlas.height,provenance.asset.height);
for(const [i,spec] of nesPhotoBoxes.entries()){
 const source=provenance.entries[i],item=nesPhotoStock[i];
 assert.equal(spec.name,source.title);assert.equal(spec.year,source.releaseYear);
 assert.deepEqual(spec.rect,source.rect);assert.equal(item.nesPhoto,spec);
 assert(Math.abs(item.size[0]/item.size[1]-192/272)<1e-12);
 assert.equal(allStockItems.filter(candidate=>candidate===item).length,1);
 assert.strictEqual(item.coverArt.atlas,nesPhotoAtlas,'The supplied photograph must remain the cover source');
}
const games=[...new Set([...stockFor(238,'brick').items,...stockFor(238,'photo').items])].filter(item=>!item.model);
assert.equal(games.length,59);assert(games.every(item=>item.coverArt),'Every Software Etc. game needs a real cover');
for(const spec of gameCovers){
 const item=games.find(item=>item.name===spec.name&&item.platform===spec.platform);
 assert(item&&!item.nesPhoto,'Internet art should cover each remaining game, not replace supplied photos');
 assert.strictEqual(item.coverArt.atlas,gameCoverAtlas);assert.deepEqual(item.coverArt.rect,spec.rect);
 assert(Math.abs(item.size[0]/item.size[1]-spec.rect[2]/spec.rect[3])<1e-12);
}
for(const source of [nesPhotoAtlas,gameCoverAtlas,gameScreenAtlas])assert(source.width<=2048&&source.height<=2048);
// Existing products remain the same inventory objects, with their saved order intact.
for(const name of ['Tetris','Castlevania','Contra','Super Mario Bros. 3',"Kirby's Adventure"]){
 const original=[...gameStock,...gameStock1980s,...gameStock1990s].find(item=>item.name===name);
 assert.strictEqual(nesPhotoStock.find(item=>item.name===name),original);
}
const room=retailRooms.find(room=>room.id===238);
for(const item of gameStockExpansion1990s){
 assert(stockFor(238,'photo').items.includes(item)&&!stockFor(238,'brick').items.includes(item));
 assert(item.year>=1990&&item.year<2000);
}
assert.equal(stockFor(238,'photo').items[stockFor(238,'photo').featured].name,'Mortal Kombat Trilogy');
for(const [finish,count] of [['brick',15],['photo',0]]){
 const stock=stockFor(238,finish),photos=stock.items.filter(item=>item.nesPhoto);
 assert.equal(photos.length,count);assert.equal(new Set(stock.items).size,stock.items.length);
 if(finish==='brick')assert(stock.nesGenerationCollection&&photos.every(item=>item.year===item.nesPhoto.year),
  'The original-shop NES collection must retain every true release year');
 const displayed=new Set(stock.groups.flat().map(index=>stock.items[index]));
 for(const item of photos)assert(displayed.has(item),item.name+' needs a shelf position');
 stock.groups.forEach((indices,index)=>{
  if(index===1){assert.equal(indices.length,2);assert(indices.every(i=>stock.items[i].model));return}
  const length=room.racks[index].length;
  const columns=Math.max(Math.ceil(indices.length/2),Math.floor((length-1.04)/.84),2);
  for(const itemIndex of indices)assert(stock.items[itemIndex].size[0]<(length-1.04)/columns,
   stock.items[itemIndex].name+' must fit its shelf slot');
 });
}

const textures=new Set(),surfaces=[],noop=()=>{},modelCalls=[],consoleShapes=[];
let activeConsole=null,activeFinish=null;
const models=new Map([...new Set([...stockFor(238,'brick').items,...stockFor(238,'photo').items])]
 .filter(item=>item.model).map(item=>[item,item.model]));
for(const [item,model] of models)item.model=helpers=>{
 modelCalls.push({item,finish:activeFinish});activeConsole=item;
 try{model(helpers)}finally{activeConsole=null}
};
function consoleShape(p,y,w,h,d){if(activeConsole)consoleShapes.push({item:activeConsole,finish:activeFinish,p,y,w,h,d})}
const displays=createFavoriteDisplays({
 add(geometry,material,position,_rotation,scale){
  if(material.map){textures.add(material.map);surfaces.push({geometry,scale,position,texture:material.map})}
  else if(activeConsole)consoleShape([position.x,position.z],position.y,scale.x*2,scale.y*2,scale.z*2);
 },
 at:(p,y)=>new T.Vector3(p[0],y,p[1]),
 material:(_name,color,options)=>new T.MeshStandardMaterial({color,...options}),
 box:(p,y,w,h,d)=>consoleShape(p,y,w,h,d),
 cylinder:(p,y,r,h)=>consoleShape(p,y,r*2,h,r*2),
 panel:noop,sign:noop,shape:noop,mountedLettering:noop
});
displays.window(238,(u,depth=0)=>[u*10,depth],5,2,0,0,1,'photo');
displays.window(238,(u,depth=0)=>[u*10,depth],5,2,0,0,1,'brick');
assert.equal(modelCalls.length,0,'Software window products must not duplicate the central consoles');
assert.equal(textures.size,1,'All shelf fronts must use one shared GPU texture');
const texture=[...textures][0],atlasCanvas=texture.image,initialVersion=texture.version;
assert(atlasCanvas.width<=2048&&atlasCanvas.height<=2048);
for(const finish of ['brick','photo']){
 activeFinish=finish;const start=surfaces.length;displays.interior(room,0,finish);
 const screens=[],labels=[];
 const rack=room.racks[1],tx=(rack.b[0]-rack.a[0])*SCALE/rack.length,tz=(rack.b[1]-rack.a[1])*SCALE/rack.length;
 const local=p=>{const x=(p[0]-rack.a[0])*SCALE,z=(p[1]-rack.a[1])*SCALE;return {along:x*tx+z*tz,depth:-x*tz+z*tx}};
 const calls=modelCalls.filter(call=>call.finish===finish);
 assert.equal(calls.length,2);assert.equal(new Set(calls.map(call=>call.item)).size,2,'Each console appears exactly once');
 for(const shape of consoleShapes.filter(shape=>shape.finish===finish)){
  const p=local(shape.p);
  assert(p.depth-shape.d/2>=0&&p.depth+shape.d/2<.57,'Console and controller geometry must stay inside the existing collision strip');
  assert(Math.abs(p.along-rack.length/2)+shape.w/2<1.21,'Console geometry must fit the centered counter');
  assert(shape.y-shape.h/2>=1.27-1e-9&&shape.y+shape.h/2<1.50,'Console geometry must sit on its raised plinth');
 }
 for(const surface of surfaces.slice(start)){
  const uv=surface.geometry.attributes.uv,columns=texture.userData.atlasColumns,cell=atlasCanvas.width/columns;
  const x=uv.getX(0)*atlasCanvas.width,y=(1-uv.getY(0))*atlasCanvas.height;
  const index=Math.floor(y/cell)*columns+Math.floor(x/cell);
  const item=allStockItems[index],tag=item&&(y%cell)/cell*256>200;
  const p=local([surface.position.x,surface.position.z]);
  if(tag){labels.push(item);assert(item.model);assert(Math.abs(p.depth-.552)<1e-9);assert.equal(surface.position.y,1.06)}
  if(item&&!tag)assert(!(Math.abs(p.along-rack.length/2)<1.21&&p.depth>=0&&p.depth<.57),
   'Game boxes must not occupy the central console display');
  const screen=texture.userData.demoScreens[index-allStockItems.length];
  if(!screen)continue;
  screens.push(screen);assert.equal(screen.era,finish);
  const aspect=screen.displayAspect||screen.rect[2]/screen.rect[3];
  assert(Math.abs(surface.scale.x/surface.scale.y-aspect)<1e-12,'CRT art must preserve its intended display aspect');
  assert(surface.scale.x<=.447&&surface.scale.y<=.29,'Gameplay art must fit inside the existing CRT');
 }
 assert.equal(screens.length,3);assert.equal(new Set(screens).size,3);
 assert.equal(labels.length,2);assert.equal(new Set(labels).size,2,'Each central console needs one clear name/date plate');
}
for(const [item,model] of models)item.model=model;
const initialAtlasHash=hash(pixels(atlasCanvas));
assert.equal(requests,3,'Photos, remaining covers and screens must each share one image');
for(const source of [nesPhotoAtlas,gameCoverAtlas,gameScreenAtlas])assert(pending.has(source.source));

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
 browsing:{id:238},finishChoice:{value:'brick'},panel:{open:true},dirty:false});
const initialSelection=stockFor(238,'brick').items.indexOf(nesPhotoStock[0]);
vm.runInContext(showItem+'\n'+refresh+'\nshowItem('+initialSelection+');',context);
const initialReaderHash=hash(pixels(art)),selectedName=elements['stock-name'].textContent;
let readyCalls=0;onNESPhotoReady(()=>{readyCalls++});
const photoLoad=pending.get(nesPhotoAtlas.source);photoLoad.start();await photoLoad.ready;
const loadedImage=photoLoad.image;
assert.equal(loadedImage.width,980);assert.equal(loadedImage.height,828);
assert.equal(requests,3);assert.equal(readyCalls,1);
assert.equal(artworkEvents,1);assert(context.dirty);
assert.strictEqual(texture.image,atlasCanvas);assert.equal(texture.version,initialVersion+1);
assert.notEqual(hash(pixels(atlasCanvas)),initialAtlasHash,'The original shelf texture must repaint');
assert.notEqual(hash(pixels(art)),initialReaderHash,'An already-open reader must repaint after decoding');
assert.equal(elements['stock-name'].textContent,selectedName,'Loading must preserve the selected title');
assert.equal(attributes['aria-label'],selectedName+' original NES box cover');
onNESPhotoReady(()=>{readyCalls++});assert.equal(readyCalls,2);assert.equal(requests,3);

// The same reader refreshes a newly sourced cover without losing its metadata.
context.finishChoice.value='brick';vm.runInContext('showItem(0);',context);
const pendingCoverHash=hash(pixels(art)),coverName=elements['stock-name'].textContent;
const coverLoad=pending.get(gameCoverAtlas.source);coverLoad.start();await coverLoad.ready;
assert.notEqual(hash(pixels(art)),pendingCoverHash);
assert.equal(elements['stock-name'].textContent,coverName);
assert.equal(attributes['aria-label'],coverName+' original game box cover');
assert.equal(artworkEvents,2);assert.equal(texture.version,initialVersion+2);
const loadedReaderHash=hash(pixels(art));
const screenLoad=pending.get(gameScreenAtlas.source);screenLoad.start();await screenLoad.ready;
assert.equal(hash(pixels(art)),loadedReaderHash,'Loading a TV image must not change the selected cover');
assert.equal(artworkEvents,3);assert.equal(texture.version,initialVersion+3);
assert.strictEqual(texture.image,atlasCanvas);assert.equal(requests,3);

for(const item of [...games,...softwareDemoScreens]){
 const spec=item.coverArt||item,source=pending.get(spec.atlas.source).image;
 const [x,y,w,h]=spec.rect;
 assert(x>=2&&y>=2&&x+w<=source.width-2&&y+h<=source.height-2,'Every artwork crop needs its edge gutter');
 const actual=createCanvas(w,h),expected=createCanvas(w,h);
 item.art(actual.getContext('2d'),w,h);
 expected.getContext('2d').drawImage(source,x,y,w,h,0,0,w,h);
 assert.equal(hash(pixels(actual)),hash(pixels(expected)),item.name+' must draw its exact artwork crop');
}
// A closed reader is left alone while the next world render is requested.
context.panel.open=false;context.dirty=false;const readerHash=hash(pixels(art));
eventHandlers.get('galleria:stock-artwork')();
assert(context.dirty);assert.equal(hash(pixels(art)),readerHash);
console.log('All 15 supplied photos, 44 further box covers and six gameplay crops passed with original aspect ratios.');
console.log('Both eras show one prominent instance of each console, centered under the TVs with clear labels and unchanged collision bounds.');
console.log('Three delayed sources repainted the same shelf texture and open reader without changing the selection.');
console.log(JSON.stringify({sourceImages:requests,gameCovers:games.length,gameplayScreens:softwareDemoScreens.length,photos1980s:15,photos1990s:0,
 catalogueItems:allStockItems.length,atlasSize:[atlasCanvas.width,atlasCanvas.height],gpuTextures:textures.size}));
