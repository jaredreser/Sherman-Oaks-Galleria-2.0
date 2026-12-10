import assert from 'node:assert/strict';
import {resolve} from 'node:path';
import {pathToFileURL} from 'node:url';
import {writeFileSync} from 'node:fs';
import {losEncinosPark as park,losEncinosParkPoint as point,losEncinosParkLocal as local,
 losEncinosParkContains as contains,losEncinosReservedAt as reserved,losEncinosGroundBlocked as blocked,
 losEncinosVehicleBlocked as vehicleBlocked,losEncinosParkHeight as height,losEncinosRoofHeight as roofHeight,
 losEncinosFlightHeight as flightHeight,losEncinosCeiling as ceiling} from '../dist/los-encinos-plan.mjs';
import {venturaCenterZ,onBoulevard} from '../dist/road-grid.mjs';
import {encinoIhop,ihopGroundBlocked} from '../dist/encino-ihop-plan.mjs';
import {sevenEleven,sevenElevenFixture} from '../dist/seven-eleven-plan.mjs';
import {scatteredHouses,scatteredHouseSiteClear,scatteredHouseGroundBlocked} from '../dist/scattered-houses-plan.mjs';
import {districtPalms,districtPalmGroundBlocked} from '../dist/district-palms-plan.mjs';
import {neighborhoodBuildings,neighborhoodGroundBlocked} from '../dist/neighborhood-infill-plan.mjs';
import {sceneryBuildingBounds} from '../dist/district-scenery.mjs';
import {billboardSites,billboardObstacle} from '../dist/billboards.mjs';

const args=process.argv.slice(2),arg=k=>{const i=args.indexOf(k);return i<0?undefined:args[i+1]};
const M=.31,rect=([w,n,e,s])=>[[w,n],[e,n],[e,s],[w,s]];
const within=([x,z],[w,n,e,s],m=0)=>x>=w-m&&x<=e+m&&z>=n-m&&z<=s+m;
const shoelace=poly=>Math.abs(poly.reduce((sum,p,i)=>{const q=poly[(i+1)%poly.length];return sum+p[0]*q[1]-q[0]*p[1]},0))/2;
function overlaps(a,b){
 for(const polygon of [a,b])for(let i=0;i<polygon.length;i++){
  const p=polygon[i],q=polygon[(i+1)%polygon.length],axis=[p[1]-q[1],q[0]-p[0]],project=r=>r[0]*axis[0]+r[1]*axis[1];
  const pa=a.map(project),pb=b.map(project);
  if(Math.max(...pa)<=Math.min(...pb)+1e-7||Math.max(...pb)<=Math.min(...pa)+1e-7)return false;
 }
 return true;
}
const existingBlocked=(x,z)=>ihopGroundBlocked(x,z)||within([x,z],sevenEleven.bounds)||sevenElevenFixture(x,z)||
 scatteredHouseGroundBlocked(x,z)||districtPalmGroundBlocked(x,z)||neighborhoodGroundBlocked(x,z)||
 sceneryBuildingBounds.some(b=>within([x,z],b))||billboardObstacle(x,z,false,false);

assert(Math.abs(park.adobe.width-45.7)<1e-8&&Math.abs(park.adobe.depth-6.1)<1e-8,'Keep the documented long, shallow adobe proportions');
assert(park.pond.width>=24&&park.pond.depth>=18,'The pond must read as a substantial basin');
assert(park.adobe.bounds[1]>Math.max(...park.pond.bankOutline.map(p=>p[1]))+5,'Adobe sits north of the pond with a walking promenade');
assert(park.regions.at(-1)[3]-park.adobe.verandas[1].bounds[3]>=18,'Preserve the open lawn north of the adobe');
assert(park.garnier.bounds[0]>10&&park.garnier.bounds[1]>park.adobe.bounds[3],'Stone building belongs northeast of the adobe');
assert.equal(park.serviceBuildings.length,2);
assert(Math.abs(park.roadsideEntry[1]-(venturaCenterZ(park.roadsideEntry[0])-40))<1e-9,'Trail meets the north Ventura curb');
assert(onBoulevard(...park.roadsideApproach),'The approach starts on Ventura in the shared map');
assert(park.roadsideApproach[1]>park.roadsideEntry[1],'Approach leads north from Ventura');
assert(!contains(...point(-20,15))&&!contains(...point(20,15)),'The narrow entrance preserves both business lots');
for(const [u,v] of [[0,0],[-29,97],[32,97],[-7,4],[20,50]]){
 const p=point(u,v),q=local(...p);assert(Math.abs(q[0]-u)<1e-10&&Math.abs(q[1]-v)<1e-10,'Local/map transform round trip');
}
for(const region of park.regions){
 const outline=rect(region).map(p=>point(...p));
 assert(!overlaps(outline,encinoIhop.lotOutline),'Keep the full IHOP lot fixed and clear');
 assert(!overlaps(outline,sevenEleven.lot),'Keep the full 7-Eleven lot fixed and clear');
 for(const house of scatteredHouses)assert(!overlaps(outline,house.lotOutline),'Park overlaps '+house.id);
 for(const building of neighborhoodBuildings)assert(!overlaps(outline,building.outline),'Park overlaps '+building.id);
 for(const bounds of sceneryBuildingBounds)assert(!overlaps(outline,rect(bounds)),'Park overlaps background architecture');
}
const movedHouse=scatteredHouses.find(h=>h.id==='scattered-house-18-5');
assert.deepEqual(movedHouse.p,[-580,60]);
assert(scatteredHouseSiteClear(movedHouse),'Relocated house must clear maintained reservations and palm crowns');
const nearestHouseMetres=Math.min(...scatteredHouses.filter(h=>h!==movedHouse).map(h=>Math.hypot(h.p[0]-movedHouse.p[0],h.p[1]-movedHouse.p[1])*M));
assert(nearestHouseMetres>60,'Retain broad spacing around the relocated home');

