// Inspect actual production window UVs, source pixels, ad placement and loads.
// Usage: node tools/check-window-artwork.mjs [OUTPUT_RECEIPT]
// Requires sharp, resolved like the artwork builders. No browser/GPU timing.
import assert from 'node:assert/strict';
import {readFile,writeFile,mkdir,readdir} from 'node:fs/promises';
import {createHash} from 'node:crypto';
import {createRequire} from 'node:module';
import path from 'node:path';
import {fileURLToPath} from 'node:url';
import * as T from '../dist/vendor/three.module.min.js';

if(process.argv.length>3)throw new Error('Usage: node tools/check-window-artwork.mjs [OUTPUT_RECEIPT]');
const repo=fileURLToPath(new URL('../',import.meta.url)),dist=path.join(repo,'dist');
const require=createRequire(process.env.CODEX_PRIMARY_RUNTIME_NODE_MODULES?
 path.join(process.env.CODEX_PRIMARY_RUNTIME_NODE_MODULES,'index.js'):import.meta.url),sharp=require('sharp');
const hash=bytes=>createHash('sha256').update(bytes).digest('hex');
async function sourceHashes(){
 const files=(await readdir(dist,{recursive:true})).filter(file=>file.endsWith('.mjs')).sort();
 return Object.fromEntries(await Promise.all(files.map(async file=>[file,hash(await readFile(path.join(dist,file)))])));
}
const before=await sourceHashes(),requests=[],events=[],canvases=[];
globalThis.Image=class{
 constructor(){this.isRetailImage=true}
 set src(value){this.source=value;requests.push(this)}
};
globalThis.window={dispatchEvent:event=>events.push(event.type)};
const noop=()=>{};
function canvas(){
 const value={width:0,height:0,images:[]},stack=[];let matrix=[1,0,0,1,0,0];
 const multiply=([a,b,c,d,e,f])=>{const [A,B,C,D,E,F]=matrix;matrix=[A*a+C*b,B*a+D*b,A*c+C*d,B*c+D*d,A*e+C*f+E,B*e+D*f+F]};
 const point=(x,y)=>[matrix[0]*x+matrix[2]*y+matrix[4],matrix[1]*x+matrix[3]*y+matrix[5]];
 const state={canvas:value,font:'16px Arial',
  createLinearGradient:()=>({addColorStop:noop}),createRadialGradient:()=>({addColorStop:noop}),
  createImageData:(w,h)=>({width:w,height:h,data:new Uint8ClampedArray(w*h*4)}),
  measureText:text=>({width:String(text).length*(parseFloat(String(state.font).match(/([\d.]+)px/)?.[1])||16)*.55,actualBoundingBoxAscent:73,actualBoundingBoxDescent:0}),
  save(){stack.push({matrix:[...matrix],font:state.font})},restore(){const prior=stack.pop();if(prior){matrix=prior.matrix;state.font=prior.font}},
  translate:(x,y)=>multiply([1,0,0,1,x,y]),scale:(x,y)=>multiply([x,0,0,y,0,0]),
  transform:(...m)=>multiply(m),rotate:a=>multiply([Math.cos(a),Math.sin(a),-Math.sin(a),Math.cos(a),0,0]),
  setTransform:(...m)=>{matrix=m.length===6?m:[1,0,0,1,0,0]},resetTransform:()=>{matrix=[1,0,0,1,0,0]},
  drawImage(image,...args){
   const source=args.length===8?args.slice(0,4):[0,0,image.width,image.height];
   const [x,y,w,h]=args.length===8?args.slice(4):[args[0],args[1],args[2]??image.width,args[3]??image.height];
   const corners=[[x,y],[x+w,y],[x+w,y+h],[x,y+h]].map(([x,y])=>point(x,y));
   value.images.push({image,source,bounds:[Math.min(...corners.map(p=>p[0])),Math.min(...corners.map(p=>p[1])),Math.max(...corners.map(p=>p[0])),Math.max(...corners.map(p=>p[1]))]});
  }
 };
 const context=new Proxy(state,{get:(o,k)=>k in o?o[k]:noop});value.getContext=()=>context;canvases.push(value);return value;
}
globalThis.document={createElement:tag=>{assert.equal(tag,'canvas');return canvas()},
 createElementNS:(_ns,tag)=>{assert.equal(tag,'img');return {addEventListener:noop,removeEventListener:noop}}};
