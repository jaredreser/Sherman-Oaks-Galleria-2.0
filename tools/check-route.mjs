import {christmasCourt,holidayObstacle,holidayTreePoint,santaPoint} from '../dist/holiday-court.mjs';
import {movieStops,publicPhones,filmObstacle} from '../dist/movie-locations.mjs';
import {nearProtector,protectorCenter,protectorStop,protectorWall} from '../dist/protector-display.mjs';
import {freewayDeck,freewayRamps,rampSection,camarillo,camarilloExit,westLine,serviceStreet} from '../dist/freeway-plan.mjs';
import {venturaPoint} from '../dist/road-grid.mjs';
import {regionalBounds} from '../dist/regional-roads-plan.mjs';
import {plazaNorthStairs} from '../dist/district-plan.mjs';
import {arcadePortal,canyonCabinet,pacificAuditorium} from '../dist/plan.mjs';
import {lowerEscalatorPoint,lowerOpening,plazaCover,plazaHalfWidth} from '../dist/lower-plaza-plan.mjs';
import assert from 'node:assert/strict';
import {createWheelWalk} from '../dist/wheel-walk.mjs';
import {carContains,createDriveState,fleetHomes} from '../dist/driving.mjs';
import {heightAt,stairPoint,northPier,flights,flightPoint,blocks,shopFace,RISE,SCALE,retailRooms,courtBenches,places,suiteName,placeName,placeForEra,cinema,cinemaEntrance,cinemaBooth,arcade,inside,holes,escalatorEnds,escalatorPoint,liftCenter,arcadeCabinetsForEra} from '../dist/plan.mjs';
const [entry,leftLower,rightUpper,leftUpper]=flights;
const foot=flightPoint(entry,entry.start+2),middle=stairPoint(24,0),top=stairPoint(24,0);
const floorStarts=[foot,middle,top];
const leftArc=stairPoint(-2.5,3),rightArc=stairPoint(2.5,-3.5);
const approach=[
 foot,flightPoint(entry,entry.end),leftArc,flightPoint(leftLower,leftLower.start),
 flightPoint(leftLower,leftLower.end+5),stairPoint(24,14),middle
];
const upper=[
 middle,stairPoint(24,-14),flightPoint(rightUpper,rightUpper.start+5),
 flightPoint(rightUpper,rightUpper.end),rightArc,stairPoint(3.3,0),
 flightPoint(leftUpper,leftUpper.start),flightPoint(leftUpper,leftUpper.end+5),
 stairPoint(24,14),top
];
assert.equal(walkPath(approach,0),RISE);
assert.equal(walkPath(upper,RISE),2*RISE);
assert.equal(walkPath([...upper].reverse(),2*RISE),RISE);
assert.equal(walkPath([...approach].reverse(),RISE),0);
for(const f of [1,2]){
 assert.equal(walkPath([stairPoint(1,-17),stairPoint(-3,0),stairPoint(1,18)],f*RISE),f*RISE);
 assert.equal(heightAt(...northPier,f*RISE),null);
}
function reach(a,b,f,finish='photo',christmas=false){
 const s=2,zMin=f===0?-56:0,rows=f===0?285:220,cols=156,q=[],seen=new Uint8Array(cols*rows),id=(x,z)=>Math.round((z-zMin)/s)*cols+Math.round(x/s);
 q.push(id(...a));seen[q[0]]=1;
 for(let k=0;k<q.length;k++){const at=q[k],x=at%cols*s,z=zMin+Math.floor(at/cols)*s;if(Math.hypot(x-b[0],z-b[1])<3)return true;
 for(const [xx,zz] of [[x+s,z],[x-s,z],[x,z+s],[x,z-s]]){
  if(xx<0||xx>=cols*s||zz<zMin||zz>=zMin+rows*s)continue;const i=id(xx,zz);if(seen[i])continue;seen[i]=1;
  const next=heightAt(xx,zz,f*RISE,0,finish==='brick');if(next!==null&&Math.abs(next-f*RISE)<.08&&!filmObstacle(xx,zz,next,finish)&&!(christmas&&holidayObstacle(xx,zz,next)))q.push(i);
 }}return false;
}
for(const point of [holidayTreePoint,santaPoint]){
 assert(holidayObstacle(...point,0));
 assert(!holidayObstacle(...point,RISE));
}
assert(!holidayObstacle(...christmasCourt.p,0));
assert.equal(heightAt(...christmasCourt.p,0),0);
for(const finish of ['brick','photo']){
 for(const target of [liftCenter,foot,escalatorEnds[0],places.find(p=>p.id==='atrium').p]){
  assert(reach(christmasCourt.p,target,0,finish,true),'Christmas court route to '+target);
 }
}
for(const floor of [1,2]){
 assert(reach(floorStarts[floor],stairPoint(-3,0),floor),'The north bridge must connect to the stair exit');
}
for(const flight of flights){
 for(const side of [-2.1,2.1]){
  const lane=[flightPoint(flight,flight.start,side),flightPoint(flight,flight.end,side)];
  assert.equal(walkPath(lane,flight.base),flight.base+RISE/2);
 }
}
for(const source of places){
 const p=placeForEra(source,source.finish||'photo');
 const arrival=p.height??p.level*RISE;
 assert.equal(heightAt(...p.p,arrival,0,p.finish==='brick'),arrival,p.id+' has no floor at its arrival height');
 if(!p.outdoor)assert(reach(p.level<0?places.find(stop=>stop.id==='lower-plaza').p:floorStarts[p.level],p.p,p.level,p.finish||'photo'),p.id+' unreachable');
}
for(const source of [...movieStops,publicPhones]){
 for(const finish of source.finish?[source.finish]:['brick','photo']){
  const p=placeForEra(source,finish),arrival=p.height??p.level*RISE;
  assert.equal(heightAt(...p.p,arrival,0,finish==='brick'),arrival,p.id+' must land on a floor');
  assert(!filmObstacle(...p.p,arrival,finish),p.id+' arrival intersects a film prop');
  if(!p.outdoor)assert(reach(floorStarts[p.level],p.p,p.level,finish),p.id+' must be reachable on foot');
 }
}
console.log('Verified film-prop visits, payphone clearances and routes through the shops and Pacific Four.');
for(const [level,suite,name] of [
 [0,144,'Comic City'],[0,114,'Foot Locker'],[0,106,'KB Toys'],[0,133,"Miller's Outpost"],
 [1,279,'Metropolis Clothing'],[1,238,'Software Etc.'],[2,350,'Pacific Four Theaters'],
 [2,380,'Radio Shack'],[2,375,'Sam Goody Records'],[2,352,'The Chipyard'],[2,363,'Fast and Natural']
]){
 assert.equal(suiteName(suite),name);
 assert.equal(blocks[level].filter(b=>b.ids.includes(suite)).length,1,name+' needs one location');
}
assert.equal(suiteName(363,'brick'),"Amir's Falafel");
assert.equal(suiteName(375,'brick'),'The Chipyard');
assert.equal(suiteName(238,'brick'),'Orofino Fine Jewelers');
assert(blocks.flat().every(b=>b.ids.every(id=>!/^suite\s+\d+/i.test(suiteName(id)))));
const theaterFace=shopFace(cinema,cinemaEntrance);
const kayBlock=blocks[2].find(b=>b.ids.includes(322));
const kayFace=shopFace(kayBlock,kayBlock.ids.indexOf(322));
assert.deepEqual(theaterFace.point(0),kayFace.point(1),'The public frontages of Pacific Four and Kay must meet');
assert.equal(cinema.ids.filter(id=>id===350).length,1);
assert.equal(theaterFace.open,true);
const betweenShops=[kayFace.point(.5,-1.5),kayFace.point(.5,1.1),kayFace.point(.96,1.0),
 theaterFace.point(.20,1.1),theaterFace.point(.5,1.1),theaterFace.point(.5,-3)];
