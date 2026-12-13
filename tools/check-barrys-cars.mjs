// Barry's two fixed driveway cars remain separate from the playable fleet.
// Usage: node tools/check-barrys-cars.mjs [receipt.json]
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';
import vm from 'node:vm';
import * as T from '../dist/vendor/three.module.min.js';
import {barrysCars,barrysCarFootprint,barrysCarBlocked,barrysCarSolidHeight,nearbyBarrysCar} from '../dist/barrys-cars-plan.mjs';
import {createBarrysCars} from '../dist/barrys-cars.mjs';
import {collettHouse,collettHousePoint as point,collettHouseLocal as local,collettHouseInPolygon} from '../dist/collett-house-plan.mjs';
import {heightAt,SCALE,world} from '../dist/plan.mjs';
import {fleetHomes,createDriveState,advanceCar,carBody,carExitPoint,canEnterCar,nearestParkedCar,vehicleGroundHeight} from '../dist/driving.mjs';
import {vehicleSolidHeight,baseFlightSolidHeight} from '../dist/delorean-flight.mjs';
import {groundCameraSolidHeight} from '../dist/car-camera-clearance.mjs';
import {worldDamage,createWorldDamage} from '../dist/world-damage.mjs';
import {wildernessHeightAt,wildernessSolidHeight} from '../dist/wilderness.mjs';
import {explorationCatalog} from '../dist/exploration-catalog.mjs';
import {createExplorationProgress} from '../dist/exploration-progress.mjs';
import {vehicleUnlockThreshold} from '../dist/vehicle-unlocks.mjs';

const clear=()=>false,eras=['brick','photo','modern'];
const near=(a,b,label,tolerance=.025)=>assert(Number.isFinite(a)&&Math.abs(a-b)<=tolerance,`${label}: ${a} versus ${b}`);
const count={placementSamples:0,geometryVertices:0,bodySamples:0,walkingSamples:0,collisionStops:0,reverseCases:0,
 driveFrames:0,flightStops:0,cameraChecks:0,damageChecks:0,powerCases:0,fleetTrips:0,fleetEntryCases:0,spaceCases:0,savedProgressChecks:0,wildernessSamples:0};
const signature=()=>crypto.createHash('sha256').update(JSON.stringify(fleetHomes)).digest('hex');
const unchangedFleetSignature='f026f78a91fa99a4bfee50da95a944a3d7eeba455d615e24e7c10c0d13a0a903';
assert.equal(signature(),unchangedFleetSignature,'All 58 earlier vehicle identities, homes, bodies and handling stay identical');
assert.equal(fleetHomes.length,58);
assert.equal(createExplorationProgress({catalog:explorationCatalog,storage:null}).snapshot().totalGoals,267,'No new completion goal');
assert.deepEqual(barrysCars.map(c=>c.id),['barrys-mercedes','barrys-land-cruiser']);
assert.equal(barrysCars.length,2,'Exactly two fixed driveway cars');
const frozenCars=JSON.stringify(barrysCars);
for(const car of barrysCars){
 assert(Object.isFrozen(car)&&Object.isFrozen(car.p),'Fixed parking data is immutable');
 assert.equal(car.drivable,false);assert.equal(car.static,true);assert.equal(car.facing,'east');near(car.yaw,Math.PI/2,'East-facing heading',1e-12);
 assert(!fleetHomes.some(h=>h.id===car.id),'Fixed car cannot enter the drivable fleet');
 assert.equal(vehicleUnlockThreshold(car.id),0,'Fixed car has no reward unlock milestone');
 const footprint=barrysCarFootprint(car);
 for(const p of footprint){assert(collettHouseInPolygon(...p,collettHouse.driveway.outline),'Full car stays on the driveway');count.placementSamples++;}
 for(const p of collettHouse.walk.centerline){assert(!barrysCarBlocked(...p,0,1.64,.35),'Fixed cars leave the full entry path clear');count.placementSamples++;}
 const [u,v]=local(...car.p);assert(u-car.length/2>1.5,'Walkable gap remains behind the parked car');
 assert(u+car.length/2<8.99,'Car clears the driveway edge');
 const edge=point(u,v+car.width/2+.55);
 assert.equal(nearbyBarrysCar(...edge,0)?.id,car.id,'Nearby identification finds the correct fixed car');
 assert.equal(nearbyBarrysCar(...edge,10),null,'No fixed-car prompt at an unrelated altitude');
}
const centralGap=barrysCars[0].local[1]-barrysCars[0].width/2-(barrysCars[1].local[1]+barrysCars[1].width/2);
assert(centralGap>2.6,'A usable aisle remains between the two cars');

