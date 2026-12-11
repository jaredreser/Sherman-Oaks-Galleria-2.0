// Run with node tools/check-driving.mjs. All trajectories use the same throttle,
// steering, braking, collision probes and time integration as the browser.
import assert from 'node:assert/strict';
import {advanceCar,createDriveState,canEnterCar,carContains,carExitPoint,fleetHomes,nearestParkedCar,canRevealCar} from '../dist/driving.mjs';
import {camarillo,freewayDeck,freewayEndRamps,freewayRamps,rampSection,westShift,westPoint,westHeading} from '../dist/freeway-plan.mjs';
import {RISE,SCALE,heightAt} from '../dist/plan.mjs';
import {northGarageBounds,northRoofLaunch} from '../dist/north-parking.mjs';
import {anchorBounds} from '../dist/district-plan.mjs';
import {vehicleCurbSpots,vehicleHomeId} from '../dist/vehicle-curb-plan.mjs';
import {handlingFor} from '../dist/vehicle-powers.mjs';

for(const [west,north,,south] of [northGarageBounds,anchorBounds]){
 const z=(north+south)/2;
 const shoulderGap=(west-westPoint([freewayDeck.east,z])[0])*SCALE;
 assert(shoulderGap>=12&&shoulderGap<=18,'Garage and anchor should sit a few car lengths from the 405');
}

