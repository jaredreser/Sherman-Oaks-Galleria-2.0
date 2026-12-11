// Actual P1 models, source artwork, UVs, visibility and bounded loader states.
// Usage: node tools/check-garage-legends-models.mjs [OUTPUT_RECEIPT]
import assert from 'node:assert/strict';
import {readFile,writeFile,mkdir} from 'node:fs/promises';
import {createHash} from 'node:crypto';
import {createRequire} from 'node:module';
import {spawnSync} from 'node:child_process';
import path from 'node:path';
import {fileURLToPath} from 'node:url';
import * as T from '../dist/vendor/three.module.min.js';
import {checkPreservedVehicleBadgeSprites} from './check-vehicle-badges.mjs';

const repo=fileURLToPath(new URL('../',import.meta.url)),dist=path.join(repo,'dist');
const hash=bytes=>createHash('sha256').update(bytes).digest('hex');
const close=(a,b,label,tolerance=2e-5)=>assert(Math.abs(a-b)<=tolerance,`${label}: ${a} vs ${b}`);
const visible=node=>{for(let p=node;p;p=p.parent)if(!p.visible)return false;return true};
const expected={
 'jurassic-explorer':['jurassicDoorLeft','jurassicDoorRight','jurassicPark'],
 thundertank:['thundercats'],'benny-cab':['bennyPlate'],
 'mystery-machine':['mysteryMachine','mysteryFlower','mysteryFlower','mysteryMachine','mysteryFlower','mysteryFlower','mysteryFlower'],
 'simpsons-sedan':[],inspectormobile:[],
 'kaneda-bike':['kanedaCanon','kanedaCitizen'],'cobra-hiss':['hiss788','cobra','hiss788','cobra']
};
const moduleFiles=['garage-legends.mjs','garage-legends-a.mjs','garage-legends-b.mjs','garage-legend-geometry.mjs',
 'garage-legend-art.mjs','garage-legend-art-data.mjs','garage-legends-plan.mjs','motorcars.mjs','driving.mjs','plan.mjs',
 'north-garage-stairs.mjs','vehicle-badges.mjs','vehicle-badge-data.mjs','movie-vehicles.mjs','optimus-prime.mjs','walk.mjs'];
async function sourceHashes(){return Object.fromEntries(await Promise.all(moduleFiles.map(async name=>[name,hash(await readFile(path.join(dist,name)))])))}

function resources(root){
 const nodes=[],geometry=new Set(),material=new Set(),texture=new Set();
 root.traverse(n=>{
  nodes.push(n.uuid);if(n.geometry)geometry.add(n.geometry.uuid);
  for(const m of n.material?(Array.isArray(n.material)?n.material:[n.material]):[]){
   material.add(m.uuid);for(const value of Object.values(m))if(value?.isTexture)texture.add(value.uuid);
  }
 });
 return {nodes:nodes.sort(),geometries:[...geometry].sort(),materials:[...material].sort(),textures:[...texture].sort()};
}

