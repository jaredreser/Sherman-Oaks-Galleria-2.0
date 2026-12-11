import * as T from './vendor/three.module.min.js';
import {hayvenhurstUncutAt,hayvenhurstMailboxProtectedAt} from './hayvenhurst-reveal.mjs';

// A fixed world grid cuts the actual building fragments, including batched
// facades. The same cells answer collision queries. No decals, replacement
// buildings, physics bodies, or per-impact meshes accumulate while driving.
export const WORLD_DAMAGE_STORAGE_KEY='galleria-world-damage-v1';
// Retain the old square resolution for explicit custom-grid callers. The
// production mask pads that lattice, rather than stretching any saved holes.
export const WORLD_DAMAGE_RESOLUTION=768;
export const WORLD_DAMAGE_LEGACY_BOUNDS=Object.freeze([-1500,-1550,1500,1520]);
export const WORLD_DAMAGE_DIMENSIONS=Object.freeze([832,1281]);
export const WORLD_DAMAGE_BOUNDS=Object.freeze([-1652.34375,-3600.6640625,1597.65625,1520]);
export const WORLD_DAMAGE_FLOOR_SKIN=.03;
export const WORLD_DAMAGE_SUPPORT_RISE=1.40;
const SCALE=.31,HEIGHT_OFFSET=32,HEIGHT_STEPS=256;
const ERAS=['brick','photo','modern'];
// These existing shared materials contain the walkable road/garage tops.
// Keep their upward faces only close to the carved floor, so a tall truck can
// still cut columns, overhead slabs and ceilings. This retains actual road
// grades when its rear is lower than the pavement under its nose. The 1.40 m
// allowance covers the measured road and garage grades across its footprint,
// while the next north garage deck is 2.91 m above the preceding one.
const SUPPORT_MATERIALS=new Set(['weathered asphalt','garage asphalt','sidewalk concrete','planted strips','garage painted concrete']);
export const preservesDamageSupport=material=>material?.userData?.worldDamageSupportSurface===true||
 (material?.userData?.worldDamageSupportSurface!==false&&SUPPORT_MATERIALS.has(material?.name));
const clamp=(x,a,b)=>Math.max(a,Math.min(b,x));
const finitePose=p=>p&&[p.x,p.z,p.y,p.yaw].every(Number.isFinite);
const lowCode=p=>p>>>16,highCode=p=>p&65535;
const height=code=>code/HEIGHT_STEPS-HEIGHT_OFFSET;
const packedRange=(floor,ceiling)=>{
 const lo=clamp(Math.floor((floor+HEIGHT_OFFSET)*HEIGHT_STEPS),0,65534);
 const hi=clamp(Math.ceil((ceiling+HEIGHT_OFFSET)*HEIGHT_STEPS),lo+1,65535);
 return (lo*65536+hi)>>>0;
};

