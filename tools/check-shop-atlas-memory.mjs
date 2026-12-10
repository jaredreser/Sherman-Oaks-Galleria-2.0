// Compare every production storefront cell to the prior full-size atlas using
// native Canvas, then verify the unchanged UVs address the same painted pixels.
// Usage: node tools/check-shop-atlas-memory.mjs --baseline DIST [--output JSON]
import assert from 'node:assert/strict';
import {createHash} from 'node:crypto';
import {createRequire} from 'node:module';
import {readFileSync,writeFileSync} from 'node:fs';
import {resolve} from 'node:path';
import {pathToFileURL} from 'node:url';
import * as T from '../dist/vendor/three.module.min.js';
import {createShopSigns} from '../dist/shop-signs.mjs';

const option=name=>{const index=process.argv.indexOf(name);return index<0?null:resolve(process.argv[index+1])};
const baseline=option('--baseline'),output=option('--output');
assert(baseline,'Pass --baseline with the previous production dist directory');
const digest=value=>createHash('sha256').update(value).digest('hex');
const noop=()=>{},gradient=()=>({addColorStop:noop});
const calls=[];globalThis.__shopAtlasAllocation=(...args)=>calls.push(args);
// Build once with lightweight Canvas stubs to collect the actual allocation
// order and arguments. Native artwork testing below needs only these atlases.
globalThis.document={createElement(tag){
 assert.equal(tag,'canvas');const canvas={width:0,height:0},state={canvas,
  createLinearGradient:gradient,createRadialGradient:gradient,
  createImageData:(w,h)=>({width:w,height:h,data:new Uint8ClampedArray(w*h*4)}),
  measureText:text=>({width:String(text).length*(parseFloat(String(state.font).match(/([\d.]+)px/)?.[1])||16)*.55,actualBoundingBoxAscent:73,actualBoundingBoxDescent:0})};
 canvas.getContext=()=>new Proxy(state,{get:(o,k)=>k in o?o[k]:noop,set:(o,k,v)=>{o[k]=v;return true}});return canvas;
},createElementNS:()=>({addEventListener:noop,removeEventListener:noop})};
const architecture=readFileSync(new URL('../dist/architecture.mjs',import.meta.url),'utf8');
const allocation='const {mat,u,v,du,dv}=storefrontSigns.allocate(id,name,width/height,faceType,era);';
assert.equal(architecture.split(allocation).length,2,'Observe the production allocation site exactly once');
const moduleBase=new URL('../dist/',import.meta.url).href;
const observed=architecture.replace(/from\s*(['"])\.\//g,(_,q)=>'from '+q+moduleBase).replace(allocation,
 allocation+'globalThis.__shopAtlasAllocation(id,name,width/height,faceType,era);');
const {buildMall}=await import('data:text/javascript;base64,'+Buffer.from(observed).toString('base64'));
buildMall(new T.Group());delete globalThis.__shopAtlasAllocation;
assert(calls.length>128&&calls.length<=160,'Exercise two full sheets and the current partial third sheet');

const runtimeModules=process.env.CODEX_PRIMARY_RUNTIME_NODE_MODULES||'/opt/codex/runtimes/codex-primary-runtime/dependencies/node/node_modules';
const require=createRequire(resolve(runtimeModules,'shop-atlas-check.cjs'));
const {createCanvas,GlobalFonts,Path2D}=require('@napi-rs/canvas');
globalThis.Path2D=Path2D;
for(const [family,base] of [['Arial','LiberationSans'],['Georgia','LiberationSerif']]){
 for(const style of ['Regular','Bold','Italic','BoldItalic']){
  assert(GlobalFonts.registerFromPath('/usr/share/fonts/truetype/liberation/'+base+'-'+style+'.ttf',family));
 }
}
const fonts={};
for(const [family,file] of [['Court Block','court-block.woff'],['Court Script','court-script.woff'],['Court Geometric','court-geometric.woff']]){
 const path=new URL('../dist/vendor/shop-type/'+file,import.meta.url);
 assert(GlobalFonts.registerFromPath(path.pathname,family));fonts[file]=digest(readFileSync(path));
}
globalThis.document={createElement(tag){assert.equal(tag,'canvas');return createCanvas(1,1)}};
const {createShopSigns:createPriorShopSigns}=await import(pathToFileURL(resolve(baseline,'shop-signs.mjs')));
const before=createPriorShopSigns(),after=createShopSigns(),oldSlots=[],newSlots=[];
for(const args of calls){oldSlots.push(before.allocate(...args));newSlots.push(after.allocate(...args));}
const oldTextures=[...new Set(oldSlots.map(s=>s.mat.map))],newTextures=[...new Set(newSlots.map(s=>s.mat.map))];
assert.equal(oldTextures.length,3);assert.equal(newTextures.length,3);
assert.deepEqual(oldTextures.map(t=>[t.image.width,t.image.height]),[[2048,2048],[2048,2048],[2048,2048]]);
assert.deepEqual(newTextures.map(t=>[t.image.width,t.image.height]),[[2048,2048],[2048,2048],[2048,1024]]);
for(const texture of newTextures){
 assert(T.MathUtils.isPowerOfTwo(texture.image.width)&&T.MathUtils.isPowerOfTwo(texture.image.height),'Retain power-of-two textures for WebGL1');
 assert.equal(texture.image.width,2048);texture.updateMatrix();
}
for(const texture of oldTextures)texture.updateMatrix();

let cellComparisons=0,uvSamples=0;
function compareCells(){
 for(let i=0;i<calls.length;i++){
  const old=oldSlots[i],now=newSlots[i],px=(i%4)*512,py=Math.floor((i%64)/4)*128;
  const oldPixels=old.mat.map.image.getContext('2d').getImageData(px,py,512,128).data;
  const newPixels=now.mat.map.image.getContext('2d').getImageData(px,py,512,128).data;
  assert(Buffer.from(oldPixels.buffer,oldPixels.byteOffset,oldPixels.byteLength).equals(Buffer.from(newPixels.buffer,newPixels.byteOffset,newPixels.byteLength)),
   'Every painted RGBA pixel is identical for storefront '+i+' '+calls[i][1]);
  cellComparisons++;
 }
}
compareCells();
for(let i=0;i<calls.length;i++){
 const old=oldSlots[i],now=newSlots[i];
 assert.deepEqual([now.u,now.v,now.du,now.dv],[old.u,old.v,old.du,old.dv],'Geometry UVs remain exact');
 for(const property of ['toneMapped','side','transparent','depthWrite','depthTest','polygonOffset','polygonOffsetFactor','polygonOffsetUnits'])
  assert.equal(now.mat[property],old.mat[property],'Material behavior is retained');
 for(const property of ['colorSpace','anisotropy','generateMipmaps','minFilter','magFilter','wrapS','wrapT','flipY'])
  assert.equal(now.mat.map[property],old.mat.map[property],'Texture quality settings are retained');
 for(const x of [0,.5,1])for(const y of [0,.5,1]){
  const uv=new T.Vector2(old.u+old.du*x,old.v+old.dv*y),previous=old.mat.map.transformUv(uv.clone()),current=now.mat.map.transformUv(uv.clone());
  assert(Math.abs(previous.x*old.mat.map.image.width-current.x*now.mat.map.image.width)<1e-9);
  assert(Math.abs(previous.y*old.mat.map.image.height-current.y*now.mat.map.image.height)<1e-9);
  uvSamples++;
 }
}
// The existing font loader calls redraw when fonts arrive. With the bundled
// fonts loaded, overpaint every current cell so a skipped redraw cannot pass.
// The redraw must retain sheet dimensions and the Canvas restoration source.
for(let i=0;i<newSlots.length;i++){
 const ctx=newSlots[i].mat.map.image.getContext('2d');ctx.fillStyle='#ff00ff';
 ctx.fillRect((i%4)*512,Math.floor((i%64)/4)*128,512,128);
}
const versions=newTextures.map(t=>t.version);before.redraw();after.redraw();
compareCells();
for(let i=0;i<newTextures.length;i++){
 assert.equal(newTextures[i].version,versions[i]+1,'Redraw requests a GPU upload');
 assert.equal(newTextures[i].source.data,newTextures[i].image,'Keep complete Canvas pixels available for context restoration');
}
const retainedDimensions=newTextures.map(t=>[t.image.width,t.image.height]);
after.redraw();assert.deepEqual(newTextures.map(t=>[t.image.width,t.image.height]),retainedDimensions);
compareCells();

const rgbaBytes=textures=>textures.reduce((sum,t)=>sum+t.image.width*t.image.height*4,0);
const mipBytes=textures=>textures.reduce((sum,t)=>{
 let width=t.image.width,height=t.image.height;for(;;){sum+=width*height*4;if(width===1&&height===1)return sum;width=Math.max(1,width/2);height=Math.max(1,height/2);}
},0);
const beforeBytes=rgbaBytes(oldTextures),afterBytes=rgbaBytes(newTextures),beforeMips=mipBytes(oldTextures),afterMips=mipBytes(newTextures);
assert.equal(beforeBytes-afterBytes,8388608);assert.equal(beforeMips-afterMips,11184808);
const receipt={release:138,productionAllocations:calls.length,sheets:newTextures.length,dimensionsBefore:oldTextures.map(t=>[t.image.width,t.image.height]),dimensionsAfter:retainedDimensions,
 cellComparisons,rgbaPixelsCompared:cellComparisons*512*128,uvSamples,redrawnCells:newSlots.length,
 canvasBackingBytes:{before:beforeBytes,after:afterBytes,saved:beforeBytes-afterBytes},
 estimatedRgbaGpuBytesWithMipmaps:{before:beforeMips,after:afterMips,saved:beforeMips-afterMips},
 checks:['All original painted RGBA pixels retained at full density','Identical geometry UVs address identical pixels','Same materials, texture count and quality settings','Power-of-two sheet dimensions','Bundled-font redraw and retained Canvas sources remain valid'],
 sourceHashes:{'shop-signs.mjs':digest(readFileSync(new URL('../dist/shop-signs.mjs',import.meta.url))),'baseline/shop-signs.mjs':digest(readFileSync(resolve(baseline,'shop-signs.mjs')))},fonts,
 limitation:'Native Canvas pixel and allocation validation, not a physical Safari memory or GPU benchmark'};
if(output)writeFileSync(output,JSON.stringify(receipt,null,2)+'\n');
console.log(JSON.stringify(receipt,null,2));
