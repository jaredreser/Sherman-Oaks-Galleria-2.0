// Exercise the reusable ramp's real deck, placement gates, occupied-ramp
// protection, era visibility, and merged render geometry without a browser.
import assert from 'node:assert/strict';
import * as T from '../dist/vendor/three.module.min.js';
import {createVehicleRampState,vehicleRampSpec,rampPoint,rampLocal,rampIntersectsFootprint} from '../dist/vehicle-ramp-plan.mjs';
import {createRampModel} from '../dist/vehicle-ramp.mjs';

const {scale,length,width,height}=vehicleRampSpec;
const close=(a,b,tolerance=1e-6)=>assert(Math.abs(a-b)<=tolerance,`${a} differs from ${b}`);
const van=(overrides={})=>({x:650,z:850,y:0,yaw:0,speed:0,pitch:0,airborne:false,
 body:{halfLength:2.7,halfWidth:1.22,height:2.55},...overrides});
const clear=(floor=0)=>({floorAt:()=>floor,blocked:()=>false,occupied:()=>false});
const at=(ramp,along,side=0,y)=>({...rampPoint(ramp,along,side),y:y??ramp.y+ramp.height*along/ramp.length});
let sampledDecks=0,placementCases=0;

for(const yaw of [0,Math.PI/2,Math.PI,-Math.PI/2,.37,1.24,-2.1,Math.PI*4+.73]){
 for(const base of [0,-.11]){
  const state=createVehicleRampState(),car=van({yaw,y:base});
  const result=state.deploy(car,clear(base));
  assert(result.ok,result.message);placementCases++;
  const ramp=state.current,entry=rampLocal(ramp,car.x,car.z);
  close(entry.along,-(car.body.halfLength+vehicleRampSpec.bumperGap));close(entry.side,0);
  close(ramp.y,base);
  // Walk and drive from the exact low edge all the way to the top in ordinary
  // motion steps. A broad vehicle can sample both wheels on the same deck.
  for(const vehicle of [false,true]){
   let previous=base;
   for(let step=0;step<=100;step++){
    const along=length*step/100;
    for(const side of [-1.22,0,1.22]){
     const p=at(ramp,along,side),support=state.heightAt(p.x,p.z,previous,{vehicle});
     assert(Number.isFinite(support),'The incline must remain continuously traversable');
     close(support,base+height*step/100);sampledDecks++;
    }
    const p=at(ramp,along);previous=state.surfaceAt(p.x,p.z);
   }
   for(let step=100;step>=0;step--){
    const p=at(ramp,length*step/100);previous=state.heightAt(p.x,p.z,previous,{vehicle});
    assert(Number.isFinite(previous),'The ramp must be traversable in reverse');
   }
   close(previous,base);
  }
  const end=at(ramp,length),outside=at(ramp,length/2,width/2+.02);
  assert.equal(state.heightAt(end.x,end.z,base,{vehicle:true}),null,'The tall back cannot be entered from the ground');
  assert.equal(state.heightAt(end.x,end.z,base),null,'The tall back must also block a pedestrian');
  close(state.heightAt(end.x,end.z,base,{probe:true}),base+height);
  assert.equal(state.surfaceAt(outside.x,outside.z),undefined,'Support must not spill invisibly beyond the deck');
  assert.equal(state.solidHeight(outside.x,outside.z),undefined);
  close(state.solidHeight(end.x,end.z),base+height);
  const launched=state.transition(at(ramp,length-.04),at(ramp,length+.04));
  assert(launched?.launch,'Driving across the high edge must expose a launch transition');
  close(launched.surfaceY,base+height);close(launched.grade,height/length);
  assert.equal(state.transition(at(ramp,length-.04,0,base),at(ramp,length+.04,0,base)),null,
   'Ground-level traffic must not get a free launch from crossing the footprint');
  assert.equal(state.transition(at(ramp,.04),at(ramp,-.04)),null,'The entry lip must not launch cars');
  assert.equal(state.transition(at(ramp,length-.04,width/2-.01),at(ramp,length+.04,width/2+.05)),null);
 }
}

const state=createVehicleRampState(),initial=state.deploy(van(),clear());
assert(initial.ok);
const first=state.current,revision=state.revision;
const rejected=(car,environment,code)=>{
 const result=state.deploy(car,environment);assert(!result.ok);assert.equal(result.code,code,result.message);
 assert.equal(state.current,first,'A failed replacement must keep the old physical ramp');
 assert.equal(state.revision,revision,'A failed placement must not alter render state');placementCases++;
};
rejected(van({speed:.61}),clear(),'moving');
rejected(van({airborne:true}),clear(),'airborne');
rejected(van({pitch:.2}),clear(),'airborne');
rejected(van({y:4.5}),clear(),'ground-only');
rejected(van({x:NaN}),clear(),'invalid');
rejected(van(),{},'checks-unavailable');
rejected(van(),{...clear(),floorAt:()=>null},'uneven');
rejected(van(),{...clear(),floorAt:(_x,z)=>z<first.z-3/scale?.15:0},'uneven');
rejected(van(),{...clear(),blocked:(_x,z)=>z<first.z-5/scale},'blocked');
rejected(van(),{...clear(),occupied:()=>true},'occupied');
rejected(van({x:1496,yaw:Math.PI/2}),clear(),'bounds');
rejected(van(),{...clear(),bounds:[0,0,1,1]},'bounds');
rejected(van({x:750}),{...clear(),occupied:ramp=>ramp===first},'old-occupied');
assert(!state.clear({occupied:()=>true}).ok,'An occupied ramp cannot be removed');
assert.equal(state.current,first);
assert(!state.clear().ok,'Removing a ramp requires an explicit occupancy check');

