import assert from 'node:assert/strict';
import {setHayvenhurstRevealed} from '../dist/hayvenhurst-reveal.mjs';
// Verify the complete authored palm inventory, including the revealed garden.
setHayvenhurstRevealed(true);
import * as T from '../dist/vendor/three.module.min.js';
import {SCALE,world,heightAt} from '../dist/plan.mjs';
import {districtBuildings,pointInOutline} from '../dist/district-plan.mjs';
import {districtPalms,districtPalmSiteClear,districtPalmGroundBlocked,districtPalmSolidHeight} from '../dist/district-palms-plan.mjs';
import {buildDistrictPalms} from '../dist/district-palms.mjs';
import {sepulvedaApartments} from '../dist/sepulveda-apartments-plan.mjs';
import {hayvenhurstHouse} from '../dist/hayvenhurst-house-plan.mjs';
import {fleetHomes} from '../dist/driving.mjs';
import {venturaCenterZ,sepulvedaCenterX} from '../dist/road-grid.mjs';
import {vanNuysAirport} from '../dist/van-nuys-airport-plan.mjs';
import {crossingLegs} from '../dist/ventura-junction-plan.mjs';
import {venturaPoint} from '../dist/road-grid.mjs';
import {basinLawnPlots,basinLandingClearances,basinRoads,basinInsideRect,basinInsidePolygon,basinWorldBounds,futureAirportParcel} from '../dist/sepulveda-basin-plan.mjs';

assert(districtPalms.length>=300,'Substantial fuller fan planting remains within the restored map after clearing the compact campus and mall');
assert.deepEqual([...new Set(districtPalms.map(p=>p.style))].sort(),['date','fan','feather']);
const quadrants=new Map(),zones=new Map();
const rect=([w,n,e,s])=>[[w,n],[e,n],[e,s],[w,s]];
for(const palm of districtPalms){
 if(palm.zone==='sepulveda-apartments')assert(sepulvedaApartments.palms.includes(palm),'Only authored garden palms enter the apartment reservation');
 else if(palm.zone==='hayvenhurst-house')assert(hayvenhurstHouse.palms.includes(palm),'Only authored garden palms enter the southern house reservation');
 else assert(districtPalmSiteClear(...palm.p),palm.id+' violates a protected site');
 const [x,z]=palm.p;
 assert(basinInsideRect(x,z,basinWorldBounds,-palm.crown/SCALE),palm.id+' crown extends into gray off-map scenery');
 for(const plot of basinLawnPlots)assert(!basinInsidePolygon(x,z,plot),palm.id+' crowds the recreation grounds');
 for(const area of [...basinLandingClearances,futureAirportParcel])
  assert(!basinInsideRect(x,z,area),palm.id+' crowds the basin, landing or reserved airport');
 for(const b of districtBuildings)assert(!pointInOutline(x,z,b.outline||rect(b.bounds)),palm.id+' inside '+b.id);
 for(const home of fleetHomes){
  const p=home.p;if(!p)continue;
  const r=home.body?.halfLength??3.2;
  assert(Math.hypot(x-p[0],z-p[1])*SCALE>r+palm.radius+.75,palm.id+' crowds a parked vehicle');
 }
 const q=(x<501?'west':'east')+(z<569?'north':'south');quadrants.set(q,(quadrants.get(q)||0)+1);
 zones.set(palm.zone,(zones.get(palm.zone)||0)+1);
 assert(districtPalmGroundBlocked(x,z),palm.id+' has no walking collision');
 assert(districtPalmGroundBlocked(x,z,0,3.9,.04),palm.id+' has no truck collision');
 assert.equal(districtPalmSolidHeight(x,z),palm.height,palm.id+' has no flight trunk');
 assert(!districtPalmGroundBlocked(x,z,palm.height+.01),palm.id+' blocks space above its stem');
 assert(!districtPalmGroundBlocked(x+(palm.radius+.25)/SCALE,z),palm.id+' has an oversized invisible footprint');
 for(const [open,modern] of [[false,false],[true,false],[true,true]])
  assert.equal(heightAt(x,z,0,0,open,modern),null,palm.id+' is missing from actual walking support');
}
for(const count of quadrants.values())assert(count>=30,'Each map quadrant needs substantial palms');
// Camarillo's row is cleared by the dam's east landing corridor. The other
// established boulevards and all map quadrants retain their palm planting.
for(const zone of ['ventura','sepulveda','hayvenhurst','freeway','neighborhood'])assert(zones.get(zone)>10,'Missing '+zone+' planting');
assert(zones.get('northern-neighborhood')>=20,'The compact north retains scattered palms around the airport and campus');

