// Exercise the real slideshow controller, projection painter and walking-loop gates.
// Usage: node tools/check-cinema-slideshow.mjs [OUTPUT_RECEIPT] [REVIEW_DIRECTORY]
// Uses native Canvas like check-cinema-posters; no real-time waits or GPU claims.
import assert from 'node:assert/strict';
import {readFile,writeFile,mkdir} from 'node:fs/promises';
import {createHash} from 'node:crypto';
import {createRequire} from 'node:module';
import path from 'node:path';
import {fileURLToPath} from 'node:url';
import vm from 'node:vm';
import * as T from '../dist/vendor/three.module.min.js';
import {buildAuditorium} from '../dist/auditorium.mjs';
import {pacificAuditorium,world,RISE} from '../dist/plan.mjs';
import {cinemaSlides} from '../dist/cinema-slides-data.mjs';
import {createCinemaSlideshow,CINEMA_SLIDE_MS,CINEMA_LOOP_MS} from '../dist/cinema-slideshow.mjs';

if(process.argv.length>4)throw new Error('Usage: node tools/check-cinema-slideshow.mjs [OUTPUT_RECEIPT] [REVIEW_DIRECTORY]');
const repo=fileURLToPath(new URL('../',import.meta.url)),hash=bytes=>createHash('sha256').update(bytes).digest('hex');
const require=createRequire(process.env.CODEX_PRIMARY_RUNTIME_NODE_MODULES?
 path.join(process.env.CODEX_PRIMARY_RUNTIME_NODE_MODULES,'index.js'):import.meta.url);
const {createCanvas,loadImage}=require('@napi-rs/canvas');
const runtimeFiles=['cinema-slideshow.mjs','cinema-slides-data.mjs','cinema-movie-slides-data.mjs','cinema-more-movie-slides-data.mjs','auditorium.mjs','walk.mjs','plan.mjs','visits.mjs','pacific-theater.mjs','cinema-programs.mjs'];
const snapshot=()=>Promise.all(runtimeFiles.map(async file=>[file,hash(await readFile(path.join(repo,'dist',file)))])).then(Object.fromEntries);
const before=await snapshot(),originalManifest=JSON.parse(await readFile(path.join(repo,'tools/reference/cinema-slides-159.json')));
const previousMovieManifest=JSON.parse(await readFile(path.join(repo,'tools/reference/cinema-slides-168.json')));
const addedManifest=JSON.parse(await readFile(path.join(repo,'tools/reference/cinema-slides-169.json')));
assert.equal(originalManifest.entries.length,10,'The original ten images remain in their reviewed manifest');
assert.equal(previousMovieManifest.entries.length,10,'The ten release 168 photographs remain in their reviewed manifest');
assert.equal(addedManifest.entries.length,8,'Release 169 adds all eight additional movie photographs');
assert.deepEqual(addedManifest.entries.map(entry=>entry.sequenceAfterTitle),[21,22,23,24,25,26,27,28],'The latest eight images append after the previous twenty');
const retained=[...originalManifest.entries,...previousMovieManifest.entries],entries=[...retained,...addedManifest.entries],pictureCount=entries.length+1;
assert.equal(CINEMA_SLIDE_MS,5000);assert.equal(CINEMA_LOOP_MS,145000);assert.equal(pictureCount,29);
assert.equal(cinemaSlides.length,entries.length);assert.equal(new Set(cinemaSlides.map(slide=>slide.id)).size,entries.length);
assert.deepEqual(cinemaSlides.map(slide=>slide.id),entries.map(entry=>entry.id),'Append the new batch after the previous twenty images in reviewed order');
const titleSource=new URL('../dist/photo-views/galleria-title.webp',import.meta.url).href,titleBytes=await readFile(fileURLToPath(titleSource));
assert.equal(hash(titleBytes),'2f8cda4ef31cb85c1d79d7f1034fb96466fc978c5eee1025ba2bf11d9d8bd962','Existing Back to Sherman Oaks picture must remain unchanged');
const native=new Map([[titleSource,await loadImage(titleBytes)]]),sourceReport=[];
for(const [i,slide] of cinemaSlides.entries()){
 const entry=entries[i],bytes=await readFile(fileURLToPath(slide.source)),image=await loadImage(bytes);
 assert.equal(entry.sequenceAfterTitle,i+1);assert.equal(hash(bytes),entry.outputSha256);
 assert.deepEqual([image.width,image.height],[slide.width,slide.height]);
 if(i<originalManifest.entries.length)assert.deepEqual(entry.crop,[0,0,...entry.sourceDimensions],'The original batch retains every supplied image boundary');
 else{
  // These bounds record the requested framing, not an exact source-pixel
  // operation. The final edited asset is checked by checksum and dimensions.
  assert.equal(entry.crop.length,4,'Movie photographs record their requested screen-only crop bounds');
  const [left,top,right,bottom]=entry.crop,[sourceWidth,sourceHeight]=entry.sourceDimensions;
  assert(entry.crop.every(Number.isFinite)&&left>=0&&top>=0&&right>left&&bottom>top&&right<=sourceWidth&&bottom<=sourceHeight,'Requested crop stays inside the supplied photograph');
  assert(right-left<sourceWidth||bottom-top<sourceHeight,'Requested framing excludes the television surroundings');
  assert(Math.max(image.width,image.height)<=(i<retained.length?1024:800),'Movie photographs remain suitably sized for the single projection canvas');
 }
 assert(image.width<=entry.sourceDimensions[0]&&image.height<=entry.sourceDimensions[1],'Supplied pictures must not be artificially enlarged in the source files');
 native.set(slide.source,image);sourceReport.push({id:slide.id,width:image.width,height:image.height,bytes:bytes.length,sha256:hash(bytes)});
}

