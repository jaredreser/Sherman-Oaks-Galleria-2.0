// Source-backed vehicle markings: actual geometry, loading, and shared resources.
// Usage: node tools/check-vehicle-badges.mjs [OUTPUT_RECEIPT]
import assert from 'node:assert/strict';
import {readFile,writeFile,mkdir,readdir} from 'node:fs/promises';
import {createHash} from 'node:crypto';
import {createRequire} from 'node:module';
import {spawnSync} from 'node:child_process';
import path from 'node:path';
import {fileURLToPath} from 'node:url';
import * as T from '../dist/vendor/three.module.min.js';

// Model checks allow only an explicitly approved static decal mesh and an
// optional old-marking fallback. Every complete body remains one merged mesh.
export function inspectVehicleModel(root,material,{body,badges=false,fallback=badges}={}){
 const meshes=[];root.traverse(node=>{
  assert(!node.isLight,'Vehicle models must not introduce dynamic lights');
  if(node.isMesh)meshes.push(node);
 });
 const inFallback=node=>{
  for(let parent=node;parent&&parent!==root.parent;parent=parent.parent)
   if(parent.userData.vehicleBadgeFallback)return true;
  return false;
 };
 const decals=meshes.filter(mesh=>mesh.userData.vehicleBadgeDecal===true);
 const fallbacks=meshes.filter(mesh=>!decals.includes(mesh)&&inFallback(mesh));
 const bodies=meshes.filter(mesh=>!decals.includes(mesh)&&!fallbacks.includes(mesh));
 assert.equal(bodies.length,1,'The complete vehicle body must remain one merged mesh');
 assert.equal(decals.length,badges?1:0,'Only approved models may add one merged badge mesh');
 assert.equal(fallbacks.length,fallback?1:0,'Only an explicitly approved original-marking fallback mesh may accompany sourced badges');
 for(const mesh of [...bodies,...fallbacks]){
  assert.equal(mesh.material,material,'Body and fallback geometry must reuse the existing fleet material');
  for(const value of Object.values(mesh.material))assert(!value?.isTexture,'Body and fallback materials must remain untextured');
 }
 const textures=new Set();
 for(const mesh of decals){
  assert(mesh.geometry.userData.vehicleBadges?.length,'The static badge mesh must identify its source-backed faces');
  assert(mesh.material.userData.vehicleBadgeAtlas===true,'Only the designated shared badge material is allowed');
  assert(mesh.material.map?.userData.vehicleBadgeAtlas===true,'Only the designated shared badge texture is allowed');
  assert(mesh.material.depthTest,'Badge artwork must remain occluded by real geometry');
  textures.add(mesh.material.map);
 }
 root.updateWorldMatrix(true,true);
 const inverse=root.matrixWorld.clone().invert(),bounds=new T.Box3();let triangles=0,geometryBytes=0;
 for(const mesh of meshes){
  const geometry=mesh.geometry;
  for(const attribute of Object.values(geometry.attributes)){
   assert(attribute.array.every(Number.isFinite),'All body, fallback and decal attributes must be finite');
   geometryBytes+=attribute.array.byteLength;
  }
  geometryBytes+=geometry.index?.array.byteLength??0;
  triangles+=(geometry.index?.count??geometry.attributes.position.count)/3;
  geometry.computeBoundingBox();
  bounds.union(geometry.boundingBox.clone().applyMatrix4(new T.Matrix4().multiplyMatrices(inverse,mesh.matrixWorld)));
 }
 if(body){
  assert(bounds.min.y>=-.001&&bounds.max.y<=body.height+.001,'All visible and fallback geometry must fit the original body height');
  assert(Math.max(Math.abs(bounds.min.x),Math.abs(bounds.max.x))<=body.halfWidth+.001,'All body and badge geometry must fit the original body width');
  assert(Math.max(Math.abs(bounds.min.z),Math.abs(bounds.max.z))<=body.halfLength+.001,'All body and badge geometry must fit the original bumpers');
 }
 return {meshes,bodies,fallbacks,decals,textures:[...textures],bounds,triangles,geometryBytes};
}

