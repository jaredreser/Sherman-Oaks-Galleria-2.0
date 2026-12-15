// Exercise real initialization, modal controls and quality changes with a
// renderer adapter. This verifies state and buffer work, not a GPU FPS claim.
import assert from 'node:assert/strict';
import {readFile,writeFile} from 'node:fs/promises';
import {createHash} from 'node:crypto';
import vm from 'node:vm';
import * as T from '../dist/vendor/three.module.min.js';
import {graphicsProfiles,graphicsProfile,graphicsPixelRatio,createGraphicsSettings} from '../dist/graphics-settings.mjs';
import {applyGraphicsProfile} from '../dist/graphics-renderer.mjs';
import {createGraphicsViewport,createGraphicsLifecycle} from '../dist/graphics-lifecycle.mjs';
import {cameraNear,cameraFar} from '../dist/render-depth.mjs';
import {createCinemaSlideshow} from '../dist/cinema-slideshow.mjs';

const flowURL=new URL('./check-time-travel-flow.mjs',import.meta.url),flowSource=await readFile(flowURL,'utf8');
const boundary='// Exercise the actual URL/embedded-start bootstrap';
assert.equal(flowSource.split(boundary).length,2);
const foundation=flowSource.slice(0,flowSource.indexOf(boundary))
 .replace(/from\s*(['"])\.\.\/dist\//g,(_,q)=>'from '+q+new URL('../dist/',import.meta.url).href)
 .replaceAll('import.meta.url',JSON.stringify(flowURL.href));
const {harness,controller,source}=await import('data:text/javascript;base64,'+Buffer.from(foundation+'\nexport {harness,controller,source};').toString('base64'));
const checks=[];
class Renderer{
 constructor(options){this.options=options;this.ratio=1;this.ratioChanges=[];this.sizes=[];this.shadowMap={enabled:false,type:0,autoUpdate:true,needsUpdate:false}}
 getPixelRatio(){return this.ratio}
 setPixelRatio(value){this.ratio=value;this.ratioChanges.push(value)}
 setSize(w,h,css){this.sizes.push([w,h,css])}
 setDrawingBufferSize(w,h,ratio){this.ratio=ratio;this.sizes.push([w,h,ratio]);Object.assign(this.options.canvas,{width:Math.floor(w*ratio),height:Math.floor(h*ratio)})}
 getContext(){return {isContextLost:()=>this.lost===true}}
}
function target(){
 const listeners=new Map();
 return {addEventListener(name,fn){if(!listeners.has(name))listeners.set(name,new Set());listeners.get(name).add(fn)},
  removeEventListener(name,fn){listeners.get(name)?.delete(fn)},dispatch(name,event={}){for(const fn of listeners.get(name)||[])fn(event)}};
}
function timers(){
 let id=0;const pending=new Map();
 return {set:(fn,ms)=>{pending.set(++id,{fn,ms});return id},clear:key=>pending.delete(key),flush(){const list=[...pending.values()];pending.clear();for(const item of list)item.fn()},get size(){return pending.size}};
}
for(const profile of graphicsProfiles)for(const dpr of [1,1.5,2,3]){
 const renderer=new Renderer({}),scene=new T.Scene(),geometry=new T.BoxGeometry(),material=new T.MeshStandardMaterial();
 const mesh=new T.Mesh(geometry,material);scene.add(mesh);
 const before={children:scene.children.slice(),geometry:mesh.geometry,material:mesh.material};
 applyGraphicsProfile(renderer,profile,dpr);
 assert.equal(renderer.getPixelRatio(),Math.min(dpr,profile.pixelRatioCap));
 assert.equal(renderer.shadowMap.enabled,profile.shadows);
 const calls=renderer.ratioChanges.length;
 for(let frame=0;frame<120;frame++)assert.equal(applyGraphicsProfile(renderer,profile,dpr),false);
 assert.equal(renderer.ratioChanges.length,calls,'Repeated settings do not resize the buffer');
 assert.deepEqual(scene.children,before.children);assert.strictEqual(mesh.geometry,before.geometry);assert.strictEqual(mesh.material,before.material);
 geometry.dispose();material.dispose();checks.push(profile.id+' at DPR '+dpr+' is stable');
}
{
 const renderer=new Renderer({});
 for(const id of ['original','performance','balanced','performance','original']){
  applyGraphicsProfile(renderer,graphicsProfile(id),2);
  assert.equal(renderer.shadowMap.enabled,id!=='performance');
  if(id!=='performance')assert(renderer.shadowMap.needsUpdate,'Returning to shadows requests a fresh shadow pass');
 }
 assert.equal(renderer.getPixelRatio(),1.65);
 applyGraphicsProfile(renderer,graphicsProfile('original'),1);
 assert.equal(renderer.getPixelRatio(),1,'Changing display density recalculates the cap');
 checks.push('All profiles round-trip and follow display density');
}

// Run the whole production initialize() function, including resize, with only
// GPU and scene-builder adapters. The real Three camera and groups are retained.
const previousOnLoad=T.DefaultLoadingManager.onLoad;
try{
 for(const compact of [false,true])for(const profile of graphicsProfiles){
  let resize,worldBuilds=0,lightingCalls=0,graphicsAvailable,released=0,progressSaves=0,damageSaves=0,fallbacks=0;
  const clock=timers(),nodes=new Map();
  const node=id=>{if(!nodes.has(id))nodes.set(id,{...target(),hidden:false,textContent:'',complete:false,naturalWidth:0,naturalHeight:0});return nodes.get(id)};
  const classes=new Set();
  const e={compact,T:{...T,WebGLRenderer:Renderer},canvas:{...target(),clientWidth:1024,clientHeight:620,width:300,height:150},window:{...target(),devicePixelRatio:2,visualViewport:target()},
   renderer:null,scene:null,camera:null,modernWorld:null,bikeWorld:null,showBike:null,model:null,motors:null,rampModel:null,executiveLift:null,wilderness:null,encinoOakModel:null,retrowaveEnvironment:null,applyLighting:null,
   ready:false,dirty:false,finishChoice:{value:'brick'},timeChoice:{value:'day'},towerLiftY:0,cameraNear,cameraFar,
   graphicsSettings:{profile:()=>profile,refresh(state){graphicsAvailable=state.available}},applyGraphicsProfile,graphicsPixelRatio,
   graphicsViewport:null,graphicsLifecycle:null,usingStillViews:false,cinemaSlideshow:null,prevTime:0,performance:{now:()=>1234},
   createCinemaSlideshow:args=>createCinemaSlideshow({...args,createImage:()=>({...target(),complete:false,naturalWidth:0,naturalHeight:0})}),
   createGraphicsViewport:args=>createGraphicsViewport({...args,setTimer:clock.set,clearTimer:clock.clear}),
   createGraphicsLifecycle:args=>createGraphicsLifecycle({...args,setTimer:clock.set,clearTimer:clock.clear}),
   releaseMovement(){released++},progress:{flush(){progressSaves++}},worldDamage:{flush(){damageSaves++}},
   root:{classList:{toggle(name,on){if(on)classes.add(name);else classes.delete(name)}}},
   openStillViews(){fallbacks++;e.usingStillViews=true;e.ready=false},
   createMallLighting(){lightingCalls++;return ()=>{}},bikeAvailable:()=>false,createBikeModel:()=>()=>{},syncBike(){},
   buildMall(){worldBuilds++;return {repaints:0,restoreSigns(){this.repaints++},setHayvenhurstRevealed(){},setChristmas(){},setSnow(){},showProjection(){}}},isHayvenhurstRevealed:()=>false,
   cars:[],showCar(){},createMotorcars:()=>({}),createRampModel:()=>({root:new T.Group()}),createExecutiveLift:()=>({setHeight(){}}),
   createWilderness:()=>({}),createRetrowaveEnvironment:()=>({}),
   createLosEncinosPark:()=>({group:new T.Group()}),createEncinoOak:()=>({group:new T.Group()}),
   $:node,changeFinish(){},projectView(){},document:{},
   ResizeObserver:class{constructor(fn){resize=fn}observe(){}}};
  vm.createContext(e);vm.runInContext(['graphicsContextLost','pauseGraphics','showGraphicsRecovery','initialise'].map(name=>controller(name)).join('\n')+'\ninitialise();',e);
  assert(e.ready);assert.equal(worldBuilds,1);assert.equal(lightingCalls,1);
  assert.equal(e.renderer.getPixelRatio(),profile.pixelRatioCap);assert.equal(e.renderer.shadowMap.enabled,profile.shadows);
  assert.equal(e.renderer.shadowMap.autoUpdate,false);assert.equal(e.renderer.shadowMap.type,T.PCFSoftShadowMap);
  assert.equal(e.renderer.outputColorSpace,T.SRGBColorSpace);assert.equal(e.renderer.toneMapping,T.ACESFilmicToneMapping);
  assert.equal(e.renderer.toneMappingExposure,1.12);assert.equal(e.renderer.options.antialias,!compact);
  assert.equal(e.camera.near,cameraNear);assert.equal(e.camera.far,cameraFar);assert.equal(e.camera.aspect,1024/620);
  assert.equal(e.scene.matrixAutoUpdate,false);assert.equal(e.modernWorld.matrixAutoUpdate,false);
  const identities=[e.scene,e.model,e.motors,e.wilderness,e.retrowaveEnvironment];
  assert.equal(e.renderer.sizes.length,1,'Startup makes one combined size/density allocation');
  const allocations=e.renderer.sizes.length;
  for(let i=0;i<60;i++){resize();e.window.visualViewport.dispatch('resize')}
  clock.flush();assert.equal(e.renderer.sizes.length,allocations,'Unchanged viewport bursts allocate nothing');
  e.window.devicePixelRatio=1;resize();clock.flush();assert.equal(e.renderer.getPixelRatio(),1);
  assert.deepEqual([e.scene,e.model,e.motors,e.wilderness,e.retrowaveEnvironment],identities);assert.equal(worldBuilds,1);
  checks.push('Production initialization and resize preserve scene for '+profile.id);
  let cancelled=false;e.renderer.lost=true;e.canvas.dispatch('webglcontextlost',{preventDefault(){cancelled=true}});
  assert(cancelled);assert(!e.ready);assert(e.graphicsContextLost());assert.equal(released,1);
  assert.equal(progressSaves,1);assert.equal(damageSaves,1);assert.equal(node('graphics-recovery').hidden,false);
  assert.equal(node('graphics-recovery-still').hidden,true);
  const lostAllocations=e.renderer.sizes.length;e.canvas.clientHeight=500;resize();clock.flush();
  assert.equal(e.renderer.sizes.length,lostAllocations,'No drawing buffer work while paused');
  assert.equal(node('graphics-recovery-still').hidden,false,'Timed out recovery offers a manual still view');
  e.renderer.lost=false;e.canvas.dispatch('webglcontextrestored');await Promise.resolve();
  assert.equal(e.model.repaints,1);assert(e.ready);assert(!e.graphicsContextLost());assert.equal(e.prevTime,1234);
  assert.equal(released,2,'Restoration clears any input before resuming motion');
  assert(e.renderer.shadowMap.needsUpdate);assert(e.dirty);assert.equal(node('graphics-recovery').hidden,true);
  assert.equal(e.camera.aspect,1024/500);assert.equal(e.renderer.sizes.length,lostAllocations+1);
  assert.deepEqual([e.scene,e.model,e.motors,e.wilderness,e.retrowaveEnvironment],identities);assert.equal(worldBuilds,1);
  checks.push('Production context recovery preserves pose/world and resets time for '+profile.id);
  e.renderer.lost=true;e.canvas.dispatch('webglcontextlost',{preventDefault(){}});
  e.graphicsLifecycle.useStillViews();assert.equal(fallbacks,1);assert(e.usingStillViews);assert(!e.ready);
  e.renderer.lost=false;e.canvas.dispatch('webglcontextrestored');await Promise.resolve();clock.flush();
  assert(!e.ready);assert.equal(fallbacks,1);assert.equal(clock.size,0);
  checks.push('Production manual fallback prevents late automatic recovery for '+profile.id);
 }
}finally{T.DefaultLoadingManager.onLoad=previousOnLoad}

const settingsBinding=source.match(/^const graphicsSettings=createGraphicsSettings\([\s\S]+?^\}\}\);/m)?.[0];
const buttonBinding=source.match(/^\$\('graphics'\)\.onclick=[^\n]+/m)?.[0];
assert(settingsBinding&&buttonBinding,'Use the actual HUD bindings');
for(const available of [true,false]){
 const h=harness(),e=h.ctx,options=graphicsProfiles.map(p=>({value:p.id,checked:false,addEventListener(){},focus(){e.selectedFocus=this.value}}));
 h.get('graphics-content').querySelectorAll=()=>options;
 h.get('graphics-content').querySelector=selector=>h.get(selector.slice(1));
 e.compact=false; e.createGraphicsSettings=args=>createGraphicsSettings({...args,storage:null});
 e.applyGraphicsProfile=applyGraphicsProfile;e.renderer=new Renderer({canvas:e.canvas});e.ready=available;e.usingStillViews=!available;e.window.devicePixelRatio=2;
 Object.assign(e.canvas,{clientWidth:390,clientHeight:640,width:300,height:150});
 vm.runInContext(settingsBinding+'\n'+buttonBinding+'\nglobalThis.quality=graphicsSettings;',e);
 e.graphicsViewport=createGraphicsViewport({canvas:e.canvas,renderer:e.renderer,pixelRatio:()=>graphicsPixelRatio(e.quality.profile(),e.window.devicePixelRatio)});
 if(available){applyGraphicsProfile(e.renderer,e.quality.profile(),e.window.devicePixelRatio,{managePixelRatio:false});e.graphicsViewport.resizeNow()}
 e.keys.add('KeyW');e.held.add('forward');h.get('graphics').onclick();
 assert.equal(e.keys.size,0);assert.equal(e.held.size,0);assert(e.panel.open);
 assert.equal(h.get('graphics-content').hidden,false);assert.equal(h.get('panel-title').textContent,'Graphics');
 assert.equal(h.get('graphics-availability').hidden,available);assert.equal(e.selectedFocus,'original');
 for(const name of ['help','directory','stock','progress','tribute'])assert.equal(h.get(name+'-content').hidden,true);
 e.dirty=false;e.quality.select('performance');
 assert.equal(e.dirty,available,'Only a live renderer is dirtied by a preset');
 if(available){assert.equal(e.renderer.getPixelRatio(),1);assert.equal(e.renderer.shadowMap.enabled,false)}
 e.quality.select('original');
 if(available){assert.equal(e.renderer.getPixelRatio(),1.65);assert.equal(e.renderer.shadowMap.enabled,true)}
 e.panel.close();assert.equal(e.panel.open,false);
 h.flow.openPanel('help');assert.equal(h.get('graphics-content').hidden,true);
 checks.push('Production HUD open/change/close at 3D available='+available);
}
const sources=['dist/graphics-settings.mjs','dist/graphics-renderer.mjs','dist/graphics-lifecycle.mjs','dist/walk.mjs','dist/render-depth.mjs','dist/cinema-slideshow.mjs','dist/cinema-slides-data.mjs'];
const hashes=Object.fromEntries(await Promise.all(sources.map(async name=>[name,createHash('sha256').update(await readFile(new URL('../'+name,import.meta.url))).digest('hex')])));
const receipt={status:'PASS',cases:checks.length,checks,sourceHashes:hashes,limits:['Renderer adapter tests state and avoided allocations, not actual GPU frame rate.']};
const out=process.argv[2];if(out)await writeFile(out,JSON.stringify(receipt,null,2)+'\n');
console.log(JSON.stringify(receipt,null,2));
