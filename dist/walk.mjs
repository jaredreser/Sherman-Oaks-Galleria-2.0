import {movieStops,movieById,publicPhones,filmObstacle,fillMovieDirectory} from './movie-locations.mjs';
import {protectorStop,nearProtector} from './protector-display.mjs';
import {roofPlan,roofAccess,roofSkylight,roofServiceLanding,isOnMallRoof,atRoofKeepsake} from './roof-walk.mjs';
import {drawRoofTape} from './roof-keepsake.mjs';
import {boothSeat,atWindowBooth} from './window-booth.mjs';
import {camarilloExit,freewayDeck,footPassage,freewayRamps,rampSection,westShift,westStrip} from './freeway-plan.mjs';
import {onParkingDrive,parkingDrive,lowerBounds,lowerOutline,lowerOpening,lowerRestaurant,lowerParking,lowerWalls,boothBlocks,tableCenters} from './lower-plaza-plan.mjs';
import {christmasCourt,holidayObstacle} from './holiday-court.mjs';
import {createMallLighting} from './mall-lighting.mjs';
import {createTimeTravelState,requestEraChange,unlockTimeTravel} from './time-travel.mjs';
import {createWilderness,wildernessHeightAt,wildernessObstacle} from './wilderness.mjs';
import {deloreanHome,deloreanStop} from './delorean.mjs';
import * as T from './vendor/three.module.min.js';
import {districtBounds,anchorBounds,plazaBounds,plazaStairs,plazaLink,districtBuildings,rectOutline,inRect,boulevard} from './district-plan.mjs';
import {electronicsStop} from './district-plan.mjs';
import {wireTradeCounter} from './trade-counter.mjs';
import {storeStock} from './store-stock.mjs';
import {shopFontFamilies} from './shop-signs.mjs';
import {buildMall} from './architecture.mjs';
import {world,grid,RISE,canyonCabinet,arcade,outer,holes,blocks,inside,retailRooms,places,heightAt,landings,halfLandings,flights,flightPoint,liftDock,floorEscalatorDocks,liftCenter,inCabin,pacificAuditorium} from './plan.mjs';
import {archiveViews,createVisits} from './visits.mjs';
import {carContains,canEnterCar,createDriveState,advanceCar,nearestParkedCar,carExitPoint,fleetHomes} from './driving.mjs';
import {createMotorcars} from './motorcars.mjs';
import {northGarageBounds,northRoofLaunch} from './north-parking.mjs';
import {northStair} from './north-garage-stairs.mjs';
import {createMallSound} from './mall-sound.mjs';
import {createBikeTrip,createBikeModel} from './bike-trip.mjs';
import {historyEvents} from './history-wall.mjs';
import {createCanyonGame} from './canyon-flight.mjs';
import {createWheelWalk} from './wheel-walk.mjs';
const root=document.getElementById('galleria-window');
const $=id=>root.querySelector('#'+id);
const canvas=$('walk'), keys=new Set(),held=new Set(),panel=$('panel');
const wheel=createWheelWalk(),sound=createMallSound();
let timeTravel=createTimeTravelState(),modernReturn=null,noticeTimer=null;
const inWilderness=()=>timeTravel.era==='wilderness';
const deloreanSlot=fleetHomes.findIndex(home=>home.profile==='DeLorean');
function travelNotice(message,detail=''){
 clearTimeout(noticeTimer);
 $('time-travel-message').textContent=message;$('time-travel-detail').textContent=detail;
 $('time-travel-notice').hidden=false;
 noticeTimer=setTimeout(()=>{$('time-travel-notice').hidden=true},14000);
}
$('time-travel-dismiss').onclick=()=>{$('time-travel-notice').hidden=true;clearTimeout(noticeTimer);canvas.focus({preventScroll:true})};
const soundButton=$('sound-switch');
soundButton.onclick=async()=>{
 soundButton.disabled=true;
 try{
  const on=await sound.toggle();
  soundButton.setAttribute('aria-pressed',String(on));soundButton.textContent=on?'Sound on':'Sound off';
 }catch{soundButton.textContent='Sound unavailable'}
 finally{soundButton.disabled=false;canvas.focus({preventScroll:true})}
};
const bike=createBikeTrip();
let showBike=null,bikeAction='';
function syncBike(){showBike?.(bike.s)}
function bikePose(){
 const b=bike.s;[x,z]=world([b.x,b.z]);eyeY=y=b.h;yaw=b.yaw;pitch=-.16;
}
function leaveBike(){
 bike.park();syncBike();updateBikePad();releaseMovement();
}
function updateBikePad(){
 const on=bike.active();
 root.classList.toggle('cycling',on);
 if(driving>=0)return;
 for(const b of touchControls){
  const move=b.dataset.move;
  b.setAttribute('aria-label',on?({forward:'Pedal forward',back:'Back up',left:'Steer left',right:'Steer right',brake:'Brake'})[move]:moveLabels[move][0]);
  if(move==='brake')b.hidden=!on;
 }
}
function bikePrompt(gx,gz){
 if(inWilderness()){bikeAction='';$('bike-controls').hidden=true;return}
 const open=finishChoice.value==='brick',active=bike.active();
 bikeAction=ready&&driving<0?bike.action(gx,gz,y):'';
 const sampled=ready&&driving<0&&bike.s.sampled&&bike.nearScent(gx,gz,y);
 const show=active||!!bikeAction||sampled;
 $('bike-controls').hidden=!show;
 if(!show)return;
 $('bike-status').textContent=sampled?'Robinson’s · Cologne sample collected':bike.status(open);
 const b=$('bike-action');b.hidden=!bikeAction;
 if(bikeAction)b.textContent=bike.label(bikeAction)+' · E';
 $('bike-park').hidden=!active;
 if(bikeAction||active){carNearby=-1;$('car-controls').hidden=true}
}
function useBike(id){
 if(!id||driving>=0)return;
 bike.perform(id);syncBike();updateBikePad();
 if(bike.active())bikePose();
 if(id==='lock'){[x,z]=world([184.5,513]);eyeY=y=0;yaw=Math.atan2(200-184.5,513-499);pitch=.02}
 releaseMovement();wheel.clear();walkFov=69;lensShift=0;projectView();dirty=true;updateLabels();canvas.focus({preventScroll:true});
}
$('bike-action').onclick=()=>useBike(bikeAction);
$('bike-park').onclick=()=>{
 const b=bike.s;
 for(const side of [-1,1]){
  const xx=b.x+Math.cos(b.yaw)*side*1.9,zz=b.z+Math.sin(b.yaw)*side*1.9;
  const floor=heightAt(xx,zz,y,liftY,finishChoice.value==='brick');
  if(floor!==null&&Math.abs(floor-y)<.35&&!otherObstacle(xx,zz,floor)){
   [x,z]=world([xx,zz]);eyeY=y=floor;break;
  }
 }
 leaveBike();dirty=true;updateLabels();canvas.focus({preventScroll:true});
};
const cars=fleetHomes.map(createDriveState);
let motors=null,driving=-1,carNearby=-1;
function nearbyCar(gx,gz){
 return inWilderness()?(canEnterCar(cars[deloreanSlot],gx,gz,y)?deloreanSlot:-1):nearestParkedCar(cars,gx,gz,y);
}
const touchControls=Array.from(root.querySelectorAll('[data-move]'));
const pressed=(...codes)=>codes.some(code=>keys.has(code));
const moveLabels={forward:['Move forward','Accelerate'],back:['Move back','Brake or reverse'],left:['Step left','Steer left'],right:['Step right','Steer right'],brake:['Brake','Brake']};
function showCar(slot){
 const car=cars[slot];motors?.setPlayer(car.x,car.z,car.y,car.yaw,car.pitch,slot,!car.airborne);
}
function driveMode(slot){
 driving=slot;motors?.setDriver(slot);carNearby=-1;const on=slot>=0;
 root.classList.toggle('driving',on);
 for(const b of touchControls){
  const move=b.dataset.move;b.setAttribute('aria-label',moveLabels[move][Number(on)]);
  if(move==='brake')b.hidden=!on;
 }
 $('drive-hint').hidden=!on;$('drive-hint').textContent=window.matchMedia?.('(pointer: coarse)').matches?'Arrows to drive · Brake to stop':'W/S pedals · A/D steer · Space brakes';
 if(!on)$('walk-pace').textContent=wheel.rate===1?'Walkthrough':'Walk '+wheel.rate+'×';
 releaseMovement();
}
function park(){
 if(driving<0)return;
 const car=cars[driving];
 if(car.airborne)Object.assign(car,createDriveState(fleetHomes[driving]));
 car.speed=0;car.steer=0;showCar(driving);driveMode(-1);
}
function updateCarPrompt(gx,gz){
 carNearby=driving<0&&ready?nearbyCar(gx,gz):-1;
 const on=driving>=0,visible=on||carNearby>=0;
 $('car-controls').hidden=!visible;if(!visible)return;
 const car=cars[on?driving:carNearby],button=$('car-action');
 const stop=on&&(car.airborne||Math.abs(car.speed)>.25);
 const noSpace=on&&!stop&&!carExitPoint(car,finishChoice.value==='brick',otherObstacle,inWilderness());
 const spec=fleetHomes[on?driving:carNearby];
 const text=on?(stop?'Stop to exit':noSpace?'Move to exit':'Exit '+spec.profile+' · E'):'Drive '+spec.profile+' · E';
 if(button.textContent!==text)button.textContent=text;
 button.disabled=stop||noSpace;
 const status=on?(car.speed<-.25?'R · ':'')+Math.round(Math.abs(car.speed)*2.237)+' mph':spec.name;
 if($('car-status').textContent!==status)$('car-status').textContent=status;
}
function toggleCar(){
 if(!ready)return;
 if(driving>=0){
  const car=cars[driving],exit=carExitPoint(car,finishChoice.value==='brick',otherObstacle,inWilderness());
  if(!exit||otherObstacle(...exit.p,exit.height))return;
  [x,z]=world(exit.p);eyeY=y=exit.height;
  yaw=Math.atan2(car.x-exit.p[0],exit.p[1]-car.z);pitch=-.19;park();
 }else{
  const nearby=nearbyCar(...grid([x,z]));if(nearby<0)return;
  const car=cars[nearby];driveMode(nearby);[x,z]=world([car.x,car.z]);eyeY=y=car.y;yaw=car.yaw;
  if(nearby===deloreanSlot&&!timeTravel.unlocked){
   timeTravel=unlockTimeTravel(timeTravel);syncTimeControls();
   travelNotice('Time circuits unlocked.','Travel between eras as often as you like. The new 1800s button opens the natural landscape.');
  }
 }
 walkFov=69;lensShift=0;leavingPhoto=false;projectView();dirty=true;updateLabels();canvas.focus({preventScroll:true});
}
function otherObstacle(gx,gz,h,margin=0){
 if(inWilderness())return wildernessObstacle(gx,gz,h,Math.max(margin,driving>=0?.3:0))||(driving!==deloreanSlot&&carContains(cars[deloreanSlot],gx,gz,h,margin));
 return (timeChoice.value==='xmas'&&holidayObstacle(gx,gz,h))||filmObstacle(gx,gz,h,finishChoice.value)||cars.some((c,i)=>i!==driving&&carContains(c,gx,gz,h));
}
$('car-action').onclick=toggleCar;
let x=0,z=0,y=0,yaw=0,pitch=0,mapLevel=0,dirty=true,renderer,camera,scene,modernWorld,wilderness,applyLighting,model,lastArcadeFrame=-1,ready=false,first=true;
// TextureLoader finishes asynchronously; repaint after each billboard image arrives.
window.addEventListener('galleria:billboard-texture',()=>{dirty=true});
let walkFov=69,lensShift=0,leavingPhoto=false,nearVisit=null;
let lastSeatBank=0;
const canyon=createCanyonGame($,bank=>{
 if(model&&(Math.abs(bank-lastSeatBank)>.05||(bank===0&&lastSeatBank!==0))){
  model.bankCanyonSeat(bank);lastSeatBank=bank;dirty=true;
 }
});
const visits=createVisits($,(program,film)=>{model?.setCinemaProgram(program,film);dirty=true});
function projectView(){
 if(!camera)return;
 camera.fov=walkFov;camera.updateProjectionMatrix();camera.projectionMatrix.elements[9]+=lensShift;
 camera.projectionMatrixInverse.copy(camera.projectionMatrix).invert();
}
let boothReturn=null;
function changeBoothSeat(){
 if(!ready)return;
 if(boothReturn){
  [x,z,yaw,pitch]=boothReturn;boothReturn=null;
 }else{
  if(Math.abs(y-RISE)>.05||!atWindowBooth(...grid([x,z])))return;
  boothReturn=[x,z,yaw,pitch];[x,z]=world(boothSeat);
  yaw=1.82;pitch=-.14;
 }
 releaseMovement();dirty=true;updateLabels();canvas.focus({preventScroll:true});
}
$('booth-seat').onclick=changeBoothSeat;
$('pop-fries').onclick=()=>{if(boothReturn){model.windowBooth.pop();dirty=true;canvas.focus({preventScroll:true})}};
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
 $('directory').hidden=inWilderness();
 root.dataset.era=timeTravel.era;
}
function walkHeight(gx,gz,previous=y){
 return inWilderness()?wildernessHeightAt(gx,gz):heightAt(gx,gz,previous,liftY,finishChoice.value==='brick');
}
function enterWilderness(previousEra){
 if(boothReturn){[x,z,yaw,pitch]=boothReturn;boothReturn=null}
 if(bike.active())leaveBike();
 const previousDriver=driving;park();
 // Retain a safe return pose, including the deck height that is about to vanish.
 if(previousDriver>=0){const car=cars[previousDriver];[x,z]=world([car.x,car.z]);eyeY=y=car.y;yaw=car.yaw}
 modernReturn={x,z,y,eyeY,yaw,pitch,viewId,walkFov,lensShift,leavingPhoto,driver:previousDriver,car:{...cars[deloreanSlot]},time:timeChoice.value,era:previousEra};
 Object.assign(cars[deloreanSlot],createDriveState({...deloreanHome,y:0}));showCar(deloreanSlot);
 modernWorld.visible=false;wilderness.setVisible(true);motors.setWilderness(true);
 if(previousDriver===deloreanSlot){
  driveMode(deloreanSlot);[x,z]=world(deloreanHome.p);yaw=deloreanHome.yaw;
 }else{
  [x,z]=world(deloreanStop.p);yaw=Math.atan2(deloreanHome.p[0]-deloreanStop.p[0],deloreanStop.p[1]-deloreanHome.p[1]);
 }
 eyeY=y=0;pitch=-.12;viewId='1800s';walkFov=69;lensShift=0;leavingPhoto=false;projectView();
 changeTime('day');releaseMovement();
 if(panel.open)panel.close();
 travelNotice('Welcome to the 1800s.','Explore on foot or drive the DeLorean. Select 1980s or 1990s whenever you want to return.');
}
function leaveWilderness(){
 park();modernWorld.visible=true;wilderness.setVisible(false);motors.setWilderness(false);
 if(modernReturn){
  const saved=modernReturn;Object.assign(cars[deloreanSlot],saved.car,{speed:0,steer:0});showCar(deloreanSlot);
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
 else url.searchParams.delete('finish');
 if(timeChoice.value==='day')url.searchParams.delete('time');else url.searchParams.set('time',timeChoice.value);
 if(url.href!==location.href)history.replaceState(history.state,'',url);
}
function changeFinish(finish,bookmark=false){
 const wasWilderness=inWilderness(),previous=wasWilderness?modernReturn?.era||'brick':timeTravel.era;
 const transition=requestEraChange(timeTravel,finish,{count:ready});
 if(!transition.allowed){
  syncTimeControls();travelNotice(transition.message,'Shortcut: walk into the Back to the Sherman Oaks Galleria screen inside Pacific Four.');return false;
 }
 timeTravel=transition.state;
 if(wasWilderness&&!inWilderness())leaveWilderness();
 else if(!wasWilderness&&inWilderness())enterWilderness(previous);
 const photo=finish==='photo';
 if(photo&&previous==='brick'){
  bike.closeTunnel();syncBike();
  const exit=camarilloExit(...grid([x,z]),y);
  if(exit){
   [x,z]=world(exit);y=0;eyeY=0;wheel.clear();yaw=exit[0]<freewayDeck.west?Math.PI/2:-Math.PI/2;pitch=.04;viewId='camarillo-tunnel';
  }
 }
 // When the 1990s window appears around a walker, move them to its viewing side.
 if(!inWilderness()&&viewId&&finish!==previous){
  const [gx,gz]=grid([x,z]);
  if(filmObstacle(gx,gz,y,finish)&&!filmObstacle(gx,gz,y,previous)){
   const stop=movieStops.filter(p=>p.finish===finish&&Math.abs((p.height??p.level*RISE)-y)<.35)
    .sort((a,b)=>Math.hypot(a.p[0]-gx,a.p[1]-gz)-Math.hypot(b.p[0]-gx,b.p[1]-gz))[0];
   if(stop){[x,z]=world(stop.p);yaw=Math.atan2(stop.target[0]-stop.p[0],stop.p[1]-stop.target[1]);pitch=stop.pitch;viewId=stop.id}
  }
 }
 syncTimeControls();
 motors?.setFinish(photo);
 if(model){model.setFinish(photo);renderer.shadowMap.needsUpdate=true}
 visits.setFinish(inWilderness()?'brick':finish);dirty=true;if(redrawStill){updateLabels();redrawStill()}if(bookmark)updateBookmark();
 return true;
}
for(const button of eraButtons)button.onclick=()=>changeFinish(button.dataset.finish,true);
finishChoice.onchange=()=>changeFinish(finishChoice.value,true);
let redrawStill=null,viewId=null;
function changeTime(time,bookmark=false){
 if(inWilderness()&&time==='xmas')time='day';
 const festive=time==='xmas';
 timeChoice.value=['day','cloudy','sunset','night','xmas'].includes(time)?time:'day';
 model?.setChristmas(festive);
 // A visitor may be standing on the display floor when they first open it.
 if(festive&&viewId&&holidayObstacle(...grid([x,z]),y)){
  go(christmasCourt,false);
 }
 if(!festive&&viewId===christmasCourt.id){
  viewId='elevator-court';
 }
 if(renderer)renderer.shadowMap.needsUpdate=true;
 if(viewId)updateLabels();
 root.dataset.light=timeChoice.value;dirty=true;redrawStill?.();if(bookmark)updateBookmark();
}
timeChoice.onchange=()=>changeTime(timeChoice.value,true);
let liftY=0,liftTarget=0,eyeY=0;
const liftMoving=()=>liftY!==liftTarget;
const atLiftElevation=()=>!inWilderness()&&y>=-.05&&y<=2*RISE+.05;
const level=()=>Math.max(-1,Math.min(2,Math.round(y/RISE)));
const go=(p,bookmark=true)=>{
 // Directory visits obey the same era rule as the buttons, before moving anyone.
 const requested=p.id==='bike-trip'?'brick':p.finish||archiveViews[p.id]?.finish;
 if(requested&&!changeFinish(requested,false))return false;
 if(inWilderness()){
  if(p.id==='time-machine'){findWildernessCar();return true}
  if(!changeFinish('brick',false))return false;
 }
 boothReturn=null;
 park();if(bike.active())leaveBike();wheel.clear();viewId=p.id;
 if(p.id==='bike-trip'){bike.startAtCamarillo();syncBike()}
 let point=p.p,target=p.target,height=p.height??p.level*RISE;
 if(p.id==='drive'||p.id==='north-coupe'||p.id==='time-machine'){
  const slot=p.id==='time-machine'?fleetHomes.findIndex(h=>h.profile==='DeLorean'):p.id==='drive'?0:1,car=cars[slot],home=createDriveState(fleetHomes[slot]);
  if(car.x!==home.x||car.z!==home.z||car.yaw!==home.yaw){
   const exit=carExitPoint(car,finishChoice.value==='brick',(a,b,h)=>cars.some((c,i)=>i!==slot&&carContains(c,a,b,h)));
   if(exit){point=exit.p;height=exit.height;target=[car.x,car.z]}
   else{Object.assign(car,home);showCar(slot)}
  }
 }
 [x,z]=world(point);eyeY=y=height;
 leavingPhoto=false;walkFov=p.fov||69;lensShift=p.lensShift||0;projectView();
 yaw=Math.atan2(target[0]-point[0],-(target[1]-point[1]));pitch=p.pitch;dirty=true;updateLabels();if(panel.open)panel.close();
 if(bookmark)updateBookmark();redrawStill?.();canvas.focus({preventScroll:true});
 return true;
};
function findWildernessCar(){
 park();const car=cars[deloreanSlot];
 const exit=carExitPoint(car,true,(gx,gz,h)=>wildernessObstacle(gx,gz,h),true);
 if(!exit)return;
 [x,z]=world(exit.p);eyeY=y=0;yaw=Math.atan2(car.x-exit.p[0],exit.p[1]-car.z);pitch=-.19;
 viewId='1800s';releaseMovement();dirty=true;updateLabels();updateBookmark();
 if(panel.open)panel.close();canvas.focus({preventScroll:true});
}
function screenPortal(fromX,fromZ,toX,toZ){
 if(inWilderness()||driving>=0||bike.active()||Math.abs(y-2*RISE)>.2||!pacificAuditorium.portalEntered(fromX,fromZ,toX,toZ))return false;
 // The screen brings both visitor and time machine to the original rooftop bay.
 Object.assign(cars[deloreanSlot],createDriveState(deloreanHome));showCar(deloreanSlot);
 releaseMovement();go(deloreanStop);
 travelNotice('Back to the parking roof.','The DeLorean is right in front of you. Walk up and press E or tap Drive DeLorean to enter.');
 return true;
}
const mayFootprint=districtBuildings.find(b=>b.id==='may').bounds;
function isOutside(gx,gz){
 if(inWilderness())return true;
 if(isOnMallRoof(gx,gz,y))return true;
 const f=level();
 if(f<0||y<-.18)return false;
 if((f===0&&inRect(gx,gz,anchorBounds))||inRect(gx,gz,mayFootprint))return false;
 return !inside(gx,gz,outer[f]);
}
function streetLocation(gx,gz){
 if(gx-westShift(gz)<=-77 && y>.4)return 'Interstate 405';
 if(Math.abs(gz+169)<14&&gx<463)return gx>=freewayDeck.west&&gx<=freewayDeck.east?'Camarillo tunnel':'Camarillo Street';
 if(Math.abs(gx-westShift(gz)+65)<13&&gz>=-156&&gz<529)return 'West parking drive';
 if(inRect(gx,gz,northGarageBounds)){
  const deck=Math.round(y/(northRoofLaunch.roof/4));
  return y>=northRoofLaunch.roof-.15?'North garage roof':'North garage · N'+(deck+1);
 }
 if(gz< -90&&gz> -143&&gx>=238&&gx<463)return 'North garage east apron';
 if(gx>=northStair.west&&gx<=northStair.east&&gz>=northStair.garageDoor&&gz<northStair.mallDoor)return 'North parking stairs';
 if(gz< -46&&gx<235)return 'May Co. forecourt';
 if(inRect(gx,gz,plazaStairs))return 'Promenade steps';
 if(inRect(gx,gz,plazaBounds)||inRect(gx,gz,plazaLink))return 'Raised promenade';
 if(gx>425&&gx<580&&gz>498&&gz<650)return 'Ventura & Sepulveda';
 if(gx>539&&gx<775&&gz>=609&&gz<=740)return 'Valley Executive Tower plaza';
 if(gz>502)return gz>609?'Across Ventura Boulevard':'Ventura Boulevard';
 if(gx>445)return 'Sepulveda Boulevard';
 return 'Galleria grounds';
}
function currentMap(){
 const [gx,gz]=grid([x,z]);
 if(isOnMallRoof(gx,gz,y))return -3;
 return isOutside(gx,gz)?-2:level();
}
const exteriorShopViews=new Set(retailRooms.map(room=>room.slug));
const roofPlaces=[roofAccess,roofSkylight];
const mapFloors=new Map([-2,-1,0,1,2].map(f=>[f,[...places,publicPhones].filter(p=>f===-2?p.outdoor&&!roofPlaces.includes(p):!p.outdoor&&p.level===f&&!exteriorShopViews.has(p.id))]));
mapFloors.set(-3,roofPlaces);
const mapPlaces=f=>f===0&&timeChoice.value==='xmas'?[christmasCourt,...mapFloors.get(f)]:mapFloors.get(f);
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
const visitActions={'chopping-mall-bot':'Greet the bot · E','roof-keepsake':'Inspect the mixtape · E','canyon-flight':'Play Thunder Blade · E',theatre:'Box office · showtimes','galleria-history':'Read the history · E'};
const visitStops=places.filter(p=>archiveViews[p.id]||p.id==='theatre'||p.id==='canyon-flight'||p.id==='galleria-history');
let currentShop=null;
let browsing=null;
function updateLift(gx,gz){
 const aboard=atLiftElevation()&&inCabin(gx,gz),near=aboard||(atLiftElevation()&&gx>159&&gx<171.4&&Math.abs(gz-232)<3);
 const controls=$('lift-controls');controls.hidden=!near;
 if(!near)return;
 const docked=!liftMoving()&&Math.abs(liftY-y)<.02;
 $('lift-action').hidden=aboard;
 $('lift-action').disabled=liftMoving();
 $('lift-action').textContent=docked?'Step inside':'Call elevator';
 $('lift-levels').hidden=!aboard;
 const destination=Math.round(liftTarget/RISE)+1;
 $('lift-status').textContent=liftMoving()?'Elevator to Level '+destination:'Glass elevator';
 for(const b of $('lift-levels').querySelectorAll('button'))b.disabled=liftMoving()||Number(b.value)===level();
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
 if(inWilderness()){
  currentShop=null;nearVisit=null;bikeAction='';botGreeted=false;
  for(const id of ['browse-stock','visit-action','bot-message','holiday-visit','movie-next','roof-next','booth-seat','pop-fries','lift-controls','bike-controls','screen-portal-hint'])$(id).hidden=true;
  $('level').textContent='1800s';$('location-name').textContent='The valley before the Galleria';
  $('street-switch').textContent='Find DeLorean';
  updateCarPrompt(...grid([x,z]));$('needle').style.transform='rotate('+(-yaw)+'rad)';return;
 }
 const f=level(),[gx,gz]=grid([x,z]),outside=isOutside(gx,gz);
 const onRoof=isOnMallRoof(gx,gz,y);
 const site=nearestPlace(onRoof?-3:outside?-2:f,gx,gz);
 let name=['Ground concourse','Second-floor concourse','Third-floor concourse'][f];
 if(onRoof){
  name=site&&Math.hypot(gx-site.p[0],gz-site.p[1])<10?site.name:'Roof service walk';
 }
 else if(outside)name=site&&Math.hypot(site.p[0]-gx,site.p[1]-gz)<12?site.name:streetLocation(gx,gz);
 else if(y<-.05&&onParkingDrive(gx,gz))name='Lower parking entrance ramp';
 else if(y<-.05)name=y> -RISE+.2?'Lower Plaza escalator':inRect(gx,gz,lowerRestaurant)?'P. Eye McFly’s restaurant':inRect(gx,gz,lowerParking)?'Lower Plaza parking':'Lower Plaza';
 else if(f===0&&gz>=376)name=site?.id==='robinsons-counters'&&Math.hypot(site.p[0]-gx,site.p[1]-gz)<22?site.name:'Robinson’s';
 else if(inRect(gx,gz,mayFootprint))name=f===0?'May Co.':'May Co. · north parking passage';
 else if(inCabin(gx,gz))name='Glass elevator';
 else if(Math.abs(y-f*RISE)>.32)name=gx>173?'Escalators':'North stairs';
 else if(site&&!site.id.startsWith('inside-')&&Math.hypot(site.p[0]-gx,site.p[1]-gz)<36)name=site.name;
 currentShop=outside?null:retailRooms.find(room=>room.level===f && inside(gx,gz,room.poly));
 if(!outside&&f===0&&Math.abs(y)<.2&&Math.abs(gx-electronicsStop.target[0])<12&&gz>electronicsStop.target[1]&&gz<electronicsStop.target[1]+17)currentShop=electronicsShop;
 if(currentShop)name=currentShop.view.name.slice(7);
 $('browse-stock').hidden=!currentShop;
 nearVisit=null;
 if(!outside&&!currentShop&&Math.abs(y-f*RISE)<.32){
  let closest=Infinity;
  for(const p of visitStops){
   if(p.id==='galleria-history'&&(gx<193||gx>201||gz<215||gz>240))continue;
   if(p.id==='canyon-flight'&&!inside(gx,gz,arcade.poly))continue;
   const p0=p.id==='canyon-flight'?canyonCabinet:p.p;
   const d=Math.hypot(gx-p0[0],gz-p0[1]);
   if(p.level===f&&d<(p.id==='canyon-flight'?10:p.id==='theatre'?25:18)&&d<closest){closest=d;nearVisit=p}
  }
 }
 if(onRoof&&atRoofKeepsake(gx,gz,y)){nearVisit=keepsakeStop;name=roofServiceLanding.name}
 const atBot=nearProtector(gx,gz,y);
 if(atBot){nearVisit=protectorStop;name=protectorStop.name}
 else botGreeted=false;
 $('bot-message').hidden=!botGreeted;
 const visitButton=$('visit-action');visitButton.hidden=!nearVisit;
 if(nearVisit)visitButton.textContent=visitActions[nearVisit.id]||'Compare photograph';
 const film=movieById.get(viewId);
 const atFilm=film&&driving<0&&Math.abs(y-(film.height??film.level*RISE))<.35&&Math.hypot(gx-film.p[0],gz-film.p[1])<4.5;
 $('movie-next').hidden=!atFilm;
 $('holiday-visit').hidden=timeChoice.value!=='xmas'||(viewId===christmasCourt.id&&f===0&&Math.hypot(gx-christmasCourt.p[0],gz-christmasCourt.p[1])<3);
 if(atFilm&&(!film.finish||film.finish===finishChoice.value)&&film.id!==protectorStop.id)name=film.name;
 $('level').textContent=onRoof?'MALL ROOF':outside?'STREET & PLAZA':f===-1?'LOWER PLAZA':'LEVEL '+(f+1);$('location-name').textContent=name;
 $('street-switch').textContent=outside?'Atrium':'Street view';
 const seat=$('booth-seat');seat.hidden=!ready||(!boothReturn&&(Math.abs(y-RISE)>.05||!atWindowBooth(gx,gz)));
 seat.textContent=boothReturn?'Stand up · E':'Sit at window · E';
 $('pop-fries').hidden=!boothReturn;
 $('screen-portal-hint').hidden=!ready||f!==2||driving>=0||Math.hypot(gx-pacificAuditorium.view.p[0],gz-pacificAuditorium.view.p[1])>38;
 updateLift(gx,gz);updateCarPrompt(gx,gz);bikePrompt(gx,gz);
 $('needle').style.transform='rotate('+(-yaw)+'rad)';
}
function mapFrame(f){
 if(f===-3)return {x:81,y:115,s:.68};
 if(f===-2)return {x:96,y:136,s:.288};
 if(f===-1){const s=3;return {x:(340-s*(lowerBounds[0]+lowerBounds[2]))/2,y:(435-s*(lowerBounds[1]+lowerBounds[3]))/2,s}}
 return f===0?{x:48,y:45,s:.77}:{x:14,y:-18,s:1};
}
function drawLowerMap(g,draw){
 draw(rectOutline([parkingDrive.west,parkingDrive.north,parkingDrive.east,parkingDrive.cover]),'#c9cdc3');
 draw(rectOutline([parkingDrive.east,parkingDrive.north,parkingDrive.end,parkingDrive.south]),'#c9cdc3');
 draw(lowerOutline,'#eee3ca','#746d59');
 draw(rectOutline(lowerRestaurant),'#e5c6a8');draw(rectOutline(lowerParking),'#c9cdc3');
 draw(lowerOpening,'#d5bea0','#91826c');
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
 g.textAlign='center';g.fillStyle='#46594b';g.font='bold 3.5px Arial';g.fillText('PARKING',140,285);
}
function renderMap(){
 const movies=mapLevel===-4;
 $('mall-map-layout').hidden=movies;$('movie-directory').hidden=!movies;
 root.querySelectorAll('[data-floor]').forEach(b=>b.setAttribute('aria-pressed',String(+b.dataset.floor===mapLevel)));
 if(movies){fillMovieDirectory($('movie-directory'),go);return}
 const c=$('map'),g=c.getContext('2d'),f=mapLevel;
 g.clearRect(0,0,c.width,c.height);g.save();const frame=mapFrame(f);g.translate(frame.x,frame.y);g.scale(frame.s,frame.s);
 const draw=(points,fill,stroke)=>{g.beginPath();points.forEach(([a,b],i)=>i?g.lineTo(a,b):g.moveTo(a,b));g.closePath();g.fillStyle=fill;g.fill();if(stroke){g.strokeStyle=stroke;g.stroke()}};
 if(f===-2){
  draw(rectOutline(districtBounds),'#efe9d8','#828f7c');
  const [w,n,e,s]=districtBounds,[vn,vs]=boulevard.ventura,[sw,se]=boulevard.sepulveda;
  draw(rectOutline([w,vn,e,vs]),'#abb8af');draw(rectOutline([sw,n,se,s]),'#abb8af');
  draw(westStrip(-78,-169,-52,vn),'#a3aca0');
  draw(rectOutline([-300,-180,sw,-158]),'#b3bcb1');
  for(const ramp of freewayRamps){
   const slices=Array.from({length:13},(_,i)=>rampSection(ramp,i/12));
   draw([...slices.map(p=>[p.x-p.halfWidth,p.z]),...slices.reverse().map(p=>[p.x+p.halfWidth,p.z])],'#89988c');
  }
  draw(rectOutline([238,-142,463,-91]),'#b3bcb1');draw(rectOutline([255,-158,290,-142]),'#b3bcb1');
  draw(westStrip(freewayDeck.west,freewayDeck.north,freewayDeck.east,freewayDeck.south),'#89988c','#718276');
  draw(rectOutline([freewayDeck.west,footPassage.north,freewayDeck.east,footPassage.south]),finishChoice.value==='brick'?'#ddd8c1':'#718276');
  draw(rectOutline([parkingDrive.west,parkingDrive.cover,parkingDrive.east,parkingDrive.start]),'#c4b79a');draw(rectOutline([-55,-126,-49,-108]),'#b3bcb1');
  draw(outer[0],'#b2bea8','#607261');draw(rectOutline(anchorBounds),'#b2bea8','#607261');
  for(const b of districtBuildings)draw(b.outline||rectOutline(b.bounds),'#c4c8b7','#86917e');
  draw(rectOutline([northStair.west,northStair.garageDoor,northStair.east,northStair.mallDoor]),'#dfc7a8','#806c53');
  draw(rectOutline(plazaBounds),'#d9bba0','#8c7156');draw(rectOutline(plazaStairs),'#d9bba0');
  g.textAlign='center';g.font='bold 25px Arial';g.fillStyle='#314a40';
  g.fillText('GALLERIA',149,290);g.fillText('VENTURA BLVD',170,580);
  g.font='bold 21px Arial';g.fillText('CAMARILLO ST',180,-175);
  g.save();g.translate(-164,145);g.rotate(-Math.PI/2);g.fillText('I-405',0,0);g.restore();
  g.save();g.translate(511,235);g.rotate(-Math.PI/2);g.fillText('SEPULVEDA BLVD',0,0);g.restore();
 }else if(f===-3){
  draw(rectOutline(northGarageBounds),'#c2cab6','#82917b');
  draw(rectOutline(mayFootprint),'#d8ded0','#82917b');
  draw(outer[2],'#efe9d8','#4a5a4c');draw(roofPlan.glassOutline,'#bed9d9','#687f82');
  g.strokeStyle='#945639';g.lineJoin='round';g.lineWidth=4;g.beginPath();
  roofPlan.centerline.forEach(([a,b],i)=>i?g.lineTo(a,b):g.moveTo(a,b));g.stroke();
  g.textAlign='center';g.font='bold 14px Arial';g.fillStyle='#43584c';
  g.fillText('NORTH GARAGE',77,-110);g.fillText('MAY CO.',50,22);g.fillText('ATRIUM ROOF',189,322);
 }else if(f===-1){
  drawLowerMap(g,draw);
 }else{
  draw(outer[f],'#efe9d8','#4a5a4c');for(const b of blocks[f])draw(b.poly,'#c2cab6','#82917b');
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
 const list=mapPlaces(f),k=1/frame.s;
 list.forEach((p,i)=>{g.beginPath();g.arc(...p.p,8*k,0,2*Math.PI);g.fillStyle='#a84329';g.fill();g.fillStyle='#fffaf0';g.font='bold '+(10*k)+'px Arial';g.fillText(String(i+1),p.p[0],p.p[1]+3.5*k)});
 if(f===currentMap()){
  const [px,pz]=grid([x,z]);g.translate(px,pz);g.scale(k,k);g.rotate(yaw);g.beginPath();g.moveTo(0,-13);g.lineTo(5,-3);g.lineTo(-5,-3);g.closePath();g.fillStyle='#163f3c';g.fill();g.beginPath();g.arc(0,0,3.8,0,2*Math.PI);g.fill();
 }
 g.restore();
 const listEl=$('places');listEl.replaceChildren();
 list.forEach((p,i)=>{const b=document.createElement('button'),n=document.createElement('span');n.className='place-index';n.textContent=i+1;b.append(n,document.createTextNode(p.directoryName||p.name));b.onclick=()=>go(p);listEl.append(b)});
}
function showItem(index){
 const list=storeStock[browsing.id].items;
 const i=(index+list.length)%list.length,item=list[i];
 $('stock-select').selectedIndex=i;
 $('stock-name').textContent=item.name;
 $('stock-detail').textContent=item.detail;
 $('stock-count').textContent=(i+1)+' of '+list.length;
 const art=$('stock-art');
 const ratio=browsing.id===144?.72:browsing.id==='electronics'?.74:browsing.id===238&&!item.model?item.size[0]/item.size[1]:1;
 art.width=Math.round(560*ratio);art.height=560;
 art.setAttribute('aria-label',item.name+' illustrated display card');
 const ctx=art.getContext('2d');ctx.fillStyle='#f5ecd7';ctx.fillRect(0,0,art.width,art.height);
 ctx.save();item.art(ctx,art.width,art.height);ctx.restore();
}
$('stock-select').onchange=()=>showItem($('stock-select').selectedIndex);
$('stock-prev').onclick=()=>showItem($('stock-select').selectedIndex-1);
$('stock-next').onclick=()=>showItem($('stock-select').selectedIndex+1);
$('browse-stock').onclick=()=>openPanel('stock');
let tapeSide='A';
function showTape(side){
 tapeSide=side;
 const art=$('tape-art'),ctx=art.getContext('2d');
 ctx.clearRect(0,0,art.width,art.height);drawRoofTape(ctx,art.width,art.height,side);
 art.setAttribute('aria-label',side==='A'?'Hand-labeled cassette, side A, Ventura':'Hand-labeled cassette, side B, Camarillo');
 $('tape-inscription').textContent=side==='A'?'Side A · Ventura. August 16, 1986. A Time-Out token is tucked into the cassette wallet.':'Side B · Camarillo. Someone penciled “Meet me at the glass after the last show.”';
}
$('flip-tape').onclick=()=>showTape(tapeSide==='A'?'B':'A');
function openVisit(){
 if(!nearVisit)return;
 const p=nearVisit;
 if(p===protectorStop){
  botGreeted=true;
  if(ready){scanStart=performance.now();model.setBotScan(0);dirty=true}
  $('bot-message').hidden=false;
  canvas.focus({preventScroll:true});return;
 }
 if(p.id==='roof-keepsake'){openPanel('keepsake');return}
 if(p.id==='canyon-flight'){openPanel('canyon');return}
 if(p.id==='theatre'){openPanel('cinema');return}
 if(p.id==='galleria-history'){openPanel('history');return}
 if(!go(p))return;
 visits.photo(p.id);openPanel('photo');
}
$('visit-action').onclick=openVisit;
function openPanel(type){
 if(inWilderness()&&type==='directory'){findWildernessCar();return}
 if(root.classList.contains('filming'))setFilming(false);
 wheel.clear();keys.clear();held.clear();const dir=type==='directory',stock=type==='stock';
 if(stock&&!currentShop)return;
 for(const name of ['directory','help','stock','photo','cinema','canyon','history','keepsake'])$(name+'-content').hidden=name!==type;
 $('panel-title').textContent=dir?'Floor directory':stock?currentShop.view.name.slice(7):'Visitor guide';$('panel-kicker').textContent='SHERMAN OAKS GALLERIA';
 if(type==='photo'){$('panel-title').textContent=archiveViews[viewId].label;$('panel-kicker').textContent='PHOTOGRAPHIC VIEWPOINT'}
 if(type==='canyon'){$('panel-title').textContent='Thunder Blade';$('panel-kicker').textContent='TIME-OUT · MOTION CABINET';canyon.ready()}
 if(type==='keepsake'){
  $('panel-title').textContent='The rooftop mixtape';$('panel-kicker').textContent='FOUND ON THE MALL ROOF';
  showTape('A');
 }
 if(type==='history'){
  $('panel-title').textContent='Sherman Oaks Galleria';$('panel-kicker').textContent='THE HISTORY WALL';
  $('galleria-timeline').replaceChildren(...historyEvents.flatMap(({date,lines})=>{
   const heading=document.createElement('dt'),body=document.createElement('dd');
   heading.textContent=date;body.textContent=lines.join(' ');return [heading,body];
  }));
 }
 if(type==='cinema'){$('panel-title').textContent='Pacific Four box office';$('panel-kicker').textContent='THIRD FLOOR · SHERMAN OAKS';visits.cinema()}
 if(stock){
  browsing=currentShop;
  $('panel-kicker').textContent='SHOP COLLECTION';
  $('stock-select').replaceChildren(...storeStock[browsing.id].items.map(item=>{
   const option=document.createElement('option');option.textContent=item.artist?item.artist+' · '+item.name:item.name;return option;
  }));
  showTradeCounter(browsing.id===238);
  showItem(storeStock[browsing.id].featured??0);
 }
 if(dir){mapLevel=currentMap();renderMap()}if(!panel.open)panel.showModal();(stock?$('stock-select'):type==='photo'?$('photo-hold'):type==='cinema'?$('program-film'):type==='canyon'?$('canyon-start'):type==='keepsake'?$('flip-tape'):$('close')).focus();
}
$('directory').onclick=()=>openPanel('directory');$('help').onclick=()=>openPanel('help');$('close').onclick=()=>panel.close();
panel.addEventListener('close',()=>{canyon.close();visits.reset();keys.clear();held.clear();canvas.focus({preventScroll:true})});
panel.addEventListener('click',e=>{if(e.target!==panel)return;const r=panel.getBoundingClientRect();if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)panel.close()});
$('street-switch').onclick=()=>inWilderness()?findWildernessCar():go(currentMap()<=-2?places.find(p=>p.id==='elevator-court'):places.find(p=>p.id==='ventura-view'));
$('holiday-visit').onclick=()=>go(christmasCourt);
$('movie-next').onclick=()=>{
 const i=movieStops.findIndex(p=>p.id===viewId);
 if(i>=0)go(movieStops[(i+1)%movieStops.length]);
};
$('reset').onclick=()=>inWilderness()?findWildernessCar():go(places[0]);
$('find-car').onclick=()=>{
 if(inWilderness())changeFinish('brick');
 park();cars.forEach((car,i)=>{Object.assign(car,createDriveState(fleetHomes[i]));showCar(i)});
 go(places.find(p=>p.id==='drive'));
};
root.querySelectorAll('[data-floor]').forEach(b=>b.onclick=()=>{mapLevel=+b.dataset.floor;renderMap()});
$('map').onclick=e=>{const r=e.target.getBoundingClientRect();
 const scale=Math.min(r.width/340,r.height/435),frame=mapFrame(mapLevel),px=((e.clientX-r.left-(r.width-340*scale)/2)/scale-frame.x)/frame.s,pz=((e.clientY-r.top-(r.height-435*scale)/2)/scale-frame.y)/frame.s;
 const match=nearestPlace(mapLevel,px,pz,15/frame.s);if(match)go(match);
};
function setFilming(on){
 root.classList.toggle('filming',on);
 canvas.setAttribute('aria-label',on?'Recording view. Press H or Escape to show controls.':'Interactive mall. Move with W A S D or arrow keys and drag to look.');
 canvas.focus({preventScroll:true});dirty=true;
}
$('film-view').onclick=()=>setFilming(true);
let pointer=null,lx=0,ly=0,pointerTravel=0;
canvas.addEventListener('pointerdown',e=>{if(pointer!==null)return;canvas.focus({preventScroll:true});pointer=e.pointerId;pointerTravel=0;lx=e.clientX;ly=e.clientY;canvas.setPointerCapture(pointer)});
canvas.addEventListener('pointermove',e=>{if(pointer!==e.pointerId||driving>=0||bike.active())return;pointerTravel+=Math.hypot(e.clientX-lx,e.clientY-ly);yaw+=(e.clientX-lx)*.0042;pitch=clampPitch(pitch-(e.clientY-ly)*.0036);lx=e.clientX;ly=e.clientY;dirty=true});
canvas.addEventListener('pointerup',e=>{
 if(pointer!==e.pointerId||pointerTravel>=5)return;
 if(root.classList.contains('filming')){setFilming(false);return}
 if(boothReturn){
  const r=canvas.getBoundingClientRect();
  if(model.windowBooth.hitFries(camera,(e.clientX-r.left)*2/r.width-1,1-(e.clientY-r.top)*2/r.height))model.windowBooth.pop();
 }
});
canvas.addEventListener('lostpointercapture',()=>pointer=null);
const clampPitch=angle=>T.MathUtils.clamp(angle,-1.52,1.28);
const movementKeys=['KeyW','KeyA','KeyS','KeyD','ArrowUp','ArrowDown','ArrowLeft','ArrowRight','PageUp','PageDown','ShiftLeft','ShiftRight'];
root.addEventListener('keydown',e=>{if(panel.open||e.ctrlKey||e.metaKey||e.altKey)return;
 if(e.target instanceof HTMLSelectElement)return;
 if(e.code==='KeyH'||(e.code==='Escape'&&root.classList.contains('filming'))){
  e.preventDefault();if(!e.repeat)setFilming(e.code==='KeyH'&&!root.classList.contains('filming'));return;
 }
 if(movementKeys.includes(e.code)||((driving>=0||bike.active())&&e.code==='Space')){e.preventDefault();keys.add(e.code)}
 if(e.code==='KeyE'&&bikeAction&&!e.repeat){e.preventDefault();useBike(bikeAction);return}
 if(e.code==='KeyE'&&!$('booth-seat').hidden&&!e.repeat){e.preventDefault();changeBoothSeat();return}
 if(e.code==='KeyF'&&boothReturn&&!e.repeat){e.preventDefault();$('pop-fries').onclick();return}
 if(e.code==='KeyE'&&(driving>=0||carNearby>=0)&&!e.repeat){e.preventDefault();toggleCar();return}
 if(e.code==='KeyE'&&(currentShop||nearVisit)&&!e.repeat){e.preventDefault();if(currentShop)openPanel('stock');else openVisit()}
 if(e.code==='KeyM'){e.preventDefault();openPanel('directory')}
});
window.addEventListener('keyup',e=>keys.delete(e.code));
function releaseMovement(){keys.clear();held.clear();wheel.clear()}
window.addEventListener('blur',releaseMovement);
document.addEventListener('visibilitychange',()=>{if(document.hidden)releaseMovement()});
const walkingKeys=['KeyW','KeyA','KeyS','KeyD','ArrowUp','ArrowDown'];
canvas.addEventListener('wheel',event=>{
 if(!ready||boothReturn||driving>=0||bike.active()||panel.open||event.ctrlKey||event.metaKey||event.altKey||!event.deltaY||Math.abs(event.deltaX)>Math.abs(event.deltaY))return;
 if(window.self!==window.top&&document.activeElement!==canvas)return;
 event.preventDefault();
 if(atLiftElevation()&&liftMoving()&&inCabin(...grid([x,z])))return;
 const unit=event.deltaMode===1?30:event.deltaMode===2?canvas.clientHeight:1;
 const before=wheel.rate;
 wheel.roll(Math.max(-300,Math.min(300,event.deltaY*unit)),walkingKeys.some(key=>keys.has(key))||held.size>0);
 if(wheel.rate!==before)$('walk-pace').textContent='Walk '+wheel.rate+'×';
},{passive:false});
root.querySelectorAll('[data-move]').forEach(b=>{
 b.onpointerdown=e=>{e.preventDefault();b.setPointerCapture(e.pointerId);held.add(b.dataset.move)};
 b.onlostpointercapture=()=>held.delete(b.dataset.move);
});
function step(dx,dz){
 if(screenPortal(...grid([x,z]),...grid([x+dx,z+dz])))return true;
 const attempt=(xx,zz)=>{const [a,b]=grid([xx,zz]);if(otherObstacle(a,b,y)||(atLiftElevation()&&liftMoving()&&inCabin(a,b)))return false;const h=walkHeight(a,b);if(h===null)return false;x=xx;z=zz;y=h;return true};
 if(!attempt(x+dx,z+dz)){attempt(x+dx,z);attempt(x,z+dz)}
 return false;
}
function initialise(){
 renderer=new T.WebGLRenderer({canvas,antialias:true,powerPreference:'high-performance',alpha:false});
 renderer.setPixelRatio(Math.min(window.devicePixelRatio||1,1.65));renderer.outputColorSpace=T.SRGBColorSpace;
 renderer.toneMapping=T.ACESFilmicToneMapping;renderer.toneMappingExposure=1.12;
 renderer.shadowMap.enabled=true;renderer.shadowMap.type=T.PCFSoftShadowMap;renderer.shadowMap.autoUpdate=false;renderer.shadowMap.needsUpdate=true;
 scene=new T.Scene();applyLighting=createMallLighting(scene,renderer);
 camera=new T.PerspectiveCamera(69,1,.065,2250);camera.rotation.order='YXZ';
 modernWorld=new T.Group();modernWorld.name='Galleria and modern neighborhood';scene.add(modernWorld);
 showBike=createBikeModel(modernWorld);syncBike();
 model=buildMall(modernWorld);model.setChristmas(timeChoice.value==='xmas');motors=createMotorcars(scene);
 wilderness=createWilderness(scene);
 const projection=$('projected-title');
 const lightScreen=()=>{model.showProjection(projection);dirty=true};
 if(projection.complete&&projection.naturalWidth)lightScreen();
 else projection.addEventListener('load',lightScreen,{once:true});
 changeFinish(finishChoice.value,true);ready=true;
 if(document.fonts){
  Promise.allSettled(shopFontFamilies.map(family=>document.fonts.load('72px "'+family+'"'))).then(()=>{
   model.redrawStorefrontSigns();dirty=true;
  });
 }
 function resize(){const w=canvas.clientWidth,h=canvas.clientHeight;if(!w||!h)return;
  camera.aspect=w/h;projectView();renderer.setSize(w,h,false);dirty=true}
 new ResizeObserver(resize).observe(canvas);resize();
}
const gaze=new T.Vector3();
function positionCarCamera(car){
 const sn=Math.sin(yaw),cs=Math.cos(yaw),garage=inRect(car.x,car.z,northGarageBounds);
 // Use a driver's-eye view under low ceilings. A tail camera would pass through the deck above.
 const covered=!inWilderness()&&((garage&&car.y<northRoofLaunch.roof-.18)||(car.y<-.22&&car.z<parkingDrive.cover+13));
 if(covered){
  camera.position.set(x+sn*.70,y+1.48,z-cs*.70);
  camera.rotation.set(car.pitch-.055,-yaw,0,'YXZ');return;
 }
 let distance=4.95;
 // Shorten the chase arm near a portal, parapet or grade change.
 for(let d=1;d<=distance;d+=.45){
  const [a,b]=grid([x-sn*d,z+cs*d]);
  if(car.airborne)break;
  const h=walkHeight(a,b);
  if(h===null||Math.abs(h-y)>1.55){distance=Math.max(1.1,d-.44);break}
 }
 camera.position.set(x-sn*distance,y+1.45+distance*.31,z+cs*distance);
 camera.lookAt(gaze.set(x+sn*3.15,y+1.06+3.15*Math.sin(car.pitch),z-cs*3.15));
}
let prevTime=0;
function tick(time){
 requestAnimationFrame(tick);if(!ready||document.hidden)return;
 const startX=x,startZ=z;
 const dt=Math.min(.05,Math.max(0,(time-prevTime)/1000));prevTime=time;
 const riding=atLiftElevation()&&liftMoving()&&inCabin(...grid([x,z]));
 if(!inWilderness()&&liftMoving()){
  const remaining=liftTarget-liftY;
  liftY=Math.abs(remaining)<=dt*1.95?liftTarget:liftY+Math.sign(remaining)*dt*1.95;
  model.moveCabin(liftY);if(riding)y=liftY;dirty=true;
 }
 if(!panel.open&&driving>=0){
  const car=cars[driving];
  const controls={forward:pressed('KeyW','ArrowUp')||held.has('forward'),reverse:pressed('KeyS','ArrowDown')||held.has('back'),
   left:pressed('KeyA','ArrowLeft')||held.has('left'),right:pressed('KeyD','ArrowRight')||held.has('right'),brake:keys.has('Space')||held.has('brake')};
  if(car.speed||car.airborne||controls.forward||controls.reverse){
   advanceCar(car,controls,dt,finishChoice.value==='brick',otherObstacle,inWilderness());showCar(driving);
   [x,z]=world([car.x,car.z]);y=car.y;yaw=car.yaw;dirty=true;
  }
 }else if(!panel.open&&bike.active()){
  const forward=Number(pressed('KeyW','ArrowUp')||held.has('forward'))-Number(pressed('KeyS','ArrowDown')||held.has('back'));
  const turn=Number(pressed('KeyD','ArrowRight')||held.has('right'))-Number(pressed('KeyA','ArrowLeft')||held.has('left'));
  if(bike.advance(dt,forward,turn,keys.has('Space')||held.has('brake'),finishChoice.value==='brick',otherObstacle)){
   bikePose();syncBike();dirty=true;
  }
 }else if(!panel.open){
  const f=Number(keys.has('KeyW')||keys.has('ArrowUp')||held.has('forward'))-Number(keys.has('KeyS')||keys.has('ArrowDown')||held.has('back'));
  const r=Number(keys.has('KeyD')||held.has('right'))-Number(keys.has('KeyA')||held.has('left'));
  const turn=Number(keys.has('ArrowRight'))-Number(keys.has('ArrowLeft'));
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
   const speed=wheel.rate*(keys.has('ShiftLeft')||keys.has('ShiftRight')?5.2:2.9)*dt/Math.max(1,Math.hypot(f,r));
   const ahead=f*speed+stride,side=r*speed;
   const dx=ahead*Math.sin(yaw)+side*Math.cos(yaw),dz=-ahead*Math.cos(yaw)+side*Math.sin(yaw);
   const n=Math.max(1,Math.ceil(Math.hypot(dx,dz)/.07));for(let i=0;i<n;i++)if(step(dx/n,dz/n))break;dirty=true;
  }
 }
 if(!inWilderness()&&scanStart!==null){
  const phase=Math.max(0,Math.min(1,(time-scanStart)/1100));
  model.setBotScan(phase);dirty=true;if(phase===1)scanStart=null;
 }
 if(!inWilderness()&&model.windowBooth.advance(dt))dirty=true;
 const [gx,gz]=grid([x,z]),frame=Math.floor(time/300);
 if(!inWilderness()&&level()===2 && gx>190 && gz>176 && gz<262 && !panel.open && frame!==lastArcadeFrame){
  model.refreshScreens(frame);lastArcadeFrame=frame;dirty=true;
 }
 if(Math.abs(eyeY-y)>.001){eyeY+=(y-eyeY)*(1-Math.exp(-dt*16));dirty=true}
 else eyeY=y;
 if(dirty){
  const area=isOutside(gx,gz)?'outdoor':y<-.5?'lower':'interior';
  // The enclosed shopping floors have no sightline to the freeway.
  model.setFreewayVisible(area==='outdoor'||gx<0||gz<57||gz>425);
  applyLighting(timeChoice.value,area,finishChoice.value==='photo',inWilderness());
  if(driving>=0)positionCarCamera(cars[driving]);
  else if(bike.active()){
   const side=bike.s.mode==='pushing'?-.27:0,back=bike.s.mode==='pushing'?.54:.49;
   camera.position.set(x+Math.cos(yaw)*side-Math.sin(yaw)*back,y+(side?1.60:1.47),z+Math.sin(yaw)*side+Math.cos(yaw)*back);
   camera.rotation.set(pitch,-yaw,0,'YXZ');
  }else{camera.position.set(x,eyeY+(boothReturn?1.18:1.64),z);camera.rotation.set(pitch,-yaw,0,'YXZ')}
  updateLabels();dirty=false;renderer.render(scene,camera);if(first){$('loading').hidden=true;first=false}
 }
 if(sound.enabled&&!panel.open){
  const distance=driving<0&&!riding&&bike.s.mode!=='riding'?Math.hypot(x-startX,z-startZ):0;
  sound.update(distance,gx,gz,y,inWilderness()||finishChoice.value==='brick',isOutside(gx,gz));
 }
}
const settings=new URLSearchParams(window.location.search);
changeTime(settings.get('time')||root.dataset.initialTime);
const initialFinish=settings.get('finish')||root.dataset.initialFinish;
changeFinish(['1980s','1981'].includes(initialFinish)?'brick':'photo');
function linkedPlace(id){
 if(id===christmasCourt.id&&timeChoice.value==='xmas')return christmasCourt;
 if(id===roofServiceLanding.id)return roofServiceLanding;
 return movieById.get(id)||(id===publicPhones.id?publicPhones:null)||places.find(p=>p.id===(id==='thunder-blade'?'canyon-flight':id));
}
const requestedPast=initialFinish==='1800s'||window.location.hash==='#1800s';
go(requestedPast?deloreanStop:linkedPlace(window.location.hash.slice(1)||root.dataset.start)||places[0],false);
if(requestedPast)travelNotice('Enter the DeLorean to unlock the 1800s.','A new visit begins beside the time machine. Press E or tap Drive DeLorean to activate the time circuits.');
window.addEventListener('hashchange',()=>{
 const destination=linkedPlace(window.location.hash.slice(1));
 if(destination&&!go(destination,false))updateBookmark();
});
function openStillViews(){
 soundButton.hidden=true;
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
  [roofAccess.id,[roofSkylight,'Follow the roof walk']],
  [roofSkylight.id,[roofServiceLanding,'Explore the service landing']],
  [roofServiceLanding.id,[roofSkylight,'Back to the skylight']]
 ]);
 // On devices without WebGL these three actual camera positions form a short photo walk.
 const roofNext=$('roof-next');
 roofNext.onclick=()=>{const next=roofHops.get(viewId);if(next)go(next[0])};
 redrawStill=()=>{
  const next=roofHops.get(viewId);
  roofNext.hidden=!next;if(next)roofNext.textContent=next[1];
  const holidayFile=timeChoice.value==='xmas'?$('xmas-'+viewId+'-files'):null;
  const courtyard=viewId==='elevator-court',weather=!holidayFile&&(courtyard||viewId==='ventura-view');
  const plazaIndex=holidayFile?-1:plazaIds.indexOf(viewId),originalFinish=finishChoice.value==='brick';
  const sunsetKey=viewId==='camarillo-tunnel'?(originalFinish?'camarillo-original':'camarillo-renovated'):viewId;
  const sunsetIndex=timeChoice.value==='sunset'?sunsetViews.indexOf(sunsetKey):-1;
  const sheetId=weather?'weather-files':sunsetIndex!==-1?'street-sunset-files':plazaIndex!==-1?'plaza-files':viewId+'-files';
  const asset=(holidayFile||$(sheetId))?.dataset,extra=asset?.model;
  const localWeather=!!asset?.times,eraWeather=asset?.times==='era';
  still.classList.toggle('rendered-light',!!holidayFile||weather||localWeather||sunsetIndex!==-1||viewId==='cinema-screen');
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
   const sw=separate.naturalWidth,sh=separate.naturalHeight/(paired?2:1);
   const scale=Math.min(w/sw,h/sh);
   const dw=scale*sw,dh=scale*sh,ctx=still.getContext('2d');
   ctx.fillStyle='#2b302c';ctx.fillRect(0,0,w,h);ctx.drawImage(separate,0,paired&&originalFinish?sh:0,sw,sh,(w-dw)/2,(h-dh)/2,dw,dh);return;
  }
  const sw=sheet.naturalWidth/3,sh=sheet.naturalHeight/Math.ceil(views.length/3);
  const scale=Math.max(w/sw,h/sh),dw=sw*scale,dh=sh*scale;
  still.getContext('2d').drawImage(sheet,i%3*sw,Math.floor(i/3)*sh,sw,sh,(w-dw)/2,(h-dh)/2,dw,dh);
 };
 sheet.onload=redrawStill;
 new ResizeObserver(redrawStill).observe(canvas);redrawStill();
}
try{initialise();requestAnimationFrame(tick)}catch(error){console.error(error);openStillViews()}
