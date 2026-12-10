// Compare this exact workload against an optional frozen DIST directory.
// Canvas drawing is stubbed. Geometry bytes are exact; process memory/time
// are isolated Node observations, not Safari/GPU allocation measurements.
import assert from 'node:assert/strict';
import {createHash} from 'node:crypto';
import {existsSync,readFileSync} from 'node:fs';
import {resolve} from 'node:path';
import {fileURLToPath,pathToFileURL} from 'node:url';
const dist=resolve(process.argv[2]||fileURLToPath(new URL('../dist',import.meta.url)));
const mod=name=>import(pathToFileURL(resolve(dist,name)).href),hash=()=>createHash('sha256');
const T=await mod('vendor/three.module.min.js');
const sourceFiles=['architecture.mjs','film-kit.mjs','geometry-index.mjs','geometry-buffers.mjs','shop-signs.mjs','world-damage.mjs','retrowave-environment.mjs'];
const sourceSnapshot=()=>Object.fromEntries(sourceFiles.filter(name=>existsSync(resolve(dist,name))).map(name=>[name,hash().update(readFileSync(resolve(dist,name))).digest('hex')]));
const sourceHashes=sourceSnapshot();
const noop=()=>{},gradient=()=>({addColorStop:noop});
globalThis.document={createElement(tag){
 if(tag!=='canvas')return {children:[],append:noop,replaceChildren:noop,setAttribute:noop,addEventListener:noop};
 const canvas={width:2,height:2},state={canvas,createLinearGradient:gradient,createRadialGradient:gradient,
  measureText:s=>({width:String(s).length*16,actualBoundingBoxAscent:73,actualBoundingBoxDescent:0}),
  createImageData:(w,h)=>({data:new Uint8ClampedArray(w*h*4),width:w,height:h})};
 canvas.getContext=()=>new Proxy(state,{get:(target,key)=>key in target?target[key]:noop});return canvas;
},createElementNS:()=>({addEventListener:noop,removeEventListener:noop})};

let syntheticCases=0;
if(existsSync(resolve(dist,'geometry-buffers.mjs'))){
 const {Float32Builder,consumeFloat32}=await mod('geometry-buffers.mjs');
 const data=Array.from({length:90000},(_,i)=>i%17===0?-0:Math.sin(i)*1e6),builder=new Float32Builder();
 for(let i=0;i<data.length;i+=3)builder.push(data[i],data[i+1],data[i+2]);
 assert.deepEqual(Float32Array.from(builder),new Float32Array(data),'Iteration preserves final Float32 precision');
 const drained=consumeFloat32(builder);assert.deepEqual(drained,new Float32Array(data));
 assert.equal(builder.length,0);assert.equal(builder.chunks.length,0);assert.equal(builder.tail,null,'Draining releases all source chunk references');
 builder.push();assert.equal(builder.length,0);builder.push(1,2,3,4);assert.deepEqual(builder.drain(),new Float32Array([1,2,3,4]));syntheticCases++;
}
if(existsSync(resolve(dist,'geometry-index.mjs'))){
 const {indexExactGeometry}=await mod('geometry-index.mjs');
 const seam=new T.BufferGeometry(),seamPosition=new Float32Array(192*3),seamNormal=new Float32Array(192*3),seamUv=new Float32Array(192*2);
 for(let i=0;i<192;i++){seamNormal[i*3]=i%2?0:-0;seamUv[i*2]=Math.floor(i/2)%2}
 seam.setAttribute('position',new T.BufferAttribute(seamPosition,3));seam.setAttribute('normal',new T.BufferAttribute(seamNormal,3));seam.setAttribute('uv',new T.BufferAttribute(seamUv,2));
 indexExactGeometry(seam);assert.equal(seam.attributes.position.count,4,'Coincident vertices retain UV and signed-zero normal seams');
 for(let i=0;i<192;i++){const k=seam.index.getX(i);assert(Object.is(seam.attributes.normal.getX(k),i%2?0:-0));assert.equal(seam.attributes.uv.getX(k),Math.floor(i/2)%2)}syntheticCases++;
 for(const unique of [48,100,1000,70000]){
  const g=new T.BufferGeometry(),count=unique*2;
  // Include a nonzero byte offset and sign-bit differences. The normal/UV
  // seams must prevent welding merely coincident positions.
  const p=new Float32Array(new ArrayBuffer((count*3+4)*4),16,count*3),uv=new Float32Array(count*2),n=new Float32Array(count*3),color=new Float32Array(count*3);
  for(let i=0;i<count;i++){const k=i%unique;p.set([k,k%7,-(k%11)],i*3);uv.set([k%3,k%13],i*2);n.set([k%2?0:-0,1,k%5],i*3);color.set([k%17/17,k%19/19,k%23/23],i*3)}
  for(const [name,array,size] of [['position',p,3],['normal',n,3],['uv',uv,2],['color',color,3]])g.setAttribute(name,new T.BufferAttribute(array,size));
  const originals=Object.fromEntries(Object.entries(g.attributes).map(([name,a])=>[name,new Uint32Array(a.array.buffer,a.array.byteOffset,a.array.length).slice()]));
  const result=indexExactGeometry(g);assert(result.indexed);assert(result.afterBytes<result.beforeBytes);
  for(const [name,a] of Object.entries(g.attributes)){
   const words=new Uint32Array(a.array.buffer,a.array.byteOffset,a.array.length);
   for(let i=0;i<count;i++)for(let c=0;c<a.itemSize;c++)assert.equal(words[g.index.getX(i)*a.itemSize+c],originals[name][i*a.itemSize+c]);
  }
  assert.equal(g.index.array.BYTES_PER_ELEMENT,unique<=65535?2:4);
  assert.equal(indexExactGeometry(g).indexed,false,'Already indexed geometry is retained');syntheticCases++;
 }
 const uniqueGeometry=new T.BufferGeometry();uniqueGeometry.setAttribute('position',new T.BufferAttribute(Float32Array.from({length:600},(_,i)=>i),3));
 const before=uniqueGeometry.attributes.position.array.slice();assert.equal(indexExactGeometry(uniqueGeometry).indexed,false);
 assert.deepEqual(uniqueGeometry.attributes.position.array,before,'Non-beneficial indexing retains original arrays');syntheticCases++;
}

