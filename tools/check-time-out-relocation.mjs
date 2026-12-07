// Bounded physical checks for both Time-Out rooms. The later room moves by one
// rigid transform; its original cabinet sizes, local aisles and game identities
// must remain playable without depending on the unrelated regional route flood.
import assert from 'node:assert/strict';
import {createHash} from 'node:crypto';
import * as plan from '../dist/plan.mjs';
import {renovatedFoodBanks} from '../dist/renovated-food-court-plan.mjs';
import {filmObstacle} from '../dist/movie-locations.mjs';
const {RISE,SCALE,arcadeForEra,arcadeCabinetsForEra,heightAt,inside,places,placeForEra}=plan;
const y=2*RISE,hash=x=>createHash('sha256').update(JSON.stringify(x)).digest('hex');
const original=arcadeForEra('brick'),later=arcadeForEra('photo');
const near=(a,b,label)=>assert(Math.hypot(a[0]-b[0],a[1]-b[1])<1e-9,label);
assert.strictEqual(original.block,plan.arcade);
assert.equal(hash(original.block),'6f05a91f92b4bcbd0d6252168f9668dfab18a19e7404fce911b16277647edaa7','The original arcade outline is exact');
const portal={w:plan.arcadePortal.w,recess:plan.arcadePortal.recess,points:[0,.25,.5,.75,1].flatMap(u=>[-2,0,2].map(d=>plan.arcadePortal.point(u,d)))};
assert.equal(hash(portal),'2fc7496630e20c9b22142e68578fa87b18c023fc6a33314d97ca65077c57ef28','The original arcade portal is exact');
const early=arcadeCabinetsForEra('brick'),late=arcadeCabinetsForEra('photo');
assert.equal(hash(early.map(c=>({...c,game:{title:c.game.title,year:c.game.year,players:c.game.players}}))),
 'e3b0e4637f7b3dcb5befb798c591c5626a90837dbce51556e6a56be7b7ce58bd','Original cabinet positions, sizes and games remain exact');
assert.notStrictEqual(original.block,later.block);
assert(!plan.blocksForEra('photo')[2].includes(original.block),'The original arcade is no longer a later-era tenant island');
assert(plan.blocksForEra('photo')[2].includes(later.block),'The map and walls use the relocated arcade');
for(const key of ['front','poly'])for(let i=0;i<original.block[key].length;i++){
 near(later.block[key][i],later.point(original.block[key][i]),'The complete later room uses one rigid transform');
 near(later.toLocal(later.block[key][i]),original.block[key][i],'The relocation has a stable inverse');
}
for(let i=0;i<early.length;i++){
 near(later.toLocal(late[i].p),early[i].p,'Each later cabinet retains its original local station');
 assert(Math.abs(late[i].yaw-early[i].yaw-later.yaw)<1e-12,'Each later cabinet rotates with the room');
}
for(const u of [0,.25,.5,.75,1])for(const depth of [-2,0,2])near(later.portal.point(u,depth),later.point(original.portal.point(u,depth)),'Portal and collision share the room transform');
near(later.canyon.p,later.point(original.canyon.p),'The playable cabinet moves with the arcade');
near(later.soundCenter,later.point(original.soundCenter),'The arcade ambience moves with the room');
const gap=renovatedFoodBanks.find(b=>b.id==='renovated-north-food-bank');
assert.deepEqual(gap.ids,[341,343],'Two separate food tenants stand between Sam Goody and Time-Out');
assert.equal(gap.front[0][0],153);assert.equal(gap.front.at(-1)[0],181);
assert(later.portal.point(.5)[0]>181&&later.portal.point(.5)[1]<130,'The arcade entrance stands to their east on the north side');

