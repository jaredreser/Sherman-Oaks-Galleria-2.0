// Dispatch real input handlers and run the actual movement branches from walk.mjs.
// The adapters omit rendering, but retain production tap and wheel state. Recording
// vehicle sinks expose the controls received by their separately tested physics.
import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
import vm from 'node:vm';
import {createTapSpeed} from '../dist/tap-speed.mjs';
import {createWheelWalk} from '../dist/wheel-walk.mjs';
import {createLookGesture} from '../dist/touch-controls.mjs';

const source=await readFile(new URL('../dist/walk.mjs',import.meta.url),'utf8');
function section(start,end){
 const first=source.indexOf(start),last=source.indexOf(end,first);
 assert(first>=0&&last>first,'Missing production section '+start);
 return source.slice(first,last);
}
const inputSource=section('const tapSpeedKeys=','const moveLabels=')+section('const clampPitch=','function step(dx,dz){');
const motionSource=section(' if(!panel.open&&driving>=0){',' if(!inWilderness()&&!in2000s()&&scanStart!==null){');

class Element {
 constructor(id=''){
  this.id=id;this.hidden=true;this.dataset={};this.listeners=new Map();this.style={};
  this.textContent='';this.isContentEditable=false;this.clientHeight=720;
  this.classList={contains:()=>false,toggle(){}};
 }
 addEventListener(type,listener){
  if(!this.listeners.has(type))this.listeners.set(type,[]);
  this.listeners.get(type).push(listener);
 }
 dispatch(type,detail={}){
  const event={type,target:this,code:'',repeat:false,ctrlKey:false,metaKey:false,altKey:false,
   pointerId:1,defaultPrevented:false,preventDefault(){this.defaultPrevented=true},
   stopPropagation(){this.propagationStopped=true},...detail};
  this['on'+type]?.(event);
  for(const listener of this.listeners.get(type)||[])listener(event);
  return event;
 }
 closest(selector){return this.button&&selector.includes('button')?this:null}
 setPointerCapture(){}
 releasePointerCapture(){}
 hasPointerCapture(){return true}
 setAttribute(){}
 focus(){}
}
class HTMLSelectElement extends Element {}
class HTMLInputElement extends Element {}
class HTMLTextAreaElement extends Element {}
function harness(){
 const root=new Element(),canvas=new Element('walk'),panel={open:false};
 const window=new Element(),document=new Element();
 window.self=window.top=window;document.hidden=false;document.activeElement=canvas;
 const nodes=new Map([['walk',canvas]]),get=id=>{
  if(!nodes.has(id))nodes.set(id,new Element(id));return nodes.get(id);
 };
 const moveButtons=['forward','back','left','right','brake'].map(move=>{
  const node=new Element();node.button=true;node.dataset.move=move;return node;
 });
 const flightButtons=['rise','descend'].map(flight=>{
  const node=new Element();node.button=true;node.dataset.flight=flight;return node;
 });
 root.querySelectorAll=selector=>selector==='[data-move]'?moveButtons:selector==='[data-flight]'?flightButtons:[];
 const calls={car:[],bike:[],steps:[]},clock={now:1000};
 const ctx={root,canvas,panel,window,document,$:get,HTMLSelectElement,HTMLInputElement,HTMLTextAreaElement,
  T:{MathUtils:{clamp:(value,min,max)=>Math.max(min,Math.min(max,value))}},
  keys:new Set(),held:new Set(),buttonHolds:new Map(),tapSpeeds:createTapSpeed(),wheel:createWheelWalk(),
  performance:{now:()=>clock.now},console,
  ready:true,towerRide:null,boothReturn:null,driving:-1,bikeAction:'',carNearby:-1,currentShop:null,nearVisit:null,
  strafeMouse:false,pointer:null,lookGesture:createLookGesture(),x:0,z:0,y:0,yaw:0,pitch:0,dirty:false,
  walkFov:69,leavingPhoto:false,lensShift:0,finishChoice:{value:'photo'},
  cars:[{x:0,z:0,y:0,yaw:0,pitch:0,roll:0,speed:0,canFly:true,flightMode:'drive',flightBlend:0}],
  bike:{on:false,active(){return this.on},advance(...args){calls.bike.push(args);return false}},
  gymRope:{active:()=>false},
  pressed:(...codes)=>codes.some(code=>ctx.keys.has(code)),
  isFlying:car=>!!car?.canFly&&car.flightMode!=='drive',
  atLiftElevation:()=>false,liftMoving:()=>false,inCabin:()=>false,grid:p=>p,world:p=>p,
  inWilderness:()=>false,in2000s:()=>false,otherObstacle:()=>false,
  showCar(){},recordDiscovery(){},discoveryObserver:{recordDriving(){}},
  advanceCar(...args){calls.car.push(args)},bikePose(){},syncBike(){},projectView(){},
  setFilming(){},toggleFlightMode(){},useTowerLift(){},useBike(){},changeBoothSeat(){},toggleCar(){},openVisit(){},
  openPanel(){ctx.panel.open=true;ctx.releaseMovement()},
  step(dx,dz){calls.steps.push([dx,dz]);ctx.x+=dx;ctx.z+=dz;return false}
 };
 vm.createContext(ctx);
 vm.runInContext(inputSource+'\nglobalThis.input={releaseMovement};\nfunction motionFrame(dt,time=0,riding=false){'+motionSource+'}\nglobalThis.motionFrame=motionFrame;',ctx,{filename:'walk-input-integration.mjs'});
 const key=(code,type='keydown',detail={})=>(type==='keyup'?window:root).dispatch(type,{target:canvas,code,...detail});
 const release=()=>ctx.input.releaseMovement();
 function press(code,count=1){
  for(let i=0;i<count;i++){
   clock.now+=100;key(code);
   if(i<count-1)key(code,'keyup');
  }
 }
 function distance(dt=.05){
  const x=ctx.x,z=ctx.z;ctx.motionFrame(dt,clock.now);
  return Math.hypot(ctx.x-x,ctx.z-z);
 }
 function pointer(button,type='pointerdown',detail={}){return button.dispatch(type,detail)}
 return {ctx,root,window,document,canvas,get,moveButtons,flightButtons,calls,clock,key,release,press,distance,pointer};
}
const close=(actual,expected,message)=>assert(Math.abs(actual-expected)<1e-9,message+': '+actual+' versus '+expected);

