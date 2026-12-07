// Check the traced plan, complete public routes, and the actual rendered
// triangles against the movement controller. Retained parking is unchanged.
import assert from 'node:assert/strict';
import * as T from '../dist/vendor/three.module.min.js';
import {heightAt,RISE,SCALE} from '../dist/plan.mjs';
import {modernPlaces,modernBuildings,modernStairs,modernSurfaces,modernSiteObstacle,modernSiteHeight,
 modernSourcePoint as P,modernFountain,modernRotunda,modernStairHeight,modernInside,modernShopSigns,modernWayfinding,
 modernEntranceCanopyHeight} from '../dist/modern-galleria-plan.mjs';
import {buildModernGalleria} from '../dist/modern-galleria.mjs';
import {rubinsBounds} from '../dist/ventura-frontage.mjs';
import {lowerEscalatorPoint} from '../dist/lower-plaza-plan.mjs';
import {northGarageBounds} from '../dist/north-parking.mjs';
import {northLinkHeight} from '../dist/north-garage-stairs.mjs';
import {advanceCar,createDriveState,carExitPoint,canEnterCar,fleetHomes} from '../dist/driving.mjs';
import {baseFlightSolidHeight} from '../dist/delorean-flight.mjs';
const modern=(x,z,h)=>heightAt(x,z,h,0,false,true);
const legacy=(x,z,h)=>heightAt(x,z,h,0,false,false);
const near=(a,b,message)=>assert(Math.abs(a-b)<.025,message+` (${a} versus ${b})`);
const mix=(a,b,t)=>a.map((v,i)=>v+(b[i]-v)*t);
const radial=(p,r=10.8)=>{const d=p.map((v,i)=>v-modernRotunda.p[i]),len=Math.hypot(...d);return modernRotunda.p.map((v,i)=>v+d[i]/len*r/SCALE)};
const ring=()=>Array.from({length:73},(_,i)=>modernRotunda.p.map((v,k)=>v+[Math.cos(i/72*Math.PI*2),Math.sin(i/72*Math.PI*2)][k]*10.8/SCALE));
const samples=[];let entranceLanes=0;
function walk(points,height=0){
 for(let j=1;j<points.length;j++){
  const a=points[j-1],b=points[j],count=Math.ceil(Math.hypot(b[0]-a[0],b[1]-a[1])/.20);
  for(let i=1;i<=count;i++){
   const p=mix(a,b,i/count),next=modern(...p,height);
   assert(!modernSiteObstacle(...p,height),'Visible obstacle blocks the route at '+p+' height '+height);
   assert.notEqual(next,null,`Modern route blocked at ${p.map(v=>v.toFixed(2))}, h=${height.toFixed(3)}`);
   assert(Number.isFinite(next),'Every successful move has a finite floor');
   assert(Math.abs(next-height)<=.34,'Walking cannot jump between floors');
   assert(!modernSiteObstacle(...p,next),'Successful floor intersects a modern fixture');
   height=next;
  }
 }
 return height;
}
function walkBoth(points,start,end){
 near(walk(points,start),end,'Forward route must reach its destination elevation');
 near(walk([...points].reverse(),end),start,'Reverse route must return to its starting elevation');
}

// Independent anchors from the architectural first-floor plan, page 4 of
// the Galleria marketing package. Its north is right, not up.
assert(P([900,900])[1]<P([130,900])[1],'The parking end must lie north of Ventura');
assert(P([300,950])[0]>P([300,750])[0],'The Sepulveda frontage must lie east of Cheesecake');
const building=id=>modernBuildings.find(b=>b.id===id);
assert(modernInside(...P([300,940]),building('tower-records').poly),'Tower must occupy the later Urban Home frontage');
assert(modernInside(...P([180,790]),building('cheesecake').poly),'Cheesecake must be opposite Tower across the corner plaza');
assert.deepEqual(modernFountain.p,P([130,937]),'Fountain must match the circular corner landmark');
assert(modernFountain.p[1]>P([210,927])[1],'Fountain must stand in front of the rounded Tower tip');
assert(!modernSiteObstacle(...P([166,930]),1.2),'The plaza between the fountain and Tower must stay open');
assert.equal(modernSurfaces.filter(s=>s.level>0).length,2);
for(const s of modernSurfaces.filter(s=>s.level>0)){
 assert(s.poly.every(p=>Math.hypot(...p.map((v,i)=>v-modernRotunda.p[i]))*SCALE<12.1),
  'Upper galleries belong around the western rotunda, not above the promenade');
}

