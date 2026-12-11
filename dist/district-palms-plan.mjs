import {venturaCenterZ,sepulvedaCenterX,hayvenhurstRoad,hayvenhurstPlantingEnvelope} from './road-grid.mjs';
import {isHayvenhurstRevealed} from './hayvenhurst-reveal.mjs';
import {regionalRoads,pointNearRiver} from './regional-roads-plan.mjs';
import {freewayDeck,freewayRamps,rampSection,westShift,camarillo,serviceStreet} from './freeway-plan.mjs';
import {sceneryBuildingBounds} from './district-scenery.mjs';
import {neighborhoodBuildings} from './neighborhood-infill-plan.mjs';
import {northRetailSites} from './north-retail-plan.mjs';
import {valleyCollegeReservedAt} from './valley-college-plan.mjs';
import {fashionSquareReservedAt} from './fashion-square-plan.mjs';
import {movieVehicleAprons} from './movie-vehicles-plan.mjs';
import {hiddenVehicleAprons} from './hidden-vehicles-plan.mjs';
import {executiveTower} from './executive-tower-plan.mjs';
import {unionBounds,valleyOutline,valleyGarageOutline} from './ventura-office-corners-plan.mjs';
import {castlePark} from './castle-park-plan.mjs';
import {fireStationPlan} from './fire-station-plan.mjs';
import {sepulvedaApartments,apartmentReservedAt} from './sepulveda-apartments-plan.mjs';
import {hayvenhurstHouse,southernHouseReservedAt} from './hayvenhurst-house-plan.mjs';
import {ranchReservedAt} from './hayvenhurst-ranch-plan.mjs';
import {endHouseReservedAt} from './hayvenhurst-end-house-plan.mjs';
import {twentyVideoReservedAt} from './twenty-video-plan.mjs';
import {encinoMcdonalds} from './encino-mcdonalds-plan.mjs';
import {encinoIhop} from './encino-ihop-plan.mjs';
import {encinoCarWash} from './encino-car-wash-plan.mjs';
import {stCyril} from './st-cyril-plan.mjs';
import {ventura76} from './ventura-76-plan.mjs';
import {gelsonsMarket} from './gelsons-market-plan.mjs';
import {mobilStation} from './mobil-station-plan.mjs';
import {mcgeesStorage} from './mcgees-storage-plan.mjs';
import {houseOfBilliards} from './house-of-billiards-plan.mjs';
import {blockbusterVideo} from './blockbuster-video-plan.mjs';
import {mulberryPizza} from './mulberry-pizza-plan.mjs';
import {casaDeCadillac} from './casa-de-cadillac-plan.mjs';
import {hayvenhurstEstate} from './hayvenhurst-estate-plan.mjs';
import {liberaceHouse} from './liberace-house-plan.mjs';
import {pioneerChicken} from './pioneer-chicken-plan.mjs';
import {sevenEleven} from './seven-eleven-plan.mjs';
import {courtyardHotel} from './courtyard-marriott-plan.mjs';
import {montanaBank} from './montana-bank-plan.mjs';
import {hayvenhurstCorners} from './hayvenhurst-corners-plan.mjs';
import {vanNuysAirport} from './van-nuys-airport-plan.mjs';
import {billboardSites} from './billboards.mjs';
import {basinReservedAt,basinWorldBounds,basinInsideRect} from './sepulveda-basin-plan.mjs';
import {genestaParkSeedContains} from './genesta-park-plan.mjs';
import {regionalAccessReservedAt} from './regional-access-plan.mjs';
import {losEncinosReservedAt,losEncinosParkPoint} from './los-encinos-plan.mjs';
import {encinoOakPoint,encinoOakLocal} from './encino-oak-plan.mjs';

