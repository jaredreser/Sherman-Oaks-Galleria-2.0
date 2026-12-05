import assert from 'node:assert/strict';
import {acousticSurface,arcadeVolume,createMallSound} from '../dist/mall-sound.mjs';
import {RISE} from '../dist/plan.mjs';
import {castleArcadeBounds,castleFeaturedGames} from '../dist/castle-arcade-plan.mjs';

const [w,n,e,s]=castleArcadeBounds,cx=(w+e)/2,cz=(n+s)/2;
assert.equal(acousticSurface(251,212,2*RISE,false,false),'carpet');
assert.equal(arcadeVolume(251,212,2*RISE,false),1,'Time-Out retains its original sound center');
assert.equal(arcadeVolume(251,212,2*RISE,true),0,'The old outdoor audio guard remains');
for(const original of [true,false]){
 assert.equal(acousticSurface(cx,cz,0,original,true,true),'carpet','Castle carpet overrides its regional outdoor classification');
 assert.equal(acousticSurface(cx,cz,0,original,true),'concrete','A missing Castle context cannot leak carpet into the 1880s');
}
assert.equal(arcadeVolume(cx,cz,0,true),0,'Castle coordinates alone cannot enable the hidden 1880s arcade');
const centerVolume=arcadeVolume(cx,cz,0,true,true);
assert(centerVolume>0&&centerVolume<=1);
for(const [x,z] of [[w+1,n+1],[e-1,s-1],...castleFeaturedGames.map(game=>game.approach)]){
 const volume=arcadeVolume(x,z,0,true,true);
 assert(volume>.012&&volume<centerVolume,'Castle corners and playable cabinets receive softly attenuated ambience');
}

// Exercise the real synthesizer with recording Web Audio adapters. Audio must
// remain opt-in, use the existing noise buffer and phrases, and stop on mute.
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
 globalThis.window={AudioContext};
 const sound=createMallSound();
 sound.update(1,cx,cz,0,false,true,true);
 assert.equal(calls.contexts,0,'There is no audio allocation before Sound on');
 assert.equal(await sound.toggle(),true);
 audio.currentTime=.3;sound.update(0,cx,cz,0,false,true,true);
 assert.equal(calls.starts.filter(event=>event.kind==='arcade').length,1,'Castle schedules the existing synthesized arcade phrase');
 audio.currentTime=.32;sound.update(.5,cx,cz,0,false,true,true);sound.update(.5,cx,cz,0,false,true,true);
 const steps=calls.starts.filter(event=>event.kind==='footstep');
 assert.equal(steps.length,1,'Carpet produces one soft step without a tile echo');
 assert.equal(steps[0].filter,560);
 const arcadeCount=calls.starts.filter(event=>event.kind==='arcade').length;
 audio.currentTime=10;sound.update(0,cx,cz,0,true,true,false);
 assert.equal(calls.starts.filter(event=>event.kind==='arcade').length,arcadeCount,'Removing Castle context silences the arcade in the 1880s or gardens');
 audio.currentTime=11;sound.update(0,251,212,2*RISE,false,false);
 assert.equal(calls.starts.filter(event=>event.kind==='arcade').length,arcadeCount+1,'The legacy Time-Out call signature still plays');
 const beforeMute=calls.starts.length;
 assert.equal(await sound.toggle(),false);audio.currentTime=12;sound.update(1,cx,cz,0,false,true,true);
 assert.equal(calls.starts.length,beforeMute,'Sound off suppresses footsteps and arcade phrases');
 assert.equal(await sound.toggle(),true);
 assert.equal(calls.contexts,1);assert.equal(calls.buffers,1,'Both arcades share the existing synthesized footstep buffer');
 await sound.toggle();
}finally{
 if(previousWindow===undefined)delete globalThis.window;else globalThis.window=previousWindow;
}
console.log('Mall sound passed: unchanged Time-Out acoustics, Castle carpet and ambience, no coordinate-only 1880s leak, opt-in synthesis, mute and shared buffer reuse.');
