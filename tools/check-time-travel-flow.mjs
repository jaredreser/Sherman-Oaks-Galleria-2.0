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
import * as nature from '../dist/wilderness.mjs';
import {deloreanHome,deloreanStop} from '../dist/delorean.mjs';
import {archiveViews} from '../dist/visits.mjs';
import {movieStops,movieById,filmObstacle} from '../dist/movie-locations.mjs';
import {christmasCourt,holidayObstacle} from '../dist/holiday-court.mjs';
import {protectorStop} from '../dist/protector-display.mjs';
import {camarilloExit,freewayDeck} from '../dist/freeway-plan.mjs';

const source=await readFile(new URL('../dist/walk.mjs',import.meta.url),'utf8');
function controller(name,arrow=false){
 const marker=arrow?'const '+name+'=':'function '+name+'(';
 const start=source.indexOf(marker);
 assert(start>=0,'Missing production controller '+name);
 // Preserve complete production bodies, including one-line functions, nested
 // blocks, quoted text and comments. These controller bodies use no templates.
 const opening=source.indexOf('{',start);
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
 'updateBookmark','changeFinish','changeTime','showCar','driveMode','park','nearbyCar',
 'toggleCar','otherObstacle','findWildernessCar','screenPortal','step','releaseMovement',
 'openVisit','openPanel'];
const controllerSource=names.map(name=>controller(name)).join('\n')+'\n'+controller('go',true)+
 '\nglobalThis.flow={'+[...names,'go'].join(',')+'};';

function classes(){
 const entries=new Set();
 return {contains:name=>entries.has(name),toggle(name,on){
  if(on===undefined)on=!entries.has(name);
  if(on)entries.add(name);else entries.delete(name);return on;
 }};
}
function element(id=''){
 const attributes=new Map(),options=new Map();
 return {id,hidden:false,disabled:false,value:'',textContent:'',dataset:{},style:{},classList:classes(),
  setAttribute:(name,value)=>attributes.set(name,String(value)),getAttribute:name=>attributes.get(name),
  focus(){},querySelector(selector){
   const value=selector.match(/^\[value="([^"]+)"\]$/)?.[1];
   assert(value,'Unexpected selector in test adapter: '+selector);
   if(!options.has(value))options.set(value,element());return options.get(value);
  },querySelectorAll:()=>[],replaceChildren(){}};
}
function harness(){
 const nodes=new Map(),get=id=>{
  if(!nodes.has(id))nodes.set(id,element(id));return nodes.get(id);
 };
 const root=element('galleria-window'),canvas=get('walk'),panel=get('panel');
 panel.open=false;panel.showModal=()=>{panel.open=true};panel.close=()=>{panel.open=false};
 const finishChoice=get('finish-choice'),timeChoice=get('time-choice');
 finishChoice.value='photo';timeChoice.value='day';
 const eraButtons=['wilderness','brick','photo'].map(era=>{
  const node=element();node.dataset.finish=era;return node;
 });
 const touchControls=['forward','back','left','right','brake'].map(move=>{
  const node=element();node.dataset.move=move;return node;
 });
 const calls={photos:0,labels:0,bookmarks:0,renderMap:0};
 const scene=new T.Scene(),modernWorld=new T.Group();scene.add(modernWorld);
 const wilderness=nature.createWilderness(scene,()=>({getContext:()=>({fillRect(){},fillText(){}})}));
 const cars=driving.fleetHomes.map(driving.createDriveState);
 const motors={natural:false,driver:-1,positions:new Map(),
  setPlayer(x,z,y,yaw,pitch,slot){this.positions.set(slot,{x,z,y,yaw,pitch})},
  setDriver(slot){this.driver=slot},setWilderness(value){this.natural=value},setFinish(value){this.photo=value}};
 const window={matchMedia:()=>({matches:false})};window.self=window.top=window;
 const location=new URL('https://example.test/');
 const ctx={...travel,...plan,...driving,...nature,T,deloreanHome,deloreanStop,archiveViews,
  movieStops,movieById,filmObstacle,christmasCourt,holidayObstacle,protectorStop,camarilloExit,freewayDeck,
  $:get,root,canvas,panel,finishChoice,timeChoice,eraButtons,touchControls,cars,motors,scene,modernWorld,wilderness,
  timeTravel:travel.createTimeTravelState(),modernReturn:null,noticeTimer:null,
  deloreanSlot:driving.fleetHomes.findIndex(car=>car.profile==='DeLorean'),
  x:0,z:0,y:0,eyeY:0,yaw:0,pitch:0,viewId:null,driving:-1,carNearby:-1,
  walkFov:69,lensShift:0,leavingPhoto:false,boothReturn:null,dirty:false,ready:false,
  liftY:0,liftTarget:0,nearVisit:null,currentShop:null,browsing:null,botGreeted:false,scanStart:null,
  keys:new Set(),held:new Set(),wheel:{rate:1,clear(){}},
  bike:{active:()=>false,closeTunnel(){},startAtCamarillo(){}},syncBike(){},leaveBike(){},
  moveLabels:{forward:['Move forward','Accelerate'],back:['Move back','Reverse'],
   left:['Step left','Steer left'],right:['Step right','Steer right'],brake:['Brake','Brake']},
  model:{setFinish(value){this.photo=value},setChristmas(value){this.christmas=value}},
  renderer:{shadowMap:{needsUpdate:false}},projectView(){},redrawStill:null,
  updateLabels(){calls.labels++},visits:{setFinish(){},photo(){calls.photos++},cinema(){}},
  window,location,URL,history:{state:null,replaceState(state,title,url){calls.bookmarks++;location.href=url}},
  setTimeout:()=>1,clearTimeout(){},performance:{now:()=>1000},
  currentMap:()=>0,renderMap(){calls.renderMap++},setFilming(on){root.classList.toggle('filming',on)},
  canyon:{ready(){}},showTape(){},historyEvents:[],document:{createElement:()=>element()},
  showTradeCounter(){},storeStock:{},showItem(){},console};
 ctx.inWilderness=()=>ctx.timeTravel.era==='wilderness';
 ctx.atLiftElevation=()=>!ctx.inWilderness()&&ctx.y>=-.05&&ctx.y<=2*plan.RISE+.05;
 ctx.liftMoving=()=>ctx.liftY!==ctx.liftTarget;
 vm.createContext(ctx);vm.runInContext(controllerSource,ctx,{filename:'walk-controller-flow.mjs'});
 return {ctx,get,calls,flow:ctx.flow};
}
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
}
assert.equal(ctx.timeTravel.era,'brick');
assert(flow.changeFinish('brick',true));assert.equal(ctx.timeTravel.switches,5);
flow.changeTime('night');flow.changeTime('sunset');flow.changeTime('day');
assert.equal(ctx.timeTravel.switches,5,'Lighting must not consume era changes');
const beforeRejected=pose(),beforeUrl=ctx.location.href;
assert.equal(flow.changeFinish('photo',true),false);
samePose(beforeRejected,'Rejected future trip changed player pose');
assert.equal(ctx.location.href,beforeUrl);
assert.equal(get('time-travel-message').textContent,travel.DELOREAN_MESSAGE);
assert.equal(ctx.finishChoice.value,'brick');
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
const beforePast=pose(),modernCar={...car};
assert(flow.changeFinish('wilderness',true));
assert.equal(ctx.timeTravel.era,'wilderness');assert.equal(ctx.timeChoice.value,'day');
assert.equal(ctx.y,0);assert.equal(ctx.eyeY,0);assert.equal(car.y,0);
assert.equal(ctx.driving,ctx.deloreanSlot);
assert.equal(ctx.modernWorld.visible,false);assert.equal(ctx.wilderness.root.visible,true);
assert.equal(ctx.motors.natural,true);assert.equal(ctx.model.christmas,false);
assert.equal(get('directory').hidden,true);
assert.equal(ctx.timeChoice.querySelector('[value="xmas"]').disabled,true);
assert.equal(flow.walkHeight(150,195),0,'Former mall floors and walls must not affect wilderness ground');
flow.openPanel('directory');assert.equal(ctx.panel.open,false);assert.equal(calls.renderMap,0);
// In the past, the map shortcut serves as Find DeLorean and leaves the visitor
// beside the car. Reenter through the actual controller before driving.
if(ctx.driving<0)flow.toggleCar();
assert.equal(ctx.driving,ctx.deloreanSlot);

