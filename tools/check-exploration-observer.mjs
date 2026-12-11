import assert from 'node:assert/strict';
import {createExplorationProgress} from '../dist/exploration-progress.mjs';
import {explorationCatalog,explorationRegions,vehicleProgressId,createExplorationObserver} from '../dist/exploration-catalog.mjs';
import {SCALE,RISE,places,heightAt,placeForEra,retailRooms} from '../dist/plan.mjs';
import {movieStops,filmObstacle} from '../dist/movie-locations.mjs';
import {fleetHomes,createDriveState} from '../dist/driving.mjs';
import {modernPlaces} from '../dist/modern-galleria-plan.mjs';
import {roofServiceLanding} from '../dist/roof-walk.mjs';
import {northGarageBounds,northRoofLaunch} from '../dist/north-parking.mjs';
import {trailArrival} from '../dist/ventura-trail.mjs';
import {freewayDeck,footPassage,westPoint} from '../dist/freeway-plan.mjs';
import {animationStudioDiscoveries} from '../dist/animation-studio-plan.mjs';
import {gelsonsMarket} from '../dist/gelsons-market-plan.mjs';
import {castleParkStop,castleParkStops} from '../dist/castle-park-plan.mjs';
import {castleArcadeStop,insideCastleArcade} from '../dist/castle-arcade-plan.mjs';
import {mulberryPizza} from '../dist/mulberry-pizza-plan.mjs';
import {houseOfBilliards} from '../dist/house-of-billiards-plan.mjs';
import {blockbusterVideo} from '../dist/blockbuster-video-plan.mjs';
import {montanaBank,montanaBankInside} from '../dist/montana-bank-plan.mjs';
import {laReinaPlan} from '../dist/la-reina-plan.mjs';
import {executiveParkingStops} from '../dist/executive-parking-plan.mjs';
import {vanNuysAirport,airportPoint} from '../dist/van-nuys-airport-plan.mjs';
import {imperialRooftop,imperialGloveStop,imperialRooftopStop} from '../dist/imperial-rooftop-plan.mjs';
import {hayvenhurstEstate} from '../dist/hayvenhurst-estate-plan.mjs';
import {genestaPark,genestaParkPoint} from '../dist/genesta-park-plan.mjs';
import {northRetailStops} from '../dist/north-retail-plan.mjs';
import {neighborhoodRetailStops} from '../dist/neighborhood-infill-plan.mjs';
import {valleyCollegeStops} from '../dist/valley-college-plan.mjs';
import {fashionSquareStops} from '../dist/fashion-square-plan.mjs';
import {sepulvedaApartments} from '../dist/sepulveda-apartments-plan.mjs';
import {hayvenhurstHouse} from '../dist/hayvenhurst-house-plan.mjs';
import {hayvenhurstRanch} from '../dist/hayvenhurst-ranch-plan.mjs';
import {hayvenhurstEndHouse} from '../dist/hayvenhurst-end-house-plan.mjs';
import {hayvenhurstRevealId,hayvenhurstHouseIds,setHayvenhurstRevealed} from '../dist/hayvenhurst-reveal.mjs';
import {twentyVideo} from '../dist/twenty-video-plan.mjs';
import {easternHouse} from '../dist/eastern-house-plan.mjs';
import {newcastleTowers} from '../dist/newcastle-towers-plan.mjs';
import {courtyardApartments} from '../dist/courtyard-apartments-plan.mjs';
import {onBoulevard} from '../dist/road-grid.mjs';
import {airportHouse} from '../dist/airport-house-plan.mjs';
import {losEncinosPark} from '../dist/los-encinos-plan.mjs';

const fresh=()=>{
 setHayvenhurstRevealed(false);
 const progress=createExplorationProgress({catalog:explorationCatalog,storage:null});
 return {progress,observer:createExplorationObserver(progress)};
};
const unlockFleet=progress=>{
 for(const group of ['areas','interactions','props'])for(const item of explorationCatalog[group])progress.discover(group,item.id);
 assert(progress.snapshot().percent>=80,'The physical vehicle fixture earns every milestone from real catalog goals');
};
const revealForPhysicalCheck=progress=>{
 progress.discover('interactions',hayvenhurstRevealId);setHayvenhurstRevealed(true);
};
const stateAt=(source,era='photo',extra={})=>{
 const place=placeForEra(source,era);
 return {era,gx:place.p[0],gz:place.p[1],height:place.height??(place.level||0)*RISE,
  yaw:place.target?Math.atan2(place.target[0]-place.p[0],place.p[1]-place.target[1]):0,...extra};
};
const byId=new Map([...places,...modernPlaces].map(place=>[place.id,place]));
const props=movieStops.filter(p=>p.id!=='time-machine');
assert.deepEqual(Object.fromEntries(Object.entries(explorationCatalog).map(([k,v])=>[k,v.length])),
 {areas:70,interactions:23,props:16,cars:fleetHomes.length,
  specials:fleetHomes.filter(home=>home.id||home.profile==='DeLorean').length,
  eggs:51,eras:4,portals:1});
