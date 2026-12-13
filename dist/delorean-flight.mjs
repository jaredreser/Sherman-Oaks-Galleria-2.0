import {cornerOfficeRoofHeight} from './ventura-office-corners-plan.mjs';
import {junctionSolidHeight} from './ventura-junction-plan.mjs';
import {districtPalmSolidHeight} from './district-palms-plan.mjs';
import {SCALE,RISE,outer,inside} from './plan.mjs';
import {districtBuildings,inRect,pointInOutline,plazaBounds,plazaLink} from './district-plan.mjs';
import {portalHouses,backgroundBuildings} from './district-scenery.mjs';
import {executiveTower,towerRect} from './executive-tower-plan.mjs';
import {courtyardHotel} from './courtyard-marriott-plan.mjs';
import {pioneerChicken} from './pioneer-chicken-plan.mjs';
import {sevenEleven} from './seven-eleven-plan.mjs';
import {castleParkSolidHeight} from './castle-park-plan.mjs';
import {fireStationSolidHeight} from './fire-station-plan.mjs';
import {liberaceSolidHeight} from './liberace-house-plan.mjs';
import {laReinaSolidHeight} from './la-reina-plan.mjs';
import {cornersFlightHeight} from './hayvenhurst-corners-plan.mjs';
import {ihopFlightHeight} from './encino-ihop-plan.mjs';
import {mcdonaldsFlightHeight} from './encino-mcdonalds-plan.mjs';
import {montanaBankFlightHeight} from './montana-bank-plan.mjs';
import {executiveParkingSolidHeight} from './executive-parking-plan.mjs';
import {neighborhoodSolidHeight} from './neighborhood-infill-plan.mjs';
import {scatteredHouseSolidHeight,scatteredHouseRoofHeight} from './scattered-houses-plan.mjs';
import {airportFlightHeight,vanNuysAirport} from './van-nuys-airport-plan.mjs';
import {imperialRooftop,imperialRooftopHeight,imperialRooftopSolidHeight} from './imperial-rooftop-plan.mjs';
import {station76FlightHeight} from './ventura-76-plan.mjs';
import {churchFlightHeight} from './st-cyril-plan.mjs';
import {mcgeesFlightHeight} from './mcgees-storage-plan.mjs';
import {billiardsFlightHeight} from './house-of-billiards-plan.mjs';
import {blockbusterFlightHeight} from './blockbuster-video-plan.mjs';
import {mulberryFlightHeight} from './mulberry-pizza-plan.mjs';
import {modernCourtSolidHeight} from './modern-holiday-court-plan.mjs';
import {cadillacFlightHeight} from './casa-de-cadillac-plan.mjs';
import {gelsonsFlightHeight} from './gelsons-market-plan.mjs';
import {carWashFlightHeight} from './encino-car-wash-plan.mjs';
import {mobilFlightHeight} from './mobil-station-plan.mjs';
import {hayvenhurstSolidHeight} from './hayvenhurst-estate-plan.mjs';
import {roofSurfaceHeight} from './roof-walk.mjs';
import {northGarageBounds,northRoofLaunch} from './north-parking.mjs';
import {freewayDeck,freewayDeckHeight,freewayRamps,localRampSection,westShift} from './freeway-plan.mjs';
import {regionalBounds,regionalRoads} from './regional-roads-plan.mjs';
import {basinSolidHeight,basinHeightAt} from './sepulveda-basin-plan.mjs';
import {regionalAccessSolidHeight,regionalAccessHeight} from './regional-access-plan.mjs';
import {genestaParkFlightHeight} from './genesta-park-plan.mjs';
import {encinoOakFlightHeight} from './encino-oak-plan.mjs';
import {northRetailFlightHeight,northRetailRoofHeight} from './north-retail-plan.mjs';
import {twentyVideoFlightHeight,twentyVideoRoofHeight} from './twenty-video-plan.mjs';
import {valleyCollegeFlightHeight,valleyCollegeRoofHeight} from './valley-college-plan.mjs';
import {fashionSquareFlightHeight,fashionSquareRoofHeight} from './fashion-square-plan.mjs';
import {apartmentFlightHeight,apartmentRoofHeight} from './sepulveda-apartments-plan.mjs';
import {southernHouseFlightHeight,southernHouseRoofHeight} from './hayvenhurst-house-plan.mjs';
import {ranchFlightHeight,ranchRoofHeight} from './hayvenhurst-ranch-plan.mjs';
import {endHouseFlightHeight} from './hayvenhurst-end-house-plan.mjs';
import {isHayvenhurstRevealed,hayvenhurstMailboxSolidHeight} from './hayvenhurst-reveal.mjs';
import {easternHouseFlightHeight,easternHouseRoofHeight} from './eastern-house-plan.mjs';
import {airportHouseFlightHeight,airportHouseRoofHeight} from './airport-house-plan.mjs';
import {collettHouseFlightHeight,collettHouseRoofHeight} from './collett-house-plan.mjs';
import {barrysCarSolidHeight} from './barrys-cars-plan.mjs';
import {newcastleFlightHeight,newcastleRoofHeight} from './newcastle-towers-plan.mjs';
import {courtyardFlightHeight,courtyardRoofHeight} from './courtyard-apartments-plan.mjs';
import {onBoulevard,hayvenhurstSignalHeight} from './road-grid.mjs';
import {modernBuildings,modernCanopies,modernEntranceCanopyHeight,modernEntranceOverhangHeight,modernRotunda,modernSurfaces,modernStairs,modernStairHeight,modernInside} from './modern-galleria-plan.mjs';
import {wildernessHeightAt,wildernessSolidHeight} from './wilderness.mjs';
import {losEncinosFlightHeight,losEncinosRoofHeight} from './los-encinos-plan.mjs';
import {vehicleRamp} from './vehicle-ramp-plan.mjs';
import {worldDamage} from './world-damage.mjs';
import {createFlightHeightIndex} from './flight-height-index.mjs';
import {jetsonsFlightCeiling} from './cartoon-vehicles-plan.mjs';

