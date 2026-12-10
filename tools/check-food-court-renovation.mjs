// The remodel must improve 1990s circulation while preserving the original
// Food Park outside explicitly requested revisions. Release 152 widens the
// shared north-side Sam Goody row and clears the Level 2 stair opening. Those
// bounded changes have focused checks; every other legacy edge stays frozen.
import assert from 'node:assert/strict';
import {createHash} from 'node:crypto';
import * as plan from '../dist/plan.mjs';
import * as food from '../dist/food-court-plan.mjs';
import {movieStops,filmObstacle} from '../dist/movie-locations.mjs';
import {getDirectoryPlaces} from '../dist/curated-directory.mjs';
import {foodCourtRenovation,renovatedFoodBanks} from '../dist/renovated-food-court-plan.mjs';
const {SCALE,RISE,blocks,blocksForEra,shopFace,foodCourtFace,placeForEra,heightAt,inside,outer,holes,isDeck,places}=plan;
const hash=value=>createHash('sha256').update(JSON.stringify(value)).digest('hex');
// Release 125 appends the two requested west-alcove shops. Preserve the
// original nine level-three blocks rather than treating new infill as a loss.
const originalBlocks=blocks.map((rows,level)=>level===2?rows.slice(0,9):rows);
const shell=Object.fromEntries(['outer','mallWalls','groundCourtOutline','flights','halfLandings','bridgeRims','landings','liftDock','escalatorEnds','lookouts'].map(key=>[key,plan[key]]));
assert.equal(hash(shell),'95e618942452c9fff6762a230e05cdcec725157384bd00f1a44b89071321cffe','The shell, columns and stair flight geometry remain exact');
assert.equal(hash([holes[0],holes[1].slice(2),holes[2]]),'68fad646ca45b8f6b17f62d0a147a3bf60e8b2abedf2f5a70459985408dfa5ad',
 'Only the two Level 2 north stair-opening vertices may change');
const untouchedBlocks=originalBlocks.map((rows,level)=>rows.filter((b,index)=>level!==2||index!==4));
assert.equal(hash(untouchedBlocks.map(rows=>rows.map(b=>({front:b.front,poly:b.poly})))),
 '36178921f05d2bf3e564f7b97ba32f70772ff1bb38e7cddace122394da25dfe9','All tenant-block shapes outside the expanded Sam Goody row remain exact');
assert.equal(hash(blocks[2].slice(3,8).filter((b,index)=>index!==1)),
 '1ab258fd3cffd5601c5fa165321bef39f2e6405c2b3966288a768aa49c5a5080','The other original Food Park and arcade assignments remain exact');
assert.equal(blocksForEra('brick'),blocks,'The original mode uses its original plan');
const faces=originalBlocks.map((rows,level)=>rows.map((b,row)=>level===2&&row===4?null:b.ids.map((id,i)=>{
 // Filling the blind pocket closes only Donna's two secondary return doors.
 // Her retained signed public face and every other entrance stay unchanged.
 if(level===2&&row===1&&i<2)return null;
 const f=shopFace(b,i);return{open:f.open,w:f.w,windows:f.windows,
  points:[0,.25,.5,.75,1].flatMap(u=>[-1.45,-.82,-.12,0,.7,1.1].map(d=>f.point(u,d)))};
})));
assert.equal(hash(faces),'f7a5ee3cbe92c8140b00102fe1ba330e4a295878c128d2f6f5a4062de8b896c2','Entrances outside the filled pocket and expanded Sam Goody row retain their serving faces');
assert(shopFace(blocks[2][1],5).open,'Donna\'s signed main entrance remains usable');
const originalSamples=[];
// Film props may move independently, including the requested phone relocation.
// Preserve the established floor samples outside the bounded north retail row.
// The shared room, door and former divider are checked by check-sam-goody-expansion.
for(let x=108;x<=282;x++)for(let z=88;z<=246;z++){
 if(x>=125&&x<=231&&z>=92&&z<=127)continue;
 originalSamples.push([x,z,heightAt(x,z,RISE*2,0,true)]);
}
assert.equal(hash(originalSamples),'059bd5a9da20f565f8f318503591428891a54811cfec88f27bd48a7ff8f7b21c','All 23,973 unaffected original food-area floor samples remain exact');

