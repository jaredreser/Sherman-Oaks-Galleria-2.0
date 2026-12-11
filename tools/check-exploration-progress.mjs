import assert from 'node:assert/strict';
import {createExplorationProgress} from '../dist/exploration-progress.mjs';
import {explorationCatalog} from '../dist/exploration-catalog.mjs';
import {hayvenhurstRevealId,hayvenhurstHouseIds} from '../dist/hayvenhurst-reveal.mjs';

const catalog={
 areas:[{id:'atrium',label:'Central atrium'},{id:'roof',label:'Mall roof'}],
 interactions:['browse-books','climb-rope'],
 props:['phone','pod'],eggs:['roof-mixtape','jumping-fries'],cars:['coupe','delorean'],
 specials:['delorean'],eras:['brick','photo','modern','wilderness'],portals:['screen']
};
const key='test-progress';
function memoryStorage(initial,name=key){
 const items=new Map(initial===undefined?[]:[[name,initial]]);
 return {writes:0,getItem(name){return items.get(name)??null},
  setItem(name,value){this.writes++;items.set(name,value)},items};
}
const storage=memoryStorage();
const create=(options={})=>createExplorationProgress({catalog,storageKey:key,storage,...options});
const progress=create();
assert.equal(progress.snapshot().percent,0);
assert.equal(progress.snapshot().storageAvailable,true);
assert.deepEqual(progress.snapshot().counts.specialFound,{found:0,total:1});
assert.equal(progress.snapshot().totalFound,0);
assert.equal(progress.snapshot().totalGoals,17,'Composite specialty and travel goals are counted once');
assert.equal(storage.writes,1,'Opening a journal must establish writable local storage');
assert.equal(progress.discover('areas','atrium'),true);
assert.equal(progress.discover('areas','atrium'),false,'Repeat visits cannot earn more credit');
assert.equal(progress.discover('areas','not-a-place'),false);
assert.equal(progress.discover('__proto__','atrium'),false);
assert.equal(progress.discover('toString','atrium'),false);
assert.equal(progress.has('areas','atrium'),true);
assert.equal(progress.has('areas','unknown'),false);
assert.equal(progress.has('__proto__','anything'),false);
assert.equal(progress.snapshot().rawPercent,20,'One of two areas contributes half of 40 raw points');
assert.equal(progress.snapshot().percent,28,'The early-discovery curve increases visible progress');

assert.equal(progress.discover('interactions','browse-books'),true);
const afterInteraction=progress.snapshot(),afterInteractionWrites=storage.writes;
assert.equal(afterInteraction.rawPercent,30);
assert.equal(afterInteraction.percent,41);
assert.equal(afterInteraction.totalFound,2);
assert.equal(progress.discover('interactions','browse-books'),false,'Repeat interactions cannot earn more credit');
assert.equal(progress.discover('interactions','unknown'),false);
for(let frame=0;frame<1800;frame++){
 assert.deepEqual(progress.snapshot(),afterInteraction,'Unchanged frames cannot add progress');
 progress.flush();
}
assert.equal(storage.writes,afterInteractionWrites,'Reading or flushing an unchanged journal creates no writes');
assert.equal('tick' in progress,false,'There is no elapsed-time scoring API');
for(const field of ['activeSeconds','activeMinutes','activeMinutesGoal']){
 assert.equal(Object.hasOwn(progress.snapshot(),field),false,'No clock field in the public snapshot: '+field);
 assert.equal(Object.hasOwn(JSON.parse(storage.getItem(key)),field),false,'No clock field in persisted state: '+field);
}
assert(!progress.snapshot().categories.some(c=>c.id==='time'),'Every scored category is a discovery goal');

progress.discover('specialDriven','delorean');
assert(progress.has('specialFound','delorean'),'Driving a specialty car also discovers it');
assert.equal(progress.snapshot().counts.specialDriven.found,1);
assert.equal(progress.snapshot().categories.find(c=>c.id==='specials').points,10);
assert.equal(progress.snapshot().counts.cars.found,0,'The controller explicitly credits general driving');
assert.equal(progress.snapshot().totalFound,4,'Found and driven are two specialty goals');
progress.discover('cars','delorean');
progress.discover('eras','brick');progress.discover('portals','screen');
assert.equal(progress.snapshot().categories.find(c=>c.id==='travel').progress,2/5);
assert.equal(progress.snapshot().totalFound,7);
const restored=create();
assert.deepEqual(restored.snapshot(),progress.snapshot(),'The journal restores discoveries and interaction goals');
const detached=restored.snapshot();
detached.discovered.areas.push('roof');detached.counts.cars.found=99;
detached.categories.find(c=>c.id==='interactions').found=99;
assert(!restored.has('areas','roof'),'Snapshots cannot mutate the journal');
assert.equal(restored.snapshot().counts.cars.found,1);
assert.equal(restored.snapshot().counts.interactions.found,1);