const clear=(p,era)=>heightAt(...p,y,0,era==='brick')===y&&!filmObstacle(...p,y,era);
let walkSamples=0,controls=0,widthProbes=0;
function walk(points,era,label){
 for(let k=1;k<points.length;k++){
  const a=points[k-1],b=points[k],n=Math.max(1,Math.ceil(Math.hypot(b[0]-a[0],b[1]-a[1])/.2));
  for(let i=0;i<=n;i++){
   const p=[a[0]+(b[0]-a[0])*i/n,a[1]+(b[1]-a[1])*i/n];
   assert(clear(p,era),`${label}: ${era} blocked at ${p.map(x=>x.toFixed(4)).join(', ')}`);walkSamples++;
  }
 }
}
const aisleLoop=[[245.4,207.5],[245.4,234.2],[261.6,234.2],[261.6,207.5],[245.4,207.5]];
const ids=['arcade','arcade-floor','arcade-favorites','arcade-fighters','canyon-flight'];
for(const era of ['brick','photo']){
 const room=arcadeForEra(era),point=room.point,layout=arcadeCabinetsForEra(era);
 for(const id of ids){
  const base=places.find(p=>p.id===id),view=placeForEra(base,era);
  near(view.p,point(base.p),id+' follows the selected room');
  near(view.target,point(base.target),id+' keeps its local look direction');
  assert(clear(view.p,era),id+' has a clear arrival in '+era);
  assert.deepEqual(placeForEra(view,era).p,view.p,'Already resolved arcade views are idempotent');
  const other=era==='brick'?'photo':'brick';
  assert.deepEqual(placeForEra(view,other).p,placeForEra(base,other).p,'Resolved arcade views can change era without a second transform');
 }
 for(const cabinet of layout){
  assert(inside(...cabinet.p,room.block.poly),cabinet.game.title+' sits inside its room');
  assert.equal(heightAt(...cabinet.p,y,0,era==='brick'),null,cabinet.game.title+' body blocks walking');
  const control=[cabinet.p[0]+Math.sin(cabinet.yaw)*3,cabinet.p[1]+Math.cos(cabinet.yaw)*3];
  assert(clear(control,era),cabinet.game.title+' has a supported play position');
  const local=room.toLocal(cabinet.p),localYaw=cabinet.yaw-room.yaw;
  const localControl=room.toLocal(control);
  const aisle=Math.cos(localYaw)<-.99?[local[0],234.2]:[localControl[0]<253.5?245.4:261.6,local[1]];
  walk([point(aisle),control,point(aisle)],era,cabinet.game.title+' controls');controls++;
 }
 for(const x of [245.4,261.6])for(const side of [-1,0,1]){
  const lane=x+side*1.5/SCALE,path=[[lane,211],[lane,231.5]].map(point);
  walk(path,era,'Three-metre aisle');walk([...path].reverse(),era,'Return aisle');
 }
 walk(aisleLoop.map(point),era,'Both crossovers');walk([...aisleLoop].reverse().map(point),era,'Return crossovers');
 const welcome=[places.find(p=>p.id==='arcade').p,original.portal.point(.5)];
 walk([...welcome,[252.2,206],aisleLoop[0]].map(point),era,'Entrance to upright games');
 const [sx,sz]=original.canyon.p;
 const feature=[...welcome,[254.4,202.1],[sx-8,sz],[sx-3.9,sz]].map(point);
 walk(feature,era,'Featured playable game');walk([...feature].reverse(),era,'Featured game exit');
 const [x0,z0,x1,z1]=plan.arcadeCounterBounds;
 assert.equal(heightAt(...point([(x0+x1)/2,(z0+z1)/2]),y,0,era==='brick'),null,'Attendant counter blocks in the correct room');
 assert.equal(heightAt(...point(plan.arcadeChanger.p),y,0,era==='brick'),null,'Change machine blocks in the correct room');
 assert.equal(heightAt(...room.canyon.p,y,0,era==='brick'),null,'Featured cabinet blocks in the correct room');
}
// Width probes compare corresponding local positions, not the now distant rooms.
for(let i=0;i<early.length;i++){
 const a=early[i],b=late[i];if(a.width===b.width)continue;
 const lateral=(a.width+b.width)/4+.015,depth=.2;
 const p=[a.p[0]+(lateral*Math.cos(a.yaw)+depth*Math.sin(a.yaw))/SCALE,a.p[1]+(-lateral*Math.sin(a.yaw)+depth*Math.cos(a.yaw))/SCALE];
 assert.equal(heightAt(...p,y,0,true),a.width>b.width?null:y,'Original collision matches its visible cabinet width');
 assert.equal(heightAt(...later.point(p),y,0,false),b.width>a.width?null:y,'Relocated collision matches its visible cabinet width');widthProbes+=2;
}
assert(widthProbes>0);
for(const p of [original.canyon.p,[245.4,220],[261.6,210.5],[252.2,212.6]]){
 assert(!inside(...p,later.block.poly),'The former arcade is outside the new room');
 assert(clear(p,'photo'),'The former room releases actual public floor: '+p);
}
console.log(JSON.stringify({arcadeControlPositions:controls,walkSamples,widthProbes,arcadeBookmarks:ids.length*2,originalGeometry:'exact',relocation:'rigid',formerRoom:'public floor'},null,2));
