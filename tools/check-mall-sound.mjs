import {readFileSync} from 'node:fs';
import assert from 'node:assert/strict';
import {arcadeVolume,createMallSound} from '../dist/mall-sound.mjs';
import {RISE,arcadeForEra} from '../dist/plan.mjs';
import {castleArcadeBounds,castleFeaturedGames} from '../dist/castle-arcade-plan.mjs';

const [w,n,e,s]=castleArcadeBounds,cx=(w+e)/2,cz=(n+s)/2;
for(const era of ['brick','photo']){
 const room=arcadeForEra(era),other=arcadeForEra(era==='brick'?'photo':'brick');
 assert.equal(arcadeVolume(...room.soundCenter,2*RISE,false,false,era),1,'Time-Out sound follows its '+era+' room');
 assert.equal(arcadeVolume(...other.soundCenter,2*RISE,false,false,era),0,'No arcade ambience remains at the inactive room');
 assert.equal(arcadeVolume(...room.soundCenter,2*RISE,true,false,era),0,'The outdoor audio guard remains in '+era);
}
assert.equal(arcadeVolume(...arcadeForEra('photo').soundCenter,2*RISE,false),1,'The legacy call defaults to the current later-era room');
assert.equal(arcadeVolume(251,212,2*RISE,true),0,'The old outdoor audio guard remains');
assert.equal(arcadeVolume(cx,cz,0,true),0,'Castle coordinates alone cannot enable the hidden 1880s arcade');
const centerVolume=arcadeVolume(cx,cz,0,true,true);
assert(centerVolume>0&&centerVolume<=1);
for(const [x,z] of [[w+1,n+1],[e-1,s-1],...castleFeaturedGames.map(game=>game.approach)]){
 const volume=arcadeVolume(x,z,0,true,true);
 assert(volume>.012&&volume<centerVolume,'Castle corners and playable cabinets receive softly attenuated ambience');
}