function inspectModel(root,id,material,envelope){
 const meshes=[];
 root.traverse(node=>{
  assert(!node.isLight,id+' must not introduce a dynamic light');
  assert(!node.isSkinnedMesh,id+' must remain a static merged model');
  assert(!(node.animations?.length),id+' must not add an animation loop');
  if(node.isMesh)meshes.push(node);
 });
 const bodies=meshes.filter(mesh=>!mesh.userData.garageLegendDecal),decals=meshes.filter(mesh=>mesh.userData.garageLegendDecal);
 assert.equal(bodies.length,1,id+' needs exactly one complete merged body');
 assert.equal(decals.length,expected[id].length?1:0,id+' uses at most one merged artwork mesh');
 const body=bodies[0];assert.equal(body.material,material,id+' must reuse the supplied fleet material');
 assert.equal(body.material.vertexColors,true,id+' must retain individual body-part colours');
 for(const value of Object.values(body.material))assert(!value?.isTexture,id+' body must not allocate a texture');
 assert(body.geometry.attributes.color,id+' body needs actual coloured geometry');
 assert(body.geometry.attributes.position.count/3>500,id+' must be a detailed model, not a generic body box');
 assert.equal(root.userData.garageLegendId,id);
 root.updateWorldMatrix(true,true);
 const inverse=root.matrixWorld.clone().invert(),bounds=new T.Box3();let triangles=0,bytes=0;
 for(const mesh of meshes){
  const g=mesh.geometry;
  for(const attribute of Object.values(g.attributes)){
   assert(attribute.array.every(Number.isFinite),id+' has a non-finite vertex attribute');bytes+=attribute.array.byteLength;
  }
  bytes+=g.index?.array.byteLength??0;triangles+=(g.index?.count??g.attributes.position.count)/3;
  g.computeBoundingBox();bounds.union(g.boundingBox.clone().applyMatrix4(new T.Matrix4().multiplyMatrices(inverse,mesh.matrixWorld)));
 }
 assert(bounds.min.y>=-.001,id+' extends below its tire contact plane');
 assert(bounds.min.y<=.015,id+' tires or treads must reach the floor');
 assert(bounds.max.y<=envelope.height+.001,`${id}: height ${bounds.max.y} exceeds envelope ${envelope.height}`);
 assert(Math.max(Math.abs(bounds.min.x),Math.abs(bounds.max.x))<=envelope.halfWidth+.001,`${id}: x bounds ${bounds.min.x},${bounds.max.x} exceed halfWidth ${envelope.halfWidth}`);
 assert(Math.max(Math.abs(bounds.min.z),Math.abs(bounds.max.z))<=envelope.halfLength+.001,`${id}: z bounds ${bounds.min.z},${bounds.max.z} exceed halfLength ${envelope.halfLength}`);
 close(root.userData.stats.triangles,triangles,id+' complete triangle statistics',0);
 close(root.userData.stats.geometryBytes,bytes,id+' complete geometry-byte statistics',0);
 assert.equal(root.userData.stats.meshes,meshes.length);
 const p=body.geometry.attributes.position,c=body.geometry.attributes.color,palette=new Set(),contacts=[];
 for(let i=0;i<p.count;i++){
  palette.add([c.getX(i),c.getY(i),c.getZ(i)].join(','));
  if(p.getY(i)<=.015)contacts.push([p.getX(i),p.getY(i),p.getZ(i)]);
 }
 assert(palette.size>=5,id+' must keep its distinctive body, glass, tire and trim colours');
 assert(contacts.some(p=>p[2]<-.1)&&contacts.some(p=>p[2]>.1),id+' needs front and rear floor support');
 assert(contacts.some(p=>p[0]<-.015)&&contacts.some(p=>p[0]>.015),id+' needs lateral floor support');
 const positionSha256=hash(Buffer.from(p.array.buffer,p.array.byteOffset,p.array.byteLength));
 return {root,id,body,decal:decals[0],meshes,bounds,positionSha256,summary:{id,meshes:meshes.length,triangles,geometryBytes:bytes,
  paletteEntries:palette.size,contactVertices:contacts.length,bounds:[bounds.min.toArray(),bounds.max.toArray()],envelope,positionSha256}};
}

