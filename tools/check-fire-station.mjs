import assert from 'node:assert/strict';
import {fireStationPlan as station,fireStationHeight,fireStationVehicleBlocked,fireStationSolidHeight} from '../dist/fire-station-plan.mjs';
import {castlePark} from '../dist/castle-park-plan.mjs';
import {pointNearRiver,regionalRoadHeight} from '../dist/regional-roads-plan.mjs';
import {onSepulveda} from '../dist/road-grid.mjs';

const M=.31;
assert.equal(station.visitorStop.id,'fire-station-88');
assert(station.bounds[2]<=463,'The station stays west of Sepulveda');
assert(station.bounds[3]<castlePark.bounds[1],'The station is north of Castle Park');
assert.equal(station.driveway[0],463,'The apron meets the boulevard edge');
assert(onSepulveda(...station.driveway),'The driveway connects to Sepulveda');
assert.equal(station.truckHome.yaw,Math.PI/2,'The truck initially faces east toward the road');
for(let x=station.bounds[0];x<=station.bounds[2];x+=3){
 for(let z=station.bounds[1];z<=station.bounds[3];z+=3){
  assert(!pointNearRiver(x,z),'The parcel must not occupy the river channel');
  assert.equal(regionalRoadHeight(x,z),undefined,'The parcel must not occupy an elevated freeway');
 }
}

// Sample the entire long vehicle, including its corners, rather than checking
// only its camera point. The straight exit and a broad turnaround must work.
let footprints=0;
function clearTruck(p,yaw){
 for(let longitudinal=-4.7;longitudinal<=4.701;longitudinal+=.47){
  for(let lateral=-1.48;lateral<=1.481;lateral+=.37){
   const x=p[0]+(Math.sin(yaw)*longitudinal+Math.cos(yaw)*lateral)/M;
   const z=p[1]+(-Math.cos(yaw)*longitudinal+Math.sin(yaw)*lateral)/M;
   assert(!fireStationVehicleBlocked(x,z),'Truck clearance at '+[x,z]);
   const height=fireStationHeight(x,z,0);
   assert(height===undefined||height===0||height===-.11,'Unobstructed ground support at '+[x,z]);
   const solid=fireStationSolidHeight(x,z);
   assert(solid===undefined||solid===0,'Extended ladder has open air above the driving route');
  }
 }
 footprints++;
}
for(let x=station.truckHome.p[0];x<=501;x+=1)clearTruck([x,station.truckHome.p[1]],Math.PI/2);
for(let angle=0;angle<Math.PI*2;angle+=Math.PI/90){
 const radius=7.6/M,p=[411+Math.sin(angle)*radius,-1006+Math.cos(angle)*radius];
 clearTruck(p,Math.PI/2+angle);
}
const center=[(station.building[0]+station.building[2])/2,(station.building[1]+station.building[3])/2];
assert.equal(fireStationHeight(...center,0),null,'The visible station remains a solid exterior');
assert.equal(fireStationVehicleBlocked(...center),true);
assert.equal(fireStationSolidHeight(...center),station.roofTop,'Flight sees the actual roof height');
for(const unit of station.roofUnits){
 const p=[(unit.bounds[0]+unit.bounds[2])/2,(unit.bounds[1]+unit.bounds[3])/2];
 assert.equal(fireStationSolidHeight(...p),unit.height,'Rooftop equipment is included in flight collision');
}
for(const fixture of [station.flag,station.fountain,station.hydrant]){
 assert.equal(fireStationHeight(...fixture.p,0),null,'A visible fixture blocks walking only at its base');
 assert.equal(fireStationVehicleBlocked(...fixture.p),true,'Visible fixtures also block wheels');
}
assert.equal(fireStationSolidHeight(...station.flag.p),station.flag.height);
assert.equal(fireStationSolidHeight(...station.fountain.p),station.fountain.centerHeight);
assert.equal(fireStationSolidHeight(station.fountain.p[0]+1.6/M,station.fountain.p[1]),station.fountain.rimHeight,'The fountain rim does not create a tall invisible cylinder');
assert.equal(fireStationHeight(...station.visitorStop.p,0),0,'Visitor stop is clear ground');
assert.equal(fireStationHeight(501,-1030,0),undefined,'The station does not take over the road');
console.log(`Station 88 passed: north-of-river parcel, boulevard connection, ${footprints} full-truck clearance samples, open ladder clearance, matching wall/fixture/roof heights, and clear visitor stop.`);
