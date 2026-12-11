// Inspect the actual renderable models, physical envelopes and flight update.
// Usage: node tools/check-cartoon-vehicle-models.mjs
import assert from 'node:assert/strict';
import {createHash} from 'node:crypto';
import * as T from '../dist/vendor/three.module.min.js';
import {createCartoonVehicle} from '../dist/cartoon-vehicles.mjs';
import {cartoonVehicleBodies} from '../dist/cartoon-vehicles-plan.mjs';

const material=new T.MeshStandardMaterial({vertexColors:true,roughness:.46,metalness:.16});
const ids=['flintstones-car','jetsons-car'],summaries=[],roots=new Map();
function digest(root){
 const hash=createHash('sha256'),ids=[];
 root.traverse(node=>{
  ids.push(node.uuid);
  if(node.geometry){
   ids.push(node.geometry.uuid);
   for(const attr of Object.values(node.geometry.attributes))hash.update(Buffer.from(attr.array.buffer,attr.array.byteOffset,attr.array.byteLength));
  }
  for(const m of node.material?(Array.isArray(node.material)?node.material:[node.material]):[])ids.push(m.uuid);
 });
 return {resources:ids.sort(),geometryHash:hash.digest('hex')};
}
function rays(mesh,origin,far=10){return new T.Raycaster(new T.Vector3(...origin),new T.Vector3(0,-1,0),0,far).intersectObject(mesh,true)}

for(const id of ids){
 const root=createCartoonVehicle(id,material),envelope=cartoonVehicleBodies[id];
 roots.set(id,root);root.updateWorldMatrix(true,true);
 const meshes=[],materials=new Set(),palettes=new Set();let triangles=0,bytes=0;
 root.traverse(node=>{
  assert(!node.isLight&&!node.isSkinnedMesh,id+' must not add dynamic scene resources');
  assert.equal(node.animations.length,0,id+' does not create an animation loop');
  if(!node.isMesh)return;
  meshes.push(node);
  for(const m of Array.isArray(node.material)?node.material:[node.material]){
   materials.add(m);
   for(const item of Object.values(m))assert(!item?.isTexture,id+' must not allocate image textures');
  }
  const geometry=node.geometry;
  for(const attr of Object.values(geometry.attributes)){
   assert(attr.array.every(Number.isFinite),id+' vertex attributes must remain finite');bytes+=attr.array.byteLength;
  }
  bytes+=geometry.index?.array.byteLength??0;
  triangles+=(geometry.index?.count??geometry.attributes.position.count)/3;
  if(geometry.attributes.color){
   assert.equal(node.material,material,id+' opaque colours use the supplied shared fleet material');
   const color=geometry.attributes.color;
   for(let i=0;i<color.count;i++)palettes.add([color.getX(i),color.getY(i),color.getZ(i)].join(','));
  }
 });
 const bounds=new T.Box3().setFromObject(root);
 assert(bounds.min.y>=-.0001&&bounds.min.y<=.01,id+' must rest on the ground plane');
 assert(bounds.max.y<=envelope.height+.0001,id+' canopy exceeds collision height');
 assert(Math.max(Math.abs(bounds.min.x),Math.abs(bounds.max.x))<=envelope.halfWidth+.0001,id+' body exceeds collision width');
 assert(Math.max(Math.abs(bounds.min.z),Math.abs(bounds.max.z))<=envelope.halfLength+.0001,id+' body exceeds collision length');
 assert(triangles>=500&&triangles<=5000,id+' retains detail within a modest render budget');
 assert(bytes<=400000,id+' geometry remains bounded');
 assert(palettes.size>=8,id+' needs distinct body, equipment and trim colours');
 assert.equal(root.userData.stats.meshes,meshes.length);
 assert.equal(root.userData.stats.triangles,triangles);
 assert.equal(root.userData.stats.geometryBytes,bytes);
 assert.equal(root.userData.stats.textures,0);
 assert.equal(root.userData.cartoonVehicleId,id);
 summaries.push({id,meshes:meshes.length,materials:materials.size,triangles,geometryBytes:bytes,
  paletteEntries:palettes.size,bounds:[bounds.min.toArray(),bounds.max.toArray()],envelope});
}

const flint=roots.get('flintstones-car');
assert.equal(flint.children.filter(node=>node.isMesh).length,1,'The Flintstones body and all equipment share one draw mesh');
// An open footwell is a genuine gap through the model, not a painted black
// rectangle. The roof still shelters that same cabin from above.
assert.equal(rays(flint,[0,1.0,-.72],1.05).length,0,'Open footwell must remain open to the road');
const hide=rays(flint,[0,3,-.72])[0];
assert(hide&&hide.point.y>2.2,'The open cabin still has its raised hide canopy');
let stoneSamples=0;
for(const z of [-1.72,1.72])for(const x of [-.8,0,.8]){
 const hit=rays(flint,[x,1.70,z])[0];
 assert(hit&&Math.abs(hit.point.y-1.30)<.025,'Each broad stone roller supports the full vehicle width');stoneSamples++;
}

const jetsons=roots.get('jetsons-car'),canopy=jetsons.getObjectByName('Jetsons transparent bubble canopy');
assert(canopy?.isMesh,'The Jetsons car needs its actual curved bubble canopy');
assert(canopy.material.transparent&&canopy.material.opacity>0&&canopy.material.opacity<.35,'The cockpit remains visible through the canopy');
assert.equal(canopy.material.depthWrite,false,'The one transparent bubble avoids obscuring its own interior');
assert.equal(canopy.material.side,T.FrontSide,'The bubble renders only its exterior surface');
const bubbleTop=rays(canopy,[0,3,0])[0];
assert(bubbleTop&&bubbleTop.point.y>2.4,'The curved dome has a real raised crown');
const body=jetsons.children.find(node=>node.isMesh&&node.material===material);
for(const [x,z] of [[-.47,-.02],[.47,-.02],[0,1.05]]){
 const seat=rays(body,[x,1.95,z])[0];
 assert(seat&&seat.point.y>1.65,'The transparent dome reveals real front and rear seating');
}
const gear=jetsons.getObjectByName('Jetsons retractable landing supports');
assert(gear&&typeof jetsons.userData.setFlight==='function');
const before=digest(jetsons);
for(let pass=0;pass<100;pass++)for(const blend of [0,.25,.75,1]){
 jetsons.userData.setFlight(blend);
 assert.equal(gear.visible,blend<.985,'Landing supports retract during flight');
 assert(Math.abs(gear.position.y-blend*.45)<1e-10,'Gear transition follows the existing flight blend');
}
jetsons.userData.setFlight(0);
assert.equal(gear.visible,true);assert.equal(gear.position.y,0);
assert.deepEqual(digest(jetsons),before,'Flight updates must not allocate or rebuild model resources');
assert.throws(()=>createCartoonVehicle('unrecognized',material),/Unknown cartoon vehicle/);
console.log(JSON.stringify({status:'PASS',models:summaries,stoneSurfaceRays:stoneSamples,
 checks:['Finite geometry and physical envelopes','Shared opaque fleet material','No textures, lights or timers',
  'Open Flintstones footwell and broad stone rollers','Transparent Jetsons bubble and actual seating',
  '400 stable landing-gear updates without resource allocation']},null,2));