// Validate the finished meshes, including their actual world orientation and
// conservative collision envelope. No photographic texture payload is needed.
const scene=new T.Scene(),group=createBarrysCars(world);scene.add(group);scene.updateMatrixWorld(true);
assert(group?.isGroup&&group.parent===scene,'Cars use their dedicated static scene group');
assert.equal(group.userData.noWorldDamage,true,'Fixed cars use the same damage exemption as playable cars');
const meshes=[];group.traverse(o=>{assert(!o.isLight,'No new lights');if(o.isMesh)meshes.push(o)});
assert.equal(meshes.length,2,'Two static meshes only');
const sharedMaterials=new Set(meshes.map(m=>m.material));assert.equal(sharedMaterials.size,1,'Both cars share one vertex-color material');
let triangles=0;
for(const [i,mesh] of meshes.entries()){
 const car=barrysCars[i],position=mesh.geometry.attributes.position,colors=mesh.geometry.attributes.color;
 assert(colors&&colors.count===position.count,'Body details carry baked vertex colors');
 assert(!mesh.material.map,'No new image texture');
 const bounds=new T.Box3().setFromObject(mesh),[cx,cz]=world(car.p);
 assert(bounds.min.x>=cx-car.length/2-.015&&bounds.max.x<=cx+car.length/2+.015,'Actual longitudinal geometry fits its collision envelope');
 assert(bounds.min.z>=cz-car.width/2-.015&&bounds.max.z<=cz+car.width/2+.015,'Actual mirror/body width fits its collision envelope');
 assert(bounds.min.y>=car.baseY-.035&&bounds.max.y<=car.baseY+car.height+.025,'Actual car height fits its collision envelope');
 assert(bounds.max.x-bounds.min.x>4.7&&bounds.max.z-bounds.min.z>1.8,'Cars keep life-size proportions and face east');
 assert(car.baseY+car.height-bounds.max.y<.15,'Flight envelope closely follows the highest visible car surface');
 let dark=0,light=0;
 for(let j=0;j<position.count;j++){
  for(const value of [position.getX(j),position.getY(j),position.getZ(j)])assert(Number.isFinite(value),'Finite vehicle geometry');
  const brightness=(colors.getX(j)+colors.getY(j)+colors.getZ(j))/3;if(brightness<.12)dark++;if(brightness>.60)light++;count.geometryVertices++;
 }
 assert(i===0?dark>position.count*.20:light>position.count*.15,i===0?'Mercedes has a predominantly dark finish':'Land Cruiser retains a substantial white body');
 triangles+=(mesh.geometry.index?.count??position.count)/3;
}
assert(triangles<24000,'Both parked cars have a bounded static geometry budget');
const originalCallbacks=meshes.map(m=>m.material.onBeforeCompile),damage=createWorldDamage({storage:null});damage.bindScene(scene);
for(const [i,mesh] of meshes.entries()){assert.equal(mesh.material.onBeforeCompile,originalCallbacks[i],'World damage cannot patch a fixed-car material');count.damageChecks++;}

