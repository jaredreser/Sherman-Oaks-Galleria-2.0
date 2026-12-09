// Exercise actual scene materials and the production era/time update order.
import assert from 'node:assert/strict';
import {readFileSync,writeFileSync,mkdirSync} from 'node:fs';
import {resolve,dirname} from 'node:path';
import {createHash} from 'node:crypto';
import * as T from '../dist/vendor/three.module.min.js';
import {createRetrowaveEnvironment} from '../dist/retrowave-environment.mjs';
import {worldDamage} from '../dist/world-damage.mjs';
import {roadEraBrightness} from '../dist/road-era-finish.mjs';

const noop=()=>{},gradient=()=>({addColorStop:noop});
const hash=data=>createHash('sha256').update(data).digest('hex');
const sourceFiles=['road-era-finish.mjs','exterior.mjs','architecture.mjs','retrowave-environment.mjs','walk.mjs'];
const sourceHashes=Object.fromEntries(sourceFiles.map(n=>[n,hash(readFileSync(new URL('../dist/'+n,import.meta.url)))]));
globalThis.document={
 createElement:tag=>{
  assert.equal(tag,'canvas');const canvas={width:0,height:0};
  const state={canvas,createLinearGradient:gradient,createRadialGradient:gradient,
   createImageData:(w,h)=>({width:w,height:h,data:new Uint8ClampedArray(w*h*4)}),
   measureText:t=>({width:String(t).length*16,actualBoundingBoxAscent:73,actualBoundingBoxDescent:0})};
  canvas.getContext=()=>new Proxy(state,{get:(o,k)=>k in o?o[k]:noop,set:(o,k,v)=>(o[k]=v,true)});return canvas;
 },
 createElementNS:(_namespace,tag)=>{assert.equal(tag,'img');return {addEventListener(){},removeEventListener(){}}}
};
const {buildMall}=await import('../dist/architecture.mjs');
const scene=new T.Group(),model=buildMall(scene),retrowave=createRetrowaveEnvironment(scene);
const source=readFileSync(new URL('../dist/walk.mjs',import.meta.url),'utf8');
const eraBlock=source.match(/retrowaveEnvironment\?\.setEnabled\(false\);\n if\(model\)\{model\.setFinish\(photo\|\|in2000s\(\)\);[^\n]+\n retrowaveEnvironment\?\.setEnabled\(timeChoice\.value==='retrowave'\);/)?.[0];
const timeBlock=source.match(/retrowaveEnvironment\?\.setEnabled\(false\);\n model\?\.setChristmas\(festive\);\n model\?\.setSnow\([^\n]+\n if\(model\)worldDamage\.bindScene\(modernWorld\);\n retrowaveEnvironment\?\.setEnabled\(timeChoice\.value==='retrowave'\);/)?.[0];
assert(eraBlock&&timeBlock,'Use the actual production era/time ordering');
const eraUpdate=new Function('model','retrowaveEnvironment','photo','in2000s','inWilderness','timeChoice','worldDamage','modernWorld','rampModel','renderer',eraBlock);
const timeUpdate=new Function('model','retrowaveEnvironment','festive','inWilderness','timeChoice','worldDamage','modernWorld',timeBlock);
const timeChoice={value:'day'};let era='photo',updates=0;
function changeEra(next){era=next;eraUpdate(model,retrowave,era!=='brick',()=>era==='modern',()=>false,timeChoice,worldDamage,scene,null,{shadowMap:{}});updates++}
function changeTime(next){timeChoice.value=next;timeUpdate(model,retrowave,next==='xmas',()=>false,timeChoice,worldDamage,scene);updates++}

// Warm the existing lazy modern/holiday/Retrowave scenes before counting resources.
for(const e of ['brick','photo','modern']){changeEra(e);changeTime('xmas');changeTime('retrowave');changeTime('day')}
changeEra('photo');
function materials(){const result=new Set();scene.traverse(n=>{for(const m of Array.isArray(n.material)?n.material:n.material?[n.material]:[])result.add(m)});return [...result]}
const before=materials(),byName=new Map(before.map(m=>[m.name,m]));
const expected=[
 '20 / 20 Video parking asphalt','Casa de Cadillac motor court','Encino IHOP lot asphalt',
 'Encino McDonald’s paved lane','Encino wash asphalt surround','Executive parking apron asphalt',
 'Fashion Square parking asphalt','Gelsons customer lot asphalt','Imperial rooftop helipad asphalt',
 'North retail parking asphalt','Sepulveda Basin road asphalt','Street pavement asphalt','Valley Bank lot asphalt',
 'Valley College campus parking asphalt','Van Nuys Airport runway asphalt','weathered asphalt'
];
const roadMaterials=expected.map(name=>{const material=byName.get(name);assert(material,'Actual road material: '+name);return material});
const baseline=new Map(roadMaterials.map(m=>[m,m.color.clone()]));
const protectedNames=['garage asphalt','sidewalk concrete','Street shoulder paving','Street edge road paint','Street center lane paint',
 'crosswalk paint','traffic paint','Van Nuys Airport runway traffic paint','Van Nuys Airport taxiway traffic paint',
 'Van Nuys Airport apron concrete paving','Valley College campus concrete paving','Fashion Square cream concourse tile paving'];
const protectedMaterials=protectedNames.map(name=>{const material=byName.get(name);assert(material,'Actual protected material: '+name);return {material,color:material.color.clone()}});
const roadMeshes=[];scene.traverse(n=>{if(n.isMesh&&roadMaterials.includes(n.material))roadMeshes.push({node:n,geometry:n.geometry,material:n.material,map:n.material.map})});
assert(roadMeshes.length>=16);
// Interior finish changes intentionally select different existing floor maps.
// Check all geometry/material identities and the road maps separately.
const resourceSet=()=>{const ids=new Set();scene.traverse(n=>{if(n.geometry)ids.add('g'+n.geometry.uuid);for(const m of Array.isArray(n.material)?n.material:n.material?[n.material]:[])ids.add('m'+m.uuid)});return [...ids].sort()};
const resources=resourceSet(),retroResources={...retrowave.stats},colors={},near=(a,b,label)=>assert(Math.abs(a-b)<1e-12,label);
function check(label){
 assert(!retrowave.enabled,'Evaluate normal road finishes after leaving Retrowave');
 for(const m of roadMaterials){const normal=baseline.get(m),factor=roadEraBrightness[era];for(const c of ['r','g','b'])near(m.color[c],normal[c]*factor,label+' '+m.name+' '+c)}
 for(const {material,color} of protectedMaterials)for(const c of ['r','g','b'])near(material.color[c],color[c],label+' preserves '+material.name);
 for(const r of roadMeshes){assert.strictEqual(r.node.geometry,r.geometry);assert.strictEqual(r.node.material,r.material);assert.strictEqual(r.node.material.map,r.map)}
 assert.deepEqual(resourceSet(),resources,label+' reuses existing geometry and materials');
 assert.deepEqual(retrowave.stats,retroResources,label+' reuses existing Retrowave resources');
 colors[era]=Object.fromEntries(roadMaterials.map(m=>[m.name,m.color.toArray()]));
}
let cases=0;
for(const next of ['brick','photo','modern','brick','modern','photo']){
 changeEra(next);check('ordinary era');cases++;
 changeTime('retrowave');changeEra(next==='brick'?'modern':next==='modern'?'photo':'brick');changeTime('day');check('Retrowave era change');cases++;
 changeTime('xmas');changeEra(next);changeTime('day');check('Christmas era change');cases++;
}
changeEra('photo');check('exact 1990s restoration');cases++;
for(const m of roadMaterials)assert.deepEqual(m.color.toArray(),baseline.get(m).toArray(),'No accumulated tint after repeated travel');
for(const c of ['r','g','b']){const i=['r','g','b'].indexOf(c);assert(colors.brick['weathered asphalt'][i]>colors.photo['weathered asphalt'][i]);assert(colors.photo['weathered asphalt'][i]>colors.modern['weathered asphalt'][i])}
for(const name of sourceFiles)assert.equal(hash(readFileSync(new URL('../dist/'+name,import.meta.url))),sourceHashes[name],name+' stayed fixed during the check');
const report={release:136,status:'PASS',cases,productionUpdateCalls:updates,asphaltMaterials:expected,protectedMaterials:protectedMaterials.map(r=>r.material.name),
 roadMeshes:roadMeshes.length,brightness:roadEraBrightness,colors,exact1990sRestoration:true,resourceIdentitiesUnchanged:{geometry:true,materials:true,roadTextures:true,retrowave:true},
 productionEraAndTimeBlocks:true,limitations:['Canvas adapters exercise scene and material state; appearance requires separate native or browser review.'],
 sourceHashes};
const out=process.argv.find(a=>a.startsWith('--out='))?.slice(6);if(out){mkdirSync(dirname(resolve(out)),{recursive:true});writeFileSync(resolve(out),JSON.stringify(report,null,2)+'\n')}
console.log(JSON.stringify(report));
