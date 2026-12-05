import assert from 'node:assert/strict';
import * as T from '../dist/vendor/three.module.min.js';

// Exercise the actual integrated buildMall scene and its era setters. Canvas
// commands are recorded so texture text and UV bindings can be checked without
// a GPU. Raster appearance is covered by the separate visual review.
const canvases=[];
class Element{
 constructor(tag){this.tagName=tag.toUpperCase();this.children=[];this.dataset={};this.attributes={};this.textContent='';this.hidden=false;this.className='';}
 append(...children){this.children.push(...children)}
 replaceChildren(...children){this.children=[...children]}
 setAttribute(name,value){this.attributes[name]=value}
}
function makeCanvas(){
 const canvas=new Element('canvas');canvas.width=canvas.height=0;
 const no=()=>{},gradient=()=>({addColorStop:no}),state={canvas,texts:[],
  createLinearGradient:gradient,createRadialGradient:gradient,
  createImageData:(width,height)=>({width,height,data:new Uint8ClampedArray(width*height*4)}),
  measureText:text=>({width:String(text).length*(parseFloat(String(state.font).match(/([\d.]+)px/)?.[1])||16)*.55,actualBoundingBoxAscent:73,actualBoundingBoxDescent:0}),
  fillText:(text,x,y)=>state.texts.push({text,x,y}),
  fillRect:(x,y,w,h)=>{if(x===0&&y===0&&w===canvas.width&&h===canvas.height)state.texts.length=0},
  clearRect:(x,y,w,h)=>{if(x===0&&y===0&&w===canvas.width&&h===canvas.height)state.texts.length=0}
 };
 const context=new Proxy(state,{get:(o,k)=>k in o?o[k]:no,set:(o,k,v)=>(o[k]=v,true)});
 canvas.getContext=()=>context;canvases.push(canvas);return canvas;
}
globalThis.document={createElement:tag=>tag==='canvas'?makeCanvas():new Element(tag),
 createElementNS:()=>({addEventListener(){},removeEventListener(){}})};
const {buildMall}=await import('../dist/architecture.mjs');
const parent=new T.Group(),model=buildMall(parent);parent.updateMatrixWorld(true);
const shared=parent.getObjectByName('Shared neighborhood and parking'),original=parent.getObjectByName('Original enclosed Galleria');
assert(shared&&original,'Complete original and shared exterior scene constructed');
const parts=node=>node.material?(Array.isArray(node.material)?node.material:[node.material]):[];
const records=[];
shared.traverse(node=>{for(const material of parts(node))records.push({node,material})});
const find=name=>records.filter(record=>record.material.name===name);
const castle=find('Castle Park sign atlas');
assert(castle.length>0,'Castle sign geometry is present in the shared exterior');
const castleMaterial=castle[0].material,atlas=castleMaterial.map,canvas=atlas.image;
assert.strictEqual(atlas,castleMaterial.emissiveMap);
assert(castle.every(record=>record.material===castleMaterial),'All castle sign faces share the same atlas material');
const uvHits=(u0,v0,u1,v1)=>castle.reduce((sum,{node})=>{
 const uv=node.geometry.attributes.uv;let count=0;
 for(let i=0;i<uv.count;i++)if(uv.getX(i)>=u0&&uv.getX(i)<=u1&&uv.getY(i)>=v0&&uv.getY(i)<=v1)count++;
 return sum+count;
},0);
assert(uvHits(0,1-374/512,256/512,1)>=8,'Both roadside shield faces reference their atlas region');
assert(uvHits(260/512,1-74/512,1,1)>=4,'Main castle facade references its own title region');
function checkName(originalName,label){
 const draws=canvas.getContext('2d').texts;
 const shield=draws.find(({x,y})=>x===128&&y===131),facade=draws.find(({x,y})=>x===386&&y===37);
 assert.equal(shield?.text,originalName?'Malibu Castle':'Castle Park',label+' roadside shield');
 assert.equal(facade?.text,originalName?'MALIBU CASTLE':'CASTLE PARK',label+' castle facade');
 assert(draws.some(({text})=>text==='Sherman Oaks'),label+' retains the local name');
 assert.strictEqual(castleMaterial.map,atlas);assert.strictEqual(atlas.image,canvas);
 assert(shared.visible,label+' keeps all shared landmarks visible');
}
checkName(false,'Initial 1990s');