function frame(car,input,era,blocked=clear){advanceCar(car,input,1/60,era==='brick',blocked,false,era==='modern');count.driveFrames++;}
function stopAtFixed(spec,era){
 const start=[spec.p[0]+(spec.length/2+6)/SCALE,spec.p[1]],car=createDriveState({p:start,y:.012,yaw:-Math.PI/2,profile:'coupe'});
 for(let i=0;i<240;i++)frame(car,{forward:true},era);
 assert.equal(car.speed,0,'Actual driven car stops at '+spec.id);
 assert(car.x-carBody(car).halfLength/SCALE>=spec.p[0]+spec.length/(2*SCALE)-.2,'Bumper stops outside the parked body');
 const before=car.x;frame(car,{},era);for(let i=0;i<100;i++)frame(car,{reverse:true},era);
 assert(car.x>before+1.2/SCALE,'Reverse remains free after touching '+spec.id);count.collisionStops++;count.reverseCases++;
 return car;
}
for(const era of eras){
 const modern=era==='modern';worldDamage.setEra(era);worldDamage.restoreCurrentEra();
 for(const car of barrysCars){
  const [u,v]=car.local;
  for(const du of [-car.length*.35,0,car.length*.35])for(const dv of [-car.width*.35,0,car.width*.35]){
   const p=point(u+du,v+dv);assert(barrysCarBlocked(...p,0,1.64),'A parked car blocks pedestrians');
   assert.equal(heightAt(...p,0,0,era==='brick',modern),null,'Production walking cannot enter a parked car');
   assert.equal(vehicleGroundHeight(...p,0,{modern}),null,'Production driving cannot enter a parked car');count.bodySamples++;
  }
  assert(!barrysCarBlocked(...car.p,car.baseY+car.height+.1,.3),'Collision is height-bounded');
  near(vehicleSolidHeight(...car.p,modern),car.baseY+car.height,'Aircraft sees the parked body');
  near(groundCameraSolidHeight(...car.p,modern,false,true),car.baseY+car.height,'Chase camera sees the parked body');count.cameraChecks++;
  stopAtFixed(car,era);
  const flyer=createDriveState({...fleetHomes.find(h=>h.profile==='DeLorean'),p:[car.p[0]+(car.length/2+8)/SCALE,car.p[1]],y:.7,yaw:-Math.PI/2});
  Object.assign(flyer,{flightMode:'hover',flightBlend:1,hoverTarget:.7});
  for(let i=0;i<180;i++)frame(flyer,{forward:true},era);
  assert(flyer.x>car.p[0]+car.length/(2*SCALE),'Low hover cannot fly through a fixed car');count.flightStops++;
 }
 for(const v of [-3.3,.95,5.25])for(let u=1;u<9;u+=.2){
  const p=point(u,v);assert(!barrysCarBlocked(...p,0,1.64,.2),'Walking lanes stay open');
  assert(Number.isFinite(heightAt(...p,0,0,era==='brick',modern)),'Production walking lane stays supported');count.walkingSamples++;
 }
 // Destruction beneath a fixed car must not turn it into an invisible wall,
 // a cut-up mesh or a passable ordinary object.
 for(const car of barrysCars){
  const pose={x:car.p[0],z:car.p[1],y:0,yaw:Math.PI/2};
  worldDamage.carveSegment(pose,pose,{halfLength:3.5,halfWidth:2,height:4,wheelbase:3});
  assert(worldDamage.clears(...car.p,.2,.5),'Fixture creates a real saved damage passage beneath the car');
  assert.equal(heightAt(...car.p,0,0,era==='brick',modern),null,'Saved damage cannot erase parked pedestrian collision');
  assert.equal(vehicleGroundHeight(...car.p,0,{modern}),null,'Saved damage cannot erase parked driving collision');
  near(vehicleSolidHeight(...car.p,modern),car.baseY+car.height,'Damage leaves the parked flight envelope');count.damageChecks+=4;
 }
 worldDamage.restoreCurrentEra();
 // Every earlier fleet member remains enterable and moves with its original
 // controller at its established home. Static props do not append fleet slots.
 for(const home of fleetHomes){
  const car=createDriveState(home),start={x:car.x,z:car.z};
  for(let i=0;i<45;i++)frame(car,{forward:true},era);
  assert(Math.hypot(car.x-start.x,car.z-start.z)*SCALE>.10,'Existing vehicle still drives: '+(home.id||home.name));count.fleetTrips++;
  car.speed=0;const exit=carExitPoint(car,era==='brick',clear,false,modern,clear);
  assert(exit&&canEnterCar(car,...exit.p,exit.height),'Existing vehicle still permits exit/re-entry: '+(home.id||home.name));count.fleetEntryCases++;
 }
}
// Automatic Ecto-1 and Optimus powers retain their prior special exceptions.
for(const id of ['ecto-1','optimus-prime']){
 worldDamage.setEra('brick');worldDamage.restoreCurrentEra();
 const obstacle=barrysCars[0],start=[obstacle.p[0]+(obstacle.length/2+8)/SCALE,obstacle.p[1]],car=createDriveState({...fleetHomes.find(h=>h.id===id),p:start,y:0,yaw:-Math.PI/2});
 for(let i=0;i<300&&car.x>obstacle.p[0];i++)frame(car,{forward:true},'brick');
 assert(car.x<obstacle.p[0],id+' keeps its established pass-through/smash power');
 assert.equal(JSON.stringify(barrysCars),frozenCars,'Automatic powers cannot move or remove fixed car data');count.powerCases++;
}
worldDamage.setEra('wilderness');
for(const car of barrysCars){
 near(baseFlightSolidHeight(...car.p,false,true),wildernessSolidHeight(...car.p),'No parked cars in 1880s flight');
 near(vehicleGroundHeight(...car.p,0,{wilderness:true}),wildernessHeightAt(...car.p,0,{vehicle:true}),'No parked cars in 1880s driving');count.wildernessSamples++;
}
worldDamage.setEra('brick');worldDamage.restoreCurrentEra();

// The actual Space interaction handler is exercised below after the shared
// controller harness has supplied its DOM adapters and game state.
await checkSpaceInteractions();