const vertexDeclarations=`
 varying vec3 vGalleriaDamageWorld;
 #ifdef GALLERIA_DAMAGE_SUPPORT_SURFACE
  varying float vGalleriaDamageSupportUp;
 #endif
`;
const vertexPosition=`
 vec4 galleriaDamagePosition=vec4(transformed,1.0);
 #ifdef USE_BATCHING
  galleriaDamagePosition=batchingMatrix*galleriaDamagePosition;
 #endif
 #ifdef USE_INSTANCING
  galleriaDamagePosition=instanceMatrix*galleriaDamagePosition;
 #endif
 vGalleriaDamageWorld=(modelMatrix*galleriaDamagePosition).xyz;
 #ifdef GALLERIA_DAMAGE_SUPPORT_SURFACE
  // Transport surfaces are static; start with their actual geometric normal.
  // Match Three's inverse-scale handling for batched/instanced transforms.
  vec3 galleriaSupportNormal=normal;
  #ifdef USE_BATCHING
   mat3 galleriaSupportBatch=mat3(batchingMatrix);
   galleriaSupportNormal/=vec3(dot(galleriaSupportBatch[0],galleriaSupportBatch[0]),dot(galleriaSupportBatch[1],galleriaSupportBatch[1]),dot(galleriaSupportBatch[2],galleriaSupportBatch[2]));
   galleriaSupportNormal=galleriaSupportBatch*galleriaSupportNormal;
  #endif
  #ifdef USE_INSTANCING
   mat3 galleriaSupportInstance=mat3(instanceMatrix);
   galleriaSupportNormal/=vec3(dot(galleriaSupportInstance[0],galleriaSupportInstance[0]),dot(galleriaSupportInstance[1],galleriaSupportInstance[1]),dot(galleriaSupportInstance[2],galleriaSupportInstance[2]));
   galleriaSupportNormal=galleriaSupportInstance*galleriaSupportNormal;
  #endif
  mat3 galleriaSupportModel=mat3(modelMatrix);
  galleriaSupportNormal/=vec3(dot(galleriaSupportModel[0],galleriaSupportModel[0]),dot(galleriaSupportModel[1],galleriaSupportModel[1]),dot(galleriaSupportModel[2],galleriaSupportModel[2]));
  vGalleriaDamageSupportUp=normalize(galleriaSupportModel*galleriaSupportNormal).y;
 #endif
`;
const fragmentDeclarations=`
 varying vec3 vGalleriaDamageWorld;
 uniform sampler2D uGalleriaDamageMask;
 uniform vec4 uGalleriaDamageBounds;
 uniform vec4 uGalleriaDamageTouched;
 uniform bool uGalleriaDamageEnabled;
 #ifdef GALLERIA_DAMAGE_SUPPORT_SURFACE
  varying float vGalleriaDamageSupportUp;
 #endif
`;
const fragmentDiscard=`
 if(uGalleriaDamageEnabled &&
    vGalleriaDamageWorld.x>=uGalleriaDamageTouched.x && vGalleriaDamageWorld.z>=uGalleriaDamageTouched.y &&
    vGalleriaDamageWorld.x<uGalleriaDamageTouched.z && vGalleriaDamageWorld.z<uGalleriaDamageTouched.w){
  vec2 damageUv=(vGalleriaDamageWorld.xz-uGalleriaDamageBounds.xy)/uGalleriaDamageBounds.zw;
  vec4 damageBytes=floor(texture2D(uGalleriaDamageMask,damageUv)*255.0+0.5);
  float damageFloorCode=dot(damageBytes.rg,vec2(256.0,1.0));
  float damageCeilingCode=dot(damageBytes.ba,vec2(256.0,1.0));
  float damageFloor=damageFloorCode/256.0-32.0;
  float damageCeiling=damageCeilingCode/256.0-32.0;
  bool damageKeepsSupport=false;
  #ifdef GALLERIA_DAMAGE_SUPPORT_SURFACE
   damageKeepsSupport=vGalleriaDamageSupportUp>0.65 && vGalleriaDamageWorld.y<=damageFloor+${WORLD_DAMAGE_SUPPORT_RISE.toFixed(2)};
  #endif
  if(!damageKeepsSupport && damageCeilingCode>damageFloorCode && vGalleriaDamageWorld.y>damageFloor+${WORLD_DAMAGE_FLOOR_SKIN.toFixed(2)} && vGalleriaDamageWorld.y<=damageCeiling) discard;
 }
`;