function inspectFaces(model,atlas,art){
 const {root,id,decal}=model,placements=root.userData.garageLegendDecals;
 assert.deepEqual(placements.map(p=>p.badge),expected[id],id+' must use the requested source markings');
 if(!decal)return [];
 assert(decal.material.userData.garageLegendAtlas===true);
 assert(decal.material.map.userData.garageLegendAtlas===true);
 assert(decal.material.depthTest,'Printed marks must respect real body occlusion');
 assert.equal(decal.material.side,T.FrontSide);assert.equal(decal.material.map.colorSpace,T.SRGBColorSpace);assert.equal(decal.material.map.flipY,true);
 const {position:p,uv}=decal.geometry.attributes,records=decal.geometry.userData.garageLegendArt;
 assert.equal(decal.geometry.index,null);assert.equal(p.count,placements.length*6);assert.equal(uv.count,p.count);assert.equal(records.length,placements.length);
 const faces=[],relative=new T.Matrix4().multiplyMatrices(root.matrixWorld.clone().invert(),decal.matrixWorld);
 for(const [index,placement] of placements.entries()){
  const {badge,part}=placement,spec=art[badge],record=records[index];assert(spec,id+' missing source '+badge);
  assert.equal(record.badge,badge);assert.equal(record.part,part);assert.deepEqual(record.rect,spec.rect);
  const points=Array.from({length:6},(_,i)=>new T.Vector3().fromBufferAttribute(p,index*6+i).applyMatrix4(relative));
  const [x,y,w,h]=spec.rect,sourcePixels=[[x+.5,y+h-.5],[x+w-.5,y+h-.5],[x+w-.5,y+.5],[x+.5,y+h-.5],[x+w-.5,y+.5],[x+.5,y+.5]];
  for(let i=0;i<6;i++){
   close(uv.getX(index*6+i)*atlas.width,sourcePixels[i][0],id+' '+part+' full unmirrored source U',.001);
   close((1-uv.getY(index*6+i))*atlas.height,sourcePixels[i][1],id+' '+part+' full upright source V',.001);
  }
  close(points[0].distanceTo(points[3]),0,part+' shared first corner');close(points[2].distanceTo(points[4]),0,part+' shared diagonal');
  const right=points[1].clone().sub(points[0]),up=points[5].clone().sub(points[0]),width=right.length(),height=up.length();
  const normal=right.clone().cross(up).normalize(),intendedNormal=new T.Vector3(...placement.normal).normalize();
  assert(normal.dot(intendedNormal)>.99999,id+' '+part+' must have outward actual triangle winding');
  close(right.dot(up),0,id+' '+part+' rectangular geometry');
  const physicalUp=(Math.abs(normal.y)>.96?new T.Vector3(0,0,1):new T.Vector3(0,1,0));
  const projectedUp=physicalUp.addScaledVector(normal,-physicalUp.dot(normal)).normalize();
  assert(up.clone().normalize().dot(projectedUp)>.9999,id+' '+part+' must read upright from its exterior viewing direction');
  assert(right.clone().normalize().dot(projectedUp.clone().cross(normal))>.9999,id+' '+part+' must read left to right, including the hood');
  const center=points[0].clone().add(points[2]).multiplyScalar(.5),bodyCenter=model.body.geometry.boundingBox.getCenter(new T.Vector3());
  assert(normal.dot(center.clone().sub(bodyCenter))>.1,id+' '+part+' points into its body');
  close(center.distanceTo(new T.Vector3(...placement.position)),0,id+' '+part+' physical center');
  close(width/height,spec.aspect,id+' '+part+' preserved source aspect');
  assert(width<=placement.maxWidth+.00001&&height<=placement.maxHeight+.00001,id+' '+part+' exceeds its approved panel');
  close(width,record.size[0],part+' measured width');close(height,record.size[1],part+' measured height');
  faces.push({badge,part,index,center,right:right.normalize(),up:up.normalize(),normal,width,height,rect:spec.rect});
 }
 return faces;
}

function clearSurfaceRays(model,faces){
 const failures=[];let rays=0;model.root.updateWorldMatrix(true,true);
 const rotation=new T.Matrix3().getNormalMatrix(model.root.matrixWorld);
 for(const face of faces)for(const across of [-.85,0,.85])for(const high of [-.85,0,.85]){
  const point=face.center.clone().addScaledVector(face.right,across*face.width/2).addScaledVector(face.up,high*face.height/2).applyMatrix4(model.root.matrixWorld);
  const normal=face.normal.clone().applyNormalMatrix(rotation),origin=point.clone().addScaledVector(normal,2);
  const hit=new T.Raycaster(origin,normal.clone().negate(),0,2.1).intersectObjects([model.body,model.decal],false)[0];rays++;
  if(!hit||hit.object!==model.decal||Math.floor(hit.faceIndex/2)!==face.index)failures.push({id:model.id,part:face.part,sample:[across,high],point:point.toArray(),
   hit:hit?{object:hit.object.name,point:hit.point.toArray(),distance:hit.distance,faceIndex:hit.faceIndex}:null});
 }
 assert.equal(failures.length,0,'Body geometry obstructs source artwork:\n'+JSON.stringify(failures,null,2));return rays;
}

