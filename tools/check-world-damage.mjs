// Persistent Optimus openings: exercise the public physical queries, saved
// world round trips, and the actual bundled Three surface/shadow shaders.
import assert from 'node:assert/strict';
import * as T from '../dist/vendor/three.module.min.js';
import {createWorldDamage,injectWorldDamageShader,WORLD_DAMAGE_BOUNDS,WORLD_DAMAGE_DIMENSIONS,WORLD_DAMAGE_STORAGE_KEY} from '../dist/world-damage.mjs';

const body={halfLength:6.55,halfWidth:1.65,height:3.9};
const memory=()=>{const data=new Map();return {data,getItem:key=>data.get(key)??null,setItem:(key,value)=>data.set(key,value)}};
const storage=memory(),damage=createWorldDamage({storage,saveDelay:-1});
const pose=(x,z,y=0,yaw=Math.PI/2)=>({x,z,y,yaw});
const from=pose(130,200),to=pose(245,200);
assert.equal(damage.stats.textureBytes,832*1281*4,'One rectangular RGBA8 mask covers the map without stretching legacy cells');
assert.deepEqual([damage.texture.image.width,damage.texture.image.height],WORLD_DAMAGE_DIMENSIONS);
assert.equal(damage.texture.magFilter,T.NearestFilter);
assert.equal(damage.texture.minFilter,T.NearestFilter);
assert.equal(damage.texture.generateMipmaps,false,'Height codes must not interpolate across openings');
assert.equal(damage.floorAt(190,200,0),undefined);
assert.equal(damage.clears(190,200,0),false);
assert.equal(damage.carveSegment(from,to,body),true);
assert.equal(damage.floorAt(190,200,0),0);
assert.equal(damage.floorAt(190,200,0,{height:body.height,radius:body.halfWidth}),0,'The full truck width is clear');
assert.equal(damage.floorAt(190,200,12),undefined,'Ground openings never teleport roof visitors downward');
assert.equal(damage.floorAt(190,200,-5.15),undefined,'Ground openings do not lift underground visitors');
assert.equal(damage.floorAt(190,200,0,{height:5}),undefined,'A low opening does not clear a taller body');
assert.equal(damage.clears(190,200,0,body.height),true);
assert.equal(damage.clears(190,200,-.1,body.height),false);
assert.equal(damage.clears(190,200,4,1.7),false);
assert.equal(damage.surfaceRemoved(190,200,0),false,'The actual supporting floor remains');
assert.equal(damage.surfaceRemoved(190,200,.5),true,'A wall above the floor has a real opening');
assert.equal(damage.surfaceRemoved(190,200,.5,{support:true}),false,'A nearby upward driving grade remains');
assert.equal(damage.surfaceRemoved(190,200,1.40,{support:true}),false);
assert.equal(damage.surfaceRemoved(190,200,1.401,{support:true}),true,'The grade allowance is height-bounded');
assert.equal(damage.surfaceRemoved(190,200,2.91,{support:true}),true,'An overhead garage deck loses its upper face too');
assert.equal(damage.surfaceRemoved(190,200,2.65),true,'The overhead slab underside is cut');
assert.equal(damage.clears(190,225,0),false,'Neighbors away from the actual swept body remain solid');
assert.equal(damage.clears(WORLD_DAMAGE_BOUNDS[0]-1,200,0),false,'Mask UV clamping cannot make an opening outside the world');
assert.equal(damage.floorAt(190,200,0,{radius:20}),undefined,'A large body may not borrow clearance beyond the opening');
assert.equal(damage.carveSegment(from,to,body),false,'Revisiting identical damage does not reallocate or re-upload it');
const texture=damage.texture,data=texture.image.data,revision=damage.revision;
assert.equal(damage.carveSegment({...from,x:NaN},to,body),false);
assert.equal(damage.revision,revision,'Invalid or repeated sweeps leave the mask unchanged');

// An independent shader-equivalent sample decodes the uploaded bytes. Probe
// every adjacent cut/uncut boundary on both sides rather than just the center.
const [west,north,east,south]=WORLD_DAMAGE_BOUNDS,[columns,rows]=WORLD_DAMAGE_DIMENSIONS;
const sx=(east-west)/columns,sz=(south-north)/rows;
function renderedCut(x,z,y){
 if(x<west||z<north||x>=east||z>=south)return false;
 const i=(Math.floor((z-north)/sz)*columns+Math.floor((x-west)/sx))*4;
 const floor=(data[i]*256+data[i+1])/256-32,ceiling=(data[i+2]*256+data[i+3])/256-32;
 return ceiling>floor&&y>floor+.03&&y<=ceiling;
}
let boundaryChecks=0;
for(let iz=1;iz<rows-1;iz++)for(let ix=1;ix<columns-1;ix++){
 const p=iz*columns+ix,filled=data[p*4+2]||data[p*4+3],right=data[(p+1)*4+2]||data[(p+1)*4+3];
 if(!!filled===!!right)continue;
 const x=west+(ix+1)*sx,z=north+(iz+.5)*sz;
 for(const side of [-1,1]){
  const px=x+side*1e-6;
  assert.equal(damage.clears(px,z,.5,1.7),renderedCut(px,z,1),'Physics and shader choose the same nearest texel at boundaries');
  assert.equal(renderedCut(px,z,0),false,'A supporting floor is never cut out from underneath a passage');
  boundaryChecks++;
 }
}
assert(boundaryChecks>4);

