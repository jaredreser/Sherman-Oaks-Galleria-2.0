// Focused regression check for the two drivable film vehicles. This exercises
// production geometry, placement, body-sized collision and the shared fleet.
import assert from 'node:assert/strict';
import * as T from '../dist/vendor/three.module.min.js';
import {SCALE,RISE,heightAt} from '../dist/plan.mjs';
import {inRect,pointInOutline} from '../dist/district-plan.mjs';
import {camarillo,freewayDeck} from '../dist/freeway-plan.mjs';
import {executiveTower,towerLocal} from '../dist/executive-tower-plan.mjs';
import {movieVehicleHomes,movieVehicleStops,movieVehicleAprons} from '../dist/movie-vehicles-plan.mjs';
import {createMotorcars} from '../dist/motorcars.mjs';
import {createDriveState,advanceCar,carBody,carContains,carExitPoint,canEnterCar,nearestParkedCar,fleetHomes} from '../dist/driving.mjs';
import {filmObstacle} from '../dist/movie-locations.mjs';
import {modernSiteObstacle} from '../dist/modern-galleria-plan.mjs';
import {parkingDriveFloor} from '../dist/lower-plaza-plan.mjs';
import {garageDeckRise} from '../dist/north-garage-stairs.mjs';

const tick=1/60,eras=['brick','photo','modern'];
const distance=(a,b)=>Math.hypot(a.x-b.x,a.z-b.z)*SCALE;
const point=(car,along,side=0)=>[
 car.x+(Math.sin(car.yaw)*along+Math.cos(car.yaw)*side)/SCALE,
 car.z+(-Math.cos(car.yaw)*along+Math.sin(car.yaw)*side)/SCALE
];
const local=(car,x,z)=>{
 const dx=(x-car.x)*SCALE,dz=(z-car.z)*SCALE;
 return [dx*Math.sin(car.yaw)-dz*Math.cos(car.yaw),dx*Math.cos(car.yaw)+dz*Math.sin(car.yaw)];
};
function obstacle(era,fleet,except=-1){
 return (x,z,h)=>(era==='modern'?modernSiteObstacle(x,z,h):filmObstacle(x,z,h,era))||
  fleet.some((car,i)=>i!==except&&carContains(car,x,z,h));
}
function footRoute(points,era,fleet){
 let h=0;
 for(let j=1;j<points.length;j++){
  const a=points[j-1],b=points[j],count=Math.ceil(Math.hypot(b[0]-a[0],b[1]-a[1])/.35);
  for(let i=1;i<=count;i++){
   const p=a.map((v,k)=>v+(b[k]-v)*i/count),next=heightAt(...p,h,0,era==='brick',era==='modern');
   assert(Number.isFinite(next)&&Math.abs(next-h)<.34,`${era}: walking route blocked at ${p}`);
   assert(!obstacle(era,fleet)(...p,next),`${era}: a parked vehicle or fixture blocks the walking route at ${p}`);
   h=next;
  }
 }
 return h;
}

assert.equal(movieVehicleHomes.length,2);
assert.equal(new Set(movieVehicleHomes.map(h=>h.id)).size,2);
for(const [i,home] of movieVehicleHomes.entries()){
 const slot=fleetHomes.findIndex(h=>h.id===home.id),car=createDriveState(home),body=carBody(car);
 assert(slot>=0,home.name+' is missing from the drivable fleet');
 assert.equal(fleetHomes.filter(h=>h.id===home.id).length,1,home.name+' is duplicated');
 assert.deepEqual(car.body,home.body,'The drive state must retain its larger profile');
 assert(movieVehicleStops.some(stop=>stop.vehicleId===home.id),'Missing live vehicle directory destination');
 for(const along of [-body.halfLength+.025,body.halfLength-.025]){
  assert(carContains(car,...point(car,along),body.height-.025),'The long front and rear must collide');
 }
 for(const side of [-body.halfWidth+.025,body.halfWidth-.025]){
  assert(carContains(car,...point(car,0,side),0),'The full body width must collide');
 }
 for(const direction of [-1,1]){
  assert(!carContains(car,...point(car,direction*(body.halfLength+.025)),0));
  assert(!carContains(car,...point(car,0,direction*(body.halfWidth+.025)),0));
 }
 assert(!carContains(car,car.x,car.z,body.height+.025));
 for(const along of [-body.halfLength,body.halfLength])for(const side of [-body.halfWidth,body.halfWidth]){
  assert(inRect(...point(car,along,side),movieVehicleAprons[i]),'The complete vehicle must fit on its paved apron');
 }
}
const ecto=movieVehicleHomes.find(h=>h.id==='ecto-1'),van=movieVehicleHomes.find(h=>h.id==='a-team-van');
assert(ecto.p[0]+ecto.body.halfWidth/SCALE<freewayDeck.west-12,'Ecto-1 must be west of the tunnel mouth');
const backOfTower=Math.max(...executiveTower.outline.map(p=>towerLocal(...p)[1]));
const vanCar=createDriveState(van);
for(const along of [-van.body.halfLength,van.body.halfLength])for(const side of [-van.body.halfWidth,van.body.halfWidth]){
 const p=point(vanCar,along,side);
 assert(towerLocal(...p)[1]>backOfTower,'The van must stand behind the tower');
 assert(!pointInOutline(...p,executiveTower.outline)&&!pointInOutline(...p,executiveTower.garage),'The van must clear the tower and its garage');
}

