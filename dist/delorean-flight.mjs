import {cornerOfficeRoofHeight} from './ventura-office-corners-plan.mjs';
import {junctionSolidHeight} from './ventura-junction-plan.mjs';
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
import {regionalBounds,regionalRoads,pointNearRiver} from './regional-roads-plan.mjs';
import {onBoulevard,hayvenhurstSignalHeight} from './road-grid.mjs';
import {modernBuildings,modernCanopies,modernEntranceCanopyHeight,modernEntranceOverhangHeight,modernRotunda,modernSurfaces,modernStairs,modernInside} from './modern-galleria-plan.mjs';
import {wildernessHeightAt,wildernessSolidHeight} from './wilderness.mjs';
import {vehicleRamp} from './vehicle-ramp-plan.mjs';
import {worldDamage} from './world-damage.mjs';

// Flight uses compact footprint/height queries, not per-frame mesh raycasts.
// Elevated structures are conservative solid columns: the DeLorean must leave
// covered parking before engaging hover and fly above an elevated road deck.
export const flightCeiling=120;
const clamp=(v,a,b)=>Math.max(a,Math.min(b,v));
const approach=(a,b,step)=>a+clamp(b-a,-step,step);
const speedScale=value=>Number.isFinite(value)?clamp(value,1,3):1;
const replaced=new Set(['corner','middle','north-office','may','rubins']);
const towerShaft=towerRect(-2.1,5.9,2.1,10.2);
const sceneryBuildings=[...portalHouses,...backgroundBuildings];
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
export function baseFlightSolidHeight(x,z,modern=false,wilderness=false){
 if(wilderness)return wildernessSolidHeight(x,z);
 if(!inRect(x,z,regionalBounds))return Infinity;
 let top=onBoulevard(x,z)?-.11:0;
 const lift=h=>{if(Number.isFinite(h))top=Math.max(top,h)};
 for(const h of roadHeights(x,z,true))lift(h);
 lift(garageTop(x,z,true));
 lift(castleParkSolidHeight(x,z));
 lift(fireStationSolidHeight(x,z));
 lift(mobilFlightHeight(x,z));
 lift(hayvenhurstSignalHeight(x,z));
 lift(junctionSolidHeight(x,z));
 lift(cornersFlightHeight(x,z));
 lift(station76FlightHeight(x,z));
 lift(churchFlightHeight(x,z));
 lift(mcgeesFlightHeight(x,z));
 lift(billiardsFlightHeight(x,z));
 lift(blockbusterFlightHeight(x,z));
 lift(mulberryFlightHeight(x,z));
 lift(cadillacFlightHeight(x,z));
 lift(ihopFlightHeight(x,z));
 lift(mcdonaldsFlightHeight(x,z,modern));
 lift(montanaBankFlightHeight(x,z));
 lift(executiveParkingSolidHeight(x,z));
 lift(neighborhoodSolidHeight(x,z));
 lift(gelsonsFlightHeight(x,z));
 lift(carWashFlightHeight(x,z));
 lift(laReinaSolidHeight(x,z,!modern&&worldDamage.activeEra==='brick'));
 lift(liberaceSolidHeight(x,z));
 lift(hayvenhurstSolidHeight(x,z));
 for(const b of districtBuildings){
  if(b.id==='north-garage'||b.id==='executive-garage'||b.id==='castle-park'||b.id==='fire-station-88'||b.id==='liberace-house'||b.id==='hayvenhurst-estate'||modern&&replaced.has(b.id)||!inRect(x,z,b.bounds)||b.outline&&!pointInOutline(x,z,b.outline))continue;
  const officeRoof=cornerOfficeRoofHeight(b.id);
  if(officeRoof!==undefined)lift(officeRoof);
  else if(b.id==='courtyard-marriott'){
   lift(courtyardHotel.podiumHeight+.12);
   if(inRect(x,z,courtyardHotel.tower))lift(courtyardHotel.roof+.14);
   if(inRect(x,z,[-297,365,-262,389]))lift(courtyardHotel.roof+1.55);
   if(inRect(x,z,[-230,368,-205,388]))lift(courtyardHotel.roof+.68);
  }else if(b.id==='valley-executive'){
   lift(executiveTower.roofHeight+1.05);
   if(pointInOutline(x,z,towerShaft))lift(executiveTower.roofHeight+3.31);
  }else if(b.id==='pioneer-chicken'){
   lift(5.05);if(inRect(x,z,[-277,614,-255,620]))lift(7.9);
   if(inRect(x,z,[-222,647,-208,660]))lift(5.7);
  }else if(b.id==='seven-eleven'){
   lift(sevenEleven.roof+.03);
   if(inRect(x,z,sevenEleven.roofEquipment))lift(5.16);
  }else if(b.id==='rubins')lift(5.5);
  else if(b.id==='motor-inn-777'||b.id==='motor-inn-wing')lift(6.67);
  else if(b.id==='ventura-commercial')lift(13.16);
  else lift(b.floors*(b.id==='imperial'?3.10:b.id==='union'?3.03:3.63)+1.10);
 }
 // Covered courtyard connectors and the two landmarks' off-body canopies.
 if(inRect(x,z,[353,-132,376,-100]))lift(6.55);
 if(inRect(x,z,courtyardHotel.canopy))lift(3.55);
 if(Math.hypot(x-pioneerChicken.pylon[0],z-pioneerChicken.pylon[1])*SCALE<3.6)lift(13.6);
 if(Math.hypot(x-sevenEleven.pylon[0],z-sevenEleven.pylon[1])*SCALE<2.05)lift(sevenEleven.pylonTop);
 for(const b of sceneryBuildings)if(inRect(x,z,b.bounds))lift(b.height+1.05);
 if(modern){
  lift(modernCourtSolidHeight(x,z));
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
  for(const stair of modernStairs)if(inRect(x,z,stair.bounds)&&modernInside(x,z,stair.poly))lift(stair.high+1.05);
 }else{
  const roof=roofSurfaceHeight(x,z);if(roof!==undefined)lift(roof+.16);
  else if(inside(x,z,outer[0]))lift(3*RISE+.5);
  if(inRect(x,z,plazaBounds)||inRect(x,z,plazaLink))lift(RISE+1.10);
 }
 return top;
}

