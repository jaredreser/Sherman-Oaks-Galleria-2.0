// Verify the two requested moves against the actual built scene. Texture
// adapters supply images/Canvas metadata without requiring a browser GPU.
import assert from 'node:assert/strict';
import {readFileSync,writeFileSync,mkdirSync} from 'node:fs';
import {resolve,dirname} from 'node:path';
import {pathToFileURL,fileURLToPath} from 'node:url';
import {createHash} from 'node:crypto';

const args=process.argv.slice(2),arg=name=>{const i=args.indexOf(name);return i<0?null:args[i+1]};
const dist=resolve(arg('--dist')||fileURLToPath(new URL('../dist',import.meta.url)));
const baseline=arg('--baseline')&&resolve(arg('--baseline'));
const output=arg('--output')&&resolve(arg('--output'));
const mod=name=>import(pathToFileURL(resolve(dist,name)).href);
const T=await mod('vendor/three.module.min.js');
const {world,grid,SCALE,heightAt}=await mod('plan.mjs');
const {billboardSites,billboardVisible,billboardObstacle}=await mod('billboards.mjs');
const {encinoIhop}=await mod('encino-ihop-plan.mjs');
const {sevenEleven}=await mod('seven-eleven-plan.mjs');
const {losEncinosReservedAt}=await mod('los-encinos-plan.mjs');
const {roadsideDisplays}=await mod('tribute-residential-and-roadside.mjs');
const {backgroundBuildings}=await mod('district-scenery.mjs');
const {districtPalms}=await mod('district-palms-plan.mjs');
const {onBoulevard,venturaCenterZ}=await mod('road-grid.mjs');
const cleaners=roadsideDisplays.find(site=>site.id==='eastwood');
const moved=billboardSites.filter(site=>['karate','cadillac'].includes(site.id));
assert.equal(moved.length,2);assert.equal(billboardSites.length,7);

const noop=()=>{},gradient=()=>({addColorStop:noop});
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
const {buildMall}=await mod('architecture.mjs');
const parent=new T.Group(),model=buildMall(parent);
const local=(site,u,v)=>[site.p[0]+(Math.cos(site.yaw)*u+Math.sin(site.yaw)*v)/SCALE,
 site.p[1]+(-Math.sin(site.yaw)*u+Math.cos(site.yaw)*v)/SCALE];
const v3=(p,h)=>{const[x,z]=world(p);return new T.Vector3(x,h,z)};
const hash=data=>createHash('sha256').update(data).digest('hex');
const originalGroups=new Map(moved.map(site=>[site.id,parent.getObjectByName('Billboard: '+site.name)]));
for(const [id,group]of originalGroups)assert(group,id+' has a complete production billboard');
const under=(node,root)=>{for(let p=node;p;p=p.parent)if(p===root)return true;return false};
const allMeshes=()=>{const result=[];parent.traverseVisible(n=>{if(n.isMesh)result.push(n)});return result};
const ray=new T.Raycaster(),vertex=new T.Vector3(),tri=new T.Triangle(),meshBox=new T.Box3();
let vertices=0,clearanceTriangles=0,sightlines=0,walkingSamples=0,postChecks=0;
const placements={},cameras={};

function firstHit(eye,target,meshes){
 const direction=target.clone().sub(eye);ray.set(eye,direction.clone().normalize());ray.near=.005;ray.far=direction.length()+.03;
 return ray.intersectObjects(meshes,false).find(hit=>{
  const m=Array.isArray(hit.object.material)?hit.object.material[hit.face.materialIndex]:hit.object.material;
  return !m?.transparent||m.opacity>=.70;
 });
}
function checkRoute(route,era,label){
 for(let segment=1;segment<route.length;segment++){
  const a=route[segment-1],b=route[segment],n=Math.ceil(Math.hypot(b[0]-a[0],b[1]-a[1])*SCALE/.18);
  for(let i=0;i<=n;i++){
   const p=a.map((x,k)=>x+(b[k]-x)*i/n),height=heightAt(...p,0,0,era==='brick',era==='modern');
   assert(Number.isFinite(height),`${era}: ${label} remains walkable at ${p}`);walkingSamples++;
  }
 }
}

