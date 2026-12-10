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
const {comicCoverAtlas,comicCovers}=await import('../dist/comic-art-data.mjs');
const {comicExpansion80,comicExpansion90}=await import('../dist/stock-comics-expanded.mjs');
const {comicMainstream80,comicMainstream90}=await import('../dist/stock-comics-mainstream.mjs');
const {softwareDemoScreens}=await import('../dist/software-game-art.mjs');
const {nesPhotoStock,gameStock,gameStock1980s,gameStock1990s}=await import('../dist/stock-games.mjs');
const {gameStockExpansion1990s}=await import('../dist/stock-games-1990s.mjs');
const {allStockItems,stockFor}=await import('../dist/store-stock.mjs');
const {createFavoriteDisplays}=await import('../dist/store-windows.mjs');
const {retailRooms,SCALE}=await import('../dist/plan.mjs');
const provenance=JSON.parse(readFileSync(new URL('./reference/nes-photo-boxes-147.json',import.meta.url),'utf8'));
const sourcedArt=JSON.parse(readFileSync(new URL('./reference/software-artwork-149.json',import.meta.url),'utf8'));
const comicArt=JSON.parse(readFileSync(new URL('./reference/comic-artwork-151.json',import.meta.url),'utf8'));
const comicSources=JSON.parse(readFileSync(new URL('./reference/comic-artwork-151-sources.json',import.meta.url),'utf8'));
assert.equal(nesPhotoBoxes.length,15);assert.equal(nesPhotoStock.length,15);
assert.equal(gameCovers.length,44);assert.equal(gameScreens.length,6);assert.equal(sourcedArt.release,149);
assert.equal(comicCovers.length,44);assert.equal(comicArt.release,151);
assert.equal(new Set(comicCovers.map(spec=>spec.name)).size,44,'Each original comic front needs one issue identity');
const retiredComic=/Watchmen|Dark Knight Returns/i;
assert(!comicCovers.some(spec=>retiredComic.test(spec.name)),'Removed covers must not be loaded in the comic source sheet');
assert(!allStockItems.some(item=>retiredComic.test(item.name)),'Removed comics must not remain in the atlas catalogue');
assert.equal(comicCoverAtlas.width,comicArt.atlas.width);assert.equal(comicCoverAtlas.height,comicArt.atlas.height);
assert.equal(hash(readFileSync(fileURLToPath(comicCoverAtlas.source))),comicArt.atlas.sha256);
for(const spec of comicCovers){
 const source=comicArt.entries.find(entry=>entry.id===spec.id);
 assert(source,'Every original comic cover must have source provenance');
 assert.equal(spec.name,source.name);assert.deepEqual(spec.rect,source.rect);
}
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
const comics=[...stockFor(144,'brick').items,...stockFor(144,'photo').items];
assert.equal(comics.length,44);assert.equal(new Set(comics).size,44);
assert(comics.every(item=>item.coverArt),'Every Comic City issue needs an original cover scan');
for(const spec of comicCovers){
 const item=comics.find(item=>item.name===spec.name);assert(item,'Every sourced issue must be in Comic City');
 assert.strictEqual(item.coverArt.atlas,comicCoverAtlas);assert.deepEqual(item.coverArt.rect,spec.rect);
 assert(Math.abs(item.size[0]/item.size[1]-spec.rect[2]/spec.rect[3])<1e-12);
}
for(const item of [...comicMainstream80,...comicMainstream90]){
 const source=comicSources.entries.find(entry=>entry.name===item.name);
 assert(source,'Every added issue needs verified source metadata');
 assert.equal(item.year,source.runtimeYear);assert.equal(item.era,source.era==='brick'?'1980s':'1990s');
 assert.equal(item.coverYear,source.coverYear||Number(source.coverDate.slice(0,4)));
 if(item.year!==item.coverYear)assert(item.detail.includes(String(item.year))&&item.detail.includes(String(item.coverYear)),
  item.name+' must distinguish its release and cover years');
}
for(const [finish,additions,count] of [['brick',[...comicExpansion80,...comicMainstream80],20],['photo',[...comicExpansion90,...comicMainstream90],24]]){
 const stock=stockFor(144,finish);assert.equal(stock.items.length,count);
 for(const item of additions){assert(stock.items.includes(item));assert.equal(item.era,finish==='brick'?'1980s':'1990s')}
 const comicRoom=retailRooms.find(room=>room.id===144);
 for(const [side,indices] of stock.groups.entries()){
  const length=comicRoom.racks[side].length,columns=Math.max(Math.ceil(indices.length/2),Math.floor((length-1.04)/.84),2);
  for(const i of indices)assert(stock.items[i].size[0]<(length-1.04)/columns,stock.items[i].name+' must fit its comic shelf slot');
 }
}
const inferno=stockFor(144,'photo').items.find(item=>item.name==='Uncanny X-Men #241 · Inferno');
assert(inferno?.backIssue&&inferno.year===1988&&inferno.coverYear===1989&&inferno.detail.includes('Jared remembers'));
for(const source of [nesPhotoAtlas,gameCoverAtlas,gameScreenAtlas,comicCoverAtlas])assert(source.width<=2048&&source.height<=2048);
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