assert.equal(walkPath(betweenShops,2*RISE),2*RISE);
assert.equal(walkPath([...betweenShops].reverse(),2*RISE),2*RISE);
const theaterView=places.find(p=>p.id==='theatre');
assert.equal(walkPath([theaterView.p,theaterFace.point(.5,1.1),theaterFace.point(.5,-3)],2*RISE),2*RISE);
for(const u of [0,.25,.5,.75,1]){
 assert.equal(heightAt(...theaterFace.point(u,3.26),2*RISE),2*RISE,'The box-office apron must stay on the balcony');
}
assert.equal(heightAt(...theaterFace.point(cinemaBooth.u,cinemaBooth.offset),2*RISE),null);
assert.equal(walkPath([theaterFace.point(.5,3.6),theaterFace.point(.5,-3)],2*RISE),2*RISE);
const arcadeEras=['brick','photo'];
for(const finish of arcadeEras){
 const cabinets=arcadeCabinetsForEra(finish),lastYear=finish==='brick'?1989:1999;
 assert.equal(cabinets.length,20,'Each era needs twenty upright games');
 assert.equal(new Set(cabinets.map(c=>c.game.title)).size,20,'No duplicate game in '+finish);
 for(const {game,p} of cabinets){
  assert(Number.isInteger(game.year)&&game.year>=1970&&game.year<=lastYear,game.title+' is outside the '+finish+' era');
  if(game.players>2)assert([252.2,254.8].includes(p[0]),game.title+' needs a central multiplayer position');
 }
 for(const id of ['arcade','arcade-floor','arcade-favorites','arcade-fighters']){
  assert(placeName(places.find(p=>p.id===id),finish).includes(finish==='brick'?'1980s':'1990s'),'Arcade directory label must follow the era');
 }
}
const earlyCabinets=arcadeCabinetsForEra('brick'),laterCabinets=arcadeCabinetsForEra('photo');
const earlyTitles=new Set(earlyCabinets.map(c=>c.game.title));
assert.deepEqual(laterCabinets.map(c=>c.game.title).filter(title=>earlyTitles.has(title)).sort(),['Galaga','Pac-Man']);
const laterCarryovers=new Set(['Galaga','Pac-Man','Teenage Mutant Ninja Turtles']);
assert(laterCabinets.every(c=>c.game.year>=1990||laterCarryovers.has(c.game.title)),'Only identified classics may predate the 1990s lineup');
assert.deepEqual(earlyCabinets.map(({p,yaw})=>({p,yaw})),laterCabinets.map(({p,yaw})=>({p,yaw})),'Switching eras must preserve cabinet positions and aisles');
assert(inside(245.4,220,arcade.poly));assert(reach(places.find(p=>p.id==='arcade').p,[245.4,220],2));assert.equal(heightAt(169,218,RISE),null);

