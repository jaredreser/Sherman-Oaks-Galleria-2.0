// Exercise the production driving frame and chase camera without a GPU.
// This complements the pure geometry checks by keeping the live controller's
// fleet query, steering/braking inputs and presentation calls in the loop.
import assert from 'node:assert/strict';
import {readFile,writeFile,mkdir} from 'node:fs/promises';
import {createHash} from 'node:crypto';
import path from 'node:path';
import vm from 'node:vm';
import {riverCenterZ} from '../dist/regional-roads-plan.mjs';

const flowURL=new URL('./check-time-travel-flow.mjs',import.meta.url);
const flowSource=await readFile(flowURL,'utf8');
const boundary='// Exercise the actual URL/embedded-start bootstrap';
assert.equal(flowSource.split(boundary).length,2);
const foundation=flowSource.slice(0,flowSource.indexOf(boundary))
 .replace(/from\s*(['"])\.\.\/dist\//g,(_,q)=>'from '+q+new URL('../dist/',import.meta.url).href)
 .replaceAll('import.meta.url',JSON.stringify(flowURL.href));
const {harness,source}=await import('data:text/javascript;base64,'+Buffer.from(foundation+'\nexport {harness,source};').toString('base64'));
const first=source.indexOf(' if(!panel.open&&driving>=0){');
const last=source.indexOf(' if(!inWilderness()&&!in2000s()&&scanStart!==null){',first);
assert(first>=0&&last>first);
const checks=[],routes=[],pass=name=>checks.push(name);
function setup(era){
 const h=harness(),e=h.ctx;e.ready=true;e.gaze=new e.T.Vector3();
 e.timeTravel=e.createTimeTravelState(era);e.finishChoice.value=era;
 e.worldDamage.setEra(era);e.vehicleRamp.setEra(era);
 e.wheel.advance=()=>0;e.discoveryObserver={recordDriving(){}};
 vm.runInContext('function motionFrame(dt){'+source.slice(first,last)+'}',e);
 for(let slot=0;slot<e.cars.length;slot++){e.cars[slot].available=false;e.vehicleObstacles.update(slot)}
 function place(p,{yaw=Math.PI/2,profile=e.fleetHomes[0].profile,y=0,speed=0}={}){
  const slot=e.fleetHomes.findIndex(home=>home.profile===profile),car=e.cars[slot];assert(slot>=0);
  Object.assign(car,e.createDriveState({...e.fleetHomes[slot],p,y,yaw}),{available:true,speed});
  e.driving=slot;e.vehicleObstacles.update(slot);[e.x,e.z]=e.world([car.x,car.z]);
  e.y=e.eyeY=car.y;e.yaw=car.yaw;e.keys.clear();e.held.clear();return car;
 }
 const frame=(count=1)=>{for(let i=0;i<count;i++)e.motionFrame(.05)};
 const camera=car=>{[e.x,e.z]=e.world([car.x,car.z]);e.y=e.eyeY=car.y;e.yaw=car.yaw;h.flow.positionCarCamera(car);return Math.hypot(e.camera.position.x-e.x,e.camera.position.z-e.z)};
 return {...h,place,frame,camera};
}

// These are authored fixtures, spread across the map. Each route crosses the
// object at ground level using actual W input and production body sampling.
const fixtures=[
 ['Costco streetlight',[595,-1785]],['fire-station flag',[378,-1101]],
 ['fire-station fountain',[416,-1090]],['fire-station hydrant',[450,-1125]],
 ['Ventura palm',[-260,577.34]],['Hayvenhurst traffic signal',[-1085,429.84]],
 ['Hayvenhurst mailbox',[-1025.5,1349]],['basin picnic table',[-1425,-554]],
 ['Lake Balboa',[-1325,-780]],['Wildlife Lake',[-860,-780]],
 ['Los Angeles River',[200,riverCenterZ(200)]],
 // The booth center is only .76 m from the solid mall wall. The car crosses
 // its outer portion, with enough lateral clearance for the real building.
 ['mall public phones',[229,505]]
];
for(const era of ['brick','photo','modern']){
 const h=setup(era),e=h.ctx,before=e.progress.snapshot();
 for(const [name,p] of fixtures){
  const car=h.place([p[0]-14,p[1]]);e.keys.add('KeyW');
  let frames=0;while(car.x<p[0]+12&&frames++<160)h.frame();
  assert(car.x>p[0]+10,era+' crosses '+name+' instead of stopping at it: '+JSON.stringify([car.x,car.z,car.y,car.speed]));
  assert(Number.isFinite(car.y)&&Math.abs(car.y)<.5,era+' retains ground support at '+name);
  routes.push({era,fixture:name,frames,end:[car.x,car.z,car.y]});
  // Put this prop behind the driver, centered on the camera arm. A small prop
  // or water surface must not force a sudden first-person/short-arm view.
  const pose=h.place([p[0]+8,p[1]]),arm=h.camera(pose);
  assert(Math.abs(arm-4.95)<1e-8,era+' keeps the full chase arm through '+name+': '+arm);
 }
 pass(era+': twelve real driving routes and chase-camera paths cross small scenery and water');

 // A real structural shell stops a car approaching the west Costco wall.
 const stopped=h.place([680,-1750]);e.keys.add('KeyW');h.frame(160);
 assert(stopped.x<715&&stopped.x>680,era+' stops before Costco building');
 assert.equal(stopped.speed,0,era+' has stopped at the wall');
 e.keys.clear();e.keys.add('KeyS');h.frame(8);
 assert(stopped.speed<0,era+' can back away from the building');
 assert.equal(e.vehicleGroundHeight(800,-1750,0,{modern:era==='modern'}),null);
 assert(e.vehicleSolidHeight(800,-1750,era==='modern')>10);
 assert.equal(e.vehicleGroundHeight(692,-1690,0,{modern:era==='modern'}),null,'Building canopy columns stay structural');
 pass(era+': real building shell and canopy support stay solid; reverse leaves the wall');

 // Put a second ordinary, available car directly ahead. It goes through the
 // same spatial fleet index as all parked/unlocked vehicles in production.
 const moving=h.place([610,-1845]),target=e.cars[1];
 Object.assign(target,e.createDriveState({...e.fleetHomes[1],p:[660,-1845],yaw:Math.PI/2}),{available:true});
 e.vehicleObstacles.update(1);e.keys.add('KeyW');h.frame(180);
 assert(moving.x<target.x-10&&moving.x>610,era+' stops before another car');
 assert.equal(moving.speed,0);assert(e.flow.vehicleObstacle(target.x,target.z,target.y+.3));
 target.available=false;e.vehicleObstacles.update(1);h.frame(100);
 assert(moving.x>680,era+' continues after the other vehicle is unavailable');
 pass(era+': available cars collide, unavailable rewards do not');

 // A tiny residue no longer turns a fresh reverse press into latched braking.
 const reversing=h.place([610,-1845],{speed:1e-6});e.keys.add('KeyS');h.frame(6);
 assert(reversing.speed<0);assert(reversing.x<610);assert.equal(reversing.reverseBrake,false);
 // At normal speed, Down still brakes and holds until a fresh press.
 const braking=h.place([610,-1845],{speed:4});e.keys.add('KeyS');h.frame(35);
 assert.equal(braking.speed,0);assert.equal(braking.reverseBrake,true);
 const held=braking.x;h.frame(6);assert.equal(braking.x,held);
 e.keys.clear();braking.reverseBrake=false;e.keys.add('KeyS');h.frame(6);assert(braking.speed<0);
 pass(era+': near-zero reverse recovers promptly and deliberate moving brake holds');
 assert.deepEqual(e.progress.snapshot(),before,'Movement/camera changes do not rewrite saved exploration state');
}

// Pedestrian and exit queries retain their full scenery semantics even though
// the vehicle callback only adds other cars to structural vehicle physics.
{
 const h=setup('brick'),e=h.ctx;
 assert(e.flow.otherObstacle(229,502.45,.3),'Public phones remain solid to the pedestrian query');
 assert.equal(e.flow.vehicleObstacle(229,502.45,.3),false);
 const car=h.place([595,-1785]);
 const exit=e.carExitPoint(car,true,h.flow.otherObstacle);
 assert(exit,'A car overlapping the former streetlight still has a safe exit');
 assert(!h.flow.otherObstacle(...exit.p,exit.height,.12));
 pass('Walking and safe-exit queries keep their independent scenery behavior');
}
// Exercise the actual exit UI/controller from inside the formerly solid prop.
// The extra transition clearance must not allow an unsafe final standing spot.
for(const p of [[595,-1785],[416,-1090]]){
 const h=setup('brick'),e=h.ctx,car=h.place(p,{yaw:0});
 h.flow.updateCarPrompt(...p);assert.equal(h.get('car-action').textContent,'Exit · Space');
 h.flow.toggleCar();assert.equal(e.driving,-1,'Can leave a car overlapping small scenery');
 const [gx,gz]=e.grid([e.x,e.z]);
 assert(!h.flow.otherObstacle(gx,gz,e.y,.12));
 assert(Number.isFinite(e.heightAt(gx,gz,e.y,0,true,false)));
 assert(Math.hypot(gx-car.x,gz-car.z)*.31<3,'Exit remains beside the car');
 h.place(p,{yaw:0});e.otherObstacle=()=>true;h.flow.toggleCar();
 assert.equal(e.driving,0,'No clear pedestrian endpoint means the car is not exited');
}
pass('Actual Exit control recovers from a pole or fountain and still refuses unsafe endpoints');

// Changing developed eras must not reset a valid vehicle pose simply because
// the pedestrian support query rejects the water or pole underneath that car.
for(const p of [[595,-1785],[-1325,-780]]){
 const h=setup('brick'),e=h.ctx,car=h.place(p),pose=[car.x,car.z,car.y];
 for(const era of ['modern','photo','brick']){
  assert(h.flow.changeFinish(era));
  assert.deepEqual([car.x,car.z,car.y],pose,'Era change retains the vehicle scenery pose');
  assert.equal(e.driving,0);assert.equal(car.available,true);
 }
}
pass('Pole and lake parking positions survive developed-era changes without resetting the car');

// The actual era controller prepares the story acceleration data during the
// load/transition, after current matrices, rather than on the first turn.
{
 const h=setup('brick'),e=h.ctx;let prepared=0;
 e.model.tributes={prepare(scene){assert.equal(scene,e.scene);assert.equal(e.modernWorld.matrixWorld.elements[12],3);prepared++}};
 e.modernWorld.position.x=3;e.ready=false;assert(h.flow.changeFinish('brick'));assert.equal(prepared,1);
 e.ready=true;assert(h.flow.changeFinish('brick'));assert.equal(prepared,1,'Same era does not prepare again');
 assert(h.flow.changeFinish('photo'));assert.equal(prepared,2);
}
pass('Story ray metadata warms during initial loading and changed eras with current scene matrices');
const files=['walk.mjs','driving.mjs','delorean-flight.mjs','car-camera-clearance.mjs','vehicle-scenery-policy.mjs'];
const hashes=Object.fromEntries(await Promise.all(files.map(async file=>[file,createHash('sha256').update(await readFile(new URL('../dist/'+file,import.meta.url))).digest('hex')])));
const receipt={ok:true,scope:'Actual production controller and frame branch; renderer/DOM are adapters, no GPU FPS measurement',checks,routes,hashes};
if(process.argv[2]){await mkdir(path.dirname(path.resolve(process.argv[2])),{recursive:true});await writeFile(process.argv[2],JSON.stringify(receipt,null,2)+'\n')}
console.log(JSON.stringify({ok:true,checks,routes:routes.length},null,2));