// One deterministic planting plan supplies rendering and every collision path.
// The broad frontage rows alternate tall fan, arching feather and stout date
// palms, with looser groves between blocks. Existing landmark landscaping stays.
const M=.31,freeze=Object.freeze;
const rect=([w,n,e,s])=>[[w,n],[e,n],[e,s],[w,s]];
function inside(x,z,poly){
 let hit=false;for(let i=0,j=poly.length-1;i<poly.length;j=i++){
  const a=poly[i],b=poly[j];if((a[1]>z)!==(b[1]>z)&&x<(b[0]-a[0])*(z-a[1])/(b[1]-a[1])+a[0])hit=!hit;
 }return hit;
}
function distance(x,z,a,b){
 const dx=b[0]-a[0],dz=b[1]-a[1],t=Math.max(0,Math.min(1,((x-a[0])*dx+(z-a[1])*dz)/(dx*dx+dz*dz||1)));
 return Math.hypot(x-a[0]-t*dx,z-a[1]-t*dz);
}
const near=(x,z,poly,margin)=>inside(x,z,poly)||poly.some((p,i)=>distance(x,z,p,poly[(i+1)%poly.length])<margin);
const polygon=value=>typeof value?.[0]==='number'?rect(value):value;
const protectedParcels=[
 // Keep the historic and modern mall, its lower plaza, all office forecourts
 // and the parked-car collection free of newly planted trunks.
 rect([-40,-155,465,530]),rect([-10,-245,312,-148]),
 rect([429,500,574,645]), // Clear crossing mouths and the main intersection view.
 rect([125,640,284,726]),rect([1320,644,1435,775]),
 rect([540,-382,575,-354]), // Shaq's new quiet roadside court.
 ...sceneryBuildingBounds.map(rect),...neighborhoodBuildings.map(b=>b.plantingLotOutline??b.lotOutline),
 ...northRetailSites.map(site=>site.lotOutline),
 ...movieVehicleAprons.map(rect),...hiddenVehicleAprons.map(rect),
 executiveTower.outline,executiveTower.garage,rect(unionBounds),valleyOutline,valleyGarageOutline,
 ...hayvenhurstCorners.buildings.map(b=>b.outline||rect(b.bounds)),
 ...[castlePark,fireStationPlan,encinoMcdonalds,encinoIhop,encinoCarWash,stCyril,ventura76,
  gelsonsMarket,mobilStation,mcgeesStorage,houseOfBilliards,blockbusterVideo,mulberryPizza,casaDeCadillac,
  hayvenhurstEstate,liberaceHouse,pioneerChicken,sevenEleven,courtyardHotel,montanaBank]
  .map(b=>polygon(b.lotOutline||b.apronOutline||b.lot||b.apron||b.bounds)),
 rect(castlePark.bounds),rect(fireStationPlan.bounds),rect(vanNuysAirport.collisionBounds),
 vanNuysAirport.accessOutline,vanNuysAirport.taxiAccessOutline,
 // Keep the original billboard seed reservations so moving a sign cannot
 // renumber or restyle distant trees. Local conflicts are checked separately.
 ...billboardSites.map(site=>{const [x,z]=site.plantingP??site.p;return rect([x-28,z-18,x+28,z+18])})
].filter(Boolean);
const localRamps=freewayRamps.map(r=>Array.from({length:61},(_,i)=>rampSection(r,i/60)));
function clearRoad(x,z){
 if(!basinInsideRect(x,z,basinWorldBounds,-12))return false;
 if(valleyCollegeReservedAt(x,z,7))return false;
 if(fashionSquareReservedAt(x,z,7))return false;
 if(basinReservedAt(x,z,5))return false;
 if(Math.abs(z-venturaCenterZ(x))<48||Math.abs(x-sepulvedaCenterX(z))<47)return false;
 if(hayvenhurstPlantingEnvelope.some(poly=>near(x,z,poly,7)))return false;
 const localX=x-westShift(z);
 if(z>=freewayDeck.north-15&&z<=freewayDeck.south+15&&localX>freewayDeck.west-9&&localX<freewayDeck.east+9)return false;
 if(z<serviceStreet.south+10&&z>-1420&&localX>serviceStreet.west-8&&localX<serviceStreet.east+8)return false;
 if(x>-675&&x<camarillo.east+10&&Math.abs(z-camarillo.center)<25)return false;
 if(pointNearRiver(x,z))return false;
 for(const road of regionalRoads)for(let i=1;i<road.points.length;i++)
  if(distance(x,z,road.points[i-1],road.points[i])<road.halfWidth+11)return false;
 for(const ramp of localRamps)for(let i=1;i<ramp.length;i++)
  if(distance(x,z,[ramp[i-1].x,ramp[i-1].z],[ramp[i].x,ramp[i].z])<Math.max(ramp[i-1].halfWidth,ramp[i].halfWidth)+10)return false;
 return true;
}
const estateRearReserved=(x,z)=>x>=-1453&&x<=-1399&&z>=717&&z<=1193;
// Retain the original park reservation during deterministic seeding. Existing
// verge palms now inside the moved park remain visible, clear planting; the
// actual park paths and fixtures are checked at their new shared positions.
const originalPalmSiteClear=(x,z)=>clearRoad(x,z)&&!protectedParcels.some(poly=>near(x,z,poly,6))&&
 !genestaParkSeedContains(x,z,2.1)&&!regionalAccessReservedAt(x,z,11)&&!estateRearReserved(x,z);
