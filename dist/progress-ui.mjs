// The journal lists public destinations and real activities. Hidden discoveries
// stay as aggregate counts; every checklist row reflects the saved journal.
import {createDiscoveryReward} from './discovery-reward.mjs';
import {vehicleUnlockSteps} from './vehicle-unlocks.mjs';
import {vehicleUnlockData} from './vehicle-unlock-data.mjs';
import {vehicleLocationHint} from './vehicle-location-data.mjs';
const rows=[
 ['props','Movie props','Look closely at movie details in the 1980s and 1990s.'],
 ['eggs','Easter eggs','Play the arcade games, follow the bicycle trail, and investigate the rooftop mixtape and other surprises.'],
 ['cars','Vehicles driven','Drive each different vehicle a short distance.'],
 ['specials','Specialty vehicles','Find reward vehicles around the map and the two cartoon cars on the top north-garage roof, then take each for a drive or flight.'],
 ['travel','Time travel and portals','Visit each era and cross the theater’s unusual screen.']
];
const eraLabels={brick:'1980s',photo:'1990s',modern:'2000s',wilderness:'1880s'};
const finite=value=>Number.isFinite(value)?Math.max(0,value):0;
const percent=value=>Math.min(100,Math.max(0,Math.floor(finite(value))));
const items=value=>Array.isArray(value)?value:[];
function text(node,value){if(node.textContent!==value)node.textContent=value}
function attr(node,name,value){if(node.getAttribute(name)!==value)node.setAttribute(name,value)}
function fill(node,value){const width=`${percent(value)}%`;if(node.style.width!==width)node.style.width=width}
function count(value,fallback=0){
 const total=Math.floor(finite(value?.total??fallback));
 return `${Math.min(total,Math.floor(finite(value?.found)))} / ${total}`;
}
function erasFor(entry){
 return items(entry.eras).map(id=>eraLabels[id]).filter(Boolean).join(' · ');
}

function createNewGameControls({content,element,onStartNewGame}){
 const panel=content.closest('dialog'),scrollHost=panel||content;
 const node=element('div','progress-new-game');
 const trigger=element('button','progress-new-game-open','Reset game');
 trigger.id='progress-new-game-open';trigger.type='button';
 trigger.setAttribute('aria-controls','progress-new-game-confirmation');trigger.setAttribute('aria-expanded','false');
 const confirmation=element('div','progress-new-game-confirmation');
 confirmation.id='progress-new-game-confirmation';confirmation.hidden=true;confirmation.setAttribute('role','group');
 confirmation.setAttribute('aria-labelledby','progress-new-game-heading');
 confirmation.setAttribute('aria-describedby','progress-new-game-description progress-new-game-note');
 const heading=element('h3','progress-new-game-heading','Start a new game?');heading.id='progress-new-game-heading';
 const description=element('p','progress-new-game-description','This will erase your exploration progress, discoveries, collectibles, and earned vehicle unlocks in this browser. You will restart in the 1980s. This cannot be undone.');
 description.id='progress-new-game-description';
 const note=element('p','progress-new-game-note','Arcade records and scenery damage will also reset. Sound will start on. Your graphics and touch-control settings will be kept.');
 note.id='progress-new-game-note';
 const error=element('p','progress-new-game-error');error.hidden=true;error.setAttribute('role','alert');
 const actions=element('div','progress-new-game-actions');
 const cancel=element('button','progress-new-game-cancel','Cancel');cancel.type='button';cancel.id='progress-new-game-cancel';
 const confirm=element('button','progress-new-game-confirm','Start new game');confirm.type='button';confirm.id='progress-new-game-confirm';
 actions.append(cancel,confirm);
 const pending=element('p','progress-new-game-pending','Starting a new game…');pending.hidden=true;pending.setAttribute('role','status');
 confirmation.append(heading,description,note,error,actions,pending);node.append(trigger,confirmation);
 let open=false,busy=false,savedScroll=0;
 function controls(){
  trigger.disabled=open||busy;cancel.disabled=busy;confirm.disabled=busy;
  confirmation.setAttribute('aria-busy',String(busy));pending.hidden=!busy;
 }
 function cancelNewGame({restoreFocus=true}={}){
  // Once confirmed, the reset belongs to the controller and remains guarded
  // until reload. Closing an unconfirmed question never invokes that handler.
  if(!open||busy)return false;
  open=false;confirmation.hidden=true;error.hidden=true;error.textContent='';
  trigger.setAttribute('aria-expanded','false');controls();
  scrollHost.scrollTop=savedScroll;
  if(restoreFocus)trigger.focus({preventScroll:true});
  return true;
 }
 function ask(){
  if(open||busy||content.hidden||panel&&!panel.open)return;
  savedScroll=Number.isFinite(scrollHost.scrollTop)?scrollHost.scrollTop:0;
  open=true;confirmation.hidden=false;error.hidden=true;error.textContent='';
  trigger.setAttribute('aria-expanded','true');controls();
  cancel.focus({preventScroll:true});confirmation.scrollIntoView?.({block:'nearest'});
 }
 function failed(message){
  busy=false;controls();
  if(content.hidden||panel&&!panel.open){cancelNewGame({restoreFocus:false});return}
  error.textContent=typeof message==='string'&&message.trim()?message:'A new game could not be started. Please try again.';
  error.hidden=false;cancel.focus({preventScroll:true});error.scrollIntoView?.({block:'nearest'});
 }
 async function start(){
  if(!open||busy||confirmation.hidden||content.hidden||panel&&!panel.open)return;
  busy=true;error.hidden=true;error.textContent='';controls();
  try{
   const result=await onStartNewGame?.();
   if(result?.ok===true)return;
   failed(result?.message);
  }catch{failed('A new game could not be started. Please try again.')}
 }
 trigger.addEventListener('click',ask);cancel.addEventListener('click',()=>cancelNewGame());confirm.addEventListener('click',start);
 node.addEventListener('keydown',event=>{if(event.repeat&&(event.key==='Enter'||event.key===' '))event.preventDefault()});
 panel?.addEventListener('cancel',event=>{if(open&&!busy){event.preventDefault();cancelNewGame()}});
 panel?.addEventListener('close',()=>cancelNewGame({restoreFocus:false}));
 controls();
 return {node,cancelNewGame};
}

