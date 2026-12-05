// One short, spoiler-free reward for each cluster of exploration gains.
export const DISCOVERY_REWARD_MS=820;
const clampPercent=value=>Math.min(100,Math.max(0,Math.floor(Number(value)||0)));
const merge=(a,b)=>a?{discoveries:a.discoveries+b.discoveries,fromPercent:Math.min(a.fromPercent,b.fromPercent),percent:Math.max(a.percent,b.percent)}:b;

export function createDiscoveryFeedback({show,hide,isAllowed=()=>true,isBlocked=()=>false,
 schedule=setTimeout,cancel=clearTimeout,defer=queueMicrotask}){
 let previous=null,pending=null,visible=null,timer=null,queued=false;
 function suspend(){
  pending=null;visible=null;
  if(timer!==null)cancel(timer);
  timer=null;hide();
 }
 function flush(){
  queued=false;
  if(!isAllowed()){suspend();return}
  if(isBlocked()||!pending)return;
  const next=pending;pending=null;
  if(visible){visible=merge(visible,next);show(visible,false);return}
  visible=next;show(visible,true);
  timer=schedule(()=>{timer=null;visible=null;hide()},DISCOVERY_REWARD_MS);
 }
 function resume(){if(!queued){queued=true;defer(flush)}}
 function update(snapshot){
  // The UI's empty placeholder is not a saved-game baseline.
  if(!snapshot?.discovered||!Number.isFinite(snapshot.percent))return;
  const ids=new Set();
  for(const [group,values] of Object.entries(snapshot.discovered)){
   if(Array.isArray(values))for(const id of values)ids.add(`${group}:${id}`);
  }
  const percent=clampPercent(snapshot.percent),before=previous;
  previous={ids,percent};
  if(!isAllowed()){suspend();return}
  if(!before||percent<before.percent)return;
  let discoveries=0;
  for(const id of ids)if(!before.ids.has(id))discoveries++;
  if(!discoveries&&percent===before.percent)return;
  pending=merge(pending,{discoveries,fromPercent:before.percent,percent});
  // Wait until this input event finishes: a discovery can also open a dialog.
  resume();
 }
 return {update,resume,suspend};
}

export function createDiscoveryReward({button}){
 const doc=button.ownerDocument,root=button.closest('#galleria-window');
 const dialog=root.querySelector('#panel');
 const anchor=doc.createElement('div');anchor.className='discovery-meter';
 button.before(anchor);anchor.append(button);
 const badge=doc.createElement('div');badge.className='discovery-reward';badge.hidden=true;
 badge.setAttribute('aria-hidden','true');
 const mark=root.querySelector('.mast .mark')?.cloneNode(true);
 if(mark){mark.setAttribute('class','discovery-mark');mark.removeAttribute('id');badge.append(mark)}
 const label=doc.createElement('span');badge.append(label);anchor.append(badge);
 const announcement=doc.createElement('span');announcement.className='discovery-announcement';
 announcement.setAttribute('role','status');announcement.setAttribute('aria-atomic','true');
 anchor.append(announcement);
 const feedback=createDiscoveryFeedback({
  isAllowed:()=>!doc.hidden&&!root.classList.contains('filming'),
  isBlocked:()=>Boolean(dialog?.open),
  show(reward,restart){
   const message=reward.percent===100?'100% complete!':reward.discoveries?'New discovery':`Progress +${reward.percent-reward.fromPercent}%`;
   label.textContent=message;
   if(restart){
    badge.hidden=false;
    // Restart even if hide and show happened between two browser paints.
    for(const animation of badge.getAnimations()){animation.currentTime=0;animation.play()}
    announcement.replaceChildren(doc.createTextNode(`${message}. ${reward.percent} percent explored.`));
   }
  },
  hide(){badge.hidden=true}
 });
 // Keep a single pending cue while reading or playing in a modal.
 dialog?.addEventListener('close',feedback.resume);
 doc.addEventListener('visibilitychange',()=>{if(doc.hidden)feedback.suspend()});
 const observer=new MutationObserver(()=>{if(root.classList.contains('filming'))feedback.suspend()});
 observer.observe(root,{attributes:true,attributeFilter:['class']});
 return feedback;
}
