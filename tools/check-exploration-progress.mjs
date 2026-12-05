import assert from 'node:assert/strict';
import {createExplorationProgress} from '../dist/exploration-progress.mjs';

const catalog={
 areas:[{id:'atrium',label:'Central atrium'},{id:'roof',label:'Mall roof'}],
 props:['phone','pod'],eggs:['tape','fries'],cars:['coupe','delorean'],
 specials:['delorean'],eras:['brick','photo','modern','wilderness'],portals:['screen']
};
const key='test-progress';
function memoryStorage(initial){
 const items=new Map(initial===undefined?[]:[[key,initial]]);
 return {writes:0,getItem(name){return items.get(name)??null},
  setItem(name,value){this.writes++;items.set(name,value)},items};
}
const storage=memoryStorage();
const create=(options={})=>createExplorationProgress({catalog,storageKey:key,storage,...options});
const progress=create();
assert.equal(progress.snapshot().percent,0);
assert.equal(progress.snapshot().storageAvailable,true);
assert.deepEqual(progress.snapshot().counts.specialFound,{found:0,total:1});
assert.equal(storage.writes,1,'Opening a journal must establish writable local storage');
assert.equal(progress.discover('areas','atrium'),true);
assert.equal(progress.discover('areas','atrium'),false,'Repeat visits cannot earn more credit');
assert.equal(progress.discover('areas','not-a-place'),false);
assert.equal(progress.discover('__proto__','atrium'),false);
assert.equal(progress.discover('toString','atrium'),false);
assert.equal(progress.has('areas','atrium'),true);
assert.equal(progress.has('areas','unknown'),false);
assert.equal(progress.has('__proto__','anything'),false);
assert.equal(progress.snapshot().percent,12,'One of two areas contributes half of 25 points');

const baselineWrites=storage.writes;
for(const bad of [undefined,null,-1,0,NaN,Infinity,3,120])assert.equal(progress.tick(bad),0);
assert.equal(progress.tick(1,false),0,'Idle, hidden and menu time is excluded');
assert.equal(progress.snapshot().activeSeconds,0);
for(let i=0;i<14;i++)assert.equal(progress.tick(1),1);
assert.equal(storage.writes,baselineWrites,'Clock writes are throttled');
progress.tick(1);
assert.equal(storage.writes,baselineWrites+1,'Fifteen active seconds flush the journal');
assert.equal(progress.snapshot().activeSeconds,15);
assert.equal(progress.tick(60),0,'A suspended frame cannot award a minute');
progress.tick(.25);
progress.flush();
assert.equal(JSON.parse(storage.getItem(key)).activeSeconds,15.25);

progress.discover('specialDriven','delorean');
assert(progress.has('specialFound','delorean'),'Driving a specialty car also discovers it');
assert.equal(progress.snapshot().counts.specialDriven.found,1);
assert.equal(progress.snapshot().categories.find(c=>c.id==='specials').points,15);
assert.equal(progress.snapshot().counts.cars.found,0,'The controller explicitly credits general driving');
progress.discover('cars','delorean');
progress.discover('eras','brick');progress.discover('portals','screen');
assert.equal(progress.snapshot().categories.find(c=>c.id==='travel').progress,2/5);
const restored=create();
assert.deepEqual(restored.snapshot(),progress.snapshot(),'The journal restores active time and discoveries');
const detached=restored.snapshot();
detached.discovered.areas.push('roof');detached.counts.cars.found=99;
assert(!restored.has('areas','roof'),'Snapshots cannot mutate the journal');
assert.equal(restored.snapshot().counts.cars.found,1);

