// Bounded release-126 checks for backward-pedal braking and the actual HUD/input
// controller. Optional argument writes production HUD states for layout review.
import assert from 'node:assert/strict';
import {readFile,writeFile} from 'node:fs/promises';
import vm from 'node:vm';
import {advanceCar,createDriveState,fleetHomes} from '../dist/driving.mjs';

const close=(a,b,label)=>assert(Math.abs(a-b)<1e-8,`${label}: ${a} versus ${b}`);
const ground=home=>createDriveState({...home,p:[500,1100],y:0,yaw:Math.PI/2});
const run=(car,controls,count=4)=>{for(let i=0;i<count;i++)advanceCar(car,controls,.25,true);return car};
const homes=[fleetHomes[0],...['ferris-ferrari','kitt','ecto-1','optimus-prime','airwolf','angelyne-corvette'].map(id=>fleetHomes.find(h=>h.id===id))];
let brakeCases=0;
for(const home of homes)for(const scale of [1,3]){
 const backward=ground(home),space=ground(home);backward.speed=space.speed=6;
 if(home.id==='ferris-ferrari')backward.raceMode=space.raceMode=true;
 advanceCar(backward,{reverse:true,reverseSpeedScale:scale},.25,true);
 advanceCar(space,{brake:true},.25,true);
 for(const key of ['speed','x','z'])close(backward[key],space[key],home.profile+' matching explicit brake '+key);
 run(backward,{reverse:true,reverseSpeedScale:scale});
 assert.equal(backward.speed,0,'Holding the backward pedal finishes and holds the stop');
 const atStop=[backward.x,backward.z];run(backward,{reverse:true},2);
 assert.deepEqual([backward.x,backward.z],atStop,'A held brake must not roll backward');
 assert.equal(backward.reverseBrake,true);
 advanceCar(backward,{},1/60,true);assert.equal(backward.reverseBrake,false);
 run(backward,{reverse:true,reverseSpeedScale:scale},3);
 assert(backward.speed<0,'A new backward press reverses');
 assert(Math.abs(backward.speed)<=(home.handling?.reverseSpeed??4.6)*scale+1e-8);
 run(backward,{brake:true});assert.equal(backward.speed,0,'Explicit brake still stops reverse motion');
 brakeCases++;
}
const both=ground(fleetHomes[0]);both.speed=4;
run(both,{forward:true,reverse:true});assert.equal(both.speed,0,'Backward pedal wins over simultaneous forward input');
advanceCar(both,{forward:true},.25,true);assert(both.speed>0,'Releasing backward lets forward drive resume');
const reversed=ground(fleetHomes[0]);reversed.speed=-2;
advanceCar(reversed,{reverse:true},.25,true);assert(reversed.speed<-2,'An already reversing car keeps its normal throttle');
const reverseTiers=[1,2,3].map(scale=>run(ground(fleetHomes[0]),{reverse:true,reverseSpeedScale:scale},8).speed);
for(let i=0;i<3;i++)close(reverseTiers[i],-4.6*(i+1),'Reverse tap tier');

// Hover and airborne jump inputs keep their established direction semantics.
const delorean=ground(fleetHomes.find(h=>h.profile==='DeLorean'));
Object.assign(delorean,{flightMode:'hover',y:50,hoverTarget:50,flightBlend:1,speed:2,reverseBrake:true});
run(delorean,{reverse:true},8);
assert(delorean.speed<0&&delorean.reverseBrake===false);close(delorean.y,50,'Hover altitude retained');
const airwolf=ground(fleetHomes.find(h=>h.id==='airwolf'));
Object.assign(airwolf,{flightMode:'hover',y:50,hoverTarget:50,flightBlend:1,speed:2,reverseBrake:true});
run(airwolf,{reverse:true},8);assert(airwolf.speed<0&&airwolf.reverseBrake===false);
const jump=ground(fleetHomes.find(h=>h.id==='kitt'));
Object.assign(jump,{airborne:true,jumpKind:'turbo',y:10,verticalSpeed:2,speed:6,reverseBrake:true});
advanceCar(jump,{reverse:true},.25,true);assert.equal(jump.reverseBrake,false);assert(jump.airborne);

