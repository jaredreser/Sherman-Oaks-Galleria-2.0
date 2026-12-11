// The two-slot relocation preserves the fleet while placing the starter car at
// the shared Ventura entrance frontage. Native frames verify the visible view.
import assert from 'node:assert/strict';
import {readFile,writeFile,mkdir} from 'node:fs/promises';
import {createHash} from 'node:crypto';
import {dirname,resolve} from 'node:path';
import {fleetHomes,createDriveState,carBody,canRevealCar,carContains,carExitPoint,canEnterCar,nearestParkedCar,toggleVehicleFlight} from '../dist/driving.mjs';
import {vehicleHomeId,vehicleCurbSpots} from '../dist/vehicle-curb-plan.mjs';
import {deloreanHome,deloreanStop} from '../dist/delorean.mjs';
import {heightAt,SCALE} from '../dist/plan.mjs';
import {plazaStairs} from '../dist/district-plan.mjs';
import {modernStairs,modernSiteObstacle} from '../dist/modern-galleria-plan.mjs';
import {filmObstacle} from '../dist/movie-locations.mjs';
const baselinePath=new URL('reference/vehicle-unlocks-163-checks.json',import.meta.url);
const baselineBytes=await readFile(baselinePath),baseline=JSON.parse(baselineBytes);
const digest=bytes=>createHash('sha256').update(bytes).digest('hex');
const oldSlots=baseline.curb.unchangedSlots,changed=new Set(['delorean','ferris-ferrari']);
assert.equal(fleetHomes.length,56);assert.equal(Object.keys(oldSlots).length,20);assert.equal(vehicleCurbSpots.length,20);
// Reversing exactly the two slot IDs and their new explanatory comment must
// reproduce the previous release's source byte for byte. The other eighteen
// homes and the relocation calculation therefore retain the same inputs.
const currentPlan=await readFile(new URL('../dist/vehicle-curb-plan.mjs',import.meta.url),'utf8');
const priorPlan=currentPlan.replace("['ferris-ferrari',47.020]","['delorean',47.020]")
 .replace("['delorean',324.456]","['ferris-ferrari',324.456]")
 .replace(' // The starter time machine is opposite the Ventura entrance steps in both\n // classic malls and the rebuilt plaza, where visitors naturally pass it.\n','');