let routeSamples=0,standingSamples=0,supportChecks=0,roofChecks=0;
for(const [index,route] of park.walkRoutes.entries())for(let i=1;i<route.length;i++){
 const a=route[i-1],b=route[i],dx=(b[0]-a[0])*M,dz=(b[1]-a[1])*M,length=Math.hypot(dx,dz),n=Math.ceil(length/.22);
 for(let j=0;j<=n;j++)for(const offset of [-.55,0,.55]){
  const p=[a[0]+(b[0]-a[0])*j/n-dz/length*offset/M,a[1]+(b[1]-a[1])*j/n+dx/length*offset/M];
  assert(!blocked(...p,0,1.64),`Route ${index} hits a park fixture at ${local(...p)}`);
  assert(!existingBlocked(...p),`Route ${index} hits an existing neighbor at ${p}`);
  if(contains(...p))assert.equal(height(...p,0),0,'Every park walking segment has level support');
  routeSamples++;
 }
}
// Both sign destinations have an unobstructed four metre diameter standing
// area, including neighboring trunks and old scenery rather than park parts only.
for(const focus of [park.signFocus,park.readerPoint])for(let ring=0;ring<=5;ring++)for(let i=0;i<24;i++){
 const radius=ring*.4,angle=i*Math.PI/12,p=[focus[0]+Math.cos(angle)*radius/M,focus[1]+Math.sin(angle)*radius/M];
 assert(!blocked(...p)&&!existingBlocked(...p),'A sign standing area is obstructed');
 assert.equal(height(...p,0),0,'Sign standing area has level support');standingSamples++;
}
for(const b of [park.adobe,park.garnier,...park.serviceBuildings]){
 const [w,n,e,s]=b.bounds,center=point((w+e)/2,(n+s)/2);
 assert(blocked(...center)&&vehicleBlocked(...center),'Closed historic shell needs walking and driving collision');
 assert.equal(height(...center,0),null);assert.equal(height(...center,0,{vehicle:true,bodyHeight:3.8}),null);supportChecks+=4;
 for(const u of [w+.7,(w+e)/2,e-.7])for(const v of [n+.25,(n+s)/2,s-.25]){
  const p=point(u,v),roof=roofHeight(...p);
  assert(roof>=b.eave&&roof<=b.peak+.001,'Roof follows the declared slope');
  assert.equal(height(...p,roof),roof,'A roof landing cannot fall through to ground');
  assert.equal(height(...p,roof,{vehicle:true}),roof,'Vehicle roof landing stays at the roof');
  assert(!blocked(...p,roof)&&blocked(...p,roof-.25),'The visible roof has one thin physical surface');
  assert(flightHeight(...p,{ignoreTrees:true})>=roof-.001,'Aircraft use the same roof');
  assert.equal(ceiling(...p,roof),Infinity,'A roof cannot masquerade as an overhead ceiling');roofChecks++;
 }
}
const porch=point(-1,67.6),porchRoof=roofHeight(...porch);
assert.equal(height(...porch,0),0,'Walking under a veranda remains open');
assert(!blocked(...porch,0,1.64)&&blocked(...porch,0,3.8),'Veranda permits walkers but stops tall vehicles');
assert(ceiling(...porch,0)>2.65&&ceiling(...porch,0)<3.15);
assert.equal(height(...porch,porchRoof),porchRoof);
const pond=point(...park.pond.center);
assert(blocked(...pond)&&vehicleBlocked(...pond),'Pond blocks ground movement');
assert.equal(height(...pond,0),null);assert.equal(height(...pond,park.pond.edgeHeight),null,'Water cannot become a hidden platform');
assert.equal(ceiling(...pond),Infinity);supportChecks+=9;
for(const t of park.trees){assert(blocked(...t.p),'Oak trunks match visible planting');assert(flightHeight(...t.p)>t.height*.75);supportChecks+=2}
assert.equal(height(...point(100,100),0),undefined);
assert.equal(roofHeight(...point(0,15)),undefined);assert.equal(flightHeight(...point(0,15),{ignoreTrees:true}),undefined);

