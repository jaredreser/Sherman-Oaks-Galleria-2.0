// Execute the production bicycle button handlers with the real trip state.
// A paused renderer must not change a retained ride through direct taps.
import assert from 'node:assert/strict';
import {readFile,writeFile} from 'node:fs/promises';
import {createHash} from 'node:crypto';
import vm from 'node:vm';
import {createBikeTrip} from '../dist/bike-trip.mjs';
import {world} from '../dist/plan.mjs';

const source=await readFile(new URL('../dist/walk.mjs',import.meta.url),'utf8');
const start=source.indexOf('function useBike(id){'),end=source.indexOf('const cars=fleetHomes.map(createDriveState);',start);
assert(start>=0&&end>start);const buttons=source.slice(start,end);
const helper=name=>{const match=source.match(new RegExp('^function '+name+'\\(\\)\\{[\\s\\S]+?^\\}','m'));assert(match);return match[0]};
const checks=[];
function harness({ready=false,usingStillViews=false,mode='riding'}={}){
 const nodes=new Map(),calls={sync:0,pad:0,release:0,wheel:0,projection:0,labels:0,focus:0,floor:0,obstacle:0,discoveries:[]};
 const node=id=>{if(!nodes.has(id))nodes.set(id,{});return nodes.get(id)};
 const bike=createBikeTrip();Object.assign(bike.s,{mode,x:170,z:500,h:0,yaw:.3,speed:2.75});
 const e={ready,usingStillViews,bike,bikeAction:'',driving:-1,bikeAvailable:()=>true,world,$:node,
  x:11,z:12,y:0,eyeY:0,yaw:.2,pitch:.1,walkFov:74,lensShift:.2,dirty:false,liftY:0,finishChoice:{value:'photo'},in2000s:()=>false,
  syncBike(){calls.sync++},updateBikePad(){calls.pad++},releaseMovement(){calls.release++},wheel:{clear(){calls.wheel++}},
  projectView(){calls.projection++},updateLabels(){calls.labels++},canvas:{focus(){calls.focus++}},
  recordDiscovery(...args){calls.discoveries.push(args)},heightAt(){calls.floor++;return 0},otherObstacle(){calls.obstacle++;return false}};
 vm.createContext(e);vm.runInContext(helper('bikePose')+'\n'+helper('leaveBike')+'\n'+buttons,e);
 const snapshot=()=>JSON.stringify({bike:bike.s,pose:[e.x,e.z,e.y,e.eyeY,e.yaw,e.pitch,e.walkFov,e.lensShift],dirty:e.dirty,calls});
 return {e,node,calls,snapshot};
}
const actions=[['mount','locked','riding'],['push','riding','pushing'],['remount','pushing','riding'],['lock','riding','locked'],['sample','parked','parked']];
for(const usingStillViews of [false,true]){
 for(const [action,mode] of actions){
  const h=harness({usingStillViews,mode});h.e.bikeAction=action;const before=h.snapshot();
  h.node('bike-action').onclick();assert.equal(h.snapshot(),before,'Paused direct '+action+' tap keeps trip, pose and UI work unchanged');
  checks.push((usingStillViews?'Still views':'Recovery')+' rejects direct '+action+' tap');
 }
 const h=harness({usingStillViews}),before=h.snapshot();h.node('bike-park').onclick();
 assert.equal(h.snapshot(),before,'Paused park tap keeps the rider aboard and skips collision queries');
 checks.push((usingStillViews?'Still views':'Recovery')+' rejects direct park tap');
}
for(const [action,mode,expectedMode] of actions){
 const h=harness({ready:true,mode});h.e.bikeAction=action;h.node('bike-action').onclick();
 assert.equal(h.e.bike.s.mode,expectedMode);assert.equal(h.e.dirty,true);assert.equal(h.calls.sync,1);assert.equal(h.calls.labels,1);assert.equal(h.calls.focus,1);
 if(action==='sample'){assert.equal(h.e.bike.s.sampled,true);assert.deepEqual(h.calls.discoveries,[['eggs','bike-trip']]);}
 if(action==='lock')assert.deepEqual([h.e.x,h.e.z],world([184.5,513]));
 checks.push('Ready renderer retains direct '+action+' action');
}
{
 const h=harness({ready:true}),before=[h.e.x,h.e.z];h.node('bike-park').onclick();
 assert.equal(h.e.bike.s.mode,'parked');assert.equal(h.e.bike.s.speed,0);assert.notDeepEqual([h.e.x,h.e.z],before);
 assert.equal(h.calls.floor,1);assert.equal(h.calls.obstacle,1);assert.equal(h.calls.labels,1);assert.equal(h.calls.focus,1);
 checks.push('Ready renderer retains direct park and safe dismount');
}
{
 const h=harness();h.e.bikeAction='push';h.node('bike-action').onclick();assert.equal(h.e.bike.s.mode,'riding');
 h.e.ready=true;assert.equal(h.e.bike.s.mode,'riding','Recovery does not replay a rejected action');
 h.node('bike-action').onclick();assert.equal(h.e.bike.s.mode,'pushing');
 checks.push('A fresh post-recovery tap works without replaying a paused tap');
}
const digest=value=>createHash('sha256').update(value).digest('hex');
const receipt={status:'PASS',cases:checks.length,checks,sourceHashes:{'dist/walk.mjs':digest(source),'dist/bike-trip.mjs':digest(await readFile(new URL('../dist/bike-trip.mjs',import.meta.url)))},
 limits:['Exercises production direct button handlers and real trip state; no physical browser or GPU test.']};
if(process.argv[2])await writeFile(process.argv[2],JSON.stringify(receipt,null,2)+'\n');
console.log(JSON.stringify(receipt,null,2));