// Tenant positions use the actual facade, with the cinema and upper shops
// facing into the circular court rather than competing on the Ventura front.
const shopSign=id=>modernShopSigns.find(s=>s.id===id);
const pathCenter=s=>{
 const path=s.path||[s.a,s.b],lengths=path.slice(1).map((p,i)=>Math.hypot(p[0]-path[i][0],p[1]-path[i][1]));
 let remaining=lengths.reduce((sum,n)=>sum+n,0)/2;
 for(let i=0;i<lengths.length;i++){
  if(remaining<=lengths[i])return mix(path[i],path[i+1],remaining/lengths[i]);
  remaining-=lengths[i];
 }
};
const towerMiddle=pathCenter(shopSign('tower-records'));
near(Math.hypot(...towerMiddle.map((v,i)=>v-P([183.42,936.60])[i]))*SCALE,0,'Tower sign must center on the curved front tip');
const moved=Math.hypot(...towerMiddle.map((v,i)=>v-P([201.5,912])[i]))*SCALE;
assert(moved>3.048&&moved<6.096,'Tower sign moves the requested 10–20 feet');
assert(pathCenter(shopSign('dsw'))[1]>pathCenter(shopSign('arclight'))[1]);
assert(pathCenter(shopSign('arclight'))[1]>pathCenter(shopSign('fitness'))[1]);
for(const id of ['dsw','arclight','fitness']){
 const p=pathCenter(shopSign(id));
 assert(p[0]<modernRotunda.p[0],'The rotunda sign must sit on its western building facade');
 near(Math.hypot(p[0]-modernRotunda.p[0],p[1]-modernRotunda.p[1])*SCALE,12.25,'Rotunda facade radius');
}
const cheesecake=shopSign('cheesecake-ventura');
assert(cheesecake.y-cheesecake.h/2>5.02&&cheesecake.y+cheesecake.h/2<=5.7,'Cheesecake lettering must fit between the window floors');
assert.equal(modernWayfinding.length,0,'Unsupported floating wayfinding boards must stay removed');

// Shared streets, freeway surfaces, parking slabs and vehicle routes stay put.
for(const [x,z,h] of [[501,210,-.11],[610,575,-.11],[300,615,-.11],
 [449,-387,0],[530,-785,-.11],[211,-66,0],[116,-90,0],
 ...[0,2.91,5.82,8.73,11.64].map(h=>[190,-125,h])]){
 assert.equal(modern(x,z,h),legacy(x,z,h),`Shared surface moved at ${x},${z}`);
}
for(let z=northGarageBounds[1]+2;z<northGarageBounds[3]-2;z+=5){
 for(let x=northGarageBounds[0]+2;x<northGarageBounds[2]-2;x+=7){
  for(const h of [0,2.91,5.82,8.73,11.64])assert.equal(modern(x,z,h),legacy(x,z,h),'North garage deck changed');
 }
}
for(const h of [0,RISE,2*RISE])for(const x of [149,160])for(let z=-79;z<-49;z+=.7){
 const old=northLinkHeight(x,z,h);
 if(old!==undefined)assert.equal(modern(x,z,h),old,'Shared exterior garage stair changed');
}
for(const home of fleetHomes){
 const oldCar=createDriveState(home),newCar=createDriveState(home);
 for(let i=0;i<55;i++){
  const controls=i<35?{forward:true}:{brake:true};
  advanceCar(oldCar,controls,1/40,false);
  advanceCar(newCar,controls,1/40,false,()=>false,false,true);
 }
 assert.deepEqual(newCar,oldCar,'Shared vehicle trajectory changed');
 const parked=createDriveState(home),exit=carExitPoint(parked,false,()=>false,false,true);
 assert(exit,'No safe 2000s exit from '+home.name);
 assert(canEnterCar(parked,...exit.p,exit.height),'Cannot re-enter '+home.name);
}
const rubin=[(rubinsBounds[0]+rubinsBounds[2])/2,(rubinsBounds[1]+rubinsBounds[3])/2];
assert.equal(legacy(...rubin,0),null);assert.equal(modern(...rubin,0),0);
for(const x of [62-8.22/SCALE,62+8.22/SCALE])assert.equal(modern(x,650,0),0,'Old Rubin signpost still collides');
// This original mall escalator is beneath a new building. A visible closure
// at its lower mouth directs modern visitors to the unchanged parking ramp.
const oldEscalatorFoot=lowerEscalatorPoint(1);
assert.equal(modern(...oldEscalatorFoot,-RISE),null,'The obsolete escalator must have a collision-matched visible closure');
near(legacy(...oldEscalatorFoot,-RISE),-RISE,'The original-era escalator must remain usable');
walkBoth([[61,420],[61,400],[61,302],[61,280],[96,280],[112,280]],0,-RISE);

