// Release 132: exercise deliberate exploration actions through the production
// controllers and frame loop. The shared VM harness supplies DOM, rendering
// and audio adapters; production code determines eligibility and discoveries.
import assert from 'node:assert/strict';
import {readFile,writeFile} from 'node:fs/promises';
import {createHash} from 'node:crypto';
import vm from 'node:vm';
import {createCarMixtape} from '../dist/car-mixtape.mjs';
import {createTributeReader} from '../dist/tribute-reader.mjs';
import {explorationCatalog} from '../dist/exploration-catalog.mjs';
import {boothSeat,boothApproach,atWindowBooth} from '../dist/window-booth.mjs';
import {gymRopePlan} from '../dist/gymnastics-plan.mjs';
import {valleyTributes} from '../dist/valley-tributes.mjs';
import {nearbyLosEncinosStory} from '../dist/los-encinos-reader.mjs';
import {graphicsProfile} from '../dist/graphics-settings.mjs';

const flowURL=new URL('./check-time-travel-flow.mjs',import.meta.url),flowSource=await readFile(flowURL,'utf8');
const boundary='// Exercise the actual URL/embedded-start bootstrap';
assert.equal(flowSource.split(boundary).length,2,'The bounded controller harness has one bootstrap boundary');
const foundation=flowSource.slice(0,flowSource.indexOf(boundary))
 .replace(/from\s*(['"])\.\.\/dist\//g,(_,q)=>'from '+q+new URL('../dist/',import.meta.url).href)
 .replaceAll('import.meta.url',JSON.stringify(flowURL.href));
const {harness,controller,source}=await import('data:text/javascript;base64,'+Buffer.from(foundation+'\nexport {harness,controller,source};').toString('base64'));
const checks=[],pass=name=>checks.push(name);
let productionFrames=0,physicalShopCases=0;
const interactions=h=>h.ctx.progress.snapshot().discovered.interactions;
const none=(h,label)=>assert.deepEqual(interactions(h),[],label);
const found=(h,id,label=id)=>assert(h.ctx.progress.has('interactions',id),label);
const stable=(h,act,label)=>{
 const before=h.ctx.progress.snapshot(),paints=h.calls.progressPaints||0;
 act();assert.deepEqual(h.ctx.progress.snapshot(),before,label);
 assert.equal(h.calls.progressPaints||0,paints,label+' does not repaint unchanged progress');
};
const setEra=(h,era)=>{h.ctx.timeTravel={...h.ctx.timeTravel,era};h.ctx.finishChoice.value=era};
const place=(h,p,height=0)=>{[h.ctx.x,h.ctx.z]=h.ctx.world(p);h.ctx.eyeY=h.ctx.y=height;h.ctx.viewId=null};
const single=(h,id)=>assert.deepEqual(interactions(h),[id]);

function setup({ready=true,era='photo'}={}){
 const h=harness(),e=h.ctx;
 e.ready=ready;e.document.hidden=false;setEra(h,era);
 Object.assign(e,{boothSeat,atWindowBooth,createCarMixtape,createTributeReader,explorationCatalog,valleyTributes,nearbyLosEncinosStory,
  glassLiftDistance:0,nextTributeSample:0,lastTributeView:'',
  prevTime:0,lastArcadeFrame:-1,pendingDamageShadow:false,nextDamageShadow:0,cinemaSlideshow:null,
  vehicleUnlockUI:{advance(){},enqueue(){}},
  first:false,pointer:null,strafeMouse:false,gaze:new e.T.Vector3()});
 e.damageRevision=e.worldDamage.revision;
 e.graphicsSettings.profile=()=>graphicsProfile('original');
 e.moveLabels=vm.runInContext('('+source.match(/^const moveLabels=([^\n]+);$/m)[1]+')',e);
 e.electronicsShop={id:'electronics',view:{name:'Inside Robinson’s electronics'}};
 e.requestAnimationFrame=()=>{};e.wheel.advance=()=>0;e.motors.advance=()=>false;
 e.motors.vehicleAt=()=>null;e.discoveryObserver={recordDriving(){}};
 e.model.windowBooth={advance:()=>false};e.model.setFreewayVisible=()=>{};
 e.model.moveCabin=height=>{h.calls.cabinHeight=height};
 e.model.setBotScan=phase=>{(h.calls.scans??=[]).push(phase)};
 e.model.tributes={find:()=>null};e.applyLighting=()=>{};e.renderer.render=()=>{};
 e.sound.update=()=>{};e.renderSoundSwitch=()=>{h.calls.soundChanges=(h.calls.soundChanges||0)+1};
 e.renderHistory=()=>{h.calls.historyRenders=(h.calls.historyRenders||0)+1};
 // Observer, persistence and scoring have their own focused checks. Frame
 // tests here retain the real visibility guard and action-motion branches.
 e.updateProgress=()=>{};
 const additions=['recordInteraction','nearbyBrowseShop','atHistoryWall','changeBoothSeat','activateNearbyTribute','updateTributePrompt','tick'];
 vm.runInContext(additions.map(name=>controller(name)).join('\n'),e,{filename:'exploration-action-controllers.mjs'});
 const tributeBinding=source.match(/^const tributeReader=createTributeReader\([\s\S]+?^\}\);/m)?.[0];
 assert(tributeBinding,'The actual tribute reading callback must exist');
 vm.runInContext(tributeBinding.replace('const tributeReader=','globalThis.tributeReader='),e);
 const carBinding=source.match(/^const carMixtape=createCarMixtape\([^\n]+/m)?.[0];
 assert(carBinding,'The actual car music control binding must exist');
 vm.runInContext(carBinding.replace('const carMixtape=','globalThis.carMixtape='),e);
 const liftStart=source.indexOf("$('lift-action').onclick="),liftEnd=source.indexOf('function updateLabels(',liftStart);
 assert(liftStart>=0&&liftEnd>liftStart,'The actual glass-elevator buttons must exist');
 const liftButtons=[0,1,2].map(value=>({value:String(value),disabled:false}));
 h.get('lift-levels').querySelectorAll=()=>liftButtons;
 vm.runInContext(source.slice(liftStart,liftEnd),e,{filename:'exploration-lift-bindings.mjs'});
 const browseBinding=source.match(/^\$\('browse-stock'\)\.onclick=[^\n]+/m)?.[0];
 assert(browseBinding,'The actual Browse button binding must exist');vm.runInContext(browseBinding,e);
 let time=1000;
 const frame=(count=1)=>{for(let i=0;i<count;i++){time+=50;e.tick(time);productionFrames++}};
 const labels=()=>h.flow.actualUpdateLabels();
 return {...h,frame,labels,liftButtons};
}

// Opening every real shop's collection earns one stable objective, including
// tenants present in only one classic era and Robinson's counter display.
{
 const h=setup(),e=h.ctx;
 const contexts=[...e.retailRooms.map(room=>({id:room.id,era:room.finish||'photo',stop:room.view})),
  {id:'electronics',era:'photo',stop:e.electronicsStop}];
 assert.equal(contexts.length,13,'The production mall has thirteen physical browsing contexts');
 for(const entry of contexts){
  e.panel.close();setEra(h,entry.era);assert(h.flow.go(entry.stop,false));h.labels();
  assert.equal(e.currentShop?.id,entry.id,'Physical shop detection for '+entry.id);
  assert.equal(h.get('browse-stock').hidden,false);
  const before=interactions(h).length;
  h.get('browse-stock').onclick();
  assert(e.panel.open&&!h.get('stock-content').hidden,'The collection opens before it counts');
  assert.equal(e.browsing.id,entry.id);found(h,'browse-'+entry.id);
  assert.equal(interactions(h).length,before+1);
  stable(h,()=>h.get('browse-stock').onclick(),'Repeated browsing '+entry.id);
  physicalShopCases++;
 }
 assert.equal(interactions(h).length,13);
 pass('All thirteen physical collections award once after opening their stock');
}
for(const scenario of ['outside','stale-shop','wrong-height','modern','wilderness','fallback','hidden']){
 const h=setup(),e=h.ctx,room=e.retailRooms.find(room=>room.id===144);
 if(scenario!=='outside'){assert(h.flow.go(room.view,false));h.labels();assert.equal(e.currentShop?.id,144)}
 if(scenario==='stale-shop')place(h,[500,1100]);
 if(scenario==='wrong-height')e.y+=e.RISE;
 if(scenario==='modern'||scenario==='wilderness')setEra(h,scenario);
 if(scenario==='fallback')e.ready=false;
 if(scenario==='hidden')e.document.hidden=true;
 h.get('browse-stock').onclick();none(h,'No Browse objective for '+scenario);
 pass('Browse rejects '+scenario+' credit');
}
// Sam Goody now exists in both classic eras. Only rooms with an explicit
// era restriction may be used as absent-tenant rejection fixtures.
for(const id of explorationCatalog.interactions.filter(item=>item.id.startsWith('browse-')&&item.eras.length===1).map(item=>Number(item.id.slice(7)))){
 const h=setup(),e=h.ctx,room=e.retailRooms.find(room=>room.id===id);
 setEra(h,room.finish);assert(h.flow.go(room.view,false));h.labels();
 setEra(h,room.finish==='brick'?'photo':'brick');h.get('browse-stock').onclick();
 none(h,'Unavailable tenant '+id+' cannot be browsed through stale state');
 pass('Era-specific tenant '+id+' cannot award in its absent era');
}

// The history reader must have rendered at the physical wall. A global guide
// opening or a retained nearVisit value is not evidence of a visit to the wall.
for(const era of ['brick','photo']){
 const h=setup({era}),e=h.ctx,wall=e.placeForEra(e.places.find(p=>p.id==='galleria-history'),era);
 assert(h.flow.go(wall,false));h.labels();assert.equal(e.nearVisit?.id,'galleria-history');
 h.flow.openVisit();assert.equal(h.calls.historyRenders,1);
 assert(e.panel.open&&!h.get('history-content').hidden);single(h,'read-galleria-history');
 stable(h,()=>h.flow.openVisit(),'Rereading the history in '+era);
 pass('Physical '+era+' history wall awards only one reading');
}
for(const scenario of ['remote','stale-wall','wrong-height','modern','wilderness','fallback','hidden','render-failure']){
 const h=setup(),e=h.ctx,wall=e.placeForEra(e.places.find(p=>p.id==='galleria-history'),'photo');
 if(scenario!=='remote'){assert(h.flow.go(wall,false));h.labels()}
 if(scenario==='stale-wall')place(h,[500,1100]);
 if(scenario==='wrong-height')e.y=0;
 if(scenario==='modern'||scenario==='wilderness')setEra(h,scenario);
 if(scenario==='fallback')e.ready=false;
 if(scenario==='hidden')e.document.hidden=true;
 if(scenario==='render-failure'){
  e.renderHistory=()=>{throw new Error('History render rejected')};
  assert.throws(()=>h.flow.openPanel('history'),/History render rejected/);
 }else h.flow.openPanel('history');
 none(h,'History '+scenario+' cannot award a reading');pass('History rejects '+scenario+' credit');
}

// Read uses the actual tribute reader's post-render callback. Refreshing
// proximity immediately before activation clears a previously visible prompt.
{
 const h=setup(),e=h.ctx,tribute=e.valleyTributes.find(t=>t.eras.includes('photo'));
 e.model.tributes.find=()=>tribute;e.activateNearbyTribute();
 assert(e.panel.open&&!h.get('tribute-content').hidden);
 assert.equal(h.get('tribute-story').textContent,tribute.body);single(h,'read-valley-story');
 e.panel.close();stable(h,()=>e.activateNearbyTribute(),'Rereading a Valley story');
 pass('A successful physical Valley-story reading awards once');
}
for(const scenario of ['none','stale-prompt','failed-open','wilderness','fallback','hidden']){
 const h=setup(),e=h.ctx,tribute=e.valleyTributes.find(t=>t.eras.includes('photo'));
 if(scenario==='stale-prompt')e.tributeReader.updatePrompt(tribute,false);
 if(scenario==='failed-open')e.tributeReader={near:()=>tribute,updatePrompt(){},openNearby:()=>false};
 if(scenario==='fallback'){e.ready=false;e.model.tributes.find=()=>tribute}
 if(scenario==='hidden'){e.document.hidden=true;e.model.tributes.find=()=>tribute}
 if(scenario==='wilderness')setEra(h,'wilderness');
 e.activateNearbyTribute();none(h,'Valley story '+scenario+' cannot award');
 pass('Valley-story action rejects '+scenario+' credit');
}
{
 const h=setup(),e=h.ctx,tribute=e.valleyTributes.find(t=>t.eras.includes('photo'));
 e.tributeReader.updatePrompt(tribute,false);e.tributeReader.openNearby();
 none(h,'A reader opened without discovering its tribute cannot earn the objective');
 pass('Undiscovered Valley stories cannot award through an unrelated reader call');
}
{
 const h=setup(),e=h.ctx,tribute=e.valleyTributes.find(t=>t.eras.includes('photo'));
 e.model.tributes.find=()=>tribute;e.tributeReader.renderCard=()=>{throw new Error('Tribute render rejected')};
 assert.throws(()=>e.activateNearbyTribute(),/Tribute render rejected/);none(h,'A failed story render cannot award reading');
 pass('Valley-story render failure cannot award');
}
{
 const h=setup(),e=h.ctx,tribute=e.valleyTributes.find(t=>t.eras.includes('photo'));
 e.progress.discover('eggs',tribute.discovery);
 const previous=globalThis.document;
 try{
  globalThis.document={createElement:tag=>({tag,children:[],append(...children){this.children.push(...children)}})};
  e.tributeReader.renderGuide();
 }finally{if(previous===undefined)delete globalThis.document;else globalThis.document=previous}
 const entries=h.get('tribute-list').children.map(row=>row.children[0]);
 const savedStory=entries.find(entry=>entry.textContent===tribute.title&&entry.tag==='button');
 assert(savedStory,'A previously discovered tribute has a real saved-story button');savedStory.onclick();
 assert.equal(h.get('tribute-story').textContent,tribute.body);single(h,'read-valley-story');
 stable(h,()=>savedStory.onclick(),'Rereading a saved story adds no credit');
 assert(entries.some(entry=>entry.tag==='span'&&!entry.onclick),'Unknown stories remain unrevealed');
 pass('Reading a discovered story from the Visitor Guide awards once');
}

for(const era of ['brick','photo']){
 const h=setup({era}),e=h.ctx;assert(h.flow.go(e.protectorStop,false));h.labels();
 assert.equal(e.nearVisit,e.protectorStop);h.flow.openVisit();
 assert.equal(e.scanStart,1000);assert.deepEqual(h.calls.scans,[0]);single(h,'greet-protector');
 stable(h,()=>h.flow.openVisit(),'Repeated protector greeting');
 pass('Physical '+era+' protector scan awards once');
}
for(const scenario of ['remote','wrong-height','modern','wilderness','fallback','hidden']){
 const h=setup(),e=h.ctx;assert(h.flow.go(e.protectorStop,false));h.labels();
 if(scenario==='remote')place(h,[500,1100]);
 if(scenario==='wrong-height')e.y=e.RISE;
 if(scenario==='modern'||scenario==='wilderness')setEra(h,scenario);
 if(scenario==='fallback')e.ready=false;
 if(scenario==='hidden')e.document.hidden=true;
 h.flow.openVisit();none(h,'Protector '+scenario+' cannot award');
 pass('Protector greeting rejects '+scenario+' credit');
}

{
 const h=setup(),e=h.ctx;place(h,boothApproach,e.RISE);e.changeBoothSeat();
 assert(e.boothReturn);assert.deepEqual([e.x,e.z],e.world(boothSeat));single(h,'window-seat');
 stable(h,()=>e.changeBoothSeat(),'Standing up does not award a second seat interaction');
 assert.equal(e.boothReturn,null);stable(h,()=>e.changeBoothSeat(),'Sitting again does not add credit');
 pass('Actual window-booth sitting awards once, standing up never does');
}
for(const scenario of ['remote','wrong-height','modern','wilderness','fallback','hidden']){
 const h=setup(),e=h.ctx;place(h,boothApproach,e.RISE);
 if(scenario==='remote')place(h,[500,1100],e.RISE);
 if(scenario==='wrong-height')e.y=0;
 if(scenario==='modern'||scenario==='wilderness')setEra(h,scenario);
 if(scenario==='fallback')e.ready=false;
 if(scenario==='hidden')e.document.hidden=true;
 e.changeBoothSeat();none(h,'Window seat '+scenario+' cannot award');
 pass('Window seat rejects '+scenario+' credit');
}

// Run actual frame movement from the actual floor button. Empty-cabin travel,
// a mismatched elevation and partial rides cannot supply completed-ride credit.
{
 const h=setup(),e=h.ctx;place(h,e.liftCenter);h.liftButtons[1].onclick();
 assert.equal(e.liftTarget,e.RISE);none(h,'Choosing a floor alone is not a ride');
 h.frame(8);assert(e.y>=.5&&e.liftY<e.liftTarget);none(h,'The selected ride must finish');
 for(let i=0;e.liftMoving()&&i<160;i++)h.frame();
 assert.equal(e.y,e.RISE);single(h,'ride-glass-lift');
 const before=e.progress.snapshot();h.liftButtons[0].onclick();h.frame(160);
 assert.equal(e.y,0);assert.deepEqual(e.progress.snapshot(),before,'A completed return ride does not add credit');
 pass('Completed actual glass-elevator ascent awards once; descent remains repeatable');
}
for(const scenario of ['idle','empty-cabin','phantom-height','short-trip','left-cabin','modern','wilderness','fallback','hidden']){
 const h=setup(),e=h.ctx;place(h,e.liftCenter);e.liftTarget=e.RISE;
 if(scenario==='idle')e.liftTarget=0;
 if(scenario==='empty-cabin')place(h,[166,232]);
 if(scenario==='phantom-height')e.y=e.eyeY=2*e.RISE;
 if(scenario==='short-trip')e.liftTarget=.45;
 if(scenario==='left-cabin'){h.frame(8);place(h,[500,1100],e.y)}
 if(scenario==='modern'||scenario==='wilderness')setEra(h,scenario);
 if(scenario==='fallback')e.ready=false;
 if(scenario==='hidden')e.document.hidden=true;
 h.frame(160);none(h,'Glass elevator '+scenario+' cannot award');
 pass('Glass elevator rejects '+scenario+' credit');
}

{
 const h=setup(),e=h.ctx;assert(h.flow.go(e.towerLobbyStop,false));
 assert(h.flow.useTowerLift());none(h,'Starting the office ride is not its completion');
 h.frame(10);assert(e.towerRide);none(h,'An unfinished office ride does not award');
 h.frame(60);assert.equal(e.towerRide,null);assert.equal(e.y,e.executiveTower.roofHeight);single(h,'ride-office-lift');
 place(h,e.executiveTower.liftCenter,e.executiveTower.roofHeight);assert(h.flow.useTowerLift());
 const before=e.progress.snapshot();h.frame(70);assert.equal(e.y,0);assert.deepEqual(e.progress.snapshot(),before);
 pass('Completed office-lift ascent awards once and return descent adds no credit');
}
for(const scenario of ['roof-arrival','cancelled-low','cancelled-high','remote','wilderness','fallback','hidden']){
 const h=setup(),e=h.ctx;
 if(scenario==='roof-arrival')assert(h.flow.go(e.towerRoofStop,false));
 else{
  assert(h.flow.go(e.towerLobbyStop,false));
  if(scenario==='remote')place(h,[500,1100]);
  if(scenario==='wilderness')setEra(h,'wilderness');
  if(scenario==='fallback')e.ready=false;
  const started=h.flow.useTowerLift();
  if(['remote','wilderness','fallback'].includes(scenario))assert.equal(started,false);
  if(scenario==='cancelled-low'||scenario==='cancelled-high'){
   h.frame(scenario==='cancelled-low'?6:40);assert(h.flow.stopTowerRide());
  }
  if(scenario==='hidden')e.document.hidden=true;
 }
 h.frame(75);none(h,'Office lift '+scenario+' cannot award');
 pass('Office lift rejects '+scenario+' credit');
}

for(const era of ['brick','photo','modern']){
 const h=setup({era}),e=h.ctx,rope=gymRopePlan[0];place(h,rope.stance,rope.baseHeight);
 assert(h.flow.useGymRope());none(h,'Mounting the rope is not climbing it');h.frame(12);none(h,'An idle mounted visitor earns nothing');
 e.keys.add('KeyW');h.frame(1);assert(e.gymRopePose.height>0&&e.gymRopePose.height<1);none(h,'Sub-metre ascent does not award');
 h.frame(20);assert(e.gymRopePose.height>=1);single(h,'climb-gym-rope');
 e.keys.clear();stable(h,()=>h.frame(12),'Holding height adds no rope credit');
 assert(h.flow.useGymRope());const before=e.progress.snapshot();h.frame(100);
 assert.equal(e.gymRope.active(),false);assert.equal(e.y,rope.baseHeight);assert.deepEqual(e.progress.snapshot(),before);
 pass('Actual '+era+' rope ascent awards once after one metre; holding and lowering do not');
}
for(const scenario of ['remote','wilderness','fallback','hidden','lower-only']){
 const h=setup(),e=h.ctx,rope=gymRopePlan[0];place(h,rope.stance,rope.baseHeight);
 if(scenario==='remote')place(h,[500,1100]);
 if(scenario==='wilderness')setEra(h,'wilderness');
 if(scenario==='fallback')e.ready=false;
 const started=h.flow.useGymRope();
 if(['remote','wilderness','fallback'].includes(scenario))assert.equal(started,false);
 if(scenario==='hidden')e.document.hidden=true;
 if(scenario==='lower-only'){assert(started);assert(h.flow.useGymRope())}
 e.keys.add('KeyW');h.frame(100);none(h,'Rope '+scenario+' cannot award');
 pass('Rope climbing rejects '+scenario+' credit');
}

// The actual application binding supplies the action callback to the real
// music selector. Only a successful change of track can call it.
{
 const h=setup(),e=h.ctx;e.driving=0;e.progress.discover('eggs','roof-mixtape');e.carMixtape.update();
 h.get('car-song-next').onclick();assert.equal(e.sound.trackIndex,1);single(h,'car-music');
 stable(h,()=>h.get('car-song-next').onclick(),'A second successful track change adds no objective credit');
 assert.equal(e.sound.trackIndex,2);pass('Actual car selector awards a successful changed track once');
}
for(const scenario of ['locked','not-driving','failed-play','one-track','fallback','hidden']){
 const h=setup(),e=h.ctx;e.driving=0;
 if(scenario!=='locked')e.progress.discover('eggs','roof-mixtape');
 if(scenario==='not-driving')e.driving=-1;
 if(scenario==='failed-play')e.sound.playTrack=()=>false;
 if(scenario==='one-track')e.sound.trackCount=1;
 if(scenario==='fallback')e.ready=false;
 if(scenario==='hidden')e.document.hidden=true;
 h.get('car-song-next').onclick();none(h,'Car music '+scenario+' cannot award');
 pass('Car music rejects '+scenario+' credit');
}

assert.equal(explorationCatalog.interactions.length,23,'Thirteen collections, nine activities including Los Encinos history, and the mailbox action are catalogued');
assert(explorationCatalog.interactions.some(item=>item.id==='open-hayvenhurst-mailbox'),'The new mailbox objective has its separate production-controller check');
const files=['walk.mjs','vehicle-unlocks.mjs','exploration-progress.mjs','exploration-catalog.mjs','tribute-reader.mjs','car-mixtape.mjs','gymnastics-rope.mjs'];
const sourceHashes=Object.fromEntries(await Promise.all(files.map(async name=>[name,createHash('sha256').update(await readFile(new URL('../dist/'+name,import.meta.url))).digest('hex')])));
const result={release:163,status:'PASS',checks:checks.length,physicalShopCases,productionFrames,
 actualActionControllers:true,actualFrameLoop:true,uniqueActionObjectives:21,
 catalogActionObjectives:explorationCatalog.interactions.length,mailboxCoverage:'tools/check-hayvenhurst-mailbox.mjs',
 meaningfulActionsOnly:true,repeatCredit:false,hiddenAndFallbackCredit:false,details:checks,sourceHashes};
if(process.argv[2])await writeFile(process.argv[2],JSON.stringify(result,null,2)+'\n');
console.log(JSON.stringify(result));
