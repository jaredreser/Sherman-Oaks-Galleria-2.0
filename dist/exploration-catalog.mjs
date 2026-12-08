// Discovery coordinates come from the same plans as the walkable scene.
// Positions use the plan grid; radii, elevation and driven distance use metres.
import {SCALE,RISE,places,heightAt,placeForEra} from './plan.mjs';
import {movieStops,filmObstacle} from './movie-locations.mjs';
import {fleetHomes,carBody} from './driving.mjs';
import {modernPlaces} from './modern-galleria-plan.mjs';
import {isOnMallRoof} from './roof-walk.mjs';
import {northGarageBounds,northRoofLaunch} from './north-parking.mjs';
import {trailArrival} from './ventura-trail.mjs';
import {wildernessHeightAt,wildernessObstacle} from './wilderness.mjs';
import {freewayDeck,footPassage,westPoint} from './freeway-plan.mjs';
import {animationStudio,animationStudioDiscoveries,insideAnimationStudio} from './animation-studio-plan.mjs';
import {towerRecordsInterior,insideTowerRecords} from './tower-records-plan.mjs';
import {castleParkStop,castleParkStops,insideCastlePark} from './castle-park-plan.mjs';
import {castleArcadeStop,insideCastleArcade} from './castle-arcade-plan.mjs';
import {gelsonsMarket,gelsonsInside} from './gelsons-market-plan.mjs';
import {houseOfBilliards,insideHouseOfBilliards} from './house-of-billiards-plan.mjs';
import {blockbusterVideo,insideBlockbusterVideo} from './blockbuster-video-plan.mjs';
import {mulberryPizza} from './mulberry-pizza-plan.mjs';
import {fireStationPlan} from './fire-station-plan.mjs';
import {sepulvedaApartments} from './sepulveda-apartments-plan.mjs';
import {hayvenhurstHouse} from './hayvenhurst-house-plan.mjs';
import {hayvenhurstRanch} from './hayvenhurst-ranch-plan.mjs';
import {hayvenhurstEndHouse} from './hayvenhurst-end-house-plan.mjs';
import {twentyVideo} from './twenty-video-plan.mjs';
import {easternHouse} from './eastern-house-plan.mjs';
import {newcastleTowers} from './newcastle-towers-plan.mjs';
import {courtyardApartments} from './courtyard-apartments-plan.mjs';
import {vanNuysAirport} from './van-nuys-airport-plan.mjs';
import {basinStops} from './sepulveda-basin-plan.mjs';
import {genestaPark,genestaParkContains} from './genesta-park-plan.mjs';
import {northRetailStops} from './north-retail-plan.mjs';
import {neighborhoodRetailStops} from './neighborhood-infill-plan.mjs';
import {valleyCollegeStops} from './valley-college-plan.mjs';
import {fashionSquareStops,fashionSquareInside} from './fashion-square-plan.mjs';
import {valleyTributes} from './valley-tributes.mjs';
import {liberaceHouse} from './liberace-house-plan.mjs';
import {hayvenhurstEstate,insideHayvenhurstGallery} from './hayvenhurst-estate-plan.mjs';
import {imperialRooftop,imperialRooftopHeight} from './imperial-rooftop-plan.mjs';