function footprint(car,x,z,yaw,body){
 const s=Math.sin(yaw)/SCALE,c=Math.cos(yaw)/SCALE;
 // The BTTF hover wheels extend beyond the normal driving body.
 const width=Math.max(body.halfWidth,1.32),points=[];
 for(const row of [-1,-.5,0,.5,1])for(const side of [-1,0,1]){
  const along=row*body.halfLength,across=side*width;
  points.push([x+s*along+c*across,z-c*along+s*across]);
 }
 return points;
}
function footprintFloor(car,x,z,yaw,modern,body,wilderness=false){
 let floor=-Infinity;
 for(const [px,pz] of footprint(car,x,z,yaw,body))floor=Math.max(floor,flightSolidHeight(px,pz,modern,wilderness));
 return floor;
}
function airClear(car,x,z,y,yaw,blocked,modern,body,allowance=.025,wilderness=false){
 for(const [px,pz] of footprint(car,x,z,yaw,body)){
  if(y+allowance<flightSolidHeight(px,pz,modern,wilderness)&&
   (wilderness||!worldDamage.clears(px,pz,y,body.height)))return false;
  for(const h of [y,y+body.height*.5,y+body.height])if(blocked(px,pz,h))return false;
 }
 return true;
}
function landingSurface(car,blocked,modern,body,groundAt,wilderness=false){
 const candidates=(wilderness?[wildernessHeightAt(car.x,car.z)]:[...roadHeights(car.x,car.z),garageTop(car.x,car.z),executiveParkingSolidHeight(car.x,car.z),vehicleRamp.surfaceAt(car.x,car.z),worldDamage.floorAt(car.x,car.z,car.y,{height:body.height}),0,-.11])
  .filter(h=>Number.isFinite(h)&&h<=car.y+.3).sort((a,b)=>b-a);
 const solid=footprintFloor(car,car.x,car.z,car.yaw,modern,body,wilderness);
 if(!Number.isFinite(solid)||!wilderness&&pointNearRiver(car.x,car.z)&&!roadHeights(car.x,car.z).length)return null;
 for(const h of candidates){
  const ground=groundAt(car.x,car.z,car.yaw,h);
  if(ground&&(solid-ground.y<.27||!wilderness&&footprint(car,car.x,car.z,car.yaw,body).every(([px,pz])=>worldDamage.clears(px,pz,ground.y,body.height))))return ground;
 }
 return null;
}
const result=(car,ok,message)=>({ok,mode:car.flightMode||'drive',message});
export function toggleFlight(car,blocked,modern,body,groundAt,wilderness=false){
 if(!car.canFly)return result(car,false,'Only the DeLorean has hover conversion.');
 if(car.flightMode==='landing'){
  car.flightMode='hover';car.hoverTarget=car.y;car.verticalSpeed=0;car.flightStatus='Hover';
  return result(car,true,'Landing cancelled. Holding altitude.');
 }
 if(car.flightMode==='hover'){
  if(!landingSurface(car,blocked,modern,body,groundAt,wilderness)){
   car.flightStatus='Move over open ground to land';
   return result(car,false,wilderness?'Move over open grass or the dirt trail to land.':'Move over open ground, a road, or a parking roof to land.');
  }
  car.flightMode='landing';car.flightTakeoff=false;car.verticalSpeed=0;car.flightStatus='Landing';
  return result(car,true,'Landing. Press F or Rise to return to hover.');
 }
 const floor=footprintFloor(car,car.x,car.z,car.yaw,modern,body,wilderness);
 if(car.y<-.18||floor>car.y+.28||!airClear(car,car.x,car.z,car.y+.30,car.yaw,blocked,modern,body,.01,wilderness)){
  return result(car,false,'Drive into open sky before engaging hover.');
 }
 car.flightMode='hover';car.hoverTarget=Math.min(flightCeiling,Math.max(car.y,floor)+1.20);
 car.airborne=false;car.flightTakeoff=true;car.verticalSpeed=0;car.landedOffroad=false;car.flightStatus='Hover engaging';
 return result(car,true,'Hover engaged. R rises, C descends, and F lands.');
}