let trips=0,bumperChecks=0;
for(const era of eras){
 const fleet=fleetHomes.map(createDriveState),initial=fleet.map(car=>({...car}));
 for(const home of movieVehicleHomes){
  const slot=fleetHomes.findIndex(h=>h.id===home.id),car=fleet[slot],blocked=obstacle(era,fleet,slot),modern=era==='modern';
  const pickup=carExitPoint(car,era==='brick',blocked,false,modern);
  assert(pickup,`${era}: ${home.name} needs an unobstructed door`);
  assert(!carContains(car,...pickup.p,pickup.height),'Pickup must be outside the actual body');
  assert(canEnterCar(car,...pickup.p,pickup.height));
  assert.equal(nearestParkedCar(fleet,...pickup.p,pickup.height),slot);
  const start={...car};
  for(let frame=0;frame<110;frame++)advanceCar(car,{forward:true},tick,era==='brick',blocked,false,modern);
  assert(distance(car,start)>3,`${era}: ${home.name} cannot drive forward out of its space`);
  for(let frame=0;frame<100;frame++)advanceCar(car,{brake:true},tick,era==='brick',blocked,false,modern);
  assert.equal(car.speed,0,'Space/brake must stop the larger vehicle');
  const exit=carExitPoint(car,era==='brick',blocked,false,modern);
  assert(exit,`${era}: ${home.name} needs an exit after driving`);
  assert(!carContains(car,...exit.p,exit.height),'Exit must be outside the new vehicle body');
  assert.equal(nearestParkedCar(fleet,...exit.p,exit.height),slot,'The moved vehicle must be selectable again');
  assert(!carContains(car,start.x,start.z,start.y),'The old parking space must be released');
  assert(carContains(car,car.x,car.z,car.y),'The moved body must collide at its new position');
  Object.assign(car,start);trips++;

  // Force both side doors unavailable. The rear fallback must clear the full
  // ambulance/van length and remain within the matching pickup radius.
  const sideBlocked=(x,z,h)=>blocked(x,z,h)||Math.abs(local(car,x,z)[1])>carBody(car).halfWidth*.8;
  const endExit=carExitPoint(car,era==='brick',sideBlocked,false,modern);
  assert(endExit,`${era}: ${home.name} needs an end exit when both sides are blocked`);
  assert(Math.abs(local(car,...endExit.p)[0])>carBody(car).halfLength+.45);
  assert(!carContains(car,...endExit.p,endExit.height));assert(canEnterCar(car,...endExit.p,endExit.height));

  // A full-height barrier just beyond each bumper catches use of the old
  // coupe length in bodyGround, even if carContains was updated separately.
  for(const direction of [-1,1]){
   const test=createDriveState(home),barrier=carBody(test).halfLength+.55;
   const wall=(x,z,h)=>blocked(x,z,h)||direction*local(start,x,z)[0]>=barrier;
   for(let frame=0;frame<180;frame++)advanceCar(test,{forward:direction===1,reverse:direction===-1},tick,era==='brick',wall,false,modern);
   const moved=direction*local(start,test.x,test.z)[0];
   if(home.id==='ecto-1'){
    assert(moved>barrier,'Automatic ghost drive must pass the full-height barrier');
    assert.equal(test.y,0,'Ghost drive remains on the flat ground plane');continue;
   }
   assert(moved>.40&&moved<=.551,`${era}: ${home.name} ${direction===1?'front':'rear'} stopped ${moved} m from its start`);
   assert.equal(test.speed,0,'The real bumper must stop at the barrier');bumperChecks++;
  }
 }
 assert.deepEqual(fleet,initial,'Driving one film vehicle must not move another parked car');
 const stop=movieVehicleStops.find(p=>p.vehicleId===ecto.id);
 const mouth=[freewayDeck.west-14,camarillo.center],turn=[stop.p[0],camarillo.center];
 footRoute([mouth,turn,stop.p],era,fleet);
 if(era==='brick')footRoute([[freewayDeck.east+26,camarillo.center],mouth],era,fleet);
}

