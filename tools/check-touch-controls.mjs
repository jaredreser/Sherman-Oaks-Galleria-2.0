// Pointer ownership, scoped browser-event guards, saved touch preferences and
// actual Three.js camera/projection direction. No browser/GPU is launched here.
import assert from 'node:assert/strict';
import {readFile,writeFile} from 'node:fs/promises';
import {createHash} from 'node:crypto';
import * as T from '../dist/vendor/three.module.min.js';
import {createLookGesture,lookDelta,heldGameplaySelector,installGameplayTouchGuards} from '../dist/touch-controls.mjs';
import {createTouchLookSettings,touchLookStorageKey} from '../dist/touch-look-settings.mjs';
let cases=0;
const event=(id,x=20,y=30,extra={})=>({pointerId:id,clientX:x,clientY:y,pointerType:'touch',button:0,...extra});
const gesture=createLookGesture();
assert.equal(gesture.pointerId,null);assert.equal(gesture.start(event(2,20,30,{isPrimary:false})),true,'A look finger may follow an already held movement finger');cases++;
assert.equal(gesture.start(event(3)),false);assert.equal(gesture.pointerId,2);cases++;
assert.equal(gesture.move(event(3,1000,1000)),null);assert.equal(gesture.travel,0);cases++;
assert.equal(gesture.cancel(event(3)),false);assert.equal(gesture.pointerId,2);cases++;
assert.equal(gesture.end(event(3)),null);assert.equal(gesture.pointerId,2);cases++;
assert.deepEqual(gesture.move(event(2,35,10)),{dx:15,dy:-20,pointerType:'touch',travel:25});cases++;
assert.equal(gesture.move(event(2,NaN,12)),null);assert.equal(gesture.travel,25);cases++;
assert.deepEqual(gesture.end(event(2,35,10)),{tap:false,pointerType:'touch',travel:25});assert.equal(gesture.pointerId,null);cases++;
assert.equal(gesture.cancel(event(2)),false,'A later lost-capture event is harmless after pointerup');cases++;
assert.equal(gesture.start(event(9,900,450)),true);assert.deepEqual(gesture.move(event(9,910,450)),{dx:10,dy:0,pointerType:'touch',travel:10});cases++;
assert.equal(gesture.cancel(),true);assert.equal(gesture.pointerId,null);cases++;
assert.equal(gesture.start(event(0)),true,'Pointer zero remains a valid owner');assert.equal(gesture.pointerId,0);
assert.deepEqual(gesture.end(event(0,22,30)),{tap:true,pointerType:'touch',travel:2});cases++;
assert(gesture.start(event(4)));assert.equal(gesture.end(event(4,40,30)).tap,false,'A displaced pointerup cannot be mistaken for a tap');cases++;
assert(gesture.start(event(5,20,30,{pointerType:'mouse',button:2})));assert.equal(gesture.end(event(5,20,30,{pointerType:'mouse',button:2})).tap,false);cases++;
assert.equal(gesture.start(event(6,Infinity,0)),false);assert.equal(gesture.start({clientX:0,clientY:0}),false);cases++;

const directions=[['right',35,0],['left',-35,0],['up',0,-35],['down',0,35],['up-right',25,-25],['down-left',-25,25]];
const projections=[];
for(const [yaw,pitch] of [[0,0],[1.2,-.25],[-2.9,.45]])for(const pointerType of ['touch','mouse','pen'])for(const invertTouch of [false,true])for(const [label,dx,dy] of directions){
 const camera=new T.PerspectiveCamera(69,1,.14,2250);camera.rotation.set(pitch,-yaw,0,'YXZ');camera.updateMatrixWorld();
 const point=camera.getWorldDirection(new T.Vector3()).multiplyScalar(10),before=point.clone().project(camera);
 const delta=lookDelta(dx,dy,{pointerType,invertTouch});
 camera.rotation.set(pitch+delta.pitch,-(yaw+delta.yaw),0,'YXZ');camera.updateMatrixWorld();
 const after=point.clone().project(camera),factor=pointerType==='touch'&&invertTouch?-1:1;
 if(dx)assert(Math.sign(after.x-before.x)===-Math.sign(dx)*factor,`${pointerType}/${invertTouch}/${label}: horizontal world motion`);
 if(dy)assert(Math.sign(after.y-before.y)===Math.sign(dy)*factor,`${pointerType}/${invertTouch}/${label}: vertical world motion`);
 if(pointerType!=='touch')assert.deepEqual(delta,lookDelta(dx,dy),pointerType+' retains the exact old signs and sensitivity');
 if(yaw===0&&pitch===0&&pointerType==='touch')projections.push({mode:invertTouch?'drag':'camera',gesture:label,sceneNDC:{x:after.x,y:after.y}});
 cases++;
}
assert.deepEqual(lookDelta(50,-50),{yaw:.21,pitch:.18});assert.deepEqual(lookDelta(NaN,Infinity),{yaw:0,pitch:-0});cases++;

