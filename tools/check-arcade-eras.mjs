// Builds production Three.js geometry in Node. The canvas adapter records drawing
// commands and text; it does not rasterize pixels or exercise a browser/GPU.
import assert from 'node:assert/strict';
import {createHash} from 'node:crypto';
import * as T from '../dist/vendor/three.module.min.js';

const canvases=[];
const canvasRecords=new WeakMap();
function makeCanvas(){
 const canvas={width:0,height:0};
 const record={text:[],drawCalls:0,hash:createHash('sha256')};
 const trace=(method,args)=>{
  record.drawCalls++;
  record.hash.update(JSON.stringify([method,...args])+'\n');
 };
 const noop=()=>{};
 const gradient=()=>({addColorStop:noop});
 const state={
  canvas,
  createLinearGradient:gradient,
  createRadialGradient:gradient,
  createImageData:(width,height)=>({width,height,data:new Uint8ClampedArray(width*height*4)}),
  measureText:text=>({
   width:String(text).length*(parseFloat(String(state.font).match(/([\d.]+)px/)?.[1])||16)*.55,
   actualBoundingBoxAscent:73,actualBoundingBoxDescent:0
  }),
  fillRect(...args){
   // A full opaque background paint starts each scoreboard redraw. Other
   // canvases may use transparency; only the scoreboard's text is read below.
   if(args[0]===0&&args[1]===0&&args[2]>=canvas.width&&args[3]>=canvas.height)record.text=[];
   trace('fillRect',args);
  },
  fillText(text,...args){record.text.push(String(text));trace('fillText',[String(text),...args])},
  strokeText(text,...args){record.text.push(String(text));trace('strokeText',[String(text),...args])}
 };
 const methods=new Map();
 const context=new Proxy(state,{
  get(object,key){
   if(key in object)return object[key];
   if(!methods.has(key))methods.set(key,(...args)=>trace(String(key),args));
   return methods.get(key);
  },
  set(object,key,value){
   object[key]=value;
   if(typeof value==='string'||typeof value==='number')trace('set '+String(key),[value]);
   return true;
  }
 });
 canvas.getContext=type=>{assert.equal(type,'2d');return context};
 canvasRecords.set(canvas,record);canvases.push(canvas);return canvas;
}
globalThis.document={
 createElement:tag=>{assert.equal(tag,'canvas');return makeCanvas()},
 // Exterior signs use TextureLoader. Their browser image requests are outside
 // this geometry test, just as the recorded canvases above are not rasterized.
 createElementNS:(_namespace,tag)=>{
  assert.equal(tag,'img');
  return {addEventListener(){},removeEventListener(){}};
 }
};

const {arcadeGamesForEra,cabinetGames,games1980s,games1990s,thunderBlade,cabinetArtFor}=await import('../dist/arcade-art.mjs');
const {arcadeCabinetsForEra}=await import('../dist/plan.mjs');
const {buildMall}=await import('../dist/architecture.mjs');
const sorted=items=>[...items].sort();
const titles=games=>sorted(games.map(game=>game.title));
const expectedShared=['Galaga','Pac-Man'];
const favorites=[
 'Alien vs. Predator','Mortal Kombat','The Punisher',
 'Street Fighter Alpha: Warriors’ Dreams',
 'Super Street Fighter II: The New Challengers',
 'Teenage Mutant Ninja Turtles','X-Men','X-Men: Children of the Atom'
];
const eras=[
 {finish:'brick',label:'1980s',photo:false,games:games1980s,cutoff:1990},
 {finish:'photo',label:'1990s',photo:true,games:games1990s,cutoff:2000}
];
for(const era of eras){
 assert.strictEqual(arcadeGamesForEra(era.finish),era.games,era.label+' roster selector');
 assert.equal(era.games.length,20,era.label+' must have twenty upright games');
 assert.equal(new Set(era.games.map(game=>game.title)).size,20,era.label+' must have unique titles');
 for(const game of era.games){
  assert(Number.isInteger(game.year)&&game.year>0&&game.year<era.cutoff,
   era.label+' contains an invalid or future release: '+game.title+' ('+game.year+')');
  assert.equal(typeof game.scene,'function',game.title+' needs an attract scene');
 }
 const layout=arcadeCabinetsForEra(era.finish);
 assert.deepEqual(titles(layout.map(cabinet=>cabinet.game)),titles(era.games),era.label+' physical lineup');
 assert.equal(new Set(layout.map(cabinet=>cabinet.p.join(','))).size,20,era.label+' cabinet positions must be unique');
}
const earlyTitles=new Set(games1980s.map(game=>game.title));
assert.deepEqual(sorted(games1990s.filter(game=>earlyTitles.has(game.title)).map(game=>game.title)),expectedShared,
 'Only Pac-Man and Galaga should overlap among upright cabinets');
