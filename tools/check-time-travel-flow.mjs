// Runs the actual controller functions from walk.mjs without a browser or GPU.
// DOM and renderer adapters expose state only. Geometry, collision, vehicle
// motion, era decisions and wilderness construction come from production code.
import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
import vm from 'node:vm';
import * as T from '../dist/vendor/three.module.min.js';
import * as travel from '../dist/time-travel.mjs';
import * as plan from '../dist/plan.mjs';
import * as driving from '../dist/driving.mjs';
import {createVehicleObstacleIndex} from '../dist/vehicle-obstacle-index.mjs';
import * as nature from '../dist/wilderness.mjs';
import {venturaTrailZ} from '../dist/ventura-trail.mjs';
import * as modern from '../dist/modern-galleria-plan.mjs';
import * as tower from '../dist/executive-tower-plan.mjs';
import {roofAccess,roofSkylight,roofServiceLanding,isOnMallRoof} from '../dist/roof-walk.mjs';
import * as district from '../dist/district-plan.mjs';
const {regionalPlaces}=district;
import {deloreanHome,deloreanStop} from '../dist/delorean.mjs';
import {archiveViews} from '../dist/visits.mjs';
import {movieStops,movieById,filmObstacle,publicPhones} from '../dist/movie-locations.mjs';
import {christmasCourt,holidayObstacle} from '../dist/holiday-court.mjs';
import {modernChristmasCourt,modernNorthernCourt,modernChristmasDisplay,modernHolidayObstacle} from '../dist/modern-holiday-court-plan.mjs';
import {protectorStop,nearProtector} from '../dist/protector-display.mjs';
import {camarilloExit,freewayDeck,freewayPassageCeiling} from '../dist/freeway-plan.mjs';
import {arcadeEraLabel} from '../dist/arcade-art.mjs';
import {stockFor} from '../dist/store-stock.mjs';
import {createBikeTrip} from '../dist/bike-trip.mjs';
import {movieVehicleHomes,movieVehicleStops} from '../dist/movie-vehicles-plan.mjs';
import {getDirectoryPlaces,directoryMapPlaces} from '../dist/curated-directory.mjs';
import {createExplorationProgress} from '../dist/exploration-progress.mjs';
import {explorationCatalog} from '../dist/exploration-catalog.mjs';
import {northGarageBounds} from '../dist/north-parking.mjs';
import {robinsonsStairs} from '../dist/robinsons-stairs-plan.mjs';
import {venturaCenterZ,hayvenhurstRoad} from '../dist/road-grid.mjs';
import {valleyTributes} from '../dist/valley-tributes.mjs';
import {insideTowerRecords} from '../dist/tower-records-plan.mjs';
import {gelsonsMarket,gelsonsInside} from '../dist/gelsons-market-plan.mjs';
import {montanaBank,montanaBankInside} from '../dist/montana-bank-plan.mjs';
import {executiveParking,executiveParkingStops} from '../dist/executive-parking-plan.mjs';
import {neighborhoodStop,neighborhoodRetailStores,neighborhoodRetailStops} from '../dist/neighborhood-infill-plan.mjs';
import {northRetailSites,northRetailStops,northRetailCeiling} from '../dist/north-retail-plan.mjs';
import {valleyCollege,valleyCollegeStops,valleyCollegeContains,valleyCollegeAthleticsContains,valleyCollegeCeiling} from '../dist/valley-college-plan.mjs';
import {fashionSquare,fashionSquareStops,fashionSquareContains,fashionSquareInside,fashionSquareCeiling} from '../dist/fashion-square-plan.mjs';
import {vanNuysAirport,airportStops} from '../dist/van-nuys-airport-plan.mjs';
import {airwolfHome,airwolfStop} from '../dist/airwolf-plan.mjs';
import {cartoonVehicleStops} from '../dist/cartoon-vehicles-plan.mjs';
import {houseOfBilliards,insideHouseOfBilliards} from '../dist/house-of-billiards-plan.mjs';
import {blockbusterVideo,insideBlockbusterVideo} from '../dist/blockbuster-video-plan.mjs';
import {insideAnimationStudio} from '../dist/animation-studio-plan.mjs';
import {imperialRooftop,imperialRooftopHeight,imperialRooftopStop,imperialGloveStop} from '../dist/imperial-rooftop-plan.mjs';
import {insideCornerOffice} from '../dist/corner-office-plan.mjs';
import {createTapSpeed} from '../dist/tap-speed.mjs';
import {createCarMixtape} from '../dist/car-mixtape.mjs';
import {createRoofMixtapePlayer} from '../dist/roof-mixtape-player.mjs';
import {createGymRopeClimb} from '../dist/gymnastics-rope.mjs';
import {insideGymnasticsBuilding} from '../dist/gymnastics-plan.mjs';
import * as castleArcade from '../dist/castle-arcade-plan.mjs';
import * as castleGrounds from '../dist/castle-park-plan.mjs';
import {fireStationPlan} from '../dist/fire-station-plan.mjs';
import {ladderCameraPose} from '../dist/fire-truck-camera.mjs';
import {worldDamage} from '../dist/world-damage.mjs';
import {vehicleRamp,rampIntersectsFootprint} from '../dist/vehicle-ramp-plan.mjs';
import {abilityFor} from '../dist/vehicle-powers.mjs';
import {flightSolidHeight,vehicleSolidHeight,baseFlightSolidHeight,resetAirwolfMotion} from '../dist/delorean-flight.mjs';
import {groundCameraSolidHeight,cameraStreetFixture} from '../dist/car-camera-clearance.mjs';
import {regionalBounds} from '../dist/regional-roads-plan.mjs';
import {basinStops,basinLocationAt,basinDamCeiling} from '../dist/sepulveda-basin-plan.mjs';
import {regionalAccessStops,regionalAccessRoadAt} from '../dist/regional-access-plan.mjs';
import {genestaPark,genestaParkContains} from '../dist/genesta-park-plan.mjs';
import {encinoOakGroundBlocked} from '../dist/encino-oak-plan.mjs';
import {losEncinosPark,losEncinosParkContains,losEncinosGroundBlocked,losEncinosCeiling} from '../dist/los-encinos-plan.mjs';
import {airportHouse,airportHouseCeiling} from '../dist/airport-house-plan.mjs';
import {collettHouse,collettHouseCeiling} from '../dist/collett-house-plan.mjs';
import {barrysCars,barrysCarFootprint,barrysCarBlocked,nearbyBarrysCar} from '../dist/barrys-cars-plan.mjs';
import {twentyVideoCeiling} from '../dist/twenty-video-plan.mjs';
import {ranchCeiling} from '../dist/hayvenhurst-ranch-plan.mjs';
import {endHouseCeiling} from '../dist/hayvenhurst-end-house-plan.mjs';
import * as hayvenhurstReveal from '../dist/hayvenhurst-reveal.mjs';
import {setHudProperty,setHudAttribute} from '../dist/hud-updates.mjs';
import {createCompass} from '../dist/compass.mjs';
import {createLookGesture,lookDelta} from '../dist/touch-controls.mjs';

const source=await readFile(new URL('../dist/walk.mjs',import.meta.url),'utf8');
const html=await readFile(new URL('../dist/index.html',import.meta.url),'utf8');
const viewSelect=html.match(/<select[^>]*id="street-switch"[^>]*>([\s\S]*?)<\/select>/)?.[1];
assert(viewSelect,'The viewpoint control must exist');
const viewOptionValues=Array.from(viewSelect.matchAll(/<option value="([^"]+)"/g),match=>match[1]);
function controller(name,arrow=false){
 const marker=arrow?'const '+name+'=':'function '+name+'(';
 const start=source.indexOf(marker);
 assert(start>=0,'Missing production controller '+name);
 // Preserve complete production bodies, including one-line functions, nested
 // blocks, quoted text and comments. These controller bodies use no templates.
 // Named controllers may destructure their parameter (for example recovery
 // status). Its brace is not the beginning of the function body.
 const opening=source.indexOf('{',arrow?start:source.indexOf(')',start)+1);
 const semicolon=source.indexOf(';',start);
 if(arrow&&semicolon<opening)return source.slice(start,semicolon+1);
 let depth=0,quote=null,comment=null;
 for(let i=opening;i<source.length;i++){
  const ch=source[i],next=source[i+1];
  if(comment==='line'){if(ch==='\n')comment=null;continue}
  if(comment==='block'){if(ch==='*'&&next==='/'){comment=null;i++}continue}
  if(quote){if(ch==='\\'){i++;continue}if(ch===quote)quote=null;continue}
  if(ch==='/'&&next==='/'){comment='line';i++;continue}
  if(ch==='/'&&next==='*'){comment='block';i++;continue}
  if(ch==='\''||ch==='"'||ch==='`'){quote=ch;continue}
  if(ch==='{')depth++;
  if(ch==='}'&&--depth===0)return source.slice(start,i+1)+(arrow?';':'');
 }
 assert.fail('Missing controller terminator '+name);
}
const names=['travelNotice','syncTimeControls','walkHeight','enterWilderness','leaveWilderness',
 'updateBookmark','changeFinish','chooseEra','changeTime','showCar','driveMode','park','nearbyCar',
 'toggleCar','updateCarPrompt','nearbyLockedCar','inspectBarrysCar','isFlying','updateFlightControls','updateVehiclePowerControls','toggleFlightMode','otherObstacle','vehicleObstacle','returnToTrail','screenPortal','step','releaseMovement',
 'gymRopeAvailable','updateGymRopeControls','stopGymRope','useGymRope','advanceGymRope','lightingArea',
 'rampOccupied','rampEnvironment','activateCurrentVehiclePower','settleRampForEra','restoreDamagedScenery','syncSceneryRepair',
 'openVisit','openPanel','closeArcadeGames','settleEraPose','legacyPlace','mapPlaces','recordDiscovery','recordInteraction',
 'atHayvenhurstMailbox','openHayvenhurstMailbox',
 'onTowerRoof','inTowerLobby','setTowerCabin','syncViewChoice','updateTowerControls','useTowerLift','isOutside','streetLocation','nearestPlace','nearbyBrowseShop','updateLift',
 'advanceTowerRide','arriveTower','stopTowerRide','chooseView',
 'syncBike','bikePose','leaveBike','updateBikePad','bikePrompt','useBike','atCastleArcade','linkedPlace','positionCarCamera',
 'graphicsContextLost','pauseGraphics','showGraphicsRecovery'];