// Exact overlap checks catch vehicles and people whose centres are outside the
// ramp. Also check all four SAT axes using rotated nearby/overlapping bodies.
for(const yaw of [0,.7,Math.PI/2,2.4]){
 const ramp={...first,yaw};
 let p=at(ramp,length/2,width/2+.2);
 assert(rampIntersectsFootprint(ramp,p.x,p.z,.4,.4,yaw),'A person touching the side needs clearance');
 p=at(ramp,length+2.5);
 assert(rampIntersectsFootprint(ramp,p.x,p.z,1.1,2.6,yaw),'Vehicle overhangs must count as occupied');
 p=at(ramp,length+3.1);
 assert(!rampIntersectsFootprint(ramp,p.x,p.z,1.1,2.6,yaw));
 p=at(ramp,length/2,width/2+1.5);
 assert(rampIntersectsFootprint(ramp,p.x,p.z,.7,2.6,yaw+Math.PI/2));
 p=at(ramp,length+4,width/2+4);
 assert(!rampIntersectsFootprint(ramp,p.x,p.z,1.1,2.6,yaw+.8));
}

// A real bystander callback protects both the new footprint and the previous
// ramp, including an occupant standing at the raised tip.
let occupant=at(first,length-.1);
const withPerson={...clear(),occupied:ramp=>occupant.y>=ramp.y-.2&&occupant.y<=ramp.y+ramp.height+.3&&
 rampIntersectsFootprint(ramp,occupant.x,occupant.z,.32,.32)};
assert.equal(state.deploy(van({x:750}),withPerson).code,'old-occupied');
occupant={x:1000,z:1000,y:0};
assert(state.deploy(van({x:750}),withPerson).ok);
const shared=state.current;
for(const era of ['photo','modern','brick']){state.setEra(era);assert.equal(state.current,shared)}
state.setEra('wilderness');assert.equal(state.current,null);assert.equal(state.stored,shared);
assert.equal(state.surfaceAt(shared.x,shared.z),undefined);
assert.equal(state.deploy(van(),clear()).code,'era');
state.setEra('photo');assert.equal(state.current,shared);

// Raycast the actual visible model against the terrain contract. This catches
// yaw sign, grid-to-world scaling, and geometric deck slopes that unit tests of
// the plan alone cannot establish.
const scene=new T.Scene(),model=createRampModel(scene,state);
assert.equal(scene.children.length,1);
assert.equal(model.root.userData.stats.meshes,1);assert.equal(model.root.userData.stats.textures,0);
assert(model.root.userData.stats.geometryBytes<60000,'The static reusable ramp should stay inexpensive');
const mesh=model.root.children[0],geometry=mesh.geometry,material=mesh.material;
const ray=new T.Raycaster(),from=new T.Vector3(),down=new T.Vector3(0,-1,0);
let raycasts=0;
for(const yaw of [0,.73,Math.PI/2,-2.1]){
 assert(state.deploy(van({x:750,yaw}),clear()).ok);model.sync();scene.updateMatrixWorld(true);
 for(const along of [.06,1.01,3.37,6.14,8.94])for(const side of [-1.3,.13,1.3]){
  const p=at(state.current,along,side),expected=state.surfaceAt(p.x,p.z);
  from.set((p.x-150)*scale,8,(p.z-195)*scale);ray.set(from,down);
  const hits=ray.intersectObject(model.root,true);
  assert(hits.length>0,'The physically walkable deck must exist in the visible model');
  close(hits[0].point.y,expected,.004);raycasts++;
 }
}
for(let i=0;i<30;i++){
 assert(state.deploy(van({x:750+i,yaw:i*.1}),clear()).ok);model.sync();
 assert.equal(model.root.children.length,1);assert.equal(mesh.geometry,geometry);assert.equal(mesh.material,material);
}
state.setEra('wilderness');model.sync();assert(!model.root.visible);
state.setEra('modern');model.sync();assert(model.root.visible);
assert(state.clear({occupied:()=>false}).ok);model.sync();assert(!model.root.visible);
model.dispose();model.dispose();assert.equal(scene.children.length,0);

console.log(JSON.stringify({ok:true,placementCases,sampledDecks,raycasts,render:model.root.userData.stats}));
