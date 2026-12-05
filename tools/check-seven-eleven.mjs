import assert from 'node:assert/strict';
import {sevenEleven,sevenElevenFixture} from '../dist/seven-eleven-plan.mjs';
import {courtyardHotel} from '../dist/courtyard-marriott-plan.mjs';
import {districtBuildings,districtHeight,inRect} from '../dist/district-plan.mjs';
import {venturaCenterZ,onBoulevard} from '../dist/road-grid.mjs';
import {createDriveState,advanceCar} from '../dist/driving.mjs';
import {flightSolidHeight} from '../dist/delorean-flight.mjs';

const [w,n,e,s]=sevenEleven.bounds,building=districtBuildings.find(b=>b.id==='seven-eleven');
assert.strictEqual(building.bounds,sevenEleven.bounds,'Visible store and ground collision share one footprint');
assert(e<courtyardHotel.bounds[0],'The convenience store is west of Marriott');
assert(sevenEleven.lot.every(p=>!inRect(...p,courtyardHotel.bounds)),'Store lot does not occupy the hotel');
assert(!onBoulevard(...sevenEleven.pylon),'Pylon remains outside the driving lanes');
assert(sevenElevenFixture(...sevenEleven.pylon),'Pylon has a small physical pedestrian base');
const routes=[
 ['west driveway',[-487,venturaCenterZ(-487)],[-487,360]],
 ['east driveway',[-382,venturaCenterZ(-382)],[-382,360]],
 ['front forecourt',[-487,454],[-362,454]],
 ['rear loop',[-487,360],[-382,360]],
 ['Ventura frontage',[-530,venturaCenterZ(-530)],[-342,venturaCenterZ(-342)]]
];
let checks=0;
const body={halfLength:3.42,halfWidth:1.29,height:1.69,wheelbase:3.55};
function drive(name,a,b,era){
 const dx=b[0]-a[0],dz=b[1]-a[1],length=Math.hypot(dx,dz);
 const car=createDriveState({p:a,y:onBoulevard(...a)?-.11:0,yaw:Math.atan2(dx,-dz),body});
 let previous=[car.x,car.z],stalls=0;
 for(let step=0;step<1800;step++){
  const station=((car.x-a[0])*dx+(car.z-a[1])*dz)/length;
  if(station>=length-1){checks++;return}
  advanceCar(car,{forward:true},1/30,era==='brick',()=>false,false,era==='modern');
  assert(Number.isFinite(car.y),name+' support');
  if(Math.hypot(car.x-previous[0],car.z-previous[1])<1e-9)stalls++;else stalls=0;
  assert(stalls<8,era+' '+name+' stalled at '+[car.x,car.z]);
  previous=[car.x,car.z];
 }
 throw Error(era+' '+name+' timed out');
}
for(const era of ['brick','photo','modern']){
 for(const [name,a,b] of routes){drive(name,a,b,era);drive(name+' return',b,a,era)}
 const height=(x,z)=>districtHeight(x,z,0,4.2,era==='brick',era==='modern');
 for(const p of [[(w+e)/2,(n+s)/2],[w+.2,n+.2],[e-.2,s-.2]])assert.equal(height(...p),null,era+' store walls block walking');
 for(const p of [[-487,400],[-382,400],[-437,360],[-434,428],[-434,450]])assert.equal(height(...p),0,era+' access remains open');
 for(let z=428;z<=470;z+=1)assert.equal(height(-434,z),0,era+' sidewalk-to-door approach');
 assert.equal(height(...sevenEleven.pylon),null,era+' signpost pedestrian collision');
 const car=createDriveState({p:[-434,455],y:0,yaw:0,body});
 for(let step=0;step<260;step++)advanceCar(car,{forward:true},1/30,era==='brick',()=>false,false,era==='modern');
 assert(car.z-body.halfLength/.31>=s-.15,'The front wall stops the whole car');
 assert.equal(car.speed,0,'A vehicle stops at the storefront');
 assert.equal(flightSolidHeight(-430,405,era==='modern'),sevenEleven.roof+.03);
 assert.equal(flightSolidHeight(-460,389,era==='modern'),5.16,'Rooftop equipment remains solid to flight');
 assert.equal(flightSolidHeight(...sevenEleven.pylon,era==='modern'),sevenEleven.pylonTop,'Pylon is visible to flight collision');
}
console.log(`7-Eleven passed: ${checks} driving routes, clear door and forecourt approaches in all developed eras, solid building and pylon, roof/flight heights, and location west of Marriott.`);