for(const title of favorites)assert(games1990s.some(game=>game.title===title),'Lost a requested 1990s favorite: '+title);
assert.equal(games1990s.find(game=>game.title==='Teenage Mutant Ninja Turtles').year,1989,'The original US TMNT is a 1989 carryover');
assert.equal(thunderBlade.title,'Thunder Blade');
assert.equal(thunderBlade.year,1987,'The 1990s room retains the older Thunder Blade game');
const allGames=new Map(cabinetGames.map(game=>[game.title,game]));
assert.equal(allGames.size,cabinetGames.length,'The artwork catalogue must not duplicate titles');
assert.deepEqual(sorted(allGames.keys()),sorted(new Set([...games1980s,...games1990s].map(game=>game.title))),
 'The catalogue must contain exactly the two displayed lineups');
for(const title of expectedShared){
 assert.strictEqual(games1980s.find(game=>game.title===title),games1990s.find(game=>game.title===title),
  title+' should share the same game object and artwork cache');
}

const parent=new T.Group();
const model=buildMall(parent);
parent.updateMatrixWorld(true);
const original=parent.getObjectByName('Original enclosed Galleria');
assert(original,'Production build must include the original mall');
const motionSeat=parent.getObjectByName('Thunder Blade motion seat');
assert(motionSeat,'Production build must retain the 1990s Thunder Blade cabinet');
const pinball=parent.getObjectByName('Felix the Cat pinball table');
assert(pinball,'The 1980s must contain the physical Felix pinball table');
for(const name of ['Felix pinball playfield','Felix pinball backglass'])assert(pinball.getObjectByName(name),'Missing physical pinball part: '+name);
// The sloped lower playfield must remain above the cabinet body. A flat case
// top previously buried the flippers and the drain beneath a beige rectangle.
const field=pinball.getObjectByName('Felix pinball playfield');
const lowerField=field.localToWorld(new T.Vector3(0,-.80,0));
const tableRay=new T.Raycaster(lowerField.clone().add(new T.Vector3(0,.30,0)),new T.Vector3(0,-1,0),0,.50);
const lowerHit=tableRay.intersectObject(pinball,true)[0];
assert.equal(lowerHit?.object.name,'Felix pinball playfield','The cabinet body must not occlude the lower playfield');
const materialList=node=>node.material?(Array.isArray(node.material)?node.material:[node.material]):[];
const artworkRecords=[];
const thunderBladeParts=[];
const scoreMaterials=new Set();
original.traverse(node=>{
 for(const material of materialList(node)){
  if(material.userData.arcadeTitle)artworkRecords.push({node,material,...material.userData});
  if(material.name.startsWith('Thunder Blade'))thunderBladeParts.push(node);
  if(material.name==='Time-Out high scores')scoreMaterials.add(material);
 }
});
assert.equal(scoreMaterials.size,1,'The room must reuse one high-scoreboard material');
const [scoreMaterial]=scoreMaterials;
const scoreTexture=scoreMaterial.map,scoreCanvas=scoreTexture.image;
assert(canvasRecords.has(scoreCanvas),'The high-scoreboard must be a generated canvas');

// Artwork is constructed by the real mall builder. Reading it again must hit
// its cache, and different games must not silently share a canvas or scene.
const canvasCountAfterBuild=canvases.length;
const artByTitle=new Map(),artCanvases=new Set(),sceneTraces=new Set();
for(const game of cabinetGames){
 const art=cabinetArtFor(game);artByTitle.set(game.title,art);
 assert.strictEqual(cabinetArtFor(game),art,game.title+' must reuse its artwork object');
 assert.notStrictEqual(art.marquee,art.screen,game.title+' needs separate screen and marquee canvases');
 for(const [part,canvas] of Object.entries(art)){
  assert(!artCanvases.has(canvas),game.title+' '+part+' unexpectedly reuses another game’s canvas');
  artCanvases.add(canvas);
  assert(canvas.width>0&&canvas.height>0,game.title+' '+part+' has empty dimensions');
  assert(canvasRecords.get(canvas)?.drawCalls>0,game.title+' '+part+' was not drawn');
 }
 assert.equal(art.screen.width,art.screen.height/3*16,game.title+' screen needs four 4:3 attract frames');
 const trace=canvasRecords.get(art.screen).hash.copy().digest('hex');
 assert(!sceneTraces.has(trace),game.title+' reuses another game’s exact attract drawing commands');
 sceneTraces.add(trace);
}
assert.equal(canvases.length,canvasCountAfterBuild,'Inspecting constructed art must not allocate more canvases');