assert.equal(JSON.stringify(barrysCars),frozenCars,'Fixed cars retain their permanent poses after every exercise');
assert.equal(signature(),unchangedFleetSignature,'Playable fleet remains unchanged after all exercises');
const hash=file=>crypto.createHash('sha256').update(fs.readFileSync(new URL('../'+file,import.meta.url))).digest('hex');
const result={release:178,status:'PASS',scope:'Two fixed driveway cars, solid bodies, no entry, existing fleet preservation',
 cars:barrysCars.map(c=>({id:c.id,name:c.name,p:c.p,yaw:c.yaw,baseY:c.baseY,drivable:c.drivable})),centralGap,
 ...count,meshes:meshes.length,triangles,materials:sharedMaterials.size,newImageTextures:0,newLights:0,newAnimations:0,
 sourceHashes:Object.fromEntries(['dist/barrys-cars-plan.mjs','dist/barrys-cars.mjs','dist/driving.mjs','dist/plan.mjs','dist/walk.mjs','dist/delorean-flight.mjs'].map(f=>[f,hash(f)]))};
if(process.argv[2]){fs.mkdirSync(path.dirname(process.argv[2]),{recursive:true});fs.writeFileSync(process.argv[2],JSON.stringify(result,null,2)+'\n');}
console.log(JSON.stringify(result,null,2));