// Flight uses compact footprint/height queries, not per-frame mesh raycasts.
// Elevated structures are conservative solid columns: aircraft must leave
// covered parking before engaging hover and fly above an elevated road deck.
export const flightCeiling=120;
// Keep the helicopter close enough to the city for a useful flying view.
// The 49.6 m Imperial helipad stays reachable; taller towers are flown around.
export const airwolfFlightCeiling=70;
const clamp=(v,a,b)=>Math.max(a,Math.min(b,v));
const approach=(a,b,step)=>a+clamp(b-a,-step,step);
const speedScale=value=>Number.isFinite(value)?clamp(value,1,3):1;
const replaced=new Set(['corner','middle','north-office','may','rubins']);
const towerShaft=towerRect(-2.1,5.9,2.1,10.2);
const sceneryBuildings=[...portalHouses,...backgroundBuildings];
const districtAt=createFlightHeightIndex(districtBuildings);
const sceneryAt=createFlightHeightIndex(sceneryBuildings);
const roadSegments=regionalRoads.map(road=>{
 const segments=road.points.slice(1).map((b,i)=>{
  const a=road.points[i],dx=b[0]-a[0],dz=b[1]-a[1];return {a,b,dx,dz,size:dx*dx+dz*dz};
 });
 const xs=road.points.map(p=>p[0]),zs=road.points.map(p=>p[1]),r=road.halfWidth+1;
 return {road,segments,bounds:[Math.min(...xs)-r,Math.min(...zs)-r,Math.max(...xs)+r,Math.max(...zs)+r]};
});
function roadHeights(x,z,rails=false){
 const heights=[];
 for(const {road,segments,bounds} of roadSegments){
  if(!inRect(x,z,bounds))continue;
  let distance=Infinity,height=0;
  for(const {a,b,dx,dz,size} of segments){
   const t=clamp(((x-a[0])*dx+(z-a[1])*dz)/size,0,1);
   const d=Math.hypot(x-a[0]-dx*t,z-a[1]-dz*t);
   if(d<distance){distance=d;height=a[2]+(b[2]-a[2])*t}
  }
  if(distance<=road.halfWidth+.6){
   const guard=rails&&height>.04&&(distance>road.halfWidth-1.2||road.kind==='freeway'&&distance<1.1);
   heights.push(height+(guard?.88:0));
  }
 }
 if(z>=freewayDeck.north&&z<=freewayDeck.south){
  const local=x-westShift(z),{west,east}=freewayDeck,h=freewayDeckHeight(z);
  if(local>=west-.6&&local<=east+.6){
   const guard=rails&&h>.04&&(Math.abs(local-(west+east)/2)<1.1||local<west+1.2||local>east-1.2);
   heights.push(h+(guard?.88:0));
  }
  for(const ramp of freewayRamps){
   const t=(z-ramp.start)/(ramp.end-ramp.start);if(t<0||t>1)continue;
   const section=localRampSection(ramp,t),distance=Math.abs(local-section.x);
   if(distance<=section.halfWidth+.4)heights.push(section.height+(rails&&distance>section.halfWidth-.9?.60:0));
  }
 }
 return heights;
}
function garageTop(x,z,rails=false){
 if(!inRect(x,z,northGarageBounds))return undefined;
 const r=northRoofLaunch;
 let h=r.roof;
 if(x>=r.start&&z>=r.north&&z<=r.south)h+=r.lift*clamp((x-r.start)/(r.lip-r.start),0,1);
 if(rails){
  const [w,n,e,s]=northGarageBounds;
  if(x<w+1.3||z<n+1.3||z>s-1.3||x>e-1.3&&(z<r.north||z>r.south))h+=.70;
  if(x>=-5&&x<=90&&(Math.abs(z+110)<.7||Math.abs(z+87)<.7))h+=.67;
 }
 return h;
}

