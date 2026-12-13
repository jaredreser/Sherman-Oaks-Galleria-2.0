import {cornerOfficeGroundBlocked} from './ventura-office-corners-plan.mjs';
import {deloreanHome} from './delorean.mjs';
import {airwolfHome} from './airwolf-plan.mjs';
import {movieVehicleHomes} from './movie-vehicles-plan.mjs';
import {hiddenVehicleHomes} from './hidden-vehicles-plan.mjs';
import {garageLegendHomes} from './garage-legends-plan.mjs';
import {cartoonVehicleHomes} from './cartoon-vehicles-plan.mjs';
import {SCALE,RISE,heightAt,outer,inside} from './plan.mjs';
import {boulevard,inRect,streetCars,anchorBounds,districtBuildings,pointInOutline,plazaBounds,plazaLink,plazaStairs} from './district-plan.mjs';
import {sceneryBuildingBounds} from './district-scenery.mjs';
import {modernBuildings,modernInside,modernPlaza,modernStairs} from './modern-galleria-plan.mjs';
import {freewayVehicleHeight,freewayDeckHeight,westPoint,westHeading} from './freeway-plan.mjs';
import {onBoulevard} from './road-grid.mjs';
import {regionalBounds,regionalRoadHeight,pointNearRiver} from './regional-roads-plan.mjs';
import {regionalAccessHeight} from './regional-access-plan.mjs';
import {basinHeightAt,basinDamSurfaceAt,basinDamFootprintHeight,basinDamTransition,basinDamLaunchAt,basinDamRaisedHeight,basinDamCeiling} from './sepulveda-basin-plan.mjs';
import {lowerParking,lowerPlazaHeight,onParkingDrive,lowerCars,parkingDrive,lowerCeilingBeams} from './lower-plaza-plan.mjs';
import {sepulvedaParking,coveredSepulvedaParking} from './sepulveda-parking-plan.mjs';
import {northGarageBounds,northGarageHeight,northRoofLaunch} from './north-parking.mjs';
import {northLinkHeight,garageDeckRise} from './north-garage-stairs.mjs';
import {toggleFlight,advanceFlight,vehicleSolidHeight as flightSolidHeight,rotorClear} from './delorean-flight.mjs';
import {airportGroundBlocked} from './van-nuys-airport-plan.mjs';
import {imperialRooftopHeight,imperialRooftopCeiling} from './imperial-rooftop-plan.mjs';
import {wildernessHeightAt} from './wilderness.mjs';
import {castleParkVehicleBlocked} from './castle-park-plan.mjs';
import {fireStationPlan,fireStationVehicleBlocked} from './fire-station-plan.mjs';
import {liberaceSurfaceHeight} from './liberace-house-plan.mjs';
import {laReinaVehicleBlocked} from './la-reina-plan.mjs';
import {cornersVehicleBlocked} from './hayvenhurst-corners-plan.mjs';
import {ihopVehicleBlocked} from './encino-ihop-plan.mjs';
import {mcdonaldsVehicleBlocked} from './encino-mcdonalds-plan.mjs';
import {montanaVanSpec,montanaBankVehicleBlocked} from './montana-bank-plan.mjs';
import {executiveParkingHeight,executiveParkingCeiling,executiveParkedCars} from './executive-parking-plan.mjs';
import {neighborhoodGroundBlocked} from './neighborhood-infill-plan.mjs';
import {genestaParkVehicleBlocked} from './genesta-park-plan.mjs';
import {northRetailHeight,northRetailCeiling} from './north-retail-plan.mjs';
import {twentyVideoHeight,twentyVideoCeiling} from './twenty-video-plan.mjs';
import {losEncinosParkContains,losEncinosParkHeight,losEncinosCeiling} from './los-encinos-plan.mjs';
import {valleyCollegeHeight,valleyCollegeCeiling,valleyCollegeGroundBlocked,valleyCollegeBleacherAt,valleyCollegeBleacherFootprintHeight,valleyCollegeBleacherTransition} from './valley-college-plan.mjs';
import {fashionSquareHeight,fashionSquareCeiling} from './fashion-square-plan.mjs';
import {apartmentHeight,apartmentCeiling} from './sepulveda-apartments-plan.mjs';
import {southernHouseHeight,southernHouseCeiling} from './hayvenhurst-house-plan.mjs';
import {ranchHeight,ranchCeiling} from './hayvenhurst-ranch-plan.mjs';
import {endHouseHeight,endHouseCeiling} from './hayvenhurst-end-house-plan.mjs';
import {isHayvenhurstRevealed,hayvenhurstHouseIds} from './hayvenhurst-reveal.mjs';
import {easternHouseHeight,easternHouseCeiling} from './eastern-house-plan.mjs';
import {airportHouseHeight,airportHouseCeiling} from './airport-house-plan.mjs';
import {collettHouseHeight,collettHouseCeiling} from './collett-house-plan.mjs';
import {barrysCarBlocked} from './barrys-cars-plan.mjs';
import {newcastleHeight,newcastleCeiling} from './newcastle-towers-plan.mjs';
import {courtyardHeight,courtyardCeiling} from './courtyard-apartments-plan.mjs';
import {scatteredHouseHeight} from './scattered-houses-plan.mjs';
import {station76VehicleBlocked} from './ventura-76-plan.mjs';
import {churchVehicleBlocked} from './st-cyril-plan.mjs';
import {mcgeesVehicleBlocked} from './mcgees-storage-plan.mjs';
import {billiardsVehicleBlocked} from './house-of-billiards-plan.mjs';
import {blockbusterVehicleBlocked} from './blockbuster-video-plan.mjs';
import {mulberryVehicleBlocked} from './mulberry-pizza-plan.mjs';
import {cadillacVehicleBlocked} from './casa-de-cadillac-plan.mjs';
import {gelsonsVehicleBlocked} from './gelsons-market-plan.mjs';
import {carWashGroundBlocked,carWashCanopyCeiling} from './encino-car-wash-plan.mjs';
import {mobilGroundBlocked,mobilCanopyCeiling} from './mobil-station-plan.mjs';
import {hayvenhurstSurfaceHeight} from './hayvenhurst-estate-plan.mjs';
import {fireTruckSpec} from './fire-truck-plan.mjs';
import {angelyneCorvetteSpec} from './angelyne-corvette-plan.mjs';
import {abilityFor,initialPowerState,activateVehiclePower,handlingFor} from './vehicle-powers.mjs';
import {worldDamage} from './world-damage.mjs';
import {vehicleRamp} from './vehicle-ramp-plan.mjs';
import {vehicleCurbHome} from './vehicle-curb-plan.mjs';

export const playerCarSpawn={p:westPoint([-64,431]),yaw:westHeading(431)};
const defaultBody=Object.freeze({halfLength:2.18,halfWidth:.98,height:1.55,wheelbase:2.42});
export const carBody=car=>car.body||defaultBody;
const east=northGarageBounds[2];
const eastApron=[east,-142,boulevard.sepulveda[0],-91];
const clamp=(x,lo,hi)=>Math.max(lo,Math.min(hi,x));
const approach=(from,to,step)=>from+clamp(to-from,-step,step);
const speedScale=value=>Number.isFinite(value)?clamp(value,1,3):1;
const clear=()=>false;
const slideDiagonal=Math.SQRT1_2,slideSine=Math.sin(Math.PI/8),slideCosine=Math.cos(Math.PI/8);
const slideAxes=[[1,0],[0,1],[slideDiagonal,slideDiagonal],[slideDiagonal,-slideDiagonal],
 [slideCosine,slideSine],[slideSine,slideCosine],[slideCosine,-slideSine],[slideSine,-slideCosine]];
