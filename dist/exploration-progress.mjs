// A local discovery journal. The catalog supplies stable IDs; names and
// unrevealed locations are not written to storage or needed for scoring.
const version=1;
const groupCatalog=Object.freeze({
 areas:'areas',props:'props',eggs:'eggs',cars:'cars',
 specialFound:'specials',specialDriven:'specials',eras:'eras',portals:'portals'
});
const groups=Object.keys(groupCatalog);
const saveInterval=15,maxTick=2;
const labels=Object.freeze({
 time:'Active play',areas:'Places explored',props:'Movie props',eggs:'Easter eggs',
 cars:'Cars driven',specials:'Specialty vehicles',travel:'Time travel and portals'
});
function defaultStorage(){try{return globalThis.localStorage||null}catch{return null}}
function catalogIds(items){
 return new Set((Array.isArray(items)?items:[]).map(item=>typeof item==='string'?item:item?.id)
  .filter(id=>typeof id==='string'&&id.length>0));
}

export function createExplorationProgress({catalog={},storage=defaultStorage(),
 storageKey='galleria-exploration-v1',activeMinutesGoal=30}={}){
 const goal=Number.isFinite(activeMinutesGoal)&&activeMinutesGoal>0&&Number.isFinite(activeMinutesGoal*60)?activeMinutesGoal*60:1800;
 const allowed=Object.fromEntries(groups.map(group=>[group,catalogIds(catalog[groupCatalog[group]])]));
 const found=Object.fromEntries(groups.map(group=>[group,new Set()]));
 let activeSeconds=0,sinceSave=0,dirty=false;
 let storageAvailable=!!storage&&typeof storage.getItem==='function'&&typeof storage.setItem==='function';
 let futureVersion=false;
 const ratio=(n,total)=>total===0?1:Math.min(1,n/total);
 const has=(group,id)=>Object.hasOwn(found,group)&&found[group].has(id);
 function encoded(){
  return JSON.stringify({version,activeSeconds:Math.round(activeSeconds*1000)/1000,
   discovered:Object.fromEntries(groups.map(group=>[group,[...found[group]]]))});
 }
 function flush(){
  if(!dirty)return storageAvailable;
  if(futureVersion||!storage||typeof storage.setItem!=='function'){storageAvailable=false;return false}
  try{storage.setItem(storageKey,encoded());storageAvailable=true;dirty=false;sinceSave=0;return true}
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
    if(data?.version===version){
     if(Number.isFinite(data.activeSeconds)&&data.activeSeconds>=0)activeSeconds=Math.min(data.activeSeconds,1e9);
     for(const group of groups){
      const ids=data.discovered?.[group];
      if(Array.isArray(ids))for(const id of ids)if(allowed[group].has(id))found[group].add(id);
     }
     for(const id of found.specialDriven)found.specialFound.add(id);
    }
    dirty=true;flush();
   }
  }catch{storageAvailable=false}
 }
 function discover(group,id){
  if(!Object.hasOwn(allowed,group)||!allowed[group].has(id))return false;
  let changed=false;
  if(!found[group].has(id)){found[group].add(id);changed=true}
  if(group==='specialDriven'&&!found.specialFound.has(id)){found.specialFound.add(id);changed=true}
  if(changed){dirty=true;flush()}
  return changed;
 }
 function tick(seconds,active=true){
  // The controller supplies active=false while idle, hidden, or in a menu.
  // Reject a suspended-frame gap instead of awarding time on tab return.
  if(!active||!Number.isFinite(seconds)||seconds<=0||seconds>maxTick)return 0;
  activeSeconds=Math.min(1e9,activeSeconds+seconds);sinceSave+=seconds;dirty=true;
  if(sinceSave>=saveInterval){flush();sinceSave=0}
  return seconds;
 }
 function snapshot(){
  const counts=Object.fromEntries(groups.map(group=>[group,{found:found[group].size,total:allowed[group].size}]));
  const count=group=>counts[group];
  const ordinary=group=>[count(group).found,count(group).total];
  const special=[count('specialFound').found+count('specialDriven').found,count('specialFound').total*2];
  const travel=[count('eras').found+count('portals').found,count('eras').total+count('portals').total];
  const specs=[
   ['time',Math.min(activeSeconds,goal),goal,5],
   ['areas',...ordinary('areas'),25],['props',...ordinary('props'),20],
   ['eggs',...ordinary('eggs'),15],['cars',...ordinary('cars'),10],
   ['specials',...special,15],['travel',...travel,10]
  ];
  const categories=specs.map(([id,n,total,weight])=>{
   const progress=ratio(n,total);
   return {id,label:labels[id],found:n,total,progress,weight,points:weight*progress};
  });
  const complete=categories.every(category=>category.progress===1);
  const score=categories.reduce((sum,category)=>sum+category.points,0);
  return {percent:complete?100:Math.min(99,Math.floor(score+1e-9)),
   activeSeconds,activeMinutes:activeSeconds/60,activeMinutesGoal:goal/60,
   categories,counts,discovered:Object.fromEntries(groups.map(group=>[group,[...found[group]]])),
   storageAvailable,sessionOnly:!storageAvailable};
 }
 function reset(){
  for(const group of groups)found[group].clear();
  activeSeconds=0;sinceSave=0;dirty=true;return flush();
 }
 return {discover,has,tick,snapshot,flush,reset};
}
