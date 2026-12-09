// Exercise the production walking step and swept vehicle controller. Fixtures
// describe geometric walls, while the facade, angled garage and shaft use the
// actual world plans. No collision hitbox or motion integrator is replaced.
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {createHash} from 'node:crypto';
import vm from 'node:vm';
import * as driving from '../dist/driving.mjs';
import {world,grid,heightAt,SCALE} from '../dist/plan.mjs';
import {worldDamage} from '../dist/world-damage.mjs';
import {vehicleRamp} from '../dist/vehicle-ramp-plan.mjs';
const {advanceCar,createDriveState,carBody,fleetHomes}=driving;
const eras=['brick','photo','modern'],clear=()=>false,results=[];
const truck={...fleetHomes.find(h=>h.id==='optimus-prime'),id:'collision-clearance-truck',profile:'collision-clearance-truck',power:null};
const homes=[fleetHomes[0],truck];
let driveFrames=0,walkSteps=0,bodyAssertions=0;
function setup(era){worldDamage.setEra(era);worldDamage.restoreCurrentEra();vehicleRamp.setEra(era);vehicleRamp.clear({force:true})}
function run(car,controls,era,frames=120,blocked=clear,dt=1/60,inspect=()=>{}){
 let stoppedFrames=0;
 for(let i=0;i<frames;i++){
  advanceCar(car,controls,dt,era==='brick',blocked,false,era==='modern');driveFrames++;
  assert([car.x,car.z,car.y,car.yaw,car.speed].every(Number.isFinite));
  if(car.speed===0)stoppedFrames++;
  inspect(car);
 }
 return stoppedFrames;
}
function extent(car,nx,nz){
 const b=carBody(car),s=Math.sin(car.yaw),c=Math.cos(car.yaw);
 return b.halfLength*Math.abs(nx*s-nz*c)+b.halfWidth*Math.abs(nx*c+nz*s);
}
for(const era of eras){
 setup(era);
 // Actual long south facade east of Sepulveda, including a real long truck
 // with its smashing ability explicitly disabled.
 for(const home of homes)for(const reverse of [false,true]){
  const yaw=Math.PI/2+(reverse?.18:-.18),car=createDriveState({...home,p:[reverse?1080:975,0],yaw,y:0});
  car.z=451+(extent(car,0,1)+.2)/SCALE;car.speed=reverse?-4:8;
  const start=car.x;
  const stoppedFrames=run(car,{forward:!reverse,reverse},era,120,clear,1/60,c=>{
   assert((c.z-451)*SCALE>=extent(c,0,1)-1e-7,'The full vehicle must remain outside the visible facade');bodyAssertions++;
   assert.equal(c.y,0);assert.equal(c.airborne,false);
  });
  const travelled=Math.abs(car.x-start)*SCALE;
  assert(travelled>(reverse?6:15),'A shallow scrape must retain useful forward or reverse movement');
  assert.equal(stoppedFrames,0,'A wall scrape must not repeatedly stop the vehicle');
  results.push({era,kind:'actual-facade',vehicle:home===truck?'long truck':'car',reverse,travelled,stoppedFrames});
 }
 for(const home of homes){
  const car=createDriveState({...home,p:[1000,470+carBody(home).halfLength/SCALE],yaw:0,y:0});car.speed=8;
  run(car,{forward:true},era,160,clear,1/60,c=>{
   assert((c.z-451)*SCALE>=extent(c,0,1)-1e-7,'Head-on collision cannot enter the building');bodyAssertions++;
  });
  assert.equal(car.speed,0,'Head-on contact still stops');assert.equal(car.x,1000,'No automatic lateral nudge on a head-on impact');
  results.push({era,kind:'head-on facade',vehicle:home===truck?'long truck':'car',stopped:true});
 }
 // Rotated walls use the same external obstacle callback as parked vehicles
 // and props. Analytic support distances independently check every frame.
 for(const degrees of [0,22,44,67]){
  const phi=degrees*Math.PI/180,nx=Math.cos(phi),nz=Math.sin(phi),tx=nz,tz=-nx;
  const heading=Math.atan2(tx+.18*nx,-tz-.18*nz),car=createDriveState({p:[800,1100],yaw:heading,y:0});
  const back=(extent(car,nx,nz)+.2)/SCALE;car.x-=back*nx;car.z-=back*nz;car.speed=8;
  const start=[car.x,car.z],wall=(x,z)=>(x-800)*nx+(z-1100)*nz>=0;
  const stoppedFrames=run(car,{forward:true},era,120,wall,1/60,c=>{
   assert(((c.x-800)*nx+(c.z-1100)*nz)*SCALE+extent(c,nx,nz)<1e-7,'Rotated wall must contain no part of the vehicle');bodyAssertions++;
  });
  const travelled=((car.x-start[0])*tx+(car.z-start[1])*tz)*SCALE;
  assert(travelled>14,'Glancing movement must work at non-axis-aligned walls');assert.equal(stoppedFrames,0);
  results.push({era,kind:'rotated-wall',degrees,travelled,stoppedFrames});
 }
 // The old exposed-shaft and low stair exclusions stay physical obstacles.
 for(const [name,p,yaw,limit] of [['underground shaft',[38,365],Math.PI/2,c=>c.x<50],['low stair',[185,-62],-Math.PI/2,c=>c.x>155]]){
  const car=createDriveState({p,yaw,y:0});run(car,{forward:true},era,120,clear,1/40);
  assert.equal(car.speed,0,name+' must still stop the car');assert(limit(car),name+' support cannot be bypassed');assert.equal(car.y,0);
  results.push({era,kind:name,stopped:true});
 }
}
setup('brick');
for(const dt of [1/120,1/60,1/20,.25]){
 const car=createDriveState({p:[1200,1200],yaw:Math.PI/2,y:0});car.speed=54;
 const wallX=1200+(carBody(car).halfLength+5)/SCALE;
 run(car,{forward:true,forwardSpeedScale:3},'brick',Math.ceil(.8/dt),(x,z)=>x>=wallX&&x<=wallX+.2/SCALE,dt,c=>{
  assert(c.x+extent(c,1,0)/SCALE<wallX,'Fast movement cannot tunnel through a20cm barrier');bodyAssertions++;
 });
 assert.equal(car.speed,0);assert(Math.abs(car.z-1200)<1e-9,'Head-on barriers do not steer or nudge the car');
 results.push({kind:'thin wall',dt,stopped:true});
}
const corner=createDriveState({p:[1190,1210],yaw:Math.PI/4,y:0});corner.speed=8;
run(corner,{forward:true},'brick',120,(x,z)=>x>=1205||z<=1200,1/60,c=>{
 assert(c.x+extent(c,1,0)/SCALE<1205&&c.z-extent(c,0,1)/SCALE>1200,'The whole car stays outside both corner walls');bodyAssertions++;
});assert.equal(corner.speed,0);results.push({kind:'closed corner',stopped:true});
for(const extraWidth of [.08,-.02]){
 const car=createDriveState({p:[1200,1200],yaw:0,y:0}),halfWidth=carBody(car).halfWidth+extraWidth;
 run(car,{forward:true},'brick',100,(x,z)=>Math.abs(x-1200)*SCALE>=halfWidth);
 if(extraWidth>0)assert((1200-car.z)*SCALE>5,'A genuinely clear narrow passage remains usable');
 else assert.equal(car.z,1200,'Sliding does not shrink the body to fit a narrow gap');
 results.push({kind:'narrow passage',extraWidth,travelled:(1200-car.z)*SCALE});
}
// No extra drag or speed change is applied when the original route is clear.
const free=createDriveState({p:[1200,1200],yaw:0,y:0});free.speed=8;run(free,{forward:true},'brick');
assert(Math.abs(free.speed-17.2)<1e-8);assert(Math.abs((1200-free.z)*SCALE-25.23833333333333)<1e-7);
results.push({kind:'clear ground',speed:free.speed,travelled:(1200-free.z)*SCALE});

