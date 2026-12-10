import assert from 'node:assert/strict';
// A fresh in-memory browser store lets the real singleton persist passages.
const saved=new Map();globalThis.localStorage={getItem:key=>saved.get(key)??null,setItem:(key,value)=>saved.set(key,value)};
const [{scatteredHouses,scatteredHousePoint:point},{createDriveState,advanceCar,fleetHomes},
 {worldDamage,createWorldDamage,WORLD_DAMAGE_BOUNDS},{heightAt,SCALE}]=await Promise.all([
 import('../dist/scattered-houses-plan.mjs'),import('../dist/driving.mjs'),
 import('../dist/world-damage.mjs'),import('../dist/plan.mjs')]);

// Exercise the northern, western and eastern padded regions, plus an original
// southern cell. Every trip uses actual houses and the production controller.
const cases=[
 {id:'scattered-house-6-6',axis:'u',region:'north'},
 {id:'scattered-house-23-0',axis:'u',region:'west'},
 {id:'scattered-house-24-15',axis:'v',region:'east'},
 {id:'scattered-house-21-12',axis:'u',region:'legacy'},
 ...['5-0','7-2','7-3','5-5','7-0','9-2','7-4','7-5'].map(id=>({
  id:'scattered-house-'+id,axis:'u',region:'restored northwest '+id
 }))
].map(test=>{
 const h=scatteredHouses.find(h=>h.id===test.id);assert(h);
 assert(h.p[0]>WORLD_DAMAGE_BOUNDS[0]&&h.p[0]<WORLD_DAMAGE_BOUNDS[2]&&h.p[1]>WORLD_DAMAGE_BOUNDS[1]&&h.p[1]<WORLD_DAMAGE_BOUNDS[3]);
 const v=test.axis==='v',span=(v?h.depth:h.width)/2,at=t=>point(h,v?0:t,v?t:0);
 const start=at(-span-11),end=at(span+11),yaw=Math.atan2(end[0]-start[0],-(end[1]-start[1]));
 return {...test,h,span,at,start,end,yaw};
});
assert(cases[0].h.p[1]<-1550&&cases[1].h.p[0]<-1500&&cases[2].h.p[0]>1500);
const ordinary={profile:'sedan'},home=id=>fleetHomes.find(h=>h.id===id);
let frames=0,walkSamples=0,reloadSamples=0;
function driveToEnd(car,era,end){
 let closest=Infinity;
 for(let i=0;i<600&&closest>1.5;i++){
  advanceCar(car,{forward:true},1/60,era==='brick',()=>false,false,era==='modern');frames++;
  closest=Math.min(closest,Math.hypot(car.x-end[0],car.z-end[1])*SCALE);
 }
 return closest;
}
for(const era of ['brick','photo','modern']){
 worldDamage.setEra(era);
 for(const {h,span,at,start,end,yaw,region} of cases){
  const make=spec=>createDriveState({...spec,p:start,yaw});
  const before=make(ordinary);assert(driveToEnd(before,era,end)>span,region+': an ordinary car crosses an intact house');assert.equal(before.speed,0);
  const ghost=make(home('ecto-1'));assert(driveToEnd(ghost,era,end)<1.5,region+': Ecto cannot pass through the new house');assert.equal(ghost.y,0);assert(!worldDamage.clears(...h.p,0,1.7),'Ghost driving must not carve the house');
  const truck=make(home('optimus-prime'));assert(driveToEnd(truck,era,end)<1.5,region+': Optimus cannot smash through the new house');assert(worldDamage.clears(...h.p,0,3.9),'The truck-height opening is not recorded');
  const follower=make(ordinary);assert(driveToEnd(follower,era,end)<1.5,region+': an ordinary car cannot reuse the truck opening');
  for(let t=-span-2;t<=span+2;t+=.25){
   const p=at(t),floor=heightAt(...p,0,0,era==='brick',era==='modern');
   assert(Number.isFinite(floor)&&Math.abs(floor)<.04,'Walker meets a hidden wall in the visible opening');walkSamples++;
  }
 }
}
assert(worldDamage.flush());
const reloaded=createWorldDamage({storage:globalThis.localStorage,saveDelay:-1});
for(const era of ['brick','photo','modern']){
 reloaded.setEra(era);
 for(const {span,at} of cases)for(let t=-span-2;t<=span+2;t+=.25){
  const p=at(t);assert(reloaded.clears(...p,0,1.7),'A saved house opening no longer clears a walker');
  assert.equal(reloaded.floorAt(...p,0),0);assert(reloaded.surfaceRemoved(...p,1.7),'A saved house wall becomes visible again');reloadSamples++;
 }
}
reloaded.dispose();
console.log(JSON.stringify({eras:3,houses:cases.length,vehicleTrips:cases.length*12,controllerFrames:frames,walkSamples,reloadSamples}));
console.log('House powers passed: actual northern/western/eastern and legacy houses stop normal cars, Ecto crosses without damage, Optimus opens full-body passages, ordinary cars/walkers reuse them and every era survives save/reload.');
