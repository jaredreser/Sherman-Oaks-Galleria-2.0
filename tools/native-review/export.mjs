#!/usr/bin/env node
// Export the actual production scene, Canvas artwork, and sky/light state for
// offline GLES review. This does not modify the game or imitate its geometry.
// Usage: node tools/native-review/export.mjs OUTPUTDIR [photo|brick|modern|wilderness] [DIST] [ordinary|retrowave|xmas] [locked|revealed] [CINEMA_SLIDE_INDEX] [all|starters]
import {createRequire} from 'node:module';
import {createHash} from 'node:crypto';
import {readdirSync,readFileSync,writeFileSync,mkdirSync,existsSync,openSync,writeSync,closeSync} from 'node:fs';
import {resolve,relative,dirname,isAbsolute,sep} from 'node:path';
import {fileURLToPath,pathToFileURL} from 'node:url';
import {endianness} from 'node:os';

const [outputArg,era='photo',distArg,environment='ordinary',hayvenhurstState='locked',cinemaSlideArg='0',vehicleCollection='all']=process.argv.slice(2);
const cinemaSlideIndex=Number(cinemaSlideArg);
if(!outputArg||!['photo','brick','modern','wilderness'].includes(era)||!['ordinary','retrowave','xmas'].includes(environment)||!['locked','revealed'].includes(hayvenhurstState)||!['all','starters'].includes(vehicleCollection)||!Number.isInteger(cinemaSlideIndex)||cinemaSlideIndex<0||!['brick','photo'].includes(era)&&cinemaSlideIndex!==0||era==='wilderness'&&(environment!=='ordinary'||hayvenhurstState!=='locked')){
 console.error('Usage: node tools/native-review/export.mjs OUTPUTDIR [photo|brick|modern|wilderness] [DIST] [ordinary|retrowave|xmas] [locked|revealed] [CINEMA_SLIDE_INDEX] [all|starters]. Wilderness uses ordinary/locked; slide selection is for classic eras only.');
 process.exit(2);
}
const output=resolve(outputArg),dist=resolve(distArg||fileURLToPath(new URL('../../dist',import.meta.url)));
if(output===dist||output.startsWith(dist+sep))throw new Error('The review export must be outside the production dist directory');
if(endianness()!=='LE')throw new Error('The native review exporter requires a little-endian host');
const hash=data=>createHash('sha256').update(data).digest('hex');
const slash=path=>path.split(sep).join('/');
const log=(phase,extra={})=>console.log(JSON.stringify({phase,era,...extra}));
function sourceSnapshot(){
 const entries=[];
 function walk(directory){
  for(const entry of readdirSync(directory,{withFileTypes:true}).sort((a,b)=>a.name.localeCompare(b.name))){
   const path=resolve(directory,entry.name);
   if(entry.isDirectory())walk(path);
   else if(entry.isFile()&&/\.(?:mjs|js)$/.test(entry.name))entries.push([slash(relative(dist,path)),hash(readFileSync(path))]);
  }
 }
 walk(dist);return Object.fromEntries(entries);
}
const modules=sourceSnapshot(),assets={},outputs={};
const moduleDigest=hash(JSON.stringify(modules));
const runtimeModules=process.env.CODEX_PRIMARY_RUNTIME_NODE_MODULES||'/opt/codex/runtimes/codex-primary-runtime/dependencies/node/node_modules';
const require=createRequire(resolve(runtimeModules,'native-review-loader.cjs'));
const {createCanvas,loadImage,Image:NativeImage,ImageData,Path2D,GlobalFonts}=require('@napi-rs/canvas');
const fonts={};
for(const [family,base] of [['Arial','LiberationSans'],['Georgia','LiberationSerif']]){
 for(const style of ['Regular','Bold','Italic','BoldItalic']){
  const path='/usr/share/fonts/truetype/liberation/'+base+'-'+style+'.ttf';
  if(!existsSync(path))throw new Error('Required review font is unavailable: '+path);
  if(!GlobalFonts.registerFromPath(path,family))throw new Error('Could not register review font: '+path);
  fonts[path]=hash(readFileSync(path));
 }
}
// Use the same bundled display faces that the browser loads for storefronts.
// Include their bytes in the source guard so changing a font invalidates a capture.
for(const [family,file] of [['Court Block','court-block.woff'],['Court Script','court-script.woff'],['Court Geometric','court-geometric.woff']]){
 const path=resolve(dist,'vendor/shop-type',file);
 if(!GlobalFonts.registerFromPath(path,family))throw new Error('Could not register production font: '+path);
 const digest=hash(readFileSync(path));fonts[path]=digest;assets[slash(relative(dist,path))]=digest;
}

