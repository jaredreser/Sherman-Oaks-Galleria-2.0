import {districtPalmSiteClear,districtPalms} from './district-palms-plan.mjs';
import {basinWorldBounds,basinInsideRect} from './sepulveda-basin-plan.mjs';

// One acre is 4,046.856 m². The informal 63.6 m spacing is measured in the
// game's existing metres, not map-grid units. Named destinations and public
// routes keep their own reservations; empty lawn never changes map bounds.
const M=.31,freeze=Object.freeze;
export const scatteredHouseSpacing=Math.sqrt(4046.8564224);
const step=scatteredHouseSpacing/M;
const rect=b=>[[b[0],b[1]],[b[2],b[1]],[b[2],b[3]],[b[0],b[3]]];
const clamp=(n,a,b)=>Math.max(a,Math.min(b,n));
const hash=(row,col,salt=0)=>{const n=Math.sin(row*127.1+col*311.7+salt*74.7)*43758.5453;return n-Math.floor(n)};
export const scatteredHouseFields=freeze([
 // Keep a broad central green between the restored northwest homes.
 freeze({id:'northwest-meadow',bounds:freeze([-1210,-2340,-760,-2260])}),
 freeze({id:'southeast-meadow',bounds:freeze([810,1135,1190,1470])})
]);

export function scatteredHousePoint(house,u,v){
 const c=Math.cos(house.yaw),s=Math.sin(house.yaw);
 return [house.p[0]+(c*u+s*v)/M,house.p[1]+(-s*u+c*v)/M];
}
export function scatteredHouseLocal(house,x,z){
 const c=Math.cos(house.yaw),s=Math.sin(house.yaw),dx=(x-house.p[0])*M,dz=(z-house.p[1])*M;
 return [c*dx-s*dz,s*dx+c*dz];
}
const bounds=poly=>[Math.min(...poly.map(p=>p[0])),Math.min(...poly.map(p=>p[1])),Math.max(...poly.map(p=>p[0])),Math.max(...poly.map(p=>p[1]))];
const inside=(u,v,b,margin=0)=>u>=b[0]-margin&&u<=b[2]+margin&&v>=b[1]-margin&&v<=b[3]+margin;
export function scatteredHouseRoofAt(house,u){
 const span=house.width/2+house.eave;
 return house.height+.15+house.roofLift*(house.style==='midcentury'?clamp((u+span)/(2*span),0,1):1-clamp(Math.abs(u)/span,0,1));
}
function makeHouse(row,col,p){
 const style=['ranch','spanish','midcentury','craftsman'][(row*3+col)%4];
 const h={id:'scattered-house-'+row+'-'+col,row,col,p:freeze(p),style,
  yaw:(Math.round(hash(row,col,2)*3)*Math.PI/2)+(hash(row,col,3)-.5)*.18,
  width:[13.4,11.8,14.6,11.4][(row*3+col)%4],depth:9.5+hash(row,col,4)*2.0,
  height:style==='spanish'?3.35:3.05,eave:.42,roofLift:style==='midcentury'?1.0:style==='spanish'?1.2:1.65,
  palette:(row+col*3)%6,roofPalette:(row+col)%3};
 const w=h.width/2,d=h.depth/2;
 h.body=freeze([-w,-d,w,d]);h.roof=freeze([-w-h.eave,-d-h.eave,w+h.eave,d+h.eave]);
 h.porch=freeze([-w+1.0,-d-1.75,-w+5.4,-d+.12]);
 h.porchTop=2.74;
 h.posts=freeze([[-w+1.17,-d-1.57],[-w+5.23,-d-1.57]].map(freeze));
 h.chimney=style==='midcentury'?null:freeze([w-2.2,d-2.55,w-1.35,d-1.55]);
 h.chimneyTop=h.height+h.roofLift+.64;
 h.lot=freeze([-w-5.5,-d-7,w+5.5,d+5.5]);
 h.outline=freeze(rect(h.body).map(p=>freeze(scatteredHousePoint(h,...p))));
 h.lotOutline=freeze(rect(h.lot).map(p=>freeze(scatteredHousePoint(h,...p))));
 h.bounds=freeze(bounds(h.lotOutline));
 h.highest=h.chimney?h.chimneyTop:h.height+.15+h.roofLift;
 return freeze(h);
}
// Probe the entire prospective lawn and forecourt, not just the house centre.
// This reuses the existing maintained reservations and avoids changing palms.
export function scatteredHouseSiteClear(house){
 const [w,n,e,s]=house.lot;
 const nx=Math.ceil((e-w)/3.5),nz=Math.ceil((s-n)/3.5);
 for(let i=0;i<=nx;i++)for(let j=0;j<=nz;j++){
  const p=scatteredHousePoint(house,w+(e-w)*i/nx,n+(s-n)*j/nz);
  if(!districtPalmSiteClear(...p)||!basinInsideRect(...p,basinWorldBounds,-15)||
   scatteredHouseFields.some(f=>basinInsideRect(...p,f.bounds,8)))return false;
 }
 // Crown clearance keeps the existing fan palms handsome beside the houses.
 for(const palm of districtPalms){
  const [u,v]=scatteredHouseLocal(house,...palm.p);
  const closest=[clamp(u,house.roof[0],house.roof[2]),clamp(v,house.roof[1],house.roof[3])];
  if(Math.hypot(u-closest[0],v-closest[1])<palm.crown+1.3)return false;
  if(inside(u,v,house.porch,palm.radius+.8))return false;
 }
 return true;
}
// The accepted cells are an authored, stable layout. Full-lot reservations are
// checked in tools/check-scattered-houses.mjs, not rescanned during page load.
// The original fixed lattice keeps every retained home and saved hole in place.
// Eight homes displaced by the earlier map trim/airport move return on clear
// northwest lots. Their original row/column IDs keep each house's design.
// This preserves deterministic identities and avoids a costly browser startup.
const acceptedCells=freeze([
 [6,0],[6,6],[6,7],[6,8],[6,9],[6,11],
 [7,6],[7,7],[7,9],[7,11],
 [8,6],[8,7],[8,8],[8,9],
 [9,0],[9,7],[9,8],
 [10,11],
 [11,0],[11,5],[11,11],
 [14,11],
 [17,0],[17,1],[17,2],
 [18,1],[18,3],[18,4],[18,5],[18,6],
 [20,0],[20,1],
 [21,0],[21,3],[21,12],[21,13],[21,15],
 [22,0],[22,5],[22,6],[22,8],[22,9],[22,15],
 [23,0],[23,1],[23,2],[23,3],[23,5],[23,6],[23,8],[23,11],[23,14],[23,15],
 [24,0],[24,1],[24,4],[24,5],[24,8],[24,10],[24,11],[24,14],[24,15],
 [5,0],[7,2],[7,3],[5,5],[7,0],[9,2],[7,4],[7,5]
]);
// The park's existing authored move stays exact. Restored northwest homes
// flank an open green, clear of the compact world edge and Burbank approach.
// Every other home keeps its original coordinate, style and proportions.
const authoredHouseCenters=freeze({
 '18,5':freeze([-580,60]),
 '5,0':freeze([-1334,-2414]),'7,2':freeze([-1115,-2409]),
 '7,3':freeze([-889,-2416]),'5,5':freeze([-666,-2408]),
 '7,0':freeze([-1338,-2189]),'9,2':freeze([-1111,-2197]),
 '7,4':freeze([-887,-2186]),'7,5':freeze([-666,-2192])
});
const homes=acceptedCells.map(([row,col])=>makeHouse(row,col,authoredHouseCenters[row+','+col]??[
 -1650+100+col*step+(hash(row,col,0)-.5)*23,
 -3600+100+row*step+(hash(row,col,1)-.5)*23
]));
export const scatteredHouses=freeze(homes);