const [{buildMall},{blocksForEra,shopFace,world,RISE,heightAt},{allStockItems,stockFor},{windowAdSpecs},{windowCoverArt},{comicWindowSpecs,comicWindowItems},{getWindowSelections}]=await Promise.all([
 import('../dist/architecture.mjs'),import('../dist/plan.mjs'),import('../dist/store-stock.mjs'),
 import('../dist/window-ad-data.mjs'),import('../dist/window-cover-data.mjs'),import('../dist/comic-window-posters.mjs'),import('../dist/store-windows.mjs')]);
const catalogue=[...allStockItems],catalogueData=JSON.stringify(allStockItems);
assert.equal(catalogue.length,267);
const comicNames={brick:['Justice League #1','Amazing Spider-Man #238','Wolverine #1','Uncanny X-Men #142'],
 photo:['Spider-Man #1','X-Men #1','Uncanny X-Men #268','New Mutants #98']};
for(const era of ['brick','photo']){
 const rows=getWindowSelections(era).filter(row=>row.id===144);
 assert.deepEqual(rows.map(row=>row.item.name),comicNames[era],era+' Comic City must keep its exact four-cover window selection');
 assert(rows.every(row=>row.preferred),'Comic features must stay on the signed frontage');
}
assert.strictEqual(getWindowSelections('photo').filter(row=>row.id===144)[2].item,
 stockFor(144,'photo').items.find(item=>item.coverArt?.id==='cover-uncanny-x-men-268'),'Keep the existing #268 object and pane');
assert(comicWindowItems.every(item=>!allStockItems.includes(item)),'Window features must not become shelf catalogue entries');
const boyz=stockFor(375,'photo').items.filter(item=>item.artist==='Boyz II Men');
assert.equal(boyz.length,1);assert.equal(boyz[0].name,'Cooleyhighharmony');assert.equal(boyz[0].year,1991);
assert.equal(boyz[0].coverArt.id,'cooleyhighharmony');assert(!allStockItems.some(item=>item.artist==='Boyz II Men'&&item.name==='II'));
const root=new T.Group(),model=buildMall(root);root.updateMatrixWorld(true);
const meshes=[];root.traverse(node=>{if(node.isMesh)meshes.push(node)});
const visible=node=>{for(let p=node;p;p=p.parent)if(!p.visible)return false;return true};
const windowMeshes=meshes.filter(node=>node.material?.map?.userData.windowArtwork),textures=[...new Set(windowMeshes.map(node=>node.material.map))];
assert(textures.length>0&&textures.length<=3,'Selected window artwork must fit the three bounded shared pages');
const tiles=textures.flatMap(texture=>texture.userData.windowTiles.map(tile=>({...tile,texture})));
assert(tiles.length>0);assert(tiles.every(tile=>tile.sourceSpec),'Window pages are reserved for source-backed faces');
for(const texture of textures){
 assert(texture.image.width<=2048&&texture.image.height<=2048,'Window page exceeds the baseline GPU dimension limit');
 assert(!texture.userData.stockItems,'Window pages must not masquerade as the unchanged shelf atlas');
}
const shelfTextures=[...new Set(meshes.map(node=>node.material?.map).filter(texture=>texture?.userData.stockItems))];
assert.equal(shelfTextures.length,1);assert.deepEqual([shelfTextures[0].image.width,shelfTextures[0].image.height],[2040,2040]);