const pendingLoads=[];
function track(promise){pendingLoads.push(promise);promise.catch(()=>{});return promise;}
function imageInput(value){
 if(Buffer.isBuffer(value)||ArrayBuffer.isView(value)||value instanceof ArrayBuffer)return value;
 const text=String(value);
 if(text.startsWith('data:'))return text;
 if(/^https?:/.test(text))throw new Error('Native reviews require a local frozen artwork file: '+text);
 const path=text.startsWith('file:')?fileURLToPath(new URL(text)):resolve(dist,text);
 const name=slash(relative(dist,path));
 if(name.startsWith('../')||isAbsolute(name))throw new Error('Artwork must be inside the production dist directory: '+text);
 const data=readFileSync(path),digest=hash(data);
 if(assets[name]&&assets[name]!==digest)throw new Error('Artwork changed while building: '+name);
 assets[name]=digest;return data;
}
// St Cyril draws into a CanvasTexture in an Image.onload callback. Preserve a
// real native Image instance so drawImage receives its actual decoded pixels.
class TrackedImage extends NativeImage{
 set src(value){
  const onload=this.onload,onerror=this.onerror;
  let complete,fail;
  track(new Promise((resolve,reject)=>{complete=resolve;fail=reject}));
  this.onload=(...args)=>{try{onload?.apply(this,args);complete()}catch(error){fail(error)}};
  this.onerror=(...args)=>{
   const error=args[0] instanceof Error?args[0]:new Error('Could not decode a production image');
   try{onerror?.apply(this,args)}finally{fail(error)}
  };
  try{super.src=imageInput(value)}catch(error){fail(error)}
 }
 get src(){return super.src}
}
function makeElement(tag){
 if(tag==='canvas')return createCanvas(1,1);
 if(tag==='img'||tag==='image')return new TrackedImage();
 throw new Error('Unsupported DOM element requested by scene construction: '+tag);
}
globalThis.Image=TrackedImage;globalThis.ImageData=ImageData;globalThis.Path2D=Path2D;
globalThis.document={createElement:makeElement,createElementNS:(_,tag)=>makeElement(tag),addEventListener(){},removeEventListener(){},visibilityState:'visible'};
globalThis.window={dispatchEvent(){return true},addEventListener(){},removeEventListener(){}};
const mod=name=>import(pathToFileURL(resolve(dist,name)).href);
const T=await mod('vendor/three.module.min.js');
T.TextureLoader.prototype.load=function(source,onLoad,onProgress,onError){
 const texture=new T.Texture();
 const url=(this.path||'')+source;
 this.manager?.itemStart(url);
 track((async()=>{
  try{
   const image=await loadImage(imageInput(url));
   const canvas=createCanvas(image.width,image.height);
   canvas.getContext('2d').drawImage(image,0,0);
   texture.image=canvas;texture.needsUpdate=true;
   onLoad?.(texture);this.manager?.itemEnd(url);return texture;
  }catch(error){
   try{onError?.(error)}finally{this.manager?.itemError(url);this.manager?.itemEnd(url)}
   throw error;
  }
 })());
 return texture;
};
async function settleImages(){
 let done=0;
 while(done<pendingLoads.length){
  const current=pendingLoads.slice(done);done=pendingLoads.length;
  const results=await Promise.allSettled(current);
  const errors=results.filter(r=>r.status==='rejected').map(r=>r.reason);
  if(errors.length)throw new AggregateError(errors,'Production artwork failed to load');
 }
}

