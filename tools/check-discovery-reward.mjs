import assert from 'node:assert/strict';
import {createDiscoveryFeedback,createDiscoveryNameLookup,DISCOVERY_REWARD_MS} from '../dist/discovery-reward.mjs';
import {createExplorationProgress} from '../dist/exploration-progress.mjs';
import {explorationCatalog} from '../dist/exploration-catalog.mjs';

function harness(catalog=explorationCatalog){
 let time=0,id=0,allowed=true,blocked=false;
 const tasks=new Map(),microtasks=[],shows=[],hides=[];
 const feedback=createDiscoveryFeedback({
  show:(reward,restart)=>shows.push({reward,restart,time}),hide:()=>hides.push(time),
  nameFor:createDiscoveryNameLookup(catalog),
  isAllowed:()=>allowed,isBlocked:()=>blocked,
  defer:task=>microtasks.push(task),
  schedule:(task,delay)=>{tasks.set(++id,{task,at:time+delay});return id},
  cancel:key=>tasks.delete(key)
 });
 return {feedback,shows,hides,tasks,
  flush(){while(microtasks.length)microtasks.shift()()},
  advance(ms){time+=ms;for(const [key,job] of tasks)if(job.at<=time){tasks.delete(key);job.task()}},
  allow(value){allowed=value},block(value){blocked=value}
 };
}
const snapshot=(percent,discovered={})=>({percent,discovered});
assert(DISCOVERY_REWARD_MS>=3000,'Named discoveries must remain long enough to read');
const names=reward=>[...new Set(reward.items.map(item=>item.label))];
const lookup=createDiscoveryNameLookup(explorationCatalog);
let catalogLabels=0;
for(const [group,entries] of Object.entries(explorationCatalog))for(const item of entries){
 if(group==='specials')for(const milestone of ['specialFound','specialDriven'])assert.equal(lookup(milestone,item.id),item.label);
 else assert.equal(lookup(group,item.id),item.label);
 catalogLabels++;
}

// Empty placeholder and restored progress must not celebrate old discoveries.
const restored=harness();
restored.feedback.update({});restored.flush();
const saved=snapshot(41,{areas:['atrium'],cars:['coupe']});
restored.feedback.update(saved);restored.flush();
restored.feedback.update(saved);restored.flush();
assert.equal(restored.shows.length,0);

// Found and driven are separate milestones even with the same vehicle ID.
restored.feedback.update(snapshot(41,{...saved.discovered,specialFound:['delorean']}));
restored.flush();
assert.equal(restored.shows.length,1);
assert.equal(restored.shows[0].reward.discoveries,1);
assert.deepEqual(names(restored.shows[0].reward),[explorationCatalog.specials.find(item=>item.id==='delorean').label]);
assert.equal(restored.shows[0].restart,true);
restored.advance(500);
restored.feedback.update(snapshot(41,{...saved.discovered,specialFound:['delorean'],specialDriven:['delorean']}));
restored.flush();
assert.equal(restored.shows.length,1,'A later milestone cannot replace a still-readable name');
assert.equal(restored.tasks.size,1);
restored.advance(DISCOVERY_REWARD_MS-501);
assert.equal(restored.hides.length,0);
restored.advance(1);
assert.equal(restored.hides.length,1,'The first name keeps its full readable lifetime');
restored.flush();
assert.equal(restored.shows.length,2,'The later milestone is displayed next');
assert.equal(restored.shows.at(-1).reward.discoveries,1);
assert.equal(restored.shows.at(-1).reward.items[0].group,'specialDriven');
restored.advance(DISCOVERY_REWARD_MS);restored.flush();
restored.feedback.update(snapshot(42,{...saved.discovered,specialFound:['delorean'],specialDriven:['delorean']}));
restored.flush();
assert.equal(restored.shows.at(-1).restart,true,'A later reward can replay');
assert.equal(restored.shows.at(-1).reward.discoveries,0);
assert.equal(restored.shows.at(-1).reward.percent-restored.shows.at(-1).reward.fromPercent,1);

// A portal can award two categories in one event. The modal may open afterward.
const portal=harness();portal.feedback.update(snapshot(0));
portal.feedback.update(snapshot(2,{portals:['screen']}));
portal.feedback.update(snapshot(3,{portals:['screen'],eggs:['portal']}));
portal.block(true);portal.flush();
assert.equal(portal.shows.length,0,'Read the modal state after the input event');
portal.block(false);portal.feedback.resume();portal.flush();
assert.equal(portal.shows.length,1);
assert.equal(portal.shows[0].reward.discoveries,2);
portal.advance(DISCOVERY_REWARD_MS);
portal.feedback.resume();portal.flush();
assert.equal(portal.shows.length,1,'Repeated dialog closes cannot repeat an award');