export function advanceFlight(car,controls,dt,blocked,modern,body,groundAt,wilderness=false){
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
  car.hoverTarget=clamp((car.hoverTarget??car.y)+rise*6.2*liftScale*dt,Math.min(flightCeiling,floor+.52),flightCeiling);
 }
 const error=car.hoverTarget-car.y;
 const desired=clamp(error*(landing?2.3:3.8),landing?-3.8:-6.2*liftScale,7*liftScale);
 car.verticalSpeed=approach(car.verticalSpeed,desired,dt*10*(landing?1:liftScale));
 let nextY=car.y+car.verticalSpeed*dt;
 if(error*(car.hoverTarget-nextY)<0){nextY=car.hoverTarget;car.verticalSpeed=0}
 if(Math.abs(error)<.001&&Math.abs(car.verticalSpeed)<.002){nextY=car.hoverTarget;car.verticalSpeed=0}
 const minY=landing?landing.y:Math.min(car.y,floor+.52);
 nextY=clamp(nextY,minY,flightCeiling);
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
 if(stopped)car.flightStatus=Number.isFinite(footprintFloor(car,nx,nz,nextYaw,modern,body,wilderness))?'Rise to clear the obstacle':'Map edge';
 else if(landing)car.flightStatus='Landing';
 else if(car.y>=flightCeiling-.02&&controls.rise)car.flightStatus='Maximum altitude';
 else if(!(car.flightStatus||'').startsWith('Move over')||gas||controls.rise||controls.descend||turn)
  car.flightStatus=Math.abs(car.speed)>.4?'Flying':'Hover';
}