// Main circulation follows the actual plaza, promenade and curved northern
// storefront. Bends respect the outdoor tables and Comerica facade.
const main=[[112,890],[235,890],[235,869],[282,859],[574,859],[646,864],
 [670,810],[705,800],[835,752],[990,710],[1039,709]].map(P);
walkBoth(main,1.2,1.2);
for(const u of [282,320,380,440,500,560,574]){
 const p=P([u,859]);assert.equal(modern(...p,1.2),1.2);samples.push({p,h:1.2,label:'promenade'});
}
const groundBranches=[
 [[235,890],[179,884]],[[282,859],[421,860]],[[574,859],[529,860]],
 [[705,800],[721,761]],[[646,864],[643,919]],[[574,859],[553,859],[553,751],[554,751]]
].map(route=>route.map(P));
for(const route of groundBranches)walkBoth(route,1.2,1.2);
const rotundaStop=modernPlaces.find(p=>p.id==='modern-rotunda').p;
walkBoth([[235,869],[235,835],[309,754]].map(P).concat([rotundaStop]),1.2,1.2);
for(const h of [1.2,5.7,10.2]){
 walkBoth(ring(),h,h);
 for(let i=0;i<72;i+=6)samples.push({p:ring()[i],h,label:'rotunda ring'});
}
for(const stair of modernStairs){
 const dx=stair.b[0]-stair.a[0],dz=stair.b[1]-stair.a[1],len=Math.hypot(dx,dz);
 const start=[stair.a[0]-dx/len*.7,stair.a[1]-dz/len*.7],end=[stair.b[0]+dx/len*.7,stair.b[1]+dz/len*.7];
 walkBoth([start,stair.a,stair.b,end],stair.low,stair.high);
 // Side handrails block at their own elevation, not at an unrelated floor.
 const u=.56,p=mix(stair.a,stair.b,u),normal=[-dz/len,dx/len];
 const rail=p.map((v,i)=>v+normal[i]*stair.halfWidth),h=stair.low+(stair.high-stair.low)*u;
 assert(modernSiteObstacle(...rail,h),'A visible sloping stair rail must collide');
 for(const t of [.03,.19,.37,.55,.73,.91,.99]){
  const q=mix(stair.a,stair.b,t);samples.push({p:q,h:modernStairHeight(stair,...q),label:stair.id+' '+t});
 }
 if(stair.kind==='steps'){
  // Centre-line checks miss raised-slab lips and intersecting rails at the
  // broad front edges. Walk every 0.31m across the full usable width in both
  // directions, with street approach and a real plaza exit at each end.
  const inset=1,count=Math.ceil((stair.halfWidth-inset)*2);
  for(let lane=0;lane<=count;lane++){
   const side=-stair.halfWidth+inset+(stair.halfWidth-inset)*2*lane/count;
   const foot=stair.a.map((v,i)=>v-[dx,dz][i]/len*2+normal[i]*side);
   const head=stair.b.map((v,i)=>v+[dx,dz][i]/len*2+normal[i]*side);
   const route=[foot,head];
   if(stair.id==='north-parking-steps'){
    // The building beside this angled landing requires a turn after the
    // stair. Every lane must reach its central, unobstructed plaza approach.
    route.push(stair.b.map((v,i)=>v+[dx,dz][i]/len*2));
    route.push(stair.b.map((v,i)=>v+[dx,dz][i]/len*14));
   }
   const streetHeight=modern(...foot,stair.low);
   assert(Number.isFinite(streetHeight),'Every stair lane must have a walkable street approach');
   walkBoth(route,streetHeight,stair.high);entranceLanes++;
  }
  // The edge treads must exist in the actual mesh at their walkable height.
  for(const side of [-stair.halfWidth+1,stair.halfWidth-1]){
   for(const t of [.03,.19,.37,.55,.73,.91,.99]){
    const q=mix(stair.a,stair.b,t).map((v,i)=>v+normal[i]*side);
    samples.push({p:q,h:modernStairHeight(stair,...q),label:stair.id+' edge '+side+' '+t});
   }
   const landing=stair.b.map((v,i)=>v+[dx,dz][i]/len*.7+normal[i]*side);
   samples.push({p:landing,h:stair.high,label:stair.id+' full-width landing '+side});
  }
 }
}
const first=modernStairs.find(s=>s.id==='rotunda-escalator-1-0');
const second=modernStairs.find(s=>s.id==='rotunda-escalator-2-0');
walkBoth([rotundaStop,radial(first.a),first.a,first.b,radial(first.b)],1.2,5.7);
walkBoth([radial(second.a),second.a,second.b,radial(second.b)],5.7,10.2);
for(const place of modernPlaces){
 const h=place.height??place.level*RISE;
 near(modern(...place.p,h),h,`${place.id} must be on its advertised floor`);
 assert(!modernSiteObstacle(...place.p,h),`${place.id} overlaps a fixture`);
 if(place.level>0)walkBoth([radial(place.p),place.p],h,h);
 if(h>0)samples.push({p:place.p,h,label:place.id});
}
const north=modernStairs.find(s=>s.id==='north-parking-steps');
walkBoth([P([1039,709]),north.b,north.a,P([1089,718]),[211,-66]],1.2,0);
walkBoth([P([64,950]),[330,531],[90,515],[43,450],[43,427]],0,0);

