// Build the production arcade geometry with a recording canvas adapter.
// This validates resource identity, layout and DOM contents, not GPU pixels.
import assert from 'node:assert/strict';
import * as T from '../dist/vendor/three.module.min.js';
import {castleArcadeGames,castleArcadeBounds,castleArcadeCabinets,castleArcadeFeatures,
 castleArcadeStops,castleArcadeFloor,castleArcadeBlocked,insideCastleArcade,nearbyCastleArcadeFeature} from '../dist/castle-arcade-plan.mjs';
import {games1980s,games1990s} from '../dist/arcade-art.mjs';
import {grid} from '../dist/plan.mjs';

const sorted=values=>[...values].sort();
assert.equal(castleArcadeGames.length,38);
assert.deepEqual(sorted(castleArcadeGames.map(g=>g.title)),sorted(new Set([...games1980s,...games1990s].map(g=>g.title))));
assert.equal(castleArcadeCabinets.length,38);
assert.equal(new Set(castleArcadeCabinets.map(c=>c.p.join(','))).size,38);
assert(castleArcadeGames.some(g=>g.year>=1990)&&castleArcadeGames.some(g=>g.year<1990),'The room mixes both decades');
for(const cabinet of castleArcadeCabinets){
 assert(insideCastleArcade(...cabinet.p));assert(castleArcadeBlocked(...cabinet.p));
 const front=[cabinet.p[0]+Math.sin(cabinet.yaw)*1.35/.31,cabinet.p[1]+Math.cos(cabinet.yaw)*1.35/.31];
 assert(!castleArcadeBlocked(...front),cabinet.game.title+' has a clear viewing point');
}
for(const item of Object.values(castleArcadeFeatures)){
 assert(castleArcadeBlocked(...item.p),item.name+' has a physical footprint');
 assert(!castleArcadeBlocked(...item.approach),item.name+' approach remains clear');
 assert.strictEqual(nearbyCastleArcadeFeature(...item.approach),item);
}
for(const stop of castleArcadeStops){assert(insideCastleArcade(...stop.p));assert(!castleArcadeBlocked(...stop.p));}
// Both doors connect through a generous continuous middle aisle.
for(let x=239;x<=324;x+=.5)for(const z of [-693,-690,-687])assert(!castleArcadeBlocked(x,z),'Main aisle blocked at '+[x,z]);
assert(!insideCastleArcade(280,-690,4.2),'An upper-level visitor is not in the arcade');
assert.equal(nearbyCastleArcadeFeature(275,-679,4.2),null,'No action through the roof');

// Flood-fill the room at one plan unit, smaller than the body collision margin.
// Every cabinet viewing point must be reachable from the eastern entrance.
const [w,n,e,s]=castleArcadeBounds,queue=[[313,-690]],seen=new Set(['313,-690']);
for(let i=0;i<queue.length;i++){
 const [x,z]=queue[i];
 for(const [a,b] of [[x-1,z],[x+1,z],[x,z-1],[x,z+1]]){
  const key=a+','+b;
  if(a<=w+1||a>=e-1||b<=n+1||b>=s-1||seen.has(key)||castleArcadeBlocked(a,b))continue;
  seen.add(key);queue.push([a,b]);
 }
}
for(const item of castleArcadeCabinets){
 const p=[item.p[0]+Math.sin(item.yaw)*1.35/.31,item.p[1]+Math.cos(item.yaw)*1.35/.31];
 assert(seen.has(Math.round(p[0])+','+Math.round(p[1])),item.game.title+' route connects to the entrance');
}

const canvases=[];
class Element{
 constructor(tag){this.tagName=tag.toUpperCase();this.children=[];this.dataset={};this.attributes={};this.textContent='';this.hidden=false;this.className='';}
 append(...children){this.children.push(...children)}
 replaceChildren(...children){this.children=[...children]}
 setAttribute(name,value){this.attributes[name]=value}
}
function makeCanvas(){
 const canvas=new Element('canvas');canvas.width=canvas.height=0;
 const noop=()=>{},gradient=()=>({addColorStop:noop}),state={canvas,
  createLinearGradient:gradient,createRadialGradient:gradient,
  createImageData:(width,height)=>({width,height,data:new Uint8ClampedArray(width*height*4)}),
  measureText:text=>({width:String(text).length*(parseFloat(String(state.font).match(/([\d.]+)px/)?.[1])||16)*.55,actualBoundingBoxAscent:73,actualBoundingBoxDescent:0})};
 canvas.getContext=()=>new Proxy(state,{get:(o,k)=>k in o?o[k]:noop,set:(o,k,v)=>(o[k]=v,true)});
 canvases.push(canvas);return canvas;
}
globalThis.document={createElement:tag=>tag==='canvas'?makeCanvas():new Element(tag),
 createElementNS:()=>({addEventListener(){},removeEventListener(){}})};
