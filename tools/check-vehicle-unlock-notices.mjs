// Exercise the production notice queue and landmark copy without a browser.
// Usage: node tools/check-vehicle-unlock-notices.mjs [OUTPUT_RECEIPT]
import assert from 'node:assert/strict';
import {readFile,writeFile,mkdir} from 'node:fs/promises';
import {createHash} from 'node:crypto';
import {resolve,dirname} from 'node:path';
import {createVehicleUnlockUI,VEHICLE_UNLOCK_SECONDS} from '../dist/vehicle-unlock-ui.mjs';
import {vehicleUnlockSteps} from '../dist/vehicle-unlocks.mjs';
import {vehicleUnlockMessage} from '../dist/vehicle-unlock-data.mjs';
import {vehicleLocationHint} from '../dist/vehicle-location-data.mjs';
import {createExplorationProgress} from '../dist/exploration-progress.mjs';

class Element{
 constructor(doc,tag){
  this.ownerDocument=doc;this.tagName=tag.toUpperCase();this.children=[];this.parentNode=null;
  this.id='';this.className='';this.hidden=false;this.open=false;this.dataset={};this.attributes=new Map();this._text='';
  this.classList={contains:name=>this.className.split(/\s+/).includes(name)};
 }
 get textContent(){return this._text+this.children.map(child=>child.textContent).join('')}
 set textContent(value){this._text=String(value);for(const child of this.children)child.parentNode=null;this.children=[]}
 append(...nodes){for(const node of nodes){node.parentNode=this;this.children.push(node)}}
 setAttribute(name,value){this.attributes.set(name,String(value))}
 getAttribute(name){return this.attributes.get(name)??null}
 querySelector(selector){
  const match=node=>selector[0]==='#'?node.id===selector.slice(1):selector[0]==='.'?node.classList.contains(selector.slice(1)):node.tagName===selector.toUpperCase();
  for(const child of this.children){if(match(child))return child;const found=child.querySelector(selector);if(found)return found}return null;
 }
 remove(){if(this.parentNode)this.parentNode.children.splice(this.parentNode.children.indexOf(this),1);this.parentNode=null}
}
const doc={hidden:false,activeElement:null,
 createElement(tag){return new Element(this,tag)},createTextNode(text){const node=this.createElement('#text');node.textContent=text;return node}
};
const root=doc.createElement('main'),view=doc.createElement('section');view.className='view';root.append(view);
const node=(tag,id,hidden=false)=>{const item=doc.createElement(tag);item.id=id;item.hidden=hidden;root.append(item);return item};
const panel=node('dialog','panel'),recovery=node('aside','graphics-recovery',true),timeNotice=node('aside','time-travel-notice',true);
const focus=node('canvas','walk');doc.activeElement=focus;
let suppliedBlock=false;
const ui=createVehicleUnlockUI({root,view,isBlocked:()=>suppliedBlock});
const notice=root.querySelector('#vehicle-unlock-notice'),live=root.querySelector('#vehicle-unlock-announcement');
const title=notice.querySelector('.vehicle-unlock-message'),cue=notice.querySelector('.vehicle-unlock-cue');
assert.equal(VEHICLE_UNLOCK_SECONDS,6);
assert(notice.hidden);assert.equal(live.textContent,'');
const rewardIds=vehicleUnlockSteps.map(step=>step.id),early=createExplorationProgress({storage:null,catalog:{
 areas:Array.from({length:100},(_,i)=>'early-'+i),interactions:['action'],props:['prop'],eggs:['egg'],
 cars:[...rewardIds,'delorean'],specials:[...rewardIds,'delorean'],eras:['brick'],portals:['screen']
}});
assert.equal(ui.enqueue(early.takeVehicleUnlocks()),0);assert.equal(ui.advance(60),false);
for(let i=0;i<16;i++){
 early.discover('areas','early-'+i);assert(early.snapshot().percent<10);
 assert.equal(ui.enqueue(early.takeVehicleUnlocks()),0);assert.equal(ui.advance(60),false);assert(notice.hidden);
 assert.equal(title.textContent,'');assert.equal(cue.textContent,'');assert.equal(live.textContent,'');
}
assert.equal(early.snapshot().percent,9);
early.discover('areas','early-16');assert.equal(early.snapshot().percent,10);
assert.equal(ui.enqueue(early.takeVehicleUnlocks()),1);assert(ui.advance(0));assert.equal(notice.dataset.vehicleId,'ecto-1');
assert.equal(notice.dataset.unlockPercent,'10');ui.clear();
const hints=vehicleUnlockSteps.map(({id})=>vehicleLocationHint(id));
assert(hints.every(hint=>typeof hint==='string'&&hint.startsWith('Look ')&&hint.length>20));
assert.equal(new Set(hints).size,16,'Each reward must name its own location clue');
assert.equal(ui.enqueue([{id:'delorean'},{id:'lafd-truck-88'},{id:'angelyne-corvette'},{id:'montana-realty-van'},{id:'missing'},{id:'constructor'}]),0);
assert.equal(ui.enqueue([...vehicleUnlockSteps,...vehicleUnlockSteps]),16,'A catch-up queue contains each newly earned reward once');
assert(notice.hidden);assert.equal(live.textContent,'');
timeNotice.hidden=false;assert.equal(ui.advance(60),false);assert.equal(live.textContent,'');timeNotice.hidden=true;
const blockers=[
 [()=>panel.open=true,()=>panel.open=false,'dialog'],
 [()=>recovery.hidden=false,()=>recovery.hidden=true,'graphics recovery'],
 [()=>timeNotice.hidden=false,()=>timeNotice.hidden=true,'time-travel reminder'],
 [()=>root.className='filming',()=>root.className='','filming'],
 [()=>doc.hidden=true,()=>doc.hidden=false,'hidden document'],
 [()=>suppliedBlock=true,()=>suppliedBlock=false,'supplied blocker']
];
const shown=[];
for(const [index,step] of vehicleUnlockSteps.entries()){
 assert(ui.advance(.2));assert.equal(notice.dataset.vehicleId,step.id);assert.equal(notice.dataset.unlockPercent,String(step.percent));
 assert.equal(title.textContent,vehicleUnlockMessage(step.id));assert.equal(cue.textContent,hints[index]);
 assert.equal(live.textContent,notice.textContent,'Screen-reader and visible clue must match');
 assert.equal(live.getAttribute('role'),'status');assert.equal(live.getAttribute('aria-live'),'polite');assert.equal(live.getAttribute('aria-atomic'),'true');
 assert.equal(notice.getAttribute('aria-hidden'),'true');assert.equal(doc.activeElement,focus);
 shown.push({id:step.id,percent:step.percent,message:title.textContent,hint:cue.textContent});
 if(index===0){
  ui.advance(1);
  for(const [block,unblock,label] of blockers){
   block();assert.equal(ui.advance(60),false,label+' must hold the current notice');assert(notice.hidden);
   unblock();assert(ui.advance(0));assert.equal(notice.dataset.vehicleId,step.id);assert.equal(cue.textContent,hints[index]);
  }
  ui.advance(4.65);assert.equal(notice.dataset.phase,'show','Blocked time must not consume the readable interval');
  ui.advance(.1);assert.equal(notice.dataset.phase,'fade');ui.advance(.26);
 }else ui.advance(6.01);
 assert(notice.hidden);assert.equal(live.textContent,'');
}
assert.equal(ui.advance(60),false);assert.equal(ui.enqueue(vehicleUnlockSteps),0,'Repeated updates must not replay any displayed clue');
ui.clear();assert(notice.hidden);assert.equal(title.textContent,'');assert.equal(cue.textContent,'');assert.equal(live.textContent,'');
assert.equal(notice.dataset.vehicleId,undefined);assert.equal(notice.dataset.unlockPercent,undefined);
assert.equal(ui.enqueue([vehicleUnlockSteps[0]]),1,'An explicit new-game clear resets this session queue');
ui.destroy();assert.equal(root.querySelector('#vehicle-unlock-notice'),null);assert.equal(root.querySelector('#vehicle-unlock-announcement'),null);
assert.equal(ui.enqueue(vehicleUnlockSteps),0);assert.equal(ui.advance(60),false);assert.equal(doc.activeElement,focus);

const files=['vehicle-unlock-ui.mjs','vehicle-unlock-data.mjs','vehicle-location-data.mjs','vehicle-unlocks.mjs','exploration-progress.mjs'];
const sourceHashes=Object.fromEntries(await Promise.all(files.map(async file=>[file,createHash('sha256').update(await readFile(new URL('../dist/'+file,import.meta.url))).digest('hex')])));
const receipt={status:'PASS',kind:'Production UI module with a bounded Node DOM adapter',sourceHashes,
 notices:shown.length,firstPercent:shown[0].percent,lastPercent:shown.at(-1).percent,activeSeconds:VEHICLE_UNLOCK_SECONDS,
 blockers:blockers.map(([, ,label])=>label),uniqueLandmarkClues:new Set(hints).size,quietBeforeQueue:true,quietAfterReplay:true,focusPreserved:true,shown,
 limitations:['No browser, layout engine or WebGL is used. Browser layout is verified separately.']};
if(process.argv[2]){const output=resolve(process.argv[2]);await mkdir(dirname(output),{recursive:true});await writeFile(output,JSON.stringify(receipt,null,2)+'\n')}
console.log(JSON.stringify(receipt));