// The historical invisible barrier came from a lower stair incorrectly
// blocking a solid upper floor. Exercise the actual rebuilt stacked geometry.
const aboveLowFlight=mix(first.a,first.b,.94);
assert.equal(modern(...aboveLowFlight,10.2),10.2,'The lower flight must not block the cinema floor above it');
samples.push({p:aboveLowFlight,h:10.2,label:'floor above lower flight'});
for(const h of [1.2,5.7,10.2])assert.equal(modern(...modernRotunda.p,h),null,'The open rotunda must not contain an invisible floor');

// Build actual triangles without a browser. Raycast from normal head height,
// so a misplaced plaza slab over a lower entry tread also fails this check.
const paintedLabels=[];
const makeCanvas=()=>({getContext:()=>new Proxy({},{
 get:(_,key)=>key==='measureText'?text=>({width:String(text).length*20}):key==='fillText'?text=>paintedLabels.push(text):()=>{},set:()=>true
})});
const scene=new T.Scene(),rendered=buildModernGalleria(scene,makeCanvas);scene.updateMatrixWorld(true);
const ray=new T.Raycaster(),down=new T.Vector3(0,-1,0);
// Independent source-plan locations probe glass and steel in the lower
// entrance roof. Previously the flying car saw only the plaza below it.
const entranceRoofProbes=[[205,860],[220,880],[250,885],[235.25,873.25],[224,898],[252,851]];
for(const source of entranceRoofProbes){
 const p=P(source);
 ray.set(new T.Vector3((p[0]-150)*SCALE,25,(p[1]-195)*SCALE),down);ray.near=0;ray.far=25;
 const hits=ray.intersectObject(rendered.group,true);
 const glazing=hits.find(hit=>hit.object.material.name==='2000s roof glazing'&&hit.point.y>9&&hit.point.y<15);
 assert(glazing,'Missing lower entrance canopy at source '+source);
 near(modernEntranceCanopyHeight(...p),glazing.point.y,'Canopy query must match actual glass triangles');
 const top=hits[0].point.y,solid=baseFlightSolidHeight(...p,true);
 assert(solid>=top-.025,'Flying DeLorean must clear the rendered canopy and its steel framing at '+source);
 assert(solid-top<.35,'Canopy flight clearance must stay close to the rendered roof at '+source);
}
for(const source of [[170,880],[290,880]])
 assert.equal(modernEntranceCanopyHeight(...P(source)),undefined,'Entrance canopy must not extend over adjacent open space');
