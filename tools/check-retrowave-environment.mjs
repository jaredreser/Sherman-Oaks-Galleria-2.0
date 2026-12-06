import assert from 'node:assert/strict';
import {createHash} from 'node:crypto';
import * as T from '../dist/vendor/three.module.min.js';
import {createRetrowaveEnvironment,retrowaveGroundGLSL} from '../dist/retrowave-environment.mjs';

// Real builders, using their normal Canvas texture calls. Pixels are reviewed
// separately; these adapters let this check inspect production world geometry.
const noop=()=>{},gradient=()=>({addColorStop:noop});
function canvas(){
 const c={width:0,height:0};
 const state={canvas:c,createLinearGradient:gradient,createRadialGradient:gradient,
  createImageData:(w,h)=>({width:w,height:h,data:new Uint8ClampedArray(w*h*4)}),
  measureText:text=>({width:String(text).length*(parseFloat(String(state.font).match(/([\d.]+)px/)?.[1])||16)*.55,
   actualBoundingBoxAscent:73,actualBoundingBoxDescent:0})};
 const context=new Proxy(state,{get:(object,key)=>key in object?object[key]:noop,set:(object,key,value)=>(object[key]=value,true)});
 c.getContext=()=>context;return c;
}
class Element{
 constructor(tag){this.tagName=tag.toUpperCase();this.children=[];this.dataset={};this.attributes={};this.textContent='';this.hidden=false;this.className=''}
 append(...children){this.children.push(...children)}replaceChildren(...children){this.children=[...children]}
 setAttribute(name,value){this.attributes[name]=value}
}
globalThis.document={createElement:tag=>tag==='canvas'?canvas():new Element(tag),createElementNS:()=>({addEventListener(){},removeEventListener(){}})};
const {buildMall}=await import('../dist/architecture.mjs');
const {createWilderness}=await import('../dist/wilderness.mjs');
const {createMotorcars}=await import('../dist/motorcars.mjs');
const {world}=await import('../dist/plan.mjs');
const {worldDamage}=await import('../dist/world-damage.mjs');
const {regionalBounds}=await import('../dist/regional-roads-plan.mjs');
// A road and an exempt vehicle can share an original material. Retrowave is
// attached per mesh, so restoring must preserve that relationship exactly.
const sharedScene=new T.Scene(),sharedMaterial=new T.MeshStandardMaterial({color:0x4a4a4a});
sharedMaterial.name='weathered asphalt';
const sharedGeometry=new T.PlaneGeometry(20,20),sharedRoad=new T.Mesh(sharedGeometry,sharedMaterial);
const excluded=new T.Group();excluded.userData.noWorldDamage=true;
const sharedVehicle=new T.Mesh(sharedGeometry,sharedMaterial);excluded.add(sharedVehicle);sharedScene.add(sharedRoad,excluded);
const sharedEnvironment=createRetrowaveEnvironment(sharedScene);
sharedEnvironment.setEnabled(true);
const sharedGrid=sharedRoad.material;
assert(sharedGrid!==sharedMaterial&&sharedVehicle.material===sharedMaterial,'A shared source material must change only on the road');
assert.equal(sharedMaterial.color.getHex(),0x4a4a4a);assert(!sharedMaterial.userData.retrowaveGround);
const laterRoad=new T.Mesh(sharedGeometry,sharedMaterial);sharedScene.add(laterRoad);sharedEnvironment.refresh();
assert(laterRoad.material===sharedGrid,'A lazily added ground must reuse the existing grid material');
assert.equal(sharedEnvironment.stats.gridMaterials,1);
for(let i=0;i<6;i++){sharedEnvironment.setEnabled(false);assert(sharedRoad.material===sharedMaterial&&laterRoad.material===sharedMaterial);sharedEnvironment.setEnabled(true);assert(sharedRoad.material===sharedGrid&&laterRoad.material===sharedGrid);sharedEnvironment.refresh()}
assert.equal(sharedEnvironment.stats.gridMaterials,1);sharedEnvironment.setEnabled(false);

const scene=new T.Scene(),model=buildMall(scene),wilderness=createWilderness(scene),motors=createMotorcars(scene);
const retro=createRetrowaveEnvironment(scene);
assert.equal(retro.enabled,false);assert.equal(retro.group.visible,false);assert.equal(retro.group.children.length,0,'Mountains should build lazily');
model.setChristmas(true);model.setChristmas(false);
worldDamage.bindScene(scene);
const materials=node=>Array.isArray(node.material)?node.material:[node.material];
const meshes=()=>{const result=[];scene.traverse(node=>{if(node.isMesh&&!node.userData.retrowaveMountain)result.push(node)});return result};
const originals=new Map(meshes().map(node=>[node,node.material]));
const groundByName=name=>[...originals].filter(([,m])=>(Array.isArray(m)?m:[m]).some(material=>material.name===name));
const expected=['planted strips','weathered asphalt','sidewalk concrete','court floor','garage asphalt',
 'Distant neighborhood roofs and ground','Hayvenhurst corners jointed concrete','Castle Park planted gardens',
 'Casa de Cadillac motor court','Encino IHOP lot asphalt','Gelsons store sidewalk concrete',
 'Van Nuys Airport runway asphalt','Van Nuys Airport apron concrete paving',
 'Sepulveda Basin recreation grass','Sepulveda Basin dry meadow','Sepulveda Basin wetland ground',
 'Sepulveda Basin road asphalt','Sepulveda Basin dam earth embankment',
 'Genesta Park oak lawn grass','Genesta Park basketball court paving','Genesta Park walking path paving'];