// Existing device journals use the same key and schema. Only their legitimate
// discoveries survive; the retired thirty-minute requirement has no value.
const legacyKey='galleria-exploration-v1';
for(const activeSeconds of [0,1800,1e9,-90,'999',null]){
 const legacy=memoryStorage(JSON.stringify({version:1,activeSeconds,discovered:{}}),legacyKey);
 const migrated=createExplorationProgress({catalog,storage:legacy});
 assert.equal(migrated.snapshot().percent,0,'Legacy playtime alone grants no progress');
 assert.equal(migrated.snapshot().totalFound,0);
 const saved=JSON.parse(legacy.getItem(legacyKey));
 assert.equal(saved.version,2);assert.equal(Object.hasOwn(saved,'activeSeconds'),false);
}
const oldDiscoveries={areas:['atrium','roof'],props:['phone'],eggs:['roof-mixtape'],
 cars:['delorean'],specialDriven:['delorean'],eras:['brick'],portals:['screen']};
const legacy=memoryStorage(JSON.stringify({version:1,activeSeconds:1800,discovered:oldDiscoveries}),legacyKey);
const migrated=createExplorationProgress({catalog,storage:legacy});
for(const [group,ids] of Object.entries(oldDiscoveries))assert.deepEqual(migrated.snapshot().discovered[group],ids);
assert(migrated.has('eggs','roof-mixtape'),'The existing cassette discovery and its car-music unlock survive');
assert(migrated.has('specialFound','delorean'),'Migrated specialty driving still implies discovery');
assert.deepEqual(migrated.snapshot().discovered.interactions,[],'New activities are not invented from old visits');
assert.equal(Object.hasOwn(JSON.parse(legacy.getItem(legacyKey)),'activeSeconds'),false);
assert.deepEqual(createExplorationProgress({catalog,storage:legacy}).snapshot(),migrated.snapshot(),'The rewritten journal reloads exactly');

// Unknown IDs, duplicate arrays, wrong types, and inconsistent specialty
// records do not create progress that the current catalog cannot complete.
const messy=memoryStorage(JSON.stringify({version:1,activeSeconds:-90,discovered:{
 areas:['atrium','atrium','gone'],interactions:['climb-rope','climb-rope','unknown'],
 props:'phone',cars:['coupe',{},null],specialFound:[],specialDriven:['delorean','unknown'],eras:['brick','future']
}}));
const sanitized=create({storage:messy});
assert.deepEqual(sanitized.snapshot().discovered.areas,['atrium']);
assert.deepEqual(sanitized.snapshot().discovered.interactions,['climb-rope']);
assert.deepEqual(sanitized.snapshot().discovered.props,[]);
assert.deepEqual(sanitized.snapshot().discovered.cars,['coupe']);
assert.deepEqual(sanitized.snapshot().discovered.specialFound,['delorean']);
assert.deepEqual(sanitized.snapshot().discovered.eras,['brick']);
assert.deepEqual(JSON.parse(messy.getItem(key)).discovered.areas,['atrium']);
for(const raw of ['{broken',JSON.stringify(null),JSON.stringify({version:1,activeSeconds:'999',discovered:null})]){
 const state=create({storage:memoryStorage(raw)}).snapshot();
 assert.equal(state.percent,0);assert.equal(state.totalFound,0);assert(state.storageAvailable);
}

const blocked={getItem(){throw new Error('blocked')},setItem(){throw new Error('blocked')}};
const session=create({storage:blocked});
assert.equal(session.snapshot().sessionOnly,true);
session.discover('areas','roof');session.discover('interactions','climb-rope');
assert.equal(session.has('areas','roof'),true,'Blocked storage must not disable live progress');
assert.equal(session.has('interactions','climb-rope'),true);
assert.equal(session.flush(),false);
const quota={getItem(){return null},setItem(){throw new Error('quota')}};
assert.equal(create({storage:quota}).snapshot().sessionOnly,true,'Write failures are reported in the snapshot');
assert.equal(create({storage:null}).snapshot().sessionOnly,true);
const futureRaw=JSON.stringify({version:3,activeSeconds:200,discovered:{areas:['roof']}});
const future=memoryStorage(futureRaw),futureState=create({storage:future});
futureState.discover('areas','atrium');futureState.discover('interactions','climb-rope');futureState.flush();
assert.equal(futureState.snapshot().sessionOnly,true);
assert.equal(future.writes,0,'This version must not overwrite a newer journal');
assert.equal(future.getItem(key),futureRaw,'Future-version storage remains byte-identical');

