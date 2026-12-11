// Only these saves belong to a playthrough. Preferences and unrelated origin
// data are deliberately outside this allowlist.
export const GAMEPLAY_STORAGE_KEYS=Object.freeze([
 'galleria-exploration-v1','galleria-world-damage-v1',
 'galleria.canyon-relay.best','galleria.felix-pinball.best'
]);
export const NEW_GAME_HISTORY_KEY='galleriaNewGameV1';
const own=(value,key)=>Object.prototype.hasOwnProperty.call(value,key);
const record=value=>value&&typeof value==='object'&&!Array.isArray(value);
const failure=(code,restored=true)=>({ok:false,code,restored,rollback:()=>restored});

// Synchronous so no input/frame callback can run between the snapshot and
// verified clear. The caller suspends existing save owners before using it.
// Raw strings also cover older, malformed and future-version gameplay saves.
export function clearGameplayStorage(storage){
 try{
  if(!storage||!['getItem','setItem','removeItem'].every(name=>typeof storage[name]==='function'))
   return failure('storage-unavailable');
 }catch{return failure('storage-unavailable')}
 const before=new Map();
 try{
  for(const key of GAMEPLAY_STORAGE_KEYS){
   const value=storage.getItem(key);
   if(value!==null&&typeof value!=='string')throw new TypeError('Invalid storage value');
   before.set(key,value);
  }
 }catch{return failure('storage-read-failed')}
 let restored=false;
 function rollback(){
  if(restored)return true;
  for(const [key,value] of before){
   try{
    if(storage.getItem(key)===value)continue;
    if(value===null)storage.removeItem(key);else storage.setItem(key,value);
   }catch{/* Attempt every key, then report whether the whole snapshot survived. */}
  }
  try{restored=[...before].every(([key,value])=>storage.getItem(key)===value)}catch{restored=false}
  return restored;
 }
 try{
  for(const key of GAMEPLAY_STORAGE_KEYS)storage.removeItem(key);
  if(GAMEPLAY_STORAGE_KEYS.some(key=>storage.getItem(key)!==null))throw new Error('Storage clear was not applied');
 }catch{return {ok:false,code:'storage-clear-failed',restored:rollback(),rollback}}
 return {ok:true,rollback};
}

export function newGameURL(href){
 const url=new URL(href);
 url.searchParams.set('finish','1980s');url.searchParams.set('time','day');url.hash='elevator-court';
 return url.href;
}

export function validateNewGamePreferences(value){
 if(!record(value)||!['sound','graphics','touchLook'].every(key=>own(value,key))||!record(value.sound))return null;
 const sound=value.sound;
 if(!['enabled','paused','trackIndex'].every(key=>own(sound,key))||typeof sound.enabled!=='boolean'||typeof sound.paused!=='boolean'||
  !Number.isInteger(sound.trackIndex)||sound.trackIndex<0||sound.trackIndex>3||
  !['original','balanced','performance'].includes(value.graphics)||!['camera','drag'].includes(value.touchLook))return null;
 return Object.freeze({sound:Object.freeze({enabled:sound.enabled,paused:sound.paused,trackIndex:sound.trackIndex}),
  graphics:value.graphics,touchLook:value.touchLook});
}
function handoff(state){
 if(!record(state)||!own(state,NEW_GAME_HISTORY_KEY))return null;
 const saved=state[NEW_GAME_HISTORY_KEY];
 if(!record(saved)||saved.version!==1||!own(saved,'previousState'))return null;
 const preferences=validateNewGamePreferences(saved.preferences);
 return preferences?{preferences,previousState:saved.previousState}:null;
}

// A one-shot history handoff preserves even visit-only preferences without
// storing new gameplay data or changing the existing preference keys.
export function prepareNewGameHistory({history,href,preferences}={}){
 const clean=validateNewGamePreferences(preferences);
 if(!clean)return failure('invalid-preferences');
 let previousState,url;
 try{
  if(!history||typeof history.replaceState!=='function')return failure('history-unavailable');
  previousState=history.state;url=newGameURL(href);
 }catch{return failure('history-unavailable')}
 if(handoff(previousState))return failure('restart-pending');
 let restored=false;
 function rollback(){
  if(restored)return true;
  try{
   history.replaceState(previousState,'',href);
   restored=!handoff(history.state);return restored;
  }catch{return false}
 }
 try{
  history.replaceState({[NEW_GAME_HISTORY_KEY]:{version:1,preferences:clean,previousState}},'',url);
  const saved=handoff(history.state);
  if(!saved||JSON.stringify(saved.preferences)!==JSON.stringify(clean))throw new Error('History handoff was not applied');
 }catch{return {ok:false,code:'history-write-failed',restored:rollback(),rollback}}
 return {ok:true,url,rollback};
}

export function consumeNewGamePreferences(history){
 try{
  const saved=handoff(history?.state);
  if(!saved||typeof history.replaceState!=='function')return null;
  history.replaceState(saved.previousState,'');
  // Do not apply a handoff if a blocked history operation left it replayable.
  return handoff(history.state)?null:saved.preferences;
 }catch{return null}
}
