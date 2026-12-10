import assert from 'node:assert/strict';
import * as T from '../dist/vendor/three.module.min.js';
import {SCALE,world} from '../dist/plan.mjs';
import {createWilderness,wildernessTrees,wildernessHeightAt,wildernessObstacle,wildernessArrival,wildernessBounds,wildernessCarHome,wildernessSolidHeight} from '../dist/wilderness.mjs';
import {wildernessCabins,wildernessTipis,wildernessTuleDwellings,wildernessGeneralStore,wildernessCreek,wildernessRiver,distanceToWildernessPath,wildernessLocal,wildernessPoint,wildernessStoreBoxes} from '../dist/wilderness-plan.mjs';
import {createDriveState,carContains,carExitPoint,canEnterCar} from '../dist/driving.mjs';
import {venturaTrailZ,venturaTrailHalfWidth,trailSign} from '../dist/ventura-trail.mjs';
import {createMallLighting} from '../dist/mall-lighting.mjs';

const [west,north,east,south]=wildernessBounds;
for(const point of [[west,north],[east,south],[200,200],wildernessArrival.p])assert.equal(wildernessHeightAt(...point),0);
for(const point of [[west-.01,north],[east,south+.01],[NaN,0]])assert.equal(wildernessHeightAt(...point),null);
assert(wildernessTrees.length>100&&wildernessTrees.length<400,'The expanded landscape retains oak groves with substantially fewer than the previous 570 trees.');
assert.equal(wildernessCabins.length,10,'Exactly ten cabins populate the landscape');
assert.equal(wildernessTipis.length,4,'Four of the existing teepees remain');
assert.equal(wildernessTuleDwellings.length,6,'Six traditional tule domes join the landscape');
assert.equal(distanceToWildernessPath(...wildernessCreek.points.at(-1),wildernessRiver.points),0,'The tributary joins the natural LA River');
assert(distanceToWildernessPath(...wildernessArrival.p,wildernessCreek.points)<20,'The creek passes near the arrival');
// The natural arrival is on the trail, three metres south of the readable sign.
// Its immediate surroundings must permit walking without a modern garage bay.
const [arrivalX,arrivalZ]=wildernessArrival.p;
assert.equal(arrivalZ,venturaTrailZ(arrivalX));
assert(Math.abs(Math.hypot(arrivalX-trailSign.x,arrivalZ-trailSign.z)*SCALE-3)<1e-9);
for(let dx=-1;dx<=1;dx+=.25)for(let dz=-1;dz<=1;dz+=.25){
 const point=[arrivalX+dx/SCALE,arrivalZ+dz/SCALE];
 assert.equal(wildernessHeightAt(...point),0);
 assert.equal(wildernessObstacle(...point,0,.3),false,'The arrival has a clear walking footprint');
}
assert.equal(wildernessTrees.filter(t=>Math.hypot(t.x-arrivalX,t.z-arrivalZ)*SCALE<20).length,0,'The immediate arrival has open sightlines');
const timeMachine=createDriveState(wildernessCarHome),door=carExitPoint(timeMachine,false,wildernessObstacle,true,false);
assert(door,'The 1800s DeLorean has a clear door and exit');
assert(canEnterCar(timeMachine,...door.p,door.height));
assert(Math.hypot(timeMachine.x-arrivalX,timeMachine.z-arrivalZ)*SCALE<5,'The time machine is visibly beside the arrival');
assert(!carContains(timeMachine,arrivalX,arrivalZ,0,.3),'The visitor never spawns inside the car');
for(const object of [...wildernessCabins,...wildernessTipis,...wildernessTuleDwellings]){
 assert(wildernessObstacle(...object.p,0),'The visible '+object.id+' blocks ground movement');
 assert(!wildernessObstacle(...object.p,(object.poleHeight??object.height)+1),'No invisible wall extends above '+object.id);
 assert(wildernessSolidHeight(...object.p)>2,'Flight sees the visible '+object.id);
}
const store=wildernessGeneralStore;
assert(store.p[0]<463&&store.p[1]<venturaTrailZ(store.p[0]),'The general store occupies the Galleria side of future Sepulveda and Ventura');
const originalDistance=Math.hypot(440-arrivalX,524-arrivalZ)*SCALE;
const storeDistance=Math.hypot(store.p[0]-arrivalX,store.p[1]-arrivalZ)*SCALE;
assert(Math.abs(storeDistance-originalDistance/2)<1e-8,'The store is half its former distance from the unchanged arrival');
assert.deepEqual(wildernessArrival.target,store.entrance,'The first view aims at the welcoming storefront');
const arrivalInStore=wildernessLocal(store,arrivalX,arrivalZ);
assert(Math.abs(arrivalInStore[0])<1e-8&&arrivalInStore[1]>0,'The store front faces the arrival directly');
for(const path of [store.accessPath,[wildernessArrival.p,store.approach]])for(let j=1;j<path.length;j++)for(let i=0;i<=100;i++){
 const u=i/100,p=path[j-1].map((v,k)=>v+(path[j][k]-v)*u);
 assert.equal(wildernessObstacle(...p,0,.3),false,'The rotated store has a clear approach from the trail and the arrival');
}
for(let i=0;i<=80;i++){
 const u=i/80,p=store.approach.map((v,k)=>v+(store.interior[k]-v)*u);
 assert.equal(wildernessHeightAt(...p),0);
 assert.equal(wildernessObstacle(...p,0,.3),false,'The general store entrance and interior approach are continuously walkable');
}
for(const box of wildernessStoreBoxes){
 if(box.fixture)continue;
 const p=wildernessPoint(store,box.p[0],box.p[2]);
 assert(wildernessObstacle(...p,box.p[1]),'Walking collision follows the rotated visible store walls');
}
assert(wildernessSolidHeight(...store.p)>=store.roofHeight,'Flight collision follows the relocated roof');
const tree=wildernessTrees.find(t=>!t.distant);
assert(wildernessObstacle(tree.x,tree.z,0),'Visible tree trunk blocks movement.');
assert(!wildernessObstacle(tree.x,tree.z,tree.height+1),'A trunk does not create an invisible vertical wall.');
assert.equal(wildernessObstacle(tree.x+(tree.radius+.4)/SCALE,tree.z,0),false);
assert.equal(wildernessObstacle(tree.x+(tree.radius+.4)/SCALE,tree.z,0,.3),true);
for(let x=west;x<=east;x+=2){
 for(const side of [-1,0,1])assert.equal(wildernessObstacle(x,venturaTrailZ(x)+side*venturaTrailHalfWidth(x)/SCALE,0,.3),false,'The dirt path remains clear of trunks and the sign.');
}
assert(wildernessObstacle(trailSign.x,trailSign.z,0),'The visible sign blocks walking.');
assert(!wildernessObstacle(trailSign.x,trailSign.z,trailSign.y+trailSign.height/2+.1));