// Unknown IDs, duplicate arrays, wrong types, and inconsistent specialty
// records do not create progress that the current catalog cannot complete.
const messy=memoryStorage(JSON.stringify({version:1,activeSeconds:-90,discovered:{
 areas:['atrium','atrium','gone'],props:'phone',cars:['coupe',{},null],
 specialFound:[],specialDriven:['delorean','unknown'],eras:['brick','future']
}}));
const sanitized=create({storage:messy});
assert.equal(sanitized.snapshot().activeSeconds,0);
assert.deepEqual(sanitized.snapshot().discovered.areas,['atrium']);
assert.deepEqual(sanitized.snapshot().discovered.props,[]);
assert.deepEqual(sanitized.snapshot().discovered.cars,['coupe']);
assert.deepEqual(sanitized.snapshot().discovered.specialFound,['delorean']);
assert.deepEqual(sanitized.snapshot().discovered.eras,['brick']);
assert.deepEqual(JSON.parse(messy.getItem(key)).discovered.areas,['atrium']);
for(const raw of ['{broken',JSON.stringify(null),JSON.stringify({version:1,activeSeconds:'999',discovered:null})]){
 const state=create({storage:memoryStorage(raw)}).snapshot();
 assert.equal(state.percent,0);assert.equal(state.activeSeconds,0);assert(state.storageAvailable);
}

const blocked={getItem(){throw new Error('blocked')},setItem(){throw new Error('blocked')}};
const session=create({storage:blocked});
assert.equal(session.snapshot().sessionOnly,true);
session.discover('areas','roof');session.tick(1);assert.equal(session.snapshot().activeSeconds,1);
assert.equal(session.has('areas','roof'),true,'Blocked storage must not disable live progress');
assert.equal(session.flush(),false);
const quota={getItem(){return null},setItem(){throw new Error('quota')}};
assert.equal(create({storage:quota}).snapshot().sessionOnly,true,'Write failures are reported in the snapshot');
assert.equal(create({storage:null}).snapshot().sessionOnly,true);
const future=memoryStorage(JSON.stringify({version:2,activeSeconds:200,discovered:{areas:['roof']}}));
const futureState=create({storage:future});
futureState.discover('areas','atrium');futureState.flush();
assert.equal(futureState.snapshot().sessionOnly,true);
assert.equal(future.writes,0,'This version must not overwrite a newer journal');
assert.equal(JSON.parse(future.getItem(key)).version,2);

// Completing the current catalog is deterministic. Time is only five points,
// and an almost-complete journal can never round up to 100 percent.
const finish=create({storage:memoryStorage(),activeMinutesGoal:1});
for(const [group,list] of Object.entries(catalog)){
 const target=group==='specials'?'specialDriven':group;
 for(const item of list)finish.discover(target,typeof item==='string'?item:item.id);
}
assert.equal(finish.snapshot().percent,95);
for(let second=0;second<59;second++)finish.tick(1);
finish.tick(.999999);
assert.equal(finish.snapshot().percent,99);
finish.tick(.000001);
assert.equal(finish.snapshot().percent,100);
assert.equal(finish.snapshot().categories.reduce((sum,c)=>sum+c.weight,0),100);
assert(finish.snapshot().categories.every(c=>c.progress===1));
finish.tick(1);assert.equal(finish.snapshot().activeSeconds,61,'Actual time continues beyond the scoring goal');
assert.equal(finish.snapshot().percent,100);
finish.reset();assert.equal(finish.snapshot().percent,0);assert.equal(finish.snapshot().activeSeconds,0);
assert.equal(create({storage:memoryStorage(),activeMinutesGoal:Infinity}).snapshot().activeMinutesGoal,30);
const empty=createExplorationProgress({catalog:{},storage:null,activeMinutesGoal:1});
assert.equal(empty.snapshot().percent,95,'Empty categories are already complete, not impossible goals');
for(let i=0;i<60;i++)empty.tick(1);
assert.equal(empty.snapshot().percent,100);

console.log('Completion journal passed: stable IDs, deduplication, weighted scoring, all-goals 100%, active-only clock, throttled persistence, sanitization, restore, storage failure fallback, and future-version protection.');