const coverReceipt=JSON.parse(await readFile(path.join(repo,'tools/reference/window-covers-158.json')));
const adReceipt=JSON.parse(await readFile(path.join(repo,'tools/reference/window-ad-artwork-158.json')));
const comicReceipt=JSON.parse(await readFile(path.join(repo,'tools/reference/comic-window-covers-172.json')));
const sourceFiles=new Map();
for(const entry of [...coverReceipt.atlases,...adReceipt.entries,...comicReceipt.atlases]){
 const file=entry.file||entry.output,bytes=await readFile(path.join(repo,file)),meta=await sharp(bytes).metadata();
 assert.equal(hash(bytes),entry.outputSha256||entry.sha256,file+' differs from its pinned artwork receipt');
 assert.deepEqual([meta.width,meta.height],[entry.width,entry.height],file+' decoded size differs from its receipt');
 sourceFiles.set(new URL('../'+file,import.meta.url).href,{file,width:meta.width,height:meta.height,bytes:bytes.length,sha256:hash(bytes)});
}
assert.equal(Object.keys(windowCoverArt).length,coverReceipt.entries.length);
for(const [id,spec] of Object.entries(windowCoverArt)){
 const entry=coverReceipt.entries.find(entry=>entry.id===id);assert(entry,id+' lacks original-source provenance');
 assert.deepEqual(spec.rect,entry.rect);assert.deepEqual(spec.sourceCropDimensions,entry.sourceCropDimensions);
 assert(spec.rect[2]<=entry.sourceCropDimensions[0]+1&&spec.rect[3]<=entry.sourceCropDimensions[1]+1,id+' was enlarged beyond its original sampled pixels');
 assert(sourceFiles.has(spec.atlas.source),id+' does not address a validated local source image');
}
assert.equal(windowAdSpecs.length,6);assert.equal(new Set(windowAdSpecs.map(spec=>spec.id)).size,6);
assert.equal(comicWindowSpecs.length,3);assert.equal(comicReceipt.entries.length,3);assert.equal(comicReceipt.atlases.length,1);
for(const spec of comicWindowSpecs){
 const entry=comicReceipt.entries.find(entry=>entry.id===spec.id);assert(entry,spec.id+' lacks complete-front source provenance');
 assert.deepEqual(spec.rect,entry.rect);assert.deepEqual(spec.sourceCropDimensions,entry.sourceCropDimensions);
 assert(spec.rect[2]<=entry.sourceCropDimensions[0]&&spec.rect[3]<=entry.sourceCropDimensions[1],spec.id+' source was enlarged');
 assert(sourceFiles.has(spec.atlas.source),spec.id+' does not address a validated local image');
 assert.equal(spec.year,entry.runtimeYear);assert.equal(spec.era,'photo');assert.equal(spec.storeId,144);
 assert(spec.year>=1990&&spec.year<2000,spec.id+' issue is outside the requested era');
 assert.equal(spec.size[0]/spec.size[1],spec.rect[2]/spec.rect[3]);
}
const newMutants=comicReceipt.entries.find(entry=>entry.id==='cover-new-mutants-98-1991');
assert.equal(newMutants.series,'New Mutants (1983)');assert.equal(newMutants.coverDate,'February 1991');
assert.deepEqual(newMutants.crop,[0,0,1400,2164],'Keep the full original front including issue and price boxes');
for(const spec of windowAdSpecs){
 const source=sourceFiles.get(spec.atlas.source);assert(source,spec.id+' has no validated photograph');
 assert.deepEqual(spec.rect,[0,0,source.width,source.height],spec.id+' must show its complete approved page crop');
 assert(Math.abs(spec.size[0]/spec.size[1]-source.width/source.height)<1e-12,spec.id+' physical aspect differs from the page');
 assert(spec.year===null||(spec.era==='brick'?spec.year<1990:spec.year>=1990&&spec.year<2000),spec.id+' has the wrong dated era');
 assert(!allStockItems.some(item=>item.id===spec.id),'Advertisements must not create shelf catalogue slots');
}
const tileReport=[];
for(const tile of tiles){
 const [x,y,w,h]=tile.rect,{sourceSpec:spec,item,texture}=tile;
 assert(x>=2&&y>=2&&x+w<=texture.image.width-2&&y+h<=texture.image.height-2,'HD tile needs intact edge gutters');
 assert(Math.max(w,h)>=Math.min(512,Math.max(...spec.rect.slice(2)))-1,'Window tile is still using shelf-scale pixels');
 const old=item.coverArt?.rect;
 if(old){assert(spec.rect[2]*spec.rect[3]>old[2]*old[3]*1.1,item.name+' needs genuinely more source pixels than its shelf cover');
  assert.strictEqual(spec,windowCoverArt[item.coverArt.id],item.name+' uses the wrong HD cover')}
 else assert(item.windowPoster&&[...windowAdSpecs,...comicWindowSpecs].includes(spec),'Unexpected source-backed window item');
 tileReport.push({key:tile.key,name:item.name,poster:!!item.windowPoster,tile:[w,h],sourceCrop:spec.rect.slice(2),oldShelfCrop:old?.slice(2)});
}