const repo=fileURLToPath(new URL('../',import.meta.url)),dist=path.join(repo,'dist');
const hash=bytes=>createHash('sha256').update(bytes).digest('hex');
const visible=node=>{for(let parent=node;parent;parent=parent.parent)if(!parent.visible)return false;return true};
const close=(a,b,label,tolerance=2e-5)=>assert(Math.abs(a-b)<=tolerance,`${label}: ${a} vs ${b}`);
const expectedFaces={
 'ecto-1':[['ghostbusters','driver door',[-1,0,0]],['ghostbusters','passenger door',[1,0,0]],['ghostbusters','rear hatch',[0,0,1]]],
 'optimus-prime':[['autobot','driver cab',[-1,0,0]],['autobot','driver trailer',[-1,0,0]],['autobot','passenger cab',[1,0,0]],['autobot','passenger trailer',[1,0,0]],['autobot','rear trailer',[0,0,1]]],
 'tmnt-van':[['tmnt-shell','front shell medallion',[0,0,-1]],['tmnt-logo','driver side title',[-1,0,0]],['tmnt-logo','passenger side title',[1,0,0]],['tmnt-turtle-power','rear spare cartoon',[0,0,1]]],
 'a-team-van':[['gmc','front grille GMC',[0,0,-1]],['ateam-plate','front plate',[0,0,-1]],['ateam-plate','rear plate',[0,0,1]]],
 'batmobile-1989':[['batman','hood oval',[0,.943,-.333],[0,.333,.943]]]
};
const fallbackModels=new Set(['ecto-1','optimus-prime']);
const legacyFace=(id,part)=>id==='ecto-1'||id==='optimus-prime'&&part!=='rear trailer';
const faceCount=Object.values(expectedFaces).reduce((sum,faces)=>sum+faces.length,0);
const expectedSpriteIds=['autobot','ghostbusters','tmnt-shell','tmnt-logo','tmnt-turtle-power','batman','gmc','ateam-plate'].sort();
const atlasBudget={pixels:2_000_000,encodedBytes:800_000};
function sharpReader(){
 const require=createRequire(process.env.CODEX_PRIMARY_RUNTIME_NODE_MODULES?
  path.join(process.env.CODEX_PRIMARY_RUNTIME_NODE_MODULES,'index.js'):import.meta.url);
 return require('sharp');
}
// Repacking the shared atlas may change its bytes and UV rectangle positions.
// The two original marks must retain every decoded source pixel and dimension.
export async function checkPreservedVehicleBadgeSprites(){
 const sharp=sharpReader(),{vehicleBadgeAtlas:atlas,vehicleBadgeArt:art}=await import('../dist/vehicle-badge-data.mjs');
 const receiptBytes=await readFile(path.join(repo,'tools/reference/vehicle-badges-160.json')),
  receipt=JSON.parse(receiptBytes),bytes=await readFile(new URL(atlas.source)),sprites=[];
 assert.equal(fileURLToPath(atlas.source),path.join(repo,receipt.atlas.file),'The original shared atlas URL must remain stable');
 for(const built of receipt.entries){
  const spec=art[built.id];assert(spec,'The original '+built.id+' source marking must remain available');
  const [x,y,w,h]=spec.rect;
  assert.deepEqual([w,h],[built.outputWidth,built.outputHeight],built.id+' original pixel dimensions changed');
  assert.equal(spec.sourcePage,built.sourcePage,built.id+' original source attribution changed');
  const pixels=await sharp(bytes).extract({left:x,top:y,width:w,height:h}).ensureAlpha().raw().toBuffer(),rgbaSha256=hash(pixels);
  assert.equal(rgbaSha256,built.spriteRgbaSha256,built.id+' original RGBA pixels changed');
  sprites.push({id:built.id,dimensions:[w,h],rect:spec.rect,rgbaSha256,sourceSha256:built.sha256});
 }
 assert.deepEqual(sprites.map(s=>s.id).sort(),['autobot','ghostbusters']);
 return {buildReceiptSha256:hash(receiptBytes),decodedPixelsByteExact:true,sprites};
}
async function sourceHashes(){
 const files=(await readdir(dist,{recursive:true})).filter(file=>file.endsWith('.mjs')).sort();
 return Object.fromEntries(await Promise.all(files.map(async file=>[file,hash(await readFile(path.join(dist,file)))])));
}
function resourceSnapshot(root){
 const nodes=[],geometries=new Set(),materials=new Set(),textures=new Set();
 root.traverse(node=>{
  nodes.push(node.uuid);if(node.geometry)geometries.add(node.geometry.uuid);
  for(const material of node.material?(Array.isArray(node.material)?node.material:[node.material]):[]){
   materials.add(material.uuid);for(const value of Object.values(material))if(value?.isTexture)textures.add(value.uuid);
  }
 });
 return {nodes:nodes.sort(),geometries:[...geometries].sort(),materials:[...materials].sort(),textures:[...textures].sort()};
}