async function scenario(kind){
 assert(['idle','pending','error','wrong-size','success'].includes(kind));
 const requests=[],events=[],canvases=[],timers=[];
 class FakeImage{
  constructor(){this.width=0;this.height=0;this.naturalWidth=0;this.naturalHeight=0}
  set src(value){this.source=value;requests.push(this)}
 }
 if(kind==='idle')delete globalThis.Image;else globalThis.Image=FakeImage;
 globalThis.window={dispatchEvent:event=>events.push(event.type)};
 const noop=()=>{};
 globalThis.document={createElement(tag){assert.equal(tag,'canvas');const canvas={width:0,height:0};
  canvas.getContext=()=>({fillRect:noop,fillText:noop,beginPath:noop,moveTo:noop,lineTo:noop,fill:noop});canvases.push(canvas);return canvas}};
 for(const name of ['setTimeout','setInterval','requestAnimationFrame'])globalThis[name]=()=>{timers.push(name);throw new Error('Unexpected new vehicle timer: '+name)};
 const [{createGarageLegendVehicle},{garageLegendHomes},{garageLegendAtlas:atlas,garageLegendArt:art},{createMotorcars},{fleetHomes},{RISE,world},{vehicleBadgeAtlas:legacyAtlas}]=await Promise.all([
  import('../dist/garage-legends.mjs'),import('../dist/garage-legends-plan.mjs'),import('../dist/garage-legend-art-data.mjs'),
  import('../dist/motorcars.mjs'),import('../dist/driving.mjs'),import('../dist/plan.mjs'),import('../dist/vehicle-badge-data.mjs')]);
 assert.deepEqual(new Set(garageLegendHomes.map(h=>h.id)),new Set(Object.keys(expected)));
 const material=new T.MeshStandardMaterial({vertexColors:true,roughness:.46,metalness:.16});
 const models=garageLegendHomes.map(home=>inspectModel(createGarageLegendVehicle(home.id,material),home.id,material,home.body));
 assert.equal(new Set(models.map(m=>m.positionSha256)).size,8,'All eight requested vehicles must have distinct constructed geometry');
 assert.equal(canvases.length,0,'New model/art construction must not allocate a Canvas');assert.equal(timers.length,0);
 assert.throws(()=>createGarageLegendVehicle('unknown-vehicle',material),/Unknown P1 vehicle/);
 for(const model of models)model.faces=inspectFaces(model,atlas,art);
 const decorated=models.filter(model=>model.decal),decalMaterial=decorated[0].decal.material,texture=decalMaterial.map;
 for(const model of decorated)assert.equal(model.decal.material,decalMaterial,'All sourced markings must share one material and texture');
 const garageRequests=()=>requests.filter(image=>image.source===atlas.source);
 assert.equal(garageRequests().length,kind==='idle'?0:1);assert.equal(texture.version,0);assert.equal(texture.image,null);
 assert.equal(texture.userData.status,kind==='idle'?'idle':'pending');
 const checkState=(collection,ready)=>{
  for(const model of collection){assert(visible(model.body),model.id+' body must remain available while artwork loads');if(model.decal)assert.equal(visible(model.decal),ready,model.id+' reveals incomplete artwork')}
 };
 checkState(models,false);
 // The real fleet uses exactly the same factories and shares its established
 // body material, while the DeLorean retains its one preexisting Canvas.
 const scene=new T.Scene(),motors=createMotorcars(scene),fleet=scene.getObjectByName('Galleria motorcars');
 assert(fleet);assert.equal(canvases.length,1,'Only the preexisting DeLorean display Canvas is allowed');
 const integrated=garageLegendHomes.map(home=>{
  const slot=fleetHomes.findIndex(h=>h.id===home.id),root=motors.vehicleAt(slot);assert(root,idLabel(home)+' missing fleet model');
  const body=root.children.find(n=>n.isMesh&&!n.userData.garageLegendDecal),checked=inspectModel(root,home.id,body.material,home.body);
  const [x,z]=world(home.p);close(root.position.x,x,home.id+' P1 X');close(root.position.z,z,home.id+' P1 Z');close(root.position.y,-RISE,home.id+' P1 floor');
  close(root.rotation.y,-home.yaw,home.id+' home heading');assert.equal(home.y,-RISE);
  assert.equal(checked.positionSha256,models.find(m=>m.id===home.id).positionSha256,home.id+' fleet must use the full requested model');
  if(checked.decal)assert.equal(checked.decal.material,decalMaterial);
  checked.faces=inspectFaces(checked,atlas,art);return checked;
 });
 const fleetMaterial=integrated[0].body.material;
 for(const model of integrated)assert.equal(model.body.material,fleetMaterial,'All eight P1 bodies must share the fleet body material');
 const oldEcto=fleetHomes.findIndex(h=>h.id==='ecto-1'),oldModel=motors.vehicleAt(oldEcto),legacyDecal=oldModel.children.find(n=>n.userData.vehicleBadgeDecal);
 assert(legacyDecal);assert.notEqual(legacyDecal.material,decalMaterial,'New artwork must not replace the original release160 shared material');
 assert.equal(legacyDecal.material.map.userData.atlas.source,legacyAtlas.source);
 assert.equal(requests.filter(i=>i.source===legacyAtlas.source).length,kind==='idle'?0:1);
 assert.equal(garageRequests().length,kind==='idle'?0:1,'Fleet construction must reuse the existing new atlas request');
 const originalResources=resources(fleet);let eraChecks=0;
 function cycles(){
  const ready=texture.userData.status==='ready';
  for(let pass=0;pass<2;pass++)for(const era of ['brick','photo','modern']){
   motors.setEra(era);checkState(integrated,ready);
   motors.setWilderness(true);
   for(const model of integrated)for(const mesh of model.meshes)assert(!visible(mesh),model.id+' must be absent in the 1880s wilderness');
   motors.setEra(era);for(const model of integrated)assert(!visible(model.body),'Era changes must not reveal wilderness cars');
   motors.setWilderness(false);checkState(integrated,ready);eraChecks++;
  }
  assert.deepEqual(resources(fleet),originalResources,'Era cycles must not recreate nodes, meshes, materials or textures');
  assert.equal(garageRequests().length,kind==='idle'?0:1,'Era cycles must not reload the local atlas');
 }
 cycles();
 const image=garageRequests()[0],onload=image?.onload,onerror=image?.onerror;
 if(kind==='error')onerror(new Error('Deliberate offline image failure'));
 if(kind==='wrong-size'||kind==='success'){
  image.width=image.naturalWidth=atlas.width+(kind==='wrong-size'?1:0);image.height=image.naturalHeight=atlas.height;onload();
 }
 const ready=kind==='success',status=kind==='idle'?'idle':kind==='pending'?'pending':ready?'ready':'failed';
 assert.equal(texture.userData.status,status);checkState(models,ready);checkState(integrated,ready);
 assert.equal(texture.version,ready?1:0,'Only a valid successful source can schedule an upload');assert.equal(texture.image,ready?image:null);
 assert.deepEqual(events,ready?['galleria:vehicle-artwork']:[],'One completed atlas must request exactly one display refresh');
 if(!['idle','pending'].includes(kind)){
  assert.equal(image.onload,null);assert.equal(image.onerror,null);
  // Captured stale handlers must not re-upload, reverse a success, or recover
  // a failed resource by silently creating an unbounded retry.
  image.width=image.naturalWidth=atlas.width;onload();onerror(new Error('Stale completion'));
  assert.equal(texture.userData.status,status);assert.equal(texture.version,ready?1:0);assert.equal(events.length,ready?1:0);
 }
 const late=inspectModel(createGarageLegendVehicle(garageLegendHomes[0].id,material),garageLegendHomes[0].id,material,garageLegendHomes[0].body);
 assert.equal(late.decal.material,decalMaterial);checkState([late],ready);assert.equal(garageRequests().length,kind==='idle'?0:1);
 cycles();assert.equal(texture.version,ready?1:0);assert.equal(canvases.length,1);assert.equal(timers.length,0);
 let clearRays=0;if(ready)for(const model of integrated)clearRays+=clearSurfaceRays(model,model.faces);
 const details=ready?{models:models.map(m=>m.summary),faces:models.flatMap(m=>m.faces.map(f=>({id:m.id,badge:f.badge,part:f.part,rect:f.rect,size:[f.width,f.height],center:f.center.toArray(),normal:f.normal.toArray(),up:f.up.toArray()})))}:{};
 return {scenario:kind,state:status,newImageRequests:garageRequests().length,legacyImageRequests:requests.filter(i=>i.source===legacyAtlas.source).length,
  sourceUploads:texture.version,sharedArtworkMaterials:1,sharedArtworkTextures:1,mergedBodies:8,sourceFaces:models.reduce((sum,m)=>sum+m.faces.length,0),
  addedCanvases:0,addedTimers:0,eraChecks,clearRays,...details};
}
function idLabel(home){return home.id}

