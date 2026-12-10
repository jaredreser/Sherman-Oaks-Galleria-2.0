// Exercise real initialization, modal controls and quality changes with a
// renderer adapter. This verifies state and buffer work, not a GPU FPS claim.
import assert from 'node:assert/strict';
import {readFile,writeFile} from 'node:fs/promises';
import {createHash} from 'node:crypto';
import vm from 'node:vm';
import * as T from '../dist/vendor/three.module.min.js';
import {graphicsProfiles,graphicsProfile,createGraphicsSettings} from '../dist/graphics-settings.mjs';
import {applyGraphicsProfile} from '../dist/graphics-renderer.mjs';
import {cameraNear,cameraFar} from '../dist/render-depth.mjs';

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
 for(const profile of graphicsProfiles){
  let resize,worldBuilds=0,lightingCalls=0,graphicsAvailable;
  const e={T:{...T,WebGLRenderer:Renderer},canvas:{clientWidth:1024,clientHeight:620},window:{devicePixelRatio:2},
   renderer:null,scene:null,camera:null,modernWorld:null,bikeWorld:null,showBike:null,model:null,motors:null,rampModel:null,executiveLift:null,wilderness:null,retrowaveEnvironment:null,applyLighting:null,
   ready:false,dirty:false,finishChoice:{value:'brick'},timeChoice:{value:'day'},towerLiftY:0,cameraNear,cameraFar,
   graphicsSettings:{profile:()=>profile,refresh(state){graphicsAvailable=state.available}},applyGraphicsProfile,
   createMallLighting(){lightingCalls++;return ()=>{}},bikeAvailable:()=>false,createBikeModel:()=>()=>{},syncBike(){},
   buildMall(){worldBuilds++;return {setHayvenhurstRevealed(){},setChristmas(){},setSnow(){},showProjection(){}}},isHayvenhurstRevealed:()=>false,
   createMotorcars:()=>({}),createRampModel:()=>({root:new T.Group()}),createExecutiveLift:()=>({setHeight(){}}),
   createWilderness:()=>({}),createRetrowaveEnvironment:()=>({}),
   $:()=>({complete:false,naturalWidth:0,addEventListener(){}}),changeFinish(){},projectView(){},document:{},
   ResizeObserver:class{constructor(fn){resize=fn}observe(){}}};
  vm.createContext(e);vm.runInContext(controller('initialise')+'\ninitialise();',e);
  assert(e.ready);assert.equal(worldBuilds,1);assert.equal(lightingCalls,1);
  assert.equal(e.renderer.getPixelRatio(),profile.pixelRatioCap);assert.equal(e.renderer.shadowMap.enabled,profile.shadows);
  assert.equal(e.renderer.shadowMap.autoUpdate,false);assert.equal(e.renderer.shadowMap.type,T.PCFSoftShadowMap);
  assert.equal(e.renderer.outputColorSpace,T.SRGBColorSpace);assert.equal(e.renderer.toneMapping,T.ACESFilmicToneMapping);
  assert.equal(e.renderer.toneMappingExposure,1.12);assert.equal(e.renderer.options.antialias,true);
  assert.equal(e.camera.near,cameraNear);assert.equal(e.camera.far,cameraFar);assert.equal(e.camera.aspect,1024/620);
  assert.equal(e.scene.matrixAutoUpdate,false);assert.equal(e.modernWorld.matrixAutoUpdate,false);
  const identities=[e.scene,e.model,e.motors,e.wilderness,e.retrowaveEnvironment];
  const ratios=e.renderer.ratioChanges.length;resize();assert.equal(e.renderer.ratioChanges.length,ratios);
  e.window.devicePixelRatio=1;resize();assert.equal(e.renderer.getPixelRatio(),1);
  assert.deepEqual([e.scene,e.model,e.motors,e.wilderness,e.retrowaveEnvironment],identities);assert.equal(worldBuilds,1);
  checks.push('Production initialization and resize preserve scene for '+profile.id);
 }
}finally{T.DefaultLoadingManager.onLoad=previousOnLoad}

const settingsBinding=source.match(/^const graphicsSettings=createGraphicsSettings\([\s\S]+?^\}\}\);/m)?.[0];
const buttonBinding=source.match(/^\$\('graphics'\)\.onclick=[^\n]+/m)?.[0];
assert(settingsBinding&&buttonBinding,'Use the actual HUD bindings');
for(const available of [true,false]){
 const h=harness(),e=h.ctx,options=graphicsProfiles.map(p=>({value:p.id,checked:false,addEventListener(){},focus(){e.selectedFocus=this.value}}));
 h.get('graphics-content').querySelectorAll=()=>options;
 h.get('graphics-content').querySelector=selector=>h.get(selector.slice(1));
 e.createGraphicsSettings=args=>createGraphicsSettings({...args,storage:null});
 e.applyGraphicsProfile=applyGraphicsProfile;e.renderer=new Renderer({});e.ready=available;e.window.devicePixelRatio=2;
 vm.runInContext(settingsBinding+'\n'+buttonBinding+'\nglobalThis.quality=graphicsSettings;',e);
 if(available)applyGraphicsProfile(e.renderer,e.quality.profile(),e.window.devicePixelRatio);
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
const sources=['dist/graphics-settings.mjs','dist/graphics-renderer.mjs','dist/walk.mjs','dist/render-depth.mjs'];
const hashes=Object.fromEntries(await Promise.all(sources.map(async name=>[name,createHash('sha256').update(await readFile(new URL('../'+name,import.meta.url))).digest('hex')])));
const receipt={status:'PASS',cases:checks.length,checks,sourceHashes:hashes,limits:['Renderer adapter tests state and avoided allocations, not actual GPU frame rate.']};
const out=process.argv[2];if(out)await writeFile(out,JSON.stringify(receipt,null,2)+'\n');
console.log(JSON.stringify(receipt,null,2));
