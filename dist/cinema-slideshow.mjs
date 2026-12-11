import {cinemaSlides} from './cinema-slides-data.mjs';

export const CINEMA_SLIDE_MS=5000;
export const CINEMA_LOOP_MS=(cinemaSlides.length+1)*CINEMA_SLIDE_MS;

// The existing animation loop supplies time. Images load once in the
// background; only a new, ready five-second slot redraws the one screen.
export function createCinemaSlideshow({titleImage,showProjection,slides=cinemaSlides,createImage=()=>new Image()}){
 let disposed=false,previousTime=null,elapsedMs=0,attemptedSlot=-1,displayedIndex=-1;
 const entries=[{id:'original-title',title:'Back to Sherman Oaks',image:titleImage},
  ...slides.map(spec=>({...spec,image:null}))].map(entry=>({...entry,ready:false,failed:false,unwatch:null}));
 function dimensions(image){return [image?.naturalWidth||image?.width||0,image?.naturalHeight||image?.height||0]}
 function settle(entry,failed=false){
  if(disposed||entry.ready||entry.failed)return;
  const [width,height]=dimensions(entry.image);
  entry.ready=!failed&&width>0&&height>0&&(!entry.width||width===entry.width)&&(!entry.height||height===entry.height);
  entry.failed=!entry.ready;entry.unwatch?.();entry.unwatch=null;
 }
 function watch(entry){
  const image=entry.image,loaded=()=>settle(entry),failed=()=>settle(entry,true);
  if(typeof image?.addEventListener==='function'){
   image.addEventListener('load',loaded);image.addEventListener('error',failed);
   return ()=>{image.removeEventListener('load',loaded);image.removeEventListener('error',failed)};
  }
  const previousLoad=image.onload,previousError=image.onerror;
  const onload=event=>{previousLoad?.call(image,event);loaded()},onerror=event=>{previousError?.call(image,event);failed()};
  image.onload=onload;image.onerror=onerror;
  return ()=>{if(image.onload===onload)image.onload=previousLoad;if(image.onerror===onerror)image.onerror=previousError};
 }
 if(titleImage){
  entries[0].unwatch=watch(entries[0]);
  if(titleImage.complete)settle(entries[0]);
 }else entries[0].failed=true;
 for(const entry of entries.slice(1)){
  try{
   entry.image=createImage();entry.image.decoding='async';entry.unwatch=watch(entry);
   entry.image.src=entry.source;
   if(entry.image.complete)settle(entry);
  }catch{entry.failed=true;entry.unwatch?.();entry.unwatch=null}
 }
 function present(index){
  const entry=entries[index];if(!entry.ready||index===displayedIndex)return false;
  showProjection(entry.image);displayedIndex=index;return true;
 }
 function pause(){previousTime=null}
 function advance(time,active=true){
  if(disposed||!active){pause();return false}
  if(!Number.isFinite(time))return false;
  if(displayedIndex<0){
   // A slow original title still gets its full first five seconds. If that
   // asset fails, the first available upload is a valid nonblank fallback.
   const first=entries[0].ready?0:entries[0].failed?entries.findIndex(entry=>entry.ready):-1;
   if(first<0){previousTime=time;return false}
   elapsedMs=first*CINEMA_SLIDE_MS;attemptedSlot=first;previousTime=time;
   return present(first);
  }
  if(previousTime!==null)elapsedMs+=Math.max(0,time-previousTime);
  previousTime=time;
  const slot=Math.floor(elapsedMs/CINEMA_SLIDE_MS);
  if(slot===attemptedSlot)return false;
  attemptedSlot=slot;
  // An unavailable slot holds the last valid image. A late load waits for
  // its next complete slot instead of flashing for part of five seconds.
  return present(slot%entries.length);
 }
 function dispose(){
  if(disposed)return;disposed=true;pause();
  for(const entry of entries){entry.unwatch?.();entry.unwatch=null;entry.image=null}
 }
 return {advance,pause,dispose,state:()=>({disposed,paused:previousTime===null,elapsedMs,displayedIndex,
  scheduledIndex:Math.floor(elapsedMs/CINEMA_SLIDE_MS)%entries.length,periodMs:entries.length*CINEMA_SLIDE_MS,
  entries:entries.map(({id,ready,failed})=>({id,ready,failed}))})};
}