// Real keyboard aliases produce exact normal, double and triple walking strides.
for(const code of ['ArrowUp','KeyW','ArrowDown','KeyS']){
 for(const count of [1,2,3,4]){
  const h=harness();h.press(code,count);
  close(h.distance(),2.9*.05*Math.min(count,3),code+' '+count+' taps walking stride');
  h.key(code,'keyup');close(h.distance(),0,code+' release stops movement');
  assert.equal(h.ctx.tapSpeeds.multiplier(code==='ArrowDown'||code==='KeyS'?'reverse':'forward'),1);
 }
}
{
 const h=harness();h.press('KeyW');
 for(let i=0;i<10;i++){h.clock.now+=25;h.key('KeyW','keydown',{repeat:true})}
 close(h.distance(),2.9*.05,'Operating system repeat does not boost a held key');
 h.key('ArrowUp');close(h.distance(),2.9*.05,'Overlapping forward aliases remain one hold');
 h.key('KeyW','keyup');close(h.distance(),2.9*.05,'Releasing one alias keeps the other held');
 h.key('ArrowUp','keyup');h.clock.now+=500;h.press('KeyW');
 close(h.distance(),2.9*.05,'A delayed repress starts a normal hold');
}
{
 const h=harness();h.press('KeyW',3);h.key('KeyW','keyup');h.press('KeyS');
 close(h.distance(),2.9*.05,'Reversing direction starts at normal pace');
 h.key('KeyS','keyup');h.press('KeyW');close(h.distance(),2.9*.05,'Reverse breaks the earlier forward sequence');
}
{
 const h=harness();h.press('KeyW',3);h.key('KeyD');
 close(h.distance(),2.9*.05*3,'Diagonal travel is normalized at the selected tier');
 assert(h.calls.steps.every(([dx,dz])=>Math.hypot(dx,dz)<=.070000001),'Boosted walking retains collision substeps');
}

