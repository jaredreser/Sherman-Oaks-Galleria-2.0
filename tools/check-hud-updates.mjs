// Production HUD controllers keep every proximity/action update. Count actual
// property setters and selector calls, and optionally compare a prior walk.mjs.
// Usage: node tools/check-hud-updates.mjs [BASELINE_WALK] [OUTPUT_JSON]
import assert from 'node:assert/strict';
import {readFile,writeFile} from 'node:fs/promises';
import {createHash} from 'node:crypto';
import vm from 'node:vm';
import {createHudLookup,setHudProperty,setHudAttribute} from '../dist/hud-updates.mjs';
import {atWindowBooth} from '../dist/window-booth.mjs';
import {onParkingDrive} from '../dist/lower-plaza-plan.mjs';
import {onSepulvedaParking} from '../dist/sepulveda-parking-plan.mjs';
import {gymnasticsStops} from '../dist/gymnastics-plan.mjs';

// The indexed lookup follows replaced nodes and stays scoped to the game.
const index=new Map(),scope=new Set(),root={ownerDocument:{getElementById:id=>index.get(id)||null},contains:node=>scope.has(node)};
const lookup=createHudLookup(root),first={id:'action'},replacement={id:'action'},outside={id:'outside'};
index.set('action',first);scope.add(first);assert.equal(lookup('action'),first);
scope.delete(first);scope.add(replacement);index.set('action',replacement);assert.equal(lookup('action'),replacement);
index.set('outside',outside);assert.equal(lookup('outside'),null);assert.equal(lookup('missing'),null);
index.set('root',root);scope.add(root);assert.equal(lookup('root'),null);
let writes=0,value='',attr=null;
const changing={get textContent(){return value},set textContent(next){writes++;value=next},getAttribute:()=>attr,setAttribute(name,next){writes++;attr=next}};
for(let i=0;i<120;i++){setHudProperty(changing,'textContent','Ready');setHudAttribute(changing,'aria-pressed','false')}
assert.equal(writes,2);setHudProperty(changing,'textContent','Go');setHudAttribute(changing,'aria-pressed','true');assert.equal(writes,4);

