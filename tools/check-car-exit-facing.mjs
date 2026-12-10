// Release 140: exercise actual Space/click exits, safe route selection, the
// Three camera and the first walking frame instead of testing a copied formula.
import assert from 'node:assert/strict';
import {readFile,writeFile} from 'node:fs/promises';
import {createHash} from 'node:crypto';
import vm from 'node:vm';

const flowURL=new URL('./check-time-travel-flow.mjs',import.meta.url),flowSource=await readFile(flowURL,'utf8');
const boundary='// Exercise the actual URL/embedded-start bootstrap';
assert.equal(flowSource.split(boundary).length,2);
const foundation=flowSource.slice(0,flowSource.indexOf(boundary))
 .replace(/from\s*(['"])\.\.\/dist\//g,(_,q)=>'from '+q+new URL('../dist/',import.meta.url).href)
 .replaceAll('import.meta.url',JSON.stringify(flowURL.href));
const {harness,controller,source}=await import('data:text/javascript;base64,'+Buffer.from(foundation+'\nexport {harness,controller,source};').toString('base64'));
const rootKeys=source.match(/^root\.addEventListener\('keydown',e=>\{[\s\S]+?^\}\);/m)?.[0];
const keyup=source.match(/^window\.addEventListener\('keyup',[^\n]+/m)?.[0];
const click=source.match(/^\$\('car-action'\)\.onclick=toggleCar;$/m)?.[0];
const movementKeys=source.match(/^const movementKeys=([^\n]+);$/m)?.[1];
const cameraPose=source.match(/\}else\{(camera\.position\.set\(x,eyeY[^\n]+?)\}/)?.[1];
const first=source.indexOf(' if(!panel.open&&driving>=0){'),last=source.indexOf(' if(!inWilderness()&&!in2000s()&&scanStart!==null){',first);
assert(rootKeys&&keyup&&click&&movementKeys&&cameraPose&&first>=0&&last>first,'Capture production exit, movement and camera paths');
const h=harness(),e=h.ctx,events=new Map(),checks=[];
e.ready=true;e.riding=false;e.wheel.advance=()=>0;e.discoveryObserver={recordDriving(){}};
e.movementKeys=vm.runInContext('('+movementKeys+')',e);
class FormField{}
e.HTMLSelectElement=e.HTMLInputElement=e.HTMLTextAreaElement=FormField;
e.window.addEventListener=(name,fn)=>events.set(name,fn);
for(const id of ['tribute-action','tower-controls','booth-seat'])h.get(id).hidden=true;
vm.runInContext(rootKeys+'\n'+keyup+'\n'+click+'\nfunction motionFrame(dt){'+source.slice(first,last)+'}\nfunction footCamera(){'+cameraPose+'}',e);
const key=code=>{
 const event={type:'keydown',code,repeat:false,target:{closest:()=>null},preventDefault(){this.defaultPrevented=true}};
 e.root.dispatchEvent(event);assert(event.defaultPrevented);return event;
};
const up=code=>events.get('keyup')({code});
const close=(a,b,label)=>assert(Math.abs(a-b)<1e-8,`${label}: ${a} versus ${b}`);
const productionObstacle=e.otherObstacle;
function enter(profile,yaw=0){
 h.flow.driveMode(-1);e.otherObstacle=productionObstacle;e.ready=true;e.timeTravel.era='brick';e.finishChoice.value='brick';
 for(let i=0;i<e.cars.length;i++)Object.assign(e.cars[i],e.createDriveState(e.fleetHomes[i]));
 const slot=e.cars.findIndex(c=>c.profile===profile),car=e.cars[slot];
 Object.assign(car,e.createDriveState({...e.fleetHomes[slot],p:[500,1100],y:0,yaw}));
 const exit=e.carExitPoint(car,true,()=>false);assert(exit,'Supported initial approach');
 [e.x,e.z]=e.world(exit.p);e.eyeY=e.y=exit.height;h.flow.updateCarPrompt(...exit.p);
 assert.equal(e.carNearby,slot,profile+' approachable at its real door');
 key('Space');up('Space');assert.equal(e.driving,slot,'Production Space enters '+profile);
 return {slot,car};
}
function local(car,x,z){
 const dx=(x-car.x)*e.SCALE,dz=(z-car.z)*e.SCALE,s=Math.sin(car.yaw),c=Math.cos(car.yaw);
 return {across:dx*c+dz*s,along:dx*s-dz*c};
}
const routes={
 left:()=>false,
 right:p=>p.across<-.0001,
 rear:p=>Math.abs(p.across)>.0001,
 front:p=>Math.abs(p.across)>.0001||p.along<-.0001,
 diagonal:p=>Math.abs(p.along)<.0001
};
const profiles=[...new Set(e.fleetHomes.map(home=>home.profile))],headings=[0,Math.PI/2,Math.PI,-Math.PI/2,.42];
for(const profile of profiles)for(const heading of headings){
 const hasDoorOffset=e.carBody(e.cars.find(c=>c.profile===profile)).doorAlong!==undefined;
 for(const route of hasDoorOffset?['left','right','front']:Object.keys(routes)){
  const {car}=enter(profile,heading),label=profile+' '+route+' '+heading.toFixed(2);
  e.otherObstacle=(x,z,y,margin)=>productionObstacle(x,z,y,margin)||routes[route](local(car,x,z));
  const selected=e.carExitPoint(car,true,e.otherObstacle);assert(selected,label+' has a real collision-safe exit');
  const chosen=local(car,...selected.p);
  if(route==='left')assert(chosen.across<0);
  if(route==='right')assert(chosen.across>0);
  if(route==='rear')assert(Math.abs(chosen.across)<1e-8&&chosen.along<0);
  if(route==='front')assert(Math.abs(chosen.across)<1e-8&&chosen.along>0);
  if(route==='diagonal')assert(chosen.across<0&&chosen.along<0);
  const parked={x:car.x,z:car.z,y:car.y,yaw:car.yaw};
  // Both the on-screen Exit button and Space use the actual production binding.
  if(route==='right')h.get('car-action').onclick();else{key('Space');up('Space')}
  assert.equal(e.driving,-1,label+' exits');
  assert.deepEqual({x:car.x,z:car.z,y:car.y,yaw:car.yaw},parked,label+' keeps the parked vehicle in place');
  const [gx,gz]=e.grid([e.x,e.z]);close(gx,selected.p[0],label+' safe x');close(gz,selected.p[1],label+' safe z');
  close(e.y,selected.height,label+' ground height');close(e.eyeY,selected.height,label+' eye base');
  assert.equal(e.keys.size,0);assert.equal(e.held.size,0);assert.equal(car.speed,0);
  assert.equal(e.root.classList.contains('driving'),false);assert.equal(e.motors.driver,-1);
  e.footCamera();e.camera.updateMatrixWorld(true);
  const look=e.camera.getWorldDirection(new e.T.Vector3()),outward=new e.T.Vector3(gx-car.x,0,gz-car.z).normalize();
  look.y=0;look.normalize();assert(look.dot(outward)>1-1e-8,label+' camera faces away from the car');
  const before=[e.x,e.z],distance=Math.hypot(gx-car.x,gz-car.z)*e.SCALE;
  key('KeyW');e.motionFrame(.1);up('KeyW');
  const moved=new e.T.Vector3(e.x-before[0],0,e.z-before[1]);
  assert(moved.length()>.1,label+' can walk forward immediately');
  assert(moved.normalize().dot(look)>1-1e-8,label+' forward follows the view');
  const after=e.grid([e.x,e.z]);assert(Math.hypot(after[0]-car.x,after[1]-car.z)*e.SCALE>distance+.1,label+' forward increases vehicle separation');
  assert.equal(e.carContains(car,...after,e.y),false,label+' stays outside the vehicle');
  checks.push({profile,route,heading});
 }
}
const snapshot=car=>JSON.stringify({x:e.x,z:e.z,y:e.y,eyeY:e.eyeY,yaw:e.yaw,pitch:e.pitch,driving:e.driving,car,driver:e.motors.driver});
const rejected=[];
for(const reason of ['moving','reversing','airborne','hover','landing','blocked','late-obstruction','not-ready']){
 const {car}=enter('DeLorean');
 if(reason==='moving')car.speed=1;
 if(reason==='reversing')car.speed=-1;
 if(reason==='airborne')car.airborne=true;
 if(reason==='hover'||reason==='landing')car.flightMode=reason;
 if(reason==='blocked')e.otherObstacle=()=>true;
 if(reason==='late-obstruction'){let probes=0;e.otherObstacle=()=>++probes===7}
 if(reason==='not-ready')e.ready=false;
 const before=snapshot(car);key('Space');up('Space');
 assert.equal(snapshot(car),before,reason+' rejection preserves position, facing and vehicle state');
 rejected.push(reason);
}
const hash=value=>createHash('sha256').update(value).digest('hex');
const sourceHashes={};
for(const name of ['walk.mjs','driving.mjs','plan.mjs'])sourceHashes['dist/'+name]=hash(await readFile(new URL('../dist/'+name,import.meta.url)));
const result={release:140,status:'PASS',successfulExits:checks.length,profiles,headings:headings.length,routes:Object.keys(routes),rejected,
 actualSpaceBinding:true,actualExitButton:true,actualSafeExitSelector:true,actualThreeCamera:true,actualWalkingFrame:true,
 toggleCarSha256:hash(controller('toggleCar')),sourceHashes};
if(process.argv[2])await writeFile(process.argv[2],JSON.stringify(result,null,2)+'\n');
console.log(JSON.stringify(result));