const textures=new Set(),surfaces=[],noop=()=>{},modelCalls=[],consoleShapes=[],signs=[],longBoxShapes=[];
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
 material:(name,color,options)=>{const material=new T.MeshStandardMaterial({color,...options});material.name=name;return material},
 box:(p,y,w,h,d,material,yaw)=>{
  consoleShape(p,y,w,h,d);
  if(material?.name.startsWith('Comic long-box'))longBoxShapes.push({p,y,w,h,d,yaw,material:material.name,finish:activeFinish});
 },
 cylinder:(p,y,r,h)=>consoleShape(p,y,r*2,h,r*2),
 panel:noop,sign:(...args)=>signs.push({text:args[4],finish:activeFinish}),shape:noop,mountedLettering:noop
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
// Every issue remains upright on the shelves; the lower strips now contain
// closed long boxes. Source proportions also survive the upper framed displays.
const comicRoom=retailRooms.find(room=>room.id===144);
const featuredComicNames={brick:['Avengers #223','Fantastic Four #249','Justice League of America #200'],
 photo:['Avengers #1 (1998)','Fantastic Four #1 (1998)','JLA #1']};
for(const finish of ['brick','photo']){
 activeFinish=finish;const start=surfaces.length;displays.interior(comicRoom,0,finish);
 const shown=new Set(),upright=new Set(),framed=[];
 for(const surface of surfaces.slice(start)){
  const uv=surface.geometry.attributes.uv,columns=texture.userData.atlasColumns,cell=atlasCanvas.width/columns;
  const x=uv.getX(0)*atlasCanvas.width,y=(1-uv.getY(0))*atlasCanvas.height;
  const index=Math.floor(y/cell)*columns+Math.floor(x/cell),item=allStockItems[index];
  assert(comics.includes(item),'Comic City must display only its comic issues');
  assert((y%cell)/cell*256<200,'Comic City should not have redundant product tags');
  assert(stockFor(144,finish).items.includes(item),'Comic cover belongs to the current era');
  assert(Math.abs(surface.scale.x/surface.scale.y-item.size[0]/item.size[1])<1e-12,
   item.name+' must retain its original aspect on every visible comic surface');
  assert(surface.position.y-surface.scale.y/2>=.96-1e-9,'Closed lower boxes must not display individual comic contents');
  if(Math.abs(surface.position.y-2.29)<1e-9)framed.push(item.name);else upright.add(item);
  shown.add(item);
 }
 assert.equal(shown.size,stockFor(144,finish).items.length,'Every comic issue needs a visible cover');
 assert.equal(upright.size,stockFor(144,finish).items.length,'Every comic issue must remain upright on a shelf');
 assert.deepEqual(framed,featuredComicNames[finish],'The center frames must feature Avengers, Fantastic Four and Justice League/JLA');
 const shapes=longBoxShapes.filter(shape=>shape.finish===finish),rackCounts=[0,0,0];
 assert.equal(shapes.filter(shape=>shape.material==='Comic long-box cardboard').length,4);
 assert.equal(shapes.filter(shape=>shape.material==='Comic long-box lids').length,4);
 assert.equal(shapes.filter(shape=>shape.material==='Comic long-box handholds').length,8);
 for(const shape of shapes){
  const fits=comicRoom.racks.map((rack,index)=>{
   const tx=(rack.b[0]-rack.a[0])*SCALE/rack.length,tz=(rack.b[1]-rack.a[1])*SCALE/rack.length;
   const x=(shape.p[0]-rack.a[0])*SCALE,z=(shape.p[1]-rack.a[1])*SCALE,along=x*tx+z*tz,depth=-x*tz+z*tx;
   return Math.abs(shape.yaw-rack.yaw)<1e-9&&along-shape.w/2>=0&&along+shape.w/2<=rack.length&&
    depth-shape.d/2>=0&&depth+shape.d/2<=.57?index:-1;
  }).filter(index=>index>=0);
  assert.equal(fits.length,1,'Each long-box component must fit one existing shelf collision strip');
  assert(shape.y-shape.h/2>=.477-1e-9&&shape.y+shape.h/2<.87,'Closed long boxes must stay below the upright shelf');
  if(shape.material==='Comic long-box cardboard'){
   rackCounts[fits[0]]++;assert(shape.w/shape.d>3,'Comic long boxes should have a clearly elongated shape');
  }
 }
 assert.deepEqual(rackCounts,[1,2,1],'Place one closed box on each side wall and two on the center wall');
}
assert.equal(signs.filter(sign=>sign.text==='INFERNO  /  BACK ISSUES').length,1);
assert.equal(signs.find(sign=>sign.text==='INFERNO  /  BACK ISSUES').finish,'photo');
const initialAtlasHash=hash(pixels(atlasCanvas));
assert.equal(requests,4,'Photos, games, screens and comics must each share one image');
for(const source of [nesPhotoAtlas,gameCoverAtlas,gameScreenAtlas,comicCoverAtlas])assert(pending.has(source.source));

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
assert.equal(requests,4);assert.equal(readyCalls,1);
assert.equal(artworkEvents,1);assert(context.dirty);
assert.strictEqual(texture.image,atlasCanvas);assert.equal(texture.version,initialVersion+1);
assert.notEqual(hash(pixels(atlasCanvas)),initialAtlasHash,'The original shelf texture must repaint');
assert.notEqual(hash(pixels(art)),initialReaderHash,'An already-open reader must repaint after decoding');
assert.equal(elements['stock-name'].textContent,selectedName,'Loading must preserve the selected title');
assert.equal(attributes['aria-label'],selectedName+' original NES box cover');
onNESPhotoReady(()=>{readyCalls++});assert.equal(readyCalls,2);assert.equal(requests,4);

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
assert.strictEqual(texture.image,atlasCanvas);assert.equal(requests,4);