// Capture the real auditorium texture without replacing its picture painter.
const canvases=[],draws=new WeakMap(),meshes=[];
globalThis.document={createElement:tag=>{
 assert.equal(tag,'canvas');const canvas=createCanvas(1,1),g=canvas.getContext('2d'),calls=[],draw=g.drawImage.bind(g);
 g.drawImage=(...args)=>{calls.push(args);return draw(...args)};draws.set(canvas,calls);canvases.push(canvas);return canvas;
}};
const at=(p,y)=>{const [x,z]=world(p);return new T.Vector3(x,y,z)};
const project=buildAuditorium({room:pacificAuditorium,base:2*RISE,box(){},panel(){},at,
 add:(geometry,material,position,rotation)=>{
  const mesh=new T.Mesh(geometry.clone(),material);mesh.position.copy(position);mesh.quaternion.copy(rotation);meshes.push(mesh);
 }});
const screen=meshes.find(mesh=>mesh.material.fog===false&&mesh.material.map?.image.width===1280);
assert(screen,'Production projection plane must remain present');
const texture=screen.material.map,canvas=texture.image,resources={canvases:canvases.length,meshes:meshes.length,texture,canvas,geometry:screen.geometry,textureVersion:texture.version};
assert.deepEqual([canvas.width,canvas.height],[1280,487]);
assert.deepEqual([screen.geometry.parameters.width,screen.geometry.parameters.height],[9.06,3.45]);
const geometryHash=()=>hash(Buffer.concat(meshes.flatMap(mesh=>['position','normal','uv'].map(name=>{
 const a=mesh.geometry.attributes[name]?.array;return a?Buffer.from(a.buffer,a.byteOffset,a.byteLength):Buffer.alloc(0);
}))));
const originalGeometry=geometryHash();

