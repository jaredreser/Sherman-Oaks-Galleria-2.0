// Production northern-court geometry, shared movement plans and actual
// flight stepping. No browser, renderer or external canvas package required.
import assert from 'node:assert/strict';
import * as T from '../dist/vendor/three.module.min.js';
import {heightAt,SCALE,world} from '../dist/plan.mjs';
import {modernSiteObstacle,modernSiteHeight} from '../dist/modern-galleria-plan.mjs';
import {buildModernHolidayCourt} from '../dist/modern-holiday-court.mjs';
import {pfChangsCourt as pf,modernChristmasDisplay as display,modernCourtObstacle,modernCourtSolidHeight,modernHolidayObstacle,modernHolidaySolidHeight} from '../dist/modern-holiday-court-plan.mjs';
import {createDriveState,carBody} from '../dist/driving.mjs';
import {deloreanHome} from '../dist/delorean.mjs';
import {advanceFlight,baseFlightSolidHeight} from '../dist/delorean-flight.mjs';
const makeCanvas=()=>({getContext:()=>new Proxy({},{get:(_,key)=>key==='measureText'?s=>({width:String(s).length*20}):()=>{},set:()=>true})});
const root=new T.Group(),model=buildModernHolidayCourt(root,makeCanvas);
const at=(p,y)=>{const [x,z]=world(p);return new T.Vector3(x,y,z)};
const visibleMeshes=()=>{const out=[];root.traverseVisible(o=>{if(o.isMesh)out.push(o)});return out};
assert.equal(model.seasonal.children.length,0,'Daytime must not allocate the holiday display');
assert.equal(model.seasonal.visible,false);
const dayMeshes=visibleMeshes().length;
model.setChristmas(true);root.updateMatrixWorld(true);
assert(model.seasonal.children.length>0,'Xmas must build the actual ornamented tree and wreath');
const stats={...model.stats},geometries=model.seasonal.children.map(o=>o.geometry);
model.setChristmas(false);assert.equal(visibleMeshes().length,dayMeshes,'Disabling Xmas hides all seasonal geometry');
model.setChristmas(true);assert.deepEqual(model.seasonal.children.map(o=>o.geometry),geometries,'Repeated Xmas selection reuses the built buffers');
assert.deepEqual(model.stats,stats);
assert(stats.meshes<=20,'Hundreds of decorations should use material batches');
assert(stats.textures<=2,'Sign lettering uses a shared canvas, not per-letter textures');
let vertexCount=0;
for(const mesh of visibleMeshes())for(const attr of Object.values(mesh.geometry.attributes)){
 for(const v of attr.array)assert(Number.isFinite(v),'Actual mesh attributes must be finite');
 if(attr===mesh.geometry.attributes.position)vertexCount+=attr.count;
}
assert(vertexCount>10000,'Checks must exercise the detailed production meshes');

// Both destinations must have a continuous route from the promenade with
// normal human width, all decorations enabled, and production floor heights.
let routeSamples=0;
for(const [name,plan] of [['P.F. Chang’s',pf],['Christmas tree',display]]){
 for(const route of [plan.walkRoute,[...plan.walkRoute].reverse()])for(let segment=1;segment<route.length;segment++){
  const a=route[segment-1],b=route[segment],steps=Math.ceil(Math.hypot(b[0]-a[0],b[1]-a[1])*SCALE/.08);
  for(let i=0;i<=steps;i++){
   const p=a.map((v,k)=>v+(b[k]-v)*i/steps),h=heightAt(...p,1.2,0,false,true);
   assert.equal(h,1.2,name+' route stays on the raised plaza at '+p);
   assert(!modernSiteObstacle(...p,h,.20),name+' route intersects permanent architecture');
   assert(!modernHolidayObstacle(...p,h,.20),name+' route intersects a holiday decoration');routeSamples++;
  }
 }
 assert.equal(modernSiteHeight(...plan.visitorStop.p,1.2),1.2,name+' visitor viewpoint is navigable');
}
const horseP=pf.point(pf.horse.u,pf.horse.v);
assert.equal(heightAt(...horseP,1.2,0,false,true),null,'Production floor query must reject the solid horse plinth');
assert(modernCourtObstacle(...horseP,1.2,.1));
assert.equal(heightAt(...display.p,1.2,0,false,true),1.2,'The unadorned northern court remains walkable in daytime');
assert(modernHolidayObstacle(...display.p,1.2,.18),'Xmas controller must block entry into the spruce');
assert(!modernHolidayObstacle(...display.p,-4.5,.18),'Holiday scenery must not block the basement below');
assert(!modernCourtObstacle(...horseP,-4.5,.18),'The plinth must not block the basement below');

// Headroom follows the shallow door canopy and the curved sign itself.
// There is no invisible full-height wall across the entrance frontage.
const door=pf.doorCanopy,doorP=pf.point(door.u,door.v);
assert(!modernCourtObstacle(...doorP,pf.base,.1),'Visitors fit underneath the entrance eyebrow');
assert(modernCourtObstacle(...doorP,pf.base+door.bottom,.02,0),'Flying body samples hit the eyebrow');
const signP=pf.point(0,pf.sign.curve(0));
assert(!modernCourtObstacle(...signP,pf.base,.12),'Visitors fit below the bowed sign');
assert(modernCourtObstacle(...signP,pf.base+4.1,.02,0),'Raised sign blocks a flying body sample');