function checkFaces(root,checked,id,atlas,art){
 const mesh=checked.decals[0],geometry=mesh.geometry,{position:p,uv}=geometry.attributes;
 const records=geometry.userData.vehicleBadges,expected=expectedFaces[id],faces=[];
 assert.equal(records.length,expected.length);assert.equal(p.count,expected.length*6);assert.equal(uv.count,p.count);
 assert.deepEqual(records.map(r=>r.badge+'/'+r.part).sort(),expected.map(([badge,part])=>badge+'/'+part).sort(),id+' source faces must match the complete approved inventory');
 assert.equal(geometry.index,null,'Static badge fronts must remain one explicit six-vertex quad per placement');
 assert.equal(mesh.material.side,T.FrontSide,'Outward winding must face the viewer without rendering reversed backs');
 assert.equal(mesh.material.map.flipY,true,'Atlas UVs use the image top-to-bottom convention');
 assert.equal(mesh.material.map.colorSpace,T.SRGBColorSpace,'Original printed colors need sRGB decoding');
 root.updateWorldMatrix(true,true);
 const relative=new T.Matrix4().multiplyMatrices(root.matrixWorld.clone().invert(),mesh.matrixWorld);
 for(const [faceIndex,record] of records.entries()){
  const [badge,part,normal,upHint=[0,1,0]]=expected.find(([badge,part])=>badge===record.badge&&part===record.part);
  const spec=art[badge],out=new T.Vector3(...normal).normalize();
  assert.equal(record.badge,badge);assert.equal(record.part,part);assert.deepEqual(record.rect,spec.rect);
  const expectedUp=new T.Vector3(...upHint);expectedUp.addScaledVector(out,-expectedUp.dot(out)).normalize();
  const expectedRight=expectedUp.clone().cross(out).normalize();
  assert(expectedUp.length()>.999&&expectedRight.length()>.999,part+' requires a nondegenerate in-plane orientation');
  close(new T.Vector3(...record.normal).distanceTo(out),0,part+' declared outward normal');
  close(new T.Vector3(...record.up).distanceTo(expectedUp),0,part+' declared in-plane up');
  const points=Array.from({length:6},(_,i)=>new T.Vector3().fromBufferAttribute(p,faceIndex*6+i).applyMatrix4(relative));
  const coords=Array.from({length:6},(_,i)=>[uv.getX(faceIndex*6+i)*atlas.width,(1-uv.getY(faceIndex*6+i))*atlas.height]);
  const [x,y,w,h]=spec.rect,pixels=[[x+.5,y+h-.5],[x+w-.5,y+h-.5],[x+w-.5,y+.5],[x+.5,y+h-.5],[x+w-.5,y+.5],[x+.5,y+.5]];
  for(let i=0;i<6;i++)for(let axis=0;axis<2;axis++)close(coords[i][axis],pixels[i][axis],part+' original crop and unmirrored UV',1e-3);
  assert(points[0].distanceTo(points[3])<1e-7&&points[2].distanceTo(points[4])<1e-7,'The two triangles must share the same complete rectangle');
  const right=points[1].clone().sub(points[0]),up=points[2].clone().sub(points[1]);
  const width=right.length(),height=up.length(),measured=right.clone().cross(up).normalize();
  assert(measured.dot(out)>.99999,part+' must face out of its actual body surface');
  assert(right.clone().normalize().dot(expectedRight)>.99999,part+' artwork must read left to right from outside');
  assert(up.clone().normalize().dot(expectedUp)>.99999,part+' artwork must retain its intended vertical or hood orientation');
  close(width/height,spec.aspect||w/h,part+' original aspect');
  close(width,record.size[0],part+' physical width');close(height,record.size[1],part+' physical height');
  const center=points[0].clone().add(points[2]).multiplyScalar(.5);
  close(center.distanceTo(new T.Vector3(...record.position)),0,part+' measured placement');
  faces.push({badge,part,index:faceIndex,center,right:right.normalize(),up:up.normalize(),normal:out,width,height,rect:spec.rect});
 }
 return faces;
}