// The hotel and station must both survive complete production construction.
const hotel=find('Courtyard Marriott red wordmark'),station=find('Station 88 sign atlas'),brick=find('Station 88 red-brown masonry');
assert(hotel.length&&station.length&&brick.length,'All three new/updated landmarks constructed');
const hotelMap=hotel[0].material.map,stationMap=station[0].material.map;
assert.equal(hotelMap.image.width,1024);assert.equal(hotelMap.image.height,256);
assert.equal(stationMap.image.width,512);assert.equal(stationMap.image.height,512);
assert(stationMap.image.getContext('2d').texts.some(({text})=>text==='FIRE STATION No. 88'));
for(const {node} of [...castle,...hotel,...station,...brick]){
 const positions=node.geometry.attributes.position;
 assert(positions.count>0,'Landmark has geometry');
 for(const value of positions.array)assert(Number.isFinite(value),'Landmark geometry is finite');
}

model.setFinish(false);model.setModern(false);checkName(true,'1980s entry');
model.setFinish(true);model.setModern(false);checkName(false,'1990s entry');
model.setFinish(false);checkName(true,'1980s before redevelopment');
model.setModern(true);checkName(false,'2000s after 1980s');
assert(!original.visible,'2000s hides original building');
model.setFinish(false);checkName(false,'2000s overrides stored brick finish');
model.setFinish(true);checkName(false,'2000s with stored photo finish');
model.setModern(false);checkName(false,'Leaving 2000s restores 1990s');
model.setModern(true);model.setFinish(false);checkName(false,'Modern-first transition stays modern');
model.setModern(false);checkName(true,'Leaving 2000s restores 1980s');

// The first 2000s visit builds its scene once. After that warm-up, ordinary era
// travel must not allocate new scene geometry, materials, textures or canvases.
// The dealership shares its glass and signs across decades. Exactly one set
// of display cars should be visible, including after leaving the 2000s.
const inventories=new Map();
for(const era of ['photo','modern','brick','modern','photo']){
 model.setFinish(era!=='brick');model.setModern(era==='modern');
 const visible=[];
 parent.traverseVisible(node=>{if(node.material?.name==='Casa de Cadillac showroom automobiles')visible.push(node.geometry)});
 assert.equal(visible.length,1,era+' shows one Cadillac inventory');
 if(inventories.has(era))assert.strictEqual(visible[0],inventories.get(era));
 inventories.set(era,visible[0]);
}
assert.equal(new Set(inventories.values()).size,3,'Each decade has its own display cars');
function snapshot(){
 const result={geometries:new Set(),materials:new Set(),textures:new Set()};
 parent.traverse(node=>{
  if(node.geometry)result.geometries.add(node.geometry);
  for(const material of parts(node)){
   result.materials.add(material);
   for(const value of Object.values(material))if(value?.isTexture)result.textures.add(value);
  }
 });
 return result;
}
// Compare the same active finish: the original game intentionally swaps its
// already-created brick and stone floor maps between the two enclosed eras.
model.setFinish(true);model.setModern(false);checkName(false,'Warmed 1990s baseline');
const baseline=snapshot(),canvasCount=canvases.length,hotelVersion=hotelMap.version,stationVersion=stationMap.version;
for(let i=0;i<6;i++){
 model.setFinish(false);model.setModern(false);checkName(true,'Repeated 1980s '+i);
 model.setModern(true);model.setFinish(false);checkName(false,'Repeated 2000s '+i);
 model.setFinish(true);model.setModern(false);checkName(false,'Repeated 1990s '+i);
}
const after=snapshot();
for(const key of Object.keys(baseline)){
 assert.equal(after[key].size,baseline[key].size,key+' count remains stable');
 assert([...after[key]].every(value=>baseline[key].has(value)),key+' identities remain stable');
}
assert.equal(canvases.length,canvasCount,'Era travel allocates no canvases');
assert.equal(hotelMap.version,hotelVersion,'Hotel atlas stays unchanged across eras');
assert.equal(stationMap.version,stationVersion,'Station atlas stays unchanged across eras');
console.log('Integrated landmark scene passed: full original/modern scene construction; both castle signs in both transition orders; modern override and original-era restoration; attached hotel and station geometry; stable warmed scene and canvas resources.');
