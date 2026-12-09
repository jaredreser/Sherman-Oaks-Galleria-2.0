// The complete northbound run starts behind the Ventura dining frontage,
// passes the old house positions, climbs the marked slope and leaves the lip.
// Optional argument: a JSON snapshot of the previous production plans.
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {SCALE,heightAt} from '../dist/plan.mjs';
import {basinDam} from '../dist/sepulveda-basin-plan.mjs';
import {neighborhoodBuildings,infillPoint,neighborhoodGroundBlocked} from '../dist/neighborhood-infill-plan.mjs';
import {scatteredHouses,scatteredHouseGroundBlocked} from '../dist/scattered-houses-plan.mjs';
import {districtPalms,districtPalmSiteClear,districtPalmGroundBlocked} from '../dist/district-palms-plan.mjs';
import {createDriveState,fleetHomes,advanceCar,carBody} from '../dist/driving.mjs';
import {worldDamage} from '../dist/world-damage.mjs';

const L=basinDam.launch,startZ=350,movedIds=['infill-22','infill-24'];
const homes=movedIds.map(id=>neighborhoodBuildings.find(b=>b.id===id));
assert(homes.every(Boolean),'Retain both relocated neighborhood homes');
assert.deepEqual(homes.map(b=>b.name),['LAUREL COURT','OAKS COTTAGE']);
assert.equal(neighborhoodBuildings.length,33);
assert.equal(scatteredHouses.length,62);
assert.equal(districtPalms.length,343);
for(const b of homes){
 assert(b.bounds[2]<L.centerX-L.halfWidth||b.bounds[0]>L.centerX+L.halfWidth,
  b.id+' must stand beside the full ramp-width approach');
 assert(b.plantingP&&b.plantingLotOutline,'Retain original planting reservations');
 assert.equal(b.plantingP[0],L.centerX,'The moved home previously blocked the center line');
 for(const t of districtPalms){
  const minX=Math.min(...b.lotOutline.map(p=>p[0])),maxX=Math.max(...b.lotOutline.map(p=>p[0]));
  const minZ=Math.min(...b.lotOutline.map(p=>p[1])),maxZ=Math.max(...b.lotOutline.map(p=>p[1]));
  const dx=Math.max(minX-t.p[0],0,t.p[0]-maxX),dz=Math.max(minZ-t.p[1],0,t.p[1]-maxZ);
  assert(Math.hypot(dx,dz)*SCALE>t.radius+.1,b.id+' contains a retained palm trunk');
 }
}
const shiftedPalm=districtPalms.find(p=>p.id==='district-palm-303');
assert(districtPalmSiteClear(...shiftedPalm.p),'The shifted trunk must clear protected parcels');
assert(Math.abs(shiftedPalm.p[0]-L.centerX)*SCALE>L.halfWidth*SCALE+shiftedPalm.crown,
 'The relocated palm crown must remain outside the runway');

let preservationChecks=0;
if(process.argv[2]){
 const previous=JSON.parse(readFileSync(process.argv[2],'utf8'));
 assert.deepEqual(basinDam,previous.basinDam,'Ramp and launch behavior must remain exact');preservationChecks++;
 assert.deepEqual(scatteredHouses,previous.scatteredHouses,'All 62 scattered houses stay exact');preservationChecks+=scatteredHouses.length;
 for(const b of neighborhoodBuildings){
  const before=previous.neighborhoodBuildings.find(p=>p.id===b.id);assert(before);
  if(!movedIds.includes(b.id)){assert.deepEqual(b,before,b.id+' changed outside the requested corridor');preservationChecks++;continue}
  const {p,outline,lotOutline,bounds,plantingP,plantingLotOutline,...details}=b;
  const {p:oldP,outline:oldOutline,lotOutline:oldLot,bounds:oldBounds,...oldDetails}=before;
  assert.deepEqual(details,oldDetails,b.id+' changed its shape or identity');
  assert.deepEqual(plantingP,oldP);assert.deepEqual(plantingLotOutline,oldLot);
  const dx=p[0]-oldP[0],dz=p[1]-oldP[1];
  for(const [now,old] of [[outline,oldOutline],[lotOutline,oldLot]])for(let i=0;i<now.length;i++){
   assert(Math.abs(now[i][0]-old[i][0]-dx)<1e-9&&Math.abs(now[i][1]-old[i][1]-dz)<1e-9,
    b.id+' must move its complete visible footprint');
  }
  assert.deepEqual(bounds,oldBounds.map((n,i)=>n+(i%2?dz:dx)));preservationChecks++;
 }
 assert.equal(previous.districtPalms.length,districtPalms.length);
 for(const p of districtPalms){
  const before=previous.districtPalms.find(t=>t.id===p.id);assert(before);
  if(p.id===shiftedPalm.id){
   const {p:position,...details}=p,{p:oldPosition,...oldDetails}=before;
   assert.deepEqual(details,oldDetails,'The shifted palm retains its style and seed identity');
   assert.equal(position[1],oldPosition[1]);
  }else assert.deepEqual(p,before,p.id+' moved or changed unexpectedly');
  preservationChecks++;
 }
}

