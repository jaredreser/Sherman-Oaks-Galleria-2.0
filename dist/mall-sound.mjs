// All sounds are synthesized after the visitor opts in. The scene clock advances
// the arcade sequence, so there are no background timers or downloaded recordings.
import {SCALE,RISE,inside,outer,groundCourtOutline,arcade} from './plan.mjs';
import {castleArcadeBounds} from './castle-arcade-plan.mjs';

const carpetBorder=groundCourtOutline.map(([x,z])=>[155+(x-155)*1.23,205+(z-205)*1.17]);
const castleCenterX=(castleArcadeBounds[0]+castleArcadeBounds[2])/2;
const castleCenterZ=(castleArcadeBounds[1]+castleArcadeBounds[3])/2;
export function acousticSurface(x,z,y,original,outdoors,castle=false){
 if(castle)return 'carpet';
 if(outdoors||y<-.2)return 'concrete';
 const floor=Math.max(0,Math.min(2,Math.round(y/RISE)));
 if(floor===2&&inside(x,z,arcade.poly))return 'carpet';
 if(!original||!inside(x,z,outer[floor]))return 'tile';
 if(floor===0&&inside(x,z,carpetBorder))return 'brick';
 return 'carpet';
}
export function arcadeVolume(x,z,y,outdoors,castle=false){
 if(outdoors&&!castle)return 0;
 const range=castle?Math.hypot((x-castleCenterX)*SCALE,(z-castleCenterZ)*SCALE,y*3.5):
  Math.hypot((x-251)*SCALE,(z-212)*SCALE,(y-2*RISE)*3.5);
 const near=Math.max(0,1-range/(castle?26:21));
 return near*near;
}
export function createMallSound(){
 let context,master,noise,enabled=false,nextCall=0,note=0,stride=0,nextStep=0;
 async function toggle(){
  if(enabled){
   enabled=false;master.gain.value=0;await context.suspend();return false;
  }
  if(!context){
   const Audio=window.AudioContext||window.webkitAudioContext;
   if(!Audio)return false;
   context=new Audio();master=context.createGain();master.connect(context.destination);
   noise=context.createBuffer(1,Math.ceil(context.sampleRate*.14),context.sampleRate);
   const samples=noise.getChannelData(0);
   for(let i=0;i<samples.length;i++)samples[i]=Math.random()*2-1;
  }
  await context.resume();enabled=true;master.gain.value=.44;stride=0;nextCall=context.currentTime+.2;
  return true;
 }
 function pulse(source,filter,time,volume,duration){
  const gain=context.createGain();source.connect(filter);filter.connect(gain);gain.connect(master);
  gain.gain.setValueAtTime(.00001,time);
  gain.gain.exponentialRampToValueAtTime(Math.max(.00002,volume),time+.007);
  gain.gain.exponentialRampToValueAtTime(.00001,time+duration);
  source.onended=()=>{source.disconnect();filter.disconnect();gain.disconnect()};
  source.start(time);source.stop(time+duration);
 }
 function foot(time,texture,reflection=false){
  const soft=texture==='carpet',src=context.createBufferSource(),filter=context.createBiquadFilter();
  src.buffer=noise;src.playbackRate.value=.7+Math.random()*.14;
  filter.type='lowpass';filter.frequency.value=soft?560:texture==='tile'?3000:1550;
  pulse(src,filter,time,reflection?.035:soft?.12:.21,soft?.07:.108);
 }
 function call(time,volume){
  // Original attract-mode phrases, alternating a low descending sweep and bright bleeps.
  const pitches=[116,349,466,523,131,587,392];
  const freq=pitches[note%pitches.length],sweep=freq<140;
  const osc=context.createOscillator(),filter=context.createBiquadFilter();
  osc.type=sweep?'sawtooth':'square';osc.frequency.setValueAtTime(freq,time);
  osc.frequency.exponentialRampToValueAtTime(sweep?53:freq*1.015,time+(sweep?.28:.08));
  filter.type='lowpass';filter.frequency.value=550+volume*1650;
  pulse(osc,filter,time,(sweep?.065:.032)*volume,sweep?.31:.115);
  note++;nextCall=time+[.21,.39,.17,1.45,.62,.25,1.9][(note-1)%7];
 }
 return {toggle,get enabled(){return enabled},update(distance,x,z,y,original,outdoors,castle=false){
  if(!enabled||context.state!=='running')return;
  const t=context.currentTime;
  stride+=Math.min(distance,.6);
  if(distance>0&&stride>=.78&&t>=nextStep){
   stride=0;nextStep=t+.24;
   const surface=acousticSurface(x,z,y,original,outdoors,castle);foot(t,surface);
   if(surface==='tile')foot(t+.088,surface,true);
  }
  if(t>=nextCall){
   const volume=arcadeVolume(x,z,y,outdoors,castle);
   if(volume>.012)call(t,volume);else nextCall=t+.18;
  }
 }};
}