// Simulate a continuous walk in both directions, including curb and stair height changes.
function walkPath(points,startY,liftY=0,openTunnel=false){
 let h=startY;
 for(let k=1;k<points.length;k++){
  const a=points[k-1],b=points[k],samples=Math.ceil(Math.hypot(b[0]-a[0],b[1]-a[1])/.2);
  for(let i=1;i<=samples;i++){
   const x=a[0]+(b[0]-a[0])*i/samples,z=a[1]+(b[1]-a[1])*i/samples;
   const next=heightAt(x,z,h,liftY,openTunnel);
   assert.notEqual(next,null,'Blocked route at '+x.toFixed(1)+', '+z.toFixed(1)+' from height '+h.toFixed(2));
   assert(Math.abs(next-h)<.20);h=next;
  }
 }
 return h;
}
// Enter suite 109 through its storefront and circle the robot on foot.
const demoLoop=[[208,315.5],[220,315.5],[222,311],[230,311],[230,321],[222,321],[220,315.5],[208,315.5]];
assert.equal(walkPath(demoLoop,0),0);
assert.equal(heightAt(...protectorCenter,0),null);
assert.equal(heightAt(protectorWall.x,protectorWall.z,0),null);
assert(nearProtector(...protectorStop.p,0));
assert(!nearProtector(...protectorStop.p,RISE));
assert(!nearProtector(214,315.5,0));

const atriumToCorner=[[155,232],[177,274],[201,310],[201,390],[200,430],[200,512],[441,512],[441,623],[323,623]];
const promenadeLoop=[[323,623],[441,623],[441,513],[322,513],[322,501],[322,462],[319,432],[320,204],[229,204]];
assert.equal(walkPath(atriumToCorner,0),0);
assert.equal(walkPath([...atriumToCorner].reverse(),0),0);
assert.equal(walkPath(promenadeLoop,0),RISE);
assert.equal(walkPath([...promenadeLoop].reverse(),RISE),0);
assert(reach(middle,[229,204],1),'Plaza and interior stairs must connect');
// The rear flight and the east apron give both classic eras a complete route
// to the garage without any segment passing through the mall or May Co.
const northPromenadeRoute=[[321.5,432],[321.5,182],[321.5,176],[321.5,137],
 [321.5,126],[315,112],[315,-118],[242,-118],[230,-118],[213,-118]];