log('build',{distRoot:dist,sourceModules:Object.keys(modules).length});
const [{createMotorcars},{createMallLighting}]=await Promise.all([mod('motorcars.mjs'),mod('mall-lighting.mjs')]);
const root=new T.Scene();root.name='Production Galleria world';
// Like the live controller, mount the historic park outside era-specific worlds.
if(existsSync(resolve(dist,'los-encinos.mjs')))(await mod('los-encinos.mjs')).createLosEncinosPark(root);
if(existsSync(resolve(dist,'encino-oak.mjs')))(await mod('encino-oak.mjs')).createEncinoOak(root).setEra(era);
let capturedHayvenhurstState='not-applicable',capturedCinemaSlide=null;
if(era==='wilderness'){
 const {createWilderness}=await mod('wilderness.mjs');
 createWilderness(root).setVisible(true);
}else{
 const {buildMall}=await mod('architecture.mjs'),model=buildMall(root);
 const hasHayvenhurstReveal=typeof model.setHayvenhurstRevealed==='function';
 if(hasHayvenhurstReveal)model.setHayvenhurstRevealed(hayvenhurstState==='revealed');
 else if(hayvenhurstState==='revealed')throw new Error('This production source does not expose the Hayvenhurst reveal state');
 capturedHayvenhurstState=hasHayvenhurstReveal?hayvenhurstState:'legacy-visible';
 model.setFinish(era!=='brick');model.setModern(era==='modern');
 // The live visit controller selects the era's feature independently of the
 // mall finish. Capture that same choice before the poster artwork settles.
 if((era==='brick'||era==='photo')&&typeof model.setCinemaProgram==='function'){
  const {cinemaPrograms}=await mod('cinema-programs.mjs'),program=cinemaPrograms[era];
  model.setCinemaProgram(program,program.films[0]);
 }
 // The browser supplies this image to the same production projection painter.
 // Capture a selected slideshow frame without replacing any screen geometry.
 if((era==='brick'||era==='photo')&&typeof model.showProjection==='function'){
  let slide={id:'galleria-title',title:'Back to the Sherman Oaks Galleria',source:resolve(dist,'photo-views/galleria-title.webp')};
  if(cinemaSlideIndex){
   const {cinemaSlides}=await mod('cinema-slides-data.mjs');
   if(cinemaSlideIndex>cinemaSlides.length)throw new Error('Cinema slide index exceeds the supplied sequence');
   slide=cinemaSlides[cinemaSlideIndex-1];
  }
  const image=await loadImage(imageInput(slide.source));model.showProjection(image);
  capturedCinemaSlide={index:cinemaSlideIndex,id:slide.id,title:slide.title,width:image.width,height:image.height};
 }
 model.setChristmas(environment==='xmas');model.setSnow(environment==='xmas');model.setFreewayVisible(true);
}
const motors=createMotorcars(root);motors.setEra(era);
let capturedVehicleAvailability=null;
if(vehicleCollection==='starters'){
 const [{fleetHomes},{vehicleHomeId},{isRewardVehicle}]=await Promise.all([mod('driving.mjs'),mod('vehicle-curb-plan.mjs'),mod('vehicle-unlocks.mjs')]);
 const available=fleetHomes.map(home=>!isRewardVehicle(vehicleHomeId(home)));
 available.forEach((value,slot)=>motors.setAvailable(slot,value));
 capturedVehicleAvailability={available:available.filter(Boolean).length,locked:available.filter(value=>!value).length,total:fleetHomes.length};
}
if(era==='wilderness'){
 const [{wildernessCarHome},{fleetHomes}]=await Promise.all([mod('wilderness-plan.mjs'),mod('driving.mjs')]);
 const slot=fleetHomes.findIndex(home=>home.profile==='DeLorean');
 if(slot<0)throw new Error('Wilderness capture requires the production DeLorean');
 motors.setWilderness(true);motors.setPlayer(...wildernessCarHome.p,wildernessCarHome.y??0,wildernessCarHome.yaw,0,slot);
}
let retrowaveShader=null;
if(environment==='retrowave'){
 const {createRetrowaveEnvironment,retrowaveGroundGLSL}=await mod('retrowave-environment.mjs');
 createRetrowaveEnvironment(root).setEnabled(true);retrowaveShader=retrowaveGroundGLSL;
}
await settleImages();root.updateMatrixWorld(true);
log('artwork-ready',{loads:pendingLoads.length,assets:Object.keys(assets).length});
mkdirSync(output,{recursive:true});mkdirSync(resolve(output,'textures'),{recursive:true});

