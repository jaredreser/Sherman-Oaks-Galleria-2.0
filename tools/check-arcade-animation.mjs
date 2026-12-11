// Exercise the actual walk tick and screen refresh with bounded state adapters.
// This verifies activation, idle redraws and cached artwork, not browser GPU FPS.
import assert from 'node:assert/strict';
import {readFile,writeFile} from 'node:fs/promises';
import {createHash} from 'node:crypto';
import vm from 'node:vm';
import * as T from '../dist/vendor/three.module.min.js';
import {arcadeForEra,placeForEra,places,inside,RISE,SCALE,world} from '../dist/plan.mjs';
import {castleArcadeBounds,castleArcadeStop,castleArcadeFeatures} from '../dist/castle-arcade-plan.mjs';
import {graphicsProfiles,graphicsProfile,createGraphicsSettings} from '../dist/graphics-settings.mjs';
import {cabinetGames,cabinetArtFor} from '../dist/arcade-art.mjs';

// Reuse the established controller foundation without executing unrelated
// legacy startup, route and URL scenarios.
const flowURL=new URL('./check-time-travel-flow.mjs',import.meta.url);
const flowText=await readFile(flowURL,'utf8'),boundary='// Exercise the actual URL/embedded-start bootstrap';
assert.equal(flowText.split(boundary).length,2);
const foundation=flowText.slice(0,flowText.indexOf(boundary))
 .replace(/from\s*(['"])\.\.\/dist\//g,(_,quote)=>'from '+quote+new URL('../dist/',import.meta.url).href)
 .replaceAll('import.meta.url',JSON.stringify(flowURL.href));
const {harness,controller,source}=await import('data:text/javascript;base64,'+Buffer.from(foundation+'\nexport {harness,controller,source};').toString('base64'));
const h=harness(),e=h.ctx;
const counts={ticks:0,refreshes:0,renders:0,seatBanks:0,profileChanges:0};

// Use the real cached four-frame artwork. The adapter counts canvas operations
// so refreshes cannot silently introduce image redrawing or fresh canvases.
let canvasCount=0,drawCalls=0;
function canvas(){
 canvasCount++;const node={width:0,height:0},noop=()=>{drawCalls++};
 const gradient=()=>({addColorStop:noop});
 const state={canvas:node,createLinearGradient:gradient,createRadialGradient:gradient,
  measureText:text=>({width:String(text).length*8})};
 const ctx=new Proxy(state,{get:(target,key)=>key in target?target[key]:noop,set:(target,key,value)=>(target[key]=value,true)});
 node.getContext=()=>ctx;return node;
}
const previousDocument=globalThis.document;
let artwork;
try{
 globalThis.document={createElement:tag=>{assert.equal(tag,'canvas');return canvas()}};
 artwork=cabinetGames.map(cabinetArtFor);
}finally{
 if(previousDocument===undefined)delete globalThis.document;else globalThis.document=previousDocument;
}
assert.equal(artwork.length,38);
const textures=artwork.map(art=>{
 assert.equal(art.screen.width,384);assert.equal(art.screen.height,72);
 const texture=new T.CanvasTexture(art.screen);texture.repeat.x=.25;return texture;
});
const resourceBaseline=textures.map(texture=>({texture,image:texture.image,version:texture.version,sourceVersion:texture.source.version}));
const canvasesBefore=canvasCount,drawsBefore=drawCalls;
const architecture=await readFile(new URL('../dist/architecture.mjs',import.meta.url),'utf8');
const refreshMethod=architecture.match(/^\s*(refreshScreens\(frame\)\{[^\n]+\}),?$/m)?.[1];
assert(refreshMethod,'Capture the complete production screen-refresh method');
const refreshContext=vm.createContext({screenTextures:textures,bankCanyonSeat(){counts.seatBanks++}});
vm.runInContext('globalThis.refresh=({'+refreshMethod+'}).refreshScreens;',refreshContext);
const options=graphicsProfiles.map(profile=>({value:profile.id,checked:false,addEventListener(){},focus(){}}));
const status={textContent:''},availability={hidden:true};
const settings=createGraphicsSettings({storage:null,
 content:{querySelectorAll:()=>options,querySelector:selector=>selector==='#graphics-status'?status:availability},
 button:{setAttribute(){}},onChange:()=>counts.profileChanges++});
assert.equal(graphicsProfile('original').animateArcadeScreens,true);
assert.equal(graphicsProfile('balanced').animateArcadeScreens,true);
assert.equal(graphicsProfile('performance').animateArcadeScreens,false);

// Hold unrelated animation and input sources idle, while retaining the whole
// production tick, its actual geometry predicates and its render decision.
Object.assign(e,{ready:true,first:false,prevTime:0,lastArcadeFrame:-1,cinemaSlideshow:null,
 requestAnimationFrame(){},glassLiftDistance:0,damageRevision:e.worldDamage.revision,
 pendingDamageShadow:false,nextDamageShadow:0,graphicsSettings:settings,
 wheel:{advance:()=>0,clear(){}},applyLighting(){},updateProgress(){},updateTributePrompt(){}});
Object.assign(e.model,{windowBooth:{advance:()=>false},setFreewayVisible(){},
 refreshScreens(frame){counts.refreshes++;refreshContext.refresh(frame)}});
e.renderer.render=()=>counts.renders++;e.motors.advance=()=>false;e.sound.enabled=false;
vm.runInContext(controller('tick'),e,{filename:'production-arcade-tick.mjs'});
const offsets=()=>textures.map(texture=>texture.offset.x);
let clock=0,cases=0;
function pose(p,y,era,profile='original'){
 [e.x,e.z]=world(p);e.y=e.eyeY=y;e.timeTravel={...e.timeTravel,era};e.finishChoice.value=era;
 e.document.hidden=false;e.panel.open=false;h.get('tribute-content').hidden=true;
 e.graphicsLifecycle=null;e.ready=true;e.lastArcadeFrame=-1;e.dirty=false;
 e.damageRevision=e.worldDamage.revision;e.pendingDamageShadow=false;
 settings.select(profile);
}
function tick(time){counts.ticks++;e.tick(time)}
function expect(label,p,y,era,active,profile='original'){
 pose(p,y,era,profile);clock+=600;
 const before={...counts},held=offsets();tick(clock);
 assert.equal(counts.refreshes-before.refreshes,active?1:0,label+' screen activation');
 assert.equal(counts.renders-before.renders,active?1:0,label+' idle rendering');
 if(!active)assert.deepEqual(offsets(),held,label+' holds the current screen image');
 cases++;
}
function edgeSides(a,b,poly){
 const distance=.10/SCALE,dx=b[0]-a[0],dz=b[1]-a[1],length=Math.hypot(dx,dz);
 const middle=[(a[0]+b[0])/2,(a[1]+b[1])/2];
 const candidates=[1,-1].map(sign=>[middle[0]-sign*dz/length*distance,middle[1]+sign*dx/length*distance]);
 const inner=candidates.find(p=>inside(...p,poly)),outer=candidates.find(p=>!inside(...p,poly));
 assert(inner&&outer,'Each selected wall has opposite interior/exterior probes');return {inner,outer};
}

const interiors={};
for(const era of ['brick','photo']){
 const room=arcadeForEra(era),floor=2*RISE;
 const stop=placeForEra(places.find(p=>p.id==='arcade-floor'),era);
 assert(inside(...stop.p,room.block.poly));interiors[era]=stop.p;
 for(const profile of graphicsProfiles)expect(era+' inside / '+profile.id,stop.p,floor,era,profile.id!=='performance',profile.id);
 for(const id of ['arcade-favorites','arcade-fighters','canyon-flight']){
  const target=placeForEra(places.find(p=>p.id===id),era);
  assert(inside(...target.p,room.block.poly));expect(era+' '+id,target.p,floor,era,true);
 }
 // The carpeted entrance apron is inside the room polygon. The decorative
 // arch is recessed into that apron, so probe the physical room frontage.
 for(let index=0;index<room.block.poly.length;index++){
  const a=room.block.poly[index],b=room.block.poly[(index+1)%room.block.poly.length];
  const {inner,outer}=edgeSides(a,b,room.block.poly);
  expect(era+' wall '+index+' inside',inner,floor,era,true);
  expect(era+' wall '+index+' outside',outer,floor,era,false);
 }
 for(const y of [0,RISE,3*RISE,floor-.36,floor+.36])expect(era+' wrong elevation '+y,stop.p,y,era,false);
 for(const y of [floor-.34,floor+.34])expect(era+' supported elevation '+y,stop.p,y,era,true);
}
expect('Former 1990s arcade is now the dining area',interiors.brick,2*RISE,'photo',false);
expect('Later arcade location is not the 1980s room',interiors.photo,2*RISE,'brick',false);
for(const p of Object.values(interiors)){
 expect('No Time-Out arcade in modern mode',p,2*RISE,'modern',false);
 expect('No Time-Out arcade in wilderness',p,2*RISE,'wilderness',false);
}

const [west,north,east,south]=castleArcadeBounds;
for(const era of ['brick','photo','modern']){
 for(const profile of graphicsProfiles)expect(era+' Castle Park / '+profile.id,castleArcadeStop.p,0,era,profile.id!=='performance',profile.id);
 for(const feature of Object.values(castleArcadeFeatures))expect(era+' '+feature.id,feature.approach,0,era,true);
 for(const [label,p] of [['east door',[east+.1/SCALE,-690]],['west wall',[west-.1/SCALE,-690]],
  ['north wall',[(west+east)/2,north-.1/SCALE]],['south wall',[(west+east)/2,south+.1/SCALE]]])
  expect(era+' Castle '+label+' outside',p,0,era,false);
 expect(era+' Castle doorway inside',[east-.81,-690],0,era,true);
 expect(era+' Castle doorway threshold',[east-.79,-690],0,era,false);
 for(const y of [RISE,4.2,.36,-.36])expect(era+' Castle wrong elevation '+y,castleArcadeStop.p,y,era,false);
}
expect('No Castle arcade in wilderness',castleArcadeStop.p,0,'wilderness',false);

// A complete frame cycle uses the actual refresh method and actual production
// timing. Extra display frames between ticks must not restart or redraw it.
pose(interiors.photo,2*RISE,'photo');clock=Math.ceil((clock+600)/300)*300;
const cycle=[],beforeCycle={...counts};
for(let frame=0;frame<5;frame++){
 const before={...counts};tick(clock+frame*300);cycle.push(offsets());
 tick(clock+frame*300+1);tick(clock+frame*300+299);
 assert.equal(counts.refreshes-before.refreshes,1,'One animation update per 300 ms bucket');
 assert.equal(counts.renders-before.renders,1,'No intermediate idle redraw');
}
assert.equal(counts.refreshes-beforeCycle.refreshes,5);
for(let texture=0;texture<textures.length;texture++){
 assert.equal(new Set(cycle.slice(0,4).map(frame=>frame[texture])).size,4,'Every screen visits four distinct frames');
 assert.equal(cycle[0][texture],cycle[4][texture],'Every four-frame sequence repeats');
}
clock+=1800;

// Switching a real saved-preference controller must change the next eligible
// tick immediately, and suspension must preserve the last frame.
for(const [profile,active] of [['performance',false],['original',true],['performance',false],['balanced',true]]){
 settings.select(profile);const before={...counts},held=offsets();clock+=600;tick(clock);
 assert.equal(counts.refreshes-before.refreshes,active?1:0,'Live profile change '+profile);
 assert.equal(counts.renders-before.renders,active?1:0,'Live profile idle render '+profile);
 if(!active)assert.deepEqual(offsets(),held,'Performance keeps the current artwork');cases++;
}
for(const reason of ['panel','tribute','hidden','context','unready']){
 pose(interiors.photo,2*RISE,'photo');
 if(reason==='panel'||reason==='tribute')e.panel.open=true;
 if(reason==='tribute')h.get('tribute-content').hidden=false;
 if(reason==='hidden')e.document.hidden=true;
 if(reason==='context')e.graphicsLifecycle={paused:true};
 if(reason==='unready')e.ready=false;
 const before={...counts},held=offsets();clock+=600;tick(clock);
 assert.equal(counts.refreshes-before.refreshes,0,reason+' pauses arcade animation');
 assert.equal(counts.renders-before.renders,0,reason+' causes no idle redraw');
 assert.deepEqual(offsets(),held,reason+' keeps the displayed frame');cases++;
}
pose(interiors.photo,2*RISE,'photo');clock+=600;tick(clock);
const held=offsets(),beforeExit={...counts};[e.x,e.z]=world(interiors.brick);
for(let n=0;n<6;n++){clock+=300;tick(clock)}
assert.equal(counts.refreshes,beforeExit.refreshes,'Leaving stops updates');
assert.equal(counts.renders,beforeExit.renders,'Leaving stops animation-triggered rendering');
assert.deepEqual(offsets(),held,'Leaving holds the last picture');
[e.x,e.z]=world(interiors.photo);clock+=300;tick(clock);
assert.equal(counts.refreshes,beforeExit.refreshes+1,'Reentering resumes once without catch-up work');cases++;

// Exercise the existing playable callback at Performance quality. It remains
// independent of ambient cabinet animation and still controls both seats.
const canyonBinding=source.match(/^const canyon=createCanyonGame\(\$,bank=>\{[\s\S]+?^\}\);/m)?.[0];
assert(canyonBinding,'Capture actual playable Thunder Blade callback');
let playedBank;const seatValues={timeOut:[],castle:[]};
e.createCanyonGame=(_select,onBank)=>{playedBank=onBank;return e.canyon};
e.model.bankCanyonSeat=bank=>seatValues.timeOut.push(bank);
e.model.bankCastleCanyonSeat=bank=>seatValues.castle.push(bank);
e.lastSeatBank=0;settings.select('performance');
vm.runInContext(canyonBinding.replace('const canyon=','globalThis.canyon='),e);
for(const bank of [.4,-.35,0]){e.dirty=false;playedBank(bank);assert(e.dirty,'Playable bank continues requesting rendering')}
assert.deepEqual(seatValues.timeOut,[.4,-.35,0]);assert.deepEqual(seatValues.castle,[.4,-.35,0]);

for(const item of resourceBaseline){
 assert.strictEqual(item.texture.image,item.image);assert.equal(item.texture.version,item.version);
 assert.equal(item.texture.source.version,item.sourceVersion,'Frame selection does not request a new image upload');
}
assert.equal(canvasCount,canvasesBefore);assert.equal(drawCalls,drawsBefore,'No source illustrations are redrawn during animation');
for(let i=0;i<cabinetGames.length;i++)assert.strictEqual(cabinetArtFor(cabinetGames[i]),artwork[i]);
const files=['dist/walk.mjs','dist/graphics-settings.mjs','dist/architecture.mjs','dist/arcade-art.mjs','dist/plan.mjs','dist/castle-arcade-plan.mjs'];
const sourceHashes=Object.fromEntries(await Promise.all(files.map(async path=>[path,createHash('sha256').update(await readFile(new URL('../'+path,import.meta.url))).digest('hex')])));
const result={status:'PASS',release:144,cases,...counts,uniqueScreens:textures.length,cycleFrames:4,intervalMs:300,
 playableBanks:3,sourceHashes,checks:['All actual arcade interiors and strict exterior probes','Correct era and floor, including relocated 1990s room','Original and Balanced animate; Performance freezes','Real preference changes take effect on the next eligible tick','Panels, hidden tabs, context pause and unready state suspend updates','Leaving stops animation-triggered redraws; reentry resumes once','Four-frame cycle keeps texture identity and image-upload versions','Playable Thunder Blade stays active in Performance'],
 limitations:['Actual production tick and refresh execute with idle-input, DOM and renderer adapters.','Existing geometry tests cover physical models separately; this is not a browser GPU render, physical-device battery measurement or frame-rate benchmark.']};
if(process.argv[2])await writeFile(process.argv[2],JSON.stringify(result,null,2)+'\n');
console.log(JSON.stringify(result,null,2));