for(const era of ['brick','photo','modern']){
 model.setModern(era==='modern');model.setFinish(era==='photo');parent.updateMatrixWorld(true);
 const meshes=allMeshes();
 for(const site of moved){
  const root=originalGroups.get(site.id),face=root.getObjectByName(site.name+' artwork');
  assert.equal(meshes.includes(face),billboardVisible(site,era==='photo',era==='modern'));
  for(const u of [-4.35,4.35]){
   const p=local(site,u,-.7);assert.equal(billboardObstacle(...p,era==='photo',era==='modern'),era!=='modern');
   assert.equal(heightAt(...p,0,0,era==='brick',era==='modern'),era==='modern'?0:null);postChecks++;
  }
  if(era==='modern')continue;
  // An oblique lane view keeps the established curb palms between rather
  // than across the artwork. It is on the existing Ventura carriageway.
  const street=local(site,site.id==='karate'?8:-15,site.id==='karate'?26:33),eye=v3(street,1.6);
  assert(onBoulevard(...street));assert(Number.isFinite(heightAt(...street,0,0,era==='brick')));
  for(const u of [-5,0,5])for(const y of [7.0,9.15,11.2]){
   const target=face.localToWorld(new T.Vector3(u,y-9.15,0));
   const hit=firstHit(eye,target,meshes);
   assert(hit?.object===face,`${era}: ${site.id} artwork sample ${u},${y} is hidden by ${hit?.object?.material?.name}`);sightlines++;
  }
  // Preserve the existing central lane-view contract used by the street
  // fixture checks, independently of the broader nine-point face review.
  let normalView;
  for(let d=14;d<=100;d+=2){const p=local(site,0,d);if(onBoulevard(...p)){normalView=p;break}}
  assert(normalView);assert(firstHit(v3(normalView,1.6),v3(site.p,9.15),meshes)?.object===face,site.id+' central road sightline');sightlines++;
  if(era==='photo')continue;
  const bounds=new T.Box3().setFromObject(root),points=[];
  root.traverse(node=>{
   if(!node.isMesh)return;const positions=node.geometry.attributes.position;
   for(let i=0;i<positions.count;i++){
    vertex.fromBufferAttribute(positions,i).applyMatrix4(node.matrixWorld);const p=grid([vertex.x,vertex.z]);
    assert(!onBoulevard(...p),site.id+' frame or hardware encroaches on a public road');points.push(p);vertices++;
   }
  });
  // Exclude the support contact at y=0. The complete billboard envelope,
  // including open space between its legs, must clear existing geometry.
  const envelope=bounds.clone();envelope.min.y=Math.max(envelope.min.y,.04);
  for(const mesh of meshes){
   if(under(mesh,root))continue;const geometry=mesh.geometry,position=geometry.attributes.position,index=geometry.index;
   if(!geometry.boundingBox)geometry.computeBoundingBox();meshBox.copy(geometry.boundingBox).applyMatrix4(mesh.matrixWorld);
   if(!meshBox.intersectsBox(envelope))continue;
   for(let i=0;i<(index?.count??position.count);i+=3){
    for(let j=0;j<3;j++)[tri.a,tri.b,tri.c][j].fromBufferAttribute(position,index?index.getX(i+j):i+j).applyMatrix4(mesh.matrixWorld);
    if(Math.max(tri.a.y,tri.b.y,tri.c.y)<=.04)continue;
    clearanceTriangles++;
    assert(!envelope.intersectsTriangle(tri),site.id+' envelope intersects '+(mesh.material?.name||mesh.name));
   }
  }
  if(site.id==='karate'){
   const east=Math.max(...points.map(p=>p[0])),gap=(sevenEleven.bounds[0]-east)*SCALE;
   assert(gap>.5,'The complete Karate billboard stays west of the 7-Eleven frontage');
   assert(points.every(p=>!losEncinosReservedAt(...p)),'The complete Karate billboard clears the Los Encinos entrance');
   placements[site.id]={p:site.p,yaw:site.yaw,clearanceFromSevenElevenFrontageMetres:gap};
  }else{
   const east=Math.max(...points.map(p=>p[0])),cleanerWest=cleaners.p[0]-5.95/(2*SCALE),gap=(cleanerWest-east)*SCALE;
   assert(gap>3&&gap<6,'The Cadillac frame is immediately west of the complete Cleaners frontage');
   const building=backgroundBuildings.find(b=>b.bounds[0]===815),front=Math.min(...points.filter(p=>p[0]>=building.bounds[0]).map(p=>p[1]));
   assert((front-building.bounds[3])*SCALE>1,'The rear hardware clears the existing north-Ventura building');
   placements[site.id]={p:site.p,yaw:site.yaw,clearanceFromCleanersMetres:gap,clearanceFromFrontageBuildingMetres:(front-building.bounds[3])*SCALE};
  }
  const focus=v3(site.p,7.3);
  cameras[site.id+'-billboard']={eye:[...eye],look:[...focus],fov:site.id==='karate'?67:65,near:.065,far:2250,area:'outdoor',mode:'day'};
 }
 checkRoute(encinoIhop.parkingRoute,era,'IHOP parking route');checkRoute(encinoIhop.walkRoute,era,'IHOP entrance walk');
 checkRoute([[867,496],[846,venturaCenterZ(846)-47],[836,venturaCenterZ(836)-47]],era,'Cleaners window to Corvette sidewalk');
}
const context=[
 ['karate-ihop-context',encinoIhop.point(35,-22),encinoIhop.point(12,12),6.3,78],
 ['cadillac-cleaners-context',local(moved.find(s=>s.id==='cadillac'),-15,33),[846,490],5.7,68]
];
for(const[id,p,target,y,fov]of context)cameras[id]={eye:[...v3(p,1.64)],look:[...v3(target,y)],fov,near:.065,far:2250,area:'outdoor',mode:'day'};

