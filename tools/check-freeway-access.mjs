// Exercise the real car controller with room to steer on either side of each
// ramp, including the ground approach, the grade and the 405 merge.
import assert from 'node:assert/strict';
import {advanceCar,createDriveState,carExitPoint} from '../dist/driving.mjs';
import {SCALE} from '../dist/plan.mjs';
import {freewayDeck,freewayDeckHeight,freewayRamps,rampSection,westPoint,westShift,eastParapets} from '../dist/freeway-plan.mjs';
import {regionalBounds} from '../dist/regional-roads-plan.mjs';

const clamp=(v,a,b)=>Math.max(a,Math.min(b,v));
const angle=v=>Math.atan2(Math.sin(v),Math.cos(v));
function densify(points){
 const path=[];
 for(let i=1;i<points.length;i++){
  const a=points[i-1],b=points[i],n=Math.max(1,Math.ceil(Math.hypot(b[0]-a[0],b[1]-a[1])));
  for(let j=0;j<n;j++)path.push([a[0]+(b[0]-a[0])*j/n,a[1]+(b[1]-a[1])*j/n]);
 }
 path.push(points.at(-1));return path;
}
function drive(path,y,label){
 const car=createDriveState({p:path[0],y,yaw:Math.atan2(path[1][0]-path[0][0],path[0][1]-path[1][1])});
 let nearest=0,stalled=0;
 for(let i=0;i<18000;i++){
  const distance=j=>Math.hypot(path[j][0]-car.x,path[j][1]-car.z);
  while(nearest+1<path.length&&distance(nearest+1)<=distance(nearest))nearest++;
  if(nearest>=path.length-3){
   for(let n=0;n<100;n++)advanceCar(car,{brake:true},1/40,true);
   assert.equal(car.speed,0);assert(carExitPoint(car,true),label+' leaves a safe exit');return car;
  }
  const [tx,tz]=path[Math.min(nearest+9,path.length-1)],dx=tx-car.x,dz=tz-car.z;
  const error=angle(Math.atan2(dx,-dz)-car.yaw);
  const curvature=2*Math.sin(error)/(Math.hypot(dx,dz)*SCALE);
  const lock=.65-.39*Math.min(1,Math.abs(car.speed)/18),steer=Math.atan(2.42*curvature)/lock;
  advanceCar(car,{forward:car.speed<4.5,brake:car.speed>5.5,right:clamp(steer,0,1),left:clamp(-steer,0,1)},1/40,true);
  stalled=car.speed===0?stalled+1:0;
  assert(stalled<15,label+' stalled at '+JSON.stringify(car));
  const sideReach=(Math.abs(Math.sin(car.yaw))*2.18+Math.abs(Math.cos(car.yaw))*.98)/SCALE;
  const local=car.x-westShift(car.z);
  if(car.y>.8&&Math.abs(local-freewayDeck.east)<sideReach){
   assert(Math.abs(car.y-freewayDeck.height)<.2,label+' must rise above the retaining fill before merging');
   assert(!eastParapets.some(([a,b])=>car.z>=a&&car.z<=b),label+' crosses an unbroken visible parapet');
  }
 }
 assert.fail(label+' timed out');
}

for(const ramp of freewayRamps){
 const direction=Math.sign(ramp.end-ramp.start);
 for(const offset of [-5,5]){
  const foot=rampSection(ramp,0),top=rampSection(ramp,1);
  const points=[westPoint([foot.x-westShift(foot.z)+offset,ramp.start-direction*30])];
  for(let i=0;i<=60;i++){
   const s=rampSection(ramp,i/60);points.push([s.x+offset,s.z]);
  }
  points.push(westPoint([top.x-westShift(top.z)+offset,ramp.end+direction*35]));
  const path=densify(points),name=ramp.id+' with '+(offset*SCALE).toFixed(2)+'m lateral offset';
  const uphill=drive(path,ramp.id==='parking-exit'?0:-.11,name+' uphill');
  assert(Math.abs(uphill.y-freewayDeck.height)<.03,name+' reaches the 405');
  const downhill=drive([...path].reverse(),freewayDeck.height,name+' downhill');
  assert(Math.abs(downhill.y)<.12,name+' returns to street level');
 }
}

// The southbound drive now continues well beyond the Galleria. Both lanes
// share the extra alignment and remain inside the walkable world boundary.
assert(freewayDeck.south>=1400,'The 405 extends substantially beyond its former south endpoint');
assert(regionalBounds[3]>=freewayDeck.south+50,'The world boundary contains the south turnaround');
for(const local of [freewayDeck.west+23,freewayDeck.east-23]){
 const points=[];
 for(let z=740;z<freewayDeck.south-90;z+=3)points.push(westPoint([local,z]));
 const end=drive(points,freewayDeck.height,'Extended south 405 lane');
 assert(end.z>freewayDeck.south-110);
 // This long-established terminal now descends toward its ground apron.
 // Verify the driven car follows that grade instead of assuming a flat deck.
 assert(Math.abs(end.y-freewayDeckHeight(end.z))<.03);
 assert(end.y>0&&end.y<freewayDeck.height,'The southern lane descends toward its open ground exit');
}
console.log('Freeway access passed: all three ramps driven both ways at ±1.55m offsets, street feet and merges, visible parapet clearance, and both extended southern lanes.');
