// A local discovery journal. The catalog supplies stable IDs; names and
// unrevealed locations are not written to storage or needed for scoring.
import {vehicleUnlockSteps,isRewardVehicle,vehicleUnlocksAtPercent} from './vehicle-unlocks.mjs';
const version=2;
const groupCatalog=Object.freeze({
 areas:'areas',interactions:'interactions',props:'props',eggs:'eggs',cars:'cars',
 specialFound:'specials',specialDriven:'specials',eras:'eras',portals:'portals'
});
const groups=Object.keys(groupCatalog);
const labels=Object.freeze({
 areas:'Places explored',interactions:'Things to try',props:'Movie props',eggs:'Easter eggs',
 cars:'Cars driven',specials:'Specialty vehicles',travel:'Time travel and portals'
});
function defaultStorage(){try{return globalThis.localStorage||null}catch{return null}}
function catalogIds(items){
 return new Set((Array.isArray(items)?items:[]).map(item=>typeof item==='string'?item:item?.id)
  .filter(id=>typeof id==='string'&&id.length>0));
}

export function createExplorationProgress({catalog={},storage=defaultStorage(),
 storageKey='galleria-exploration-v1'}={}){
 const allowed=Object.fromEntries(groups.map(group=>[group,catalogIds(catalog[groupCatalog[group]])]));
 const found=Object.fromEntries(groups.map(group=>[group,new Set()]));
 const unlockedVehicles=new Set(),pendingUnlocks=[];
 let resetRevision=0;
 let dirty=false,persistenceSuspensions=0;
 let storageAvailable=!!storage&&typeof storage.getItem==='function'&&typeof storage.setItem==='function';
 let futureVersion=false;
 const ratio=(n,total)=>total===0?1:Math.min(1,n/total);
 const has=(group,id)=>Object.hasOwn(found,group)&&found[group].has(id);
 function encoded(){
  return JSON.stringify({version,
   discovered:Object.fromEntries(groups.map(group=>[group,[...found[group]]])),
   unlockedVehicles:vehicleUnlockSteps.filter(step=>unlockedVehicles.has(step.id)).map(step=>step.id)});
 }
 function flush(){
  if(persistenceSuspensions)return false;
  if(!dirty)return storageAvailable;
  if(futureVersion||!storage||typeof storage.setItem!=='function'){storageAvailable=false;return false}
  try{storage.setItem(storageKey,encoded());storageAvailable=true;dirty=false;return true}
  catch{storageAvailable=false;return false}
 }
 // A writable check uses the journal itself, rather than a temporary key.
 // Do not overwrite a journal produced by a newer version of the game.
 if(storageAvailable){
  try{
   const saved=storage.getItem(storageKey);
   let data=null;
   if(saved){try{data=JSON.parse(saved)}catch{/* Start a fresh, valid journal. */}}
   if(data&&Number.isFinite(data.version)&&data.version>version){futureVersion=true;storageAvailable=false}
   else{
    if(data?.version===1||data?.version===version){
     // Existing visits and driving records survive. Older unrestricted drives
     // do not bypass the new milestones; saved earned version-2 rewards do.
     for(const group of groups){
      const ids=data.discovered?.[group];
      if(Array.isArray(ids))for(const id of ids)if(allowed[group].has(id))found[group].add(id);
     }
     for(const id of found.specialDriven)found.specialFound.add(id);
     if(data.version===version&&Array.isArray(data.unlockedVehicles))
      for(const id of data.unlockedVehicles)if(isRewardVehicle(id))unlockedVehicles.add(id);
    }
    dirty=true;
   }
  }catch{storageAvailable=false}
 }
 // Catch up once from the restored discoveries, then persist the same IDs
 // that control availability. Merely granting a reward adds no discovery.
 reconcileUnlocks();flush();
 function discover(group,id){
  if(!Object.hasOwn(allowed,group)||!allowed[group].has(id))return false;
  let changed=false;
  if(!found[group].has(id)){found[group].add(id);changed=true}
  if(group==='specialDriven'&&!found.specialFound.has(id)){found.specialFound.add(id);changed=true}
  if(changed){dirty=true;reconcileUnlocks();flush()}
  return changed;
 }
 function scoring(){
  const counts=Object.fromEntries(groups.map(group=>[group,{found:found[group].size,total:allowed[group].size}]));
  const count=group=>counts[group];
  const ordinary=group=>[count(group).found,count(group).total];
  const special=[count('specialFound').found+count('specialDriven').found,count('specialFound').total*2];
  const travel=[count('eras').found+count('portals').found,count('eras').total+count('portals').total];
  const specs=[
   ['areas',...ordinary('areas'),40],['interactions',...ordinary('interactions'),20],
   ['props',...ordinary('props'),10],['eggs',...ordinary('eggs'),10],
   ['cars',...ordinary('cars'),5],['specials',...special,10],['travel',...travel,5]
  ];
  const categories=specs.map(([id,n,total,weight])=>{
   const progress=ratio(n,total);
   return {id,label:labels[id],found:n,total,progress,weight,points:weight*progress};
  });
  const complete=categories.every(category=>category.progress===1);
  const score=categories.reduce((sum,category)=>sum+category.points,0);
  // Early discoveries earn up to 50% more visible progress. The benefit
  // tapers smoothly, while every real goal is still required for 100%.
  const generous=100*(1-Math.pow(1-Math.min(100,Math.max(0,score))/100,1.5));
  return {percent:complete?100:Math.min(99,Math.floor(generous+1e-9)),rawPercent:score,
   totalFound:categories.reduce((sum,category)=>sum+category.found,0),
   totalGoals:categories.reduce((sum,category)=>sum+category.total,0),
   categories,counts};
 }
 function reconcileUnlocks(){
  for(const step of vehicleUnlocksAtPercent(scoring().percent)){
   if(!allowed.specialFound.has(step.id)||unlockedVehicles.has(step.id))continue;
   unlockedVehicles.add(step.id);pendingUnlocks.push(step);dirty=true;
  }
 }
 function snapshot(){
  return {...scoring(),discovered:Object.fromEntries(groups.map(group=>[group,[...found[group]]])),
   unlockedVehicles:vehicleUnlockSteps.filter(step=>unlockedVehicles.has(step.id)).map(step=>step.id),
   storageAvailable,sessionOnly:!storageAvailable};
 }
 function reset(){
  for(const group of groups)found[group].clear();
  unlockedVehicles.clear();pendingUnlocks.length=0;resetRevision++;
  dirty=true;return flush();
 }
 function suspendPersistence(){
  persistenceSuspensions++;let active=true;
  return ()=>{
   if(!active)return;active=false;persistenceSuspensions--;
   if(!persistenceSuspensions)try{flush()}catch{/* A failed restart still releases the save suspension. */}
  };
 }
 return {discover,has,snapshot,flush,reset,suspendPersistence,
  isVehicleUnlocked:id=>!isRewardVehicle(id)||unlockedVehicles.has(id),
  takeVehicleUnlocks:()=>pendingUnlocks.splice(0),
  get resetRevision(){return resetRevision}};
}