const renovated=blocksForEra('photo');
assert.notEqual(renovated,blocks,'The renovated era requires a distinct food-court plan');
for(const floor of [0,1])assert.deepEqual(renovated[floor],blocks[floor],'The food-court remodel does not rebuild other floors');
assert(renovated[2].includes(plan.cinema),'Pacific Four retains its architectural shell');
assert(renovated[2].includes(plan.arcadeForEra('photo').block),'The north arcade uses the same plan as rendering and collision');
assert(!renovated[2].includes(plan.arcade),'The old arcade footprint becomes part of the wider dining area');
const tenantIds=[371,369,365,363,361,343,359,357,331,333,335];
for(const id of [341,353,355,367]){
 assert(foodCourtFace(id,'brick'),'The original Food Park retains restaurant '+id);
 assert.equal(foodCourtFace(id,'photo'),undefined,'The retired restaurant has no 1990s serving face: '+id);
 assert(!renovated[2].some(b=>b.ids.includes(id)),'The retired restaurant has no 1990s block: '+id);
}
let openBays=0,closedCounters=0;
for(const id of tenantIds){
 const owners=renovated[2].filter(b=>b.ids.includes(id));
 assert.equal(owners.length,1,'Each relocated food tenant has one bank location: '+id);
 assert.equal(owners[0].ids.filter(n=>n===id).length,1,'Each relocated tenant has one main serving face: '+id);
 const f=foodCourtFace(id,'photo');assert(f,'Every food tenant has a principal serving frontage: '+id);
 if(f.open)openBays++;else closedCounters++;
}
assert.equal(openBays,11,'Every surviving full-width restaurant retains a usable entrance');
assert.equal(closedCounters,0,'The narrow closed south stalls have been eliminated');
assert.deepEqual([...new Set(renovatedFoodBanks.map(b=>b.bank))].sort(),['east','north','south'],
 'Restaurants occupy all three adjoining perimeter sides');
assert.equal(renovatedFoodBanks.find(b=>b.bank==='south').ids.length,3,
 'The south side redistributes the removed restaurants into three wider surviving shops');
let minFrontage=Infinity,maxFrontage=0;
for(const b of renovatedFoodBanks)for(let i=0;i<b.ids.length;i++){
 const f=shopFace(b,i),center=f.point(.5),publicPoint=f.point(.5,1);
 minFrontage=Math.min(minFrontage,f.w);maxFrontage=Math.max(maxFrontage,f.w);
 assert(f.w>=4,'Each restaurant frontage must be at least four metres wide: '+b.ids[i]);
 if(b.bank==='east')assert(publicPoint[0]<center[0],'Eastern restaurants face into the court');
 if(b.bank==='north')assert(publicPoint[1]>center[1],'Northern restaurants face south');
 if(b.bank==='south')assert(publicPoint[1]<center[1],'Southern restaurants face north');
 if(b.bank==='south')assert(f.w>=6.5,'The surviving southern restaurants gain full-width frontages: '+b.ids[i]);
 // Fixed full-size counter fittings and their 3.6 m rear panels must stay in
 // the actual shop footprint and retained outer shell, including corner bays.
 for(const u of [.02,.25,.5,.75,.98])for(const depth of [1,2,3.65]){
  const p=f.point(u,-depth);
  assert(inside(...p,b.poly),'Full-depth restaurant body fits behind its frontage: '+b.ids[i]);
  assert(inside(...p,outer[2]),'Restaurant body stays within the original shell: '+b.ids[i]);
  assert(!renovated[2].some(other=>other!==b&&inside(...p,other.poly)),
   'A restaurant cannot occupy another tenant or the arcade: '+b.ids[i]);
 }
}
const eastBank=renovatedFoodBanks.find(b=>b.bank==='east');
const southBank=renovatedFoodBanks.find(b=>b.bank==='south');
assert(!renovatedFoodBanks.some(b=>b.id==='renovated-east-north-food-bank'),
 'There is no inner north return projecting into the room in front of Time-Out');
assert.deepEqual(eastBank.front.at(-1),southBank.front.at(-1),'East storefronts join the south return');
assert.equal(eastBank.ids.length,7,'Removing Paradise leaves seven enlarged east-side restaurants');
const first=eastBank.front[0],last=eastBank.front.at(-1),axis=last.map((v,i)=>v-first[i]);
for(const p of eastBank.front)assert(Math.abs((p[0]-first[0])*axis[1]-(p[1]-first[1])*axis[0])<1e-8,
 'Every eastern frontage breakpoint lies on one straight line');
