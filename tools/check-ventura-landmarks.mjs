// Follow the public routes in the same coordinates and with the same physics as the player.
import assert from 'node:assert/strict';
import {heightAt,places} from '../dist/plan.mjs';
import {hayvenhurstRoad,venturaCenterZ,hayvenhurstSignals,onHayvenhurst} from '../dist/road-grid.mjs';
import {createDriveState,advanceCar} from '../dist/driving.mjs';
import {flightSolidHeight} from '../dist/delorean-flight.mjs';
import {laReinaPlan,laReinaPoint,laReinaVehicleBlocked} from '../dist/la-reina-plan.mjs';
import {mobilStation,mobilCanopyCeiling} from '../dist/mobil-station-plan.mjs';
import {hayvenhurstCorners,cornersPoint,cornersVehicleBlocked,cornersPlaceAt} from '../dist/hayvenhurst-corners-plan.mjs';
import {gelsonsMarket,gelsonsInside,gelsonsVehicleBlocked} from '../dist/gelsons-market-plan.mjs';
import {encinoCarWash,carWashPoint,carWashCanopyCeiling} from '../dist/encino-car-wash-plan.mjs';
import {roadsideDisplays} from '../dist/tribute-residential-and-roadside.mjs';
import {worldDamage} from '../dist/world-damage.mjs';

const deanStation=roadsideDisplays.find(display=>display.id==='dean');
assert(encinoCarWash.lot[0]>hayvenhurstRoad.centerX+hayvenhurstRoad.halfWidth);
assert(encinoCarWash.lot[2]<deanStation.p[0]);
assert(encinoCarWash.lotOutline.every(([x,z])=>z>=venturaCenterZ(x)+40-.001));
assert(gelsonsMarket.lot[0]>=hayvenhurstRoad.centerX+hayvenhurstRoad.halfWidth);
assert(gelsonsMarket.lot[2]<encinoCarWash.lot[0]);
assert(gelsonsMarket.lotOutline.every(([x,z])=>z>=venturaCenterZ(x)+40-.001));
const [executive,professional]=hayvenhurstCorners.buildings;
for(const [building,side] of [[executive,-1],[professional,1]]){
 assert(building.outline.every(([x,z])=>x<hayvenhurstRoad.centerX-hayvenhurstRoad.halfWidth&&side*(z-venturaCenterZ(x))>40));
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
 for(const {visitorStop} of [laReinaPlan,mobilStation,encinoCarWash,gelsonsMarket,hayvenhurstCorners]){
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
 const [cx,cz]=mobilStation.canopies[0],lane=cx-10;
 assert.equal(floor([cx,cz]),null);assert.equal(floor([lane,cz]),0);
 assert.equal(mobilCanopyCeiling(lane,cz),mobilStation.canopyBottom);
 assert.equal(flightSolidHeight(lane,cz,modern),mobilStation.canopyTop);
 drive([513,-330],[lane,-330]);drive([lane,-330],[lane,-212]);drive([lane,-212],[513,-212]);
 walk(mobilStation.visitorStop.p,[lane,-210]);walk([lane,-210],[lane,-315]);
}
console.log(walks+' unobstructed walking routes and '+drives+' driving routes passed across the three developed eras, including canopy and booth clearances.');