const [{buildMall},{createMotorcars},{createExecutiveLift},{worldDamage},{createRetrowaveEnvironment}]=await Promise.all([mod('architecture.mjs'),mod('motorcars.mjs'),mod('valley-executive.mjs'),mod('world-damage.mjs'),mod('retrowave-environment.mjs')]);
globalThis.gc?.();const beforeMemory=process.memoryUsage(),start=performance.now();
const scene=new T.Scene(),neighborhood=new T.Group();scene.matrixAutoUpdate=false;neighborhood.matrixAutoUpdate=false;scene.add(neighborhood);
const model=buildMall(neighborhood);createMotorcars(scene);createExecutiveLift(neighborhood);
model.setFinish(false);model.setModern(false);model.setChristmas(false);model.setSnow(false);model.setHayvenhurstRevealed(false);scene.updateMatrixWorld(true);
const buildMilliseconds=performance.now()-start,peakBuildRssBytes=process.resourceUsage().maxRSS*1024;
globalThis.gc?.();const afterMemory=process.memoryUsage();

function expandedAttribute(digest,attribute,index){
 const array=attribute.array,raw=new Uint8Array(array.buffer,array.byteOffset,array.byteLength);
 digest.update(JSON.stringify([attribute.itemSize,attribute.normalized,array.constructor.name]));
 if(!index){digest.update(raw);return}
 const bytes=attribute.itemSize*array.BYTES_PER_ELEMENT,stride=4096,chunk=new Uint8Array(stride*bytes);
 for(let start=0;start<index.count;start+=stride){
  const count=Math.min(stride,index.count-start);
  for(let k=0;k<count;k++){const from=index.getX(start+k)*bytes;chunk.set(raw.subarray(from,from+bytes),k*bytes)}
  digest.update(chunk.subarray(0,count*bytes));
 }
}
function snapshot(label){
 scene.updateMatrixWorld(true);const geometryHash=hash(),appearanceHash=hash(),transformHash=hash(),buffers=new Set();
 let nodes=0,meshes=0,lineObjects=0,triangles=0,uniqueGeometryBytes=0,indexedMeshes=0;
 scene.traverse(node=>{
  nodes++;transformHash.update(JSON.stringify([node.type,node.name,node.visible,node.matrixWorld.elements]));
  if(!node.isMesh&&!node.isLine)return;if(node.isMesh)meshes++;else lineObjects++;
  const g=node.geometry,index=g.index;if(index)indexedMeshes++;
  if(node.isMesh)triangles+=(index?.count??g.attributes.position.count)/3*(node.isInstancedMesh?node.count:1);
  for(const [name,attribute] of Object.entries(g.attributes)){
   geometryHash.update(name);expandedAttribute(geometryHash,attribute,index);
  }
  for(const attribute of [node.instanceMatrix,node.instanceColor].filter(Boolean))geometryHash.update(new Uint8Array(attribute.array.buffer,attribute.array.byteOffset,attribute.array.byteLength));
  for(const attribute of [...Object.values(g.attributes),index,node.instanceMatrix,node.instanceColor].filter(Boolean))if(!buffers.has(attribute.array.buffer)){buffers.add(attribute.array.buffer);uniqueGeometryBytes+=attribute.array.buffer.byteLength}
  for(const m of [].concat(node.material))appearanceHash.update(JSON.stringify({type:m.type,name:m.name,color:m.color?.toArray(),emissive:m.emissive?.toArray(),roughness:m.roughness,metalness:m.metalness,opacity:m.opacity,transparent:m.transparent,side:m.side,depthWrite:m.depthWrite,map:m.map?.name,cast:node.castShadow,receive:node.receiveShadow}));
 });
 return {label,nodes,meshes,lineObjects,triangles,uniqueGeometryBytes,indexedMeshes,expandedGeometrySha256:geometryHash.digest('hex'),appearanceSha256:appearanceHash.digest('hex'),transformsSha256:transformHash.digest('hex'),damageMaskSha256:hash().update(worldDamage.texture.image.data).digest('hex')};
}
const phases=[snapshot('1980s')];model.setFinish(true);phases.push(snapshot('1990s'));
model.setChristmas(true);model.setSnow(true);phases.push(snapshot('1990s Christmas'));
model.setChristmas(false);model.setSnow(false);model.setModern(true);phases.push(snapshot('2000s'));
model.setChristmas(true);model.setSnow(true);model.setHayvenhurstRevealed(true);phases.push(snapshot('2000s Christmas and reveal'));
worldDamage.setEra('modern');worldDamage.bindScene(neighborhood);
worldDamage.carveSegment({x:280,z:310,y:0,yaw:0},{x:280,z:318,y:0,yaw:0},{halfLength:6.55,halfWidth:1.65,height:3.9});
assert(worldDamage.stats.activeCells>0);phases.push(snapshot('world damage'));
const retro=createRetrowaveEnvironment(scene);retro.setEnabled(true);phases.push(snapshot('Retrowave'));
retro.setEnabled(false);model.setChristmas(false);model.setSnow(false);model.setModern(false);model.setFinish(false);
model.setFinish(true);model.setModern(true);model.setChristmas(true);model.setSnow(true);worldDamage.bindScene(neighborhood);retro.setEnabled(true);
phases.push(snapshot('repeated eras and Retrowave'));
for(const key of ['nodes','meshes','lineObjects','triangles','uniqueGeometryBytes','expandedGeometrySha256','appearanceSha256','transformsSha256','damageMaskSha256'])assert.equal(phases.at(-1)[key],phases.at(-2)[key],'Repeated era/Retrowave transition retains '+key);
assert.deepEqual(sourceSnapshot(),sourceHashes,'The audited source stayed frozen');
console.log(JSON.stringify({status:'PASS',sourceHashes,syntheticCases,buildMilliseconds,peakBuildRssBytes,beforeMemory,afterMemory,phases,
 limitations:['Canvas drawing is stubbed, so these process metrics exclude real Canvas backing stores and GPU allocations.','Every expanded triangle attribute is hashed in original triangle order, including UV/normal/color seams and bit patterns.','Timing and peak RSS are isolated Node samples, not measured Safari performance.']},null,2));