// Group only compatible draw calls, retaining ancestor and material names for
// geometric masks. Draw references are small; vertices are streamed in typed
// chunks one batch at a time instead of accumulated as boxed JS numbers.
const batches=new Map(),skippedShaders=[],counts={meshes:0,instances:0,lineObjects:0,draws:0};
function namesFor(object,material){
 const names=[material.name||material.type];
 for(let parent=object;parent;parent=parent.parent)if(parent.name)names.push(parent.name);
 return names;
}
function addDraw(object,material,start,count,matrix,instanceColor,primitive){
 if(!material||material.visible===false||count<=0)return;
 if(material.isShaderMaterial){
  skippedShaders.push({name:namesFor(object,material).join(' | '),vertices:count});return;
 }
 const key=material.uuid+':'+primitive+':'+instanceColor.join(',');
 let batch=batches.get(key);
 if(!batch){batch={material,instanceColor,primitive,names:new Set(),draws:[],count:0};batches.set(key,batch)}
 for(const name of namesFor(object,material))batch.names.add(name);
 batch.draws.push({geometry:object.geometry,start,count,matrix,normalMatrix:new T.Matrix3().getNormalMatrix(matrix),reverse:matrix.determinant()<0});
 batch.count+=count;counts.draws++;
}
root.traverseVisible(object=>{
 if(!object.isMesh&&!object.isLine)return;
 if(object.isLine&&!object.isLineSegments)throw new Error('Unsupported connected line object: '+object.name);
 if(object.isSkinnedMesh)throw new Error('Skinned scene geometry needs evaluated deformation: '+object.name);
 const geometry=object.geometry,position=geometry?.getAttribute('position');
 if(!position)return;
 const primitive=object.isLineSegments?'lines':'triangles',width=primitive==='lines'?2:3;
 if(primitive==='lines')counts.lineObjects++;else counts.meshes++;
 const available=geometry.index?.count??position.count;
 const start=Math.max(0,geometry.drawRange.start),end=Math.min(available,start+geometry.drawRange.count);
 const groups=Array.isArray(object.material)?geometry.groups:[{start:0,count:available,materialIndex:0}];
 const instances=object.isInstancedMesh?object.count:1;
 if(object.isInstancedMesh)counts.instances+=instances;
 for(let instance=0;instance<instances;instance++){
  const matrix=object.matrixWorld.clone(),color=[1,1,1];
  if(object.isInstancedMesh){
   const local=new T.Matrix4();object.getMatrixAt(instance,local);matrix.multiply(local);
   if(object.instanceColor){const paint=new T.Color();object.getColorAt(instance,paint);paint.toArray(color)}
  }
  for(const group of groups){
   const first=Math.max(start,group.start),last=Math.min(end,group.start+group.count);
   const count=Math.max(0,Math.floor((last-first)/width)*width);
   const material=Array.isArray(object.material)?object.material[group.materialIndex]:object.material;
   addDraw(object,material,first,count,matrix,color,primitive);
  }
 }
});
if(skippedShaders.length)throw new Error('Unexpected production shader geometry outside the separately captured sky: '+JSON.stringify(skippedShaders));