const paint=['crosswalk paint','Van Nuys Airport runway traffic paint','Van Nuys Airport taxiway traffic paint','Genesta Park court line paint'].flatMap(name=>{const entries=groundByName(name);assert(entries.length,'Production road, court and airfield markings are present: '+name);return entries});
const fleet=scene.getObjectByName('Galleria motorcars'),fleetMaterials=new Map();
fleet.traverse(node=>{if(node.isMesh)fleetMaterials.set(node,node.material)});
const hash=array=>createHash('sha256').update(new Uint8Array(array.buffer,array.byteOffset,array.byteLength)).digest('hex');
const sourceGeometry=new Map();
for(const node of meshes())if(!sourceGeometry.has(node.geometry))sourceGeometry.set(node.geometry,hash(node.geometry.attributes.position.array));

retro.setEnabled(true);
assert(retro.enabled&&retro.group.visible);
let namedGroundChecks=0;
for(const name of expected){
 const matches=groundByName(name);assert(matches.length,'Missing expected production ground: '+name);
 for(const [node] of matches){assert(materials(node).some(m=>m.userData.retrowaveGround),'Ground did not receive the grid: '+name);namedGroundChecks++}
}
for(const [node,material] of paint)assert(node.material===material,'Keep crosswalks readable above the grid');
for(const [node,material] of fleetMaterials)assert(node.material===material,'Vehicle materials must not become ground grids');
for(const node of meshes()){
 const original=originals.get(node),list=Array.isArray(original)?original:[original];
 if(/^Distant ridgeline \d$/i.test(node.name)||list.some(m=>/^distant ridgeline \d$/i.test(m?.name)))assert.equal(node.visible,false,'Normal mountains must hide in Retrowave');
}
const natural=scene.getObjectByName('Open grassland');assert(natural.material.userData.retrowaveGround,'The natural landscape also needs the ground grid');
const distant=groundByName('Distant neighborhood roofs and ground')[0][0];
assert.equal(distant.material.userData.retrowaveGroundMaxHeight,.52,'The shared distant material must preserve building roofs');