// Keep the part of a blocked step that runs along a nearby surface. Every
// candidate is shorter than the requested step and must pass the caller's
// unchanged footprint/support query; this never shrinks a wall or hitbox.
export function slideAlongObstacles(dx,dz,attempt,minProgress=.05){
 const length2=dx*dx+dz*dz;
 if(length2<1e-14)return null;
 const candidates=slideAxes.map(([nx,nz])=>{
  const along=dx*nx+dz*nz;return {x:nx*along,z:nz*along,progress:along*along/length2};
 }).filter(p=>p.progress>=minProgress&&p.progress<1-1e-12)
  .sort((a,b)=>b.progress-a.progress);
 for(const p of candidates){const hit=attempt(p.x,p.z);if(hit)return {...p,hit}}
 return null;
}
const paints=[0xcfbd8a,0x8d503e,0x7696a1,0xdbd7bd];
const roofs=[0xeee2bd,0xdcba9d,0xcdd8d1,0xdad1bc];
const finishes=['Champagne','Copper','Slate blue','Ivory'];
const undergroundPaint={burgundy:0x834255,teal:0x418081,cream:0xd9c8a2};
export const fireTruckHome=vehicleCurbHome({...fireTruckSpec,...fireStationPlan.truckHome});
export const angelyneCorvetteHome=vehicleCurbHome(angelyneCorvetteSpec);
export const fleetHomes=[
 {...playerCarSpawn,profile:'coupe',paint:0x993548,roof:0xf0dbb8,name:'Garnet touring coupe'},
 {p:[274,-98],yaw:-Math.PI/2,profile:'coupe',paint:0x45777d,roof:0xe0d7b9,name:'Pacific teal touring coupe'},
 ...streetCars.map(({p,angle,tint,y},i)=>{
  const atBoulevard=onBoulevard(...p);
  const profile=i%3===1?'wagon':'sedan';
  return {p,y:y??(atBoulevard?-.11:0),yaw:Math.PI/2-angle,profile,paint:paints[tint],roof:roofs[tint],name:finishes[tint]+' '+profile};
 }),
 ...lowerCars.map(({p,color,yaw=0},i)=>{
  const profile=i%3===0?'wagon':'sedan';
  return {p,y:-RISE,yaw,profile,paint:undergroundPaint[color],roof:0xe1d8c1,name:color[0].toUpperCase()+color.slice(1)+' '+profile};
 }),
 deloreanHome,...movieVehicleHomes,...hiddenVehicleHomes,fireTruckHome,angelyneCorvetteHome,montanaVanSpec,
 ...executiveParkedCars.map(({p,angle,tint,y},i)=>({p,y,yaw:Math.PI/2-angle,profile:i===1?'wagon':'sedan',paint:paints[tint],roof:roofs[tint],name:finishes[tint]+' executive parking '+(i===1?'wagon':'sedan')})),
 airwolfHome,...garageLegendHomes,...cartoonVehicleHomes
].map(vehicleCurbHome);
export function createDriveState(home=playerCarSpawn){
 return {x:home.p[0],z:home.p[1],y:home.y??0,yaw:home.yaw,speed:0,steer:0,pitch:0,reverseBrake:false,profile:home.profile,name:home.name,available:home.available!==false,
  airborne:false,verticalSpeed:0,landedOffroad:false,damBoostActive:false,bleacherDeparture:null,driftAngle:0,driftActive:false,canFly:home.canFly===true||home.profile==='DeLorean',
  flightMode:'drive',flightBlend:0,flightTakeoff:false,hoverTarget:null,flightStatus:'',roll:0,
  ...(home.profile==='Airwolf'||home.id==='airwolf'?{flightVX:0,flightVZ:0,flightYawRate:0,flightMotionReady:false}:{}),
  ...initialPowerState(home),...(home.body?{body:home.body}:{}),...(home.handling?{handling:home.handling}:{}),...(home.camera?{camera:home.camera}:{})};
}
export function nearestParkedCar(cars,x,z,y){
 let nearest=-1,distance=Infinity;
 for(let i=0;i<cars.length;i++){
  const car=cars[i];
  if(!canEnterCar(car,x,z,y))continue;
  const d=(car.x-x)**2+(car.z-z)**2;
  if(d<distance){nearest=i;distance=d}
 }
 return nearest;
}
export function carContains(car,x,z,y,margin=0){
 if(car.available===false)return false;
 const {halfLength,halfWidth,height,mainRotor}=carBody(car);
 const dx=(x-car.x)*SCALE,dz=(z-car.z)*SCALE;
 const broad=Math.max(halfLength+halfWidth,mainRotor?mainRotor.radius+Math.abs(mainRotor.center[0])+Math.abs(mainRotor.center[2]):0)+1.42*margin;
 if(Math.abs(dx)>broad||Math.abs(dz)>broad||Math.abs(y-car.y)>Math.max(height,mainRotor?mainRotor.center[1]+mainRotor.halfThickness+margin:0))return false;
 const reach=Math.hypot(halfLength,halfWidth)+1.42*margin;
 const outsideBody=Math.abs(y-car.y)>height||Math.abs(dx)>reach||Math.abs(dz)>reach;
 if(outsideBody&&!mainRotor)return false;
 const s=Math.sin(car.yaw),c=Math.cos(car.yaw);
 const along=dx*s-dz*c,across=dx*c+dz*s;
 // The stopped rotor is overhead, not a five-metre-wide wall around the
 // cabin. Pedestrians can reach the doors, while elevated bodies see it.
 if(mainRotor&&Math.abs(y-car.y-mainRotor.center[1])<=mainRotor.halfThickness+margin&&
  Math.hypot(along+mainRotor.center[2],across-mainRotor.center[0])<=mainRotor.radius+margin)return true;
 if(outsideBody)return false;
 return Math.abs(along)<halfLength+margin&&Math.abs(across)<halfWidth+margin;
}
// Earned cars wait at their home until both the walker and the active fleet
// clear it. Use full oriented bodies, including crossing rectangles whose
// corners would miss one another, and the separate overhead rotor disk.
export function canRevealCar(car,cars,walker=null){
 const shape=(state,padding=0)=>{
  const drivingBody=carBody(state),timeCar=state.profile==='DeLorean',truck=state.vehicleId===fireTruckSpec.id||state.profile===fireTruckSpec.profile;
  // Spawn occupancy includes existing visible accessories that deliberately
  // do not enlarge normal driving collisions: mirrors/antenna and Truck 88's
  // raised aerial basket. Conservatively reserve their entire vertical prism.
  const body=truck?{...drivingBody,height:Math.max(drivingBody.height,fireTruckSpec.ladder.basketDeck[1]+1),
   halfLength:Math.max(drivingBody.halfLength,fireTruckSpec.ladder.basketDeck[2]+fireTruckSpec.ladder.basketDepth/2+.05)}:
   timeCar?{...drivingBody,height:Math.max(drivingBody.height,2.05),halfWidth:Math.max(drivingBody.halfWidth,state.flightMode&&state.flightMode!=='drive'?1.32:1.04)}:drivingBody;
  const s=Math.sin(state.yaw),c=Math.cos(state.yaw);
  const pitch=Math.abs(Math.sin(state.pitch||0)),roll=Math.abs(Math.sin(state.roll||0));
  const lift=body.halfLength*pitch+body.halfWidth*roll;
  const rect={x:state.x*SCALE,z:state.z*SCALE,s,c,
   side:body.halfWidth+body.height*roll+padding,along:body.halfLength+body.height*pitch+padding,
   bottom:state.y-lift-(timeCar&&state.flightMode&&state.flightMode!=='drive'?.36:0),top:state.y+body.height+lift};
  if(body.mainRotor){
   const r=body.mainRotor,[rx,ry,rz]=r.center;
   const tilt=r.radius*(pitch+roll);
   rect.rotor={x:rect.x+rx*c-rz*s,z:rect.z+rx*s+rz*c,radius:r.radius+padding,
    bottom:state.y+ry-r.halfThickness-tilt,top:state.y+ry+r.halfThickness+tilt};
  }
  return rect;
 };
 const vertical=(a,b)=>a.bottom<b.top+.08&&b.bottom<a.top+.08;
 const circles=(a,b)=>(a.x-b.x)**2+(a.z-b.z)**2<(a.radius+b.radius)**2;
 const circleRect=(circle,rect)=>{
  const dx=circle.x-rect.x,dz=circle.z-rect.z;
  const side=Math.max(0,Math.abs(dx*rect.c+dz*rect.s)-rect.side);
  const along=Math.max(0,Math.abs(dx*rect.s-dz*rect.c)-rect.along);
  return side*side+along*along<circle.radius*circle.radius;
 };
 const rectangles=(a,b)=>{
  const dx=b.x-a.x,dz=b.z-a.z;
  for(const [x,z]of[[a.c,a.s],[a.s,-a.c],[b.c,b.s],[b.s,-b.c]]){
   const radius=r=>r.side*Math.abs(r.c*x+r.s*z)+r.along*Math.abs(r.s*x-r.c*z);
   if(Math.abs(dx*x+dz*z)>=radius(a)+radius(b))return false;
  }
  return true;
 };
 const candidate=shape(car,.18);
 for(const other of cars){
  if(other===car||other.available===false)continue;
  const active=shape(other);
  if(vertical(candidate,active)&&rectangles(candidate,active))return false;
  if(candidate.rotor&&vertical(candidate.rotor,active)&&circleRect(candidate.rotor,active))return false;
  if(active.rotor&&vertical(active.rotor,candidate)&&circleRect(active.rotor,candidate))return false;
  if(candidate.rotor&&active.rotor&&vertical(candidate.rotor,active.rotor)&&circles(candidate.rotor,active.rotor))return false;
 }
 if(walker){
  const person={x:walker.x*SCALE,z:walker.z*SCALE,bottom:walker.y,top:walker.y+(walker.height??1.64),radius:.30};
  if(vertical(candidate,person)&&circleRect(person,candidate))return false;
  if(candidate.rotor&&vertical(candidate.rotor,person)&&circles(candidate.rotor,person))return false;
 }
 return true;
}
const replacedBuildings=new Set(['corner','middle','north-office','may','rubins']);
const raisedOldPlazas=[plazaBounds,plazaLink,plazaStairs];
const raisedModernPlazas=[modernPlaza.poly,...modernStairs.filter(s=>s.wide).map(s=>s.poly)];
function groundBuilding(x,z,modern){
 if(districtBuildings.some(({id,bounds,outline})=>id!=='north-garage'&&id!=='executive-garage'&&
  (isHayvenhurstRevealed()||!hayvenhurstHouseIds.includes(id))&&
  !(modern&&replacedBuildings.has(id))&&(cornerOfficeGroundBlocked(id,x,z)??(inRect(x,z,bounds)&&(!outline||pointInOutline(x,z,outline))))))return true;
 if(sceneryBuildingBounds.some(bounds=>inRect(x,z,bounds)))return true;
 if(modern)return modernBuildings.some(b=>inRect(x,z,b.bounds)&&modernInside(x,z,b.poly))||
  raisedModernPlazas.some(poly=>modernInside(x,z,poly));
 return inside(x,z,outer[0])||inRect(x,z,anchorBounds)||raisedOldPlazas.some(bounds=>inRect(x,z,bounds));
}
// x and z use the original tracing grid. Heights, velocities and car dimensions use metres.
function support(x,z,previous,blocked,offroad=false,wilderness=false,modern=false,bodyHeight=defaultBody.height,ignoreRamp=false,ignoreDamLaunch=false,ignoreBleacher=null){
 if(blocked(x,z,wilderness?0:previous))return null;
 if(losEncinosParkContains(x,z)){
  return losEncinosParkHeight(x,z,previous,{vehicle:true,bodyHeight})??null;
 }
 if(wilderness)return wildernessHeightAt(x,z,previous,{vehicle:true,bodyHeight});
 if(!inRect(x,z,regionalBounds))return null;
 // These two locked cars remain solid even inside a cleared building area.
 if(barrysCarBlocked(x,z,previous,bodyHeight,.16))return null;
 const ramp=ignoreRamp?undefined:vehicleRamp.heightAt(x,z,previous,{vehicle:true});
 if(ramp!==undefined)return ramp;
 const passage=worldDamage.floorAt(x,z,previous,{height:bodyHeight,maxStep:.34});
 // Match the destruction shader's height-bounded protection for road tops.
 // An overhead slab removed by a truck below is not an invisible driving
 // surface, and its lower passage is usable only within a normal step.
 const existingSurface=(h,protectedSupport=true)=>h===null||worldDamage.surfaceRemoved(x,z,h,{support:protectedSupport})?passage??null:h;
 // The retained studio tower has a real 49.60 m deck. The shared roof plan
 // rejects its service block, parapets and display before generic roof
 // support can mistake an obstacle's top for an adjacent drivable surface.
 const imperialRoof=imperialRooftopHeight(x,z,previous,{vehicle:true,bodyHeight,margin:.16});
 if(imperialRoof!==undefined)return existingSurface(imperialRoof,false);
 const retail=northRetailHeight(x,z,previous,{vehicle:true,bodyHeight,margin:.16});
 if(retail!==undefined)return existingSurface(retail,false);
 const video=twentyVideoHeight(x,z,previous,{vehicle:true,bodyHeight,margin:.16});
 if(video!==undefined)return existingSurface(video,false);
 const college=valleyCollegeHeight(x,z,previous,{vehicle:true,bodyHeight,margin:.16,ignoreBleacher});
 if(college!==undefined)return existingSurface(college,false);
 const fashion=fashionSquareHeight(x,z,previous,{vehicle:true,bodyHeight,margin:.16});
 if(fashion!==undefined)return existingSurface(fashion,false);
 const apartments=apartmentHeight(x,z,previous,{vehicle:true,bodyHeight,margin:.16});
 if(apartments!==undefined)return existingSurface(apartments,false);
 if(isHayvenhurstRevealed()){
  const southernHouse=southernHouseHeight(x,z,previous,{vehicle:true,bodyHeight,margin:.16});
  if(southernHouse!==undefined)return existingSurface(southernHouse,false);
  const ranch=ranchHeight(x,z,previous,{vehicle:true,bodyHeight,margin:.16});
  if(ranch!==undefined)return existingSurface(ranch,false);
  const endHouse=endHouseHeight(x,z,previous,{vehicle:true,bodyHeight,margin:.16});
  if(endHouse!==undefined)return existingSurface(endHouse,false);
 }
 const easternHome=easternHouseHeight(x,z,previous,{vehicle:true,bodyHeight,margin:.16});
 if(easternHome!==undefined)return existingSurface(easternHome,false);
 const airportHome=airportHouseHeight(x,z,previous,{vehicle:true,bodyHeight,margin:.16});
 if(airportHome!==undefined)return existingSurface(airportHome,false);
 const collettHome=collettHouseHeight(x,z,previous,{vehicle:true,bodyHeight,margin:.16});
 if(collettHome!==undefined)return existingSurface(collettHome,false);
 const newcastle=newcastleHeight(x,z,previous,{vehicle:true,bodyHeight,margin:.16});
 if(newcastle!==undefined)return existingSurface(newcastle,false);
 const courtyard=courtyardHeight(x,z,previous,{vehicle:true,bodyHeight,margin:.16});
 if(courtyard!==undefined)return existingSurface(courtyard,false);
 const residential=scatteredHouseHeight(x,z,previous,{bodyHeight,step:.34});
 if(residential!==undefined)return existingSurface(residential,false);
 // Only a car already at a dam launch's real elevation selects that support.
 // The painted east boost strip is level with the original crest.
 const damDeck=basinDamRaisedHeight(x,z,previous,{vehicle:true,bodyHeight,ignoreLaunch:ignoreDamLaunch});
 if(damDeck!==undefined)return existingSurface(damDeck);
 const regional=regionalRoadHeight(x,z,previous,true);
 if(regional!==undefined)return existingSurface(regional);
 const highway=freewayVehicleHeight(x,z,previous,bodyHeight);
 if(highway!==undefined){
  // The river is traversable below the visible freeway bridge. Its real
  // underside still limits tall vehicles; retaining fill elsewhere is solid.
  if(highway===null&&pointNearRiver(x,z)&&Math.abs(previous)<.4&&bodyHeight+.05<freewayDeckHeight(z)-.888)return existingSurface(0);
  return existingSurface(highway);
 }
 const regionalAccess=regionalAccessHeight(x,z,previous,{vehicle:true,bodyHeight});
 if(regionalAccess!==undefined)return existingSurface(regionalAccess);
 const basin=basinHeightAt(x,z,previous,{vehicle:true,bodyHeight,ignoreLaunch:ignoreDamLaunch});
 if(basin!==undefined)return existingSurface(basin);
 const executiveGarage=executiveParkingHeight(x,z,previous,{vehicle:true,bodyHeight,margin:.16});
 if(executiveGarage!==undefined)return existingSurface(executiveGarage);
 const garage=northGarageHeight(x,z,previous,{vehicle:true});
 if(garage!==undefined)return existingSurface(garage);
 // A jump can land on an actual roof. Only an adjacent matching surface can
 // sustain that altitude; this never lifts a ground car onto a building.
 if(previous>.4){
  const roof=flightSolidHeight(x,z,modern);
  if(Number.isFinite(roof)&&Math.abs(roof-previous)<.34)return existingSurface(roof,false);
 }
 const lower=lowerPlazaHeight(x,z,previous,RISE,modern);
 if(onParkingDrive(x,z)&&lower!==undefined)return existingSurface(lower);
 // Covered underground parking has ordinary ground above it. An undefined
 // lower level delegates to that ground; an exposed shaft stays impassable.
 if(previous<-.4)return inRect(x,z,lowerParking)&&lower!==undefined?existingSurface(lower):passage??null;
 if(lower===null||typeof lower==='number'&&lower<0)return passage??null;
 if(Math.abs(previous)>.4)return passage??null;
 // The lowest pedestrian stair occupies ground-level headroom. Flat landings
 // and the clear space beneath higher flights remain ordinary ground.
 const stair=northLinkHeight(x,z,previous);
 if(stair===null||typeof stair==='number'&&stair>0)return passage??null;
 const liberace=liberaceSurfaceHeight(x,z,previous,{vehicle:true});
 if(liberace!==undefined)return existingSurface(liberace);
 const hayvenhurst=hayvenhurstSurfaceHeight(x,z,previous,{vehicleHeight:bodyHeight,vehicle:true});
 if(hayvenhurst!==undefined)return existingSurface(hayvenhurst);
 if(cornersVehicleBlocked(x,z,previous,bodyHeight))return passage??null;
 if(mcgeesVehicleBlocked(x,z,previous,bodyHeight)||cadillacVehicleBlocked(x,z,previous,bodyHeight))return passage??null;
 if(billiardsVehicleBlocked(x,z,previous,bodyHeight)||blockbusterVehicleBlocked(x,z,previous,bodyHeight)||mulberryVehicleBlocked(x,z,previous,bodyHeight))return passage??null;
 if(station76VehicleBlocked(x,z,previous,bodyHeight)||churchVehicleBlocked(x,z,previous,bodyHeight))return passage??null;
 if(ihopVehicleBlocked(x,z,previous,bodyHeight)||mcdonaldsVehicleBlocked(x,z,previous,bodyHeight))return passage??null;
 if(gelsonsVehicleBlocked(x,z,previous,bodyHeight)||montanaBankVehicleBlocked(x,z,previous,bodyHeight)||neighborhoodGroundBlocked(x,z,previous,bodyHeight,true)||airportGroundBlocked(x,z,previous,bodyHeight,true))return passage??null;
 if(genestaParkVehicleBlocked(x,z,previous,bodyHeight))return passage??null;
 if(carWashGroundBlocked(x,z,previous,true)||previous+bodyHeight+.05>carWashCanopyCeiling(x,z,{vehicle:true}))return passage??null;
 if(mobilGroundBlocked(x,z,previous,true)||previous+bodyHeight+.05>mobilCanopyCeiling(x,z)||laReinaVehicleBlocked(x,z,bodyHeight))return passage??null;
 if(castleParkVehicleBlocked(x,z)||fireStationVehicleBlocked(x,z))return passage??null;
 if(groundBuilding(x,z,modern))return passage??null;
 // Open ground is drivable by default. Low street curbs, sidewalks and grass
 // are continuous surfaces, while real buildings and elevated edges stay solid.
 return existingSurface(onBoulevard(x,z)?-.11:0);
}
export function vehicleGroundHeight(x,z,previous=0,{modern=false,wilderness=false,bodyHeight=defaultBody.height}={}){
 return support(x,z,previous,clear,false,wilderness,modern,bodyHeight);
}
function beyondLip(x,z){
 return x>northRoofLaunch.lip&&z>northRoofLaunch.north&&z<northRoofLaunch.south;
}
function launchHeight(x){
 const ramp=northRoofLaunch;
 return ramp.roof+ramp.lift*clamp((x-ramp.start)/(ramp.lip-ramp.start),0,1);
}
// Match the existing rendered parking slabs, ramp undersides and low headers.
// Only taller custom bodies use this extra gate; ordinary cars keep their routes.
function parkingCeiling(x,z,floor){
 let ceiling=Math.min(executiveParkingCeiling(x,z,floor),imperialRooftopCeiling(x,z,floor,{vehicle:true}),northRetailCeiling(x,z,floor,{vehicle:true}),twentyVideoCeiling(x,z,floor,{vehicle:true}),losEncinosCeiling(x,z,floor),valleyCollegeCeiling(x,z,floor,{vehicle:true}),fashionSquareCeiling(x,z,floor,{vehicle:true}),apartmentCeiling(x,z,floor,{vehicle:true}),easternHouseCeiling(x,z,floor,{vehicle:true}),airportHouseCeiling(x,z,floor,{vehicle:true}),collettHouseCeiling(x,z,floor,{vehicle:true}),newcastleCeiling(x,z,floor,{vehicle:true}),courtyardCeiling(x,z,floor,{vehicle:true}));
 if(isHayvenhurstRevealed())ceiling=Math.min(ceiling,southernHouseCeiling(x,z,floor,{vehicle:true}),ranchCeiling(x,z,floor,{vehicle:true}),endHouseCeiling(x,z,floor,{vehicle:true}));
 const damCeiling=basinDamCeiling(x,z);
 if(damCeiling>floor+.05)ceiling=Math.min(ceiling,damCeiling);
 const overhead=(bottom,top=bottom)=>{if(top>floor+.05)ceiling=Math.min(ceiling,bottom)};
 if(inRect(x,z,northGarageBounds)){
  // buildNorthArrival leaves this rectangle open for four .19 m ramp flights.
  if(x>=-5&&x<=90&&z>=-110&&z<=-87){
   for(let flight=0;flight<4;flight++){
    const top=(flight+(x+5)/95)*garageDeckRise;overhead(top-.19,top);
   }
  }else for(let deck=1;deck<=4;deck++)overhead(deck*garageDeckRise-.26,deck*garageDeckRise);
 }
 // South pedestrian header and north exit board from buildNorthArrival.
 if(Math.abs(x-116)*SCALE<=4.37&&Math.abs(z+80.33)*SCALE<=.08)overhead(2.165,2.695);
 if(floor<-.34){
  if(coveredSepulvedaParking(x,z))overhead(sepulvedaParking.ceiling,sepulvedaParking.roofTop);
  const d=parkingDrive;
  if(inRect(x,z,[d.west,d.north,d.east,d.cover])||inRect(x,z,[d.east,d.north,d.end,d.south]))overhead(-.46,-.14);
  // The striped clearance band is slightly ahead of the covered ramp.
  if(x>=d.west&&x<=d.east&&Math.abs(z-d.cover)*SCALE<=.11)overhead(-.205,.445);
  if(x>=d.west&&x<=d.east&&z>=d.cover+.52-.085/SCALE&&z<=d.cover+.82+.015/SCALE)overhead(-.306,-.166);
  if(inRect(x,z,lowerParking)){
   overhead(-RISE+3.18);
   for(const beam of lowerCeilingBeams){
    if(z>=263&&z<=314&&Math.abs(x-beam)*SCALE<=.17)overhead(-RISE+2.85,-RISE+3.17);
   }
  }
 }
 return ceiling;
}
function bodyGround(x,z,yaw,previous,blocked,offroad,wilderness=false,modern=false,body=defaultBody,rampExit=false,damExit=false,bleacherExit=null){
 const {halfLength,halfWidth}=body;
 const clearance=(px,pz,h)=>h!==null&&!wilderness&&body.height>defaultBody.height&&
  h+body.height>parkingCeiling(px,pz,h)-.015&&!worldDamage.clears(px,pz,h,body.height)?null:h;
 // A very slow fall can land with the tail still above the departed stand.
 // Let that trailing footprint clear, including its collision margin. The
 // center itself cannot reenter the visible stand from below its high edge.
 const centerExit=bleacherExit&&valleyCollegeBleacherAt(x,z)?.id!==bleacherExit?bleacherExit:null;
 const ground=clearance(x,z,support(x,z,previous,blocked,offroad,wilderness,modern,body.height,false,false,centerExit));
 if(ground===null)return null;
 const s=Math.sin(yaw)/SCALE,c=Math.cos(yaw)/SCALE;
 const approachingLip=!wilderness&&ground>=northRoofLaunch.roof&&x>=northRoofLaunch.start&&x<=northRoofLaunch.lip;
 const onDam=!wilderness&&Math.abs(ground-(basinDamSurfaceAt(x,z)??Infinity))<.02;
 const onBleacher=!wilderness&&valleyCollegeBleacherAt(x,z);
 // Keep long trucks sampled as closely as ordinary cars, including the trailer.
 // Adjacent heights cross ramp crests without selecting another garage deck.
 const sample=(along,side,near)=>{
  const px=x+s*along+c*side,pz=z-c*along+s*side;
  if(approachingLip&&beyondLip(px,pz)&&!blocked(px,pz,near))return launchHeight(px);
  if(onDam){
   const extension=basinDamFootprintHeight(x,z,px,pz);
   if(extension!==undefined&&!blocked(px,pz,near))return extension;
  }
  if(onBleacher){
   const extension=valleyCollegeBleacherFootprintHeight(x,z,ground,px,pz);
   if(extension!==undefined)return blocked(px,pz,extension)||
    valleyCollegeGroundBlocked(px,pz,extension,body.height,.16,onBleacher.id,true)&&!worldDamage.clears(px,pz,extension,body.height)?null:extension;
  }
  // The nose may extend beyond the open high end while the wheels are still
  // climbing. Extend the slope for this footprint probe only, never the map.
  if(!wilderness&&vehicleRamp.surfaceAt(x,z)!==undefined&&vehicleRamp.current){
   const local=vehicleRamp.local(px,pz),r=vehicleRamp.current;
   if(local&&local.along>r.length&&Math.abs(local.side)<=r.width/2&&!blocked(px,pz,near))
    return r.y+local.along*r.height/r.length;
  }
  return clearance(px,pz,support(px,pz,near,blocked,offroad,wilderness,modern,body.height,rampExit,damExit,bleacherExit));
 };
 if(sample(0,-halfWidth,ground)===null||sample(0,halfWidth,ground)===null)return null;
 let front=ground,rear=ground;
 const stations=Math.max(2,Math.ceil(halfLength/1.1));
 for(const sign of [-1,1]){
  let h=ground;
  for(let row=1;row<=stations;row++){
   const along=sign*row*halfLength/stations;
   h=sample(along,0,h);
   if(h===null||sample(along,-halfWidth,h)===null||sample(along,halfWidth,h)===null)return null;
  }
  if(sign===1)front=h;else rear=h;
 }
 const pitch=Math.atan2(front-rear,2*halfLength);
 if(body.mainRotor&&!rotorClear({pitch},x,z,ground,yaw,blocked,modern,body,wilderness))return null;
 return {y:ground,pitch};
}
function footprintPoints(x,z,yaw,body){
 const s=Math.sin(yaw)/SCALE,c=Math.cos(yaw)/SCALE,points=[];
 const rows=Math.max(2,Math.ceil(body.halfLength/1.1));
 for(let row=-rows;row<=rows;row++)for(const side of [-1,0,1]){
  const along=row*body.halfLength/rows,across=side*body.halfWidth;
  points.push([x+s*along+c*across,z-c*along+s*across]);
 }
 return points;
}
function insideWorld(x,z,yaw,body){
 const s=Math.abs(Math.sin(yaw)),c=Math.abs(Math.cos(yaw));
 const rx=(s*body.halfLength+c*body.halfWidth)/SCALE,rz=(c*body.halfLength+s*body.halfWidth)/SCALE;
 return x-rx>=regionalBounds[0]&&z-rz>=regionalBounds[1]&&x+rx<=regionalBounds[2]&&z+rz<=regionalBounds[3];
}
function airborneFloor(points,modern,wilderness){
 let floor=-Infinity;
 for(const [x,z] of points){
  floor=Math.max(floor,flightSolidHeight(x,z,modern,wilderness));
  if(!wilderness){const ramp=vehicleRamp.surfaceAt(x,z);if(ramp!==undefined)floor=Math.max(floor,ramp)}
 }
 return floor;
}
function externalAirBlocked(points,y,height,blocked){
 const levels=Math.max(2,Math.ceil(height/.35));
 for(const [x,z] of points)for(let i=0;i<=levels;i++)if(blocked(x,z,y+height*i/levels))return true;
 return false;
}
// KITT, the portable ramp, stadium bleachers and dam use a free ballistic jump. The original north
// garage stunt keeps its original launch and landing route below.
function movePoweredAirborne(car,controls,dt,blocked,modern,wilderness){
 const body=carBody(car),turn=Number(controls.right||0)-Number(controls.left||0);
 const smashing=abilityFor(car)?.kind==='smash',from=smashing?{x:car.x,z:car.z,y:car.y,yaw:car.yaw}:null;
 const nextYaw=car.yaw+clamp(turn,-1,1)*dt*.62;
 if(controls.brake)car.speed=approach(car.speed,0,2.2*dt);
 const heading=(car.yaw+nextYaw)/2-(car.handling?.drift?car.driftAngle||0:0);
 let x=car.x+Math.sin(heading)*car.speed*dt/SCALE;
 let z=car.z-Math.cos(heading)*car.speed*dt/SCALE;
 let y=car.y+car.verticalSpeed*dt-4.905*dt*dt;
 let points=footprintPoints(x,z,nextYaw,body),floor=airborneFloor(points,modern,wilderness);
 const previousFloor=airborneFloor(footprintPoints(car.x,car.z,car.yaw,body),modern,wilderness);
 if(smashing&&floor>Math.max(car.y,y)+.075)floor=0;
 const newWall=floor>Math.max(car.y,y)+.075&&floor>previousFloor+.075;
 if(!insideWorld(x,z,nextYaw,body)||!smashing&&(newWall||externalAirBlocked(points,y,body.height,blocked))){
  x=car.x;z=car.z;car.speed=0;car.driftAngle=0;car.driftActive=false;
  points=footprintPoints(x,z,car.yaw,body);floor=airborneFloor(points,modern,wilderness);
 }else car.yaw=nextYaw;
 // A low ceiling stops ascent. The next steps then let gravity bring the car
 // down; a jump never opens a hover or unrestricted-flight state.
 if(!smashing&&y>car.y&&externalAirBlocked(points,y,body.height,blocked)){y=car.y;car.verticalSpeed=0}
 // A rear tire still over the ramp must not suspend the vehicle after its
 // centre leaves the lip. Landing needs a surface beneath the vehicle centre.
 let landingFloor=flightSolidHeight(x,z,modern,wilderness);
 const rampFloor=!wilderness?vehicleRamp.surfaceAt(x,z):undefined;
 if(rampFloor!==undefined)landingFloor=Math.max(landingFloor,rampFloor);
 if(smashing&&landingFloor>Math.max(car.y,y)+.075)landingFloor=0;
 if(smashing)worldDamage.carveSegment(from,{x,z,y:Math.max(y,landingFloor),yaw:car.yaw},body);
 car.x=x;car.z=z;car.verticalSpeed-=9.81*dt;
 if(car.verticalSpeed<=0&&y<=landingFloor+.035){
  const departure=vehicleRamp.current&&vehicleRamp.local(x,z);
  car.rampDeparture=departure&&departure.along>vehicleRamp.current.length?vehicleRamp.current.id:null;
  // A slow fall may leave the rear over the high spur. Its footprint follows
  // the real berm below until it clears, while the center always uses normal
  // support and cannot reverse into the elevated spur from ground level.
  car.damDeparture=car.jumpKind==='dam'&&!basinDamLaunchAt(x,z);
  car.bleacherDeparture=car.jumpKind==='bleacher'?car.bleacherDeparture:null;
  car.y=landingFloor;car.airborne=false;car.verticalSpeed=0;car.pitch=0;car.jumpKind=null;car.damBoostActive=false;car.driftAngle=0;car.driftActive=false;
  car.powerMessage=abilityFor(car)?.kind==='jump'?'Turbo Boost landed':'';
  car.landedOffroad=false;return;
 }
 car.y=y;
 car.pitch=approach(car.pitch,clamp(Math.atan2(car.verticalSpeed,Math.max(8,Math.abs(car.speed))),-.22,.28),dt*1.3);
}
function moveAirborne(car,dt){
 const {halfLength}=carBody(car);
 const heading=car.yaw-(car.handling?.drift?car.driftAngle||0:0);
 const vx=Math.sin(heading)*car.speed,vz=-Math.cos(heading)*car.speed;
 car.x+=vx*dt/SCALE;car.z+=vz*dt/SCALE;
 car.y+=car.verticalSpeed*dt-4.905*dt*dt;car.verticalSpeed-=9.81*dt;
 car.pitch=approach(car.pitch,Math.max(-.24,Math.atan2(car.verticalSpeed,Math.max(1,Math.abs(car.speed)))),dt*.55);
 if(car.y>0)return;
 car.x=Math.max(east+halfLength/SCALE+.1,car.x);
 car.y=0;car.airborne=false;car.verticalSpeed=0;car.pitch=0;car.speed*=.79;car.driftAngle=0;car.driftActive=false;
 car.landedOffroad=true;
}
// The body turns before its direction of travel catches up. This produces
// real lateral movement while keeping total speed and the swept body probes
// unchanged. Releasing the throttle, countersteering or braking regains grip.
function updateDrift(car,controls,gas,maxSteer,dt,settings){
 if(!settings)return 0;
 const previous=car.driftAngle||0;
 if(car.speed<=settings.startSpeed){car.driftAngle=0;car.driftActive=false;return 0}
 const speed=clamp((car.speed-settings.startSpeed)/(settings.fullSpeed-settings.startSpeed),0,1);
 const throttle=gas>0&&!controls.brake;
 const target=throttle?settings.maxAngle*speed*clamp(car.steer/maxSteer,-1,1):0;
 const turn=Number(controls.right||0)-Number(controls.left||0);
 const correcting=previous*turn<0;
 const rate=controls.brake?settings.brakeGripRate:correcting?settings.counterSteerRate:
  !throttle||!turn?settings.gripRate:settings.buildRate;
 car.driftAngle=previous+(target-previous)*(1-Math.exp(-rate*dt));
 if(Math.abs(car.driftAngle)<.00001)car.driftAngle=0;
 car.driftActive=Math.abs(car.driftAngle)>.055;
 return (previous+car.driftAngle)/2;
}
function driveStep(car,controls,dt,blocked,wilderness=false,modern=false){
 car.powerCooldown=Math.max(0,(car.powerCooldown||0)-dt);
 const power=abilityFor(car)?.kind;
 if(car.rampDeparture&&(!vehicleRamp.current||vehicleRamp.current.id!==car.rampDeparture||
  footprintPoints(car.x,car.z,car.yaw,carBody(car)).every(([x,z])=>vehicleRamp.surfaceAt(x,z)===undefined)))car.rampDeparture=null;
 if(car.damDeparture&&footprintPoints(car.x,car.z,car.yaw,carBody(car)).every(([x,z])=>!basinDamLaunchAt(x,z)))car.damDeparture=false;
 if(car.bleacherDeparture&&footprintPoints(car.x,car.z,car.yaw,carBody(car)).every(([x,z])=>valleyCollegeBleacherAt(x,z,.17)?.id!==car.bleacherDeparture))car.bleacherDeparture=null;
 if(power==='ghost'){
  car.y=0;car.pitch=0;car.roll=0;car.airborne=false;car.verticalSpeed=0;car.jumpKind=null;car.damBoostActive=false;car.bleacherDeparture=null;
 }
 // Era transitions supply a safe ground pose. Flight must retain its altitude
 // in the landscape, whose ground and obstacles come from the natural scene.
 if(wilderness&&(!car.canFly||car.flightMode==='drive')){
  car.y=wildernessHeightAt(car.x,car.z,car.y,{vehicle:true,bodyHeight:carBody(car).height})??car.y;car.pitch=0;car.airborne=false;car.verticalSpeed=0;car.landedOffroad=false;car.damBoostActive=false;car.bleacherDeparture=null;
 }
 if(car.canFly&&car.flightMode!=='drive'){
  const body=carBody(car);
  advanceFlight(car,controls,dt,blocked,modern,body,(x,z,yaw,h)=>bodyGround(x,z,yaw,h,blocked,false,wilderness,modern,body),wilderness);return;
 }
 car.flightBlend=approach(car.flightBlend||0,0,dt*2);car.roll=approach(car.roll||0,0,dt);
 if(car.airborne){
  if(car.jumpKind)movePoweredAirborne(car,controls,dt,blocked,modern,wilderness);
  else moveAirborne(car,dt);
  return;
 }
 const handling=handlingFor(car);
 const gas=Number(controls.forward||0)-Number(controls.reverse||0);
 const turn=Number(controls.right||0)-Number(controls.left||0);
 const fast=Math.min(1,Math.abs(car.speed)/18);
 let maxSteer=.65-(.65-(handling?.fastSteer??.26))*fast;
 if(handling?.steerSpeedLimit&&Math.abs(car.speed)>handling.steerSpeedLimit)maxSteer*=handling.steerSpeedLimit/Math.abs(car.speed);
 car.steer=approach(car.steer,clamp(turn,-1,1)*maxSteer,(turn?(handling?.steerResponse??2.9):(handling?.steerReturn??3.8))*dt);
 if(controls.brake)car.speed=approach(car.speed,0,(handling?.brake??11)*dt);
 else if(gas) {
  const scale=speedScale(gas>0?controls.forwardSpeedScale:controls.reverseSpeedScale);
  const limit=(gas>0?(handling?.forwardSpeed??18):(handling?.reverseSpeed??4.6))*scale;
  const slowing=gas*car.speed<0||Math.abs(car.speed)>limit;
  const acceleration=slowing?(handling?.brake??8.4):(gas>0?(handling?.acceleration??4.6):(handling?.reverseAcceleration??3))*scale;
  // A lower tier eases down to its target without an abrupt velocity clamp.
  car.speed=approach(car.speed,Math.sign(gas)*limit,Math.abs(gas)*acceleration*dt);
 }else car.speed=approach(car.speed,0,(.85+.045*Math.abs(car.speed))*dt);
 const slip=updateDrift(car,controls,gas,maxSteer,dt,handling?.drift);
 if(car.speed===0)return;
 const body=carBody(car),distance=car.speed*dt,rotation=distance*Math.tan(car.steer)/body.wheelbase;
 const mid=car.yaw+rotation*.5,nextYaw=car.yaw+rotation;
 let x=car.x+distance*Math.sin(mid-slip)/SCALE,z=car.z-distance*Math.cos(mid-slip)/SCALE;
 if(power==='ghost'){
  if(!insideWorld(x,z,nextYaw,body)){car.speed=0;return}
  car.x=x;car.z=z;car.yaw=nextYaw;return;
 }
 if(!wilderness){
  const bleacher=valleyCollegeBleacherTransition(car,{x,z,yaw:nextYaw});
  if(bleacher?.launch){
   const points=footprintPoints(x,z,nextYaw,body);
   if(!insideWorld(x,z,nextYaw,body)||power!=='smash'&&(externalAirBlocked(points,bleacher.surfaceY,body.height,blocked)||
    points.some(([px,pz])=>valleyCollegeGroundBlocked(px,pz,bleacher.surfaceY,body.height,.16,bleacher.bleacherId)&&!worldDamage.clears(px,pz,bleacher.surfaceY,body.height)))){
    car.speed=0;car.driftAngle=0;car.driftActive=false;return;
   }
   if(power==='smash')worldDamage.carveSegment(car,{x,z,y:bleacher.surfaceY,yaw:nextYaw},body);
   car.x=x;car.z=z;car.y=bleacher.surfaceY;car.yaw=nextYaw;
   car.airborne=true;car.jumpKind='bleacher';car.bleacherDeparture=bleacher.bleacherId;
   car.verticalSpeed=Math.abs(car.speed)*bleacher.grade;car.pitch=bleacher.pitch*Math.sign(car.speed);return;
  }
  const transition=vehicleRamp.transition(car,{x,z,yaw:nextYaw});
  if(transition?.launch){
   if(power==='smash')worldDamage.carveSegment(car,{x,z,y:transition.surfaceY,yaw:nextYaw},body);
   car.x=x;car.z=z;car.y=transition.surfaceY;car.yaw=nextYaw;
   car.airborne=true;car.jumpKind='ramp';car.verticalSpeed=Math.max(0,car.speed*(transition.grade??Math.tan(transition.pitch)));
   car.pitch=transition.pitch;return;
  }
  const dam=basinDamTransition(car,{x,z,yaw:nextYaw});
  if(dam?.launch){
   if(power==='smash')worldDamage.carveSegment(car,{x,z,y:dam.surfaceY,yaw:nextYaw},body);
   car.x=x;car.z=z;car.y=dam.surfaceY;car.yaw=nextYaw;
   car.airborne=true;car.jumpKind='dam';car.damDeparture=false;
   // The fixed upward impulse clears both freeway parapets, even for a slow
   // ordinary car or long truck. Faster cars retain their existing speed.
   // Reverse motion still falls from the edge without receiving a boost.
   car.damBoostActive=!!dam.boost&&car.speed>0;
   if(car.damBoostActive){
    car.speed=Math.max(car.speed,dam.boost.forwardSpeed);
    car.verticalSpeed=dam.boost.verticalSpeed;
    car.pitch=Math.atan2(car.verticalSpeed,car.speed);car.powerMessage='Dam boost · Clear the 405!';
   }else{car.verticalSpeed=Math.abs(car.speed)*dam.grade;car.pitch=dam.pitch*Math.sign(car.speed)}
   return;
  }
 }
 if(!wilderness&&car.y>=northRoofLaunch.roof&&car.x<=northRoofLaunch.lip&&beyondLip(x,z)){
  car.airborne=true;
  const grade=northRoofLaunch.lift/((northRoofLaunch.lip-northRoofLaunch.start)*SCALE);
  car.verticalSpeed=Math.sin(mid)*car.speed*grade;
  if(power==='smash'){
   worldDamage.carveSegment(car,{x,z,y:launchHeight(x),yaw:nextYaw},body);car.jumpKind='ramp';
  }
  car.x=x;car.z=z;car.y=launchHeight(x);car.yaw=nextYaw;return;
 }
 if(power==='smash'&&!wilderness){
  if(!insideWorld(x,z,nextYaw,body)){car.speed=0;return}
  // Follow valid streets and grades, then cut the entire swept truck body
  // before entering a blocking structure. Cleared cells provide matching
  // support to cars and pedestrians on subsequent visits and page reloads.
  const supported=bodyGround(x,z,nextYaw,car.y,clear,car.landedOffroad,false,modern,body,!!car.rampDeparture,!!car.damDeparture,car.bleacherDeparture);
  const center=support(x,z,car.y,clear,car.landedOffroad,false,modern,body.height);
  const target={x,z,y:supported?.y??center??car.y,yaw:nextYaw};
  worldDamage.carveSegment(car,target,body);
  car.x=x;car.z=z;car.y=target.y;car.yaw=nextYaw;
  car.pitch=approach(car.pitch,supported?.pitch??0,dt*1.35);return;
 }
 let ground=bodyGround(x,z,nextYaw,car.y,blocked,car.landedOffroad,wilderness,modern,body,!!car.rampDeparture,!!car.damDeparture,car.bleacherDeparture),acceptedYaw=nextYaw;
 if(!ground){
  const probe=(px,pz,yaw)=>bodyGround(px,pz,yaw,car.y,blocked,car.landedOffroad,wilderness,modern,body,!!car.rampDeparture,!!car.damDeparture,car.bleacherDeparture);
  // A steering corner can touch a wall while the current body still has a
  // clear forward route. Keep that route instead of stopping the whole car.
  const straight=Math.abs(rotation)>1e-8?probe(x,z,car.yaw):null;
  if(straight){ground=straight;acceptedYaw=car.yaw}
  else{
   const slide=slideAlongObstacles(x-car.x,z-car.z,(dx,dz)=>{
    const px=car.x+dx,pz=car.z+dz;
    // A shorter diagonal may fit the last millimetre before a head-on wall.
    // Require continuation along the candidate, not an automatic side nudge.
    const ahead=Math.max(1,Math.max(.04,Math.abs(distance)*1.5)/(Math.hypot(dx,dz)*SCALE));
    const along=yaw=>{const h=probe(px,pz,yaw);return h&&probe(car.x+dx*ahead,car.z+dz*ahead,yaw)?h:null};
    const h=along(nextYaw);
    if(h)return {ground:h,yaw:nextYaw};
    const fixed=Math.abs(rotation)>1e-8?along(car.yaw):null;
    return fixed?{ground:fixed,yaw:car.yaw}:null;
   },.52);
   if(!slide){car.speed=0;car.driftAngle=0;car.driftActive=false;return}
   x=car.x+slide.x;z=car.z+slide.z;ground=slide.hit.ground;acceptedYaw=slide.hit.yaw;
  }
  // Time-based scrape drag stays gentle at both high and low frame rates.
  // Direct impacts still stop above; repeated glancing contacts do not erase
  // the forward speed on every collision microstep.
  car.speed=approach(car.speed,0,.9*dt);car.driftAngle=0;car.driftActive=false;
 }
 car.x=x;car.z=z;car.y=ground.y;car.yaw=acceptedYaw;
 car.pitch=approach(car.pitch,ground.pitch,dt*1.35);
 if(car.landedOffroad&&inRect(x,z,[east+8,eastApron[1]+8,eastApron[2]-8,eastApron[3]-8]))car.landedOffroad=false;
}
// Small swept increments keep fast cars behind bollards and narrow barriers at any frame rate.
export function advanceCar(car,controls,dt,openTunnel,blocked=clear,wilderness=false,modern=false){
 if(car.available===false||!Number.isFinite(dt)||dt<=0)return car;
 const elapsed=Math.min(dt,.25);
 const flying=car.canFly&&car.flightMode!=='drive',handling=handlingFor(car),body=carBody(car);
 // The backward pedal is a full brake while rolling forward on the ground.
 // Keep the stop for this hold; a released and newly pressed pedal reverses.
 // Flight and airborne powers retain their existing direction controls.
 if(!controls.reverse||flying||car.airborne)car.reverseBrake=false;
 // A visually stopped car must not latch the brake on tiny scrape/float
 // residuals. Meaningful forward braking retains the deliberate held stop.
 if(!flying&&!car.airborne&&controls.reverse&&!car.reverseBrake&&car.speed>0&&car.speed<=.08)car.speed=0;
 if(!flying&&!car.airborne&&controls.reverse&&(car.speed>0||car.reverseBrake)){
  car.reverseBrake=true;controls={...controls,forward:false,reverse:false,brake:true};
 }
 const forwardScale=speedScale(controls.forwardSpeedScale),reverseScale=speedScale(controls.reverseSpeedScale);
 const gas=Number(controls.forward||0)-Number(controls.reverse||0),turn=Number(controls.right||0)-Number(controls.left||0);
 const acceleration=Math.abs(gas)*Math.max(flying?14:(handling?.brake??8.4),
  (flying?6.5:(handling?.acceleration??4.6))*forwardScale,(flying?4.5:(handling?.reverseAcceleration??3))*reverseScale);
 const limit=Math.max((flying?32:(handling?.forwardSpeed??18))*forwardScale,(flying?8:(handling?.reverseSpeed??4.6))*reverseScale);
 const boost=!wilderness&&!flying&&abilityFor(car)?.kind!=='ghost'?basinDamLaunchAt(car.x,car.z)?.boost:null;
 const horizontal=Math.max(Math.abs(car.speed),Math.min(limit,Math.abs(car.speed)+acceleration*elapsed),boost?.forwardSpeed??0,
  flying&&car.profile==='Airwolf'?Math.hypot(car.flightVX||0,car.flightVZ||0):0);
 const vertical=flying?Math.max(Math.abs(car.verticalSpeed||0),7*speedScale(controls.riseSpeedScale),6.2*speedScale(controls.descendSpeedScale)):
  car.airborne?Math.abs(car.verticalSpeed)+9.81*elapsed:boost?.verticalSpeed??0;
 const steering=Math.min(.65,Math.abs(car.steer)+(turn?(handling?.steerResponse??2.9)*elapsed:0));
 const rotation=flying?Math.max(Math.abs(turn)*1.3,car.profile==='Airwolf'?Math.abs(car.flightYawRate||0):0):horizontal*Math.tan(steering)/body.wheelbase;
 const tiltMargin=body.mainRotor?body.height*.2:0;
 const reach=Math.hypot((body.flightHalfLength??body.halfLength)+tiltMargin,(body.flightHalfWidth??(flying?Math.max(body.halfWidth,1.32):body.halfWidth))+tiltMargin);
 // Bound both translation and the sweep of the body's corners to 18 cm.
 // The original 120 Hz floor remains, including at ordinary driving speeds.
 const steps=Math.max(1,Math.ceil(elapsed*120),Math.ceil(elapsed*(Math.hypot(horizontal,vertical)+reach*rotation)/.18));
 for(let i=0;i<steps;i++)driveStep(car,controls,elapsed/steps,blocked,wilderness,modern);
 return car;
}
export function toggleVehicleFlight(car,blocked=clear,modern=false,wilderness=false){
 if(car.available===false)return {ok:false,message:'This vehicle has not been unlocked yet.'};
 const body=carBody(car);
 return toggleFlight(car,blocked,modern,body,(x,z,yaw,h)=>bodyGround(x,z,yaw,h,blocked,false,wilderness,modern,body),wilderness);
}
// Existing bookmarks, integrations and flight checks retain this entry point.
export const toggleDeLoreanFlight=toggleVehicleFlight;
export function activateCarPower(car,blocked=clear,modern=false,wilderness=false){
 if(car.available===false)return {ok:false,kind:abilityFor(car)?.kind,message:'This vehicle has not been unlocked yet.'};
 if(abilityFor(car)?.kind==='jump'&&!car.airborne&&(car.powerCooldown||0)<=0){
  const body=carBody(car),points=footprintPoints(car.x,car.z,car.yaw,body);
  const grounded=bodyGround(car.x,car.z,car.yaw,car.y,blocked,car.landedOffroad,wilderness,modern,body,!!car.rampDeparture);
  if(!grounded||Math.abs(grounded.y-car.y)>.35)
   return {ok:false,kind:'jump',message:'KITT must be on a supported surface before using Turbo Boost.'};
  if(airborneFloor(points,modern,wilderness)>car.y+.35||
   externalAirBlocked(points,car.y+.45,body.height,blocked))
   return {ok:false,kind:'jump',message:'Move KITT into open space before using Turbo Boost.'};
 }
 return activateVehiclePower(car);
}
export function canEnterCar(car,x,z,y){
 if(car.available===false)return false;
 const {halfLength,halfWidth,doorAlong}=carBody(car);
 const forward=doorAlong??0,dx=(x-car.x)*SCALE-Math.sin(car.yaw)*forward,dz=(z-car.z)*SCALE+Math.cos(car.yaw)*forward;
 return (!car.flightMode||car.flightMode==='drive')&&!car.airborne&&Math.abs(car.speed)<.25&&Math.abs(y-car.y)<.65&&
  Math.hypot(dx,dz)<Math.max(3.25,halfWidth+2.27,doorAlong===undefined?halfLength+.75:0);
}
export function carExitPoint(car,openTunnel,blocked=clear,wilderness=false,modern=false,vehicleBlocked=blocked){
 if(car.available===false||car.airborne||car.flightMode&&car.flightMode!=='drive'||Math.abs(car.speed)>.25)return null;
 const {halfLength,halfWidth,doorAlong}=carBody(car),door=halfWidth+.44,end=halfLength+.50;
 const s=Math.sin(car.yaw),c=Math.cos(car.yaw);
 const candidates=doorAlong===undefined?[[-door,0],[door,0],[-door,-.85],[door,-.85],[0,-end],[0,end]]:
  [[-door,doorAlong],[door,doorAlong],[-door,doorAlong-.85],[door,doorAlong-.85],[-door,doorAlong+.55],[door,doorAlong+.55],[0,end]];
 const findExit=relaxed=>{for(const [side,along] of candidates){
  const dx=(side*c+along*s)/SCALE,dz=(side*s-along*c)/SCALE;
  let h=car.y,reachable=true;
  for(let i=1;i<=6;i++){
   const px=car.x+dx*i/6,pz=car.z+dz*i/6;
   const endpoint=i===6;
   if((relaxed?vehicleBlocked:blocked)(px,pz,h)||relaxed&&endpoint&&blocked(px,pz,h)){reachable=false;break}
   const next=relaxed&&!endpoint?vehicleGroundHeight(px,pz,h,{wilderness,modern,bodyHeight:1.64}):
    wilderness?wildernessHeightAt(px,pz,h):heightAt(px,pz,h,0,openTunnel,modern);
   if(next===null||next===undefined||Math.abs(next-h)>.34){reachable=false;break}
   h=next;
  }
  if(reachable)return {p:[car.x+dx,car.z+dz],height:h};
 }return null;};
 // Keep normal pedestrian exits exact. A car may now overlap small scenery;
 // its short exit transition can cross that scenery, but never a building or
 // another car, and the final standing point must still be clear for walking.
 return findExit(false)??findExit(true);
}