export const districtPalmSiteClear=(x,z)=>originalPalmSiteClear(x,z)&&
 !losEncinosReservedAt(x,z,2.1)&&
 !neighborhoodBuildings.some(b=>b.plantingLotOutline&&near(x,z,b.lotOutline,6))&&
 !apartmentReservedAt(x,z,6)&&!southernHouseReservedAt(x,z,6)&&!ranchReservedAt(x,z,6)&&!endHouseReservedAt(x,z,6)&&!twentyVideoReservedAt(x,z,6);
const candidates=[],seed=(p,zone,gelsons=false)=>{
 // Keep the established tree beside the new estate exit, moved west out of
 // its driving corridor rather than leaving a hidden stem across the gate.
 if(Math.hypot(p[0]+1426.9993,p[1]-1154.9552)<.01)p=[-1495,p[1]];
 candidates.push({p,zone,gelsons});
};
for(let i=0,x=-1430;x<=1510;i++,x+=39)for(const side of [-1,1])seed([x,venturaCenterZ(x)+side*(54+(i%4===0?2:0))],'ventura');
for(let i=0,z=-1470;z<=1470;i++,z+=43)for(const side of [-1,1])seed([sepulvedaCenterX(z)+side*(54+(i%5===0?3:0)),z],'sepulveda');
for(let z=220;z<1300;z+=43)for(const side of [-1,1])seed([hayvenhurstRoad.centerX+side*34,z],'hayvenhurst');
for(let x=-640;x<440;x+=39)for(const side of [-1,1])seed([x,camarillo.center+side*33],'camarillo');
for(let z=-1400;z<1450;z+=81)for(const side of [-1,1])seed([westShift(z)+(side<0?freewayDeck.west-24:freewayDeck.east+39),z],'freeway');
// Loose spacing gives back streets and distant edges a Californian skyline
// without dense rows cutting through open play spaces or airport approaches.
for(let row=0,z=-1400;z<1470;row++,z+=151)for(let col=0,x=-1400;x<1510;col++,x+=155){
 if((row+col)%3===0)continue;
 seed([x+Math.sin(row*7.3+col*4.1)*27,z+Math.cos(row*2.1-col*5.7)*29],'neighborhood');
}
// Append fuller Gelson's-style fan palms, keeping the established planting and
// its IDs intact. Irregular gaps let the new crowns read as scattered trees.
for(let row=0,z=-1320;z<1450;row++,z+=247)for(let col=0,x=-1370;x<1500;col++,x+=251){
 if((row+col)%3!==0)continue;
 seed([x+Math.sin(row*4.7+col*2.3)*31,z+Math.cos(row*2.1-col*3.7)*28],'neighborhood',true);
}
// Retain the northern planting coordinates while clipping them to the compact
// shared map. Reservations exclude the basin, jump landings and moved airport.
for(let row=0,z=-1685;z>-3470;row++,z-=253)for(let col=0,x=-1510;x<1510;col++,x+=251){
 if((row+col)%4===0)continue;
 seed([x+Math.sin(row*3.7+col*4.1)*24,z+Math.cos(row*2.7-col*5.3)*29],'northern-neighborhood',true);
}
const palms=[];
for(const {p,zone,gelsons} of candidates){
 if(!originalPalmSiteClear(...p)||palms.some(t=>Math.hypot(t.p[0]-p[0],t.p[1]-p[1])<(gelsons?32:22)))continue;
 const i=palms.length,style=gelsons?'fan':i%7===1?'feather':i%7===4?'date':'fan';
 const variation=(Math.sin(p[0]*12.17+p[1]*.71)*43758.5453)%1;
 const t=Math.abs(variation),height=style==='fan'?9.8+t*8.8:style==='date'?5.1+t*3.8:7.4+t*6.0;
 palms.push(freeze({id:'district-palm-'+i,p:freeze(p),zone,style,height,
  radius:style==='date'?.34:style==='feather'?.22:.19,crown:style==='date'?3.25:style==='feather'?2.95:2.2,
  yaw:t*Math.PI*2,tint:i%4}));
}
// Filter the completed original list so reserving this new garden does not
// renumber or restyle a single retained tree elsewhere. Authored feather palms
// share the existing five draw batches and precise stem-only collision.
// Move the one trunk inside the north dam run-up to the open western verge
// after seeding. Its identity and shape, and every other palm, stay exact.
const clearNorthRunup=p=>p.id==='district-palm-303'?freeze({...p,p:freeze([-745,p.p[1]])}):p;
// Relocate only these two existing trunks after deterministic generation. One
// clears the park sign's standing area; the other clears its adobe promenade.
// The original candidates remain the spacing seeds, so no other tree changes.
const clearLosEncinos=p=>{
 const local=p.id==='district-palm-20'?[12,5.5]:p.id==='district-palm-235'?[29.3,53]:undefined;
 return local?freeze({...p,p:freeze(losEncinosParkPoint(...local))}):p;
};
// Keep the feather palm on the same verge, west of the oak's spreading crown.
// Moving it after generation preserves every palm's identity and appearance.
const clearEncinoOak=p=>p.id==='district-palm-1'?freeze({...p,p:freeze(encinoOakPoint(-18,encinoOakLocal(...p.p)[1]))}):p;
export const districtPalms=freeze([...palms.filter(p=>!apartmentReservedAt(...p.p,6)&&!southernHouseReservedAt(...p.p,6)&&!ranchReservedAt(...p.p,6)&&!endHouseReservedAt(...p.p,6)&&!twentyVideoReservedAt(...p.p,6)).map(clearNorthRunup).map(clearLosEncinos).map(clearEncinoOak),...sepulvedaApartments.palms,...hayvenhurstHouse.palms]);

