// Deterministic loss/restore events and resize bursts exercise the production
// helpers. These are lifecycle/allocation checks, not a physical Safari GPU test.
import assert from 'node:assert/strict';
import {readFile,writeFile} from 'node:fs/promises';
import {createHash} from 'node:crypto';
import {createGraphicsLifecycle,createGraphicsViewport} from '../dist/graphics-lifecycle.mjs';
import {applyGraphicsProfile} from '../dist/graphics-renderer.mjs';
import {graphicsProfiles,graphicsPixelRatio} from '../dist/graphics-settings.mjs';
const checks=[],pass=name=>checks.push(name);
function clock(){
 let time=0,next=0;const timers=new Map(),deferred=[];
 return {setTimer(fn,delay){const id=++next;timers.set(id,{fn,at:time+delay});return id},clearTimer:id=>timers.delete(id),defer:fn=>deferred.push(fn),
  advance(ms){const end=time+ms;for(;;){const first=[...timers].filter(([,t])=>t.at<=end).sort((a,b)=>a[1].at-b[1].at)[0];if(!first)break;timers.delete(first[0]);time=first[1].at;first[1].fn()}time=end},
  flush(){while(deferred.length)deferred.shift()()},get pending(){return timers.size},get queued(){return deferred.length}};
}
function surface(){
 const listeners=new Map();return {clientWidth:390,clientHeight:600,width:300,height:150,
  addEventListener(type,fn){if(!listeners.has(type))listeners.set(type,[]);listeners.get(type).push(fn)},
  removeEventListener(type,fn){listeners.set(type,(listeners.get(type)||[]).filter(f=>f!==fn))},
  emit(type){const e={prevented:false,preventDefault(){this.prevented=true}};for(const fn of [...listeners.get(type)||[]])fn(e);return e},
  listeners:type=>(listeners.get(type)||[]).length};
}
function setupViewport(){
 const time=clock(),canvas=surface(),state={ratio:1,dpr:3,profile:graphicsProfiles[0]},allocations=[],sizes=[],errors=[];
 const renderer={shadowMap:{enabled:true,autoUpdate:false,needsUpdate:false,type:2},getPixelRatio:()=>state.ratio,
  setDrawingBufferSize(w,h,r){allocations.push([w,h,r]);state.ratio=r;canvas.width=Math.floor(w*r);canvas.height=Math.floor(h*r)},
  setPixelRatio(r){state.ratio=r;allocations.push(['legacy-ratio',r])}};
 const viewport=createGraphicsViewport({canvas,renderer,pixelRatio:()=>graphicsPixelRatio(state.profile,state.dpr),onResize:(...size)=>sizes.push(size),onError:error=>errors.push(error),...time});
 return {time,canvas,state,renderer,viewport,allocations,sizes,errors};
}
{
 const h=setupViewport(),{viewport,canvas,renderer,state,time,allocations}=h;
 assert.equal(viewport.resizeNow(),true);assert.deepEqual(allocations,[[390,600,1.65]]);assert.equal(canvas.width,643);assert.equal(canvas.height,990);pass('Initial full-quality buffer uses one combined allocation');
 for(let i=0;i<30;i++)viewport.request();assert.equal(time.pending,1);time.advance(120);assert.equal(allocations.length,1);pass('Repeated observer notifications do not reset an unchanged buffer');
 for(let i=0;i<60;i++){canvas.clientHeight=601+i;viewport.request();time.advance(16)}
 assert.equal(allocations.length,1);time.advance(120);assert.deepEqual(allocations.at(-1),[390,660,1.65]);assert.equal(allocations.length,2);pass('A 60-event mobile viewport burst allocates only its final size');
 canvas.clientWidth=844;canvas.clientHeight=280;viewport.request();time.advance(120);assert.deepEqual(allocations.at(-1),[844,280,1.65]);pass('Orientation changes retain the chosen resolution and correct dimensions');
 state.dpr=1;viewport.resizeNow();assert.deepEqual(allocations.at(-1),[844,280,1]);pass('Density-only change resizes once');
 state.dpr=3;state.profile=graphicsProfiles[2];const before=allocations.length;
 assert.equal(applyGraphicsProfile(renderer,state.profile,state.dpr,{managePixelRatio:false}),true);assert.equal(allocations.length,before);assert.equal(renderer.shadowMap.enabled,false);
 viewport.resizeNow();assert.equal(allocations.length,before);pass('Profile shadow changes do not cause a second pixel-ratio allocation');
 state.profile=graphicsProfiles[0];applyGraphicsProfile(renderer,state.profile,state.dpr,{managePixelRatio:false});viewport.resizeNow();assert.equal(allocations.length,before+1);assert(renderer.shadowMap.enabled&&renderer.shadowMap.needsUpdate);pass('Original profile restores shadows and full density in one allocation');
 viewport.request();canvas.clientWidth=800;viewport.resizeNow();assert.equal(time.pending,0);const applied=allocations.length;time.advance(1000);assert.equal(allocations.length,applied);pass('An immediate profile/size change cancels stale queued work');
 canvas.clientWidth=0;canvas.clientHeight=0;assert.equal(viewport.resizeNow(),false);assert.equal(allocations.length,applied);pass('Hidden or zero-sized canvas does not allocate');
 canvas.clientWidth=390;canvas.clientHeight=700;viewport.request();viewport.pause();assert.equal(time.pending,0);viewport.request();time.advance(500);assert.equal(allocations.length,applied);pass('Context pause cancels and suppresses pending viewport work');
 viewport.resume();assert.deepEqual(allocations.at(-1),[390,700,1.65]);const restored=allocations.length;
 viewport.resume();assert.equal(allocations.length,restored+1);pass('Explicit recovery can force exactly one fresh buffer');
 canvas.width=1;viewport.resizeNow();assert.equal(canvas.width,643);pass('Externally invalidated drawing buffer is repaired');
 viewport.request();viewport.dispose();assert.equal(time.pending,0);assert.equal(viewport.resume(),false);viewport.request();assert.equal(time.pending,0);pass('Disposal prevents delayed or resumed allocations');
}
{
 const h=setupViewport();h.renderer.setDrawingBufferSize=()=>{throw new Error('Allocation unavailable')};h.viewport.request();h.time.advance(120);
 assert.equal(h.errors.length,1);assert.equal(h.time.pending,0);h.time.advance(12000);assert.equal(h.errors.length,1);pass('Failed scheduled allocation is reported once without a retry loop');
 const legacy=setupViewport();applyGraphicsProfile(legacy.renderer,graphicsProfiles[0],3);assert.deepEqual(legacy.allocations,[['legacy-ratio',1.65]]);pass('Existing three-argument graphics-profile behavior remains compatible');
}
function setupLifecycle({beforeThree=false,restoreError=false}={}){
 const h=setupViewport(),{canvas,time,renderer,viewport}=h,phases=[],scene={name:'retained scene'},car={x:12,z:24,speed:3},pressed=new Set(['ArrowUp']);
 let lost=false,ready=true,pauses=0,restores=0,fallbacks=0,rebuilds=0;
 renderer.getContext=()=>({isContextLost:()=>lost});
 const threeRestore=()=>{lost=false;renderer.shadowMap={...renderer.shadowMap}};
 if(!beforeThree)canvas.addEventListener('webglcontextrestored',threeRestore);
 const lifecycle=createGraphicsLifecycle({canvas,renderer,...time,
  onPause(){pauses++;ready=false;pressed.clear();viewport.pause()},
  onRestore(){restores++;if(restoreError)throw new Error('Recovery failed');viewport.resume();renderer.shadowMap.needsUpdate=true;ready=true},
  onStatus:value=>phases.push(value),onFallback(){fallbacks++}});
 if(beforeThree)canvas.addEventListener('webglcontextrestored',threeRestore);
 return {...h,lifecycle,scene,car,pressed,phases,threeRestore,
  lose(){lost=true;return canvas.emit('webglcontextlost')},restore(){canvas.emit('webglcontextrestored')},
  get ready(){return ready},get pauses(){return pauses},get restores(){return restores},get fallbacks(){return fallbacks},get rebuilds(){return rebuilds}};
}
for(const beforeThree of [true,false]){
 const h=setupLifecycle({beforeThree}),{lifecycle,time}=h,scene=h.scene,car=h.car;
 h.viewport.resizeNow();h.viewport.request();assert(h.lose().prevented);assert(lifecycle.paused);assert.equal(h.ready,false);assert.equal(h.pressed.size,0);assert.equal(h.pauses,1);assert.equal(time.pending,1);
 h.lose();assert.equal(h.pauses,1);assert.equal(time.pending,1);pass('Loss pauses once, clears input and cancels resize, listener order '+beforeThree);
 time.advance(12000);assert.equal(lifecycle.state,'unavailable');assert.equal(h.restores,0);assert.equal(h.fallbacks,0);assert.equal(time.pending,0);pass('Timeout offers a choice without reloading, rebuilding or automatic fallback, order '+beforeThree);
 h.restore();assert.equal(lifecycle.state,'restoring');assert(lifecycle.paused);assert.equal(h.restores,0);time.flush();
 assert.equal(lifecycle.state,'ready');assert(h.ready);assert.equal(h.restores,1);assert.equal(h.scene,scene);assert.equal(h.car,car);assert.equal(h.car.x,12);assert.equal(h.rebuilds,0);assert(h.renderer.shadowMap.needsUpdate);pass('Deferred restoration retains scene/vehicle identity after Three listener, order '+beforeThree);
 h.restore();time.flush();assert.equal(h.restores,1);h.lose();h.restore();time.flush();assert.equal(h.restores,2);pass('Repeated recoverable losses work; unsolicited restore events do not rerun recovery, order '+beforeThree);
}
{
 const h=setupLifecycle({restoreError:true});h.lose();h.restore();h.time.flush();assert.equal(h.lifecycle.state,'unavailable');assert.equal(h.ready,false);assert.equal(h.phases.at(-1).reason,'restore-failed');assert.equal(h.time.pending,0);pass('Recovery exception remains paused with explicit failure status');
}
{
 const h=setupLifecycle();h.canvas.removeEventListener('webglcontextrestored',h.threeRestore);h.lose();h.restore();h.time.flush();assert.equal(h.restores,0);assert.equal(h.lifecycle.state,'unavailable');pass('A restore event with a still-lost context cannot resume gameplay');
}
{
 const h=setupLifecycle();h.lose();h.restore();h.lose();h.time.flush();assert.equal(h.restores,0);assert.equal(h.lifecycle.state,'lost');pass('New loss cancels a queued stale restoration');
 h.restore();assert.equal(h.time.queued,1);assert.equal(h.lifecycle.useStillViews(),true);assert.equal(h.lifecycle.useStillViews(),false);h.time.flush();h.restore();h.time.flush();
 assert.equal(h.lifecycle.state,'fallback');assert.equal(h.restores,0);assert.equal(h.fallbacks,1);assert.equal(h.time.pending,0);assert.equal(h.canvas.listeners('webglcontextlost'),0);pass('Manual still-view choice cancels pending restoration permanently and runs once');
}
{
 const h=setupLifecycle();h.lose();h.restore();h.lifecycle.dispose();h.time.flush();assert.equal(h.restores,0);assert.equal(h.lifecycle.state,'disposed');assert.equal(h.time.pending,0);assert.equal(h.lifecycle.useStillViews(),false);pass('Lifecycle disposal cancels deferred recovery and loss handlers');
}
const files=['dist/graphics-lifecycle.mjs','dist/graphics-renderer.mjs','dist/graphics-settings.mjs','dist/vendor/three.module.min.js'];
const sourceHashes=Object.fromEntries(await Promise.all(files.map(async path=>[path,createHash('sha256').update(await readFile(new URL('../'+path,import.meta.url))).digest('hex')])));
const receipt={status:'PASS',cases:checks.length,checks,sourceHashes,
 limits:['Deterministic event and renderer adapters do not reproduce Safari process termination, physical GPU recovery or device memory limits.'],
 references:['https://registry.khronos.org/webgl/specs/latest/1.0/','https://threejs.org/docs/pages/WebGLRenderer','https://developer.mozilla.org/en-US/docs/Web/API/HTMLCanvasElement/webglcontextrestored_event']};
if(process.argv[2])await writeFile(process.argv[2],JSON.stringify(receipt,null,2)+'\n');
console.log(JSON.stringify(receipt,null,2));