const flowURL=new URL('./check-time-travel-flow.mjs',import.meta.url),flowSource=await readFile(flowURL,'utf8');
const boundary='// Exercise the actual URL/embedded-start bootstrap';
assert.equal(flowSource.split(boundary).length,2);
const foundation=flowSource.slice(0,flowSource.indexOf(boundary))
 .replace(/from\s*(['"])\.\.\/dist\//g,(_,q)=>'from '+q+new URL('../dist/',import.meta.url).href)
 .replaceAll('import.meta.url',JSON.stringify(flowURL.href));
const {harness,controller,source}=await import('data:text/javascript;base64,'+Buffer.from(foundation+'\nexport {harness,controller,source};').toString('base64'));
const html=await readFile(new URL('../dist/index.html',import.meta.url),'utf8');
const ids=[...html.matchAll(/\bid="([^"]+)"/g)].map(m=>m[1]);
assert.equal(new Set(ids).size,ids.length,'HUD IDs remain unique');
const optimizedNames=['bikePrompt','updateVehiclePowerControls','updateFlightControls','updateCarPrompt','updateGymRopeControls','updateTowerControls','syncViewChoice','updateLift','updateLabels'];
const baselineSource=process.argv[2]?await readFile(process.argv[2],'utf8'):null;
const locationBindings={};
for(const file of ['la-reina-plan','encino-car-wash-plan','hayvenhurst-corners-plan','encino-ihop-plan','encino-mcdonalds-plan','st-cyril-plan','ventura-76-plan','mcgees-storage-plan','mulberry-pizza-plan','casa-de-cadillac-plan','mobil-station-plan','ventura-dining-plan','road-grid','regional-roads-plan','freeway-plan','north-garage-stairs','north-parking','twenty-video-plan','north-retail-plan','neighborhood-infill-plan'])
 Object.assign(locationBindings,await import('../dist/'+file+'.mjs'));
function extract(text,name){
 const start=text.indexOf('function '+name+'('),end=text.indexOf('\n}',start)+2;
 assert(start>=0&&end>start,'Controller '+name);return text.slice(start,end);
}
function observedHUD(legacy=false){
 const h=harness(),e=h.ctx,nodes=new Map(),attributes=new Map(),originalGet=h.get;
 const counts={properties:0,attributes:0,cssSelectors:0,idLookups:0};
 function observe(node,id){
  if(nodes.has(id))return nodes.get(id);nodes.set(id,node);
  for(const name of ['textContent','hidden','disabled','title','value']){
   const bool=name==='hidden'||name==='disabled';let value=bool?!!node[name]:String(node[name]??'');
   Object.defineProperty(node,name,{configurable:true,get:()=>value,set:next=>{counts.properties++;value=bool?!!next:String(next??'')}});
  }
  let transform=node.style.transform||'';Object.defineProperty(node.style,'transform',{configurable:true,get:()=>transform,set:value=>{counts.properties++;transform=value}});
  const attrs=new Map();attributes.set(id,attrs);
  const getAttribute=node.getAttribute,setAttribute=node.setAttribute,removeAttribute=node.removeAttribute;
  node.getAttribute=name=>getAttribute(name)??null;
  node.setAttribute=(name,value)=>{counts.attributes++;attrs.set(name,String(value));setAttribute(name,value)};
  node.removeAttribute=name=>{counts.attributes++;attrs.delete(name);removeAttribute(name)};
  const select=node.querySelector;
  node.querySelector=selector=>{counts.cssSelectors++;return observe(select(selector),id+'/'+selector)};
  return node;
 }
 for(const id of ids)observe(originalGet(id),id);
 const get=id=>observe(originalGet(id),id);
 e.root.ownerDocument={getElementById:id=>{counts.idLookups++;return get(id)}};
 e.root.contains=node=>[...nodes.values()].includes(node);
 e.root.querySelector=selector=>{counts.cssSelectors++;return get(selector.slice(1))};
 e.$=legacy?id=>e.root.querySelector('#'+id):createHudLookup(e.root);
 Object.assign(e,locationBindings,{atWindowBooth,onParkingDrive,onSepulvedaParking,electronicsShop:{id:'electronics',view:{name:'Inside Robinson’s electronics'}},graphicsSettings:{refresh(){},focus(){}}});
 for(const name of ['boulevardParcels','retailLandmarks','streetLandmarks','localMapBounds']){
  const binding=source.match(new RegExp('^const '+name+'=[^\\n]+','m'))?.[0];assert(binding,name);
  vm.runInContext(binding.replace('const ','globalThis.'),e);
 }
 vm.runInContext(controller('nearbyBrowseShop'),e);
 if(legacy){
  for(const name of optimizedNames){
   const body=extract(baselineSource,name).replace('function updateLabels(','function actualUpdateLabels(');
   vm.runInContext(body,e);
  }
 }
 e.updateLabels=()=>e.actualUpdateLabels();e.ready=true;e.document.hidden=false;
 const snapshot=()=>({nodes:Object.fromEntries([...nodes].map(([id,n])=>[id,{text:n.textContent,hidden:n.hidden,disabled:n.disabled,title:n.title,value:n.value,transform:n.style.transform||'',attributes:Object.fromEntries(attributes.get(id))}])),nearVisit:e.nearVisit?.id??null,currentShop:e.currentShop?.id??null,bikeAction:e.bikeAction,carNearby:e.carNearby});
 return {...h,e,get,counts,snapshot,reset(){for(const key of Object.keys(counts))counts[key]=0}};
}
const scenarios=[
 ['atrium','brick','elevator-court'],['street','brick','intersection'],['renovated-atrium','photo','elevator-court'],
 ['gym','brick',gymnasticsStops.find(p=>p.id==='gymnastics-interior')?.id||'gymnastics-building'],
 ['mailbox','brick','hayvenhurst-mailbox'],['tower-lobby','brick','tower-lobby'],['modern-plaza','modern','modern-corner'],
 ['car','brick','intersection','sedan'],['ferrari','photo','intersection','Ferris Ferrari'],['flight','brick','intersection','DeLorean']
];
const results=[];
for(const [name,era,place,profile] of scenarios){
 const versions=baselineSource?[observedHUD(true),observedHUD()]:[observedHUD()];
 const states=[];
 for(const h of versions){
  const {e}=h;e.timeTravel={...e.timeTravel,era,unlocked:true};e.finishChoice.value=era;
  const stop=e.linkedPlace(place);assert(stop,'Known scenario '+place);h.flow.go(stop,false);
  if(profile){
   const slot=profile==='sedan'?0:e.cars.findIndex(c=>c.profile===profile);assert(slot>=0,'Known car '+profile);
   e.driveMode(slot);const car=e.cars[slot];Object.assign(car,{x:500,z:1100,y:profile==='DeLorean'?20:0,speed:3,yaw:0});
   if(profile==='DeLorean')Object.assign(car,{flightMode:'hover',flightBlend:1});
   [e.x,e.z]=e.world([car.x,car.z]);e.y=e.eyeY=car.y;
  }
  e.actualUpdateLabels();h.reset();
  for(let frame=0;frame<120;frame++)e.actualUpdateLabels();
  states.push({counts:{...h.counts},snapshot:h.snapshot()});
 }
 const final=states.at(-1);
 if(baselineSource)assert.deepEqual(final.snapshot,states[0].snapshot,name+' preserves HUD output and nearby actions');
 results.push({scenario:name,frames:120,...(baselineSource?{before:states[0].counts}:{}),after:final.counts});
}
const total=kind=>results.reduce((sum,r)=>sum+(r[kind]?.properties||0)+(r[kind]?.attributes||0),0);
if(baselineSource)assert(total('after')<total('before')*.2,'Repeated output writes are reduced by at least 80%');
const receipt={status:'PASS',frames:results.length*120,baselineCompared:!!baselineSource,
 runtimeSha256:createHash('sha256').update(source).digest('hex'),baselineSha256:baselineSource?createHash('sha256').update(baselineSource).digest('hex'):null,
 beforeWrites:baselineSource?total('before'):null,afterWrites:total('after'),results,
 limitations:['Counts measure controller and DOM work, not browser GPU frame rates.']};
if(process.argv[3])await writeFile(process.argv[3],JSON.stringify(receipt,null,2)+'\n');
console.log(JSON.stringify(receipt,null,2));