// Physical clearance at actual lanes, both curbs, and the occupied runway.
let laneSamples=0;
for(let x=-1450;x<=1510;x+=3)for(const offset of [-42,-35,0,35,42]){
 assert(!districtPalmGroundBlocked(x,venturaCenterZ(x)+offset,0,3.9,.8));laneSamples++;
}
for(let z=-1480;z<=1490;z+=3)for(const offset of [-40,-31,0,31,40]){
 assert(!districtPalmGroundBlocked(sepulvedaCenterX(z)+offset,z,0,3.9,.8));laneSamples++;
}
for(const leg of crossingLegs)for(let p=leg.from-20;p<=leg.to+20;p++)for(const offset of [-4.5,0,4.5]){
 const point=venturaPoint(leg.acrossX?[p,leg.axis+offset]:[leg.axis+offset,p]);
 assert(!districtPalmGroundBlocked(...point,0,1.64,.4),'A palm blocks a junction crossing mouth');laneSamples++;
}
for(const route of [vanNuysAirport.access,vanNuysAirport.driveRoute])for(let i=1;i<route.length;i++){
 const a=route[i-1],b=route[i],n=Math.ceil(Math.hypot(b[0]-a[0],b[1]-a[1]));
 for(let j=0;j<=n;j++){const t=j/n;assert(!districtPalmGroundBlocked(a[0]+(b[0]-a[0])*t,a[1]+(b[1]-a[1])*t,0,3.9,2));laneSamples++}
}
// Sample the actual newly built basin access roads and both edges. In
// particular, preserve the western underpass, river crossing and dam access.
for(const road of basinRoads)for(let i=1;i<road.points.length;i++){
 const a=road.points[i-1],b=road.points[i],dx=b[0]-a[0],dz=b[1]-a[1],length=Math.hypot(dx,dz),n=Math.ceil(length/3);
 for(let j=0;j<=n;j++)for(const offset of [-road.halfWidth,0,road.halfWidth]){
  const t=j/n,x=a[0]+dx*t-dz/length*offset,z=a[1]+dz*t+dx/length*offset;
  assert(!districtPalmGroundBlocked(x,z,0,3.9,.8),'A palm blocks '+road.name);laneSamples++;
 }
}

const parent=new T.Group(),at=(p,y)=>{const [x,z]=world(p);return new T.Vector3(x,y,z)};
const root=buildDistrictPalms({parent,at});root.updateMatrixWorld(true);
assert.equal(root.userData.palmCount,districtPalms.length);
assert(root.children.length>5&&root.children.length<=128,'Coarse spatial batches keep the complete district within a bounded draw budget');
assert(root.children.every(n=>n.isInstancedMesh&&n.castShadow&&n.receiveShadow));
assert.equal(new Set(root.children.map(n=>n.geometry)).size,5,'Spatial batches share the same five detailed shapes');
assert.equal(new Set(root.children.map(n=>n.material)).size,3,'Spatial batches do not duplicate materials');
const trunks=root.children.filter(n=>n.name==='District palms · trunks'),crowns=root.children.filter(n=>n.name.endsWith(' crowns'));
assert.equal(trunks.reduce((a,n)=>a+n.count,0),districtPalms.length);
assert.equal(crowns.reduce((a,n)=>a+n.count,0),districtPalms.length);
const triangles=root.children.reduce((a,n)=>a+n.count*(n.geometry.index?.count??n.geometry.attributes.position.count)/3,0);
assert(triangles<300000,'Palm geometry exceeded its static triangle budget');
const ray=new T.Raycaster(),direction=new T.Vector3(1,0,0);let stemRays=0;
for(const p of districtPalms.filter((p,i)=>i%17===0)){
 ray.set(at([p.p[0]-2/SCALE,p.p[1]],1.2),direction);ray.near=0;ray.far=3;
 const hit=ray.intersectObjects(trunks,false)[0];
 assert(hit&&hit.distance>1.5&&hit.distance<2,p.id+' visible stem differs from collision');stemRays++;
}
console.log(JSON.stringify({pass:true,palms:districtPalms.length,styles:Object.fromEntries(['fan','feather','date'].map(s=>[s,districtPalms.filter(p=>p.style===s).length])),zones:Object.fromEntries(zones),quadrants:Object.fromEntries(quadrants),laneSamples,stemRays,drawBatches:root.children.length,triangles},null,2));
