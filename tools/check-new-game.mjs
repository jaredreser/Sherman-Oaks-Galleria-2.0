// Exercise the production reset transaction and controller with isolated
// browser adapters. Actual DOM confirmation/reload is reviewed separately.
import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
import vm from 'node:vm';
import {GAMEPLAY_STORAGE_KEYS,NEW_GAME_HISTORY_KEY,clearGameplayStorage,newGameURL,
 prepareNewGameHistory,consumeNewGamePreferences,validateNewGamePreferences} from '../dist/new-game.mjs';
import {createExplorationProgress} from '../dist/exploration-progress.mjs';
import {explorationCatalog} from '../dist/exploration-catalog.mjs';
import {createWorldDamage,WORLD_DAMAGE_STORAGE_KEY} from '../dist/world-damage.mjs';
import {createTimeTravelState} from '../dist/time-travel.mjs';
import {fleetHomes,createDriveState} from '../dist/driving.mjs';
import {vehicleUnlockSteps} from '../dist/vehicle-unlocks.mjs';
import {createMallSound} from '../dist/mall-sound.mjs';

const preferences={sound:{enabled:false,paused:true,trackIndex:3},graphics:'performance',touchLook:'drag'};
const initialURL='https://example.test/?finish=2000s&time=retrowave&campaign=friend#time-machine';
const savedValues=Object.fromEntries(GAMEPLAY_STORAGE_KEYS.map((key,index)=>[key,index===0?'{malformed legacy save':String(index*100)]));
const unrelated={'galleria-sound-muted':'1','galleria-graphics-v1':'performance','galleria-touch-look-v1':'drag','unrelated-app-data':'keep'};
function memory(values={}){
 const data=new Map(Object.entries(values)),writes=[];
 return {data,writes,getItem:key=>data.get(key)??null,
  setItem(key,value){writes.push(['set',key,String(value)]);data.set(key,String(value))},
  removeItem(key){writes.push(['remove',key]);data.delete(key)}};
}
function browserHistory(location,state={referrer:'visitor-guide'}){
 return {state,replaceState(next,title,url){this.state=structuredClone(next);if(url!==undefined)location.href=new URL(url,location.href).href}};
}
const originalSnapshot=storage=>Object.fromEntries(storage.data);
const body={halfLength:6.55,halfWidth:1.65,height:3.9};
const damageOptions={resolution:32,bounds:[0,0,320,320],saveDelay:5};
const pose={x:130,z:200,y:0,yaw:Math.PI/2};

// All gameplay keys are cleared, even malformed values. Settings and other
// applications' data are not touched; rollback preserves raw bytes.
{
 const storage=memory({...savedValues,...unrelated}),before=originalSnapshot(storage);
 const result=clearGameplayStorage(storage);assert(result.ok);
 for(const key of GAMEPLAY_STORAGE_KEYS)assert.equal(storage.getItem(key),null,key);
 assert.deepEqual(originalSnapshot(storage),unrelated);
 assert(result.rollback());assert.deepEqual(originalSnapshot(storage),before);
 assert(result.rollback(),'Rollback can be called again safely');
}
for(const fault of ['throw','silent']){
 const storage=memory({...savedValues,...unrelated}),before=originalSnapshot(storage),remove=storage.removeItem;
 storage.removeItem=key=>{if(key===GAMEPLAY_STORAGE_KEYS[2]){if(fault==='throw')throw Error('denied');return}remove(key)};
 const result=clearGameplayStorage(storage);
 assert.equal(result.ok,false);assert.equal(result.code,'storage-clear-failed');assert(result.restored);
 assert.deepEqual(originalSnapshot(storage),before,'Partial deletion is rolled back after '+fault+' failure');
}
{
 const storage=memory(savedValues);storage.getItem=()=>{throw Error('denied')};
 assert.equal(clearGameplayStorage(storage).code,'storage-read-failed');assert.equal(storage.writes.length,0);
 assert.equal(clearGameplayStorage(null).code,'storage-unavailable');
 const result=clearGameplayStorage(memory(unrelated));assert(result.ok,'An already fresh game can be restarted');
}