const textureFiles=new WeakMap(),textureDescriptions=new Map(),pngFiles=new Map();
function textureDescription(texture){
 if(!texture)return null;
 if(textureDescriptions.has(texture.uuid))return textureDescriptions.get(texture.uuid);
 const image=texture.image;
 if(!image||!image.width||!image.height)throw new Error('Texture has no decoded image: '+(texture.name||texture.uuid));
 let file=textureFiles.get(image);
 if(!file){
  let canvas=image;
  if(typeof canvas.toBuffer!=='function'){
   canvas=createCanvas(image.width,image.height);
   const context=canvas.getContext('2d');
   if(image.data){
    if(texture.type!==T.UnsignedByteType||image.data.length!==image.width*image.height*4)throw new Error('Unsupported non-RGBA8 DataTexture: '+texture.name);
    context.putImageData(new ImageData(new Uint8ClampedArray(image.data),image.width,image.height),0,0);
   }else context.drawImage(image,0,0);
  }
  const png=canvas.toBuffer('image/png'),digest=hash(png);
  file=pngFiles.get(digest);
  if(!file){file='textures/'+digest+'.png';writeFileSync(resolve(output,file),png);outputs[file]=digest;pngFiles.set(digest,file)}
  textureFiles.set(image,file);
 }
 const wrap=value=>value===T.RepeatWrapping?true:value===T.MirroredRepeatWrapping?T.MirroredRepeatWrapping:false;
 const description={file,repeat:texture.repeat.toArray(),offset:texture.offset.toArray(),wrap:[wrap(texture.wrapS),wrap(texture.wrapT)],flipY:texture.flipY!==false,colorSpace:texture.colorSpace||'',name:texture.name||'',rotationBaked:!!texture.rotation};
 textureDescriptions.set(texture.uuid,description);return description;
}
function materialRecord(batch,first){
 const m=batch.material;
 const color=(m.color?.toArray()||[1,1,1]).map((value,i)=>value*batch.instanceColor[i]);
 const emissive=(m.emissive?.toArray()||[0,0,0]).map(value=>value*(m.emissiveIntensity??1));
 const tex=textureDescription(m.map);
 const emissiveTex=textureDescription(m.emissiveMap);
 return {name:[...batch.names].join(' | '),materialName:m.name||m.type,first,count:batch.count,color,emissive,alpha:m.opacity??1,cut:m.alphaTest||0,side:m.side??T.FrontSide,basic:!!(m.isMeshBasicMaterial||m.isLineBasicMaterial),transparent:!!m.transparent,fog:m.fog!==false,primitive:batch.primitive,tex,emissiveMap:!!m.emissiveMap,emmapped:!!m.emissiveMap,emissiveTex,depthWrite:m.depthWrite!==false,depthTest:m.depthTest!==false,toneMapped:m.toneMapped!==false,polygonOffset:!!m.polygonOffset,polygonOffsetFactor:m.polygonOffsetFactor||0,polygonOffsetUnits:m.polygonOffsetUnits||0,...(m.userData?.retrowaveGround?{retrowaveGround:true,retrowaveGroundMaxHeight:m.userData.retrowaveGroundMaxHeight}:{})};
}

