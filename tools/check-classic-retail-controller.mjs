// Bounded production-controller coverage for the shared classic shops,
// including the release 152 Sam Goody expansion and its decade collections.
// Reuse the established DOM/state harness without its world-route scenarios.
import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
import vm from 'node:vm';
import {retailRooms,retailRoomActive,placeName,suiteName,grid,RISE} from '../dist/plan.mjs';
import {stockFor} from '../dist/store-stock.mjs';

const flowURL=new URL('./check-time-travel-flow.mjs',import.meta.url);
const flowSource=await readFile(flowURL,'utf8');
const boundary='const {ctx,get,calls,flow}=harness();';
assert.equal(flowSource.split(boundary).length,2,'The bounded harness has one entry point');
const foundation=flowSource.slice(0,flowSource.indexOf(boundary))
 .replace(/from\s*(['"])\.\.\/dist\//g,(_,quote)=>'from '+quote+new URL('../dist/',import.meta.url).href)
 .replaceAll('import.meta.url',JSON.stringify(flowURL.href));
const {harness,controller,source}=await import('data:text/javascript;base64,'+Buffer.from(foundation+'\nexport {harness,controller,source};').toString('base64'));
const test=harness(),{ctx:e,flow:f,get}=test;

// Execute the real shelf-card painter and controls. This adapter records Canvas
// operations; visual appearance is reviewed with the production Canvas gallery.
const art=get('stock-art'),record={text:[],draws:0};
const state={canvas:art,font:'16px Arial',
 createLinearGradient:()=>({addColorStop(){}}),createRadialGradient:()=>({addColorStop(){}}),
 measureText:text=>({width:String(text).length*(parseFloat(state.font.match(/([\d.]+)px/)?.[1])||16)*.55}),
 fillText(text){record.text.push(String(text));record.draws++},strokeText(text){record.text.push(String(text));record.draws++}};
art.getContext=()=>new Proxy(state,{get:(target,key)=>key in target?target[key]:()=>{record.draws++}});
const bindings=['stock-select','stock-prev','stock-next','browse-stock'].map(id=>source.match(new RegExp('^\\$\\(\''+id+'\'\\)\\.(?:onchange|onclick)=[^\\n]+','m'))?.[0]);
assert(bindings.every(Boolean),'Production shelf controls must exist');
vm.runInContext(controller('showItem')+'\n'+bindings.join('\n'),e);

let dialogs=0,eraPairs=0,musicCards=0,toyCards=0;
for(const finish of ['brick','photo'])for(const id of [144,238,106,380,375]){
 assert(f.changeFinish(finish));
 const room=retailRooms.find(room=>room.id===id),stock=stockFor(id,finish);
 assert(retailRoomActive(room,finish));
 assert(f.go(room.view),'The interior bookmark must be reachable');
 f.actualUpdateLabels();
 assert.equal(e.currentShop?.id,id,'The physical room should identify its own shop');
 assert.equal(get('browse-stock').hidden,false,'The physical shop must expose Browse shelves');
 get('browse-stock').onclick();
 assert.equal(e.panel.open,true);
 assert.equal(get('panel-title').textContent,suiteName(id,finish));
 assert.equal(get('stock-select').children.length,stock.items.length);
 assert.equal(get('stock-period').textContent,stock.period||'A collection from this era');
 assert.equal(get('stock-name').textContent,stock.items[stock.featured??0].name);
 assert.equal(test.calls.tradeCounter,id===238&&finish==='photo','Only later Software Etc. exposes its trade counter');
 if(id===375)for(let index=0;index<stock.items.length;index++){
  const item=stock.items[index];
  get('stock-select').selectedIndex=index;get('stock-select').onchange();
  assert.equal(art.width,Math.round(560*item.size[0]/item.size[1]),
   'Music browsing preserves '+item.format+' package proportions');
  assert.equal(art.height,560);
  assert.equal(art.getAttribute('aria-label'),item.name+' original album cover · '+item.format);
  assert(get('stock-select').children[index].textContent.endsWith(' · '+item.format),
   'Album options distinguish vinyl, cassette and CD formats');
  assert.equal(get('stock-detail').textContent,item.detail);musicCards++;
 }
 if(id===106)for(let index=0;index<stock.items.length;index++){
  const item=stock.items[index];
  get('stock-select').selectedIndex=index;get('stock-select').onchange();
  assert.equal(art.width,Math.round(560*item.toyPackage.aspect),
   item.name+' browsing preserves the photographed package aspect despite its loose model');
  assert.equal(art.height,560);
  assert.equal(art.getAttribute('aria-label'),item.name+' original toy package');
  assert.equal(get('stock-detail').textContent,item.detail+(item.toyPackage.displayNote?' '+item.toyPackage.displayNote:''));
  assert.equal(get('stock-select').children[index].textContent,item.name);toyCards++;
 }
 get('stock-select').selectedIndex=stock.items.length-1;get('stock-select').onchange();
 assert.equal(get('stock-name').textContent,stock.items.at(-1).name);
 get('stock-next').onclick();assert.equal(get('stock-name').textContent,stock.items[0].name);
 get('stock-prev').onclick();assert.equal(get('stock-name').textContent,stock.items.at(-1).name);
 const next=finish==='brick'?'photo':'brick';
 assert(f.changeFinish(next));
 assert.equal(e.panel.open,false,'An era change must close the stale collection');
 f.actualUpdateLabels();
 assert.equal(e.currentShop?.id,id,'The same room remains a shop after changing era');
 assert.equal(f.walkHeight(...grid([e.x,e.z]),e.y),e.y,'The visitor retains clear supported floor');
 assert.equal(e.viewId,room.view.id,'A shared interior bookmark remains the same destination');
 dialogs++;eraPairs++;
}

const books=retailRooms.find(room=>room.id===121);
assert(f.changeFinish('brick'));assert(f.go(books.view));f.actualUpdateLabels();get('browse-stock').onclick();
assert.equal(get('panel-title').textContent,'B. Dalton Bookseller');
assert.equal(stockFor(121,'brick').kind,'books');
assert.match(get('stock-period').textContent,/bookseller.*novels.*nonfiction/);
assert.equal(get('stock-select').children.length,12);
assert.equal(art.width,Math.round(560*.15/.235),'Book covers retain their portrait proportions');
assert.equal(art.height,560);
for(let i=0;i<12;i++){
 get('stock-select').selectedIndex=i;get('stock-select').onchange();
 const item=stockFor(121,'brick').items[i];
 assert.equal(get('stock-name').textContent,item.name);
 assert(get('stock-detail').textContent.includes(item.author),'Book details identify their author');
}
assert(f.changeFinish('photo'));assert.equal(e.panel.open,false);
assert.equal(e.viewId,books.slug,'An original-only bookshop returns to its public doorway');
assert.equal(e.y,books.level*RISE);assert.equal(f.walkHeight(...grid([e.x,e.z]),e.y),e.y);
f.actualUpdateLabels();assert.notEqual(e.currentShop?.id,121,'The later era must not expose the original collection');

assert(f.changeFinish('brick'));
const games=retailRooms.find(room=>room.id===238);assert(f.go(games.view));f.actualUpdateLabels();get('browse-stock').onclick();
assert.equal(get('stock-name').textContent,'Rambo','The existing Rambo box is immediately browsable in early Software Etc.');
assert.equal(get('panel-title').textContent,placeName(games.view,'brick').slice(7));
assert.match(get('stock-period').textContent,/NES collection.*Nintendo.*Sega.*Atari/);
const rambo=stockFor(238,'brick').items.find(item=>item.name==='Rambo');
assert(rambo.coverArt?.rect,'Rambo retains its original photographed game-box front');
assert.equal(art.width,Math.round(560*rambo.coverArt.rect[2]/rambo.coverArt.rect[3]),
 'Rambo retains the original scanned cover proportions');
assert(record.draws>0&&record.text.length>0,'The actual selected-item artwork was painted');
console.log('Classic retail controller passed: '+dialogs+' shop dialogs, '+eraPairs+' shared-room era transitions including Sam Goody, B. Dalton books and early Software Etc. Rambo.');
console.log('Real physical shop detection, Browse/select/previous/next handlers, period labels, trade-counter gating, portrait covers and safe original-only doorway transition passed.');
console.log(musicCards+' actual Sam Goody reader cards preserve their package aspect, format labels and original-album accessibility text.');
console.log(toyCards+' actual KB reader cards preserve original-package proportions, selected edition notes and existing names/details.');
console.log('This is a bounded Node controller check, not a browser GPU test.');