// Spatial bins keep house collision proportional to nearby buildings instead
// of the size of the map. Shared parts give walking, cars and aircraft the
// same walls, roof slopes, porch headroom and chimney tops as the renderer.
const CELL=128,cells=new Map(),empty=freeze([]);
for(const h of homes)for(let x=Math.floor(h.bounds[0]/CELL);x<=Math.floor(h.bounds[2]/CELL);x++)
 for(let z=Math.floor(h.bounds[1]/CELL);z<=Math.floor(h.bounds[3]/CELL);z++){
  const key=x+','+z;if(!cells.has(key))cells.set(key,[]);cells.get(key).push(h);
 }
const nearby=(x,z)=>cells.get(Math.floor(x/CELL)+','+Math.floor(z/CELL))??empty;
function partsAt(h,u,v){
 const parts=[];
 if(inside(u,v,h.body,.035))parts.push([0,scatteredHouseRoofAt(h,u)]);
 else if(inside(u,v,h.roof)){
  const top=scatteredHouseRoofAt(h,u);parts.push([top-.14,top]);
 }
 if(inside(u,v,h.porch))parts.push([h.porchTop-.14,h.porchTop]);
 for(const [pu,pv] of h.posts)if(Math.abs(u-pu)<=.10&&Math.abs(v-pv)<=.10)parts.push([.02,h.porchTop]);
 if(h.chimney&&inside(u,v,h.chimney))parts.push([h.height,h.chimneyTop]);
 return parts;
}
export function scatteredHouseGroundBlocked(x,z,y=0,bodyHeight=1.64){
 for(const h of nearby(x,z))for(const [base,top] of partsAt(h,...scatteredHouseLocal(h,x,z)))
  if(y<top-.05&&y+bodyHeight>base+.015)return true;
 return false;
}
export function scatteredHouseSolidHeight(x,z){
 let top;
 for(const h of nearby(x,z))for(const part of partsAt(h,...scatteredHouseLocal(h,x,z)))top=Math.max(top??-Infinity,part[1]);
 return top;
}
export const scatteredHouseRoofHeight=scatteredHouseSolidHeight;
export function scatteredHouseHeight(x,z,previous,{bodyHeight=1.64,step=.46}={}){
 let floor;
 for(const h of nearby(x,z))for(const [base,top] of partsAt(h,...scatteredHouseLocal(h,x,z))){
  if(Math.abs(previous-top)<=step)floor=Math.max(floor??-Infinity,top);
  else if(previous<top-.05&&previous+bodyHeight>base+.015)return null;
 }
 return floor;
}