let preservedGeometry=0,preservedPalms=0;
if(baseline){
 const old=await import(pathToFileURL(resolve(baseline,'billboards.mjs')).href);
 const oldRoot=new T.Group();old.buildBillboards(oldRoot,world);
 const signature=root=>{
  const data=[];root.traverse(node=>{
   if(!node.isMesh)return;node.updateMatrix();const g=node.geometry,m=node.material;
   data.push({attributes:Object.fromEntries(Object.entries(g.attributes).map(([name,value])=>[name,hash(Buffer.from(value.array.buffer,value.array.byteOffset,value.array.byteLength))])),
    indices:g.index?hash(Buffer.from(g.index.array.buffer,g.index.array.byteOffset,g.index.array.byteLength)):null,
    matrix:node.matrix.elements,color:m.color?.getHex(),type:m.type,side:m.side,opacity:m.opacity,
    roughness:m.roughness,metalness:m.metalness,texture:m.map?.image?.src});
  });return data;
 };
 for(const site of billboardSites){
  const previous=old.billboardSites.find(s=>s.id===site.id),omit=s=>{const{p,yaw,plantingP,...rest}=s;return rest};
  assert.deepEqual(omit(site),omit(previous),site.id+' retains identity, artwork and era rules');
  if(!moved.includes(site)){assert.deepEqual(site.p,previous.p);assert.equal(site.yaw,previous.yaw)}
  assert.deepEqual(signature(parent.getObjectByName('Billboard: '+site.name)),signature(oldRoot.getObjectByName('Billboard: '+site.name)),site.id+' retains every local mesh and material');
  assert.equal(hash(readFileSync(resolve(dist,'billboard-images',site.image+'.webp'))),hash(readFileSync(resolve(baseline,'billboard-images',site.image+'.webp'))));preservedGeometry++;
 }
 const oldPalms=(await import(pathToFileURL(resolve(baseline,'district-palms-plan.mjs')).href)).districtPalms;
 for(const palm of districtPalms){
  const oldPalm=oldPalms.find(p=>p.id===palm.id);if(!oldPalm)continue;
  assert.deepEqual(palm,oldPalm,palm.id+' retains its original position, shape and style');preservedPalms++;
 }
}
const receipt={release:146,status:'PASS',scope:'Karate billboard west of the 7-Eleven frontage and Cadillac billboard west of Valley Cleaners',placements,
 vertices,clearanceTriangles,sightlines,walkingSamples,postChecks,preservedBillboardGeometry:preservedGeometry,preservedPalms,
 sourceHashes:Object.fromEntries(['billboards.mjs','road-grid.mjs','encino-ihop-plan.mjs','ventura-dining-plan.mjs','seven-eleven-plan.mjs','los-encinos-plan.mjs',
  'tribute-residential-and-roadside.mjs','district-scenery.mjs','district-palms-plan.mjs','district-plan.mjs','architecture.mjs','plan.mjs']
  .map(name=>['dist/'+name,hash(readFileSync(resolve(dist,name)))])),
 limitations:['Canvas/image adapters do not rasterize artwork. Final native scene review supplies visual evidence.','Placement is user-directed schematic game geography, not a historical billboard tenancy claim.']};
if(output){mkdirSync(dirname(output),{recursive:true});writeFileSync(output,JSON.stringify(receipt,null,2)+'\n');writeFileSync(resolve(dirname(output),'qa-cameras.json'),JSON.stringify(cameras,null,2)+'\n')}
console.log(JSON.stringify(receipt,null,2));