// Exercise the real synthesizer with recording Web Audio adapters. Audio must
// start after interaction, play arcade phrases without a movement noise buffer, and stop on mute.
const calls={contexts:0,buffers:0,starts:[]};
const parameter=()=>({value:0,setValueAtTime(value){this.value=value},exponentialRampToValueAtTime(value){this.value=value}});
function node(){return {connect(destination){this.output=destination},disconnect(){}}}
function source(kind){
 return {...node(),playbackRate:parameter(),frequency:parameter(),
  start(time){calls.starts.push({kind,time,filter:this.output.frequency.value})},
  stop(){this.onended?.()}};
}
let audio;
class AudioContext {
 constructor(){calls.contexts++;audio=this;this.currentTime=0;this.sampleRate=8000;this.state='suspended';this.destination=node()}
 createMediaElementSource(){return node()}
 createGain(){return {...node(),gain:parameter()}}
 createBuffer(channels,length){calls.buffers++;const data=new Float32Array(length);return {getChannelData:()=>data}}
 createBufferSource(){return source('footstep')}
 createBiquadFilter(){return {...node(),frequency:parameter()}}
 createOscillator(){return source('arcade')}
 async resume(){this.state='running'}
 async suspend(){this.state='suspended'}
}
const previousWindow=globalThis.window;
try{
 const prefs=new Map();
 globalThis.window={AudioContext,localStorage:{getItem:k=>prefs.get(k),setItem:(k,v)=>prefs.set(k,v)}};
 const tracks=readFileSync(new URL('../dist/index.html',import.meta.url),'utf8').match(/data-tracks="([^"]+)"/)[1];
 const handlers=new Map(),played=[];
 const player={paused:true,dataset:{tracks},currentTime:0,addEventListener:(k,f)=>handlers.set(k,f),
  play(){this.paused=false;played.push(this.src);return Promise.resolve()},pause(){this.paused=true}};
 const sound=createMallSound(player);assert.equal(sound.enabled,true);
 const primaryEnded=handlers.get('ended');
 sound.update(cx,cz,0,true,true);
 assert.equal(calls.contexts,0,'There is no audio allocation before Sound on');
 sound.start();
 for(let i=0;i<3;i++){player.paused=true;handlers.get('ended')()}
 const order=tracks.split(' ');assert.deepEqual(played,[...order,order[0]]);
 player.currentTime=17;
 audio.currentTime=.3;sound.update(cx,cz,0,true,true);
 assert.equal(calls.starts.filter(event=>event.kind==='arcade').length,1,'Castle schedules the existing synthesized arcade phrase');
 audio.currentTime=.32;sound.update(cx,cz,0,true,true);sound.update(cx,cz,0,true,true);
 const steps=calls.starts.filter(event=>event.kind==='footstep');
 assert.equal(steps.length,0,'Walking is silent');
 const arcadeCount=calls.starts.filter(event=>event.kind==='arcade').length;
 audio.currentTime=10;sound.update(cx,cz,0,true,false);
 assert.equal(calls.starts.filter(event=>event.kind==='arcade').length,arcadeCount,'Removing Castle context silences the arcade in the 1880s or gardens');
 audio.currentTime=11;sound.update(...arcadeForEra('photo').soundCenter,2*RISE,false);
 assert.equal(calls.starts.filter(event=>event.kind==='arcade').length,arcadeCount+1,'The legacy Time-Out call signature still plays in the selected default room');
 audio.currentTime=13;sound.update(...arcadeForEra('brick').soundCenter,2*RISE,false,false,'brick');
 assert.equal(calls.starts.filter(event=>event.kind==='arcade').length,arcadeCount+2,'The explicit original-era sound center still plays');
 const beforeMute=calls.starts.length;
 assert.equal(await sound.toggle(),false);audio.currentTime=12;sound.update(cx,cz,0,true,true);
 assert.equal(calls.starts.length,beforeMute,'Sound off suppresses footsteps and arcade phrases');
 assert.equal(player.paused,true);assert.equal(createMallSound(player).enabled,false,'Mute survives reload');
 assert.equal(await sound.toggle(),true);assert.equal(player.currentTime,17);assert.equal(player.paused,false);
 assert.equal(calls.contexts,1);assert.equal(calls.buffers,0,'Walking noise requires no audio buffer');
 // The roof cassette reuses this same media element and context. Pausing
 // the mix must survive unrelated input and must not mute arcade ambience.
 assert.equal(sound.trackCount,3);assert.equal(sound.playTrack(2),true);
 assert.equal(player.src,order[2]);assert.equal(sound.trackIndex,2);assert.equal(sound.musicPlaying,true);
 assert.equal(sound.playTrack(-1),false);assert.equal(sound.playTrack(3),false);assert.equal(sound.trackIndex,2);
 player.currentTime=41;sound.pauseMusic();sound.start();
 assert.equal(player.paused,true,'Input does not resume a deliberately paused cassette');assert.equal(sound.enabled,true);
 sound.resumeMusic();assert.equal(player.currentTime,41,'Cassette Play resumes at the paused position');
 assert.equal(sound.musicPlaying,true);sound.pauseMusic();
 const pausedAttempts=played.length;
 sound.playTrack(1,{preservePlayback:true});sound.start();
 assert.equal(sound.trackIndex,1);assert.equal(player.paused,true);assert.equal(played.length,pausedAttempts,'Car selection retains intentional pause');
 sound.resumeMusic();assert.equal(sound.musicPlaying,true);
 sound.playTrack(2);player.paused=true;primaryEnded();assert.equal(sound.trackIndex,0,'Track selection still wraps the complete soundtrack');
 await sound.toggle();assert.equal(sound.enabled,false);
 const mutedAttempts=played.length;
 sound.playTrack(2,{preservePlayback:true});sound.start();
 assert.equal(sound.trackIndex,2);assert.equal(sound.enabled,false);assert.equal(player.paused,true);assert.equal(played.length,mutedAttempts,'Car selection retains saved mute');
 sound.resumeMusic();assert.equal(sound.enabled,true,'Explicit cassette Play can turn Sound on');
 assert.equal(prefs.get('galleria-sound-muted'),'0');assert.equal(calls.contexts,1);
 await sound.toggle();
}finally{
 if(previousWindow===undefined)delete globalThis.window;else globalThis.window=previousWindow;
}
console.log('Mall sound passed: silent walking, Time-Out and Castle ambience, no coordinate-only 1880s leak, three-track loop, cassette selection/pause/resume, saved mute, and one audio context.');