assert.equal(digest(priorPlan),baseline.sourceFiles['dist/vehicle-curb-plan.mjs'],'Only the two curb assignments may change');
for(const [id,slot]of Object.entries(oldSlots)){
 const home=fleetHomes[slot];assert.equal(vehicleHomeId(home),id,id+' saved slot changed');
 assert.equal(home.y,-.11);
}
assert.deepEqual(fleetHomes[33].p,deloreanHome.p);assert.deepEqual(deloreanStop.target,deloreanHome.p);
assert.match(deloreanStop.name,/front entrance/i);
const classicFoot=[(plazaStairs[0]+plazaStairs[2])/2,plazaStairs[3]];
const modernSteps=modernStairs.find(stair=>stair.id==='ventura-plaza-steps');
assert(deloreanHome.p[0]>plazaStairs[0]&&deloreanHome.p[0]<plazaStairs[2]);
assert(deloreanHome.p[0]>modernSteps.bounds[0]&&deloreanHome.p[0]<modernSteps.bounds[2]);
const at=(car,a,s)=>[car.x+(a*Math.sin(car.yaw)+s*Math.cos(car.yaw))/SCALE,car.z+(-a*Math.cos(car.yaw)+s*Math.sin(car.yaw))/SCALE];
let parkedSamples=0,walkSamples=0,sightlineSamples=0;
const checks=[];
for(const era of ['brick','photo','modern']){
 const fleet=fleetHomes.map(createDriveState);
 for(const id of changed){
  const slot=fleetHomes.findIndex(home=>vehicleHomeId(home)===id),car=fleet[slot],body=carBody(car);
  const blocked=(x,z,y)=>(era==='modern'?modernSiteObstacle(x,z,y):filmObstacle(x,z,y,era))||fleet.some((other,j)=>j!==slot&&carContains(other,x,z,y));
  assert(canRevealCar(car,fleet),era+' '+id+' spawn footprint is occupied');
  for(const along of [-1,-.5,0,.5,1])for(const side of [-1,-.5,0,.5,1]){
   const p=at(car,along*body.halfLength,side*body.halfWidth);
   assert.equal(heightAt(...p,car.y,0,era==='brick',era==='modern'),car.y);
   assert(!blocked(...p,car.y));parkedSamples++;
  }
  const pickup=at(car,0,body.halfWidth+.44),pickupHeight=heightAt(...pickup,0,0,era==='brick',era==='modern');
  assert(canEnterCar(car,...pickup,pickupHeight));assert.equal(nearestParkedCar(fleet,...pickup,pickupHeight),slot);
  const exit=carExitPoint(car,era==='brick',blocked,false,era==='modern');assert(exit&&canEnterCar(car,...exit.p,exit.height));
  const result={era,id,slot,p:[car.x,car.z],pickup,exit};
  if(id==='delorean'){
   const start=era==='modern'?[car.x,modernSteps.a[1]+.5]:[classicFoot[0],classicFoot[1]+.5];
   const distance=Math.hypot(car.x-start[0],car.z-start[1])*SCALE;assert(distance<7,'The starter car must remain beside the entrance');
   let h=heightAt(...start,0,0,era==='brick',era==='modern');assert.equal(h,0);
   for(let i=0;i<=120;i++){
    const p=start.map((v,k)=>v+(pickup[k]-v)*i/120),next=heightAt(...p,h,0,era==='brick',era==='modern');
    assert(next!==null&&next!==undefined&&Math.abs(next-h)<.34&&!blocked(...p,h),era+' entrance-to-car route is blocked');h=next;walkSamples++;
   }
   // Production solid queries confirm an unobstructed eye-to-car approach.
   // The separately rendered native view checks the actual mesh appearance.
   for(const end of [at(car,-1.2,0),at(car,0,0),at(car,1.2,0)])for(let i=0;i<100;i++){
    const t=i/100,p=start.map((v,k)=>v+(end[k]-v)*t),h=1.64+(car.y+.9-1.64)*t;
    assert(!blocked(...p,h),era+' entrance sightline crosses a solid or another car');sightlineSamples++;
   }
   assert(toggleVehicleFlight({...car},blocked,era==='modern').ok,'Moving the starter must preserve clear hover access');
   Object.assign(result,{entranceApproach:start,distanceMetres:distance,clearWalk:true,solidQuerySightlines:3,hoverAvailable:true});
  }
  checks.push(result);
 }
}
const sourceFiles=Object.fromEntries(await Promise.all(['vehicle-curb-plan.mjs','driving.mjs','delorean.mjs','district-plan.mjs','modern-galleria-plan.mjs'].map(async file=>[file,digest(await readFile(new URL('../dist/'+file,import.meta.url)))])));
const receipt={status:'pass',release:164,baselineReceiptSha256:digest(baselineBytes),changedIds:[...changed],unchangedSpecialHomes:18,
 fleet:56,stableSlots:{delorean:33,'ferris-ferrari':37},classicEntrance:plazaStairs,modernEntrance:modernSteps.bounds,
 parkedSamples,walkSamples,sightlineSamples,checks,sourceFiles,
 limitations:['Sightline samples use production solid queries; native scene photographs provide actual mesh visibility review.']};
if(process.argv[2]){const output=resolve(process.argv[2]);await mkdir(dirname(output),{recursive:true});await writeFile(output,JSON.stringify(receipt,null,2)+'\n')}
console.log(JSON.stringify({status:'pass',swapped:2,unchangedSpecialHomes:18,parkedSamples,walkSamples,sightlineSamples,eras:3}));
