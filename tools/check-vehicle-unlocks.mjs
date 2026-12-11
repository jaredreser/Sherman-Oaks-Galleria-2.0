// Pure milestones, saved discovery migration, and actual observer gating.
// Usage: node tools/check-vehicle-unlocks.mjs [OUTPUT_RECEIPT]
import assert from 'node:assert/strict';
import {readFile,writeFile,mkdir} from 'node:fs/promises';
import {createHash} from 'node:crypto';
import path from 'node:path';
import {fileURLToPath} from 'node:url';
import {vehicleUnlockSteps,isRewardVehicle,vehicleUnlockThreshold,vehicleUnlocksAtPercent} from '../dist/vehicle-unlocks.mjs';
import {createExplorationProgress} from '../dist/exploration-progress.mjs';
import {explorationCatalog,createExplorationObserver,vehicleProgressId} from '../dist/exploration-catalog.mjs';
import {fleetHomes,createDriveState} from '../dist/driving.mjs';

const ids=vehicleUnlockSteps.map(step=>step.id),key='galleria-exploration-v1';
const expected=[
 'ecto-1','a-team-van','tmnt-van','kitt','jurassic-explorer','mystery-machine',
 'simpsons-sedan','inspectormobile','kaneda-bike','batmobile-1989','optimus-prime',
 'airwolf','ferris-ferrari','cobra-hiss','benny-cab','thundertank'
];
assert.deepEqual(ids,expected,'The final four requested vehicles must remain the 65/70/75/80 percent rewards');
assert(Object.isFrozen(vehicleUnlockSteps)&&vehicleUnlockSteps.every(Object.isFrozen));
assert.equal(new Set(ids).size,16);
for(let i=0;i<16;i++){
 const step=vehicleUnlockSteps[i],percent=(i+1)*5;
 assert.equal(step.percent,percent);assert.equal(vehicleUnlockThreshold(step.id),percent);
 assert(isRewardVehicle(step.id));
 assert.equal(vehicleUnlocksAtPercent(percent-1e-7).length,i,'A threshold must not round up early');
 assert.equal(vehicleUnlocksAtPercent(percent).length,i+1,'Every exact 5 percent step is inclusive');
 assert.equal(vehicleUnlocksAtPercent(percent+1e-7).length,i+1);
 assert.equal(fleetHomes.filter((home,index)=>vehicleProgressId(home,index)===step.id).length,1,'Every reward maps to one stable fleet identity');
}
for(const value of [-1,0,4.999,NaN,Infinity,-Infinity,'80',null])assert.deepEqual(vehicleUnlocksAtPercent(value),[]);
assert.equal(vehicleUnlocksAtPercent(80).length,16);assert.equal(vehicleUnlocksAtPercent(100).length,16);
for(const id of ['delorean','lafd-truck-88','angelyne-corvette','montana-realty-van','car-0']){
 assert.equal(isRewardVehicle(id),false);assert.equal(vehicleUnlockThreshold(id),0);
}

function memory(initial){
 let value=initial;return {writes:0,getItem:name=>name===key?value:null,
  setItem(name,next){assert.equal(name,key);this.writes++;value=next},get value(){return value}};
}
const catalog={areas:['visit'],interactions:['action'],props:['prop'],eggs:['egg'],
 cars:[...ids,'delorean'],specials:[...ids,'delorean'],eras:['brick'],portals:['screen']};
