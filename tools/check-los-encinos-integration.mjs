// Focused release-141 integration checks. Use production controller bodies,
// support queries, driving, discovery and reader code without a browser/GPU.
// This deliberately imports only the foundation of the older flow harness.
import assert from 'node:assert/strict';
import {readFile,writeFile} from 'node:fs/promises';
import {createHash} from 'node:crypto';
import vm from 'node:vm';
import * as parkPlan from '../dist/los-encinos-plan.mjs';
import {nearbyLosEncinosStory} from '../dist/los-encinos-reader.mjs';
import {losEncinosStory} from '../dist/los-encinos-history.mjs';
import {losEncinosTrailLink} from '../dist/ventura-trail.mjs';
import {createTributeReader} from '../dist/tribute-reader.mjs';
import {createExplorationProgress} from '../dist/exploration-progress.mjs';
import {explorationCatalog,createExplorationObserver} from '../dist/exploration-catalog.mjs';
import {createDiscoveryNameLookup} from '../dist/discovery-reward.mjs';
import {valleyTributes} from '../dist/valley-tributes.mjs';
import {advanceCar,createDriveState,carBody,carContains,carExitPoint,fleetHomes,toggleVehicleFlight} from '../dist/driving.mjs';
import {districtPalms,districtPalmGroundBlocked} from '../dist/district-palms-plan.mjs';
import {flightSolidHeight,baseFlightSolidHeight} from '../dist/delorean-flight.mjs';
import {districtHeight} from '../dist/district-plan.mjs';
import {wildernessHeightAt,wildernessObstacle,wildernessSolidHeight} from '../dist/wilderness.mjs';
import {SCALE,RISE} from '../dist/plan.mjs';

const {losEncinosPark:park,losEncinosParkPoint:point,losEncinosParkLocal:local,
 losEncinosGroundBlocked:parkBlocked,losEncinosRoofHeight:roofHeight,
 losEncinosCeiling:ceiling}=parkPlan;
const args=process.argv.slice(2),arg=name=>{const at=args.indexOf(name);return at<0?undefined:args[at+1]};
const eras=['brick','photo','modern','wilderness'],checks=[];
const counts={walkingSteps:0,blockingCases:0,roofCases:0,vehicleFrames:0,vehicleCases:0,palmCases:0,discoveryCases:0,readerCases:0};
const close=(actual,expected,label,tolerance=1e-6)=>assert(Number.isFinite(actual)&&Math.abs(actual-expected)<=tolerance,`${label}: ${actual} versus ${expected}`);