async function checkSpaceInteractions(){
 const flowURL=new URL('./check-time-travel-flow.mjs',import.meta.url),distURL=new URL('../dist/',flowURL);
 let prefix=fs.readFileSync(flowURL,'utf8').split('// Exercise the actual URL/embedded-start bootstrap')[0];
 assert(prefix.includes('function harness()'),'Shared production controller harness exists');
 prefix=prefix.replace(/(['"])\.\.\/dist\//g,(_match,quote)=>quote+distURL.href)
  .replaceAll('import.meta.url',JSON.stringify(flowURL.href));
 const {harness,source}=await import('data:text/javascript;base64,'+Buffer.from(prefix+'\nexport {harness,source};').toString('base64'));
 const keyStart=source.indexOf("root.addEventListener('keydown',"),keyEnd=source.indexOf("\nwindow.addEventListener('keyup',",keyStart);
 assert(keyStart>=0&&keyEnd>keyStart,'Extract the complete actual keyboard handler');
 const keys=source.match(/^const movementKeys=[^\n]+/m)?.[0];assert(keys);
 const click=source.match(/^\$\('car-action'\)\.onclick=[^\n]+/m)?.[0];assert(click);
 for(const era of eras){
  const h=harness(),{ctx,get,flow}=h;
  ctx.HTMLSelectElement=class{};ctx.HTMLInputElement=class{};ctx.HTMLTextAreaElement=class{};
  ctx.ready=true;ctx.timeTravel=ctx.createTimeTravelState(era);ctx.finishChoice.value=era;worldDamage.setEra(era);
  const ids=items=>items.map(item=>typeof item==='string'?item:item.id);
  const prior={version:2,discovered:{areas:ids(explorationCatalog.areas.slice(0,12)),eggs:ids(explorationCatalog.eggs.slice(0,5)),cars:ids(explorationCatalog.cars.slice(0,10))},unlockedVehicles:['ecto-1','kitt']};
  let journal=JSON.stringify(prior);
  const storage={getItem:key=>key==='galleria-exploration-v1'?journal:null,setItem:(key,value)=>{assert.equal(key,'galleria-exploration-v1');journal=value;}};
  ctx.progress=createExplorationProgress({catalog:explorationCatalog,storage});
  assert.deepEqual(ctx.progress.snapshot().discovered.areas,prior.discovered.areas,'Earlier area visits restore');
  assert.deepEqual(ctx.progress.snapshot().unlockedVehicles,prior.unlockedVehicles,'Earlier earned cars remain unlocked');
  for(const id of ['tribute-action','tower-controls','booth-seat'])get(id).hidden=true;
  vm.runInContext(keys+'\n'+source.slice(keyStart,keyEnd)+'\n'+click,ctx,{filename:'actual-barry-car-space-and-click.mjs'});
  const key=(code='Space',repeat=false)=>{
   let prevented=false;ctx.root.dispatchEvent({type:'keydown',code,repeat,target:ctx.canvas,preventDefault(){prevented=true}});
   assert(prevented,'Interaction consumes Space/E');
  };
  for(const car of barrysCars){
   const p=point(car.local[0],car.local[1]+car.width/2+.55);[ctx.x,ctx.z]=world(p);ctx.eyeY=ctx.y=.012;
   const notice=()=>[get('time-travel-message').textContent,get('time-travel-detail').textContent,get('time-travel-notice').hidden];
   const noticeBefore=notice();
   ctx.driving=-1;ctx.carNearby=-1;flow.updateCarPrompt(...p);
   assert.equal(ctx.carNearby,-1,'No enterable fleet slot is attached to a fixed car');
   assert.equal(get('car-controls').hidden,false,'Fixed cars show the locked interaction');
   assert.equal(get('car-action').textContent,'Locked · Space');
   assert.equal(get('car-status').textContent,'Parked car');
   assert.deepEqual(notice(),noticeBefore,'Approaching does not automatically open a notice');
   const saved=JSON.stringify(ctx.progress.snapshot()),savedJournal=journal,fleetBefore=JSON.stringify(ctx.cars),pose=[ctx.x,ctx.z,ctx.y];
   for(const action of [()=>key(),()=>key('KeyE'),()=>get('car-action').onclick()]){
    action();assert.equal(ctx.driving,-1,'Space/E/click must never drive a fixed car');
    assert.deepEqual(notice(),['unfortunately, for us, this car is off-limits.','',false],'Both fixed cars display only the exact approved sentence');
    assert.equal(JSON.stringify(ctx.progress.snapshot()),saved,'Fixed-car interaction preserves saved progress');
    ctx.progress.flush();assert.equal(journal,savedJournal,'Fixed-car interaction cannot rewrite the saved exploration journal');count.savedProgressChecks++;
    assert.equal(JSON.stringify(ctx.cars),fleetBefore,'Fixed-car interaction cannot alter the playable fleet');
    assert.deepEqual([ctx.x,ctx.z,ctx.y],pose,'Fixed-car interaction cannot teleport the player');count.spaceCases++;
   }
   get('time-travel-message').textContent='repeat sentinel';key('Space',true);
   assert.equal(get('time-travel-message').textContent,'repeat sentinel','Held Space does not repeat the interaction');count.spaceCases++;
   // The real external callbacks must still see parked cars inside a saved
   // damage passage, where ordinary building clearance has been removed.
   const damagePose={x:car.p[0],z:car.p[1],y:0,yaw:Math.PI/2};
   worldDamage.carveSegment(damagePose,damagePose,{halfLength:3.5,halfWidth:2,height:4,wheelbase:3});
   assert(worldDamage.clears(...car.p,.3,.3),'A real damage passage exists for the callback check');
   assert(flow.vehicleObstacle(...car.p,.3,.12),'Production vehicle callback retains parked cars after damage');
   assert(flow.otherObstacle(...car.p,.3,.12),'Production pedestrian callback retains parked cars after damage');count.damageChecks+=3;
   const flyer=createDriveState({...fleetHomes.find(h=>h.profile==='DeLorean'),p:[car.p[0]+(car.length/2+8)/SCALE,car.p[1]],y:.7,yaw:-Math.PI/2});
   Object.assign(flyer,{flightMode:'hover',flightBlend:1,hoverTarget:.7});
   for(let i=0;i<180;i++)frame(flyer,{forward:true},era,flow.vehicleObstacle);
   assert(flyer.x>car.p[0]+car.length/(2*SCALE),'Actual low-hover flight cannot cross a fixed car through saved damage');count.flightStops++;
   worldDamage.restoreCurrentEra();
  }
  // The same event handler still enters and exits an ordinary playable car.
  const normal=ctx.cars[0],exit=carExitPoint(normal,era==='brick',clear,false,era==='modern',clear);
  assert(exit);[ctx.x,ctx.z]=world(exit.p);ctx.eyeY=ctx.y=exit.height;flow.updateCarPrompt(...exit.p);
  assert.equal(ctx.carNearby,0,'Existing playable car still has an enter prompt');key();assert.equal(ctx.driving,0,'Space enters the existing car');
  get('car-action').onclick();assert.equal(ctx.driving,-1,'Click exits the existing car');count.fleetEntryCases+=2;
  ctx.timeTravel=ctx.requestEraChange(ctx.unlockTimeTravel(ctx.timeTravel),'wilderness').state;ctx.finishChoice.value='wilderness';worldDamage.setEra('wilderness');
  [ctx.x,ctx.z]=world(barrysCars[0].p);ctx.eyeY=ctx.y=0;flow.updateCarPrompt(...barrysCars[0].p);
  assert.equal(get('car-controls').hidden,true,'No invisible fixed-car controls in the undeveloped era');count.wildernessSamples++;
 }
 worldDamage.setEra('brick');worldDamage.restoreCurrentEra();
}