// Canonical start overrides prior eras and destinations while retaining
// unrelated link parameters. Preference handoff is validated and one-shot.
{
 const url=new URL(newGameURL(initialURL));
 assert.equal(url.searchParams.get('finish'),'1980s');assert.equal(url.searchParams.get('time'),'day');
 assert.equal(url.hash,'#elevator-court');assert.equal(url.searchParams.get('campaign'),'friend');
 const location={href:initialURL},history=browserHistory(location),before=structuredClone(history.state);
 assert(prepareNewGameHistory({history,href:location.href,preferences}).ok);
 assert.equal(prepareNewGameHistory({history,href:location.href,preferences}).code,'restart-pending');
 assert.deepEqual(consumeNewGamePreferences(history),preferences);assert.deepEqual(history.state,before);
 assert.equal(consumeNewGamePreferences(history),null,'An ordinary subsequent refresh cannot replay the handoff');
 const rollback=prepareNewGameHistory({history,href:initialURL,preferences});assert(rollback.ok);assert(rollback.rollback());
 assert.equal(location.href,initialURL);assert.deepEqual(history.state,before);
}
for(const patch of [{graphics:'ultra'},{touchLook:'reverse'},{sound:{enabled:1,paused:true,trackIndex:1}},
 {sound:{enabled:true,paused:false,trackIndex:4}},{sound:{enabled:true,paused:false,trackIndex:-1}},
 {sound:{enabled:true,paused:false,trackIndex:1.5}}])assert.equal(validateNewGamePreferences({...preferences,...patch}),null);
{
 const malformed=browserHistory({href:initialURL},{[NEW_GAME_HISTORY_KEY]:{version:2,preferences,previousState:null}});
 const before=structuredClone(malformed.state);assert.equal(consumeNewGamePreferences(malformed),null);assert.deepEqual(malformed.state,before);
 const blocked=browserHistory({href:initialURL});blocked.replaceState=()=>{throw Error('blocked')};
 assert.equal(prepareNewGameHistory({history:blocked,href:initialURL,preferences}).ok,false);
}