const labelText=[],makeCanvas=()=>({getContext:()=>({fillRect(){},fillText(text){labelText.push(text)}})});
const scene=new T.Scene(),landscape=createWilderness(scene,makeCanvas),count=landscape.root.children.length;
assert(labelText.some(text=>text.includes('Approximate route')),'The interpretive sign identifies the route as approximate.');
assert.equal(landscape.root.visible,false);
landscape.setVisible(true);assert.equal(landscape.root.visible,true);
landscape.setVisible(false);landscape.setVisible(true);
assert.equal(landscape.root.children.length,count,'Changing eras reuses the landscape without duplicating trees.');
assert.equal(scene.children.length,1);
let lights=0;landscape.root.traverse(o=>{if(o.isLight)lights++});
assert.equal(lights,0,'The landscape introduces no artificial lights.');
const [wx,wz]=world(wildernessArrival.p);
landscape.root.updateMatrixWorld(true);
const ground=landscape.root.getObjectByName('Open grassland');
const ray=new T.Raycaster(new T.Vector3(wx,10,wz),new T.Vector3(0,-1,0));
assert(Math.abs(ray.intersectObject(ground)[0].point.y)<1e-6,'Visible grass and walking collision share ground height.');
const path=landscape.root.getObjectByName('Approximate Ventura dirt path');
const [tx,tz]=world([trailSign.x,venturaTrailZ(trailSign.x)]);
ray.ray.origin.set(tx,10,tz);
assert(Math.abs(ray.intersectObject(path)[0].point.y-.035)<1e-6,'The dirt ribbon faces upward at its depth-stable surface above the grass.');
const [sx,sz]=world([trailSign.x,trailSign.z]);
const signRay=new T.Raycaster(new T.Vector3(wx,1.64,wz),new T.Vector3(sx-wx,trailSign.y-1.64,sz-wz).normalize());
const markerFace=landscape.root.getObjectByName('Trail marker south face');
assert(signRay.intersectObject(markerFace).length>0,'The trail marker remains readable from the unchanged arrival');
const storeGroup=landscape.root.getObjectByName('Ventura corner general store');
const storeSign=landscape.root.getObjectByName('General store painted sign');
const storeTarget=storeSign.getWorldPosition(new T.Vector3()),arrivalEye=new T.Vector3(wx,1.64,wz);
const storefrontRay=new T.Raycaster(arrivalEye,storeTarget.clone().sub(arrivalEye).normalize());
assert.equal(storefrontRay.intersectObject(landscape.root,true)[0]?.object,storeSign,'The actual sign faces the arrival with an unobstructed sightline');
const [gx,gz]=world(store.p);
assert(storeGroup.position.distanceTo(new T.Vector3(gx,0,gz))<1e-8);
assert(Math.abs(storeGroup.rotation.y-store.angle)<1e-8,'The rendered shop shares the collision orientation');
const camera=new T.PerspectiveCamera(wildernessArrival.fov,16/9,.1,1500);
const [vx,vz]=world(wildernessArrival.target);
camera.position.copy(arrivalEye);camera.rotation.set(wildernessArrival.pitch,-Math.atan2(vx-wx,wz-vz),0,'YXZ');camera.updateMatrixWorld(true);
const screen=storeTarget.clone().project(camera);
assert(Math.abs(screen.x)<.1&&Math.abs(screen.y)<.5&&screen.z<1,'The store sign is centered and visible in the initial camera view');

