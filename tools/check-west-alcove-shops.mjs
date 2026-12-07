// Focused integration checks for the two compact stores in the former blind
// west pocket. Exercise the production plan, shelves and browsing controller.
import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
import vm from 'node:vm';
import {blocks,blocksForEra,westAlcoveShops,retailRooms,retailRoomActive,places,suiteName,inside,heightAt,SCALE,RISE} from '../dist/plan.mjs';
import {stockFor,allStockItems} from '../dist/store-stock.mjs';

const ids=[391,392],eras=['brick','photo'],level=2,y=level*RISE;
assert.strictEqual(blocks[2].at(-1),westAlcoveShops);
assert.deepEqual(westAlcoveShops.front,[[71,200],[81,200],[91,200]]);
assert.deepEqual(westAlcoveShops.poly,[[71,200],[81,200],[91,200],[91,217],[71,217]]);
assert.equal(allStockItems.length,169,'Five appended items fit the existing 13-column atlas');
assert.equal(Math.ceil(Math.sqrt(allStockItems.length)),13);
let walkingSamples=0,shelfProbes=0;
const supported=(p,era)=>heightAt(...p,y,0,era==='brick')===y;
function route(points,era,label){
 for(let j=1;j<points.length;j++){
  const a=points[j-1],b=points[j],steps=Math.max(1,Math.ceil(Math.hypot(b[0]-a[0],b[1]-a[1])*SCALE/.10));
  for(let i=0;i<=steps;i++){
   const p=a.map((v,k)=>v+(b[k]-v)*i/steps);
   assert(supported(p,era),`${label}: blocked ${era} sample ${p}`);walkingSamples++;
  }
 }
}
for(const era of eras){
 assert(blocksForEra(era)[2].includes(westAlcoveShops));
 // The existing alcove and east-facing Commando booth keep their approach.
 route([[114,172],[102,171],[90,184],[74,190.5]],era,'phone alcove');
 for(const id of ids){
  const room=retailRooms.find(r=>r.id===id),stock=stockFor(id,era);
  assert(room&&stock&&retailRoomActive(room,era));
  assert.equal(room.level,level);assert.equal(room.front.open,true);
  const entrance=(room.front.windows[1][0]-room.front.windows[0][1])*room.front.w;
  assert(entrance>=1.90,'Compact shop entrance stays full walking width');
  const center=room.pos(0,-2.65),outside=places.find(p=>p.id===room.slug);
  assert.equal(outside.suite,id);assert.equal(suiteName(id,era),stock===stockFor(391,era)?'Sunglass Hut':'Things Remembered');
  for(const p of room.poly)assert(inside(...p,westAlcoveShops.poly),'Shelf room belongs to the new pocket');
  route([[90,184],[82,190],outside.p,room.front.point(.5,.55),room.view.p,center],era,String(id));
  for(const rack of room.racks)for(const u of [.3,.5,.7]){
   assert.equal(heightAt(...rack.point(u,.25),y,0,era==='brick'),null,'Physical shelf blocks walking');
   route([center,rack.point(u,.93)],era,id+' browsing aisle');shelfProbes++;
  }
  assert(stock.items.length>0&&stock.items.every(item=>allStockItems.includes(item)&&typeof item.art==='function'&&typeof item.model==='function'));
  assert(stock.headers.length===3);
 }
}

// Reuse the established actual-controller harness without running its broad
// world routes or modifying the runtime application.
const flowURL=new URL('./check-time-travel-flow.mjs',import.meta.url),source=await readFile(flowURL,'utf8');
const boundary='const {ctx,get,calls,flow}=harness();';assert.equal(source.split(boundary).length,2);
const foundation=source.slice(0,source.indexOf(boundary))
 .replace(/from\s*(['"])\.\.\/dist\//g,(_,quote)=>'from '+quote+new URL('../dist/',import.meta.url).href)
 .replaceAll('import.meta.url',JSON.stringify(flowURL.href));
const {harness,controller,source:runtimeSource}=await import('data:text/javascript;base64,'+Buffer.from(foundation+'\nexport {harness,controller,source};').toString('base64'));
const {flow:f,ctx:e,get}=harness();let dialogs=0;
const art=get('stock-art'),record={draws:0};
const state={canvas:art,font:'16px Arial',
 createLinearGradient:()=>({addColorStop(){}}),createRadialGradient:()=>({addColorStop(){}}),
 measureText:text=>({width:String(text).length*(parseFloat(state.font.match(/([\d.]+)px/)?.[1])||16)*.55})};
art.getContext=()=>new Proxy(state,{get:(target,key)=>key in target?target[key]:()=>{record.draws++}});
const bindings=['stock-select','stock-prev','stock-next','browse-stock'].map(id=>runtimeSource.match(new RegExp('^\\$\\(\''+id+'\'\\)\\.(?:onchange|onclick)=[^\\n]+','m'))?.[0]);
assert(bindings.every(Boolean),'Production shelf controls must exist');
vm.runInContext(controller('showItem')+'\n'+bindings.join('\n'),e);
for(const era of eras)for(const id of ids){
 assert(f.changeFinish(era));const room=retailRooms.find(r=>r.id===id);
 assert(f.go(room.view));f.actualUpdateLabels();
 assert.equal(e.currentShop?.id,id);assert.equal(get('browse-stock').hidden,false);
 get('browse-stock').onclick();assert.equal(e.panel.open,true);
 assert.equal(get('panel-title').textContent,suiteName(id,era));
 assert.equal(get('stock-select').children.length,stockFor(id,era).items.length);
 get('stock-select').selectedIndex=stockFor(id,era).items.length-1;get('stock-select').onchange();
 assert.equal(get('stock-name').textContent,stockFor(id,era).items.at(-1).name);
 get('stock-next').onclick();assert.equal(get('stock-name').textContent,stockFor(id,era).items[0].name);
 get('stock-prev').onclick();assert.equal(get('stock-name').textContent,stockFor(id,era).items.at(-1).name);
 assert(f.changeFinish(era==='brick'?'photo':'brick'));assert.equal(e.panel.open,false);
 f.actualUpdateLabels();assert.equal(e.currentShop?.id,id);dialogs++;
}
assert(record.draws>0,'The production product painter must paint the new merchandise');
console.log(JSON.stringify({status:'PASS',shops:ids.length,eras:eras.length,walkingSamples,shelfProbes,dialogs,stockItems:allStockItems.length,atlasColumns:13,boothAlcoveRetained:true}));