// A turn includes the trailer's swept corners, not only a line behind its cab.
const bendStart=pose(300,240,0,0),bendEnd=pose(325,205,0,Math.PI/2);
damage.carveSegment(bendStart,bendEnd,body);
for(let step=0;step<=30;step++){
 const t=step/30,x=bendStart.x+(bendEnd.x-bendStart.x)*t,z=bendStart.z+(bendEnd.z-bendStart.z)*t,yaw=t*Math.PI/2;
 for(const along of [-body.halfLength,0,body.halfLength])for(const side of [-body.halfWidth,0,body.halfWidth]){
  const px=x+(Math.sin(yaw)*along+Math.cos(yaw)*side)/.31;
  const pz=z+(-Math.cos(yaw)*along+Math.sin(yaw)*side)/.31;
  assert(damage.clears(px,pz,0,body.height),'Every cab/trailer corner must fit throughout a turning sweep');
 }
}
const retainedCells=damage.stats.activeCells;
damage.setEra('photo');
assert(!damage.clears(190,200,0),'1990s damage is independent of the 1980s');
damage.carveSegment(pose(600,600,-5.15),pose(640,600,-5.15),body);
assert(Math.abs(damage.floorAt(620,600,-5.15)+5.15)<1/256,'Underground passages preserve their actual elevation');
assert.equal(damage.floorAt(620,600,0),undefined);
damage.setEra('modern');
damage.carveSegment(pose(780,600,11.8),pose(820,600,11.8),body);
assert(damage.clears(800,600,11.8,body.height));
damage.setEra('wilderness');
assert.equal(damage.uniforms.uGalleriaDamageEnabled.value,false,'1880s wilderness does not inherit future destruction');
assert.equal(damage.carveSegment(from,to,body),false);
damage.setEra('brick');
assert.equal(damage.stats.activeCells,retainedCells,'Era changes never heal or evict old holes');
assert.equal(damage.texture,texture,'All eras reuse the same GPU texture');
assert.equal(damage.texture.image.data,data,'All eras reuse the same GPU upload buffer');
assert(damage.clears(190,200,0));
assert(damage.flush());
assert(storage.data.get(WORLD_DAMAGE_STORAGE_KEY).length<16000,'Ordinary paths persist compactly');

const reloaded=createWorldDamage({storage,saveDelay:-1});
assert(reloaded.clears(190,200,0),'Openings survive a fresh application instance');
reloaded.setEra('photo');assert(reloaded.clears(620,600,-5.15));
reloaded.setEra('modern');assert(reloaded.clears(800,600,11.8));
reloaded.restoreCurrentEra();
assert(!reloaded.clears(800,600,11.8),'Only an explicit restore clears the selected era');
const restored=createWorldDamage({storage,saveDelay:-1});
assert(restored.clears(190,200,0),'Restoring one era leaves the others intact');
restored.setEra('modern');assert(!restored.clears(800,600,11.8),'An explicit restore itself persists');
restored.setEra('photo');assert(restored.clears(620,600,-5.15));

const full=memory(),errorDamage=createWorldDamage({storage:full,saveDelay:-1});
errorDamage.carveSegment(from,to,body);
const save=full.setItem;full.setItem=()=>{throw new Error('QuotaExceededError')};
assert.equal(errorDamage.flush(),false);
assert.match(errorDamage.persistenceError,/Quota/);
assert(errorDamage.clears(190,200,0),'A full browser store never heals live damage');
full.setItem=save;assert(errorDamage.flush(),'A later save can recover without losing recorded damage');
assert.equal(errorDamage.persistenceError,null);
const corrupt=memory();corrupt.setItem(WORLD_DAMAGE_STORAGE_KEY,'{"old":"damaged save"}');
const invalid=createWorldDamage({storage:corrupt,saveDelay:-1});
assert(invalid.persistenceError);invalid.carveSegment(from,to,body);
assert.equal(invalid.flush(),false);
assert.equal(corrupt.getItem(WORLD_DAMAGE_STORAGE_KEY),'{"old":"damaged save"}','Invalid saves are retained for recovery, not automatically overwritten');