// Sightlines use the actual rendered surfaces, including the remaining trees.
// A building counts as visible if any upper-body sample is unobstructed from
// the arrival. Turning in place is allowed; no map movement is needed.
const viewRay=new T.Raycaster(),eye=new T.Vector3(wx,1.64,wz);
let visibleCabins=0,visibleTipis=0,visibleTuleDwellings=0;
function canSee(object){
 const samples=[[0,0,object.wallHeight?3.15:object.height*.65],[object.width?object.width*.30:object.radius*.45,0,object.wallHeight?2.45:object.height*.45],[-(object.width?object.width*.30:object.radius*.45),0,object.wallHeight?2.45:object.height*.45]];
 return samples.some(([dx,dz,h])=>{
  const [ox,oz]=world(object.p),target=new T.Vector3(ox+dx,h,oz+dz),delta=target.clone().sub(eye),distance=delta.length();
  viewRay.set(eye,delta.normalize());viewRay.far=distance-.4;
  const hit=viewRay.intersectObject(landscape.root,true)[0];
  // The final ~one half-footprint is the target's own front wall or canvas.
  return !hit||hit.distance>=distance-(object.depth?Math.hypot(object.depth,object.width)/2:object.radius)-.5;
 });
}
for(const cabin of wildernessCabins)if(canSee(cabin))visibleCabins++;
for(const tipi of wildernessTipis)if(canSee(tipi))visibleTipis++;
for(const dwelling of wildernessTuleDwellings)if(canSee(dwelling))visibleTuleDwellings++;
assert(visibleCabins+visibleTipis+visibleTuleDwellings>=14,'Most cabins and shelters are visible from the arrival: '+visibleCabins+' cabins, '+visibleTipis+' teepees and '+visibleTuleDwellings+' tule dwellings');
console.log('Arrival sightlines:',visibleCabins,'of 10 cabins,',visibleTipis,'of 4 teepees and',visibleTuleDwellings,'of 6 tule dwellings visible without moving.');

const litScene=new T.Scene(),renderer={shadowMap:{}},apply=createMallLighting(litScene,renderer);
const [hemi,sun,,fill,sky]=litScene.children;
apply('day','outdoor',false);
const modern={fill:fill.intensity,ground:hemi.groundColor.getHex(),target:sun.target.position.clone()};
const dayAtmosphere=sky.material;
assert.equal(dayAtmosphere.name,'Galleria atmosphere');
assert.equal(dayAtmosphere.uniforms.night.value,0);
apply('day','outdoor',false,true);
assert.equal(sky.material,dayAtmosphere,'Natural daylight uses the same visible sun and atmosphere as developed daylight.');
assert.equal(sky.material.uniforms.night.value,0);
assert.equal(fill.intensity,0,'The valley has no artificial window-light fill.');
assert.equal(sun.target.position.x,wx);assert.equal(sun.target.position.z,wz);
for(const mode of ['cloudy','night','sunset','xmas']){
 apply(mode,'outdoor',false,true);
 assert.equal(fill.intensity,0);
 if(mode==='xmas')assert.equal(sky.material.uniforms.daySun.value,0);
 else{
  assert.equal(sky.material,dayAtmosphere);
  assert.equal(sky.material.uniforms.night.value,mode==='night'?1:0);
  assert.equal(sky.material.uniforms.dusk.value,mode==='sunset'?1:0);
  assert.equal(sky.material.uniforms.cloudy.value,mode==='cloudy'?1:0);
 }
}
apply('day','outdoor',false);
assert.equal(fill.intensity,modern.fill);assert.equal(hemi.groundColor.getHex(),modern.ground);
assert(sun.target.position.equals(modern.target),'Returning to the modern era restores its shadow coverage.');
assert.equal(sky.material,dayAtmosphere);
assert.equal(sky.material.uniforms.night.value,0);
console.log('Verified sparse oak landscape, ten cabins, four teepees, six tule dwellings, connected creek, nearby DeLorean, walkable general store, clear dirt path, trail-side arrival, visible collisions, natural sunlight and modern lighting restoration.');