for(let i=0;i<eastBank.ids.length;i++)assert(shopFace(eastBank,i).w>4.80,
 'Each surviving east restaurant is wider than its release-124 bay');
const sbarro=foodCourtFace(357,'photo'),arcade=plan.arcadeForEra('photo');
assert.equal(eastBank.ids[0],357,'Sbarro occupies the east bank immediately beside the arcade');
assert(sbarro.point(.5)[0]>arcade.portal.point(.5)[0],
 'Sbarro sits to the right of the south-facing Time-Out frontage');
assert(Math.min(...arcade.block.front.map(p=>Math.hypot(sbarro.point(.5)[0]-p[0],sbarro.point(.5)[1]-p[1])))*SCALE<5,
 'Sbarro remains adjacent to the arcade rather than farther down the food court');
function shellDistance(p){
 return Math.min(...outer[2].map((a,i)=>{
  const b=outer[2][(i+1)%outer[2].length],dx=b[0]-a[0],dz=b[1]-a[1];
  const t=Math.max(0,Math.min(1,((p[0]-a[0])*dx+(p[1]-a[1])*dz)/(dx*dx+dz*dz)));
  return Math.hypot(p[0]-a[0]-t*dx,p[1]-a[1]-t*dz)*SCALE;
 }));
}
for(let i=0;i<eastBank.ids.length;i++)for(const u of [.05,.5,.95]){
 const distance=shellDistance(shopFace(eastBank,i).point(u));
 assert(distance>=4,'The straight front still leaves full-depth restaurants inside the retained shell: '+eastBank.ids[i]);
}
for(const p of eastBank.poly.slice(eastBank.front.length,-1))assert(shellDistance(p)<.12,
 'Restaurant backs occupy the shell; the northern closing return clears the arcade');
const julius=foodCourtFace(343,'photo');
assert(julius.windows.every(([a,b])=>(b-a)*julius.w>=1.82),'Full-size Orange Julius drinks and blenders retain their counter space');
assert((julius.windows[1][0]-julius.windows[0][1])*julius.w>=.99,'Julius retains a full metre-wide entrance');