// The actual controller is extracted intact. Storage, progress and destruction
// are real production implementations; only browser/navigation adapters vary.
const source=await readFile(new URL('../dist/walk.mjs',import.meta.url),'utf8');
const start=source.indexOf('function startNewGame(){'),end=source.indexOf("\n$('find-car').onclick",start);
assert(start>=0&&end>start,'Production reset controller remains available');
const controller=source.slice(start,end);
function fixture({failure=null}={}){
 const storage=memory({...unrelated,'galleria.canyon-relay.best':'900','galleria.felix-pinball.best':'2000'});
 const progress=createExplorationProgress({catalog:explorationCatalog,storage});
 progress.discover('areas',explorationCatalog.areas[0].id);progress.discover('eggs','roof-mixtape');
 const worldDamage=createWorldDamage({...damageOptions,storage});
 for(const era of ['brick','photo','modern']){worldDamage.setEra(era);assert(worldDamage.carveSegment(pose,{...pose,x:160},body))}
 worldDamage.flush();
 const location={href:initialURL},history=browserHistory(location),events=[];
 let reloads=0;
 location.reload=()=>{
  reloads++;events.push('reload');
  // Real beforeunload/blur/pagehide save owners must not refill a deleted save.
  progress.discover('areas',explorationCatalog.areas[1].id);progress.flush();worldDamage.flush();
  if(failure==='reload')throw Error('reload unavailable');
  for(const key of GAMEPLAY_STORAGE_KEYS)assert.equal(storage.getItem(key),null,'No stale save at reload: '+key);
 };
 const ctx={window:{history,location,localStorage:storage},progress,worldDamage,
  prepareNewGameHistory,clearGameplayStorage,restartingGame:false,
  sound:{enabled:preferences.sound.enabled,musicPaused:preferences.sound.paused,trackIndex:preferences.sound.trackIndex},
  graphicsSettings:{profile:()=>({id:preferences.graphics})},touchLookSettings:{mode:()=>preferences.touchLook},
  releaseMovement(){events.push('release')},
  closeArcadeGames(){events.push('close');storage.setItem('galleria.felix-pinball.best','2500')}};
 if(failure==='storage'){
  const remove=storage.removeItem;let thrown=false;
  storage.removeItem=key=>{if(key===WORLD_DAMAGE_STORAGE_KEY&&!thrown){thrown=true;throw Error('delete blocked')}remove(key)};
 }
 if(failure==='history')history.replaceState=()=>{throw Error('history blocked')};
 vm.createContext(ctx);vm.runInContext(controller+'\nglobalThis.start=startNewGame;',ctx);
 return {storage,progress,worldDamage,location,history,ctx,events,get reloads(){return reloads}};
}
{
 const f=fixture(),result=f.ctx.start();assert(result.ok);assert(f.ctx.restartingGame);
 assert.deepEqual(f.events,['release','close','reload']);assert.equal(f.reloads,1);
 assert.equal(f.ctx.start().ok,false);assert.equal(f.reloads,1,'Duplicate confirmation cannot start a second reload');
 await new Promise(resolve=>setTimeout(resolve,20));
 for(const key of GAMEPLAY_STORAGE_KEYS)assert.equal(f.storage.getItem(key),null,'Delayed save remains suspended: '+key);
 assert.deepEqual(originalSnapshot(f.storage),unrelated);
 const restoredPreferences=consumeNewGamePreferences(f.history);
 assert.deepEqual(restoredPreferences,{...preferences,sound:{enabled:true,paused:false,trackIndex:preferences.sound.trackIndex}});
 assert.deepEqual(f.history.state,{referrer:'visitor-guide'});
 // Exercise the new document's real sound initialization. Previously saved
 // mute and cassette pause must not silence a fresh game or its next reload.
 const previousWindow=globalThis.window;
 try{
  globalThis.window={localStorage:f.storage};
  const player={dataset:{tracks:'one two three four'},paused:true,addEventListener(){},
   play(){this.paused=false;return Promise.resolve()},pause(){this.paused=true}};
  const sound=createMallSound(player,{initialState:restoredPreferences.sound});
  assert.equal(sound.enabled,true);assert.equal(sound.musicPaused,false);assert.equal(player.muted,false);
  assert.equal(player.paused,true,'Playback still waits for the first permitted user interaction');
  assert.equal(f.storage.getItem('galleria-sound-muted'),'0','Successful restart replaces the old mute preference');
  sound.start();assert.equal(player.paused,false);assert.equal(player.src,'four','The selected soundtrack is preserved');
  assert.equal(createMallSound(player).enabled,true,'An ordinary refresh after reset still starts with sound enabled');
 }finally{if(previousWindow===undefined)delete globalThis.window;else globalThis.window=previousWindow}
 const fresh=createExplorationProgress({catalog:explorationCatalog,storage:f.storage});
 assert.equal(fresh.snapshot().totalFound,0);assert.equal(fresh.snapshot().percent,0);assert.deepEqual(fresh.snapshot().unlockedVehicles,[]);
 const cars=fleetHomes.map(home=>({...createDriveState(home),available:fresh.isVehicleUnlocked(home.id||(home.profile==='DeLorean'?'delorean':null))}));
 assert.equal(cars.filter(car=>car.available).length,42);assert.equal(cars.filter(car=>!car.available).length,16);
 for(const reward of vehicleUnlockSteps)assert.equal(fresh.isVehicleUnlocked(reward.id),false,reward.id+' returns to its milestone gate');
 const freshDamage=createWorldDamage({...damageOptions,storage:f.storage});
 assert.equal(freshDamage.stats.storedCells,0);assert.deepEqual(createTimeTravelState(),{era:'brick',switches:0,unlocked:false});
 freshDamage.dispose();f.worldDamage.dispose();
}
for(const failure of ['storage','history','reload']){
 const f=fixture({failure}),oldState=structuredClone(f.history.state),oldDiscoveries=f.progress.snapshot().discovered;
 const result=f.ctx.start();assert.equal(result.ok,false,failure);assert.equal(f.ctx.restartingGame,false);
 assert.equal(f.reloads,failure==='reload'?1:0,'A failed preparation never navigates');
 assert.equal(f.location.href,initialURL);assert.deepEqual(f.history.state,oldState);
 for(const [key,value] of Object.entries(unrelated))assert.equal(f.storage.getItem(key),value,'Failed restart preserves preferences: '+key);
 assert.equal(f.storage.getItem('galleria.felix-pinball.best'),'2500','The score finalized on arcade close survives rollback');
 for(const key of GAMEPLAY_STORAGE_KEYS)assert.notEqual(f.storage.getItem(key),null,'Saved game restored: '+key);
 for(const id of oldDiscoveries.areas)assert(f.progress.has('areas',id));
 assert(f.progress.has('eggs','roof-mixtape'));assert(f.worldDamage.stats.storedCells>0);
 f.progress.discover('areas',explorationCatalog.areas[2].id);assert(f.progress.flush(),'A failed restart releases the progress save lock');
 const restored=createExplorationProgress({catalog:explorationCatalog,storage:f.storage});assert(restored.has('areas',explorationCatalog.areas[2].id));
 f.worldDamage.setEra('brick');f.worldDamage.carveSegment({...pose,z:240},{...pose,x:160,z:240},body);
 assert(f.worldDamage.flush(),'A failed restart releases the damage save lock');f.worldDamage.dispose();
}
console.log('New game passed: scoped four-key clear, raw rollback, storage/history/reload failures with preferences intact, one-shot graphics/touch/track handoff, sound on and unpaused after reset and reload, gesture-started playback, unchanged unrelated data, arcade-close ordering, duplicate protection, suppressed delayed/unload saves, 1980s/day arrival, clean discoveries, forty-two available vehicles and sixteen locked rewards, all-era scenery and time-travel reset.');