const glassPanes=rendered.group.children.filter(m=>m.material?.name.startsWith('2000s pavilion glazed panel'));
assert(glassPanes.length===4&&new Set(glassPanes.map(m=>m.material.map)).size===1&&glassPanes[0].material.map,
 'The pavilion panes must share a continuous reflected street scene');
const cornerFlight=modernStairs.find(s=>s.id==='corner-plaza-steps');
const middle=mix(cornerFlight.a,cornerFlight.b,.48);
const dx=cornerFlight.b[0]-cornerFlight.a[0],dz=cornerFlight.b[1]-cornerFlight.a[1],length=Math.hypot(dx,dz);
const cornerSamples=[-.91,-.63,-.38,0,.38,.63,.91].map(side=>{
 const p=[middle[0]-dz/length*cornerFlight.halfWidth*side,middle[1]+dx/length*cornerFlight.halfWidth*side];
 const h=modernStairHeight(cornerFlight,...p);samples.push({p,h,label:'bowed plaza nosing '+side});return h;
});
assert(cornerSamples[3]>cornerSamples[0],'The rounded center of the run must project toward Ventura');
const modernSignAtlas=rendered.group.children.find(m=>m.material?.name==='2000s shared sign atlas')?.material.map;
assert(modernSignAtlas?.userData.signTiles.some(t=>t.label==='ArcLight CINEMAS'&&t.brand==='arclight'),
 'The actual sign atlas must allocate the outlined ArcLight wordmark');
for(const old of ['PACIFIC GALLERIA 16','NORTH PARKING','SHOPS · FOUNTAIN PLAZA','CINEMA · ROTUNDA'])assert(!paintedLabels.includes(old),'Stale floating/front label: '+old);
// Probe the rendered text and its immediate solid backing on every curved
// segment. This catches wrong-facing text, interrupted UV faces and detached
// panels that look plausible in the plan but float in the actual scene.
for(const id of ['tower-records','dsw','arclight','fitness','cheesecake-ventura','galleria','sherman-oaks']){
 const s=shopSign(id),path=s.path||[s.a,s.b];
 for(let i=1;i<path.length;i++){
  const a=path[i-1],b=path[i],p=mix(a,b,.5),dx=b[0]-a[0],dz=b[1]-a[1],length=Math.hypot(dx,dz);
  const n=new T.Vector3(-dz/length,0,dx/length),origin=new T.Vector3((p[0]-150)*SCALE,s.y,(p[1]-195)*SCALE).addScaledVector(n,.9);
  ray.set(origin,n.clone().negate());ray.near=0;ray.far=1.4;
  const hits=ray.intersectObject(rendered.group,true),text=hits.find(h=>h.object.material.name==='2000s shared sign atlas');
  assert(text,id+' must face the visitor on each facade segment');
  const support=s.style==='brand'||s.style==='raised'?'2000s warm limestone':'2000s graphite steel';
  const backing=hits.find(h=>h.distance>text.distance+.001&&h.object.material.name===support);
  assert(backing&&backing.distance-text.distance<.02,id+' lettering must lie against its solid fascia');
 }
}
for(const {p,h,label} of samples){
 ray.set(new T.Vector3((p[0]-150)*SCALE,h+1.8,(p[1]-195)*SCALE),down);ray.near=0;ray.far=2.0;
 const hit=ray.intersectObject(rendered.group,true)[0];
 assert(hit,'Missing rendered floor at '+label);
 assert(Math.abs(hit.point.y-h)<.035,`Rendered surface disagrees at ${label}: movement ${h}, triangle ${hit.point.y}`);
}
console.log(`Traced 2000s layout passed: all destinations, mounted facade signs, continuous promenade, 3 complete rotunda circuits, 9 stair flights and ${entranceLanes} entrance lanes both ways, ${samples.length} actual triangle checks, ${entranceRoofProbes.length} entrance canopy flight checks, parking access and all ${fleetHomes.length} shared cars.`);