const pointerStart=source.indexOf("canvas.addEventListener('mousedown'"),pointerEnd=source.indexOf('const clampPitch=',pointerStart);
assert(pointerStart>=0&&pointerEnd>pointerStart,'The production pointer bindings must exist');
const pointerBinding=source.slice(pointerStart,pointerEnd);
assert(pointerBinding.includes("canvas.addEventListener('pointerup'")&&pointerBinding.includes('lookGesture.end(e)'),'Use complete production pointer ownership and release handlers');
const cleanupBindings=[source.match(/^window\.addEventListener\('blur',releaseMovement\);/m)?.[0],source.match(/^document\.addEventListener\('visibilitychange',[^\n]*releaseMovement[^\n]+/m)?.[0]];
assert(cleanupBindings.every(Boolean),'The production background cleanup bindings must exist');
const eraBindings=[
 source.match(/^for\(const button of eraButtons\)button\.onclick=[^\n]+/m)?.[0],
 source.match(/^finishChoice\.onchange=[^\n]+/m)?.[0],
 source.match(/^timeChoice\.onchange=[^\n]+/m)?.[0],
 source.match(/^\$\('reset'\)\.onclick=[^\n]+/m)?.[0],
 source.match(/^panel\.addEventListener\('close',[^\n]+/m)?.[0]
];
assert(eraBindings.every(Boolean),'The production era, lighting dropdown and reset handlers must exist');
const arcadeBindings=[
 source.match(/^\$\('canyon-start'\)\.addEventListener\('click',[^\n]+/m)?.[0],
 source.match(/^const pinball=createFelixPinball\(\$,\(\)=>\{[\s\S]+?^\}\);/m)?.[0]?.replace('const pinball=','globalThis.pinball=')
];
assert(arcadeBindings.every(Boolean),'Both production game-discovery callbacks must exist');
const inputHelpers=source.slice(source.indexOf('const tapSpeedKeys='),source.indexOf('const moveLabels='));
assert(inputHelpers,'Production movement helpers must exist');
const visitBindings=['visitActions','visitStops'].map(name=>source.match(new RegExp('^const '+name+'=[^\\n]+','m'))?.[0]);
assert(visitBindings.every(Boolean),'The production physical visit-action bindings must exist');
const mailboxStopBinding=source.match(/^const hayvenhurstMailboxStop=\{[\s\S]+?^ height:[^\n]+;/m)?.[0];
const mailboxStateBinding=source.match(/^setHayvenhurstRevealed\(progress\.has\('interactions',hayvenhurstRevealId\)\);/m)?.[0];
const mailboxActionBinding=source.match(/^\$\('hayvenhurst-mailbox-action'\)\.onclick=[^\n]+/m)?.[0];
assert(mailboxStopBinding&&mailboxStateBinding&&mailboxActionBinding,'The production mailbox bookmark, saved-state initialization and button binding must exist');
const controllerSource=inputHelpers+'\n'+controller('vehicleId',true)+'\n'+mailboxStopBinding.replace('const hayvenhurstMailboxStop=','globalThis.hayvenhurstMailboxStop=')+'\n'+mailboxStateBinding+'\n'+visitBindings.join('\n')+'\n'+names.map(name=>controller(name)).join('\n')+'\n'+controller('bikeAvailable',true)+'\n'+controller('go',true)+'\n'+eraBindings.join('\n')+'\n'+mailboxActionBinding+
 '\n'+arcadeBindings.join('\n')+'\n'+pointerBinding+'\n'+cleanupBindings.join('\n')+'\n'+controller('updateLabels').replace('function updateLabels(','function actualUpdateLabels(')+
 '\nglobalThis.flow={'+[...names,'bikeAvailable','go','actualUpdateLabels'].join(',')+'};';

function classes(){
 const entries=new Set();
 return {contains:name=>entries.has(name),toggle(name,on){
  if(on===undefined)on=!entries.has(name);
  if(on)entries.add(name);else entries.delete(name);return on;
 }};
}
function element(id=''){
 const attributes=new Map(),options=new Map(),listeners=new Map();
 return {id,hidden:false,disabled:false,value:'',textContent:'',dataset:{},style:{},classList:classes(),
  setAttribute:(name,value)=>attributes.set(name,String(value)),getAttribute:name=>attributes.get(name),removeAttribute:name=>attributes.delete(name),
  addEventListener(type,listener){if(!listeners.has(type))listeners.set(type,[]);listeners.get(type).push(listener)},
  removeEventListener(type,listener){const list=listeners.get(type);if(list)listeners.set(type,list.filter(fn=>fn!==listener))},
  dispatchEvent(event){this['on'+event.type]?.(event);for(const listener of listeners.get(event.type)||[])listener(event);return true},
  setPointerCapture(id){(this.pointerCaptures??=new Set()).add(id)},
  releasePointerCapture(id){this.pointerCaptures?.delete(id)},hasPointerCapture(id){return !!this.pointerCaptures?.has(id)},
  focus(){},querySelector(selector){
   const value=selector.match(/^\[value="([^"]+)"\]$/)?.[1];
   assert(value,'Unexpected selector in test adapter: '+selector);
   if(id==='street-switch'&&!viewOptionValues.includes(value))return null;
   if(!options.has(value))options.set(value,element());return options.get(value);
  },querySelectorAll:()=>[],replaceChildren(...children){this.children=children}};
}
function harness(){
 worldDamage.setEra('brick');worldDamage.restoreCurrentEra();vehicleRamp.setEra('brick');vehicleRamp.clear({force:true});
 const nodes=new Map(),get=id=>{
  if(!nodes.has(id))nodes.set(id,element(id));return nodes.get(id);
 };
 const root=element('galleria-window'),canvas=get('walk'),panel=get('panel');
 panel.open=false;panel.showModal=()=>{panel.open=true};panel.close=()=>{panel.open=false;panel.dispatchEvent({type:'close'})};
 const finishChoice=get('finish-choice'),timeChoice=get('time-choice');
 finishChoice.value='photo';timeChoice.value='day';
 const eraButtons=['wilderness','brick','photo','modern'].map(era=>{
  const node=element();node.dataset.finish=era;return node;
 });
 const floorButtons=[0,1,2,-1,-2,-5,-3].map(f=>{const node=element();node.dataset.floor=String(f);return node});
 root.querySelectorAll=selector=>selector==='[data-floor]'?floorButtons:[];
 const touchControls=['forward','back','left','right','brake'].map(move=>{
  const node=element();node.dataset.move=move;return node;
 });
 const calls={photos:0,labels:0,bookmarks:0,renderMap:0};
 const retrowaveEnvironment={enabled:false,setEnabled(value){this.enabled=!!value}};
 const assertOrdinaryMaterials=()=>assert.equal(retrowaveEnvironment.enabled,false,'Restore ordinary materials before changing an era finish or snow');
 const progress=createExplorationProgress({catalog:explorationCatalog,storage:null});
 const progressUI={render(snapshot){calls.progressPaints=(calls.progressPaints||0)+1;calls.progressSnapshot=snapshot},cancelNewGame(){}};
 const scene=new T.Scene(),modernWorld=new T.Group();scene.add(modernWorld);
 const wilderness=nature.createWilderness(scene,()=>({getContext:()=>({fillRect(){},fillText(){}})}));
 const cars=driving.fleetHomes.map(driving.createDriveState);
 const vehicleObstacles=createVehicleObstacleIndex(cars);
 const motors={natural:false,driver:-1,positions:new Map(),availability:new Map(),
  setAvailable(slot,available){this.availability.set(slot,available)},
  setPlayer(x,z,y,yaw,pitch,slot){this.positions.set(slot,{x,z,y,yaw,pitch})},
  setDriver(slot){this.driver=slot},setWilderness(value){this.natural=value},setEra(value){this.era=value}};
 const window=element('window');window.matchMedia=()=>({matches:false});window.self=window.top=window;
 const document=element('document');document.createElement=()=>element();document.hidden=false;document.activeElement=canvas;
 const location=new URL('https://example.test/');
 const ctx={...travel,...plan,...driving,...nature,...modern,...tower,...district,...castleArcade,...castleGrounds,...hayvenhurstReveal,T,deloreanHome,deloreanStop,archiveViews,isOnMallRoof,insideTowerRecords,insideAnimationStudio,gelsonsMarket,gelsonsInside,montanaBank,montanaBankInside,executiveParking,executiveParkingStops,neighborhoodStop,vanNuysAirport,airportStops,airwolfHome,airwolfStop,cartoonVehicleStops,insideCornerOffice,roofServiceLanding,
  movieStops,movieById,filmObstacle,publicPhones,christmasCourt,holidayObstacle,modernChristmasCourt,modernNorthernCourt,modernChristmasDisplay,modernHolidayObstacle,houseOfBilliards,insideHouseOfBilliards,blockbusterVideo,insideBlockbusterVideo,protectorStop,nearProtector,camarilloExit,freewayDeck,freewayPassageCeiling,
  imperialRooftop,imperialRooftopHeight,imperialRooftopStop,imperialGloveStop,
  retailLandmarks:[...northRetailSites,...neighborhoodRetailStores],northRetailCeiling,
  valleyCollege,valleyCollegeStops,valleyCollegeContains,valleyCollegeAthleticsContains,valleyCollegeCeiling,
  gymRope:createGymRopeClimb(),gymRopePose:null,insideGymnasticsBuilding,
  fashionSquare,fashionSquareStops,fashionSquareContains,fashionSquareInside,fashionSquareCeiling,
  getDirectoryPlaces,directoryMapPlaces,progress,progressUI,explorationCatalog,tributeReader:{renderGuide(){},renderCard(){}},
  fireStationPlan,ladderCameraPose,ladderLookYaw:0,ladderLookPitch:-.36,
  worldDamage,vehicleRamp,rampIntersectsFootprint,abilityFor,flightSolidHeight,vehicleSolidHeight,baseFlightSolidHeight,resetAirwolfMotion,groundCameraSolidHeight,cameraStreetFixture,regionalBounds,basinStops,basinLocationAt,basinDamCeiling,regionalAccessStops,regionalAccessRoadAt,genestaPark,genestaParkContains,northGarageBounds,rampModel:null,
  encinoOakGroundBlocked,encinoOakModel:null,losEncinosPark,losEncinosParkContains,losEncinosGroundBlocked,losEncinosCeiling,
  airportHouse,airportHouseCeiling,collettHouse,collettHouseCeiling,barrysCars,barrysCarFootprint,barrysCarBlocked,nearbyBarrysCar,twentyVideoCeiling,ranchCeiling,endHouseCeiling,robinsonsStairs,
  camera:new T.PerspectiveCamera(69,4/3,.14,2250),pointer:null,strafeMouse:false,lookGesture:createLookGesture(),lookDelta,touchLookSettings:{invertTouch:()=>false},
  clampPitch:angle=>T.MathUtils.clamp(angle,-1.52,1.28),
  $:get,setHudProperty,setHudAttribute,root,canvas,panel,finishChoice,timeChoice,eraButtons,touchControls,cars,vehicleObstacles,motors,scene,modernWorld,wilderness,retrowaveEnvironment,bikeWorld:new T.Group(),floorButtons,
  // Legacy flow scenarios explicitly begin in the renovated mall. The actual
  // production startup block is exercised separately below for new visits.
  timeTravel:travel.createTimeTravelState('photo'),modernReturn:null,noticeTimer:null,
  deloreanSlot:driving.fleetHomes.findIndex(car=>car.profile==='DeLorean'),
  x:0,z:0,y:0,eyeY:0,yaw:0,pitch:0,viewId:null,driving:-1,carNearby:-1,
  walkFov:69,lensShift:0,leavingPhoto:false,boothReturn:null,dirty:false,ready:false,restartingGame:false,newGamePreferences:null,cinemaSlideshow:null,
  liftY:0,liftTarget:0,nearVisit:null,currentShop:null,browsing:null,botGreeted:false,scanStart:null,
  towerRide:null,towerLiftY:0,executiveLift:{height:0,setHeight(value){this.height=value}},
  mayFootprint:district.districtBuildings.find(b=>b.id==='may').bounds,
  keys:new Set(),held:new Set(),buttonHolds:new Map(),tapSpeeds:createTapSpeed(),wheel:{rate:1,clear(){}},
  bike:createBikeTrip(),bikeAction:'',showBike(){calls.bikeSync=(calls.bikeSync||0)+1},
  moveLabels:{forward:['Move forward','Accelerate'],back:['Move back','Reverse'],
   left:['Step left','Steer left'],right:['Step right','Steer right'],brake:['Brake','Brake']},
  model:{snow:false,setFinish(value){assertOrdinaryMaterials();this.photo=value},setModern(value){assertOrdinaryMaterials();this.modern=value},setChristmas(value){assertOrdinaryMaterials();this.christmas=value},setSnow(value){assertOrdinaryMaterials();this.snow=value},setHayvenhurstRevealed(value){hayvenhurstReveal.setHayvenhurstRevealed(value);this.hayvenhurstRevealed=!!value;(calls.houseVisibility??=[]).push(!!value)}},
  renderer:{shadowMap:{needsUpdate:false}},projectView(){},redrawStill:null,
  graphicsLifecycle:null,graphicsViewport:null,usingStillViews:false,graphicsSettings:{refresh(){},focus(){}},
  updateLabels(){calls.labels++},visits:{setFinish(){},photo(){calls.photos++},cinema(){},reset(){}},
  window,location,URL,history:{state:null,replaceState(state,title,url){calls.bookmarks++;location.href=url}},
  setTimeout:()=>1,clearTimeout(){},performance:{now:()=>1000},
  currentMap:()=>0,renderMap(){calls.renderMap++},setFilming(on){root.classList.toggle('filming',on)},
  canyon:{ready(){calls.canyonReady=(calls.canyonReady||0)+1;this.active=true},close(){calls.canyonClosed=(calls.canyonClosed||0)+1;this.active=false}},
  pinball:{ready(){calls.pinballReady=(calls.pinballReady||0)+1;this.active=true},close(){calls.pinballClosed=(calls.pinballClosed||0)+1;this.active=false}},
  createFelixPinball(selector,onPlay){calls.pinballOnPlay=onPlay;return ctx.pinball},
  showTape(){},renderHistory(){},arcadeEraLabel,
  renderArcadeLineup(container,finish){calls.arcadeReader=finish},
  renderCastleArcadeLineup(container,handlers){calls.castleArcadeReader=handlers},document,
  showTradeCounter(value){calls.tradeCounter=value},stockFor,showItem(index){calls.itemIndex=index},console};
 ctx.sound={trackIndex:0,trackCount:html.match(/id="soundtrack"[^>]+data-tracks="([^"]+)"/)[1].split(' ').length,enabled:true,musicPlaying:true,playTrack(index){this.trackIndex=index;return true}};
 const keepsake=get('keepsake-content'),actions=get('tape-actions'),art=get('tape-art');
 keepsake.querySelector=selector=>selector==='.visit-actions'?actions:get(selector.slice(1));
 keepsake.insertBefore=keepsake.append=actions.prepend=()=>{};
 art.width=720;art.height=440;art.getContext=()=>new Proxy({},{get:()=>()=>{},set:()=>true});
 const previousDocument=globalThis.document;
 try{
  globalThis.document={createElement:()=>element()};
  ctx.roofMixtape=createRoofMixtapePlayer({container:keepsake,sound:ctx.sound,progress,
   discover:(group,id)=>ctx.flow.recordDiscovery(group,id)});
 }finally{if(previousDocument===undefined)delete globalThis.document;else globalThis.document=previousDocument}
 ctx.carMixtape=createCarMixtape({button:get('car-song-next'),counter:get('car-song-index'),status:get('car-song-status'),sound:ctx.sound,progress,isDriving:()=>ctx.driving>=0});
 ctx.compass=createCompass({element:get('compass'),direction:get('compass-direction'),bearing:get('compass-bearing')});
 ctx.pressed=(...codes)=>codes.some(code=>ctx.keys.has(code));
 ctx.inWilderness=()=>ctx.timeTravel.era==='wilderness';
 ctx.in2000s=()=>ctx.timeTravel.era==='modern';
 ctx.roofPlaces=[roofAccess,roofSkylight];
 ctx.atLiftElevation=()=>!ctx.inWilderness()&&!ctx.in2000s()&&ctx.y>=-.05&&ctx.y<=2*plan.RISE+.05;
 canvas.focus=()=>{document.activeElement=canvas};
 ctx.liftMoving=()=>ctx.liftY!==ctx.liftTarget;
 ctx.level=()=>Math.max(-1,Math.min(2,Math.round(ctx.y/plan.RISE)));
 vm.createContext(ctx);vm.runInContext(controllerSource,ctx,{filename:'walk-controller-flow.mjs'});
 return {ctx,get,calls,flow:ctx.flow};
}
// Exercise the actual URL/embedded-start bootstrap, including the real go()
// routing and time-travel guard. Bare visits now begin in the original mall;
// explicit links and era-specific destinations still retain their own era.
const startupSource=source.slice(source.indexOf('const settings=new URLSearchParams('),source.indexOf("window.addEventListener('hashchange'"));
assert(startupSource.includes('const initialPlace=linkedPlace('),'Production startup must be captured');
const startupCases=[
 {url:'/',era:'brick',view:'elevator-court'},
 {url:'/?finish=1980s',era:'brick',view:'elevator-court'},
 {url:'/?finish=1981',era:'brick',view:'elevator-court'},
 {url:'/?finish=brick',era:'brick',view:'elevator-court'},
 {url:'/?finish=1990s',era:'photo',view:'elevator-court'},
 {url:'/?finish=photo',era:'photo',view:'elevator-court'},
 {url:'/?finish=2000s',era:'modern',view:modern.modernPlaces[0].id},
 {url:'/?finish=modern',era:'modern',view:modern.modernPlaces[0].id},
 {url:'/?finish=unrecognized',era:'brick',view:'elevator-court'},
 {url:'/?time=night#gymnastics-interior',era:'brick',view:'gymnastics-interior',time:'night'},
 {url:'/?finish=1990s&time=sunset#theatre',era:'photo',view:'theatre',time:'sunset'},
 {url:'/#bike-trip',era:'photo',view:'bike-trip'},
 {url:'/?finish=1800s',era:'brick',view:'time-machine',past:true},
 {url:'/#1800s',era:'brick',view:'time-machine',past:true},
 {url:'/',embedded:'photo',era:'photo',view:'elevator-court'},
 {url:'/?finish=1980s',embedded:'photo',era:'brick',view:'elevator-court'}
];
for(const spec of startupCases){
 const test=harness(),e=test.ctx;
 e.location.href=new URL(spec.url,'https://example.test/').href;e.window.location=e.location;
 e.URLSearchParams=URLSearchParams;e.root.dataset.start='elevator-court';
 if(spec.embedded)e.root.dataset.initialFinish=spec.embedded;
 e.timeTravel=travel.createTimeTravelState();
 vm.runInContext(startupSource,e,{filename:'production-startup.mjs'});
 assert.equal(e.timeTravel.era,spec.era,spec.url+' startup era');
 assert.equal(e.finishChoice.value,spec.era,spec.url+' selected control');
 assert.equal(e.root.dataset.era,spec.era,spec.url+' scene identity');
 assert.equal(e.eraButtons.find(b=>b.dataset.finish===spec.era).getAttribute('aria-pressed'),'true');
 assert.equal(e.viewId,spec.view,spec.url+' destination');
 assert.equal(e.timeChoice.value,spec.time||'day');
 assert.equal(e.timeTravel.switches,0,'Initial loading must not consume an era change');
 assert.equal(e.timeTravel.unlocked,false,'Initial links do not grant the DeLorean unlock');
 if(spec.past)assert.equal(test.get('time-travel-message').textContent,'Enter the DeLorean to unlock the 1880s.');
 test.flow.updateBookmark();
 assert.equal(e.location.searchParams.get('finish'),{brick:'1980s',photo:'1990s',modern:'2000s'}[spec.era],'Copied bookmarks carry an explicit era');
}
console.log('Startup passed: '+startupCases.length+' actual bootstrap cases, 1980s default, explicit-era and embedded links, preserved lighting, safe 1880s gate and era-complete bookmarks.');
if(process.argv.includes('--startup-only'))process.exit(0);

const {ctx,get,calls,flow}=harness();
function place(p,y=0){[ctx.x,ctx.z]=plan.world(p);ctx.eyeY=ctx.y=y}
function pose(){return {x:ctx.x,z:ctx.z,y:ctx.y,eyeY:ctx.eyeY,yaw:ctx.yaw,pitch:ctx.pitch,viewId:ctx.viewId,driver:ctx.driving}}
function samePose(expected,message){
 for(const key of ['x','z','y','eyeY','yaw','pitch','viewId'])assert.equal(ctx[key],expected[key],message+' '+key);
 assert.equal(ctx.driving,expected.driver,message+' driver');
}

// The initial URL/directory selection is free. Fallback mode cannot unlock a car.
assert(flow.changeFinish('brick'));
const photoStop=plan.places.find(p=>p.id==='photo-elevator-court');
assert(flow.go(photoStop,false));assert.equal(ctx.timeTravel.switches,0);
flow.toggleCar();assert.equal(ctx.timeTravel.unlocked,false);
ctx.ready=true;
for(let trip=1;trip<=5;trip++){
 const next=ctx.timeTravel.era==='photo'?'brick':'photo';
 assert(flow.changeFinish(next,true));assert.equal(ctx.timeTravel.switches,trip);
 assert.equal(ctx.motors.era,next,'The dashboard receives the exact selected era');
}
assert.equal(ctx.timeTravel.era,'brick');
assert(flow.changeFinish('brick',true));assert.equal(ctx.timeTravel.switches,5);
flow.changeTime('night');flow.changeTime('sunset');flow.changeTime('day');
assert.equal(ctx.timeTravel.switches,5,'Automatic lighting must neither consume nor replenish era changes');
const beforeRejected=pose(),beforeUrl=ctx.location.href;
get('time-travel-detail').textContent='A stale hint from an earlier notice';
assert.equal(flow.changeFinish('photo',true),false);
samePose(beforeRejected,'Rejected future trip changed player pose');
assert.equal(ctx.location.href,beforeUrl);
assert.equal(get('time-travel-message').textContent,travel.DELOREAN_MESSAGE);
assert.equal(get('time-travel-detail').textContent,'','A locked future trip must clear old hints and reveal no car or portal location');
assert.equal(ctx.finishChoice.value,'brick');
assert.equal(ctx.motors.era,'brick','A rejected trip must leave the dashboard in the 1980s');
assert.equal(ctx.eraButtons.find(b=>b.dataset.finish==='brick').getAttribute('aria-pressed'),'true');

// A rejected historical photo visit must not continue into its photo dialog.
ctx.nearVisit=photoStop;ctx.viewId='elevator-court';
const beforePhotoCalls=calls.photos;
flow.openVisit();
assert.equal(calls.photos,beforePhotoCalls);
assert.equal(ctx.panel.open,false,'A blocked photo visit must not open a dialog');
assert.equal(ctx.viewId,'elevator-court');

// The identical screen coordinates at ground level are not a portal.
const room=plan.pacificAuditorium;
const from=room.point(room.middle,room.portal.depth-.05),to=room.point(room.middle,room.portal.depth+.05);
place(from,0);assert.equal(flow.screenPortal(...from,...to),false);
place(from,2*plan.RISE);ctx.viewId='cinema-screen';
assert(flow.screenPortal(...from,...to));
assert.equal(ctx.viewId,'time-machine');assert.equal(ctx.y,deloreanHome.y);
assert.equal(ctx.timeTravel.unlocked,false,'Portal arrival alone must not unlock time travel');
assert.equal(ctx.timeTravel.switches,5,'The portal must not consume an era change');
assert.deepEqual([ctx.x,ctx.z],plan.world(deloreanStop.p));
assert.equal(ctx.eraButtons.find(b=>b.dataset.finish==='wilderness').hidden,true);

// Enter the actual car from its collision-tested door position.
const car=ctx.cars[ctx.deloreanSlot];
const exit=driving.carExitPoint(car,true,(x,z,y)=>ctx.cars.some((other,i)=>i!==ctx.deloreanSlot&&driving.carContains(other,x,z,y)));
assert(exit);place(exit.p,exit.height);
assert(driving.canEnterCar(car,...exit.p,exit.height));
flow.toggleCar();
assert.equal(ctx.driving,ctx.deloreanSlot);assert(ctx.timeTravel.unlocked);
assert.equal(ctx.eraButtons.find(b=>b.dataset.finish==='wilderness').hidden,false);
assert.equal(ctx.finishChoice.querySelector('[value="wilderness"]').disabled,false);

// Xmas and a rooftop pose are restored even when returning to a different era.
flow.changeTime('xmas');
assert.equal(ctx.model.snow,true,'Christmas must snow over the classic mall');
const beforePast=pose(),modernCar={...car},modernFleet=ctx.cars.map(c=>({...c}));
assert(flow.changeFinish('wilderness',true));
assert.equal(ctx.timeTravel.era,'wilderness');assert.equal(ctx.timeChoice.value,'day');
const trailPoint=plan.world(nature.wildernessArrival.p);
function atTrail(message){
 assert.deepEqual([ctx.x,ctx.z],trailPoint,message+' position');
 assert.equal(ctx.y,0);assert.equal(ctx.eyeY,0);assert.equal(ctx.driving,-1);
 const arrival=nature.wildernessArrival,arrivalYaw=Math.atan2(arrival.target[0]-arrival.p[0],arrival.p[1]-arrival.target[1]);
 assert.equal(ctx.viewId,'1800s');assert.equal(ctx.yaw,arrivalYaw,'The arrival faces the general-store frontage beside the trail');
 assert.equal(ctx.pitch,nature.wildernessArrival.pitch);assert.equal(ctx.walkFov,nature.wildernessArrival.fov);
}
atTrail('The 1800s starts on foot beside the trail marker');
const assertTrailCar=message=>{
 assert.deepEqual([car.x,car.z],nature.wildernessCarHome.p,message+' position');
 assert.equal(car.y,nature.wildernessCarHome.y??0,message+' height');
 assert.equal(car.yaw,nature.wildernessCarHome.yaw,message+' heading');
 assert.equal(car.flightMode,'drive');assert.equal(car.speed,0);
 assert(!driving.carContains(car,...nature.wildernessArrival.p,0,.3),'The arrival stays outside the visible DeLorean');
};
assertTrailCar('The time machine arrives beside the trail');
assert.equal(ctx.modernWorld.visible,false);assert.equal(ctx.wilderness.root.visible,true);
assert.equal(ctx.motors.natural,true);assert.equal(ctx.motors.era,'wilderness','The landscape needs Many Pines');assert.equal(ctx.model.christmas,false);
assert.equal(ctx.model.snow,false,'The natural landscape must clear the urban snow state');
assert.equal(get('directory').hidden,true);
assert.equal(ctx.timeChoice.querySelector('[value="xmas"]').disabled,true);
assert.equal(flow.walkHeight(150,195),0,'Former mall floors and walls must not affect wilderness ground');
assert.equal(get('time-travel-message').textContent,'Welcome to the 1880s.');
assert(/DeLorean/.test(get('time-travel-detail').textContent),'The natural arrival explains the available time machine');
assert(!/parking|garage|theater/i.test(get('time-travel-detail').textContent),'The natural arrival does not direct visitors to absent modern buildings');
flow.syncViewChoice();
assert.equal(get('street-switch').querySelector('[value="outside"]').textContent,'Return to trail');
// The other vehicles are absent from selection, prompts and collision at
// their retained modern coordinates. Only the relocated DeLorean is usable.
for(const [slot,hiddenCar] of ctx.cars.entries()){
 if(slot===ctx.deloreanSlot)continue;
 place([hiddenCar.x,hiddenCar.z],0);
 assert.equal(flow.nearbyCar(hiddenCar.x,hiddenCar.z),-1);
 flow.updateCarPrompt(hiddenCar.x,hiddenCar.z);
 assert.equal(get('car-controls').hidden,true);assert.equal(ctx.carNearby,-1);
 flow.toggleCar();assert.equal(ctx.driving,-1,'E cannot enter a hidden vehicle in the landscape');
 assert.equal(flow.otherObstacle(hiddenCar.x,hiddenCar.z,0,.3),nature.wildernessObstacle(hiddenCar.x,hiddenCar.z,0,.3));
}
const trailDoor=driving.carExitPoint(car,false,nature.wildernessObstacle,true,false);
assert(trailDoor,'The relocated time machine has a reachable door');
place(trailDoor.p,trailDoor.height);
assert.equal(flow.nearbyCar(...trailDoor.p),ctx.deloreanSlot);
flow.updateCarPrompt(...trailDoor.p);
assert.equal(get('car-controls').hidden,false);
assert.equal(get('car-action').textContent,'Drive DeLorean · Space');
assert(flow.otherObstacle(car.x,car.z,0,.3),'The parked time machine has visible collision');
flow.toggleCar();assert.equal(ctx.driving,ctx.deloreanSlot);
assert.equal(get('flight-controls').hidden,false,'Flight stays available in the natural landscape');
const trailCarStart=[car.x,car.z];
for(let frame=0;frame<60;frame++)driving.advanceCar(car,{forward:true},1/60,false,flow.otherObstacle,true,false);
assert(Math.hypot(car.x-trailCarStart[0],car.z-trailCarStart[1])*plan.SCALE>1,'The time machine can drive away from its natural arrival');
for(let frame=0;frame<60;frame++)driving.advanceCar(car,{brake:true},1/60,false,flow.otherObstacle,true,false);
flow.toggleFlightMode();assert.equal(car.flightMode,'hover');
for(let frame=0;frame<180;frame++)driving.advanceCar(car,{},1/60,false,flow.otherObstacle,true,false);
assert(car.y>.9,'Hover lifts from the 1800s ground without invisible future buildings');
flow.toggleCar();assert.equal(ctx.driving,ctx.deloreanSlot,'Airborne exit remains blocked in the 1800s');
flow.toggleFlightMode();assert.equal(car.flightMode,'landing');
for(let frame=0;frame<360;frame++)driving.advanceCar(car,{},1/60,false,flow.otherObstacle,true,false);
assert.equal(car.flightMode,'drive');assert.equal(car.y,0);
flow.toggleCar();assert.equal(ctx.driving,-1);
// The M/directory route, quick view, reset and an old time-machine destination
// all return to the natural trail, with no garage or vehicle travel required.
flow.openPanel('directory');atTrail('The map shortcut returns to the trail');
assert.equal(ctx.panel.open,false);assert.equal(calls.renderMap,0);
const walkTrail=direction=>{
 const start=plan.grid([ctx.x,ctx.z])[0];
 for(let step=1;step<=30;step++){
  const gx=start+direction*step*2,target=plan.world([gx,venturaTrailZ(gx)]);
  flow.step(target[0]-ctx.x,target[1]-ctx.z);
  assert.deepEqual([ctx.x,ctx.z],target,'Both directions along the dirt path must be walkable');
  assert.equal(ctx.y,0);
 }
};
walkTrail(1);flow.chooseView('outside');atTrail('The outside quick view returns to the trail');
walkTrail(-1);get('reset').onclick();atTrail('Reset returns to the trail');
assertTrailCar('Reset also returns the time machine to the clearing');
walkTrail(1);assert(flow.go(deloreanStop,false));atTrail('An old time-machine stop returns to the trail');
assert.equal(ctx.timeTravel.era,'wilderness');assert(ctx.timeTravel.unlocked);
for(const [slot,stored] of modernFleet.entries())if(slot!==ctx.deloreanSlot)
 assert.deepEqual(ctx.cars[slot],stored,'Walking and trail shortcuts preserve the hidden modern fleet');
flow.changeTime('night');
assert(flow.changeFinish('photo',true));
samePose(beforePast,'Returning from the 1800s must restore the saved modern pose');
assert.equal(ctx.timeChoice.value,'xmas');assert.equal(ctx.model.christmas,true);
assert.equal(ctx.model.snow,true,'Returning from the 1800s must restore the saved snow');
assert.equal(ctx.timeTravel.era,'photo');assert(ctx.timeTravel.unlocked);
assert.equal(ctx.modernWorld.visible,true);assert.equal(ctx.wilderness.root.visible,false);
assert.equal(ctx.motors.natural,false);assert.equal(ctx.motors.era,'photo','The return trip restores Lone Pine');assert.equal(get('directory').hidden,false);
assert.equal(ctx.timeChoice.querySelector('[value="xmas"]').disabled,false);
for(const key of ['x','z','y','yaw','pitch'])assert.equal(car[key],modernCar[key],'Restore the DeLorean '+key);
assert.equal(car.speed,0);
assert.deepEqual(ctx.cars,modernFleet,'Returning restores every stored modern vehicle exactly');

// A later trip on foot retains the permanent run unlock and the walking pose.
flow.toggleCar();assert.equal(ctx.driving,-1);
assert(flow.go(photoStop,false));flow.changeTime('sunset');
const walkerPose=pose();
assert(flow.changeFinish('wilderness'));assert.equal(ctx.driving,-1);
assert(flow.changeFinish('photo'));samePose(walkerPose,'Walking return');
assert.equal(ctx.timeChoice.value,'sunset');assert(ctx.timeTravel.unlocked);

// Preserve a calibrated wide lens with a nonzero shift. A photo-view departure
// that was already blending toward the walking lens must resume after return.
const calibratedStop=plan.places.find(p=>p.id==='photo-north-stairs');
assert(flow.go(calibratedStop,false));ctx.leavingPhoto=true;
const calibratedPose=pose(),calibratedLens=[ctx.walkFov,ctx.lensShift,ctx.leavingPhoto];
assert.equal(calibratedLens[0],calibratedStop.fov);
assert.equal(calibratedLens[1],calibratedStop.lensShift);
assert.notEqual(calibratedLens[0],69);assert.notEqual(calibratedLens[1],0);
assert(flow.changeFinish('wilderness'));
assert.deepEqual([ctx.walkFov,ctx.lensShift,ctx.leavingPhoto],[69,0,false]);
assert(flow.changeFinish('brick'));samePose(calibratedPose,'Calibrated viewpoint return');
assert.deepEqual([ctx.walkFov,ctx.lensShift,ctx.leavingPhoto],calibratedLens,'Restore exact FOV, lens shift and photo-view blend state');

// The new control exists on initial load, without unlocking the time machine.
const modernButton=html.match(/<button[^>]*data-finish="modern"[^>]*>/)?.[0];
assert(modernButton&&!/\bhidden\b/.test(modernButton),'The 2000s button must be available initially');
// Snow belongs to the Christmas weather choice in every mall era. Santa and
// the original court display retain their earlier-era placement and collision.
const seasonal=harness(),season=seasonal.ctx,sf=seasonal.flow;
assert(sf.changeFinish('brick'));sf.changeTime('xmas');
assert.equal(season.model.snow,true);assert.equal(season.model.christmas,true);
assert(sf.changeFinish('photo'));assert.equal(season.model.snow,true);
assert(sf.changeFinish('modern'));assert.equal(season.model.snow,true);
assert.equal(season.model.christmas,true,'The rebuilt mall must receive its own Christmas display');
assert.equal(sf.linkedPlace(modernChristmasCourt.id),modernChristmasCourt,'The modern Christmas bookmark must retain the correct era and northern court');
assert(sf.go(modernChristmasCourt,false));
assert.equal(season.timeTravel.era,'modern','Visiting the northern tree must stay in the 2000s');
assert.equal(sf.walkHeight(...modernChristmasDisplay.p,modernChristmasDisplay.base),null,'The active tree must obstruct a walking body');
sf.changeTime('day');assert.equal(season.model.snow,false);
assert.equal(season.viewId,modernNorthernCourt.id,'Daytime retains the northern court camera and its own bookmark');
assert.notEqual(sf.walkHeight(...modernChristmasDisplay.p,modernChristmasDisplay.base),null,'The absent tree must leave no daytime collision');
sf.changeTime('xmas');assert.equal(season.model.snow,true);
assert.equal(season.viewId,modernChristmasCourt.id,'The same court camera restores its Christmas bookmark');
season.timeTravel=travel.unlockTimeTravel(season.timeTravel);
assert(sf.changeFinish('wilderness'));assert.equal(season.model.snow,false);
assert.equal(season.timeChoice.value,'day');
assert(sf.changeFinish('modern'));assert.equal(season.timeChoice.value,'xmas');
assert.equal(season.model.snow,true);assert.equal(season.model.christmas,true);
assert(sf.changeFinish('brick'));assert.equal(season.model.snow,true);assert.equal(season.model.christmas,true);
sf.changeTime('cloudy');assert.equal(season.model.snow,false);assert.equal(season.model.christmas,false);
console.log('Snow controller passed: era-specific Christmas displays, modern northern court bookmarks and tree collision, Day/Cloudy clearing, and saved snow restored after the 1800s.');

// Retrowave is an ordinary lighting choice, independent of era, movement,
// holiday collisions and travel unlocks. Material mutation order is checked
// by the scene adapters above across every real controller call.
const retroRun=harness(),retro=retroRun.ctx,retroFlow=retroRun.flow;
assert.match(html,/<option value="retrowave">Retrowave<\/option>/,'Retrowave must be selectable in the same lighting menu');
assert.deepEqual(viewOptionValues,['atrium','outside','roof'],'Keep only the three requested viewpoint choices');
for(const era of ['brick','photo','modern']){
 assert(retroFlow.changeFinish(era));
 const stop=plan.places.find(p=>p.id==='intersection');
 assert(retroFlow.go(stop,false));
 retroFlow.changeTime('xmas');
 const before={x:retro.x,z:retro.z,y:retro.y,yaw:retro.yaw,pitch:retro.pitch,viewId:retro.viewId};
 retroFlow.changeTime('retrowave',true);
 assert.equal(retro.timeChoice.value,'retrowave');assert.equal(retro.root.dataset.light,'retrowave');
 assert.equal(retro.retrowaveEnvironment.enabled,true);
 assert.equal(retro.model.snow,false);assert.equal(retro.model.christmas,false);
 assert.equal(retro.location.searchParams.get('time'),'retrowave','Retrowave must survive a shareable bookmark');
 assert.deepEqual({x:retro.x,z:retro.z,y:retro.y,yaw:retro.yaw,pitch:retro.pitch,viewId:retro.viewId},before,'Lighting must preserve the visitor pose');
 const horizon=retroFlow.linkedPlace('retrowave-horizon');
 assert.equal(horizon,district.retrowaveHorizon,'The shared hash must resolve the real horizon bookmark');
 assert.equal(retroFlow.legacyPlace(horizon),false,'The horizon bookmark must retain every developed era');
 assert(retroFlow.go(horizon));
 assert.equal(retro.timeTravel.era,era);assert.equal(retro.timeChoice.value,'retrowave');
 assert.deepEqual([retro.x,retro.z],plan.world([501,665]));
 assert.equal(retro.eyeY+1.64,1.64,'The horizon view must match the authored walking eye height');
 assert.equal(retro.yaw,0);assert.equal(retro.pitch,Math.atan(8.36/210.7));assert.equal(retro.walkFov,66);
 assert.equal(retro.location.hash,'#retrowave-horizon');
 retroFlow.syncViewChoice();assert.equal(retroRun.get('street-switch').value,'outside','A saved horizon bookmark uses the existing Outside choice');
 retroFlow.actualUpdateLabels();
 assert.equal(retroRun.get('location-name').textContent,'Northern horizon','The visible location title must identify the shared horizon bookmark in '+era);
 assert(retroFlow.changeFinish(era==='modern'?'brick':'modern'));
 assert.equal(retro.retrowaveEnvironment.enabled,true,'Reapply Retrowave after lazy era geometry is built');
 assert.equal(retro.timeChoice.value,'retrowave');
 assert.equal(retro.viewId,'retrowave-horizon','Developed-era transitions retain the shared horizon bookmark');
 assert.equal(retro.walkFov,66,'Developed-era transitions retain the horizon framing');
 retroFlow.changeTime('xmas');
 assert.equal(retro.retrowaveEnvironment.enabled,false);
 assert.equal(retro.model.snow,true);assert.equal(retro.model.christmas,true);
}
retroFlow.changeTime('retrowave');
retro.timeTravel=travel.unlockTimeTravel(retro.timeTravel);
assert(retroFlow.changeFinish('wilderness'));
assert.equal(retro.timeChoice.value,'day','Entering the 1880s keeps the established daylight arrival');
assert.equal(retro.retrowaveEnvironment.enabled,false);
retroFlow.syncViewChoice();
assert.equal(retroRun.get('street-switch').querySelector('[value="retrowave-horizon"]'),null,'The horizon shortcut stays absent in the natural landscape');
assert.equal(retroRun.get('street-switch').value,'atrium');
retroFlow.changeTime('retrowave',true);
assert.equal(retro.retrowaveEnvironment.enabled,true,'Retrowave can be selected in the natural landscape');
assert.equal(retro.model.snow,false);
assert(retroFlow.changeFinish('photo'));
assert.equal(retro.timeChoice.value,'retrowave','The saved developed-era atmosphere is restored after the 1880s');
assert.equal(retro.retrowaveEnvironment.enabled,true);
retroFlow.changeTime('day',true);
assert.equal(retro.retrowaveEnvironment.enabled,false);assert.equal(retro.location.searchParams.has('time'),false);
console.log('Retrowave controller passed: sixth-menu option, era-preserving bookmarks and pose, optional northern-horizon camera in three eras, safe material/snow ordering, lazy modern refresh, natural-landscape selection, and saved atmosphere restoration.');

// Shared neighborhood interiors must retain the era on visits and bookmarks.
const storefronts=harness(),store=storefronts.ctx,storeFlow=storefronts.flow;
for(const era of ['brick','photo','modern'])for(const id of ['house-of-billiards','inside-house-of-billiards','mulberry-pizza','blockbuster-video','inside-blockbuster-video','ventura-bank','ventura-bank-interior','executive-parking','executive-parking-roof','neighborhood-street','imperial-tower','animation-studio','sepulveda-dam','lake-balboa','wildlife-lake','genesta-park',...regionalAccessStops.map(s=>s.id),...northRetailStops.map(s=>s.id),...neighborhoodRetailStops.map(s=>s.id),...valleyCollegeStops.map(s=>s.id),...fashionSquareStops.map(s=>s.id),'hayvenhurst-house','eastern-house','newcastle-towers','newcastle-courtyard','courtyard-apartments','courtyard-apartments-court']){
 assert(storeFlow.changeFinish(era));
 const stop=storeFlow.linkedPlace(id);
 assert(stop,'Missing shared storefront bookmark '+id);
 assert.equal(storeFlow.legacyPlace(stop),false,'Shared storefront must not request the old mall: '+id);
 assert(storeFlow.go(stop,false));
 assert.equal(store.timeTravel.era,era,'Storefront visit changed era: '+id);
 assert.equal(store.y,stop.height??0,'Storefront arrival height: '+id);
 if(id==='valley-college'||id==='monarch-stadium'){
  storeFlow.actualUpdateLabels();
  assert.equal(storefronts.get('location-name').textContent,id==='monarch-stadium'?'Los Angeles Valley College · Monarch Stadium':valleyCollege.name,'The north/south campus layout retains the correct location label');
 }
 if(id==='fashion-square-court'){
  storeFlow.actualUpdateLabels();
  assert.equal(storefronts.get('location-name').textContent,'Sherman Oaks Fashion Square · Center court','The indoor court uses its own location label');
  assert.match(storefronts.get('level').textContent,/FASHION SQUARE/,'The court is identified in the indoor HUD');
  assert.equal(storefronts.get('visit-action').hidden,true,'The open concourse does not offer an unrelated shop action');
 }
}
console.log('Neighborhood controller passed: Newcastle Towers and its courtyard, the eastern neighborhood house, southern Hayvenhurst house, Fashion Square and its center court, Valley College and Monarch Stadium, six branded retail stores, Genesta Park, three bridges, bank lobby, parking roof, infill street and animation studio bookmarks retain all three developed eras.');

// A rooftop visit stays on the 49.60 m roof, including an era change made
// after walking away from its hidden bookmark. No public link reveals it.
for(const era of ['brick','photo','modern'])for(const stop of [imperialRooftopStop,imperialGloveStop]){
 const test=harness(),r=test.ctx,rf=test.flow;
 assert(rf.changeFinish(era));r.ready=true;r.timeTravel=travel.unlockTimeTravel(r.timeTravel);
 assert(rf.go(rf.linkedPlace(stop.id),false));
 assert.equal(r.timeTravel.era,era);assert.equal(r.y,imperialRooftop.height);
 assert.equal(rf.walkHeight(...plan.grid([r.x,r.z])),imperialRooftop.height);
 assert.equal(rf.isOutside(...plan.grid([r.x,r.z])),true);
 rf.actualUpdateLabels();
 assert.equal(test.get('location-name').textContent,'Imperial Bank · Rooftop helipad');
 assert.match(test.get('level').textContent,/ROOFTOP/);
 assert.equal(test.get('street-switch').value,'outside','The high roof is outside even above the 2000s plaza footprint');
 assert.equal(test.get('visit-action').hidden,true,'A rooftop visitor must not see a ground-level studio action');
 assert(getDirectoryPlaces(era).every(p=>p.id!==stop.id),'The Easter egg roof is absent from the public Directory');
 const pose=()=>[r.x,r.z,r.y,r.eyeY,r.yaw,r.pitch,r.walkFov,r.viewId];
 const before=pose();
 for(const next of ['brick','photo','modern']){
  assert(rf.changeFinish(next));assert.deepEqual(pose(),before,'Shared roof bookmark preserves position and lens');
 }
 r.viewId=null;
 const walked=pose();assert(rf.changeFinish('photo'));assert.deepEqual(pose(),walked,'Walking away from bookmark still preserves the roof on an era change');
 assert(rf.changeFinish('wilderness'));assert.equal(r.y,0,'The natural landscape does not retain an invisible roof');
 assert(rf.changeFinish('photo'));assert.deepEqual(pose(),walked,'Wilderness return restores the exact rooftop walking pose');
}
console.log('Imperial rooftop controller passed: two hidden bookmarks, outdoor labels, 49.60 m walking, three-era pose continuity and exact wilderness return.');

// Exercise the production lighting dropdown, including changes after lockout.
// Each different setting restores exactly five switches without granting the
// car unlock, moving an outside visitor, or altering the discovery journal.
for(const era of ['brick','photo','modern']){
 const refill=harness(),r=refill.ctx,rf=refill.flow;
 rf.changeFinish(era);r.ready=true;
 const outside=plan.places.find(p=>p.id==='intersection');
 [r.x,r.z]=plan.world(outside.p);r.y=r.eyeY=0;r.viewId=outside.id;
 r.progress.discover('areas','ventura-sepulveda');
 for(const [from,to] of [['day','night'],['night','sunset'],['sunset','xmas'],['xmas','cloudy'],['cloudy','retrowave'],['retrowave','day']]){
  r.timeTravel={era:r.timeTravel.era,switches:5,unlocked:false};
  rf.changeTime(from);
  assert.equal(r.timeTravel.switches,5,'Applying saved lighting cannot refill the budget');
  const before={era:r.timeTravel.era,x:r.x,z:r.z,y:r.y,progress:r.progress.snapshot()};
  rf.travelNotice(travel.DELOREAN_MESSAGE);
  r.timeChoice.onchange();
  assert.equal(r.timeTravel.switches,5,'Selecting the same lighting cannot refill the budget');
  assert.equal(refill.get('time-travel-notice').hidden,false);
  r.timeChoice.value=to;r.timeChoice.onchange();
  assert.equal(r.timeTravel.switches,0,from+' to '+to+' restores five switches');
  assert.equal(refill.get('time-travel-notice').hidden,true,'Dismiss an obsolete lockout notice');
  assert.equal(r.root.dataset.light,to);assert.equal(r.timeChoice.value,to);
  assert.deepEqual({era:r.timeTravel.era,x:r.x,z:r.z,y:r.y,progress:r.progress.snapshot()},before);
  assert.equal(r.timeTravel.unlocked,false);
  assert.equal(r.eraButtons.find(b=>b.dataset.finish==='wilderness').hidden,true);
  assert.equal(travel.requestEraChange(r.timeTravel,'wilderness').allowed,false);
  for(let trip=1;trip<=5;trip++){
   assert(rf.changeFinish(r.timeTravel.era==='photo'?'brick':'photo',true));
   assert.equal(r.timeTravel.switches,trip,'Each restored switch is counted exactly once');
  }
  assert.equal(rf.changeFinish(r.timeTravel.era==='brick'?'photo':'modern',true),false,'A refill is five switches, not unlimited travel');
 }
 r.timeTravel=travel.unlockTimeTravel(r.timeTravel);
 const unlimited=r.timeTravel;
 r.timeChoice.value='night';r.timeChoice.onchange();
 assert.strictEqual(r.timeTravel,unlimited,'Changing lighting preserves permanent unlimited travel');
 assert(rf.changeFinish('wilderness'));
 assert.equal(r.timeTravel.switches,unlimited.switches+1,'Automatic wilderness daylight does not reset the counter');
 assert(rf.changeFinish('photo'));
 assert.equal(r.timeTravel.switches,unlimited.switches+2,'Restored lighting does not reset the counter');
}
console.log('Lighting refills passed: actual dropdown binding, all six settings, repeat refills, five-switch limits, quiet same-value/automatic changes, unchanged position/progress, cleared lockout notices, and preserved DeLorean/1800s rules.');

// Bicycle availability belongs to the 1990s, including prompts, old bookmarks
// and direct action calls. Leaving that era parks a moving bike. The public
// directory no longer advertises vehicle shortcuts in any decade.
const bikeRun=harness(),b=bikeRun.ctx,bf=bikeRun.flow;
b.ready=true;b.timeTravel=travel.unlockTimeTravel(b.timeTravel);
assert(bf.changeFinish('brick'));
assert.equal(bf.bikeAvailable(),false);assert.equal(b.bikeWorld.visible,false);
assert(!bf.mapPlaces(-2).some(p=>['bike-trip','robinsons-bikes'].includes(p.id)),'The 1980s directory must not advertise bicycles');
bf.bikePrompt(b.bike.s.x,b.bike.s.z);
assert.equal(bikeRun.get('bike-controls').hidden,true);assert.equal(b.bikeAction,'');
const unavailableBike={...b.bike.s};bf.useBike('mount');
assert.deepEqual({...b.bike.s},unavailableBike,'A stale bike action must not mount the hidden 1980s bicycle');
assert(bf.changeFinish('photo'));
assert.equal(bf.bikeAvailable(),true);assert.equal(b.bikeWorld.visible,true);
assert(!bf.mapPlaces(-2).some(p=>['bike-trip','robinsons-bikes'].includes(p.id)),'The 1990s directory keeps vehicles as discoveries');
const bikeStop=plan.places.find(p=>p.id==='bike-trip');assert(bikeStop);
assert.equal(bikeStop.finish,'photo','The bike shortcut must select its actual era');
assert(bf.changeFinish('brick'));
assert(bf.go(bikeStop,true));assert.equal(b.timeTravel.era,'photo');
assert.equal(b.location.searchParams.get('finish'),'1990s','The 1990s bike bookmark preserves its era when the game defaults to the 1980s');
assert.equal(b.location.hash,'#bike-trip');
assert.equal(plan.heightAt(b.bike.s.x,b.bike.s.z,b.bike.s.h,0,false),b.bike.s.h,'The 1990s bike start needs a real, open floor');
bf.bikePrompt(...plan.grid([b.x,b.z]));
assert.equal(b.bikeAction,'mount','An old bookmarked arrival must remain close enough to mount the bicycle');
assert.equal(bikeRun.get('bike-controls').hidden,false);
bf.useBike(b.bikeAction);assert(b.bike.active());assert(b.root.classList.contains('cycling'));
const bikeStart={...b.bike.s};
for(let frame=0;frame<60;frame++)b.bike.advance(1/60,1,0,false,false,bf.otherObstacle);
assert(Math.hypot(b.bike.s.x-bikeStart.x,b.bike.s.z-bikeStart.z)>1,'The 1990s starting lane must allow a real ride');
bf.bikePose();assert(bf.changeFinish('brick'));
assert.equal(b.bike.active(),false);assert.equal(b.bike.s.speed,0);
assert.equal(b.bikeWorld.visible,false);assert(!b.root.classList.contains('cycling'));
bf.bikePrompt(...plan.grid([b.x,b.z]));assert.equal(bikeRun.get('bike-controls').hidden,true);
const parkedBike={...b.bike.s};assert(bf.changeFinish('photo'));
assert.equal(b.bikeWorld.visible,true);assert.deepEqual({...b.bike.s},parkedBike,'The parked 1990s bicycle must persist across an era visit');
for(const destination of ['modern','wilderness']){
 bf.useBike('mount');assert(b.bike.active());
 assert(bf.changeFinish(destination));assert.equal(bf.bikeAvailable(),false);
 assert.equal(b.bike.active(),false);assert.equal(b.bikeWorld.visible,false);
 bf.bikePrompt(...plan.grid([b.x,b.z]));assert.equal(bikeRun.get('bike-controls').hidden,true);
 assert(bf.changeFinish('photo'));assert.equal(b.bikeWorld.visible,true);
}
const lockedBike=harness(),lb=lockedBike.ctx,lbf=lockedBike.flow;
lb.ready=true;lb.timeTravel={era:'brick',switches:5,unlocked:false};lb.finishChoice.value='brick';
const beforeLockedBike={...lb.bike.s},beforeLockedPose=[lb.x,lb.z,lb.y];
assert.equal(lbf.go(bikeStop,true),false,'A 1990s bike bookmark must obey the forward-travel lock');
assert.deepEqual({...lb.bike.s},beforeLockedBike);assert.deepEqual([lb.x,lb.z,lb.y],beforeLockedPose);
assert.equal(lockedBike.get('time-travel-message').textContent,travel.DELOREAN_MESSAGE);
assert.equal(lockedBike.get('time-travel-detail').textContent,'');
console.log('Bicycle controller passed: 1990s-only visibility and prompts, hidden directory shortcuts, working old bookmarks, safe parking across eras, and locked-bookmark protection without location hints.');
const modernRun=harness(),m=modernRun.ctx,mf=modernRun.flow;
const setModernPose=(p,h=0)=>{[m.x,m.z]=plan.world(p);m.eyeY=m.y=h};
const assertModernSafe=label=>{
 const [gx,gz]=plan.grid([m.x,m.z]),ground=mf.walkHeight(gx,gz,m.y);
 assert.notEqual(ground,null,label+' has no target-era floor');
 assert(Math.abs(ground-m.y)<.001,label+' is suspended above or below its floor');
 assert(!mf.otherObstacle(gx,gz,m.y),label+' is inside an obstacle');
};
assert(mf.changeFinish('modern',true));
assert.equal(m.timeTravel.unlocked,false);assert.equal(m.timeTravel.switches,0);
assert.equal(m.model.modern,true);assert.equal(m.bikeWorld.visible,false);
assert.equal(m.eraButtons.find(b=>b.dataset.finish==='modern').hidden,false);
assert.equal(m.eraButtons.find(b=>b.dataset.finish==='wilderness').hidden,true);
assert.equal(m.location.searchParams.get('finish'),'2000s');
assert(m.floorButtons.find(b=>b.dataset.floor==='-3').hidden);
assert(!m.floorButtons.some(b=>b.dataset.floor==='-4'));
assert.deepEqual(mf.mapPlaces(1).map(p=>p.id),directoryMapPlaces('modern',1).map(p=>p.id));
assert(!mf.mapPlaces(-2).some(p=>p.id==='rubins-red-hot'),'Removed Rubin’s must not remain in the 2000s directory');
assert(!mf.mapPlaces(-2).some(p=>p.id==='time-machine'),'The DeLorean must remain a hidden discovery');
assertModernSafe('Initial 2000s placement');

// A fifth trip can arrive in the 2000s, then backward travel remains available.
m.ready=true;m.timeTravel={era:'photo',switches:4,unlocked:false};m.finishChoice.value='photo';
assert(mf.changeFinish('modern'));assert.equal(m.timeTravel.switches,5);
assert(mf.changeFinish('photo'));assert.equal(m.timeTravel.switches,6);
const deniedModern={x:m.x,z:m.z,y:m.y,era:m.timeTravel.era,url:m.location.href};
assert.equal(mf.changeFinish('modern',true),false);
assert.deepEqual({x:m.x,z:m.z,y:m.y,era:m.timeTravel.era,url:m.location.href},deniedModern);
assert.equal(modernRun.get('time-travel-message').textContent,travel.DELOREAN_MESSAGE);
assert.equal(modernRun.get('time-travel-detail').textContent,'','Later-era lockouts must not reveal the parking roof or theater shortcut');

// Exercise the actual target-floor relocation from several occupied old spaces.
m.timeTravel=travel.unlockTimeTravel(m.timeTravel);
for(const id of ['elevator-court','robinsons-counters','arcade-floor','north-stairs']){
 const p=plan.places.find(p=>p.id===id);assert(p,'Missing old test stop '+id);
 assert(mf.changeFinish('photo'));assert(mf.go(p,false));
 assert(mf.changeFinish('modern'));
 assertModernSafe('Rebuilt-era arrival from '+id);
}
for(const id of ['modern-dsw','modern-pacific-16','modern-upper-gallery']){
 const p=modern.modernPlaces.find(p=>p.id===id);assert(p);
 assert(mf.go(p,false));assert.equal(m.timeTravel.era,'modern');
 assert(mf.changeFinish('photo'));
 assertModernSafe('Old-era arrival from '+id);
}

// Shared roads retain both the camera coordinates and a moved parked car.
assert(mf.changeFinish('photo'));setModernPose([568,631]);m.viewId='intersection';
const parked=m.cars[0];Object.assign(parked,{x:485,z:700,y:-.11,yaw:0,speed:0,steer:0});
const roadPose=[m.x,m.z,m.y],parkedPose={...parked};
assert(mf.changeFinish('modern'));
assert.deepEqual([m.x,m.z,m.y],roadPose,'A valid shared-street camera must stay in place');
assert.deepEqual({...parked},parkedPose,'A valid parked car must not be sent home');
assert(mf.changeFinish('photo'));
assert.deepEqual([m.x,m.z,m.y],roadPose);assert.deepEqual({...parked},parkedPose);
assert(mf.go(modern.modernPlaces.find(p=>p.id==='modern-promenade'),true));
assert.equal(m.location.searchParams.get('finish'),'2000s');
assert.equal(m.location.hash,'#modern-promenade');
setModernPose(from,2*plan.RISE);
assert.equal(mf.screenPortal(...from,...to),false,'The vanished Pacific Four screen must not trigger in the 2000s');

// Enter the real DeLorean in the new era, then round-trip through the landscape.
const fresh=harness(),c=fresh.ctx,cf=fresh.flow;
assert(cf.changeFinish('modern'));c.ready=true;
assert.equal(c.motors.era,'modern','The rebuilt Galleria needs No Pines');
assert(cf.go(deloreanStop,false));assert.equal(c.timeTravel.era,'modern');
const timeCar=c.cars[c.deloreanSlot];
const newExit=driving.carExitPoint(timeCar,false,(x,z,y)=>c.cars.some((other,i)=>i!==c.deloreanSlot&&driving.carContains(other,x,z,y)),false,true);
assert(newExit);[c.x,c.z]=plan.world(newExit.p);c.y=c.eyeY=newExit.height;
cf.toggleCar();assert.equal(c.driving,c.deloreanSlot);assert(c.timeTravel.unlocked);
cf.toggleCar();assert.equal(c.driving,-1);
const modernWide=modern.modernPlaces.find(p=>p.id==='modern-upper-gallery');
assert(cf.go(modernWide,false));cf.changeTime('sunset');
const beforeModernPast={x:c.x,z:c.z,y:c.y,yaw:c.yaw,pitch:c.pitch,viewId:c.viewId,walkFov:c.walkFov,lensShift:c.lensShift};
assert(cf.changeFinish('wilderness'));assert.equal(c.modernWorld.visible,false);
assert(cf.changeFinish('modern'));assert.equal(c.model.modern,true);assert.equal(c.modernWorld.visible,true);
assert.equal(c.timeChoice.value,'sunset');assert(c.timeTravel.unlocked);
for(const key of Object.keys(beforeModernPast))assert.equal(c[key],beforeModernPast[key],'Restore 2000s viewpoint '+key);
assert.equal(cf.walkHeight(...plan.grid([c.x,c.z]),c.y),c.y);

// Explicit 2000s controls use the safe exterior arrival. Run the handlers bound
// by the production source, while the directory and saved-return checks above
// continue to exercise changeFinish's ordinary pose-preserving behavior.
const frontArrival=plan.places.find(p=>p.id==='intersection');assert(frontArrival);
function modernControlHarness(from='photo'){
 const test=harness();assert(test.flow.changeFinish(from));test.ctx.ready=true;
 return test;
}
function clickModern(test){
 const button=test.ctx.eraButtons.find(b=>b.dataset.finish==='modern');
 assert.equal(typeof button.onclick,'function','The actual 2000s button must be wired');
 return button.onclick();
}
function assertFrontArrival(test,label,shifted=false){
 const q=test.ctx,f=test.flow,p=plan.grid([q.x,q.z]),distance=Math.hypot(p[0]-frontArrival.p[0],p[1]-frontArrival.p[1])*plan.SCALE;
 assert.equal(q.timeTravel.era,'modern',label+' selects the 2000s');
 assert.equal(q.viewId,'intersection',label+' identifies the exterior arrival');
 if(shifted)assert(distance>0&&distance<5,label+' must stay close to the corner while avoiding a parked car');
 else assert(distance<1e-8,label+' must use the corner anchor');
 assert.equal(q.y,0,label+' must arrive at street level');assert.equal(q.eyeY,q.y);
 assert.equal(f.walkHeight(...p,q.y),q.y,label+' needs a supported walking surface');
 assert(!f.otherObstacle(...p,q.y),label+' must not overlap a car or building');
 const expectedYaw=Math.atan2(frontArrival.target[0]-p[0],p[1]-frontArrival.target[1]);
 assert(Math.abs(q.yaw-expectedYaw)<1e-10,label+' must face the Galleria from its final position');
 assert.equal(q.pitch,frontArrival.pitch);assert.equal(q.walkFov,frontArrival.fov||69);assert.equal(q.lensShift,0);
 assert.equal(q.driving,-1);assert.equal(q.bike.active(),false);assert.equal(q.towerRide,null);
 assert.equal(q.keys.size,0);assert.equal(q.held.size,0);
 assert.equal(q.location.searchParams.get('finish'),'2000s');assert.equal(q.location.hash,'#intersection');
 f.syncViewChoice();assert.equal(test.get('street-switch').value,'outside');
}
let modernArrivals=0;
for(const era of ['brick','photo'])for(const id of ['elevator-court','robinsons-counters','arcade-floor']){
 const test=modernControlHarness(era),q=test.ctx,f=test.flow;
 assert(f.go(plan.places.find(p=>p.id===id),false));
 const trips=q.timeTravel.switches;q.keys.add('KeyW');q.held.add('forward');
 assert(clickModern(test));assertFrontArrival(test,era+' '+id);modernArrivals++;
 assert.equal(q.timeTravel.switches,trips+1,'One button click must count as one era change');
}
for(const mode of ['roof','moving-lift']){
 const test=modernControlHarness(),q=test.ctx,f=test.flow;
 if(mode==='roof')assert(f.go(tower.towerRoofStop,false));
 else{
  assert(f.go(tower.towerLobbyStop,false));assert(f.useTowerLift());f.advanceTowerRide(.8);
  assert(q.towerRide&&q.y>0&&q.y<tower.executiveTower.roofHeight);
 }
 assert(clickModern(test));assertFrontArrival(test,'Tower '+mode);modernArrivals++;
}
{
 const test=modernControlHarness(),q=test.ctx,f=test.flow;
 assert(f.go(bikeStop,false));f.bikePrompt(...plan.grid([q.x,q.z]));f.useBike(q.bikeAction);assert(q.bike.active());
 q.bike.advance(.2,1,0,false,false,f.otherObstacle);f.bikePose();
 assert(clickModern(test));assertFrontArrival(test,'Bicycle arrival');assert.equal(q.bike.s.speed,0);modernArrivals++;
}
{
 const test=modernControlHarness(),q=test.ctx,f=test.flow;
 const home=movieVehicleHomes.find(home=>home.id==='ecto-1'),slot=driving.fleetHomes.findIndex(h=>h.id===home.id),car=q.cars[slot];
 assert(f.go(movieVehicleStops.find(p=>p.vehicleId===home.id),false));f.toggleCar();assert.equal(q.driving,slot);
 for(let frame=0;frame<45;frame++)driving.advanceCar(car,{forward:true},1/60,false,f.otherObstacle);
 assert(car.speed>0);const parked=[car.x,car.z,car.y];
 assert(clickModern(test));assertFrontArrival(test,'Moving car arrival');modernArrivals++;
 assert.equal(car.speed,0);assert.equal(car.steer,0);assert.deepEqual([car.x,car.z,car.y],parked,'The departed car stays parked where it stopped');
}
{
 const test=modernControlHarness('modern'),q=test.ctx,f=test.flow;
 // Repeated clicks must rescue someone even after the free-trip budget is used.
 q.timeTravel={era:'modern',switches:8,unlocked:false};
 for(let i=0;i<2;i++){
  const trapped=modern.modernSourcePoint([325,925]);[q.x,q.z]=plan.world(trapped);q.y=q.eyeY=1.2;
  assert(f.walkHeight(...trapped,q.y)===null||f.otherObstacle(...trapped,q.y),'Exercise an occupied rebuilt building');
  q.yaw=2.4;q.pitch=-.5;q.keys.add('KeyW');q.held.add('forward');
  assert(clickModern(test));assertFrontArrival(test,'Same-era rescue '+i);modernArrivals++;
  assert.equal(q.timeTravel.switches,8,'A same-era rescue does not spend a time-travel change');
 }
}
{
 const test=modernControlHarness(),q=test.ctx,car=q.cars[0];
 Object.assign(car,{x:frontArrival.p[0],z:frontArrival.p[1],y:0,yaw:0,speed:0,steer:0});
 const parked={...car};assert(clickModern(test));assertFrontArrival(test,'Occupied corner arrival',true);modernArrivals++;
 assert.deepEqual({...car},parked,'Arrival must avoid a parked vehicle without moving it');
}
{
 const test=modernControlHarness('modern'),q=test.ctx,f=test.flow;
 q.timeTravel=travel.unlockTimeTravel(q.timeTravel);
 assert(f.go(modern.modernPlaces.find(p=>p.id==='modern-upper-gallery'),false));
 assert(f.changeFinish('wilderness'));assert(q.modernReturn);
 assert(clickModern(test));assertFrontArrival(test,'Explicit return from 1800s');modernArrivals++;
 assert.equal(q.modernWorld.visible,true);assert.equal(q.modernReturn,null);
}
{
 const test=modernControlHarness('brick'),q=test.ctx,f=test.flow;
 assert(f.go(plan.places.find(p=>p.id==='arcade-floor'),false));
 q.timeTravel={era:'brick',switches:5,unlocked:false};
 const before={x:q.x,z:q.z,y:q.y,eyeY:q.eyeY,yaw:q.yaw,pitch:q.pitch,viewId:q.viewId,driver:q.driving,url:q.location.href};
 assert.equal(clickModern(test),false,'The explicit arrival must still obey the DeLorean lock');
 assert.deepEqual({x:q.x,z:q.z,y:q.y,eyeY:q.eyeY,yaw:q.yaw,pitch:q.pitch,viewId:q.viewId,driver:q.driving,url:q.location.href},before);
 assert.equal(q.timeTravel.era,'brick');assert.equal(q.timeTravel.switches,5);
 assert.equal(test.get('time-travel-message').textContent,travel.DELOREAN_MESSAGE);
 assert.equal(test.get('time-travel-detail').textContent,'');
}
{
 const test=modernControlHarness(),q=test.ctx,f=test.flow;
 assert(f.go(plan.places.find(p=>p.id==='robinsons-counters'),false));
 q.finishChoice.value='modern';assert.equal(typeof q.finishChoice.onchange,'function');
 assert(q.finishChoice.onchange());assertFrontArrival(test,'Historical era dropdown');modernArrivals++;
}
console.log(`Explicit 2000s controls passed: ${modernArrivals} safe front-corner arrivals, actual button/dropdown bindings, stopped vehicles and lifts, repeated rescue without extra trips, occupied-anchor avoidance, and unchanged denied-travel poses.`);

// The tower is a shared viewpoint, reached either instantly from the existing
// view selector or through the entrance and express lift.
assert(viewSelect,'The existing view control must expose its three destinations');
for(const value of ['atrium','outside','roof'])assert(new RegExp('value="'+value+'"').test(viewSelect),'Missing quick view '+value);
const towerRun=harness(),t=towerRun.ctx,tf=towerRun.flow;
t.ready=true;
const towerPose=()=>({x:t.x,z:t.z,y:t.y,eyeY:t.eyeY,yaw:t.yaw,pitch:t.pitch,viewId:t.viewId,walkFov:t.walkFov,lensShift:t.lensShift});
const assertTowerFloor=label=>assert.equal(tf.walkHeight(...plan.grid([t.x,t.z]),t.y),t.y,label+' must land on a real floor');
tf.chooseView('roof');
assert.equal(t.timeTravel.era,'photo');assert.equal(t.timeTravel.unlocked,false);
assert.equal(t.timeTravel.switches,0,'A quick viewpoint is not time travel');
assert.equal(t.y,tower.executiveTower.roofHeight);
assert.deepEqual([t.x,t.z],plan.world(tower.towerRoofStop.p));
assert.equal(t.viewId,tower.towerRoofStop.id);assert.equal(t.location.hash,'#'+tower.towerRoofStop.id);
assertTowerFloor('Direct roof visit');
tf.syncViewChoice();assert.equal(towerRun.get('street-switch').value,'roof');
tf.chooseView('outside');assert.equal(t.viewId,'ventura-view');assertTowerFloor('Outside return');
tf.chooseView('atrium');assert.equal(t.viewId,'elevator-court');assertTowerFloor('Atrium return');

// The physical route starts at the lobby, carries the same player continuously
// between elevations, and releases them at the roof's walkable lift exit.
assert(tf.go(tower.towerLobbyStop,false));
assert(tf.useTowerLift());assert(t.towerRide);assert.equal(t.towerRide.to,tower.executiveTower.roofHeight);
const shaftXZ=[t.x,t.z];
tf.advanceTowerRide(tower.executiveTower.rideSeconds*.25);
assert(t.y>0&&t.y<tower.executiveTower.roofHeight,'The elevator must actually traverse intermediate heights');
assert.deepEqual([t.x,t.z],shaftXZ,'The elevator must hold its passenger inside the shaft');
const inRide=towerPose();tf.step(.3,.3);
assert.deepEqual(towerPose(),inRide,'Walking input must not leave a moving cabin');
let elapsed=tower.executiveTower.rideSeconds*.25;
while(t.towerRide&&elapsed<tower.executiveTower.rideSeconds+.1){tf.advanceTowerRide(1/60);elapsed+=1/60}
assert.equal(t.towerRide,null,'The express elevator must finish within its advertised duration');
assert.equal(t.y,tower.executiveTower.roofHeight);assert.equal(t.eyeY,t.y);
assert.deepEqual([t.x,t.z],plan.world(tower.executiveTower.roofExitPoint));
assert.equal(t.executiveLift.height,t.y);assertTowerFloor('Express roof arrival');
// Walk back into the lift's boarding zone using a point that the geometry test
// independently connects to the rooftop exit.
[t.x,t.z]=plan.world(tower.executiveTower.liftCenter);
assert(tf.useTowerLift());assert.equal(t.towerRide.to,0);
for(let i=0;t.towerRide&&i<240;i++)tf.advanceTowerRide(1/60);
assert.equal(t.towerRide,null);assert.equal(t.y,0);assert.equal(t.eyeY,0);
assert.deepEqual([t.x,t.z],plan.world(tower.towerLobbyStop.p));assertTowerFloor('Express lobby return');

// Changing destinations or eras during a fast ride must never strand someone
// between floors. All three mall eras retain the same roof and selected lens.
assert(tf.useTowerLift());tf.advanceTowerRide(tower.executiveTower.rideSeconds*.5);tf.chooseView('outside');
assert.equal(t.towerRide,null);assert.equal(t.viewId,'ventura-view');assertTowerFloor('Interrupted view change');
t.timeTravel=travel.unlockTimeTravel(t.timeTravel);
assert(tf.go(tower.towerLobbyStop,false));assert(tf.useTowerLift());tf.advanceTowerRide(.4);
assert(tf.changeFinish('modern'));assert.equal(t.towerRide,null);assertTowerFloor('Interrupted era change');
// A delayed frame finishes cleanly at the endpoint instead of overshooting the
// roof, and the equivalent descent still returns to the ground landing.
assert(tf.go(tower.towerLobbyStop,false));assert(tf.useTowerLift());tf.advanceTowerRide(100);
assert.equal(t.towerRide,null);assert.equal(t.y,tower.executiveTower.roofHeight);assertTowerFloor('Long-frame ascent');
[t.x,t.z]=plan.world(tower.executiveTower.liftCenter);
assert(tf.useTowerLift());tf.advanceTowerRide(100);
assert.equal(t.towerRide,null);assert.equal(t.y,0);assertTowerFloor('Long-frame descent');
assert(tf.useTowerLift());tf.advanceTowerRide(tower.executiveTower.rideSeconds*.75);
assert(tf.changeFinish('wilderness'));assert.equal(t.towerRide,null);
assert(tf.changeFinish('modern'));assert.equal(t.y,tower.executiveTower.roofHeight);assertTowerFloor('Interrupted high ride through wilderness');
for(const era of ['brick','photo','modern']){
 assert(tf.changeFinish(era));tf.chooseView('roof');
 assert.equal(t.timeTravel.era,era);assert(tf.onTowerRoof(...plan.grid([t.x,t.z]),t.y));
 assert(!tf.mapPlaces(-2).some(p=>p.id===tower.towerLobbyStop.id),'The curated list needs only one tower destination');
 assert(tf.mapPlaces(-2).some(p=>p.id===tower.towerRoofStop.id),'Tower roof must be in every Outside directory');
 const before=towerPose(),next=era==='modern'?'photo':'modern';
 assert(tf.changeFinish(next));assert.deepEqual(towerPose(),before,'A shared tower view must preserve its pose and calibrated lens across eras');
 tf.changeTime('sunset');const saved=towerPose();
 assert(tf.changeFinish('wilderness'));assert.equal(t.towerRide,null);
 assert.equal(t.modernWorld.visible,false);assert.equal(t.y,0);
 assert.equal(tf.useTowerLift(),false,'The tower elevator must not exist in the 1800s');
 assert(tf.changeFinish(next));assert.deepEqual(towerPose(),saved,'The wilderness round-trip must restore the tower view exactly');
 assert.equal(t.timeChoice.value,'sunset');assertTowerFloor('Tower return from wilderness');
}

// Time-Out moves to the north bank only in the renovated era. Exercise actual
// bookmark resolution, physical prompts and free walking across that transform.
for(const [from,to] of [['brick','photo'],['photo','brick']]){
 const test=harness(),a=test.ctx,af=test.flow;
 af.changeFinish(from);a.ready=true;a.timeTravel=travel.unlockTimeTravel(a.timeTravel);
 const floor=2*plan.RISE,beforeRoom=plan.arcadeForEra(from),afterRoom=plan.arcadeForEra(to);
 const oldLayout=plan.arcadeCabinetsForEra(from),newLayout=plan.arcadeCabinetsForEra(to);
 const pose=p=>{[a.x,a.z]=plan.world(p);a.y=a.eyeY=floor;a.viewId=null};
 const close=(actual,expected,label)=>assert(Math.hypot(actual[0]-expected[0],actual[1]-expected[1])<1e-8,label);
 for(const id of ['arcade','arcade-floor','arcade-favorites','arcade-fighters','canyon-flight']){
  af.changeFinish(from);
  const base=plan.places.find(p=>p.id===id),old=plan.placeForEra(base,from),next=plan.placeForEra(base,to);
  for(const input of [base,old,plan.placeForEra(base,to)]){
   assert(af.go(input,false));close([a.x,a.z],plan.world(old.p),'Raw or already resolved arcade views arrive once');
  }
  assert(af.changeFinish(to));close([a.x,a.z],plan.world(next.p),'An arcade bookmark follows the selected room');
  assert.equal(a.viewId,id);assert.equal(a.y,floor);
 }
 af.changeFinish(from);af.go(plan.places.find(p=>p.id==='arcade-floor'),false);
 af.openPanel('arcade');assert.equal(test.calls.arcadeReader,from);
 assert(test.get('arcade-content').hidden===false);
 assert.equal(test.get('panel-title').textContent,arcadeEraLabel(from)+' arcade lineup');
 assert(af.changeFinish(to));assert.equal(a.panel.open,false,'Time travel closes the old lineup');
 af.openPanel('arcade');assert.equal(test.calls.arcadeReader,to);
 assert.equal(test.get('panel-title').textContent,arcadeEraLabel(to)+' arcade lineup');
 const names=af.mapPlaces(2).filter(p=>p.id.startsWith('arcade'));
 assert.equal(names.length,1);assert.equal(names[0].id,'arcade');assert(names[0].name.includes(arcadeEraLabel(to)));
 assert.deepEqual(names[0].p,plan.placeForEra(plan.places.find(p=>p.id==='arcade'),to).p,'Directory map marker follows the moved room');
 for(const local of [[245.4,220],[261.6,226],[253.5,234.2]]){
  af.changeFinish(from);const old=beforeRoom.point(local),next=afterRoom.point(local);
  assert.equal(plan.heightAt(...old,floor,0,from==='brick'),floor);
  assert.equal(plan.heightAt(...next,floor,0,to==='brick'),floor);
  pose(old);a.yaw=.72;a.pitch=-.11;
  assert(af.changeFinish(to));close([a.x,a.z],plan.world(next),'A free walker retains the local arcade position');
  assert(Math.abs(a.yaw-(.72+beforeRoom.yaw-afterRoom.yaw))<1e-10,'A free walker keeps their heading relative to the room');
  assert.equal(a.pitch,-.11);assert.equal(a.y,floor);
 }
 af.changeFinish(from);
 let expandingPoint=null;
 for(let i=0;i<oldLayout.length&&!expandingPoint;i++){
  const old=oldLayout[i],next=newLayout[i];if(next.width<=old.width)continue;
  for(const sign of [-1,1]){
   const lateral=sign*((old.width+next.width)/4+.015)/plan.SCALE;
   const p=[old.p[0]+Math.cos(old.yaw)*lateral,old.p[1]-Math.sin(old.yaw)*lateral];
   const mapped=afterRoom.point(beforeRoom.toLocal(p));
   if(plan.heightAt(...p,floor,0,from==='brick')===floor&&plan.heightAt(...mapped,floor,0,to==='brick')===null){expandingPoint=p;break}
  }
 }
 assert(expandingPoint,'Exercise a replacement cabinet that is wider at the corresponding local position');
 pose(expandingPoint);assert(af.changeFinish(to));
 const safe=plan.placeForEra(plan.places.find(p=>p.id==='arcade-floor'),to);
 close([a.x,a.z],plan.world(safe.p),'A wider cabinet sends the walker to the selected room entrance');
 assert.equal(a.y,floor);assert.equal(a.eyeY,floor);
 assert.equal(af.walkHeight(...plan.grid([a.x,a.z]),a.y),floor,'New cabinet must not trap the visitor');
}
{
 const test=harness(),a=test.ctx,af=test.flow;
 af.changeFinish('photo');a.ready=true;a.timeTravel=travel.unlockTimeTravel(a.timeTravel);
 // This is supported dining floor where the old featured cabinet stood.
 [a.x,a.z]=plan.world(plan.arcadeForEra('brick').canyon.p);a.y=a.eyeY=2*plan.RISE;a.viewId=null;
 assert.equal(af.walkHeight(...plan.grid([a.x,a.z]),a.y),a.y);
 af.actualUpdateLabels();assert.equal(test.get('arcade-lineup').hidden,true,'The vacated room has no stale lineup prompt');
 assert.notEqual(a.nearVisit?.id,'canyon-flight','The vacated room has no stale play prompt');
}
console.log('Arcade controller passed: ten raw/resolved bookmark pairs, moved map marker, six rigid free-walk poses, safe wider-cabinet rescue in both directions, and no old-room prompts.');

// The same physical stop launches a different playable game in each classic
// era. Switching panels, eras, or closing the dialog must stop both game loops.
const playableStop=plan.places.find(p=>p.id==='canyon-flight');
assert(plan.placeName(playableStop,'brick').includes('Felix'));
assert(plan.placeName(playableStop,'photo').includes('Thunder Blade'));
for(const era of ['brick','photo']){
 const test=harness(),a=test.ctx,af=test.flow,expected=era==='brick'?'pinball':'canyon',inactive=expected==='pinball'?'canyon':'pinball';
 af.changeFinish(era);a.ready=true;a.timeTravel=travel.unlockTimeTravel(a.timeTravel);
 assert(af.go(playableStop,false));af.actualUpdateLabels();
 assert.equal(a.nearVisit?.id,'canyon-flight','The physical featured cabinet supplies the play action');
 assert.equal(test.get('arcade-lineup').hidden,false,'The physical room supplies its lineup action');
 af.openVisit();
 assert.equal(test.get(expected+'-content').hidden,false,'The cabinet action opens the current-era game');
 assert.equal(test.get(inactive+'-content').hidden,true,'The other decade game stays hidden');
 assert.equal(a[expected].active,true);assert.equal(a[inactive].active,false);
 for(const request of ['pinball','canyon']){
  af.openPanel(request);
  assert.equal(test.get(expected+'-content').hidden,false,'Legacy/direct panel requests remain era-aware');
  assert.equal(test.get(inactive+'-content').hidden,true);
  assert.equal(a[expected].active,true);assert.equal(a[inactive].active,false);
 }
 af.openPanel('help');assert.equal(a.canyon.active,false);assert.equal(a.pinball.active,false);
 af.openPanel(expected);a.panel.close();
 assert.equal(a.canyon.active,false,'Closing the dialog stops the helicopter game');
 assert.equal(a.pinball.active,false,'Closing the dialog stops pinball');
 af.openPanel(expected);
 assert(af.changeFinish(era==='brick'?'photo':'brick'));
 assert.equal(a.panel.open,false);assert.equal(a.canyon.active,false);assert.equal(a.pinball.active,false);
 for(const next of ['modern','wilderness']){
  assert(af.changeFinish(next));
  const before=[test.calls.canyonReady||0,test.calls.pinballReady||0];
  af.openPanel('canyon');af.openPanel('pinball');
  assert.deepEqual([test.calls.canyonReady||0,test.calls.pinballReady||0],before,'Unavailable eras cannot launch either arcade game');
  assert.equal(a.canyon.active,false);assert.equal(a.pinball.active,false);
 }
}
assert(explorationCatalog.eggs.some(egg=>egg.id==='felix-pinball'),'Felix needs its own discovery');
assert(explorationCatalog.eggs.some(egg=>egg.id==='thunder-blade'),'The existing Thunder Blade discovery remains');
for(const era of ['brick','photo']){
 const test=harness(),a=test.ctx,af=test.flow;
 af.changeFinish(era);a.ready=true;a.timeTravel=travel.unlockTimeTravel(a.timeTravel);
 af.openPanel('pinball');
 assert(!a.progress.has('eggs','felix-pinball')&&!a.progress.has('eggs','thunder-blade'),'Opening a game does not award a play discovery');
 test.calls.pinballOnPlay();test.get('canyon-start').dispatchEvent({type:'click'});
 assert.equal(a.progress.has('eggs','felix-pinball'),era==='brick','Only a visible 1980s pinball game awards Felix');
 assert.equal(a.progress.has('eggs','thunder-blade'),era==='photo','Only a visible 1990s flight awards Thunder Blade');
 const count=a.progress.snapshot().percent;
 af.openPanel('help');test.calls.pinballOnPlay();test.get('canyon-start').dispatchEvent({type:'click'});
 assert.equal(a.progress.snapshot().percent,count,'Stale hidden-game callbacks do not grant extra discoveries');
}
console.log('Playable arcade routing passed: Felix in the 1980s, Thunder Blade in the 1990s, blocked in later/earlier scenes, and cleanup on dialog/panel/era transitions.');

// Castle Park is a physical mixed-era arcade. Its actual location controls the
// exception to Time-Out's decade routing, including in the open-air 2000s.
for(const era of ['brick','photo','modern']){
 const test=harness(),a=test.ctx,af=test.flow;
 assert(af.changeFinish(era));a.ready=true;a.timeTravel=travel.unlockTimeTravel(a.timeTravel);
 const setPose=(point,height=0)=>{[a.x,a.z]=plan.world(point);a.y=a.eyeY=height};
 const play=game=>game==='pinball'?test.calls.pinballOnPlay():test.get('canyon-start').dispatchEvent({type:'click'});
 const noActiveGames=label=>{
  assert.equal(a.pinball.active,false,label+' stops pinball');
  assert.equal(a.canyon.active,false,label+' stops Thunder Blade');
 };
 for(const stop of castleGrounds.castleParkStops){
  const linked=af.linkedPlace(stop.id);assert(linked,'Castle Park bookmark resolves: '+stop.id);
  assert.deepEqual(linked.p,stop.p);
  assert(af.go(linked));assert.equal(a.timeTravel.era,era,'Castle Park bookmarks preserve '+era);
  assert.equal(a.viewId,stop.id);assert.equal(a.location.hash,'#'+stop.id);
  assert.equal(af.walkHeight(...plan.grid([a.x,a.z]),a.y),a.y,'Castle Park bookmark lands on a walkable floor');
  assert.equal(a.panel.open,false,'Arriving at a bookmark does not auto-open a game');
 }
 function walkDoor(from,to,label){
  setPose(from);
  const target=plan.world(to),dx=target[0]-a.x,dz=target[1]-a.z;
  const n=Math.ceil(Math.hypot(dx,dz)/.055);
  for(let i=0;i<n;i++)af.step(dx/n,dz/n);
  assert(Math.hypot(a.x-target[0],a.z-target[1])<1e-7,era+' '+label+' must be physically traversable');
  assert.equal(a.y,0);
 }
 walkDoor([333,-690],[315,-690],'east parking entrance');
 walkDoor([315,-690],[333,-690],'east parking exit');
 walkDoor([247,-690],[233,-690],'west garden exit and bridge');
 walkDoor([233,-690],[247,-690],'west garden entrance');
 for(const feature of castleArcade.castleFeaturedGames){
  assert(af.go(feature.stop));af.actualUpdateLabels();
  assert(af.atCastleArcade());
  assert.equal(a.nearVisit?.id,feature.id,'A nearby Castle Park game exposes its own visit action');
  assert.equal(test.get('arcade-lineup').hidden,false);
  assert.equal(test.get('visit-action').hidden,false);
  assert.equal(test.get('location-name').textContent,feature.name);
  af.openVisit();
  const other=feature.game==='pinball'?'canyon':'pinball',egg=feature.game==='pinball'?'felix-pinball':'thunder-blade';
  assert.equal(a[feature.game].active,true);assert.equal(a[other].active,false);
  assert.equal(test.get(feature.game+'-content').hidden,false);assert.equal(test.get(other+'-content').hidden,true);
  assert(test.get('panel-kicker').textContent.startsWith('CASTLE PARK'));
  assert.equal(a.progress.has('eggs',egg),false,'Opening a Castle Park game is not a play discovery');
  a.panel.close();noActiveGames('Closing a Castle Park game');
  play(feature.game);
  assert.equal(a.progress.has('eggs',egg),false,'A closed Castle Park game cannot award a stale play discovery');
  af.openVisit();play(feature.game);
  assert(a.progress.has('eggs',egg),era+' can play and discover '+egg+' at Castle Park');
  const count=a.progress.snapshot().counts.eggs.found;
  play(feature.game);assert.equal(a.progress.snapshot().counts.eggs.found,count,'Repeat play uses the shared discovery ID');
  af.openPanel('help');noActiveGames('Leaving the game for the guide');
 }
 assert(af.go(castleArcade.castleArcadeStop));af.actualUpdateLabels();af.openPanel('arcade');
 assert.equal(test.get('panel-title').textContent,'1980s & 1990s arcade lineup');
 assert.equal(test.get('panel-kicker').textContent,'SHERMAN OAKS CASTLE PARK');
 const lineup=test.calls.castleArcadeReader;assert(lineup,'Castle Park renders its mixed-era reader');
 for(const [handler,feature] of [['onFelix',castleArcade.castleArcadeFeatures.felix],['onThunderBlade',castleArcade.castleArcadeFeatures.thunderBlade]]){
  lineup[handler]();assert.equal(a.timeTravel.era,era,'Lineup play links retain the selected era');
  assert.equal(a.viewId,feature.id);assert.equal(a[feature.game].active,true);
  assert.equal(test.get(feature.game+'-content').hidden,false);
 }
 const saved={x:a.x,z:a.z,y:a.y,viewId:a.viewId};
 a.keys.add('KeyW');a.tapSpeeds.press('forward','KeyW',100);
 assert(af.changeFinish(era==='photo'?'brick':'photo'));
 assert.equal(a.panel.open,false);noActiveGames('Changing era while playing');
 assert.equal(a.keys.size,0);assert.equal(a.tapSpeeds.multiplier('forward'),1);
 assert(af.changeFinish(era));assert(af.go(castleArcade.castleArcadeFeatures.thunderBlade.stop));
 af.actualUpdateLabels();af.openVisit();
 assert(af.changeFinish('wilderness'));noActiveGames('Entering the 1880s');
 assert.equal(a.panel.open,false);assert.equal(a.modernWorld.visible,false,'Castle Park is part of the hidden built world');
 // Even a stale Castle Park pose and visit target cannot enable the hidden arcade.
 setPose(castleArcade.castleArcadeStop.p);a.nearVisit=castleArcade.castleArcadeFeatures.felix.stop;
 assert.equal(af.atCastleArcade(),false);af.actualUpdateLabels();
 assert.equal(a.nearVisit,null);assert.equal(test.get('arcade-lineup').hidden,true);
 assert.equal(test.get('visit-action').hidden,true);
 const before=[test.calls.canyonReady||0,test.calls.pinballReady||0];
 for(const game of ['pinball','canyon']){
  af.openPanel(game);a.nearVisit=castleArcade.castleFeaturedGames.find(feature=>feature.game===game).stop;af.openVisit();
 }
 assert.deepEqual([test.calls.canyonReady||0,test.calls.pinballReady||0],before,'The 1880s cannot ready either Castle Park game');
 assert.equal(a.panel.open,false);noActiveGames('Stale requests in the 1880s');
 assert(af.changeFinish(era));assert.equal(a.modernWorld.visible,true);
 assert.deepEqual({x:a.x,z:a.z,y:a.y,viewId:a.viewId},saved,'Returning from the 1880s restores the Castle Park visit');
 assert.equal(a.panel.open,false);noActiveGames('Returning to Castle Park');
}
console.log('Castle Park controller passed: five era-preserving bookmarks, both walk-through doors, location prompts, both playable games and shared discoveries in all three eras, mixed lineup links, stale-callback guards, safe era cleanup and hidden 1880s behavior.');

// The short directory keeps the same public landmarks in each classic era.
// Tenant identities and shelf dialogs still follow their own era catalog,
// including bookmarked interiors and disappearing shelving.
const retail=harness(),r=retail.ctx,rf=retail.flow;
for(const finish of ['brick','photo']){
 rf.changeFinish(finish);
 assert.equal(getDirectoryPlaces(finish).length,10);
 const activePlaces=plan.places.filter(p=>!p.suite||!!plan.suiteName(p.suite,finish));
 const names=activePlaces.filter(p=>!p.shopInterior||plan.retailRoomActive(plan.retailRooms.find(room=>room.view===p),finish))
  .map(p=>plan.placeName(p,finish)).join('\n');
 if(finish==='brick'){
  assert(!/Metropolis/.test(names));assert(/Sam Goody/.test(names));
  assert(/Inside Licorice Pizza/.test(names));assert(/Inside B\. Dalton/.test(names));
  assert(/Comic City/.test(names));assert(/Software Etc\./.test(names));assert(/The Chipyard/.test(names));
  assert(!/Orofino Fine Jewelers/.test(names));
 }else{
  for(const name of ['Metropolis','Comic City','Software Etc.','Sam Goody'])assert(names.includes(name));
  assert(!names.includes('Licorice Pizza'));
 }
 for(const room of plan.retailRooms.filter(room=>plan.retailRoomActive(room,finish))){
  assert(rf.go(room.view));r.currentShop=room;rf.openPanel('stock');
  const collection=stockFor(room.id,finish);
  assert.equal(retail.get('panel-title').textContent,plan.suiteName(room.id,finish));
  assert.equal(retail.get('stock-select').children.length,collection.items.length);
  assert.equal(retail.get('stock-period').textContent,collection.period||'A collection from this era');
  assert.equal(retail.calls.tradeCounter,room.id===238&&finish==='photo');
  if(room.finish){
   const next=finish==='brick'?'photo':'brick';
   assert(rf.changeFinish(next));
   assert.equal(r.panel.open,false);assert.equal(r.viewId,room.slug);
   assert.equal(r.y,room.level*plan.RISE);
   assert.equal(rf.walkHeight(...plan.grid([r.x,r.z]),r.y),r.y,'Changed tenant must leave the visitor at a clear doorway');
   rf.changeFinish(finish);
  }
 }
}
console.log('Retail controller passed: correct era tenant catalogs and shelf dialogs, compact public directory, 1990s-only trade counter, safe doorway placement and closed stale dialogs when tenants change.');

// Film-car bookmarks remain compatible and follow the parked car after a
// drive, while the public directory reveals none of them. Exercise the real
// E control and go() handler, including a seated wilderness round-trip.
for(const era of ['brick','photo','modern'])for(const home of movieVehicleHomes){
 const test=harness(),v=test.ctx,vf=test.flow;v.ready=true;
 assert(vf.changeFinish(era));
 const slot=driving.fleetHomes.findIndex(h=>h.id===home.id),car=v.cars[slot];
 const stop=movieVehicleStops.find(p=>p.vehicleId===home.id);
 assert(stop,'Missing historical vehicle bookmark '+home.id);
 assert(!vf.mapPlaces(-2).some(p=>p.vehicleId===home.id),'The public directory must not reveal '+home.id);
 assert.equal(vf.legacyPlace(stop),false,'A shared film vehicle must not switch a 2000s visit to the 1990s');
 assert(vf.go(stop));assert.equal(v.timeTravel.era,era);assert.equal(v.location.hash,'#'+stop.id);
 assert.equal(vf.walkHeight(...plan.grid([v.x,v.z]),v.y),v.y,'Initial vehicle destination must be walkable');
 vf.updateCarPrompt(...plan.grid([v.x,v.z]));
 assert.equal(v.carNearby,slot);assert.equal(test.get('car-action').textContent,'Drive '+home.profile+' · Space');
 vf.toggleCar();assert.equal(v.driving,slot);assert(v.root.classList.contains('driving'));
 assert.equal(v.timeTravel.unlocked,false,'Entering a film car must not unlock the DeLorean time circuits');
 const departure={...car};
 for(let frame=0;frame<110;frame++)driving.advanceCar(car,{forward:true},1/60,era==='brick',vf.otherObstacle,false,era==='modern');
 assert(Math.hypot(car.x-departure.x,car.z-departure.z)*plan.SCALE>3,home.name+' must leave its parking space');
 vf.updateCarPrompt(car.x,car.z);assert.equal(test.get('car-action').disabled,true,'A moving vehicle cannot be exited');
 vf.toggleCar();assert.equal(v.driving,slot,'E must keep the driver seated while moving');
 for(let frame=0;frame<100;frame++)driving.advanceCar(car,{brake:true},1/60,era==='brick',vf.otherObstacle,false,era==='modern');
 vf.showCar(slot);vf.updateCarPrompt(car.x,car.z);
 assert.equal(car.speed,0);assert.equal(test.get('car-action').disabled,false);
 vf.toggleCar();assert.equal(v.driving,-1);assert(!v.root.classList.contains('driving'));
 assert(!driving.carContains(car,...plan.grid([v.x,v.z]),v.y),'E must put the visitor outside the larger body');
 assert.equal(vf.nearbyCar(...plan.grid([v.x,v.z])),slot,'The new exit must remain within reentry reach');
 const parked={x:car.x,z:car.z,y:car.y,yaw:car.yaw};
 assert(vf.go(plan.places.find(p=>p.id==='ventura-view'),false));
 assert(vf.go(stop));assert.equal(v.timeTravel.era,era,'The old car bookmark preserves the current built era');
 assert.deepEqual({x:car.x,z:car.z,y:car.y,yaw:car.yaw},parked,'The shortcut must follow a moved car without resetting it');
 assert.equal(vf.nearbyCar(...plan.grid([v.x,v.z])),slot,'An old bookmark must arrive beside the moved car');
 assert(!driving.carContains(car,...plan.grid([v.x,v.z]),v.y),'A moved-car bookmark arrival must be outside its body');
 assert.deepEqual(movieVehicleStops.find(p=>p.vehicleId===home.id).target,home.p,'Live destinations must not mutate their home metadata');
 vf.toggleCar();assert.equal(v.driving,slot,'The moved vehicle must be reenterable through E');
 v.timeTravel=travel.unlockTimeTravel(v.timeTravel);
 assert(vf.changeFinish('wilderness'));assert.equal(v.driving,-1);assert.equal(v.motors.natural,true);
 assert.equal(test.get('directory').hidden,true);
 assert.equal(vf.nearbyCar(car.x,car.z),-1,'Film cars are unavailable in the 1800s');
 assert.equal(vf.otherObstacle(car.x,car.z,0),nature.wildernessObstacle(car.x,car.z,0),'Hidden film cars must not retain collision in the landscape');
 assert(vf.changeFinish(era));assert.equal(v.driving,slot);assert.equal(v.motors.natural,false);
 assert.deepEqual({x:car.x,z:car.z,y:car.y,yaw:car.yaw},parked,'The wilderness return must preserve the parked film vehicle');
}
console.log('Film vehicle controllers passed: vehicles hidden from all three directories, old bookmarks preserved, E pickup/stop/exit/reentry, moved-car destinations, and safe 1800s hiding/restoration.');

// The ten public links resolve through the real arrival controller. The map
// shows only that floor's numbered subset, never an alternate hidden catalog.
assert(!/data-floor="-4"/.test(html),'The movie-prop directory tab must be removed');
assert(!/id="movie-directory"/.test(html),'The hidden-destination link list must be removed');
for(const era of ['brick','photo','modern']){
 const test=harness(),d=test.ctx,df=test.flow;
 assert(df.changeFinish(era));
 const entries=getDirectoryPlaces(era);
 assert.equal(entries.length,10);
 assert.equal(new Set(entries.map(p=>p.id)).size,10);
 assert.equal(entries.filter(p=>p.id==='castle-park').length,1,'Castle Park is one of the ten public landmarks');
 assert(!entries.some(p=>p.id==='intersection'),'Castle Park replaces the intersection directory link');
 for(const floor of [-5,-4,-3,-2,-1,0,1,2]){
  assert.deepEqual(df.mapPlaces(floor),directoryMapPlaces(era,floor));
  for(const p of df.mapPlaces(floor))assert(entries.includes(p),'Floor markers retain the full-list numbering');
 }
 for(const p of entries){
  assert(!p.vehicleId&&!movieById.has(p.id)&&!['time-machine','bike-trip','robinsons-bikes','roof-keepsake'].includes(p.id),'Public links must not reveal a hidden discovery');
  assert(df.go(p,false));assert.equal(d.timeTravel.era,era,'A curated landmark must retain its era');
  assert.equal(df.walkHeight(...plan.grid([d.x,d.z]),d.y),d.y,'Curated arrival needs its own real floor: '+era+' '+p.id);
 }
}
console.log('Curated directory controller passed: ten public links per built era, stable floor-marker numbering, supported arrivals, and no vehicle or movie-prop destinations.');

// Run the production discovery hooks against the real journal. A preview,
// wrong-floor crossing or unopened dashboard must award nothing; interaction
// during a playable visit records each discovery once.
{
 const test=harness(),e=test.ctx,ef=test.flow;
 const setPose=(point,height=0)=>{[e.x,e.z]=plan.world(point);e.y=e.eyeY=height};
 const assertNothing=label=>{
  const counts=e.progress.snapshot().counts;
  assert.equal(counts.eggs.found,0,label+' must not award an Easter egg');
  assert.equal(counts.portals.found,0,label+' must not award a portal');
 };
 ef.openPanel('progress');
 assert.equal(test.get('panel-title').textContent,'Your progress');
 assert.equal(test.get('progress-content').hidden,false);
 assert.equal(test.calls.progressSnapshot.percent,e.progress.snapshot().percent);
 assertNothing('Opening the progress panel');
 e.panel.close();

 e.nearVisit={id:'roof-keepsake'};ef.openVisit();assertNothing('Inspecting the fallback preview');
 e.panel.close();setPose(from,2*plan.RISE);
 assert(ef.screenPortal(...from,...to));assertNothing('A fallback portal invocation');
 const discoveryCar=e.cars[e.deloreanSlot];
 const door=driving.carExitPoint(discoveryCar,false,(x,z,y)=>e.cars.some((other,i)=>i!==e.deloreanSlot&&driving.carContains(other,x,z,y)));
 assert(door);setPose(door.p,door.height);
 ef.toggleCar();assert.equal(e.driving,-1);assertNothing('A fallback car interaction');

 e.ready=true;setPose(from,0);
 assert.equal(ef.screenPortal(...from,...to),false);assertNothing('A wrong-floor crossing');
 setPose(from,2*plan.RISE);assert(ef.screenPortal(...from,...to));
 assert(e.progress.has('portals','cinema-screen'));
 assert(e.progress.has('eggs','theater-portal'));
 assert(!e.progress.has('eggs','pines-sign'),'Portal arrival does not inspect the DeLorean dashboard');
 setPose(door.p,door.height);ef.toggleCar();assert.equal(e.driving,e.deloreanSlot);
 assert(e.progress.has('eggs','pines-sign'),'Entering the actual DeLorean discovers its dashboard sign');
 ef.toggleCar();assert.equal(e.driving,-1);
 e.nearVisit={id:'roof-keepsake'};ef.openVisit();
 assert(e.progress.has('eggs','roof-mixtape'),'Inspecting the actual keepsake records the mixtape');
 const before=e.progress.snapshot();
 ef.openVisit();ef.recordDiscovery('eggs','pines-sign');
 assert.deepEqual(e.progress.snapshot().discovered,before.discovered,'Repeated interactions must not inflate discovery counts');
 assert.equal(before.counts.eggs.found,3);assert.equal(before.counts.portals.found,1);
 ef.openPanel('progress');
 assert.deepEqual(test.calls.progressSnapshot.discovered,before.discovered,'The progress panel must render the live journal');
}
console.log('Discovery controller passed: real cinema portal, DeLorean dashboard and rooftop keepsake hooks, ready gating, wrong-floor protection, duplicate prevention, and live progress-panel rendering.');

// Actual flight controllers must keep exit, menus, era transitions and reset
// behavior in agreement with the physics state. No renderer is substituted
// for movement: advanceCar below is the production controller.
{
 const test=harness(),e=test.ctx,ef=test.flow,car=e.cars[e.deloreanSlot];
 e.ready=true;
 const door=driving.carExitPoint(car,false,(a,b,h)=>e.cars.some((peer,i)=>i!==e.deloreanSlot&&driving.carContains(peer,a,b,h)));
 assert(door,'DeLorean still has a reachable entry');
 [e.x,e.z]=plan.world(door.p);e.y=e.eyeY=door.height;
 ef.toggleCar();assert.equal(e.driving,e.deloreanSlot);
 assert.equal(test.get('flight-controls').hidden,false);
 assert.equal(test.get('flight-toggle').textContent,'Hover · F');
 assert(e.timeTravel.unlocked,'Entering still unlocks time travel');
 ef.toggleFlightMode();assert.equal(car.flightMode,'hover');
 for(let i=0;i<180;i++)driving.advanceCar(car,{},1/60,false,ef.otherObstacle,false,false);
 [e.x,e.z]=plan.world([car.x,car.z]);e.y=e.eyeY=car.y;
 ef.updateCarPrompt(car.x,car.z);
 assert.equal(test.get('car-action').textContent,'Land to exit');
 assert.equal(test.get('car-action').disabled,true);
 assert.equal(test.get('flight-rise').hidden,false);
 assert.equal(test.get('flight-toggle').textContent,'Land · F');
 assert(test.get('car-status').textContent.includes(' ft '));
 ef.toggleCar();assert.equal(e.driving,e.deloreanSlot,'E cannot leave a hovering car');
 ef.toggleFlightMode();assert.equal(car.flightMode,'landing');
 assert.equal(test.get('flight-toggle').textContent,'Cancel landing · F');
 ef.toggleFlightMode();assert.equal(car.flightMode,'hover','F cancels landing');
 const hoveringHeight=car.y;
 ef.changeFinish('brick');assert.equal(car.flightMode,'hover');
 assert.equal(car.y,hoveringHeight,'1980s/1990s changes preserve safe flight');
 ef.changeFinish('wilderness');
 assert.equal(car.flightMode,'drive');assert.equal(car.flightBlend,0);
 assert.equal(car.y,nature.wildernessCarHome.y??0,'Landscape travel parks the flying car beside the trail');
 assert.deepEqual([car.x,car.z],nature.wildernessCarHome.p);
 assert.equal(e.driving,-1);assert.equal(test.get('flight-controls').hidden,true);
 ef.changeFinish('photo');
 assert.equal(e.driving,e.deloreanSlot,'Return resumes the parked time machine');
 assert.equal(car.flightMode,'drive');
 ef.toggleFlightMode();assert.equal(car.flightMode,'hover');
 ef.chooseEra('modern');
 assert.equal(e.driving,-1,'2000s button still starts on foot at the front corner');
 assert.equal(car.flightMode,'drive');assert.equal(car.flightBlend,0);
 assert.equal(test.get('flight-controls').hidden,true);
 ef.driveMode(e.deloreanSlot);ef.toggleFlightMode();assert.equal(car.flightMode,'hover');
 ef.park();assert.equal(car.flightMode,'drive');assert.equal(car.y,deloreanHome.y);
 assert.equal(car.flightBlend,0);assert.equal(car.roll,0);
 ef.driveMode(0);assert.equal(test.get('flight-controls').hidden,true,'Ordinary cars have no flight buttons');
 const other=e.cars[0];ef.toggleFlightMode();assert.equal(other.flightMode,'drive');
}
console.log('DeLorean flight controller passed: contextual controls, no airborne exit, landing cancellation, time circuits, classic-era continuity, safe wilderness/2000s transitions and reset.');

// Airwolf uses the same actual UI and flight controller while remaining separate
// from the DeLorean's time-circuit identity and wilderness-only vehicle.
for(const era of ['brick','photo','modern']){
 const test=harness(),e=test.ctx,ef=test.flow,ag=test.get;
 e.ready=true;e.gaze=new T.Vector3();ef.changeFinish(era);const initialTrips=e.timeTravel.switches;
 const slot=driving.fleetHomes.findIndex(home=>home.id==='airwolf'),car=e.cars[slot];
 assert(slot>=0,'Airwolf is registered as a pilotable vehicle');
 assert(ef.go(ef.linkedPlace(vanNuysAirport.visitorStop.id)),'The airport direct bookmark must remain functional');
 assert.equal(e.viewId,vanNuysAirport.visitorStop.id);ef.syncViewChoice();
 assert.equal(ag('street-switch').value,'outside','The airport uses the existing Outside choice');
 assert(ef.go(airwolfStop));
 assert.equal(ef.streetLocation(...airwolfStop.p),airwolfStop.name);
 const door=driving.carExitPoint(car,era==='brick',(a,b,h)=>e.cars.some((peer,index)=>index!==slot&&driving.carContains(peer,a,b,h)),false,era==='modern');
 assert(door,era+' Airwolf cabin must be reachable');
 [e.x,e.z]=plan.world(door.p);e.y=e.eyeY=door.height;
 ef.updateCarPrompt(...door.p);
 assert.equal(ag('car-action').textContent,'Pilot Airwolf · Space');
 ef.toggleCar();assert.equal(e.driving,slot);
 assert.equal(e.timeTravel.unlocked,false,'Airwolf does not unlock time circuits');
 assert.equal(e.timeTravel.switches,initialTrips);
 assert.equal(ag('flight-controls').hidden,false);
 e.yaw=car.yaw;ef.positionCarCamera(car);
 const distance=Math.hypot(e.camera.position.x-e.x,e.camera.position.z-e.z);
 assert(distance>12,'Airwolf chase camera clears the long tail and rotor');
 assert(Math.abs(e.camera.position.y-car.y-6.2)<.001);
 ef.activateCurrentVehiclePower();assert.equal(car.flightMode,'hover');
 for(let frame=0;frame<180;frame++)driving.advanceCar(car,{rise:1},1/60,era==='brick',ef.otherObstacle,false,era==='modern');
 assert(car.y>5,'Airwolf rises using the shared flight controls');
 [e.x,e.z]=plan.world([car.x,car.z]);e.y=e.eyeY=car.y;
 ef.updateCarPrompt(car.x,car.z);ef.actualUpdateLabels();
 assert.equal(ag('location-name').textContent,'Airwolf · Above Sherman Oaks');
 assert.equal(ag('car-action').textContent,'Land to exit');
 assert.equal(ag('flight-rise').hidden,false);
 ef.toggleCar();assert.equal(e.driving,slot,'Airborne exit is blocked');
 ef.toggleFlightMode();assert.equal(car.flightMode,'landing');
 ef.toggleFlightMode();assert.equal(car.flightMode,'hover','Airwolf can cancel landing');
 ef.toggleFlightMode();
 for(let frame=0;frame<1800&&car.flightMode!=='drive';frame++)driving.advanceCar(car,{},1/60,era==='brick',ef.otherObstacle,false,era==='modern');
 assert.equal(car.flightMode,'drive');
 assert.equal(car.flightVX,0);assert.equal(car.flightVZ,0);assert.equal(car.flightYawRate,0);
 assert.equal(car.flightMotionReady,false,'Landing clears helicopter glide momentum');
 ef.toggleCar();assert.equal(e.driving,-1,'Airwolf can be exited after landing');
 assert.equal(e.timeTravel.unlocked,false);
 const parked={x:car.x,z:car.z,y:car.y};
 e.timeTravel=travel.unlockTimeTravel(e.timeTravel);
 ef.changeFinish('wilderness');
 assert(e.motors.natural,'The developed-era airport fleet is hidden in wilderness');ef.syncViewChoice();
 assert.equal(ag('street-switch').querySelector('[value="airport"]'),null);assert.equal(ag('street-switch').value,'atrium');
 ef.changeFinish(era);
 assert.deepEqual({x:car.x,z:car.z,y:car.y},parked,'Wilderness round-trip preserves parked Airwolf');ef.syncViewChoice();
 assert.equal(ag('street-switch').querySelector('[value="airport"]'),null);assert.equal(ag('street-switch').value,'outside');
}
console.log('Airwolf controller passed: three-era airport bookmarks, reachable cabin, pilot prompt, 15-metre chase camera, shared flight buttons, accurate airborne label, landing and exit, separate time-circuit identity, and wilderness restoration.');

// Use a real powered turn in the retained northwest meadow to verify the HUD
// follows the Corvette's slip and that parking cannot leave a stale drift.
{
 const test=harness(),e=test.ctx,ef=test.flow;e.ready=true;
 const slot=driving.fleetHomes.findIndex(home=>home.id==='angelyne-corvette'),car=e.cars[slot];
 Object.assign(car,driving.createDriveState({...driving.fleetHomes[slot],p:[-1000,-2200],y:0,yaw:0}));
 ef.driveMode(slot);
 for(let frame=0;frame<130;frame++)driving.advanceCar(car,{forward:true},1/60,false,ef.otherObstacle,false,false);
 for(let frame=0;frame<45;frame++)driving.advanceCar(car,{forward:true,right:.6},1/60,false,ef.otherObstacle,false,false);
 assert(car.driftActive,'A real faster turn engages Corvette drift');
 ef.updateCarPrompt(car.x,car.z);
 assert(test.get('car-status').textContent.startsWith('Drifting · '));
 assert(test.get('drive-hint').textContent.includes('regain grip'));
 ef.park();assert.equal(car.driftAngle,0);assert.equal(car.driftActive,false);
 ef.driveMode(slot);ef.updateCarPrompt(car.x,car.z);
 assert(!test.get('car-status').textContent.includes('Drifting'),'Re-entering a parked Corvette clears its drift cue');
 assert.equal(test.get('vehicle-power-controls').hidden,true,'Drifting needs no extra power button');
}
console.log('Corvette controller passed: real drift status, recovery hint, parking reset and ordinary controls.');

// Rapid movement must never carry through a modal, vehicle change, teleport or
// era transition. These are the real controller calls, not reset substitutes.
{
 const test=harness(),e=test.ctx,ef=test.flow;
 e.ready=true;e.timeTravel.unlocked=true;
 function prime(){
  ef.releaseMovement();
  for(let i=0;i<3;i++){
   e.tapSpeeds.press('forward','KeyW',i*90);
   e.tapSpeeds.press('rise','pad:rise:pointer:1',i*90);
   if(i<2){e.tapSpeeds.release('KeyW');e.tapSpeeds.release('pad:rise:pointer:1')}
  }
  e.keys.add('KeyW');e.held.add('rise');e.buttonHolds.set('pad:rise:pointer:1','rise');
  assert.equal(e.tapSpeeds.multiplier('forward'),3);assert.equal(e.tapSpeeds.multiplier('rise'),3);
 }
 function cleared(label){
  assert.equal(e.keys.size,0,label+' clears keyboard holds');
  assert.equal(e.held.size,0,label+' clears touch holds');
  assert.equal(e.buttonHolds.size,0,label+' clears button ownership');
  assert.equal(e.tapSpeeds.multiplier('forward'),1,label+' clears forward boost');
  assert.equal(e.tapSpeeds.multiplier('rise'),1,label+' clears hover boost');
  e.tapSpeeds.press('forward','KeyW',200);
  assert.equal(e.tapSpeeds.multiplier('forward'),1,label+' clears the rapid-tap history');
  ef.releaseMovement();
 }
 prime();ef.openPanel('help');cleared('Opening the visitor guide');
 prime();e.panel.close();cleared('Closing the visitor guide');
 prime();assert(ef.go(plan.places.find(p=>p.id==='intersection'),false));cleared('Directory teleport on foot');
 prime();ef.driveMode(e.deloreanSlot);cleared('Entering a car');
 prime();ef.toggleFlightMode();cleared('Starting hover');
 prime();ef.park();cleared('Leaving a car');
 prime();ef.useBike('mount');assert(e.bike.active());cleared('Mounting the bike');
 prime();ef.leaveBike();cleared('Leaving the bike');
 prime();assert(ef.changeFinish('brick'));cleared('Classic-era change');
 prime();assert(ef.chooseEra('modern'));cleared('2000s arrival');
 assert(ef.changeFinish('photo'));
 [e.x,e.z]=plan.world(from);e.y=e.eyeY=2*plan.RISE;
 prime();assert(ef.screenPortal(...from,...to));cleared('Theater portal');
 [e.x,e.z]=plan.world(tower.executiveTower.liftCenter);e.y=e.eyeY=0;
 prime();assert(ef.useTowerLift());cleared('Tower elevator start');
 prime();ef.stopTowerRide();cleared('Tower elevator arrival');
 assert(ef.changeFinish('wilderness'));
 prime();ef.returnToTrail();cleared('Trail return');
}
console.log('Tap-speed lifecycle passed: menus, car/bike changes, hover toggle, directory/theater travel, era changes, tower lift and trail return clear held movement and tap history.');

// The ladder camera stays attached to the actual model while looking and
// steering. Player elevation remains at the cab so exits and travel stay safe.
for(const era of ['brick','photo','modern']){
 const {ctx:e,get:eg,flow:ef}=harness();e.ready=true;e.timeTravel=travel.unlockTimeTravel(e.timeTravel);
 assert(ef.changeFinish(era));
 const slot=driving.fleetHomes.findIndex(h=>h.id==='lafd-truck-88'),truck=e.cars[slot];
 const others=(gx,gz,h)=>e.cars.some((c,i)=>i!==slot&&driving.carContains(c,gx,gz,h));
 const door=driving.carExitPoint(truck,era==='brick',others,false,era==='modern');assert(door);
 [e.x,e.z]=plan.world(door.p);e.eyeY=e.y=door.height;ef.toggleCar();
 assert.equal(e.driving,slot,era+' enters the truck from the ground');
 assert.equal(e.ladderLookYaw,0);assert.equal(e.ladderLookPitch,truck.camera.pitch);
 ef.updateCarPrompt(truck.x,truck.z);
 assert.match(eg('car-status').textContent,/Ladder view · 80 ft/);
 assert.match(eg('drive-hint').textContent,/Drag to look/);
 assert.equal(eg('flight-controls').hidden,true,'The truck does not acquire DeLorean flight controls');
 for(const heading of [0,Math.PI/2,Math.PI,-Math.PI/3])for(const tilt of [0,.18,-.14]){
  truck.yaw=heading;truck.pitch=tilt;e.yaw=heading;
  ef.positionCarCamera(truck);
  const [wx,wz]=plan.world([truck.x,truck.z]);
  const expected=new T.Vector3(...truck.camera.eye).applyEuler(new T.Euler(tilt,-heading,0,'YXZ')).add(new T.Vector3(wx,truck.y,wz));
  assert(e.camera.position.distanceTo(expected)<1e-10,'Eye is anchored to the model, including ramp pitch');
  assert.equal(e.y,0,'Ladder eye height must not become player ground height');
 }
 const original=e.camera.position.clone(),oldLook=e.ladderLookYaw;
 eg('walk').dispatchEvent({type:'pointerdown',pointerId:1,clientX:0,clientY:0,pointerType:'mouse',button:0});
 eg('walk').dispatchEvent({type:'pointermove',pointerId:1,clientX:70,clientY:20,pointerType:'mouse',buttons:1});
 assert(e.ladderLookYaw>oldLook);assert(e.ladderLookPitch<truck.camera.pitch);
 ef.positionCarCamera(truck);assert(e.camera.position.distanceTo(original)<1e-10,'Drag rotates the gaze without orbiting the camera');
 const look=e.ladderLookYaw;truck.yaw+=.35;ef.positionCarCamera(truck);
 assert.equal(e.ladderLookYaw,look,'Steering retains the relative look angle');
 assert.equal(e.camera.rotation.y,-(truck.yaw+look));
 const prior=e.ladderLookYaw;
 eg('walk').dispatchEvent({type:'pointermove',pointerId:1,clientX:90,clientY:20,pointerType:'mouse',buttons:2});
 assert.equal(e.ladderLookYaw,prior,'Secondary button does not unexpectedly drag the ladder view');
 e.panel.open=true;
 eg('walk').dispatchEvent({type:'pointermove',pointerId:1,clientX:110,clientY:20,pointerType:'touch',buttons:1});
 assert.equal(e.ladderLookYaw,prior,'An open menu suspends ladder looking');e.panel.open=false;
 Object.assign(truck,driving.createDriveState(driving.fleetHomes[slot]));
 [e.x,e.z]=plan.world([truck.x,truck.z]);e.y=e.eyeY=truck.y;ef.toggleCar();
 assert.equal(e.driving,-1);assert.equal(e.y,0,'Exit returns beside the ground-level cab');
 assert(!driving.carContains(truck,...plan.grid([e.x,e.z]),e.y));
 assert(ef.go(ef.linkedPlace('fire-station-88'),false),'The station bookmark works in every built era');
 assert.deepEqual([e.x,e.z],plan.world(fireStationPlan.visitorStop.p));
 assert.equal(getDirectoryPlaces(era).length,10,'The public directory remains ten destinations');
 // Enter again, visit the past, and come back. No high camera state leaks into
 // the trail arrival; the truck is restored with the other parked vehicles.
 [e.x,e.z]=plan.world(door.p);e.y=e.eyeY=door.height;ef.toggleCar();assert.equal(e.driving,slot);
 assert(ef.changeFinish('wilderness'));assert.equal(e.driving,-1);assert.equal(e.y,0);assert(e.motors.natural);
 assert(ef.changeFinish(era));assert.equal(e.driving,slot);assert.equal(e.y,0);
 ef.positionCarCamera(truck);assert(e.camera.position.y>24);
}
console.log('Ladder-truck controller passed: three-era entry/exit, model-anchored high view on headings and ramps, primary/touch drag gating, steering-relative look, ground-level travel restore, station bookmarks and ten-link directories.');

console.log('Executive tower controller passed: three quick views, physical express ascent/descent, cabin containment, safe interruption, shared-era bookmarks and exact wilderness return.');
console.log('2000s controller passed: initial access, chronology, directory, safe cross-era placement, shared street/car continuity, bookmarks, disabled old portal and DeLorean round-trip.');
console.log('Controller flow passed: initial load, five-trip limit, blocked photo dialog, floor-gated cinema portal and entry-only unlock.');
console.log('Controller flow passed: trail-side 1800s arrival, usable DeLorean driving and flight, hidden ordinary vehicles, return-to-trail car reset, exact modern car restoration, Xmas and walking return poses, calibrated camera restoration.');
console.log('Rendering and browser event dispatch are outside this Node integration check.');

// Specialty powers use the actual HUD controllers, button bindings, placement
// callbacks and driving physics. Only DOM/camera state is adapted by harness().
const {createRampModel}=await import('../dist/vehicle-ramp.mjs');
const powerBindings=[
 source.match(/^\s*\$\('vehicle-power-action'\)\.onclick=activateCurrentVehiclePower;/m)?.[0],
 source.match(/^\$\('restore-scenery'\)\.onclick=restoreDamagedScenery;/m)?.[0],
 source.match(/^\$\('repair-scenery'\)\.onclick=restoreDamagedScenery;/m)?.[0]
];
assert(powerBindings.every(Boolean),'The actual power and scenery-restore buttons must remain wired');
function powerControllerHarness(){
 for(const era of ['brick','photo','modern']){worldDamage.setEra(era);worldDamage.restoreCurrentEra()}
 const test=harness(),e=test.ctx;
 e.gaze=new T.Vector3();
 vm.runInContext(powerBindings.join('\n'),e,{filename:'walk-power-button-bindings.mjs'});
 e.ready=true;e.timeTravel=travel.unlockTimeTravel(e.timeTravel);
 assert(test.flow.changeFinish('brick'));
 return test;
}
function powerPose(e,car){
 [e.x,e.z]=plan.world([car.x,car.z]);e.y=e.eyeY=car.y;e.yaw=car.yaw;
}
function powerSlot(id){
 const slot=driving.fleetHomes.findIndex(home=>home.id===id);assert(slot>=0,'Missing specialty vehicle '+id);return slot;
}

// Ecto-1 is an automatic ground ability. Its camera must retain the fixed chase
// offset even when the car is passing through an actual tall building.
{
 const {ctx:e,get:eg,flow:ef}=powerControllerHarness(),slot=powerSlot('ecto-1'),car=e.cars[slot];
 const corner=district.districtBuildings.find(b=>b.id==='corner'),p=[(corner.bounds[0]+corner.bounds[2])/2,(corner.bounds[1]+corner.bounds[3])/2];
 Object.assign(car,driving.createDriveState({...driving.fleetHomes[slot],p,y:0,yaw:.43}));
 ef.driveMode(slot);powerPose(e,car);ef.updateVehiclePowerControls();
 assert.equal(eg('vehicle-power-controls').hidden,false);
 assert.equal(eg('vehicle-power-action').hidden,true,'An always-on ghost ability has no toggle');
 assert.equal(eg('vehicle-power-status').textContent,'Ghost mode');
 assert.doesNotMatch(eg('drive-hint').textContent,/\bF\b/,'Ecto-1 must not advertise an activation key');
 assert.equal(eg('flight-controls').hidden,true);
 const before={power:car.power,flightMode:car.flightMode,raceMode:car.raceMode};
 ef.activateCurrentVehiclePower();
 assert.deepEqual({power:car.power,flightMode:car.flightMode,raceMode:car.raceMode},before,'F cannot toggle automatic ghost driving');
 assert(baseFlightSolidHeight(...p,false,false)>8,'The camera scenario must be inside real tall geometry');
 for(let frame=0;frame<30;frame++)driving.advanceCar(car,{forward:true},1/60,true,ef.otherObstacle);
 assert.equal(car.y,0);assert.equal(car.pitch,0);assert.equal(car.airborne,false);
 assert(Math.hypot(car.x-p[0],car.z-p[1])>1,'The automatic ability must move through the real building');
 for(const heading of [0,.43,Math.PI/2,-1.6]){
  car.yaw=heading;powerPose(e,car);ef.positionCarCamera(car);
  const expected=new T.Vector3(e.x-Math.sin(heading)*6.5,3.7,e.z+Math.cos(heading)*6.5);
  assert(e.camera.position.distanceTo(expected)<1e-10,'Ghost camera height and following distance must stay fixed through geometry');
 }
 ef.driveMode(-1);assert.equal(eg('vehicle-power-controls').hidden,true);
}
console.log('Ghost ability controller passed: automatic behavior, no F toggle, real-building passage, fixed chase camera and on-foot HUD hiding.');

{
 const {ctx:e,get:eg,flow:ef}=powerControllerHarness(),slot=powerSlot('ferris-ferrari'),car=e.cars[slot];
 ef.driveMode(slot);powerPose(e,car);
 const button=eg('vehicle-power-action');
 assert.equal(button.onclick,ef.activateCurrentVehiclePower,'The production power button must invoke the actual controller');
 assert.equal(button.hidden,false);assert.equal(button.disabled,false);
 assert.equal(button.getAttribute('aria-pressed'),'false');assert.equal(button.textContent,'Racing on · F');
 button.onclick();
 assert.equal(car.raceMode,true);assert.equal(button.getAttribute('aria-pressed'),'true');
 assert.equal(button.textContent,'Racing off · F');assert.equal(eg('vehicle-power-status').textContent,'Racing');
 assert.match(eg('drive-hint').textContent,/F racing/);
 e.panel.open=true;ef.activateCurrentVehiclePower();assert.equal(car.raceMode,true,'A modal must suspend racing toggles');e.panel.open=false;
 button.onclick();assert.equal(car.raceMode,false);assert.equal(button.getAttribute('aria-pressed'),'false');
 assert.equal(button.textContent,'Racing on · F');
}
console.log('Ferrari controller passed: actual action button, racing toggle, accessible pressed state, contextual labels and modal gating.');

{
 const {ctx:e,get:eg,flow:ef}=powerControllerHarness(),slot=powerSlot('kitt'),car=e.cars[slot];
 Object.assign(car,driving.createDriveState({...driving.fleetHomes[slot],p:[1000,1100],y:0,yaw:0}));
 ef.driveMode(slot);powerPose(e,car);
 const button=eg('vehicle-power-action');
 assert.equal(button.textContent,'Turbo Boost · F');assert.equal(button.disabled,false);
 button.onclick();
 assert(car.airborne);assert(car.verticalSpeed>0);assert(car.powerCooldown>0);
 assert.equal(button.disabled,true);assert.match(button.textContent,/Recharging/);
 assert.match(eg('vehicle-power-status').textContent,/Airborne/);
 ef.updateCarPrompt(car.x,car.z);
 assert.equal(eg('car-action').disabled,true);assert.equal(eg('car-action').textContent,'Stop to exit');
 ef.toggleCar();assert.equal(e.driving,slot,'A jumping KITT must not permit an airborne exit');
 const launchVelocity=car.verticalSpeed;
 ef.activateCurrentVehiclePower();assert.equal(car.verticalSpeed,launchVelocity,'Repeated F cannot stack jump impulses');
 assert.match(eg('time-travel-message').textContent,/Land before/);
 let landed=false;
 for(let frame=0;frame<180;frame++){
  driving.advanceCar(car,{brake:true},1/60,true,ef.otherObstacle);
  if(!car.airborne){landed=true;break}
 }
 assert(landed,'Turbo Boost must land using production gravity and collision');
 powerPose(e,car);ef.updateVehiclePowerControls();
 assert(car.powerCooldown>0,'This landing must leave a measurable recharge interval');
 assert.equal(button.disabled,true);assert.equal(eg('vehicle-power-status').textContent,'Recharging');
 const recharge=car.powerCooldown;ef.activateCurrentVehiclePower();
 assert(!car.airborne);assert.equal(car.powerCooldown,recharge);assert.match(eg('time-travel-message').textContent,/recharging/);
 for(let frame=0;frame<180;frame++)driving.advanceCar(car,{brake:true},1/60,true,ef.otherObstacle);
 powerPose(e,car);ef.updateCarPrompt(car.x,car.z);
 assert.equal(car.speed,0);assert.equal(button.disabled,false);assert.equal(button.textContent,'Turbo Boost · F');
 assert.equal(eg('car-action').disabled,false);assert.equal(eg('car-action').textContent,'Exit · Space');
 assert.equal(eg('car-action').title,'Exit Knight Rider KITT','The compact exit control retains its vehicle identity in the title');
 ef.toggleCar();assert.equal(e.driving,-1);assert(Math.abs(e.y)<.15);
 assert(!driving.carContains(car,...plan.grid([e.x,e.z]),e.y),'Grounded exit must place the visitor beside KITT');
 assert.equal(eg('vehicle-power-controls').hidden,true);
}
console.log('KITT controller passed: real button jump, airborne exit protection, impulse/cooldown gating, recharge labels and safe grounded exit.');

{
 const {ctx:e,get:eg,flow:ef}=powerControllerHarness(),slot=powerSlot('a-team-van'),car=e.cars[slot];
 e.rampModel=createRampModel(e.scene,vehicleRamp);
 Object.assign(car,driving.createDriveState({...driving.fleetHomes[slot],p:[1000,1000],y:0,yaw:0}));
 ef.driveMode(slot);powerPose(e,car);
 const button=eg('vehicle-power-action');
 assert.equal(button.textContent,'Build ramp · F');assert.equal(button.disabled,false);
 button.onclick();const first=vehicleRamp.current;
 assert(first,'The actual controller must deploy through the real terrain and occupancy callbacks');
 assert(e.rampModel.root.visible);assert(e.renderer.shadowMap.needsUpdate);
 assert.match(eg('time-travel-message').textContent,/Ramp ready/);
 const rider=e.cars[0],point=vehicleRamp.point(4.5);
 Object.assign(rider,driving.createDriveState({...driving.fleetHomes[0],p:[point.x,point.z],y:vehicleRamp.surfaceAt(point.x,point.z),yaw:0}));
 assert(ef.rampOccupied(first),'A real parked vehicle on the deck must count as occupancy');
 Object.assign(car,driving.createDriveState({...driving.fleetHomes[slot],p:[1100,1000],y:0,yaw:0}));powerPose(e,car);
 button.onclick();
 assert.equal(vehicleRamp.current,first,'Rebuilding cannot remove support underneath another car');
 assert.match(eg('time-travel-message').textContent,/existing ramp is occupied/);
 car.speed=1;ef.updateVehiclePowerControls();assert.equal(button.disabled,true);
 ef.activateCurrentVehiclePower();assert.equal(vehicleRamp.current,first);assert.match(eg('time-travel-message').textContent,/Stop the van/);
 car.speed=0;Object.assign(rider,driving.createDriveState(driving.fleetHomes[0]));ef.updateVehiclePowerControls();
 button.onclick();const rebuilt=vehicleRamp.current;
 assert.notEqual(rebuilt,first);assert(e.rampModel.root.visible);
 assert(ef.changeFinish('wilderness'));
 assert.equal(vehicleRamp.current,null);assert.equal(vehicleRamp.stored,rebuilt);assert.equal(e.rampModel.root.visible,false);
 assert.equal(eg('vehicle-power-controls').hidden,true);
 assert(ef.changeFinish('photo'));
 assert.equal(vehicleRamp.current,rebuilt);assert(e.rampModel.root.visible);
 assert.equal(e.driving,slot,'The preserved A-Team van resumes on return from the landscape');
 assert(ef.changeFinish('modern'));assert.equal(vehicleRamp.current,rebuilt);assert(e.rampModel.root.visible);
 e.rampModel.dispose();e.rampModel=null;
}
console.log('A-Team controller passed: real placement button/callbacks, slow-speed gate, occupied-ramp refusal, replacement and shared-era visibility.');

// Persisted passage state is era-specific. Both drivers and walkers need a
// safe position when switching into an era in which their passage is closed.
// Restoring scenery must leave another era's openings and the journal intact.
{
 const {ctx:e,get:eg,flow:ef}=powerControllerHarness();
 const truckBody=driving.carBody(e.cars[powerSlot('optimus-prime')]);
 const center=id=>{const b=district.districtBuildings.find(b=>b.id===id);return [(b.bounds[0]+b.bounds[2])/2,(b.bounds[1]+b.bounds[3])/2]};
 const brickHole=center('corner'),photoHole=center('middle');
 const carve=p=>{const pose={x:p[0],z:p[1],y:0,yaw:0};assert(worldDamage.carveSegment(pose,pose,truckBody));worldDamage.flush()};
 assert.equal(plan.baseHeightAt(...brickHole,0,0,true,false),null,'The brick test passage must penetrate actual architecture');
 carve(brickHole);const brickCells=worldDamage.stats.activeCells;
 assert(brickCells>0);assert.equal(plan.heightAt(...brickHole,0,0,true,false),0);
 const car=e.cars[0];Object.assign(car,driving.createDriveState({...driving.fleetHomes[0],p:brickHole,y:0,yaw:0}));
 ef.driveMode(0);powerPose(e,car);
 assert(ef.changeFinish('photo'));
 assert.deepEqual([car.x,car.z],driving.fleetHomes[0].p,'A vehicle inside a closing era-specific hole must be rehomed safely');
 assert.deepEqual([e.x,e.z],plan.world([car.x,car.z]));assert.equal(e.y,car.y);
 assert.equal(worldDamage.floorAt(...brickHole,0),undefined,'The 1990s must not inherit the 1980s hole');
 ef.park();assert(ef.changeFinish('brick'));assert.equal(worldDamage.stats.activeCells,brickCells);
 [e.x,e.z]=plan.world(brickHole);e.y=e.eyeY=0;e.viewId=null;
 assert(ef.changeFinish('photo'));
 const safe=plan.grid([e.x,e.z]);
 assert(Math.hypot(safe[0]-brickHole[0],safe[1]-brickHole[1])>1,'A walker must be moved out of the architecture that reappears');
 assert(Number.isFinite(ef.walkHeight(...safe,e.y)));assert(!ef.otherObstacle(...safe,e.y));
 assert.equal(plan.baseHeightAt(...photoHole,0,0,false,false),null);
 carve(photoHole);const photoCells=worldDamage.stats.activeCells;
 assert(photoCells>0);assert(ef.changeFinish('brick'));assert.equal(worldDamage.stats.activeCells,brickCells);
 ef.recordDiscovery('eggs','roof-mixtape');
 const journal=e.progress.snapshot();assert(e.progress.has('eggs','roof-mixtape'));
 Object.assign(car,driving.createDriveState({...driving.fleetHomes[0],p:brickHole,y:0,yaw:0}));
 const ghost=e.cars[powerSlot('ecto-1')];Object.assign(ghost,driving.createDriveState({...driving.fleetHomes[powerSlot('ecto-1')],p:brickHole,y:0,yaw:0}));
 ef.driveMode(0);powerPose(e,car);
 assert.equal(eg('restore-scenery').onclick,ef.restoreDamagedScenery);
 const shortcut=eg('repair-scenery');
 const visibilityBinding=source.match(/^worldDamage\.subscribe\(syncSceneryRepair\);\nsyncSceneryRepair\(\);/m);
 assert(visibilityBinding,'The repair shortcut must track active-era damage from startup');
 vm.runInContext(visibilityBinding[0],e);
 assert.equal(shortcut.hidden,false,'Previously saved damage should expose the repair shortcut');
 assert.equal(shortcut.onclick,ef.restoreDamagedScenery);
 shortcut.onclick();
 assert.equal(shortcut.hidden,true,'Repair hides the shortcut when this era is clean');
 assert.equal(e.driving,-1);assert.equal(worldDamage.stats.activeCells,0);
 assert.equal(worldDamage.stats.storedCells,photoCells,'Restoring one era must preserve all openings in the other era');
 assert.deepEqual(e.progress.snapshot(),journal,'Repairing scenery must preserve all discovery goals');
 assert.deepEqual([car.x,car.z],driving.fleetHomes[0].p,'Restoration must rehome cars inside repaired buildings');
 assert.deepEqual([ghost.x,ghost.z],brickHole,'Automatic ghost driving may safely remain inside repaired geometry');
 const arrival=plan.grid([e.x,e.z]);assert(Number.isFinite(ef.walkHeight(...arrival,e.y)));assert(!ef.otherObstacle(...arrival,e.y));
 assert.match(eg('time-travel-message').textContent,/Scenery restored/);assert.match(eg('time-travel-detail').textContent,/discoveries and damage in the other eras/);
 assert(e.timeTravel.unlocked,'Repairing scenery must not reset unlocked time travel');
 assert(ef.changeFinish('photo'));assert.equal(worldDamage.stats.activeCells,photoCells);assert.equal(plan.heightAt(...photoHole,0,0,false,false),0);
 assert.equal(shortcut.hidden,false,'An era with its own damage should offer repair again');
 assert(ef.changeFinish('wilderness'));assert.equal(shortcut.hidden,true);assert.equal(worldDamage.activeEra,null);assert.equal(worldDamage.stats.activeCells,0);
 ef.restoreDamagedScenery();assert.equal(worldDamage.stats.storedCells,photoCells);
 assert.match(eg('time-travel-message').textContent,/no damaged modern scenery/);
 assert(ef.changeFinish('photo'));assert.equal(worldDamage.stats.activeCells,photoCells);
 assert.deepEqual(e.progress.snapshot(),journal);
}
console.log('Damage lifecycle controller passed: safe driver/walker era transitions, retained era-specific holes, safe scenery restore, ghost exception, and preserved other-era damage/discovery progress.');

// The 1990s food court has different walls and counter viewpoints. Exercise
// the actual go/changeFinish/step functions, including unbookmarked walkers.
{
 const {ctx:e,flow:f}=harness();e.ready=true;e.timeTravel=travel.unlockTimeTravel(e.timeTravel);
 const ids=['food','food-court-signs','food-court-seating','perrys-pizza','orange-julius','sam-goody','galleria-history','perrys-shift','protective-ice'];
 let arrivals=0;
 for(const era of ['brick','photo'])for(const id of ids){
  assert(f.changeFinish(era));
  const source=plan.places.find(p=>p.id===id)||movieById.get(id),stop=plan.placeForEra(source,era);
  assert(f.go(source,false));
  assert.deepEqual([e.x,e.z],plan.world(stop.p),id+' uses the selected era arrival');
  assert.equal(e.y,2*plan.RISE);assert(!filmObstacle(...stop.p,e.y,era));
  assert(f.go(stop,false));
  assert.deepEqual([e.x,e.z],plan.world(stop.p),'An already resolved directory/link entry keeps its arrival');
  const other=era==='brick'?'photo':'brick',next=plan.placeForEra(source,other);
  assert(f.changeFinish(other));
  assert.deepEqual([e.x,e.z],plan.world(next.p),id+' follows its restaurant across eras');
  assert.equal(e.viewId,id);assert.equal(e.y,2*plan.RISE);arrivals++;
 }
 for(const [from,to,p] of [['brick','photo',[202,224]],['photo','brick',[201,175]]]){
  assert(f.changeFinish(from));
  assert.equal(plan.heightAt(...p,2*plan.RISE,0,from==='brick'),2*plan.RISE,'Free-walk fixture starts on a valid floor');
  assert.equal(plan.heightAt(...p,2*plan.RISE,0,to==='brick'),null,'The other era places a wall at the fixture');
  [e.x,e.z]=plan.world(p);e.y=e.eyeY=2*plan.RISE;e.viewId=null;
  assert(f.changeFinish(to));
  const safe=plan.placeForEra(plan.places.find(p=>p.id==='food'),to);
  assert.deepEqual([e.x,e.z],plan.world(safe.p),'A reappearing food-court wall returns a walker to the same-floor passage');
  assert.equal(e.y,2*plan.RISE);assert(!filmObstacle(...safe.p,e.y,to));
 }
 for(const [from,to] of [['brick','photo'],['photo','brick']]){
  assert(f.changeFinish(from));
  const p=[180,168];[e.x,e.z]=plan.world(p);e.y=e.eyeY=2*plan.RISE;e.yaw=.4;e.pitch=-.1;e.viewId=null;
  assert(f.changeFinish(to));
  assert.deepEqual([e.x,e.z],plan.world(p),'Time travel preserves an already clear walking position');
  assert.equal(e.yaw,.4);assert.equal(e.pitch,-.1);
 }
 assert(f.changeFinish('photo'));
 const start=[150,168],end=[249,168],dx=(end[0]-start[0])*plan.SCALE;
 [e.x,e.z]=plan.world(start);e.y=e.eyeY=2*plan.RISE;e.viewId=null;
 for(let i=0;i<200;i++)f.step(dx/200,0);
 const arrived=plan.grid([e.x,e.z]);
 assert(Math.hypot(arrived[0]-end[0],arrived[1]-end[1])<.01,'The production walking controller crosses the renovated corridor');
 assert.equal(e.y,2*plan.RISE);
 console.log('Food-court controller passed: '+arrivals+' era-resolved bookmark pairs, both wall-appearance rescues, unchanged clear poses, and a continuous third-floor walk.');
}

// The old history board's supporting island disappears from the later room.
// Its physical approach and interaction now follow the east perimeter display.
{
 const test=harness(),a=test.ctx,f=test.flow,base=plan.places.find(p=>p.id==='galleria-history');
 a.ready=true;a.timeTravel=travel.unlockTimeTravel(a.timeTravel);
 assert.deepEqual(base.p,[193.9,227.5]);assert.deepEqual(base.target,[201,227.5]);
 for(const era of ['brick','photo']){
  f.changeFinish(era);const stop=plan.placeForEra(base,era);
  const start=era==='photo'?[266,215]:[193.9,231];
  [a.x,a.z]=plan.world(start);a.y=a.eyeY=2*plan.RISE;a.viewId=null;
  const end=plan.world(stop.p),dx=end[0]-a.x,dz=end[1]-a.z;
  assert.equal(f.walkHeight(...start,a.y),a.y,'History approach starts on supported floor');
  for(let i=0;i<100;i++)f.step(dx/100,dz/100);
  assert(Math.hypot(a.x-end[0],a.z-end[1])<1e-8,'The history wall is physically approachable in '+era);
  f.actualUpdateLabels();assert.equal(a.nearVisit?.id,'galleria-history','The selected history display supplies its read action');
  f.openVisit();assert.equal(test.get('history-content').hidden,false,'The physical display opens the history panel');a.panel.close();
 }
 f.changeFinish('photo');[a.x,a.z]=plan.world(base.p);a.y=a.eyeY=2*plan.RISE;a.viewId=null;
 assert.equal(f.walkHeight(...base.p,a.y),a.y,'The removed display location is supported public floor');
 f.actualUpdateLabels();assert.notEqual(a.nearVisit?.id,'galleria-history','The removed display has no stale history action');
 console.log('History display passed: original pose retained, both physical approaches and read actions, and no stale action at the removed later-era board.');
}

// Walk the last stretch from the public side of every street, shop, or roof
// display using the same incremental movement and collision rules as playing.
{
 const {ctx:walker,flow:controls}=harness();
 walker.ready=true;walker.timeTravel=travel.unlockTimeTravel(walker.timeTravel);
 let visits=0;
 for(const era of ['brick','photo','modern']){
  controls.changeFinish(era);
  for(const stop of valleyTributes.filter(t=>t.eras.includes(era)&&t.id!=='liberace')){
   const [x,z]=plan.world(stop.p),sn=Math.sin(stop.yaw),cs=Math.cos(stop.yaw);
   const targetX=x+stop.aim[0]*cs+stop.aim[2]*sn,targetZ=z-stop.aim[0]*sn+stop.aim[2]*cs;
   const from=4,to=2.1;
   walker.x=targetX+sn*from;walker.z=targetZ+cs*from;walker.y=walker.eyeY=stop.y;walker.viewId=null;
   for(let i=0;i<32;i++)controls.step(-sn*(from-to)/32,-cs*(from-to)/32);
   const remaining=Math.hypot(walker.x-targetX,walker.z-targetZ);
   assert(Math.abs(remaining-to)<.06,era+' '+stop.id+' last walking approach ended '+remaining.toFixed(2)+' m away');
   assert(Math.abs(walker.y-stop.y)<.4,era+' '+stop.id+' reached its floor');
   visits++;
  }
 }
 console.log('Walked the final approach to all 15 street, shop and rooftop tributes in '+visits+' eligible era/placement combinations.');
}

// Follow the public route between the Hayvenhurst driveway, the Ventura shop
// windows and the river crossing, then make a fly-by with the real chase camera.
{
 const {ctx:e,flow:f}=powerControllerHarness();
 const travelOnFoot=(from,to)=>{
  [e.x,e.z]=plan.world(from);e.y=e.eyeY=0;e.viewId=null;
  for(const p of to){
   const [endX,endZ]=plan.world(p),dx=endX-e.x,dz=endZ-e.z,n=Math.ceil(Math.hypot(dx,dz)/.19);
   for(let i=0;i<n;i++)f.step(dx/n,dz/n);
   assert(Math.hypot(e.x-endX,e.z-endZ)<.1,'Public road to '+p.join(',')+' must remain traversable');
  }
 };
 travelOnFoot([hayvenhurstRoad.centerX,1220],[[hayvenhurstRoad.centerX,venturaCenterZ(hayvenhurstRoad.centerX)], [1068,venturaCenterZ(1068)], [501,venturaCenterZ(501)], [501,-982]]);
 const pool=valleyTributes.find(t=>t.id==='liberace'),[px,pz]=plan.world(pool.p);
 const slot=e.deloreanSlot,car=e.cars[slot];
 f.driveMode(slot);Object.assign(car,{x:pool.p[0],z:pool.p[1]+165,y:17,hoverTarget:17,flightMode:'hover',flightBlend:1,yaw:0,speed:0});
 e.northGarageBounds=northGarageBounds;e.camera.aspect=390/844;e.camera.updateProjectionMatrix();
 let visibleFrames=0;
 for(let i=0;i<240;i++){
  driving.advanceCar(car,{forward:true},1/30,true,f.otherObstacle,false,false);
  powerPose(e,car);f.positionCarCamera(car);e.camera.updateMatrixWorld();
  const screen=new T.Vector3(px,0,pz).project(e.camera);
  if(Math.abs(e.z-pz)<65&&Math.abs(screen.x)<.94&&Math.abs(screen.y)<.88&&screen.z>0&&screen.z<1)visibleFrames++;
 }
 assert(visibleFrames>30,'The piano pool stays framed for more than a second in the normal flight camera');
 console.log('Traversed Hayvenhurst, Ventura and Sepulveda to Station 88. The DeLorean fly-by framed the pool for '+visibleFrames+' frames.');
}