// Highest occupied surface at a plan point. The same function can shorten a
// flying chase camera before it crosses a neighboring building or roof.
export function flightSolidHeight(x,z,modern=false,wilderness=false){
 const base=baseFlightSolidHeight(x,z,modern,wilderness);
 return wilderness?base:Math.max(base,vehicleRamp.solidHeight(x,z)??-Infinity);
}
// Driving, aircraft, powers, landing and their cameras use the same relaxed
// scenery policy. General scene/foot queries retain the original default.
export function vehicleSolidHeight(x,z,modern=false,wilderness=false){
 const base=baseFlightSolidHeight(x,z,modern,wilderness,true,true);
 return wilderness?base:Math.max(base,vehicleRamp.solidHeight(x,z)??-Infinity);
}
export function baseFlightSolidHeight(x,z,modern=false,wilderness=false,ignoreStreetFixtures=false,vehicle=false){
 if(wilderness)return wildernessSolidHeight(x,z,{vehicle});
 if(!inRect(x,z,regionalBounds))return Infinity;
 let top=onBoulevard(x,z)?-.11:0;
 const lift=h=>{if(Number.isFinite(h))top=Math.max(top,h)};
 lift(losEncinosFlightHeight(x,z,{ignoreTrees:ignoreStreetFixtures,vehicle}));
 lift(basinSolidHeight(x,z,{ignoreTrees:ignoreStreetFixtures,vehicle}));
 lift(regionalAccessSolidHeight(x,z,{vehicle}));
 lift(genestaParkFlightHeight(x,z,{ignoreTrees:ignoreStreetFixtures,vehicle}));
 if(!vehicle)lift(encinoOakFlightHeight(x,z,{era:modern?'modern':'brick',ignoreTrees:ignoreStreetFixtures}));
 lift(northRetailFlightHeight(x,z,{vehicle}));
 lift(twentyVideoFlightHeight(x,z,{vehicle}));
 lift(valleyCollegeFlightHeight(x,z,{ignoreTrees:ignoreStreetFixtures,vehicle}));
 lift(fashionSquareFlightHeight(x,z,{ignoreTrees:ignoreStreetFixtures,ignoreStreetFixtures,vehicle}));
 lift(apartmentFlightHeight(x,z,{vehicle}));
 if(isHayvenhurstRevealed()){
  lift(southernHouseFlightHeight(x,z,{vehicle}));
  lift(ranchFlightHeight(x,z,{ignoreTrees:ignoreStreetFixtures,vehicle}));
  lift(endHouseFlightHeight(x,z,{ignoreTrees:ignoreStreetFixtures,vehicle}));
 }
 if(!vehicle)lift(hayvenhurstMailboxSolidHeight(x,z));
 lift(easternHouseFlightHeight(x,z,{ignoreTrees:ignoreStreetFixtures,vehicle}));
 lift(airportHouseFlightHeight(x,z,{ignoreTrees:ignoreStreetFixtures,vehicle}));
 lift(collettHouseFlightHeight(x,z,{ignoreTrees:ignoreStreetFixtures,vehicle}));
 lift(barrysCarSolidHeight(x,z));
 lift(newcastleFlightHeight(x,z,{ignoreTrees:ignoreStreetFixtures,vehicle}));
 lift(courtyardFlightHeight(x,z,{ignoreTrees:ignoreStreetFixtures,vehicle}));
 for(const h of roadHeights(x,z,!vehicle))lift(h);
 lift(airportFlightHeight(x,z,{vehicle}));
 // This northern airport parcel is clear of the older city landmarks.
 // Keep dense rotor probes inexpensive without dropping any airport solid.
 if(inRect(x,z,vanNuysAirport.bounds))return top;
 lift(garageTop(x,z,!vehicle));
 lift(castleParkSolidHeight(x,z,{vehicle}));
 lift(fireStationSolidHeight(x,z,{vehicle}));
 lift(mobilFlightHeight(x,z,{vehicle}));
 // Ground chase cameras may pass slender masts and their overhead arms. The
 // default flight query keeps these conservative columns for aircraft safety.
 if(!ignoreStreetFixtures&&!vehicle){lift(hayvenhurstSignalHeight(x,z));lift(junctionSolidHeight(x,z));lift(districtPalmSolidHeight(x,z))}
 lift(cornersFlightHeight(x,z,{vehicle}));
 lift(station76FlightHeight(x,z,{vehicle}));
 lift(churchFlightHeight(x,z,{vehicle}));
 lift(mcgeesFlightHeight(x,z,{vehicle}));
 lift(billiardsFlightHeight(x,z,{vehicle}));
 lift(blockbusterFlightHeight(x,z,{vehicle}));
 lift(mulberryFlightHeight(x,z,{vehicle}));
 lift(cadillacFlightHeight(x,z,{vehicle}));
 lift(ihopFlightHeight(x,z,{vehicle}));
 lift(mcdonaldsFlightHeight(x,z,modern,{vehicle}));
 lift(montanaBankFlightHeight(x,z,{vehicle}));
 lift(executiveParkingSolidHeight(x,z,{vehicle}));
 lift(neighborhoodSolidHeight(x,z,{vehicle}));
 lift(scatteredHouseSolidHeight(x,z));
 lift(gelsonsFlightHeight(x,z,{vehicle}));
 lift(carWashFlightHeight(x,z,{vehicle}));
 lift(laReinaSolidHeight(x,z,!vehicle&&!modern&&worldDamage.activeEra==='brick'));
 lift(liberaceSolidHeight(x,z,{vehicle}));
 lift(hayvenhurstSolidHeight(x,z,{vehicle}));
 for(const b of districtAt(x,z)){
  if(b.id==='north-garage'||b.id==='executive-garage'||b.id==='castle-park'||b.id==='fire-station-88'||b.id==='sepulveda-apartments'||b.id==='hayvenhurst-house'||b.id==='hayvenhurst-ranch'||b.id==='hayvenhurst-end-house'||b.id==='twenty-video'||b.id==='eastern-house'||b.id==='airport-house'||b.id==='airport-back-house'||b.id==='collett-house'||b.id==='newcastle-towers'||b.id==='courtyard-apartments'||b.id==='liberace-house'||b.id==='hayvenhurst-estate'||modern&&replaced.has(b.id)||!inRect(x,z,b.bounds)||b.outline&&!pointInOutline(x,z,b.outline))continue;
  const officeRoof=cornerOfficeRoofHeight(b.id);
  if(officeRoof!==undefined)lift(officeRoof);
  else if(b.id==='courtyard-marriott'){
   lift(courtyardHotel.podiumHeight+.12);
   if(inRect(x,z,courtyardHotel.tower))lift(courtyardHotel.roof+.14);
   if(!vehicle&&inRect(x,z,[-297,365,-262,389]))lift(courtyardHotel.roof+1.55);
   if(!vehicle&&inRect(x,z,[-230,368,-205,388]))lift(courtyardHotel.roof+.68);
  }else if(b.id==='valley-executive'){
   lift(executiveTower.roofHeight+1.05);
   if(pointInOutline(x,z,towerShaft))lift(executiveTower.roofHeight+3.31);
  }else if(b.id==='pioneer-chicken'){
   lift(5.05);if(inRect(x,z,pioneerChicken.archBounds))lift(7.9);
   if(!vehicle&&inRect(x,z,pioneerChicken.roofEquipment))lift(5.7);
  }else if(b.id==='seven-eleven'){
   lift(sevenEleven.roof+.03);
   if(!vehicle&&inRect(x,z,sevenEleven.roofEquipment))lift(5.16);
  }else if(b.id==='imperial')lift(imperialRooftopSolidHeight(x,z,{vehicle}));
  else if(b.id==='rubins')lift(5.5);
  else if(b.id==='motor-inn-777'||b.id==='motor-inn-wing')lift(6.67);
  else if(b.id==='ventura-commercial')lift(13.16);
  else lift(b.floors*(b.id==='union'?3.03:3.63)+1.10);
 }
 // Covered courtyard connectors and the two landmarks' off-body canopies.
 if(inRect(x,z,[353,-132,376,-100]))lift(6.55);
 if(inRect(x,z,courtyardHotel.canopy))lift(3.55);
 if(!vehicle&&Math.hypot(x-pioneerChicken.pylon[0],z-pioneerChicken.pylon[1])*SCALE<3.6)lift(13.6);
 if(!vehicle&&Math.hypot(x-sevenEleven.pylon[0],z-sevenEleven.pylon[1])*SCALE<2.05)lift(sevenEleven.pylonTop);
 for(const b of sceneryAt(x,z))if(inRect(x,z,b.bounds))lift(b.height+1.05);
 if(modern){
  if(!vehicle)lift(modernCourtSolidHeight(x,z));
  for(const b of modernBuildings){
   if(inRect(x,z,b.bounds)&&modernInside(x,z,b.poly)&&!b.holes.some(p=>modernInside(x,z,p)))lift(b.height+.45);
  }
  for(const canopy of modernCanopies)if(modernInside(x,z,canopy.poly)){
   const t=clamp((x-canopy.west)/(canopy.east-canopy.west),0,1);lift(canopy.roofWest+(canopy.roofEast-canopy.roofWest)*t+.18);
  }
  const entranceRoof=modernEntranceCanopyHeight(x,z);
  if(entranceRoof!==undefined)lift(entranceRoof+.18);
  const entranceOverhang=modernEntranceOverhangHeight(x,z);
  if(entranceOverhang!==undefined)lift(entranceOverhang+.10);
  if(Math.hypot(x-modernRotunda.p[0],z-modernRotunda.p[1])*SCALE<=modernRotunda.roofRadius)lift(modernRotunda.roofHeight+.20);
  for(const surface of modernSurfaces)if(inRect(x,z,surface.bounds)&&modernInside(x,z,surface.poly)&&!surface.holes.some(p=>modernInside(x,z,p)))lift(surface.height+.04);
  for(const stair of modernStairs)if(inRect(x,z,stair.bounds)&&modernInside(x,z,stair.poly))lift(vehicle?modernStairHeight(stair,x,z):stair.high+1.05);
 }else{
  const roof=roofSurfaceHeight(x,z);if(roof!==undefined)lift(roof+.16);
  else if(inside(x,z,outer[0]))lift(3*RISE+.5);
  if(inRect(x,z,plazaBounds)||inRect(x,z,plazaLink))lift(RISE+(vehicle?.02:1.10));
 }
 return top;
}