// Sample continuous production walking support across almost the full ramp
// width, including both vacated building sites and the vacated palm position.
let walkingSamples=0,driveFrames=0;
const drives=[],halfClear=L.halfWidth*SCALE-.25;
for(const era of ['brick','photo','modern']){
 const early=era==='brick',modern=era==='modern';
 worldDamage.setEra(era);worldDamage.restoreCurrentEra();
 for(let i=0;i<=16;i++){
  const x=L.centerX+(-halfClear+2*halfClear*i/16)/SCALE;let y=0;
  for(let z=startZ;z>=L.lipZ;z-=2.5){
   const h=heightAt(x,z,y,0,early,modern);
   assert(Number.isFinite(h)&&Math.abs(h-y)<=.46,era+' walking corridor blocked at '+[x,z,y]);
   assert(!neighborhoodGroundBlocked(x,z,y,3.9),'Neighborhood wall remains in the racing approach');
   assert(!scatteredHouseGroundBlocked(x,z,y,3.9),'Scattered house intrudes into the racing approach');
   assert(!districtPalmGroundBlocked(x,z,y,3.9,.16),'Palm trunk remains in the racing approach');
   y=h;walkingSamples++;
  }
 }
 const optimus=fleetHomes.find(h=>h.id==='optimus-prime');
 // Keep the actual 13.1 m by 3.3 m truck but disable its destruction power.
 const truck={...optimus,id:'dam-runup-clearance-probe',profile:'dam-runup-clearance-probe',power:null};
 assert(carBody(createDriveState(truck)).halfLength>6);
 for(const home of [fleetHomes[0],truck])for(const offset of [-6,0,6]){
  const car=createDriveState({...home,p:[L.centerX+offset/SCALE,startZ],y:0,yaw:0});
  let frame=0;
  while(!car.airborne&&frame<1800){
   advanceCar(car,{forward:true},1/60,early,()=>false,false,modern);frame++;
   assert([car.x,car.z,car.y,car.speed].every(Number.isFinite));
   assert(Math.abs(car.x-(L.centerX+offset/SCALE))<1e-8,'The full route must be straight');
  }
  assert(car.airborne&&car.jumpKind==='dam'&&car.z<=L.lipZ,
   era+' '+home.name+' stopped before the north jump at '+[car.x,car.y,car.z]);
  assert(car.y>=L.height-.02&&car.speed>10,'The long run-up reaches the existing jump at racing speed');
  assert.equal(worldDamage.stats.activeCells,0,'The route must pass without destroying scenery');
  driveFrames+=frame;drives.push({era,vehicle:home.name,offsetMetres:offset,frames:frame,launchSpeed:car.speed});
 }
}
console.log(JSON.stringify({status:'PASS',movedHomes:homes.map(b=>({id:b.id,name:b.name,p:b.p,bounds:b.bounds})),
 movedPalm:{id:shiftedPalm.id,p:shiftedPalm.p},runup:{startZ,lipZ:L.lipZ,lengthMetres:(startZ-L.lipZ)*SCALE,widthMetres:2*L.halfWidth*SCALE},
 preservationChecks,walkingSamples,driveFrames,drives},null,2));