// Pace controls select the fastest requested pace; they cannot multiply together.
{
 const h=harness();h.press('KeyW',2);h.key('ShiftLeft');
 close(h.distance(),2.9*.05*2,'Shift and double tap combine by maximum');
 h.canvas.dispatch('wheel',{deltaY:-300,deltaX:0,deltaMode:0});
 assert.equal(h.ctx.wheel.rate,3);
 close(h.distance(),2.9*.05*3,'Wheel, Shift and tap boosts remain capped at three times walking pace');
 h.key('KeyW','keyup');h.key('KeyW');close(h.distance(),2.9*.05*3,'Triple tap does not multiply the existing wheel pace');
}

// Form fields and modal UI never become movement or tap input.
for(const target of [new HTMLSelectElement(),new HTMLInputElement(),new HTMLTextAreaElement(),Object.assign(new Element(),{isContentEditable:true})]){
 const h=harness();
 for(let i=0;i<3;i++){h.clock.now+=50;h.key('ArrowUp','keydown',{target});h.key('ArrowUp','keyup',{target})}
 assert.equal(h.ctx.keys.size,0);assert.equal(h.ctx.tapSpeeds.multiplier('forward'),1);
 h.press('ArrowUp');close(h.distance(),2.9*.05,'Typing does not prime a movement boost');
}
for(const modifier of ['ctrlKey','metaKey','altKey']){
 const h=harness();h.key('KeyW','keydown',{[modifier]:true});assert.equal(h.ctx.keys.size,0);
}
{
 const h=harness();h.ctx.panel.open=true;h.press('KeyW',3);
 assert.equal(h.ctx.keys.size,0);assert.equal(h.ctx.tapSpeeds.multiplier('forward'),1);
 h.ctx.panel.open=false;h.press('KeyW');close(h.distance(),2.9*.05,'Menu input does not prime a speed sequence');
}

// Actual car and bike call sites receive the direction-specific speed tier.
for(const [code,action] of [['KeyW','forward'],['ArrowUp','forward'],['KeyS','reverse'],['ArrowDown','reverse']]){
 const h=harness();h.ctx.driving=0;h.press(code,3);h.ctx.motionFrame(.05);
 const controls=h.calls.car.at(-1)?.[1];assert(controls,'Driver input reaches car physics');
 assert.equal(controls[action],true);assert.equal(controls[action+'SpeedScale'],3);
 assert.equal(controls[(action==='forward'?'reverse':'forward')+'SpeedScale'],1);
 const bike=harness();bike.ctx.bike.on=true;bike.press(code,2);bike.ctx.motionFrame(.05);
 assert.equal(bike.calls.bike.at(-1)?.[1],action==='forward'?1:-1);
 assert.equal(bike.calls.bike.at(-1)?.at(-1),2,'Bike receives double-tap speed');
}
for(const [code,action] of [['KeyR','rise'],['PageUp','rise'],['KeyC','descend'],['PageDown','descend']]){
 const h=harness();h.ctx.driving=0;h.ctx.cars[0].flightMode='hover';h.press(code,3);h.ctx.motionFrame(.05);
 const controls=h.calls.car.at(-1)?.[1];assert.equal(controls[action],true);assert.equal(controls[action+'SpeedScale'],3);
 h.key(code,'keyup');h.ctx.motionFrame(.05);
 assert.equal(h.calls.car.at(-1)[1][action],false);assert.equal(h.calls.car.at(-1)[1][action+'SpeedScale'],1);
}
{
 const h=harness();h.press('PageUp',3);h.ctx.motionFrame(.05);
 assert(h.ctx.pitch>0,'Page Up still tilts the walking view');
 assert.equal(h.ctx.tapSpeeds.multiplier('rise'),1,'Walking view tilt does not start a flight boost');
 h.release();h.ctx.driving=0;h.ctx.cars[0].flightMode='hover';h.press('KeyW',2);h.press('KeyR',3);h.ctx.motionFrame(.05);
 const controls=h.calls.car.at(-1)[1];assert.equal(controls.forwardSpeedScale,2);assert.equal(controls.riseSpeedScale,3);
}