// Public for a focused shader contract test against the exact bundled Three
// shader library. Existing callbacks run first, so their changes survive.
export function injectWorldDamageShader(shader,uniforms,{preserveSupportFaces=false}={}){
 if(shader.vertexShader.includes('vGalleriaDamageWorld'))return true;
 if(!shader.vertexShader.includes('#include <project_vertex>')||
    !shader.vertexShader.includes('#include <common>')||
    !/void\s+main\s*\(\s*\)\s*\{/.test(shader.fragmentShader))return false;
 Object.assign(shader.uniforms,uniforms);
 const supportDefine=preserveSupportFaces?'\n#define GALLERIA_DAMAGE_SUPPORT_SURFACE\n':'';
 shader.vertexShader=shader.vertexShader
  .replace('#include <common>','#include <common>'+supportDefine+vertexDeclarations)
  .replace('#include <project_vertex>','#include <project_vertex>'+vertexPosition);
 shader.fragmentShader=shader.fragmentShader
  .replace(/void\s+main\s*\(\s*\)\s*\{/,(main)=>supportDefine+fragmentDeclarations+main+fragmentDiscard);
 return true;
}

export function createWorldDamage(options={}){
 const resolution=options.resolution??WORLD_DAMAGE_RESOLUTION;
 const customGrid=options.resolution!==undefined||options.bounds!==undefined;
 const bounds=options.bounds??(customGrid?WORLD_DAMAGE_LEGACY_BOUNDS:WORLD_DAMAGE_BOUNDS);
 const [width,rows]=customGrid?[resolution,resolution]:WORLD_DAMAGE_DIMENSIONS;
 if(!Number.isInteger(resolution)||resolution<8||resolution>2048||bounds.length!==4||
    !bounds.every(Number.isFinite)||bounds[2]<=bounds[0]||bounds[3]<=bounds[1])throw new Error('Invalid destruction grid');
 const count=width*rows,dx=(bounds[2]-bounds[0])/width,dz=(bounds[3]-bounds[1])/rows;
 const byteData=new Uint8Array(count*4),texture=new T.DataTexture(byteData,width,rows,T.RGBAFormat,T.UnsignedByteType);
 texture.name='Persistent Optimus passage ranges';
 texture.minFilter=T.NearestFilter;texture.magFilter=T.NearestFilter;
 texture.generateMipmaps=false;texture.flipY=false;texture.colorSpace=T.NoColorSpace;texture.needsUpdate=true;
 const uniforms={
  uGalleriaDamageMask:{value:texture},
  uGalleriaDamageBounds:{value:new T.Vector4((bounds[0]-150)*SCALE,(bounds[1]-195)*SCALE,(bounds[2]-bounds[0])*SCALE,(bounds[3]-bounds[1])*SCALE)},
  uGalleriaDamageTouched:{value:new T.Vector4(0,0,0,0)},
  uGalleriaDamageEnabled:{value:false}
 };
 const states=new Map(),listeners=new Set(),materials=new WeakMap(),shadowPairs=new WeakMap(),excludedClones=new WeakMap();
 let activeEra=null,revision=0,persistenceError=null,storage=null,readFailed=false,dirty=false,timer=null,disposed=false,persistenceSuspensions=0;
 const explicitStorage=Object.prototype.hasOwnProperty.call(options,'storage');
 try{storage=explicitStorage?options.storage:globalThis.localStorage??null}
 catch(error){persistenceError=String(error.message||error);readFailed=true}
 const saveDelay=options.saveDelay??450;
 const emptyState=()=>({cells:new Uint32Array(count),size:0,minX:width,minZ:rows,maxX:-1,maxZ:-1});
 const stateFor=era=>{
  if(!states.has(era))states.set(era,emptyState());
  return states.get(era);
 };
 function includeCell(state,x,z){
  state.minX=Math.min(state.minX,x);state.minZ=Math.min(state.minZ,z);
  state.maxX=Math.max(state.maxX,x);state.maxZ=Math.max(state.maxZ,z);
 }
 function writeTexture(index,packed){
  const offset=index*4,lo=lowCode(packed),hi=highCode(packed);
  byteData[offset]=lo>>>8;byteData[offset+1]=lo&255;byteData[offset+2]=hi>>>8;byteData[offset+3]=hi&255;
 }
 function updateUniformBounds(){
  const state=activeEra?states.get(activeEra):null;
  uniforms.uGalleriaDamageEnabled.value=!!state?.size;
  if(!state?.size){uniforms.uGalleriaDamageTouched.value.set(0,0,0,0);return}
  uniforms.uGalleriaDamageTouched.value.set(
   (bounds[0]+state.minX*dx-150)*SCALE,(bounds[1]+state.minZ*dz-195)*SCALE,
   (bounds[0]+(state.maxX+1)*dx-150)*SCALE,(bounds[1]+(state.maxZ+1)*dz-195)*SCALE);
 }
 function notify(){for(const fn of listeners)try{fn(api)}catch(error){console.warn('World damage observer failed',error)}}
 function changed(){revision++;texture.needsUpdate=true;updateUniformBounds();notify()}
 function scheduleSave(){
  dirty=true;
  if(timer!==null)clearTimeout(timer);
  timer=null;
  if(!persistenceSuspensions&&storage&&saveDelay>=0){timer=setTimeout(()=>{timer=null;flush()},saveDelay);timer.unref?.()}
 }
 function cellAt(x,z){
  if(!Number.isFinite(x)||!Number.isFinite(z)||x<bounds[0]||z<bounds[1]||x>=bounds[2]||z>=bounds[3])return -1;
  return Math.floor((z-bounds[1])/dz)*width+Math.floor((x-bounds[0])/dx);
 }
 function rangeAt(x,z){
  if(!activeEra||hayvenhurstMailboxProtectedAt(x,z))return 0;
  const index=cellAt(x,z);
  return index<0?0:stateFor(activeEra).cells[index];
 }
 function clears(x,z,y,bodyHeight=1.7){
  if(!Number.isFinite(y)||!Number.isFinite(bodyHeight)||bodyHeight<0)return false;
  const packed=rangeAt(x,z);
  return packed!==0&&y>=height(lowCode(packed))-.0041&&y+bodyHeight<=height(highCode(packed))+.00001;
 }
 // Collision plans can ask the same question as a surface fragment. `support`
 // means the upward face of a road/ground/garage support material, not a wall
 // or underside. A removed upper deck must never remain an invisible floor.
 function surfaceRemoved(x,z,y,{support=false}={}){
  if(!Number.isFinite(y))return false;
  const packed=rangeAt(x,z);if(!packed)return false;
  const floor=height(lowCode(packed)),ceiling=height(highCode(packed));
  return y>floor+WORLD_DAMAGE_FLOOR_SKIN&&y<=ceiling&&(!support||y>floor+WORLD_DAMAGE_SUPPORT_RISE);
 }
 function floorAt(x,z,previous,{height:bodyHeight=1.7,radius=0,maxStep=.65}={}){
  if(!Number.isFinite(previous)||!Number.isFinite(bodyHeight)||bodyHeight<0||!Number.isFinite(radius)||radius<0)return undefined;
  const packed=rangeAt(x,z);
  if(!packed)return undefined;
  let floor=height(lowCode(packed)),ceiling=height(highCode(packed));
  if(radius>0){
   const r=radius/SCALE;
   if(cellAt(x-r,z-r)<0||cellAt(x+r,z+r)<0)return undefined;
   const minX=Math.floor((x-r-bounds[0])/dx),maxX=Math.floor((x+r-bounds[0])/dx);
   const minZ=Math.floor((z-r-bounds[1])/dz),maxZ=Math.floor((z+r-bounds[1])/dz);
   const cells=stateFor(activeEra).cells;
   for(let iz=minZ;iz<=maxZ;iz++)for(let ix=minX;ix<=maxX;ix++){
    const nearestX=clamp(x,bounds[0]+ix*dx,bounds[0]+(ix+1)*dx);
    const nearestZ=clamp(z,bounds[1]+iz*dz,bounds[1]+(iz+1)*dz);
    if((nearestX-x)**2+(nearestZ-z)**2>r*r+1e-8)continue;
    const p=cells[iz*width+ix];
    if(!p)return undefined;
    floor=Math.max(floor,height(lowCode(p)));ceiling=Math.min(ceiling,height(highCode(p)));
   }
  }
  return Math.abs(previous-floor)<=maxStep&&floor+bodyHeight<=ceiling+.00001?floor:undefined;
 }
 function carveSegment(from,to,body){
  if(!activeEra||disposed||!finitePose(from)||!finitePose(to)||!body||
     ![body.halfLength,body.halfWidth,body.height].every(n=>Number.isFinite(n)&&n>0))return false;
  const state=stateFor(activeEra),cells=state.cells;
  const halfLength=body.halfLength+.28,halfWidth=body.halfWidth+.28;
  const turn=Math.atan2(Math.sin(to.yaw-from.yaw),Math.cos(to.yaw-from.yaw));
  const length=Math.hypot(to.x-from.x,to.z-from.z)*SCALE+Math.abs(turn)*Math.hypot(halfLength,halfWidth);
  const steps=Math.max(1,Math.ceil(length/(Math.min(dx,dz)*SCALE*.42)));
  // A teleport is not a drive segment. Avoid carving a line across the world
  // or doing unbounded work if a caller accidentally passes a respawn jump.
  if(steps>8192)return false;
  let altered=false;
  const cellHalfX=dx*SCALE/2,cellHalfZ=dz*SCALE/2;
  for(let step=0;step<=steps;step++){
   const t=step/steps,x=from.x+(to.x-from.x)*t,z=from.z+(to.z-from.z)*t;
   const floor=from.y+(to.y-from.y)*t;
   if(floor<-HEIGHT_OFFSET||floor+body.height>223.9)continue;
   const yaw=from.yaw+turn*t,s=Math.sin(yaw),c=Math.cos(yaw);
   const reachX=(Math.abs(s)*halfLength+Math.abs(c)*halfWidth)/SCALE;
   const reachZ=(Math.abs(c)*halfLength+Math.abs(s)*halfWidth)/SCALE;
   const minX=clamp(Math.floor((x-reachX-bounds[0])/dx),0,width-1),maxX=clamp(Math.floor((x+reachX-bounds[0])/dx),0,width-1);
   const minZ=clamp(Math.floor((z-reachZ-bounds[1])/dz),0,rows-1),maxZ=clamp(Math.floor((z+reachZ-bounds[1])/dz),0,rows-1);
   if(x+reachX<bounds[0]||x-reachX>=bounds[2]||z+reachZ<bounds[1]||z-reachZ>=bounds[3])continue;
   const cut=packedRange(floor,floor+body.height+.32),cutLow=lowCode(cut),cutHigh=highCode(cut);
   for(let iz=minZ;iz<=maxZ;iz++)for(let ix=minX;ix<=maxX;ix++){
    if(hayvenhurstUncutAt(bounds[0]+(ix+.5)*dx,bounds[1]+(iz+.5)*dz,Math.max(cellHalfX,cellHalfZ)))continue;
    const vx=(bounds[0]+(ix+.5)*dx-x)*SCALE,vz=(bounds[1]+(iz+.5)*dz-z)*SCALE;
    // Rectangle/cell separating axes: conservative coverage makes both
    // rendering and physical clearance include the full cab and trailer.
    if(Math.abs(vx*s-vz*c)>halfLength+Math.abs(s)*cellHalfX+Math.abs(c)*cellHalfZ||
       Math.abs(vx*c+vz*s)>halfWidth+Math.abs(c)*cellHalfX+Math.abs(s)*cellHalfZ)continue;
    const index=iz*width+ix,prior=cells[index];
    const lo=prior?Math.min(lowCode(prior),cutLow):cutLow,hi=prior?Math.max(highCode(prior),cutHigh):cutHigh;
    const merged=(lo*65536+hi)>>>0;
    if(prior===merged)continue;
    cells[index]=merged;writeTexture(index,merged);
    if(!prior)state.size++;
    includeCell(state,ix,iz);altered=true;
   }
  }
  if(altered){scheduleSave();changed()}
  return altered;
 }
 function setEra(era){
  const next=ERAS.includes(era)?era:null;
  if(next===activeEra)return false;
  activeEra=next;byteData.fill(0);
  if(next){const state=stateFor(next);for(let i=0;i<count;i++)if(state.cells[i])writeTexture(i,state.cells[i])}
  changed();return true;
 }
 function encode(state){
  const runs=[],cells=state.cells;
  for(let i=0;i<count;){
   const value=cells[i];if(!value){i++;continue}
   const start=i;while(i<count&&cells[i]===value)i++;
   runs.push(start,i-start,value);
  }
  return runs;
 }
 function flush(){
  if(timer!==null){clearTimeout(timer);timer=null}
  if(persistenceSuspensions)return false;
  if(!dirty)return !persistenceError;
  if(!storage||readFailed)return !persistenceError&&explicitStorage;
  try{
   const eras={};for(const [era,state] of states)if(state.size)eras[era]=encode(state);
   storage.setItem(WORLD_DAMAGE_STORAGE_KEY,JSON.stringify({version:2,width,height:rows,bounds,eras}));
   dirty=false;if(persistenceError){persistenceError=null;notify()}
   return true;
  }catch(error){persistenceError=String(error.message||error);notify();return false}
 }
 function suspendPersistence(){
  persistenceSuspensions++;let active=true;
  if(timer!==null){clearTimeout(timer);timer=null}
  return ()=>{
   if(!active)return;active=false;persistenceSuspensions--;
   if(!persistenceSuspensions&&!disposed)try{flush()}catch{/* Releasing a restart suspension must remain safe. */}
  };
 }
 function restoreCurrentEra(){
  if(!activeEra)return false;
  const state=stateFor(activeEra),hadDamage=state.size>0;
  state.cells.fill(0);state.size=0;state.minX=width;state.minZ=rows;state.maxX=state.maxZ=-1;
  byteData.fill(0);scheduleSave();changed();flush();return hadDamage;
 }
 function patchMaterial(material,preserveSupportFaces=preservesDamageSupport(material)){
  if(!material||materials.has(material))return;
  const callback=material.onBeforeCompile,cacheKey=material.customProgramCacheKey;
  const defaultKey=cacheKey===T.Material.prototype.customProgramCacheKey;
  materials.set(material,{callback,cacheKey,preserveSupportFaces});
  material.onBeforeCompile=function(shader,renderer){callback.call(this,shader,renderer);injectWorldDamageShader(shader,uniforms,{preserveSupportFaces})};
  material.customProgramCacheKey=function(){return (defaultKey?callback.toString():cacheKey.call(this))+'|galleria-world-damage-v1'+(preserveSupportFaces?'|support':'')};
  material.needsUpdate=true;
 }
 function exemptMaterial(material){
  const record=materials.get(material);
  if(!record)return material;
  if(!excludedClones.has(material)){
   const clone=material.clone();clone.onBeforeCompile=record.callback;clone.customProgramCacheKey=record.cacheKey;
   clone.name=material.name+' (uncut)';excludedClones.set(material,clone);
  }
  return excludedClones.get(material);
 }
 function bindScene(scene){
  const meshes=[],excluded=[];
  scene.traverse(node=>{
   if(!node.isMesh)return;
   let omit=false;for(let p=node;p;p=p.parent)if(p.userData?.noWorldDamage){omit=true;break}
   (omit?excluded:meshes).push(node);
  });
  for(const mesh of meshes){
   const list=Array.isArray(mesh.material)?mesh.material:[mesh.material];
   for(const material of list)if(material&&!material.isShaderMaterial)patchMaterial(material);
   const source=list.find(material=>material&&!material.isShaderMaterial);
   if(!source)continue;
   if(!shadowPairs.has(source)){
    const depth=new T.MeshDepthMaterial({depthPacking:T.RGBADepthPacking}),distance=new T.MeshDistanceMaterial();
    depth.name='Destructible world depth';distance.name='Destructible world distance';
    patchMaterial(depth,preservesDamageSupport(source));patchMaterial(distance,preservesDamageSupport(source));shadowPairs.set(source,{depth,distance});
   }
   const pair=shadowPairs.get(source);
   if(!mesh.customDepthMaterial)mesh.customDepthMaterial=pair.depth;else patchMaterial(mesh.customDepthMaterial,preservesDamageSupport(source));
   if(!mesh.customDistanceMaterial)mesh.customDistanceMaterial=pair.distance;else patchMaterial(mesh.customDistanceMaterial,preservesDamageSupport(source));
  }
  // A cached world material may also have been used by an excluded car or
  // prop. Keep those meshes intact without changing world material references
  // relied upon by the game's era and Christmas recoloring code.
  for(const mesh of excluded){
   mesh.material=Array.isArray(mesh.material)?mesh.material.map(exemptMaterial):exemptMaterial(mesh.material);
   if(mesh.customDepthMaterial)mesh.customDepthMaterial=exemptMaterial(mesh.customDepthMaterial);
   if(mesh.customDistanceMaterial)mesh.customDistanceMaterial=exemptMaterial(mesh.customDistanceMaterial);
  }
  return meshes.length;
 }
 const api={
  setEra,carveSegment,floorAt,clears,surfaceRemoved,bindScene,flush,restoreCurrentEra,suspendPersistence,texture,uniforms,
  get activeEra(){return activeEra},get revision(){return revision},get persistenceError(){return persistenceError},
  get stats(){return {activeCells:activeEra?stateFor(activeEra).size:0,storedCells:[...states.values()].reduce((n,s)=>n+s.size,0),textureBytes:byteData.byteLength,resolution,width,height:rows}},
  subscribe(fn){listeners.add(fn);return ()=>listeners.delete(fn)},
  dispose(){flush();disposed=true;texture.dispose();listeners.clear()}
 };
 if(storage)try{
  const raw=storage.getItem(WORLD_DAMAGE_STORAGE_KEY);
  if(raw){
   const data=JSON.parse(raw);
   const sameBounds=other=>JSON.stringify(other)===JSON.stringify(bounds);
   let sourceWidth=width,sourceRows=rows,offsetX=0,offsetZ=0;
   if(data.version===1){
    const direct=width===rows&&data.resolution===width&&sameBounds(data.bounds);
    const legacy=!customGrid&&data.resolution===768&&JSON.stringify(data.bounds)===JSON.stringify(WORLD_DAMAGE_LEGACY_BOUNDS);
    if(!direct&&!legacy)throw new Error('Saved destruction uses an incompatible world grid');
    if(legacy){sourceWidth=sourceRows=768;offsetX=39;offsetZ=513}
   }else if(data.version!==2||data.width!==width||data.height!==rows||!sameBounds(data.bounds))
    throw new Error('Saved destruction uses an incompatible world grid');
   if(!data.eras||typeof data.eras!=='object'||Array.isArray(data.eras)||Object.keys(data.eras).some(era=>!ERAS.includes(era)))
    throw new Error('Saved destruction uses unrecognized eras');
   const sourceCount=sourceWidth*sourceRows;
   const restored=new Map();
   for(const era of ERAS){
    const runs=data.eras[era];if(runs===undefined)continue;
    if(!Array.isArray(runs)||runs.length%3||runs.length>sourceCount*3)throw new Error('Saved destruction is damaged');
    const state=emptyState();let end=0;
    for(let i=0;i<runs.length;i+=3){
     const [start,length,value]=runs.slice(i,i+3);
     if(![start,length,value].every(Number.isInteger)||start<end||length<1||start+length>sourceCount||value<=0||value>4294967295||highCode(value)<=lowCode(value))throw new Error('Saved destruction is damaged');
     end=start+length;
     // Splitting at original row ends inserts the new side columns without
     // resampling old cells or changing their packed floor/ceiling heights.
     for(let cursor=start;cursor<end;){
      const oldX=cursor%sourceWidth,z=Math.floor(cursor/sourceWidth)+offsetZ,x=oldX+offsetX;
      const length=Math.min(end-cursor,sourceWidth-oldX),at=z*width+x;
      state.cells.fill(value,at,at+length);state.size+=length;
      includeCell(state,x,z);includeCell(state,x+length-1,z);cursor+=length;
     }
    }
    restored.set(era,state);
   }
   for(const [era,state] of restored)states.set(era,state);
  }
 }catch(error){readFailed=true;persistenceError=String(error.message||error)}
 if(!explicitStorage&&!storage&&!persistenceError)persistenceError='Browser storage is unavailable';
 setEra('brick');
 return api;
}

export const worldDamage=createWorldDamage();
if(typeof window!=='undefined'){
 window.addEventListener?.('pagehide',()=>worldDamage.flush());
 globalThis.document?.addEventListener?.('visibilitychange',()=>{if(document.visibilityState==='hidden')worldDamage.flush()});
}
