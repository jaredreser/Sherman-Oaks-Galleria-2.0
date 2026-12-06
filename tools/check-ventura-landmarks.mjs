// Follow the public routes in the same coordinates and with the same physics as the player.
import assert from 'node:assert/strict';
import {heightAt,places,SCALE} from '../dist/plan.mjs';
import {hayvenhurstRoad,venturaCenterZ,hayvenhurstSignals,onHayvenhurst,sepulvedaCenterX} from '../dist/road-grid.mjs';
import {createDriveState,advanceCar,carBody,fleetHomes,carContains} from '../dist/driving.mjs';
import {flightSolidHeight} from '../dist/delorean-flight.mjs';
import {laReinaPlan,laReinaPoint,laReinaVehicleBlocked} from '../dist/la-reina-plan.mjs';
import {mobilStation,mobilCanopyCeiling} from '../dist/mobil-station-plan.mjs';
import {hayvenhurstCorners,cornersPoint,cornersVehicleBlocked,cornersPlaceAt} from '../dist/hayvenhurst-corners-plan.mjs';
import {gelsonsMarket,gelsonsInside,gelsonsVehicleBlocked} from '../dist/gelsons-market-plan.mjs';
import {diningParcel,venturaDiningStop} from '../dist/ventura-dining-plan.mjs';
import {encinoIhop,ihopVehicleBlocked} from '../dist/encino-ihop-plan.mjs';
import {encinoMcdonalds,mcdonaldsVehicleBlocked} from '../dist/encino-mcdonalds-plan.mjs';
import {pioneerChicken} from '../dist/pioneer-chicken-plan.mjs';
import {backgroundBuildings} from '../dist/district-scenery.mjs';
import {encinoCarWash,carWashPoint,carWashCanopyCeiling} from '../dist/encino-car-wash-plan.mjs';
import {roadsideDisplays} from '../dist/tribute-residential-and-roadside.mjs';
import {worldDamage} from '../dist/world-damage.mjs';

import {ventura76,station76VehicleBlocked} from '../dist/ventura-76-plan.mjs';
import {stCyril,churchVehicleBlocked} from '../dist/st-cyril-plan.mjs';
import {courtyardHotel} from '../dist/courtyard-marriott-plan.mjs';
import {mcgeesStorage,mcgeesVehicleBlocked} from '../dist/mcgees-storage-plan.mjs';
import {casaDeCadillac as cadillac,cadillacVehicleBlocked} from '../dist/casa-de-cadillac-plan.mjs';
import {regionalBounds} from '../dist/regional-roads-plan.mjs';
import {hiddenVehicleHomes} from '../dist/hidden-vehicles-plan.mjs';
import {billboardSites} from '../dist/billboards.mjs';

const deanStation=roadsideDisplays.find(display=>display.id==='dean');
assert(encinoCarWash.lot[0]>hayvenhurstRoad.centerX+hayvenhurstRoad.halfWidth);
assert(encinoCarWash.lot[2]<deanStation.p[0]);
assert(encinoCarWash.lotOutline.every(([x,z])=>z>=venturaCenterZ(x)+40-.001));
assert(gelsonsMarket.lot[0]>=hayvenhurstRoad.centerX+hayvenhurstRoad.halfWidth);
assert(gelsonsMarket.lot[2]<encinoCarWash.lot[0]);
assert(gelsonsMarket.lotOutline.every(([x,z])=>z>=venturaCenterZ(x)+40-.001));
const mcd=encinoMcdonalds,ihop=encinoIhop,southDining=diningParcel(1),northDining=diningParcel(-1);
const westOfPioneer=Math.min(...pioneerChicken.lot.map(p=>p[0]));
assert(mcd.lot[0]>encinoCarWash.lot[2]&&mcd.lot[2]<deanStation.p[0]);
for(const [restaurant,side] of [[mcd,1],[ihop,-1]]){
 assert(restaurant.lot[0]>gelsonsMarket.lot[2]&&restaurant.lot[2]<westOfPioneer);
 assert(restaurant.lotOutline.every(([x,z])=>side*(z-venturaCenterZ(x))>=40-1e-6));
 const [w,n,e,s]=restaurant.lot;
 for(const {bounds} of backgroundBuildings)assert(e<bounds[0]||w>bounds[2]||s<bounds[1]||n>bounds[3]);
}
const eastOfPioneer=Math.max(...pioneerChicken.lot.map(p=>p[0]));
assert(stCyril.lot[0]>deanStation.p[0]&&stCyril.lot[2]<westOfPioneer&&eastOfPioneer<ventura76.lot[0],
 'Pioneer now stands between St. Cyril and the relocated 76 without overlapping either parcel');