const STRIDE=12,CHUNK_VERTICES=8190;
const chunk=new Float32Array(CHUNK_VERTICES*STRIDE),geometryHash=createHash('sha256');
const sceneFile=resolve(output,'scene.bin'),fd=openSync(sceneFile,'w');
let cursor=0,total=0;
const records=[],minimum=[Infinity,Infinity,Infinity],maximum=[-Infinity,-Infinity,-Infinity];
function flush(){
 if(!cursor)return;
 const bytes=Buffer.from(chunk.buffer,0,cursor*4);
 let written=0;while(written<bytes.length)written+=writeSync(fd,bytes,written,bytes.length-written);
 geometryHash.update(bytes);cursor=0;
}
function emit(position,normal,u,v,color){
 if(cursor+STRIDE>chunk.length)flush();
 for(let i=0;i<3;i++){
  const value=position.getComponent(i);
  if(!Number.isFinite(value))throw new Error('A nonfinite production vertex was encountered');
  minimum[i]=Math.min(minimum[i],value);maximum[i]=Math.max(maximum[i],value);chunk[cursor++]=value;
 }
 chunk[cursor++]=normal.x;chunk[cursor++]=normal.y;chunk[cursor++]=normal.z;
 chunk[cursor++]=u;chunk[cursor++]=v;
 for(let i=0;i<4;i++)chunk[cursor++]=color[i];
 total++;
}
const p=new T.Vector3(),n=new T.Vector3(),a=new T.Vector3(),b=new T.Vector3(),c=new T.Vector3(),edge=new T.Vector3(),face=new T.Vector3();
try{
 for(const batch of batches.values()){
  const material=batch.material,record=materialRecord(batch,total);records.push(record);
  const map=material.map,uvMatrix=map?.matrix;
  if(map?.matrixAutoUpdate)map.updateMatrix();
  // The renderer applies repeat and offset itself. Bake the remaining actual
  // UV matrix (including the modern tile rotation) without changing those.
  const bake=!!map&&(!!map.rotation||!map.matrixAutoUpdate);
  for(const draw of batch.draws){
   const g=draw.geometry,positions=g.getAttribute('position'),normals=g.getAttribute('normal');
   const uv=g.getAttribute('uv'),paint=material.vertexColors?g.getAttribute('color'):null,index=g.index;
   const width=batch.primitive==='lines'?2:3;
   const id=offset=>index?index.getX(offset):offset;
   for(let first=draw.start;first<draw.start+draw.count;first+=width){
    const ids=width===3?[id(first),id(first+(draw.reverse?2:1)),id(first+(draw.reverse?1:2))]:[id(first),id(first+1)];
    const flat=width===3&&(material.flatShading||!normals);
    if(flat){
     a.fromBufferAttribute(positions,ids[0]);b.fromBufferAttribute(positions,ids[1]);c.fromBufferAttribute(positions,ids[2]);
     face.subVectors(c,b).cross(edge.subVectors(a,b));
     if(draw.reverse)face.negate();
     face.applyMatrix3(draw.normalMatrix).normalize();
    }
    for(const vertex of ids){
     p.fromBufferAttribute(positions,vertex).applyMatrix4(draw.matrix);
     if(flat)n.copy(face);else if(normals)n.fromBufferAttribute(normals,vertex).applyMatrix3(draw.normalMatrix).normalize();else n.set(0,1,0);
     let u=uv?.getX(vertex)||0,v=uv?.getY(vertex)||0;
     if(bake){
      const e=uvMatrix.elements,x=e[0]*u+e[3]*v+e[6],y=e[1]*u+e[4]*v+e[7];
      u=map.repeat.x?(x-map.offset.x)/map.repeat.x:0;
      v=map.repeat.y?(y-map.offset.y)/map.repeat.y:0;
     }
     const color=paint?[paint.getX(vertex),paint.getY(vertex),paint.getZ(vertex),paint.itemSize===4?paint.getW(vertex):1]:[1,1,1,1];
     emit(p,n,u,v,color);
    }
   }
  }
 }
 flush();
}finally{closeSync(fd)}
outputs['scene.bin']=geometryHash.digest('hex');
const triangles=records.filter(r=>r.primitive==='triangles').reduce((n,r)=>n+r.count/3,0);
const lineSegments=records.filter(r=>r.primitive==='lines').reduce((n,r)=>n+r.count/2,0);
function saveJson(file,value){const data=JSON.stringify(value,null,2)+'\n';writeFileSync(resolve(output,file),data);outputs[file]=hash(data)}
saveJson('scene.json',{stride:STRIDE,era,environment,hayvenhurstState:capturedHayvenhurstState,cinemaSlide:capturedCinemaSlide,retrowaveShader,units:'metres',records,bounds:[minimum,maximum],vertices:total,triangles,lineSegments,sourceModuleDigest:moduleDigest});
log('geometry-ready',{records:records.length,vertices:total,triangles,lineSegments,textures:pngFiles.size,...counts});

