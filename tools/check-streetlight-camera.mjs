// Execute the production driving camera while its boom crosses the actual
// junction arms and pole footprints. These fixtures must not change its pose;
// genuine walls, parking roofs and other sidewalk furniture still may.
import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
import * as T from '../dist/vendor/three.module.min.js';
import {SCALE,world,grid,heightAt} from '../dist/plan.mjs';
import {createDriveState,carBody,fleetHomes} from '../dist/driving.mjs';
import {inRect} from '../dist/district-plan.mjs';
import {junctionMasts,armPoint,guidepost} from '../dist/ventura-junction-plan.mjs';
import {hayvenhurstSignals} from '../dist/road-grid.mjs';
import {intersectionStreetlights,intersectionMailboxes,intersectionPayphones} from '../dist/intersection-furniture-plan.mjs';
import {districtPalms,districtPalmGroundBlocked} from '../dist/district-palms-plan.mjs';
import {northGarageBounds,northRoofLaunch} from '../dist/north-parking.mjs';
import {lowerParking,onParkingDrive} from '../dist/lower-plaza-plan.mjs';
import {groundCameraSolidHeight,cameraStreetFixture} from '../dist/car-camera-clearance.mjs';
import {baseFlightSolidHeight,flightSolidHeight} from '../dist/delorean-flight.mjs';
import {worldDamage} from '../dist/world-damage.mjs';
import {vehicleRamp} from '../dist/vehicle-ramp-plan.mjs';
import {freewayPassageCeiling,freewayVehiclePassages,freewayDeck,freewayDeckHeight,westPoint} from '../dist/freeway-plan.mjs';
import {basinDamCeiling} from '../dist/sepulveda-basin-plan.mjs';
import {northRetailCeiling} from '../dist/north-retail-plan.mjs';
import {valleyCollegeCeiling} from '../dist/valley-college-plan.mjs';
import {fashionSquare,fashionSquareCeiling} from '../dist/fashion-square-plan.mjs';
import {regionalBounds} from '../dist/regional-roads-plan.mjs';