// All rendered and shadow shader families used by the game retain their own
// material logic, skinning/displacement results, and instanced transforms.
const shaderNames=['basic','standard','physical','lambert','phong','toon','matcap','normal','depth','distanceRGBA'];
for(const name of shaderNames){
 const original=T.ShaderLib[name],shader={vertexShader:original.vertexShader,fragmentShader:original.fragmentShader,uniforms:{existing:{value:42}}};
 assert(injectWorldDamageShader(shader,damage.uniforms),name+' supports actual world cuts');
 assert.equal(shader.uniforms.existing.value,42);
 assert.equal(shader.uniforms.uGalleriaDamageMask.value,texture);
 assert(shader.vertexShader.indexOf('galleriaDamagePosition=vec4(transformed')>shader.vertexShader.indexOf('#include <project_vertex>'));
 assert(shader.vertexShader.includes('instanceMatrix*galleriaDamagePosition'));
 assert(shader.vertexShader.includes('batchingMatrix*galleriaDamagePosition'));
 assert(shader.fragmentShader.includes('discard;'));
 assert(shader.fragmentShader.includes('damageFloor+0.03'));
 const vertex=shader.vertexShader;injectWorldDamageShader(shader,damage.uniforms);assert.equal(shader.vertexShader,vertex,'Binding is idempotent');
}
const scene=new T.Scene(),walls=new T.MeshStandardMaterial({color:0xfafafa}),glass=new T.MeshBasicMaterial({transparent:true,opacity:.2});
let callbacks=0;walls.onBeforeCompile=function(shader){callbacks++;shader.uniforms.originalEffect={value:17}};
walls.customProgramCacheKey=()=> 'previous-custom-effect';
const wall=new T.Mesh(new T.BoxGeometry(3,8,3),walls),pane=new T.Mesh(new T.PlaneGeometry(3,3),glass);
const oldDepth=new T.MeshDepthMaterial();let depthCallbacks=0;
oldDepth.onBeforeCompile=()=>{depthCallbacks++};wall.customDepthMaterial=oldDepth;
const fleet=new T.Group();fleet.userData.noWorldDamage=true;
const car=new T.Mesh(new T.BoxGeometry(),walls);fleet.add(car);scene.add(wall,pane,fleet);
assert.equal(damage.bindScene(scene),2);
assert.equal(wall.material,walls,'Era recoloring can keep its original world material references');
assert.notEqual(car.material,walls,'An excluded vehicle sharing world material must remain intact');
assert.equal(wall.customDepthMaterial,oldDepth,'Existing custom shadow material is preserved');
assert(wall.customDistanceMaterial.isMeshDistanceMaterial);
assert(pane.customDepthMaterial.isMeshDepthMaterial);
assert.equal(walls.customProgramCacheKey(),'previous-custom-effect|galleria-world-damage-v1');
const standard=()=>({vertexShader:T.ShaderLib.standard.vertexShader,fragmentShader:T.ShaderLib.standard.fragmentShader,uniforms:{}});
let shader=standard();walls.onBeforeCompile(shader,null);
assert.equal(callbacks,1);assert.equal(shader.uniforms.originalEffect.value,17);assert(shader.fragmentShader.includes('discard;'));
shader={vertexShader:T.ShaderLib.depth.vertexShader,fragmentShader:T.ShaderLib.depth.fragmentShader,uniforms:{}};
oldDepth.onBeforeCompile(shader,null);assert.equal(depthCallbacks,1);assert(shader.fragmentShader.includes('discard;'));
shader=standard();car.material.onBeforeCompile(shader,null);
assert.equal(shader.fragmentShader,T.ShaderLib.standard.fragmentShader,'Vehicles are not clipped by the holes they create');
const depth=pane.customDepthMaterial,distance=pane.customDistanceMaterial;
damage.bindScene(scene);
assert.equal(pane.customDepthMaterial,depth);assert.equal(pane.customDistanceMaterial,distance,'Rebinding adds no shadow materials');
const roadMaterial=new T.MeshStandardMaterial();roadMaterial.name='sidewalk concrete';
const road=new T.Mesh(new T.BoxGeometry(),roadMaterial);scene.add(road);damage.bindScene(scene);
for(const [material,family] of [[roadMaterial,'standard'],[road.customDepthMaterial,'depth'],[road.customDistanceMaterial,'distanceRGBA']]){
 const source=T.ShaderLib[family],shader={vertexShader:source.vertexShader,fragmentShader:source.fragmentShader,uniforms:{}};
 material.onBeforeCompile(shader,null);
 assert(shader.vertexShader.includes('#define GALLERIA_DAMAGE_SUPPORT_SURFACE'));
 assert(shader.fragmentShader.includes('#define GALLERIA_DAMAGE_SUPPORT_SURFACE'));
 assert(shader.fragmentShader.includes('vGalleriaDamageWorld.y<=damageFloor+1.40'));
 assert(material.customProgramCacheKey().endsWith('|support'),'Protected transport surfaces and shadows have a distinct shader program');
}

for(const d of [damage,reloaded,restored,errorDamage,invalid])d.dispose();
console.log('World destruction passed: full truck sweeps and turns, '+boundaryChecks+' shader/collision boundary probes, floor/roof separation, three-era save/reload/reset, storage failure recovery, ten Three shader families, shadows, excluded fleet, stable resources.');
