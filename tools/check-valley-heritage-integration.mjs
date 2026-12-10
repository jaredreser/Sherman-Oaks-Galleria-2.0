// Focused release-142 checks against actual production movement, collision and
// era-controller functions. DOM/canvas adapters provide state, not a browser.
import assert from 'node:assert/strict';
import {readFile,writeFile} from 'node:fs/promises';
import {createHash} from 'node:crypto';
import vm from 'node:vm';
import * as T from '../dist/vendor/three.module.min.js';
import * as parkPlan from '../dist/los-encinos-plan.mjs';
import {nearbyLosEncinosStory} from '../dist/los-encinos-reader.mjs';
import {encinoOak as oak,encinoOakPoint as point,encinoOakLocal as local,
 encinoOakGroundBlocked as oakBlocked,encinoOakFlightHeight as oakFlight,
 encinoOakReservedAt as oakReserved} from '../dist/encino-oak-plan.mjs';
import {createEncinoOak} from '../dist/encino-oak.mjs';
import {heritageDisplays} from '../dist/tribute-valley-heritage.mjs';
import {advanceCar,createDriveState,carBody} from '../dist/driving.mjs';
import {flightSolidHeight,baseFlightSolidHeight} from '../dist/delorean-flight.mjs';
import {districtPalms} from '../dist/district-palms-plan.mjs';
import {wildernessTrees} from '../dist/wilderness.mjs';
import {createTimeTravelState,unlockTimeTravel} from '../dist/time-travel.mjs';
import {SCALE,world} from '../dist/plan.mjs';

const args=process.argv.slice(2),arg=name=>{const i=args.indexOf(name);return i<0?undefined:args[i+1]};
const eras=['brick','photo','modern','wilderness'],checks=[],measurements={};
const counts={walkingSteps:0,blockedWalkingSteps:0,vehicleFrames:0,vehicleCases:0,
 flightCases:0,displayApproaches:0,startupCases:0,eraApplications:0,retainedTrees:0,retainedPalms:0};