const flowURL=new URL('./check-time-travel-flow.mjs',import.meta.url),flowSource=await readFile(flowURL,'utf8');
const boundary='const {ctx,get,calls,flow}=harness();';assert.equal(flowSource.split(boundary).length,2);
const foundation=flowSource.slice(0,flowSource.indexOf(boundary))
 .replace(/from\s*(['"])\.\.\/dist\//g,(_,q)=>'from '+q+new URL('../dist/',import.meta.url).href)
 .replaceAll('import.meta.url',JSON.stringify(flowURL.href));
const {harness,controller,source}=await import('data:text/javascript;base64,'+Buffer.from(foundation+'\nexport {harness,controller,source};').toString('base64'));
const {ctx:e,get,flow:f}=harness();
// Touch holds are available only after the renderer is ready in production.
e.ready=true;
e.moveLabels=vm.runInContext('('+source.match(/^const moveLabels=([^\n]+);$/m)[1]+')',e);
let clock=1000;e.performance.now=()=>clock;
const keyup=source.match(/^window\.addEventListener\('keyup',[^\n]+/m)?.[0];assert(keyup);
const events=new Map();e.window.addEventListener=(name,fn)=>events.set(name,fn);
vm.runInContext(keyup+'\n'+controller('bindHoldButton'),e);
const up=code=>events.get('keyup')({code});
e.updateMovementPace();assert.equal(get('walk-pace').textContent,'On foot');
e.pressMovementKey('ArrowUp');e.pressMovementKey('ArrowUp',true);
assert.equal(get('walk-pace').textContent,'On foot','Key repeat is not a second tap');
up('ArrowUp');clock+=100;e.pressMovementKey('ArrowUp');
assert.equal(get('walk-pace').textContent,'Walk 2×','The footer graphic matches a released double tap and final hold');
up('ArrowUp');clock+=100;e.pressMovementKey('ArrowUp');assert.equal(get('walk-pace').textContent,'Walk 3×');
up('ArrowUp');assert.equal(get('walk-pace').textContent,'On foot');
f.releaseMovement();

const slot=e.cars.findIndex(c=>c.profile==='Ferris Ferrari');f.driveMode(slot);
const car=e.cars[slot];Object.assign(car,ground(fleetHomes.find(h=>h.id==='ferris-ferrari')),{speed:3});
e.pressMovementKey('KeyS');e.pressMovementKey('ArrowDown');advanceCar(car,{reverse:true},.25,true);
assert(car.reverseBrake);up('KeyS');assert(car.reverseBrake,'Another held alias keeps braking');
up('ArrowDown');assert.equal(car.reverseBrake,false,'Actual final key release clears the held stop between frames');
const pad={setPointerCapture(){}};e.bindHoldButton(pad,'back');
const event={pointerId:7,preventDefault(){}};car.speed=3;pad.onpointerdown(event);
advanceCar(car,{reverse:e.held.has('back')},.25,true);assert(car.reverseBrake);
pad.onpointerup(event);assert.equal(car.reverseBrake,false,'Touch release clears the held stop');
assert.equal(e.held.has('back'),false);

const fields=['car-controls','car-status','car-action','flight-controls','flight-toggle','flight-rise','flight-lower','flight-status','vehicle-power-controls','vehicle-power-action','vehicle-power-status','car-song-next','car-song-index','car-song-status','drive-hint','walk-pace'];
const moves=()=>Object.fromEntries(e.touchControls.map(n=>[n.dataset.move,{hidden:n.hidden,label:n.getAttribute('aria-label')}]));
f.driveMode(-1);
const fixtures=[{id:'on-foot',classes:[],moves:moves(),nodes:{'car-controls':{hidden:true},'drive-hint':{hidden:true},'walk-pace':{textContent:'On foot'}}}];
// HUD fixtures isolate a clear exit from the independently tested world routes.
e.carExitPoint=()=>({p:[500,1100],height:0});
e.progress.discover('eggs','roof-mixtape');
for(const [id,profile,flight] of [['ferrari','Ferris Ferrari',false],['airwolf','Airwolf',true],['ecto','Ecto-1',false]]){
 const index=e.cars.findIndex(c=>c.profile===profile);f.driveMode(index);
 const c=e.cars[index];Object.assign(c,{x:500,z:1100,y:flight?45:0,speed:0,flightMode:flight?'hover':'drive',flightStatus:flight?'Hovering':'',airborne:false});
 e.ready=true;f.updateCarPrompt(c.x,c.z);
 assert.match(get('car-status').textContent,/\b0 mph\b/);
 assert.equal(get('car-action').textContent,flight?'Land to exit':'Exit · Space');
 if(profile==='Ferris Ferrari')assert.equal(get('vehicle-power-action').hidden,false);
 if(flight)assert.equal(get('flight-rise').hidden,false);
 assert.equal(get('car-song-next').hidden,false,'A found cassette enables the same selector in each vehicle');
 fixtures.push({id,classes:['driving',...(flight?['driving-flight']:[])],moves:moves(),nodes:Object.fromEntries(fields.map(name=>{
  const n=get(name);return [name,{...(n.textContent?{textContent:n.textContent}:{}),hidden:n.hidden,disabled:n.disabled,title:n.title||''}];
 }))});
}
if(process.argv[2])await writeFile(process.argv[2],JSON.stringify(fixtures,null,2)+'\n');
console.log(JSON.stringify({status:'PASS',brakeCases,vehicleProfiles:homes.length,reverseTiers:3,flightProfiles:2,airbornePower:true,realKeyboardAndTouchRelease:true,paceLabels:['On foot','Walk 2×','Walk 3×'],hudStates:fixtures.length}));