async function scenario(kind){
 assert(['pending','failed','wrong-size','ready'].includes(kind));
 const requests=[],events=[],canvases=[];
 globalThis.Image=class{
  constructor(){this.width=0;this.height=0;this.naturalWidth=0;this.naturalHeight=0}
  set src(value){this.source=value;requests.push(this)}
 };
 globalThis.window={dispatchEvent:event=>events.push(event.type)};
 const noop=()=>{};
 globalThis.document={createElement(tag){
  assert.equal(tag,'canvas');const canvas={width:0,height:0};
  canvas.getContext=()=>({fillRect:noop,fillText:noop,beginPath:noop,moveTo:noop,lineTo:noop,fill:noop});canvases.push(canvas);return canvas;
 }};
 const [{createMotorcars},{fleetHomes},{vehicleBadgeAtlas:atlas,vehicleBadgeArt:art},{garageLegendAtlas:garageAtlas}]=await Promise.all([
  import('../dist/motorcars.mjs'),import('../dist/driving.mjs'),import('../dist/vehicle-badge-data.mjs'),import('../dist/garage-legend-art-data.mjs')]);
 const sourceRequests=source=>requests.filter(image=>image.source===source);
 function assertRequests(){
  assert.equal(sourceRequests(atlas.source).length,1,'All approved vehicle markings must request exactly one shared image');
  assert.equal(sourceRequests(garageAtlas.source).length,1,'The new P1 collection must request exactly one separate shared image');
  assert.equal(requests.length,2,'The fleet must not request any duplicate or additional badge image');
 }
 const scene=new T.Scene(),motors=createMotorcars(scene),fleet=scene.getObjectByName('Galleria motorcars');
 const material=fleet.children.find(node=>node.isMesh&&!node.isInstancedMesh).material;
 const vehicles=Object.keys(expectedFaces).map(id=>{
  const home=fleetHomes.find(home=>home.id===id);assert(home,id+' retains its existing fleet identity');
  const root=fleet.getObjectByName(home.name),checked=inspectVehicleModel(root,material,{body:home.body,badges:true,fallback:fallbackModels.has(id)});
  return {id,home,root,checked,faces:checkFaces(root,checked,id,atlas,art)};
 });
 const decalMaterial=vehicles[0].checked.decals[0].material,texture=decalMaterial.map;
 for(const vehicle of vehicles)assert.equal(vehicle.checked.decals[0].material,decalMaterial,'Every decorated vehicle must share one material and one upload');
 assertRequests();assert.equal(canvases.length,1,'Badges must not add rasterization canvases');
 const garageDecals=[];fleet.traverse(node=>{if(node.userData.garageLegendDecal)garageDecals.push(node)});
 assert(garageDecals.length,'The actual fleet must include the separate P1 artwork');
 const garageTexture=garageDecals[0].material.map;assert.notEqual(garageTexture,texture,'The original badge atlas must retain its own texture');
 function assertGaragePending(){
  assert.equal(garageTexture.userData.status,'pending','Legacy scenarios must leave the new atlas pending');
  assert.equal(garageTexture.version,0);assert.equal(garageTexture.image,null);
  for(const mesh of garageDecals){assert.equal(mesh.material.map,garageTexture);assert.equal(mesh.visible,false)}
 }
 assertGaragePending();
 assert.equal(texture.version,0,'A pending source must not upload an empty texture');
 assert.equal(texture.image,null);assert.equal(texture.userData.status,'pending');
 const assertState=(collection,ready)=>{
  for(const {checked} of collection){
   assert(checked.bodies.every(visible),'Source availability must never hide the complete vehicle body');
   assert.equal(visible(checked.decals[0]),ready,'Only complete verified artwork may become visible');
   for(const fallback of checked.fallbacks)assert.equal(visible(fallback),!ready,'Original geometric marks must remain a safe pending/failure fallback');
  }
 };
 assertState(vehicles,false);
 const initial=resourceSnapshot(fleet);let eraChecks=0;
 function cycle(){
  for(let repeat=0;repeat<2;repeat++)for(const era of ['brick','photo','modern']){
   motors.setEra(era);assert(vehicles.every(({root})=>root.visible),'All source-backed vehicles remain in every developed era');
   const ready=texture.userData.status==='ready';assertState(vehicles,ready);
   motors.setWilderness(true);
   for(const {checked} of vehicles)for(const mesh of checked.meshes)assert(!visible(mesh),'Body, fallback and source artwork must all disappear in the wilderness');
   motors.setEra(era);for(const {checked} of vehicles)for(const mesh of checked.meshes)assert(!visible(mesh),'Era recoloring must not reveal wilderness vehicles');
   motors.setWilderness(false);assertState(vehicles,ready);eraChecks++;
  }
  assert.deepEqual(resourceSnapshot(fleet),initial,'Era/visibility switches must retain all node, geometry, material and texture identities');
  assertRequests();assertGaragePending();
 }
 cycle();
 // A second construction while pending must subscribe to the same source and
 // texture. It also exercises cache reuse after error and success below.
 const secondScene=new T.Scene(),secondMotors=createMotorcars(secondScene),second=secondScene.getObjectByName('Galleria motorcars');
 const secondMaterial=second.children.find(node=>node.isMesh&&!node.isInstancedMesh).material;
 const secondVehicles=vehicles.map(({id,home})=>{
  const root=second.getObjectByName(home.name),checked=inspectVehicleModel(root,secondMaterial,{body:home.body,badges:true,fallback:fallbackModels.has(id)});
  assert.equal(checked.decals[0].material,decalMaterial);return {id,root,checked};
 });
 second.traverse(node=>{if(node.userData.garageLegendDecal)garageDecals.push(node)});
 assertRequests();assertGaragePending();assertState(secondVehicles,false);
 const image=sourceRequests(atlas.source)[0];
 if(kind==='failed')image.onerror(new Error('Deliberate offline fixture'));
 if(kind==='wrong-size'||kind==='ready'){
  image.width=image.naturalWidth=atlas.width+(kind==='wrong-size'?1:0);
  image.height=image.naturalHeight=atlas.height;image.onload();
 }
 const ready=kind==='ready',status=kind==='pending'?'pending':ready?'ready':'failed';
 assert.equal(texture.userData.status,status);assertState(vehicles,ready);assertState(secondVehicles,ready);
 assert.equal(texture.version,ready?1:0,'Only the first complete valid source may schedule a texture upload');
 assert.equal(texture.image,ready?image:null);assert.deepEqual(events,ready?['galleria:vehicle-artwork']:[],'Only a successful source load should request a display redraw');
 if(kind!=='pending'){assert.equal(image.onload,null);assert.equal(image.onerror,null)}
 const version=texture.version;cycle();assert.equal(texture.version,version,'Visibility and era changes must not upload the same source again');
 for(const era of ['brick','photo','modern']){secondMotors.setEra(era);assertState(secondVehicles,ready)}
 assertRequests();assertGaragePending();

 let clearRays=0,legacyClearRays=0;
 if(ready){
  assert(texture.image.width<=2048&&texture.image.height<=2048&&texture.image.width*texture.image.height<=atlasBudget.pixels,'All approved decals must remain within one bounded atlas');
  for(const {id,root,checked,faces} of vehicles){
   root.updateWorldMatrix(true,true);
   const targets=[...checked.bodies,...checked.decals],rotation=new T.Matrix3().getNormalMatrix(root.matrixWorld);
   for(const face of faces)for(const across of [-.85,0,.85])for(const high of [-.85,0,.85]){
    const point=face.center.clone().addScaledVector(face.right,across*face.width/2).addScaledVector(face.up,high*face.height/2).applyMatrix4(root.matrixWorld);
    const normal=face.normal.clone().applyNormalMatrix(rotation),origin=point.clone().addScaledVector(normal,2);
    const hit=new T.Raycaster(origin,normal.clone().negate(),0,2.1).intersectObjects(targets,false)[0];
    assert(hit&&hit.object===checked.decals[0]&&Math.floor(hit.faceIndex/2)===face.index,face.part+' must be fully in front of its backing and clear of body trim');
    clearRays++;if(legacyFace(id,face.part))legacyClearRays++;
   }
  }
  assert.equal(legacyClearRays,63,'Retain all 63 original Ghostbusters/Autobot placement rays');
  assert.equal(clearRays,faceCount*9,'Every new source face needs the same complete nine-point clearance check');
 }
 return {scenario:kind,state:status,imageRequests:sourceRequests(atlas.source).length,garageImageRequests:sourceRequests(garageAtlas.source).length,
  totalImageRequests:requests.length,garageAtlasState:garageTexture.userData.status,sharedBadgeMaterials:1,sharedBadgeTextures:1,textureUploadsScheduled:texture.version,eraChecks,clearRays,legacyClearRays,
  faces:vehicles.flatMap(({id,faces})=>faces.map(face=>({vehicleId:id,badge:face.badge,part:face.part,rect:face.rect,size:[face.width,face.height],normal:face.normal.toArray(),up:face.up.toArray()}))),
  modelGeometry:vehicles.map(({id,checked})=>({vehicleId:id,meshes:checked.meshes.length,triangles:checked.triangles,geometryBytes:checked.geometryBytes,bounds:[checked.bounds.min.toArray(),checked.bounds.max.toArray()]}))};
}