class DelayedImage{
 constructor(source=''){this.source=source;this.complete=false;this.naturalWidth=0;this.naturalHeight=0;this.listeners=new Map()}
 addEventListener(type,fn){if(!this.listeners.has(type))this.listeners.set(type,new Set());this.listeners.get(type).add(fn)}
 removeEventListener(type,fn){this.listeners.get(type)?.delete(fn)}
 set src(value){this.source=value;this.requests=(this.requests||0)+1}
 finish(failed=false,dimensions){
  this.complete=true;const image=native.get(this.source),[w,h]=dimensions||[image?.width||0,image?.height||0];
  this.naturalWidth=failed?0:w;this.naturalHeight=failed?0:h;
  const type=failed?'error':'load';for(const listener of [...(this.listeners.get(type)||[])])listener({type,target:this});this['on'+type]?.({type,target:this});
 }
 listenerCount(){return [...this.listeners.values()].reduce((sum,set)=>sum+set.size,0)}
}
let timerCalls=0;
const originalTimers={setTimeout:globalThis.setTimeout,setInterval:globalThis.setInterval};
globalThis.setTimeout=globalThis.setInterval=()=>{timerCalls++;throw new Error('Slideshow must use the existing animation clock without timers')};
const fixtures=[],timing=[];
function fixture({titleReady=true,titleFailed=false,paint=false}={}){
 const title=new DelayedImage(titleSource),images=[],shown=[];if(titleReady||titleFailed)title.finish(titleFailed);
 const player=createCinemaSlideshow({titleImage:title,createImage:()=>{const image=new DelayedImage();images.push(image);return image},
  showProjection:image=>{shown.push(image.source);if(paint)project(native.get(image.source))}});
 assert.equal(images.length,cinemaSlides.length,'Each supplied image is constructed once; the DOM title is reused');
 assert(images.every((image,i)=>image.source===cinemaSlides[i].source&&image.requests===1));
 const test={player,title,images,shown,step:(time,active=true)=>player.advance(time,active),last:()=>shown.at(-1)};fixtures.push(test);return test;
}
try{
 const main=fixture({paint:true});main.images.forEach(image=>image.finish());
 const ordered=[titleSource,...cinemaSlides.map(slide=>slide.source)];
 assert.equal(main.step(0),true);assert.equal(main.last(),titleSource);assert.equal(main.shown.length,1);
 for(let boundary=1;boundary<=pictureCount;boundary++){
  const time=boundary*CINEMA_SLIDE_MS,previous=main.shown.length;
  assert.equal(main.step(time-1),false);assert.equal(main.shown.length,previous,'No early slide change');
  assert.equal(main.step(time),true);assert.equal(main.last(),ordered[boundary%pictureCount]);
  assert.equal(main.step(time+1),false);assert.equal(main.shown.length,previous+1,'A boundary causes exactly one repaint');
  timing.push({timeMs:time,id:boundary%pictureCount?cinemaSlides[boundary%pictureCount-1].id:'original-title'});
 }
 const drawsBeforeJump=main.shown.length;main.step(CINEMA_LOOP_MS*73+2*CINEMA_SLIDE_MS);
 assert.equal(main.last(),cinemaSlides[1].source);assert.equal(main.shown.length,drawsBeforeJump+1,'Long frames select the current slot without replaying missed slides');
 assert.equal(texture.version,resources.textureVersion+main.shown.length,'Every changed picture updates the existing screen once');

 const paused=fixture();paused.images.forEach(image=>image.finish());paused.step(0);paused.step(3000);paused.player.pause();
 const count=paused.shown.length;assert.equal(paused.step(100_000,false),false);assert.equal(paused.step(200_000,false),false);
 assert.equal(paused.step(200_001),false);assert.equal(paused.step(202_000),false);assert.equal(paused.shown.length,count);
 assert.equal(paused.step(202_001),true);assert.equal(paused.last(),cinemaSlides[0].source,'Resume preserves the two seconds remaining in the original title slot');

 const late=fixture();late.images.slice(1).forEach(image=>image.finish());late.step(0);
 assert.equal(late.step(5000),false);assert.equal(late.last(),titleSource,'Unavailable pictures retain the previous valid image');
 late.images[0].finish();assert.equal(late.shown.length,1,'A load event does not repaint in the middle of a slot');
 assert.equal(late.step(6000),false);late.step(10_000);assert.equal(late.last(),cinemaSlides[1].source);
 late.step(CINEMA_LOOP_MS);late.step(CINEMA_LOOP_MS+CINEMA_SLIDE_MS-1);assert.equal(late.last(),titleSource);late.step(CINEMA_LOOP_MS+CINEMA_SLIDE_MS);
 assert.equal(late.last(),cinemaSlides[0].source,'A late picture receives its next complete five-second slot');

 const failed=fixture();failed.images[0].finish(true);failed.images[1].finish();failed.images[2].finish(false,[1,1]);failed.step(0);
 assert.equal(failed.step(5000),false);failed.step(10_000);assert.equal(failed.last(),cinemaSlides[1].source);
 assert.equal(failed.step(15_000),false);assert.equal(failed.last(),cinemaSlides[1].source,'Wrong image dimensions must not produce a blank or distorted screen');

 const slowTitle=fixture({titleReady:false});slowTitle.images.forEach(image=>image.finish());
 assert.equal(slowTitle.step(0),false);assert.equal(slowTitle.step(9000),false,'A pending title is not skipped');
 slowTitle.title.finish();assert.equal(slowTitle.step(10_000),true);assert.equal(slowTitle.last(),titleSource);
 assert.equal(slowTitle.step(14_999),false);slowTitle.step(15_000);assert.equal(slowTitle.last(),cinemaSlides[0].source,'Slow title still gets its full first five seconds');

 const fallback=fixture({titleReady:false,titleFailed:true});fallback.images[0].finish();fallback.step(0);
 assert.equal(fallback.last(),cinemaSlides[0].source,'A failed original asset must allow a nonblank uploaded fallback');

 const pending=fixture({titleReady:false});assert(pending.title.listenerCount()>0);pending.player.dispose();pending.player.dispose();
 assert.equal(pending.title.listenerCount(),0);assert(pending.images.every(image=>image.listenerCount()===0),'Dispose detaches pending image handlers');
 pending.title.finish();pending.images.forEach(image=>image.finish());assert.equal(pending.step(5000),false);assert.equal(pending.shown.length,0);
 for(const test of fixtures){test.player.dispose();assert.equal(test.title.listenerCount(),0);assert(test.images.every(image=>image.listenerCount()===0&&image.requests===1))}
 assert.equal(timerCalls,0);
}finally{Object.assign(globalThis,originalTimers);for(const test of fixtures)test.player.dispose()}