for(const finish of ['brick','photo']){
 assert.equal(walkPath(northPromenadeRoute,RISE,0,finish==='brick'),0,finish+' promenade to parking');
 assert.equal(walkPath([...northPromenadeRoute].reverse(),0,0,finish==='brick'),RISE,finish+' parking to promenade');
 for(const x of [311,321.5,332]){
  const lane=[[x,179],[x,plazaNorthStairs.bounds[1]-2]];
  assert.equal(walkPath(lane,RISE,0,finish==='brick'),0,finish+' rear stair lane down');
  assert.equal(walkPath([...lane].reverse(),0,0,finish==='brick'),RISE,finish+' rear stair lane up');
 }
}
// The upper mouth is genuinely open; the empty ground under a high stair
// must not let a visitor jump onto the upper treads from the side.
assert.equal(heightAt(321.5,176,RISE),RISE);
assert.equal(heightAt(321.5,170,0),null);
assert.equal(heightAt(307,160,RISE),null);
console.log('Verified both directions of the outside promenade-to-north-parking route in the 1980s and 1990s.');
const eastCrossing=[[441,623],[551,623],[552,620],[555,506],[559,456]];
assert.equal(walkPath(eastCrossing,0),0);
for(const p of [[155,501],[290,425],[301,270],[409,657],[600,426]])assert.equal(heightAt(...p,0),null);
assert.equal(heightAt(320,430,0),null);
assert.equal(heightAt(448,566,2*RISE),null);
assert.equal(heightAt(regionalBounds[2]+4,623,0),null);
let openShops=0;
for(const [f,rows] of blocks.entries())for(const row of rows){
 if(row===arcade)continue;
 for(let i=0;i<row.front.length-1;i++){
  const face=shopFace(row,i);if(!face.open)continue;
  walkPath([face.point(.5,.40),face.point(.5,-1.4)],f*RISE);openShops++;
 }
}
assert(openShops>20);console.log(openShops+' walk-in storefront openings verified.');
console.log('Verified indoor navigation, Robinson’s exit and return, both boulevard crossings, promenade stairs and level-two mall door.');