async function checkArtwork(){
 const sharp=sharpReader();
 const {vehicleBadgeAtlas:atlas,vehicleBadgeArt:art}=await import('../dist/vehicle-badge-data.mjs');
 const baseSourceBytes=await readFile(path.join(repo,'tools/reference/vehicle-badges-160-sources.json')),
  sourceBytes=await readFile(path.join(repo,'tools/reference/vehicle-decals-162-sources.json')),
  receiptBytes=await readFile(path.join(repo,'tools/reference/vehicle-decals-162.json'));
 const baseSources=JSON.parse(baseSourceBytes),sources=JSON.parse(sourceBytes),receipt=JSON.parse(receiptBytes),bytes=await readFile(new URL(atlas.source));
 assert.equal(sources.extends,'vehicle-badges-160-sources.json','The new source list must extend the retained original provenance');
 assert.deepEqual(receipt.sourceManifests,[
  {file:'tools/reference/vehicle-badges-160-sources.json',sha256:hash(baseSourceBytes)},
  {file:'tools/reference/vehicle-decals-162-sources.json',sha256:hash(sourceBytes)}
 ],'The packed artwork must match both exact source manifests');
 assert.equal(receipt.builderSha256,hash(await readFile(path.join(repo,'tools/build-vehicle-badges.py'))),'The packed artwork must identify its reproducible builder');
 const sourceEntries=[...baseSources.entries,...sources.entries];
 assert.equal(new Set(sourceEntries.map(s=>s.id)).size,sourceEntries.length,'New sources must not replace or duplicate the original markings');
 assert.deepEqual(sourceEntries.map(s=>s.id).sort(),expectedSpriteIds);
 assert.equal(atlas.source,new URL('../'+receipt.atlas.file,import.meta.url).href);
 assert.equal(hash(bytes),receipt.atlas.sha256,'The deployed artwork must match its recorded source build');
 assert.equal(bytes.length,receipt.atlas.bytes);assert(bytes.length<=atlasBudget.encodedBytes,'All eight source crops must remain one compact local download');
 const {data,info}=await sharp(bytes).ensureAlpha().raw().toBuffer({resolveWithObject:true});
 assert.deepEqual([info.width,info.height,info.channels],[atlas.width,atlas.height,4]);
 assert.deepEqual([receipt.atlas.width,receipt.atlas.height],[atlas.width,atlas.height]);
 assert.equal(data.length,receipt.atlas.decodedRgbaBytes);
 assert(atlas.width<=2048&&atlas.height<=2048&&atlas.width*atlas.height<=atlasBudget.pixels,'The extended shared texture must remain within its fixed pixel budget');
 assert.equal(receipt.atlas.gutter,4);assert.equal(receipt.atlas.gutterMode,'transparent');
 assert.deepEqual(Object.keys(art).sort(),expectedSpriteIds);assert.deepEqual(receipt.entries.map(e=>e.id).sort(),expectedSpriteIds);
 assert.equal(baseSources.entries.length,2);assert.equal(sources.entries.length,6);
 const sprites=[],coverage=new Uint8Array(atlas.width*atlas.height);
 for(const [id,spec] of Object.entries(art)){
  const built=receipt.entries.find(entry=>entry.id===id),source=sourceEntries.find(entry=>entry.id===id);
  assert(source&&built,id+' must retain its original-source receipt');
  for(const [key,value] of Object.entries(source))assert.deepEqual(built[key],value,id+' source provenance changed during the build');
  assert(/^[a-f0-9]{64}$/.test(source.sha256)&&/^[a-f0-9]{64}$/.test(built.decodedSourceRgbaSha256),'Original source bytes and decoded pixels need pinned hashes');
  assert.deepEqual(spec.rect,built.atlasRect);assert.equal(spec.sourcePage,source.sourcePage);
  const [x,y,w,h]=spec.rect;
  assert.deepEqual([w,h],[built.outputWidth,built.outputHeight]);close(spec.aspect,w/h,id+' declared source aspect',1e-12);
  assert(Math.max(w,h)<=source.maxEdge&&w<=source.crop[2]&&h<=source.crop[3],id+' must retain bounded real source pixels without upscaling');
  assert(Math.abs(w/source.crop[2]-h/source.crop[3])<=1/Math.min(source.crop[2],source.crop[3]),id+' crop aspect must survive proportional integer-pixel reduction');
  assert(x>=4&&y>=4&&x+w<=atlas.width-4&&y+h<=atlas.height-4,'Each complete source crop needs transparent gutters');
  const sprite=await sharp(bytes).extract({left:x,top:y,width:w,height:h}).ensureAlpha().raw().toBuffer();
  assert.equal(hash(sprite),built.spriteRgbaSha256,id+' source crop must survive atlas packing and encoding exactly');
  let red=0,white=0,transparent=0,opaque=0;
  for(let pixel=0;pixel<sprite.length;pixel+=4){
   const [r,g,b,a]=sprite.subarray(pixel,pixel+4);
   if(a===0)transparent++;
   if(a>0)opaque++;
   if(a>240&&r>150&&r>g*1.5&&r>b*1.5)red++;
   if(a>240&&r>225&&g>225&&b>225)white++;
  }
  if(id==='ghostbusters'||id==='autobot')assert(red>1000&&white>1000&&transparent>1000,id+' must retain its red art, opaque pale interior and transparent exterior');
  assert(opaque>Math.max(20,w*h*.01),id+' source artwork must not be blank');
  for(let yy=y;yy<y+h;yy++)for(let xx=x;xx<x+w;xx++){
   const at=yy*atlas.width+xx;assert.equal(coverage[at],0,id+' source rectangles must not overlap');coverage[at]=1;
  }
  sprites.push({id,rect:spec.rect,sourceSha256:source.sha256,spriteRgbaSha256:built.spriteRgbaSha256,visiblePixels:opaque,redPixels:red,whitePixels:white,transparentPixels:transparent});
 }
 let gutterPixels=0;
 for(let pixel=0;pixel<coverage.length;pixel++)if(!coverage[pixel]){
  assert.equal(data[pixel*4+3],0,'All pixels outside the recorded sprites must remain transparent');gutterPixels++;
 }
 const preserved160=await checkPreservedVehicleBadgeSprites();
 for(const sprite of preserved160.sprites){
  const proof=receipt.preservedSprites[sprite.id];assert(proof,sprite.id+' requires an original-pixel preservation receipt');
  assert.equal(proof.expectedRgbaSha256,sprite.rgbaSha256);assert.equal(proof.actualRgbaSha256,sprite.rgbaSha256);assert.equal(proof.verified,true);
 }
 // Exercise the actual asynchronous redraw listener rather than only checking
 // that the new event name appears in the controller source.
 const walk=await readFile(path.join(dist,'walk.mjs'),'utf8');
 const listener=walk.match(/^window\.addEventListener\('galleria:vehicle-artwork',[^\n]+$/m)?.[0];
 assert(listener,'Successful artwork must reach the live controller');let callback;
 const dirty=new Function('window','let dirty=false;'+listener+';return ()=>dirty;')({addEventListener(type,fn){assert.equal(type,'galleria:vehicle-artwork');callback=fn}});
 assert.equal(dirty(),false);callback(new Event('galleria:vehicle-artwork'));assert.equal(dirty(),true,'A late completed logo must invalidate the real display');
 return {atlasFile:receipt.atlas.file,atlasSha256:hash(bytes),dimensions:[atlas.width,atlas.height],encodedBytes:bytes.length,decodedRgbaBytes:data.length,gutterPixels,
  baseSourceManifestSha256:hash(baseSourceBytes),sourceManifestSha256:hash(sourceBytes),buildReceiptSha256:hash(receiptBytes),sprites,preserved160,controllerRedraw:true};
}

async function main(){
 if(process.argv.length>3)throw new Error('Usage: node tools/check-vehicle-badges.mjs [OUTPUT_RECEIPT]');
 const before=await sourceHashes(),scenarios=[];
 for(const kind of ['pending','failed','wrong-size','ready']){
  const child=spawnSync(process.execPath,[fileURLToPath(import.meta.url),'--scenario',kind],{encoding:'utf8',maxBuffer:1024*1024});
  assert.equal(child.status,0,kind+' fixture failed:\n'+child.stdout+child.stderr);
  scenarios.push(JSON.parse(child.stdout.trim()));
 }
 const artwork=await checkArtwork();
 assert.deepEqual(await sourceHashes(),before,'Runtime sources changed during badge verification');
 const receipt={version:1,sourceFiles:before,checkToolSha256:hash(await readFile(fileURLToPath(import.meta.url))),artwork,scenarios,
  limitations:['CPU geometry, source decoding and lifecycle checks do not measure physical-device GPU timing.']};
 if(process.argv[2]){const output=path.resolve(process.argv[2]);await mkdir(path.dirname(output),{recursive:true});await writeFile(output,JSON.stringify(receipt,null,2)+'\n')}
 console.log('Vehicle badges passed: approved vertical and hood artwork, safe optional fallback, exact original sprites, one shared image/texture/material, stable developed-era resources, and no wilderness visibility.');
 console.log(JSON.stringify({faces:faceCount,scenarios:scenarios.map(s=>({scenario:s.scenario,state:s.state,eraChecks:s.eraChecks,clearRays:s.clearRays,legacyClearRays:s.legacyClearRays,textureUploadsScheduled:s.textureUploadsScheduled})),artwork}));
}
if(process.argv[1]&&path.resolve(process.argv[1])===fileURLToPath(import.meta.url)){
 if(process.argv[2]==='--scenario')console.log(JSON.stringify(await scenario(process.argv[3])));
 else await main();
}