for(const [group,items] of Object.entries(explorationCatalog)){
 assert.equal(new Set(items.map(item=>item.id)).size,items.length,`${group} IDs must be unique`);
 assert.ok(items.every(item=>typeof item.id==='string'&&item.label),`${group} needs readable labels`);
}
const regionIds=new Set(explorationRegions.map(region=>region.id));
assert.equal(regionIds.size,7,'The expanded places have seven distinct regions');
assert(explorationRegions.every(region=>region.label&&region.description),'Each region explains what to explore');
const eraIds=new Set(explorationCatalog.eras.map(era=>era.id));
for(const place of explorationCatalog.areas){
 assert(regionIds.has(place.region),place.id+' belongs to exactly one known region');
 assert(place.eras.length&&place.eras.every(era=>eraIds.has(era)),place.id+' has valid era hints');
 assert.equal(new Set(place.eras).size,place.eras.length,place.id+' does not repeat an era');
}
assert.deepEqual(Object.fromEntries(explorationRegions.map(region=>[region.id,explorationCatalog.areas.filter(place=>place.region===region.id).length])),
 {galleria:15,neighborhoods:10,shops:17,campus:7,parks:6,routes:13,wilderness:2},'Every physical area appears in one useful checklist group');
const interactions=new Map(explorationCatalog.interactions.map(item=>[item.id,item]));
for(const item of interactions.values()){
 assert(item.hint&&['shops','activities'].includes(item.section),item.id+' supplies an actionable checklist hint');
 assert(item.eras.length&&item.eras.every(era=>eraIds.has(era)),item.id+' has valid era hints');
}
assert.equal(explorationCatalog.interactions.filter(item=>item.section==='shops').length,13,'Only the twelve real shop rooms and electronics counter have Browse goals');
for(const room of retailRooms){
 const item=interactions.get('browse-'+room.id);
 assert(item,room.slug+' has a stable browsing objective');
 assert.deepEqual(item.eras,room.finish?[room.finish]:['brick','photo'],room.slug+' browsing follows its real tenant era');
}
assert.deepEqual(interactions.get('browse-electronics').eras,['brick','photo']);
assert.match(interactions.get('browse-279').label,/Laury’s.*Metropolis/,'The clothing objective names both real era tenants');
assert.deepEqual(explorationCatalog.interactions.filter(item=>item.section==='activities').map(item=>item.id),[
 'read-galleria-history','read-valley-story','read-los-encinos','greet-protector','window-seat','ride-glass-lift','ride-office-lift','climb-gym-rope','car-music',hayvenhurstRevealId
]);
for(const id of hayvenhurstHouseIds){
 const entry=explorationCatalog.areas.find(area=>area.id===id);
 assert.equal(entry.requires,hayvenhurstRevealId,id+' requires deliberate mailbox use');
 assert.match(entry.hint,/mailbox/i,id+' explains how to reveal the house');
}
assert.deepEqual(interactions.get(hayvenhurstRevealId).eras,['brick','photo','modern']);
assert.equal(vehicleProgressId(fleetHomes[33],33),'delorean');
assert.equal(vehicleProgressId(fleetHomes[34],34),'ecto-1');
assert.equal(vehicleProgressId(fleetHomes[0],0),'car-0');
assert.ok(!explorationCatalog.props.some(p=>p.id==='time-machine'),'Vehicles do not count as prop objectives');

// Every registered prop viewpoint is reachable and awards only on its floor,
// in an era where the scene renders that prop, while looking toward it.
for(const prop of props){
 const validEras=prop.finish?[prop.finish]:['brick','photo'];
 for(const era of validEras){
  const {progress,observer}=fresh(),state=stateAt(prop,era);
  assert.equal(heightAt(state.gx,state.gz,state.height,state.height,era==='brick'),state.height,`${prop.id} production floor`);
  assert.equal(filmObstacle(state.gx,state.gz,state.height,era),false,`${prop.id} clear viewpoint`);
  observer.sample({...state,yaw:state.yaw+Math.PI});
  assert.equal(progress.has('props',prop.id),false,`${prop.id} not found while facing away`);
  observer.sample({...state,height:state.height+RISE});
  assert.equal(progress.has('props',prop.id),false,`${prop.id} not found from another floor`);
  observer.sample({...state,era:'modern'});
  observer.sample({...state,era:'wilderness'});
  assert.equal(progress.has('props',prop.id),false,`${prop.id} not present in rebuilt or wilderness scenes`);
  assert.equal(observer.sample(state),true,`${prop.id} discovery changes the journal`);
  assert.equal(progress.has('props',prop.id),true,`${prop.id} registered view discovers prop`);
  assert.equal(observer.sample(state),false,`${prop.id} repeated view is deduplicated`);
 }
 if(prop.finish){
  const {progress,observer}=fresh();
  observer.sample(stateAt(prop,prop.finish==='brick'?'photo':'brick'));
  assert.equal(progress.has('props',prop.id),false,`${prop.id} is era-specific`);
 }
}
{
 const era='brick';
 const {progress,observer}=fresh(),prop=placeForEra(props.find(p=>p.id==='perrys-shift'),era);
 // The surviving original counter has supported floor on the opposite side
 // of a solid. The removed later restaurant has no discoverable film fixture.
 const point=[prop.p[0]+5.1,prop.p[1]-2.65];
 const state=stateAt(prop,era,{gx:point[0],gz:point[1]});
 state.yaw=Math.atan2(prop.target[0]-state.gx,state.gz-prop.target[1]);
 assert.ok(Math.hypot(state.gx-prop.p[0],state.gz-prop.p[1])*SCALE<1.8,'Nearby point is inside discovery radius');
 assert.equal(heightAt(state.gx,state.gz,state.height,0,era==='brick'),state.height,'Other side of divider has a valid floor');
 observer.sample(state);
 assert.equal(progress.has('props',prop.id),false,'A separating solid blocks discovery even at close range');
}