async function checkArtwork(){
 const require=createRequire(process.env.CODEX_PRIMARY_RUNTIME_NODE_MODULES?path.join(process.env.CODEX_PRIMARY_RUNTIME_NODE_MODULES,'index.js'):import.meta.url),sharp=require('sharp');
 const {garageLegendAtlas:atlas,garageLegendArt:art}=await import('../dist/garage-legend-art-data.mjs');
 const manifestBytes=await readFile(path.join(repo,'tools/reference/garage-legends-161-sources.json')),
  receiptBytes=await readFile(path.join(repo,'tools/reference/garage-legends-161.json')),
  moduleBytes=await readFile(path.join(dist,'garage-legend-art-data.mjs'));
 const manifest=JSON.parse(manifestBytes),receipt=JSON.parse(receiptBytes),bytes=await readFile(new URL(atlas.source));
 assert.equal(receipt.sourceManifestSha256,hash(manifestBytes),'Original-source manifest changed after the recorded build');
 assert.equal(receipt.dataModuleSha256,hash(moduleBytes),'Runtime source rectangles differ from the recorded asset build');
 assert.equal(fileURLToPath(atlas.source),path.join(repo,receipt.asset.file),'Source image must be packaged locally');
 assert.equal(hash(bytes),receipt.asset.sha256);assert.equal(bytes.length,receipt.asset.bytes);assert(bytes.length<=500000,'Keep the collection atlas within its compact download budget');
 const {data,info}=await sharp(bytes).ensureAlpha().raw().toBuffer({resolveWithObject:true});
 assert.deepEqual([info.width,info.height,info.channels],[atlas.width,atlas.height,4]);
 assert.deepEqual([receipt.asset.width,receipt.asset.height],[atlas.width,atlas.height]);
 assert.equal(data.length,receipt.asset.decodedRGBABytes);assert(atlas.width*atlas.height<=2000000,'Keep the complete collection in a bounded source texture');
 const usedIds=[...new Set(Object.values(expected).flat())].sort();assert.deepEqual(Object.keys(art).sort(),usedIds);
 assert.deepEqual(manifest.sprites.map(s=>s.id).sort(),usedIds);assert.deepEqual(receipt.sprites.map(s=>s.id).sort(),usedIds);
 assert.equal(receipt.asset.spriteCount,usedIds.length);
 const sources=new Map(manifest.sources.map(s=>[s.id,s]));assert.equal(sources.size,manifest.sources.length);
 for(const source of sources.values()){
  assert(/^https:\/\//.test(source.url)&&/^https:\/\//.test(source.sourcePage));
  assert(/^[a-f0-9]{64}$/.test(source.sha256)&&source.bytes>0,source.id+' needs pinned original bytes');
  assert(source.rasterDimensions.length===2&&source.rasterDimensions.every(v=>Number.isInteger(v)&&v>0));
 }
 const coverage=new Uint8Array(atlas.width*atlas.height),sprites=[];
 for(const id of usedIds){
  const spec=art[id],planned=manifest.sprites.find(s=>s.id===id),built=receipt.sprites.find(s=>s.id===id),source=sources.get(planned.source);
  assert(source);assert.equal(built.sourceId,source.id);assert.equal(spec.sourcePage,source.sourcePage);assert.equal(spec.credit,source.credit);
  assert.equal(built.steps.operation,planned.operation);assert.deepEqual(built.steps.sourceCrop,planned.crop??null);
  assert.deepEqual(built.steps.sourceRasterDimensions,source.rasterDimensions);assert.deepEqual(spec.rect,built.rect);
  if(planned.sourceQuad)assert.deepEqual(built.steps.sourceQuad,planned.sourceQuad);
  const [x,y,w,h]=spec.rect;assert.deepEqual([w,h],built.steps.outputDimensions);close(spec.aspect,w/h,id+' source aspect',1e-12);
  assert(w<=built.steps.nativeProcessedDimensions[0]&&h<=built.steps.nativeProcessedDimensions[1],id+' must not upscale the processed source');
  assert(Math.max(w,h)<=planned.maxEdge,id+' exceeds its bounded source resolution');
  const gutter=receipt.asset.transparentGutterPixels;assert(gutter>=4);
  assert(x>=gutter&&y>=gutter&&x+w<=atlas.width-gutter&&y+h<=atlas.height-gutter,id+' requires complete source gutters');
  const pixels=Buffer.alloc(w*h*4);let opaque=0;
  for(let row=0;row<h;row++){
   data.copy(pixels,row*w*4,((y+row)*atlas.width+x)*4,((y+row)*atlas.width+x+w)*4);
   for(let col=0;col<w;col++){const at=(y+row)*atlas.width+x+col;assert.equal(coverage[at],0,id+' overlaps another source crop');coverage[at]=1;if(data[at*4+3]>0)opaque++}
  }
  assert.equal(hash(pixels),built.steps.rgbaSha256,id+' decoded atlas crop must match exact prepared source pixels');
  assert(opaque>Math.max(20,w*h*.01),id+' source artwork is empty');
  sprites.push({id,sourceId:source.id,sourceSha256:source.sha256,rect:spec.rect,rgbaSha256:built.steps.rgbaSha256,visiblePixels:opaque});
 }
 let transparentGutterPixels=0;
 for(let i=0;i<coverage.length;i++)if(!coverage[i]){assert.equal(data[i*4+3],0,'Pixels outside sprites must remain transparent');transparentGutterPixels++}
 const preserved160=await checkPreservedVehicleBadgeSprites(),preserved161={},
  prior161=JSON.parse(await readFile(path.join(repo,'tools/reference/garage-legends-161-checks.json')));
 for(const name of ['garage-legend-art.mjs','garage-legend-art-data.mjs']){
  preserved161[name]=hash(await readFile(path.join(dist,name)));
  assert.equal(preserved161[name],prior161.source.modules[name],name+' must retain the original collection loader/data byte for byte');
 }
 preserved161['vehicle-art/garage-legends.webp']=hash(bytes);
 assert.equal(preserved161['vehicle-art/garage-legends.webp'],prior161.source.assets['vehicle-art/garage-legends.webp'],'The original collection atlas must remain byte for byte unchanged');
 const walk=await readFile(path.join(dist,'walk.mjs'),'utf8'),listener=walk.match(/^window\.addEventListener\('galleria:vehicle-artwork',[^\n]+$/m)?.[0];
 assert(listener);let callback;
 const dirty=new Function('window','let dirty=false;'+listener+';return ()=>dirty;')({addEventListener(type,fn){assert.equal(type,'galleria:vehicle-artwork');callback=fn}});
 assert.equal(dirty(),false);callback(new Event('galleria:vehicle-artwork'));assert.equal(dirty(),true,'Loaded art must refresh the actual standing-still view');
 return {atlasFile:receipt.asset.file,atlasSha256:hash(bytes),dimensions:[atlas.width,atlas.height],encodedBytes:bytes.length,decodedRgbaBytes:data.length,
  transparentGutterPixels,sourceManifestSha256:hash(manifestBytes),dataModuleSha256:hash(moduleBytes),buildReceiptSha256:hash(receiptBytes),sprites,preserved160,preserved161,controllerRedraw:true};
}

async function main(){
 if(process.argv.length>3)throw new Error('Usage: node tools/check-garage-legends-models.mjs [OUTPUT_RECEIPT]');
 const before=await sourceHashes(),scenarios=[];
 for(const kind of ['idle','pending','error','wrong-size','success']){
  const child=spawnSync(process.execPath,[fileURLToPath(import.meta.url),'--scenario',kind],{encoding:'utf8',maxBuffer:2*1024*1024});
  assert.equal(child.status,0,kind+' fixture failed:\n'+child.stdout+child.stderr);scenarios.push(JSON.parse(child.stdout.trim()));
 }
 const artwork=await checkArtwork();assert.deepEqual(await sourceHashes(),before,'Runtime inputs changed while model checks ran');
 const ready=scenarios.find(s=>s.scenario==='success'),receipt={version:1,sourceFiles:before,checkToolSha256:hash(await readFile(fileURLToPath(import.meta.url))),
  artwork,models:ready.models,faces:ready.faces,scenarios:scenarios.map(({models,faces,...scenario})=>scenario),
  limitations:['CPU geometry, image decoding and lifecycle checks do not measure device GPU performance or replace native visual review.']};
 if(process.argv[2]){const output=path.resolve(process.argv[2]);await mkdir(path.dirname(output),{recursive:true});await writeFile(output,JSON.stringify(receipt,null,2)+'\n')}
 console.log('Garage legends models passed: eight distinct merged bodies, complete sourced markings, actual clear surface rays, stable developed-era fleet resources, and safe idle/loading/failure states.');
 console.log(JSON.stringify({models:receipt.models.map(m=>({id:m.id,triangles:m.triangles,bounds:m.bounds})),faces:receipt.faces.length,
  clearRays:ready.clearRays,scenarios:receipt.scenarios,atlas:{dimensions:artwork.dimensions,encodedBytes:artwork.encodedBytes,sha256:artwork.atlasSha256}}));
}
if(process.argv[2]==='--scenario')console.log(JSON.stringify(await scenario(process.argv[3])));else await main();