// Other parked cars are absent from collision and selection in the past.
const hiddenCar=ctx.cars.find((_,i)=>i!==ctx.deloreanSlot);
assert.equal(flow.nearbyCar(hiddenCar.x,hiddenCar.z),-1);
assert.equal(flow.otherObstacle(hiddenCar.x,hiddenCar.z,0),nature.wildernessObstacle(hiddenCar.x,hiddenCar.z,0,.3));
for(let tick=0;tick<30;tick++)driving.advanceCar(car,{forward:true},1/60,true,ctx.flow.otherObstacle,true);
for(let tick=0;tick<100;tick++)driving.advanceCar(car,{brake:true},1/60,true,ctx.flow.otherObstacle,true);
assert.equal(car.speed,0);assert.equal(car.y,0);
place([car.x,car.z],car.y);ctx.yaw=car.yaw;
assert(driving.carExitPoint(car,true,flow.otherObstacle,true),'The stopped landscape car needs an exit: '+JSON.stringify(car));
flow.toggleCar();assert.equal(ctx.driving,-1);assert(ctx.timeTravel.unlocked);
assert.equal(ctx.y,0);assert(!driving.carContains(car,...plan.grid([ctx.x,ctx.z]),ctx.y),'Exiting the past car must place the walker outside its body');
flow.changeTime('night');
assert(flow.changeFinish('photo',true));
samePose(beforePast,'Returning from the 1800s must restore the saved modern pose');
assert.equal(ctx.timeChoice.value,'xmas');assert.equal(ctx.model.christmas,true);
assert.equal(ctx.timeTravel.era,'photo');assert(ctx.timeTravel.unlocked);
assert.equal(ctx.modernWorld.visible,true);assert.equal(ctx.wilderness.root.visible,false);
assert.equal(ctx.motors.natural,false);assert.equal(get('directory').hidden,false);
assert.equal(ctx.timeChoice.querySelector('[value="xmas"]').disabled,false);
for(const key of ['x','z','y','yaw','pitch'])assert.equal(car[key],modernCar[key],'Restore the DeLorean '+key);
assert.equal(car.speed,0);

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

console.log('Controller flow passed: initial load, five-trip limit, blocked photo dialog, floor-gated cinema portal and entry-only unlock.');
console.log('Controller flow passed: actual 1800s group and ground, vehicle travel/exit, hidden modern interactions, Xmas and walking return poses, calibrated camera restoration.');
console.log('Rendering and browser event dispatch are outside this Node integration check.');
