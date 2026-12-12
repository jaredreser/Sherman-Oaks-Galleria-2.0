import {SCALE,RISE,arcadeForEra} from './plan.mjs';
import {castleArcadeBounds} from './castle-arcade-plan.mjs';

const castleCenterX=(castleArcadeBounds[0]+castleArcadeBounds[2])/2;
const castleCenterZ=(castleArcadeBounds[1]+castleArcadeBounds[3])/2;
export function arcadeVolume(x,z,y,outdoors,castle=false,finish='photo'){
 if(outdoors&&!castle)return 0;
 const center=castle?null:arcadeForEra(finish).soundCenter;
 const range=castle?Math.hypot((x-castleCenterX)*SCALE,(z-castleCenterZ)*SCALE,y*3.5):
  Math.hypot((x-center[0])*SCALE,(z-center[1])*SCALE,(y-2*RISE)*3.5);
 const near=Math.max(0,1-range/(castle?26:21));
 return near*near;
}
export function createMallSound(player,{initialState}={}){
 const tracks=player.dataset.tracks.split(' ');
 const preference='galleria-sound-muted';
 let enabled=true;
 try{enabled=window.localStorage.getItem(preference)!=='1'}catch{}
 if(typeof initialState?.enabled==='boolean'){
  enabled=initialState.enabled;
  // A completed new game turns sound back on. Save that preference only
  // after the restart, so an ordinary later refresh cannot revive old mute.
  try{window.localStorage.setItem(preference,enabled?'0':'1')}catch{}
 }
 let context,master,note=0,nextCall=0,track=Number.isInteger(initialState?.trackIndex)&&initialState.trackIndex>=0&&initialState.trackIndex<tracks.length?initialState.trackIndex:0,
  loaded=false,failures=0,pending=null,musicPaused=initialState?.paused===true;
 player.muted=!enabled;
 function start(){
  if(!enabled||pending)return;
  if(!loaded){
   const AudioContext=window.AudioContext||window.webkitAudioContext;
   if(AudioContext){
    context=new AudioContext();
    master=context.createGain();master.gain.value=.44;master.connect(context.destination);
    const music=context.createGain();music.gain.value=.23;
    context.createMediaElementSource(player).connect(music);music.connect(context.destination);
   }else player.volume=.23;
   player.src=tracks[track];loaded=true;
  }
  // Both calls must begin during the gesture on browsers with autoplay limits.
  if(!musicPaused&&player.paused||context&&context.state!=='running'){
   const requests=[];
   if(context&&context.state!=='running')requests.push(context.resume());
   if(!musicPaused&&player.paused)requests.push(player.play());
   const attempt=Promise.allSettled(requests);
   pending=attempt;
   attempt.then(()=>{if(pending===attempt)pending=null});
  }
 }
 function next(){
  pending=null;track=(track+1)%tracks.length;player.src=tracks[track];start();
 }
 player.addEventListener('ended',next);
 player.addEventListener('playing',()=>{failures=0});
 player.addEventListener('error',()=>{if(enabled&&++failures<tracks.length)next()});
 function toggle(){
  enabled=!enabled;
  try{window.localStorage.setItem(preference,enabled?'0':'1')}catch{}
  player.muted=!enabled;
  if(master)master.gain.value=enabled ? .44 : 0;
  if(enabled){
   musicPaused=false;
   if(player.error){failures=0;player.load()}
   start();
  }else{pending=null;player.pause()}
  return enabled;
 }
 // The roof cassette controls the existing soundtrack. The unlocked car
 // selector can retain pause/mute while changing the same media element.
 function playTrack(index=track,{preservePlayback=false}={}){
  if(!Number.isInteger(index)||index<0||index>=tracks.length)return false;
  pending=null;if(!preservePlayback)musicPaused=false;track=index;failures=0;
  if(loaded){player.pause();player.src=tracks[track]}
  if(enabled)start();else if(!preservePlayback)toggle();
  return true;
 }
 function pauseMusic(){musicPaused=true;pending=null;player.pause()}
 function resumeMusic(){musicPaused=false;pending=null;if(!enabled)toggle();else start()}
 function pulse(source,filter,time,volume,duration){
  const gain=context.createGain();source.connect(filter);filter.connect(gain);gain.connect(master);
  gain.gain.setValueAtTime(.00001,time);
  gain.gain.exponentialRampToValueAtTime(Math.max(.00002,volume),time+.007);
  gain.gain.exponentialRampToValueAtTime(.00001,time+duration);
  source.onended=()=>{source.disconnect();filter.disconnect();gain.disconnect()};
  source.start(time);source.stop(time+duration);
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
 return {start,toggle,playTrack,pauseMusic,resumeMusic,get enabled(){return enabled},
 get trackIndex(){return track},get trackCount(){return tracks.length},
 get musicPaused(){return musicPaused},
 get musicPlaying(){return enabled&&!musicPaused&&!player.paused},
 update(x,z,y,outdoors,castle=false,finish='photo'){
  if(!enabled||context?.state!=='running')return;
  const t=context.currentTime;
  if(t>=nextCall){
   const volume=arcadeVolume(x,z,y,outdoors,castle,finish);
   if(volume>.012)call(t,volume);else nextCall=t+.18;
  }
 }};
}