const areaStops=[
 ['classic-atrium','atrium','photo'],['classic-gallery','gallery','photo'],
 ['food-court','food','photo'],['time-out','arcade-floor','photo'],['pacific-four','theatre','photo'],
 ['robinsons','robinsons-counters','photo'],['raised-promenade','promenade','photo'],
 ['animation-studio','animation-studio','photo'],['tower-records-interior','modern-tower-records-interior','modern'],
 ['fountain-plaza','modern-corner','modern'],['glass-promenade','modern-promenade','modern'],
 ['retail-court','modern-rotunda','modern'],['cinema-gallery','modern-upper-gallery','modern'],
 ['garden-court','modern-garden-court','modern'],
 ['pf-changs-horse','modern-pf-changs','modern'],
 ['house-of-billiards','inside-house-of-billiards','photo'],
 ['blockbuster-video','inside-blockbuster-video','photo'],
 ['ventura-sepulveda','intersection','photo'],['galleria-lane','west-parking-drive','photo'],
 ['camarillo-underpass','camarillo-tunnel','brick'],['underground-parking','lower-parking','photo'],
 ['courtyard-marriott','courtyard-marriott','photo'],['tower-lobby','tower-lobby','photo'],
 ['tower-roof','tower-overlook','photo'],['freeway-interchange','interchange-overlook','photo'],
 ['los-angeles-river','los-angeles-river','photo'],
 ['van-nuys-airport','van-nuys-airport','photo'],
 ['sepulveda-dam','sepulveda-dam','photo'],['lake-balboa','lake-balboa','modern'],['wildlife-lake','wildlife-lake','brick'],
 ['castle-park-entrance','castle-park','photo'],['castle-park-golf','castle-golf','photo'],
 ['castle-park-arcade','castle-arcade','photo'],['fire-station-88','fire-station-88','photo'],
 ...[...northRetailStops,...neighborhoodRetailStops,...valleyCollegeStops,...fashionSquareStops].map(stop=>[stop.id,stop.id,'photo'])
];
for(const stop of [...northRetailStops,...neighborhoodRetailStops,...valleyCollegeStops,...fashionSquareStops])for(const era of ['brick','photo','modern']){
 // A ground-level bookmark may start at 0 above a -0.11 m boulevard, as at
 // CVS. Use the declared road geometry to assert the exact supported floor.
 const arrival=byId.get(stop.id)||stop,expected=(arrival.height??0)===0&&onBoulevard(...arrival.p)?-.11:arrival.height??0;
 const {progress,observer}=fresh(),visit=stateAt({...arrival,height:expected},era);
 assert.equal(heightAt(...arrival.p,expected,0,era==='brick',era==='modern'),expected,stop.id+' has a supported exterior arrival');
 observer.sample({...visit,era:'wilderness'});observer.sample({...visit,height:12});
 assert(!progress.has('areas',stop.id),'A high fly-by or wilderness visit does not discover '+stop.id);
 observer.sample(visit);assert(progress.has('areas',stop.id),'The storefront approach discovers '+stop.id+' in '+era);
 assert.equal(observer.sample(visit),false,'Repeat retail visits are deduplicated');
}
for(const era of ['brick','photo','modern']){
 for(const p of [vanNuysAirport.visitorStop.p,vanNuysAirport.airwolfPad,airportPoint(735,-1030)]){
  const {progress,observer}=fresh();observer.sample(stateAt({p,height:0},era));
  assert(progress.has('areas','van-nuys-airport'),'Visiting the airport overview, helipad or entrance must count in '+era);
 }
 for(const [p,height] of [[airportPoint(650,-1030),0],[vanNuysAirport.airwolfPad,15],[[884,-1040],0]]){
  const {progress,observer}=fresh();observer.sample(stateAt({p,height},era));
  assert(!progress.has('areas','van-nuys-airport'),'A neighboring road or high fly-by does not count as an airport visit');
 }
}
// Accurate positions, old area visits, or a renderer flag cannot substitute
// for the journal's actual mailbox interaction requirement.
for(const era of ['brick','photo','modern'])for(const house of [hayvenhurstHouse,hayvenhurstRanch,hayvenhurstEndHouse]){
 const {progress,observer}=fresh(),visit=stateAt(house.discovery,era);
 observer.sample(visit);assert(!progress.has('areas',house.id),'Hidden '+house.id+' cannot be discovered in '+era);
 setHayvenhurstRevealed(true);observer.sample(visit);
 assert(!progress.has('areas',house.id),'Renderer state alone cannot discover '+house.id);
 assert.equal(progress.snapshot().counts.interactions.found,0,'Passive visits never open the mailbox');
 revealForPhysicalCheck(progress);observer.sample(visit);
 assert(progress.has('areas',house.id),'Mailbox use makes '+house.id+' physically discoverable');
}
const {progress:areaProgress,observer:areaObserver}=fresh();
revealForPhysicalCheck(areaProgress);
areaObserver.sample(stateAt(sepulvedaApartments.discovery,'photo'));
areaObserver.sample(stateAt(hayvenhurstHouse.discovery,'photo'));
areaObserver.sample(stateAt(easternHouse.discovery,'photo'));
areaObserver.sample(stateAt(newcastleTowers.discovery,'photo'));
areaObserver.sample(stateAt(courtyardApartments.discovery,'photo'));
// Recent homes and the video storefront retain their existing identities;
// five already-built destinations now join the same physical visit catalog.
const expandedAreas=[
 [hayvenhurstRanch.id,hayvenhurstRanch.discovery],
 [hayvenhurstEndHouse.id,hayvenhurstEndHouse.discovery],
 [twentyVideo.id,twentyVideo.visitorStop],
 ['ventura-bank-interior',montanaBank.interiorStop],
 ['la-reina-theatre',laReinaPlan.visitorStop],
 ...executiveParkingStops.map(stop=>[stop.id,stop]),
 ['imperial-rooftop',imperialRooftopStop]
];
for(const [id,stop] of expandedAreas){
 if(hayvenhurstHouseIds.includes(id))setHayvenhurstRevealed(true);
 areaObserver.sample(stateAt(stop,'photo'));
 for(const era of ['brick','photo','modern']){
  const {progress,observer}=fresh(),visit=stateAt(stop,era);
  if(hayvenhurstHouseIds.includes(id))revealForPhysicalCheck(progress);
  assert.equal(heightAt(visit.gx,visit.gz,visit.height,0,era==='brick',era==='modern'),visit.height,id+' has actual walking support in '+era);
  observer.sample({...visit,era:'wilderness'});observer.sample({...visit,height:visit.height+12});
  assert(!progress.has('areas',id),id+' cannot be discovered in wilderness or from a high fly-by');
  assert(observer.sample(visit),id+' production approach awards its visit in '+era);
  assert(progress.has('areas',id),id+' is recorded at its real plan anchor');
  assert.equal(observer.sample(visit),false,id+' repeated visits are deduplicated');
 }
}
for(const era of ['brick','photo','modern']){
 const {progress,observer}=fresh(),outside={p:montanaBank.point(-26.15,15.9),height:0};
 assert.equal(montanaBankInside(...outside.p,0),false,'The bank doorway approach remains outside the lobby');
 assert.equal(heightAt(...outside.p,0,0,era==='brick',era==='modern'),0,'The exterior bank probe is a real walking point');
 assert(Math.hypot(outside.p[0]-montanaBank.interiorStop.p[0],outside.p[1]-montanaBank.interiorStop.p[1])*SCALE<6,'The bank exterior is within the discovery radius');
 observer.sample(stateAt(outside,era));
 assert(!progress.has('areas','ventura-bank-interior'),'Looking through the open bank doorway is not an interior visit');
 for(const [id,stop] of [['executive-parking-roof',executiveParkingStops[1]],['imperial-rooftop',imperialRooftopStop]]){
  observer.sample(stateAt(stop,era,{height:0}));
  observer.sample(stateAt(stop,era,{height:stop.height-2.91}));
  assert(!progress.has('areas',id),id+' cannot be found through a roof or from a lower parking deck');
 }
 const rooftopEdge={p:[447,89],height:imperialRooftop.height};
 assert(Math.hypot(rooftopEdge.p[0]-imperialRooftopStop.p[0],rooftopEdge.p[1]-imperialRooftopStop.p[1])*SCALE<15,'The unsupported Imperial edge probe is inside its radius');
 observer.sample(stateAt(rooftopEdge,era));
 assert(!progress.has('areas','imperial-rooftop'),'Flying beside the Imperial roof at deck height is not a rooftop visit');
 for(const house of [hayvenhurstRanch,hayvenhurstEndHouse]){
  revealForPhysicalCheck(progress);
  observer.sample(stateAt(house.visitorStop,era));
  assert(!progress.has('areas',house.id),house.id+' still requires its actual approach rather than the distant street bookmark');
 }
}
for(const era of ['brick','photo','modern']){
 const {progress,observer}=fresh(),visit=stateAt(courtyardApartments.discovery,era);
 assert.equal(heightAt(visit.gx,visit.gz,visit.height,0,era==='brick',era==='modern'),visit.height,'Courtyard apartment discovery has real walking support');
 observer.sample({...visit,era:'wilderness'});observer.sample({...visit,height:12});observer.sample(stateAt(courtyardApartments.visitorStop,era));
 assert(!progress.has('areas',courtyardApartments.id),'The distant frontage view, flight and wilderness do not award a courtyard apartment visit');
 observer.sample(visit);assert(progress.has('areas',courtyardApartments.id),'The shared entrance records the courtyard apartments');
 const stop=courtyardApartments.courtyardStop;
 assert.equal(heightAt(...stop.p,stop.height,0,era==='brick',era==='modern'),stop.height,'Apartment courtyard bookmark rests on its visible floor');
}
for(const era of ['brick','photo','modern']){
 const {progress,observer}=fresh(),visit=stateAt(newcastleTowers.discovery,era);
 assert.equal(heightAt(visit.gx,visit.gz,visit.height,0,era==='brick',era==='modern'),.02,'Newcastle discovery rests on its real shared courtyard path');
 observer.sample({...visit,era:'wilderness'});observer.sample({...visit,height:12});observer.sample(stateAt(newcastleTowers.visitorStop,era));
 assert(!progress.has('areas',newcastleTowers.id),'The distant frontage view, flight and wilderness do not award a court visit');
 observer.sample(visit);assert(progress.has('areas',newcastleTowers.id),'The shared entrance court records Newcastle Towers');
 assert.equal(heightAt(...newcastleTowers.courtyardStop.p,3.2,0,era==='brick',era==='modern'),3.2,'Courtyard bookmark is on a real upper gallery');
}

