// Run the actual still-view controller with asynchronous image/Canvas adapters.
// The assertions inspect which production HTML asset is loaded and which era
// row/time column is drawn, including after switches from a different view.
import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
import vm from 'node:vm';
import {places,placeForEra,retailRooms,suiteName,world,grid} from '../dist/plan.mjs';
import {modernPlaces} from '../dist/modern-galleria-plan.mjs';
import {retrowaveHorizon} from '../dist/district-plan.mjs';
import {roofAccess,roofSkylight,roofServiceLanding} from '../dist/roof-walk.mjs';
import {movieById} from '../dist/movie-locations.mjs';
import {towerRoofStop,towerLobbyStop,towerEntranceStop} from '../dist/executive-tower-plan.mjs';
import {venturaDiningStop} from '../dist/ventura-dining-plan.mjs';
import {gelsonsMarket} from '../dist/gelsons-market-plan.mjs';
import {houseOfBilliards} from '../dist/house-of-billiards-plan.mjs';
import {blockbusterVideo} from '../dist/blockbuster-video-plan.mjs';
import {laReinaPlan} from '../dist/la-reina-plan.mjs';
import {encinoCarWash} from '../dist/encino-car-wash-plan.mjs';
import {hayvenhurstCorners} from '../dist/hayvenhurst-corners-plan.mjs';
import {genestaPark} from '../dist/genesta-park-plan.mjs';
import {encinoIhop} from '../dist/encino-ihop-plan.mjs';
import {encinoMcdonalds} from '../dist/encino-mcdonalds-plan.mjs';
import {montanaBank} from '../dist/montana-bank-plan.mjs';
import {stCyril} from '../dist/st-cyril-plan.mjs';
import {ventura76} from '../dist/ventura-76-plan.mjs';
import {mcgeesStorage} from '../dist/mcgees-storage-plan.mjs';
import {mulberryPizza} from '../dist/mulberry-pizza-plan.mjs';
import {casaDeCadillac} from '../dist/casa-de-cadillac-plan.mjs';
import {mobilStation} from '../dist/mobil-station-plan.mjs';
import {hayvenhurstHouseIds,hayvenhurstMailbox,isHayvenhurstRevealed,setHayvenhurstRevealed} from '../dist/hayvenhurst-reveal.mjs';