const create=(options={})=>createExplorationProgress({catalog,storage:null,...options});
const fresh=create();assert.equal(fresh.snapshot().percent,0);assert.deepEqual(fresh.takeVehicleUnlocks(),[]);
assert(ids.every(id=>!fresh.isVehicleUnlocked(id)));assert(fresh.isVehicleUnlocked('delorean'));
assert(fresh.discover('areas','visit'));
assert.equal(fresh.snapshot().rawPercent,40);assert.equal(fresh.snapshot().percent,53);
assert.equal(fresh.snapshot().totalFound,1,'Unlocking ten vehicles must not manufacture discoveries');
assert.deepEqual(fresh.takeVehicleUnlocks(),vehicleUnlockSteps.slice(0,10),'Crossed milestones catch up in order');
assert.deepEqual(fresh.takeVehicleUnlocks(),[],'Each announcement is consumed once');
assert(ids.slice(0,10).every(id=>fresh.isVehicleUnlocked(id)));
assert(ids.slice(10).every(id=>!fresh.isVehicleUnlocked(id)));
const stable=fresh.snapshot();
for(let i=0;i<500;i++){
 assert.equal(fresh.discover('areas','visit'),false);fresh.flush();
 assert.deepEqual(fresh.snapshot(),stable);assert.deepEqual(fresh.takeVehicleUnlocks(),[]);
}
fresh.discover('interactions','action');
assert.equal(fresh.snapshot().rawPercent,60);assert.equal(fresh.snapshot().percent,74);
assert.deepEqual(fresh.takeVehicleUnlocks(),vehicleUnlockSteps.slice(10,14));
assert(!fresh.isVehicleUnlocked('benny-cab')&&!fresh.isVehicleUnlocked('thundertank'));
fresh.discover('props','prop');
assert.equal(fresh.snapshot().percent,83);assert(ids.every(id=>fresh.isVehicleUnlocked(id)));
assert.deepEqual(fresh.takeVehicleUnlocks(),vehicleUnlockSteps.slice(14));
assert.equal(fresh.snapshot().totalFound,3,'Only the three actual discoveries count');
assert(fresh.snapshot().percent<100,'Unlocking the full fleet is not exploration completion');
const detached=fresh.snapshot();detached.unlockedVehicles.length=0;
assert.equal(fresh.snapshot().unlockedVehicles.length,16,'Snapshots cannot revoke earned vehicles');

// Preserve all old discoveries without treating unrestricted old drives as
// permission to skip the new final rewards.
const oldDiscovery={cars:[...ids],specialDriven:[...ids],eggs:['egg']};
const old=memory(JSON.stringify({version:1,discovered:oldDiscovery}));
const migrated=create({storage:old}),migratedSnapshot=migrated.snapshot();
for(const [group,values] of Object.entries(oldDiscovery))assert.deepEqual(migratedSnapshot.discovered[group],values);
assert.equal(migratedSnapshot.counts.specialFound.found,16);
assert.equal(JSON.parse(old.value).version,2);
assert.deepEqual(migratedSnapshot.unlockedVehicles,vehicleUnlocksAtPercent(migratedSnapshot.percent).map(step=>step.id));
for(const id of ['ferris-ferrari','cobra-hiss','benny-cab','thundertank'])assert(!migrated.isVehicleUnlocked(id),'Old drives cannot bypass requested late milestones');
assert.deepEqual(migrated.takeVehicleUnlocks().map(step=>step.id),migratedSnapshot.unlockedVehicles);
const resumed=create({storage:old});
assert.deepEqual(resumed.snapshot(),migratedSnapshot);assert.deepEqual(resumed.takeVehicleUnlocks(),[],'A saved unlock must not announce again on reload');

// A save already above several thresholds receives every missing vehicle
// once, and the same records make it available after a reload.
const catchupStore=memory(JSON.stringify({version:1,discovered:{areas:['visit'],interactions:['action']}}));
const catchup=create({storage:catchupStore});
assert.equal(catchup.snapshot().percent,74);assert.equal(catchup.takeVehicleUnlocks().length,14);
const reload=create({storage:catchupStore});assert.equal(reload.snapshot().unlockedVehicles.length,14);assert.deepEqual(reload.takeVehicleUnlocks(),[]);
const grown=create({storage:catchupStore,catalog:{...catalog,areas:Array.from({length:50},(_,i)=>i?'new-'+i:'visit'),interactions:Array.from({length:50},(_,i)=>i?'action-'+i:'action')}});
assert(grown.snapshot().percent<5,'Catalog growth deliberately lowers this fixture score');
assert.equal(grown.snapshot().unlockedVehicles.length,14,'Earned schema2 vehicles remain available when the catalog grows');
assert.deepEqual(grown.takeVehicleUnlocks(),[]);
const unsafe=memory(JSON.stringify({version:2,discovered:{},unlockedVehicles:['ecto-1','ecto-1','unknown',null,{},'car-0']}));
const sanitized=create({storage:unsafe});assert.deepEqual(sanitized.snapshot().unlockedVehicles,['ecto-1']);
assert.deepEqual(JSON.parse(unsafe.value).unlockedVehicles,['ecto-1']);
const futureRaw=JSON.stringify({version:3,discovered:{areas:['visit']},unlockedVehicles:[...ids]}),futureStore=memory(futureRaw);
const future=create({storage:futureStore});future.discover('areas','visit');future.flush();
assert.equal(futureStore.writes,0);assert.equal(futureStore.value,futureRaw);
assert(future.snapshot().sessionOnly);assert.equal(future.takeVehicleUnlocks().length,10);
const failed=create({storage:{getItem(){return null},setItem(){throw Error('quota')}}});
failed.discover('areas','visit');assert(failed.snapshot().sessionOnly);assert.equal(failed.takeVehicleUnlocks().length,10);
assert(failed.isVehicleUnlocked('ecto-1'),'Storage failure must retain live earned rewards');
const beforeReset=catchup.resetRevision;catchup.reset();
assert.equal(catchup.resetRevision,beforeReset+1);assert.equal(catchup.snapshot().percent,0);
assert.deepEqual(catchup.snapshot().unlockedVehicles,[]);assert.deepEqual(catchup.takeVehicleUnlocks(),[]);
assert.equal(create({storage:catchupStore}).snapshot().percent,0);