function complete(journal,source,skip=()=>false){
 for(const [group,list] of Object.entries(source)){
  const target=group==='specials'?'specialDriven':group;
  for(const item of list){const id=typeof item==='string'?item:item.id;if(!skip(target,id))journal.discover(target,id)}
 }
}
// All actual discoveries complete the game immediately, with no time gate.
const finishStore=memoryStorage(),finish=create({storage:finishStore});
complete(finish,catalog);
assert.equal(finish.snapshot().percent,100);
assert.equal(finish.snapshot().totalFound,17);assert.equal(finish.snapshot().totalGoals,17);
assert.equal(finish.snapshot().categories.reduce((sum,c)=>sum+c.weight,0),100);
assert.deepEqual(Object.fromEntries(finish.snapshot().categories.map(c=>[c.id,c.weight])),
 {areas:40,interactions:20,props:10,eggs:10,cars:5,specials:10,travel:5});
assert(finish.snapshot().categories.every(c=>c.progress===1));

// Catalog additions retain all earlier discoveries and add only unmet goals.
const grownCatalog={...catalog,areas:[...catalog.areas,{id:'garden',label:'Garden'}],interactions:[...catalog.interactions,'play-arcade']};
const grown=create({catalog:grownCatalog,storage:finishStore});
assert.deepEqual(grown.snapshot().discovered,finish.snapshot().discovered);
assert.equal(grown.snapshot().totalFound,17);assert.equal(grown.snapshot().totalGoals,19);
assert(grown.snapshot().percent<100);
grown.discover('areas','garden');grown.discover('interactions','play-arcade');
assert.equal(grown.snapshot().percent,100);

const largeCatalog={...catalog,cars:Array.from({length:1000},(_,i)=>'car-'+i)};
const almost=create({catalog:largeCatalog,storage:null});
complete(almost,largeCatalog,(group,id)=>group==='cars'&&id==='car-999');
assert.equal(almost.snapshot().percent,99,'One tiny missing goal can never round up to completion');
assert.equal(almost.snapshot().totalFound,almost.snapshot().totalGoals-1);
almost.discover('cars','car-999');assert.equal(almost.snapshot().percent,100);

finish.reset();assert.equal(finish.snapshot().percent,0);assert.equal(finish.snapshot().totalFound,0);
assert(finish.snapshot().categories.every(c=>c.found===0));
const empty=createExplorationProgress({catalog:{},storage:null});
assert.equal(empty.snapshot().percent,100,'Empty categories are complete, not impossible goals');
assert.equal(empty.snapshot().totalFound,0);assert.equal(empty.snapshot().totalGoals,0);

// Old house visits remain discoveries, but do not invent the new mailbox use.
const oldHomes=memoryStorage(JSON.stringify({version:1,discovered:{areas:[...hayvenhurstHouseIds],eggs:['roof-mixtape']}}),legacyKey);
const homes=createExplorationProgress({catalog:explorationCatalog,storage:oldHomes});
assert.deepEqual(homes.snapshot().discovered.areas,hayvenhurstHouseIds);
assert(homes.has('eggs','roof-mixtape'));
assert(!homes.has('interactions',hayvenhurstRevealId),'Prior house discoveries do not open the mailbox');
const beforeMailbox=createExplorationProgress({catalog:{...explorationCatalog,
 interactions:explorationCatalog.interactions.filter(item=>(typeof item==='string'?item:item.id)!==hayvenhurstRevealId)},storage:null});
assert.equal(homes.snapshot().totalGoals,beforeMailbox.snapshot().totalGoals+1,'The mailbox adds exactly one action milestone as the catalog grows');
assert.equal(homes.discover('interactions',hayvenhurstRevealId),true);
const unlockedHomes=createExplorationProgress({catalog:explorationCatalog,storage:oldHomes});
assert(unlockedHomes.has('interactions',hayvenhurstRevealId),'Mailbox use survives a saved journal reload');
assert.deepEqual(unlockedHomes.snapshot(),homes.snapshot());
assert.equal(unlockedHomes.discover('interactions',hayvenhurstRevealId),false,'Repeated mailbox use adds no credit');

console.log('Completion journal passed: generous discovery-only progress with unchanged raw weights, interaction and visit deduplication, no clock API or state, version1 migration, preserved cassette/house/mailbox discoveries, catalog growth, immediate all-goals 100%, 99% incomplete cap, aggregate goal counts, sanitization, persistence, storage failures, and future-version protection.');
