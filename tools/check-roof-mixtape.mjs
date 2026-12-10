import assert from 'node:assert/strict';
import {createExplorationProgress} from '../dist/exploration-progress.mjs';
import {explorationCatalog,createExplorationObserver} from '../dist/exploration-catalog.mjs';
import {reflectionStops} from '../dist/film-reflections.mjs';
import {completeRoofMixtapeTrail,createRoofMixtapePlayer} from '../dist/roof-mixtape-player.mjs';

const stop=reflectionStops.find(p=>p.id==='liquid-metal');
let eraChecks=0;
for(const era of ['brick','photo','modern','wilderness']){
 const progress=createExplorationProgress({catalog:explorationCatalog,storage:null});
 const observer=createExplorationObserver(progress);
 observer.sample({era,gx:stop.p[0],gz:stop.p[1],height:stop.height,
  yaw:Math.atan2(stop.target[0]-stop.p[0],-(stop.target[1]-stop.p[1]))});
 assert.equal(progress.has('props','liquid-metal'),['brick','photo'].includes(era),'T-1000 discovery availability follows '+era);eraChecks++;
}

const storage=new Map(),journal={getItem:k=>storage.get(k),setItem:(k,v)=>storage.set(k,v)};
const progress=createExplorationProgress({catalog:explorationCatalog,storage:journal});
assert.equal(completeRoofMixtapeTrail(progress),false);
progress.discover('props','liquid-metal');progress.discover('eggs','roof-mixtape');
assert.equal(completeRoofMixtapeTrail(progress),false,'Opening the tape alone does not complete the hidden-note trail');

class Element{
 constructor(tag='div'){this.tagName=tag;this.children=[];this.hidden=false;this.attrs={};this.textContent='';this.width=720;this.height=440}
 append(...nodes){this.children.push(...nodes)}
 prepend(...nodes){this.children.unshift(...nodes)}
 insertBefore(node,before){const index=this.children.indexOf(before);this.children.splice(Math.max(0,index),0,node)}
 setAttribute(key,value){this.attrs[key]=value}
 querySelector(selector){const match=n=>selector[0]==='#'?n.id===selector.slice(1):n.className===selector.slice(1);const visit=n=>match(n)?n:n.children.map(visit).find(Boolean);return visit(this)}
 getContext(){const noop=()=>{};return new Proxy({},{get:()=>noop,set:()=>true})}
}
const previousDocument=globalThis.document;
try{
 globalThis.document={createElement:tag=>new Element(tag)};
 const container=new Element('section');
 const art=new Element('canvas');art.id='tape-art';
 const inscription=new Element('p');inscription.id='tape-inscription';
 const actions=new Element();actions.className='visit-actions';
 const flip=new Element('button');flip.id='flip-tape';actions.append(flip);container.append(art,inscription,actions);
 const sound={trackIndex:0,trackCount:4,musicPlaying:false,resumes:0,pauses:0,
  resumeMusic(){this.resumes++;this.musicPlaying=true},pauseMusic(){this.pauses++;this.musicPlaying=false},playTrack(index){this.trackIndex=index;this.musicPlaying=true}};
 let changes=0,awards=0;
 const player=createRoofMixtapePlayer({container,sound,progress,discover:(g,id)=>{const added=progress.discover(g,id);if(added&&id==='after-hours-signal')awards++;return added},onSoundChange:()=>changes++});
 player.open();assert.match(inscription.textContent,/After Hours/);assert.equal(sound.resumes,0,'Opening and reading does not force playback');
 assert.equal(container.querySelector('#tape-car-unlock').hidden,false,'The real cassette discovery explains its vehicle music unlock');
 assert.match(container.querySelector('#tape-car-unlock').textContent,/four songs/);
 assert.match(container.querySelector('#tape-playback').textContent,/Northridge · Track 1 of 4\./);
 flip.onclick();assert.match(inscription.textContent,/EAST side/);assert.equal(progress.has('eggs','roof-mixtape-message'),true);
 assert.equal(progress.has('eggs','after-hours-signal'),true);assert.equal(awards,1);
 player.update();player.open();flip.onclick();assert.equal(awards,1,'The trail award is idempotent');
 const play=container.querySelector('#play-tape'),next=container.querySelector('#next-tape-track');
 play.onclick();assert.equal(sound.musicPlaying,true);play.onclick();assert.equal(sound.musicPlaying,false);
 const names=['Northridge','Reseda','Tarzana','Van Nuys'];
 for(const index of [1,2,3,0]){
  next.onclick();assert.equal(sound.trackIndex,index);
  assert.equal(container.querySelector('#tape-playback').textContent,names[index]+' · Track '+(index+1)+' of 4. Playing while you explore.');
 }
 assert.equal(sound.trackIndex,0);assert.equal(changes,6);
 assert.match(container.querySelector('#tape-mission').textContent,/signal found/);
 const restored=createExplorationProgress({catalog:explorationCatalog,storage:journal});
 assert(restored.has('eggs','after-hours-signal'));assert.equal(completeRoofMixtapeTrail(restored),false);
 // The still-view browser can inspect a cassette but cannot award a 3D
 // discovery. Reading Side B must nevertheless show its useful clue now.
 const still=new Element('section'),stillArt=new Element('canvas'),stillText=new Element('p'),stillActions=new Element(),stillFlip=new Element('button');
 stillArt.id='tape-art';stillText.id='tape-inscription';stillActions.className='visit-actions';stillFlip.id='flip-tape';
 stillActions.append(stillFlip);still.append(stillArt,stillText,stillActions);
 const stillProgress=createExplorationProgress({catalog:explorationCatalog,storage:null});
 const stillPlayer=createRoofMixtapePlayer({container:still,sound,progress:stillProgress,discover:()=>false});
 stillPlayer.open();stillFlip.onclick();assert.match(still.querySelector('#tape-mission').textContent,/hidden note found/);
 assert.equal(still.querySelector('#tape-car-unlock').hidden,true,'Fallback inspection must not claim a saved car-music unlock');
 stillFlip.onclick();assert.match(still.querySelector('#tape-mission').textContent,/hidden note found/);
 assert.equal(stillProgress.has('eggs','after-hours-signal'),false,'Still views cannot invent finding the 3D visitor');
}finally{if(previousDocument===undefined)delete globalThis.document;else globalThis.document=previousDocument}

const reverseOrder=createExplorationProgress({catalog:explorationCatalog,storage:null});
reverseOrder.discover('eggs','roof-mixtape');reverseOrder.discover('eggs','roof-mixtape-message');
assert.equal(completeRoofMixtapeTrail(reverseOrder),false);
reverseOrder.discover('props','liquid-metal');assert.equal(completeRoofMixtapeTrail(reverseOrder),true,'Finding the visitor after the note completes the trail');
console.log(JSON.stringify({status:'PASS',eraChecks,discoveryOrders:2,persistedTrail:true,idempotentAward:true,playerActions:6,trackNames:['Northridge','Reseda','Tarzana','Van Nuys'],fullFourTrackCycle:true,autoplayOnReading:false}));