const [source,html]=await Promise.all([
 readFile(new URL('../dist/walk.mjs',import.meta.url),'utf8'),
 readFile(new URL('../dist/index.html',import.meta.url),'utf8')
]);
const start=source.indexOf('function openStillViews(){'),end=source.indexOf('\ntry{initialise()',start);
assert(start>=0&&end>start,'The production fallback controller must be available');
const controller=source.slice(start,end);
const mailboxStopBinding=source.match(/^const hayvenhurstMailboxStop=\{[\s\S]+?^ height:[^\n]+;/m)?.[0];
assert(mailboxStopBinding,'The mailbox fallback uses the production bookmark');
const parcelBinding=source.match(/^const boulevardParcels=\[[^\n]+/m)?.[0],streetBinding=source.match(/^const streetLandmarks=\[[^\n]+/m)?.[0];
assert(parcelBinding&&streetBinding,'Use the actual street-landmark availability gate');
const landmarks={laReinaPlan,encinoCarWash,gelsonsMarket,hayvenhurstCorners,genestaPark,encinoIhop,encinoMcdonalds,montanaBank,stCyril,ventura76,mcgeesStorage,blockbusterVideo,houseOfBilliards,mulberryPizza,casaDeCadillac,mobilStation};
const streetLandmarks=new Function(...Object.keys(landmarks),parcelBinding+'\n'+streetBinding+'\nreturn streetLandmarks;')(...Object.values(landmarks));
setHayvenhurstRevealed(false);
const nodes=new Map(),draws=[],pending=[],requested=[];
function element(id){
 const classes=new Set();
 return {id,dataset:{},hidden:false,textContent:'',clientWidth:390,clientHeight:680,
  classList:{contains:key=>classes.has(key),remove:key=>classes.delete(key),toggle(key,on){if(on)classes.add(key);else classes.delete(key)}},
  getContext:type=>{assert.equal(type,'2d');return {fillRect(){},drawImage(image,...values){draws.push({src:image.src,values})}}}
 };
}
for(const tag of html.matchAll(/<i\b[^>]*\bid="([^"]+)"[^>]*>/g)){
 const node=element(tag[1]);
 for(const [,name,value] of tag[0].matchAll(/\bdata-([\w-]+)="([^"]*)"/g)){
  node.dataset[name.replace(/-([a-z])/g,(_,letter)=>letter.toUpperCase())]=value;
 }
 nodes.set(node.id,node);
}
for(const id of ['store-still','loading','roof-next'])nodes.set(id,element(id));
const $=id=>nodes.get(id),still=$('store-still'),notice=$('loading');
class ImageAdapter{
 naturalWidth=0;naturalHeight=0;
 set src(value){this.source=value;requested.push(value);pending.push(this)}
 get src(){return this.source||''}
}
function flushImages(){
 let count=0;
 while(pending.length){
  assert(++count<30,'Fallback image loading did not settle');
  const image=pending.shift(),asset=[...nodes.values()].find(node=>node.dataset.model===image.src||node.dataset.lockedModel===image.src)?.dataset;
  const id=image.src.split('/').at(-1).replace(/\.webp$/,''),compact=['north-coupe','motor-inn-777','drive','freeway-ramps','west-parking-drive','rubins-red-hot','north-garage-stairs','north-garage-landing'].includes(id),plaza=['north-parking','may-north-entrance'].includes(id);
  const width=compact?800:plaza?640:960,height=compact?480:plaza?384:576;
  image.naturalWidth=width*(asset?.skyEras?4:asset?.eras==='all-developed'?3:asset?.eras==='historic-modern'?2:1);
  image.naturalHeight=height*(asset?.retroEras?asset.retroEras.split(' ').length:asset?.skyEras?asset.skyEras.split(' ').length:asset?.paired==='true'?2:1);
  image.onload?.();
 }
}
const e={console,Image:ImageAdapter,ResizeObserver:class{observe(){}},$,
 ready:true,usingStillViews:false,graphicsViewport:null,graphicsLifecycle:null,graphicsSettings:{refresh(state){assert.equal(state.available,false)}},
 root:{dataset:{fallbackViews:'./photo-views/fallback.webp'}},canvas:{},redrawStill:null,
 finishChoice:{value:'photo'},timeChoice:{value:'day'},viewId:'intersection',x:0,z:0,y:0,
 places,modernPlaces,retailRooms,suiteName,grid,roofAccess,roofSkylight,roofServiceLanding,movieById,
 towerRoofStop,towerLobbyStop,towerEntranceStop,venturaDiningStop,gelsonsMarket,houseOfBilliards,blockbusterVideo,
 hayvenhurstHouseIds,hayvenhurstMailbox,isHayvenhurstRevealed,
 streetLandmarks,currentShop:null,go(){},
 insideCastlePark:()=>false,arcadeEraLabel:()=>'',outside:true};
e.inWilderness=()=>e.finishChoice.value==='wilderness';e.in2000s=()=>e.finishChoice.value==='modern';
e.bikeAvailable=()=>e.finishChoice.value==='photo';e.lightingArea=()=>e.outside?'outdoor':'interior';
vm.createContext(e);vm.runInContext(mailboxStopBinding+'\n'+controller+'\nglobalThis.openFallback=openStillViews;',e);
e.openFallback();flushImages();
assert.equal(e.ready,false,'Still view must not claim an active 3D renderer');
function show(era,mode,id,outside=true){
 e.finishChoice.value=era;e.timeChoice.value=mode;e.viewId=id;e.outside=outside;
 const stop=placeForEra(id===retrowaveHorizon.id?retrowaveHorizon:places.find(place=>place.id===id)||modernPlaces.find(place=>place.id===id)||movieById.get(id),era);
 [e.x,e.z]=world(stop?.p||[568,631]);e.y=stop?.height||0;
 draws.length=0;e.redrawStill();flushImages();
 return draws.at(-1);
}
const modes=['day','night','cloudy','sunset'];
const anchors={intersection:['brick','photo','modern'],'ventura-view':['brick','photo','modern'],
 'elevator-court':['brick','photo'],'modern-corner':['modern']};
let currentChecks=0,retroChecks=0,staleChecks=0;
for(const [view,eras] of Object.entries(anchors)){
 assert.equal($('sky-'+view+'-files')?.dataset.skyEras,eras.join(' '),'The current-sky row order must be explicit in HTML');
 for(const [row,era] of eras.entries())for(const [column,mode] of modes.entries()){
  const draw=show(era,mode,view,view!=='elevator-court');
  assert.equal(still.hidden,false,'Current sky should be available at '+view+'/'+era+'/'+mode);
  assert.equal(draw?.src,'./photo-views/sky-'+view+'.webp','An old weather/junction asset won precedence');
  assert.deepEqual(Array.from(draw.values.slice(0,4)),[column*960,row*576,960,576],'Wrong era row or time column');
  assert(still.classList.contains('rendered-light'),'Accurate sky stills must bypass old CSS color filters');
  assert(draw.values[6]<=still.clientWidth&&draw.values[7]<=still.clientHeight,'Phone fallback should retain the full sky composition');
  assert.match(notice.textContent,/Still view/);currentChecks++;
 }
}
const retroAnchors={...anchors,'retrowave-horizon':['brick','photo','modern']};
for(const [view,eras] of Object.entries(retroAnchors)){
 assert.equal($('retro-'+view+'-files')?.dataset.retroEras,eras.join(' '),'Retrowave era order must be explicit in HTML');
 for(const [row,era] of eras.entries()){
  const draw=show(era,'retrowave',view,view!=='elevator-court');
  assert.equal(still.hidden,false,'Retrowave should be available at '+view+'/'+era);
  assert.equal(draw?.src,'./photo-views/retrowave-'+view+'.webp','Retrowave must never reuse a day/sunset still');
  assert.deepEqual(Array.from(draw.values.slice(0,4)),[0,row*576,960,576],'Wrong Retrowave era row');
  assert(still.classList.contains('rendered-light'),'Retrowave color must not receive old CSS tint filters');
  assert(draw.values[6]<=still.clientWidth&&draw.values[7]<=still.clientHeight,'Retrowave still retains its full composition on phones');
  assert.match(notice.textContent,/Still view/);retroChecks++;
  const returned=show(era,'day',view,view!=='elevator-court');
  if(anchors[view])assert.equal(returned?.src,'./photo-views/sky-'+view+'.webp','Leaving Retrowave restores the current regular sky asset');
  else{assert.equal(returned,undefined);assert(still.hidden,'A Retrowave-only viewpoint must not display mislabeled normal light')}
 }
}
for(const era of ['brick','photo','modern'])for(const mode of [...modes,'xmas']){
 assert.equal(show(era,mode,'retrowave-horizon'),undefined,'The new view has no ordinary-mode still assets');
 assert(still.hidden);assert.match(notice.textContent,/WebGL/);
}
for(const era of ['brick','photo','modern'])for(const id of ['valley-center','blockbuster-video','inside-blockbuster-video','inside-house-of-billiards']){
 assert.equal(show(era,'retrowave',id),undefined,'Unsupported Retrowave views must not display ordinary daylight');
 assert(still.hidden);assert.match(notice.textContent,/Retrowave needs WebGL/);
}
for(const era of ['brick','photo']){
 assert.equal(show(era,'sunset','modern-corner'),undefined);
 assert(still.hidden);assert.match(notice.textContent,/belongs to the 2000s/);
}
assert.equal(show('modern','day','elevator-court'),undefined);
assert(still.hidden);assert.match(notice.textContent,/earlier Galleria/);

for(const era of ['photo','modern'])for(const id of ['valley-center','blockbuster-video','mulberry-pizza']){
 for(const mode of ['night','cloudy','sunset']){
  assert.equal(show(era,mode,id),undefined,'Stale outdoor mode should not draw an inaccurate sky');
  assert(still.hidden);assert.match(notice.textContent,new RegExp('updated '+mode+' sky'));
  assert.match(notice.textContent,/Ventura & Sepulveda or Across Ventura Boulevard/);staleChecks++;
 }
 assert(show(era,'day',id),'Existing day views must remain available');assert.equal(still.hidden,false);
}
assert.equal(show('photo','sunset','drive'),undefined);assert(still.hidden);staleChecks++;
assert(!requested.includes('./photo-views/street-sunset.webp'),'Stale street sunset should not be fetched');
assert(!requested.includes('./photo-views/weather-atrium-street.webp'),'Current anchor views should not fetch the old weather sheet');

// These established interior stops are explicitly indoor even though the
// district-wide lighting classifier may treat their neighborhood as outside.
for(const era of ['brick','photo','modern'])for(const mode of modes)for(const id of ['inside-house-of-billiards','inside-blockbuster-video']){
 const draw=show(era,mode,id,true);
 assert.equal(draw?.src,'./photo-views/'+id+'.webp','An indoor shop should retain its fallback view');
 assert.equal(still.hidden,false);
}
// Four wider views can see small parts of the secret neighborhood. They have
// matching locked/revealed sheets with the same layout and original era order.
// Switching back and forth must select the right image even when both versions
// are already cached, without fetching another copy or painting a stale frame.
const mailboxSurroundings=[
 ['gelsons-market','all-developed'],['encino-car-wash','all-developed'],
 ['ventura-bank','all-developed'],['imperial-rooftop-glove','all-developed']
];
assert.deepEqual([...nodes.values()].filter(node=>node.dataset.lockedModel).map(node=>node.id).sort(),
 mailboxSurroundings.map(([id])=>id+'-files').sort(),'Exactly the four observed surrounding views use locked alternates');
let surroundingChecks=0;
for(const [id,layout] of mailboxSurroundings){
 const asset=$(id+'-files').dataset;
 assert.equal(asset.eras,layout,id+' preserves its sheet layout');
 assert.equal(asset.model,'./photo-views/'+id+'.webp',id+' retains its revealed source');
 assert.equal(asset.lockedModel,'./photo-views/'+id+'-mailbox-locked.webp',id+' has its locked source');
 for(const [eraColumn,era] of ['brick','photo','modern'].entries())for(const revealed of [false,true,false,true]){
  setHayvenhurstRevealed(revealed);
  const expected=revealed?asset.model:asset.lockedModel;
  const before=requested.filter(src=>src===expected).length;
  const draw=show(era,'day',id);
  const column=layout==='all-developed'?eraColumn:Number(layout==='historic-modern'&&era==='modern');
  assert.equal(still.hidden,false,id+' remains available '+(revealed?'after':'before')+' mailbox use');
  assert.equal(draw?.src,expected,id+' chooses the correct mailbox state');
  assert(draws.every(frame=>frame.src===expected),'No cached frame from the other mailbox state is drawn');
  assert.deepEqual(Array.from(draw.values.slice(0,4)),[column*960,0,960,576],id+' preserves the era crop in either state');
  assert(draw.values[6]<=still.clientWidth&&draw.values[7]<=still.clientHeight,'The full composition still fits the phone');
  assert.equal(requested.filter(src=>src===expected).length,before||1,'A cached state switch reuses the existing sheet');
  surroundingChecks++;
 }
}
setHayvenhurstRevealed(false);
// New neighborhood bookmarks use actual era-specific geometry in a three-column strip.
let neighborhoodChecks=0;
for(const [column,era] of ['brick','photo','modern'].entries())for(const id of ['ventura-bank','ventura-bank-interior','executive-parking','executive-parking-roof','neighborhood-street','imperial-tower','animation-studio','van-nuys-airport','airport-runway','airport-house','airwolf','imperial-rooftop','imperial-rooftop-glove','sepulveda-dam','lake-balboa','wildlife-lake','fashion-square','fashion-square-court']){
 const draw=show(era,'day',id,!['ventura-bank-interior','animation-studio','fashion-square-court'].includes(id));
 assert.equal(still.hidden,false,'Neighborhood view missing in '+era+': '+id);
 assert.equal(draw?.src,$(id+'-files')?.dataset.lockedModel||'./photo-views/'+id+'.webp');
 assert.deepEqual(Array.from(draw.values.slice(0,4)),[column*960,0,960,576],'Wrong neighborhood era strip');
 assert(draw.values[6]<=still.clientWidth&&draw.values[7]<=still.clientHeight,'Neighborhood composition must fit phone screen');
 neighborhoodChecks++;
}
console.log(`Neighborhood fallback passed: ${neighborhoodChecks} current era crops for shared neighborhood, basin, airport and rooftop views.`);
let mailboxChecks=0;
for(const era of ['brick','photo','modern'])for(const mode of [...modes,'xmas','retrowave'])for(const id of [...hayvenhurstHouseIds,'hayvenhurst-mailbox']){
 const before=requested.length;
 assert.equal(show(era,mode,id),undefined,'A locked house or mailbox cannot load a revealing still');
 assert(still.hidden);assert.match(notice.textContent,/mailbox needs the 3D view/);
 assert.equal(requested.length,before,'Locked house images are not requested');mailboxChecks++;
}
setHayvenhurstRevealed(true);
for(const era of ['brick','photo','modern'])for(const id of ['genesta-park','basin-connector-bridge','castle-river-bridge','east-valley-river-bridge','target','wendys','costco','twenty-video','cvs','fedex','marshalls','valley-college','monarch-stadium','sepulveda-apartments','hayvenhurst-house','hayvenhurst-ranch','hayvenhurst-end-house','eastern-house','newcastle-towers','newcastle-courtyard','courtyard-apartments','courtyard-apartments-court']){
 const draw=show(era,'day',id);
 assert.equal(still.hidden,false,'Shared park, bridge and retail views remain available in '+era+': '+id);
 assert.equal(draw?.src,'./photo-views/'+id+'.webp');
 const column=$(id+'-files').dataset.eras==='all-developed'?['brick','photo','modern'].indexOf(era):0;
 assert.deepEqual(Array.from(draw.values.slice(0,4)),[column*960,0,960,576],'Shared outdoor view uses its complete era image');
 assert(draw.values[6]<=still.clientWidth&&draw.values[7]<=still.clientHeight,'New outdoor composition fits the phone screen');
}
// Release136 gives every selected road view a distinct image for its usable era.
// These fixed inventories also catch a missing metadata upgrade. Image adapters
// use the preserved per-cell resolutions; final packing checks validate files.
const roadThreeEraViews=["ventura-76","house-of-billiards","blockbuster-video","mulberry-pizza","st-cyril","ventura-restaurants","encino-mcdonalds","encino-ihop","hayvenhurst-corners","gelsons-market","encino-car-wash","mobil-station","genesta-park","target","wendys","costco","cvs","marshalls","gymnastics-building","sepulveda-apartments","hayvenhurst-house","hayvenhurst-ranch","hayvenhurst-end-house","twenty-video","eastern-house","newcastle-towers","courtyard-apartments","monarch-stadium","basin-connector-bridge","castle-river-bridge","east-valley-river-bridge"];
const roadClassicPairs=["north-coupe","motor-inn-777","drive","freeway-ramps","west-parking-drive","rubins-red-hot","north-garage-stairs","north-garage-landing","north-parking","may-north-entrance"];
let roadCropChecks=0,roadSuppressionChecks=0;
for(const id of roadThreeEraViews){
 const asset=$(id+'-files').dataset;assert.equal(asset.eras,'all-developed',id+' has three explicit era columns');
 for(const [column,era] of ['brick','photo','modern'].entries()){
  const draw=show(era,'day',id);assert.equal(still.hidden,false);assert.equal(draw?.src,asset.model);
  assert.deepEqual(Array.from(draw.values.slice(0,4)),[column*960,0,960,576],id+' uses its exact era crop');roadCropChecks++;
 }
}
for(const id of roadClassicPairs){
 const asset=$(id+'-files').dataset,plaza=['north-parking','may-north-entrance'].includes(id),w=plaza?640:800,h=plaza?384:480;
 assert.equal(asset.paired,'true',id+' has a separate classic era row');assert.equal(asset.times,undefined,'Obsolete weather cells are not used');
 if(plaza)assert.equal(asset.standalone,'true','New road still bypasses the shared plaza atlas');
 for(const [row,era] of ['photo','brick'].entries()){
  const draw=show(era,'day',id);assert.equal(still.hidden,false);assert.equal(draw?.src,asset.model);
  assert.deepEqual(Array.from(draw.values.slice(0,4)),[0,row*h,w,h],id+' uses its exact classic crop');roadCropChecks++;
 }
 assert.equal(show('modern','day',id),undefined,id+' retains the modern suppression');assert(still.hidden);roadSuppressionChecks++;
}
for(const era of ['brick','photo'])for(const mode of ['night','cloudy','sunset','xmas','retrowave']){
 assert.equal(show(era,mode,'rubins-red-hot'),undefined,'Removing obsolete Rubins weather cells retains suppression');assert(still.hidden);roadSuppressionChecks++;
}
console.log(`Road-era fallback passed: ${roadCropChecks} exact crops across ${roadThreeEraViews.length} three-era views and ${roadClassicPairs.length} classic pairs, plus ${roadSuppressionChecks} retained suppression cases.`);
setHayvenhurstRevealed(false);
for(const id of hayvenhurstHouseIds){
 assert.equal(show('photo','day',id),undefined,'Cached house images do not bypass the reveal state');assert(still.hidden);mailboxChecks++;
}
const holiday=show('modern','xmas','modern-christmas-court');
assert.equal(holiday?.src,'./photo-views/xmas-modern-christmas-court.webp');
assert.equal(still.hidden,false);assert(still.classList.contains('rendered-light'));
const horse=show('modern','xmas','modern-pf-changs');
assert.equal(horse?.src,'./photo-views/xmas-modern-pf-changs.webp');assert.equal(still.hidden,false);
assert.equal(show('photo','xmas','intersection'),undefined);
assert(still.hidden);assert.match(notice.textContent,/snow-covered Christmas scene/);
assert.equal(show('wilderness','sunset','intersection'),undefined);
assert(still.hidden);assert.match(notice.textContent,/1880s trail/);

console.log(`Sky fallback passed: ${currentChecks} exact regular era/time crops, ${retroChecks} Retrowave crops, ${staleChecks} stale outdoor views suppressed, ${mailboxChecks} locked mailbox/house cases, ${surroundingChecks} surrounding-view state/crop cases, both indoor shops retained in 3 eras, and current Christmas views unchanged.`);