// Execute the actual leading tick statements and lifecycle hooks, keeping the
// unrelated driving/rendering body out of this bounded slideshow test.
const walk=await readFile(path.join(repo,'dist/walk.mjs'),'utf8'),tickStart=walk.indexOf('function tick(time){'),tickEnd=walk.indexOf(' const dt=',tickStart);
assert(tickStart>=0&&tickEnd>tickStart);const tickSource=walk.slice(tickStart,tickEnd)+'\n}';
const gates=[
 {name:'1980s',era:'brick',expected:true},{name:'1990s',era:'photo',expected:true},
 {name:'modern era',era:'modern',expected:false},{name:'wilderness',era:'wilderness',expected:false},
 {name:'hidden tab',hidden:true,expected:false},{name:'paused graphics',ready:false,expected:false},
 {name:'lost context',lost:true,expected:false},{name:'open panel',panel:true,expected:false},
 {name:'restarting game',restarting:true,expected:false}
];
for(const test of gates){
 let active=false,requested=0,advanced=0;const context={ready:test.ready??true,restartingGame:!!test.restarting,prevTime:-1,document:{hidden:!!test.hidden},graphicsContextLost:()=>!!test.lost,
  inWilderness:()=>test.era==='wilderness',in2000s:()=>test.era==='modern',panel:{open:!!test.panel},dirty:false,
  requestAnimationFrame:()=>requested++,cinemaSlideshow:{advance(time,value){assert.equal(time,12345);advanced++;active=value;return value}}};
 vm.runInNewContext(tickSource+'\ntick(12345)',context);
 assert.equal(active,test.expected,test.name+' gate');assert.equal(context.dirty,test.expected,'Only a changed active picture requests rendering');assert.equal(requested,1);
 assert.equal(advanced,test.restarting?0:1,'Restart pauses the whole game tick before slideshow advancement');
 if(test.restarting)assert.equal(context.prevTime,12345);
}
let pausedHooks=0,disposedHooks=0;
const context={cinemaSlideshow:{pause(){pausedHooks++},dispose(){disposedHooks++}},ready:true,usingStillViews:false,
 progress:{flush(){}},worldDamage:{flush(){}},releaseMovement(){},graphicsLifecycle:{dispose(){}},graphicsViewport:{dispose(){}},graphicsSettings:{refresh(){}},
 window:{addEventListener:(_type,fn)=>{context.pagehide=fn}},document:{hidden:false,addEventListener:(_type,fn)=>{context.visibility=fn}}};
const pagehide=walk.split('\n').find(line=>line.includes("addEventListener('pagehide'")&&line.includes('cinemaSlideshow'));
const visibility=walk.split('\n').find(line=>line.includes("addEventListener('visibilitychange'")&&line.includes('cinemaSlideshow'));
assert(pagehide&&visibility);vm.runInNewContext(pagehide+'\n'+visibility,context);
context.pagehide();context.visibility();assert.equal(pausedHooks,1);context.document.hidden=true;context.visibility();assert.equal(pausedHooks,2);
const stillStart=walk.indexOf('function openStillViews(){'),stillEnd=walk.indexOf(' const sheet=new Image()',stillStart);
assert(stillStart>=0&&stillEnd>stillStart);vm.runInNewContext(walk.slice(stillStart,stillEnd)+'\n}\nopenStillViews();openStillViews();',context);
assert.equal(disposedHooks,1);assert.equal(context.cinemaSlideshow,null);assert.equal(context.ready,false);