let walkSamples=0;
const clear=(p,era)=>heightAt(...p,2*RISE,0,era==='brick')===2*RISE&&!filmObstacle(...p,2*RISE,era);
function walk(points,era,label){
 for(let segment=1;segment<points.length;segment++){
  const a=points[segment-1],b=points[segment],steps=Math.max(1,Math.ceil(Math.hypot(b[0]-a[0],b[1]-a[1])/.2));
  for(let i=0;i<=steps;i++){
   const p=[a[0]+(b[0]-a[0])*i/steps,a[1]+(b[1]-a[1])*i/steps];
   assert(clear(p,era),`${label}: ${era} blocked at ${p.map(n=>n.toFixed(3)).join(', ')}`);walkSamples++;
  }
 }
}
// The former inner return divided this room and screened the arcade. Check
// a broad public apron and three direct walks through the visible main opening.
let arcadeApronSamples=0;
for(let x=185;x<=207;x++)for(let z=125;z<=151;z++){
 assert(clear([x,z],'photo'),'The broad arcade apron stays clear at '+[x,z]);
 assert(!renovated[2].some(b=>inside(x,z,b.poly)),'The arcade apron cannot contain an internal restaurant island');
 arcadeApronSamples++;
}
for(const x of [190,198.2,206]){
 walk([[x,151],[x,116]],'photo','Direct arcade approach');
 walk([[x,116],[x,151]],'photo','Direct arcade return');
}
// Center and parallel lanes verify a real continuous passage, not disconnected
// camera points. Traverse both ways through the former central island.
const corridor=foodCourtRenovation.corridor;
for(const z of [corridor.clearNorth,corridor.clearNorth+2,168,corridor.clearSouth-2,corridor.clearSouth]){
 const route=[[corridor.start[0],z],[corridor.end[0],z]];walk(route,'photo','Cross-court promenade');walk([...route].reverse(),'photo','Return promenade');
 for(let x=corridor.start[0];x<=corridor.end[0];x++)assert(!renovated[2].some(b=>inside(x,z,b.poly)),'The principal sightline crosses no tenant block');
}
walk([corridor.start,foodCourtRenovation.eastTerminus.axisEnd],'photo','Eastward sightline terminus');
assert.equal(foodCourtRenovation.eastTerminus.mode,'open-bright','Unverified exterior glazing must remain an optional interpretation');
assert.deepEqual(foodCourtRenovation.eastTerminus.modes,['opaque','glazed','open-bright']);
assert.equal(foodCourtRenovation.evidence.eastWindow,'unresolved');
const tables=food.foodCourtTablesForEra('photo');
assert(tables.length>=24&&tables.length>food.foodCourtTablesForEra('brick').length,'The broad central room gains substantial seating');
assert((Math.max(...tables.map(p=>p[1]))-Math.min(...tables.map(p=>p[1])))*SCALE>20,'Dining spreads across the central room rather than lining one narrow aisle');
const northEdge=Math.max(...renovatedFoodBanks.filter(b=>b.bank==='north').flatMap(b=>b.front.map(p=>p[1])));
const southEdge=Math.min(...renovatedFoodBanks.filter(b=>b.bank==='south').flatMap(b=>b.front.map(p=>p[1])));
assert((southEdge-northEdge)*SCALE>20,'North and south perimeter fronts enclose a broad dining room');
for(const [x,z] of tables){
 assert(z+1.05/SCALE<corridor.clearNorth||z-1.05/SCALE>corridor.clearSouth||x<corridor.start[0]||x>corridor.end[0],'The full table and chair footprint clears the promenade');
 for(let i=0;i<24;i++){
  const a=i*Math.PI/12,p=[x+Math.cos(a)*1.05/SCALE,z+Math.sin(a)*1.05/SCALE];
  assert(clear(p,'photo'),'Each table and chair footprint has supported floor');
  assert(!renovated[2].some(b=>inside(...p,b.poly)),'Dining furniture remains outside tenant footprints');
 }
}
for(const id of tenantIds){
 const f=foodCourtFace(id,'photo');
 if(f.open){
  const doorWidth=(f.windows[1][0]-f.windows[0][1])*f.w;
  const lane=Math.min(.35,doorWidth/2-.20);
  for(const side of [-lane,0,lane]){
   const u=.5+side/f.w,route=[f.point(u,1.6),f.point(u,-1.6)];
   walk(route,'photo','Food bay '+id);walk([...route].reverse(),'photo','Food bay return '+id);
  }
 }else{
  walk([f.point(.2,.9),f.point(.8,.9)],'photo','Compact serving counter '+id);
  for(const u of [.2,.5,.8])assert.equal(heightAt(...f.point(u,-.12),2*RISE,0,false),null,'The full-width serving counter blocks walking: '+id);
 }
}

// Compare usable public space within the same shell, excluding shop interiors.
function publicArea(era){
 let cells=0;const rows=blocksForEra(era)[2],step=.5;
 for(let x=126.25;x<270;x+=step)for(let z=95.25;z<241;z+=step){
  if(!inside(x,z,outer[2])||inside(x,z,holes[2])&&!isDeck(x,z,2)||rows.some(b=>inside(x,z,b.poly)))continue;
  if(heightAt(x,z,2*RISE,0,era==='brick')===2*RISE)cells++;
 }
 return cells*step*step*SCALE*SCALE;
}
const originalArea=publicArea('brick'),renovatedArea=publicArea('photo');
assert(renovatedArea>originalArea,'Removing the islands must increase modeled public food-court area');
assert(renovatedArea>999.9205,'The broad room provides more public area than the release 117 narrow banks in the same sampled region');
// Jared explicitly permits bringing the straight wall inward. The revised
// dining room still exceeds the original Food Park without occupying its void.