// Decode the actual batched UVs. The catalogue metadata alone cannot prove
// that a large window face is using its HD tile or its correct era group.
const faces=[];
for(const node of windowMeshes){
 const g=node.geometry,p=g.attributes.position,uv=g.attributes.uv,index=g.index,count=index?index.count:p.count,texture=node.material.map;
 assert.equal(count%6,0,'Printed window geometry must consist of complete two-triangle fronts');
 for(let offset=0;offset<count;offset+=6){
  const corners=new Map();
  for(let i=0;i<6;i++){
   const k=index?index.getX(offset+i):offset+i,point=new T.Vector3().fromBufferAttribute(p,k).applyMatrix4(node.matrixWorld),u=uv.getX(k),v=uv.getY(k);
   corners.set(point.toArray().map(n=>n.toFixed(6)).join(','),{point,uv:[u,v]});
  }
  assert.equal(corners.size,4,'One printed front must have four corners');
  const values=[...corners.values()],pixels=values.map(c=>[c.uv[0]*texture.image.width,(1-c.uv[1])*texture.image.height]);
  const matches=tiles.filter(tile=>tile.texture===texture&&pixels.every(([x,y])=>x>tile.rect[0]-.01&&x<tile.rect[0]+tile.rect[2]+.01&&y>tile.rect[1]-.01&&y<tile.rect[1]+tile.rect[3]+.01));
  assert.equal(matches.length,1,'The complete window front must address exactly one HD tile');
  const bounds=new T.Box3().setFromPoints(values.map(c=>c.point)),center=bounds.getCenter(new T.Vector3());
  const height=bounds.max.y-bounds.min.y,width=Math.max(...values.flatMap(a=>values.filter(b=>Math.abs(a.point.y-b.point.y)<1e-4).map(b=>a.point.distanceTo(b.point))));
  assert(Math.abs(width/height-matches[0].item.size[0]/matches[0].item.size[1])<1e-4,'Artwork must preserve its physical package/page proportions');
  const normal=values[1].point.clone().sub(values[0].point).cross(values[2].point.clone().sub(values[0].point)).normalize();
  faces.push({node,tile:matches[0],corners:values,center,width,height,normal});
 }
}
const sections=[];
for(const era of ['brick','photo'])for(const [level,rows] of blocksForEra(era).entries())for(const block of rows){
 const lengths=block.ids.map((_,i)=>shopFace(block,i).w);
 for(const [frontage,id] of block.ids.entries()){
  if(!stockFor(id,era))continue;
  const front=shopFace(block,frontage),longest=block.ids.reduce((best,suite,i)=>suite===id&&(best===null||lengths[i]>lengths[best])?i:best,null);
  for(const [lo,hi] of front.windows){
   const point=(u,depth=0)=>front.point(lo+(hi-lo)*u,depth),[x,z]=world(point(0)),[bx,bz]=world(point(1)),[nx,nz]=world(point(0,1));
   sections.push({era,id,level,frontage,lo,hi,front,point,main:(block.signFaces?.[id]??longest)===frontage,
    length:front.w*(hi-lo),spans:Math.max(1,Math.ceil(front.w*(hi-lo)/2.5)),base:level*RISE,
    origin:new T.Vector3(x,level*RISE,z),tangent:new T.Vector3(bx-x,0,bz-z).normalize(),normal:new T.Vector3(nx-x,0,nz-z).normalize()});
  }
 }
}
const local=(section,point)=>{const delta=point.clone().sub(section.origin);return [delta.dot(section.tangent),delta.y,delta.dot(section.normal)]};
const placements=[],adFaces=[];
for(const era of ['brick','photo']){
 model.setFinish(era==='photo');root.updateMatrixWorld(true);
 for(const face of faces.filter(face=>visible(face.node))){
  const candidates=sections.filter(section=>section.era===era).filter(section=>{
   const [x,y,z]=local(section,face.center);return face.normal.dot(section.normal)>.9999&&x>-.002&&x<section.length+.002&&y>.80&&y<3.0&&z>-.76&&z<-.15;
  });
  assert.equal(candidates.length,1,era+' '+face.tile.item.name+' must belong to exactly one actual window');
  const section=candidates[0],points=face.corners.map(c=>local(section,c.point)),paneWidth=section.length/section.spans;
  const pane=Math.min(section.spans-1,Math.floor(local(section,face.center)[0]/paneWidth));
  assert(points.every(([x,y,z])=>x>(pane+.07)*paneWidth-.0001&&x<(pane+.93)*paneWidth+.0001&&y>=.82198&&y<=2.98202&&z>=-.73002&&z<=-.16998),
   era+' '+face.tile.item.name+' intersects the pane edge, plinth, fascia, glass or back wall');
  const item=face.tile.item,spec=face.tile.sourceSpec;
  if(section.id===144){
   assert(comicNames[era].includes(item.name),'Unexpected printed Comic City window cover');
  }
  const fullHeight=Math.min(paneWidth*.82/item.size[0],2.16/item.size[1],.56/(item.size[2]+.002))*item.size[1];
  if(section.id===144||(section.id===238&&(item.windowPoster||item.coverArt)&&!item.model))
   assert(Math.abs(face.height-.8*fullHeight)<1e-4,'Promotional print must occupy 80% of its previous full safe fit');
  if(section.id===380&&(item.windowPoster||item.coverArt)&&!item.model)
   assert(Math.abs(face.height-fullHeight)<1e-4,'Radio Shack posters use the full safe fit in both eras');
  if(section.id===375){
   assert(item.windowAlbum&&!item.musicPackage,'Sam Goody window must contain album art only');
   const expected=section.main?Math.min(1.1439,fullHeight):fullHeight;
   assert(Math.abs(face.width-face.height)<1e-4&&Math.abs(face.height-expected)<1e-4,'Front album covers match the side size while every side cover keeps its existing fit');
   assert(stockFor(375,era).items.includes(item.sourceItem),'Album poster must preserve its source shelf item');
  }
  if(item.windowPoster){
   assert.equal(spec.era,era,item.name+' leaks into the wrong era');assert.equal(spec.storeId,section.id,item.name+' is mounted at the wrong shop');
   assert(section.main,item.name+' must appear on the signed frontage');adFaces.push({...face,section,pane,era});
  }else assert(stockFor(section.id,era).items.includes(item.sourceItem||item),item.name+' is outside its actual store/era collection');
  placements.push({era,storeId:section.id,frontage:section.frontage,main:section.main,pane,key:face.tile.key,name:item.name,poster:!!item.windowPoster,size:[face.width,face.height]});
 }
}
for(const spec of [...windowAdSpecs,...comicWindowSpecs])assert.equal(adFaces.filter(face=>face.tile.item.id===spec.id).length,1,spec.id+' must be visible exactly once in its assigned era');
for(const era of ['brick','photo']){
 const albums=placements.filter(face=>face.era===era&&face.storeId===375),referenceNames=era==='brick'?['Thriller','Purple Rain']:['Millennium','Spice'];
 const references=albums.filter(face=>referenceNames.includes(face.name)),fronts=albums.filter(face=>face.main);
 assert.equal(references.length,2);assert.equal(fronts.length,4);
 for(const front of fronts)for(const reference of references)
  assert(front.size.every((n,i)=>Math.abs(n-reference.size[i])<1e-4),'Batched front cover geometry must match both requested side covers');
}

