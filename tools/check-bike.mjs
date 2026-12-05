import {freewayDeck,westLine,westPoint,serviceStreet,camarillo} from '../dist/freeway-plan.mjs';
import {bikeTripStart} from '../dist/district-plan.mjs';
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
function rideTo(x,z,brick=false){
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
b.perform('mount');assert.equal(heightAt(s.x,s.z,s.h),s.h);
b.startAtCamarillo();
assert.deepEqual([s.x,s.z,s.h,s.yaw],[bikeTripStart.x,bikeTripStart.z,bikeTripStart.h,bikeTripStart.yaw]);
assert(s.x>east,'The 1990s ride must begin east of the sealed freeway passage');
assert.equal(b.action(s.x+5,s.z-3,0),'mount');
assert.equal(heightAt(s.x,s.z,s.h,0,false),s.h);
b.perform('mount');assert.equal(s.mode,'riding');
// The 1990s route stays on the mall side of the freeway. The eastern through
// lane clears both the broad ramp feet and the coupe parked beside the drive.
const throughLane=serviceStreet.east-5;
for(const [x,z] of [...westLine([throughLane,bikeTripStart.z],[throughLane,515]),[36,523],[180,523],[180,514]])rideTo(x,z);
assert.equal(b.action(s.x,s.z,s.h),'lock');b.perform('lock');assert.equal(s.mode,'locked');
// Walk from the rack through the actual 1990s entrance onto the sales floor.
let x=184.5,z=513,h=0;
for(const [ex,ez] of [[200,510],[200,495],[200,458],[216,458.7]]){
 const a=x,d=z,steps=Math.ceil(Math.hypot(ex-a,ez-d)*3);
 for(let j=1;j<=steps;j++){
  x=a+(ex-a)*j/steps;z=d+(ez-d)*j/steps;h=heightAt(x,z,h,0,false);assert.notEqual(h,null,'Blocked on foot at '+[x,z]);
 }
}
assert.equal(b.action(x,z,h),'sample');b.perform('sample');assert.equal(b.action(x,z,h),'');assert(s.sampled);
// A visitor who rides around to the opposite side still cannot cross the
// 1990s closure, even while pushing. A restored legacy pose is moved clear.
Object.assign(s,{x:west-15,z:camarillo.center,h:0,yaw:Math.PI/2,mode:'pushing',speed:0});
rideTo(west-7,camarillo.center);
for(let n=0;n<260;n++)b.advance(dt,1,0,false,false,blocked);
assert(s.x<west,'Sealed 1990s portal must stop the rider and bicycle');
Object.assign(s,{x:(west+east)/2,z:camarillo.center,h:0,speed:0});
b.closeTunnel();assert(s.x<=west-9||s.x>=east+9,'A legacy bicycle pose must move outside the sealed blockwork');
// Preserve a continuous pedestrian route beside the ramps in both mall eras.
// Check a shoulder on either side, not only a single ideal centreline.
for(const brick of [false,true])for(const offset of [-1,0,1]){
 let h=0;
 for(let z=-158;z<=515;z+=.5){
  const p=westPoint([serviceStreet.east-5+offset,z]);
  h=heightAt(...p,h,0,brick);
  assert(h!==null&&Math.abs(h)<.12,'Flat Galleria Lane path blocked at '+p);
 }
}
console.log('Verified the 1990s east-side bike start, mounting, Galleria Lane ride past ramps and parked car, Robinson’s locking and cologne walk, and sealed-passage protection.');