for(const era of ['brick','photo','modern']){
 const {progress,observer}=fresh(),visit=stateAt(easternHouse.discovery,era);
 assert.equal(heightAt(visit.gx,visit.gz,visit.height,0,era==='brick',era==='modern'),.18,'Eastern house discovery rests on its real entrance terrace');
 observer.sample({...visit,era:'wilderness'});observer.sample({...visit,height:12});
 observer.sample(stateAt(easternHouse.visitorStop,era));
 assert(!progress.has('areas',easternHouse.id),'The far street view, flight and wilderness do not award a house visit');
 observer.sample(visit);assert(progress.has('areas',easternHouse.id),'The west entry terrace records the eastern house');
}
for(const era of ['brick','photo','modern']){
 const {progress,observer}=fresh(),visit=stateAt(hayvenhurstHouse.discovery,era);
 revealForPhysicalCheck(progress);
 assert.equal(heightAt(visit.gx,visit.gz,visit.height,0,era==='brick',era==='modern'),.6,'The house discovery is on its real stair landing');
 observer.sample({...visit,era:'wilderness'});observer.sample({...visit,height:12});
 observer.sample(stateAt(hayvenhurstHouse.visitorStop,era));
 assert(!progress.has('areas',hayvenhurstHouse.id),'The across-street view, high flight and wilderness do not count as visiting the house');
 observer.sample(visit);assert(progress.has('areas',hayvenhurstHouse.id),'The actual stone approach records discovery');
}
for(const era of ['brick','photo','modern']){
 const {progress,observer}=fresh(),visit=stateAt(sepulvedaApartments.discovery,era);
 assert.equal(heightAt(visit.gx,visit.gz,0,0,era==='brick',era==='modern'),0,'The apartment garden has a reachable discovery path');
 observer.sample({...visit,era:'wilderness'});observer.sample({...visit,height:12});
 observer.sample(stateAt(sepulvedaApartments.visitorStop,era));
 assert(!progress.has('areas',sepulvedaApartments.id),'The distant viewpoint, high flight and wilderness do not count as entering the apartment garden');
 observer.sample(visit);assert(progress.has('areas',sepulvedaApartments.id),'The actual apartment approach records discovery');
}
areaObserver.sample(stateAt({p:mulberryPizza.walkRoute[1],height:0},'photo'));
areaObserver.sample(stateAt({p:genestaPark.discoveryPoint,height:0},'photo'));
for(const era of ['brick','photo','modern']){
 const {progress,observer}=fresh(),visit=stateAt({p:genestaPark.discoveryPoint,height:0},era);
 assert.equal(heightAt(visit.gx,visit.gz,0,0,era==='brick',era==='modern'),0,'Genesta Park has a reachable discovery path');
 observer.sample({...visit,era:'wilderness'});observer.sample({...visit,height:8});
 observer.sample(stateAt({p:genestaParkPoint(15.8,-4),height:0},era));
 assert(!progress.has('areas','genesta-park'),'High flight, Ventura frontage and wilderness do not count as entering Genesta Park');
 observer.sample(visit);
 assert(progress.has('areas','genesta-park'),'Entering Genesta Park records the new area in '+era);
 assert.equal(observer.sample(visit),false,'Repeat park visits are deduplicated');
}
for(const era of ['brick','photo','modern']){
 const {progress,observer}=fresh();
 observer.sample(stateAt(houseOfBilliards.interiorStop,era));
 assert(progress.has('areas','house-of-billiards'),'Walking into the pool hall records its discovery in '+era);
 observer.sample(stateAt(blockbusterVideo.interiorStop,era));
 assert(progress.has('areas','blockbuster-video'),'Walking into the video store records its discovery in '+era);
 for(const p of [mulberryPizza.walkRoute[1],mulberryPizza.entrance]){
  observer.sample(stateAt({p,height:0},era));
  assert(progress.has('areas','mulberry-pizza'),'The pizza patio records discovery without crossing into traffic in '+era);
 }
}
for(const [id,placeId,era] of areaStops){
 areaObserver.sample(stateAt(byId.get(placeId),era));
 assert.equal(areaProgress.has('areas',id),true,`${id} reachable at a production route anchor`);
}
for(const era of ['brick','photo']){
 const {progress,observer}=fresh(),source=byId.get('arcade-floor');
 const other=placeForEra(source,era==='brick'?'photo':'brick');
 observer.sample(stateAt({p:other.p,level:2},era));
 assert(!progress.has('areas','time-out'),'The inactive arcade location cannot award Time-Out discovery');
 observer.sample(stateAt(source,era));
 assert(progress.has('areas','time-out'),'Time-Out discovery follows its physical '+era+' room');
}
const garageCenter=[(northGarageBounds[0]+northGarageBounds[2])/2,-114];
for(const [id,place,era] of [
 [gelsonsMarket.id,{p:gelsonsMarket.interiorCenter,height:0},'photo'],
 [airportHouse.id,airportHouse.discovery,'photo'],
 [losEncinosPark.id,{p:losEncinosPark.discoveryPoint,height:0},'photo'],
 ['mall-roof',roofServiceLanding,'photo'],
 ['north-garage',{p:garageCenter,height:0},'photo'],
 ['north-garage-roof',{p:garageCenter,height:northRoofLaunch.roof},'photo'],
 ['ventura-trail',trailArrival,'wilderness'],['oak-grove',{p:[120,490],height:0},'wilderness']
]){
 areaObserver.sample(stateAt(place,era));
 assert.equal(areaProgress.has('areas',id),true,`${id} has reachable physical support`);
}
assert.equal(areaProgress.snapshot().counts.areas.found,explorationCatalog.areas.length,'All area targets are attainable');
assert.equal(areaProgress.snapshot().counts.eras.found,0,'Era visits are recorded explicitly by the controller');
assert.equal(areaProgress.snapshot().counts.portals.found,0,'Portal credit requires an actual crossing');
assert.deepEqual(areaProgress.snapshot().discovered.interactions,[hayvenhurstRevealId],'Visits add no actions beyond the explicit mailbox precondition');
for(const era of ['brick','photo','modern']){
 const {observer,progress}=fresh(),interior={p:gelsonsMarket.interiorCenter,height:0};
 observer.sample(stateAt(gelsonsMarket.visitorStop,era));
 observer.sample(stateAt(interior,'wilderness'));
 assert(!progress.has('areas',gelsonsMarket.id),'Street views and the natural landscape do not count as a store visit');
 observer.sample(stateAt(interior,era));
 assert(progress.has('areas',gelsonsMarket.id),era+' supermarket visit');
 assert(!observer.sample(stateAt(interior,'photo')),'Gelson’s counts once across eras');
}
// Castle Park contributes three places, shared across all built eras. Its two
// existing playable games retain their original single Easter-egg identities.
const castleAreas=[
 ['castle-park-entrance',castleParkStop],
 ['castle-park-golf',castleParkStops.find(stop=>stop.id==='castle-golf')],
 ['castle-park-arcade',castleArcadeStop]
];
for(const era of ['brick','photo','modern']){
 const {progress,observer}=fresh();
 for(const [id,stop] of castleAreas){
  const state=stateAt(stop,era);
  assert.equal(heightAt(state.gx,state.gz,state.height,state.height,era==='brick',era==='modern'),state.height,id+' has actual ground support in '+era);
  assert.equal(observer.sample(state),true,id+' arrival updates progress in '+era);
  assert(progress.has('areas',id),id+' is awarded in '+era);
  const before=progress.snapshot();
  assert.equal(observer.sample(state),false,id+' repeat is idempotent');
  assert.deepEqual(progress.snapshot().discovered,before.discovered,id+' repeat changes no discovery');
 }
 assert.equal(progress.snapshot().counts.areas.found,3,'The three Castle Park visits are separate places');
 assert.equal(progress.snapshot().counts.eggs.found,0,'Visiting Castle Park does not duplicate playable-game Easter eggs');
 const outside=fresh();
 for(const p of [[327,-690],[327,-700]]){
  assert.equal(insideCastleArcade(...p,0),false,'Exterior point is outside the castle');
  assert(Math.hypot(p[0]-castleArcadeStop.p[0],p[1]-castleArcadeStop.p[1])*SCALE<8,'Exterior probe is inside the arcade discovery radius');
  assert.equal(heightAt(...p,0,0,era==='brick',era==='modern'),0,'Exterior approach is a supported place');
  outside.observer.sample(stateAt({p,height:0},era));
  assert.equal(outside.progress.has('areas','castle-park-arcade'),false,'Looking through a doorway or standing outside a wall cannot award interior credit');
 }
}
{
 const {progress,observer}=fresh();
 for(const [id,stop] of castleAreas){
  observer.sample(stateAt(stop,'wilderness'));
  observer.sample(stateAt(stop,'photo',{height:RISE}));
  assert.equal(progress.has('areas',id),false,id+' is absent in the 1880s and cannot be collected from above');
 }
 assert.equal(progress.snapshot().counts.areas.found,0,'No Castle Park areas exist in wilderness');
}
{
 const {progress,observer}=fresh();
 observer.sample(stateAt(roofServiceLanding,'photo',{height:2*RISE}));
 assert.equal(progress.has('areas','mall-roof'),false,'Roof cannot be found through its slab');
 observer.sample(stateAt(byId.get('modern-upper-gallery'),'modern',{height:1.2}));
 assert.equal(progress.has('areas','cinema-gallery'),false,'Upper rotunda cannot be found from lower floor');
 observer.sample(stateAt(byId.get('tower-overlook'),'photo',{height:0}));
 assert.equal(progress.has('areas','tower-roof'),false,'Tower roof cannot be found from street level');
 observer.sample(stateAt(byId.get('gallery'),'modern'));
 assert.equal(progress.has('areas','classic-gallery'),false,'Classic upper floor does not exist in modern scene');
 observer.sample(stateAt(byId.get('atrium'),'wilderness'));
 assert.equal(progress.has('areas','classic-atrium'),false,'Wilderness has no mall objective');
}