// Both the old world-damage injection and the new grid must coexist in the
// actual standard shader. Repeated refresh must not recursively add the grid.
const road=groundByName('weathered asphalt')[0][0],roadMaterial=road.material;
function compiled(material){
 const shader={vertexShader:T.ShaderLib.standard.vertexShader,fragmentShader:T.ShaderLib.standard.fragmentShader,uniforms:{}};
 material.onBeforeCompile(shader,{});return shader;
}
const shader=compiled(roadMaterial);
assert(shader.fragmentShader.includes(retrowaveGroundGLSL),'The actual material must compile the exported production grid');
assert(shader.vertexShader.includes('vRetrowavePosition=(modelMatrix*retrowavePosition).xyz'),'Grid coordinates need world placement');
assert(shader.vertexShader.includes('instanceMatrix*retrowavePosition'),'Instanced ground needs its instance placement');
assert(shader.uniforms.retrowaveMaxHeight,'The grid needs its horizontal-surface height guard');
assert(Object.keys(shader.uniforms).some(key=>/damage/i.test(key)),'The ground material lost world damage uniforms');
const key=roadMaterial.customProgramCacheKey();
for(let i=0;i<5;i++)retro.refresh();
assert(road.material===roadMaterial);assert.equal(road.material.customProgramCacheKey(),key);
assert.equal((compiled(road.material).fragmentShader.match(/vec3 retrowaveGround\(/g)||[]).length,1,'Refreshing chained duplicate grid injections');

// Lazy modern construction must be collected without mutating old-era meshes.
retro.setEnabled(false);model.setModern(true);model.setChristmas(true);model.setChristmas(false);worldDamage.bindScene(scene);
retro.setEnabled(true);
const modernFloors=[];scene.getObjectByName('2000s open-air Galleria').traverse(node=>{
 if(node.isMesh&&materials(node).some(m=>m.userData.retrowaveGround))modernFloors.push(node);
});
assert(modernFloors.length>=3,'Modern paving, stairs and promenade need Retrowave grids');
assert(modernFloors.some(node=>node.name==='2000s checkerboard stone'));
assert(modernFloors.some(node=>node.name==='2000s entrance concrete'));

const mountains=retro.group.children.filter(node=>node.isMesh),wires=retro.group.children.filter(node=>node.isLineSegments);
assert.equal(mountains.length,3);assert.equal(wires.length,3);
assert(mountains.every(node=>node.material.fog===false&&node.material.toneMapped===false),'Distant purple facets should remain colorful');
assert(wires.every(node=>node.userData.retrowaveLines&&node.material.depthWrite===false));
assert.equal(retro.group.userData.noWorldDamage,true);
const center=world([360,385]),[w,n,e,s]=regionalBounds;
const cornerNW=world([w,n]),cornerSE=world([e,s]);
const protectedRectangle=[[cornerNW[0]-20,cornerNW[1]-20],[cornerSE[0]+20,cornerNW[1]-20],[cornerSE[0]+20,cornerSE[1]+20],[cornerNW[0]-20,cornerSE[1]+20]];
function triangleClearOfRectangle(triangle){
 const axes=[[1,0],[0,1],...triangle.map((p,i)=>{const q=triangle[(i+1)%3];return [p[1]-q[1],q[0]-p[0]]})];
 // The separating-axis test covers full projected triangle edges and faces,
 // including a diagonal cutting a rectangle corner with all vertices outside.
 return axes.some(([x,z])=>{
  if(Math.hypot(x,z)<1e-8)return false;
  const a=triangle.map(p=>p[0]*x+p[1]*z),b=protectedRectangle.map(p=>p[0]*x+p[1]*z);
  return Math.max(...a)<Math.min(...b)-1e-6||Math.min(...a)>Math.max(...b)+1e-6;
 });
}
let high=0,northHighest=0,triangles=0;
for(const node of mountains){
 const positions=node.geometry.attributes.position;triangles+=positions.count/3;
 for(let i=0;i<positions.count;i+=3){
  const triangle=[0,1,2].map(k=>[positions.getX(i+k),positions.getZ(i+k)]);
  assert(triangleClearOfRectangle(triangle),'Scenic mountain triangle intersects the playable rectangle or its 20 m margin');
 }
 for(let i=0;i<positions.count;i++){
  const x=positions.getX(i)-center[0],z=positions.getZ(i)-center[1],height=positions.getY(i);
  high=Math.max(high,height);
  if(Math.abs(Math.atan2(x,-z))<.28)northHighest=Math.max(northHighest,height);
 }
}
assert(high>280,'Retrowave mountains need substantially higher jagged peaks');
assert(northHighest<=12.01,'Keep a low opening for the half-set northern sun');
assert.equal(triangles,1152);assert.equal(retro.stats.mountainTriangles,triangles);
assert(wires.reduce((n,node)=>n+node.geometry.attributes.position.count/2,0)<3000,'Wire mountains should remain a small batch');

function currentResources(){
 const state={nodes:new Set(),geometries:new Set(),materials:new Set(),textures:new Set(),arrays:new Set()};
 scene.traverse(node=>{
  state.nodes.add(node);
  if(node.geometry){state.geometries.add(node.geometry);for(const attribute of [...Object.values(node.geometry.attributes),node.geometry.index].filter(Boolean))state.arrays.add(attribute.array)}
  if(node.material)for(const material of materials(node)){state.materials.add(material);for(const value of Object.values(material))if(value?.isTexture)state.textures.add(value)}
 });return state;
}
const warmed=currentResources(),stats={...retro.stats},texturesByState=new Map();
for(let cycle=0;cycle<18;cycle++){
 retro.setEnabled(false);model.setSnow(cycle%3===0);model.setFinish(cycle%2===0);model.setModern(cycle%3===1);
 // Snapshots belong to the selected normal/snow state, not the initial era.
 const before=new Map(meshes().map(node=>[node,node.material]));
 const values=new Map();for(const [,value] of before)for(const m of Array.isArray(value)?value:[value])if(m&&!values.has(m))values.set(m,{color:m.color?.getHex(),map:m.map,opacity:m.opacity,onBeforeCompile:m.onBeforeCompile});
 retro.setEnabled(true);const active=currentResources();
 for(const [kind,set] of Object.entries(warmed)){
  if(kind==='textures')continue; // Normal era changes swap their original maps.
  assert.equal(active[kind].size,set.size,'Mode changes allocated '+kind);
  for(const item of set)assert(active[kind].has(item),'Mode changes replaced '+kind);
 }
 const state=cycle%6;
 if(!texturesByState.has(state))texturesByState.set(state,active.textures);
 else{
  const textures=texturesByState.get(state);
  assert.equal(active.textures.size,textures.size,'Repeated state allocated textures');
  for(const texture of textures)assert(active.textures.has(texture),'Repeated state replaced textures');
 }
 assert.deepEqual(retro.stats,stats);retro.setEnabled(false);
 for(const [node,value] of before)assert(node.material===value,'Leaving Retrowave must restore the exact material or material array');
 for(const [m,value] of values){assert.equal(m.color?.getHex(),value.color);assert(m.map===value.map);assert.equal(m.opacity,value.opacity);assert(m.onBeforeCompile===value.onBeforeCompile)}
}
for(const [geometry,checksum] of sourceGeometry)assert.equal(hash(geometry.attributes.position.array),checksum,'Retrowave altered existing game geometry');
assert.equal(retro.group.visible,false);
console.log(`Retrowave environment passed: ${namedGroundChecks} named ground batches, ${modernFloors.length} modern floor batches, original vehicle/paint materials, ${triangles} scenic mountain triangles, and 18 exact-restoration/resource-stable cycles.`);
