// A visit starts at the existing quality unless the player chose otherwise.
export const graphicsProfiles=Object.freeze([
 Object.freeze({id:'original',label:'Original',pixelRatioCap:1.65,shadows:true,animateArcadeScreens:true}),
 Object.freeze({id:'balanced',label:'Balanced',pixelRatioCap:1.25,shadows:true,animateArcadeScreens:true}),
 Object.freeze({id:'performance',label:'Performance',pixelRatioCap:1,shadows:false,animateArcadeScreens:false})
]);
export const graphicsStorageKey='galleria-graphics-v1';
export const graphicsProfile=id=>graphicsProfiles.find(profile=>profile.id===id)||graphicsProfiles[0];
export function graphicsPixelRatio(profile,devicePixelRatio){
 const ratio=Number(devicePixelRatio);
 return Math.min(Number.isFinite(ratio)&&ratio>0?ratio:1,profile.pixelRatioCap);
}

export function createGraphicsSettings({content,button,onChange=()=>{},storage:providedStorage,initialProfile}){
 let storage=null,persisted=false,storageFailed=false,current=graphicsProfiles[0],available=true;
 try{
  storage=providedStorage===undefined?globalThis.localStorage:providedStorage;
  const saved=storage?.getItem(graphicsStorageKey);
  current=graphicsProfile(saved);
  persisted=!!saved&&saved===current.id;
 }catch{storageFailed=true}
 if(graphicsProfiles.some(profile=>profile.id===initialProfile)){
  const previous=current;current=graphicsProfile(initialProfile);
  if(current!==previous)persisted=false;
 }
 const options=[...content.querySelectorAll('input[name="graphics-mode"]')];
 const status=content.querySelector('#graphics-status');
 const availability=content.querySelector('#graphics-availability');
 function render(){
  for(const option of options)option.checked=option.value===current.id;
  button.setAttribute('aria-label','Graphics settings, '+current.label+' selected');
  button.title='Graphics settings · '+current.label;
  status.textContent=current.label+' selected. '+(persisted?'Saved on this device.':storageFailed||!storage?'This choice lasts for this visit.':'Changes apply immediately.');
  availability.hidden=available;
 }
 function select(id){
  const next=graphicsProfiles.find(profile=>profile.id===id);
  if(!next||next===current)return false;
  const previous=current;current=next;
  try{
   if(storage){storage.setItem(graphicsStorageKey,current.id);persisted=true;storageFailed=false}
   else{persisted=false;storageFailed=true}
  }catch{persisted=false;storageFailed=true}
  render();onChange(current,previous);return true;
 }
 for(const option of options)option.addEventListener('change',()=>{if(option.checked)select(option.value)});
 render();
 return {
  profile:()=>current,
  select,
  refresh(state={}){if(typeof state.available==='boolean')available=state.available;render()},
  focus(){options.find(option=>option.checked)?.focus({preventScroll:true})}
 };
}