const [[ax,az],[bx,bz]]=escalatorEnds;
const ridePath=[[ax+.3,az+1.2],[ax,az],[bx,bz],[bx-.3,bz-1.2]];
for(let f=0;f<2;f++){
 assert.equal(walkPath(ridePath,f*RISE),(f+1)*RISE);
 assert.equal(walkPath([...ridePath].reverse(),(f+1)*RISE),f*RISE);
}
// A walking-height test alone cannot detect a rail or slab across the incline.
// The full body lane stays inside the Level 2 opening until the last tread.
for(const side of [-.42,0,.42]){
 for(let i=0;i<24;i++){
  const t=.53+i*.02;
  assert(inside(...escalatorPoint(t,side),holes[1]),'Level 2 balcony crosses the escalator');
 }
 // Begin well before the comb to include the former pillar obstruction on
 // the Level 2 approach, especially along the right-hand walking lane.
 const through=[-.34,0,1,1.30].map(t=>escalatorPoint(t,side));
 for(const f of [0,1]){
  assert.equal(walkPath(through,f*RISE),(f+1)*RISE);
  assert.equal(walkPath([...through].reverse(),(f+1)*RISE),f*RISE);
 }
}
for(let f=0;f<3;f++){
 const y=f*RISE,route=[[143,232],liftCenter];
 assert.equal(walkPath(route,y,y),y);
 assert.equal(walkPath([...route].reverse(),y,y),y);
 assert.equal(heightAt(...liftCenter,y,((f+1)%3)*RISE),null);
 assert(reach(floorStarts[f],route[0],f));
}
const aisleCenters=[245.4,261.6],arcadeY=2*RISE;
const aisleLoop=[[245.4,207.5],[245.4,234.2],[261.6,234.2],[261.6,207.5],[245.4,207.5]];
const welcome=[places.find(p=>p.id==='arcade').p,arcadePortal.point(.5)];
const [simX,simZ]=canyonCabinet;
for(const finish of arcadeEras){
 const original=finish==='brick';
 for(const cabinet of arcadeCabinetsForEra(finish)){
  assert.equal(heightAt(...cabinet.p,arcadeY,0,original),null);
  const [xx,zz]=cabinet.p;
  const controls=[xx+Math.sin(cabinet.yaw)*3,zz+Math.cos(cabinet.yaw)*3];
  assert(inside(...cabinet.p,arcade.poly));
  assert.equal(heightAt(...controls,arcadeY,0,original),arcadeY);
  assert(reach(welcome[0],controls,2,finish),cabinet.game.title+' controls unreachable in '+finish);
  const aisle=Math.cos(cabinet.yaw)<-.99?[xx,234.2]:[controls[0]<253.5?245.4:261.6,zz];
  walkPath([aisle,controls,aisle],arcadeY,0,original);
 }
 // Walk both edges of each three-metre aisle, plus both crossovers and the
 // original entrance and Thunder Blade approaches, with that era's widths.
 for(const x of aisleCenters)for(const side of [-1,0,1]){
  const lane=x+side*1.5/SCALE;
  walkPath([[lane,211],[lane,231.5]],arcadeY,0,original);
 }
 walkPath(aisleLoop,arcadeY,0,original);walkPath([...aisleLoop].reverse(),arcadeY,0,original);
 walkPath([...welcome,[252.2,206],aisleLoop[0]],arcadeY,0,original);
 walkPath([...welcome,[254.4,202.1],[simX-8,simZ],[simX-3.9,simZ]],arcadeY,0,original);
}
// A narrower replacement must release floor space instead of leaving the
// previous era's wider, invisible cabinet collider behind.
let changingWidths=0;
for(let i=0;i<earlyCabinets.length;i++){
 const early=earlyCabinets[i],later=laterCabinets[i];
 if(early.width===later.width)continue;
 changingWidths++;
 const lateral=(early.width+later.width)/4+.015,depth=.2;
 const p=[early.p[0]+(lateral*Math.cos(early.yaw)+depth*Math.sin(early.yaw))/SCALE,
  early.p[1]+(-lateral*Math.sin(early.yaw)+depth*Math.cos(early.yaw))/SCALE];
 assert.equal(heightAt(...p,arcadeY,0,true),early.width>later.width?null:arcadeY,'1980s collision must match the visible cabinet width');
 assert.equal(heightAt(...p,arcadeY,0,false),later.width>early.width?null:arcadeY,'1990s collision must match the visible cabinet width');
}
assert(changingWidths>0);
console.log('Verified both escalator runs, elevator landings, twenty reachable arcade games per era, era-specific cabinet collisions, and two three-metre arcade aisles with both crossovers.');

// Test the visitor's path through the glass frontage to each department and back.
for(const room of retailRooms){
 for(const finish of room.finish?[room.finish]:['brick','photo']){
 const original=finish==='brick';
 const y=room.level*RISE,entry=room.front.point(.5,.55),door=room.view.p;
 assert(inside(...door,room.poly));
 const center=[0,1].map(i=>room.poly.reduce((sum,p)=>sum+p[i]/4,0));
 walkPath([entry,door,center],y,0,original);
 for(const rack of room.racks){
  assert.equal(heightAt(...rack.point(.5,.25),y,0,original),null,'Walked into shelving in '+room.slug);
  for(const u of [.30,.5,.70]){
   const stop=rack.point(u,.93);
   assert(inside(...stop,room.poly),'Shelf approach outside '+room.slug);
   walkPath([center,stop,center],y,0,original);
  }
 }
 walkPath([center,door,entry],y,0,original);
 }
}
// Bound the full bench rectangle by its circumcircle to guarantee minimum open floor.
for(const [i,bench] of courtBenches.entries()){
 assert.equal(heightAt(...bench.p,0),null);
 for(const previous of courtBenches.slice(0,i)){
  const distance=Math.hypot(bench.p[0]-previous.p[0],bench.p[1]-previous.p[1])*SCALE;
  assert(distance-2*Math.hypot(1.2,.29)>4,'Bench clearance narrower than four metres');
 }
 for(const x of [-1.5,1.5])for(const z of [-.53,.53]){
  const p=[bench.p[0]+(x*Math.cos(bench.yaw)+z*Math.sin(bench.yaw))/SCALE,
   bench.p[1]+(-x*Math.sin(bench.yaw)+z*Math.cos(bench.yaw))/SCALE];
  assert.equal(heightAt(...p,0),0);
  assert(!blocks[0].some(b=>inside(...p,b.poly)));
 }
}
console.log('Checked all ten shop footprints in their active eras and every shelf approach, plus open floor around all four court benches.');