// A remembered back issue in the real reader refreshes from its local comic
// scan without losing its title, dates or place in the later collection.
context.browsing.id=144;context.finishChoice.value='photo';
const infernoIndex=stockFor(144,'photo').items.indexOf(inferno);
vm.runInContext('showItem('+infernoIndex+');',context);
const pendingComicHash=hash(pixels(art)),comicDetail=elements['stock-detail'].textContent;
const comicLoad=pending.get(comicCoverAtlas.source);comicLoad.start();await comicLoad.ready;
assert.notEqual(hash(pixels(art)),pendingComicHash);
assert.equal(elements['stock-name'].textContent,inferno.name);
assert.equal(elements['stock-detail'].textContent,comicDetail);
assert.equal(elements['stock-select'].selectedIndex,infernoIndex);
assert.equal(attributes['aria-label'],inferno.name+' original comic cover');
assert.equal(art.width,Math.round(560*inferno.size[0]/inferno.size[1]));assert.equal(art.height,560);
assert.equal(artworkEvents,4);assert.equal(texture.version,initialVersion+4);
assert.strictEqual(texture.image,atlasCanvas);assert.equal(requests,4);

for(const item of [...games,...comics,...softwareDemoScreens]){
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
console.log('All 15 supplied photos, 44 further game covers, 44 original comic covers and six gameplay crops passed with original aspect ratios.');
console.log('Both eras show one prominent instance of each console, centered under the TVs with clear labels and unchanged collision bounds.');
console.log('Every comic remains upright with its source proportions; center frames feature Avengers, Fantastic Four and Justice League/JLA.');
console.log('Each era has four closed long boxes with fitted lids and handholds inside existing shelf strips; the Inferno marker remains.');
console.log('Four delayed sources repainted the same shelf texture and open reader without changing the selection.');
console.log(JSON.stringify({sourceImages:requests,gameCovers:games.length,comicCovers:comics.length,gameplayScreens:softwareDemoScreens.length,photos1980s:15,photos1990s:0,
 catalogueItems:allStockItems.length,atlasSize:[atlasCanvas.width,atlasCanvas.height],gpuTextures:textures.size,
 longBoxesPerEra:4,longBoxComponents:longBoxShapes.length,featuredComicNames}));