assert(ventura76.sign.p[0]>courtyardHotel.bounds[0]&&ventura76.sign.p[0]<courtyardHotel.bounds[2]);
const optimus=hiddenVehicleHomes.find(home=>home.id==='optimus-prime');
assert(mcgeesStorage.lot[0]>optimus.p[0]);
assert(cadillac.lot[0]>Math.max(...[-1,1].map(side=>laReinaPoint(side*laReinaPlan.outside,laReinaPlan.wingStart)[0])));
assert(cadillac.lot[2]+10<regionalBounds[2]);
for(const [site,side] of [[stCyril,1],[ventura76,1],[mcgeesStorage,-1],[cadillac,-1]]){
 assert(site.lotOutline.every(([x,z])=>side*(z-venturaCenterZ(x))>=40-1e-6));
}
assert(mobilStation.lotOutline.every(([x,z])=>z>venturaCenterZ(x)+40&&x>=sepulvedaCenterX(z)+37.99));
assert.deepEqual(mobilStation.sign.p,[sepulvedaCenterX(960)+56,960],
 'The Mobil pylon occupies the former east-side secession-sign location');
const secession=billboardSites.find(site=>site.id==='secession');
assert(secession.p[0]<sepulvedaCenterX(secession.p[1])-38&&secession.p[1]>825&&secession.p[1]<961,
 'The 2002 billboard occupies the former west-side Mobil forecourt');