const karate=billboardSites.find(s=>s.id==='karate');
assert.deepEqual(karate.p,[-499,445]);
const billboardPoint=(u,v)=>[karate.p[0]+(Math.cos(karate.yaw)*u+Math.sin(karate.yaw)*v)/M,karate.p[1]+(-Math.sin(karate.yaw)*u+Math.cos(karate.yaw)*v)/M];
const envelope=rect([-7.1,-1.9,7.1,.65]).map(p=>billboardPoint(...p));
assert(!overlaps(envelope,rect(sevenEleven.bounds)),'Moved billboard clears the 7-Eleven shell');
assert(Math.max(...envelope.map(p=>p[0]))<sevenEleven.bounds[0],'The complete billboard remains west of the 7-Eleven frontage');
assert(envelope.every(p=>!onBoulevard(...p)&&!reserved(...p)),'Moved billboard clears Ventura and the entire park');
assert(!overlaps(envelope,encinoIhop.lotOutline));
for(const u of [-4.35,4.35])assert(billboardObstacle(...billboardPoint(u,-.7),false,false),'Moved billboard retains its support collision');
let baselineComparisons=0;
const baseline=arg('--baseline');
if(baseline){
 const mod=file=>import(pathToFileURL(resolve(baseline,file)).href);
 const [{billboardSites:oldBoards},{districtPalms:oldPalms},{scatteredHouses:oldHouses},{encinoIhop:oldIhop},{sevenEleven:oldSeven}]=await Promise.all([
  mod('billboards.mjs'),mod('district-palms-plan.mjs'),mod('scattered-houses-plan.mjs'),mod('encino-ihop-plan.mjs'),mod('seven-eleven-plan.mjs')]);
 const plain=value=>JSON.parse(JSON.stringify(value));
 assert.deepEqual(plain(encinoIhop),plain(oldIhop));assert.deepEqual(plain(sevenEleven),plain(oldSeven));baselineComparisons+=2;
 assert.equal(billboardSites.length,oldBoards.length);assert.equal(districtPalms.length,oldPalms.length);assert.equal(scatteredHouses.length,oldHouses.length);
 for(const old of oldBoards){const now=billboardSites.find(b=>b.id===old.id);assert.deepEqual(plain({...now,p:old.p}),plain(old));if(old.id!=='karate')assert.deepEqual(now.p,old.p);baselineComparisons++}
 // Release 142 also shifts palm 1 along its verge to clear the Encino Oak.
 // Its exact location and all other palm identities are checked with the oak.
 for(const old of oldPalms){const now=districtPalms.find(p=>p.id===old.id);assert(now);assert.deepEqual(plain({...now,p:old.p}),plain(old));if(!['district-palm-1','district-palm-20','district-palm-235'].includes(old.id))assert.deepEqual(now.p,old.p);baselineComparisons++}
 for(const old of oldHouses){const now=scatteredHouses.find(h=>h.id===old.id);assert(now);if(old.id!=='scattered-house-18-5')assert.deepEqual(plain(now),plain(old));else{
  const derived=['p','outline','lotOutline','bounds'];for(const key of Object.keys(old).filter(k=>!derived.includes(k)))assert.deepEqual(plain(now[key]),plain(old[key]),'Moved house changed '+key);
 }baselineComparisons++}
}
const report={ok:true,scope:'Los Encinos placement, neighboring clearance and shared collision/support plan',
 mapBounds:park.lot,localSquareMetres:shoelace(park.outlineLocal),modeledAcres:shoelace(park.outlineLocal)/4046.8564224,
 relocatedHouse:{id:movedHouse.id,p:movedHouse.p,nearestHouseMetres},billboard:{id:karate.id,p:karate.p},
 movedPalms:districtPalms.filter(p=>['district-palm-20','district-palm-235'].includes(p.id)).map(p=>({id:p.id,p:p.p})),
 routeSamples,standingSamples,supportChecks,roofChecks,baselineComparisons,
 limitations:['The garden layout and pond size are compressed game approximations.','This plan check does not measure rendering or physical-device performance.']};
if(arg('--output'))writeFileSync(resolve(arg('--output')),JSON.stringify(report,null,2)+'\n');
console.log(JSON.stringify(report,null,2));