// Follow the storefronts continuously from the north gallery to the escalator court.
// Sampling multiple parallel lanes catches a railing that leaves only a hairline route.
const eastGallery=blocks[1].find(b=>b.ids.includes(279));
for(const distance of [.50,1.1,1.65,2.25]){
 const route=[];
 for(const suite of [283,279,275,267,263]){
  const face=shopFace(eastGallery,eastGallery.ids.indexOf(suite));
  route.push(face.point(0,distance),face.point(.5,distance),face.point(1,distance));
 }
 assert.equal(walkPath(route,RISE),RISE);
 assert.equal(walkPath(route.reverse(),RISE),RISE);
}
console.log('Verified continuous level walking along both directions of the Metropolis gallery.');

const juliusStop=places.find(p=>p.id==='orange-julius');
walkPath([[190,178],[195,192],[195,201],placeForEra(juliusStop,'brick').p],2*RISE,0,true);
walkPath([[160,158],[226,158],placeForEra(juliusStop,'photo').p],2*RISE);
const wheel=createWheelWalk();
wheel.roll(-100,false);assert(wheel.advance(.05)>0);
wheel.roll(100,false);assert(wheel.advance(.05)<0);
wheel.clear();assert.equal(wheel.advance(.05),0);
for(let i=0;i<5;i++)wheel.roll(-15,true);
assert.equal(wheel.rate,1.5);assert.equal(wheel.advance(.05),0);
wheel.roll(-300,true);assert.equal(wheel.rate,3);
wheel.roll(300,true);assert.equal(wheel.rate,.65);
console.log('Verified the Orange Julius walking route, wheel strides, reversals and trackpad speed changes.');

// Both crosswalks lead to the tower's folded Ventura frontage; its recessed
// corners are open pavement, even inside the facade's bounding rectangle.
const towerApproach=[[406,525],[441,524],[441,623],[551,623],[573,631],[595,631],[640,625],[658,616],[708,614]].map(venturaPoint);
assert.equal(walkPath(towerApproach,0),0);
assert.equal(walkPath([...towerApproach].reverse(),0),0);
for(const p of [[665,643],[705,702],[690,752]])assert.equal(heightAt(...p,0),null,'Walked into tower or garage');
for(const p of [[584,626],[605,629],[647,621]])assert.equal(heightAt(...p,0),0,'Blocked on tower sidewalk');
console.log('Verified both tower crossings, the walkable facade recesses and the parking footprint.');

// Follow the signed route from the rear garage through both May Co. doors.
const rearWalk=[[211,-66],[213,-114],[205,-119],[95,-119],[116,-119],[116,-49],
 [116,57],[121,86],[121,120],[116,130],[116,138],[123,154],[131,165],
 [145,178],[151,190],[157.5,199]];
assert.equal(walkPath(rearWalk,0),0);
assert.equal(walkPath([...rearWalk].reverse(),0),0);
for(const point of [[-44,-85],[105,-52],[23,-21],[20,-49],[20,57]]){
 assert.equal(heightAt(...point,0),null,'North parking obstacle '+point);
}
const northStall=[-34,-137];
assert.equal(heightAt(...northStall,0),0,'The stall can be crossed after the car leaves');
assert(fleetHomes.some(home=>carContains(createDriveState(home),...northStall,0)),'The parked car occupies its stall');
console.log('Verified the rear garage crossing and both May Co. entrances in each direction.');

