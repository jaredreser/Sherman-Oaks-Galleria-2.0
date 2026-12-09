// The actual mailbox controller, keyboard/button bindings,
// saved-state initialization, bookmark routing, map and discovery observer.
// DOM and renderer adapters expose state. Eligibility and persistence use
// production functions, including the real supporting floor at the mailbox.
import assert from 'node:assert/strict';
import {readFile,writeFile} from 'node:fs/promises';
import {createHash} from 'node:crypto';
import vm from 'node:vm';
import {createExplorationProgress} from '../dist/exploration-progress.mjs';
import {explorationCatalog,createExplorationObserver} from '../dist/exploration-catalog.mjs';
import {hayvenhurstRevealId,hayvenhurstHouseIds,hayvenhurstMailbox} from '../dist/hayvenhurst-reveal.mjs';
import {gymRopePlan} from '../dist/gymnastics-plan.mjs';
import {atWindowBooth} from '../dist/window-booth.mjs';
import {onParkingDrive} from '../dist/lower-plaza-plan.mjs';
import {onSepulvedaParking} from '../dist/sepulveda-parking-plan.mjs';
import {hayvenhurstHouse} from '../dist/hayvenhurst-house-plan.mjs';
import {hayvenhurstRanch} from '../dist/hayvenhurst-ranch-plan.mjs';
import {hayvenhurstEndHouse} from '../dist/hayvenhurst-end-house-plan.mjs';