const close=(actual,expected,label,tolerance=1e-6)=>assert(Number.isFinite(actual)&&Math.abs(actual-expected)<=tolerance,`${label}: ${actual} versus ${expected}`);
const pass=label=>checks.push(label);
const moduleProbe=async(url,append='',transform=s=>s)=>{
 const source=transform(await readFile(url,'utf8')).replace(/from\s*(['"])(\.[^'"]+)\1/g,
  (_,quote,specifier)=>'from '+quote+new URL(specifier,url).href+quote);
 return import('data:text/javascript;base64,'+Buffer.from(source+append).toString('base64'));
};

// Stop before the old suite's URL cases, retaining its production-controller
// extraction and adapters without running unrelated historical regressions.
const flowURL=new URL('./check-time-travel-flow.mjs',import.meta.url);
const flowText=await readFile(flowURL,'utf8'),boundary='// Exercise the actual URL/embedded-start bootstrap';
assert.equal(flowText.split(boundary).length,2,'The shared controller foundation has one bounded endpoint');
const foundation=flowText.slice(0,flowText.indexOf(boundary))
 .replace(/from\s*(['"])\.\.\/dist\//g,(_,quote)=>'from '+quote+new URL('../dist/',import.meta.url).href)
 .replaceAll('import.meta.url',JSON.stringify(flowURL.href));
const {harness,source}=await import('data:text/javascript;base64,'+Buffer.from(foundation+'\nexport {harness,source};').toString('base64'));
const {support,bodyGround}=await moduleProbe(new URL('../dist/driving.mjs',import.meta.url),'\nexport {support,bodyGround};');
function preparedHarness(){
 const h=harness();Object.assign(h.ctx,parkPlan,{nearbyLosEncinosStory});return h;
}
const h=preparedHarness(),e=h.ctx;
function setEra(era){
 e.timeTravel={...e.timeTravel,era};e.finishChoice.value=era==='wilderness'?'photo':era;
 e.ready=true;e.document.hidden=false;e.driving=-1;e.boothReturn=null;e.towerRide=null;
 e.worldDamage.setEra(era);e.worldDamage.restoreCurrentEra();e.vehicleRamp.clear({force:true});e.vehicleRamp.setEra(era);
}
function place(p,height=0){[e.x,e.z]=e.world(p);e.y=e.eyeY=height;e.viewId=null}
const heading=(a,b)=>Math.atan2(b[0]-a[0],a[1]-b[1]);
function walkRoute(route,label){
 const initial=h.flow.walkHeight(...route[0],0);assert(Number.isFinite(initial),label+' has a supported start');place(route[0],initial);
 for(let segment=1;segment<route.length;segment++){
  const a=route[segment-1],b=route[segment],steps=Math.ceil(Math.hypot(b[0]-a[0],b[1]-a[1])*SCALE/.15);
  for(let i=1;i<=steps;i++){
   const target=[a[0]+(b[0]-a[0])*i/steps,a[1]+(b[1]-a[1])*i/steps],w=e.world(target);
   h.flow.step(w[0]-e.x,w[1]-e.z);
   close(e.x,w[0],label+' reaches x');close(e.z,w[1],label+' reaches z');
   assert(Number.isFinite(e.y)&&!h.flow.otherObstacle(...target,e.y),label+' stays on clear supported ground');counts.walkingSteps++;
  }
 }
}

// Visitors can reach the bark and circle the tree, including beneath the
// spreading crown. Walking toward the same trunk must stop in every era.
const circle=Array.from({length:49},(_,i)=>point(Math.sin(i*Math.PI/24)*4.5,Math.cos(i*Math.PI/24)*4.5));
for(const era of eras){
 setEra(era);
 walkRoute(oak.walkRoute,era+' oak approach');
 walkRoute([oak.readerPoint,...circle],era+' walk around trunk');
 place(point(-4,0));
 for(let i=1;i<=30;i++){
  const target=point(-4+i*.1,0),w=e.world(target);h.flow.step(w[0]-e.x,w[1]-e.z);
  assert(!oakBlocked(...e.grid([e.x,e.z]),e.y,1.64,era),era+' actual walker cannot enter the oak trunk');counts.blockedWalkingSteps++;
 }
 const [u,v]=local(...e.grid([e.x,e.z]));
 assert(u<-2&&Math.abs(v)<.5,era+' blocked visitor remains beside the trunk');
 assert.equal(h.flow.walkHeight(...oak.anchor,0),null,era+' trunk has no walking support through its solid body');
 close(h.flow.walkHeight(...point(9,0),0),0,era+' canopy does not create a ground wall');
}
pass('Actual step controller reaches the oak, circles it and rejects trunk entry in all four eras');

// Check the real full-body support and drive an ordinary car into the trunk.
// A separate parallel pass under the canopy must remain open and drivable.
for(const era of eras){
 setEra(era);const wild=era==='wilderness',modern=era==='modern',blocked=h.flow.otherObstacle;
 assert.equal(support(...oak.anchor,0,blocked,false,wild,modern),null,era+' trunk rejects vehicle support');
 assert.equal(bodyGround(...oak.anchor,0,0,blocked,false,wild,modern,carBody({})),null,era+' trunk rejects a full car body');
 close(support(...point(9,0),0,blocked,false,wild,modern),0,era+' ground beneath the canopy stays drivable');counts.vehicleCases+=3;
 const start=point(-10,0),car=createDriveState({p:start,y:0,yaw:heading(start,oak.anchor)});
 let moved=0;
 for(let frame=0;frame<240;frame++){
  const before=[car.x,car.z];advanceCar(car,{forward:true},1/60,era==='brick',blocked,wild,modern);
  moved+=Math.hypot(car.x-before[0],car.z-before[1])*SCALE;
  assert([car.x,car.z,car.y,car.speed].every(Number.isFinite),era+' stopped car state stays finite');
  assert(bodyGround(car.x,car.z,car.yaw,car.y,blocked,false,wild,modern,carBody(car)),era+' full moving car stays outside oak solids');counts.vehicleFrames++;
 }
 assert(moved>4,era+' impact drive makes meaningful progress before stopping');
 const final=local(car.x,car.z);assert(final[0]<-4&&final[0]>-5.2,era+' vehicle nose stops at the actual trunk');
 assert(Math.abs(car.speed)<.01,era+' vehicle is stopped at the trunk');
 const clearStart=point(-10,-6),clearCar=createDriveState({p:clearStart,y:0,yaw:heading(clearStart,point(10,-6))});
 for(let frame=0;frame<210&&local(clearCar.x,clearCar.z)[0]<9;frame++){
  advanceCar(clearCar,{forward:true},1/60,era==='brick',blocked,wild,modern);counts.vehicleFrames++;
  assert(bodyGround(clearCar.x,clearCar.z,clearCar.yaw,clearCar.y,blocked,false,wild,modern,carBody(clearCar)),era+' canopy pass preserves full-body ground support');
 }
 assert(local(clearCar.x,clearCar.z)[0]>9,era+' ordinary car crosses beneath the crown without invisible walls');
 measurements[era+'VehicleStopLocal']=final;counts.vehicleCases+=2;
}
pass('Production vehicle support and moving full car bodies stop at the trunk while crossing beneath the open crown');

// Exercise the exported production flight-height aggregation, not only the
// oak helper. The 2000s retain the stump but lose both high trunk and crown.
for(const era of eras){
 setEra(era);const modern=era==='modern',wild=era==='wilderness';
 for(const localPoint of [[0,0],[9,0],[-9,0],[0,9]]){
  const p=point(...localPoint),height=flightSolidHeight(...p,modern,wild),own=oakFlight(...p,{era});
  assert(Number.isFinite(height));
  if(modern)assert(height<1.81,'2000s production flight aggregation removes the old crown');
  else assert(height>=own&&height>10,era+' production flight aggregation retains the visible crown');
  measurements[era+'Flight'+localPoint.join(',')]=height;counts.flightCases++;
 }
 if(!wild)assert(baseFlightSolidHeight(...oak.anchor,modern,false,true)<.1,'Street-fixture filtering retains no hidden old oak in a cleared tree query');
}
pass('Actual flight-height aggregation retains living crowns in three eras and only the stump in the 2000s');

// Reconstruct the same seeded production planting with only the newly added
// oak reservation removed. This proves unrelated existing trees remain exact
// without baking an entire old wilderness snapshot into this focused test.
const wildernessURL=new URL('../dist/wilderness.mjs',import.meta.url);
const oakFilter='||encinoOakReservedAt(t.x,t.z,canopy)';
const beforeOak=await moduleProbe(wildernessURL,'',text=>{
 assert.equal(text.split(oakFilter).length,2,'One explicit oak reservation filters existing trees');return text.replace(oakFilter,'');
});
const retained=beforeOak.wildernessTrees.filter(t=>!oakReserved(t.x,t.z,6.5*t.size));
assert.deepEqual(wildernessTrees,retained,'All existing seeded trees outside the new oak reservation retain their exact position, shape and seed');
counts.retainedTrees=retained.length;measurements.reservedTreesRemoved=beforeOak.wildernessTrees.length-retained.length;
assert(retained.length>200,'The retained comparison covers the existing wilderness tree population');
pass('Deterministic wilderness trees outside the oak reservation are preserved exactly');

// Native review moved one foreground palm sideways. Removing only that final
// mapping recovers the exact prior list without rerunning an old release suite.
const palmURL=new URL('../dist/district-palms-plan.mjs',import.meta.url);
const palmMove='.map(clearEncinoOak)';
const beforePalmMove=await moduleProbe(palmURL,'',text=>{
 assert.equal(text.split(palmMove).length,2,'Exactly one final mapping moves the foreground palm');return text.replace(palmMove,'');
});
const allOtherPalms=list=>list.filter(p=>p.id!=='district-palm-1');
assert.deepEqual(allOtherPalms(districtPalms),allOtherPalms(beforePalmMove.districtPalms),
 'The foreground palm relocation preserves every other palm position, shape and identity exactly');
counts.retainedPalms=allOtherPalms(districtPalms).length;
pass('Only the foreground oak palm moves; every other district palm remains exactly unchanged');

// Use each authored visible target and the same front-facing distances as the
// tribute finder. Production walking must reach all eight new display fronts.
const up=new T.Vector3(0,1,0);
for(const era of ['brick','photo','modern']){
 setEra(era);
 for(const display of heritageDisplays){
  const [x,z]=world(display.p),aim=new T.Vector3(...display.aim).applyAxisAngle(up,display.yaw).add(new T.Vector3(x,display.y,z));
  const front=new T.Vector3(Math.sin(display.yaw),0,Math.cos(display.yaw));
  const route=[4,2.1].map(distance=>{const p=aim.clone().addScaledVector(front,distance);return e.grid([p.x,p.z])});
  walkRoute(route,era+' '+display.id+' reader approach');counts.displayApproaches++;
 }
}
pass('All eight new display reader approaches are reachable with the actual walker in every developed era');

// Match the two actual startup phases: URL state applies before construction,
// then initialise creates a default living oak and reapplies selected finish.
const startupSource=source.slice(source.indexOf('const settings=new URLSearchParams('),source.indexOf("window.addEventListener('hashchange'"));
const initialiseFinish=source.match(/^ changeFinish\(finishChoice.value,true\);ready=true;/m)?.[0];
assert(startupSource.includes('const initialPlace=linkedPlace(')&&initialiseFinish,'Use actual bounded production bootstrap and post-construction finish application');
const canvasContext=new Proxy({},{get:(o,key)=>o[key]??(()=>{})});
for(const [url,era] of [['/','brick'],['/?finish=1990s','photo'],['/?finish=2000s','modern']]){
 const startup=preparedHarness(),s=startup.ctx;
 s.location.href=new URL(url,'https://example.test/').href;s.window.location=s.location;
 s.URLSearchParams=URLSearchParams;s.root.dataset.start='elevator-court';s.timeTravel=createTimeTravelState();
 vm.runInContext(startupSource,s,{filename:'production-heritage-startup.mjs'});
 assert.equal(s.timeTravel.era,era);assert.equal(s.encinoOakModel,null,'Bootstrap precedes oak construction');
 const model=createEncinoOak(s.scene,()=>({getContext:()=>canvasContext}));s.encinoOakModel=model;
 assert(model.living.visible&&!model.stump.visible,'The production builder starts with a living oak');
 vm.runInContext(initialiseFinish,s,{filename:'production-heritage-initialise-finish.mjs'});
 assert.equal(model.living.visible,era!=='modern');assert.equal(model.stump.visible,era==='modern');
 assert.equal(s.timeTravel.switches,0,'Initial scene application does not consume a time change');counts.startupCases++;
 s.timeTravel=unlockTimeTravel(s.timeTravel);
 const geometry=[];model.group.traverse(o=>{if(o.isMesh)geometry.push(o.geometry.uuid)});
 for(const next of ['modern','photo','wilderness','brick','modern','photo']){
  assert(startup.flow.changeFinish(next),next+' era change is applied by the actual controller');
  assert.equal(model.living.visible,next!=='modern');assert.equal(model.stump.visible,next==='modern');
  assert.equal(model.marker.visible,next!=='wilderness');counts.eraApplications++;
 }
 const after=[];model.group.traverse(o=>{if(o.isMesh)after.push(o.geometry.uuid)});
 assert.deepEqual(after,geometry,'Repeated real era changes reuse oak geometry');
}
pass('Real URL bootstrap and initial finish application select the correct oak, and repeated controller era changes switch existing geometry');

const boundFiles=['dist/encino-oak-plan.mjs','dist/encino-oak.mjs','dist/tribute-valley-heritage.mjs',
 'dist/walk.mjs','dist/district-plan.mjs','dist/district-palms-plan.mjs','dist/driving.mjs','dist/delorean-flight.mjs',
 'dist/wilderness.mjs','tools/check-time-travel-flow.mjs','tools/check-valley-heritage-integration.mjs'];
const hashes=Object.fromEntries(await Promise.all(boundFiles.map(async file=>[file,
 createHash('sha256').update(await readFile(new URL('../'+file,import.meta.url))).digest('hex')])));
const report={ok:true,scope:'Focused Valley heritage production integration',eras,checks,counts,measurements,hashes,
 limitations:['DOM, canvas and renderer adapters run without a browser or GPU.',
 'Only the bounded foundation of the older time-travel harness is imported.',
 'Movement cases select era state directly; separate startup and repeat-change cases use the actual controllers.',
 'This receipt measures behavioral correctness, not frame rate, pixels or physical-device performance.']};
if(arg('--output'))await writeFile(arg('--output'),JSON.stringify(report,null,2)+'\n');
console.log(JSON.stringify(report,null,2));
