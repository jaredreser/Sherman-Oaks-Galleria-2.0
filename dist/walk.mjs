import {compact,launchGuard} from './mobile-graphics.mjs';
import {movieStops,movieById,publicPhones,filmObstacle} from './movie-locations.mjs';
import {protectorStop,nearProtector} from './protector-display.mjs';
import {cameraNear,cameraFar} from './render-depth.mjs';
import {createGraphicsSettings,graphicsPixelRatio} from './graphics-settings.mjs';
import {applyGraphicsProfile} from './graphics-renderer.mjs';
import {createGraphicsViewport,createGraphicsLifecycle} from './graphics-lifecycle.mjs';
import {installGameplayTouchGuards,createLookGesture,lookDelta} from './touch-controls.mjs';
import {createTouchLookSettings} from './touch-look-settings.mjs';
import {roofPlan,roofAccess,roofSkylight,roofServiceLanding,isOnMallRoof,atRoofKeepsake} from './roof-walk.mjs';
import {createRoofMixtapePlayer} from './roof-mixtape-player.mjs';
import {createCarMixtape} from './car-mixtape.mjs';
import {boothSeat,atWindowBooth} from './window-booth.mjs';
import {camarilloExit,freewayDeck,footPassage,freewayRamps,rampSection,westShift,westStrip,serviceStreet,freewayPassageCeiling} from './freeway-plan.mjs';
import {regionalBounds,regionalRoads,regionalRoadNameAt,riverBankNorth,riverBankSouth,riverPoints,waterHalfWidth} from './regional-roads-plan.mjs';
import {basinLawnPlots,basinLakes,basinCreek,basinRoads,basinTrails,basinDam,basinDamCeiling,basinStops,basinLocationAt,futureAirportParcel} from './sepulveda-basin-plan.mjs';
import {regionalAccessRoads,regionalRiverBridges,regionalAccessStops,regionalAccessRoadAt} from './regional-access-plan.mjs';
import {genestaPark,genestaParkContains,genestaParkPoint} from './genesta-park-plan.mjs';
import {encinoOakGroundBlocked} from './encino-oak-plan.mjs';
import {createEncinoOak} from './encino-oak.mjs';
import {venturaOutline,sepulvedaOutline,venturaCenterZ,hayvenhurstRoad,hayvenhurstAsphalt,hayvenhurstNorthAsphalt,onHayvenhurst} from './road-grid.mjs';
import {onParkingDrive,parkingDrive,lowerBounds,lowerOutline,lowerOpening,lowerRestaurant,lowerParking,lowerWalls,boothBlocks,tableCenters} from './lower-plaza-plan.mjs';
import {sepulvedaParking,sepulvedaParkingCut,onSepulvedaParking} from './sepulveda-parking-plan.mjs';
import {christmasCourt,holidayObstacle} from './holiday-court.mjs';
import {modernChristmasCourt,modernNorthernCourt,modernHolidayObstacle} from './modern-holiday-court-plan.mjs';
import {createMallLighting} from './mall-lighting.mjs';
import {createRetrowaveEnvironment} from './retrowave-environment.mjs';
import {createTimeTravelState,requestEraChange,unlockTimeTravel,unlockEraSwitching,refreshTimeTravelAllowance,DELOREAN_MESSAGE,TIME_TRAVEL_LIMIT} from './time-travel.mjs';
import {createWilderness,wildernessHeightAt,wildernessObstacle,wildernessArrival,wildernessCarHome} from './wilderness.mjs';
import {deloreanHome,deloreanStop} from './delorean.mjs';
import * as T from './vendor/three.module.min.js';
import {districtBounds,anchorBounds,plazaBounds,plazaStairs,plazaNorthStairs,plazaLink,districtBuildings,rectOutline,inRect,boulevard} from './district-plan.mjs';
import {laReinaPlan,laReinaPoint,laReinaHeight} from './la-reina-plan.mjs';
import {hayvenhurstCorners,cornersPlaceAt} from './hayvenhurst-corners-plan.mjs';
import {venturaDiningStop} from './ventura-dining-plan.mjs';
import {encinoIhop} from './encino-ihop-plan.mjs';
import {encinoMcdonalds} from './encino-mcdonalds-plan.mjs';
import {montanaBank,montanaBankInside} from './montana-bank-plan.mjs';
import {executiveParking,executiveParkingStops} from './executive-parking-plan.mjs';
import {neighborhoodBuildings,neighborhoodStop,neighborhoodRetailStores,neighborhoodRetailStops} from './neighborhood-infill-plan.mjs';
import {scatteredHouses} from './scattered-houses-plan.mjs';
import {northRetailSites,northRetailStops,northRetailCeiling} from './north-retail-plan.mjs';
import {twentyVideo,twentyVideoCeiling} from './twenty-video-plan.mjs';
import {losEncinosPark,losEncinosParkContains,losEncinosGroundBlocked,losEncinosCeiling} from './los-encinos-plan.mjs';
import {createLosEncinosPark} from './los-encinos.mjs';
import {nearbyLosEncinosStory} from './los-encinos-reader.mjs';
import {hayvenhurstRanch,ranchCeiling} from './hayvenhurst-ranch-plan.mjs';
import {hayvenhurstEndHouse,endHouseCeiling} from './hayvenhurst-end-house-plan.mjs';
import {hayvenhurstRevealId,hayvenhurstHouseIds,hayvenhurstMailbox,isHayvenhurstRevealed,setHayvenhurstRevealed} from './hayvenhurst-reveal.mjs';
import {valleyCollege,valleyCollegeStops,valleyCollegeContains,valleyCollegeAthleticsContains,valleyCollegeCeiling} from './valley-college-plan.mjs';
import {insideGymnasticsBuilding} from './gymnastics-plan.mjs';
import {createGymRopeClimb} from './gymnastics-rope.mjs';
import {fashionSquare,fashionSquareStops,fashionSquareContains,fashionSquareInside,fashionSquareCeiling} from './fashion-square-plan.mjs';
import {vanNuysAirport,airportStops} from './van-nuys-airport-plan.mjs';
import {airportHouse,airportHouseCeiling} from './airport-house-plan.mjs';
import {collettHouse,collettHouseCeiling} from './collett-house-plan.mjs';
import {barrysCars,barrysCarFootprint,barrysCarBlocked,nearbyBarrysCar} from './barrys-cars-plan.mjs';
import {airwolfStop} from './airwolf-plan.mjs';
import {cartoonVehicleStops} from './cartoon-vehicles-plan.mjs';
import {ventura76} from './ventura-76-plan.mjs';
import {stCyril} from './st-cyril-plan.mjs';
import {mcgeesStorage} from './mcgees-storage-plan.mjs';
import {houseOfBilliards,insideHouseOfBilliards} from './house-of-billiards-plan.mjs';
import {blockbusterVideo,insideBlockbusterVideo} from './blockbuster-video-plan.mjs';
import {mulberryPizza} from './mulberry-pizza-plan.mjs';
import {casaDeCadillac} from './casa-de-cadillac-plan.mjs';
import {gelsonsMarket,gelsonsInside} from './gelsons-market-plan.mjs';
import {encinoCarWash} from './encino-car-wash-plan.mjs';
import {mobilStation} from './mobil-station-plan.mjs';
import {electronicsStop,regionalPlaces,retrowaveHorizon,imperialTowerStop} from './district-plan.mjs';
import {imperialRooftop,imperialRooftopHeight,imperialRooftopStop,imperialGloveStop} from './imperial-rooftop-plan.mjs';
import {wireTradeCounter} from './trade-counter.mjs';
import {stockFor} from './store-stock.mjs';
import {shopFontFamilies} from './shop-signs.mjs';
import {buildMall} from './architecture.mjs';
import {modernPlaces,modernBuildings,modernSiteBounds,modernSurfaces,modernStairs,modernFountain,modernRotunda,modernCourtyards,modernCanopies,modernSourcePoint,modernFloorHeights,modernSiteObstacle} from './modern-galleria-plan.mjs';
import {world,grid,RISE,arcadeForEra,outer,holes,blocksForEra,inside,retailRooms,retailRoomActive,places,placeName,placeForEra,suiteName,heightAt,baseHeightAt,landings,halfLandings,flights,flightPoint,liftDock,floorEscalatorDocks,liftCenter,inCabin,pacificAuditorium} from './plan.mjs';
import {archiveViews,createVisits} from './visits.mjs';
import {createCinemaSlideshow} from './cinema-slideshow.mjs';
import {carContains,carBody,canEnterCar,canRevealCar,createDriveState,advanceCar,nearestParkedCar,carExitPoint,fleetHomes,toggleVehicleFlight,activateCarPower,slideAlongObstacles,vehicleGroundHeight} from './driving.mjs';
import {createVehicleObstacleIndex} from './vehicle-obstacle-index.mjs';
import {vehicleSolidHeight,baseFlightSolidHeight,resetAirwolfMotion} from './delorean-flight.mjs';
import {groundCameraSolidHeight} from './car-camera-clearance.mjs';
import {abilityFor} from './vehicle-powers.mjs';
import {worldDamage} from './world-damage.mjs';
import {vehicleRamp,rampIntersectsFootprint} from './vehicle-ramp-plan.mjs';
import {createRampModel} from './vehicle-ramp.mjs';
import {createMotorcars} from './motorcars.mjs';
import {northGarageBounds,northRoofLaunch} from './north-parking.mjs';
import {northStair} from './north-garage-stairs.mjs';
import {robinsonsStairs} from './robinsons-stairs-plan.mjs';
import {createMallSound} from './mall-sound.mjs';
import {createBikeTrip,createBikeModel} from './bike-trip.mjs';
import {renderHistory} from './history-reader.mjs';
import {renderControlsGuide} from './controls-guide.mjs';
import {renderArcadeLineup,renderCastleArcadeLineup} from './arcade-lineup.mjs';
import {castleArcadeFeatures,castleFeaturedGames,insideCastleArcade,nearbyCastleArcadeFeature} from './castle-arcade-plan.mjs';
import {castlePark,castleParkHoles,castleParkPaths,insideCastlePark} from './castle-park-plan.mjs';
import {fireStationPlan} from './fire-station-plan.mjs';
import {ladderCameraPose} from './fire-truck-camera.mjs';
import {arcadeEraLabel} from './arcade-art.mjs';
import {createCanyonGame} from './canyon-flight.mjs';
import {createFelixPinball} from './felix-pinball.mjs';
import {createWheelWalk} from './wheel-walk.mjs';
import {createTapSpeed} from './tap-speed.mjs';
import {executiveTower,towerEntranceStop,towerLobbyStop,towerRoofStop,executiveTowerHeight,atExecutiveLift} from './executive-tower-plan.mjs';
import {createExecutiveLift} from './valley-executive.mjs';
import {getDirectoryPlaces,directoryMapPlaces} from './curated-directory.mjs';
import {createExplorationProgress} from './exploration-progress.mjs';
import {explorationCatalog,explorationRegions,createExplorationObserver} from './exploration-catalog.mjs';
import {createTributeReader} from './tribute-reader.mjs';
import {createProgressUI} from './progress-ui.mjs';
import {clearGameplayStorage,prepareNewGameHistory,consumeNewGamePreferences} from './new-game.mjs';
import {createVehicleUnlockUI} from './vehicle-unlock-ui.mjs';
import {vehicleUnlockThreshold} from './vehicle-unlocks.mjs';
import {vehicleLocationHint} from './vehicle-location-data.mjs';
import {insideAnimationStudio} from './animation-studio-plan.mjs';
import {insideCornerOffice} from './corner-office-plan.mjs';
import {insideTowerRecords} from './tower-records-plan.mjs';
import {createHudLookup,setHudProperty,setHudAttribute} from './hud-updates.mjs';
import {createCompass} from './compass.mjs';
const root=document.getElementById('galleria-window');
const $=createHudLookup(root);
const compass=createCompass({element:$('compass'),direction:$('compass-direction'),bearing:$('compass-bearing')});
const canvas=$('walk'), keys=new Set(),held=new Set(),panel=$('panel');
const tapSpeeds=createTapSpeed(),buttonHolds=new Map();
const newGamePreferences=consumeNewGamePreferences(window.history);
let restartingGame=false;
const progress=createExplorationProgress({catalog:explorationCatalog});
setHayvenhurstRevealed(progress.has('interactions',hayvenhurstRevealId));
const discoveryObserver=createExplorationObserver(progress);
const progressUI=createProgressUI({button:$('progress-meter'),content:$('progress-content'),catalog:explorationCatalog,regions:explorationRegions,onStartNewGame:startNewGame});
progressUI.render(progress.snapshot());
const tributeReader=createTributeReader($,progress,openPanel,tribute=>{
 if(tribute.id==='los-encinos-history')recordInteraction('read-los-encinos');
 else if(progress.has('eggs',tribute.discovery))recordInteraction('read-valley-story');
});
$('tribute-action').onclick=activateNearbyTribute;
$('hayvenhurst-mailbox-action').onclick=openHayvenhurstMailbox;
let nextTributeSample=0;
function activateNearbyTribute(){
 if(!ready||document.hidden||panel.open)return;
 // A directory jump or an era change can precede the next proximity sample.
 nextTributeSample=0;updateTributePrompt(performance.now());
 if(tributeReader.near())tributeReader.openNearby();
}
function updateTributePrompt(time){
 if(panel.open||!model||!camera||time<nextTributeSample)return;
 nextTributeSample=time+230;
 // Occlusion caches the ray independently from orientation and checks moving
 // scenery too, so a stationary view still notices a passing car or lift.
 const t=nearbyLosEncinosStory(...grid([x,z]),y)||model.tributes.find(camera,timeTravel.era,{x,y,z},scene,driving>=0?motors?.vehicleAt(driving):null);
 if(t?.discovery)recordDiscovery('eggs',t.discovery);
 tributeReader.updatePrompt(t,driving>=0||bike.active());
}
let nextProgressSample=0,nextProgressPaint=0;
function recordDiscovery(group,id){
 if(!ready||restartingGame)return false;
 const changed=progress.discover(group,id);
 if(changed)progressUI.render(progress.snapshot());
 return changed;
}
function recordInteraction(id){
 if(!ready||restartingGame||document.hidden)return false;
 const goal=explorationCatalog.interactions.find(item=>item.id===id);
 if(!goal||!goal.eras.includes(timeTravel.era))return false;
 return recordDiscovery('interactions',id);
}
function atHayvenhurstMailbox(){
 if(!ready||document.hidden||panel.open||inWilderness()||driving>=0||bike.active()||gymRope.active()||towerRide||boothReturn||isHayvenhurstRevealed())return false;
 const [gx,gz]=grid([x,z]);
 if(Math.abs(y-hayvenhurstMailbox.groundHeight)>.32||Math.hypot(gx-hayvenhurstMailbox.p[0],gz-hayvenhurstMailbox.p[1])*.31>hayvenhurstMailbox.radiusMetres)return false;
 const support=walkHeight(gx,gz,y);
 return Number.isFinite(support)&&Math.abs(support-y)<.2;
}
function openHayvenhurstMailbox(){
 if(!atHayvenhurstMailbox()||!recordInteraction(hayvenhurstRevealId))return false;
 setHayvenhurstRevealed(true);model.setHayvenhurstRevealed(true);
 releaseMovement();dirty=true;renderer.shadowMap.needsUpdate=true;
 travelNotice('The Hayvenhurst homes are revealed.','Explore the three houses around the end of the street.');
 updateLabels();redrawStill?.();canvas.focus({preventScroll:true});return true;
}
function updateProgress(time){
 if(!ready||restartingGame||document.hidden)return;
 if(!panel.open&&time>=nextProgressSample){
  nextProgressSample=time+500;
  progress.discover('eras',timeTravel.era);
  if(inWilderness())progress.discover('eggs','wilderness');
  if(timeChoice.value==='xmas'&&!inWilderness())progress.discover('eggs','snow-day');
  const [gx,gz]=grid([x,z]);
  discoveryObserver.sample({era:timeTravel.era,gx,gz,height:y,yaw,cars});
 }
 if(time>=nextProgressPaint){nextProgressPaint=time+1000;syncVehicleUnlocks();progressUI.render(progress.snapshot());roofMixtape.update();carMixtape.update()}
}
window.addEventListener('pagehide',()=>{cinemaSlideshow?.pause();progress.flush();worldDamage.flush()});
window.addEventListener('blur',()=>{progress.flush();worldDamage.flush()});
document.addEventListener('visibilitychange',()=>{if(document.hidden){progress.flush();worldDamage.flush()}});
const wheel=createWheelWalk(),sound=createMallSound($('soundtrack'),{initialState:newGamePreferences?.sound});
let timeTravel=createTimeTravelState(),modernReturn=null,noticeTimer=null;
const inWilderness=()=>timeTravel.era==='wilderness';
const in2000s=()=>timeTravel.era==='modern';
const bikeAvailable=()=>timeTravel.era==='photo';
function atCastleArcade(){return !inWilderness()&&insideCastleArcade(...grid([x,z]),y)}
const deloreanSlot=fleetHomes.findIndex(home=>home.profile==='DeLorean');
function travelNotice(message,detail=''){
 clearTimeout(noticeTimer);
 $('time-travel-message').textContent=message;$('time-travel-detail').textContent=detail;
 $('time-travel-notice').hidden=false;
 noticeTimer=setTimeout(()=>{$('time-travel-notice').hidden=true},14000);
}
$('time-travel-dismiss').onclick=()=>{$('time-travel-notice').hidden=true;clearTimeout(noticeTimer);canvas.focus({preventScroll:true})};
function unlockLogoTimeTravel(){
 timeTravel=unlockEraSwitching(timeTravel);
 clearTimeout(noticeTimer);noticeTimer=null;
 $('time-travel-notice').hidden=true;
 $('time-travel-message').textContent='';$('time-travel-detail').textContent='';
 canvas.focus({preventScroll:true});
}
$('galleria-logo').onclick=unlockLogoTimeTravel;
const soundButton=$('sound-switch');
const mobileGuard=compact?launchGuard(()=>window.localStorage):null;
const graphicsSettings=createGraphicsSettings({content:$('graphics-content'),button:$('graphics'),initialProfile:compact?'performance':newGamePreferences?.graphics,onChange:()=>{
 if(!ready)return;
 try{
  const changed=applyGraphicsProfile(renderer,graphicsSettings.profile(),window.devicePixelRatio,{managePixelRatio:false});
  if(graphicsViewport.resizeNow()||changed)dirty=true;
 }catch{pauseGraphics();showGraphicsRecovery({phase:'unavailable'})}
}});
const touchLookSettings=createTouchLookSettings({select:$('touch-look-mode'),status:$('touch-look-status'),defaultMode:'camera',initialMode:newGamePreferences?.touchLook});
installGameplayTouchGuards(root);
function renderSoundSwitch(){
 const on=sound.enabled;
 soundButton.setAttribute('aria-pressed',String(on));
 soundButton.textContent=on?'Sound on':'Sound off';
 soundButton.title=on?'Mute music and arcade sounds':'Play music and arcade sounds';
}
renderSoundSwitch();
soundButton.onclick=()=>{sound.toggle();renderSoundSwitch();canvas.focus({preventScroll:true})};
function startSound(event){
 if(event.target===soundButton||event.repeat||event.ctrlKey||event.metaKey||event.altKey)return;
 sound.start();
}
for(const event of ['click','pointerup','keydown'])root.addEventListener(event,startSound,{capture:true});
const bike=createBikeTrip();
let showBike=null,bikeWorld=null,bikeAction='';
function syncBike(){showBike?.(bike.s)}
function bikePose(){
 const b=bike.s;[x,z]=world([b.x,b.z]);eyeY=y=b.h;yaw=b.yaw;pitch=-.16;
}
function leaveBike(){
 bike.park();syncBike();updateBikePad();releaseMovement();
}
function updateBikePad(){
 const on=bikeAvailable()&&bike.active();
 root.classList.toggle('cycling',on);
 if(driving>=0)return;
 for(const b of touchControls){
  const move=b.dataset.move;
  b.setAttribute('aria-label',on?({forward:'Pedal forward',back:'Back up',left:'Steer left',right:'Steer right',brake:'Brake'})[move]:moveLabels[move][0]);
  if(move==='brake')b.hidden=!on;
 }
}
function bikePrompt(gx,gz){
 if(!bikeAvailable()){bikeAction='';setHudProperty($('bike-controls'),'hidden',true);return}
 const open=finishChoice.value==='brick',active=bike.active();
 bikeAction=ready&&driving<0?bike.action(gx,gz,y):'';
 const sampled=ready&&driving<0&&bike.s.sampled&&bike.nearScent(gx,gz,y);
 const show=active||!!bikeAction||sampled;
 setHudProperty($('bike-controls'),'hidden',!show);
 if(!show)return;
 setHudProperty($('bike-status'),'textContent',sampled?'Robinson’s · Cologne sample collected':bike.status(open));
 const b=$('bike-action');setHudProperty(b,'hidden',!bikeAction);
 if(bikeAction)setHudProperty(b,'textContent',bike.label(bikeAction)+' · Space');
 setHudProperty($('bike-park'),'hidden',!active);
 if(bikeAction||active){carNearby=-1;$('car-controls').hidden=true}
}
function useBike(id){
 if(!ready||!bikeAvailable()||!id||driving>=0)return;
 bike.perform(id);syncBike();updateBikePad();
 if(id==='sample'&&bike.s.sampled)recordDiscovery('eggs','bike-trip');
 if(bike.active())bikePose();
 if(id==='lock'){[x,z]=world([184.5,513]);eyeY=y=0;yaw=Math.atan2(200-184.5,513-499);pitch=.02}
 releaseMovement();wheel.clear();walkFov=69;lensShift=0;projectView();dirty=true;updateLabels();canvas.focus({preventScroll:true});
}
$('bike-action').onclick=()=>useBike(bikeAction);
$('bike-park').onclick=()=>{
 if(!ready)return;
 const b=bike.s;
 for(const side of [-1,1]){
  const xx=b.x+Math.cos(b.yaw)*side*1.9,zz=b.z+Math.sin(b.yaw)*side*1.9;
  const floor=heightAt(xx,zz,y,liftY,finishChoice.value==='brick',in2000s());
  if(floor!==null&&Math.abs(floor-y)<.35&&!otherObstacle(xx,zz,floor)){
   [x,z]=world([xx,zz]);eyeY=y=floor;break;
  }
 }
 leaveBike();dirty=true;updateLabels();canvas.focus({preventScroll:true});
};
const vehicleId=home=>home.id||(home.profile==='DeLorean'?'delorean':null);
const cars=fleetHomes.map(home=>({...createDriveState(home),available:progress.isVehicleUnlocked(vehicleId(home))}));
const vehicleObstacles=createVehicleObstacleIndex(cars);
const pendingVehicleAnnouncements=new Map();
let motors=null,driving=-1,carNearby=-1;
const carMixtape=createCarMixtape({button:$('car-song-next'),counter:$('car-song-index'),status:$('car-song-status'),sound,progress,isDriving:()=>driving>=0,onSoundChange:renderSoundSwitch,onActivate:()=>{recordInteraction('car-music');canvas.focus({preventScroll:true})}});
const gymRope=createGymRopeClimb();
let gymRopePose=null;
let ladderLookYaw=0,ladderLookPitch=-.36;
function nearbyCar(gx,gz){
 if(inWilderness())return canEnterCar(cars[deloreanSlot],gx,gz,y)?deloreanSlot:-1;
 return nearestParkedCar(cars,gx,gz,y);
}
const touchControls=Array.from(root.querySelectorAll('[data-move]'));
const pressed=(...codes)=>codes.some(code=>keys.has(code));
const tapSpeedKeys={KeyW:'forward',ArrowUp:'forward',KeyS:'reverse',ArrowDown:'reverse',
 KeyR:'rise',PageUp:'rise',KeyC:'descend',PageDown:'descend'};
