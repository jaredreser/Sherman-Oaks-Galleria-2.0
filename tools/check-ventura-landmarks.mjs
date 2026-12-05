// Follow the public routes in the same coordinates and with the same physics as the player.
import assert from 'node:assert/strict';
import {heightAt,places} from '../dist/plan.mjs';
import {venturaCenterZ} from '../dist/road-grid.mjs';
import {createDriveState,advanceCar} from '../dist/driving.mjs';
import {flightSolidHeight} from '../dist/delorean-flight.mjs';
import {laReinaPlan,laReinaPoint,laReinaVehicleBlocked} from '../dist/la-reina-plan.mjs';
import {mobilStation,mobilCanopyCeiling} from '../dist/mobil-station-plan.mjs';
import {worldDamage} from '../dist/world-damage.mjs';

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
 for(const {visitorStop} of [laReinaPlan,mobilStation]){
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
 const [cx,cz]=mobilStation.canopies[0],lane=cx-10;
 assert.equal(floor([cx,cz]),null);assert.equal(floor([lane,cz]),0);
 assert.equal(mobilCanopyCeiling(lane,cz),mobilStation.canopyBottom);
 assert.equal(flightSolidHeight(lane,cz,modern),mobilStation.canopyTop);
 drive([513,-330],[lane,-330]);drive([lane,-330],[lane,-212]);drive([lane,-212],[513,-212]);
 walk(mobilStation.visitorStop.p,[lane,-210]);walk([lane,-210],[lane,-315]);
}
console.log(walks+' unobstructed walking routes and '+drives+' driving routes passed across the three developed eras, including canopy and booth clearances.');
