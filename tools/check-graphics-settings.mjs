// Preference lifecycle and real change listeners, without requiring a GPU.
import assert from 'node:assert/strict';
import {readFile,writeFile} from 'node:fs/promises';
import {createHash} from 'node:crypto';
import {graphicsProfiles,graphicsProfile,graphicsPixelRatio,graphicsStorageKey,createGraphicsSettings} from '../dist/graphics-settings.mjs';

let cases=0;
function fixture(storage){
 const options=graphicsProfiles.map(profile=>({value:profile.id,checked:false,listeners:new Map(),addEventListener(name,fn){this.listeners.set(name,fn)},focus(){this.focused=true}}));
 const status={textContent:''},availability={hidden:true};
 const button={attributes:new Map(),setAttribute(name,value){this.attributes.set(name,value)}};
 const content={querySelectorAll:()=>options,querySelector:selector=>selector==='#graphics-status'?status:availability};
 const applied=[];
 const settings=createGraphicsSettings({content,button,storage,onChange:(next,previous)=>applied.push({next,previous})});
 const change=id=>{for(const option of options)option.checked=option.value===id;options.find(option=>option.value===id).listeners.get('change')()};
 return {settings,options,status,availability,button,applied,change};
}
function memory(initial){
 const values=new Map(initial===undefined?[]:[[graphicsStorageKey,initial]]),writes=[];
 return {values,writes,getItem:key=>values.get(key)??null,setItem(key,value){values.set(key,value);writes.push([key,value])}};
}
for(const initial of [undefined,'','unknown','{"version":9,"mode":"performance"}']){
 const storage=memory(initial),f=fixture(storage);
 assert.equal(f.settings.profile().id,'original');
 assert.equal(f.settings.profile().pixelRatioCap,1.65);
 assert.equal(f.settings.profile().shadows,true);
 assert.equal(f.options.filter(option=>option.checked).length,1);
 assert.equal(f.options.find(option=>option.checked).value,'original');
 assert.equal(f.applied.length,0,'Initial preference must not access an uninitialized renderer');
 assert.equal(storage.writes.length,0,'Read-only startup does not overwrite a saved value');cases++;
}
for(const profile of graphicsProfiles){
 const f=fixture(memory(profile.id));
 assert.strictEqual(f.settings.profile(),profile);
 assert.match(f.status.textContent,/Saved on this device/);
 assert.match(f.button.attributes.get('aria-label'),new RegExp(profile.label+' selected'));
 f.settings.focus();assert(f.options.find(option=>option.value===profile.id).focused);cases++;
}
const store=memory(),f=fixture(store);
for(const id of ['balanced','performance','original','performance','balanced','original']){
 const before=f.settings.profile(),count=f.applied.length;
 f.change(id);
 assert.equal(f.settings.profile().id,id);
 assert.equal(f.applied.length,count+1);
 assert.strictEqual(f.applied.at(-1).previous,before);
 assert.strictEqual(f.applied.at(-1).next,f.settings.profile());
 assert.equal(store.values.get(graphicsStorageKey),id);
 assert.equal(f.options.find(option=>option.checked).value,id);
 assert.equal(fixture(store).settings.profile().id,id,'A fresh visit restores a deliberate choice');cases++;
}
const count=f.applied.length,writes=store.writes.length;
assert.equal(f.settings.select('original'),false);assert.equal(f.settings.select('invalid'),false);
assert.equal(f.applied.length,count);assert.equal(store.writes.length,writes);cases++;

for(const storage of [null,{getItem(){throw Error('SecurityError')},setItem(){throw Error('SecurityError')}},{getItem(){return 'balanced'},setItem(){throw Error('QuotaExceededError')}}]){
 const f=fixture(storage);f.change('performance');
 assert.equal(f.settings.profile().id,'performance');assert.equal(f.applied.length,1);
 assert.match(f.status.textContent,/lasts for this visit/);
 assert.doesNotMatch(f.status.textContent,/Saved/);
 f.change('original');assert.equal(f.settings.profile().id,'original');cases++;
}
const descriptor=Object.getOwnPropertyDescriptor(globalThis,'localStorage');
try{
 Object.defineProperty(globalThis,'localStorage',{configurable:true,get(){throw Error('Storage is blocked')}});
 const f=fixture(undefined);assert.equal(f.settings.profile().id,'original');f.change('balanced');
 assert.equal(f.settings.profile().id,'balanced');assert.match(f.status.textContent,/lasts for this visit/);cases++;
}finally{
 if(descriptor)Object.defineProperty(globalThis,'localStorage',descriptor);else delete globalThis.localStorage;
}
f.settings.refresh({available:false});assert.equal(f.availability.hidden,false);
assert.equal(f.settings.profile().id,'original');assert.equal(f.applied.length,count);
f.settings.refresh();assert.equal(f.availability.hidden,false);
f.settings.refresh({available:true});assert.equal(f.availability.hidden,true);cases++;

for(const profile of graphicsProfiles){
 assert(Object.isFrozen(profile));
 for(const dpr of [.75,1,1.25,1.5,2,3]){
  assert.equal(graphicsPixelRatio(profile,dpr),Math.min(dpr,profile.pixelRatioCap));cases++;
 }
 for(const dpr of [0,-1,undefined,NaN,Infinity])assert.equal(graphicsPixelRatio(profile,dpr),1);
}
assert(Object.isFrozen(graphicsProfiles));
assert.strictEqual(graphicsProfile('unrecognized'),graphicsProfiles[0]);
assert.equal(graphicsProfiles[1].shadows,true);assert.equal(graphicsProfiles[2].shadows,false);

const html=await readFile(new URL('../dist/index.html',import.meta.url),'utf8');
assert.match(html,/<button\b[^>]*id="graphics"[^>]*aria-haspopup="dialog"[^>]*aria-controls="panel"/);
assert.equal((html.match(/<dialog\b/g)||[]).length,1,'Use the existing modal so movement and focus share one guard');
assert.match(html,/<section\b[^>]*id="graphics-content"[^>]*hidden/);
assert.match(html,/<fieldset class="graphics-presets"><legend>Rendering quality<\/legend>/);
for(const profile of graphicsProfiles)assert.match(html,new RegExp('<input[^>]+type="radio"[^>]+name="graphics-mode"[^>]+id="graphics-'+profile.id+'"[^>]+value="'+profile.id+'"'));
assert.match(html,/id="graphics-availability"[^>]*hidden>These settings apply to the 3D view/);
assert.match(html,/id="graphics-status"[^>]*role="status"[^>]*aria-live="polite"/);cases++;
const files=['dist/graphics-settings.mjs','dist/graphics.css','dist/index.html'];
const hashes=Object.fromEntries(await Promise.all(files.map(async path=>[path,createHash('sha256').update(await readFile(new URL('../'+path,import.meta.url))).digest('hex')])));
const result={status:'PASS',cases,profiles:graphicsProfiles,checks:['Unchanged Original default','Safe saved preference restore','Actual native radio change listeners','Immediate single callback per change','No work for repeated/invalid selection','Selected-option focus','Storage absence, blocked getter and write failure','Still-view notice without changing preference','Valid device pixel-ratio caps','Single accessible existing dialog'],sourceHashes:hashes};
if(process.argv[2])await writeFile(process.argv[2],JSON.stringify(result,null,2)+'\n');
console.log(JSON.stringify(result,null,2));