const classic=['brick','photo'],developed=[...classic,'modern'];
const byId=new Map([...places,...modernPlaces].map(place=>[place.id,place]));
const heightOf=place=>place.height??(place.level||0)*RISE;
const area=(id,label,place,eras,radius)=>({id,label,eras,p:place.p,height:heightOf(place),radius});
const at=(id,label,placeId,eras,radius)=>({...area(id,label,byId.get(placeId),eras,radius),placeId});
const garageCenter=[(northGarageBounds[0]+northGarageBounds[2])/2,-114];
const areas=[
 at('classic-atrium','Classic atrium','atrium',classic,8),
 at('classic-gallery','Second-floor galleries','gallery',classic,7),
 at('food-court','Third-floor food court','food',classic,8),
 at('time-out','Time-Out arcade','arcade-floor',classic,4),
 at('pacific-four','Pacific Four theater','theatre',classic,4.5),
 at('robinsons','Robinson’s department store','robinsons-counters',classic,8),
 {id:'mall-roof',label:'Mall roof and skylight',eras:classic,roof:true},
 at('raised-promenade','Raised outdoor promenade','promenade',classic,8),
 {...area('animation-studio','Warner Bros. animation studio',{p:animationStudio.labelPoint,height:0},developed,4.8),contains:insideAnimationStudio},
 {...area('tower-records-interior','Inside Tower Records',towerRecordsInterior.bookmark,['modern'],4),contains:insideTowerRecords},
 at('fountain-plaza','2000s fountain plaza','modern-corner',['modern'],7),
 at('glass-promenade','2000s glass-covered promenade','modern-promenade',['modern'],9),
 at('retail-court','2000s circular retail court','modern-rotunda',['modern'],6),
 at('cinema-gallery','2000s upper cinema gallery','modern-upper-gallery',['modern'],6),
 at('garden-court','2000s garden court','modern-garden-court',['modern'],7),
 at('pf-changs-horse','P.F. Chang’s horse and northern court','modern-pf-changs',['modern'],7),
 at('ventura-sepulveda','Ventura and Sepulveda','intersection',developed,22),
 at('galleria-lane','Galleria Lane','west-parking-drive',developed,8),
 at('camarillo-underpass','Camarillo underpass approach','camarillo-tunnel',developed,8),
 at('underground-parking','Underground parking','lower-parking',developed,8),
 area('north-garage','North parking structure',{p:garageCenter,height:0},developed,20),
 area('north-garage-roof','North parking rooftop',{p:garageCenter,height:northRoofLaunch.roof},developed,22),
 at('courtyard-marriott','Courtyard Marriott frontage','courtyard-marriott',developed,18),
 at('tower-lobby','Office tower lobby','tower-lobby',developed,1.7),
 at('tower-roof','Office tower rooftop','tower-overlook',developed,15),
 at('freeway-interchange','101 and 405 overlook','interchange-overlook',developed,23),
 at('los-angeles-river','Los Angeles River','los-angeles-river',developed,17),
 {...area('castle-park-entrance','Castle Park entrance',castleParkStop,developed,9),contains:insideCastlePark},
 {...area('castle-park-golf','Castle Park miniature-golf grounds',castleParkStops.find(stop=>stop.id==='castle-golf'),developed,7.5),contains:insideCastlePark},
 {...area('castle-park-arcade','Inside Castle Park arcade',castleArcadeStop,developed,8),contains:insideCastleArcade},
 {...area(gelsonsMarket.id,gelsonsMarket.visitorStop.name,{p:gelsonsMarket.interiorCenter,height:0},developed,25),contains:gelsonsInside},
 {...area('house-of-billiards','Inside House of Billiards',houseOfBilliards.interiorStop,developed,9),contains:insideHouseOfBilliards},
 {...area('blockbuster-video','Inside Blockbuster Video',blockbusterVideo.interiorStop,developed,7),contains:insideBlockbusterVideo},
 area('mulberry-pizza','Mulberry Street Pizza',{p:mulberryPizza.walkRoute[1],height:0},developed,9),
 area('fire-station-88','LAFD Fire Station 88',fireStationPlan.visitorStop,developed,11),
 area(sepulvedaApartments.id,sepulvedaApartments.name,sepulvedaApartments.discovery,developed,9),
 area(hayvenhurstHouse.id,hayvenhurstHouse.name,hayvenhurstHouse.discovery,developed,7),
 area(hayvenhurstRanch.id,hayvenhurstRanch.name,hayvenhurstRanch.discovery,developed,7),
 area(hayvenhurstEndHouse.id,hayvenhurstEndHouse.name,hayvenhurstEndHouse.discovery,developed,7),
 area(twentyVideo.id,twentyVideo.name,twentyVideo.visitorStop,developed,11),
 area(easternHouse.id,easternHouse.name,easternHouse.discovery,developed,7),
 area(newcastleTowers.id,newcastleTowers.name,newcastleTowers.discovery,developed,5),
 area(courtyardApartments.id,courtyardApartments.name,courtyardApartments.discovery,developed,5),
 {...area('van-nuys-airport','Van Nuys Airport',vanNuysAirport.discovery,developed,vanNuysAirport.discovery.radius),contains:(x,z)=>{const [w,n,e,s]=vanNuysAirport.bounds;return x>=w&&x<=e&&z>=n&&z<=s}},
 ...basinStops.map(stop=>area(stop.id,stop.name,stop,developed,16)),
 {...area(genestaPark.id,genestaPark.name,{p:genestaPark.discoveryPoint,height:0},developed,12),contains:(x,z)=>genestaParkContains(x,z)},
 ...[...northRetailStops,...neighborhoodRetailStops].map(stop=>area(stop.id,stop.name,stop,developed,11)),
 ...valleyCollegeStops.map(stop=>area(stop.id,stop.name,stop,developed,11)),
 ...fashionSquareStops.map(stop=>({...area(stop.id,stop.name,stop,developed,11),...(stop.outdoor===false?{contains:fashionSquareInside}:{})})),
 area('ventura-trail','1880s Ventura trail',trailArrival,['wilderness'],12),
 area('oak-grove','1880s oak landscape',{p:[120,490],height:0},['wilderness'],25)
];
const props=movieStops.filter(stop=>stop.id!=='time-machine');
const specialIndices=fleetHomes.flatMap((home,index)=>home.id||home.profile==='DeLorean'?[index]:[]);
export function vehicleProgressId(home,index){return home?.id||(home?.profile==='DeLorean'?'delorean':`car-${index}`)}
const entry=(id,label)=>Object.freeze({id,label});
const entries=values=>Object.freeze(values);
export const explorationCatalog=Object.freeze({
 areas:entries(areas.map(({id,label})=>entry(id,label))),
 props:entries(props.map(({id,name})=>entry(id,name))),
 cars:entries(fleetHomes.map((home,index)=>entry(vehicleProgressId(home,index),home.name))),
 specials:entries(specialIndices.map(index=>entry(vehicleProgressId(fleetHomes[index],index),fleetHomes[index].name))),
 eggs:entries([
  entry('theater-portal','Theater screen portal'),entry('pines-sign','The changing pines'),
  entry('wilderness','The valley before the mall'),entry('roof-mixtape','Galleria After Hours mixtape'),
  entry('roof-mixtape-message','The night crew’s hidden message'),entry('after-hours-signal','After Hours signal found'),
  entry('jumping-fries','Jumping fries'),entry('snow-day','Christmas snow day'),
  entry('bike-trip','A bicycle ride'),entry('thunder-blade','Thunder Blade flight'),entry('felix-pinball','Felix the Cat pinball'),
  entry('roof-jump','North garage jump'),entry('tunnel-keepsakes','Tunnel keepsakes'),
  ...valleyTributes.map(t=>entry(t.discovery,t.title)),
  entry(hayvenhurstEstate.discovery.id,'Michael Jackson memorabilia'),
  entry(imperialRooftop.discovery.id,imperialRooftop.discovery.name),
  ...Object.values(animationStudioDiscoveries).map(({id,name})=>entry(id,name))
 ]),
 eras:entries([entry('brick','1980s'),entry('photo','1990s'),entry('modern','2000s'),entry('wilderness','1880s')]),
 portals:entries([entry('cinema-screen','Theater screen portal')])
});
const eras=new Set(explorationCatalog.eras.map(item=>item.id));
const distance=(x,z,p)=>Math.hypot(x-p[0],z-p[1])*SCALE;
function supported(era,x,z,height){
 const surface=era==='wilderness'?wildernessHeightAt(x,z):heightAt(x,z,height,height,era==='brick',era==='modern');
 if(!Number.isFinite(surface)||Math.abs(surface-height)>.34)return false;
 return era==='wilderness'?!wildernessObstacle(x,z,height):!filmObstacle(x,z,height,era);
}
// Walkable samples prevent a discovery from leaking through an adjacent wall,
// slab or railing. Only nearby, undiscovered candidates need this check.
function clearPath(state,p,height){
 const steps=Math.max(1,Math.ceil(distance(state.gx,state.gz,p)/.12));
 for(let i=0;i<=steps;i++){
  const t=i/steps,x=state.gx+(p[0]-state.gx)*t,z=state.gz+(p[1]-state.gz)*t;
  if(!supported(state.era,x,z,state.height+(height-state.height)*t))return false;
 }
 return true;
}
function facing(state,target){
 if(!Number.isFinite(state.yaw))return false;
 const dx=target[0]-state.gx,dz=target[1]-state.gz,length=Math.hypot(dx,dz);
 return length>0&&(dx*Math.sin(state.yaw)-dz*Math.cos(state.yaw))/length>.45;
}
const tunnelCenter=(freewayDeck.west+freewayDeck.east)/2;
const tunnelView=westPoint([tunnelCenter,(footPassage.north+footPassage.south)/2]);
const tunnelPlaques=[westPoint([tunnelCenter+1,footPassage.north+.20]),westPoint([tunnelCenter-1.8,footPassage.south-.20])];