const ray=new T.Raycaster(),down=new T.Vector3(0,-1,0),meshes=visibleMeshes();
function topAt(p,filter){
 ray.set(at(p,20),down);ray.near=0;ray.far=24;
 return ray.intersectObjects(meshes,false).find(hit=>filter(hit.object.material.name));
}
let meshProbes=0;
for(const [label,p] of [['door canopy',doorP],['horse',horseP],['horse head',pf.point(pf.horse.u,pf.horse.v+.63)]]){
 const hit=topAt(p,name=>name.startsWith('P.F. Chang'));
 assert(hit,'Actual '+label+' mesh missing');
 assert(modernCourtSolidHeight(...p)>=hit.point.y-.045,label+' permanent solid height falls below its mesh');
 assert(baseFlightSolidHeight(...p,true)>=hit.point.y-.045,label+' production flight surface misses the court model');meshProbes++;
}
for(const u of [-4.2,-2.5,0,2.5,4.2]){
 const p=pf.point(u,pf.sign.curve(u)+.8);
 ray.set(at(p,pf.base+4.12),new T.Vector3(0,0,1));ray.near=0;ray.far=1.6;
 const hits=ray.intersectObjects(meshes,false),face=hits.find(hit=>hit.object.material.name==='P.F. Chang’s curved red title and China Bistro');
 assert(face,'Curved lettering must face the court along the full sign');
 const rib=hits.find(hit=>hit.object.material.name==='P.F. Chang’s curved sign steel');
 if(rib)assert(face.distance<rib.distance,'Steel ribs must sit behind the lettering');meshProbes++;
}
for(const q of [[0,0],[.8,.6],[1.8,0],[2.7,0],[display.sleigh.u,display.sleigh.v]]){
 const p=display.point(...q),hit=topAt(p,name=>name.startsWith('Northern court'));
 assert(hit,'Actual holiday mesh missing at '+q);
 assert(modernHolidaySolidHeight(...p)>=hit.point.y-.06,'Holiday solid height falls below actual geometry at '+q);
 assert(modernHolidayObstacle(...p,hit.point.y,.04,0),'Point-height flight blocker misses holiday geometry at '+q);meshProbes++;
}
// Check the crown and a peripheral branch at their own elevations. A blocker
// limited to the old ground-level atrium tree fails these raised probes.
assert(modernHolidayObstacle(...display.p,pf.base+10.27,.04,0),'Flying body sample passes through the starburst');
assert(!modernHolidayObstacle(...display.p,pf.base+10.6,.04,0),'Open air above the starburst stays clear');

// Use the production flight integrator with the same point-height callback
// shape as walk.mjs. Daytime reaches the space occupied by the Xmas tree;
// Christmas approaches and descents stop before intersecting its meshes.
const start=display.point(11,0),ground=()=>({y:1.2,pitch:0});
function flying(p,y,yaw){const car=createDriveState({...deloreanHome,p,y,yaw});Object.assign(car,{flightMode:'hover',airborne:true,flightTakeoff:false,hoverTarget:y,verticalSpeed:0,speed:0});return car;}
let seasonalCalls=0;
const blocked=festive=>(x,z,h)=>modernSiteObstacle(x,z,h,.12)||(festive&&(seasonalCalls++,modernHolidayObstacle(x,z,h,.12,0)));
function approach(festive){
 const car=flying(start,6,-Math.PI/2);
 for(let i=0;i<180;i++)advanceFlight(car,{forward:true},1/60,blocked(festive),true,carBody(car),ground);
 return car;
}
const normal=approach(false),holiday=approach(true);
assert(normal.x<display.p[0],'Daytime flight must reach the normally open court');
assert(holiday.x>display.p[0]+1/SCALE,'Xmas flight must stop outside the tree');
assert(seasonalCalls>50,'Production flight must consult the seasonal point-height callback');
const descending=flying(display.p,pf.base+12.2,0);
for(let i=0;i<180;i++)advanceFlight(descending,{descend:true},1/60,blocked(true),true,carBody(descending),ground);
assert(descending.y>=pf.base+10.24,'Descent must stop above the starburst');
console.log(JSON.stringify({routeSamples,meshProbes,dayMeshes,christmasMeshes:stats.meshes-dayMeshes,triangles:stats.triangles,geometryBytes:stats.geometryBytes,seasonalFlightSamples:seasonalCalls,holidayApproach:holiday.x,daytimeApproach:normal.x,treeX:display.p[0],descentFloor:descending.y}));
console.log('PASS: lazy Xmas geometry, repeated toggles, accessible photo viewpoints, production walking height, sculpted horse/sign headroom, actual mesh rays and DeLorean holiday approach/descent clearance.');
