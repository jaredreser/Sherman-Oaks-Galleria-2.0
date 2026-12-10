// Exercise the saved discovery gate and the actual shared audio player.
// Browser audio adapters record allocations/play attempts, not audible output.
import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
import {createCarMixtape} from '../dist/car-mixtape.mjs';
import {createMallSound} from '../dist/mall-sound.mjs';
import {createExplorationProgress} from '../dist/exploration-progress.mjs';
import {explorationCatalog} from '../dist/exploration-catalog.mjs';

const html=await readFile(new URL('../dist/index.html',import.meta.url),'utf8');
const tracks=html.match(/id="soundtrack"[^>]+data-tracks="([^"]+)"/)[1];
const trackPaths=tracks.split(' '),names=['Northridge','Reseda','Tarzana','Van Nuys'];
assert.deepEqual(trackPaths,['./music/galleria-1.mp3','./music/galleria-reseda.mp3','./music/saxophone-sunshine.mp3','./music/neon-sunset-drive.mp3']);
assert.match(html,/<audio id="soundtrack" preload="none"/,'The fourth song must not preload the soundtrack');
const element=()=>({hidden:true,textContent:'',title:'',attributes:new Map(),setAttribute(k,v){this.attributes.set(k,v)}});
const saved=new Map(),storage={getItem:k=>saved.get(k),setItem:(k,v)=>saved.set(k,v)};
const progress=createExplorationProgress({catalog:explorationCatalog,storage});
const settled=()=>Promise.resolve().then(()=>Promise.resolve());
const previousWindow=globalThis.window;
function audioFixture(muted=false){
 const preferences=new Map(muted?[['galleria-sound-muted','1']]:[]);
 const calls={contexts:0,mediaSources:0,plays:0},handlers=new Map();
 const player={dataset:{tracks},paused:true,muted:false,currentTime:0,src:'',
  addEventListener:(type,handler)=>handlers.set(type,handler),
  play(){calls.plays++;this.paused=false;return Promise.resolve()},pause(){this.paused=true}};
 const connectable=()=>({connect(){},gain:{value:0}});
 class AudioContext{
  constructor(){calls.contexts++;this.destination={};this.state='suspended'}
  createGain(){return connectable()}
  createMediaElementSource(node){assert.equal(node,player);calls.mediaSources++;return connectable()}
  resume(){this.state='running';return Promise.resolve()}
 }
 globalThis.window={AudioContext,localStorage:{getItem:k=>preferences.get(k),setItem:(k,v)=>preferences.set(k,v)}};
 return {player,calls,handlers,preferences,sound:createMallSound(player)};
}
let gateCases=0,playbackCases=0;
try{
 const main=audioFixture(),{sound,player,calls,handlers,preferences}=main;
 const button=element(),counter=element(),status=element();let driving=false,activations=0;
 let control=createCarMixtape({button,counter,status,sound,progress,isDriving:()=>driving,onActivate:()=>activations++});
 assert(button.hidden&&status.hidden);button.onclick();assert.equal(sound.trackIndex,0);gateCases++;
 driving=true;control.update();assert(button.hidden,'An undiscovered cassette cannot control car music');gateCases++;
 progress.discover('eggs','roof-mixtape-message');progress.discover('props','liquid-metal');
 control.update();button.onclick();assert(button.hidden,'The note and T-1000 cannot substitute for finding the cassette');
 assert.equal(calls.contexts,0);gateCases++;
 progress.discover('eggs','roof-mixtape');progress.flush();
 const restored=createExplorationProgress({catalog:explorationCatalog,storage});
 assert(restored.has('eggs','roof-mixtape'));
 control=createCarMixtape({button,counter,status,sound,progress:restored,isDriving:()=>driving,onActivate:()=>activations++});
 assert.equal(button.hidden,false);assert.equal(counter.textContent,'Northridge · 1/4');
 assert.match(status.textContent,/Song 1 of 4: Northridge\./);
 assert.equal(restored.has('eggs','after-hours-signal'),false,'Joint-trail completion is not required');
 assert.equal(calls.contexts,0,'Unlocking and rendering the selector do not create audio');gateCases++;

 sound.start();await settled();control.update();
 for(const index of [1,2,3,0]){
  button.onclick();await settled();
  assert.equal(sound.trackIndex,index);assert.equal(player.src,trackPaths[index]);
  assert.equal(counter.textContent,names[index]+' · '+(index+1)+'/4');
  const summary='Song '+(index+1)+' of 4: '+names[index]+'. Playing.';
  assert.equal(status.textContent,summary);assert.equal(button.attributes.get('aria-label'),'Next song. '+summary);
  assert(button.title.startsWith(summary));
  assert.equal(sound.musicPlaying,true);playbackCases++;
 }
 assert.equal(activations,4,'Each deliberate selector activation returns control to driving');
 player.paused=true;handlers.get('ended')();await settled();control.update();
 assert.equal(counter.textContent,'Reseda · 2/4');assert.match(status.textContent,/Reseda/);playbackCases++;
 sound.playTrack(3);await settled();control.update();
 assert.equal(counter.textContent,'Van Nuys · 4/4','Rooftop selection updates the car display');assert.match(status.textContent,/Van Nuys/);playbackCases++;

 sound.pauseMusic();control.update();const pausedPlays=calls.plays;
 button.onclick();await settled();sound.start();await settled();
 assert.equal(sound.trackIndex,0);assert.equal(sound.enabled,true);assert.equal(sound.musicPlaying,false);
 assert.equal(player.paused,true);assert.equal(calls.plays,pausedPlays,'Next song and ordinary input retain intentional pause');
 assert.match(status.textContent,/Paused/);playbackCases++;
 sound.resumeMusic();await settled();assert.equal(player.src,tracks.split(' ')[0]);assert(sound.musicPlaying);

 sound.toggle();const mutedPlays=calls.plays;
 button.onclick();await settled();sound.start();await settled();
 assert.equal(sound.trackIndex,1);assert.equal(sound.enabled,false);assert.equal(player.paused,true);
 assert.equal(preferences.get('galleria-sound-muted'),'1');assert.equal(calls.plays,mutedPlays);
 assert.match(status.textContent,/Sound off/);playbackCases++;
 sound.pauseMusic();button.onclick();await settled();
 assert.equal(sound.trackIndex,2);assert.equal(sound.enabled,false);assert.equal(calls.plays,mutedPlays);playbackCases++;
 sound.playTrack(0);await settled();
 assert(sound.enabled&&sound.musicPlaying,'Explicit rooftop Play/Next keeps its existing resume/unmute behavior');playbackCases++;
 assert.equal(calls.contexts,1);assert.equal(calls.mediaSources,1,'Every song shares the same media element and AudioContext');

 driving=false;control.update();assert(button.hidden&&status.hidden);
 const beforeExitClick=sound.trackIndex;button.onclick();assert.equal(sound.trackIndex,beforeExitClick,'A stale focused button cannot switch songs after exiting');gateCases++;
 driving=true;control.update();assert.equal(button.hidden,false);gateCases++;

 // A saved muted preference must also survive selection before any track has
 // loaded, rather than briefly constructing or starting a second audio path.
 const initialMute=audioFixture(true),muteButton=element(),muteCounter=element(),muteStatus=element();
 const mutedControl=createCarMixtape({button:muteButton,counter:muteCounter,status:muteStatus,sound:initialMute.sound,progress:restored,isDriving:()=>true});
 muteButton.onclick();muteButton.onclick();await settled();
 assert.equal(initialMute.sound.trackIndex,2);assert.equal(initialMute.sound.enabled,false);
 assert.deepEqual(initialMute.calls,{contexts:0,mediaSources:0,plays:0});
 initialMute.sound.toggle();await settled();mutedControl.update();
 assert.equal(initialMute.player.src,tracks.split(' ')[2]);assert.equal(initialMute.calls.contexts,1);assert.equal(initialMute.calls.mediaSources,1);playbackCases++;
 console.log(JSON.stringify({status:'PASS',gateCases,playbackCases,tracks:4,names,trackPaths,persistedCassetteGate:true,jointTrailNotRequired:true,pauseAndMutePreserved:true,automaticTrackDisplay:true,contextsPerPlayer:1,mediaSourcesPerPlayer:1,mutedBeforeLoadAllocations:0}));
}finally{
 if(previousWindow===undefined)delete globalThis.window;else globalThis.window=previousWindow;
}
