import {freewayDeck,westLine} from '../dist/freeway-plan.mjs';
const {west,east}=freewayDeck;
import {createDriveState,carContains} from '../dist/driving.mjs';
import assert from 'node:assert/strict';
import * as T from '../dist/vendor/three.module.min.js';
import {heightAt} from '../dist/plan.mjs';
import {createBikeTrip,createBikeModel} from '../dist/bike-trip.mjs';
const b=createBikeTrip(),s=b.s,parkedCar=createDriveState();
const blocked=(x,z,h)=>carContains(parkedCar,x,z,h);
const sync=createBikeModel(new T.Scene());
const dt=1/60;
function rideTo(x,z,brick=true){
 // Angle toward each waypoint exactly as a rider turning the handlebars would.
 let stalled=0;
 for(let n=0;n<7000;n++){
  if(Math.hypot(s.x-x,s.z-z)<.6){s.speed=0;return}
  const oldX=s.x,oldZ=s.z;
  const target=Math.atan2(x-s.x,-(z-s.z)),delta=Math.atan2(Math.sin(target-s.yaw),Math.cos(target-s.yaw));
  const steer=Math.max(-1,Math.min(1,delta/(dt*1.8)));
  b.advance(dt,Math.abs(delta)<.17?1:0,steer,false,brick,blocked);sync(s);
  stalled=(n>20&&Math.abs(delta)<.04&&s.x===oldX&&s.z===oldZ)?stalled+1:0;
  assert(stalled<20,'Route blocked at '+JSON.stringify({...s,xTarget:x,zTarget:z}));
 }
 assert.fail('Timed out cycling to '+x+', '+z);
}
assert.equal(s.mode,'locked');
assert.equal(b.action(182,512,0),'mount');
b.perform('mount');assert.equal(heightAt(s.x,s.z,s.h),0);
b.startAtCamarillo();assert.equal(b.action(west-59,-156,0),'mount');
b.perform('mount');rideTo(west-6,-169);
for(let n=0;n<200;n++)b.advance(dt,1,0,false,true,blocked);
assert(s.x<west,'Mounted bike cannot enter narrow underpass');
b.perform('push');rideTo((west+east)/2,-169);
assert.equal(b.action(s.x,s.z,s.h),'');
b.closeTunnel();assert(s.x<=west-9||s.x>=east+9,'Switching eras moves bicycle outside blockwork');
for(const brick of [false,true]){
 b.startAtCamarillo();b.perform('mount');rideTo(west-7,-169);b.perform('push');
 if(!brick){
  for(let n=0;n<260;n++)b.advance(dt,1,0,false,false,blocked);
  assert(s.x<west,'Sealed portal stops rider and bicycle');
  continue;
 }
 rideTo(east+7,-169);assert.equal(b.action(s.x,s.z,s.h),'remount');b.perform('remount');
 for(const [x,z] of [...westLine([-72,-169],[-72,515]),[36,523],[180,523],[180,514]])rideTo(x,z);
 assert.equal(b.action(s.x,s.z,s.h),'lock');b.perform('lock');assert.equal(s.mode,'locked');
 // Walk from the rack through the actual entrance and onto the sales floor.
 let x=184.5,z=513,h=0;
 for(const [ex,ez] of [[200,510],[200,495],[200,458],[216,458.7]]){
  const a=x,d=z,steps=Math.ceil(Math.hypot(ex-a,ez-d)*3);
  for(let j=1;j<=steps;j++){
   x=a+(ex-a)*j/steps;z=d+(ez-d)*j/steps;h=heightAt(x,z,h,0,true);assert.notEqual(h,null,'Blocked on foot at '+[x,z]);
  }
 }
 assert.equal(b.action(x,z,h),'sample');b.perform('sample');assert.equal(b.action(x,z,h),'');assert(s.sampled);
}
console.log('Verified both bike approaches, mounting, tunnel width and era closure, remounting, ride to Robinson’s, locking and the walk to the cologne sample.');
