import assert from 'node:assert/strict';
import {newFlight,flyCanyon} from '../dist/canyon-flight.mjs';
import {heightAt,places,placeName,canyonCabinet,RISE} from '../dist/plan.mjs';
const targets=[-.25,.53,.19,-.65,-.34,.46,.72,-.17];
for(const rate of [20,60,120]){
 const run=newFlight();
 for(let i=0;i<rate*25;i++){
  const input=Math.max(-1,Math.min(1,(targets[run.gate]-run.x)*5-run.velocity));
  flyCanyon(run,input,1/rate);
 }
 assert.equal(run.gate,8);assert.equal(run.hits,8);assert(run.score>2300&&run.score<=2400);
 const ended={...run};flyCanyon(run,-1,1);assert.deepEqual(ended,run);
}
const missed=newFlight();for(let i=0;i<260;i++)flyCanyon(missed,1,.1);
assert.equal(missed.hits,1);assert.equal(missed.x,1);
const stop=places.find(p=>p.id==='canyon-flight');
assert.equal(heightAt(...stop.p,RISE*2),RISE*2);assert.equal(heightAt(...canyonCabinet,RISE*2),null);
assert.equal(heightAt(...stop.p,RISE*2,0,true),RISE*2);assert.equal(heightAt(...canyonCabinet,RISE*2,0,true),null);
assert(placeName(stop,'brick').includes('Felix'));assert(placeName(stop,'photo').includes('Thunder Blade'));
console.log('Canyon steering, score precision, missed gates, course completion, shared cabinet footprint and era-specific destination name verified.');