const flowURL=new URL('./check-time-travel-flow.mjs',import.meta.url),flowText=await readFile(flowURL,'utf8');
const boundary='// Exercise the actual URL/embedded-start bootstrap';
assert.equal(flowText.split(boundary).length,2,'The controller foundation has one bounded endpoint');
const foundation=flowText.slice(0,flowText.indexOf(boundary))
 .replace(/from\s*(['"])\.\.\/dist\//g,(_,quote)=>'from '+quote+new URL('../dist/',import.meta.url).href)
 .replaceAll('import.meta.url',JSON.stringify(flowURL.href));
const {harness,controller,source}=await import('data:text/javascript;base64,'+Buffer.from(foundation+'\nexport {harness,controller,source};').toString('base64'));

// Export private functions from the unchanged production source in memory.
// This exercises the actual full-body/headroom decisions, not a copied model.
const drivingURL=new URL('../dist/driving.mjs',import.meta.url),drivingText=await readFile(drivingURL,'utf8');
const drivingProbe=drivingText.replace(/from\s*(['"])(\.[^'"]+)\1/g,(_,quote,specifier)=>'from '+quote+new URL(specifier,drivingURL).href+quote)+
 '\nexport {support,bodyGround,parkingCeiling};';
const {support,bodyGround,parkingCeiling}=await import('data:text/javascript;base64,'+Buffer.from(drivingProbe).toString('base64'));
const h=harness(),e=h.ctx;
Object.assign(e,parkPlan,{nearbyLosEncinosStory,createTributeReader,explorationCatalog,
 nextTributeSample:0,lastTributeView:'',HTMLSelectElement:class{},HTMLInputElement:class{},HTMLTextAreaElement:class{}});
e.model.tributes={find:()=>null};e.motors.vehicleAt=()=>null;
h.get('tribute-extra-sources').ownerDocument=e.document;
vm.runInContext(['activateNearbyTribute','updateTributePrompt'].map(name=>controller(name)).join('\n'),e);
const readerBinding=source.match(/^const tributeReader=createTributeReader\([\s\S]+?^\}\);/m)?.[0];
const readerButtonBinding=source.match(/^\$\('tribute-action'\)\.onclick=[^\n]+/m)?.[0];
assert(readerBinding&&readerButtonBinding,'Use the complete production reader callback and button binding');
const keyStart=source.indexOf("root.addEventListener('keydown',e=>"),keyEnd=source.indexOf("\nwindow.addEventListener('keyup'",keyStart);
assert(keyStart>=0&&keyEnd>keyStart,'Use the actual Space/keyboard dispatch');
const movementKeys=source.match(/^const movementKeys=[^\n]+/m)?.[0];
assert(movementKeys);vm.runInContext(movementKeys+'\n'+source.slice(keyStart,keyEnd)+'\n'+readerButtonBinding,e);

function setEra(era){
 e.timeTravel={...e.timeTravel,era};e.finishChoice.value=era==='wilderness'?'photo':era;
 e.ready=true;e.document.hidden=false;e.driving=-1;e.boothReturn=null;e.towerRide=null;
 e.worldDamage.setEra(era);e.worldDamage.restoreCurrentEra();e.vehicleRamp.clear({force:true});e.vehicleRamp.setEra(era);
}
function place(p,height=0){[e.x,e.z]=e.world(p);e.y=e.eyeY=height;e.viewId=null}
function closePanel(){if(e.panel.open)e.panel.close();e.nextTributeSample=0;e.lastTributeView=''}
function supported(era,p,height=0){return era==='wilderness'?wildernessHeightAt(...p,height):districtHeight(...p,height,RISE,era==='brick',era==='modern')}
const heading=(a,b)=>Math.atan2(b[0]-a[0],a[1]-b[1]);
const pass=name=>checks.push(name);

// Walk the declared complete park approaches with the real step controller.
// Starting height may be the developed boulevard's -0.11 m road surface.
for(const era of eras){
 setEra(era);
 const routes=era==='wilderness'?[losEncinosTrailLink.points,...park.walkRoutes]:park.walkRoutes;
 for(const [routeIndex,route] of routes.entries()){
  const initial=h.flow.walkHeight(...route[0],0);assert(Number.isFinite(initial),`${era} route ${routeIndex} has a supported start`);place(route[0],initial);
  for(let segment=1;segment<route.length;segment++){
   const a=route[segment-1],b=route[segment],length=Math.hypot(b[0]-a[0],b[1]-a[1])*SCALE,steps=Math.ceil(length/.20);
   for(let i=1;i<=steps;i++){
    const target=[a[0]+(b[0]-a[0])*i/steps,a[1]+(b[1]-a[1])*i/steps],world=e.world(target);
    h.flow.step(world[0]-e.x,world[1]-e.z);
    close(e.x,world[0],`${era} route ${routeIndex} reaches x`);close(e.z,world[1],`${era} route ${routeIndex} reaches z`);
    assert(!h.flow.otherObstacle(...target,e.y),`${era} walking route avoids production obstacles`);
    close(e.y,supported(era,target,e.y),`${era} route retains actual support`);counts.walkingSteps++;
   }
  }
 }
}
pass('All declared park walking routes use production step/support in four eras, plus the 1880s trail link');

const buildings=[park.adobe,park.garnier,...park.serviceBuildings],pondPoint=point(...park.pond.center);
for(const era of eras){
 setEra(era);const wild=era==='wilderness',modern=era==='modern',blocked=h.flow.otherObstacle;
 for(const b of buildings){
  const [w,n,east,s]=b.bounds,p=point((w+east)/2,(n+s)/2);
  assert.equal(h.flow.walkHeight(...p,0),null,`${era} ${b.id} cannot be entered`);
  assert.equal(support(...p,0,blocked,false,wild,modern),null,`${era} ${b.id} blocks vehicle support`);counts.blockingCases+=2;
 }
 assert.equal(h.flow.walkHeight(...pondPoint,0),null,`${era} pond is not a walking surface`);
 assert.equal(bodyGround(...pondPoint,0,0,blocked,false,wild,modern,carBody({})),null,`${era} pond rejects a car footprint`);counts.blockingCases+=2;
 // A thin visible shell must block a crossing, not only its centre point.
 const edgeStart=point(-1,68.45),edgeTarget=point(-1,69.2);place(edgeStart,0);
 const before=[e.x,e.z],target=e.world(edgeTarget);h.flow.step(target[0]-e.x,target[1]-e.z);
 assert(!parkBlocked(...e.grid([e.x,e.z]),e.y),`${era} wall collision never leaves the walker inside`);
 assert(Math.hypot(e.x-target[0],e.z-target[1])>.10,`${era} crossing a closed adobe wall is rejected`);
 assert(Math.hypot(e.x-before[0],e.z-before[1])<1,`${era} a blocked wall cannot teleport the visitor`);counts.blockingCases++;
 const porch=point(-1,67.6);
 close(h.flow.walkHeight(...porch,0),0,`${era} veranda admits a walker`);
 close(support(...porch,0,blocked,false,wild,modern,1.55),0,`${era} low vehicle sample fits below veranda`);
 assert.equal(support(...porch,0,blocked,false,wild,modern,3.8),null,`${era} tall vehicle sample strikes veranda`);
 close(parkingCeiling(...porch,0),ceiling(...porch,0),'Vehicle ceiling uses the same veranda underside');counts.vehicleCases+=3;
 for(const p of [point(-1,70),point(-1,72.05),point(-1,74.4),point(23,87.5)]){
  const roof=roofHeight(...p);assert(Number.isFinite(roof));
  close(h.flow.walkHeight(...p,roof),roof,`${era} roof walking support`);
  close(support(...p,roof,blocked,false,wild,modern),roof,`${era} vehicle roof support`);
  close(flightSolidHeight(...p,modern,wild),roof,`${era} flight follows the visible roof slope`);
  close(baseFlightSolidHeight(...p,modern,wild,true),roof,`${era} flight query with fixture filtering retains the roof`);
  if(wild)close(wildernessSolidHeight(...p),roof,'1880s flight retains the historic building');
  counts.roofCases++;
 }
 const inAir=createDriveState({profile:'DeLorean',p:pondPoint,y:1.8,yaw:0});
 inAir.flightMode='hover';inAir.hoverTarget=inAir.y;
 assert.equal(toggleVehicleFlight(inAir,blocked,modern,wild).ok,false,`${era} water cannot become a landing surface`);counts.vehicleCases++;
}
pass('Closed shells, pond, veranda headroom and sloped roof support agree across walking, driving and flight');

// Three established district palms remain visible within the developed park
// parcel. Its early support return must retain their original stem collision,
// while the 1880s must not gain invisible versions of those neighborhood palms.
const parkPalmIds=['district-palm-18','district-palm-234','district-palm-235'];
for(const era of eras)for(const id of parkPalmIds){
 setEra(era);const wild=era==='wilderness',modern=era==='modern',blocked=h.flow.otherObstacle;
 const palm=districtPalms.find(t=>t.id===id),p=palm.p,[u,v]=local(...p);
 assert(palm&&parkPlan.losEncinosParkContains(...p),'Palm regression samples use actual retained park trunks');
 assert(districtPalmGroundBlocked(...p,0),'The existing district plan marks the visible trunk solid');
 assert(!parkBlocked(...p),'This regression isolates an existing palm from authored park solids');
 if(wild){
  close(h.flow.walkHeight(...p,0),0,'1880s has no hidden district-palm walking wall');
  close(support(...p,0,blocked,false,true,false),0,'1880s has no hidden district-palm vehicle wall');
 }else{
  assert.equal(h.flow.walkHeight(...p,0),null,`${era} ${id} retains walking collision inside the park`);
  assert.equal(support(...p,0,blocked,false,false,modern),null,`${era} ${id} retains vehicle collision inside the park`);
 }
 const walkStart=point(u-1.2,v);place(walkStart,0);
 for(let step=1;step<=12;step++){
  const target=point(u-1.2+step*.1,v),world=e.world(target);
  h.flow.step(world[0]-e.x,world[1]-e.z);counts.walkingSteps++;
  if(!wild)assert(!districtPalmGroundBlocked(...e.grid([e.x,e.z]),e.y),`${era} actual walking cannot enter ${id}`);
 }
 const actual=e.grid([e.x,e.z]);
 if(wild){close(actual[0],p[0],'1880s walker reaches the absent trunk x');close(actual[1],p[1],'1880s walker reaches the absent trunk z')}
 else assert(Math.hypot(actual[0]-p[0],actual[1]-p[1])*SCALE>=palm.radius,`${era} actual walker stays outside ${id}`);
 const car=createDriveState({p:point(u-6.5,v),y:0,yaw:heading(point(u-1,v),p)});
 let crossedTrunk=false,movedMetres=0;
 for(let frame=0;frame<180;frame++){
  const previous=[car.x,car.z];advanceCar(car,{forward:true},1/60,era==='brick',blocked,wild,modern);
  movedMetres+=Math.hypot(car.x-previous[0],car.z-previous[1])*SCALE;
  const intersects=carContains(car,...p,.75);crossedTrunk||=intersects;
  if(!wild)assert(!intersects,`${era} a moving full vehicle body cannot cross ${id}`);
  counts.vehicleFrames++;
 }
 assert(movedMetres>2,'The trunk approach exercises actual driving, not a blocked starting pose');
 assert.equal(crossedTrunk,wild,'Only the era without that visible palm permits a vehicle across its old trunk position');
 counts.palmCases++;counts.vehicleCases++;
}
pass('Actual walking and full vehicle movement preserve three visible district-palm trunks in developed eras without hidden 1880s collisions');

// Drive a real normal car through the entrance, then continue toward the pond.
// Keep the full body outside the basin on every frame, including a fast impact.
for(const era of eras){
 setEra(era);const wild=era==='wilderness',modern=era==='modern',blocked=h.flow.otherObstacle;
 const start=point(0,-6),car=createDriveState({p:start,y:wild?0:-.11,yaw:heading(point(0,0),point(0,10))});
 let reachedEntrance=false;
 for(let frame=0;frame<360;frame++){
  advanceCar(car,{forward:true},1/60,era==='brick',blocked,wild,modern);counts.vehicleFrames++;
  const [u,v]=local(car.x,car.z);if(v>28)reachedEntrance=true;
  assert([car.x,car.z,car.y,car.speed].every(Number.isFinite),`${era} vehicle state stays finite`);
  assert(v<39,`${era} driving cannot cross into the pond`);
  assert(!parkBlocked(car.x,car.z,car.y,carBody(car).height,.16),`${era} vehicle centre avoids park solids`);
 }
 assert(reachedEntrance,`${era} ordinary car can drive into the clear entrance corridor`);
 assert(Math.abs(car.speed)<.01,`${era} car stops against the pond instead of crossing it`);
 const exit=carExitPoint(car,era==='brick',blocked,wild,modern);
 assert(exit,`${era} a stopped visitor can leave the car safely`);
 close(h.flow.walkHeight(...exit.p,exit.height),exit.height,`${era} car exit lands on valid walking support`);counts.vehicleCases+=3;
}
pass('Production vehicle movement traverses the entrance, stops at the pond and provides a supported exit');

const area=explorationCatalog.areas.find(item=>item.id===park.id),interaction=explorationCatalog.interactions.find(item=>item.id==='read-los-encinos');
assert(area&&interaction,'Both park visit and deliberate reading have catalog entries');
assert.deepEqual([...area.eras].sort(),[...eras].sort());assert.deepEqual([...interaction.eras].sort(),[...eras].sort());
assert.equal(createDiscoveryNameLookup(explorationCatalog)('areas',park.id),park.name,'Reward uses the actual park name');
assert(!explorationCatalog.eggs.some(item=>item.id===losEncinosStory.id),'The public history does not invent an Easter egg');
function memoryStorage(){const saved=new Map();return {getItem:key=>saved.get(key)??null,setItem:(key,value)=>saved.set(key,value)}}
for(const era of eras){
 const storage=memoryStorage(),progress=createExplorationProgress({catalog:explorationCatalog,storage}),observer=createExplorationObserver(progress);
 const visit={era,gx:park.discoveryPoint[0],gz:park.discoveryPoint[1],height:0,yaw:0};
 observer.sample({...visit,height:12});assert(!progress.has('areas',park.id),'A fly-by does not discover the park');
 observer.sample({...visit,gx:pondPoint[0],gz:pondPoint[1]});assert(!progress.has('areas',park.id),'Water is not a valid visitation point');
 observer.sample(visit);assert(progress.has('areas',park.id),`${era} physical visit discovers the park`);
 assert(!progress.has('interactions','read-los-encinos'),'Visiting alone does not count as reading');
 assert.equal(observer.sample(visit),false,'Repeated observations are deduplicated');
 assert(createExplorationProgress({catalog:explorationCatalog,storage}).has('areas',park.id),'The park visit survives a new progress instance');counts.discoveryCases+=5;
}
pass('All four eras discover a named park area once and preserve it without automatically awarding reading');

function setupReader(era,storage=memoryStorage(),p=park.readerPoint){
 closePanel();setEra(era);place(p);e.progress=createExplorationProgress({catalog:explorationCatalog,storage});
 const actualDiscover=e.progress.discover;
 e.progress.discover=(group,id)=>{
  if(group==='interactions'&&id==='read-los-encinos'){
   assert(e.panel.open,'Reading credit follows a successful panel opening');
   assert.equal(h.get('tribute-story').textContent,losEncinosStory.body,'Reading credit follows complete text rendering');
  }
  return actualDiscover(group,id);
 };
 e.model.tributes.find=()=>null;e.nextTributeSample=0;e.lastTributeView='';
 vm.runInContext(readerBinding.replace('const tributeReader=','globalThis.tributeReader='),e);
 return {storage,progress:e.progress};
}
const refresh=()=>{e.nextTributeSample=0;e.lastTributeView='';e.updateTributePrompt(1000)};
const clickRead=()=>h.get('tribute-action').dispatchEvent({type:'click'});
const pressSpace=(repeat=false)=>e.root.dispatchEvent({type:'keydown',code:'Space',repeat,target:e.canvas,preventDefault(){this.defaultPrevented=true}});
const noRead=label=>{assert(!e.progress.has('interactions','read-los-encinos'),label);assert.deepEqual(e.progress.snapshot().discovered.eggs,[],label+' does not create an egg')};
for(const era of eras)for(const mode of ['space','tap']){
 const {storage,progress}=setupReader(era,undefined,mode==='tap'?park.signFocus:park.readerPoint);
 refresh();assert.equal(e.tributeReader.near()?.id,losEncinosStory.id,'Either physical sign selects the shared history');
 assert.equal(h.get('tribute-action').hidden,false);assert.match(h.get('tribute-action').textContent,/Los Encinos State Historic Park/);
 noRead('Proximity alone does not earn reading credit');
 if(mode==='space')pressSpace();else clickRead();
 assert(e.panel.open&&!h.get('tribute-content').hidden,'The real generic reader panel opens');
 assert.equal(h.get('panel-title').textContent,losEncinosStory.title);
 assert.equal(h.get('panel-kicker').textContent,losEncinosStory.connection);
 assert.equal(h.get('tribute-story').textContent,losEncinosStory.body);
 const links=[h.get('tribute-source'),...h.get('tribute-extra-sources').children];
 assert.deepEqual(links.map(link=>link.href),losEncinosStory.sources.map(s=>s.url),'All three primary sources render');
 assert(progress.has('interactions','read-los-encinos'));
 assert(!progress.has('interactions','read-valley-story'),'The park uses its own reading goal');
 assert.deepEqual(progress.snapshot().discovered.eggs,[],'The shared reader creates no false Easter egg');
 const saved=createExplorationProgress({catalog:explorationCatalog,storage});assert(saved.has('interactions','read-los-encinos'),'Reading persists on reload');
 const before=progress.snapshot();closePanel();refresh();clickRead();assert.deepEqual(progress.snapshot(),before,'Rereading is deduplicated');counts.readerCases++;
}
for(const scenario of ['remote','stale','wrong-height','hidden','fallback','held-space','already-open','render-failure','modal-failure']){
 setupReader('photo');refresh();
 if(scenario==='remote'||scenario==='stale')place(point(90,100));
 if(scenario==='remote')refresh();
 if(scenario==='wrong-height')e.y=e.eyeY=8;
 if(scenario==='hidden')e.document.hidden=true;
 if(scenario==='fallback')e.ready=false;
 if(scenario==='already-open')e.panel.open=true;
 if(scenario==='render-failure'){
  const render=e.tributeReader.renderCard;e.tributeReader.renderCard=()=>{throw new Error('Controlled render failure')};
  assert.throws(clickRead,/Controlled render failure/);e.tributeReader.renderCard=render;
 }else if(scenario==='modal-failure'){
  const open=e.panel.showModal;e.panel.showModal=()=>{throw new Error('Controlled modal failure')};
  assert.throws(clickRead,/Controlled modal failure/);e.panel.showModal=open;
 }else if(scenario==='held-space')pressSpace(true);else clickRead();
 noRead(`No reading reward for ${scenario}`);counts.readerCases++;
}
// A legacy single-source card still uses the same panel after the new card.
setupReader('photo');refresh();clickRead();closePanel();place(point(90,100));
const legacy=valleyTributes.find(t=>t.eras.includes('photo'));
e.model.tributes.find=()=>legacy;refresh();clickRead();
assert.equal(h.get('panel-title').textContent,legacy.title);
assert.equal(h.get('tribute-source').href,legacy.source.url);
assert.equal(h.get('tribute-extra-sources').children.length,0,'A legacy card clears the prior park source links');
assert(e.progress.has('interactions','read-valley-story'),'Legacy reading remains separate');counts.readerCases++;
pass('Real Space/button activation renders both park signs, credits only successful opens, persists and deduplicates reads, and preserves legacy cards');

const boundFiles=['dist/los-encinos-plan.mjs','dist/los-encinos-reader.mjs','dist/los-encinos-history.mjs',
 'dist/walk.mjs','dist/tribute-reader.mjs','dist/exploration-catalog.mjs','dist/exploration-progress.mjs',
 'dist/district-plan.mjs','dist/driving.mjs','dist/delorean-flight.mjs','dist/wilderness.mjs','dist/ventura-trail.mjs'];
const hashes=Object.fromEntries(await Promise.all(boundFiles.map(async file=>[file,createHash('sha256').update(await readFile(new URL('../'+file,import.meta.url))).digest('hex')])));
const report={ok:true,scope:'Focused Los Encinos production integration',eras,checks,counts,hashes,
 limitations:['DOM, dialog, scene and renderer adapters run without a browser or GPU.',
  'The older time-travel-flow suite is not executed; only its bounded controller foundation is reused.',
  'These checks select each production era state directly, not a complete end-to-end time-travel sequence.',
  'Shared model visibility and visual fidelity belong to the separate park model review.',
  'No physical-device performance, touch-browser default behavior or frame-rate claim is made.']};
if(arg('--output'))await writeFile(arg('--output'),JSON.stringify(report,null,2)+'\n');
console.log(JSON.stringify(report,null,2));