const text=await readFile(new URL('../dist/walk.mjs',import.meta.url),'utf8');
const start=text.indexOf('function positionCarCamera(car){');
const source=text.slice(start,text.indexOf('\nfunction lightingArea(',start));
assert(source.startsWith('function positionCarCamera(car){'),'Exercise the real camera controller');
const predicate=text.match(/function isFlying\(car\)\{[^\n]+\}/)?.[0];
assert(predicate,'Exercise the real flight-mode predicate');
const run=new Function('s','const {carBody,inRect,northGarageBounds,northRoofLaunch,inWilderness,in2000s,lowerParking,onParkingDrive,grid,walkHeight,flightSolidHeight,groundCameraSolidHeight,cameraStreetFixture,worldDamage,camera,gaze,x,y,z,yaw,freewayPassageCeiling,basinDamCeiling,northRetailCeiling,valleyCollegeCeiling,fashionSquareCeiling}=s;'+predicate+source+';positionCarCamera(s.car)');
const homes=[{id:'ordinary',profile:'ordinary car'},...['a-team-van','optimus-prime'].map(id=>fleetHomes.find(home=>home.id===id))];
assert(homes.every(Boolean),'Include both ordinary cars and long opaque movie vehicles');
const near=(a,b,label)=>assert(Math.abs(a-b)<1e-8,label+': '+a+' vs '+b);
function cameraAt(home,p,yaw,modern,y=0){
 const car=createDriveState({...home,p,yaw,y}),[x,z]=world(p);
 const camera=new T.PerspectiveCamera(69,4/3,.065,2250);camera.rotation.order='YXZ';
 run({car,carBody,inRect,northGarageBounds,northRoofLaunch,inWilderness:()=>false,in2000s:()=>modern,
  lowerParking,onParkingDrive,grid,walkHeight:(a,b)=>heightAt(a,b,y,0,!modern,modern),
  flightSolidHeight,groundCameraSolidHeight,cameraStreetFixture,worldDamage,camera,gaze:new T.Vector3(),x,y,z,yaw,freewayPassageCeiling,basinDamCeiling,northRetailCeiling,valleyCollegeCeiling,fashionSquareCeiling});
 const delta=camera.position.clone().sub(new T.Vector3(x,y,z));
 return {car,camera,delta,along:delta.x*Math.sin(yaw)-delta.z*Math.cos(yaw)};
}
function assertSteady(home,p,yaw,modern,label){
 const result=cameraAt(home,p,yaw,modern),body=carBody(result.car);
 const distance=4.95+Math.max(0,body.halfLength-2.18)*1.45;
 near(result.along,-distance,label+' chase distance');
 near(result.delta.y,1.45+Math.max(0,body.height-1.55)*.55+distance*.31,label+' chase height');
 return result;
}
const arms=[
 ...junctionMasts.map((mast,i)=>({id:'Ventura/Sepulveda arm '+i,p:armPoint(mast,35),yaw:Math.atan2(mast.arm[1],mast.arm[0]),height:6.3})),
 ...hayvenhurstSignals.map((mast,i)=>({id:'Hayvenhurst arm '+i,p:[mast.x+mast.dx*15.5,mast.z+mast.dz*15.5],yaw:Math.atan2(mast.dz,mast.dx),height:5.95}))
];
const poles=[
 ...intersectionStreetlights.map(lamp=>({id:lamp.id,p:lamp.p,yaw:Math.PI-lamp.yaw})),
 ...junctionMasts.map((mast,i)=>({id:'junction mast '+i,p:mast.point,yaw:Math.atan2(mast.arm[0],-mast.arm[1])})),
 ...hayvenhurstSignals.map((mast,i)=>({id:'Hayvenhurst mast '+i,p:[mast.x,mast.z],yaw:Math.atan2(mast.dx,-mast.dz)})),
 ...fashionSquare.lights.map((lamp,i)=>({id:'Fashion Square parking lamp '+i,p:lamp.p,
  yaw:lamp.p[0]>(fashionSquare.bounds[0]+fashionSquare.bounds[2])/2?-Math.PI/2:Math.PI/2})),
 {id:'freeway guidepost',p:guidepost,yaw:-Math.PI/2}
];
let armFrames=0,poleFrames=0,palmFrames=0,wallViews=0,furnitureViews=0;
for(const modern of [false,true]){
 const era=modern?'modern':'brick';worldDamage.setEra(era);worldDamage.restoreCurrentEra();vehicleRamp.setEra(era);vehicleRamp.clear({force:true});
 for(const passage of freewayVehiclePassages)for(const home of homes){
  const p=westPoint([(freewayDeck.west+freewayDeck.east)/2,passage.z]);
  for(const yaw of [-Math.PI/2,Math.PI/2]){
   const view=cameraAt(home,p,yaw,modern),body=carBody(view.car);
   near(view.delta.y,body.driverEye??(view.car.body?1.72:1.48),'Underpass uses the clear forward view');
   assert(view.along>0,'Camera stays in front of the opaque cabin');
   assert(view.camera.position.y+.2<freewayPassageCeiling(...p),'Underpass camera stays below the retained deck');
  }
  const deck=westPoint([freewayDeck.west+22,passage.z]);
  const above=cameraAt(home,deck,0,modern,freewayDeckHeight(passage.z));
  assert(above.delta.y>1&&above.along<0,'Traffic above the passage keeps its elevated chase view');
 }
 for(const arm of arms){
  assert(flightSolidHeight(...arm.p,modern)>=arm.height,'Aircraft retain solid clearance above '+arm.id);
  assert(baseFlightSolidHeight(...arm.p,modern)>=arm.height,'The default base flight query must still include '+arm.id);
  for(const home of homes)for(let frame=0;frame<=80;frame++){
   // Drive continuously across the arm, with the same unobstructed road
   // extending behind the camera before, beneath and beyond the fixture.
   const offset=-8+frame*.2;
   const p=[arm.p[0]+Math.sin(arm.yaw)*offset/SCALE,arm.p[1]-Math.cos(arm.yaw)*offset/SCALE];
   assertSteady(home,p,arm.yaw,modern,era+' '+home.profile+' '+arm.id+' frame '+frame);armFrames++;
  }
 }
 for(const pole of poles){
  assert(cameraStreetFixture(...pole.p,0),'Identify exact pole footprint '+pole.id);
  assert.equal(cameraStreetFixture(...pole.p,0,true),false,'No phantom street fixtures in wilderness');
  for(const home of homes){
   const body=carBody(createDriveState({...home,p:pole.p,yaw:pole.yaw}));
   const arm=4.95+Math.max(0,body.halfLength-2.18)*1.45;
   const lastProbe=1+.45*Math.floor((arm-1)/.45);
   for(let frame=0;frame<=20;frame++){
    // The car is several metres clear. Its rear camera passes the thin post
    // during a small sideways sweep without crossing the building behind it.
    const side=(frame-10)*.05;
    const p=[pole.p[0]+(Math.sin(pole.yaw)*lastProbe+Math.cos(pole.yaw)*side)/SCALE,
     pole.p[1]+(-Math.cos(pole.yaw)*lastProbe+Math.sin(pole.yaw)*side)/SCALE];
    if(pole.id.startsWith('Fashion Square')){
     const radius=(Math.abs(Math.sin(pole.yaw))*body.halfLength+Math.abs(Math.cos(pole.yaw))*body.halfWidth)/SCALE;
     assert(p[0]-radius>=regionalBounds[0]&&p[0]+radius<=regionalBounds[2],'Camera fixture probes must place the whole car inside the restored map');
    }
    assertSteady(home,p,pole.yaw,modern,era+' '+home.profile+' '+pole.id+' frame '+frame);poleFrames++;
   }
  }
 }
 for(const lamp of fashionSquare.lights){
  assert.equal(heightAt(...lamp.p,0,0,!modern,modern),null,'Fashion Square lamps still block walking');
  assert(flightSolidHeight(...lamp.p,modern)>=7.6,'Aircraft retain parking lamp clearance');
  assert(groundCameraSolidHeight(...lamp.p,modern)<1,'The parking lamp does not retract the chase arm');
  assert.equal(fashionSquareCeiling(...lamp.p,0,{ignoreTrees:true,ignoreStreetFixtures:true}),Infinity,'The lamp head is not a covered-passage ceiling');
 }
 const pylon=fashionSquare.pylon.bounds,pylonPoint=[(pylon[0]+pylon[2])/2,(pylon[1]+pylon[3])/2];
 assert(groundCameraSolidHeight(...pylonPoint,modern)>=fashionSquare.pylon.top,'The compact mall pylon remains a real camera obstruction');
 for(const p of [fashionSquare.palms[0].p,fashionSquare.benches[0].p,pylonPoint])
  assert.equal(cameraStreetFixture(...p,0),false,'Mall pots, benches and the pylon remain camera obstacles');
 // Use real planting sites in every trunk style. Their stems remain solid for
 // walkers and aircraft, while an adjacent driving camera can pass through.
 for(const style of ['fan','feather','date']){
  const palm=districtPalms.find(tree=>tree.style===style&&tree.zone==='ventura');
  assert(palm,'A real Ventura palm represents '+style);
  assert(districtPalmGroundBlocked(...palm.p,0),style+' stem blocks pedestrians');
  assert.equal(heightAt(...palm.p,0,0,!modern,modern),null,style+' stem uses the real walking query');
  assert(cameraStreetFixture(...palm.p,0),style+' stem permits the driving camera');
  assert(flightSolidHeight(...palm.p,modern)>=palm.height,style+' stem remains an aircraft solid');
  // The crown is not a solid cylinder: a point beside the narrow trunk stays
  // clear, even though it is inside the much wider visual foliage footprint.
  assert(flightSolidHeight(palm.p[0]+1.2/SCALE,palm.p[1],modern)<1,style+' crown stays passable');
  for(const home of homes)for(let frame=0;frame<=20;frame++){
   const yaw=Math.PI/2,body=carBody(createDriveState({...home,p:palm.p,yaw}));
   const arm=4.95+Math.max(0,body.halfLength-2.18)*1.45;
   const lastProbe=1+.45*Math.floor((arm-1)/.45),side=(frame-10)*.08;
   assertSteady(home,[palm.p[0]+lastProbe/SCALE,palm.p[1]+side/SCALE],yaw,modern,era+' '+home.profile+' '+style+' palm frame '+frame);palmFrames++;
  }
 }
 // This genuine plaza wall already exercises the close/forward view in the
 // movie-camera check. Include the long truck and both layouts here as well.
 const wall=modern?[440,310]:[360.9513440860215,507.3600000000001];
 for(const home of homes){
  const result=cameraAt(home,wall,Math.PI/2,modern);
  const body=carBody(result.car),full=4.95+Math.max(0,body.halfLength-2.18)*1.45;
  assert(result.along>-full+.1,era+' '+home.profile+' still retracts at a real wall');
  if(home.body)assert(result.along>0,era+' '+home.profile+' keeps its clear forward wall view');
  wallViews++;
 }
 for(const item of [intersectionMailboxes[0],intersectionPayphones[0]]){
  assert.equal(cameraStreetFixture(...item.p,0),false,item.id+' is not a pass-through camera fixture');
  assert.equal(heightAt(...item.p,0,0,!modern,modern),null,item.id+' remains a pedestrian obstacle');
  const yaw=Math.PI/2,p=[item.p[0]+2.35/SCALE,item.p[1]];
  const result=cameraAt(homes[0],p,yaw,modern);
  assert(result.along>-4.95+.1,item.id+' retains its existing camera obstruction');furnitureViews++;
 }
 // The filter must not remove the garage roof or neighboring office roof.
 for(const p of [[100,100],[575,650],[360,60]])near(groundCameraSolidHeight(...p,modern),flightSolidHeight(...p,modern),era+' roof at '+p);
}
console.log(JSON.stringify({armFrames,poleFrames,palmFrames,wallViews,furnitureViews,signalArms:arms.length,thinFixtures:poles.length}));
console.log('PASS: production driving camera stays fixed past real signal arms, narrow light poles and palm stems; walls, roofs, other furniture and aircraft fixture clearance remain protected.');
