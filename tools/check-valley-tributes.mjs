// Exercise the shipped mall and parked fleet with a portrait, eye-height camera.
import assert from 'node:assert/strict';
import * as T from '../dist/vendor/three.module.min.js';
import {buildMall} from '../dist/architecture.mjs';
import {createMotorcars} from '../dist/motorcars.mjs';
import {world} from '../dist/plan.mjs';
import {valleyTributes} from '../dist/valley-tributes.mjs';
import {createTributeReader} from '../dist/tribute-reader.mjs';
import {createExplorationProgress} from '../dist/exploration-progress.mjs';
import {explorationCatalog} from '../dist/exploration-catalog.mjs';
import {createEncinoOak} from '../dist/encino-oak.mjs';

const noop=()=>{},gradient=()=>({addColorStop:noop});
function element(){return {ownerDocument:globalThis.document,children:[],hidden:false,addEventListener:noop,setAttribute:noop,
 append(...nodes){this.children.push(...nodes)},replaceChildren(...nodes){this.children=nodes}}}
globalThis.document={createElement(tag){
 if(tag!=='canvas')return element();
 const canvas={width:2,height:2};
 const context=new Proxy({canvas,createLinearGradient:gradient,createRadialGradient:gradient,
  measureText:s=>({width:s.length*16,actualBoundingBoxAscent:73,actualBoundingBoxDescent:0}),
  createImageData:(w,h)=>({data:new Uint8ClampedArray(w*h*4),width:w,height:h})},
  {get:(target,key)=>key in target?target[key]:noop});
 canvas.getContext=()=>context;return canvas;
},createElementNS:()=>({addEventListener:noop,removeEventListener:noop})};

const scene=new T.Scene(),neighborhood=new T.Group();scene.add(neighborhood);
const mall=buildMall(neighborhood),motors=createMotorcars(scene),oak=createEncinoOak(scene);
const camera=new T.PerspectiveCamera(69,390/844,.065,2250),up=new T.Vector3(0,1,0);
const nodes=new Map(),$=id=>{if(!nodes.has(id))nodes.set(id,element());return nodes.get(id)};
const saved=new Map([['galleria-exploration-v1',JSON.stringify({version:1,discovered:{eggs:['liberace-piano-pool']}})]]);
const storage={getItem:k=>saved.get(k),setItem:(k,v)=>saved.set(k,v)};
const journal=()=>createExplorationProgress({catalog:explorationCatalog,storage}),progress=journal();
const reader=createTributeReader($,progress,()=>reader.renderCard());
reader.renderGuide();
assert.equal(valleyTributes.length,34,'Sixteen original tributes plus nine discoveries in each expansion batch');
const heritageIds=['encino-oak','moses-sherman','fitzgerald','burroughs','wonderful-life','jaws','forty-year-old-virgin','encino-man','pta-valley-films'];
const cultureIds=['sound-city','phil-hartman','wayne-gretzky','levar-burton','paula-abdul','sally-ride','haim','aviation-pioneers','the-office'];
for(const id of [...heritageIds,...cultureIds]){const t=valleyTributes.find(t=>t.id===id);assert(t,id+' is included');for(const era of ['brick','photo','modern'])assert(t.eras.includes(era),id+' is available in '+era)}
assert.equal($('tribute-list').children.length,valleyTributes.length);assert.equal($('tribute-count').textContent,'1 of '+valleyTributes.length+' found');
assert.equal($('tribute-list').children[0].children[0].textContent,valleyTributes[0].clue);
$('tribute-list').children[valleyTributes.findIndex(t=>t.id==='liberace')].children[0].onclick();assert.equal($('panel-title').textContent,'Liberace');

const found=new Set();
let sights=0,meshes=0;
const props=scene.getObjectByName('Valley tributes');props.traverse(o=>{if(o.isMesh)meshes++});
assert.equal(props.children.length,valleyTributes.filter(t=>t.id!=='liberace'&&!t.external).length);assert(meshes<190,'Batch static solids and keep readable artwork');
for(const era of ['brick','photo','modern','wilderness']){
 const wild=era==='wilderness';
 neighborhood.visible=!wild;mall.setFinish(era!=='brick');mall.setModern(era==='modern');motors.setWilderness(wild);oak.setEra(era);
 scene.updateMatrixWorld(true);
 for(const t of valleyTributes){
  const [x,z]=world(t.p),aim=new T.Vector3(...t.aim).applyAxisAngle(up,t.yaw).add(new T.Vector3(x,t.y,z));
  const pool=t.id==='liberace',visible=t.eras.includes(era);
  if(!wild&&!pool&&!t.external)assert.equal(props.children.find(g=>g.userData.tributeId===t.id).visible,visible,t.id+' era mesh');
  for(const distance of (pool?[14,28]:[2.1,4])){
   const front=new T.Vector3(Math.sin(t.yaw),0,Math.cos(t.yaw));
   camera.position.copy(aim).addScaledVector(front,pool?distance*.45:distance);
   camera.position.y=pool?distance:t.y+1.62;camera.lookAt(aim);camera.updateMatrixWorld();
   const player=camera.position.clone();if(!pool)player.y=t.y;
   const before=camera.matrixWorld.clone(),seen=mall.tributes.find(camera,era,player,scene,null);
   assert.equal(seen?.id,visible?t.id:undefined,era+' '+t.id+' at '+distance+' m');
   if(!seen)continue;
   sights++;reader.updatePrompt(seen,pool);
   const first=!found.has(t.id)&&!pool;
   assert.equal(progress.discover('eggs',t.discovery),first,t.title+' unique credit');
   found.add(t.id);reader.openNearby();assert.equal($('panel-title').textContent,t.title);
   assert.equal($('panel-kicker').textContent,t.connection);assert.equal($('tribute-story').textContent,t.body);
   assert.match($('tribute-source').href,/^https:\/\//);assert.equal($('tribute-source').href,t.source.url);
   assert.equal(camera.matrixWorld.equals(before),true,'Reading a card retained the view');
   // A view aimed away must have no active story prompt.
   camera.rotateY(Math.PI);camera.updateMatrixWorld();
   assert.equal(mall.tributes.find(camera,era,player,scene,null),null,t.title+' outside view');
  }
 }
}
reader.updatePrompt(null,false);assert.equal($('tribute-action').hidden,true);
reader.renderGuide();assert.equal($('tribute-count').textContent,valleyTributes.length+' of '+valleyTributes.length+' found');
for(const [i,t] of valleyTributes.entries()){
 assert(journal().has('eggs',t.discovery));$('tribute-list').children[i].children[0].onclick();
 assert.equal($('panel-title').textContent,t.title);
}
console.log(sights+' portrait observations with parked vehicles, all '+valleyTributes.length+' sourced cards, legacy credit, saved return visits, all era gates and '+meshes+' static display meshes passed.');