export function createExplorationObserver(progress){
 const driven=new Float64Array(fleetHomes.length);
 function sample(state){
  if(!state||!eras.has(state.era)||![state.gx,state.gz,state.height].every(Number.isFinite))return false;
  let changed=false;
  const record=(group,id)=>{if(progress.discover(group,id))changed=true};
  for(const zone of areas){
   if(progress.has('areas',zone.id)||!zone.eras.includes(state.era))continue;
   if(zone.contains&&!zone.contains(state.gx,state.gz,state.height))continue;
   if(zone.roof){if(isOnMallRoof(state.gx,state.gz,state.height))record('areas',zone.id);continue}
   const pose=zone.placeId?placeForEra(byId.get(zone.placeId),state.era):zone;
   const height=zone.placeId?heightOf(pose):zone.height;
   if(Math.abs(state.height-height)>.34||distance(state.gx,state.gz,pose.p)>zone.radius)continue;
   if(clearPath(state,pose.p,height))record('areas',zone.id);
  }
  if(classic.includes(state.era))for(const source of props){
   const prop=placeForEra(source,state.era);
   if(progress.has('props',prop.id)||(prop.finish&&prop.finish!==state.era))continue;
   const height=heightOf(prop);
   if(Math.abs(state.height-height)>.30||distance(state.gx,state.gz,prop.p)>1.8||!facing(state,prop.target))continue;
   if(prop.roof&&!isOnMallRoof(state.gx,state.gz,state.height))continue;
   if(clearPath(state,prop.p,height))record('props',prop.id);
  }
  if(developed.includes(state.era)&&insideAnimationStudio(state.gx,state.gz))for(const egg of Object.values(animationStudioDiscoveries)){
   if(progress.has('eggs',egg.id)||!egg.eras.includes(state.era)||Math.abs(state.height-egg.height)>.30)continue;
   if(distance(state.gx,state.gz,egg.p)>1.8||!facing(state,egg.target))continue;
   if(clearPath(state,egg.p,egg.height))record('eggs',egg.id);
  }
  if(state.era==='brick'&&!progress.has('eggs','tunnel-keepsakes')&&Math.abs(state.height-.025)<.30&&
   distance(state.gx,state.gz,tunnelView)<1.65&&tunnelPlaques.some(p=>facing(state,p))&&clearPath(state,tunnelView,.025))record('eggs','tunnel-keepsakes');
  const pianoPool=liberaceHouse.discovery;
  if(developed.includes(state.era)&&!progress.has('eggs',pianoPool.id)&&Math.abs(state.height-pianoPool.height)<.30&&
   distance(state.gx,state.gz,pianoPool.p)<4.5&&facing(state,pianoPool.target)&&clearPath(state,pianoPool.p,pianoPool.height))record('eggs',pianoPool.id);
  const jacksonDisplay=hayvenhurstEstate.discovery;
  if(developed.includes(state.era)&&!progress.has('eggs',jacksonDisplay.id)&&insideHayvenhurstGallery(state.gx,state.gz)&&
   Math.abs(state.height-jacksonDisplay.height)<.30&&distance(state.gx,state.gz,jacksonDisplay.p)<4.5&&
   facing(state,jacksonDisplay.target)&&clearPath(state,jacksonDisplay.p,jacksonDisplay.height))record('eggs',jacksonDisplay.id);
  const roofGlove=imperialRooftop.discovery;
  if(roofGlove.eras.includes(state.era)&&!progress.has('eggs',roofGlove.id)&&Math.abs(state.height-roofGlove.height)<.30&&
   distance(state.gx,state.gz,roofGlove.p)<roofGlove.radius&&imperialRooftopHeight(state.gx,state.gz,state.height)===roofGlove.height&&
   facing(state,roofGlove.target)&&clearPath(state,roofGlove.p,roofGlove.height))record('eggs',roofGlove.id);
  if(state.era!=='wilderness'&&Array.isArray(state.cars))for(const index of specialIndices){
   const id=vehicleProgressId(fleetHomes[index],index),car=state.cars[index];
   if(progress.has('specialFound',id)||!car||![car.x,car.z,car.y].every(Number.isFinite))continue;
   if(Math.abs(state.height-car.y)>.65)continue;
   const p=[car.x,car.z],reach=Math.hypot(carBody(car).halfLength,carBody(car).halfWidth)+1.8;
   if(distance(state.gx,state.gz,p)<=reach&&clearPath(state,p,car.y))record('specialFound',id);
  }
  return changed;
 }
 function recordDriving(index,distanceMeters){
  if(!Number.isInteger(index)||index<0||index>=fleetHomes.length||!Number.isFinite(distanceMeters)||distanceMeters<=0)return false;
  const id=vehicleProgressId(fleetHomes[index],index);
  driven[index]=Math.min(2,driven[index]+distanceMeters);
  if(driven[index]<2-1e-9)return false;
  let changed=progress.discover('cars',id);
  if(specialIndices.includes(index))changed=progress.discover('specialDriven',id)||changed;
  return changed;
 }
 return {sample,recordDriving};
}