// Constant-time neighbourhood lookup. Cars and walkers only test nearby stems;
// crowns are airy scenery, rather than invisible solid cylinders from the sky.
const CELL=28,cells=new Map(),neighbours=new Map();
function cell(map,x,z){
 let row=map.get(x);if(!row){row=new Map();map.set(x,row)}
 let found=row.get(z);if(!found){found=[];row.set(z,found)}
 return found;
}
for(const palm of districtPalms){
 const x=Math.floor(palm.p[0]/CELL),z=Math.floor(palm.p[1]/CELL);
 cell(cells,x,z).push(palm);
 for(let a=x-1;a<=x+1;a++)for(let b=z-1;b<=z+1;b++)cell(neighbours,a,b);
}
// Cache each query cell's original 3-by-3 scan in the same order. A flight
// probe now needs two numeric Map lookups, without nine temporary string keys.
// Keep every candidate: arbitrary margins and reveal-state changes still use
// the existing exact stem test below.
for(const [x,row] of neighbours)for(const [z,nearby] of row)
 for(let a=x-1;a<=x+1;a++)for(let b=z-1;b<=z+1;b++){
  const stems=cells.get(a)?.get(b);if(stems)nearby.push(...stems);
 }
function nearStem(x,z,margin=0){
 const stems=neighbours.get(Math.floor(x/CELL))?.get(Math.floor(z/CELL));
 if(!stems)return;
 for(const t of stems)
  if((t.zone!=='hayvenhurst-house'||isHayvenhurstRevealed())&&Math.hypot(x-t.p[0],z-t.p[1])*M<t.radius+margin)return t;
}
export function districtPalmGroundBlocked(x,z,y=0,bodyHeight=1.64,margin=.14){
 const t=nearStem(x,z,margin);return !!t&&y<t.height&&y+bodyHeight>0;
}
export function districtPalmSolidHeight(x,z){return nearStem(x,z,.04)?.height}
