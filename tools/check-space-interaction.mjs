// Release 129: dispatch the production Space/B bindings and run the production
// vehicle/bicycle frame branches. DOM adapters record only contextual actions.
import assert from 'node:assert/strict';
import {readFile,writeFile} from 'node:fs/promises';
import {createHash} from 'node:crypto';
import vm from 'node:vm';
import {createTributeReader} from '../dist/tribute-reader.mjs';

const flowURL=new URL('./check-time-travel-flow.mjs',import.meta.url),flowSource=await readFile(flowURL,'utf8');
const boundary='// Exercise the actual URL/embedded-start bootstrap';
assert.equal(flowSource.split(boundary).length,2);
const foundation=flowSource.slice(0,flowSource.indexOf(boundary))
 .replace(/from\s*(['"])\.\.\/dist\//g,(_,q)=>'from '+q+new URL('../dist/',import.meta.url).href)
 .replaceAll('import.meta.url',JSON.stringify(flowURL.href));
const {harness,controller,source}=await import('data:text/javascript;base64,'+Buffer.from(foundation+'\nexport {harness,controller,source};').toString('base64'));
const rootKeys=source.match(/^root\.addEventListener\('keydown',e=>\{[\s\S]+?^\}\);/m)?.[0];
const keyup=source.match(/^window\.addEventListener\('keyup',[^\n]+/m)?.[0];
const movementKeys=source.match(/^const movementKeys=([^\n]+);$/m)?.[1];
const first=source.indexOf(' if(!panel.open&&driving>=0){'),last=source.indexOf(' if(!inWilderness()&&!in2000s()&&scanStart!==null){',first);
assert(rootKeys&&keyup&&movementKeys&&first>=0&&last>first,'Exercise actual production bindings and frame branches');
const motion=source.slice(first,last),checks=[];
const pass=name=>checks.push(name);
class FormField{}
function setup(){
 const h=harness(),e=h.ctx,events=new Map(),actionCalls=[];
 e.ready=true;e.wheel.advance=()=>0;e.discoveryObserver={recordDriving(){}};
 e.moveLabels=vm.runInContext('('+source.match(/^const moveLabels=([^\n]+);$/m)[1]+')',e);
 e.movementKeys=vm.runInContext('('+movementKeys+')',e);
 e.HTMLSelectElement=e.HTMLInputElement=e.HTMLTextAreaElement=FormField;
 e.window.addEventListener=(name,fn)=>events.set(name,fn);
 e.activateNearbyTribute=()=>actionCalls.push('tribute');
 for(const id of ['tribute-action','tower-controls','booth-seat'])h.get(id).hidden=true;
 vm.runInContext(rootKeys+'\n'+keyup+'\n'+controller('bindHoldButton')+'\nfunction motionFrame(dt){'+motion+'}',e);
 const key=(code,detail={})=>{
  const event={type:'keydown',code,repeat:false,target:{closest:()=>null},defaultPrevented:false,
   preventDefault(){this.defaultPrevented=true},...detail};
  e.root.dispatchEvent(event);return event;
 };
 const up=code=>events.get('keyup')({code});
 const frame=(count=1)=>{for(let i=0;i<count;i++)e.motionFrame(.05)};
 function car(profile=e.cars[0].profile){
  const slot=e.cars.findIndex(c=>c.profile===profile),home=e.fleetHomes[slot],car=e.cars[slot];
  Object.assign(car,e.createDriveState({...home,p:[500,1100],y:0,yaw:Math.PI/2}));
  // A driver is excluded from its own vehicle collision during a real exit.
  const exit=e.carExitPoint(car,false,()=>false);assert(exit,'Clear supported test approach');
  [e.x,e.z]=e.world(exit.p);e.eyeY=e.y=exit.height;h.flow.updateCarPrompt(...exit.p);
  assert.equal(e.carNearby,slot);return {slot,car};
 }
 const controls=[],advance=e.advanceCar;
 e.advanceCar=(car,input,...rest)=>{controls.push({...input});return advance(car,input,...rest)};
 return {...h,key,up,frame,car,controls,actionCalls};
}

// One physical press enters once; a new press after release leaves the car.
{
 const h=setup(),e=h.ctx,{slot,car}=h.car();
 assert.match(h.get('car-action').textContent,/ · Space$/);
 assert(h.key('Space').defaultPrevented);assert.equal(e.driving,slot);
 for(let i=0;i<8;i++)h.key('Space',{repeat:true});
 assert.equal(e.driving,slot,'Holding Space cannot immediately exit a newly entered car');
 assert.equal(e.keys.has('Space'),false);
 h.up('Space');h.key('Space');assert.equal(e.driving,-1);
 for(let i=0;i<4;i++)h.key('Space',{repeat:true});
 assert.equal(e.driving,-1,'Holding Space after exit cannot reenter');
 h.up('Space');h.flow.updateCarPrompt(...e.grid([e.x,e.z]));h.key('KeyE');
 assert.equal(e.driving,slot,'The former E shortcut remains compatible');
 assert.equal(car.speed,0);pass('Space entry, exit, repeat guard and E compatibility');
}

// Space never brakes a moving vehicle. B reaches the existing brake input.
{
 const h=setup(),e=h.ctx,{slot,car}=h.car();h.key('Space');h.up('Space');car.speed=4;
 h.key('Space');h.frame();assert.equal(e.driving,slot,'Cannot exit a moving car');
 assert.equal(h.controls.at(-1).brake,false);assert.equal(e.keys.has('Space'),false);
 h.up('Space');h.key('KeyB');h.frame();assert.equal(h.controls.at(-1).brake,true);
 h.up('KeyB');h.frame();assert.equal(h.controls.at(-1).brake,false);
 car.speed=0;car.airborne=true;h.key('Space');assert.equal(e.driving,slot,'Cannot exit an airborne car');
 car.airborne=false;const obstruction=e.otherObstacle;e.otherObstacle=()=>true;
 h.up('Space');h.key('Space');assert.equal(e.driving,slot,'Cannot exit through an obstruction');
 e.otherObstacle=obstruction;pass('Space separated from braking and retained moving/airborne/blocked exits');
}

// Down/S still use the real latched full brake and fresh-press reverse rule.
for(const code of ['ArrowDown','KeyS']){
 const h=setup(),e=h.ctx,{car}=h.car();h.key('Space');h.up('Space');car.speed=4;
 h.key(code);h.frame(30);assert.equal(car.speed,0);assert(car.reverseBrake);
 const stop=[car.x,car.z];h.frame(8);assert.deepEqual([car.x,car.z],stop,'Held backward control holds the stop');
 h.up(code);assert.equal(car.reverseBrake,false);
 h.key(code);h.frame(5);assert(car.speed<0,'Release and fresh backward press reverses');
 h.up(code);h.key('KeyB');h.frame(20);assert.equal(car.speed,0,'B brakes reverse movement');
 pass(code+' brakes, holds, releases and reverses through real frames');
}

// Aircraft keep directional S/Down flight input and have an explicit B brake.
for(const profile of ['Airwolf','DeLorean']){
 const h=setup(),e=h.ctx,{slot,car}=h.car(profile);h.key('Space');h.up('Space');
 Object.assign(car,{flightMode:'hover',y:50,hoverTarget:50,flightBlend:1,speed:2});
 h.key('Space');assert.equal(e.driving,slot,'Land before leaving '+profile);h.frame();
 assert.equal(h.controls.at(-1).brake,false);
 h.up('Space');h.key('KeyB');h.frame();assert.equal(h.controls.at(-1).brake,true);
 h.up('KeyB');h.key('ArrowDown');h.frame();
 assert.equal(h.controls.at(-1).reverse,true);assert.equal(h.controls.at(-1).brake,false);
 pass(profile+' flight exit guard and B brake');
}

// Bike Space performs the displayed bike action; only B/Brake controls braking.
{
 const h=setup(),e=h.ctx,bikeInputs=[],advance=e.bike.advance;
 Object.assign(e.bike.s,{mode:'riding',x:500,z:1100,h:0,yaw:Math.PI/2,speed:3});
 e.bike.advance=(...args)=>{bikeInputs.push(args);return advance(...args)};
 h.key('Space');h.frame();assert.equal(bikeInputs.at(-1)[3],false);
 h.up('Space');h.key('KeyB');h.frame();assert.equal(bikeInputs.at(-1)[3],true);
 h.up('KeyB');e.bikeAction='push';h.key('Space');assert.equal(e.bike.s.mode,'pushing');
 h.key('Space',{repeat:true});assert.equal(e.bike.s.mode,'pushing');
 h.up('Space');e.bikeAction='remount';h.key('Space');assert.equal(e.bike.s.mode,'riding');
 pass('Bike action and B brake use separate input paths');
}

// Verify dispatch priorities without replacing the keyboard handler itself.
for(const action of ['tribute','elevator','seat','shop','visit']){
 const h=setup(),e=h.ctx;
 if(action==='tribute')h.get('tribute-action').hidden=false;
 if(action==='elevator'){h.get('tower-controls').hidden=false;e.useTowerLift=()=>h.actionCalls.push(action)}
 if(action==='seat'){h.get('booth-seat').hidden=false;e.changeBoothSeat=()=>h.actionCalls.push(action)}
 if(action==='shop'){e.currentShop={};e.openPanel=kind=>{assert.equal(kind,'stock');h.actionCalls.push(action)}}
 if(action==='visit'){e.nearVisit={};e.openVisit=()=>h.actionCalls.push(action)}
 h.key('Space');h.key('Space',{repeat:true});assert.deepEqual(h.actionCalls,[action]);
 pass('Space routes '+action+' once');
}
{
 const h=setup(),e=h.ctx;h.car();h.key('Space');h.up('Space');
 h.get('tribute-action').hidden=false;h.key('KeyI');assert.deepEqual(h.actionCalls,['tribute']);
 h.key('Space');assert.equal(e.driving,-1,'Space remains Exit while a car tribute is visible');
 assert.deepEqual(h.actionCalls,['tribute']);pass('I retains vehicle trivia while Space exits');
}

// Native Space activation and modal/form input must never also interact.
for(const kind of ['button','a','summary','select','input','textarea','editable','panel','ctrlKey','altKey','metaKey']){
 const h=setup(),e=h.ctx;h.car();
 const target=['select','input','textarea'].includes(kind)?new FormField():
  kind==='editable'?{isContentEditable:true}:['button','a','summary'].includes(kind)?{closest:selector=>selector.includes(kind)?{}:null}:{closest:()=>null};
 if(kind==='panel')e.panel.open=true;
 const event=h.key('Space',{target,...(['ctrlKey','altKey','metaKey'].includes(kind)?{[kind]:true}:{})});
 assert.equal(e.driving,-1,kind+' does not enter a nearby car');
 assert.equal(event.defaultPrevented,false,kind+' keeps native Space handling');
 assert.equal(e.keys.size,0);pass(kind+' Space isolation');
}
{
 const h=setup();const event=h.key('Space');assert(event.defaultPrevented,'Space on the game prevents page scrolling even without a nearby action');
 pass('Empty-scene Space does not scroll');
}

// The actual hold-button handler can still use Space for a focused brake button.
{
 const h=setup(),e=h.ctx;h.car();h.key('Space');h.up('Space');e.cars[e.driving].speed=3;
 const button={setPointerCapture(){},closest:()=>button};e.bindHoldButton(button,'brake');
 const down={code:'Space',preventDefault(){}};button.onkeydown(down);
 const event=h.key('Space',{target:button});assert.equal(event.defaultPrevented,false);
 h.frame();assert.equal(h.controls.at(-1).brake,true,'A focused Brake button retains its native keyboard action');
 button.onkeyup(down);h.up('Space');h.frame();assert.equal(h.controls.at(-1).brake,false);
 pass('Focused touch Brake button uses Space without world interaction');
}

// Pinball owns Space inside its modal. Use its actual key handler, then let the
// event bubble to the unchanged game-panel guard.
{
 const pinball=await readFile(new URL('../dist/felix-pinball.mjs',import.meta.url),'utf8');
 const binding=pinball.match(/^ section\.addEventListener\('keydown',event=>\{[\s\S]+?^ \}\);/m)?.[0];assert(binding);
 const h=setup();h.car();h.ctx.panel.open=true;let handler,launches=0;
 const section={hidden:false,addEventListener:(name,fn)=>{assert.equal(name,'keydown');handler=fn}},launch={};
 vm.runInNewContext(binding,{section,launch,opened:true,held:new Set(),resume(){},paint(){},start(){launches++}});
 const event={code:'Space',target:{},repeat:false,preventDefault(){this.defaultPrevented=true}};
 handler(event);h.ctx.root.dispatchEvent({...event,type:'keydown'});assert.equal(launches,1);assert.equal(h.ctx.driving,-1);
 handler({...event,repeat:true});assert.equal(launches,1);
 const native={...event,target:launch,defaultPrevented:false};handler(native);assert.equal(native.defaultPrevented,false);
 pass('Actual pinball Space launch and native launch button remain isolated');
}

const html=await readFile(new URL('../dist/index.html',import.meta.url),'utf8');
for(const id of ['tower-action','gym-rope-action','bike-action','car-action','booth-seat','browse-stock','visit-action'])
 assert.match(html,new RegExp('<button[^>]*id="'+id+'"[^>]*aria-keyshortcuts="Space"'));
assert.match(html,/<kbd>Space<\/kbd> Interact/);assert.doesNotMatch(html,/Space<\/strong> or the Brake|press (?:<strong>)?E(?:<\/strong>)?\b/);
const quickStart=html.match(/<h3>Start exploring<\/h3><p>([\s\S]*?)<\/p>/)?.[1];
assert(quickStart,'The first visitor-guide paragraph remains present');
assert.match(quickStart,/<strong>Space<\/strong> to use the action shown nearby/);
assert.doesNotMatch(html,/<(?:strong|kbd)>E<\/(?:strong|kbd)>|aria-keyshortcuts="E"/);
{
 const nodes=new Map(),get=id=>{if(!nodes.has(id))nodes.set(id,{textContent:'',hidden:false,attrs:{},setAttribute(k,v){this.attrs[k]=v},addEventListener(){}});return nodes.get(id)};
 const reader=createTributeReader(get,{has:()=>false},()=>{}),tribute={title:'Example'};
 reader.updatePrompt(tribute,false);assert.equal(get('tribute-action').textContent,'Read about Example · Space');assert.equal(get('tribute-action').attrs['aria-keyshortcuts'],'Space I');
 reader.updatePrompt(tribute,true);assert.equal(get('tribute-action').textContent,'Read about Example · I');
 pass('Visible controls, accessible shortcuts and tribute prompts agree');
}
const files=['walk.mjs','index.html','controls-guide.mjs','tribute-reader.mjs','driving.mjs','bike-trip.mjs','felix-pinball.mjs'];
const sourceHashes=Object.fromEntries(await Promise.all(files.map(async name=>[name,createHash('sha256').update(await readFile(new URL('../dist/'+name,import.meta.url))).digest('hex')])));
const result={release:129,status:'PASS',checks:checks.length,details:checks,actualInputAndFrameHandlers:true,primaryInteract:'Space',compatibilityInteract:'E',keyboardBrake:'B',groundForwardBrake:['ArrowDown','KeyS'],sourceHashes};
if(process.argv[2])await writeFile(process.argv[2],JSON.stringify(result,null,2)+'\n');
console.log(JSON.stringify(result));