const source=readFileSync(new URL('../dist/walk.mjs',import.meta.url),'utf8');
const actualStep=source.slice(source.indexOf('function step(dx,dz){'),source.indexOf('function initialise(){'));
assert(actualStep.includes('slideAlongObstacles'),'Exercise the actual walking integration');
function walker({p=[0,0],floor,realGrid=false}){
 const [x,z]=realGrid?world(p):p;
 const e={...driving,x,z,y:0,towerRide:null,gymRope:{active:()=>false},screenPortal:()=>false,
  grid:realGrid?grid:p=>p,otherObstacle:()=>false,atLiftElevation:()=>false,liftMoving:()=>false,inCabin:()=>false,walkHeight:floor};
 vm.runInNewContext(actualStep+'\nglobalThis.step=step;',e);return e;
}
for(const era of eras){
 const e=walker({p:[430.5,781.1],realGrid:true,floor:(x,z)=>heightAt(x,z,0,0,era==='brick',era==='modern')});
 for(let i=0;i<100;i++){
  e.step(-.07,0);walkSteps++;const p=grid([e.x,e.z]);
  assert.equal(heightAt(...p,0,0,era==='brick',era==='modern'),0,'Walking stays outside the actual angled garage');
 }
 const end=grid([e.x,e.z]);assert(end[1]>786,'Walking along the angled garage must continue without backing up');
 results.push({era,kind:'actual angled garage walking',end});
}
for(const [name,move,blocked,expectMotion] of [
 ['angled wall',[.07,0],(x,z)=>x-z>1e-9,true],
 ['head-on angled wall',[.07,-.07],(x,z)=>x-z>1e-9,false],
 ['head-on wall',[.07,0],(x,z)=>x>1e-9,false],
 ['closed corner',[.05,-.05],(x,z)=>x>1e-9||z< -1e-9,false],
 ['unsupported edge',[.07,0],(x,z)=>x>1e-9,false]
]){
 const e=walker({floor:(x,z)=>blocked(x,z)?null:0});
 for(let i=0;i<100;i++){e.step(...move);walkSteps++;assert(!blocked(e.x,e.z));}
 const travelled=Math.hypot(e.x,e.z);assert(expectMotion?travelled>4:travelled===0,name);
 results.push({kind:'walking '+name,travelled});
}
worldDamage.restoreCurrentEra();vehicleRamp.clear({force:true});vehicleRamp.setEra('brick');
const hashes=Object.fromEntries(['driving.mjs','walk.mjs'].map(path=>[path,createHash('sha256').update(readFileSync(new URL('../dist/'+path,import.meta.url))).digest('hex')]));
console.log(JSON.stringify({release:136,status:'PASS',scenarios:results.length,driveFrames,walkSteps,bodyAssertions,sourceHashes:hashes,results},null,2));