const lightScene=new T.Scene(),renderer={shadowMap:{needsUpdate:false},toneMappingExposure:1};
const applyLighting=createMallLighting(lightScene,renderer),lighting={};
for(const area of ['outdoor','indoor','lower'])for(const mode of ['day','night','cloudy','sunset','xmas','retrowave']){
 applyLighting(mode,area,era==='wilderness'?false:era!=='brick',era==='wilderness');lightScene.updateMatrixWorld(true);
 const sky=lightScene.getObjectByName('Galleria sky').material;
 const uniforms=Object.fromEntries(Object.entries(sky.uniforms).map(([key,entry])=>{
  const value=entry.value;
  if(typeof value==='number')return [key,value];
  if(typeof value?.toArray==='function')return [key,value.toArray()];
  if(Array.isArray(value)||ArrayBuffer.isView(value))return [key,Array.from(value)];
  throw new Error('Unsupported sky uniform: '+key);
 }));
 const lights=lightScene.children.filter(light=>light.isLight).map(light=>{
  const result={color:light.color.toArray(),intensity:light.intensity};
  if(light.isHemisphereLight)result.groundColor=light.groundColor.toArray();
  else{result.position=light.getWorldPosition(new T.Vector3()).toArray();result.target=light.target.getWorldPosition(new T.Vector3()).toArray()}
  return result;
 });
 const fog=lightScene.fog;
 lighting[area+'-'+mode]={fragment:sky.fragmentShader,vertex:sky.vertexShader,uniforms,exposure:renderer.toneMappingExposure,lights,fog:fog?{color:fog.color.toArray(),near:fog.near??0,far:fog.far??0,density:fog.density??0}:null,background:lightScene.background.toArray(),toneMapped:sky.toneMapped!==false};
}
saveJson('lighting.json',lighting);

// Fail closed if a source module or any loaded image changed during export.
const after=sourceSnapshot();
if(JSON.stringify(after)!==JSON.stringify(modules))throw new Error('Production modules changed during native export; discard this capture and export again');
for(const [name,digest] of Object.entries(assets))if(hash(readFileSync(resolve(dist,name)))!==digest)throw new Error('Production artwork changed during native export: '+name);
const manifest={version:1,distRoot:dist,era,environment,hayvenhurstState:capturedHayvenhurstState,modules,assets,outputs,sourceModuleDigest:moduleDigest,exporterSha256:hash(readFileSync(fileURLToPath(import.meta.url))),fonts,statistics:{...counts,records:records.length,vertices:total,triangles,lineSegments,textures:pngFiles.size,artworkLoads:pendingLoads.length},limitations:['Native Canvas font rasterization uses Liberation Sans and Liberation Serif aliases.','The companion GLES renderer approximates material lighting and does not render local shadows.',environment==='ordinary'?'Holiday and snow geometry are disabled in the ordinary capture.':environment==='xmas'?'The capture includes the actual production holiday and snow geometry.':'The capture includes the actual production grid shader, ground materials and mountain geometry.']};
manifest.cinemaSlide=capturedCinemaSlide;
manifest.vehicleCollection=vehicleCollection;manifest.vehicleAvailability=capturedVehicleAvailability;
writeFileSync(resolve(output,'manifest.json'),JSON.stringify(manifest,null,2)+'\n');
log('complete',{output,hayvenhurstState:capturedHayvenhurstState,sourceModules:Object.keys(modules).length,assets:Object.keys(assets).length,outputFiles:Object.keys(outputs).length,sourceModuleDigest:moduleDigest});
