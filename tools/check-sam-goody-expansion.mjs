// Shared Sam Goody, expanded through California Crisp's former bay. These
// routes cross the old room wall and tenant divider, so a renamed sign alone
// cannot satisfy the checks. The larger store keeps one clear entrance.
import assert from 'node:assert/strict';
import {RISE,SCALE,blocks,blocksForEra,retailRooms,retailRoomActive,foodCourtFace,
 heightAt,inside,places,placeForEra,suiteName} from '../dist/plan.mjs';
import {stockFor,allStockItems} from '../dist/store-stock.mjs';
import {musicStock1980s} from '../dist/stock-music.mjs';
import {samGoodyMusic1980s,samGoodyMusic1990s} from '../dist/stock-sam-goody.mjs';
import {renovatedFoodBanks} from '../dist/renovated-food-court-plan.mjs';
import {foodCourtTenants90} from '../dist/food-court-tenants-1990s.mjs';
import {foodSignSuites80,paintFoodCourt80} from '../dist/food-signs-1980s.mjs';
import {foodCourtTablesForEra} from '../dist/food-court-plan.mjs';
import {shoppingStops} from '../dist/film-shopping.mjs';
import {filmObstacle} from '../dist/movie-locations.mjs';

const room=retailRooms.find(r=>r.id===375),y=RISE*2;
assert(room&&room.level===2,'Sam Goody keeps its upper-floor identity');
assert.equal(room.finish,undefined,'The same room must be available in both decades');
const area=Math.abs(room.poly.reduce((sum,a,i)=>{
 const b=room.poly[(i+1)%room.poly.length];return sum+a[0]*b[1]-a[1]*b[0];
},0))*SCALE*SCALE/2;
assert(area>=33.3&&area>4.96*3.71*1.8,'The combined store gains at least 80 percent usable floor area');
assert.equal(allStockItems.length,212+samGoodyMusic1980s.length+samGoodyMusic1990s.length,
 'The photographed collections append after the established artwork catalogue');
assert.strictEqual(stockFor(125,'brick').items,musicStock1980s,'Licorice Pizza retains its original collection');
assert.equal(stockFor(125,'photo'),undefined,'Licorice Pizza keeps its existing era availability');
assert(!foodSignSuites80.includes(375),'Sam Goody must not remain a cookie-counter identity');
assert(foodSignSuites80.includes(352),'The early Chipyard artwork follows its preserved alcove shop');
assert.equal(paintFoodCourt80({},512,375),false,'Sam Goody has no remaining early food-sign painter');
assert(!foodCourtTenants90[341],'California Crisp is removed from the active later roster');
assert.deepEqual(renovatedFoodBanks.find(b=>b.bank==='north').ids,[343],
 'Orange Julius remains beside the enlarged music shop');
assert.deepEqual(blocks[2][4].ids,[375,375,375,371,369,367,365,363,399],
 'The early neighboring food tenants retain their stable identities');

let walkSamples=0,windowChecks=0;
const same=(a,b)=>assert(Math.hypot(a[0]-b[0],a[1]-b[1])<1e-9);
function walk(a,b,era,label){
 const steps=Math.ceil(Math.hypot(a[0]-b[0],a[1]-b[1])*SCALE/.08);
 for(let i=0;i<=steps;i++){
  const t=i/steps,p=a.map((n,j)=>n+(b[j]-n)*t);
  assert.equal(heightAt(...p,y,0,era==='brick'),y,`${era} ${label} blocked at ${p}`);
  walkSamples++;
 }
}
for(const era of ['brick','photo']){
 assert(retailRoomActive(room,era),'One shared room must be active in '+era);
 assert.equal(suiteName(375,era),'Sam Goody Records');
 assert.equal(suiteName(352,era),'The Chipyard');
 assert(foodCourtFace(352,era),'The relocated early Chipyard retains a real shop face');
 const collection=stockFor(375,era),expected=era==='brick'?samGoodyMusic1980s:samGoodyMusic1990s;
 assert.strictEqual(collection.items,expected,'Each decade uses its selected Sam Goody music collection');
 assert(collection.items.every(item=>item.year<(era==='brick'?1990:2000)),
  'The shared Sam Goody must not import future albums into the earlier era');
 const face=foodCourtFace(375,era),bay=face.block;
 assert(face.open,'The enlarged principal frontage has an entrance');
 assert(face.w>10,'The main sign spans the old music-shop and California Crisp widths');
 same(face.point(0),[133,115]);same(face.point(1),[166,115]);
 for(const p of room.poly){
  assert(inside(...p,bay.poly),'All room corners fit behind the merged frontage');
  assert(!blocksForEra(era)[2].some(b=>b!==bay&&inside(...p,b.poly)),
   'The enlarged shelves do not occupy a remaining neighboring shop');
 }
 const entry=room.front.point(.5,.55);
 walk(entry,room.view.p,era,'central entrance');
 walk(room.view.p,[149.5,106],era,'entry into the enlarged interior');
 for(const z of [103,106,109]){
  walk([138,z],[161,z],era,'former shelf wall and California Crisp divider');
  walk([161,z],[138,z],era,'return across the joined store');
 }
 // California Crisp's previous centered door is now part of the music-store
 // window frontage, without an extra doorway or a dangling interior corridor.
 assert.equal(heightAt(159.5,114.5,y,0,era==='brick'),null,
  'The former California Crisp door becomes the continuous music-store window');windowChecks++;
 for(const id of ['sam-goody','inside-sam-goody']){
  const view=placeForEra(places.find(p=>p.id===id),era);
  assert.equal(heightAt(...view.p,y,0,era==='brick'),y,'Bookmark arrives on supported floor');
  assert(view.fov>=80,'The enlarged shop has a suitable arrival lens');
  assert.equal(view.target[0],149.5,'Bookmark faces the enlarged store center');
  if(id==='sam-goody')for(const table of foodCourtTablesForEra(era))
   assert(Math.hypot(view.p[0]-table[0],view.p[1]-table[1])*SCALE>1.2,
    'The wider storefront viewpoint clears tables and chairs');
 }
 const plimsouls=shoppingStops.find(p=>p.id==='plimsouls-single');
 assert(plimsouls&&!plimsouls.finish,'The existing Plimsouls discovery survives in both eras');
 assert(inside(...plimsouls.target,room.poly),'The Plimsouls single stays inside Sam Goody');
 const shelfDepth=(plimsouls.target[0]-room.racks[0].a[0])*SCALE;
 assert(shelfDepth>.10&&shelfDepth<.57,'The Plimsouls single remains on the left shelf');
 assert(!filmObstacle(...plimsouls.p,y,era),'Its existing reading/viewing position is unobstructed');
 walk([149.5,106],plimsouls.p,era,'Plimsouls discovery approach');
}
assert.equal(foodCourtFace(341,'photo'),undefined,'The removed restaurant has no later storefront');
assert.equal(suiteName(341,'photo'),'','Removed California Crisp does not revert to an unrelated older name');
assert(foodCourtFace(341,'brick'),'The separate original Sandwiches Unlimited remains intact');
console.log(JSON.stringify({status:'passed',eras:2,walkSamples,windowChecks,
 frontageMetres:10.23,interiorSquareMetres:Math.round(area*100)/100,
 earlyAlbums:samGoodyMusic1980s.length,laterAlbums:samGoodyMusic1990s.length,catalogueItems:allStockItems.length}));
