// Bounded integration check of real walking/input/frame functions and the
// standalone rope controller. No browser or broad world-route suite is run.
import assert from 'node:assert/strict';
import {readFile,writeFile} from 'node:fs/promises';
import vm from 'node:vm';
import {gymRopePlan,gymnasticsStops} from '../dist/gymnastics-plan.mjs';
import {twentyVideoCeiling} from '../dist/twenty-video-plan.mjs';
import {ranchCeiling} from '../dist/hayvenhurst-ranch-plan.mjs';
import {endHouseCeiling} from '../dist/hayvenhurst-end-house-plan.mjs';

const flowURL=new URL('./check-time-travel-flow.mjs',import.meta.url),flowSource=await readFile(flowURL,'utf8');
const boundary='const {ctx,get,calls,flow}=harness();';assert.equal(flowSource.split(boundary).length,2);
const foundation=flowSource.slice(0,flowSource.indexOf(boundary))
 .replace(/from\s*(['"])\.\.\/dist\//g,(_,q)=>'from '+q+new URL('../dist/',import.meta.url).href)
 .replaceAll('import.meta.url',JSON.stringify(flowURL.href));
const {harness,controller,source}=await import('data:text/javascript;base64,'+Buffer.from(foundation+'\nexport {harness,controller,source};').toString('base64'));
const {ctx:e,get,flow:f}=harness(),rope=gymRopePlan[0];
Object.assign(e,{twentyVideoCeiling,ranchCeiling,endHouseCeiling});
const checks=[];
const pass=name=>checks.push(name);
const close=(a,b,label)=>assert(Math.abs(a-b)<1e-8,label+': '+a+' versus '+b);
const place=()=>{[e.x,e.z]=e.world(rope.stance);e.eyeY=e.y=rope.baseHeight;e.yaw=0;e.pitch=.18};
e.moveLabels=vm.runInContext('('+source.match(/^const moveLabels=([^\n]+);$/m)[1]+')',e);
// The outside arrival now runs the normal label branch after leaving a rope.
// Include that branch's real shop lookup in this focused controller harness.
vm.runInContext(controller('nearbyBrowseShop'),e);
e.updateLabels=()=>f.actualUpdateLabels();
place();f.updateGymRopeControls(...rope.stance);
assert.equal(get('gym-rope-controls').hidden,true);assert.equal(f.useGymRope(),false);pass('fallback cannot start a climb');
e.ready=true;f.actualUpdateLabels();assert.equal(get('gym-rope-controls').hidden,false);
assert.match(get('level').textContent,/GYMNASIUM/);pass('nearby prompt and location');

const rootKeys=source.match(/^root\.addEventListener\('keydown',e=>\{[\s\S]+?^\}\);/m)?.[0];
const keyup=source.match(/^window\.addEventListener\('keyup',[^\n]+/m)?.[0];
const wheel=source.match(/^canvas\.addEventListener\('wheel',event=>\{[\s\S]+?^\},\{passive:false\}\);/m)?.[0];
assert(rootKeys&&keyup&&wheel,'Use the actual DOM input bindings');
e.movementKeys=['KeyW','KeyA','KeyS','KeyD','ArrowUp','ArrowDown','ArrowLeft','ArrowRight','PageUp','PageDown','ShiftLeft','ShiftRight'];
e.walkingKeys=['KeyW','KeyA','KeyS','KeyD','ArrowUp','ArrowDown'];
e.HTMLSelectElement=e.HTMLInputElement=e.HTMLTextAreaElement=class{};
const windowEvents=new Map();e.window.addEventListener=(name,fn)=>windowEvents.set(name,fn);
let wheelRolls=0,wheelSteps=0,tributeActions=0;
e.wheel={rate:1,clear(){},roll(){wheelRolls++},advance(){wheelSteps++;return 0}};
e.activateNearbyTribute=()=>tributeActions++;
vm.runInContext(rootKeys+'\n'+keyup+'\n'+wheel+'\n'+controller('bindHoldButton'),e);
const key=(code,repeat=false)=>e.root.dispatchEvent({type:'keydown',code,repeat,target:{closest:()=>null},preventDefault(){}});
const up=code=>windowEvents.get('keyup')({code});
get('tribute-action').hidden=false;key('Space');
assert(e.gymRope.active());assert.equal(tributeActions,0,'Rope action precedes unrelated Space actions');
key('Space',true);assert.equal(e.gymRopePose.lowering,false,'Key repeat cannot trigger lowering');
assert.equal(get('walk-pace').textContent,'Rope climb');pass('actual Space handler and repeat guard');
assert.match(e.touchControls.find(n=>n.dataset.move==='forward').title,/Release to hold your height/);
assert.doesNotMatch(e.touchControls.find(n=>n.dataset.move==='back').title,/twice|3×/,'Rope tooltips must not promise walking tap-speed boosts');

// Run the real frame branch, with rendering/audio adapters only. An attached
// visitor must never fall through into walking, wheel stepping or car physics.
e.requestAnimationFrame=()=>{};e.prevTime=0;e.lastArcadeFrame=-1;e.cinemaSlideshow=null;
e.damageRevision=e.worldDamage.revision;e.pendingDamageShadow=false;e.nextDamageShadow=0;
e.model.windowBooth={advance:()=>false};e.model.setFreewayVisible=()=>{};
e.graphicsSettings.profile=()=>({animateArcadeScreens:false});
e.motors.advance=()=>false;e.updateProgress=()=>{};e.updateTributePrompt=()=>{};
e.applyLighting=()=>{};e.renderer.render=()=>{};e.sound.update=()=>{};
e.gaze=new e.T.Vector3();
e.first=false;e.pointer=null;
vm.runInContext(controller('tick'),e);
let now=1000;const frame=()=>{now+=50;e.tick(now)};
key('KeyW');key('KeyA');key('ShiftLeft');key('KeyB');
const anchored=[e.x,e.z];
for(let i=0;i<20;i++)frame();
assert(e.y>rope.baseHeight);assert.deepEqual([e.x,e.z],anchored,'Walking/turning inputs cannot leave the rope stance');
assert.equal(wheelSteps,0,'Rope frames cannot consume walking wheel steps');
assert.equal(f.step(.2,.2),false);assert.deepEqual([e.x,e.z],anchored);
e.canvas.dispatchEvent({type:'wheel',deltaY:100,deltaX:0,deltaMode:0,preventDefault(){}});
assert.equal(wheelRolls,0,'Wheel input is ignored while attached');pass('frame excludes walking, jump and wheel motion');
up('KeyA');up('ShiftLeft');up('KeyB');
for(let i=0;i<120;i++)frame();
close(e.y,rope.baseHeight+rope.maxHeight,'The rope caps floor height below its anchor');
up('KeyW');const hold=e.y;for(let i=0;i<6;i++)frame();close(e.y,hold,'Release holds height');
for(const era of ['brick','photo','modern']){
 e.timeTravel={...e.timeTravel,era};e.finishChoice.value=era;
 assert.equal(f.isOutside(...rope.stance),false);assert.equal(f.lightingArea(...rope.stance),'interior');
}
e.timeTravel={...e.timeTravel,era:'photo'};e.finishChoice.value='photo';pass('height cap, hold and all-era interior lighting');
key('KeyS');frame();up('KeyS');assert(e.y<hold,'S descends normally');
key('Space');assert.equal(get('gym-rope-action').disabled,true);key('KeyW');
for(let i=0;i<120&&e.gymRope.active();i++)frame();
assert.equal(e.gymRope.active(),false);close(e.y,rope.baseHeight,'Controlled lowering ends on the mat');
close(f.walkHeight(...rope.stance),rope.baseHeight,'The ordinary walking controller supports the released mat height');
assert.equal(f.otherObstacle(...rope.stance,e.y),false,'The released stance is clear of world and vehicle collision');
assert.equal(e.keys.size,0);assert.equal(get('walk-pace').textContent,'On foot');
assert.equal(e.root.classList.contains('climbing'),false);pass('controlled lowering overrides climb and restores the mat');
assert.match(e.touchControls.find(n=>n.dataset.move==='forward').title,/twice or three times/,'Normal movement tooltip returns after lowering');

const pad={setPointerCapture(){}};e.bindHoldButton(pad,'forward');
key('Space');pad.onpointerdown({pointerId:8,preventDefault(){}});frame();
assert(e.y>rope.baseHeight);pad.onpointerup({pointerId:8});
const touchHeight=e.y;frame();close(e.y,touchHeight,'Touch release holds height');pass('actual touch binding');

const target=gymnasticsStops.find(p=>p.id==='gymnastics-building');
assert(f.go(target,false));assert.equal(e.gymRope.active(),false);
const arrival=e.world(target.p);close(e.x,arrival[0],'Travel x');close(e.z,arrival[1],'Travel z');
frame();close(e.x,arrival[0],'Next frame cannot snap back to the rope');close(e.z,arrival[1],'Next frame keeps destination');pass('travel cancellation order');
e.canvas.dispatchEvent({type:'wheel',deltaY:100,deltaX:0,deltaMode:0,preventDefault(){}});assert.equal(wheelRolls,1,'Ordinary wheel input resumes after dismounting');
place();key('Space');key('KeyW');for(let i=0;i<15;i++)frame();up('KeyW');
assert(f.changeFinish('brick',false));assert.equal(e.gymRope.active(),false);close(e.y,rope.baseHeight,'Era change safely releases onto the mat');
frame();close(e.y,rope.baseHeight,'Era change remains on the supported mat');pass('era cancellation order');
place();key('Space');key('KeyW');for(let i=0;i<6;i++)frame();up('KeyW');
f.driveMode(0);assert.equal(e.gymRope.active(),false);assert.equal(e.gymRopePose,null);
assert.equal(e.driving,0);const driver=e.cars[0];[e.x,e.z]=e.world([driver.x,driver.z]);e.eyeY=e.y=driver.y;
const driverPose=[e.x,e.z,e.y],labels=e.updateLabels;
e.updateLabels=()=>f.updateCarPrompt(...e.grid([e.x,e.z]));frame();e.updateLabels=labels;
assert.deepEqual([e.x,e.z,e.y],driverPose,'Next vehicle frame cannot snap back to the rope');
pass('vehicle cancellation order');f.driveMode(-1);
e.timeTravel={...e.timeTravel,era:'wilderness'};place();f.updateGymRopeControls(...rope.stance);
assert.equal(get('gym-rope-controls').hidden,true);assert.equal(f.useGymRope(),false);pass('1880s unavailable');

if(process.argv[2]){
 e.timeTravel={...e.timeTravel,era:'photo'};e.finishChoice.value='photo';place();f.actualUpdateLabels();
 const fields=['gym-rope-controls','gym-rope-status','gym-rope-action','gym-rope-hint','car-controls','drive-hint','walk-pace'];
 const capture=id=>({id,classes:e.gymRope.active()?['climbing']:[],moves:Object.fromEntries(e.touchControls.map(n=>[n.dataset.move,{hidden:n.hidden,label:n.getAttribute('aria-label')}])),nodes:Object.fromEntries(fields.map(name=>{
  const n=get(name);return [name,{...(n.textContent?{textContent:n.textContent}:{}),hidden:n.hidden,disabled:n.disabled}];
 }))});
 const fixtures=[capture('rope-near')];key('Space');key('KeyW');for(let i=0;i<40;i++)frame();up('KeyW');fixtures.push(capture('rope-climbing'));
 key('Space');fixtures.push(capture('rope-lowering'));
 await writeFile(process.argv[2],JSON.stringify(fixtures,null,2)+'\n');
}
console.log(JSON.stringify({status:'PASS',checks:checks.length,details:checks,ropes:gymRopePlan.length,actualFrameAndInputHandlers:true,interiorEras:3,supportedMatHeight:rope.baseHeight}));