// Actual buildNorthArrival geometry has 2.65 m beneath a flat deck, 2.72 m
// between ramp flights, and a 2.165 m south pedestrian header. P1 starts at
// about 2.80 m of covered-ramp clearance, then has 2.85 m interior beams.
// Drive toward each obstruction so the gate must stop the leading body edge,
// while the same route remains available to vehicles that really fit.
const clearanceRoutes=[
 {name:'north garage west gate',p:[-76,-117],yaw:Math.PI/2,y:0,arrived:c=>c.x>-25,pass:['coupe','A-Team van']},
 {name:'north garage pedestrian header',p:[116,-64],yaw:0,y:0,arrived:c=>c.z<-96,pass:['coupe']},
 {name:'beneath the first garage ramp',p:[80,-123],yaw:Math.PI,y:0,arrived:c=>c.z>-94,pass:['coupe']},
 {name:'P1 covered ramp entrance',p:[61,360],yaw:0,y:parkingDriveFloor(360,RISE),arrived:c=>c.z<315,pass:['coupe','A-Team van']},
 {name:'P1 structural beam',p:[118,280],yaw:Math.PI/2,y:-RISE,arrived:c=>c.x>148,pass:['coupe','A-Team van']}
];
const profiles=[{profile:'coupe'},...movieVehicleHomes];let clearanceTrips=0;
for(const era of eras)for(const route of clearanceRoutes)for(const profile of profiles){
 const car=createDriveState({...profile,p:route.p,yaw:route.yaw,y:route.y});
 for(let frame=0;frame<360&&!route.arrived(car);frame++)advanceCar(car,{forward:true},tick,era==='brick',()=>false,false,era==='modern');
 const fits=profile.id==='ecto-1'||route.pass.includes(profile.profile);
 assert.equal(route.arrived(car),fits,`${era}: ${profile.profile} ${fits?'must fit':'must stop before'} ${route.name}`);
 if(!fits){
  assert.equal(car.speed,0,'A low ceiling must stop the vehicle');
  if(route.name==='north garage west gate')assert(car.x+carBody(car).halfLength/SCALE<=-49+.03,'The long front must stop outside the slab edge');
 }
 clearanceTrips++;
}
const natural=createDriveState({...ecto,p:[-76,-117],yaw:Math.PI/2,y:0});
for(let frame=0;frame<180;frame++)advanceCar(natural,{forward:true},tick,true,()=>false,true);
assert(natural.x>-25,'Invisible garage ceilings must not affect the natural landscape');

// Follow the real first ascent and the full P1 descent, elbow and parking aisle
// with the van's longer wheelbase. These are keyboard inputs, not moved poses.
const ascent=Array.from({length:131},(_,i)=>[-20+i,-98.5]),p1=[];
for(let z=360;z>=299;z--)p1.push([61,z]);
for(let i=1;i<=32;i++){const a=-Math.PI/2+i*Math.PI/64;p1.push([80+19*Math.sin(a),299-19*Math.cos(a)])}
for(let x=81;x<=146;x++)p1.push([x,280]);
for(const era of eras)for(const route of [
 {path:ascent,yaw:Math.PI/2,y:0,end:garageDeckRise},
 {path:p1,yaw:0,y:parkingDriveFloor(360,RISE),end:-RISE}
]){
 const car=createDriveState({...van,p:route.path[0],yaw:route.yaw,y:route.y});let nearest=0;
 for(let frame=0;frame<6000&&nearest<route.path.length-3;frame++){
  const d=j=>Math.hypot(route.path[j][0]-car.x,route.path[j][1]-car.z);
  while(nearest+1<route.path.length&&d(nearest+1)<=d(nearest))nearest++;
  const [x,z]=route.path[Math.min(nearest+9,route.path.length-1)],dx=x-car.x,dz=z-car.z;
  const direction=Math.atan2(dx,-dz)-car.yaw,error=Math.atan2(Math.sin(direction),Math.cos(direction));
  const curvature=2*Math.sin(error)/(Math.hypot(dx,dz)*SCALE),lock=.65-.39*Math.min(1,Math.abs(car.speed)/18);
  const turn=Math.atan(carBody(car).wheelbase*curvature)/lock;
  advanceCar(car,{forward:car.speed<2.5,brake:car.speed>3.5,right:Math.max(0,Math.min(1,turn)),left:Math.max(0,Math.min(1,-turn))},tick,era==='brick',()=>false,false,era==='modern');
 }
 assert(nearest>=route.path.length-3,`${era}: the van must complete its ordinary parking route`);
 assert(Math.abs(car.y-route.end)<.01,'The van must reach the correct parking level');
 for(let frame=0;frame<100;frame++)advanceCar(car,{brake:true},tick,era==='brick',()=>false,false,era==='modern');
 assert(carExitPoint(car,era==='brick',()=>false,false,era==='modern'),'The van must be able to leave its cabin after parking');
}