class Control extends EventTarget{
 constructor(id){super();this.id=id;this.registrations=[]}
 addEventListener(name,fn,options){this.registrations.push({name,options});super.addEventListener(name,fn,options)}
}
const protectedIds=['walk','forward','flight-rise','canyon-left','pinball-right','photo-hold'];
const protectedNodes=protectedIds.map(id=>new Control(id));
let queried='';const dispose=installGameplayTouchGuards({querySelectorAll(selector){queried=selector;return protectedNodes}});
assert.equal(queried,heldGameplaySelector);
assert(!heldGameplaySelector.includes('canyon-start')&&!heldGameplaySelector.includes('pinball-launch'),'Ordinary start/launch buttons must retain synthesized touch clicks');cases++;
for(const node of protectedNodes){
 assert.equal(node.registrations.find(row=>row.name==='touchstart').options.passive,false);
 for(const type of ['touchstart','contextmenu','selectstart']){const e=new Event(type,{cancelable:true});node.dispatchEvent(e);assert(e.defaultPrevented,node.id+' '+type);cases++}
 const click=new Event('click',{cancelable:true});node.dispatchEvent(click);assert.equal(click.defaultPrevented,false,'Keyboard/native click behavior is not intercepted');cases++;
 const uncancellable=new Event('touchstart');assert.doesNotThrow(()=>node.dispatchEvent(uncancellable));cases++;
}
for(const id of ['history-reader','tribute-story','stock-select','graphics-balanced','canyon-start','pinball-launch']){
 const node=new Control(id);
 for(const type of ['touchstart','contextmenu','selectstart']){const e=new Event(type,{cancelable:true});node.dispatchEvent(e);assert.equal(e.defaultPrevented,false)}cases++;
}
dispose();for(const node of protectedNodes){const e=new Event('touchstart',{cancelable:true});node.dispatchEvent(e);assert.equal(e.defaultPrevented,false);cases++}

function memory(initial){const values=new Map(initial===undefined?[]:[[touchLookStorageKey,initial]]),writes=[];return {values,writes,getItem:key=>values.get(key)??null,setItem(key,value){values.set(key,value);writes.push([key,value])}}}
function preference(storage,defaultMode){
 const select=new Control('touch-look-mode'),status={textContent:''};
 const settings=createTouchLookSettings({select,status,storage,defaultMode});
 return {select,status,settings,change(value){select.value=value;select.dispatchEvent(new Event('change'))}};
}
for(const defaultMode of [undefined,'camera','drag','invalid'])for(const initial of [undefined,'camera','drag','invalid','{"mode":"drag"}']){
 const store=memory(initial),f=preference(store,defaultMode),expected=['camera','drag'].includes(initial)?initial:defaultMode==='drag'?'drag':'camera';
 assert.equal(f.settings.mode(),expected);assert.equal(f.settings.invertTouch(),expected==='drag');assert.equal(f.select.value,expected);
 assert.equal(store.writes.length,0,'Restore never writes or replaces stored preferences');cases++;
}
const store=memory(),f=preference(store);
for(const mode of ['drag','camera','drag']){
 f.change(mode);assert.equal(f.settings.mode(),mode);assert.equal(f.settings.invertTouch(),mode==='drag');
 assert.equal(f.select.value,mode);assert.equal(store.values.get(touchLookStorageKey),mode);assert.match(f.status.textContent,/Saved on this device/);
 assert.equal(preference(store,mode==='drag'?'camera':'drag').settings.mode(),mode,'Stored user choice wins over a later default');cases++;
}
const writes=store.writes.length;assert.equal(f.settings.setMode('drag'),false);f.change('invalid');assert.equal(f.select.value,'drag');assert.equal(store.writes.length,writes);cases++;
for(const storage of [null,{getItem(){throw Error('SecurityError')},setItem(){throw Error('SecurityError')}},{getItem(){return 'camera'},setItem(){throw Error('QuotaExceeded')}}]){
 const f=preference(storage);f.change('drag');assert.equal(f.settings.invertTouch(),true);assert.match(f.status.textContent,/lasts for this visit/);cases++;
}
const descriptor=Object.getOwnPropertyDescriptor(globalThis,'localStorage');
try{
 Object.defineProperty(globalThis,'localStorage',{configurable:true,get(){throw Error('Storage denied')}});
 const f=preference(undefined,'drag');assert.equal(f.settings.invertTouch(),true);f.change('camera');assert.equal(f.settings.invertTouch(),false);assert.match(f.status.textContent,/lasts for this visit/);cases++;
}finally{if(descriptor)Object.defineProperty(globalThis,'localStorage',descriptor);else delete globalThis.localStorage}
const files=['dist/touch-controls.mjs','dist/touch-look-settings.mjs','dist/mobile-controls.css','dist/controls-guide.mjs'];
const hashes=Object.fromEntries(await Promise.all(files.map(async path=>[path,createHash('sha256').update(await readFile(new URL('../'+path,import.meta.url))).digest('hex')])));
const result={status:'PASS',cases,checks:['Secondary touch can own looking while movement is held','Owner-only movement, cancellation and end','No stale gesture after pointerup or global cancel','Tap discrimination with final pointerup coordinates','Camera look and Drag scene both axes through actual Three projection','Unchanged mouse/pen signs and sensitivity','Scoped cancelable contextmenu/selectstart/nonpassive touchstart guards','Action clicks, keyboard clicks and reader events preserved','Saved choice outranks later defaults','Invalid and blocked storage remains usable'],touchProjectionSamples:projections,sourceHashes:hashes,limitations:['Synthetic event and production camera math checks do not prove iOS suppresses every native long-press menu.','Responsive and actual game input integration are checked separately.']};
if(process.argv[2])await writeFile(process.argv[2],JSON.stringify(result,null,2)+'\n');
console.log(JSON.stringify(result,null,2));
