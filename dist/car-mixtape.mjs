// The roof keepsake unlocks a selector for the existing shared music player.
// Selecting a different song does not override intentional pause or mute.
const names=['Galleria mix','Saxophone Sunshine','Neon Sunset Drive'];

export function createCarMixtape({button,counter,status,sound,progress,isDriving,onSoundChange=()=>{},onActivate=()=>{}}){
 function update(){
  const visible=isDriving()&&progress.has('eggs','roof-mixtape');
  const hidden=!visible;
  if(button.hidden!==hidden)button.hidden=hidden;
  if(status.hidden!==hidden)status.hidden=hidden;
  if(!visible)return false;
  const index=sound.trackIndex,count=sound.trackCount;
  const state=!sound.enabled?'Sound off':sound.musicPlaying?'Playing':'Paused';
  const summary='Song '+(index+1)+' of '+count+': '+(names[index]||'Galleria mix')+'. '+state+'.';
  const fraction=(index+1)+'/'+count;
  if(counter.textContent!==fraction)counter.textContent=fraction;
  if(status.textContent!==summary){
   status.textContent=summary;
   button.setAttribute('aria-label','Next song. '+summary);
   button.title=summary+' Choose the next song; pause and mute stay as selected.';
  }
  return true;
 }
 button.onclick=()=>{
  // Check the real state at activation, including keyboard activation of a
  // button that was focused just before leaving a car or resetting progress.
  if(!update())return;
  const before=sound.trackIndex,next=(before+1)%sound.trackCount;
  if(next===before||sound.playTrack(next,{preservePlayback:true})!==true)return;
  if(sound.trackIndex!==next)return;
  onSoundChange();update();onActivate();
 };
 update();
 return {update};
}