const forwardInput=()=>Number(pressed('KeyW','ArrowUp')||held.has('forward'))-Number(pressed('KeyS','ArrowDown')||held.has('back'));
function walkingPace(direction){
 const tier=direction?tapSpeeds.multiplier(direction>0?'forward':'reverse'):1;
 // Choose the strongest pace control instead of multiplying separate boosts.
 return Math.max(wheel.rate,pressed('ShiftLeft','ShiftRight')?5.2/2.9:0,tier>1?tier:0);
}
function updateMovementPace(){
 const direction=forwardInput();let label;
 // Observe actual releases, even when a quick new press precedes the next frame.
 if(driving>=0&&!pressed('KeyS','ArrowDown')&&!held.has('back'))cars[driving].reverseBrake=false;
 if(driving>=0||bike.active()){
  const flying=driving>=0&&isFlying(cars[driving]);
  const vertical=flying?Number(pressed('KeyR','PageUp')||held.has('rise'))-Number(pressed('KeyC','PageDown')||held.has('descend')):0;
  const scale=Math.max(direction?tapSpeeds.multiplier(direction>0?'forward':'reverse'):1,
   vertical?tapSpeeds.multiplier(vertical>0?'rise':'descend'):1);
  label=(flying?'Flight':driving>=0?'Drive':'Bike')+(scale>1?' '+scale+'×':'');
 }else if(gymRope.active())label='Rope climb';
 else{
  const pace=walkingPace(direction);
  label=pace===1?'On foot':pace===5.2/2.9?'Fast walk':'Walk '+pace+'×';
 }
 if($('walk-pace').textContent!==label)$('walk-pace').textContent=label;
}
function pressMovementKey(code,repeat=false){
 keys.add(code);
 const action=tapSpeedKeys[code];
 if(!repeat&&action&&(!['rise','descend'].includes(action)||driving>=0&&isFlying(cars[driving])))
  tapSpeeds.press(action,code,performance.now());
 updateMovementPace();
}
function holdButton(action,token){
 buttonHolds.set(token,action);held.add(action);
 const speedAction=action==='back'?'reverse':action;
 tapSpeeds.press(speedAction,token,performance.now());updateMovementPace();
}
function releaseButton(token){
 const action=buttonHolds.get(token);if(!action)return;
 buttonHolds.delete(token);tapSpeeds.release(token);
 if(![...buttonHolds.values()].includes(action))held.delete(action);
 updateMovementPace();
}
const moveLabels={forward:['Move forward','Accelerate'],back:['Move back','Brake or reverse'],left:['Step left','Steer left'],right:['Step right','Steer right'],brake:['Brake','Brake']};
function isFlying(car){return !!car?.canFly&&car.flightMode!=='drive'}
function showCar(slot){
 const car=cars[slot];
 // Reapply the saved gate after every recovery, era and return-to-car reset.
 if(!progress.isVehicleUnlocked(vehicleId(fleetHomes[slot])))car.available=false;
 vehicleObstacles.update(slot);
 motors?.setAvailable(slot,car.available!==false);
 motors?.setPlayer(car.x,car.z,car.y,car.yaw,car.pitch,slot,!car.airborne&&!isFlying(car),car.flightBlend||0,car.roll||0);
}
function syncVehicleUnlocks(){
 for(const reward of progress.takeVehicleUnlocks())pendingVehicleAnnouncements.set(reward.id,reward);
 const [gx,gz]=grid([x,z]);
 const walker=driving<0?{x:gx,z:gz,y,height:1.7}:null;
 let changed=false;
 for(let slot=0;slot<cars.length;slot++){
  const car=cars[slot],earned=progress.isVehicleUnlocked(vehicleId(fleetHomes[slot]));
  if(!earned&&car.available!==false){car.available=false;showCar(slot);changed=true}
  else if(earned&&car.available===false&&canRevealCar(car,cars,walker)){
   // An earned reward can wait briefly for its parking space to become clear.
   car.available=true;showCar(slot);changed=true;
  }
 }
 // Announce the landmark clue only after an earned vehicle has a clear space.
 // Occupied parking spaces retain their one-shot notice until the car appears.
 const appeared=[];
 for(const [id,reward] of pendingVehicleAnnouncements){
  if(!progress.isVehicleUnlocked(id)){pendingVehicleAnnouncements.delete(id);continue}
  const slot=fleetHomes.findIndex(home=>vehicleId(home)===id);
  if(slot>=0&&cars[slot].available!==false){appeared.push(reward);pendingVehicleAnnouncements.delete(id)}
 }
 vehicleUnlockUI.enqueue(appeared);
 if(changed){dirty=true;if(renderer)renderer.shadowMap.needsUpdate=true}
}
function updateVehiclePowerControls(){
 const car=driving>=0?cars[driving]:null,power=abilityFor(car);
 const visible=!!power&&power.kind!=='flight';
 setHudProperty($('vehicle-power-controls'),'hidden',!visible);
 if(!visible)return;
 const button=$('vehicle-power-action');
 setHudProperty(button,'hidden',!!power.automatic);
 if(power.kind!=='jump'&&power.kind!=='ramp')setHudProperty(button,'disabled',false);
 if(power.kind!=='race'&&button.getAttribute('aria-pressed')!=null)button.removeAttribute('aria-pressed');
 let text=power.description;
 if(power.kind==='ghost')text='Ghost mode';
 if(power.kind==='smash')text=worldDamage.persistenceError?'Smash · This visit':'Smash mode';
 if(power.kind==='race'){
  setHudProperty(button,'textContent',car.raceMode?'Racing off · F':'Racing on · F');
  setHudAttribute(button,'aria-pressed',String(!!car.raceMode));
  text=car.raceMode?'Racing':'Cruising';
 }
 if(power.kind==='jump'){
  const waiting=(car.powerCooldown||0)>0;
  setHudProperty(button,'textContent',waiting?'Recharging '+Math.ceil(car.powerCooldown)+'s':'Turbo Boost · F');
  setHudProperty(button,'disabled',car.airborne||waiting);
  text=car.airborne?'Airborne':waiting?'Recharging':'Ready';
 }
 if(power.kind==='ramp'){
  setHudProperty(button,'textContent','Build ramp · F');setHudProperty(button,'disabled',car.airborne||Math.abs(car.speed)>.6);
  text=Math.abs(car.speed)>.6?'Stop to build':'Ramp ready';
 }
 setHudProperty($('vehicle-power-status'),'title',power.description);
 setHudProperty($('vehicle-power-status'),'textContent',text);
}
function updateFlightControls(){
 const car=driving>=0?cars[driving]:null,available=!!car?.canFly,flying=available&&isFlying(car);
 setHudProperty($('flight-controls'),'hidden',!available);root.classList.toggle('driving-flight',flying);
 if(available){
  const landing=car.flightMode==='landing',toggle=$('flight-toggle');
  setHudProperty(toggle,'textContent',landing?'Cancel landing · F':flying?'Land · F':'Hover · F');
  setHudAttribute(toggle,'aria-pressed',String(flying));
  setHudProperty($('flight-rise'),'hidden',!flying);setHudProperty($('flight-lower'),'hidden',!flying);
  const message=flying?(car.flightStatus||'Hovering'):'Ready to hover';
  setHudProperty($('flight-status'),'title',flying?'R / C change height. F lands over clear ground.':'Lift off outdoors with clear space above.');
  setHudProperty($('flight-status'),'textContent',message);
 }
 updateVehiclePowerControls();
 if(driving<0)return;
 const touch=window.matchMedia?.('(pointer: coarse)').matches;
 const power=abilityFor(car),action=power&&!power.automatic&&power.kind!=='flight'?(touch?' · Use the power button':' · F '+(power.kind==='race'?'racing':power.kind==='jump'?'jump':'build ramp')):'';
 const hint=car.damBoostActive?'Dam boost · Automatic jump over the 405':car.driftActive?'Drifting · Ease off or brake to regain grip':flying?(touch?'Arrows to fly · Rise / Lower · Brake · Land':'W/S fly · A/D turn · R/C height · B brakes · F lands'):
  car.camera?.type==='ladder'?(touch?'Arrows to drive · Drag to look · Down brakes':'W/↑ drive · S/↓ brake · Drag to look'):
  touch?'Arrows to drive · Down / Brake to stop'+action:available?'W/↑ drive · S/↓ brake · F hover':'W/↑ drive · S/↓ brake'+action;
 setHudProperty($('drive-hint'),'textContent',hint);
}
function toggleFlightMode(){
 if(!ready||panel.open||driving<0||!cars[driving].canFly)return;
 const car=cars[driving],result=toggleVehicleFlight(car,vehicleObstacle,in2000s(),inWilderness());
 releaseMovement();showCar(driving);updateFlightControls();dirty=true;updateLabels();
 if(!result.ok)travelNotice(result.message||'Move somewhere with clear space above before hovering.');
 canvas.focus({preventScroll:true});
}
function rampOccupied(ramp){
 const overlaps=(gx,gz,h,body,heading)=>h<=ramp.y+ramp.height+.3&&h+body.height>=ramp.y&&
  rampIntersectsFootprint(ramp,gx,gz,body.halfWidth,body.halfLength,heading,.2);
 if(cars.some(car=>car.available!==false&&overlaps(car.x,car.z,car.y,carBody(car),car.yaw)))return true;
 return driving<0&&overlaps(...grid([x,z]),y,{height:1.7,halfWidth:.32,halfLength:.32},yaw);
}
function rampEnvironment(checkOccupancy=true){
 return {
  bounds:regionalBounds,
  floorAt:(gx,gz)=>baseHeightAt(gx,gz,0,liftY,timeTravel.era==='brick',in2000s()),
  blocked:(gx,gz,bottom,top)=>{
   if(baseFlightSolidHeight(gx,gz,in2000s(),false)>bottom+.22)return true;
   for(const h of [bottom,(bottom+top)/2,top]){
    if(in2000s()?modernSiteObstacle(gx,gz,h,.25)||timeChoice.value==='xmas'&&modernHolidayObstacle(gx,gz,h,.25,0):filmObstacle(gx,gz,h,timeTravel.era)||timeChoice.value==='xmas'&&holidayObstacle(gx,gz,h))return true;
   }
   return false;
  },
  occupied:checkOccupancy?rampOccupied:()=>false
 };
}
function activateCurrentVehiclePower(){
 if(!ready||panel.open||driving<0)return;
 const car=cars[driving],power=abilityFor(car);
 if(!power||power.automatic)return;
 if(car.canFly){toggleFlightMode();return}
 const result=power.kind==='ramp'?vehicleRamp.deploy(car,rampEnvironment()):activateCarPower(car,vehicleObstacle,in2000s(),inWilderness());
 if(power.kind==='ramp'&&result.ok){rampModel?.sync();if(renderer)renderer.shadowMap.needsUpdate=true}
 showCar(driving);updateFlightControls();dirty=true;
 if(!result.ok||power.kind==='ramp')travelNotice(result.message);
 canvas.focus({preventScroll:true});
}
function settleRampForEra(){
 const ramp=vehicleRamp.current;
 if(!ramp||vehicleRamp.validate(ramp,rampEnvironment(false)).ok)return;
 // A rebuilt property can occupy the former open patch. Rehome supported cars
 // before removing the ramp so time travel never leaves them hanging in space.
 for(let i=0;i<cars.length;i++){
  const car=cars[i],body=carBody(car);
  if(car.y<=ramp.y+ramp.height+.3&&rampIntersectsFootprint(ramp,car.x,car.z,body.halfWidth,body.halfLength,car.yaw,.2)){
   Object.assign(car,createDriveState(fleetHomes[i]));showCar(i);
  }
 }
 vehicleRamp.clear({force:true});rampModel?.sync();
 if(driving>=0){const car=cars[driving];[x,z]=world([car.x,car.z]);eyeY=y=car.y}
 else if(rampIntersectsFootprint(ramp,...grid([x,z]),.32,.32,yaw,.2)){eyeY=y=0;settleEraPose()}
}
function driveMode(slot){
 stopGymRope();
 driving=slot;motors?.setDriver(slot);carNearby=-1;const on=slot>=0;
 ladderLookYaw=0;ladderLookPitch=on?cars[slot].camera?.pitch??-.36:-.36;
 root.classList.toggle('driving',on);
 for(const b of touchControls){
  const move=b.dataset.move;b.setAttribute('aria-label',moveLabels[move][Number(on)]);
  if(move==='brake')b.hidden=!on;
 }
 $('drive-hint').hidden=!on;updateFlightControls();
 releaseMovement();
}
function park(wildernessEra=inWilderness()){
 if(driving<0)return;
 const car=cars[driving];
 if(car.airborne||isFlying(car))Object.assign(car,createDriveState(wildernessEra&&driving===deloreanSlot?{...deloreanHome,...wildernessCarHome}:fleetHomes[driving]));
 car.speed=0;car.steer=0;car.roll=0;car.flightBlend=0;car.driftAngle=0;car.driftActive=false;resetAirwolfMotion(car);showCar(driving);driveMode(-1);worldDamage.flush();
}
function nearbyLockedCar(gx,gz){
 return ready&&driving<0&&!inWilderness()&&!bike.active()&&!gymRopeAvailable(gx,gz)?nearbyBarrysCar(gx,gz,y):null;
}
function inspectBarrysCar(){
 if(!nearbyLockedCar(...grid([x,z])))return false;
 travelNotice('unfortunately, for us, this car is off-limits.');
 canvas.focus({preventScroll:true});return true;
}
function updateCarPrompt(gx,gz){
 carNearby=driving<0&&ready&&!gymRopeAvailable(gx,gz)?nearbyCar(gx,gz):-1;
 const on=driving>=0,locked=carNearby<0?nearbyLockedCar(gx,gz):null,visible=on||carNearby>=0||!!locked;
 carMixtape.update();
 setHudProperty($('car-controls'),'hidden',!visible);if(!visible)return;
 if(locked){
  const button=$('car-action');
  setHudProperty(button,'title','This car is locked');
  setHudProperty(button,'textContent','Locked · Space');
  setHudProperty(button,'disabled',false);
  setHudProperty($('car-status'),'textContent','Parked car');
  updateFlightControls();return;
 }
 const car=cars[on?driving:carNearby],button=$('car-action');
 const flying=on&&isFlying(car),stop=on&&(car.airborne||flying||Math.abs(car.speed)>.25);
 const noSpace=on&&!stop&&!carExitPoint(car,finishChoice.value==='brick',otherObstacle,inWilderness(),in2000s(),vehicleObstacle);
 const spec=fleetHomes[on?driving:carNearby];
 const text=on?(flying?'Land to exit':stop?'Stop to exit':noSpace?'Move to exit':'Exit · Space'):(spec.id==='airwolf'?'Pilot ':'Drive ')+spec.profile+' · Space';
 setHudProperty(button,'title',on?'Exit '+spec.name:'Enter '+spec.name);
 setHudProperty(button,'textContent',text);
 setHudProperty(button,'disabled',stop||noSpace);
 const status=on?(car.damBoostActive?'Dam boost · ':car.driftActive?'Drifting · ':flying?(car.flightMode==='landing'?'Landing':car.profile==='Airwolf'&&Math.abs(car.speed)>.8?'Flying':'Hover')+' · '+Math.max(0,Math.round(car.y*3.281))+' ft · ':car.camera?.type==='ladder'?'Ladder view · 80 ft · ':'')+(car.speed<-.25?'R · ':'')+Math.round(Math.abs(car.speed)*2.237)+' mph':spec.name;
 setHudProperty($('car-status'),'textContent',status);
 updateFlightControls();
}
function toggleCar(){
 if(!ready)return;
 if(driving>=0){
  const car=cars[driving],exit=carExitPoint(car,finishChoice.value==='brick',otherObstacle,inWilderness(),in2000s(),vehicleObstacle);
  if(!exit||otherObstacle(...exit.p,exit.height))return;
  [x,z]=world(exit.p);eyeY=y=exit.height;
  // Face outward from the selected safe exit, including opposite-side or end exits.
  yaw=Math.atan2(exit.p[0]-car.x,car.z-exit.p[1]);pitch=-.19;park();
 }else{
  const nearby=nearbyCar(...grid([x,z]));if(nearby<0){inspectBarrysCar();return}
  const car=cars[nearby];driveMode(nearby);[x,z]=world([car.x,car.z]);eyeY=y=car.y;yaw=car.yaw;
  if(nearby===deloreanSlot)recordDiscovery('eggs','pines-sign');
  if(nearby===deloreanSlot&&!timeTravel.unlocked){
   timeTravel=unlockTimeTravel(timeTravel);syncTimeControls();
   travelNotice('Time circuits unlocked.','Travel between eras as often as you like. The new 1880s button opens the natural landscape.');
  }
 }
 walkFov=69;lensShift=0;leavingPhoto=false;projectView();dirty=true;updateLabels();canvas.focus({preventScroll:true});
}
function otherObstacle(gx,gz,h,margin=0,ignoreVehicle=-1){
 if(encinoOakGroundBlocked(gx,gz,h,0,timeTravel.era,margin))return true;
 if(losEncinosGroundBlocked(gx,gz,h,0,margin))return true;
 if(inWilderness())return wildernessObstacle(gx,gz,h,margin)||(driving!==deloreanSlot&&ignoreVehicle!==deloreanSlot&&carContains(cars[deloreanSlot],gx,gz,h,margin));
 if(barrysCarBlocked(gx,gz,h,0,margin))return true;
 // Airport buildings and static aircraft are handled by the shared plan.
 // Older city props are outside this reserved parcel; keep rotor probes cheap.
 const scenery=!inRect(gx,gz,vanNuysAirport.bounds)&&(in2000s()?modernSiteObstacle(gx,gz,h,margin)||timeChoice.value==='xmas'&&modernHolidayObstacle(gx,gz,h,margin,0):(timeChoice.value==='xmas'&&holidayObstacle(gx,gz,h))||filmObstacle(gx,gz,h,finishChoice.value));
 // Physics samples the base, middle and roof separately. Check this sample's
 // height, while heightAt/bodyGround supply the actor's complete headroom test.
 return scenery&&!worldDamage.clears(gx,gz,h,0)||vehicleObstacles.blocked(gx,gz,h,margin,driving,ignoreVehicle);
}
// Vehicle support and flight queries retain structural walls and roofs. Their
// external query adds other cars, while the pedestrian query above also keeps
// small scenery solid for walking and safe exits.
function vehicleObstacle(gx,gz,h,margin=0,ignoreVehicle=-1){
 if(inWilderness())return driving!==deloreanSlot&&ignoreVehicle!==deloreanSlot&&carContains(cars[deloreanSlot],gx,gz,h,margin);
 if(barrysCarBlocked(gx,gz,h,0,margin))return true;
 return vehicleObstacles.blocked(gx,gz,h,margin,driving,ignoreVehicle);
}
$('car-action').onclick=toggleCar;
$('flight-toggle').onclick=toggleFlightMode;
$('vehicle-power-action').onclick=activateCurrentVehiclePower;
function gymRopeAvailable(gx,gz){
 return ready&&!inWilderness()&&driving<0&&!bike.active()&&!boothReturn&&!towerRide&&
  (gymRope.active()||!!gymRope.nearby(gx,gz,y));
}
function updateGymRopeControls(gx,gz){
 const active=gymRope.active(),visible=gymRopeAvailable(gx,gz);
 setHudProperty($('gym-rope-controls'),'hidden',!visible);
 if(root.classList.contains('climbing')!==active){
  root.classList.toggle('climbing',active);
  for(const b of touchControls){
   const move=b.dataset.move;
   b.setAttribute('aria-label',active?({forward:'Climb rope',back:'Descend rope',left:'Look left',right:'Look right',brake:'Brake'})[move]:moveLabels[move][Number(driving>=0)]);
   if(move==='forward'||move==='back')setHudProperty(b,'title',active?(move==='forward'?'Hold to climb. Release to hold your height.':'Hold to descend to the mat.'):'Hold to move. Tap twice or three times and hold for 2× or 3× speed.');
  }
 }
 if(!visible)return;
 const status=active&&gymRopePose?'Rope · '+gymRopePose.height.toFixed(1)+' / '+gymRopePose.maxHeight.toFixed(1)+' m':'Northwest climbing ropes';
 setHudProperty($('gym-rope-status'),'textContent',status);
 const button=$('gym-rope-action'),lowering=active&&gymRopePose?.lowering;
 setHudProperty(button,'textContent',active?(lowering?'Lowering to mat…':'Lower to mat · Space'):'Climb rope · Space');
 setHudProperty(button,'disabled',!!lowering);
}
function stopGymRope(){
 if(!gymRope.active())return false;
 if(gymRopePose){[x,z]=world([gymRopePose.x,gymRopePose.z]);eyeY=y=gymRopePose.y-gymRopePose.height}
 gymRope.cancel();gymRopePose=null;releaseMovement();updateGymRopeControls(...grid([x,z]));dirty=true;
 return true;
}
function useGymRope(){
 const [gx,gz]=grid([x,z]);if(!gymRopeAvailable(gx,gz))return false;
 if(gymRope.active()){
  if(gymRopePose?.lowering)return false;
  gymRope.lower();if(gymRopePose)gymRopePose.lowering=true;
 }else{
  if(!gymRope.start(gx,gz,y))return false;
  gymRopePose=gymRope.update(0,0);[x,z]=world([gymRopePose.x,gymRopePose.z]);eyeY=y=gymRopePose.y;
  yaw=0;pitch=.18;walkFov=69;lensShift=0;leavingPhoto=false;projectView();
 }
 releaseMovement();dirty=true;updateLabels();canvas.focus({preventScroll:true});return true;
}
function advanceGymRope(dt){
 const pose=gymRope.update(dt,forwardInput());if(!pose)return false;
 const changed=y!==pose.y,ascending=pose.y>y;[x,z]=world([pose.x,pose.z]);y=pose.y;gymRopePose=pose.finished?null:pose;
 if(ascending&&!pose.lowering&&!pose.finished&&pose.height>=1)recordInteraction('climb-gym-rope');
 const turn=Number(pressed('KeyD','ArrowRight')||held.has('right'))-Number(pressed('KeyA','ArrowLeft')||held.has('left'));
 const tilt=Number(keys.has('PageUp'))-Number(keys.has('PageDown'));
 if(turn)yaw+=turn*dt*1.55;
 if(tilt)pitch=clampPitch(pitch+tilt*dt*1.25);
 if(pose.finished){releaseMovement();updateGymRopeControls(...grid([x,z]))}
 if(changed||turn||tilt||pose.finished)dirty=true;
 return true;
}
$('gym-rope-action').onclick=useGymRope;
let x=0,z=0,y=0,yaw=0,pitch=0,mapLevel=0,dirty=true,renderer,camera,scene,modernWorld,wilderness,encinoOakModel,applyLighting,retrowaveEnvironment,model,lastArcadeFrame=-1,ready=false,first=true;
let graphicsViewport=null,graphicsLifecycle=null,usingStillViews=false,cinemaSlideshow=null;
const vehicleUnlockUI=createVehicleUnlockUI({root,view:root.querySelector('.view'),
 isBlocked:()=>!ready||graphicsContextLost()||inWilderness()});
window.addEventListener('galleria:billboard-texture',()=>{dirty=true});
window.addEventListener('galleria:vehicle-artwork',()=>{dirty=true});
window.addEventListener('galleria:stock-artwork',()=>{
 dirty=true;
 if(panel.open&&!$('stock-content').hidden&&browsing)showItem($('stock-select').selectedIndex);
});
let rampModel=null,damageRevision=-1,pendingDamageShadow=false,nextDamageShadow=0;
let walkFov=69,lensShift=0,leavingPhoto=false,nearVisit=null;
let towerRide=null,towerLiftY=0,executiveLift=null;
let lastSeatBank=0;
const canyon=createCanyonGame($,bank=>{
 if(model&&(Math.abs(bank-lastSeatBank)>.05||(bank===0&&lastSeatBank!==0))){
  model.bankCanyonSeat(bank);model.bankCastleCanyonSeat?.(bank);lastSeatBank=bank;dirty=true;
 }
});
$('canyon-start').addEventListener('click',()=>{if(panel.open&&(finishChoice.value==='photo'||atCastleArcade())&&!$('canyon-content').hidden)recordDiscovery('eggs','thunder-blade')});
const pinball=createFelixPinball($,()=>{
 if(panel.open&&(finishChoice.value==='brick'||atCastleArcade())&&!$('pinball-content').hidden)recordDiscovery('eggs','felix-pinball');
});
function closeArcadeGames(){canyon.close();pinball.close()}
const visits=createVisits($,(program,film)=>{model?.setCinemaProgram(program,film);dirty=true});
const boulevardParcels=[encinoIhop,encinoMcdonalds,montanaBank,stCyril,ventura76,mcgeesStorage,blockbusterVideo,houseOfBilliards,mulberryPizza,casaDeCadillac,mobilStation];
const retailLandmarks=[...northRetailSites,...neighborhoodRetailStores,twentyVideo];
const hayvenhurstMailboxStop={id:'hayvenhurst-mailbox',name:'Hayvenhurst mailbox',p:[-1033,1349],target:hayvenhurstMailbox.p,
 height:-.11,level:0,pitch:-.06,fov:64,outdoor:true,regional:true,shared:true};