const tick=1/40;
const clamp=(x,lo,hi)=>Math.max(lo,Math.min(hi,x));
const angle=a=>Math.atan2(Math.sin(a),Math.cos(a));
const pose=(x,z,yaw,y=0)=>Object.assign(createDriveState(),{x,z,yaw,y});
function stop(car){
 for(let i=0;i<160;i++)advanceCar(car,{brake:true},tick,true);
 assert.equal(car.speed,0);
}
function steer(car,error,speed,reverse=false,blocked){
 const throttle=Math.abs(car.speed)<speed;
 advanceCar(car,{forward:throttle&&!reverse,reverse:throttle&&reverse,brake:Math.abs(car.speed)>speed+1,
  right:clamp(error,0,1),left:clamp(-error,0,1)},tick,true,blocked);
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
function follow(car,path,{reverse=false,visit=()=>{},speed=()=>3.6,blocked,lookahead=9}={}){
 let nearest=0,stalled=0;
 for(let i=0;i<20000;i++){
  const distance=j=>Math.hypot(path[j][0]-car.x,path[j][1]-car.z);
  while(nearest+1<path.length&&distance(nearest+1)<=distance(nearest))nearest++;
  if(nearest>=path.length-3)return;
  const [tx,tz]=path[Math.min(nearest+lookahead,path.length-1)];
  const dx=tx-car.x,dz=tz-car.z;
  const error=angle(Math.atan2(dx,-dz)-car.yaw+(reverse?Math.PI:0));
  const curvature=2*Math.sin(error)/(Math.hypot(dx,dz)*SCALE);
  const handling=handlingFor(car);let lock=.65-(.65-(handling?.fastSteer??.26))*Math.min(1,Math.abs(car.speed)/18);
  if(handling?.steerSpeedLimit&&Math.abs(car.speed)>handling.steerSpeedLimit)lock*=handling.steerSpeedLimit/Math.abs(car.speed);
  steer(car,Math.atan((car.body?.wheelbase??2.42)*curvature)/lock*(reverse?-1:1),speed(nearest),reverse,blocked);
  visit(nearest,car);
  stalled=car.speed===0?stalled+1:0;
  assert(stalled<15,`Stopped near reference point ${nearest} at ${JSON.stringify(car)}`);
 }
 assert.fail('Route timed out');
}
function underground(){
 const car=createDriveState();
 assert(canEnterCar(car,car.x-4,car.z,0));assert(carContains(car,car.x,car.z,car.y));
 assert(carExitPoint(car,true));assert.equal(carExitPoint(car,true,()=>true),null);
 const route=track(car.x,car.z,-Math.PI/2);
 route.bend(29,17);route.line(route.points.at(-1)[1]-299);
 route.arc(Math.PI/2,19);route.line(146-route.x);
 follow(car,route.points,{speed:()=>2.7});stop(car);assert.equal(car.y,-RISE);
 const exit=carExitPoint(car,false);assert(exit);assert(canEnterCar(car,...exit.p,exit.height));
 follow(car,[...route.points].reverse(),{reverse:true,speed:()=>2.5});
 stop(car);assert(Math.abs(car.y)<.02);
}
function onAndOff(){
 const car=pose(...westPoint([-86,552]),0,-.11);
 const on=freewayRamps.find(r=>r.id==='ventura-on');
 const off=freewayRamps.find(r=>r.id==='parking-exit');
 driveTo(car,...westPoint([-86,529]),4);
 for(let i=1;i<=16;i++){const p=rampSection(on,i/16);driveTo(car,p.x,p.z,6,2.2)}
 assert(Math.abs(car.y-freewayDeck.height)<.01);
 driveTo(car,freewayDeck.east-10+westShift(off.end),off.end,10);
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
   const car=pose(eastbound?freewayDeck.west-38:freewayDeck.east+32,camarillo.center,eastbound?Math.PI/2:-Math.PI/2);
   for(let i=0;i<250;i++)advanceCar(car,{forward:true},tick,open);
   assert(eastbound?car.x<freewayDeck.west-12:car.x>freewayDeck.east+12);
   assert.equal(car.speed,0);
  }
 }
 const car=pose(...westPoint([-65,110]),-.312),peer=pose(...westPoint([-65,88]),-.312);
 for(let i=0;i<160;i++)advanceCar(car,{forward:true},tick,true,(x,z,y)=>carContains(peer,x,z,y,.12));
 assert(car.z>101);assert.equal(car.speed,0);
 const shop=pose(501,200,-Math.PI/2,-.11);
 for(let i=0;i<180;i++)advanceCar(shop,{forward:true},tick,true);
 assert(shop.x>448&&shop.x<462,'The car should cross the curb and stop at the actual office wall');assert.equal(shop.speed,0);
 for(const northbound of [true,false]){
  const edge=northbound?freewayDeck.north:freewayDeck.south;
  const localCenter=(freewayDeck.west+freewayDeck.east)/2;
  // The terminal stretches now descend to open ground. Test a normal car
  // through each descent instead of asserting the removed turnaround walls.
  const end=freewayEndRamps[northbound?'north':'south'];
  const localX=localCenter+(northbound?31:-29),startZ=end.crest+(northbound?45:-45),finishZ=edge+(northbound?-22:22);
  const ending=pose(...westPoint([localX,startZ]),westHeading(startZ)+(northbound?0:Math.PI),freewayDeck.height);
  const path=Array.from({length:121},(_,i)=>westPoint([localX,startZ+(finishZ-startZ)*i/120]));
  follow(ending,path,{speed:()=>6});stop(ending);
  assert.equal(ending.y,0,'Freeway ends connect to drivable ground');
  assert(northbound?ending.z<edge-6:ending.z>edge+6,'Car can continue beyond the old end wall');
  assert(carExitPoint(ending,true),'Ground landing allows getting out');
  for(let i=0;i<60;i++)advanceCar(ending,{reverse:true},tick,true);
  assert(ending.speed<0);
 }
}
// Each visible car needs a reachable pickup, enough room to leave its original
// space, and collision at its new position after the player parks it.
const curbIds=new Set(vehicleCurbSpots.map(spot=>spot.id));
function curbDeparture(car,fleet,slot,blocked){
 const moved={...car},neighbors=fleet.slice();neighbors[slot]=moved;
 const id=vehicleHomeId(fleetHomes[slot]),reverse=id==='batmobile-1989'?3.85:['a-team-van','inspectormobile'].includes(id)?2.45:0;
 if(reverse){
  let frames=0;
  for(;frames<700&&Math.hypot(moved.x-car.x,moved.z-car.z)*SCALE<reverse;frames++){
   advanceCar(moved,{reverse:Math.abs(moved.speed)<.9,brake:Math.abs(moved.speed)>1.15},tick,true,blocked);
   assert(canRevealCar(moved,neighbors),id+' reversed into another parked car');
  }
  assert(frames<700,id+' could not reverse within its curb gap');
  for(let i=0;i<80;i++)advanceCar(moved,{brake:true},tick,true,blocked);
 }
 const body=moved.body??{halfWidth:.98,wheelbase:2.42};
 const path=track(moved.x,moved.z,Math.atan2(-Math.cos(moved.yaw),Math.sin(moved.yaw)));
 path.bend(-(10.4-body.halfWidth-.35)/SCALE,body.wheelbase/Math.tan(.57)/SCALE);path.line(14/SCALE);
 follow(moved,path.points,{blocked,lookahead:3,speed:()=>1.8,visit(){
  assert(canRevealCar(moved,neighbors),id+' curb pullout touched another parked car');
 }});
 return moved;
}
function allParkedCars(){
 const fleet=fleetHomes.map(createDriveState),homes=fleet.map(c=>({...c}));
 for(const [i,car] of fleet.entries()){
  const peers=(x,z,y)=>fleet.some((other,j)=>i!==j&&carContains(other,x,z,y));
  const pickup=carExitPoint(car,true,peers);
  const label=fleetHomes[i].name+' at '+fleetHomes[i].p;
  assert(pickup,label+' lacks a walkable door');
  assert.equal(nearestParkedCar(fleet,...pickup.p,pickup.height),i,label+' cannot be selected');
  const drives=[];
  // A long aircraft taxis more slowly than the ordinary cars. Give each
  // body enough throttle time to move its tail clear of its former centre.
  const departureSeconds=Math.max(110/60,1+2*(car.body?.halfLength??2.18)/(car.handling?.forwardSpeed??18));
  const curbGround=curbIds.has(vehicleHomeId(fleetHomes[i]))&&car.profile!=='Airwolf';
  if(curbGround)drives.push(curbDeparture(car,fleet,i,peers));
  else for(const reverse of [false,true]){
   const moved={...car};
   for(let k=0;k<Math.ceil(departureSeconds*60);k++)advanceCar(moved,{forward:!reverse,reverse},1/60,true,peers);
   drives.push(moved);
  }
  const travelled=c=>SCALE*Math.hypot(c.x-car.x,c.z-car.z);
  const moved=drives.sort((a,b)=>travelled(b)-travelled(a))[0];
  assert(travelled(moved)>3,label+' cannot clear its parking space');
  for(let k=0;k<100;k++)advanceCar(moved,{brake:true},1/60,true,peers);
  const newExit=carExitPoint(moved,true,peers);
  assert(newExit,label+' has no safe exit after driving');
  assert(!carContains(moved,car.x,car.z,car.y),label+' still blocks its old space');
  assert(carContains(moved,moved.x,moved.z,moved.y),label+' does not block its new space');
  const relocated=fleet.slice();relocated[i]=moved;
  assert.equal(nearestParkedCar(relocated,...newExit.p,newExit.height),i,label+' cannot be reentered');
  assert.deepEqual(fleet,homes,'another car moved while parked');
 }
 console.log('Checked pickup, driving, parking and re-entry for all '+fleet.length+' cars.');
}
for(const test of [underground,onAndOff,garage,boundaries,allParkedCars])test();
console.log('Driving passed: P1, I-405 on/off ramps and ends, garage ascent/descent, rooftop jump, safe exits, parked cars and the pedestrian passage.');