// Rendering adapters only support the existing DeLorean dashboard canvas.
// The new models themselves must add no canvas or downloaded texture assets.
let canvases=0;
globalThis.document={createElement(tag){
 assert.equal(tag,'canvas');canvases++;
 return {width:0,height:0,getContext:()=>({fillRect(){},fillText(){},beginPath(){},moveTo(){},lineTo(){},fill(){}})};
}};
const scene=new T.Scene(),motors=createMotorcars(scene),fleet=scene.getObjectByName('Galleria motorcars');
const ordinary=fleet.children.find(n=>n.isMesh&&!n.isInstancedMesh),stats=[];
assert(ordinary,'An ordinary car must supply the shared material');
const movieRoots=movieVehicleHomes.map(home=>{
 const root=fleet.getObjectByName(home.name);assert(root,home.name+' has no visible model');
 assert(root.visible);assert.equal(root.rotation.order,'YXZ');
 const meshes=[];root.traverse(n=>{assert(!n.isLight,'Film vehicles must not add dynamic lights');if(n.isMesh)meshes.push(n)});
 assert.equal(meshes.length,1,'Each new vehicle should use one merged mesh');
 const mesh=meshes[0],geometry=mesh.geometry;
 assert.equal(mesh.material,ordinary.material,'Film vehicles must reuse the ordinary fleet material');
 for(const value of Object.values(mesh.material))assert(!value?.isTexture,'Film models must not add textures');
 for(const attribute of Object.values(geometry.attributes))assert(attribute.array.every(Number.isFinite),'Mesh attributes must be finite');
 geometry.computeBoundingBox();const box=geometry.boundingBox,body=home.body;
 assert(box.min.y>=-.001&&box.max.y<=body.height+.001,home.name+' visible height exceeds its body profile');
 assert(Math.max(Math.abs(box.min.x),Math.abs(box.max.x))<=body.halfWidth+.001,home.name+' visible width exceeds its collision profile');
 assert(Math.max(Math.abs(box.min.z),Math.abs(box.max.z))<=body.halfLength+.001,home.name+' visible bumpers exceed its collision profile');
 const triangles=geometry.attributes.position.count/3,bytes=Object.values(geometry.attributes).reduce((sum,a)=>sum+a.array.byteLength,0);
 stats.push({name:home.name,meshes:meshes.length,triangles,geometryBytes:bytes,textures:0});return root;
});
assert.equal(canvases,1,'Only the existing DeLorean dashboard should allocate a canvas');
assert(stats.reduce((sum,s)=>sum+s.geometryBytes,0)<1_000_000,'The two decorative vehicles must stay below 1 MB of vertex attributes');
for(const era of eras){motors.setEra(era);for(const root of movieRoots)assert(root.visible)}
motors.setWilderness(true);
const carRoots=fleet.children.filter(n=>!n.isInstancedMesh);
assert.deepEqual(carRoots.filter(n=>n.visible).map(n=>n.name),['DeLorean time machine'],'Only the DeLorean remains in the 1880s');
for(const root of movieRoots)assert.equal(root.visible,false);
const shadow=fleet.getObjectByName('Tire contact shadows'),matrix=new T.Matrix4();
for(const home of movieVehicleHomes){shadow.getMatrixAt(fleetHomes.indexOf(home),matrix);assert.equal(matrix.elements[0],0);assert.equal(matrix.elements[10],0)}
motors.setWilderness(false);for(const root of movieRoots)assert(root.visible,'Returning to the built eras must restore both vehicles');
console.log(`Film vehicles passed: ${trips} pickup/drive/brake/exit/reentry trips, ${bumperChecks} full-body bumper stops, reachable west tunnel approach, and clear rear-tower placement.`);
console.log(`Parking headroom passed: ${clearanceTrips} size-specific approaches to garage slabs, low headers, the first ramp and P1 beams; natural landscape remains clear.`);
console.log('Van parking routes passed: first north-garage ascent and full P1 ramp/turn/aisle with safe exits in all three built eras.');
console.log('Visible models passed: one merged mesh each, shared material, zero new textures, collision bounds enclosing all geometry, and only the DeLorean visible in the 1880s.');
console.log(JSON.stringify(stats));
