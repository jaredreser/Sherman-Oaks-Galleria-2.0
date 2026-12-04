// Run with node tools/check-driving.mjs. All trajectories use the same throttle,
// steering, braking, collision probes and time integration as the browser.
import assert from 'node:assert/strict';
import {advanceCar,createDriveState,canEnterCar,carContains,carExitPoint} from '../dist/driving.mjs';
import {camarillo,freewayDeck,freewayRamps,rampSection} from '../dist/freeway-plan.mjs';
import {RISE,SCALE,heightAt} from '../dist/plan.mjs';
import {northRoofLaunch} from '../dist/north-parking.mjs';

const tick=1/40;
const clamp=(x,lo,hi)=>Math.max(lo,Math.min(hi,x));
const angle=a=>Math.atan2(Math.sin(a),Math.cos(a));
const pose=(x,z,yaw,y=0)=>Object.assign(createDriveState(),{x,z,yaw,y});
function stop(car){
 for(let i=0;i<160;i++)advanceCar(car,{brake:true},tick,true);
 assert.equal(car.speed,0);
}
function steer(car,error,speed,reverse=false){
 const throttle=Math.abs(car.speed)<speed;
 advanceCar(car,{forward:throttle&&!reverse,reverse:throttle&&reverse,brake:Math.abs(car.speed)>speed+1,
  right:clamp(error,0,1),left:clamp(-error,0,1)},tick,true);
}
function driveTo(car,x,z,speed=4,tolerance=2.4,reverse=false){
 let stalled=0;
 for(let i=0;i<5000;i++){
  const dx=x-car.x,dz=z-car.z;
  if(Math.hypot(dx,dz)<tolerance)return;
  const error=angle(Math.atan2(dx,-dz)-car.yaw+(reverse?Math.PI:0))*(reverse?-1:1);
  steer(car,3.5*error,speed,reverse);
  stalled=car.speed===0?stalled+1:0;
  assert(stalled<15,`Stopped on the way to [${x},${z}] at ${JSON.stringify(car)}`);
 }
 assert.fail(`Could not reach [${x},${z}]`);
}
// Draw a reference centreline in plan coordinates and steer toward a point a
// short distance ahead. These helpers only control the car's keyboard inputs.
function track(x,z,heading){
 const points=[[x,z]];
 function line(length){
  const n=Math.ceil(length);
  for(let i=0;i<n;i++){
   x+=Math.cos(heading)*length/n;z+=Math.sin(heading)*length/n;points.push([x,z]);
  }
 }
 function arc(delta,radius){
  const r=radius*Math.sign(delta);
  const cx=x-Math.sin(heading)*r,cz=z+Math.cos(heading)*r;
  const n=Math.ceil(Math.abs(delta)*radius);
  for(let i=0;i<n;i++){
   heading+=delta/n;
   x=cx+Math.sin(heading)*r;z=cz-Math.cos(heading)*r;points.push([x,z]);
  }
 }
 function bend(offset,radius){
  const a=Math.acos(1-Math.abs(offset)/(2*radius))*Math.sign(offset);
  arc(a,radius);arc(-a,radius);
 }
 return {points,line,arc,bend,get x(){return x}};
}
function follow(car,path,{reverse=false,visit=()=>{},speed=()=>3.6}={}){
 let nearest=0,stalled=0;
 for(let i=0;i<20000;i++){
  const distance=j=>Math.hypot(path[j][0]-car.x,path[j][1]-car.z);
  while(nearest+1<path.length&&distance(nearest+1)<=distance(nearest))nearest++;
  if(nearest>=path.length-3)return;
  const [tx,tz]=path[Math.min(nearest+9,path.length-1)];
  const dx=tx-car.x,dz=tz-car.z;
  const error=angle(Math.atan2(dx,-dz)-car.yaw+(reverse?Math.PI:0));
  const curvature=2*Math.sin(error)/(Math.hypot(dx,dz)*SCALE);
  const lock=.65-.39*Math.min(1,Math.abs(car.speed)/18);
  steer(car,Math.atan(2.42*curvature)/lock*(reverse?-1:1),speed(nearest),reverse);
  visit(nearest,car);
  stalled=car.speed===0?stalled+1:0;
  assert(stalled<15,`Stopped near reference point ${nearest} at ${JSON.stringify(car)}`);
 }
 assert.fail('Route timed out');
}
function underground(){
 const car=createDriveState();
 assert(canEnterCar(car,-68,299,0));assert(carContains(car,car.x,car.z,car.y));
 assert(carExitPoint(car,true));assert.equal(carExitPoint(car,true,()=>true),null);
 for(const [x,z,v,r] of [[-64,293,2.4,1],[-61.5,285.5,2.4,1.1],[-57,281.5,2.4,1],[-48,280,2.4,1.4],
   [110,280,5,2.4],[146,280,4,2.4]])driveTo(car,x,z,v,r);
 stop(car);assert.equal(car.y,-RISE);
 const exit=carExitPoint(car,false);assert(exit);assert(canEnterCar(car,...exit.p,exit.height));
 driveTo(car,110,280,3.4,2.2,true);driveTo(car,-63,280,3.4,2.2,true);
 stop(car);assert(Math.abs(car.y)<.02);
}
function onAndOff(){
 const car=pose(-87,552,0,-.11);
 const on=freewayRamps.find(r=>r.id==='ventura-on');
 const off=freewayRamps.find(r=>r.id==='parking-exit');
 driveTo(car,-87,529,4);
 for(let i=1;i<=16;i++){const p=rampSection(on,i/16);driveTo(car,p.x,p.z,6,2.2)}
 assert(Math.abs(car.y-freewayDeck.height)<.01);
 driveTo(car,-129,off.end,10);
 for(let i=15;i>=0;i--){const p=rampSection(off,i/16);driveTo(car,p.x,p.z,5,2.2)}
 driveTo(car,-61,-102,4);stop(car);
 assert(Math.abs(car.y)<.02);assert(carExitPoint(car,true));
}
function garage(){
 const car=pose(-67,-117,Math.PI/2),route=track(car.x,car.z,0),decks=[];
 route.line(32);route.bend(18.5,19);
 for(let i=0;i<4;i++){
  route.line(97-route.x);decks.push(route.points.length-1);
  if(i<3){route.arc(-Math.PI,16);route.line(route.x+12);route.arc(-Math.PI,16)}
 }
 route.line(22);route.bend(-19.5,26);route.line(185-route.x);
 const recorded=new Set();
 follow(car,route.points,{visit:(j,c)=>{
  for(let l=0;l<decks.length;l++)if(j>=decks[l]&&j<decks[l]+3){
   assert(Math.abs(c.y-(l+1)*2.91)<.10);recorded.add(l);
  }
 }});
 assert.equal(recorded.size,4);
 stop(car);assert.equal(car.y,northRoofLaunch.roof);assert(carExitPoint(car,true));
 const rooftop={...car};
 follow(car,[...route.points].reverse(),{reverse:true,speed:()=>2.7});
 stop(car);assert.equal(car.y,0);assert(car.x<-49);
 driveTo(rooftop,224,-118,9,2);
 let launched=false;
 for(let i=0;i<240;i++){
  advanceCar(rooftop,{forward:!launched},tick,true);
  if(rooftop.airborne){launched=true;assert.equal(carExitPoint(rooftop,true),null)}
  else if(launched)break;
 }
 assert(launched);assert(!rooftop.airborne);assert.equal(rooftop.y,0);assert(rooftop.x>247);
 stop(rooftop);assert(carExitPoint(rooftop,true));
}
function boundaries(){
 for(const open of [true,false]){
  // Walk all the way from one portal to the other only in the original era.
  let y=0,passed=true;
  for(let x=freewayDeck.east+4;x>=freewayDeck.west-4;x-=.8){
   y=heightAt(x,camarillo.center,y,0,open);
   if(y===null){passed=false;break}
  }
  assert.equal(passed,open);
  for(const eastbound of [true,false]){
   const car=pose(eastbound?-250:-90,camarillo.center,eastbound?Math.PI/2:-Math.PI/2);
   for(let i=0;i<250;i++)advanceCar(car,{forward:true},tick,open);
   assert(eastbound?car.x<freewayDeck.west-12:car.x>freewayDeck.east+12);
   assert.equal(car.speed,0);
  }
 }
 const car=pose(-65,110,0),peer=pose(-65,88,0);
 for(let i=0;i<160;i++)advanceCar(car,{forward:true},tick,true,(x,z,y)=>carContains(peer,x,z,y,.12));
 assert(car.z>101);assert.equal(car.speed,0);
 const shop=pose(501,200,-Math.PI/2,-.11);
 for(let i=0;i<180;i++)advanceCar(shop,{forward:true},tick,true);
 assert(shop.x>462);assert.equal(shop.speed,0);
 for(const northbound of [true,false]){
  const edge=northbound?freewayDeck.north:freewayDeck.south;
  const ending=pose(northbound?-134:-194,edge+(northbound?80:-80),northbound?0:Math.PI,freewayDeck.height);
  ending.speed=18;
  for(let i=0;i<80;i++)advanceCar(ending,{forward:true},.2,true);
  assert.equal(ending.y,freewayDeck.height);assert.equal(ending.speed,0);
  assert(northbound?ending.z>edge+6:ending.z<edge-6);
  assert(Math.abs(ending.z-edge)<21);assert(carExitPoint(ending,true));
  const turnaround=pose(northbound?-140:-190,edge+(northbound?38:-38),northbound?0:Math.PI,freewayDeck.height);
  const u=track(turnaround.x,turnaround.z,northbound?-Math.PI/2:Math.PI/2);
  u.arc(-Math.PI,25);u.line(50);
  follow(turnaround,u.points);
  assert(northbound?turnaround.x<-180:turnaround.x>-150);
  assert.equal(turnaround.y,freewayDeck.height);
  for(let i=0;i<60;i++)advanceCar(ending,{reverse:true},tick,true);
  assert(ending.speed<0);
 }
}
for(const test of [underground,onAndOff,garage,boundaries])test();
console.log('Driving passed: P1, I-405 on/off ramps and ends, garage ascent/descent, rooftop jump, safe exits, traffic and the pedestrian passage.');
