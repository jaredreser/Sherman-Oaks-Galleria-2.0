import {vehicleUnlockMessage} from './vehicle-unlock-data.mjs';

export const VEHICLE_UNLOCK_SECONDS=6;
const fadeSeconds=.3,gapSeconds=.18;
const outsideCue='Head to the south side of Ventura, across from the Galleria, to try it.';

// Driven by the existing game clock. No timers, animation loop, focus changes
// or input handlers are needed for this bounded, sixteen-item reward queue.
export function createVehicleUnlockUI({root,view=root?.querySelector('.view'),isBlocked=()=>false}){
 const doc=root?.ownerDocument;
 if(!doc||!view)throw new TypeError('Vehicle unlock messages need the game root and view');
 const notice=doc.createElement('p');notice.id='vehicle-unlock-notice';
 notice.className='vehicle-unlock-notice';notice.hidden=true;
 notice.setAttribute('aria-hidden','true');
 const message=doc.createElement('span');message.className='vehicle-unlock-message';
 const cue=doc.createElement('span');cue.className='vehicle-unlock-cue';
 notice.append(message,doc.createTextNode('\n'),cue);
 const announcement=doc.createElement('span');announcement.id='vehicle-unlock-announcement';
 announcement.className='vehicle-unlock-announcement';announcement.setAttribute('role','status');
 announcement.setAttribute('aria-live','polite');announcement.setAttribute('aria-atomic','true');
 view.append(notice,announcement);
 const dialog=root.querySelector('#panel'),recovery=root.querySelector('#graphics-recovery');
 const timeNotice=root.querySelector('#time-travel-notice');
 const queue=[],seen=new Set();let current=null,elapsed=0,gap=0,destroyed=false;
 const hidden=value=>{if(notice.hidden!==value)notice.hidden=value};
 const blocked=()=>doc.hidden||root.classList.contains('filming')||Boolean(dialog?.open)||
  Boolean(recovery&&!recovery.hidden)||Boolean(timeNotice&&!timeNotice.hidden)||isBlocked();

 function enqueue(rewards=[]){
  if(destroyed||!Array.isArray(rewards))return 0;
  let added=0;
  for(const reward of rewards){
   const id=reward?.id,text=typeof id==='string'?vehicleUnlockMessage(id):'';
   if(!text||seen.has(id))continue;
   seen.add(id);queue.push({id,text,percent:Number.isFinite(reward.percent)?reward.percent:null});added++;
  }
  return added;
 }
 function begin(){
  current=queue.shift();elapsed=0;
  message.textContent=current.text;cue.textContent=outsideCue;notice.dataset.vehicleId=current.id;
  notice.dataset.phase='show';hidden(false);
  if(current.percent!==null)notice.dataset.unlockPercent=String(current.percent);
  else delete notice.dataset.unlockPercent;
  announcement.textContent=notice.textContent;
 }
 function advance(dt=0){
  if(destroyed)return false;
  // Keep both the remaining dwell time and the queue while a reader, recovery
  // view, time-travel reminder or recording interface has priority.
  if(blocked()){hidden(true);return false}
  const seconds=Number.isFinite(dt)&&dt>0?dt:0;
  if(current){
   hidden(false);elapsed+=seconds;
   if(elapsed>=VEHICLE_UNLOCK_SECONDS){
    current=null;hidden(true);announcement.textContent='';gap=gapSeconds;
   }else if(elapsed>=VEHICLE_UNLOCK_SECONDS-fadeSeconds&&notice.dataset.phase!=='fade')notice.dataset.phase='fade';
   return !notice.hidden;
  }
  if(gap>0){gap=Math.max(0,gap-seconds);if(gap>0)return false}
  if(queue.length){begin();return true}
  return false;
 }
 function clear(){
  queue.length=0;seen.clear();current=null;elapsed=0;gap=0;
  hidden(true);message.textContent='';cue.textContent='';announcement.textContent='';
  delete notice.dataset.vehicleId;delete notice.dataset.unlockPercent;delete notice.dataset.phase;
 }
 function destroy(){if(destroyed)return;clear();destroyed=true;notice.remove();announcement.remove()}
 return {enqueue,advance,clear,destroy};
}