function footprint(car,x,z,yaw,body){
 const s=Math.sin(yaw)/SCALE,c=Math.cos(yaw)/SCALE;
 // The BTTF hover wheels extend beyond the normal driving body.
 // The shared flight dynamics limit pitch and bank to .12 radians. Include
 // the hull's horizontal displacement under that tilt in its air envelope.
 const tiltEnvelope=body.mainRotor||body.flightTiltEnvelope;
 const tiltMargin=tiltEnvelope?body.height*Math.sin(.12):0;
 const length=body.halfLength+tiltMargin,width=tiltEnvelope?body.halfWidth+tiltMargin:Math.max(body.halfWidth,1.32),points=[];
 const rows=body.mainRotor?Math.max(2,Math.ceil(length/1.1)):2;
 for(let row=-rows;row<=rows;row++)for(const side of [-1,0,1]){
  const along=row*length/rows,across=side*width;
  points.push([x+s*along+c*across,z-c*along+s*across]);
 }
 return points;
}
// Protect the whole rotating disk, not just the blade's current angle. Dense
// edge samples stop diagonal corner cuts; interior samples catch poles and
// narrow structures already beneath the sweep. Heights remain separate from
// the fuselage, so a low wall or a person beneath the rotor stays passable.
const rotorOffsets=new WeakMap(),flightQueries=new WeakMap();
function rotorFootprint(x,z,yaw,body){
 if(!body.mainRotor)return [];
 let offsets=rotorOffsets.get(body);
 if(!offsets){
  // Pitch and bank translate the elevated hub horizontally as well as
  // tilting its blades. Cover both axes at the shared .12-radian limits.
  const {center,radius}=body.mainRotor,r=radius+.12+center[1]*Math.sin(.12)*Math.SQRT2,spacing=.85;
  offsets=[];
  for(let along=-Math.floor(r/spacing);along<=Math.floor(r/spacing);along++)
   for(let side=-Math.floor(r/spacing);side<=Math.floor(r/spacing);side++){
    const a=along*spacing,b=side*spacing;
    if(a*a+b*b<=r*r)offsets.push([a-center[2],b+center[0]]);
   }
  const count=Math.ceil(2*Math.PI*r/.42);
  for(let i=0;i<count;i++){
   const a=i/count*Math.PI*2;offsets.push([Math.cos(a)*r-center[2],Math.sin(a)*r+center[0]]);
  }
  rotorOffsets.set(body,offsets);
 }
 const s=Math.sin(yaw)/SCALE,c=Math.cos(yaw)/SCALE;
 return offsets.map(([along,across])=>[x+s*along+c*across,z-c*along+s*across]);
}
export function resetFlightQueries(body){flightQueries.delete(body)}
function shapeAt(car,x,z,yaw,modern,body,wilderness){
 // Repeated vertical and horizontal checks share exact terrain samples. The
 // four-pose cache is invalidated by destruction, era changes and ramp moves;
 // dynamic actor callbacks are always checked afresh at their current height.
 let recent=flightQueries.get(body);
 if(!recent){recent=[];flightQueries.set(body,recent)}
 let shape=recent.find(q=>q.x===x&&q.z===z&&q.yaw===yaw&&q.modern===modern&&q.wilderness===wilderness&&q.revision===worldDamage.revision&&q.ramp===vehicleRamp.current);
 if(!shape){
  shape={x,z,yaw,modern,wilderness,revision:worldDamage.revision,ramp:vehicleRamp.current,body:footprint(car,x,z,yaw,body),rotor:rotorFootprint(x,z,yaw,body)};
  recent.unshift(shape);if(recent.length>4)recent.pop();
 }
 return shape;
}
function sampleHeight(point,modern,wilderness){
 if(point.length===2)point.push(vehicleSolidHeight(point[0],point[1],modern,wilderness));
 return point[2];
}
function rotorOffsetsY(car,body){
 const rotor=body.mainRotor;
 const pitch=car?.pitch||0,roll=car?.roll||0,sp=Math.abs(Math.sin(pitch)),sr=Math.abs(Math.sin(roll));
 const hubShift=rotor.center[1]*(1-Math.cos(pitch)*Math.cos(roll))+Math.abs(rotor.center[2])*sp+Math.abs(rotor.center[0])*sr;
 const tilt=rotor.radius*(sp+sr)+hubShift;
 return [rotor.center[1]-rotor.halfThickness-tilt,rotor.center[1]+rotor.halfThickness+tilt];
}
export function rotorClear(car,x,z,y,yaw,blocked,modern,body,wilderness=false,allowance=.025){
 if(!body.mainRotor)return true;
 const [bottom,top]=rotorOffsetsY(car,body),height=top-bottom;
 for(const point of shapeAt(car,x,z,yaw,modern,body,wilderness).rotor){
  const [px,pz]=point;
  if(y+bottom+allowance<sampleHeight(point,modern,wilderness)&&
   (wilderness||!worldDamage.clears(px,pz,y+bottom,height)))return false;
  for(const h of [y+bottom,y+(bottom+top)/2,y+top])if(blocked(px,pz,h))return false;
 }
 return true;
}
function footprintFloor(car,x,z,yaw,modern,body,wilderness=false){
 let floor=-Infinity;
 const shape=shapeAt(car,x,z,yaw,modern,body,wilderness);
 for(const point of shape.body)floor=Math.max(floor,sampleHeight(point,modern,wilderness));
 if(body.mainRotor){
  const [bottom]=rotorOffsetsY(car,body);
  for(const point of shape.rotor)floor=Math.max(floor,sampleHeight(point,modern,wilderness)-bottom);
 }
 return floor;
}
function airClear(car,x,z,y,yaw,blocked,modern,body,allowance=.025,wilderness=false){
 for(const point of shapeAt(car,x,z,yaw,modern,body,wilderness).body){
  const [px,pz]=point;
  if(y+allowance<sampleHeight(point,modern,wilderness)&&
   (wilderness||!worldDamage.clears(px,pz,y,body.height)))return false;
  for(const h of [y,y+body.height*.5,y+body.height])if(blocked(px,pz,h))return false;
 }
 return rotorClear(car,x,z,y,yaw,blocked,modern,body,wilderness,allowance);
}
function landingSurface(car,blocked,modern,body,groundAt,wilderness=false){
 const historicRoof=losEncinosRoofHeight(car.x,car.z);
 const roof=wilderness?undefined:imperialRooftopHeight(car.x,car.z,imperialRooftop.height,{vehicle:true,bodyHeight:body.height,margin:0});
 const basin=wilderness?undefined:basinHeightAt(car.x,car.z,basinSolidHeight(car.x,car.z,{vehicle:true})??0,{vehicle:true,bodyHeight:body.height});
 const access=wilderness?undefined:regionalAccessHeight(car.x,car.z,0,{vehicle:true,bodyHeight:body.height});
 const retail=wilderness?undefined:northRetailRoofHeight(car.x,car.z);
 const video=wilderness?undefined:twentyVideoRoofHeight(car.x,car.z,{vehicle:true});
 const college=wilderness?undefined:valleyCollegeRoofHeight(car.x,car.z);
 const fashion=wilderness?undefined:fashionSquareRoofHeight(car.x,car.z);
 const residence=wilderness?undefined:scatteredHouseRoofHeight(car.x,car.z);
 const apartments=wilderness?undefined:apartmentRoofHeight(car.x,car.z);
 const southernHouse=wilderness||!isHayvenhurstRevealed()?undefined:southernHouseRoofHeight(car.x,car.z);
 const ranch=wilderness||!isHayvenhurstRevealed()?undefined:ranchRoofHeight(car.x,car.z);
 // The new house's graded driveway and raised entry are landing surfaces too.
 // The full-footprint checks below still reject walls, stems and uneven edges.
 const endHouse=wilderness||!isHayvenhurstRevealed()?undefined:endHouseFlightHeight(car.x,car.z,{ignoreTrees:true});
 const easternHome=wilderness?undefined:easternHouseRoofHeight(car.x,car.z);
 const airportHome=wilderness?undefined:airportHouseRoofHeight(car.x,car.z);
 const collettHome=wilderness?undefined:collettHouseRoofHeight(car.x,car.z);
 const newcastle=wilderness?undefined:newcastleRoofHeight(car.x,car.z);
 const courtyard=wilderness?undefined:courtyardRoofHeight(car.x,car.z);
 const candidates=(wilderness?[wildernessHeightAt(car.x,car.z,0,{vehicle:true,bodyHeight:body.height}),historicRoof]:[...roadHeights(car.x,car.z),garageTop(car.x,car.z),executiveParkingSolidHeight(car.x,car.z,{vehicle:true}),roof,retail,video,historicRoof,college,fashion,residence,apartments,southernHouse,ranch,endHouse,easternHome,airportHome,collettHome,newcastle,courtyard,access,basin,vehicleRamp.surfaceAt(car.x,car.z),worldDamage.floorAt(car.x,car.z,car.y,{height:body.height}),0,-.11])
  .filter(h=>Number.isFinite(h)&&h<=car.y+.3).sort((a,b)=>b-a);
 const solid=footprintFloor(car,car.x,car.z,car.yaw,modern,body,wilderness);
 if(!Number.isFinite(solid))return null;
 for(const h of candidates){
  const ground=groundAt(car.x,car.z,car.yaw,h);
  if(ground&&(solid-ground.y<.27||!wilderness&&footprint(car,car.x,car.z,car.yaw,body).every(([px,pz])=>worldDamage.clears(px,pz,ground.y,body.height))))return ground;
 }
 return null;
}
const result=(car,ok,message)=>({ok,mode:car.flightMode||'drive',message});
const isAirwolf=car=>car.profile==='Airwolf'||car.vehicleId==='airwolf';
const isJetsons=car=>car.profile==='Jetsons car'||car.vehicleId==='jetsons-car';
export const flightCeilingFor=car=>isAirwolf(car)?airwolfFlightCeiling:isJetsons(car)?jetsonsFlightCeiling:flightCeiling;
// Helicopter momentum is independent of nose direction. Clear it whenever a
// parked aircraft is moved or reset, so a later takeoff cannot inherit a glide.
export function resetAirwolfMotion(car){
 if(!isAirwolf(car))return;
 car.flightVX=0;car.flightVZ=0;car.flightYawRate=0;car.flightMotionReady=false;
}
export function toggleFlight(car,blocked,modern,body,groundAt,wilderness=false){
 resetFlightQueries(body);
 if(!car.canFly)return result(car,false,'This vehicle cannot fly.');
 if(car.flightMode==='landing'){
  car.flightMode='hover';car.hoverTarget=car.y;car.verticalSpeed=0;car.flightStatus='Hover';
  return result(car,true,'Landing cancelled. Holding altitude.');
 }
 if(car.flightMode==='hover'){
  if(!landingSurface(car,blocked,modern,body,groundAt,wilderness)){
   car.flightStatus='Move over open ground to land';
   return result(car,false,wilderness?'Move over open grass or the dirt trail to land.':'Move over open ground, a road, a parking roof, or a helipad to land.');
  }
  car.flightMode='landing';car.flightTakeoff=false;car.verticalSpeed=0;car.flightStatus='Landing';
  return result(car,true,'Landing. Press F or Rise to return to hover.');
 }
 const floor=footprintFloor(car,car.x,car.z,car.yaw,modern,body,wilderness);
 if(car.y<-.18||floor>car.y+.28||!airClear(car,car.x,car.z,car.y+.30,car.yaw,blocked,modern,body,.01,wilderness)){
  return result(car,false,'Drive into open sky before engaging hover.');
 }
 car.flightMode='hover';car.hoverTarget=Math.min(flightCeilingFor(car),Math.max(car.y,floor)+1.20);
 car.airborne=false;car.flightTakeoff=true;car.verticalSpeed=0;car.landedOffroad=false;car.flightStatus='Hover engaging';
 if(isAirwolf(car))resetAirwolfMotion(car);
 return result(car,true,'Hover engaged. R rises, C descends, and F lands.');
}

