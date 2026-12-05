// A compact, spoiler-free view of the local exploration journal.
import {createDiscoveryReward} from './discovery-reward.mjs';
const rows=[
 ['time','Active play'],['areas','Places explored'],['props','Movie props'],
 ['eggs','Easter eggs'],['cars','Cars driven'],['specials','Specialty vehicles'],
 ['travel','Time travel and portals']
];
const finite=value=>Number.isFinite(value)?Math.max(0,value):0;
const percent=value=>Math.min(100,Math.max(0,Math.floor(finite(value))));
function text(node,value){if(node.textContent!==value)node.textContent=value}
function attr(node,name,value){if(node.getAttribute(name)!==value)node.setAttribute(name,value)}
function fill(node,value){const width=`${percent(value)}%`;if(node.style.width!==width)node.style.width=width}
function count(value,fallback=0){
 const total=Math.floor(finite(value?.total??fallback));
 return `${Math.min(total,Math.floor(finite(value?.found)))} / ${total}`;
}

export function createProgressUI({button,content}){
 const doc=content.ownerDocument;
 const element=(tag,className,value)=>{
  const node=doc.createElement(tag);
  if(className)node.className=className;
  if(value!==undefined)node.textContent=value;
  return node;
 };
 const bar=()=>{
  const track=element('span','progress-track'),value=element('span','progress-fill');
  track.setAttribute('aria-hidden','true');track.append(value);
  return {track,value};
 };
 button.type='button';
 button.setAttribute('aria-haspopup','dialog');
 button.setAttribute('aria-controls','panel');
 const buttonText=element('span','progress-meter-label');
 const buttonBar=bar();
 button.replaceChildren(buttonText,buttonBar.track);
 const reward=createDiscoveryReward({button});

 const overview=element('div','progress-overview');
 const heading=element('h3','progress-summary');
 heading.id='progress-summary';heading.tabIndex=-1;
 const totalText=element('strong','progress-total');
 heading.append(totalText,element('span','progress-complete','complete'));
 const minutes=element('p','progress-minutes');
 overview.append(heading,minutes);
 const list=element('ul','progress-categories');
 const categoryNodes=new Map();
 for(const [id,label] of rows){
  const row=element('li','progress-category'),line=element('div','progress-category-line');
  const caption=element('span','progress-category-label',label),detail=element('span','progress-count');
  const meter=bar();
  line.append(caption,detail);row.append(line,meter.track);list.append(row);
  categoryNodes.set(id,{detail,fill:meter.value});
 }
 const note=element('p','progress-note','Discoveries make up most of your progress. Active play adds a small amount, up to 30 minutes.');
 const saved=element('p','progress-save');
 saved.setAttribute('role','status');
 content.replaceChildren(overview,list,note,saved);

 function render(snapshot={}){
  const complete=percent(snapshot.percent),counts=snapshot.counts||{};
  const activeMinutes=finite(snapshot.activeMinutes??finite(snapshot.activeSeconds)/60);
  const wholeMinutes=Math.floor(activeMinutes),goal=Math.max(1,Math.round(finite(snapshot.activeMinutesGoal)||30));
  text(buttonText,`Explored ${complete}%`);
  attr(button,'aria-label',`Open your progress, ${complete} percent complete`);
  fill(buttonBar.value,complete);
  text(totalText,`${complete}%`);
  text(minutes,activeMinutes>0&&activeMinutes<1?'Less than 1 active minute':`${wholeMinutes} active minute${wholeMinutes===1?'':'s'}`);
  const byId=new Map((snapshot.categories||[]).map(category=>[category.id,category]));
  for(const [id] of rows){
   const category=byId.get(id),nodes=categoryNodes.get(id);
   let detail;
   if(id==='time')detail=`${Math.min(wholeMinutes,goal)} / ${goal} min`;
   else if(id==='specials')detail=`Found ${count(counts.specialFound,7)} · Driven ${count(counts.specialDriven,7)}`;
   else if(id==='travel')detail=`Eras ${count(counts.eras,4)} · Portals ${count(counts.portals,1)}`;
   else detail=count(counts[id]||category);
   text(nodes.detail,detail);
   fill(nodes.fill,finite(category?.progress)*100);
  }
  text(note,`Discoveries make up most of your progress. Active play adds a small amount, up to ${goal} minutes.`);
  const persists=snapshot.storageAvailable===true&&snapshot.sessionOnly!==true;
  text(saved,persists?'Saved on this device':'Progress lasts for this visit');
  reward.update(snapshot);
 }
 render();
 return {render};
}
