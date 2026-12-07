import {drawRoofTape} from './roof-keepsake.mjs';

// A fictional night-crew time capsule connects the tape to the existing
// rooftop time-travel visitor. The journal keeps the trail across reloads.
export function completeRoofMixtapeTrail(progress,discover=(group,id)=>progress.discover(group,id)){
 if(!progress.has('eggs','roof-mixtape')||!progress.has('eggs','roof-mixtape-message')||
  !progress.has('props','liquid-metal')||progress.has('eggs','after-hours-signal'))return false;
 return discover('eggs','after-hours-signal');
}

export function createRoofMixtapePlayer({container,sound,progress,discover,onSoundChange=()=>{}}){
 const art=container.querySelector('#tape-art'),inscription=container.querySelector('#tape-inscription');
 const flip=container.querySelector('#flip-tape'),actions=container.querySelector('.visit-actions');
 const make=(tag,id,text)=>{const node=document.createElement(tag);node.id=id;if(text)node.textContent=text;return node};
 const purpose=make('p','tape-purpose','The night crew left a time capsule on the roof: their after-hours mix, a Time-Out token, and a warning about something that arrived before its time.');
 const status=make('p','tape-playback'),mission=make('p','tape-mission');
 const carUnlock=make('p','tape-car-unlock','Cassette found. Next song is now available in vehicle controls, so you can choose among these three songs while driving.');
 carUnlock.hidden=true;
 status.setAttribute('role','status');mission.setAttribute('aria-live','polite');
 const play=make('button','play-tape','Play mix'),next=make('button','next-tape-track','Next track');
 play.type=next.type='button';
 container.insertBefore(purpose,art);actions.prepend(play,next);container.append(status,carUnlock,mission);
 const names=['Galleria mix','Saxophone Sunshine','Neon Sunset Drive'];
 let side='A',noteRead=false;
 function update(){
  completeRoofMixtapeTrail(progress,discover);
  if(container.hidden)return;
  carUnlock.hidden=!progress.has('eggs','roof-mixtape');
  const playing=sound.musicPlaying;
  play.textContent=playing?'Pause mix':'Play mix';
  play.setAttribute('aria-pressed',String(playing));
  status.textContent=`${names[sound.trackIndex]||'Galleria mix'} · Track ${sound.trackIndex+1} of ${sound.trackCount}. `+
   (playing?'Playing while you explore.':'Press Play mix to listen.');
  mission.textContent=progress.has('eggs','after-hours-signal')?
   '✓ After Hours signal found. You followed the night crew’s warning to the T-1000, a visitor from another decade. This rooftop discovery is saved in your progress.':
   noteRead||progress.has('eggs','roof-mixtape-message')?
   'Rooftop trail: hidden note found. Next, find the liquid-metal visitor on the east side of the skylight. Look down from the solid roof in the 1980s or 1990s.':
   'Rooftop trail: turn the cassette over to read the night crew’s hidden note.';
 }
 function showSide(value){
  side=value;
  const ctx=art.getContext('2d');ctx.clearRect(0,0,art.width,art.height);drawRoofTape(ctx,art.width,art.height,side);
  art.setAttribute('aria-label',side==='A'?'Galleria After Hours cassette, side A':'The Signal cassette, side B');
  inscription.textContent=side==='A'?
   'Side A · After Hours. August 16, 1986. A mix for the mall’s night crew. Play it while you explore, then turn the tape over.':
   'Side B · The Signal. A note is tucked behind the label: “Something silver appeared after the last show. Go to the EAST side of the skylight, stay on the solid roof, and look down. It does not belong to 1986.”';
  if(side==='B'){noteRead=true;discover('eggs','roof-mixtape-message')}
  flip.textContent=side==='A'?'Read Side B':'Return to Side A';update();
 }
 flip.onclick=()=>showSide(side==='A'?'B':'A');
 play.onclick=()=>{if(sound.musicPlaying)sound.pauseMusic();else sound.resumeMusic();onSoundChange();update()};
 next.onclick=()=>{sound.playTrack((sound.trackIndex+1)%sound.trackCount);onSoundChange();update()};
 return {open(){discover('eggs','roof-mixtape');showSide('A')},update};
}
