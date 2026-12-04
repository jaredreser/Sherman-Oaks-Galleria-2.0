// Walk through each May Co. door, ascend the outside stair, and leave its
// landing onto a real parking deck. Also trace the stair all the way back down.
import assert from 'node:assert/strict';
import {heightAt,RISE} from '../dist/plan.mjs';
import {northStair,garageDeckRise} from '../dist/north-garage-stairs.mjs';
import {northGarageHeight} from '../dist/north-parking.mjs';
const {west,east,center,garageDoor,first,last,mallDoor}=northStair;
const up=(west+center)/2,back=(east+center)/2,mall=(mallDoor+last)/2,garage=(garageDoor+first)/2;
function walk(path,y){
 for(let j=1;j<path.length;j++){
  const [x,z]=path[j-1],[u,v]=path[j],count=Math.ceil(Math.hypot(u-x,v-z)/.25);
  for(let i=1;i<=count;i++){
   const a=x+(u-x)*i/count,b=z+(v-z)*i/count,h=heightAt(a,b,y);
   assert(h!==null&&Math.abs(h-y)<.20,`Blocked near ${a.toFixed(2)},${b.toFixed(2)} at ${y.toFixed(2)} m`);
   y=h;
  }
 }
 return y;
}
const doorRoute=[[116,108],[116,58],[116,-37],[up,-37],[up,mall]];
const climb=[[up,mall],[up,garage]],descend=[[back,garage],[back,mall]];
const around=(z)=>[[up,z],[back,z]];
const decks=[1,3,4];
for(const [floor,deck] of decks.entries()){
 const route=[...doorRoute,...climb,[up,-104]],h=deck*garageDeckRise;
 assert.equal(walk(route,floor*RISE),h);
 assert.equal(walk(route.slice().reverse(),h),floor*RISE);
 assert.equal(northGarageHeight(up,garageDoor,h),null,'A car cannot follow the pedestrian bridge');
}
const stairs=[
 ...climb,...around(garage),...descend,...around(mall).reverse(),
 ...climb,...around(garage),...descend,...around(mall).reverse(),...climb
];
assert.equal(walk(stairs,0),4*garageDeckRise);
assert.equal(walk(stairs.slice().reverse(),4*garageDeckRise),0);
assert.equal(walk([[116,90],[116,-106]],0),0,'The original ground-floor crossing stays open');
assert.equal(heightAt(up-10,(first+last)/2,RISE),null,'The elevated side is guarded');
assert.equal(heightAt(center,(first+last)/2,RISE+.9),null,'No cutting over the middle rail');
assert.equal(heightAt(116,mallDoor,RISE),null,'The north gallery wall only opens at the stair landing');
console.log('Walked every mall exit to parking and back, all five exterior stair flights, the N1 crossing and the upper-deck edge guards.');