const boulevardViews=[venturaDiningStop,...boulevardParcels.map(site=>site.visitorStop),
 ...places.filter(p=>['intersection','valley-center','valley-office-plaza','valley-executive-tower'].includes(p.id)),
 modernPlaces.find(p=>p.id==='modern-corner'),retrowaveHorizon,imperialTowerStop,imperialRooftopStop,imperialGloveStop,...executiveParkingStops,neighborhoodStop,...northRetailStops,...neighborhoodRetailStops,...valleyCollegeStops,...fashionSquareStops,...airportStops,...basinStops,...regionalAccessStops,genestaPark.visitorStop,airwolfStop,...cartoonVehicleStops,twentyVideo.visitorStop,hayvenhurstRanch.visitorStop,hayvenhurstEndHouse.visitorStop,hayvenhurstMailboxStop,airportHouse.visitorStop];
function projectView(){
 if(!camera)return;
 camera.fov=walkFov;
 // Keep the Ventura landmarks framed in a portrait phone's opening shot. The same
 // transition that releases the bookmark returns to the regular walking lens.
 if(camera.aspect<1.6&&walkFov!==69){
 const stop=viewId===losEncinosPark.id?losEncinosPark.visitorStop:boulevardViews.find(p=>p.id===viewId);
  if(stop){
   const framed=T.MathUtils.radToDeg(2*Math.atan(Math.tan(T.MathUtils.degToRad(stop.fov/2))*1.6/camera.aspect));
   const weight=T.MathUtils.clamp((69-walkFov)/(69-stop.fov),0,1);
   camera.fov=T.MathUtils.lerp(69,framed,weight);
  }
 }
 camera.updateProjectionMatrix();camera.projectionMatrix.elements[9]+=lensShift;
 camera.projectionMatrixInverse.copy(camera.projectionMatrix).invert();
}
let boothReturn=null;
function changeBoothSeat(){
 if(!ready)return;
 if(boothReturn){
  [x,z,yaw,pitch]=boothReturn;boothReturn=null;
 }else{
  if(inWilderness()||in2000s()||driving>=0||bike.active()||towerRide||gymRope.active()||Math.abs(y-RISE)>.05||!atWindowBooth(...grid([x,z])))return;
  boothReturn=[x,z,yaw,pitch];[x,z]=world(boothSeat);
  yaw=1.82;pitch=-.14;
  recordInteraction('window-seat');
 }
 releaseMovement();dirty=true;updateLabels();canvas.focus({preventScroll:true});
}
$('booth-seat').onclick=changeBoothSeat;
$('pop-fries').onclick=()=>{if(boothReturn){model.windowBooth.pop();recordDiscovery('eggs','jumping-fries');dirty=true;canvas.focus({preventScroll:true})}};
const finishChoice=$('finish-choice'),timeChoice=$('time-choice');
const eraButtons=Array.from(root.querySelectorAll('[data-finish]'));
function syncTimeControls(){
 finishChoice.value=timeTravel.era;
 for(const button of eraButtons){
  button.setAttribute('aria-pressed',String(button.dataset.finish===timeTravel.era));
  if(button.dataset.finish==='wilderness')button.hidden=!timeTravel.unlocked;
 }
 const oldEra=finishChoice.querySelector('[value="wilderness"]');oldEra.hidden=!timeTravel.unlocked;oldEra.disabled=!timeTravel.unlocked;
 const xmas=timeChoice.querySelector('[value="xmas"]');xmas.hidden=inWilderness();xmas.disabled=inWilderness();
 root.classList.toggle('wilderness',inWilderness());
 root.classList.toggle('redeveloped',in2000s());
 for(const button of root.querySelectorAll('[data-floor]')){
  const floor=Number(button.dataset.floor);button.hidden=in2000s()&&floor===-3;
  if(floor>=0)button.textContent=in2000s()?['Plaza','Upper walk','Cinema'][floor]:'Level '+(floor+1);
  if(floor===-1)button.textContent=in2000s()?'Parking':'Lower Plaza';
 }
 $('directory').hidden=inWilderness();
 root.dataset.era=timeTravel.era;
}
function walkHeight(gx,gz,previous=y){
 if(in2000s()&&timeChoice.value==='xmas'&&modernHolidayObstacle(gx,gz,previous,.18))return null;
 return inWilderness()?wildernessHeightAt(gx,gz,previous):heightAt(gx,gz,previous,liftY,timeTravel.era==='brick',in2000s());
}
function onTowerRoof(gx,gz,h=y){
 return !inWilderness()&&Math.abs(h-executiveTower.roofHeight)<.34&&executiveTowerHeight(gx,gz,h)===executiveTower.roofHeight;
}
function inTowerLobby(gx,gz,h=y){
 return !inWilderness()&&Math.abs(h)<.34&&executiveTowerHeight(gx,gz,h)===0;
}
function setTowerCabin(height){
 towerLiftY=height;executiveLift?.setHeight(height);dirty=true;
}
function arriveTower(height,bookmark=true){
 towerRide=null;setTowerCabin(height);
 const roof=height===executiveTower.roofHeight;
 const point=roof?executiveTower.roofExitPoint:towerLobbyStop.p;
 const target=roof?towerRoofStop.target:towerEntranceStop.p;
 [x,z]=world(point);eyeY=y=height;
 yaw=Math.atan2(target[0]-point[0],point[1]-target[1]);pitch=roof?towerRoofStop.pitch:.02;
 viewId=roof?towerRoofStop.id:towerLobbyStop.id;walkFov=roof?towerRoofStop.fov:69;lensShift=0;leavingPhoto=false;
 releaseMovement();projectView();updateLabels();if(bookmark)updateBookmark();redrawStill?.();canvas.focus({preventScroll:true});
}
function stopTowerRide(){
 if(!towerRide)return false;
 arriveTower(y>=executiveTower.roofHeight/2?executiveTower.roofHeight:0,false);return true;
}
function useTowerLift(){
 const [gx,gz]=grid([x,z]);
 if(!ready||inWilderness()||towerRide||driving>=0||bike.active()||!atExecutiveLift(gx,gz,y))return false;
 const from=onTowerRoof(gx,gz)?executiveTower.roofHeight:0;
 const to=from===0?executiveTower.roofHeight:0;
 boothReturn=null;releaseMovement();
 towerRide={from,to,elapsed:0};setTowerCabin(from);
 [x,z]=world(executiveTower.liftCenter);eyeY=y=from;
 yaw=Math.atan2(towerEntranceStop.p[0]-executiveTower.liftCenter[0],executiveTower.liftCenter[1]-towerEntranceStop.p[1]);pitch=.03;
 walkFov=69;lensShift=0;leavingPhoto=false;projectView();updateLabels();canvas.focus({preventScroll:true});return true;
}
function advanceTowerRide(dt){
 if(!towerRide||inWilderness())return false;
 towerRide.elapsed=Math.min(executiveTower.rideSeconds,towerRide.elapsed+Math.max(0,dt));
 const u=towerRide.elapsed/executiveTower.rideSeconds,eased=u*u*(3-2*u);
 y=eyeY=towerRide.from+(towerRide.to-towerRide.from)*eased;setTowerCabin(y);
 if(u>=1){
  const distance=Math.abs(towerRide.to-towerRide.from);
  arriveTower(towerRide.to);
  if(distance>=.5)recordInteraction('ride-office-lift');
 }
 return true;
}
function updateTowerControls(gx,gz){
 const show=!inWilderness()&&ready&&driving<0&&!bike.active()&&(!!towerRide||atExecutiveLift(gx,gz,y));
 setHudProperty($('tower-controls'),'hidden',!show);
 if(!show)return;
 if(!towerRide&&Math.abs(towerLiftY-y)>.02)setTowerCabin(y);
 setHudProperty($('tower-action'),'disabled',!!towerRide);
 setHudProperty($('tower-action'),'textContent',towerRide?'Riding…':y>executiveTower.roofHeight/2?'Express to street · Space':'Express to roof · Space');
 setHudProperty($('tower-status'),'textContent',towerRide?(towerRide.to?'Going up':'Going down')+' · Floor '+Math.min(21,Math.max(1,1+Math.round(y/executiveTower.roofHeight*20))):'Valley Executive · Express elevator');
}
function syncViewChoice(){
 const choice=$('street-switch'),[gx,gz]=grid([x,z]);
 const atrium=choice.querySelector('[value="atrium"]'),outside=choice.querySelector('[value="outside"]'),roof=choice.querySelector('[value="roof"]');
 setHudProperty(atrium,'textContent',inWilderness()?'Landscape':in2000s()?'Galleria plaza':'Atrium');
 setHudProperty(outside,'textContent',inWilderness()?'Return to trail':'Outside');
 setHudProperty(roof,'hidden',inWilderness());setHudProperty(roof,'disabled',inWilderness());
 const atImperialRoof=imperialRooftopHeight(gx,gz,y)===imperialRooftop.height;
 setHudProperty(choice,'value',inWilderness()?'atrium':onTowerRoof(gx,gz)||towerRide?.to===executiveTower.roofHeight?'roof':atImperialRoof||isOutside(gx,gz)&&(!in2000s()||!inRect(gx,gz,modernSiteBounds))?'outside':'atrium');
}
function chooseView(value){
 if(inWilderness()){
  if(value==='outside')returnToTrail();
  syncViewChoice();return false;
 }
 const destination=value==='roof'?towerRoofStop:value==='outside'?places.find(p=>p.id==='ventura-view'):in2000s()?modernPlaces[0]:places.find(p=>p.id==='elevator-court');
 return go(destination);
}
function enterWilderness(previousEra){
 if(boothReturn){[x,z,yaw,pitch]=boothReturn;boothReturn=null}
 if(bike.active())leaveBike();
 const previousDriver=driving;park(false);
 // Retain a safe return pose, including the deck height that is about to vanish.
 if(previousDriver>=0){const car=cars[previousDriver];[x,z]=world([car.x,car.z]);eyeY=y=car.y;yaw=car.yaw}
 modernReturn={x,z,y,eyeY,yaw,pitch,viewId,walkFov,lensShift,leavingPhoto,driver:previousDriver,time:timeChoice.value,era:previousEra,delorean:{...cars[deloreanSlot]}};
 modernWorld.visible=false;wilderness.setVisible(true);motors.setWilderness(true);
 changeTime('day');returnToTrail(false);
 if(panel.open)panel.close();
 travelNotice('Welcome to the 1880s.','Your DeLorean is beside the trail. Explore the creek and scattered camps, visit the general store, or take a flight over the valley.');
}
function leaveWilderness(){
 park(true);modernWorld.visible=true;wilderness.setVisible(false);motors.setWilderness(false);
 if(modernReturn){
  const saved=modernReturn;
  if(saved.delorean){Object.assign(cars[deloreanSlot],saved.delorean);showCar(deloreanSlot)}
  ({x,z,y,eyeY,yaw,pitch,viewId,walkFov,lensShift,leavingPhoto}=saved);driveMode(saved.driver);
  modernReturn=null;changeTime(saved.time);
 }
 releaseMovement();projectView();
}
// On the public walkthrough the address doubles as a bookmark for a directory stop.
function updateBookmark(){
 if(window.self!==window.top || !/^https?:$/.test(location.protocol) || !viewId)return;
 const url=new URL(location.href);url.hash=viewId;
 if(inWilderness())url.searchParams.set('finish','1800s');
 else if(finishChoice.value==='brick')url.searchParams.set('finish','1980s');
 else if(in2000s())url.searchParams.set('finish','2000s');
 else url.searchParams.set('finish','1990s');
 if(timeChoice.value==='day')url.searchParams.delete('time');else url.searchParams.set('time',timeChoice.value);
 if(url.href!==location.href)history.replaceState(history.state,'',url);
}
function settleEraPose(){
 const [gx,gz]=grid([x,z]);
 const heights=[y,0,...(in2000s()?modernFloorHeights:[RISE,2*RISE])];
 const safe=(a,b,h)=>{
  const ground=walkHeight(a,b,h);
  if(ground===null||Math.abs(ground-h)>.34||otherObstacle(a,b,ground))return null;
  for(const [dx,dz] of [[.58,0],[-.58,0],[0,.58],[0,-.58]]){
   const side=walkHeight(a+dx,b+dz,ground);
   if(side===null||Math.abs(side-ground)>.34||otherObstacle(a+dx,b+dz,side))return null;
  }
  return ground;
 };
 for(const h of heights){
  const floor=safe(gx,gz,h);
  if(floor!==null){eyeY=y=floor;return}
 }
 for(const radius of [3,6,10,16,24,36,52,76])for(let i=0;i<24;i++){
  const angle=i*Math.PI/12,a=gx+Math.cos(angle)*radius,b=gz+Math.sin(angle)*radius;
  for(const h of heights){
   const floor=safe(a,b,h);
   if(floor===null)continue;
   [x,z]=world([a,b]);eyeY=y=floor;wheel.clear();return;
  }
 }
 const stop=in2000s()?modernPlaces[0]:places.find(p=>p.id==='intersection');
 [x,z]=world(stop.p);eyeY=y=stop.height??stop.level*RISE;
 yaw=Math.atan2(stop.target[0]-stop.p[0],stop.p[1]-stop.target[1]);pitch=stop.pitch;viewId=stop.id;
}
function changeFinish(finish,bookmark=false){
 const wasWilderness=inWilderness(),previous=wasWilderness?modernReturn?.era||'brick':timeTravel.era;
 const transition=requestEraChange(timeTravel,finish,{count:ready});
 if(!transition.allowed){
  syncTimeControls();travelNotice(transition.message);return false;
 }
 const savedPassages=transition.changed?cars.map(car=>worldDamage.floorAt(car.x,car.z,car.y,{height:carBody(car).height})):[];
 const savedWalkingPassage=transition.changed&&driving<0?worldDamage.floorAt(...grid([x,z]),y):undefined;
 if(transition.changed){stopGymRope();releaseMovement();closeArcadeGames();stopTowerRide()}
 // Time travel leaves the bicycle parked in its own decade.
 if(transition.changed&&finish!=='photo'&&bike.active())leaveBike();
 if(transition.changed&&(finish==='modern'||previous==='modern')){
  if(boothReturn){[x,z,yaw,pitch]=boothReturn;boothReturn=null}
  if(bike.active())leaveBike();
  if(driving>=0){const car=cars[driving];car.speed=0;car.steer=0;car.driftAngle=0;car.driftActive=false;resetAirwolfMotion(car)}
 }
 timeTravel=transition.state;
 encinoOakModel?.setEra(timeTravel.era);
 worldDamage.setEra(timeTravel.era);vehicleRamp.setEra(timeTravel.era);
 if(wasWilderness&&!inWilderness())leaveWilderness();
 else if(!wasWilderness&&inWilderness())enterWilderness(previous);
 if(transition.changed&&!inWilderness()){
  settleRampForEra();
  for(let i=0;i<cars.length;i++)if(savedPassages[i]!==undefined){
   const car=cars[i];
   if(car.power!=='ghost'&&vehicleGroundHeight(car.x,car.z,car.y,{modern:in2000s(),bodyHeight:carBody(car).height})===null){
    Object.assign(car,createDriveState(fleetHomes[i]));showCar(i);
    if(i===driving){[x,z]=world([car.x,car.z]);eyeY=y=car.y;yaw=car.yaw}
   }
  }
  if(savedWalkingPassage!==undefined&&driving<0&&walkHeight(...grid([x,z]),y)===null)settleEraPose();
 }
 const photo=finish==='photo';
 if((photo||finish==='modern')&&previous==='brick'){
  bike.closeTunnel();syncBike();
  const exit=camarilloExit(...grid([x,z]),y);
  if(exit){
   [x,z]=world(exit);y=0;eyeY=0;wheel.clear();yaw=exit[0]<freewayDeck.west?Math.PI/2:-Math.PI/2;pitch=.04;viewId='camarillo-tunnel';
  }
 }
 // When an era-specific fixture appears around a walker, move to its viewing side.
 if(driving<0&&!inWilderness()&&!in2000s()&&viewId&&finish!==previous){
  const [gx,gz]=grid([x,z]);
  if(filmObstacle(gx,gz,y,finish)&&!filmObstacle(gx,gz,y,previous)){
   const stop=movieStops.map(p=>placeForEra(p,finish)).filter(p=>p.finish===finish&&Math.abs((p.height??p.level*RISE)-y)<.35)
    .sort((a,b)=>Math.hypot(a.p[0]-gx,a.p[1]-gz)-Math.hypot(b.p[0]-gx,b.p[1]-gz))[0];
   if(stop){[x,z]=world(stop.p);yaw=Math.atan2(stop.target[0]-stop.p[0],stop.p[1]-stop.target[1]);pitch=stop.pitch;viewId=stop.id}
  }
  // A changed tenant can remove the old room or put shelves around a visitor.
  // Step out through that same doorway so the new storefront is easy to see.
  const shop=retailRooms.find(room=>Math.abs(y-room.level*RISE)<.32&&inside(gx,gz,room.poly));
  if(shop&&(!retailRoomActive(shop,finish)||heightAt(gx,gz,y,liftY,finish==='brick')===null)){
   const point=shop.front.point(.5,.85),target=shop.front.point(.5,-1);
   [x,z]=world(point);eyeY=y=shop.level*RISE;viewId=shop.slug;
   yaw=Math.atan2(target[0]-point[0],point[1]-target[1]);pitch=.10;wheel.clear();
  }
 }
 // Time-Out moves as a complete room. A visitor already inside keeps their
 // position and heading relative to its cabinets when changing decades.
 if(transition.changed&&driving<0&&['brick','photo'].includes(previous)&&['brick','photo'].includes(finish)&&Math.abs(y-2*RISE)<.32){
  const [gx,gz]=grid([x,z]),beforeRoom=arcadeForEra(previous),afterRoom=arcadeForEra(finish);
  const source=places.find(p=>p.id===viewId&&['arcade','arcade-floor','arcade-favorites','arcade-fighters','canyon-flight'].includes(p.id));
  const before=source&&placeForEra(source,previous);
  const atBookmark=before&&Math.hypot(gx-before.p[0],gz-before.p[1])<.35;
  const clear=p=>{
   const floor=heightAt(p[0],p[1],2*RISE,liftY,finish==='brick');
   return typeof floor==='number'&&Math.abs(floor-2*RISE)<.01&&!filmObstacle(p[0],p[1],2*RISE,finish);
  };
  let arrival=atBookmark?placeForEra(source,finish):null,point=null;
  if(!arrival&&inside(gx,gz,beforeRoom.block.poly))point=afterRoom.point(beforeRoom.toLocal([gx,gz]));
  if((arrival&&!clear(arrival.p))||(point&&!clear(point))||(!arrival&&!point&&inside(gx,gz,afterRoom.block.poly)&&!clear([gx,gz])))arrival=placeForEra(places.find(p=>p.id==='arcade-floor'),finish);
  if(arrival){
   point=arrival.p;viewId=arrival.id;
   yaw=Math.atan2(arrival.target[0]-point[0],point[1]-arrival.target[1]);
   pitch=arrival.pitch;walkFov=arrival.fov||69;lensShift=arrival.lensShift||0;projectView();
  }else if(point)yaw+=beforeRoom.yaw-afterRoom.yaw;
  if(point){[x,z]=world(point);eyeY=y=2*RISE;wheel.clear()}
 }
 // Counter bookmarks follow the reconstructed restaurant banks. Free walking
 // keeps its position unless a newly appearing wall or fitting occupies it.
 if(transition.changed&&driving<0&&['brick','photo'].includes(previous)&&['brick','photo'].includes(finish)&&Math.abs(y-2*RISE)<.32){
  const [gx,gz]=grid([x,z]);
  if(gx>=125&&gx<=282&&gz>=60&&gz<=240){
   const source=movieById.get(viewId)||places.find(p=>p.id===viewId);
   const before=source&&placeForEra(source,previous),after=source&&placeForEra(source,finish);
   const atBookmark=before&&Math.hypot(gx-before.p[0],gz-before.p[1])<.35;
   const clear=p=>Number.isFinite(heightAt(p[0],p[1],2*RISE,liftY,finish==='brick'))&&!filmObstacle(p[0],p[1],2*RISE,finish);
   // A retired restaurant remains an original-era destination. When the
   // visitor changes decades at its bookmark, continue in the new dining
   // room instead of retaining a name and target for a removed counter.
   let arrival=atBookmark&&after&&(!after.finish||after.finish===finish)&&clear(after.p)?after:null;
   if(atBookmark&&after?.finish&&after.finish!==finish)arrival=placeForEra(places.find(p=>p.id==='food'),finish);
   if(!arrival&&!clear([gx,gz]))arrival=placeForEra(places.find(p=>p.id==='food'),finish);
   if(arrival){
    [x,z]=world(arrival.p);eyeY=y=2*RISE;viewId=arrival.id;
    yaw=Math.atan2(arrival.target[0]-arrival.p[0],arrival.p[1]-arrival.target[1]);
    pitch=arrival.pitch;walkFov=arrival.fov||69;lensShift=arrival.lensShift||0;projectView();wheel.clear();
   }
  }
 }
 if(!inWilderness()&&finish!==previous&&(finish==='modern'||previous==='modern')&&transition.changed){
  for(let i=0;i<cars.length;i++){
   const car=cars[i];
   if(car.airborne||isFlying(car)||vehicleGroundHeight(car.x,car.z,car.y,{modern:in2000s(),bodyHeight:carBody(car).height})===null){
    Object.assign(car,createDriveState(fleetHomes[i]));showCar(i);
   }
  }
  if(driving>=0){const car=cars[driving];[x,z]=world([car.x,car.z]);eyeY=y=car.y;yaw=car.yaw}
  else settleEraPose();
  const sharedView=onTowerRoof(...grid([x,z]))||imperialRooftopHeight(...grid([x,z]),y)===imperialRooftop.height||inTowerLobby(...grid([x,z]))||viewId===towerEntranceStop.id||viewId===retrowaveHorizon.id||cartoonVehicleStops.some(p=>p.id===viewId)||places.some(p=>p.id===viewId&&p.shared);
  if(!sharedView){
   walkFov=69;lensShift=0;leavingPhoto=false;projectView();
   if(in2000s())viewId=modernPlaces.reduce((best,p)=>Math.hypot(...p.p.map((v,i)=>v-grid([x,z])[i]))<Math.hypot(...best.p.map((v,i)=>v-grid([x,z])[i]))?p:best,modernPlaces[0]).id;
   else if(viewId?.startsWith('modern-'))viewId='intersection';
  }
 }
 syncTimeControls();
 motors?.setEra(timeTravel.era);
 if(bikeWorld)bikeWorld.visible=bikeAvailable();
 retrowaveEnvironment?.setEnabled(false);
 if(model){model.setFinish(photo||in2000s());model.setModern(in2000s());model.setChristmas(timeChoice.value==='xmas'&&!inWilderness());model.setSnow(timeChoice.value==='xmas'&&!inWilderness());worldDamage.bindScene(modernWorld);rampModel?.sync();renderer.shadowMap.needsUpdate=true}
 retrowaveEnvironment?.setEnabled(timeChoice.value==='retrowave');
 // Prepare conservative CPU ray bounds while the era is loading. The first
 // turn near a story should not have to build this acceleration metadata.
 if(model?.tributes&&(!ready||transition.changed)){scene.updateMatrixWorld(true);model.tributes.prepare(scene)}
 if(panel.open){panel.close();releaseMovement()}
 visits.setFinish(inWilderness()?'brick':finish);dirty=true;if(redrawStill){updateLabels();redrawStill()}if(bookmark)updateBookmark();
 if(transition.changed&&ready&&!timeTravel.unlocked&&!timeTravel.unlimitedSwitches&&timeTravel.switches===TIME_TRAVEL_LIMIT)travelNotice(DELOREAN_MESSAGE);
 return true;
}
function chooseEra(finish){
 if(finish!=='modern')return changeFinish(finish,true);
 // The rebuilt footprints can surround the old camera position. An explicit
 // 2000s selection always starts outside, facing the Galleria across the corner.
 const arrival=places.find(p=>p.id==='intersection');
 if(!go({...arrival,finish:'modern'},false))return false;
 // A player may have parked a car at this shared viewpoint. Keep the arrival
 // nearby on clear ground, and face the frontage again after any small shift.
 settleEraPose();
 const [gx,gz]=grid([x,z]);
 yaw=Math.atan2(arrival.target[0]-gx,gz-arrival.target[1]);
 releaseMovement();dirty=true;updateLabels();updateBookmark();redrawStill?.();
 return true;
}
for(const button of eraButtons)button.onclick=()=>chooseEra(button.dataset.finish);
finishChoice.onchange=()=>chooseEra(finishChoice.value);
let redrawStill=null,viewId=null;
function changeTime(time,bookmark=false){
 if(inWilderness()&&time==='xmas')time='day';
 const festive=time==='xmas'&&!inWilderness(),court=in2000s()?modernChristmasCourt:christmasCourt;
 timeChoice.value=['day','cloudy','sunset','night','xmas','retrowave'].includes(time)?time:'day';
 // The dropdown already holds its new value. Compare with the applied light;
 // initial loading and automatic wilderness/return lighting do not replenish.
 if(bookmark&&timeChoice.value!==root.dataset.light&&!timeTravel.unlocked){
  timeTravel=refreshTimeTravelAllowance(timeTravel);
  clearTimeout(noticeTimer);$('time-travel-notice').hidden=true;
 }
 // Return the original materials before snow or era finishes recolor them.
 // Enabling again also collects any newly built modern or seasonal geometry.
 retrowaveEnvironment?.setEnabled(false);
 model?.setChristmas(festive);
 model?.setSnow(timeChoice.value==='xmas'&&!inWilderness());
 if(model)worldDamage.bindScene(modernWorld);
 retrowaveEnvironment?.setEnabled(timeChoice.value==='retrowave');
 // A visitor may be standing on the display floor when they first open it.
 if(festive&&viewId&&(in2000s()?modernHolidayObstacle(...grid([x,z]),y,.18):holidayObstacle(...grid([x,z]),y))){
  go(court,false);
 }
 if(!festive&&viewId===christmasCourt.id){
  viewId='elevator-court';
 }
 if(!festive&&viewId===modernChristmasCourt.id)viewId=modernNorthernCourt.id;
 if(festive&&viewId===modernNorthernCourt.id)viewId=modernChristmasCourt.id;
 if(renderer)renderer.shadowMap.needsUpdate=true;
 if(viewId)updateLabels();
 root.dataset.light=timeChoice.value;dirty=true;redrawStill?.();if(bookmark)updateBookmark();
}
timeChoice.onchange=()=>changeTime(timeChoice.value,true);
let liftY=0,liftTarget=0,eyeY=0,glassLiftDistance=0;
const liftMoving=()=>liftY!==liftTarget;
const atLiftElevation=()=>!inWilderness()&&!in2000s()&&y>=-.05&&y<=2*RISE+.05;
const level=()=>Math.max(-1,Math.min(2,Math.round(y/RISE)));
const go=(p,bookmark=true)=>{
 if(hayvenhurstHouseIds.includes(p.id)&&!isHayvenhurstRevealed())p=hayvenhurstMailboxStop;
 // Directory visits obey the same era rule as the buttons, before moving anyone.
 const requested=p.finish||archiveViews[p.id]?.finish||(in2000s()&&legacyPlace(p)?'photo':null);
 if(requested&&!changeFinish(requested,false))return false;
 if(inWilderness()){
  if(p.id==='time-machine'){returnToTrail();return true}
  if(!changeFinish('brick',false))return false;
 }
 p=placeForEra(p,finishChoice.value);
 stopGymRope();
 stopTowerRide();
 boothReturn=null;
 const previousViewId=viewId;
 park();if(bike.active())leaveBike();releaseMovement();viewId=p.id;
 if(p.id==='bike-trip'){bike.startAtCamarillo();syncBike()}
 let point=p.p,target=p.target,height=p.height??p.level*RISE;
 if(p.vehicleId||p.id==='airwolf'||p.id==='drive'||p.id==='north-coupe'||p.id==='time-machine'){
  const id=p.vehicleId||(p.id==='airwolf'?'airwolf':null);
  const slot=id?fleetHomes.findIndex(h=>h.id===id):p.id==='time-machine'?deloreanSlot:p.id==='drive'?0:1;
  const car=cars[slot],home=createDriveState(fleetHomes[slot]),special=!!id||p.id==='time-machine';
  if(special||car.x!==home.x||car.z!==home.z||car.yaw!==home.yaw){
   // Legacy vehicle bookmarks follow the actual landmark placement. A locked
   // bookmark may visit the reserved space, but never grants or enters a car.
   const exit=carExitPoint({...car,available:true},finishChoice.value==='brick',(a,b,h,margin)=>otherObstacle(a,b,h,margin,slot),false,in2000s(),(a,b,h,margin)=>vehicleObstacle(a,b,h,margin,slot));
   if(!exit){viewId=previousViewId;travelNotice('There is no clear space beside this vehicle.','Move nearby vehicles and try again.');return false}
   point=exit.p;height=exit.height;target=[car.x,car.z];
   if(car.available===false){
    const threshold=vehicleUnlockThreshold(vehicleId(fleetHomes[slot]));
    travelNotice(`${fleetHomes[slot].profile} unlocks at ${threshold}% explored.`,vehicleLocationHint(vehicleId(fleetHomes[slot])));
   }
  }
 }
 [x,z]=world(point);eyeY=y=height;
 if(onTowerRoof(...point,height)||inTowerLobby(...point,height))setTowerCabin(height);
 leavingPhoto=false;walkFov=p.fov||69;lensShift=p.lensShift||0;projectView();
 yaw=Math.atan2(target[0]-point[0],-(target[1]-point[1]));pitch=p.pitch;dirty=true;updateLabels();if(panel.open)panel.close();
 if(bookmark)updateBookmark();redrawStill?.();canvas.focus({preventScroll:true});
 return true;
};
function returnToTrail(bookmark=true){
 if(!inWilderness())return false;
 park();if(bike.active())leaveBike();
 Object.assign(cars[deloreanSlot],createDriveState({...deloreanHome,...wildernessCarHome}));showCar(deloreanSlot);
 const arrival=wildernessArrival;
 [x,z]=world(arrival.p);eyeY=y=arrival.height;
 yaw=Math.atan2(arrival.target[0]-arrival.p[0],arrival.p[1]-arrival.target[1]);pitch=arrival.pitch;
 viewId='1800s';walkFov=arrival.fov;lensShift=0;leavingPhoto=false;
 releaseMovement();projectView();dirty=true;updateLabels();if(bookmark)updateBookmark();redrawStill?.();
 if(panel.open)panel.close();canvas.focus({preventScroll:true});return true;
}
function screenPortal(fromX,fromZ,toX,toZ){
 if(inWilderness()||in2000s()||driving>=0||bike.active()||Math.abs(y-2*RISE)>.2||!pacificAuditorium.portalEntered(fromX,fromZ,toX,toZ))return false;
 // Prefer the south Ventura curb, without materializing a car inside a vehicle
 // the player parked there. An occupied space keeps the time machine where it is.
 const home=createDriveState(fleetHomes[deloreanSlot]);
 const atCurb=canRevealCar(home,cars.filter((car,slot)=>slot!==deloreanSlot));
 if(atCurb){Object.assign(cars[deloreanSlot],home);showCar(deloreanSlot)}
 releaseMovement();
 if(!go(deloreanStop))return true;
 recordDiscovery('portals','cinema-screen');recordDiscovery('eggs','theater-portal');
 travelNotice(atCurb?'Back to the Galleria entrance.':'Back to the DeLorean.',atCurb?
  'The DeLorean is right in front of you, across Ventura from the Galleria. Walk up and press Space or tap Drive DeLorean to enter.':
  'The curb space is occupied, so your time machine is where you parked it. Press Space or tap Drive DeLorean to enter.');
 return true;
}
const mayFootprint=districtBuildings.find(b=>b.id==='may').bounds;
function isOutside(gx,gz){
 if(inWilderness())return true;
 if(driving>=0&&isFlying(cars[driving]))return true;
 if(insideGymnasticsBuilding(gx,gz,y))return false;
 if(imperialRooftopHeight(gx,gz,y)===imperialRooftop.height)return true;
 if(in2000s())return y>=-.18&&!insideTowerRecords(gx,gz,y);
 if(Math.abs(y)<.34&&insideAnimationStudio(gx,gz))return false;
 if(isOnMallRoof(gx,gz,y))return true;
 const f=level();
 if(f<0||y<-.18)return false;
 if((f===0&&inRect(gx,gz,anchorBounds))||inRect(gx,gz,mayFootprint))return false;
 return !inside(gx,gz,outer[f]);
}
const streetLandmarks=[laReinaPlan,encinoCarWash,gelsonsMarket,hayvenhurstCorners,genestaPark,...boulevardParcels];
function streetLocation(gx,gz){
 if(losEncinosParkContains(gx,gz))return losEncinosPark.name;
 if(inRect(gx,gz,airportHouse.bounds))return airportHouse.name;
 if(inRect(gx,gz,collettHouse.bounds))return collettHouse.name;
 if(insideGymnasticsBuilding(gx,gz,y))return 'Gymnastics building';
 for(const site of retailLandmarks)if(inside(gx,gz,site.lotOutline))return site.name;
 if(valleyCollegeContains(gx,gz))return valleyCollegeAthleticsContains(gx,gz)?'Los Angeles Valley College · Monarch Stadium':valleyCollege.name;
 if(fashionSquareContains(gx,gz))return fashionSquareInside(gx,gz,y)?'Sherman Oaks Fashion Square · Center court':fashionSquare.name;
 if(Math.abs(y)<.46){
  if(genestaParkContains(gx,gz))return genestaPark.name;
  const access=regionalAccessRoadAt(gx,gz);if(access)return access.name;
 }
 const basinName=basinLocationAt(gx,gz);if(basinName)return basinName;
 if(imperialRooftopHeight(gx,gz,y)===imperialRooftop.height)return 'Imperial Bank · Rooftop helipad';
 if(inside(gx,gz,executiveParking.outline))return 'Executive parking · '+(Math.abs(y-executiveParking.roof)<.34?'Roof deck':'Deck '+(Math.round(y/executiveParking.rise)+1));
 if(Math.hypot(gx-hayvenhurstMailbox.p[0],gz-hayvenhurstMailbox.p[1])<12&&Math.abs(y-hayvenhurstMailbox.groundHeight)<.35)return 'Hayvenhurst mailbox';
 const sharedStop=places.find(p=>p.id===viewId&&p.shared&&(isHayvenhurstRevealed()||!hayvenhurstHouseIds.includes(p.id)));
 if(sharedStop&&Math.hypot(gx-sharedStop.p[0],gz-sharedStop.p[1])<12&&Math.abs(y-(sharedStop.height??0))<.35)return sharedStop.name;
 if(inRect(gx,gz,vanNuysAirport.bounds))return inside(gx,gz,vanNuysAirport.runwayOutline)?'Van Nuys Airport · Runway':Math.hypot(gx-vanNuysAirport.airwolfPad[0],gz-vanNuysAirport.airwolfPad[1])*.31<vanNuysAirport.helipadRadius?'Van Nuys Airport · Helipad':'Van Nuys Airport';
 if(Math.hypot(gx-neighborhoodStop.p[0],gz-neighborhoodStop.p[1])<60)return neighborhoodStop.name;
 if(viewId===retrowaveHorizon.id&&Math.hypot(gx-retrowaveHorizon.p[0],gz-retrowaveHorizon.p[1])<12&&Math.abs(y-retrowaveHorizon.height)<.35)return retrowaveHorizon.name;
 if(!in2000s()&&Math.hypot(gx-publicPhones.target[0],gz-publicPhones.target[1])<13)return publicPhones.name;
 for(const {visitorStop} of streetLandmarks){
  if(Math.hypot(gx-visitorStop.p[0],gz-visitorStop.p[1])<12)return visitorStop.name;
 }
 if(Math.hypot(gx-venturaDiningStop.p[0],gz-venturaDiningStop.p[1])<9)return venturaDiningStop.name;
 for(const site of boulevardParcels){
  if(inRect(gx,gz,site.lot)&&inside(gx,gz,site.lotOutline))return site.name;
 }
 const westCorner=cornersPlaceAt(gx,gz);if(westCorner)return westCorner;
 if(inRect(gx,gz,gelsonsMarket.lot)&&inside(gx,gz,gelsonsMarket.lotOutline))return gelsonsMarket.visitorStop.name;
 if(inRect(gx,gz,encinoCarWash.lot)&&inside(gx,gz,encinoCarWash.lotOutline))return encinoCarWash.visitorStop.name;
 if(laReinaHeight(gx,gz,0)!==undefined)return laReinaPlan.name;
 if(insideCastlePark(gx,gz,y))return finishChoice.value==='brick'?'Malibu Castle':'Sherman Oaks Castle Park';
 if(inRect(gx,gz,fireStationPlan.bounds))return fireStationPlan.name;
 if(Math.abs(gx-hayvenhurstRoad.centerX)<=30&&Math.abs(gz-venturaCenterZ(gx))<=45)return hayvenhurstCorners.name;
 if(onHayvenhurst(gx,gz))return 'Hayvenhurst Avenue';
 const regionalName=regionalRoadNameAt(gx,gz,y);if(regionalName)return regionalName;
 if(gx-westShift(gz)<=-77 && y>.4)return 'Interstate 405';
 if(!inRect(gx,gz,localMapBounds))return 'Galleria region';
 if(Math.abs(gz+169)<14&&gx<463)return gx>=freewayDeck.west&&gx<=freewayDeck.east?'Camarillo tunnel':'Camarillo Street';
 if(Math.abs(gx-westShift(gz)-serviceStreet.center)<13&&gz>=-156&&gz<serviceStreet.south)return 'Galleria Lane';
 if(inRect(gx,gz,northGarageBounds)){
  const deck=Math.round(y/(northRoofLaunch.roof/4));
  return y>=northRoofLaunch.roof-.15?'North garage roof':'North garage · N'+(deck+1);
 }
 if(gz< -90&&gz> -143&&gx>=238&&gx<463)return 'North garage east apron';
 if(gx>=northStair.west&&gx<=northStair.east&&gz>=northStair.garageDoor&&gz<northStair.mallDoor)return 'North parking stairs';
 if(gz< -46&&gx<235)return in2000s()?'North parking connection':'May Co. forecourt';
 if(in2000s()&&inRect(gx,gz,modernSiteBounds))return 'Open-air Galleria';
 if(inRect(gx,gz,plazaStairs))return 'Promenade steps';
 if(!in2000s()&&inRect(gx,gz,plazaNorthStairs.bounds))return 'Promenade steps · North parking';
 if(inRect(gx,gz,plazaBounds)||inRect(gx,gz,plazaLink))return 'Raised promenade';
 if(gx>425&&gx<580&&gz>498&&gz<650)return 'Ventura & Sepulveda';
 if(gx>539&&gx<775&&gz>=609&&gz<=740)return 'Valley Executive Tower plaza';
 if(gz>venturaCenterZ(gx)-67)return gz>venturaCenterZ(gx)+40?'Across Ventura Boulevard':'Ventura Boulevard';
 if(gx>445)return 'Sepulveda Boulevard';
 return 'Galleria grounds';
}
function currentMap(){
 if(driving>=0&&isFlying(cars[driving]))return -5;
 const [gx,gz]=grid([x,z]);
 if(in2000s()){
  if(y<-.18)return -1;
  if(inRect(gx,gz,modernSiteBounds))return y<3?0:y<8?1:2;
  return inRect(gx,gz,localMapBounds)?-2:-5;
 }
 if(isOnMallRoof(gx,gz,y))return -3;
 if(Math.abs(y)<.34&&insideAnimationStudio(gx,gz))return -2;
 return isOutside(gx,gz)?(inRect(gx,gz,localMapBounds)?-2:-5):level();
}
const localMapBounds=[-380,-245,825,820];
const roofPlaces=[roofAccess,roofSkylight];
function legacyPlace(p){
 if(p.id==='time-machine'||p.shared)return false;
 return !p.modern&&((!p.outdoor&&!['lower-parking','lower-plaza'].includes(p.id))||['rubins-red-hot','robinsons-sign','corner-sign','promenade','robinsons-bikes','doors','may-north-entrance','bike-trip','public-phones'].includes(p.id)||roofPlaces.includes(p)||movieById.has(p.id));
}
function mapPlaces(f){
 return directoryMapPlaces(timeTravel.era,f).filter(p=>isHayvenhurstRevealed()||!hayvenhurstHouseIds.includes(p.id));
}
function nearestPlace(f,x,z,radius=Infinity){
 let nearest=null,best=radius*radius;
 for(const p of mapPlaces(f)){
  const dx=p.p[0]-x,dz=p.p[1]-z,d=dx*dx+dz*dz;
  if(d<best){nearest=p;best=d}
 }
 return nearest;
}
const electronicsShop={id:'electronics',view:{name:'Inside Robinson’s electronics'}};
const showTradeCounter=wireTradeCounter($);
const keepsakeStop={id:'roof-keepsake'};
let botGreeted=false,scanStart=null;
const visitActions={'chopping-mall-bot':'Greet the bot · Space','roof-keepsake':'Inspect the mixtape · Space','canyon-flight':'Play Thunder Blade · Space',theatre:'Box office · showtimes','galleria-history':'Read the history · Space'};
const visitStops=places.filter(p=>archiveViews[p.id]||p.id==='theatre'||p.id==='canyon-flight'||p.id==='galleria-history');
let currentShop=null;
let browsing=null;
function nearbyBrowseShop(){
 if(inWilderness()||in2000s()||driving>=0||bike.active()||towerRide||gymRope.active())return null;
 const [gx,gz]=grid([x,z]),f=level();
 if(isOutside(gx,gz)||Math.abs(y-f*RISE)>.32)return null;
 if(f===0&&Math.abs(y)<.2&&Math.abs(gx-electronicsStop.target[0])<12&&gz>electronicsStop.target[1]&&gz<electronicsStop.target[1]+17)return electronicsShop;
 return retailRooms.find(room=>room.level===f&&retailRoomActive(room,finishChoice.value)&&inside(gx,gz,room.poly))||null;
}
function atHistoryWall(){
 if(inWilderness()||in2000s()||driving>=0||bike.active())return false;
 const p=placeForEra(visitStops.find(stop=>stop.id==='galleria-history'),finishChoice.value),[gx,gz]=grid([x,z]);
 return !!p&&!isOutside(gx,gz)&&Math.abs(y-(p.height??p.level*RISE))<.32&&
  gx>=p.target[0]-(finishChoice.value==='photo'?22:8)&&gx<=p.target[0]&&Math.abs(gz-p.target[1])<=12.5&&Math.hypot(gx-p.p[0],gz-p.p[1])<18;
}
function updateLift(gx,gz){
 const aboard=atLiftElevation()&&inCabin(gx,gz),near=aboard||(atLiftElevation()&&gx>159&&gx<171.4&&Math.abs(gz-232)<3);
 const controls=$('lift-controls');setHudProperty(controls,'hidden',!near);
 if(!near)return;
 const docked=!liftMoving()&&Math.abs(liftY-y)<.02;
 setHudProperty($('lift-action'),'hidden',aboard);
 setHudProperty($('lift-action'),'disabled',liftMoving());
 setHudProperty($('lift-action'),'textContent',docked?'Step inside':'Call elevator');
 setHudProperty($('lift-levels'),'hidden',!aboard);
 const destination=Math.round(liftTarget/RISE)+1;
 setHudProperty($('lift-status'),'textContent',liftMoving()?'Elevator to Level '+destination:'Glass elevator');
 for(const b of $('lift-levels').querySelectorAll('button'))setHudProperty(b,'disabled',liftMoving()||Number(b.value)===level());
}
$('lift-action').onclick=()=>{
 if(liftMoving())return;
 if(Math.abs(liftY-y)<.02){[x,z]=world(liftCenter);yaw=-Math.PI/2;pitch=.03}
 else liftTarget=level()*RISE;
 dirty=true;canvas.focus({preventScroll:true});
};
for(const b of $('lift-levels').querySelectorAll('button'))b.onclick=()=>{
 if(liftMoving()||!inCabin(...grid([x,z])))return;
 liftTarget=Number(b.value)*RISE;dirty=true;canvas.focus({preventScroll:true});
};
function updateLabels(){
 compass.update(driving>=0&&cars[driving].camera?.type==='ladder'?cars[driving].yaw+ladderLookYaw:yaw);
 setHudProperty($('hayvenhurst-mailbox-action'),'hidden',!atHayvenhurstMailbox());
 syncViewChoice();
 const [towerX,towerZ]=grid([x,z]);updateTowerControls(towerX,towerZ);updateGymRopeControls(towerX,towerZ);
 if(inWilderness()){
  currentShop=null;nearVisit=null;bikeAction='';botGreeted=false;
  for(const id of ['browse-stock','arcade-lineup','visit-action','bot-message','holiday-visit','roof-next','booth-seat','pop-fries','lift-controls','bike-controls','screen-portal-hint'])setHudProperty($(id),'hidden',true);
  const flying=driving>=0&&isFlying(cars[driving]);
  setHudProperty($('level'),'textContent',flying?'1880s · FLIGHT':'1880s');
  setHudProperty($('location-name'),'textContent',losEncinosParkContains(towerX,towerZ)?losEncinosPark.name:flying?'DeLorean · Above the valley':'The valley before the Galleria');
  updateCarPrompt(...grid([x,z]));return;
 }
 if(driving>=0&&isFlying(cars[driving])){
  currentShop=null;nearVisit=null;bikeAction='';botGreeted=false;
  for(const id of ['browse-stock','arcade-lineup','visit-action','bot-message','holiday-visit','roof-next','booth-seat','pop-fries','lift-controls','bike-controls','tower-controls','screen-portal-hint'])setHudProperty($(id),'hidden',true);
  setHudProperty($('level'),'textContent',(in2000s()?'2000s':finishChoice.value==='brick'?'1980s':'1990s')+' · FLIGHT');
  setHudProperty($('location-name'),'textContent',fleetHomes[driving].profile+' · Above Sherman Oaks');
  updateCarPrompt(towerX,towerZ);return;
 }
 if(imperialRooftopHeight(towerX,towerZ,y)===imperialRooftop.height){
  currentShop=null;nearVisit=null;bikeAction='';botGreeted=false;
  for(const id of ['browse-stock','arcade-lineup','visit-action','bot-message','holiday-visit','roof-next','booth-seat','pop-fries','lift-controls','bike-controls','tower-controls','screen-portal-hint'])setHudProperty($(id),'hidden',true);
  setHudProperty($('level'),'textContent',(in2000s()?'2000s':finishChoice.value==='brick'?'1980s':'1990s')+' · ROOFTOP');
  setHudProperty($('location-name'),'textContent','Imperial Bank · Rooftop helipad');
  updateCarPrompt(towerX,towerZ);return;
 }
 if(towerRide||onTowerRoof(towerX,towerZ)||inTowerLobby(towerX,towerZ)){
  currentShop=null;nearVisit=null;bikeAction='';botGreeted=false;
  for(const id of ['browse-stock','arcade-lineup','visit-action','bot-message','holiday-visit','roof-next','booth-seat','pop-fries','lift-controls','bike-controls','screen-portal-hint'])setHudProperty($(id),'hidden',true);
  setHudProperty($('level'),'textContent',towerRide?'EXPRESS ELEVATOR':onTowerRoof(towerX,towerZ)?'TOWER ROOF · 92 M':'TOWER LOBBY');
  setHudProperty($('location-name'),'textContent',towerRide?'Valley Executive Tower':onTowerRoof(towerX,towerZ)?'Bird’s-eye view':'Valley Executive · Lobby');
  updateCarPrompt(towerX,towerZ);return;
 }
 if(insideCastlePark(towerX,towerZ,y)){
  currentShop=null;nearVisit=null;bikeAction='';botGreeted=false;
  for(const id of ['browse-stock','bot-message','holiday-visit','roof-next','booth-seat','pop-fries','lift-controls','tower-controls','screen-portal-hint'])setHudProperty($(id),'hidden',true);
  const arcadeHere=insideCastleArcade(towerX,towerZ,y),feature=arcadeHere?nearbyCastleArcadeFeature(towerX,towerZ,y):null;
  setHudProperty($('level'),'textContent',(in2000s()?'2000s':finishChoice.value==='brick'?'1980s':'1990s')+' · CASTLE PARK');
  setHudProperty($('location-name'),'textContent',feature?feature.name:arcadeHere?'Castle Park · 1980s & 1990s arcade':inRect(towerX,towerZ,castlePark.lot)?'Castle Park · Parking & entrance':'Castle Park · Miniature golf gardens');
  setHudProperty($('arcade-lineup'),'hidden',!arcadeHere);
  setHudProperty($('visit-action'),'hidden',!feature);
  if(feature){nearVisit=feature.stop;$('visit-action').textContent=feature.game==='pinball'?'Play Felix pinball · Space':'Play Thunder Blade · Space'}
  updateCarPrompt(towerX,towerZ);bikePrompt(towerX,towerZ);return;
 }
 const inMarket=gelsonsInside(towerX,towerZ,y),inBilliards=insideHouseOfBilliards(towerX,towerZ,y),inBlockbuster=insideBlockbusterVideo(towerX,towerZ,y),inBank=montanaBankInside(towerX,towerZ,y),inExecutiveParking=inside(towerX,towerZ,executiveParking.outline)&&y>=-.34&&y<=executiveParking.roof+.34,inFashion=fashionSquareInside(towerX,towerZ,y),inGym=insideGymnasticsBuilding(towerX,towerZ,y);
 if(inMarket||inBilliards||inBlockbuster||inBank||inExecutiveParking||inFashion||inGym||(Math.abs(y)<.34&&insideAnimationStudio(towerX,towerZ))){
  currentShop=null;nearVisit=null;bikeAction='';botGreeted=false;
  for(const id of ['browse-stock','arcade-lineup','visit-action','bot-message','holiday-visit','roof-next','booth-seat','pop-fries','lift-controls','bike-controls','screen-portal-hint'])setHudProperty($(id),'hidden',true);
  const era=in2000s()?'2000s':finishChoice.value==='brick'?'1980s':'1990s';
  setHudProperty($('level'),'textContent',era+(inMarket?' · SALES FLOOR':inBilliards?' · POOL HALL':inBlockbuster?' · VIDEO STORE':inBank?' · BANK LOBBY':inExecutiveParking?' · PARKING GARAGE':inFashion?' · FASHION SQUARE':inGym?' · GYMNASIUM':' · ANIMATION STUDIO'));
  setHudProperty($('location-name'),'textContent',inMarket?gelsonsMarket.visitorStop.name:inBilliards?'House of Billiards · Green tables & lounge':inBlockbuster?'Blockbuster Video · VHS shelves':inBank?'Valley Bank · Lobby':inExecutiveParking?streetLocation(towerX,towerZ):inFashion?'Sherman Oaks Fashion Square · Center court':inGym?(gymRope.active()?'Gymnastics building · Northwest ropes':'Gymnastics building · Training floor'):'Imperial Bank · Warner Bros. animation studio');
  updateCarPrompt(towerX,towerZ);return;
 }
 if(in2000s()){
  currentShop=null;nearVisit=null;bikeAction='';botGreeted=false;
  for(const id of ['browse-stock','arcade-lineup','visit-action','bot-message','holiday-visit','roof-next','booth-seat','pop-fries','lift-controls','bike-controls','screen-portal-hint'])setHudProperty($(id),'hidden',true);
  const [gx,gz]=grid([x,z]),map=currentMap(),site=nearestPlace(map,gx,gz,35);
  const namedStop=modernPlaces.find(p=>p.id===viewId&&Math.hypot(gx-p.p[0],gz-p.p[1])<12&&Math.abs(y-(p.height??0))<.35);
  const recordShop=insideTowerRecords(gx,gz,y);
  const atNorthernCourt=Math.hypot(gx-modernChristmasCourt.p[0],gz-modernChristmasCourt.p[1])<14;
  const nearChristmas=timeChoice.value==='xmas'&&atNorthernCourt;
  setHudProperty($('holiday-visit'),'hidden',timeChoice.value!=='xmas'||viewId===modernChristmasCourt.id&&nearChristmas);
  setHudProperty($('level'),'textContent',recordShop?'2000s · TOWER RECORDS':y<-.18?'2000s · LOWER PARKING':map===1?'2000s · UPPER WALK':map===2?'2000s · CINEMA LEVEL':'2000s · OPEN AIR');
  setHudProperty($('location-name'),'textContent',recordShop?'Tower Records · Music, movies & browsing':atNorthernCourt?(nearChristmas?modernChristmasCourt.name:modernNorthernCourt.name):y<-.05&&onSepulvedaParking(gx,gz)?'Sepulveda parking entrance':namedStop?.name||site?.name||(y<-.18?'Underground parking':streetLocation(gx,gz)));
  updateCarPrompt(gx,gz);return;
 }
 const f=level(),[gx,gz]=grid([x,z]),outside=isOutside(gx,gz);
 const onRoof=isOnMallRoof(gx,gz,y);
 const site=nearestPlace(onRoof?-3:outside?-2:f,gx,gz);
 let name=['Ground concourse','Second-floor concourse','Third-floor concourse'][f];
 if(onRoof){
  name=site&&Math.hypot(gx-site.p[0],gz-site.p[1])<10?site.name:'Galleria roof · Explore freely';
 }
 else if(y<-.05&&onParkingDrive(gx,gz))name=onSepulvedaParking(gx,gz)?'Sepulveda parking entrance':'Galleria Lane parking entrance';
 else if(y<-.05&&!outside)name=y> -RISE+.2?'Lower Plaza escalator':inRect(gx,gz,lowerRestaurant)?'P. Eye McFly’s restaurant':inRect(gx,gz,lowerParking)?'Lower Plaza parking':'Lower Plaza';
 else if(outside)name=Math.abs(y)<.34&&insideCornerOffice(gx,gz)?'Corner offices · Lobby':site&&Math.hypot(site.p[0]-gx,site.p[1]-gz)<12?site.name:streetLocation(gx,gz);
 else if(inside(gx,gz,robinsonsStairs.cutout)&&y>=0&&y<=2*RISE+.1)name='Robinson’s stairs';
 else if(f===0&&gz>=376)name=site?.id==='robinsons-counters'&&Math.hypot(site.p[0]-gx,site.p[1]-gz)<22?site.name:'Robinson’s';
 else if(inRect(gx,gz,mayFootprint))name=f===0?'May Co.':'May Co. · north parking passage';
 else if(inCabin(gx,gz))name='Glass elevator';
 else if(Math.abs(y-f*RISE)>.32)name=gx>173?'Escalators':'North stairs';
 else if(site&&!site.id.startsWith('inside-')&&Math.hypot(site.p[0]-gx,site.p[1]-gz)<36)name=site.name;
 currentShop=nearbyBrowseShop();
 if(currentShop)name=placeName(currentShop.view,finishChoice.value).slice(7);
 setHudProperty($('browse-stock'),'hidden',!currentShop);
 const arcadeRoom=arcadeForEra(finishChoice.value);
 setHudProperty($('arcade-lineup'),'hidden',outside||f!==2||!(inside(gx,gz,arcadeRoom.block.poly)||(site?.id==='arcade'&&Math.hypot(gx-site.p[0],gz-site.p[1])<10)));
 nearVisit=null;
 if(!outside&&!currentShop&&Math.abs(y-f*RISE)<.32){
  let closest=Infinity;
  for(const source of visitStops){
   const p=placeForEra(source,finishChoice.value);
   if(p.id==='galleria-history'&&(gx<p.target[0]-(finishChoice.value==='photo'?22:8)||gx>p.target[0]||Math.abs(gz-p.target[1])>12.5))continue;
   if(p.id==='canyon-flight'&&!inside(gx,gz,arcadeRoom.block.poly))continue;
   const p0=p.id==='canyon-flight'?arcadeRoom.canyon.p:p.p;
   const d=Math.hypot(gx-p0[0],gz-p0[1]);
   if(p.level===f&&d<(p.id==='canyon-flight'?10:p.id==='theatre'?25:18)&&d<closest){closest=d;nearVisit=p}
  }
 }
 if(onRoof&&atRoofKeepsake(gx,gz,y)){nearVisit=keepsakeStop;name=roofServiceLanding.name}
 const atBot=nearProtector(gx,gz,y);
 if(atBot){nearVisit=protectorStop;name=protectorStop.name}
 else botGreeted=false;
 setHudProperty($('bot-message'),'hidden',!botGreeted);
 const visitButton=$('visit-action');setHudProperty(visitButton,'hidden',!nearVisit);
 if(nearVisit){
  setHudProperty(visitButton,'textContent',nearVisit.id==='canyon-flight'&&finishChoice.value==='brick'?'Play Felix pinball · Space':visitActions[nearVisit.id]||'Compare photograph');
  if(nearVisit.id==='canyon-flight')name=placeName(nearVisit,finishChoice.value);
 }
 const film=placeForEra(movieById.get(viewId),finishChoice.value);
 const atFilm=film&&driving<0&&Math.abs(y-(film.height??film.level*RISE))<.35&&Math.hypot(gx-film.p[0],gz-film.p[1])<4.5;
 setHudProperty($('holiday-visit'),'hidden',timeChoice.value!=='xmas'||(viewId===christmasCourt.id&&f===0&&Math.hypot(gx-christmasCourt.p[0],gz-christmasCourt.p[1])<3));
 if(atFilm&&(!film.finish||film.finish===finishChoice.value)&&film.id!==protectorStop.id)name=film.name;
 setHudProperty($('level'),'textContent',onRoof?'MALL ROOF':f===-1?'LOWER PLAZA':outside?'STREET & PLAZA':'LEVEL '+(f+1));setHudProperty($('location-name'),'textContent',name);
 const seat=$('booth-seat');setHudProperty(seat,'hidden',!ready||(!boothReturn&&(Math.abs(y-RISE)>.05||!atWindowBooth(gx,gz))));
 setHudProperty(seat,'textContent',boothReturn?'Stand up · Space':'Sit at window · Space');
 setHudProperty($('pop-fries'),'hidden',!boothReturn);
 setHudProperty($('screen-portal-hint'),'hidden',!ready||f!==2||driving>=0||Math.hypot(gx-pacificAuditorium.view.p[0],gz-pacificAuditorium.view.p[1])>38);
 updateLift(gx,gz);updateCarPrompt(gx,gz);bikePrompt(gx,gz);
}
function mapFrame(f){
 if(in2000s()&&f>=0)return {x:29,y:63,s:.61};
 if(f===-5){const [w,n,e,s]=regionalBounds,k=Math.min(308/(e-w),363/(s-n));return {x:170-(w+e)*k/2,y:225-(n+s)*k/2,s:k}}
 if(f===-3)return {x:95,y:108,s:.59};
 if(f===-2)return {x:96,y:136,s:.288};
 if(f===-1){
  const w=parkingDrive.apronWest,n=lowerBounds[1],e=sepulvedaParking.apronEast,south=parkingDrive.apronSouth,s=Math.min(308/(e-w),363/(south-n));
  return {x:170-(w+e)*s/2,y:225-(n+south)*s/2,s};
 }
 return f===0?{x:48,y:45,s:.77}:{x:14,y:-18,s:1};
}
function drawLowerMap(g,draw,frame){
 draw(rectOutline([parkingDrive.west,parkingDrive.north,parkingDrive.east,parkingDrive.start]),'#c9cdc3','#746d59');
 draw(rectOutline([parkingDrive.apronWest,parkingDrive.start,parkingDrive.east,parkingDrive.apronSouth]),'#c9cdc3','#746d59');
 draw(rectOutline([parkingDrive.east,parkingDrive.north,parkingDrive.end,parkingDrive.south]),'#c9cdc3');
 draw(lowerOutline,'#eee3ca','#746d59');
 draw(rectOutline(lowerRestaurant),'#e5c6a8');draw(rectOutline(lowerParking),'#c9cdc3');
 draw(lowerOpening,'#d5bea0','#91826c');
 draw(rectOutline([sepulvedaParking.foot,sepulvedaParking.north,sepulvedaParking.apronEast,sepulvedaParking.south]),'#b7c3b8','#746d59');
 for(const box of boothBlocks)draw(rectOutline(box),'#b39479');
 for(const [x,z] of tableCenters)draw(rectOutline([x-2,z-1.5,x+2,z+1.5]),'#b39479');
 for(const car of cars){
  if(Math.abs(car.y+RISE)>.4||!inRect(car.x,car.z,lowerParking))continue;
  const c=Math.cos(car.yaw),s=Math.sin(car.yaw);
  const footprint=[[-3,-7],[3,-7],[3,7],[-3,7]].map(([a,b])=>[car.x+c*a-s*b,car.z+s*a+c*b]);
  draw(footprint,'#8b9990');
 }
 g.strokeStyle='#776e5f';g.lineWidth=.65;
 for(const [a,b] of lowerWalls){g.beginPath();g.moveTo(...a);g.lineTo(...b);g.stroke()}
 g.textAlign='center';g.fillStyle='#46594b';g.font='bold '+9/frame.s+'px Arial';
 g.fillText('UNDERGROUND PARKING',245,252);g.fillText('SEPULVEDA',414,254);
 g.save();g.translate(60,367);g.rotate(-Math.PI/2);g.fillText('GALLERIA LANE',0,0);g.restore();
 g.fillText('LOWER PLAZA',140,181);
 g.strokeStyle='#f4e5b0';g.lineWidth=1.1/frame.s;g.setLineDash([5/frame.s,4/frame.s]);
 g.beginPath();g.moveTo(sepulvedaParking.apronEast,sepulvedaParking.center);g.lineTo(105,sepulvedaParking.center);g.stroke();g.setLineDash([]);
 g.save();g.setTransform(1,0,0,1,0,0);g.textAlign='left';g.font='bold 12px Arial';g.fillText('LOWER PARKING · TWO STREET ENTRANCES',17,22);
 g.font='11px Arial';g.fillText('Both ramps connect to the same garage.',17,415);g.textAlign='right';g.fillText('N ↑',322,42);g.restore();
}
function drawPropertyMap(draw){
 draw(airportHouse.driveway.outline,'#c7c9bd','#8c9585');
 draw(collettHouse.driveway.outline,'#c7c9bd','#8c9585');
 for(const house of scatteredHouses)draw(house.outline,house.style==='spanish'?'#c7a383':'#c7baa1','#8c907b');
 for(const b of vanNuysAirport.buildings)draw(b.outline,'#c4cccf','#667e86');
 for(const b of northRetailSites)draw(b.buildingOutline,b.id==='wendys'?'#c59680':'#c9c2b2','#8e7f75');
 for(const b of valleyCollege.buildings)draw(b.outline,b.id.includes('union')?'#d4b551':b.id.includes('library')?'#c5aa90':'#c8ceb9','#7e8d74');
 for(const b of fashionSquare.buildings)draw(b.outline,b.id.endsWith('anchor')?'#d8d1bb':'#ded8c7','#8e8876');
 for(const b of neighborhoodBuildings)draw(b.outline,b.floors===2?'#bcb6a5':'#cec9b4','#8d9786');
 for(const site of boulevardParcels)draw(site.buildingOutline,'#c3c7b3','#83917a');
 for(const building of hayvenhurstCorners.buildings)draw(building.outline,'#c3c7b3','#83917a');
 draw(gelsonsMarket.buildingOutline,'#c3c7b3','#83917a');
 draw(encinoCarWash.buildingOutline,'#c3c7b3','#83917a');
 const {outside,wingStart,depth}=laReinaPlan;
 draw([[-outside,wingStart],[outside,wingStart],[outside,depth],[-outside,depth]].map(([u,v])=>laReinaPoint(u,v)),'#c3c7b3','#83917a');
 if(in2000s())for(const b of modernBuildings)draw(b.poly,'#c7cfc4','#6e8780');
 else{draw(outer[0],'#b3bca6','#6c7d66');draw(rectOutline(anchorBounds),'#b3bca6','#6c7d66')}
 for(const b of districtBuildings){
  if(!isHayvenhurstRevealed()&&hayvenhurstHouseIds.includes(b.id))continue;
  if(in2000s()&&['corner','middle','north-office','may','rubins'].includes(b.id))continue;
  draw(b.outline||rectOutline(b.bounds),'#c3c7b3','#83917a');
 }
 for(const car of barrysCars)draw(barrysCarFootprint(car),car.id==='barrys-mercedes'?'#24282c':'#f2f1e9','#52616a');
}
function drawModernMap(g,draw,f,frame){
 for(const surface of modernSurfaces.filter(s=>s.level===0))draw(surface.poly,'#eee9db','#9da89d');
 for(const b of modernBuildings){draw(b.poly,'#c4cfc7','#648077');for(const hole of b.holes)draw(hole,'#e5e5cf','#99a58d')}
 draw(rectOutline([parkingDrive.west,parkingDrive.cover,parkingDrive.east,parkingDrive.start]),'#b3b8b1');
 for(const surface of modernSurfaces.filter(s=>s.level===f)){
  if(f>0)draw(surface.poly,'#e6d1aa','#927e59');
  for(const hole of surface.holes)draw(hole,'#f8f4e9','#927e59');
 }
 for(const canopy of modernCanopies)draw(canopy.poly,'#d5e5e0','#8ca69f');
 for(const stair of modernStairs.filter(s=>f===0?s.low===0||s.low===modernFloorHeights[0]:s.low===modernFloorHeights[f]||s.high===modernFloorHeights[f]))draw(stair.poly,'#d4b990','#927e59');
 if(f===0)draw(sepulvedaParkingCut,'#a1b4a5','#648077');
 g.beginPath();g.arc(...modernFountain.p,modernFountain.radius/.31,0,Math.PI*2);g.fillStyle='#82b9ba';g.fill();
 const label=(text,p,size=13)=>{g.font='bold '+size+'px Arial';g.fillText(text,...p)};
 g.textAlign='center';g.fillStyle='#405c53';
 label('TOWER RECORDS',modernSourcePoint([342,936]),11);
 label('CHEESECAKE',modernSourcePoint([190,773]),10);
 label('ROTUNDA',modernRotunda.p,12);
 label('OFFICE COURTS',modernSourcePoint([778,526]),12);
 label('SEPULVEDA COURT',modernCourtyards[2].p,11);
 g.save();g.translate(...modernSourcePoint([445,859]));g.rotate(-Math.PI/2);label('PROMENADE',[0,0],12);g.restore();
 label('GALLERIA LANE',[86,435],11);label('SEPULVEDA',[444,140],11);label('VENTURA BLVD',[348,542],12);
 g.save();g.setTransform(1,0,0,1,0,0);g.textAlign='left';g.font='bold 12px Arial';g.fillText('2000s · '+['PLAZA','UPPER WALK','CINEMA'][f],17,19);
 g.font='11px Arial';g.fillText('2000s · Architectural plan layout',17,415);g.textAlign='right';g.fillText('N ↑',322,19);g.restore();
}
function drawRegionalMap(g,draw,frame){
 const k=1/frame.s;
 const line=(points,width,color)=>{
  g.beginPath();points.forEach(([x,z],i)=>i?g.lineTo(x,z):g.moveTo(x,z));
  g.lineWidth=width;g.strokeStyle=color;g.lineCap='round';g.lineJoin='round';g.stroke();
 };
 const label=(text,x,z,angle=0)=>{
  g.save();g.translate(x,z);g.rotate(angle);g.textAlign='center';g.font='bold '+10*k+'px Arial';
  g.lineWidth=3*k;g.strokeStyle='#f3f1e6';g.strokeText(text,0,0);g.fillStyle='#314a40';g.fillText(text,0,0);g.restore();
 };
 draw(rectOutline(regionalBounds),'#e8eadb','#879581');
 g.save();g.beginPath();g.rect(regionalBounds[0],regionalBounds[1],regionalBounds[2]-regionalBounds[0],regionalBounds[3]-regionalBounds[1]);g.clip();
 draw([...riverBankNorth,...riverBankSouth.slice().reverse()],'#bcbfaf');
 line(riverPoints,waterHalfWidth*2,'#71aab7');
 for(const plot of basinLawnPlots)draw(plot,'#c5d2aa');
 draw(rectOutline(futureAirportParcel),'#dce3c9');
 for(const trail of basinTrails)line(trail.points,trail.width,'#bda982');
 line(basinCreek.points,basinCreek.halfWidth*2,'#71aab7');
 for(const lake of basinLakes){
  draw(lake.outline,'#75b1bf','#558996');
  for(const island of lake.islands)draw(island,'#6d985c');
 }
 for(const road of basinRoads)line(road.points,road.halfWidth*2,'#aeb8a8');
 draw(rectOutline(basinDam.bounds),'#b6b394');
 line(basinDam.crestPoints,28,'#a0a9a5');
 line([[basinDam.launch.centerX,basinDam.launch.startZ],[basinDam.launch.centerX,basinDam.launch.lipZ]],basinDam.launch.halfWidth*2,'#d0b254');
 line([[basinDam.eastLaunch.startX,basinDam.eastLaunch.centerZ],[basinDam.eastLaunch.lipX,basinDam.eastLaunch.centerZ]],basinDam.eastLaunch.halfWidth*2,'#d0b254');
 draw(castlePark.grounds,'#a0b583');draw(castlePark.lotOutline,'#bfc5b9');
 draw(fireStationPlan.outline,'#a0b583');draw(fireStationPlan.apronOutline,'#bfc5b9');
 for(const site of northRetailSites)draw(site.lotOutline,'#c1c4b8','#8c9585');
 draw(twentyVideo.lotOutline,'#bfc4c0','#8c9585');
 draw(rectOutline(twentyVideo.connection),'#bfc4c0','#8c9585');
 draw(losEncinosPark.lotOutline,'#a8ba8b','#718b61');
 draw(losEncinosPark.pond.bankOutline.map(p=>losEncinosPark.point(...p)),'#77a4a9','#72908a');
 for(const building of [losEncinosPark.adobe,losEncinosPark.garnier,...losEncinosPark.serviceBuildings])draw(rectOutline(building.bounds).map(p=>losEncinosPark.point(...p)),'#ece0c3','#786554');
 for(const path of losEncinosPark.paths)line(path.points.map(p=>losEncinosPark.point(...p)),path.width/.31,'#d6c6a2');
 if(isHayvenhurstRevealed()){
  draw(hayvenhurstEndHouse.driveway.outline,'#c5c4b9','#8c9585');
  draw(hayvenhurstEndHouse.approach.outline,'#c7aa91','#8c9585');
 }
 for(const surface of valleyCollege.mapSurfaces)draw(surface.outline,surface.color);
 for(const road of valleyCollege.drives)line(road.points,road.width,'#a7b3a5');
 for(const path of valleyCollege.paths)line(path.points,path.width,'#d7d3bf');
 for(const surface of fashionSquare.mapSurfaces)draw(surface.outline,surface.color);
 for(const road of fashionSquare.drives)line(road.points,road.width,'#a7b3a5');
 for(const path of fashionSquare.paths)line(path.points,path.width,'#e7dfcb');
 draw(vanNuysAirport.outline,'#cbd3be');draw(vanNuysAirport.accessOutline,'#adb7b2');draw(vanNuysAirport.apronOutline,'#bac3bf');
 draw(vanNuysAirport.runwayOutline,'#6d7c7b','#eff3e9');
 line([[vanNuysAirport.runway.center,vanNuysAirport.runway.north+15],[vanNuysAirport.runway.center,vanNuysAirport.runway.south-15]],k,'#e5e9dd');
 for(const poly of vanNuysAirport.planeFootprints)draw(poly,'#eee9d6','#69818b');
 for(const path of castleParkPaths)line(path.points,path.width/.31,'#d6a7a0');
 for(const hole of castleParkHoles)draw(hole.poly,['#4b826b','#527d90','#9b6661'][hole.course]);
 for(const water of [castlePark.pond,castlePark.pool])draw(rectOutline(water),'#71aab7');
 for(const bridge of castlePark.bridges)draw(rectOutline(bridge),'#d6a7a0');
 draw(genestaPark.lotOutline,'#9eb77f','#728e62');
 draw(genestaPark.courtApronOutline,'#c4c2b0');draw(genestaPark.courtOutline,'#64877a','#e6e2c8');
 for(const path of genestaPark.paths)draw(rectOutline(path.bounds).map(p=>genestaParkPoint(...p)),'#d1c8af');
 draw(venturaOutline,'#b3bdb0');draw(sepulvedaOutline,'#b3bdb0');draw(hayvenhurstAsphalt,'#b3bdb0');draw(hayvenhurstNorthAsphalt,'#b3bdb0');
 for(const road of regionalAccessRoads){line(road.points,road.halfWidth*2+3*k,'#e8eadb');line(road.points,road.halfWidth*2,'#a7b3a5')}
 for(const bridge of regionalRiverBridges)draw(rectOutline(bridge.bounds),'#a7b3a5','#627c79');
 draw(rectOutline([-300,-180,463,-158]),'#b3bdb0');
 draw(westStrip(serviceStreet.west,-169,serviceStreet.east,serviceStreet.south),'#a3aca0');
 draw(westStrip(freewayDeck.west,freewayDeck.north,freewayDeck.east,freewayDeck.south),'#87988b');
 for(const ramp of freewayRamps){
  const slices=Array.from({length:17},(_,i)=>rampSection(ramp,i/16));
  draw([...slices.map(p=>[p.x-p.halfWidth,p.z]),...slices.reverse().map(p=>[p.x+p.halfWidth,p.z])],'#87988b');
 }
 const meanHeight=road=>road.points.reduce((sum,p)=>sum+p[2],0)/road.points.length;
 for(const road of [...regionalRoads].sort((a,b)=>meanHeight(a)-meanHeight(b))){
  line(road.points,road.halfWidth*2+4*k,'#e8eadb');line(road.points,road.halfWidth*2,road.kind==='ramp'?'#98a394':'#87988b');
 }
 g.lineWidth=1*k;
 drawPropertyMap(draw);
 g.restore();
 label('VENTURA BLVD',850,715);label('SEPULVEDA BLVD',650,5,-Math.PI/2);
 label('CAMARILLO ST',0,-235);label('GALLERIA',175,340);
 const [mobilX,mobilZ]=mobilStation.sign.p;
 line([[mobilX,mobilZ],[mobilX-80,mobilZ+90]],k,'#64775c');
 label('MOBIL',mobilX-130,mobilZ+112);
 const [dealerX,dealerZ]=casaDeCadillac.point(0,9);
 line([[dealerX,dealerZ],[dealerX-130,dealerZ-120]],k,'#64775c');
 label('CASA DE CADILLAC',dealerX-355,dealerZ-152);
 label('HAYVENHURST',hayvenhurstRoad.centerX+95,1040,-Math.PI/2);
 const [parkX,parkZ]=genestaPark.anchor;
 line([[parkX,parkZ],[parkX-200,parkZ-145]],k,'#64775c');label('GENESTA PARK',parkX-280,parkZ-175);
 line([[340,-718],[740,-718]],1*k,'#64775c');label(finishChoice.value==='brick'?'MALIBU CASTLE':'CASTLE PARK',1000,-718);
 line([[354,-1070],[770,-1100]],1*k,'#64775c');label('LAFD STATION 88',1040,-1100);
 label('TARGET',180,-1280);
 line([[340,-1660],[105,-1730]],k,'#64775c');label('WENDY’S',-95,-1785);
 const costco=northRetailSites.find(site=>site.id==='costco').building;
 label('COSTCO',(costco[0]+costco[2])/2,(costco[1]+costco[3])/2);
 label('20 / 20 VIDEO',(twentyVideo.building[0]+twentyVideo.building[2])/2,(twentyVideo.building[1]+twentyVideo.building[3])/2);
 label('LOS ENCINOS',...losEncinosPark.point(-4,54));
 const academic=valleyCollege.grounds[0],collegeLabelX=(academic[0]+academic[2])/2;
 label('LOS ANGELES',collegeLabelX,academic[1]-40);label('VALLEY COLLEGE',collegeLabelX,academic[1]-40+15*k);
 label('MONARCH STADIUM',...valleyCollege.track.center);
 const fashionLabelX=(fashionSquare.bounds[0]+fashionSquare.bounds[2])/2;
 label('SHERMAN OAKS',fashionLabelX,-85);label('FASHION SQUARE',fashionLabelX,-85+15*k);
 label('VAN NUYS AIRPORT',(vanNuysAirport.bounds[0]+vanNuysAirport.bounds[2])/2,vanNuysAirport.bounds[1]-55);
 label('LAKE BALBOA',basinLakes[0].center[0],basinLakes[0].bounds[1]-55);
 label('WILDLIFE LAKE',basinLakes[1].center[0]+65,basinLakes[1].center[1]);
 label('SEPULVEDA DAM',basinDam.launch.centerX-80,basinDam.bounds[3]+85);
 label('GALLERIA LANE',westShift(280)+serviceStreet.center-135,280,-Math.PI/2);
 label('405',westShift(-1100)-145,-1100);
 const main101=regionalRoads.find(road=>road.id==='us101');
 const freewayLabel=main101.points.reduce((best,p)=>Math.abs(p[0]+920)<Math.abs(best[0]+920)?p:best);
 label('101',freewayLabel[0],freewayLabel[1]);
 const riverPoint=riverPoints[Math.floor(riverPoints.length*.72)];label('LOS ANGELES RIVER',riverPoint[0],riverPoint[1]-85);
 g.save();g.setTransform(1,0,0,1,0,0);g.textAlign='left';g.fillStyle='#405447';g.font='bold 12px Arial';g.fillText('REGION',18,25);
 g.font='11px Arial';g.fillText('Approximate road layout',18,412);g.textAlign='right';g.fillText('N ↑',321,25);g.restore();
}
function renderMap(){
 root.querySelectorAll('[data-floor]').forEach(b=>b.setAttribute('aria-pressed',String(+b.dataset.floor===mapLevel)));
 const c=$('map'),g=c.getContext('2d'),f=mapLevel;
 c.setAttribute('aria-label',in2000s()&&f>=0?'2000s Galleria plan with courtyards, shopping promenade, fountain and viewpoint markers':f===-5?'Regional map of the Galleria, southern Hayvenhurst, scattered houses and open fields, Sherman Oaks Fashion Square north of Ventura and east of the 405, Los Angeles Valley College and Monarch Stadium east of Station 88, Target, Wendy’s, Costco, 20 / 20 Video, CVS, FedEx, Marshalls, Genesta Park, Sepulveda Dam, Lake Balboa, Wildlife Lake and reserve south of the 101, Van Nuys Airport west of Costco, Castle Park, 101 and 405 freeways, and Los Angeles River bridges and 405 passages with viewpoint markers':'Floor plan with viewpoint markers');
 g.clearRect(0,0,c.width,c.height);g.save();const frame=mapFrame(f);g.translate(frame.x,frame.y);g.scale(frame.s,frame.s);
 const draw=(points,fill,stroke)=>{g.beginPath();points.forEach(([a,b],i)=>i?g.lineTo(a,b):g.moveTo(a,b));g.closePath();g.fillStyle=fill;g.fill();if(stroke){g.strokeStyle=stroke;g.stroke()}};
 if(in2000s()&&f>=0){
  drawModernMap(g,draw,f,frame);
 }else if(f===-5){
  drawRegionalMap(g,draw,frame);
 }else if(f===-2){
  draw(rectOutline(localMapBounds),'#efe9d8','#828f7c');
  const [w,n,e,s]=localMapBounds,[vn,vs]=boulevard.ventura,[sw,se]=boulevard.sepulveda;
  g.save();g.beginPath();g.rect(w,n,e-w,s-n);g.clip();
  draw(venturaOutline,'#abb8af');draw(sepulvedaOutline,'#abb8af');g.restore();
  draw(westStrip(serviceStreet.west,-169,serviceStreet.east,serviceStreet.south),'#a3aca0');
  draw(rectOutline([-300,-180,sw,-158]),'#b3bcb1');
  for(const ramp of freewayRamps){
   const slices=Array.from({length:13},(_,i)=>rampSection(ramp,i/12));
   draw([...slices.map(p=>[p.x-p.halfWidth,p.z]),...slices.reverse().map(p=>[p.x+p.halfWidth,p.z])],'#89988c');
  }
  draw(rectOutline([238,-142,463,-91]),'#b3bcb1');draw(rectOutline([255,-158,290,-142]),'#b3bcb1');
  draw(westStrip(freewayDeck.west,freewayDeck.north,freewayDeck.east,freewayDeck.south),'#89988c','#718276');
  draw(westStrip(freewayDeck.west,footPassage.north,freewayDeck.east,footPassage.south),finishChoice.value==='brick'?'#ddd8c1':'#718276');
  draw(rectOutline([parkingDrive.west,parkingDrive.cover,parkingDrive.east,parkingDrive.start]),'#c4b79a');draw(rectOutline([-55,-126,-49,-108]),'#b3bcb1');
  drawPropertyMap(draw);
  draw(sepulvedaParkingCut,'#c4b79a','#806c53');
  draw(rectOutline([northStair.west,northStair.garageDoor,northStair.east,northStair.mallDoor]),'#dfc7a8','#806c53');
  if(!in2000s()){draw(rectOutline(plazaBounds),'#d9bba0','#8c7156');draw(rectOutline(plazaStairs),'#d9bba0');draw(rectOutline(plazaNorthStairs.bounds),'#d9bba0')}
  g.textAlign='center';g.font='bold 25px Arial';g.fillStyle='#314a40';
  g.fillText('GALLERIA',149,290);g.fillText('VENTURA BLVD',170,venturaCenterZ(170)+8);
  g.font='bold 21px Arial';g.fillText('CAMARILLO ST',180,-175);
  g.save();g.translate((freewayDeck.west+freewayDeck.east)/2+westShift(145),145);g.rotate(-Math.PI/2);g.fillText('I-405',0,0);g.restore();
  g.save();g.translate(westShift(270)-65,270);g.rotate(-Math.PI/2);g.font='bold 18px Arial';g.fillText('GALLERIA LANE',0,0);g.restore();
  g.save();g.translate(511,235);g.rotate(-Math.PI/2);g.fillText('SEPULVEDA BLVD',0,0);g.restore();
 }else if(f===-3){
  draw(rectOutline(northGarageBounds),'#c2cab6','#82917b');
  for(const outline of roofPlan.outlines)draw(outline,'#efe9d8','#4a5a4c');
  draw(roofPlan.glassOutline,timeChoice.value==='xmas'?'#edf1f4':'#bed9d9','#687f82');
  g.strokeStyle='#945639';g.lineJoin='round';g.lineWidth=4;g.beginPath();
  roofPlan.centerline.forEach(([a,b],i)=>i?g.lineTo(a,b):g.moveTo(a,b));g.stroke();
  g.textAlign='center';g.font='bold 14px Arial';g.fillStyle='#43584c';
  g.fillText('NORTH GARAGE',77,-110);g.fillText('MAY CO.',50,22);g.fillText('OPEN ROOF',189,322);g.fillText('ROBINSON’S',178,476);
 }else if(f===-1){
  drawLowerMap(g,draw,frame);
 }else{
  draw(outer[f],'#efe9d8','#4a5a4c');for(const b of blocksForEra(finishChoice.value)[f])draw(b.poly,'#c2cab6','#82917b');
  if(f===0){
   draw(rectOutline(anchorBounds),'#efe9d8','#899783');draw(rectOutline(mayFootprint),'#efe9d8','#899783');
   draw(lowerOpening,'#c2ad92','#897760');
  }
  if(f)draw(holes[f],'#fcf8ec','#a49b83');
  for(const deck of [...landings[f],liftDock,...floorEscalatorDocks(f)])draw(deck,'#e3d6ba','#b4a98f');
  for(const platform of halfLandings.filter(p=>Math.abs(p.height-f*RISE)<=RISE*.51))draw(platform.poly,'#e5d2b5','#99856e');
  for(const flight of flights.filter(r=>Math.abs(r.base+RISE/4-f*RISE)<.76*RISE)){
   const {start,end,halfWidth:w}=flight;
   draw([[start,-w],[start,w],[end,w],[end,-w]].map(([r,s])=>flightPoint(flight,r,s)),'#dccebb','#95836e');
  }
  g.textAlign='center';g.font='bold 10px Arial';g.fillStyle='#46594b';g.fillText('MAY CO.',107,53);g.fillText('ROBINSON’S',203,402);
 }
 g.textAlign='center';
 const destinations=getDirectoryPlaces(timeTravel.era),list=mapPlaces(f),k=1/frame.s;
 list.forEach(p=>{g.beginPath();g.arc(...p.p,8*k,0,2*Math.PI);g.fillStyle='#a84329';g.fill();g.fillStyle='#fffaf0';g.font='bold '+(10*k)+'px Arial';g.fillText(String(destinations.findIndex(stop=>stop.id===p.id)+1),p.p[0],p.p[1]+3.5*k)});
 const [playerX,playerZ]=grid([x,z]);
 if(f===currentMap()||(f===-5&&isOutside(playerX,playerZ)&&inRect(playerX,playerZ,regionalBounds))){
  const [px,pz]=grid([x,z]);g.translate(px,pz);g.scale(k,k);g.rotate(yaw);g.beginPath();g.moveTo(0,-13);g.lineTo(5,-3);g.lineTo(-5,-3);g.closePath();g.fillStyle='#163f3c';g.fill();g.beginPath();g.arc(0,0,3.8,0,2*Math.PI);g.fill();
 }
 g.restore();
 const listEl=$('places');listEl.replaceChildren();
 destinations.forEach((p,i)=>{
  const b=document.createElement('button'),n=document.createElement('span'),text=document.createElement('span'),hint=document.createElement('small');
  b.type='button';n.className='place-index';n.textContent=i+1;text.textContent=p.directoryName||p.name;
  hint.textContent=p.directoryHint||'';text.append(hint);b.append(n,text);b.onclick=()=>go(p);listEl.append(b);
 });
}
function showItem(index){
 const stock=stockFor(browsing.id,finishChoice.value),list=stock.items;
 const i=(index+list.length)%list.length,item=list[i];
 $('stock-select').selectedIndex=i;
 $('stock-name').textContent=item.name;
 $('stock-detail').textContent=item.detail+(item.toyPackage?.displayNote?' '+item.toyPackage.displayNote:'');
 $('stock-count').textContent=(i+1)+' of '+list.length;
 const art=$('stock-art');
 const ratio=item.toyPackage?.aspect||((['comics','games','books'].includes(stock.kind)||item.musicPackage)&&!item.model?item.size[0]/item.size[1]:1);
 art.width=Math.round(560*ratio);art.height=560;
 art.setAttribute('aria-label',item.name+(item.toyPackage?' original toy package':item.nesPhoto?' original NES box cover':item.coverArt?(stock.kind==='comics'?' original comic cover':stock.kind==='music'?' original album cover · '+item.format:' original game box cover'):' illustrated display card'));
 const ctx=art.getContext('2d');ctx.fillStyle='#f5ecd7';ctx.fillRect(0,0,art.width,art.height);
 ctx.save();item.art(ctx,art.width,art.height);ctx.restore();
}
$('stock-select').onchange=()=>showItem($('stock-select').selectedIndex);
$('stock-prev').onclick=()=>showItem($('stock-select').selectedIndex-1);
$('stock-next').onclick=()=>showItem($('stock-select').selectedIndex+1);
$('browse-stock').onclick=()=>openPanel('stock');
$('arcade-lineup').onclick=()=>openPanel('arcade');
const roofMixtape=createRoofMixtapePlayer({container:$('keepsake-content'),sound,progress,discover:recordDiscovery,onSoundChange:renderSoundSwitch});
function openVisit(){
 if(!nearVisit)return;
 const p=nearVisit;
 const castleGame=castleFeaturedGames.find(feature=>feature.id===p.id);
 if(castleGame){openPanel(castleGame.game);return}
 if(p===protectorStop){
  if(!ready||inWilderness()||in2000s()||!nearProtector(...grid([x,z]),y))return;
  botGreeted=true;
  if(ready){scanStart=performance.now();model.setBotScan(0);dirty=true}
  recordInteraction('greet-protector');
  $('bot-message').hidden=false;
  canvas.focus({preventScroll:true});return;
 }
 if(p.id==='roof-keepsake'){openPanel('keepsake');return}
 if(p.id==='canyon-flight'){openPanel(finishChoice.value==='brick'?'pinball':'canyon');return}
 if(p.id==='theatre'){openPanel('cinema');return}
 if(p.id==='galleria-history'){openPanel('history');return}
 if(!go(p))return;
 visits.photo(p.id);openPanel('photo');
}
$('visit-action').onclick=openVisit;
function openPanel(type){
 if(restartingGame)return;
 progressUI.cancelNewGame({restoreFocus:false});
 if(inWilderness()&&type==='directory'){returnToTrail();return}
 const castle=atCastleArcade();
 if(type==='canyon'||type==='pinball'){
  if(inWilderness()||in2000s()&&!castle)return;
  if(!castle)type=finishChoice.value==='brick'?'pinball':'canyon';
 }
 if(root.classList.contains('filming'))setFilming(false);
 releaseMovement();const dir=type==='directory',stock=type==='stock';
 if(stock){currentShop=nearbyBrowseShop();if(!currentShop)return}
 closeArcadeGames();
 panel.classList.toggle('history-reader',type==='history');
 panel.classList.toggle('controls-reader',type==='controls');
 panel.classList.toggle('guide-reader',['help','directory','progress','graphics'].includes(type));
 panel.classList.toggle('pinball-player',type==='pinball');
 $('panel-back').hidden=type!=='controls';
 for(const name of ['directory','help','controls','stock','photo','cinema','canyon','pinball','history','keepsake','arcade','progress','tribute','graphics'])$(name+'-content').hidden=name!==type;
 $('panel-title').textContent=dir?'Floor directory':stock?placeName(currentShop.view,finishChoice.value).slice(7):'Visitor guide';$('panel-kicker').textContent='SHERMAN OAKS GALLERIA';
 if(type==='tribute')tributeReader.renderCard();
 if(type==='help')tributeReader.renderGuide();
 if(type==='controls'){$('panel-title').textContent='Controls';renderControlsGuide($('controls-content'))}
 if(type==='graphics'){$('panel-title').textContent='Graphics';graphicsSettings.refresh({available:!usingStillViews})}
 if(type==='progress'){$('panel-title').textContent='Exploration journal';progressUI.render(progress.snapshot())}
 if(type==='arcade'){
  if(castle){
   $('panel-title').textContent='1980s & 1990s arcade lineup';$('panel-kicker').textContent='SHERMAN OAKS CASTLE PARK';
   const play=feature=>{if(go(feature.stop))openPanel(feature.game)};
   renderCastleArcadeLineup($('arcade-content'),{onFelix:()=>play(castleArcadeFeatures.felix),onThunderBlade:()=>play(castleArcadeFeatures.thunderBlade)});
  }else{
   $('panel-title').textContent=arcadeEraLabel(finishChoice.value)+' arcade lineup';$('panel-kicker').textContent='TIME-OUT · LEVEL 3';
   renderArcadeLineup($('arcade-content'),finishChoice.value,()=>go(places.find(p=>p.id==='canyon-flight')));
  }
 }
 if(type==='photo'){$('panel-title').textContent=archiveViews[viewId].label;$('panel-kicker').textContent='PHOTOGRAPHIC VIEWPOINT'}
 if(type==='canyon'){$('panel-title').textContent='Thunder Blade';$('panel-kicker').textContent=castle?'CASTLE PARK · MOTION CABINET':'TIME-OUT · MOTION CABINET';canyon.ready()}
 if(type==='pinball'){$('panel-title').textContent='Felix the Cat Pinball';$('panel-kicker').textContent=castle?'CASTLE PARK · FELIX PINBALL':'1980s · TIME-OUT';pinball.ready()}
 if(type==='keepsake'){
  $('panel-title').textContent='Galleria After Hours';$('panel-kicker').textContent='ROOFTOP MIXTAPE · 1986';
  roofMixtape.open();
 }
 if(type==='history'){
  $('panel-title').textContent='Sherman Oaks Galleria';$('panel-kicker').textContent='THE HISTORY WALL';
  renderHistory($('history-content'));
  if(atHistoryWall())recordInteraction('read-galleria-history');
 }
 if(type==='cinema'){$('panel-title').textContent='Pacific Four box office';$('panel-kicker').textContent='THIRD FLOOR · SHERMAN OAKS';visits.cinema()}
 if(stock){
  browsing=currentShop;
  $('panel-kicker').textContent=(finishChoice.value==='brick'?'1980s':'1990s')+' · SHOP COLLECTION';
  const stock=stockFor(browsing.id,finishChoice.value);
  $('stock-period').textContent=stock.period||'A collection from this era';
  $('stock-select').replaceChildren(...stock.items.map(item=>{
   const option=document.createElement('option');option.textContent=item.artist?item.artist+' · '+item.name+(item.musicPackage?' · '+item.format:''):item.name;return option;
  }));
  showTradeCounter(!!stock.tradeIn&&finishChoice.value==='photo');
  showItem(stock.featured??0);
  recordInteraction('browse-'+browsing.id);
 }
 if(dir){mapLevel=currentMap();renderMap()}if(!panel.open)panel.showModal();(stock?$('stock-select'):type==='progress'?$('progress-summary'):type==='arcade'?$('arcade-lineup-intro'):type==='controls'?$('controls-intro'):type==='help'?$('open-controls'):type==='photo'?$('photo-hold'):type==='cinema'?$('program-film'):type==='canyon'?$('canyon-start'):type==='pinball'?$('pinball-launch'):type==='keepsake'?$('flip-tape'):$('close')).focus();
 if(['history','help','controls','arcade','progress','pinball','tribute','graphics'].includes(type))panel.scrollTop=0;
 if(type==='graphics')graphicsSettings.focus();
}
$('directory').onclick=()=>openPanel('directory');$('help').onclick=()=>openPanel('help');$('close').onclick=()=>panel.close();
$('graphics').onclick=()=>openPanel('graphics');
$('graphics-recovery-settings').onclick=()=>openPanel('graphics');
$('graphics-recovery-still').onclick=()=>graphicsLifecycle?.useStillViews();
$('progress-meter').onclick=()=>openPanel('progress');
$('open-controls').onclick=()=>openPanel('controls');$('panel-back').onclick=()=>openPanel('help');
panel.addEventListener('close',()=>{progressUI.cancelNewGame({restoreFocus:false});closeArcadeGames();visits.reset();releaseMovement();canvas.focus({preventScroll:true})});
panel.addEventListener('click',e=>{if(e.target!==panel)return;const r=panel.getBoundingClientRect();if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)panel.close()});
$('street-switch').onchange=()=>chooseView($('street-switch').value);
$('tower-action').onclick=useTowerLift;
$('holiday-visit').onclick=()=>go(in2000s()?modernChristmasCourt:christmasCourt);
$('reset').onclick=()=>inWilderness()?returnToTrail():go(in2000s()?modernPlaces[0]:places[0]);
function startNewGame(){
 if(restartingGame)return {ok:false,message:'A new game is already starting.'};
 let storageChange=null,historyChange=null,resumeProgress=null,resumeDamage=null;
 restartingGame=true;
 try{
  releaseMovement();
  // Closing pinball can save a score, so finish games before clearing their records.
  closeArcadeGames();
  resumeProgress=progress.suspendPersistence();
  resumeDamage=worldDamage.suspendPersistence();
  historyChange=prepareNewGameHistory({history:window.history,href:window.location.href,preferences:{
   sound:{enabled:true,paused:false,trackIndex:sound.trackIndex},
   graphics:graphicsSettings.profile().id,touchLook:touchLookSettings.mode()
  }});
  if(!historyChange.ok)throw new Error('Could not prepare the new game.');
  storageChange=clearGameplayStorage(window.localStorage);
  if(!storageChange.ok)throw new Error('Could not clear the saved game.');
  // A full document restart resets vehicles, time travel and every session-only reward.
  window.location.reload();
  return {ok:true};
 }catch{
  storageChange?.rollback();
  historyChange?.rollback();
  resumeProgress?.();resumeDamage?.();
  restartingGame=false;
  return {ok:false,message:'The new game could not be started. Your current game is still open. Please try again.'};
 }
}
$('find-car').onclick=()=>{
 if(inWilderness()){returnToTrail();return}
 park();cars.forEach((car,i)=>{Object.assign(car,createDriveState(fleetHomes[i]));showCar(i)});
 go(places.find(p=>p.id==='drive'));
};
function restoreDamagedScenery(){
 if(inWilderness()){travelNotice('There is no damaged modern scenery in the 1880s.');return}
 park();go(in2000s()?modernPlaces[0]:places.find(p=>p.id==='intersection'));
 worldDamage.restoreCurrentEra();
 for(let i=0;i<cars.length;i++){
  const car=cars[i];if(car.power==='ghost')continue;
  const body=carBody(car),sn=Math.sin(car.yaw)/.31,cs=Math.cos(car.yaw)/.31;
  const blocked=[[-1,-1],[-1,1],[1,-1],[1,1],[0,0]].some(([a,b])=>
   heightAt(car.x+sn*a*body.halfLength+cs*b*body.halfWidth,car.z-cs*a*body.halfLength+sn*b*body.halfWidth,car.y,liftY,timeTravel.era==='brick',in2000s())===null);
  if(blocked){Object.assign(car,createDriveState(fleetHomes[i]));showCar(i)}
 }
 settleRampForEra();if(renderer)renderer.shadowMap.needsUpdate=true;dirty=true;
 travelNotice('Scenery restored.','This era is repaired. Your discoveries and damage in the other eras are saved.');
}
$('restore-scenery').onclick=restoreDamagedScenery;
$('repair-scenery').onclick=restoreDamagedScenery;
function syncSceneryRepair(){
 const button=$('repair-scenery'),hidden=worldDamage.stats.activeCells===0;
 if(button.hidden!==hidden)button.hidden=hidden;
}
worldDamage.subscribe(syncSceneryRepair);
syncSceneryRepair();
root.querySelectorAll('[data-floor]').forEach(b=>b.onclick=()=>{mapLevel=+b.dataset.floor;renderMap()});
$('map').onclick=e=>{const r=e.target.getBoundingClientRect();
 const scale=Math.min(r.width/340,r.height/435),frame=mapFrame(mapLevel),px=((e.clientX-r.left-(r.width-340*scale)/2)/scale-frame.x)/frame.s,pz=((e.clientY-r.top-(r.height-435*scale)/2)/scale-frame.y)/frame.s;
 const match=nearestPlace(mapLevel,px,pz,15/frame.s);if(match)go(match);
};
function setFilming(on){
 root.classList.toggle('filming',on);
 canvas.setAttribute('aria-label',on?'Recording view. Press H or Escape to show controls.':'Interactive mall. Move with W A S D or arrow keys and drag to look. Tap forward or backward twice or three times, holding the last press, to move faster. Hold right mouse with left or right arrow to strafe. Press Space to interact.');
 canvas.focus({preventScroll:true});dirty=true;
}
$('film-view').onclick=()=>setFilming(true);
let pointer=null,strafeMouse=false;
const lookGesture=createLookGesture();
// Mouse events include secondary-button changes while the primary is held.
canvas.addEventListener('mousedown',e=>{
 if(e.button!==2||panel.open)return;
 e.preventDefault();canvas.focus({preventScroll:true});strafeMouse=true;
});
window.addEventListener('mouseup',e=>{if(e.button===2)strafeMouse=false});
canvas.addEventListener('contextmenu',e=>e.preventDefault());
canvas.addEventListener('pointerdown',e=>{
 if(panel.open||!ready&&!root.classList.contains('filming')||!lookGesture.start(e))return;
 canvas.focus({preventScroll:true});pointer=lookGesture.pointerId;canvas.setPointerCapture(pointer);
});
canvas.addEventListener('pointermove',e=>{
 const move=lookGesture.move(e);if(!move)return;
 if(!ready||bike.active()||panel.open||e.pointerType==='mouse'&&!(e.buttons&1))return;
 const delta=lookDelta(move.dx,move.dy,{pointerType:move.pointerType,invertTouch:touchLookSettings.invertTouch()});
 if(driving>=0){
  if(cars[driving].camera?.type==='ladder'){
   ladderLookYaw+=delta.yaw;ladderLookPitch=clampPitch(ladderLookPitch+delta.pitch);dirty=true;
  }
  return;
 }
 yaw+=delta.yaw;pitch=clampPitch(pitch+delta.pitch);dirty=true;
});
canvas.addEventListener('pointerup',e=>{
 const ended=lookGesture.end(e);pointer=lookGesture.pointerId;
 if(!ended?.tap)return;
 if(root.classList.contains('filming')){setFilming(false);return}
 if(boothReturn){
  const r=canvas.getBoundingClientRect();
  if(model.windowBooth.hitFries(camera,(e.clientX-r.left)*2/r.width-1,1-(e.clientY-r.top)*2/r.height)){
   model.windowBooth.pop();recordDiscovery('eggs','jumping-fries');
  }
 }
});
const cancelLook=e=>{if(lookGesture.cancel(e)){pointer=null;strafeMouse=false}};
canvas.addEventListener('pointercancel',cancelLook);
canvas.addEventListener('lostpointercapture',cancelLook);
const clampPitch=angle=>T.MathUtils.clamp(angle,-1.52,1.28);
const movementKeys=['KeyW','KeyA','KeyS','KeyD','ArrowUp','ArrowDown','ArrowLeft','ArrowRight','PageUp','PageDown','ShiftLeft','ShiftRight'];
root.addEventListener('keydown',e=>{if(panel.open||e.ctrlKey||e.metaKey||e.altKey)return;
 if(e.target instanceof HTMLSelectElement||e.target instanceof HTMLInputElement||e.target instanceof HTMLTextAreaElement||e.target.isContentEditable)return;
 if(e.code==='Space'&&e.target.closest?.('button,a,summary'))return;
 const interact=e.code==='Space'||e.code==='KeyE';
 // Space belongs to the displayed action, never the brake. Consume repeats
 // without using an action twice when it changes focus or enters a vehicle.
 if(interact){e.preventDefault();if(e.repeat)return}
 if(e.code==='KeyH'||(e.code==='Escape'&&root.classList.contains('filming'))){
  e.preventDefault();if(!e.repeat)setFilming(e.code==='KeyH'&&!root.classList.contains('filming'));return;
 }
 if(!ready&&!usingStillViews&&e.code!=='KeyM'){
  if(interact||movementKeys.includes(e.code)||['KeyB','KeyF','KeyR','KeyC','KeyI'].includes(e.code))e.preventDefault();
  return;
 }
 if(e.code==='KeyF'&&driving>=0&&abilityFor(cars[driving])){e.preventDefault();if(!e.repeat)activateCurrentVehiclePower();return}
 if(driving>=0&&isFlying(cars[driving])&&['KeyR','KeyC'].includes(e.code)){e.preventDefault();pressMovementKey(e.code,e.repeat);return}
 if(movementKeys.includes(e.code)||((driving>=0||bike.active())&&e.code==='KeyB')){e.preventDefault();pressMovementKey(e.code,e.repeat)}
 if(interact&&gymRopeAvailable(...grid([x,z]))){useGymRope();return}
 if(interact&&atHayvenhurstMailbox()){openHayvenhurstMailbox();return}
 if(!e.repeat&&!$('tribute-action').hidden&&(e.code==='KeyI'||interact&&driving<0&&!bike.active())){
  e.preventDefault();activateNearbyTribute();return;
 }
 if(interact&&!$('tower-controls').hidden){useTowerLift();return}
 if(interact&&bikeAction){useBike(bikeAction);return}
 if(interact&&!$('booth-seat').hidden){changeBoothSeat();return}
 if(e.code==='KeyF'&&boothReturn&&!e.repeat){e.preventDefault();$('pop-fries').onclick();return}
 if(interact&&(driving>=0||carNearby>=0||nearbyLockedCar(...grid([x,z])))){toggleCar();return}
 if(interact&&(currentShop||nearVisit)){if(currentShop)openPanel('stock');else openVisit()}
 if(e.code==='KeyM'){e.preventDefault();openPanel('directory')}
});
window.addEventListener('keyup',e=>{keys.delete(e.code);tapSpeeds.release(e.code);updateMovementPace()});
function releaseMovement(){keys.clear();held.clear();buttonHolds.clear();tapSpeeds.reset();wheel.clear();lookGesture.cancel();pointer=null;strafeMouse=false;updateMovementPace()}
window.addEventListener('blur',releaseMovement);
document.addEventListener('visibilitychange',()=>{if(document.hidden){releaseMovement();cinemaSlideshow?.pause()}});
const walkingKeys=['KeyW','KeyA','KeyS','KeyD','ArrowUp','ArrowDown'];
canvas.addEventListener('wheel',event=>{
 if(!ready||towerRide||boothReturn||gymRope.active()||driving>=0||bike.active()||panel.open||event.ctrlKey||event.metaKey||event.altKey||!event.deltaY||Math.abs(event.deltaX)>Math.abs(event.deltaY))return;
 if(window.self!==window.top&&document.activeElement!==canvas)return;
 event.preventDefault();
 if(atLiftElevation()&&liftMoving()&&inCabin(...grid([x,z])))return;
 const unit=event.deltaMode===1?30:event.deltaMode===2?canvas.clientHeight:1;
 const before=wheel.rate;
 wheel.roll(Math.max(-300,Math.min(300,event.deltaY*unit)),walkingKeys.some(key=>keys.has(key))||
  strafeMouse&&pressed('ArrowLeft','ArrowRight')||held.size>0);
 if(wheel.rate!==before)updateMovementPace();
},{passive:false});
function bindHoldButton(b,action,flight=false){
 const prefix='pad:'+action+':',enabled=()=>ready&&!panel.open&&(!flight||driving>=0&&isFlying(cars[driving]));
 b.onpointerdown=e=>{if(!enabled())return;e.preventDefault();b.setPointerCapture(e.pointerId);holdButton(action,prefix+'pointer:'+e.pointerId)};
 const releasePointer=e=>releaseButton(prefix+'pointer:'+e.pointerId);
 b.onpointerup=releasePointer;b.onpointercancel=releasePointer;b.onlostpointercapture=releasePointer;
 // The same tap-and-hold works on touchscreens and focused Enter/Space buttons.
 b.onkeydown=e=>{if(!['Space','Enter'].includes(e.code)||e.ctrlKey||e.metaKey||e.altKey||!enabled())return;e.preventDefault();if(!e.repeat)holdButton(action,prefix+e.code)};
 b.onkeyup=e=>{if(e.code==='Space'||e.code==='Enter'){e.preventDefault();releaseButton(prefix+e.code)}};
 b.onblur=()=>{for(const token of [...buttonHolds.keys()])if(token.startsWith(prefix))releaseButton(token)};
}
root.querySelectorAll('[data-move]').forEach(b=>bindHoldButton(b,b.dataset.move));
root.querySelectorAll('[data-flight]').forEach(b=>bindHoldButton(b,b.dataset.flight,true));
function step(dx,dz){
 if(towerRide||gymRope.active())return false;
 if(screenPortal(...grid([x,z]),...grid([x+dx,z+dz])))return true;
 const attempt=(xx,zz)=>{const [a,b]=grid([xx,zz]);if(otherObstacle(a,b,y)||(atLiftElevation()&&liftMoving()&&inCabin(a,b)))return false;const h=walkHeight(a,b);if(h===null)return false;x=xx;z=zz;y=h;return true};
 if(!attempt(x+dx,z+dz))slideAlongObstacles(dx,dz,(sx,sz)=>attempt(x+sx,z+sz));
 return false;
}
function graphicsContextLost(){return graphicsLifecycle?.paused||renderer?.getContext?.().isContextLost?.()===true}
function pauseGraphics(){
 ready=false;releaseMovement();cinemaSlideshow?.pause();graphicsViewport?.pause();progress.flush();worldDamage.flush();
}
function showGraphicsRecovery(state){
 const {phase}=state;
 const active=phase!=='ready'&&phase!=='fallback';
 $('graphics-recovery').hidden=!active;root.classList.toggle('graphics-paused',active);
 if(!active)return;
 $('loading').hidden=true;
 const waiting=phase==='lost'||phase==='restoring';
 $('graphics-recovery-message').textContent=waiting?'Restoring the 3D view…':'The 3D view has not recovered.';
 $('graphics-recovery-detail').textContent=waiting?'Your place is kept while the graphics connection recovers.':'You can continue exploring with still views. Walking and driving need the 3D view.';
 $('graphics-recovery-still').hidden=waiting;
}
function initialise(){
 renderer=new T.WebGLRenderer({canvas,antialias:!compact,powerPreference:compact?'default':'high-performance',alpha:false});
 renderer.outputColorSpace=T.SRGBColorSpace;
 renderer.toneMapping=T.ACESFilmicToneMapping;renderer.toneMappingExposure=1.12;
 renderer.shadowMap.enabled=true;renderer.shadowMap.type=T.PCFSoftShadowMap;renderer.shadowMap.autoUpdate=false;renderer.shadowMap.needsUpdate=true;
 applyGraphicsProfile(renderer,graphicsSettings.profile(),window.devicePixelRatio,{managePixelRatio:false});
 scene=new T.Scene();scene.matrixAutoUpdate=false;applyLighting=createMallLighting(scene,renderer);
 camera=new T.PerspectiveCamera(69,1,cameraNear,cameraFar);camera.rotation.order='YXZ';
 modernWorld=new T.Group();modernWorld.name='Galleria and modern neighborhood';modernWorld.matrixAutoUpdate=false;scene.add(modernWorld);
 bikeWorld=new T.Group();bikeWorld.name='1990s red bicycle';bikeWorld.visible=bikeAvailable();modernWorld.add(bikeWorld);
 showBike=createBikeModel(bikeWorld);syncBike();
 T.DefaultLoadingManager.onLoad=()=>{dirty=true;renderer.shadowMap.needsUpdate=true};
 model=buildMall(modernWorld);model.setHayvenhurstRevealed(isHayvenhurstRevealed());model.setChristmas(timeChoice.value==='xmas');model.setSnow(timeChoice.value==='xmas');motors=createMotorcars(scene);
 cars.forEach((car,slot)=>showCar(slot));
 bikeWorld.userData.noWorldDamage=true;
 rampModel=createRampModel(scene);rampModel.root.userData.noWorldDamage=true;
 executiveLift=createExecutiveLift(modernWorld);executiveLift.setHeight(towerLiftY);
 wilderness=createWilderness(scene);
 createLosEncinosPark(scene).group.userData.noWorldDamage=true;
 encinoOakModel=createEncinoOak(scene);encinoOakModel.group.userData.noWorldDamage=true;
 retrowaveEnvironment=createRetrowaveEnvironment(scene);
 cinemaSlideshow=createCinemaSlideshow({titleImage:$('projected-title'),showProjection:image=>model.showProjection(image)});
 changeFinish(finishChoice.value,true);ready=true;
 if(document.fonts){
  Promise.allSettled(shopFontFamilies.map(family=>document.fonts.load('72px "'+family+'"'))).then(()=>{
   model.redrawStorefrontSigns();dirty=true;
  });
 }
 graphicsViewport=createGraphicsViewport({canvas,renderer,
  pixelRatio:()=>graphicsPixelRatio(graphicsSettings.profile(),window.devicePixelRatio),
  onResize:(w,h)=>{camera.aspect=w/h;projectView();dirty=true},
  onError:()=>{pauseGraphics();showGraphicsRecovery({phase:'unavailable'})}
 });
 graphicsLifecycle=createGraphicsLifecycle({canvas,renderer,onPause:pauseGraphics,onStatus:showGraphicsRecovery,
  onRestore:()=>{
   applyGraphicsProfile(renderer,graphicsSettings.profile(),window.devicePixelRatio,{managePixelRatio:false});
   model.restoreSigns();
   graphicsViewport.resume({force:true});renderer.shadowMap.needsUpdate=true;
   releaseMovement();prevTime=performance.now();dirty=true;ready=true;
  },
  onFallback:()=>{graphicsViewport.dispose();openStillViews()}
 });
 const resize=()=>{if(ready)graphicsViewport.request()};
 new ResizeObserver(resize).observe(canvas);
 window.addEventListener('resize',resize);window.visualViewport?.addEventListener('resize',resize);
 graphicsViewport.resizeNow();
}
const gaze=new T.Vector3();
function positionCarCamera(car){
 if(car.power==='ghost'){
  const sn=Math.sin(car.yaw),cs=Math.cos(car.yaw);
  camera.position.set(x-sn*6.5,3.7,z+cs*6.5);
  camera.lookAt(gaze.set(x+sn*3,1.2,z-cs*3));return;
 }
 if(car.camera?.type==='ladder'){
  const pose=ladderCameraPose(car,ladderLookYaw,ladderLookPitch),[cx,cz]=world([car.x,car.z]);
  camera.position.set(cx+pose.offset[0],car.y+pose.offset[1],cz+pose.offset[2]);
  camera.rotation.set(pose.pitch,pose.yaw,0,'YXZ');return;
 }
 const body=carBody(car),extraLength=body.halfLength-2.18,extraHeight=body.height-1.55;
 const sn=Math.sin(yaw),cs=Math.cos(yaw),garage=inRect(car.x,car.z,northGarageBounds);
 if(isFlying(car)||car.camera?.type==='aircraft'){
  const aircraft=car.camera?.type==='aircraft',arm=aircraft?car.camera.followDistance:7.4,base=aircraft?2.2:1.1,height=aircraft?car.camera.followHeight:3.3;
  let distance=arm;
  for(let d=1;d<=arm;d+=.35){
   const [a,b]=grid([x-sn*d,z+cs*d]),h=y+base+(height-base)*d/arm;
   if(vehicleSolidHeight(a,b,in2000s(),inWilderness())+.22>=h&&
    (inWilderness()||!worldDamage.clears(a,b,h,.2))||!inWilderness()&&barrysCarBlocked(a,b,h,0,.2)){distance=Math.max(.8,d-.4);break}
  }
  if(aircraft&&distance<body.halfLength+.75){
   const forward=body.halfLength+.18;
   camera.position.set(x+sn*forward,y+body.driverEye,z-cs*forward);
   camera.rotation.set(car.pitch-.055,-yaw,0,'YXZ');return;
  }
  camera.position.set(x-sn*distance,y+base+(height-base)*distance/arm,z+cs*distance);
  camera.lookAt(gaze.set(x+sn*3.4,y+(aircraft?car.camera.targetHeight:1.0),z-cs*3.4));return;
 }
 // Use a driver's-eye view under low ceilings. A tail camera would pass through the deck above.
 const underground=car.y<-.22&&(onParkingDrive(car.x,car.z)||inRect(car.x,car.z,lowerParking));
 const historicCeiling=losEncinosCeiling(car.x,car.z,car.y);
 const passageCeiling=inWilderness()?historicCeiling:Math.min(historicCeiling,freewayPassageCeiling(car.x,car.z),basinDamCeiling(car.x,car.z),northRetailCeiling(car.x,car.z,car.y,{vehicle:true}),twentyVideoCeiling(car.x,car.z,car.y,{vehicle:true}),airportHouseCeiling(car.x,car.z,car.y,{vehicle:true}),collettHouseCeiling(car.x,car.z,car.y,{vehicle:true}),isHayvenhurstRevealed()?ranchCeiling(car.x,car.z,car.y,{vehicle:true}):Infinity,isHayvenhurstRevealed()?endHouseCeiling(car.x,car.z,car.y,{vehicle:true}):Infinity,valleyCollegeCeiling(car.x,car.z,car.y,{vehicle:true}),fashionSquareCeiling(car.x,car.z,car.y,{vehicle:true}));
 const underpass=Number.isFinite(passageCeiling)&&car.y+body.height<passageCeiling;
 const covered=underpass||(!inWilderness()&&((garage&&car.y<northRoofLaunch.roof-.18)||underground));
 if(covered){
  // The movie vehicles have solid lightweight cabins. In covered parking,
  // their forward view sits just beyond the body instead of inside its mesh.
  const forward=car.body?body.halfLength+.18:.70;
  camera.position.set(x+sn*forward,y+(body.driverEye??(car.body?1.72:1.48)),z-cs*forward);
  camera.rotation.set(car.pitch-.055,-yaw,0,'YXZ');return;
 }
 let distance=4.95+Math.max(0,extraLength)*1.45;
 // Shorten the chase arm near a portal, parapet or grade change.
 for(let d=1;d<=distance;d+=.45){
  const [a,b]=grid([x-sn*d,z+cs*d]);
  if(car.airborne)break;
  const h=vehicleGroundHeight(a,b,y,{modern:in2000s(),wilderness:inWilderness(),bodyHeight:body.height});
  const cameraY=y+1.45+Math.max(0,extraHeight)*.55+d*.31;
  const cameraWall=groundCameraSolidHeight(a,b,in2000s(),inWilderness(),true)+.15>=cameraY&&
   (inWilderness()||!worldDamage.clears(a,b,cameraY,.15))||!inWilderness()&&barrysCarBlocked(a,b,cameraY,0,.15);
  const groundBlocked=h===null||Math.abs(h-y)>1.55;
  if(groundBlocked||cameraWall){distance=Math.max(1.1,d-.44);break}
 }
 // A short arm would look directly into these opaque cabins or roof equipment.
 // Keep the same clear forward view used in covered parking until there is
 // enough room behind the longer body for the chase camera.
 if(car.body&&distance<body.halfLength+.75){
  const forward=body.halfLength+.18;
  camera.position.set(x+sn*forward,y+(body.driverEye??1.72),z-cs*forward);
  camera.rotation.set(car.pitch-.055,-yaw,0,'YXZ');return;
 }
 camera.position.set(x-sn*distance,y+1.45+Math.max(0,extraHeight)*.55+distance*.31,z+cs*distance);
 camera.lookAt(gaze.set(x+sn*3.15,y+1.06+Math.max(0,extraHeight)*.25+3.15*Math.sin(car.pitch),z-cs*3.15));
}
function lightingArea(gx,gz){
 if(inWilderness()||(driving>=0&&isFlying(cars[driving])))return 'outdoor';
 if(insideGymnasticsBuilding(gx,gz,y))return 'interior';
 if(gelsonsInside(gx,gz,y))return 'gelsons-market';
 if(montanaBankInside(gx,gz,y))return 'ventura-bank';
 if(Math.abs(y)<.34&&insideAnimationStudio(gx,gz))return 'animation-studio';
 if(in2000s()&&insideTowerRecords(gx,gz,y))return 'record-store';
 return isOutside(gx,gz)?'outdoor':y<-.5?'lower':'interior';
}
let prevTime=0;
function tick(time){
 requestAnimationFrame(tick);
 if(restartingGame){prevTime=time;return}
 const graphicsActive=ready&&!document.hidden&&!graphicsContextLost();
 if(cinemaSlideshow?.advance(time,graphicsActive&&!inWilderness()&&!in2000s()&&!panel.open))dirty=true;
 const dt=Math.min(.05,Math.max(0,(time-prevTime)/1000));prevTime=time;
 vehicleUnlockUI.advance(dt);
 if(!graphicsActive)return;
 if(panel.open&&!$('tribute-content').hidden)return;
 advanceTowerRide(dt);
 const ridingGlass=!towerRide&&atLiftElevation()&&liftMoving()&&Math.abs(y-liftY)<.08&&inCabin(...grid([x,z]));
 const riding=!!towerRide||ridingGlass;
 if(!ridingGlass)glassLiftDistance=0;
 if(!inWilderness()&&!in2000s()&&liftMoving()){
  const remaining=liftTarget-liftY,beforeLiftY=liftY;
  liftY=Math.abs(remaining)<=dt*1.95?liftTarget:liftY+Math.sign(remaining)*dt*1.95;
  model.moveCabin(liftY);if(ridingGlass){y=liftY;glassLiftDistance+=Math.abs(liftY-beforeLiftY)}dirty=true;
  if(ridingGlass&&liftY===liftTarget){if(glassLiftDistance>=.5)recordInteraction('ride-glass-lift');glassLiftDistance=0}
 }
 if(!panel.open&&driving>=0){
  const car=cars[driving];
  const controls={forward:pressed('KeyW','ArrowUp')||held.has('forward'),reverse:pressed('KeyS','ArrowDown')||held.has('back'),
   left:pressed('KeyA','ArrowLeft')||held.has('left'),right:pressed('KeyD','ArrowRight')||held.has('right'),brake:keys.has('KeyB')||held.has('brake'),
   rise:pressed('KeyR','PageUp')||held.has('rise'),descend:pressed('KeyC','PageDown')||held.has('descend'),
   forwardSpeedScale:tapSpeeds.multiplier('forward'),reverseSpeedScale:tapSpeeds.multiplier('reverse'),
   riseSpeedScale:tapSpeeds.multiplier('rise'),descendSpeedScale:tapSpeeds.multiplier('descend')};
  if(car.speed||car.airborne||isFlying(car)||car.flightBlend>0||car.powerCooldown>0||controls.forward||controls.reverse){
   const beforeX=car.x,beforeZ=car.z,wasAirborne=car.airborne;
   const before=[car.x,car.z,car.y,car.yaw,car.pitch,car.roll,car.flightBlend,car.flightMode,car.flightStatus,car.speed,car.driftActive,Math.ceil(car.powerCooldown||0)];
   advanceCar(car,controls,dt,finishChoice.value==='brick',vehicleObstacle,inWilderness(),in2000s());
   const changed=[car.x,car.z,car.y,car.yaw,car.pitch,car.roll,car.flightBlend,car.flightMode,car.flightStatus,car.speed,car.driftActive,Math.ceil(car.powerCooldown||0)].some((value,i)=>value!==before[i]);
   if(changed)showCar(driving);
   discoveryObserver.recordDriving(driving,Math.hypot(car.x-beforeX,car.z-beforeZ)*.31);
   if(!wasAirborne&&car.airborne&&car.jumpKind!=='turbo'&&car.jumpKind!=='dam'&&
    (car.jumpKind!=='ramp'||beforeX>=northRoofLaunch.start&&beforeX<=northRoofLaunch.lip&&beforeZ>northRoofLaunch.north&&beforeZ<northRoofLaunch.south))recordDiscovery('eggs','roof-jump');
   [x,z]=world([car.x,car.z]);y=car.y;yaw=car.yaw;dirty=dirty||changed;
  }
 }else if(!panel.open&&bike.active()){
  const forward=forwardInput();
  const turn=Number(pressed('KeyD','ArrowRight')||held.has('right'))-Number(pressed('KeyA','ArrowLeft')||held.has('left'));
  if(bike.advance(dt,forward,turn,keys.has('KeyB')||held.has('brake'),finishChoice.value==='brick',otherObstacle,
   forward?tapSpeeds.multiplier(forward>0?'forward':'reverse'):1)){
   bikePose();syncBike();dirty=true;
  }
 }else if(!panel.open&&gymRope.active()){
  advanceGymRope(dt);
 }else if(!panel.open){
  const f=forwardInput();
  const r=Number(keys.has('KeyD')||held.has('right')||strafeMouse&&keys.has('ArrowRight'))-
   Number(keys.has('KeyA')||held.has('left')||strafeMouse&&keys.has('ArrowLeft'));
  const turn=strafeMouse?0:Number(keys.has('ArrowRight'))-Number(keys.has('ArrowLeft'));
  const tilt=Number(keys.has('PageUp'))-Number(keys.has('PageDown'));
  if(tilt){pitch=clampPitch(pitch+tilt*dt*1.25);dirty=true}
  if(turn){yaw+=turn*dt*1.55;dirty=true}
  const stride=wheel.advance(dt);
  if(walkFov!==69&&(riding||f||r||turn||stride||pointer!==null))leavingPhoto=true;
  if(leavingPhoto){
   const decay=Math.exp(-dt*9);walkFov=69+(walkFov-69)*decay;lensShift*=decay;
   if(Math.abs(walkFov-69)<.05){walkFov=69;lensShift=0;leavingPhoto=false}
   projectView();dirty=true;
  }
  if(!boothReturn&&!riding&&(f||r||stride)){
   const speed=walkingPace(f)*2.9*dt/Math.max(1,Math.hypot(f,r));
   const ahead=f*speed+stride,side=r*speed;
   const dx=ahead*Math.sin(yaw)+side*Math.cos(yaw),dz=-ahead*Math.cos(yaw)+side*Math.sin(yaw);
   const n=Math.max(1,Math.ceil(Math.hypot(dx,dz)/.07));for(let i=0;i<n;i++)if(step(dx/n,dz/n))break;dirty=true;
  }
 }
 if(!inWilderness()&&!in2000s()&&scanStart!==null){
  const phase=Math.max(0,Math.min(1,(time-scanStart)/1100));
  model.setBotScan(phase);dirty=true;if(phase===1)scanStart=null;
 }
 if(!inWilderness()&&!in2000s()&&model.windowBooth.advance(dt))dirty=true;
 const [gx,gz]=grid([x,z]),frame=Math.floor(time/300);
 // Follow the actual room in each era, including the relocated 1990s Time-Out.
 if(!inWilderness()&&!panel.open&&graphicsSettings.profile().animateArcadeScreens&&frame!==lastArcadeFrame&&
  (insideCastleArcade(gx,gz,y)||!in2000s()&&Math.abs(y-2*RISE)<.35&&inside(gx,gz,arcadeForEra(finishChoice.value).block.poly))){
  model.refreshScreens(frame);lastArcadeFrame=frame;dirty=true;
 }
 if(Math.abs(eyeY-y)>.001){eyeY+=(y-eyeY)*(1-Math.exp(-dt*16));dirty=true}
 else eyeY=y;
 if(!panel.open&&motors?.advance(dt))dirty=true;
 updateProgress(time);
 if(worldDamage.revision!==damageRevision){damageRevision=worldDamage.revision;pendingDamageShadow=true;dirty=true}
 if(pendingDamageShadow&&time>=nextDamageShadow){renderer.shadowMap.needsUpdate=true;pendingDamageShadow=false;nextDamageShadow=time+250;dirty=true}
 if(dirty){
  const area=lightingArea(gx,gz);
  // Broken walls can open a new sightline from the enclosed shopping floors.
  model.setFreewayVisible(in2000s()||area==='outdoor'||gx<0||gz<57||gz>425||worldDamage.stats.activeCells>0);
  applyLighting(timeChoice.value,area,finishChoice.value==='photo',inWilderness());
  if(driving>=0)positionCarCamera(cars[driving]);
  else if(bike.active()){
   const side=bike.s.mode==='pushing'?-.27:0,back=bike.s.mode==='pushing'?.54:.49;
   camera.position.set(x+Math.cos(yaw)*side-Math.sin(yaw)*back,y+(side?1.60:1.47),z+Math.sin(yaw)*side+Math.cos(yaw)*back);
   camera.rotation.set(pitch,-yaw,0,'YXZ');
  }else{camera.position.set(x,eyeY+(boothReturn?1.18:1.64),z);camera.rotation.set(pitch,-yaw,0,'YXZ')}
  updateLabels();renderer.render(scene,camera);
  if(graphicsContextLost())return;
  dirty=false;if(first){$('loading').hidden=true;first=false;if(mobileGuard)setTimeout(mobileGuard.clear,20000)}
 }
 updateTributePrompt(time);
 if(sound.enabled&&!panel.open){
  sound.update(gx,gz,y,in2000s()||isOutside(gx,gz),!inWilderness()&&insideCastleArcade(gx,gz,y),timeTravel.era);
 }
}
const settings=new URLSearchParams(window.location.search);
changeTime(settings.get('time')||root.dataset.initialTime);
const initialFinish=settings.get('finish')||root.dataset.initialFinish||'1980s';
changeFinish(['1990s','photo'].includes(initialFinish)?'photo':['2000s','modern'].includes(initialFinish)?'modern':'brick');
function linkedPlace(id){
 const cartoon=cartoonVehicleStops.find(p=>p.id===id);if(cartoon)return cartoon;
 if(id===hayvenhurstMailboxStop.id)return hayvenhurstMailboxStop;
 if(id===retrowaveHorizon.id)return retrowaveHorizon;
 if(id===modernChristmasCourt.id&&timeChoice.value==='xmas')return modernChristmasCourt;
 if(id===christmasCourt.id&&timeChoice.value==='xmas')return christmasCourt;
 if(id===roofServiceLanding.id)return roofServiceLanding;
 if(id==='felix-pinball'||id==='thunder-blade')return {...places.find(p=>p.id==='canyon-flight'),finish:id==='felix-pinball'?'brick':'photo'};
 const place=modernPlaces.find(p=>p.id===id)||movieById.get(id)||(id===publicPhones.id?publicPhones:null)||places.find(p=>p.id===id);
 return placeForEra(place,finishChoice.value);
}
const requestedPast=initialFinish==='1800s'||window.location.hash==='#1800s';
const initialPlace=linkedPlace(window.location.hash.slice(1)||root.dataset.start);
go(requestedPast?deloreanStop:in2000s()&&(!initialPlace||legacyPlace(initialPlace))?modernPlaces[0]:initialPlace||places[0],false);
if(requestedPast)travelNotice('Enter the DeLorean to unlock the 1880s.','A new visit begins beside the time machine. Press Space or tap Drive DeLorean to activate the time circuits.');
window.addEventListener('hashchange',()=>{
 const destination=linkedPlace(window.location.hash.slice(1));
 if(destination&&!go(destination,false))updateBookmark();
});
function openStillViews(){
 if(usingStillViews)return;
 usingStillViews=true;ready=false;graphicsLifecycle?.dispose();graphicsViewport?.dispose();graphicsSettings.refresh({available:false});
 cinemaSlideshow?.dispose();cinemaSlideshow=null;
 const sheet=new Image(),still=$('store-still'),notice=$('loading');
 const views=['elevator-court','inside-comic-city','inside-kb-toys','inside-foot-locker','inside-millers-outpost',
  'inside-software-etc','inside-metropolis-clothing','inside-sam-goody','inside-radio-shack',
  'theatre',null,null,'comic-city','arcade','arcade-floor','arcade-fighters','arcade-favorites'];
 const plazaIds=['lower-plaza','peye-mcflys','lower-parking','north-parking','may-north-entrance','robinsons-bikes','robinsons-counters','atrium'];
 const weatherModes=['day','night','cloudy','sunset'];
 const sunsetViews=['drive','north-coupe','freeway-ramps','west-parking-drive','bike-trip','motor-inn-777',
  'north-parking','may-north-entrance','robinsons-bikes','north-garage-stairs','north-garage-landing','valley-executive-tower',
  'camarillo-renovated','camarillo-original','corner-sign','intersection'];
 const extraViews=new Map();
 const roofHops=new Map([
  [roofAccess.id,[roofSkylight,'Visit the skylight']],
  [roofSkylight.id,[roofServiceLanding,'Visit the roof cabinet']],
  [roofServiceLanding.id,[roofSkylight,'Back to the skylight']]
 ]);
 // Keep roof destinations available without showing obsolete catwalk stills.
 const roofNext=$('roof-next');
 roofNext.onclick=()=>{const next=roofHops.get(viewId);if(next)go(next[0])};
 redrawStill=()=>{
  if(inWilderness()){
   still.hidden=true;roofNext.hidden=true;notice.classList.remove('still-notice');
   notice.textContent='The 1880s trail and oak landscape need WebGL. Choose another era to return to the Galleria.';return;
  }
  if(viewId===hayvenhurstMailboxStop.id||!isHayvenhurstRevealed()&&hayvenhurstHouseIds.includes(viewId)){
   still.hidden=true;roofNext.hidden=true;notice.classList.remove('still-notice');
   notice.textContent='The Hayvenhurst mailbox needs the 3D view. Walk to the end of Hayvenhurst and press Space at the mailbox to reveal the three homes.';return;
  }
  // Old Christmas stills predate the opaque snow roof and white landscape.
  // Keep the current guide/directory usable without showing those old views.
  if(timeChoice.value==='xmas'&&!$('xmas-'+viewId+'-files')?.dataset.currentXmas){
   still.hidden=true;roofNext.hidden=true;notice.classList.remove('still-notice');
   notice.textContent='The snow-covered Christmas scene needs WebGL. Choose another time of day for available still views, or open Directory to explore.';return;
  }
  if(insideCastlePark(...grid([x,z]),y)){
   still.hidden=true;roofNext.hidden=true;notice.classList.remove('still-notice');
   notice.textContent='Castle Park’s castle and miniature-golf gardens need WebGL. The Region map shows its location. Inside the castle, Arcade lineup lets you browse both decades and play Felix pinball or Thunder Blade.';return;
  }
  if(viewId===towerRoofStop.id||viewId===towerLobbyStop.id||viewId===towerEntranceStop.id){still.hidden=true;notice.classList.remove('still-notice');notice.textContent='The tower elevator and bird’s-eye view need WebGL. Use the view selector to return to the Galleria or outside.';return}
  if(cartoonVehicleStops.some(p=>p.id===viewId)){
   still.hidden=true;roofNext.hidden=true;notice.classList.remove('still-notice');
   notice.textContent='The Flintstones and Jetsons cars on the top north-garage roof need the 3D view. The visitor guide explains where to find them and how to drive or fly.';return;
  }
  const retrowave=timeChoice.value==='retrowave';
  const skyFile=timeChoice.value==='xmas'?null:$((retrowave?'retro-':'sky-')+viewId+'-files');
  const skyEras=(retrowave?skyFile?.dataset.retroEras:skyFile?.dataset.skyEras)?.split(' ')||[],skyRow=skyEras.indexOf(finishChoice.value);
  const currentSky=skyRow>=0?skyFile:null;
  if(skyFile&&!currentSky){
   still.hidden=true;roofNext.hidden=true;notice.classList.remove('still-notice');
   notice.textContent=viewId==='modern-corner'?'The fountain plaza belongs to the 2000s. Choose that era to view it.':'This still view belongs to the earlier Galleria. Open Directory for destinations in this era.';return;
  }
  if(retrowave&&!currentSky){
   still.hidden=true;roofNext.hidden=true;notice.classList.remove('still-notice');
   notice.textContent='Retrowave needs WebGL here. Choose Ventura & Sepulveda or Across Ventura Boulevard in the Directory for current still views.';return;
  }
  const junctionView=$(viewId+'-files')?.dataset.junction;
  const modernStill=currentSky||$(viewId+'-files')?.dataset.eraModern||$('xmas-'+viewId+'-files')?.dataset.eraModern;
  if(in2000s()&&!junctionView&&!modernStill&&viewId!==venturaDiningStop.id&&viewId!==gelsonsMarket.interiorStop.id&&viewId!==houseOfBilliards.interiorStop.id&&viewId!==blockbusterVideo.interiorStop.id&&!streetLandmarks.some(site=>site.visitorStop.id===viewId)){still.hidden=true;notice.classList.remove('still-notice');notice.textContent='The 2000s walkthrough needs WebGL. Open Directory to explore its layout and destinations.';return}
  if(['time-machine','ghostbusters-car','a-team-van','airwolf','courtyard-marriott'].includes(viewId)){
   still.hidden=true;roofNext.hidden=true;notice.classList.remove('still-notice');
   notice.textContent=viewId==='courtyard-marriott'?'The neighborhood landmarks need WebGL. Open Directory for the main starting points.':'Special vehicles wait near landmarks around the map and need WebGL. Open Exploration to see your unlocked vehicles and next reward.';return;
  }
  if(['bike-trip','robinsons-bikes'].includes(viewId)){
   still.hidden=true;roofNext.hidden=true;notice.classList.remove('still-notice');
   notice.textContent=bikeAvailable()?'The 1990s bicycle ride needs WebGL. The controls reference explains how to ride.':'Bicycles are available only in the 1990s. Open Directory to explore this era.';return;
  }
  if(['arcade','arcade-floor','arcade-fighters','arcade-favorites','canyon-flight'].includes(viewId)){
   still.hidden=true;roofNext.hidden=true;notice.classList.remove('still-notice');
   notice.textContent='The '+arcadeEraLabel(finishChoice.value)+' arcade walkthrough needs WebGL. Choose Arcade lineup to see the current cabinets and their artwork.';
   return;
  }
  // The old baked image contains the previous shared tenant and merchandise.
  // Keep the current collection browsable without displaying that obsolete image.
  const changedShop=retailRooms.find(room=>room.view.id===viewId||room.slug===viewId);
  if(changedShop||['valley-shopping','robinsons-electronics'].includes(viewId)){
   still.hidden=true;roofNext.hidden=true;notice.classList.remove('still-notice');
   const name=changedShop?suiteName(changedShop.id,finishChoice.value)||'storefront':'shop displays';
   notice.textContent='The updated '+name+' walkthrough needs WebGL. '+(currentShop?'Use Browse shelves to explore this era’s collection.':'Open Directory to visit the shops in this era.');
   return;
  }
  const next=roofHops.get(viewId);
  roofNext.hidden=!next;if(next)roofNext.textContent=next[1];
  if(next||viewId==='liquid-metal'||movieById.get(viewId)?.roof){still.hidden=true;notice.classList.remove('still-notice');notice.textContent='Walk freely across the roof and skylight in the 3D view. WebGL is needed here; Directory shows the roof layout.';return}
  const stillPlace=places.find(place=>place.id===viewId)||modernPlaces.find(place=>place.id===viewId);
  const outdoorStill=!currentSky&&timeChoice.value!=='day'&&timeChoice.value!=='xmas'&&
   stillPlace?.outdoor!==false&&lightingArea(...grid([x,z]))==='outdoor';
  if(outdoorStill){
   still.hidden=true;roofNext.hidden=true;notice.classList.remove('still-notice');
   notice.textContent='The updated '+timeChoice.value+' sky needs WebGL here. Choose Ventura & Sepulveda or Across Ventura Boulevard for current still views.';return;
  }
  const holidayFile=timeChoice.value==='xmas'?$('xmas-'+viewId+'-files'):null;
  const courtyard=viewId==='elevator-court',weather=!holidayFile&&!currentSky&&(courtyard||viewId==='ventura-view');
  const plazaIndex=holidayFile||currentSky||$(viewId+'-files')?.dataset.standalone==='true'?-1:plazaIds.indexOf(viewId),originalFinish=finishChoice.value==='brick';
  const sunsetKey=viewId==='camarillo-tunnel'?(originalFinish?'camarillo-original':'camarillo-renovated'):viewId;
  const sunsetIndex=timeChoice.value==='sunset'&&!junctionView&&!currentSky?sunsetViews.indexOf(sunsetKey):-1;
  const sheetId=weather?'weather-files':sunsetIndex!==-1?'street-sunset-files':plazaIndex!==-1?'plaza-files':viewId+'-files';
  const asset=(holidayFile||currentSky||$(sheetId))?.dataset,extra=!isHayvenhurstRevealed()&&asset?.lockedModel||asset?.model;
  const localWeather=!!asset?.times,eraWeather=asset?.times==='era';
  still.classList.toggle('rendered-light',!!holidayFile||!!currentSky||weather||localWeather||sunsetIndex!==-1||viewId==='cinema-screen');
  let i=views.indexOf(viewId);
  if(viewId==='theatre')i=originalFinish?10:9;
  if(viewId==='elevator-court'&&originalFinish)i=11;
  if(extra&&!extraViews.has(extra)){
   const img=new Image();extraViews.set(extra,img);img.onload=redrawStill;img.src=extra;
  }
  const separate=extraViews.get(extra);
  if(!extra&&i>=0&&!sheet.src)sheet.src=root.dataset.fallbackViews;
  const available=extra?separate?.naturalWidth>0:i>=0&&sheet.naturalWidth>0;
  still.hidden=!available;notice.classList.toggle('still-notice',available);
  notice.textContent=available?'Still view · Walking and driving require WebGL':'Walking and driving require WebGL. Open the directory to visit the shops.';
  if(!available)return;
  const w=still.clientWidth,h=still.clientHeight;if(!w||!h)return;
  still.width=w;still.height=h;
  if(currentSky&&separate?.naturalWidth){
   const sw=separate.naturalWidth/(retrowave?1:4),sh=separate.naturalHeight/skyEras.length;
   const moment=retrowave?0:Math.max(0,weatherModes.indexOf(timeChoice.value)),scale=Math.min(w/sw,h/sh);
   const dw=sw*scale,dh=sh*scale,ctx=still.getContext('2d');
   ctx.fillStyle='#182337';ctx.fillRect(0,0,w,h);
   ctx.drawImage(separate,moment*sw,skyRow*sh,sw,sh,(w-dw)/2,(h-dh)/2,dw,dh);return;
  }
  if(separate?.naturalWidth&&(weather||localWeather||sunsetIndex!==-1||plazaIndex!==-1)){
   const columns=localWeather&&!eraWeather?2:4,rows=weather?3:sunsetIndex!==-1?Math.ceil(sunsetViews.length/columns):2;
   const sw=separate.naturalWidth/columns,sh=separate.naturalHeight/rows;
   const moment=timeChoice.value==='xmas'?1:Math.max(0,weatherModes.indexOf(timeChoice.value));
   const index=weather?(courtyard?(originalFinish?1:0):2)*4+moment:localWeather?moment+(eraWeather&&originalFinish?4:0):sunsetIndex!==-1?sunsetIndex:plazaIndex;
   const scale=Math.max(w/sw,h/sh),dw=sw*scale,dh=sh*scale;
   still.getContext('2d').drawImage(separate,(index%columns)*sw,Math.floor(index/columns)*sh,sw,sh,(w-dw)/2,(h-dh)/2,dw,dh);return;
  }
  if(separate?.naturalWidth){
   const paired=asset.paired==='true';
   const threeEras=asset.eras==='all-developed',modernPair=asset.eras==='historic-modern';
   const columns=threeEras?3:modernPair?2:1;
   const column=threeEras?(in2000s()?2:originalFinish?0:1):Number(modernPair&&in2000s());
   const sw=separate.naturalWidth/columns,sh=separate.naturalHeight/(paired?2:1);
   const scale=Math.min(w/sw,h/sh);
   const dw=scale*sw,dh=scale*sh,ctx=still.getContext('2d');
   ctx.fillStyle='#2b302c';ctx.fillRect(0,0,w,h);ctx.drawImage(separate,column*sw,paired&&originalFinish?sh:0,sw,sh,(w-dw)/2,(h-dh)/2,dw,dh);return;
  }
  const sw=sheet.naturalWidth/3,sh=sheet.naturalHeight/Math.ceil(views.length/3);
  const scale=Math.max(w/sw,h/sh),dw=sw*scale,dh=sh*scale;
  still.getContext('2d').drawImage(sheet,i%3*sw,Math.floor(i/3)*sh,sw,sh,(w-dw)/2,(h-dh)/2,dw,dh);
 };
 sheet.onload=redrawStill;
 new ResizeObserver(redrawStill).observe(canvas);redrawStill();
}
function start3D(){
 mobileGuard?.begin();
 try{initialise();requestAnimationFrame(tick)}catch(error){mobileGuard?.clear();console.error(error);openStillViews()}
}
if(mobileGuard)window.addEventListener('pagehide',mobileGuard.clear);
if(mobileGuard?.interrupted()){
 showGraphicsRecovery({phase:'unavailable'});
 $('graphics-recovery-message').textContent='The last 3D start was interrupted.';
 $('graphics-recovery-detail').textContent='Try again with Performance graphics or browse the still views.';
 const retry=$('graphics-recovery-settings');
 retry.textContent='Try 3D again';
 function resume(){
  showGraphicsRecovery({phase:'ready'});
  retry.textContent='Graphics settings';retry.onclick=()=>openPanel('graphics');
  $('graphics-recovery-still').onclick=()=>graphicsLifecycle?.useStillViews();
 }
 retry.onclick=()=>{resume();graphicsSettings.select('performance');$('loading').hidden=false;start3D()};
 $('graphics-recovery-still').onclick=()=>{resume();openStillViews()};
}else start3D();
