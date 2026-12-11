export const touchLookStorageKey='galleria-touch-look-v1';
const isMode=value=>value==='camera'||value==='drag';
export function createTouchLookSettings({select,status,storage:providedStorage,defaultMode='camera',initialMode}){
 let storage=null,mode=isMode(defaultMode)?defaultMode:'camera',saved=false,sessionOnly=false;
 try{
  storage=providedStorage===undefined?globalThis.localStorage:providedStorage;
  const stored=storage?.getItem(touchLookStorageKey);
  if(isMode(stored)){mode=stored;saved=true}
  sessionOnly=!storage;
 }catch{sessionOnly=true}
 if(isMode(initialMode)){if(mode!==initialMode)saved=false;mode=initialMode}
 function render(){
  select.value=mode;
  const meaning=mode==='camera'?'Swipe right to look right. Swipe up to look up.':'Drag right to move the scene right. Drag up to move it up.';
  status.textContent=meaning+(saved?' Saved on this device.':sessionOnly?' This choice lasts for this visit.':'');
 }
 function setMode(value){
  if(!isMode(value)||value===mode){render();return false}
  mode=value;saved=false;
  try{
   if(storage){storage.setItem(touchLookStorageKey,mode);saved=true;sessionOnly=false}
   else sessionOnly=true;
  }catch{sessionOnly=true}
  render();return true;
 }
 select.addEventListener('change',()=>setMode(select.value));render();
 return {mode:()=>mode,invertTouch:()=>mode==='drag',setMode};
}