const flowURL=new URL('./check-time-travel-flow.mjs',import.meta.url),flowSource=await readFile(flowURL,'utf8');
const boundary='// Exercise the actual URL/embedded-start bootstrap';
assert.equal(flowSource.split(boundary).length,2);
const foundation=flowSource.slice(0,flowSource.indexOf(boundary))
 .replace(/from\s*(['"])\.\.\/dist\//g,(_,q)=>'from '+q+new URL('../dist/',import.meta.url).href)
 .replaceAll('import.meta.url',JSON.stringify(flowURL.href));
const {harness,controller,source}=await import('data:text/javascript;base64,'+Buffer.from(foundation+'\nexport {harness,controller,source};').toString('base64'));
const rootKeys=source.match(/^root\.addEventListener\('keydown',e=>\{[\s\S]+?^\}\);/m)?.[0];
const keyup=source.match(/^window\.addEventListener\('keyup',[^\n]+/m)?.[0];
const movementKeys=source.match(/^const movementKeys=([^\n]+);$/m)?.[1];
const restoreState=source.match(/^setHayvenhurstRevealed\(progress\.has\('interactions',hayvenhurstRevealId\)\);/m)?.[0];
const bindModel=source.match(/model\.setHayvenhurstRevealed\(isHayvenhurstRevealed\(\)\);/)?.[0];
assert(rootKeys&&keyup&&movementKeys&&restoreState&&bindModel,'Use the actual input and initialization bindings');
const checks=[],pass=name=>checks.push(name),eras=['brick','photo','modern'];
class FormField{}
function memoryStorage(saved){
 const values=new Map(saved?[['galleria-exploration-v1',JSON.stringify(saved)]]:[]);
 return {getItem:key=>values.get(key)||null,setItem:(key,value)=>values.set(key,value),values};
}
function setup({era='brick',storage=memoryStorage()}={}){
 const h=harness(),e=h.ctx,events=new Map();
 e.progress=createExplorationProgress({catalog:explorationCatalog,storage});
 e.ready=true;e.document.hidden=false;e.timeTravel={...e.timeTravel,era};e.finishChoice.value=era;
 e.HTMLSelectElement=e.HTMLInputElement=e.HTMLTextAreaElement=FormField;
 e.window.addEventListener=(name,fn)=>events.set(name,fn);
 e.movementKeys=vm.runInContext('('+movementKeys+')',e);
 e.electronicsShop={id:'electronics',view:{name:'Inside Robinson’s electronics'}};
 Object.assign(e,{atWindowBooth,onParkingDrive,onSepulvedaParking});
 e.activateNearbyTribute=()=>{h.calls.tribute=(h.calls.tribute||0)+1};
 e.redrawStill=()=>{h.calls.stillRedraws=(h.calls.stillRedraws||0)+1};
 e.canvas.focus=()=>{h.calls.focuses=(h.calls.focuses||0)+1};
 for(const id of ['tribute-action','tower-controls','booth-seat'])h.get(id).hidden=true;
 vm.runInContext([restoreState,bindModel,controller('nearbyBrowseShop'),rootKeys,keyup].join('\n'),e,{filename:'production-mailbox-bindings.mjs'});
 e.updateLabels=e.actualUpdateLabels;
 const key=(code='Space',detail={})=>{
  const event={type:'keydown',code,repeat:false,target:{closest:()=>null},defaultPrevented:false,
   preventDefault(){this.defaultPrevented=true},...detail};
  e.root.dispatchEvent(event);return event;
 };
 const up=(code='Space')=>events.get('keyup')({code});
 const approach=()=>{
  assert(h.flow.go(e.hayvenhurstMailboxStop,false));
  assert(h.flow.atHayvenhurstMailbox(),'The real road approach has supported ground inside the interaction radius');
  assert.equal(h.get('hayvenhurst-mailbox-action').hidden,false);
 };
 return {...h,key,up,approach,storage};
}
const interactions=h=>h.ctx.progress.snapshot().discovered.interactions;
const assertLocked=h=>{
 assert.equal(h.ctx.isHayvenhurstRevealed(),false);
 assert.equal(h.ctx.model.hayvenhurstRevealed,false);
 assert.deepEqual(interactions(h),[]);
};
const assertRevealed=h=>{
 assert.equal(h.ctx.isHayvenhurstRevealed(),true);
 assert.equal(h.ctx.model.hayvenhurstRevealed,true);
 assert.deepEqual(interactions(h),[hayvenhurstRevealId]);
};

// Approaching announces the available action; leaving removes the prompt
// without revealing anything. The same button remains the touch action.
for(const era of eras){
 const h=setup({era}),e=h.ctx;h.approach();assertLocked(h);
 [e.x,e.z]=e.world([hayvenhurstMailbox.p[0]-10.5,hayvenhurstMailbox.p[1]]);
 e.updateLabels();assert.equal(h.get('hayvenhurst-mailbox-action').hidden,true);assertLocked(h);
 h.approach();assert.equal(h.get('hayvenhurst-mailbox-action').hidden,false);assertLocked(h);
 pass(era+' proximity prompt appears on approach, hides out of reach, and does not reveal automatically');
}

// A previous visit to a home does not stand in for the new deliberate action.
for(const oldVisits of [false,true]){
 const storage=memoryStorage(oldVisits?{version:1,discovered:{areas:[...hayvenhurstHouseIds],eggs:['roof-mixtape']}}:undefined);
 const h=setup({storage});assertLocked(h);
 assert.deepEqual(h.ctx.progress.snapshot().discovered.areas,oldVisits?hayvenhurstHouseIds:[]);
 assert.equal(h.ctx.progress.has('eggs','roof-mixtape'),oldVisits);
 assert.equal(h.ctx.progress.snapshot().totalGoals,216);
 pass((oldVisits?'Older house visits and cassette':'Fresh journal')+' remain locked without fabricated mailbox credit');
}

// Each supported era can unlock through either production input route.
for(const era of eras)for(const input of ['Space','button']){
 const h=setup({era}),e=h.ctx;h.approach();
 e.keys.add('KeyW');e.held.add('forward');e.buttonHolds.set('pad:forward:test','forward');
 const paints=h.calls.progressPaints||0,redraws=h.calls.stillRedraws||0;
 if(input==='Space')assert(h.key().defaultPrevented);else assert.equal(h.get('hayvenhurst-mailbox-action').onclick(),true);
 assertRevealed(h);assert.equal(e.keys.size,0);assert.equal(e.held.size,0);assert.equal(e.buttonHolds.size,0);
 assert.equal(e.renderer.shadowMap.needsUpdate,true);assert.equal(e.dirty,true);
 assert.equal(h.get('hayvenhurst-mailbox-action').hidden,true);
 assert.equal(h.get('time-travel-notice').hidden,false);assert.match(h.get('time-travel-message').textContent,/homes are revealed/i);
 assert.equal(h.calls.progressPaints,paints+1);assert.equal(h.calls.stillRedraws,redraws+1);
 assert.deepEqual(h.calls.houseVisibility,[false,true]);
 const before=e.progress.snapshot(),count=h.calls.progressPaints;
 for(let i=0;i<5;i++)h.key('Space',{repeat:true});
 h.up();h.key();assert.equal(h.get('hayvenhurst-mailbox-action').onclick(),false);
 assert.deepEqual(e.progress.snapshot(),before);assert.equal(h.calls.progressPaints,count);
 assert.deepEqual(h.calls.houseVisibility,[false,true]);
 pass(era+' '+input+' reveals once, saves once, clears motion and hides its prompt');
}
{
 const h=setup();h.approach();h.key('KeyE');assertRevealed(h);
 pass('The compatible E shortcut reaches the same mailbox controller');
}

// Stale UI must revalidate physical context before accepting the button.
for(const scenario of ['remote','wrong-height','no-support','wrong-support','not-ready','hidden','wilderness','driving','bicycle','rope','tower','booth','panel']){
 const h=setup(),e=h.ctx;h.approach();
 if(scenario==='remote')[e.x,e.z]=e.world([hayvenhurstMailbox.p[0]+20,hayvenhurstMailbox.p[1]]);
 if(scenario==='wrong-height')e.y=3;
 // These two cases inject an unavailable/changed floor at the geometry API
 // boundary; all successful cases above use the real production floor.
 if(scenario==='no-support')e.walkHeight=()=>null;
 if(scenario==='wrong-support')e.walkHeight=()=>1;
 if(scenario==='not-ready')e.ready=false;
 if(scenario==='hidden')e.document.hidden=true;
 if(scenario==='wilderness')e.timeTravel={...e.timeTravel,era:'wilderness'};
 if(scenario==='driving')e.driving=0;
 if(scenario==='bicycle')e.bike.s.mode='riding';
 if(scenario==='rope')assert(e.gymRope.start(...gymRopePlan[0].stance,gymRopePlan[0].baseHeight));
 if(scenario==='tower')e.towerRide={to:0};
 if(scenario==='booth')e.boothReturn=[0,0,0,0];
 if(scenario==='panel')e.panel.open=true;
 assert.equal(h.flow.atHayvenhurstMailbox(),false);
 assert.equal(h.get('hayvenhurst-mailbox-action').onclick(),false);
 assertLocked(h);assert.deepEqual(h.calls.houseVisibility,[false]);
 assert.equal(h.calls.progressPaints||0,0);
 pass('A stale button rejects '+scenario+' interaction');
}
for(const kind of ['button','summary','input','editable','panel','ctrlKey','altKey','metaKey']){
 const h=setup();h.approach();
 const target=kind==='input'?new FormField():kind==='editable'?{isContentEditable:true}:
  ['button','summary'].includes(kind)?{closest:()=>({})}:{closest:()=>null};
 if(kind==='panel')h.ctx.panel.open=true;
 const event=h.key('Space',{target,...(['ctrlKey','altKey','metaKey'].includes(kind)?{[kind]:true}:{})});
 assert.equal(event.defaultPrevented,false);assertLocked(h);
 pass(kind+' keeps native Space handling without opening the mailbox');
}
{
 const h=setup();h.approach();h.ctx.carNearby=0;h.get('tribute-action').hidden=false;
 h.key();assertRevealed(h);assert.equal(h.ctx.driving,-1);assert.equal(h.calls.tribute||0,0);
 pass('The physical mailbox takes Space before a nearby parked car or trivia');
}

// The complete production go()/linkedPlace() path guards direct links and
// directory-style requests. Choosing a house never performs the interaction.
for(const era of eras){
 const h=setup({era}),e=h.ctx;
 for(const id of hayvenhurstHouseIds){
  assert(h.flow.go(h.flow.linkedPlace(id),true));
  assert.equal(e.viewId,'hayvenhurst-mailbox');assert.equal(e.location.hash,'#hayvenhurst-mailbox');
  assert(Math.hypot(...e.grid([e.x,e.z]).map((v,i)=>v-e.hayvenhurstMailboxStop.p[i]))<1e-9);
  assertLocked(h);
 }
 assert.equal(h.flow.linkedPlace('hayvenhurst-mailbox'),e.hayvenhurstMailboxStop);
 pass(era+' house bookmarks and directory requests route to the mailbox while locked');
}
{
 const h=setup();h.approach();h.key();assertRevealed(h);
 const storage=h.storage,reloaded=setup({storage}),e=reloaded.ctx;
 assertRevealed(reloaded);assert.deepEqual(reloaded.calls.houseVisibility,[true]);
 assert.equal(reloaded.flow.openHayvenhurstMailbox(),false);
 e.timeTravel=e.unlockTimeTravel(e.timeTravel);
 // Era transitions can relocate to unrelated regional scenes. Retain the
 // shared harness's label adapter there; mailbox prompt rendering is covered
 // by the real updateLabels() before and after every successful interaction.
 const labels=e.updateLabels;e.updateLabels=()=>{reloaded.calls.labels++};
 for(const era of ['photo','modern','wilderness','brick']){
  assert(reloaded.flow.changeFinish(era,true));assertRevealed(reloaded);
  assert.equal(e.modernWorld.visible,era!=='wilderness');
 }
 e.updateLabels=labels;
 for(const id of hayvenhurstHouseIds){
  assert(reloaded.flow.go(reloaded.flow.linkedPlace(id),false));assert.equal(e.viewId,id);
 }
 const finalReload=setup({storage});assertRevealed(finalReload);
 pass('Real saved-state initialization restores reveal through reload, all eras and original house bookmarks');
}

// The actual observer cannot credit invisible houses. Reveal comes exclusively
// through the physical controller before the same viewpoints can count.
{
 const h=setup(),e=h.ctx,observer=createExplorationObserver(e.progress);
 const visits=[hayvenhurstHouse,hayvenhurstRanch,hayvenhurstEndHouse].map(house=>{
  const p=house.discovery;
  return {era:'brick',gx:p.p[0],gz:p.p[1],height:p.height??(p.level||0)*e.RISE,yaw:0};
 });
 for(const state of visits)observer.sample(state);
 for(const id of hayvenhurstHouseIds)assert.equal(e.progress.has('areas',id),false);
 assertLocked(h);h.approach();h.key();assertRevealed(h);
 for(const state of visits)observer.sample(state);
 for(const id of hayvenhurstHouseIds)assert.equal(e.progress.has('areas',id),true,id+' becomes discoverable after opening the mailbox');
 pass('Invisible home viewpoints grant no visits; actual mailbox use enables all three discoveries');
}

// Use the full production property-map renderer with actual imported plans.
// Compare the three house outlines before and after the real interaction.
{
 const parcels=source.match(/^const boulevardParcels=([^\n]+);$/m)?.[1];assert(parcels);
 const mapNames=['scatteredHouses','northRetailSites','neighborhoodBuildings','hayvenhurstCorners','encinoCarWash','laReinaPlan','laReinaPoint',...parcels.slice(1,-1).split(',')];
 const data={};
 await Promise.all(mapNames.map(async name=>{
  const binding=[...source.matchAll(/^import \{([^}]+)\} from '([^']+)';/gm)].find(m=>m[1].split(',').includes(name));
  assert(binding,'Production map import '+name);
  const module=await import(new URL('../dist/'+binding[2].slice(2),import.meta.url));data[name]=module[name];
 }));
 for(const era of eras){
  const h=setup({era}),e=h.ctx;Object.assign(e,data);
  vm.runInContext('globalThis.boulevardParcels='+parcels+';\n'+controller('drawPropertyMap'),e);
  const outlines=hayvenhurstHouseIds.map(id=>e.districtBuildings.find(b=>b.id===id).outline);
  const capture=()=>{const shapes=[];e.drawPropertyMap(outline=>shapes.push(outline));return shapes};
  const hidden=capture();for(const shape of outlines)assert(!hidden.includes(shape));
  h.approach();h.key();const shown=capture();for(const shape of outlines)assert(shown.includes(shape));
  assert.equal(shown.length,hidden.length+3,'Exactly the three secret building footprints are added');
  pass(era+' actual property map hides all three footprints until the mailbox opens');
 }
}

const html=await readFile(new URL('../dist/index.html',import.meta.url),'utf8');
assert.match(html,/<button[^>]*id="hayvenhurst-mailbox-action"[^>]*aria-keyshortcuts="Space"/);
assert.equal((html.match(/id="hayvenhurst-mailbox-action"/g)||[]).length,1);
const mailboxButton=html.match(/<button[^>]*id="hayvenhurst-mailbox-action"[^>]*>[\s\S]*?<\/button>/)?.[0];
assert.match(mailboxButton,/Press <kbd>Space<\/kbd> to reveal the three homes\./);
assert.match(mailboxButton,/Tap here to reveal the three homes\./);
assert.match(mailboxButton,/aria-live="polite"/);
pass('The prominent mailbox control describes the result and advertises keyboard and touch actions');
const files=['walk.mjs','index.html','style.css','hayvenhurst-reveal.mjs','exploration-catalog.mjs','exploration-progress.mjs','progress-ui.mjs'];
const sourceHashes=Object.fromEntries(await Promise.all(files.map(async name=>[name,createHash('sha256').update(await readFile(new URL('../dist/'+name,import.meta.url))).digest('hex')])));
const result={release:135,status:'PASS',checks:checks.length,actualControllers:true,actualKeyAndButtonBindings:true,
 actualFloorForSuccessfulInteractions:true,actualSavedStateInitialization:true,actualPropertyMap:true,
 rendererGeometryCoverage:'tools/check-hayvenhurst-reveal-world.mjs',fallbackCoverage:'tools/check-sky-fallback.mjs',
 eras,actionId:hayvenhurstRevealId,hiddenHouseIds:hayvenhurstHouseIds,details:checks,sourceHashes};
if(process.argv[2])await writeFile(process.argv[2],JSON.stringify(result,null,2)+'\n');
console.log(JSON.stringify(result));