function eraAncestor(node){
 let child=node;
 while(child.parent&&child.parent!==original)child=child.parent;
 assert.strictEqual(child.parent,original,'Arcade art must be inside the original mall');
 return child;
}
for(const record of artworkRecords){
 const {material,arcadeTitle,arcadeYear,arcadePart}=record,game=allGames.get(arcadeTitle);
 assert(game,'Unknown cabinet title in the model: '+arcadeTitle);
 assert(['screen','marquee'].includes(arcadePart),'Unexpected artwork part: '+arcadePart);
 assert.equal(arcadeYear,game.year,arcadeTitle+' metadata year');
 assert.strictEqual(material.map.image,artByTitle.get(arcadeTitle)[arcadePart],arcadeTitle+' '+arcadePart+' uses the wrong art');
 const textureName=arcadeTitle+(arcadePart==='screen'?' attract screen':' marquee');
 assert.equal(material.map.name,textureName,arcadeTitle+' texture label');
 assert.equal(material.name,textureName,arcadeTitle+' material label');
 record.group=eraAncestor(record.node);
}
const groups=new Set(artworkRecords.map(record=>record.group));
assert.equal(groups.size,2,'All upright art must be grouped into exactly two eras');
const exclusiveGame=era=>era.games.find(game=>!expectedShared.includes(game.title));
for(const era of eras){
 const anchor=artworkRecords.filter(record=>record.arcadeTitle===exclusiveGame(era).title);
 assert.equal(anchor.length,2,era.label+' anchor must have one marquee and one screen');
 assert.strictEqual(anchor[0].group,anchor[1].group,era.label+' anchor art must be in one group');
 era.group=anchor[0].group;
 for(const part of ['screen','marquee']){
  const records=artworkRecords.filter(record=>record.group===era.group&&record.arcadePart===part);
  assert.equal(records.length,20,era.label+' needs exactly twenty '+part+' meshes');
  assert.deepEqual(sorted(records.map(record=>record.arcadeTitle)),titles(era.games),era.label+' '+part+' batch membership');
 }
}
assert.notStrictEqual(eras[0].group,eras[1].group,'Era artwork cannot share one visibility group');
assert.strictEqual(eraAncestor(motionSeat),eras[1].group,'Thunder Blade must share the 1990s visibility group');
assert.strictEqual(eraAncestor(pinball),eras[0].group,'Felix pinball must share the 1980s visibility group');
assert(thunderBladeParts.length>=2,'The original Thunder Blade hull materials must remain in the scene');
for(const part of thunderBladeParts)assert.strictEqual(eraAncestor(part),eras[1].group,'Thunder Blade static parts must not leak into the 1980s');
for(const title of expectedShared)for(const part of ['screen','marquee']){
 const records=artworkRecords.filter(record=>record.arcadeTitle===title&&record.arcadePart===part);
 assert.equal(records.length,2,title+' should occur once in each era');
 assert.strictEqual(records[0].material,records[1].material,title+' '+part+' material should be shared');
 assert.strictEqual(records[0].material.map,records[1].material.map,title+' '+part+' texture should be shared');
}

