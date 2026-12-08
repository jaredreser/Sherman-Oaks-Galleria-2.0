import assert from 'node:assert/strict';
import {createDiscoveryFeedback,DISCOVERY_REWARD_MS} from '../dist/discovery-reward.mjs';
import {createExplorationProgress} from '../dist/exploration-progress.mjs';

function harness(){
 let time=0,id=0,allowed=true,blocked=false;
 const tasks=new Map(),microtasks=[],shows=[],hides=[];
 const feedback=createDiscoveryFeedback({
  show:(reward,restart)=>shows.push({reward,restart,time}),hide:()=>hides.push(time),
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
assert(DISCOVERY_REWARD_MS<1000);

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
assert.equal(restored.shows[0].restart,true);
restored.advance(500);
restored.feedback.update(snapshot(41,{...saved.discovered,specialFound:['delorean'],specialDriven:['delorean']}));
restored.flush();
assert.equal(restored.shows.at(-1).reward.discoveries,2);
assert.equal(restored.shows.at(-1).restart,false,'Bursts update one badge without extending it');
assert.equal(restored.tasks.size,1);
restored.advance(DISCOVERY_REWARD_MS-501);
assert.equal(restored.hides.length,0);
restored.advance(1);
assert.equal(restored.hides.length,1,'The original deadline remains under one second');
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
assert.equal(real.shows.at(-1).reward.percent,10,'A completed interaction awards its discovery weight');
real.advance(DISCOVERY_REWARD_MS);
for(let repeated=0;repeated<100;repeated++){
 assert.equal(journal.discover('interactions','browse-books'),false);
 real.feedback.update(journal.snapshot());real.flush();
}
assert.equal(real.shows.length,2,'Repeated interactions cannot replay a reward');
journal.discover('cars','car-1');real.feedback.update(journal.snapshot());real.flush();
assert.equal(real.shows.length,3);
assert.equal(real.shows.at(-1).reward.discoveries,1);
assert.equal(real.shows.at(-1).reward.percent,10,'Another fractional discovery is rewarded without a percentage jump');

console.log('Discovery rewards passed: quiet restore, fractional discoveries, group-qualified IDs, coalesced portal/vehicle awards, fixed sub-second lifetime, modal deferral, background/filming suppression, unique interaction rewards, repeated-action silence, and no elapsed-time awards.');
