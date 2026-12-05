// Shared east/west garage routes, using the real walker and vehicle support.
import assert from 'node:assert/strict';
import {RISE,SCALE,heightAt} from '../dist/plan.mjs';
import {advanceCar,createDriveState,carBody,carContains,carExitPoint,canEnterCar,fleetHomes,playerCarSpawn} from '../dist/driving.mjs';
import {lowerParking,lowerPlazaHeight,parkingDrive} from '../dist/lower-plaza-plan.mjs';
import {sepulvedaParking as east,sepulvedaParkingFloor} from '../dist/sepulveda-parking-plan.mjs';
import {modernSiteObstacle} from '../dist/modern-galleria-plan.mjs';

const eras=[{name:'1980s',open:true,modern:false},{name:'1990s',open:false,modern:false},{name:'2000s',open:false,modern:true}];
const tick=1/40,clamp=(n,a,b)=>Math.max(a,Math.min(b,n)),angle=a=>Math.atan2(Math.sin(a),Math.cos(a));
const parked=fleetHomes.map(createDriveState);
function obstacle(era,{peers=true,excluded=[]}={}){
 return (x,z,y)=>era.modern&&modernSiteObstacle(x,z,y)||peers&&parked.some((car,index)=>index!==0&&!excluded.includes(index)&&carContains(car,x,z,y));
}
function step(car,controls,era,blocked,n=1){for(let i=0;i<n;i++)advanceCar(car,controls,tick,era.open,blocked,false,era.modern)}
function stop(car,era,blocked){step(car,{brake:true},era,blocked,120);assert.equal(car.speed,0)}
function exitAndReenter(car,era,blocked){
 stop(car,era,blocked);
 const exit=carExitPoint(car,era.open,blocked,false,era.modern);
 assert(exit,`${era.name}: no safe exit at ${car.x}, ${car.z}, ${car.y}`);
 assert(canEnterCar(car,...exit.p,exit.height),'Parked driver must be able to reenter');
 assert.equal(heightAt(...exit.p,exit.height,0,era.open,era.modern),exit.height);
}
function track(x,z,heading){
 const points=[[x,z]];
 function line(length){const n=Math.ceil(length);for(let i=0;i<n;i++){x+=Math.cos(heading)*length/n;z+=Math.sin(heading)*length/n;points.push([x,z])}}
 function arc(delta,radius){
  const r=radius*Math.sign(delta),cx=x-Math.sin(heading)*r,cz=z+Math.cos(heading)*r,n=Math.ceil(Math.abs(delta)*radius);
  for(let i=0;i<n;i++){heading+=delta/n;x=cx+Math.sin(heading)*r;z=cz-Math.cos(heading)*r;points.push([x,z])}
 }
 function bend(offset,radius){const a=Math.acos(1-Math.abs(offset)/(2*radius))*Math.sign(offset);arc(a,radius);arc(-a,radius)}
 return {points,line,arc,bend,get x(){return x},get z(){return z}};
}
function follow(car,path,era,blocked,{reverse=false,speed=2.7}={}){
 let nearest=0,stalled=0;
 for(let frame=0;frame<24000;frame++){
  const distance=i=>Math.hypot(path[i][0]-car.x,path[i][1]-car.z);
  while(nearest+1<path.length&&distance(nearest+1)<=distance(nearest))nearest++;
  if(nearest>=path.length-3)return;
  const [tx,tz]=path[Math.min(nearest+9,path.length-1)],dx=tx-car.x,dz=tz-car.z;
  const error=angle(Math.atan2(dx,-dz)-car.yaw+(reverse?Math.PI:0));
  const curvature=2*Math.sin(error)/(Math.hypot(dx,dz)*SCALE),lock=.65-.39*Math.min(1,Math.abs(car.speed)/18);
  const steer=Math.atan(carBody(car).wheelbase*curvature)/lock*(reverse?-1:1),throttle=Math.abs(car.speed)<speed;
  step(car,{forward:throttle&&!reverse,reverse:throttle&&reverse,brake:Math.abs(car.speed)>speed+1,
   right:clamp(steer,0,1),left:clamp(-steer,0,1)},era,blocked);
  stalled=car.speed===0?stalled+1:0;
  assert(stalled<15,`${era.name}: vehicle stalled near path ${nearest}: ${JSON.stringify(car)}`);
 }
 assert.fail(`${era.name}: route timed out`);
}
// Follow the proven west driveway bend, continuing across the enlarged garage
// and directly up the Sepulveda ramp. Reverse the same geometry for inbound.
const through=track(...playerCarSpawn.p,-Math.PI/2);
through.bend(29,17);through.line(through.z-299);through.arc(Math.PI/2,19);through.line(505-through.x);
assert(Math.abs(through.z-east.center)<1e-6);

