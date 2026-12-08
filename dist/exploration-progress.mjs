// A local discovery journal. The catalog supplies stable IDs; names and
// unrevealed locations are not written to storage or needed for scoring.
const version=1;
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
 let dirty=false;
 let storageAvailable=!!storage&&typeof storage.getItem==='function'&&typeof storage.setItem==='function';
 let futureVersion=false;
 const ratio=(n,total)=>total===0?1:Math.min(1,n/total);
 const has=(group,id)=>Object.hasOwn(found,group)&&found[group].has(id);
 function encoded(){
  return JSON.stringify({version,
   discovered:Object.fromEntries(groups.map(group=>[group,[...found[group]]]))});
 }
 function flush(){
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
    if(data?.version===version){
     // Preserve earlier visits and unlocks. Only discovery IDs carry forward;
     // retired fields are omitted when this version-1 journal is rewritten.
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
 function snapshot(){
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
  return {percent:complete?100:Math.min(99,Math.floor(score+1e-9)),
   totalFound:categories.reduce((sum,category)=>sum+category.found,0),
   totalGoals:categories.reduce((sum,category)=>sum+category.total,0),
   categories,counts,discovered:Object.fromEntries(groups.map(group=>[group,[...found[group]]])),
   storageAvailable,sessionOnly:!storageAvailable};
 }
 function reset(){
  for(const group of groups)found[group].clear();
  dirty=true;return flush();
 }
 return {discover,has,snapshot,flush,reset};
}