let adRays=0,clearStripRays=0;
const ray=new T.Raycaster();
for(const face of adFaces){
 const {section,pane}=face;model.setFinish(face.era==='photo');
 const u=(pane+.5)/section.spans,approach=[2.4,1.8,1.3].map(depth=>section.point(u,depth)).find(p=>heightAt(...p,section.base,0,face.era==='brick')===section.base);
 assert(approach,face.tile.key+' has no supported public viewing position');
 const [ex,ez]=world(approach),eye=new T.Vector3(ex,section.base+1.64,ez),region=new T.Box3().setFromPoints([eye,...face.corners.map(c=>c.point)]).expandByScalar(.28),obstacles=[];
 for(const node of meshes){
  if(!visible(node)||node.material?.transparent||!node.geometry?.attributes.position)continue;
  const g=node.geometry;if(g.boundingBox&&!g.boundingBox.clone().applyMatrix4(node.matrixWorld).intersectsBox(region))continue;
  const p=g.attributes.position,index=g.index,count=index?index.count:p.count,points=[];
  for(let offset=0;offset<count;offset+=3){
   const tri=[0,1,2].map(i=>new T.Vector3().fromBufferAttribute(p,index?index.getX(offset+i):offset+i).applyMatrix4(node.matrixWorld));
   if(new T.Box3().setFromPoints(tri).intersectsBox(region))for(const point of tri)points.push(...point.toArray());
  }
  if(points.length){const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(points,3));const mesh=new T.Mesh(g,node.material);mesh.userData.source=node;obstacles.push(mesh)}
 }
 const corners=[...face.corners].sort((a,b)=>a.uv[1]-b.uv[1]||a.uv[0]-b.uv[0]),p00=corners[0].point;
 const horizontal=corners[1].point.clone().sub(p00),vertical=corners[2].point.clone().sub(p00);
 // Keep probes off the shared triangle diagonal; exact-edge ray hits can
 // miss both triangles through floating-point roundoff after window scaling.
 for(const u of [.10,.501,.90])for(const v of [.101,.497,.899]){
  const target=p00.clone().addScaledVector(horizontal,u).addScaledVector(vertical,v),distance=eye.distanceTo(target);
  ray.set(eye,target.clone().sub(eye).normalize());ray.near=.02;ray.far=distance+.01;
  const hits=ray.intersectObjects(obstacles,false);
  assert(hits.some(hit=>hit.object.userData.source===face.node&&Math.abs(hit.distance-distance)<.006),face.tile.key+' ray misses its printed page');
  assert(!hits.some(hit=>hit.distance<distance-.006),face.tile.key+' is obstructed by actual storefront geometry');adRays++;
 }
 // These strips lie between the bounded presentation and the existing glass
 // frame, or above it. Probe the actual poster face, not a copied rectangle.
 for(const [fraction,height] of [[.045,1.64],[.955,1.64],[.5,3.08]]){
  const pu=(pane+fraction)/section.spans,[x,z]=world(section.point(pu,.25)),[tx,tz]=world(section.point(pu,-.75));
  const start=new T.Vector3(x,section.base+height,z),end=new T.Vector3(tx,section.base+height,tz);
  ray.set(start,end.clone().sub(start).normalize());ray.near=.001;ray.far=start.distanceTo(end);
  assert(!ray.intersectObjects(windowMeshes.filter(visible),false).length,face.tile.key+' fills a required clear window strip');clearStripRays++;
 }
 for(const mesh of obstacles)mesh.geometry.dispose();
}