export function advanceFlight(car,controls,dt,blocked,modern,body,groundAt,wilderness=false){
 if(isAirwolf(car))return advanceAirwolfFlight(car,controls,dt,blocked,modern,body,groundAt,wilderness);
 const ceiling=flightCeilingFor(car);
 if(controls.rise&&car.flightMode==='landing'){
  car.flightMode='hover';car.hoverTarget=car.y;car.verticalSpeed=0;
 }
 let landing=car.flightMode==='landing'?landingSurface(car,blocked,modern,body,groundAt,wilderness):null;
 if(car.flightMode==='landing'&&!landing){
  car.flightMode='hover';car.hoverTarget=car.y;car.verticalSpeed=0;car.flightStatus='Move over open ground to land';
 }
 const gas=Number(controls.forward||0)-Number(controls.reverse||0),turn=Number(controls.right||0)-Number(controls.left||0);
 const rise=Number(controls.rise||0)-Number(controls.descend||0);
 const liftScale=rise>0?speedScale(controls.riseSpeedScale):rise<0?speedScale(controls.descendSpeedScale):1;
 const takingOff=!!car.flightTakeoff;
 if(landing||takingOff||controls.brake)car.speed=approach(car.speed,0,22*dt);
 else if(gas){
  const scale=speedScale(gas>0?controls.forwardSpeedScale:controls.reverseSpeedScale),limit=(gas>0?32:8)*scale;
  const slowing=gas*car.speed<0||Math.abs(car.speed)>limit;
  car.speed=approach(car.speed,Math.sign(gas)*limit,Math.abs(gas)*(slowing?14:(gas>0?6.5:4.5)*scale)*dt);
 }
 else car.speed=approach(car.speed,0,(2.8+Math.abs(car.speed)*1.4)*dt);
 car.steer=approach(car.steer,turn*.35,dt*2.6);
 const floor=footprintFloor(car,car.x,car.z,car.yaw,modern,body,wilderness);
 if(landing)car.hoverTarget=landing.y;
 else{
  car.hoverTarget=clamp((car.hoverTarget??car.y)+rise*6.2*liftScale*dt,Math.min(ceiling,floor+.52),ceiling);
 }
 const error=car.hoverTarget-car.y;
 const desired=clamp(error*(landing?2.3:3.8),landing?-3.8:-6.2*liftScale,7*liftScale);
 car.verticalSpeed=approach(car.verticalSpeed,desired,dt*10*(landing?1:liftScale));
 let nextY=car.y+car.verticalSpeed*dt;
 if(error*(car.hoverTarget-nextY)<0){nextY=car.hoverTarget;car.verticalSpeed=0}
 if(Math.abs(error)<.001&&Math.abs(car.verticalSpeed)<.002){nextY=car.hoverTarget;car.verticalSpeed=0}
 const minY=landing?landing.y:Math.min(car.y,floor+.52);
 nextY=clamp(nextY,minY,ceiling);
 // A car begins pitched on a road grade. Lift in place until the entire
 // folding-wheel footprint clears that slope, then permit level flight.
 // This allowance applies only to vertical startup, never horizontal travel.
 const liftAllowance=takingOff?Math.max(.025,floor-car.y+.05):landing?.27:.025;
 if(airClear(car,car.x,car.z,nextY,car.yaw,blocked,modern,body,liftAllowance,wilderness))car.y=nextY;
 else{car.verticalSpeed=0;car.hoverTarget=car.y}
 if(takingOff&&car.y>=floor+.18)car.flightTakeoff=false;
 const rotation=turn*(1.3/(1+Math.abs(car.speed)*.024))*dt;
 const nextYaw=car.yaw+rotation,mid=car.yaw+rotation*.5,distance=car.speed*dt;
 const nx=car.x+Math.sin(mid)*distance/SCALE,nz=car.z-Math.cos(mid)*distance/SCALE;
 let stopped=false;
 if(takingOff){car.speed=0}
 else if(airClear(car,nx,nz,car.y,nextYaw,blocked,modern,body,landing?.27:.025,wilderness)){
  car.x=nx;car.z=nz;car.yaw=nextYaw;
 }else{
  stopped=true;car.speed=0;
  if(airClear(car,car.x,car.z,car.y,nextYaw,blocked,modern,body,landing?.27:.025,wilderness))car.yaw=nextYaw;
 }
 car.roll=approach(car.roll||0,landing?0:-turn*Math.min(.12,.04+Math.abs(car.speed)*.004),dt*.65);
 const pitch=landing?landing.pitch:clamp(car.verticalSpeed*.018-car.speed*.002,-.12,.12);
 car.pitch=approach(car.pitch,pitch,dt*.65);
 const fold=landing?clamp((car.y-landing.y)/1.1,0,1):1;
 car.flightBlend=approach(car.flightBlend||0,fold,dt*1.8);
 if(landing&&Math.abs(car.y-landing.y)<.025&&Math.abs(car.speed)<.12){
  car.y=landing.y;car.pitch=landing.pitch;car.roll=0;car.speed=0;car.steer=0;
  car.flightMode='drive';car.flightBlend=0;car.flightTakeoff=false;car.verticalSpeed=0;car.hoverTarget=null;
  car.airborne=false;car.landedOffroad=false;car.flightStatus='Driving';return;
 }
 if(stopped){
  const obstacleHeight=footprintFloor(car,nx,nz,nextYaw,modern,body,wilderness);
  car.flightStatus=!Number.isFinite(obstacleHeight)?'Map edge':obstacleHeight+.52>=ceiling?'Fly around the tall obstacle':'Rise to clear the obstacle';
 }
 else if(landing)car.flightStatus='Landing';
 else if(car.y>=ceiling-.02&&controls.rise)car.flightStatus=isJetsons(car)?'Maximum altitude · 230 ft':'Maximum altitude';
 else if(!(car.flightStatus||'').startsWith('Move over')||gas||controls.rise||controls.descend||turn)
  car.flightStatus=Math.abs(car.speed)>.4?'Flying':'Hover';
}