for(const era of eras){
 const blocked=obstacle(era);
 for(const path of [through.points,[...through.points].reverse()]){
  let h=path[0][0]>east.start?-.11:0;
  for(const [x,z] of path){
   assert(!blocked(x,z,h),`${era.name}: visible fixture blocks walk at ${x}, ${z}, ${h}`);
   const next=heightAt(x,z,h,0,era.open,era.modern);
   assert.notEqual(next,null,`${era.name}: unsupported walking point ${x}, ${z}, ${h}`);
   assert(Math.abs(next-h)<.34,'The walk cannot jump between surfaces');h=next;
  }
  assert(Math.abs(h-(path.at(-1)[0]>east.start?-.11:0))<.02);
 }
 for(const eastbound of [true,false]){
  const path=eastbound?through.points:[...through.points].reverse(),p=path[0];
  const car=createDriveState({p,y:eastbound?0:-.11,yaw:eastbound?0:-Math.PI/2});
  follow(car,path,era,blocked);exitAndReenter(car,era,blocked);
  assert(Math.abs(car.y-(eastbound?-.11:0))<.02,'Both entrances return to their street surface');
 }
 // Both ramp lanes remain independently walkable, including the two crests.
 for(const z of [east.north+7.5,east.south-7.5])for(const inward of [true,false]){
  let h=inward?-.11:-RISE;
  for(let i=0;i<=300;i++){
   const t=inward?i/300:1-i/300,x=east.apronEast+(east.foot-east.apronEast)*t;
   const next=heightAt(x,z,h,0,era.open,era.modern);
   assert.notEqual(next,null,`${era.name}: lane blocked at ${x}, ${z}`);h=next;
  }
  assert(Math.abs(h-(inward?-RISE:-.11))<1e-8);
 }
 // The low ramp may pass beneath buildings, but cannot capture their floors.
 assert.equal(lowerPlazaHeight(360,east.center,0,RISE,era.modern),undefined);
 assert.equal(heightAt(era.modern?350:320,east.center,era.modern?1.2:RISE,0,era.open,era.modern),era.modern?1.2:RISE);
 for(const z of [east.north,east.south]){
  assert.equal(lowerPlazaHeight(420,z,0,RISE,era.modern),null,'Ground-level visitors cannot cross the shaft rail');
 }
 const wall=createDriveState({p:[420,east.center],yaw:0,y:sepulvedaParkingFloor(420,RISE)});
 step(wall,{forward:true},era,blocked,120);
 assert.equal(wall.speed,0);assert(wall.z>east.north+5,'A car must stop at the ramp side wall');
 // Safe doors work on the open slope, under its roof, and in the new bay.
 for(const x of [430,355,240]){
  const car=createDriveState({p:[x,east.center],yaw:-Math.PI/2,y:x>=east.foot?sepulvedaParkingFloor(x,RISE):-RISE});
  exitAndReenter(car,era,blocked);
 }
 for(const id of ['a-team-van','tmnt-van','batmobile-1989']){
  const index=fleetHomes.findIndex(h=>h.id===id),home=fleetHomes[index];assert(home);
  const clear=obstacle(era,{excluded:[index]}),path=Array.from({length:286},(_,i)=>[505-i,east.center]);
  const car=createDriveState({...home,p:path[0],yaw:-Math.PI/2,y:-.11});
  follow(car,path,era,clear);assert.equal(car.y,-RISE);exitAndReenter(car,era,clear);
  follow(car,[...path].reverse(),era,clear,{reverse:true});assert(Math.abs(car.y+.11)<.02);
 }
 // Ecto-1's roof equipment meets the real low roof, not an arbitrary zone.
 const ectoIndex=fleetHomes.findIndex(h=>h.id==='ecto-1'),ectoHome=fleetHomes[ectoIndex];
 const ecto=createDriveState({...ectoHome,p:[505,east.center],yaw:-Math.PI/2,y:-.11});
 step(ecto,{forward:true},era,obstacle(era,{excluded:[ectoIndex]}),900);
 assert.equal(ecto.speed,0);
 assert(ecto.x>east.cover&&ecto.x<east.cover+carBody(ecto).halfLength/SCALE+1,'Tall equipment must stop at the visible covered-ramp entrance');
}
assert.equal(lowerParking[2],east.foot,'The ramp foot must meet the expanded garage exactly');
assert(parkingDrive.end===lowerParking[0],'The west connector remains joined to the same garage');
console.log('Sepulveda parking passed: two-way walking/driving through both entrances in all three eras, actual parked-car clearance, both ramp lanes, vehicle doors/reentry, shaft walls, upper-floor continuity, large-car access, and roof clearance.');