// Load the HD image first, then its older shelf source. A late fallback must
// not paint over the newly detailed front. Check actual Canvas draw calls.
const hdSources=[...new Map(tiles.map(tile=>[tile.sourceSpec.atlas.source,tile.sourceSpec.atlas])).values()];
const fallbackSources=[...new Map(tiles.map(tile=>tile.item.toyPackage?.atlas||tile.item.coverArt?.atlas||tile.item.atlas).filter(Boolean).map(atlas=>[atlas.source,atlas])).values()];
const loaded=new Set();let sourceCompletions=0;
for(const atlas of [...hdSources,...fallbackSources]){
 if(loaded.has(atlas.source))continue;
 const matching=requests.filter(image=>image.source===atlas.source);assert.equal(matching.length,1,'Artwork source must be requested only once');
 const image=matching[0],meta=await sharp(await readFile(fileURLToPath(atlas.source))).metadata();
 assert.deepEqual([meta.width,meta.height],[atlas.width,atlas.height],'Source loader dimensions must match the real file');
 const versions=new Map(textures.map(texture=>[texture,texture.version]));
 image.width=meta.width;image.height=meta.height;image.onload();loaded.add(atlas.source);sourceCompletions++;
 for(const texture of textures){
  const affected=texture.userData.windowTiles.some(tile=>tile.sourceSpec?.atlas.source===atlas.source||
   (tile.item.toyPackage?.atlas||tile.item.coverArt?.atlas||tile.item.atlas)?.source===atlas.source);
  assert.equal(texture.version,versions.get(texture)+(affected?1:0),'Each completed source repaints an affected existing page exactly once');
 }
}
for(const tile of tiles){
 const [x,y,w,h]=tile.rect,images=tile.texture.image.images.filter(call=>call.image.isRetailImage&&
  (call.bounds[0]+call.bounds[2])/2>x&&(call.bounds[0]+call.bounds[2])/2<x+w&&(call.bounds[1]+call.bounds[3])/2>y&&(call.bounds[1]+call.bounds[3])/2<y+h);
 const last=images.at(-1);assert(last,tile.key+' has no photographed pixels');
 assert.equal(last.image.source,tile.sourceSpec.atlas.source,tile.key+' late fallback overwrote its HD front');
 assert.deepEqual(last.source,tile.sourceSpec.rect,tile.key+' drew the wrong original-source crop');
 assert(last.bounds[0]>=x-.01&&last.bounds[1]>=y-.01&&last.bounds[2]<=x+w+.01&&last.bounds[3]<=y+h+.01,'Photographed pixels escape the allocated tile');
}
const snapshot=()=>{
 const sets={nodes:new Set(),geometries:new Set(),materials:new Set(),textures:new Set(),canvases:new Set()};
 root.traverse(node=>{if(node.material?.map?.userData.windowArtwork){sets.nodes.add(node);sets.geometries.add(node.geometry);sets.materials.add(node.material);sets.textures.add(node.material.map);sets.canvases.add(node.material.map.image)}});return sets;
};
model.setFinish(false);model.setFinish(true);const resources=snapshot(),requestCount=requests.length,versions=textures.map(texture=>texture.version);
for(let i=0;i<12;i++){
 model.setFinish(Boolean(i%2));const current=snapshot();
 for(const key of Object.keys(resources)){assert.equal(current[key].size,resources[key].size);for(const value of resources[key])assert(current[key].has(value),'Era switching replaced a window resource')}
}
assert.equal(requests.length,requestCount,'Era changes requested more images');assert.deepEqual(textures.map(texture=>texture.version),versions,'Era changes repainted static pages');
assert.deepEqual(allStockItems,catalogue);assert.equal(JSON.stringify(allStockItems),catalogueData,'Building window artwork mutated the shelf catalogue');
const after=await sourceHashes();assert.deepEqual(after,before,'Production modules changed during verification; rerun after edits settle');
const report={status:'passed',sourceDigest:hash(JSON.stringify(before)),sourceHashes:before,catalogueItems:catalogue.length,
 cooleyhighharmony:{year:boyz[0].year,format:boyz[0].format,coverId:boyz[0].coverArt.id},
 windowFaces:faces.length,visibleEraFaces:placements.length,windowTiles:tiles.length,windowPages:textures.map(texture=>[texture.image.width,texture.image.height]),
 windowGpuRgbaBytes:textures.reduce((sum,texture)=>sum+texture.image.width*texture.image.height*4,0),
 sourceImages:[...sourceFiles.values()],sourceRgbaBytes:[...sourceFiles.values()].reduce((sum,file)=>sum+file.width*file.height*4,0),
 advertisements:adFaces.filter(face=>windowAdSpecs.includes(face.tile.sourceSpec)).length,
 comicWindowFeatures:adFaces.filter(face=>comicWindowSpecs.includes(face.tile.sourceSpec)).length,
 comicSelections:comicNames,adRays,clearStripRays,sourceCompletions,eraFlips:12,placements,tiles:tileReport,
 limits:'Production mesh/UV, source provenance and Canvas command checks. Native visual review is separate; this does not measure browser GPU frame rate.'};
if(process.argv[2]){const output=path.resolve(process.argv[2]);await mkdir(path.dirname(output),{recursive:true});await writeFile(output,JSON.stringify(report,null,2)+'\n')}
console.log(JSON.stringify({...report,sourceHashes:undefined,placements:undefined,tiles:undefined},null,2));