// Test every specialty vehicle at its current position, then physically move
// Ecto-1 and prove its old parking space no longer awards a discovery.
const cars=fleetHomes.map(home=>({...createDriveState(home),available:true}));
for(const {id} of explorationCatalog.specials){
 const index=fleetHomes.findIndex((home,i)=>vehicleProgressId(home,i)===id),car=cars[index];
 const {progress,observer}=fresh();
 const state={era:'photo',gx:car.x,gz:car.z,height:car.y,yaw:0,cars};
 observer.sample({...state,height:car.y+2.91});
 assert.equal(progress.has('specialFound',id),false,`${id} not found through a parking slab`);
 observer.sample({...state,era:'wilderness'});
 assert.equal(progress.has('specialFound',id),false,`${id} is hidden in the wilderness era`);
 if(!progress.isVehicleUnlocked(id)){
  observer.sample(state);assert.equal(progress.has('specialFound',id),false,`${id} cannot be found before its milestone`);
  assert.equal(observer.recordDriving(index,100),false,`${id} cannot earn driving credit while locked`);
  unlockFleet(progress);
 }
 observer.sample(state);
 assert.equal(progress.has('specialFound',id),true,`${id} actual car position is discoverable`);
 assert.equal(progress.has('cars',id),false,`${id} seeing a car does not count as driving`);
}
{
 const {progress,observer}=fresh(),moved=cars.map(car=>({...car})),home=fleetHomes[34];
 unlockFleet(progress);
 Object.assign(moved[34],{x:568,z:631,y:0});
 observer.sample({era:'photo',gx:home.p[0],gz:home.p[1],height:0,yaw:0,cars:moved});
 assert.equal(progress.has('specialFound','ecto-1'),false,'Old car coordinates do not award a moved car');
 observer.sample({era:'photo',gx:568,gz:631,height:0,yaw:0,cars:moved});
 assert.equal(progress.has('specialFound','ecto-1'),true,'Discovery follows actual moved car');
}
{
 const {progress,observer}=fresh();
 assert.equal(observer.recordDriving(0,1.25),false);
 assert.equal(observer.recordDriving(1,.8),false,'Distance belongs to each individual vehicle');
 assert.equal(observer.recordDriving(0,.74),false);
 assert.equal(progress.has('cars','car-0'),false,'Less than two metres is insufficient');
 assert.equal(observer.recordDriving(0,.01),true);
 assert.equal(progress.has('cars','car-0'),true);
 assert.equal(observer.recordDriving(0,10),false,'Further travel cannot increase a vehicle count');
 assert.equal(observer.recordDriving(34,2),false,'A locked reward cannot be driven for progress');
 unlockFleet(progress);
 assert.equal(observer.recordDriving(34,2),true);
 assert.equal(progress.has('cars','ecto-1'),true);
 assert.equal(progress.has('specialDriven','ecto-1'),true);
 assert.equal(progress.has('specialFound','ecto-1'),true,'Driving implies the specialty vehicle was found');
 for(const args of [[-1,2],[fleetHomes.length,2],[.5,2],[0,-5],[0,NaN],[0,Infinity]])assert.equal(observer.recordDriving(...args),false);
 for(let i=0;i<fleetHomes.length;i++)observer.recordDriving(i,2);
 assert.equal(progress.snapshot().counts.cars.found,fleetHomes.length);
 assert.equal(progress.snapshot().counts.specialDriven.found,explorationCatalog.specials.length);
}
{
 const {progress,observer}=fresh(),center=(freewayDeck.west+freewayDeck.east)/2;
 const p=westPoint([center,(footPassage.north+footPassage.south)/2]);
 const target=westPoint([center+1,footPassage.north+.2]),state=stateAt({p,target,height:.025},'brick');
 observer.sample({...state,era:'photo'});
 observer.sample({...state,height:freewayDeck.height});
 assert.equal(progress.has('eggs','tunnel-keepsakes'),false,'Tunnel keepsakes need original era and tunnel floor');
 observer.sample(state);
 assert.equal(progress.has('eggs','tunnel-keepsakes'),true,'Actual tunnel plaque viewpoint finds keepsakes');
 assert.equal(progress.snapshot().counts.eggs.found,1,'Other bonus discoveries require controller events');
}
// The retained studio survives all developed eras. Discoveries still require
// entry, the correct floor and a view of the prop; natural ground has no studio.
for(const egg of Object.values(animationStudioDiscoveries)){
 for(const era of egg.eras){
  const {progress,observer}=fresh(),state=stateAt(egg,era);
  observer.sample({...state,yaw:state.yaw+Math.PI});
  observer.sample({...state,height:state.height+RISE});
  observer.sample({...state,era:'wilderness'});
  assert.equal(progress.has('eggs',egg.id),false,egg.id+' stays undiscovered from another floor, era or direction');
  observer.sample(state);
  assert.equal(progress.has('eggs',egg.id),true,egg.id+' can be found at its actual prop viewpoint');
  assert.equal(observer.sample(state),false,egg.id+' repeated look is deduplicated');
 }
 if(!egg.eras.includes('brick')){
  const {progress,observer}=fresh();observer.sample(stateAt(egg,'brick'));
  assert.equal(progress.has('eggs',egg.id),false,'1992 Batman artwork cannot be discovered in the 1980s');
 }
}
{
 const {progress,observer}=fresh();
 observer.sample({era:'photo',gx:391.5,gz:500,height:0,yaw:0});
 observer.sample({era:'modern',gx:402.36,gz:455,height:1.2,yaw:0});
 assert.equal(progress.has('areas','animation-studio'),false,'Studio needs an actual visit inside');
 assert.equal(progress.has('areas','tower-records-interior'),false,'Tower browsing needs an actual visit inside');
}
// The moved glove is a separate rooftop find. The old gallery visit remains
// valid, but it cannot discover the glove or leak through the studio below.
for(const era of ['brick','photo','modern']){
 const {progress,observer}=fresh(),egg=imperialRooftop.discovery,state=stateAt(imperialGloveStop,era);
 observer.sample(stateAt(hayvenhurstEstate.discovery,era));
 assert(progress.has('eggs',hayvenhurstEstate.discovery.id),'The estate collection keeps its existing discovery');
 observer.sample({...state,height:0});
 observer.sample({...state,height:state.height+2});
 observer.sample({...state,yaw:state.yaw+Math.PI});
 observer.sample({...state,era:'wilderness'});
 observer.sample(stateAt({p:imperialRooftop.pad.center,target:egg.target,height:egg.height},era));
 observer.sample(stateAt({p:imperialRooftop.glove.p,target:egg.p,height:egg.height},era));
 assert(!progress.has('eggs',egg.id),'Gallery, street, flight, pad, display solid and wrong direction cannot reveal the glove');
 assert.equal(heightAt(state.gx,state.gz,state.height,0,era==='brick',era==='modern'),egg.height,'The inspection spot is physically reachable');
 observer.sample(state);
 assert(progress.has('eggs',egg.id),'Looking at the glove from its rooftop approach records the Easter egg');
 const found=progress.snapshot().counts.eggs.found;
 observer.sample(state);
 assert.equal(progress.snapshot().counts.eggs.found,found,'Repeated rooftop visits do not duplicate the glove');
 assert.equal(progress.has('areas','animation-studio'),false,'The rooftop cannot count as a studio interior visit');
}
{
 const {progress,observer}=fresh();
 for(const state of [null,{}, {era:'invalid',gx:0,gz:0,height:0},{era:'photo',gx:NaN,gz:0,height:0}])assert.equal(observer.sample(state),false);
 assert.equal(progress.snapshot().percent,0,'Malformed samples cannot award progress');
}
console.log('Exploration observer checks passed: 70 reachable areas in seven regions, all three southern Hayvenhurst houses gated by mailbox use, 20 / 20 Video, bank lobby, La Reina frontage, Executive parking and roof, Imperial helipad, airport house and Los Encinos; 23 era-aware interaction objectives, 51 Easter eggs, retained floor/facing/solid/wilderness gates, 16 movie props, milestone-gated specialty vehicles and two-metre driving.');