const {buildMall}=await import('../dist/architecture.mjs');
const parent=new T.Group(),model=buildMall(parent);parent.updateMatrixWorld(true);
const original=parent.getObjectByName('Original enclosed Galleria'),shared=parent.getObjectByName('Shared neighborhood and parking');
const parts=node=>node.material?(Array.isArray(node.material)?node.material:[node.material]):[];
function artwork(root){
 const records=[];
 root.traverse(node=>{for(const material of parts(node))if(material.userData.arcadeTitle)records.push({node,material,...material.userData})});
 return records;
}
const oldArt=artwork(original),castleArt=artwork(shared);
assert.equal(castleArt.length,76,'Castle Park has one screen and marquee for each of the 38 games');
for(const record of castleArt){
 const old=oldArt.find(r=>r.arcadeTitle===record.arcadeTitle&&r.arcadePart===record.arcadePart);
 assert.strictEqual(record.material,old.material,record.arcadeTitle+' shares its existing material');
 assert.strictEqual(record.material.map,old.material.map,record.arcadeTitle+' shares its existing GPU texture');
 record.node.geometry.computeBoundingBox();
 const box=record.node.geometry.boundingBox,point=new T.Vector3();box.getCenter(point);
 assert(insideCastleArcade(...grid([point.x,point.z])),'Castle cabinet artwork is inside its shared plan footprint');
}
for(const part of ['marquee','screen'])assert.equal(new Set(castleArt.filter(r=>r.arcadePart===part).map(r=>r.arcadeTitle)).size,38);
const felix=parent.getObjectByName('Felix the Cat pinball table'),copy=parent.getObjectByName('Castle Park Felix pinball');
assert(copy&&felix,'Both locations have a physical pinball table');
for(const name of ['Felix pinball playfield','Felix pinball backglass']){
 const a=felix.getObjectByName(name),b=copy.getObjectByName(name);
 assert.strictEqual(a.geometry,b.geometry,name+' geometry is shared');
 assert.strictEqual(a.material,b.material,name+' material is shared');
}
assert.equal(copy.position.y,castleArcadeFloor);
assert(model.bankCastleCanyonSeat,'Castle Park exposes its own motion seat callback');
assert.strictEqual(model.bankCastleCanyonSeat.root.geometry,model.bankCanyonSeat.root.geometry,'Thunder Blade seat geometry is shared');
assert.strictEqual(model.bankCastleCanyonSeat.root.material,model.bankCanyonSeat.root.material,'Thunder Blade seat finish is shared');
const artTextures=new Set([...oldArt,...castleArt].map(r=>r.material.map));
assert.equal(artTextures.size,76,'The mixed room allocates no extra upright art textures');
for(const photo of [false,true,false,true]){
 model.setFinish(photo);model.setModern(false);
 assert(shared.visible,'The park remains visible across the original eras');
 assert(copy.parent.visible&&model.bankCastleCanyonSeat.root.parent.visible);
}
model.setModern(true);assert(shared.visible&&copy.parent.visible,'The park remains available in the 2000s');
const winterSurfaces=new Map();
shared.traverse(node=>{for(const material of parts(node))if(/^Castle Park (planted gardens|course [123])$/.test(material.name))winterSurfaces.set(material,material.color.getHex())});
assert.equal(winterSurfaces.size,4,'All garden and putting surfaces participate in snow mode');
model.setSnow(true);
for(const material of winterSurfaces.keys())assert(material.color.r>.75&&material.color.g>.75&&material.color.b>.75,'Castle grounds turn snowy white');
model.setSnow(false);
for(const [material,color] of winterSurfaces)assert.equal(material.color.getHex(),color,'Day restores the original garden and course colors');
const texturesBefore=new Set([...artwork(original),...artwork(shared)].map(record=>record.material.map)),canvasCountBefore=canvases.length;
for(let i=0;i<10;i++){model.setFinish(i%2===0);model.refreshScreens(i)}
const texturesAfter=new Set([...artwork(original),...artwork(shared)].map(record=>record.material.map));
assert.equal(texturesAfter.size,texturesBefore.size,'Switching eras keeps the artwork texture count');
assert([...texturesAfter].every(texture=>texturesBefore.has(texture)),'Switching eras reuses existing artwork objects');
assert.equal(canvases.length,canvasCountBefore,'Era changes allocate no extra artwork canvases');

const {renderArcadeLineup,renderCastleArcadeLineup}=await import('../dist/arcade-lineup.mjs');
const container=new Element('section'),visits={felix:0,thunder:0};
const intro=renderCastleArcadeLineup(container,{onFelix:()=>visits.felix++,onThunderBlade:()=>visits.thunder++});
assert.equal(intro.id,'arcade-lineup-intro');assert.equal(intro.tabIndex,-1);
const descendants=node=>node.children.flatMap(child=>[child,...descendants(child)]);
const cards=descendants(container).filter(node=>node.dataset.game);
assert.equal(cards.length,38);assert.deepEqual(sorted(cards.map(c=>c.dataset.game)),sorted(castleArcadeGames.map(g=>g.title)));
for(const button of descendants(container).filter(node=>node.tagName==='BUTTON'))button.onclick();
assert.deepEqual(visits,{felix:1,thunder:1},'Both featured game actions are wired');
for(const era of ['brick','photo']){
 renderArcadeLineup(container,era,()=>{});
 const rows=descendants(container).filter(node=>node.dataset.game);
 assert.equal(rows.length,20,'Time-Out reader keeps its original roster size');
 if(era==='brick')assert(rows.every(node=>node.dataset.year<1990),'Time-Out in the 1980s has no future titles');
}
console.log('Castle arcade passed: 38 mixed classics, connected viewing aisles, clear doors and featured-game approaches, shared art/geometry, all three built eras, and both lineup actions.');