// The production observer cannot find or drive a locked car even when its
// finite coordinates exist, and a full reset discards partial driving credit.
const progress=createExplorationProgress({catalog:explorationCatalog,storage:null});
const observer=createExplorationObserver(progress),cars=fleetHomes.map(createDriveState);
const slot=fleetHomes.findIndex(home=>home.id==='ecto-1'),car=cars[slot];
Object.assign(car,{x:568,z:631,y:0,available:true});
const pose={era:'photo',gx:car.x,gz:car.z,height:car.y,yaw:0,cars};
observer.sample(pose);assert(!progress.has('specialFound','ecto-1'));
assert.equal(observer.recordDriving(slot,100),false);assert(!progress.has('cars','ecto-1'));
function earnFirst(){
 for(const area of explorationCatalog.areas){
  if(progress.isVehicleUnlocked('ecto-1'))break;
  progress.discover('areas',area.id);
 }
 assert(progress.isVehicleUnlocked('ecto-1'));
}
earnFirst();car.available=false;observer.sample(pose);assert(!progress.has('specialFound','ecto-1'));
car.available=true;observer.sample({...pose,era:'wilderness'});assert(!progress.has('specialFound','ecto-1'));
observer.sample(pose);assert(progress.has('specialFound','ecto-1'));
assert.equal(observer.recordDriving(slot,1.99),false);assert.equal(observer.recordDriving(slot,.01),true);
assert(progress.has('specialDriven','ecto-1'));assert.equal(observer.recordDriving(slot,50),false);
progress.reset();earnFirst();
assert.equal(observer.recordDriving(slot,.1),false,'Reset must discard the observer previous drive distance');
assert.equal(observer.recordDriving(slot,1.89),false);assert.equal(observer.recordDriving(slot,.01),true);

const repo=fileURLToPath(new URL('../',import.meta.url)),sourceFiles={};
for(const file of ['dist/vehicle-unlocks.mjs','dist/exploration-progress.mjs','dist/exploration-catalog.mjs','dist/driving.mjs']){
 const bytes=await readFile(path.join(repo,file));sourceFiles[file]=createHash('sha256').update(bytes).digest('hex');
}
const receipt={version:1,status:'PASS',sourceFiles,steps:vehicleUnlockSteps,thresholdBoundaryChecks:48,
 generosity:{zero:0,raw40:53,raw60:74,raw70:83},schemaMigration:'1 to 2, same key, strict milestone eligibility',
 scenarios:['ordered catch-up','one-shot announcements','no unlock discovery credit','quiet reload','earned rewards survive catalog growth',
 'sanitized saves','future-version protection','storage failure','full reset','locked observer proximity/driving','wilderness hiding','reset driving distance']};
if(process.argv[2]){const output=path.resolve(process.argv[2]);await mkdir(path.dirname(output),{recursive:true});await writeFile(output,JSON.stringify(receipt,null,2)+'\n')}
console.log(JSON.stringify(receipt));
console.log('Vehicle unlocks passed: sixteen 5-percent steps, generous discovery score, strict legacy migration, stable earned rewards, one-shot catch-up, zero passive credit, and locked/reset observer gates.');
