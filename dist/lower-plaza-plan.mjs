import {gridMetres,inRect,nearSegment,rectOutline} from './district-plan.mjs';

// The Level 1 landing is beside Slavick's, clear of the public shop aisle.
// The mall floor covers the lower flight once there is full walking headroom.
const head=[160,258.8],foot=[145,232.8],dx=foot[0]-head[0],dz=foot[1]-head[1];
const length=Math.hypot(dx,dz),ux=dx/length,uz=dz/length;
export const plazaTreads=32,plazaHalfWidth=.78,plazaCover=18/plazaTreads;
export function lowerEscalatorPoint(t,side=0){
 return [head[0]+t*dx-uz*side/gridMetres,head[1]+t*dz+ux*side/gridMetres];
}
export const lowerOpening=[[0,-plazaHalfWidth],[0,plazaHalfWidth],[plazaCover,plazaHalfWidth],[plazaCover,-plazaHalfWidth]].map(([t,s])=>lowerEscalatorPoint(t,s));
export const lowerBounds=[99,193,181,315];
export const lowerRestaurant=[99,193,132,257],lowerParking=[99,262,181,315];
export const lowerOutline=rectOutline(lowerBounds);
export const lowerWalls=[
 ...lowerOutline.map((a,i)=>[a,lowerOutline[(i+1)%4]]),
 [[132,193],[132,226]],[[132,240],[132,257]],[[99,257],[132,257]],
 [[99,262],[147,262]],[[161,262],[181,262]]
];
export const boothRows=[205,220,236,249];
export const boothBlocks=boothRows.map(z=>[99,z-4.9,108,z+4.9]);
export const tableCenters=[[119,203],[119,216],[119,249]];
export const counterBounds=[121,194,131,199];
export const lowerCars=[
 {p:[108,300],color:'burgundy'},{p:[119,300],color:'teal'},{p:[141,300],color:'cream'},
 {p:[163,300],color:'teal'},{p:[173,269],color:'burgundy'}
];
export const lowerColumns=[[124,288],[156,288]];
export const lowerPlaces=[
 {id:'lower-plaza',name:'Lower Plaza',p:[148,223],target:[132,233],pitch:.08},
 {id:'peye-mcflys',name:'P. Eye McFly’s restaurant',p:[126,232],target:[103,215],pitch:.015},
 {id:'lower-parking',name:'Lower Plaza parking',p:[151,268],target:[125,300],pitch:.015}
].map(p=>({...p,level:-1,outdoor:false}));

// undefined delegates to the existing upper floors. null denies an unsupported
// move. Entry is possible only at a comb plate, never over the side of the well.
export function lowerPlazaHeight(x,z,previous,rise){
 if(previous>.34)return undefined;
 const t=((x-head[0])*ux+(z-head[1])*uz)/length;
 const side=Math.abs((z-head[1])*ux-(x-head[0])*uz)*gridMetres;
 // At concourse height the covered half is ordinary, continuous walking floor.
 if(previous>=0 && t>plazaCover+.014)return undefined;
 if(t>=0 && t<=1 && side<=plazaHalfWidth+.07){
  const step=Math.min(plazaTreads,Math.floor(t*plazaTreads));
  const h=step===0?0:-rise*step/plazaTreads;
  if(side<plazaHalfWidth-.10 && Math.abs(previous-h)<.34)return h;
  if(previous>-rise+.34 || h < -rise+2.1)return null;
 }
 // Fixed balcony guards at the two sides and at the far end protect the well.
 if(previous>=-.34 && t>0 && t<plazaCover+.014 && side<plazaHalfWidth+.15)return null;
 if(previous>=-.34)return undefined;
 if(Math.abs(previous+rise)>.34 || !inRect(x,z,lowerBounds))return null;
 if(lowerWalls.some(edge=>nearSegment(x,z,edge,.75)))return null;
 if(boothBlocks.some(b=>inRect(x,z,b)) || inRect(x,z,counterBounds))return null;
 if(tableCenters.some(([a,b])=>Math.abs(x-a)<3.35&&Math.abs(z-b)<3.30))return null;
 if(lowerColumns.some(([a,b])=>Math.hypot(x-a,z-b)<1.45))return null;
 if(lowerCars.some(({p:[a,b]})=>Math.abs(x-a)<3.15&&Math.abs(z-b)<7.55))return null;
 return -rise;
}