const contained=[],gallery=process.argv[3]?createCanvas(1280,Math.ceil(pictureCount/2)*274):null,galleryContext=gallery?.getContext('2d');
if(galleryContext){galleryContext.fillStyle='#11111a';galleryContext.fillRect(0,0,gallery.width,gallery.height)}
const pictures=[{id:'original-title',title:'Back to Sherman Oaks',source:titleSource},...cinemaSlides];
for(const [i,picture] of pictures.entries()){
 const image=native.get(picture.source),calls=draws.get(canvas),beforeCalls=calls.length;project(image);
 assert.equal(calls.length,beforeCalls+1);const [drawn,x,y,w,h]=calls.at(-1);
 assert.equal(calls.at(-1).length,5,'Projection must draw the complete image, without a source crop');assert.strictEqual(drawn,image);
 assert(Math.abs(w/h-image.width/image.height)<1e-10,'Projection stretches its source');
 assert(x>=0&&y>=0&&x+w<=canvas.width&&y+h<=canvas.height,'Projection clips the supplied image');
 assert(Math.abs(x*2+w-canvas.width)<1e-9&&Math.abs(y*2+h-canvas.height)<1e-9,'Projection must remain centered');
 contained.push({id:picture.id,sourceSize:[image.width,image.height],destination:[x,y,w,h]});
 if(galleryContext){const left=i%2*640,top=Math.floor(i/2)*274;galleryContext.fillStyle='#eee6ce';galleryContext.font='18px sans-serif';galleryContext.fillText(picture.title,left+12,top+22);galleryContext.drawImage(canvas,left,top+30,640,243.5)}
}
// Exercise both branches of contain with extreme shapes, independently of
// the particular landscape proportions in this supplied batch.
for(const [width,height] of [[2000,100],[100,1000]]){
 const image=createCanvas(width,height);project(image);const [,x,y,w,h]=draws.get(canvas).at(-1);
 assert(Math.abs(w/h-width/height)<1e-10);assert(x>=0&&y>=0&&x+w<=1280&&y+h<=487);
 assert(Math.abs(w-1280*.956)<1e-8||Math.abs(h-487*.91)<1e-8,'Projection must fit the complete image within its established matte');
}
assert.equal(canvases.length,resources.canvases);assert.equal(meshes.length,resources.meshes);assert.strictEqual(screen.material.map,resources.texture);
assert.strictEqual(screen.material.map.image,resources.canvas);assert.strictEqual(screen.geometry,resources.geometry);assert.equal(geometryHash(),originalGeometry);
assert.deepEqual(await snapshot(),before,'Slideshow runtime changed during review; rerun after edits settle');
const report={status:'passed',sourceHashes:before,slides:pictureCount,originalImages:originalManifest.entries.length,previousMovieImages:previousMovieManifest.entries.length,retainedImages:retained.length,addedImages:addedManifest.entries.length,originalFirst:true,originalTitleSha256:hash(titleBytes),slideMs:CINEMA_SLIDE_MS,loopMs:CINEMA_LOOP_MS,
 timing,loadingCases:['all supplied slides ready','late upload waits for next full slot','failed upload retains prior image','dimension mismatch retains prior image','slow original gets full initial slot','failed original uses a nonblank upload','pending disposal detaches handlers'],
 timerAllocations:timerCalls,sourceRequestsPerPlayer:cinemaSlides.length,activeTimePausePreserved:true,productionGates:gates.map(test=>test.name),lifecycleHooks:['pagehide pause','hidden-tab pause','still-view disposal'],
 projectionCanvas:[canvas.width,canvas.height],screenMetres:[9.06,3.45],projectionTextures:1,geometryPreserved:true,contained,sourceFiles:sourceReport,
 limits:'Fake-clock controller and actual production Canvas/geometry checks. Portal and ticket regression checks run separately; no physical GPU frame-rate measurement.'};
if(process.argv[2]){const file=path.resolve(process.argv[2]);await mkdir(path.dirname(file),{recursive:true});await writeFile(file,JSON.stringify(report,null,2)+'\n')}
if(gallery){const dir=path.resolve(process.argv[3]);await mkdir(dir,{recursive:true});await writeFile(path.join(dir,'cinema-screen-slides.jpg'),gallery.toBuffer('image/jpeg',90))}
console.log(JSON.stringify({...report,sourceHashes:undefined,contained:undefined,sourceFiles:undefined},null,2));
