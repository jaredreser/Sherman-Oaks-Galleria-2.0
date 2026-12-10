// Keep the existing scene and renderer through recoverable WebGL interruptions.
// A browser/OS process termination cannot deliver these events to this page.
export function createGraphicsLifecycle({canvas,renderer,onPause=()=>{},onRestore=()=>{},onStatus=()=>{},onFallback=()=>{},
 restoreTimeout=12000,setTimer=globalThis.setTimeout,clearTimer=globalThis.clearTimeout,defer=globalThis.queueMicrotask}){
 let state='ready',timer=null,revision=0;
 const status=(phase,reason)=>onStatus(reason?{phase,reason}:{phase});
 function cancelWait(){if(timer!==null){clearTimer(timer);timer=null}}
 function lost(event){
  event.preventDefault();
  if(state==='fallback'||state==='disposed'||state==='lost'||state==='unavailable')return;
  revision++;cancelWait();state='lost';onPause();status('lost');
  timer=setTimer(()=>{timer=null;if(state==='lost'){state='unavailable';status('unavailable','timeout')}},restoreTimeout);
 }
 function restored(){
  if(state!=='lost'&&state!=='unavailable')return;
  cancelWait();state='restoring';const current=++revision;status('restoring');
  // Three's own restored listener rebuilds its internal GPU caches. Waiting
  // until the event dispatch finishes also makes listener registration order safe.
  defer(()=>{
   if(current!==revision||state!=='restoring')return;
   try{
    if(renderer.getContext().isContextLost())throw new Error('The WebGL context is still unavailable');
    onRestore();
    if(current!==revision||state!=='restoring')return;
    if(renderer.getContext().isContextLost())throw new Error('The WebGL context was interrupted during recovery');
    state='ready';status('ready');
   }catch{
    if(current!==revision||state!=='restoring')return;
    state='unavailable';onPause();status('unavailable','restore-failed');
   }
  });
 }
 function removeListeners(){canvas.removeEventListener('webglcontextlost',lost);canvas.removeEventListener('webglcontextrestored',restored)}
 canvas.addEventListener('webglcontextlost',lost,false);
 canvas.addEventListener('webglcontextrestored',restored,false);
 return {
  get paused(){return state!=='ready'},get state(){return state},
  useStillViews(){
   if(state==='fallback'||state==='disposed')return false;
   revision++;cancelWait();state='fallback';removeListeners();onPause();status('fallback');onFallback();return true;
  },
  dispose(){if(state==='disposed')return;revision++;cancelWait();state='disposed';removeListeners()}
 };
}

// Safari's browser chrome can produce a stream of viewport resize notifications.
// Wait for a short quiet period, then allocate only the latest drawing buffer.
// Explicit quality changes and recovered contexts can resize immediately.
export function createGraphicsViewport({canvas,renderer,pixelRatio,onResize=()=>{},onError=error=>{throw error},
 delay=120,setTimer=globalThis.setTimeout,clearTimer=globalThis.clearTimeout}){
 let timer=null,paused=false,disposed=false,width=0,height=0,ratio=0;
 function cancel(){if(timer!==null){clearTimer(timer);timer=null}}
 function resizeNow({force=false}={}){
  cancel();if(paused||disposed)return false;
  const w=Math.floor(canvas.clientWidth),h=Math.floor(canvas.clientHeight),raw=Number(pixelRatio());
  const nextRatio=Number.isFinite(raw)&&raw>0?raw:1;
  if(!Number.isFinite(w)||!Number.isFinite(h)||w<=0||h<=0)return false;
  const unchanged=w===width&&h===height&&nextRatio===ratio&&renderer.getPixelRatio()===nextRatio&&
   canvas.width===Math.floor(w*nextRatio)&&canvas.height===Math.floor(h*nextRatio);
  if(unchanged&&!force)return false;
  // One call changes CSS-unit size and density together, avoiding the two
  // allocations caused by setPixelRatio() followed by setSize().
  renderer.setDrawingBufferSize(w,h,nextRatio);
  width=w;height=h;ratio=nextRatio;onResize(w,h,nextRatio);return true;
 }
 return {
  resizeNow,
  request(){
   if(paused||disposed)return;cancel();
   timer=setTimer(()=>{timer=null;try{resizeNow()}catch(error){onError(error)}},delay);
  },
  pause(){paused=true;cancel()},
  resume({force=true}={}){if(disposed)return false;paused=false;return resizeNow({force})},
  dispose(){disposed=true;paused=true;cancel()}
 };
}