export function createProgressUI({button,content,catalog={},regions=[],onStartNewGame}){
 const doc=content.ownerDocument,areas=items(catalog.areas),interactions=items(catalog.interactions);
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
 const buttonText=element('span','progress-meter-label'),buttonBar=bar();
 button.replaceChildren(buttonText,buttonBar.track);
 const reward=createDiscoveryReward({button,catalog});

 const overview=element('div','progress-overview');
 const heading=element('h3','progress-summary');
 heading.id='progress-summary';heading.tabIndex=-1;
 const totalText=element('strong','progress-total');
 heading.append(totalText,element('span','progress-complete','explored'));
 const goals=element('p','progress-goals');
 overview.append(heading,goals);
 const lead=element('p','progress-lead','Visit places and try the things you find. Every goal counts once.');
 const note=element('p','progress-era-note','Some goals belong to a particular era.');
 const priorities=element('div','progress-priorities'),priorityNodes=new Map();
 for(const [id,label] of [['areas','Places to visit'],['interactions','Things to try']]){
  const card=element('div','progress-focus-card');card.setAttribute('data-category',id);
  const title=element('p','progress-focus-label',label),detail=element('strong','progress-focus-count'),meter=bar();
  card.append(title,detail,meter.track);priorities.append(card);
  priorityNodes.set(id,{detail,fill:meter.value});
 }
 const section=(id,title)=>{
  const node=element('section','progress-section'),heading=element('h3','progress-section-heading',title);
  heading.id=id;node.setAttribute('aria-labelledby',id);node.append(heading);
  return node;
 };
 const vehicleRewards=section('progress-vehicle-heading','Vehicle rewards');
 const vehicleCount=element('strong','progress-reward-count'),nextVehicle=element('p','progress-reward-next');
 vehicleRewards.append(vehicleCount,nextVehicle,
  element('p','progress-category-hint','The first special vehicle unlocks at 10% explored, then another every 5%, with all sixteen rewards available by 85%. The DeLorean, Truck 88, Angelyne’s Corvette, Montana Realty van and both rooftop cartoon cars are ready to use from the start.'),
  element('p','progress-category-hint','Each new reward announces a nearby landmark to help you find it. The Flintstones and Jetsons cars wait on the very top deck of the north parking structure.'));
 const vehicleClues=element('details','progress-group progress-vehicle-clues'),clueSummary=element('summary','progress-group-summary');
 vehicleClues.hidden=true;
 const clueArrow=element('span','progress-disclosure','›');clueArrow.setAttribute('aria-hidden','true');
 const clueCount=element('span','progress-group-count progress-vehicle-clue-count');
 clueSummary.append(clueArrow,element('span','progress-group-label','Unlocked vehicle clues'),clueCount);
 const clueList=element('ul','progress-objectives progress-vehicle-clue-list'),clueRows=new Map();let clueKey='';
 vehicleClues.append(clueSummary,clueList);vehicleRewards.append(vehicleClues);
 const places=section('progress-places-heading','Explore by region');
 const activities=section('progress-activities-heading','Choose something to try');
 const checklistNodes=[],objectiveNodes=[];
 function checklist(parent,group,id,label,description,entries){
  if(!entries.length)return;
  const details=element('details','progress-group'),summary=element('summary','progress-group-summary');
  details.setAttribute('data-category',group);details.setAttribute('data-section',id);
  const arrow=element('span','progress-disclosure','›');arrow.setAttribute('aria-hidden','true');
  const caption=element('span','progress-group-label',label),detail=element('span','progress-group-count');
  summary.append(arrow,caption,detail);details.append(summary);
  if(description)details.append(element('p','progress-group-description',description));
  const list=element('ul','progress-objectives');
  for(const entry of entries){
   const row=element('li','progress-objective'),body=element('div','progress-objective-body');
   row.setAttribute('data-goal',entry.id);row.setAttribute('data-category',group);
   body.append(element('span','progress-objective-label',entry.label));
   const era=erasFor(entry);
   if(era)body.append(element('span','progress-objective-era',era));
   if(entry.hint)body.append(element('p','progress-objective-hint',entry.hint));
   const status=element('span','progress-objective-status');
   row.append(body,status);list.append(row);
   objectiveNodes.push({row,status,group,id:entry.id,requires:entry.requires});
  }
  details.append(list);parent.append(details);
  checklistNodes.push({detail,group,ids:entries.map(entry=>entry.id)});
 }
 const groupedAreas=new Set();
 for(const region of items(regions)){
  const entries=areas.filter(entry=>entry.region===region.id);
  for(const entry of entries)groupedAreas.add(entry.id);
  checklist(places,'areas',region.id,region.label,region.description,entries);
 }
 checklist(places,'areas','other','More places','Explore these destinations as you travel.',areas.filter(entry=>!groupedAreas.has(entry.id)));
 checklist(activities,'interactions','shops','Shop collections','Step inside a shop and browse its collection.',interactions.filter(entry=>entry.section==='shops'));
 checklist(activities,'interactions','activities','Other activities','Use the nearby action, then follow the goal below.',interactions.filter(entry=>entry.section!=='shops'));

 const discoveries=section('progress-discoveries-heading','More discoveries');
 const list=element('ul','progress-categories'),categoryNodes=new Map();
 for(const [id,label,hint] of rows){
  const row=element('li','progress-category'),line=element('div','progress-category-line');
  row.setAttribute('data-category',id);
  const caption=element('span','progress-category-label',label),detail=element('span','progress-count'),meter=bar();
  line.append(caption,detail);row.append(line,meter.track,element('p','progress-category-hint',hint));list.append(row);
  categoryNodes.set(id,{detail,fill:meter.value});
 }
 discoveries.append(list);
 const saved=element('p','progress-save');saved.setAttribute('role','status');
 const newGame=createNewGameControls({content,element,onStartNewGame});
 content.replaceChildren(overview,lead,note,vehicleRewards,priorities,places,activities,discoveries,saved,newGame.node);

 // Update text and state in place. Only newly earned vehicle clues add rows;
 // open disclosures, their scroll position and focus survive regular repaints.
 function render(snapshot={}){
  const complete=percent(snapshot.percent),counts=snapshot.counts||{};
  const byId=new Map(items(snapshot.categories).map(category=>[category.id,category]));
  const found={areas:new Set(items(snapshot.discovered?.areas)),interactions:new Set(items(snapshot.discovered?.interactions))};
  const fallbackGoals=areas.length+interactions.length+items(catalog.props).length+items(catalog.eggs).length+
   items(catalog.cars).length+items(catalog.specials).length*2+items(catalog.eras).length+items(catalog.portals).length;
  const totalGoals=Math.floor(finite(snapshot.totalGoals??fallbackGoals));
  const totalFound=Math.min(totalGoals,Math.floor(finite(snapshot.totalFound)));
  text(buttonText,`Explored ${complete}%`);
  attr(button,'aria-label',`Open exploration journal, ${complete} percent explored`);
  fill(buttonBar.value,complete);text(totalText,`${complete}%`);
  text(goals,`${totalFound} of ${totalGoals} goals complete`);
  const unlockedVehicles=new Set(items(snapshot.unlockedVehicles));
  const earnedSteps=vehicleUnlockSteps.filter(step=>unlockedVehicles.has(step.id)),unlockedCount=earnedSteps.length;
  const nextReward=vehicleUnlockSteps.find(step=>!unlockedVehicles.has(step.id));
  text(vehicleCount,`${unlockedCount} of ${vehicleUnlockSteps.length} rewards unlocked`);
  const nextName=nextReward?vehicleUnlockData[nextReward.id]:null;
  text(nextVehicle,nextReward?`Next: ${nextName.name} (${nextName.year}) at ${nextReward.percent}% explored.`:'Your full vehicle collection is unlocked.');
  const nextClueKey=earnedSteps.map(step=>step.id).join('|');
  if(nextClueKey!==clueKey){
   clueKey=nextClueKey;
   const earnedRows=earnedSteps.map(({id})=>{
    if(!clueRows.has(id)){
     const row=element('li','progress-objective progress-vehicle-clue'),body=element('div','progress-objective-body'),entry=vehicleUnlockData[id];
     row.setAttribute('data-vehicle-id',id);
     body.append(element('span','progress-objective-label',`${entry.name} (${entry.year})`),element('p','progress-objective-hint',vehicleLocationHint(id)));
     row.append(body);clueRows.set(id,row);
    }
    return clueRows.get(id);
   });
   clueList.replaceChildren(...earnedRows);text(clueCount,String(unlockedCount));
   vehicleClues.hidden=!unlockedCount;
   if(!unlockedCount)vehicleClues.open=false;
  }
  for(const [id,nodes] of priorityNodes){
   const category=byId.get(id),entries=id==='areas'?areas:interactions;
   text(nodes.detail,count(counts[id]||category,entries.length));
   fill(nodes.fill,finite(category?.progress)*100);
  }
  for(const {detail,group,ids} of checklistNodes){
   const completed=ids.filter(id=>found[group].has(id)).length;
   text(detail,`${completed} / ${ids.length}`);
   attr(detail,'aria-label',`${completed} of ${ids.length} complete`);
  }
  for(const {row,status,group,id,requires} of objectiveNodes){
   const done=found[group].has(id),locked=!!requires&&!found.interactions.has(requires);
   attr(row,'data-complete',String(done&&!locked));attr(row,'data-locked',String(locked));
   text(status,locked?'Hidden':done?'Done':group==='areas'?'To visit':'To try');
  }
  for(const [id] of rows){
   const category=byId.get(id),nodes=categoryNodes.get(id);
   let detail;
   if(id==='specials')detail=`Found ${count(counts.specialFound,items(catalog.specials).length)} · Driven ${count(counts.specialDriven,items(catalog.specials).length)}`;
   else if(id==='travel')detail=`Eras ${count(counts.eras,items(catalog.eras).length)} · Portals ${count(counts.portals,items(catalog.portals).length)}`;
   else detail=count(counts[id]||category,items(catalog[id]).length);
   text(nodes.detail,detail);fill(nodes.fill,finite(category?.progress)*100);
  }
  const persists=snapshot.storageAvailable===true&&snapshot.sessionOnly!==true;
  text(saved,persists?'Saved on this device':'Progress lasts for this visit');
  reward.update(snapshot);
 }
 render();
 return {render,cancelNewGame:newGame.cancelNewGame};
}
