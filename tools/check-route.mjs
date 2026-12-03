import assert from 'node:assert/strict';
import {heightAt,stairPoint,stairs,RISE,places,arcade,inside} from '../dist/plan.mjs';
const S=stairs.length,G=stairs.gap,W=stairs.width;
const stages=[[-3,-W/2],[0,-W/2],[S,-W/2],[S+3,-W/2],[S+3,G+W/2],[S,G+W/2],[0,G+W/2],[-3,G+W/2],[-3,-W/2]];
function climb(stages,h){
 for(let k=1;k<stages.length;k++){
  const a=stages[k-1],b=stages[k],n=Math.ceil(Math.hypot(a[0]-b[0],a[1]-b[1])/.18);
  for(let i=1;i<=n;i++){const p=stairPoint(a[0]+(b[0]-a[0])*i/n,a[1]+(b[1]-a[1])*i/n);const next=heightAt(...p,h);assert.notEqual(next,null,'stair inaccessible at '+p);h=next}
 }return h;
}
let h=0;for(let f=1;f<=2;f++){h=climb(stages,h);assert(Math.abs(h-f*RISE)<.03)}
for(let f=1;f>=0;f--){h=climb(stages.slice().reverse(),h);assert(Math.abs(h-f*RISE)<.03)}
function reach(a,b,f){
 const s=2,rows=220,cols=156,q=[],seen=new Uint8Array(cols*rows),id=(x,z)=>Math.round(z/s)*cols+Math.round(x/s);
 q.push(id(...a));seen[q[0]]=1;
 for(let k=0;k<q.length;k++){const at=q[k],x=at%cols*s,z=Math.floor(at/cols)*s;if(Math.hypot(x-b[0],z-b[1])<3)return true;
 for(const [xx,zz] of [[x+s,z],[x-s,z],[x,z+s],[x,z-s]]){
  if(xx<0||xx>=cols*s||zz<0||zz>=rows*s)continue;const i=id(xx,zz);if(seen[i])continue;seen[i]=1;
  const next=heightAt(xx,zz,f*RISE);if(next!==null&&Math.abs(next-f*RISE)<.08)q.push(i);
 }}return false;
}
for(const p of places){assert.equal(heightAt(...p.p,p.level*RISE),p.level*RISE);assert(reach(stairPoint(-3,0),p.p,p.level),p.id+' unreachable')}
assert(inside(252,220,arcade.poly));assert(reach(places[4].p,[252,220],2));assert.equal(heightAt(153,190,RISE),null);
console.log('Six viewpoints, both switchbacks in both directions, open void, route to the arcade interior: passed');
