// Dispatch production pointer, hold-button and cleanup bindings. Real Three
// camera projection verifies gesture direction; no browser/GPU is simulated.
import assert from 'node:assert/strict';
import {readFile,writeFile} from 'node:fs/promises';
import {createHash} from 'node:crypto';
import vm from 'node:vm';
import {createTouchLookSettings,touchLookStorageKey} from '../dist/touch-look-settings.mjs';
import {installGameplayTouchGuards,heldGameplaySelector} from '../dist/touch-controls.mjs';

const flowURL=new URL('./check-time-travel-flow.mjs',import.meta.url);
const flowSource=await readFile(flowURL,'utf8'),boundary='// Exercise the actual URL/embedded-start bootstrap';
assert.equal(flowSource.split(boundary).length,2);
const foundation=flowSource.slice(0,flowSource.indexOf(boundary))
 .replace(/from\s*(['"])\.\.\/dist\//g,(_,q)=>'from '+q+new URL('../dist/',import.meta.url).href)
 .replaceAll('import.meta.url',JSON.stringify(flowURL.href));
const {harness,controller,source}=await import('data:text/javascript;base64,'+Buffer.from(foundation+'\nexport {harness,controller,source};').toString('base64'));
const settingBinding=source.match(/^const touchLookSettings=[^\n]+/m)?.[0];
const guardBinding=source.match(/^installGameplayTouchGuards\(root\);/m)?.[0];
const holdBindings=source.match(/^root\.querySelectorAll\('\[data-(?:move|flight)\]'\)\.forEach[^\n]+/gm);
const cameraBinding=source.match(/\}else\{(camera\.position\.set\(x,eyeY\+[^\n]+)\}/)?.[1];
const rootKeys=source.match(/^root\.addEventListener\('keydown',e=>\{[\s\S]+?^\}\);/m)?.[0];
const keyup=source.match(/^window\.addEventListener\('keyup',[^\n]+/m)?.[0];
const movementKeys=source.match(/^const movementKeys=([^\n]+);$/m)?.[1];
const first=source.indexOf(' if(!panel.open&&driving>=0){'),last=source.indexOf(' if(!inWilderness()&&!in2000s()&&scanStart!==null){',first);
assert(settingBinding&&guardBinding&&holdBindings?.length===2&&cameraBinding&&rootKeys&&keyup&&movementKeys&&first>=0&&last>first,'All exercised bindings are extracted from current production');
const checks=[],pass=name=>checks.push(name),close=(a,b,message)=>assert(Math.abs(a-b)<1e-9,message+': '+a+' versus '+b);
class FormField{}
function setup(savedMode='camera'){
 const h=harness(),e=h.ctx,saved=new Map(savedMode?[[touchLookStorageKey,savedMode]]:[]);
 const storage={getItem:key=>saved.get(key)??null,setItem:(key,value)=>saved.set(key,value)};
 e.ready=true;e.wheel.advance=()=>0;e.discoveryObserver={recordDriving(){}};
 e.moveLabels=vm.runInContext('('+source.match(/^const moveLabels=([^\n]+);$/m)[1]+')',e);
 e.movementKeys=vm.runInContext('('+movementKeys+')',e);
 e.HTMLSelectElement=e.HTMLInputElement=e.HTMLTextAreaElement=FormField;
 const flightButtons=['rise','descend'].map(action=>{const b=h.get('test-'+action);b.dataset.flight=action;return b});
 const originalQuery=e.root.querySelectorAll;
 const guardNodes=[e.canvas,...e.touchControls,...flightButtons,...['canyon-left','canyon-right','pinball-left','pinball-right','photo-hold'].map(h.get)];
 e.root.querySelectorAll=selector=>selector==='[data-move]'?e.touchControls:selector==='[data-flight]'?flightButtons:selector===heldGameplaySelector?guardNodes:originalQuery(selector);
 e.createTouchLookSettings=options=>createTouchLookSettings({...options,storage});
 e.installGameplayTouchGuards=installGameplayTouchGuards;
 vm.runInContext(settingBinding.replace('const touchLookSettings=','globalThis.touchLookSettings=')+'\n'+guardBinding+'\n'+controller('bindHoldButton')+'\n'+holdBindings.join('\n')+'\n'+rootKeys+'\n'+keyup+'\nfunction motionFrame(dt,riding=false){'+source.slice(first,last)+'}\nfunction poseCamera(){'+cameraBinding+'}',e);
 [e.x,e.z]=e.world([500,1100]);e.y=e.eyeY=0;e.yaw=e.pitch=0;
 const dispatch=(node,type,detail={})=>{
  const event={type,target:node,pointerId:22,pointerType:'touch',clientX:100,clientY:100,button:0,buttons:1,isPrimary:false,cancelable:true,defaultPrevented:false,preventDefault(){this.defaultPrevented=true},...detail};
  node.dispatchEvent(event);return event;
 };
 const pad=action=>e.touchControls.find(b=>b.dataset.move===action);
 const pointer=(type,detail={})=>dispatch(e.canvas,type,detail);
 const hold=(action,id,type='pointerdown')=>dispatch(pad(action),type,{pointerId:id});
 const key=(code,type='keydown',detail={})=>dispatch(type==='keyup'?e.window:e.root,type,{code,target:e.canvas,repeat:false,...detail});
 const project=()=>{e.poseCamera();e.camera.updateMatrixWorld(true)};
 const frame=()=>e.motionFrame(.05);
 return {...h,saved,dispatch,pad,pointer,hold,key,project,frame,flightButtons};
}

{
 for(const stored of [null,'unknown']){
  const h=setup(stored);assert.equal(h.ctx.touchLookSettings.mode(),'camera','New or invalid stored preference uses the production Camera look default');
  assert.equal(h.get('touch-look-mode').value,'camera');
 }
 const h=setup('drag');assert.equal(h.ctx.touchLookSettings.mode(),'drag','A saved Drag scene preference wins over the default');
 pass('production Camera look default, invalid preference fallback and saved Drag scene priority');
}
{
 const h=setup(),e=h.ctx;
 h.hold('forward',11);assert(e.held.has('forward'));assert(h.pad('forward').hasPointerCapture(11));
 h.pointer('pointerdown');assert.equal(e.pointer,22);assert(e.canvas.hasPointerCapture(22));
 const before=[e.x,e.z];h.pointer('pointermove',{clientX:120,clientY:90});h.frame();
 assert(Math.hypot(e.x-before[0],e.z-before[1])>.1,'Actual walking branch advances on real supported road while second touch looks');
 close(e.yaw,.084,'Production horizontal sensitivity');close(e.pitch,.036,'Production vertical sensitivity');
 h.pointer('pointerup',{clientX:120,clientY:90});assert.equal(e.pointer,null);assert(e.held.has('forward'),'Look release must retain movement finger');
 h.pointer('pointerdown',{pointerId:23,clientX:700});h.hold('forward',11,'pointerup');assert.equal(e.held.size,0);assert.equal(e.pointer,23,'Movement release must retain look finger');
 h.pointer('pointermove',{pointerId:23,clientX:710});close(e.yaw,.126,'Fresh look begins at its own pointerdown coordinate');
 h.pointer('pointerup',{pointerId:23,clientX:710});pass('simultaneous movement and secondary touch look, independent release, fresh origin');
}
{
 const h=setup(),e=h.ctx;h.hold('forward',11);h.hold('forward',12);h.hold('left',13);h.pointer('pointerdown');
 h.hold('forward',11,'pointercancel');assert(e.held.has('forward'),'Another same-action finger still owns the hold');
 h.hold('forward',12,'lostpointercapture');assert(!e.held.has('forward'));assert(e.held.has('left'));
 const pose=[e.yaw,e.pitch];h.pointer('pointermove',{pointerId:99,clientX:200});assert.deepEqual([e.yaw,e.pitch],pose);
 for(const type of ['pointercancel','lostpointercapture','pointerup']){h.pointer(type,{pointerId:99});assert.equal(e.pointer,22,'Nonowner '+type+' cannot end look')}
 h.pointer('pointerdown',{pointerId:99,clientX:900});assert.equal(e.pointer,22);
 h.pointer('pointercancel');assert.equal(e.pointer,null);assert(e.held.has('left'),'Own look cancellation leaves another control held');
 h.hold('left',13,'pointerup');pass('same-action multi-touch ownership and nonowner cancellation isolation');
}
for(const cleanup of ['blur','visibility','dialog','recovery']){
 const h=setup(),e=h.ctx;h.hold('forward',11);h.pointer('pointerdown');h.key('KeyW');
 if(cleanup==='blur')h.dispatch(e.window,'blur');
 if(cleanup==='visibility'){e.document.hidden=true;h.dispatch(e.document,'visibilitychange')}
 if(cleanup==='dialog')h.flow.openPanel('graphics');
 if(cleanup==='recovery'){let pauses=0;e.graphicsViewport={pause(){pauses++}};h.flow.pauseGraphics();assert.equal(pauses,1);assert.equal(e.ready,false)}
 assert.equal(e.held.size,0);assert.equal(e.keys.size,0);assert.equal(e.buttonHolds.size,0);assert.equal(e.pointer,null);assert.equal(e.lookGesture.pointerId,null);
 const pose=[e.yaw,e.pitch];h.pointer('pointermove',{clientX:200,clientY:150});assert.deepEqual([e.yaw,e.pitch],pose,'A stale pointer cannot rotate after '+cleanup);
 if(cleanup==='dialog'||cleanup==='recovery'){
  h.hold('forward',33);h.pointer('pointerdown',{pointerId:44});assert.equal(e.held.size,0);assert.equal(e.pointer,null,'Unavailable/modal scene rejects new touch');
 }
 e.document.hidden=false;e.panel.open=false;e.ready=true;h.hold('forward',51);h.pointer('pointerdown',{pointerId:52});
 assert(e.held.has('forward'));assert.equal(e.pointer,52);pass('production '+cleanup+' cleanup and clean new input');
}
for(const code of ['KeyW','ArrowUp','ArrowRight','Space','KeyE','KeyF','KeyR']){
 const h=setup(),e=h.ctx;
 if(code==='Space'||code==='KeyE')e.carNearby=0;
 if(code==='KeyF')e.driving=e.cars.findIndex(car=>car.profile==='Ferris Ferrari');
 if(code==='KeyR'){
  e.driving=e.cars.findIndex(car=>car.profile==='Airwolf');
  Object.assign(e.cars[e.driving],{flightMode:'hover',flightBlend:1,y:30,hoverTarget:30});
 }
 h.flow.pauseGraphics();e.usingStillViews=false;
 const before={driving:e.driving,pose:[e.x,e.y,e.z,e.yaw,e.pitch],cars:JSON.stringify(e.cars)};
 h.key(code);h.key(code,'keydown',{repeat:true});
 assert.equal(e.keys.size,0,code+' cannot queue movement during a graphics pause');
 assert.equal(e.held.size,0);assert.equal(e.buttonHolds.size,0);
 assert.equal(e.driving,before.driving,code+' cannot enter or leave a vehicle during a graphics pause');
 assert.deepEqual([e.x,e.y,e.z,e.yaw,e.pitch],before.pose);assert.equal(JSON.stringify(e.cars),before.cars,code+' cannot trigger a vehicle action during a graphics pause');
 pass('paused production '+code+' input does not queue movement or change game state');
}
{
 const h=setup(),e=h.ctx;e.ready=false;e.usingStillViews=true;
 const before=h.calls.renderMap;h.key('KeyM');assert.equal(e.panel.open,true);assert(h.calls.renderMap>before,'Still-view M retains the actual Directory action');
 assert.equal(e.keys.size,0);pass('still-view Directory shortcut remains available');
}

// Project one fixed point ahead of the actual camera. This distinguishes gaze
// direction from the opposite visual movement of the scene in both axes.
for(const mode of ['camera','drag'])for(const pose of [[0,0],[1.2,.2],[-2.4,-.4]])for(const [name,dx,dy] of [['right',20,0],['left',-20,0],['up',0,-20],['down',0,20]]){
 const h=setup(mode),e=h.ctx;assert.equal(e.touchLookSettings.mode(),mode);assert.equal(h.get('touch-look-mode').value,mode);
 [e.yaw,e.pitch]=pose;h.project();
 const fixed=new e.T.Vector3(0,0,-40).applyQuaternion(e.camera.quaternion).add(e.camera.position);
 h.pointer('pointerdown');h.pointer('pointermove',{clientX:100+dx,clientY:100+dy});h.project();
 const screen=fixed.project(e.camera),factor=mode==='drag'?-1:1;
 if(dx)assert.equal(Math.sign(screen.x),-Math.sign(dx)*factor,mode+' '+name+' scenery projection');
 if(dy)assert.equal(Math.sign(screen.y),Math.sign(dy)*factor,mode+' '+name+' scenery projection');
 close(e.yaw,pose[0]+dx*.0042*factor,mode+' stored horizontal direction');close(e.pitch,pose[1]-dy*.0036*factor,mode+' stored vertical direction');
 pass(mode+' '+name+' real camera at yaw '+pose[0]);
}
{
 const h=setup(),e=h.ctx,select=h.get('touch-look-mode');
 select.value='drag';h.dispatch(select,'change');assert.equal(e.touchLookSettings.mode(),'drag');assert.equal(h.saved.get(touchLookStorageKey),'drag');
 const reloaded=setup(h.saved.get(touchLookStorageKey));assert.equal(reloaded.ctx.touchLookSettings.invertTouch(),true);
 for(const type of ['mouse','pen']){
  h.pointer('pointerdown',{pointerId:31,pointerType:type});h.pointer('pointermove',{pointerId:31,pointerType:type,clientX:120,clientY:80});h.pointer('pointerup',{pointerId:31,pointerType:type,clientX:120,clientY:80});
 }
 close(e.yaw,.168,'Saved Drag scene cannot invert mouse/pen horizontal input');close(e.pitch,.144,'Saved Drag scene cannot invert mouse/pen vertical input');
 h.pointer('pointerdown',{pointerId:32,pointerType:'mouse'});h.pointer('pointermove',{pointerId:32,pointerType:'mouse',buttons:0,clientX:150});close(e.yaw,.168,'Unpressed mouse does not rotate');h.pointer('pointerup',{pointerId:32,pointerType:'mouse',clientX:150});
 pass('native saved preference, reload, both-axis scope and unchanged mouse/pen');
}
{
 const h=setup('drag'),e=h.ctx;h.key('ArrowRight');h.frame();close(e.yaw,.05*1.55,'Keyboard turns unchanged by touch setting');h.key('ArrowRight','keyup');
 const beforeYaw=e.yaw;h.dispatch(e.canvas,'mousedown',{pointerType:'mouse',button:2});h.key('ArrowRight');const before=[e.x,e.z];h.frame();close(e.yaw,beforeYaw,'Right-mouse arrow strafe keeps heading');assert(Math.hypot(e.x-before[0],e.z-before[1])>.1);h.dispatch(e.window,'mouseup',{button:2});assert.equal(e.strafeMouse,false);
 h.flow.releaseMovement();
 for(const code of ['Enter','Space']){h.dispatch(h.pad('forward'),'keydown',{code,repeat:false});assert(e.held.has('forward'));h.dispatch(h.pad('forward'),'keyup',{code});assert(!e.held.has('forward'))}
 pass('unchanged keyboard turning, secondary-mouse strafe and native hold-button Enter/Space');
}
for(const mode of ['camera','drag']){
 const h=setup(mode),e=h.ctx;e.driving=e.cars.findIndex(c=>c.camera?.type==='ladder');assert(e.driving>=0);const car=e.cars[e.driving];
 const vehicleHeading=car.yaw;e.ladderLookYaw=0;e.ladderLookPitch=-.36;h.flow.positionCarCamera(car);e.camera.updateMatrixWorld(true);const fixed=new e.T.Vector3(0,0,-40).applyQuaternion(e.camera.quaternion).add(e.camera.position);
 h.pointer('pointerdown');h.pointer('pointermove',{clientX:120,clientY:80});const factor=mode==='drag'?-1:1;
 close(e.ladderLookYaw,.084*factor,'Ladder yaw '+mode);close(e.ladderLookPitch,-.36+.072*factor,'Ladder pitch '+mode);assert.equal(car.yaw,vehicleHeading);
 h.flow.positionCarCamera(car);e.camera.updateMatrixWorld(true);const projected=fixed.project(e.camera);assert.equal(Math.sign(projected.x),-factor);assert.equal(Math.sign(projected.y),-factor);
 h.pointer('pointerup',{clientX:120,clientY:80});h.pointer('pointerdown',{pointerType:'mouse',pointerId:33});h.pointer('pointermove',{pointerType:'mouse',pointerId:33,clientX:110,clientY:90});close(e.ladderLookYaw,.084*factor+.042,'Ladder mouse remains original');
 pass(mode+' ladder camera projection and unchanged vehicle/mouse controls');
}
{
 const h=setup(),e=h.ctx;e.driving=0;const pose=[e.yaw,e.pitch,e.ladderLookYaw,e.ladderLookPitch];h.pointer('pointerdown');h.pointer('pointermove',{clientX:140,clientY:140});assert.deepEqual([e.yaw,e.pitch,e.ladderLookYaw,e.ladderLookPitch],pose,'Ordinary chase view retains its driving control');
 h.flow.releaseMovement();e.driving=-1;Object.assign(e.bike.s,{mode:'riding'});h.pointer('pointerdown');h.pointer('pointermove',{clientX:140,clientY:140});assert.deepEqual([e.yaw,e.pitch,e.ladderLookYaw,e.ladderLookPitch],pose,'Bike view retains steering behavior');pass('ordinary car and bicycle camera behavior unchanged');
}
{
 const h=setup(),e=h.ctx;for(const node of [e.canvas,h.pad('forward'),h.flightButtons[0],h.get('photo-hold')])for(const type of ['contextmenu','selectstart','touchstart'])assert(h.dispatch(node,type).defaultPrevented,'Scoped '+type+' prevented');
 for(const id of ['tribute-story','touch-look-mode','car-action'])for(const type of ['contextmenu','selectstart','touchstart'])assert(!h.dispatch(h.get(id),type).defaultPrevented,'Reader/form/action '+type+' remains native');
 h.pointer('pointerdown');h.pointer('pointerup',{clientX:130});assert.equal(e.pointer,null,'Pointerup clears owner even when no pointermove was delivered');
 pass('production long-press guard installation and reader/form/action isolation');
}
const paths=['walk.mjs','index.html','touch-controls.mjs','touch-look-settings.mjs','mobile-controls.css'];
const sourceHashes=Object.fromEntries(await Promise.all(paths.map(async name=>[name,createHash('sha256').update(await readFile(new URL('../dist/'+name,import.meta.url))).digest('hex')])));
const result={release:138,status:'PASS',checks:checks.length,scope:'Actual production pointer/hold/preference/cleanup bindings, motion branch and camera pose with real Three camera. DOM adapters only; does not emulate native Safari callout UI or WebGL performance.',details:checks,sourceHashes};
if(process.argv[2])await writeFile(process.argv[2],JSON.stringify(result,null,2)+'\n');console.log(JSON.stringify(result));