// Touch release, pointer cancellation and focus loss must not leave thrust held.
for(const [move,action] of [['forward','forward'],['back','reverse']]){
 const h=harness(),button=h.moveButtons.find(b=>b.dataset.move===move);
 for(let i=0;i<3;i++){
  h.clock.now+=90;h.pointer(button);
  if(i<2){h.pointer(button,'pointerup');h.pointer(button,'lostpointercapture')}
 }
 close(h.distance(),2.9*.05*3,'Touch '+move+' triple tap');
 h.pointer(button,'pointercancel');assert.equal(h.ctx.held.has(move),false);assert.equal(h.ctx.tapSpeeds.multiplier(action),1);
}
for(const [flight,action] of [['rise','rise'],['descend','descend']]){
 const h=harness();h.ctx.driving=0;h.ctx.cars[0].flightMode='hover';
 const button=h.flightButtons.find(b=>b.dataset.flight===flight);
 for(let i=0;i<3;i++){
  h.clock.now+=80;h.pointer(button);
  if(i<2){h.pointer(button,'pointerup');h.pointer(button,'lostpointercapture')}
 }
 h.ctx.motionFrame(.05);assert.equal(h.calls.car.at(-1)[1][action+'SpeedScale'],3);
 button.dispatch('blur');assert.equal(h.ctx.held.has(flight),false);assert.equal(h.ctx.tapSpeeds.multiplier(action),1);
}
{
 const h=harness(),button=h.moveButtons[0];h.press('KeyW');h.pointer(button);
 close(h.distance(),2.9*.05,'Simultaneous keyboard and touch share one forward hold');
 h.key('KeyW','keyup');close(h.distance(),2.9*.05,'Touch remains held after keyboard release');
 h.pointer(button,'lostpointercapture');close(h.distance(),0,'Lost touch capture releases movement');
}
for(const code of ['Enter','Space']){
 for(const action of ['forward','reverse','rise','descend']){
  const h=harness();h.ctx.driving=0;h.ctx.cars[0].flightMode='hover';
  const button=action==='forward'?h.moveButtons[0]:action==='reverse'?h.moveButtons[1]:h.flightButtons.find(b=>b.dataset.flight===action);
  for(let i=0;i<3;i++){
   h.clock.now+=80;button.dispatch('keydown',{code});
   h.root.dispatch('keydown',{target:button,code});
   button.dispatch('keydown',{code,repeat:true});
   if(i<2){button.dispatch('keyup',{code});h.window.dispatch('keyup',{target:button,code})}
  }
  h.ctx.motionFrame(.05);
  const controls=h.calls.car.at(-1)[1];
  assert.equal(controls[action],true);assert.equal(controls[action+'SpeedScale'],3,code+' on the '+action+' button');
  assert.equal(controls.brake,false,'Space on an input button must not also apply the vehicle brake');
  button.dispatch('blur');assert.equal(h.ctx.tapSpeeds.multiplier(action),1);
 }
}
{
 const h=harness();h.ctx.panel.open=true;h.pointer(h.moveButtons[0]);
 assert.equal(h.ctx.held.size,0,'Touch controls are inert behind a modal');
 h.ctx.panel.open=false;h.pointer(h.flightButtons[0]);
 assert.equal(h.ctx.held.size,0,'Height buttons are inert outside flight');
}

for(const lifecycle of ['blur','hidden']){
 const h=harness();h.press('KeyW',3);h.ctx.held.add('rise');
 if(lifecycle==='blur')h.window.dispatch('blur');else{h.document.hidden=true;h.document.dispatch('visibilitychange')}
 assert.equal(h.ctx.keys.size,0);assert.equal(h.ctx.held.size,0);
 assert.equal(h.ctx.tapSpeeds.multiplier('forward'),1);
 h.document.hidden=false;h.key('KeyW','keydown',{repeat:true});
 close(h.distance(),2.9*.05,lifecycle+' cannot restore an old boost through auto-repeat');
 h.key('KeyW','keyup');h.press('KeyW');close(h.distance(),2.9*.05,lifecycle+' clears the rapid-tap history');
}
console.log('PASS: actual keyboard and touch dispatch, walking/vehicle speed wiring, input guards and focus resets.');