for(const {lot:[w,n,e,s]} of [stCyril,ventura76,mcgeesStorage,mobilStation,cadillac]){
 for(const {bounds} of backgroundBuildings)assert(e<bounds[0]||w>bounds[2]||s<bounds[1]||n>bounds[3]);
}
const [executive,professional]=hayvenhurstCorners.buildings;
for(const [building,side] of [[executive,-1],[professional,1]]){
 assert(building.outline.every(([x,z])=>x<hayvenhurstRoad.centerX-hayvenhurstRoad.halfWidth&&side*(z-venturaCenterZ(x))>40));
}
// Follow an entire curved route with the same car body, steering limits and parked
// vehicles as the game, including the approach and return to the public street.
function driveLoop(brick,modern,path,serviceStop){
 const steps=[];
 for(let i=1;i<path.length;i++){
  const [x,z]=path[i-1],dx=path[i][0]-x,dz=path[i][1]-z,count=Math.ceil(Math.hypot(dx,dz));
  for(let j=0;j<count;j++)steps.push([x+dx*j/count,z+dz*j/count]);
 }
 steps.push(path.at(-1));
 const car=createDriveState({p:path[0],y:-.11,yaw:Math.atan2(path[1][0]-path[0][0],path[0][1]-path[1][1])});
 const parked=fleetHomes.map(createDriveState),traffic=(x,z,y)=>parked.some(other=>carContains(other,x,z,y));
 let cursor=0,windowDistance=Infinity;
 const distanceTo=p=>Math.hypot(p[0]-car.x,p[1]-car.z);
 for(let frame=0;frame<4000&&cursor<steps.length-3;frame++){
  while(cursor+1<steps.length&&distanceTo(steps[cursor+1])<=distanceTo(steps[cursor]))cursor++;
  const [tx,tz]=steps[Math.min(cursor+10,steps.length-1)];
  const dx=tx-car.x,dz=tz-car.z,error=Math.atan2(dx,-dz)-car.yaw;
  const curvature=2*Math.sin(error)/Math.max(.05,Math.hypot(dx,dz)*SCALE);
  const steering=Math.atan(carBody(car).wheelbase*curvature)/(.65-.39*Math.min(1,Math.abs(car.speed)/18));
  advanceCar(car,{forward:car.speed<2.7,brake:car.speed>3.3,right:Math.min(1,Math.max(0,steering)),left:Math.min(1,Math.max(0,-steering))},1/30,brick,traffic,false,modern);
  windowDistance=Math.min(windowDistance,distanceTo(serviceStop)*SCALE);
 }
 assert(windowDistance<1.2,'The car reaches the service stop near '+serviceStop);
 assert(distanceTo(path.at(-1))*SCALE<1.4,'The car returns to the boulevard at '+path.at(-1));
}
let walks=0,drives=0;
for(const era of ['brick','photo','modern']){
 const brick=era==='brick',modern=era==='modern';worldDamage.setEra(era);
 const floor=p=>heightAt(...p,0,0,brick,modern);
 function walk(a,b){
  const n=Math.ceil(Math.hypot(b[0]-a[0],b[1]-a[1]));
  for(let i=0;i<=n;i++)assert(Number.isFinite(floor([a[0]+(b[0]-a[0])*i/n,a[1]+(b[1]-a[1])*i/n])),era+' walking towards '+b);
  walks++;
 }
 function drive(a,b){
  const dx=b[0]-a[0],dz=b[1]-a[1],d=Math.hypot(dx,dz);
  const car=createDriveState({p:a,y:floor(a),yaw:Math.atan2(dx,-dz)});
  for(let i=0;i<1800;i++){
   advanceCar(car,{forward:true},1/30,brick,()=>false,false,modern);
   if(((car.x-a[0])*dx+(car.z-a[1])*dz)/d>d-.9){drives++;return}
  }
  assert.fail(era+' car stopped at '+[car.x,car.z]+' going to '+b);
 }
 for(const {visitorStop} of [laReinaPlan,mobilStation,encinoCarWash,gelsonsMarket,hayvenhurstCorners,ihop,mcd,stCyril,ventura76,mcgeesStorage,cadillac]){
  assert(places.some(p=>p.id===visitorStop.id));
  assert.equal(floor(visitorStop.p),visitorStop.height);
 }
 drive([990,venturaCenterZ(990)+12],[1410,venturaCenterZ(1410)+12]);
 const sidewalk=laReinaPoint(3,-4),aisle=laReinaPoint(3,8);
 walk(laReinaPlan.visitorStop.p,sidewalk);walk(sidewalk,aisle);walk(laReinaPoint(-3,8),laReinaPoint(-3,-4));
 assert.equal(floor(laReinaPoint(0,laReinaPlan.booth.v)),null);
 assert.equal(floor(laReinaPoint(0,14)),null);
 assert(!laReinaVehicleBlocked(...laReinaPoint(3,2),1.55));
 assert(laReinaVehicleBlocked(...laReinaPoint(3,2),4.1));
 assert(flightSolidHeight(...laReinaPoint(0,1),modern)>=laReinaPlan.canopyRoof);
 assert.equal(flightSolidHeight(...laReinaPoint(-12,2),modern)>15,brick);
 // Approach from the Gelson’s sidewalk and use both marked crossings to reach
 // the obelisk. Then follow the shaded southwest colonnade back toward Ventura.
 const cornerWalk=[[28,13.37],[9.3,13.37],[9.3,15.18],[-9.3,15.18],[-9.3,-15],[-14.7,-15.65]];
 let last=hayvenhurstCorners.visitorStop.p;
 for(const local of cornerWalk){const next=cornersPoint(...local);walk(last,next);last=next}
 assert.equal(cornersPlaceAt(...last),executive.name);
 for(const local of [[-9.3,-15],[-9.3,14.2],[-25.0,14.2],[-25.0,18.45],[-42,18.45]]){
  const next=cornersPoint(...local);walk(last,next);last=next;
 }
 assert.equal(cornersPlaceAt(...last),professional.name);
 for(const [building,v] of [[executive,-31],[professional,32]]){
  const p=cornersPoint(-35,v);assert.equal(floor(p),null);assert(cornersVehicleBlocked(...p));
  assert.equal(flightSolidHeight(...p,modern),building.roof);
 }
 for(const fin of hayvenhurstCorners.monument.fins){
  const p=cornersPoint(...fin.a);assert.equal(floor(p),null);assert(cornersVehicleBlocked(...p));
  assert(Math.abs(flightSolidHeight(...p,modern)-fin.y0)<.05);
 }
 for(const mast of hayvenhurstSignals)assert.equal(floor([mast.x,mast.z]),null);
 assert(onHayvenhurst(hayvenhurstRoad.centerX,hayvenhurstRoad.northEndZ));
 const eastLane=cornersPoint(3,65),northLane=cornersPoint(3,-84);
 drive(eastLane,northLane);
 drive(cornersPoint(-3,-84),cornersPoint(-3,65));
 drive(cornersPoint(64,-5),cornersPoint(-76,-5));
 drive(cornersPoint(-76,5),cornersPoint(64,5));
 assert(places.some(p=>p.id===venturaDiningStop.id));
 assert.equal(floor(venturaDiningStop.p),venturaDiningStop.height);
 // Cross at the marked lines, then follow the actual routes through the patio and parking lot.
 const crossNorth=northDining.point(4,1.5),crossSouth=southDining.point(4,1.5);
 walk(crossNorth,crossSouth);
 walk(crossNorth,northDining.point(-1.06,2.05));walk(northDining.point(-1.06,2.05),ihop.entrance);
 walk(crossSouth,mcd.walkRoute[0]);
 for(const route of [mcd.walkRoute,ihop.walkRoute])for(let i=1;i<route.length;i++)walk(route[i-1],route[i]);
 for(let i=1;i<ihop.parkingRoute.length;i++)drive(ihop.parkingRoute[i-1],ihop.parkingRoute[i]);
 for(const [site,blocked] of [[ihop,ihopVehicleBlocked],[mcd,mcdonaldsVehicleBlocked]]){
  assert.equal(floor(site.roofSample),null);assert(blocked(...site.roofSample));
 }
 assert(Math.abs(flightSolidHeight(...ihop.roofSample,modern)-ihop.peak)<.03);
 assert(Math.abs(flightSolidHeight(...mcd.roofSample,modern)-(modern?mcd.topModern:mcd.topOld))<.03);
 assert.equal(floor(mcd.sign.p),null);
 assert(flightSolidHeight(...mcd.sign.p,modern)>=mcd.sign.height);
 assert(Number.isFinite(floor(mcd.serviceStop)));
 const at=southDining.point;
 const restaurantLoop=[at(-42,-6.8),at(-23,-6.8),at(-19,-6.1),...mcd.driveThruRoute,at(16.5,-5.5),at(20.5,-6.8),at(41,-6.8)];
 driveLoop(brick,modern,restaurantLoop,mcd.serviceStop);drives++;
 drive(southDining.point(-55,-5),southDining.point(55,-5));
 drive(northDining.point(55,-5),northDining.point(-55,-5));
 const market=gelsonsMarket;
 assert(places.some(p=>p.id===market.interiorStop.id));
 assert(gelsonsInside(...market.interiorStop.p,0));
 assert.equal(floor(market.interiorStop.p),market.interiorStop.height);
 walk(market.entrance,market.interiorStop.p);
 for(const [i,p] of market.parkingRoute.entries())if(i)drive(market.parkingRoute[i-1],p);
 for(const [i,p] of market.walkRoute.entries())if(i)walk(market.walkRoute[i-1],p);
 assert(gelsonsInside(...market.interiorCenter,0));
 assert.equal(floor(market.interiorCenter),0);
 assert(gelsonsVehicleBlocked(...market.interiorCenter,0,1.55));
 assert(flightSolidHeight(...market.interiorCenter,modern)>4);
 const {route,arch,sign}=encinoCarWash;
 // Follow both wash bays and the return lane with the game's full vehicle footprint.
 for(const center of arch.centers){
  drive(carWashPoint(center,-5),carWashPoint(center,32));
  walk(carWashPoint(center,-5),carWashPoint(center,32));
  const underDryer=carWashPoint(center,19);
  assert.equal(carWashCanopyCeiling(...underDryer),3.95);
  assert(flightSolidHeight(...underDryer,modern)>carWashCanopyCeiling(...underDryer));
 }
 drive(route[3],route[4]);drive(route[4],route[5]);
 walk(encinoCarWash.visitorStop.p,carWashPoint(-15,-1));
 assert.equal(floor(sign.p),null);
 assert(flightSolidHeight(...sign.p,modern)>=sign.roofTop);
 for(const site of [ventura76,mobilStation]){
  driveLoop(brick,modern,site.driveRoute,site.serviceStop);drives++;
  for(let i=1;i<site.walkRoute.length;i++)walk(site.walkRoute[i-1],site.walkRoute[i]);
  assert.equal(floor(site.sign.p),null);
  assert(Math.abs(flightSolidHeight(...site.roofSample,modern)-site.shopRoof)<.04);
 }
 const [cx,cz]=mobilStation.canopies[0];
 assert.equal(floor([cx,cz]),null);
 assert.equal(mobilCanopyCeiling(...mobilStation.serviceStop),mobilStation.canopyBottom);
 assert.equal(flightSolidHeight(...mobilStation.serviceStop,modern),mobilStation.canopyTop);
 assert.equal(flightSolidHeight(...ventura76.canopySample,modern),ventura76.canopyTop);
 assert(!station76VehicleBlocked(...ventura76.canopySample,0,1.55));
 assert(station76VehicleBlocked(...ventura76.canopySample,0,ventura76.canopyBottom+.10));
 assert(Math.abs(flightSolidHeight(...ventura76.sign.p,modern)-ventura76.sign.height)<.01);
 for(const path of [stCyril.walkRoute,stCyril.rampRoute]){
  let h=0;
  for(let i=1;i<path.length;i++){
   const [a,b]=path.slice(i-1,i+1),n=Math.ceil(Math.hypot(b[0]-a[0],b[1]-a[1]));
   for(let j=0;j<=n;j++){
    const t=j/n,next=heightAt(a[0]+t*(b[0]-a[0]),a[1]+t*(b[1]-a[1]),h,0,brick,modern);
    assert(Number.isFinite(next)&&Math.abs(h-next)<.34,'St. Cyril entrance route');
    h=next;
   }
   walks++;
  }
  assert.equal(h,stCyril.porch);
 }
 assert(churchVehicleBlocked(...stCyril.roofSample,0,1.55));
 assert(Math.abs(flightSolidHeight(...stCyril.roofSample,modern)-stCyril.peak)<.01);
 assert(flightSolidHeight(...stCyril.crossSample,modern)>stCyril.peak);
 for(let i=1;i<mcgeesStorage.walkRoute.length;i++)walk(mcgeesStorage.walkRoute[i-1],mcgeesStorage.walkRoute[i]);
 assert(mcgeesVehicleBlocked(...mcgeesStorage.roofSample,0,1.55));
 assert.equal(flightSolidHeight(...mcgeesStorage.roofSample,modern),mcgeesStorage.roof);
 assert.equal(flightSolidHeight(...mcgeesStorage.signSample,modern),mcgeesStorage.signTop);

 const casa=cadillac.point;
 // Arrive from the theatre on Ventura, pass in both directions and enter on foot.
 drive([1360,venturaCenterZ(1360)+12],[1580,venturaCenterZ(1580)+12]);
 drive([1580,venturaCenterZ(1580)-12],[1360,venturaCenterZ(1360)-12]);
 walk(cadillac.visitorStop.p,casa(2,-.7));walk(casa(-20,.48),casa(21,.48));
 walk(casa(2,-.7),casa(2,12));walk(casa(2,12),casa(2,4.25));
 walk(casa(2,4.25),casa(-12,4.25));walk(casa(2,4.25),casa(12,4.25));
 walk(casa(2,11.9),casa(7.6,11.9));walk(casa(16.4,4),casa(16.4,18));
 assert.equal(floor(casa(-6,3.4)),null);assert.equal(floor(casa(15,10)),null);
 assert.equal(floor(casa(2,15)),null);
 for(const [u,v] of cadillac.displayCars)assert.equal(floor(casa(u,v)),null);
 for(const [u,v] of cadillac.palms)assert.equal(floor(casa(u,v)),null);
 assert(cadillacVehicleBlocked(...casa(2,7),0,1.55));
 assert(!cadillacVehicleBlocked(...casa(20.5,11),0,1.55));
 assert.equal(flightSolidHeight(...casa(0,10),modern),cadillac.roofTop);
 assert.equal(flightSolidHeight(...casa(2.5,cadillac.signatureV),modern),cadillac.signatureTop);
 const {a,b,top}=cadillac.fin;
 assert.equal(flightSolidHeight(...casa((a[0]+b[0])/2,(a[1]+b[1])/2),modern),top);


}
console.log(walks+' unobstructed walking routes and '+drives+' driving routes passed across the three developed eras, including canopy and booth clearances.');