const foodIds=['food','food-court-signs','food-court-seating','perrys-pizza','orange-julius','galleria-history'];
const filmIds=['perrys-shift','protective-ice'];
const stops=[...places.filter(p=>foodIds.includes(p.id)),...movieStops.filter(p=>filmIds.includes(p.id))];
for(const era of ['brick','photo']){
 for(const base of stops.filter(p=>!p.finish||p.finish===era)){
  const p=placeForEra(base,era);assert(clear(p.p,era),p.id+' must have a clear '+era+' arrival');
  if(era==='photo')for(const table of food.foodCourtTablesForEra(era)){
   assert(Math.hypot(p.p[0]-table[0],p.p[1]-table[1])*SCALE>1.2,p.id+' must arrive beside the tables and chairs');
  }
 }
 const stop=getDirectoryPlaces(era).find(p=>p.id==='food');
 assert.deepEqual(stop.p,placeForEra(places.find(p=>p.id==='food'),era).p,'Directory food marker and arrival match the selected era');
}

// Flood the bounded upper-floor area with real production collision. The
// half-step edge probes prevent a graph edge from jumping a thin counter wall.
function reachable(era){
 const xmin=98,xmax=281,zmin=60,zmax=260,width=xmax-xmin+1,height=zmax-zmin+1;
 const index=(x,z)=>(z-zmin)*width+x-xmin,valid=new Uint8Array(width*height),seen=new Uint8Array(width*height);
 for(let z=zmin;z<=zmax;z++)for(let x=xmin;x<=xmax;x++)valid[index(x,z)]=clear([x,z],era)?1:0;
 const start=placeForEra(places.find(p=>p.id==='food'),era).p;
 let seed=null,best=Infinity;
 for(let z=Math.floor(start[1])-2;z<=Math.ceil(start[1])+2;z++)for(let x=Math.floor(start[0])-2;x<=Math.ceil(start[0])+2;x++){
  if(x<xmin||x>xmax||z<zmin||z>zmax||!valid[index(x,z)])continue;
  const d=Math.hypot(x-start[0],z-start[1]);if(d<best){seed=[x,z];best=d;}
 }
 assert(seed&&best<1.5,'The food arrival connects to the bounded walking graph');
 const queue=[seed];seen[index(...seed)]=1;
 for(let k=0;k<queue.length;k++){
  const [x,z]=queue[k];
  for(const [dx,dz] of [[1,0],[-1,0],[0,1],[0,-1]]){
   const xx=x+dx,zz=z+dz;
   if(xx<xmin||xx>xmax||zz<zmin||zz>zmax)continue;
   const i=index(xx,zz);if(seen[i]||!valid[i]||!clear([x+dx/2,z+dz/2],era))continue;
   seen[i]=1;queue.push([xx,zz]);
  }
 }
 return p=>{
  for(let z=Math.floor(p[1])-1;z<=Math.ceil(p[1])+1;z++)for(let x=Math.floor(p[0])-1;x<=Math.ceil(p[0])+1;x++){
   if(x<xmin||x>xmax||z<zmin||z>zmax||!seen[index(x,z)]||Math.hypot(x-p[0],z-p[1])>1.5)continue;
   const n=Math.max(1,Math.ceil(Math.hypot(x-p[0],z-p[1])/.2));
   if(Array.from({length:n+1},(_,i)=>[x+(p[0]-x)*i/n,z+(p[1]-z)*i/n]).every(q=>clear(q,era)))return true;
  }
  return false;
 };
}
let destinations=0;
for(const era of ['brick','photo']){
 const connected=reachable(era);
 const targets=[...stops,...places.filter(p=>['arcade','arcade-floor','arcade-favorites','arcade-fighters','canyon-flight','sam-goody','inside-sam-goody','theatre','court-overlook'].includes(p.id))]
  .filter(p=>!p.finish||p.finish===era).map(p=>placeForEra(p,era));
 for(const p of targets){assert(connected(p.p),p.id+' must connect to the food court in '+era);destinations++;}
 assert(connected(plan.stairPoint(24,0)),'The main stairs connect to the remodeled food court');
 if(era==='photo')for(const id of tenantIds){assert(connected(foodCourtFace(id,era).point(.5,1.6)),'Aisle access to food tenant '+id);destinations++;}
}
console.log(JSON.stringify({originalSamples:originalSamples.length,walkSamples,arcadeApronSamples,destinations,openBays,closedCounters,tables:tables.length,frontageMetres:{minimum:minFrontage,maximum:maxFrontage},publicArea:{original:originalArea,renovated:renovatedArea,gain:renovatedArea-originalArea,release117:999.9205,release121:1047.82635}},null,2));