function snapshot(){
 const nodes=new Set(),geometries=new Set(),materials=new Set(),textures=new Set();
 parent.traverse(node=>{
  nodes.add(node);
  if(node.geometry)geometries.add(node.geometry);
  for(const material of materialList(node)){
   materials.add(material);
   for(const value of Object.values(material))if(value?.isTexture)textures.add(value);
  }
 });
 return {nodes,geometries,materials,textures,canvases:new Set(canvases)};
}
function unchanged(before,after){
 for(const key of Object.keys(before)){
  assert.equal(after[key].size,before[key].size,key+' count changed during era switches');
  for(const value of before[key])assert(after[key].has(value),key+' identity changed during era switches');
 }
}
function assertVisibleEra(era){
 const visible=new Set();parent.traverseVisible(node=>visible.add(node));
 assert.equal(era.group.visible,true,era.label+' group must be visible');
 assert.equal(eras.find(other=>other!==era).group.visible,false,'Inactive era group must be hidden');
 for(const part of ['screen','marquee']){
  const records=artworkRecords.filter(record=>visible.has(record.node)&&record.arcadePart===part);
  assert.equal(records.length,20,era.label+' must display exactly twenty '+part+' meshes');
  assert.deepEqual(sorted(records.map(record=>record.arcadeTitle)),titles(era.games),era.label+' visible '+part+' titles');
 }
 for(const record of artworkRecords)assert.equal(visible.has(record.node),record.group===era.group,
  'Hidden-era artwork leaked through visibility: '+record.arcadeTitle+' '+record.arcadePart);
 assert.equal(visible.has(motionSeat),era.photo,'Thunder Blade must only be visible in the 1990s');
 for(const part of thunderBladeParts)assert.equal(visible.has(part),era.photo,'The inactive helicopter cabinet hull stays hidden');
 assert.equal(visible.has(pinball),!era.photo,'Felix pinball must only be visible in the 1980s');
 assert.strictEqual(scoreMaterial.map,scoreTexture,'High-scoreboard texture must be reused');
 assert.strictEqual(scoreMaterial.map.image,scoreCanvas,'High-scoreboard canvas must be reused');
 const text=canvasRecords.get(scoreCanvas).text;
 const expected=era.photo?['1990s HIGH SCORES','NBA JAM','METAL SLUG','MK II']:['1980s HIGH SCORES','PAC-MAN','JOUST','DEFENDER'];
 const wrong=era.photo?['1980s HIGH SCORES','PAC-MAN','JOUST','DEFENDER']:['1990s HIGH SCORES','NBA JAM','METAL SLUG','MK II'];
 for(const label of expected)assert(text.includes(label),'High-scoreboard missing '+label);
 for(const label of wrong)assert(!text.includes(label),'High-scoreboard retained inactive-era text '+label);
}

// Exercise both material-map choices before taking the resource baseline. The
// mall also switches its shared floor texture, which is unrelated to arcade art.
model.setFinish(false);assertVisibleEra(eras[0]);
const resources1980s=snapshot();
model.setFinish(true);assertVisibleEra(eras[1]);
const resources1990s=snapshot();
const allResources={};
for(const key of Object.keys(resources1980s))allResources[key]=new Set([...resources1980s[key],...resources1990s[key]]);
const expectedByEra=[resources1980s,resources1990s];
for(let i=0;i<20;i++){
 const era=eras[i%2];
 model.setFinish(era.photo);assertVisibleEra(era);
 unchanged(expectedByEra[i%2],snapshot());
 for(const game of cabinetGames)assert.strictEqual(cabinetArtFor(game),artByTitle.get(game.title),game.title+' art cache changed');
 assert.equal(canvases.length,allResources.canvases.size,'Era switch allocated a canvas');
}
console.log('Production buildMall passed: twenty correct visible upright screens and marquees in each era.');
model.setModern(true);
const modernVisible=new Set();parent.traverseVisible(node=>modernVisible.add(node));
assert(!modernVisible.has(motionSeat)&&!modernVisible.has(pinball),'Both playable classic arcade cabinets must be absent in the 2000s');
model.setModern(false);
parent.visible=false;
const wildernessVisible=new Set();parent.traverseVisible(node=>wildernessVisible.add(node));
assert(!wildernessVisible.has(motionSeat)&&!wildernessVisible.has(pinball),'Both classic arcade cabinets must disappear with the developed world in the 1800s');
parent.visible=true;
console.log('Only Pac-Man and Galaga overlap among upright games; Felix pinball is 1980s-only and Thunder Blade is 1990s-only. All eight later favorites are retained.');
console.log('Distinct generated artwork, shared style reuse, hidden-era isolation and changing high scores passed.');
console.log('Twenty era flips kept scene, geometry, material, texture and canvas identities unchanged for each era.');
console.log(JSON.stringify({
 uniqueUprightGames:cabinetGames.length,arcadeArtCanvases:artCanvases.size,
 sceneNodes:allResources.nodes.size,geometries:allResources.geometries.size,
 materials:allResources.materials.size,textures:allResources.textures.size,totalCanvases:allResources.canvases.size
}));
console.log('This is a Node construction/state regression check, not a GPU render or visual-appearance test.');