// Reach the compact escalator from the glass lift or from the jewelry store.
const lowerApproach=[[165,232],[161,238],[162,244],[166,254],[166,264]];
const lowerFoot=lowerEscalatorPoint(1.07);
const downstairs=[lowerFoot,[139,233],[126,232],[139,233],[139,245],[143,252],[152,256],[152,264],[151,268]];
for(const side of [-.36,0,.36]){
 const axis=[-.09,0,1,1.055].map(t=>lowerEscalatorPoint(t,side));
 const path=[...lowerApproach,...axis,...downstairs];
 assert.equal(walkPath(path,0),-RISE);
 assert.equal(walkPath([...path].reverse(),-RISE),0);
 assert.equal(heightAt(...lowerEscalatorPoint(.37,side),0),null);
 assert.equal(heightAt(...lowerEscalatorPoint(plazaCover+.05,side),0),0);
}
const jewelers=blocks[0].find(row=>row.ids.includes(126)),door=shopFace(jewelers,jewelers.ids.indexOf(126));
const jewelersRoute=[door.point(.5,1.05),[154,264],[162,264],lowerEscalatorPoint(-.09)];
assert.equal(walkPath(jewelersRoute,0),0);
assert(Math.hypot(...door.point(.5).map((v,i)=>v-lowerEscalatorPoint(0)[i]))*SCALE<3.50);
const wellLength=Math.hypot(...lowerOpening[2].map((v,i)=>v-lowerOpening[1][i]))*SCALE;
assert(wellLength*2*plazaHalfWidth<8.5);
console.log('Verified the compact Lower Plaza opening, nearby storefront aisle, covered floor and walk to dinner and parking.');

// The center aisle runs from the ticket opening through the foyer to the screen.
const screenRoom=pacificAuditorium;
const foyerToScreen=[theaterView.p,theaterFace.point(.5,1.1),theaterFace.point(.5,-3),
 screenRoom.point(0,6.1),screenRoom.view.p,screenRoom.point(screenRoom.middle,19.65)];
assert.equal(walkPath(foyerToScreen,2*RISE),2*RISE);
assert.equal(walkPath([...foyerToScreen].reverse(),2*RISE),2*RISE);
for(const [x,d] of screenRoom.seats){
 assert.equal(heightAt(...screenRoom.point(x,d),2*RISE),null);
}
for(const x of [screenRoom.left+.57,screenRoom.right-.57]){
 const aisle=[screenRoom.point(screenRoom.middle,7.10),screenRoom.point(x,7.10),
  screenRoom.point(x,16.35),screenRoom.point(screenRoom.middle,16.35)];
 assert.equal(walkPath(aisle,2*RISE),2*RISE);
}
console.log('Verified both directions through the Pacific Four foyer, both side aisles, all seats and the projection-screen approach.');

const westDrive=[...westLine([-65,serviceStreet.south-6],[-65,-169]),[freewayDeck.east+4,-169]];
const garageEntry=[[-65,-117],[116,-117],[116,65]];
const undergroundDrive=[[31,420],[51,416],[61,400],[61,303],[61,280],[101,280],[151,280],[151,268]];
for(const openTunnel of [true,false]){
 for(const [route,end] of [[westDrive,0],[garageEntry,0],[undergroundDrive,-RISE]]){
  assert.equal(walkPath(route,0,0,openTunnel),end);
  assert.equal(walkPath([...route].reverse(),end,0,openTunnel),0);
 }
 for(const ramp of freewayRamps){
  const curve=Array.from({length:65},(_,i)=>{const {x,z}=rampSection(ramp,i/64);return [x,z]});
  assert.equal(walkPath(curve,0,0,openTunnel),freewayDeck.height);
  assert.equal(walkPath(curve.reverse(),freewayDeck.height,0,openTunnel),0);
 }
}
const tunnelPath=[[-65,camarillo.center],[-258,camarillo.center]];
assert.equal(walkPath(tunnelPath,0,0,true),0);
assert.equal(walkPath([...tunnelPath].reverse(),0,0,true),0);
for(const x of [freewayDeck.west,freewayDeck.east,(freewayDeck.west+freewayDeck.east)/2]){
 assert.equal(heightAt(x,camarillo.center,0,0,false),null);
 assert.equal(heightAt(x,camarillo.center,freewayDeck.height,0,false),freewayDeck.height);
 assert.equal(heightAt(...camarilloExit(x,camarillo.center,0),0,0,false),0);
 assert.equal(camarilloExit(x,camarillo.center,freewayDeck.height),null);
}
console.log('Verified the west drive, both garages, all three freeway ramps, and the open and sealed Camarillo crossings.');
