// Run with and without --mobile. Count RGBA backing dimensions, not process RSS.
// Only sign sheets use real pixels. Other canvas calls use the atlas test adapter.
import assert from 'node:assert/strict';
import {createRequire} from 'node:module';
import {resolve} from 'node:path';
import * as T from '../dist/vendor/three.module.min.js';
const mobile=process.argv.includes('--mobile');
if(mobile)Object.defineProperty(globalThis,'navigator',{value:{userAgent:'Macintosh',maxTouchPoints:5}});
const {isAppleTouchDevice,compact,launchGuard}=await import('../dist/mobile-graphics.mjs');
assert.equal(compact,mobile);
assert(isAppleTouchDevice({userAgent:'iPhone'}));
assert(!isAppleTouchDevice({userAgent:'Macintosh',maxTouchPoints:0}));
let t=100,value=null;
const guard=launchGuard(()=>({getItem:()=>value,setItem:(k,v)=>value=v,removeItem:()=>value=null}),()=>t);
assert(!guard.interrupted());guard.begin();assert(guard.interrupted());guard.clear();assert(!guard.interrupted());
guard.begin();t+=121000;assert(!guard.interrupted());
const require=createRequire(resolve(process.env.CODEX_PRIMARY_RUNTIME_NODE_MODULES||'node_modules','check.cjs'));
const {createCanvas,Path2D}=require('@napi-rs/canvas');globalThis.Path2D=Path2D;
const list=[],signs=[];
const noop=()=>{},gradient=()=>({addColorStop:noop});
globalThis.document={createElement(tag){
 assert.equal(tag,'canvas');if(new Error().stack.includes('/shop-signs.mjs:')){
  const sheet=createCanvas(1,1);list.push(sheet);signs.push(sheet);return sheet;
 }
 const canvas={width:0,height:0},state={canvas,
  createLinearGradient:gradient,createRadialGradient:gradient,
  createImageData:(w,h)=>({width:w,height:h,data:new Uint8ClampedArray(w*h*4)}),
  measureText:text=>({width:String(text).length*(parseFloat(String(state.font).match(/([\d.]+)px/)?.[1])||16)*.55,actualBoundingBoxAscent:73,actualBoundingBoxDescent:0})};
 list.push(canvas);canvas.getContext=()=>new Proxy(state,{get:(o,k)=>k in o?o[k]:noop,set:(o,k,v)=>{o[k]=v;return true}});return canvas;
},createElementNS:()=>({addEventListener:noop,removeEventListener:noop})};
const {buildMall}=await import('../dist/architecture.mjs');
const scene=new T.Group(),model=buildMall(scene);
const bytes=list.reduce((n,c)=>n+c.width*c.height*4,0);
assert(signs.length>=3);
const pixels=c=>c.getContext('2d').getImageData(0,0,c.width,c.height).data;
const before=signs.map(c=>pixels(c));
for(const c of signs)c.getContext('2d').clearRect(0,0,c.width,c.height);
model.restoreSigns();
for(const [i,c] of signs.entries()){
 assert(before[i].some(x=>x!==0));assert.deepEqual(pixels(c),before[i]);
}
console.log({mobile,bytes,signs:signs.length});
if(mobile)assert(bytes<175*1024*1024);

// Exercise the real page's interrupted-start buttons without a GPU.
import vm from 'node:vm';
import {readFileSync} from 'node:fs';
const source=readFileSync(new URL('../dist/walk.mjs',import.meta.url),'utf8');
for(const retry of [true,false]){
 const nodes={},node=id=>nodes[id]??={};
 let attempts=0,stills=0;
 guard.begin();
 vm.runInNewContext(source.slice(source.indexOf('function start3D(){')),{
  mobileGuard:guard,window:{addEventListener(){}},$:node,showGraphicsRecovery(){},
  graphicsSettings:{select(id){assert.equal(id,'performance')}},
  initialise(){attempts++},tick(){},requestAnimationFrame(){},openStillViews(){stills++}
 });
 assert.equal(attempts,0);
 node(retry?'graphics-recovery-settings':'graphics-recovery-still').onclick();
 assert.equal(attempts,Number(retry));assert.equal(stills,Number(!retry));guard.clear();
}