// Airwolf banks its nose into a turn while the aircraft's existing travel
// direction catches up. The DeLorean above retains its direct hover controls.
// Velocities are metres/second; positions retain the tracing grid's scale.
function advanceAirwolfFlight(car,controls,dt,blocked,modern,body,groundAt,wilderness=false){
 if(!car.flightMotionReady){
  car.flightVX=Math.sin(car.yaw)*car.speed;car.flightVZ=-Math.cos(car.yaw)*car.speed;
  car.flightYawRate=0;car.flightMotionReady=true;
 }
 if(controls.rise&&car.flightMode==='landing'){
  car.flightMode='hover';car.hoverTarget=car.y;car.verticalSpeed=0;
 }
 let landing=car.flightMode==='landing'?landingSurface(car,blocked,modern,body,groundAt,wilderness):null;
 if(car.flightMode==='landing'&&!landing){
  car.flightMode='hover';car.hoverTarget=car.y;car.verticalSpeed=0;car.flightStatus='Move over open ground to land';
 }
 const gas=Number(controls.forward||0)-Number(controls.reverse||0),turn=Number(controls.right||0)-Number(controls.left||0);
 const rise=Number(controls.rise||0)-Number(controls.descend||0);
 const liftScale=rise>0?speedScale(controls.riseSpeedScale):rise<0?speedScale(controls.descendSpeedScale):1;
 const takingOff=!!car.flightTakeoff,braking=!!landing||takingOff||controls.brake;
 const previousVX=car.flightVX,previousVZ=car.flightVZ,speed=Math.hypot(previousVX,previousVZ);
 const targetYaw=braking?0:turn*(1.3/(1+speed*.024)),yawResponse=5.0;
 const yawDecay=Math.exp(-yawResponse*dt);
 const rotation=targetYaw*dt+(car.flightYawRate-targetYaw)*(1-yawDecay)/yawResponse;
 car.flightYawRate=targetYaw+(car.flightYawRate-targetYaw)*yawDecay;
 if(Math.abs(car.flightYawRate)<.0001&&!turn)car.flightYawRate=0;
 const nextYaw=car.yaw+rotation,mid=car.yaw+rotation*.5,s=Math.sin(mid),c=Math.cos(mid);
 if(braking){
  const nextSpeed=Math.max(0,speed-22*dt),ratio=speed?nextSpeed/speed:0;
  car.flightVX*=ratio;car.flightVZ*=ratio;
 }else if(gas){
  const scale=speedScale(gas>0?controls.forwardSpeedScale:controls.reverseSpeedScale),limit=(gas>0?32:8)*scale;
  let along=previousVX*s-previousVZ*c,across=previousVX*c+previousVZ*s;
  const slowing=gas*along<0||Math.abs(along)>limit;
  along=approach(along,Math.sign(gas)*limit,Math.abs(gas)*(slowing?14:(gas>0?6.5:4.5)*scale)*dt);
  across*=Math.exp(-1.25*dt);
  car.flightVX=s*along+c*across;car.flightVZ=-c*along+s*across;
 }else{
  // A finite coast gives a readable glide, then gently captures a stationary
  // hover. There is no perpetual idle drift and no instantaneous heading snap.
  const nextSpeed=Math.max(0,speed*Math.exp(-.48*dt)-.22*dt),ratio=speed?nextSpeed/speed:0;
  car.flightVX*=ratio;car.flightVZ*=ratio;
 }
 const movingSpeed=Math.hypot(car.flightVX,car.flightVZ);
 car.speed=movingSpeed*(car.flightVX*Math.sin(nextYaw)-car.flightVZ*Math.cos(nextYaw)<0?-1:1);
 car.steer=approach(car.steer,turn*.35,dt*2.0);
 const floor=footprintFloor(car,car.x,car.z,car.yaw,modern,body,wilderness);
 if(landing)car.hoverTarget=landing.y;
 else car.hoverTarget=clamp((car.hoverTarget??car.y)+rise*6.2*liftScale*dt,Math.min(airwolfFlightCeiling,floor+.52),airwolfFlightCeiling);
 const error=car.hoverTarget-car.y;
 const desired=clamp(error*(landing?2.3:3.2),landing?-3.8:-6.2*liftScale,7*liftScale);
 car.verticalSpeed=approach(car.verticalSpeed,desired,dt*8*(landing?1:liftScale));
 let nextY=car.y+car.verticalSpeed*dt;
 if(error*(car.hoverTarget-nextY)<0){nextY=car.hoverTarget;car.verticalSpeed=0}
 if(Math.abs(error)<.001&&Math.abs(car.verticalSpeed)<.002){nextY=car.hoverTarget;car.verticalSpeed=0}
 nextY=clamp(nextY,landing?landing.y:Math.min(car.y,floor+.52),airwolfFlightCeiling);
 const allowance=takingOff?Math.max(.025,floor-car.y+.05):landing?.27:.025;
 if(airClear(car,car.x,car.z,nextY,car.yaw,blocked,modern,body,allowance,wilderness))car.y=nextY;
 else{car.verticalSpeed=0;car.hoverTarget=car.y}
 if(takingOff&&car.y>=floor+.18)car.flightTakeoff=false;
 const nx=car.x+(previousVX+car.flightVX)*.5*dt/SCALE,nz=car.z+(previousVZ+car.flightVZ)*.5*dt/SCALE;
 let stopped=false;
 if(takingOff){car.speed=0;car.flightVX=0;car.flightVZ=0;car.flightYawRate=0}
 else if(airClear(car,nx,nz,car.y,nextYaw,blocked,modern,body,landing?.27:.025,wilderness)){
  car.x=nx;car.z=nz;car.yaw=nextYaw;
 }else{
  stopped=true;car.speed=0;car.flightVX=0;car.flightVZ=0;car.flightYawRate=0;
  if(airClear(car,car.x,car.z,car.y,nextYaw,blocked,modern,body,landing?.27:.025,wilderness))car.yaw=nextYaw;
 }
 const previousPitch=car.pitch,previousRoll=car.roll||0;
 const bank=landing?0:-car.flightYawRate*Math.min(.14,.035+movingSpeed*.004);
 car.roll=previousRoll+(clamp(bank,-.12,.12)-previousRoll)*(1-Math.exp(-4.4*dt));
 const forwardSpeed=car.flightVX*Math.sin(car.yaw)-car.flightVZ*Math.cos(car.yaw);
 const pitch=landing?landing.pitch:clamp(car.verticalSpeed*.015-forwardSpeed*.0032,-.12,.12);
 car.pitch+=(pitch-car.pitch)*(1-Math.exp(-4.4*dt));
 // Check the newly banked rotor at the resulting pose before committing the
 // visual tilt. A nearby roof may limit bank without lifting or clipping it.
 if((Math.abs(car.pitch-previousPitch)>1e-7||Math.abs(car.roll-previousRoll)>1e-7)&&
  !airClear(car,car.x,car.z,car.y,car.yaw,blocked,modern,body,landing?.27:.025,wilderness)){
  car.pitch=previousPitch;car.roll=previousRoll;
 }
 const fold=landing?clamp((car.y-landing.y)/1.1,0,1):1;
 car.flightBlend=approach(car.flightBlend||0,fold,dt*1.8);
 if(landing&&Math.abs(car.y-landing.y)<.025&&Math.abs(car.speed)<.12){
  car.y=landing.y;car.pitch=landing.pitch;car.roll=0;car.speed=0;car.steer=0;
  car.flightMode='drive';car.flightBlend=0;car.flightTakeoff=false;car.verticalSpeed=0;car.hoverTarget=null;
  car.airborne=false;car.landedOffroad=false;car.flightStatus='Driving';resetAirwolfMotion(car);return;
 }
 if(stopped){
  const obstacleHeight=footprintFloor(car,nx,nz,nextYaw,modern,body,wilderness);
  car.flightStatus=!Number.isFinite(obstacleHeight)?'Map edge':obstacleHeight+.52>=airwolfFlightCeiling?'Fly around the tall obstacle':'Rise to clear the obstacle';
 }
 else if(landing)car.flightStatus='Landing';
 else if(car.y>=airwolfFlightCeiling-.02&&controls.rise)car.flightStatus='Maximum altitude · 230 ft';
 else if(controls.brake&&Math.abs(car.speed)>.4)car.flightStatus='Braking to hover';
 else if(!(car.flightStatus||'').startsWith('Move over')||gas||controls.rise||controls.descend||turn)
  car.flightStatus=Math.abs(car.speed)>.4?(gas?'Flying':'Gliding'):'Hover';
}
