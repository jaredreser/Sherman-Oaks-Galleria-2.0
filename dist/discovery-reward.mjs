// Name only discoveries the player has actually earned. Keep each pair of
// names readable before displaying another pair from the same burst.
export const DISCOVERY_REWARD_MS=3600;
const clampPercent=value=>Math.min(100,Math.max(0,Math.floor(Number(value)||0)));
const merge=(a,b)=>a?{items:[...a.items,...b.items],discoveries:a.discoveries+b.discoveries,fromPercent:Math.min(a.fromPercent,b.fromPercent),percent:Math.max(a.percent,b.percent)}:b;

export function createDiscoveryNameLookup(catalog={}){
 const names=new Map();
 for(const [group,entries] of Object.entries(catalog)){
  if(!Array.isArray(entries))continue;
  for(const entry of entries)if(entry?.id&&entry.label)names.set(`${group}:${entry.id}`,entry.label);
 }
 return (group,id)=>names.get(`${group==='specialFound'||group==='specialDriven'?'specials':group}:${id}`)||String(id).replace(/-/g,' ');
}

export function createDiscoveryFeedback({show,hide,isAllowed=()=>true,isBlocked=()=>false,
 nameFor=(_group,id)=>id,schedule=setTimeout,cancel=clearTimeout,defer=queueMicrotask}){
 let previous=null,pending=null,visible=null,timer=null,queued=false;
 function suspend(){
  pending=null;visible=null;
  if(timer!==null)cancel(timer);
  timer=null;hide();
 }
 function flush(){
  queued=false;
  if(!isAllowed()){suspend();return}
  if(isBlocked()||visible||!pending)return;
  const names=new Set(),items=[],remaining=[];
  for(const item of pending.items){
   if(names.has(item.label)||names.size<2){names.add(item.label);items.push(item)}
   else remaining.push(item);
  }
  const next={...pending,items,discoveries:items.length};
  pending=remaining.length?{...pending,items:remaining,discoveries:remaining.length}:null;
  visible=next;show(visible,true);
  timer=schedule(()=>{timer=null;visible=null;hide();resume()},DISCOVERY_REWARD_MS);
 }
 function resume(){if(!queued){queued=true;defer(flush)}}
 function update(snapshot){
  // The UI's empty placeholder is not a saved-game baseline.
  if(!snapshot?.discovered||!Number.isFinite(snapshot.percent))return;
  const percent=clampPercent(snapshot.percent),before=previous,ids=new Set(),items=[];
  for(const [group,values] of Object.entries(snapshot.discovered)){
   if(Array.isArray(values))for(const id of values){
    const key=`${group}:${id}`;
    if(!ids.has(key)){
     ids.add(key);
     if(before&&!before.ids.has(key))items.push({key,group,id,label:nameFor(group,id)});
    }
   }
  }
  previous={ids,percent};
  if(!isAllowed()){suspend();return}
  if(!before)return;
  if(percent<before.percent||ids.size<before.ids.size){suspend();return}
  if(!items.length&&percent===before.percent)return;
  pending=merge(pending,{items,discoveries:items.length,fromPercent:before.percent,percent});
  // Wait until this input event finishes: a discovery can also open a dialog.
  resume();
 }
 return {update,resume,suspend};
}

export function createDiscoveryReward({button,catalog={}}){
 const doc=button.ownerDocument,root=button.closest('#galleria-window');
 const dialog=root.querySelector('#panel');
 const anchor=doc.createElement('div');anchor.className='discovery-meter';
 button.before(anchor);anchor.append(button);
 const badge=doc.createElement('div');badge.className='discovery-reward';badge.hidden=true;
 badge.setAttribute('aria-hidden','true');
 badge.style.setProperty('--discovery-duration',`${DISCOVERY_REWARD_MS}ms`);
 const mark=root.querySelector('.mast .mark')?.cloneNode(true);
 if(mark){mark.setAttribute('class','discovery-mark');mark.removeAttribute('id');badge.append(mark)}
 const copy=doc.createElement('span');copy.className='discovery-copy';
 const label=doc.createElement('span');label.className='discovery-label';
 const names=doc.createElement('span');names.className='discovery-names';
 copy.append(label,names);badge.append(copy);anchor.append(badge);
 const announcement=doc.createElement('span');announcement.className='discovery-announcement';
 announcement.setAttribute('role','status');announcement.setAttribute('aria-atomic','true');
 anchor.append(announcement);
 const feedback=createDiscoveryFeedback({
  isAllowed:()=>!doc.hidden&&!root.classList.contains('filming'),
  isBlocked:()=>Boolean(dialog?.open),
  nameFor:createDiscoveryNameLookup(catalog),
  show(reward,restart){
   const discovered=[...new Set(reward.items.map(item=>item.label))];
   const message=reward.percent===100?'100% complete!':discovered.length>1?'New discoveries':discovered.length?'New discovery':`Progress +${reward.percent-reward.fromPercent}%`;
   label.textContent=message;
   names.replaceChildren(...discovered.map(name=>{const line=doc.createElement('span');line.textContent=name;return line}));
   names.hidden=!discovered.length;
   if(restart){
    badge.hidden=false;
    // Restart even if hide and show happened between two browser paints.
    for(const animation of badge.getAnimations()){animation.currentTime=0;animation.play()}
    announcement.replaceChildren(doc.createTextNode(`${message}${discovered.length?': '+discovered.join('; '):''}. ${reward.percent} percent explored.`));
   }
  },
  hide(){badge.hidden=true}
 });
 // Keep pending discoveries while reading, then show their names on close.
 dialog?.addEventListener('close',feedback.resume);
 doc.addEventListener('visibilitychange',()=>{if(doc.hidden)feedback.suspend()});
 const observer=new MutationObserver(()=>{if(root.classList.contains('filming'))feedback.suspend()});
 observer.observe(root,{attributes:true,attributeFilter:['class']});
 return feedback;
}