// Rapid events never hide an earned name behind a generic count. Duplicate
// portal categories may share their exact catalog label in the same badge.
const burst=harness();burst.feedback.update(snapshot(0));
const gained={areas:['classic-atrium','food-court','van-nuys-airport'],eggs:['theater-portal'],portals:['cinema-screen']};
burst.feedback.update(snapshot(5,gained));burst.flush();
assert.deepEqual(names(burst.shows[0].reward),['Classic atrium','Third-floor food court']);
burst.advance(DISCOVERY_REWARD_MS);burst.flush();
assert.deepEqual(names(burst.shows[1].reward),['Van Nuys Airport','Theater screen portal']);
assert.equal(burst.shows[1].reward.discoveries,3,'Both portal milestones retain their scoring identity');
burst.advance(DISCOVERY_REWARD_MS);burst.flush();
assert.equal(burst.shows.length,2,'Every unique name appeared exactly once in this burst');
const done=harness();done.feedback.update(snapshot(99));
done.feedback.update(snapshot(100,{areas:['classic-atrium']}));done.flush();
assert.equal(done.shows[0].reward.percent,100);
assert.deepEqual(names(done.shows[0].reward),['Classic atrium'],'Completion still identifies the last discovery');
done.feedback.update(snapshot(0));done.flush();
assert.equal(done.tasks.size,0,'Reset clears an obsolete completion badge and its queue');

// Background tabs and hidden controls never accumulate a reward backlog.
const hidden=harness();hidden.feedback.update(snapshot(0));hidden.block(true);
hidden.feedback.update(snapshot(1,{eggs:['mixtape']}));hidden.flush();
hidden.allow(false);hidden.feedback.suspend();hidden.block(false);
hidden.feedback.update(snapshot(2,{eggs:['mixtape','portal']}));hidden.flush();
hidden.allow(true);hidden.feedback.resume();hidden.flush();
hidden.feedback.update(snapshot(2,{eggs:['mixtape','portal']}));hidden.flush();
assert.equal(hidden.shows.length,0);
hidden.feedback.update(snapshot(3,{eggs:['mixtape','portal'],areas:['atrium']}));hidden.flush();
assert.equal(hidden.shows.length,1);
hidden.feedback.suspend();assert.equal(hidden.tasks.size,0);

// Real discoveries still celebrate fractional gains. Repeated frames and
// repeated actions cannot create progress or reward an elapsed duration.
const catalog={areas:['atrium'],interactions:['browse-books','climb-rope'],props:['phone'],eggs:['tape'],
 cars:Array.from({length:40},(_,i)=>`car-${i}`),specials:['delorean'],
 eras:['brick','photo','modern','wilderness'],portals:['screen']};
const journal=createExplorationProgress({catalog,storage:null});
const real=harness();real.feedback.update(journal.snapshot());
journal.discover('cars','car-0');real.feedback.update(journal.snapshot());real.flush();
assert.equal(journal.snapshot().percent,0);
assert.equal(real.shows.length,1,'Fractional discoveries are rewarded');
real.advance(DISCOVERY_REWARD_MS);
const idleSnapshot=journal.snapshot();
for(let second=0;second<1800;second++){
 real.feedback.update(journal.snapshot());real.flush();real.advance(1000);
}
assert.deepEqual(journal.snapshot(),idleSnapshot,'Thirty minutes of unchanged frames add no progress');
assert.equal(real.shows.length,1,'Elapsed time cannot trigger a discovery reward');
assert.equal(journal.discover('cars','car-0'),false);
real.feedback.update(journal.snapshot());real.flush();
assert.equal(real.shows.length,1,'Repeating a driven vehicle stays quiet');
journal.discover('interactions','browse-books');real.feedback.update(journal.snapshot());real.flush();
assert.equal(real.shows.length,2);
assert.equal(real.shows.at(-1).reward.discoveries,1);
assert.equal(real.shows.at(-1).reward.percent,14,'A completed interaction awards the generous discovery score');
real.advance(DISCOVERY_REWARD_MS);
for(let repeated=0;repeated<100;repeated++){
 assert.equal(journal.discover('interactions','browse-books'),false);
 real.feedback.update(journal.snapshot());real.flush();
}
assert.equal(real.shows.length,2,'Repeated interactions cannot replay a reward');
journal.discover('cars','car-1');real.feedback.update(journal.snapshot());real.flush();
assert.equal(real.shows.length,3);
assert.equal(real.shows.at(-1).reward.discoveries,1);
assert.equal(real.shows.at(-1).reward.percent,14,'Another fractional discovery is rewarded without a percentage jump');

console.log(JSON.stringify({status:'PASS',catalogLabels,rewardMilliseconds:DISCOVERY_REWARD_MS,burstBatches:burst.shows.length}));
console.log('Discovery rewards passed: exact catalog names, separate specialty milestones, readable queued bursts, duplicate portal-label coalescing, named completion, quiet restore, fractional gains, modal deferral, background/filming suppression, reset cleanup, repeated-action silence, and no elapsed-time awards.');
