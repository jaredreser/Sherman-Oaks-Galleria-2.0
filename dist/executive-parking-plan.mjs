import {executiveTower} from './executive-tower-plan.mjs';
import {venturaPoint,venturaYaw} from './road-grid.mjs';

// Metres east and south of Ventura/Sepulveda, registered to the tower's
// existing footprint. The whole garage remains south of the tower wall.
const scale=.31;
export const executiveParkingPoint=(u,v)=>venturaPoint([501+u/scale,569+v/scale]);
export const executiveParkingLocal=(x,z)=>[(x-501)*scale,(z-569)*scale-.06*(x-501)*scale];
const point=executiveParkingPoint,local=executiveParkingLocal;
const outline=executiveTower.garage;
const ring=outline.map(p=>local(...p));
const rise=2.91,decks=5,roof=(decks-1)*rise,thickness=.26;
const ramp={west:45,east:53,north:65,south:98,thickness:.19};
const gate={west:25.7,north:67,south:77};
const rect=([w,n,e,s])=>[[w,n],[e,n],[e,s],[w,s]];
const rampOutline=rect([ramp.west,ramp.north,ramp.east,ramp.south]).map(p=>point(...p));
const columns=[
 ...[57,63,82,93].map(v=>[27,v]),
 ...[53,66,79,92,105,118].map(v=>[74.7,v]),
 ...[42,54,66].map(u=>[u,123.7]),
 ...[104,115].map(v=>[39.8,v]),
 [36.5,60],[36.5,86],...[60,84,114].map(v=>[57.4,v])
];
const lamps=[[34,56],[42,84],[64,56],[64,85],[64,110],[46,117],[72,117]];
const apron=rect([13,65,26,79]).map(p=>point(...p));
const bounds=[Math.min(...outline.map(p=>p[0])),Math.min(...outline.map(p=>p[1])),
 Math.max(...outline.map(p=>p[0])),Math.max(...outline.map(p=>p[1]))];
export const executiveParking=Object.freeze({id:'executive-garage',outline,ring,bounds,rise,decks,roof,thickness,ramp,rampOutline,gate,columns,lamps,apron});
export const executiveParkingStops=Object.freeze([
 {id:'executive-parking',name:'Executive Tower parking',directoryName:'Executive Tower · south parking garage',
  p:point(0,74),target:point(50,83),height:-.11,level:0,pitch:.19,fov:66,outdoor:true,shared:true},
 {id:'executive-parking-roof',name:'Executive parking · roof deck',directoryName:'Executive parking · roof deck',
  p:point(61,110),target:point(48,62),height:roof,level:0,pitch:-.07,fov:74,outdoor:true,shared:true}
]);
// Optional ordinary fleet homes. These remain real drivable cars if the
// caller adds them to streetCars; no decorative non-interactive cars are built.
export const executiveParkedCars=Object.freeze([
 {p:point(29.8,85),angle:venturaYaw,tint:2,y:0},
 {p:point(71.7,85),angle:Math.PI+venturaYaw,tint:1,y:0},
 {p:point(71.7,112),angle:Math.PI+venturaYaw,tint:3,y:roof}
]);
const within=(u,v,r)=>u>=r.west&&u<=r.east&&v>=r.north&&v<=r.south;
function contains(u,v){
 let inside=false;
 for(let i=0,j=ring.length-1;i<ring.length;j=i++){
  const [a,b]=ring[i],[c,d]=ring[j];
  if((b>v)!==(d>v)&&u<(c-a)*(v-b)/(d-b)+a)inside=!inside;
 }
 return inside;
}
function edgeDistance(u,v,a,b){
 const dx=b[0]-a[0],dz=b[1]-a[1],t=Math.max(0,Math.min(1,((u-a[0])*dx+(v-a[1])*dz)/(dx*dx+dz*dz)));
 return Math.hypot(u-a[0]-t*dx,v-a[1]-t*dz);
}
const slopeAt=v=>rise*(v-ramp.north)/(ramp.south-ramp.north);
function columnAt(u,v,margin){return columns.some(([a,b])=>Math.abs(u-a)<.31+margin&&Math.abs(v-b)<.31+margin)}
function rampSideBlocked(u,v,h,bodyHeight,margin){
 if(v<ramp.north||v>ramp.south||Math.min(Math.abs(u-ramp.west),Math.abs(u-ramp.east))>=margin+.12)return false;
 const overlaps=(low,high)=>h<high&&h+bodyHeight>low;
 for(let flight=0;flight<decks-1;flight++){
  const surface=flight*rise+slopeAt(v);
  if(overlaps(surface-.075,surface+.69))return true;
 }
 for(let level=1;level<decks;level++)if(overlaps(level*rise,level*rise+.69))return true;
 return false;
}
function onEdge(u,v,margin,onGround){
 for(let i=0;i<ring.length;i++){
  const a=ring[i],b=ring[(i+1)%ring.length];
  if(onGround&&i===ring.length-1&&v>gate.north+margin&&v<gate.south-margin)continue;
  if(edgeDistance(u,v,a,b)<margin+.14)return true;
 }
 return false;
}

// A distinct support/clearance query prevents the old solid-building proxy
// from filling the visible open decks. Cars sample their own footprint and
// pass a smaller point margin; pedestrians receive a body-width allowance.
export function executiveParkingHeight(x,z,previous,{vehicle=false,bodyHeight=1.64,margin=.34}={}){
 const [u,v]=local(x,z),onGround=Math.abs(previous)<.34;
 // The actual west gate is open at ground level. Its apron joins ordinary
 // terrain without extending any upper floor beyond the footprint.
 if(!contains(u,v)){
  if(u>12.9&&u<gate.west+.01&&v>gate.north&&v<gate.south)return onGround?0:undefined;
  return undefined;
 }
 if(!vehicle&&onEdge(u,v,margin,onGround)||previous<roof-.05&&columnAt(u,v,margin)||!vehicle&&rampSideBlocked(u,v,previous,bodyHeight,margin))return null;
 const inRamp=within(u,v,ramp),rampEdge=Math.min(Math.abs(u-ramp.west),Math.abs(u-ramp.east));
 if(inRamp){
  const slope=slopeAt(v);
  if(onGround&&slope-ramp.thickness>=bodyHeight+.045)return 0;
  if(!vehicle&&rampEdge<margin+.11)return null;
  const flight=Math.round((previous-slope)/rise),h=flight*rise+slope;
  if(flight<0||flight>=decks-1||Math.abs(h-previous)>.34)return null;
  return h+bodyHeight<executiveParkingCeiling(x,z,h)+.015?h:null;
 }
 // Fixed guards flank every upper-level ramp opening. The roof also closes
 // its unused northern ramp entrance, leaving the arriving south end open.
 const level=Math.round(previous/rise),atLevel=level>=0&&level<decks&&Math.abs(previous-level*rise)<.34;
 if(!atLevel)return null;
 if(!vehicle&&level&&v>=ramp.north&&v<=ramp.south&&rampEdge<margin+.13)return null;
 if(!vehicle&&level===decks-1&&u>=ramp.west-margin&&u<=ramp.east+margin&&Math.abs(v-ramp.north)<margin+.13)return null;
 const h=level*rise;
 return h+bodyHeight<executiveParkingCeiling(x,z,h)+.015?h:null;
}

export function executiveParkingCeiling(x,z,floor){
 const [u,v]=local(x,z);if(!contains(u,v))return Infinity;
 let ceiling=Infinity;
 const overhead=(bottom,top)=>{if(top>floor+.05)ceiling=Math.min(ceiling,bottom)};
 if(within(u,v,ramp)){
  const slope=slopeAt(v);
  for(let flight=0;flight<decks-1;flight++)overhead(flight*rise+slope-ramp.thickness,flight*rise+slope);
 }else{
  for(let level=1;level<decks;level++){
   const top=level*rise;
   overhead(top-thickness,top);
   if(lamps.some(([a,b])=>Math.abs(u-a)<.85&&Math.abs(v-b)<.13))overhead(top-thickness-.02,top-thickness);
  }
 }
 return ceiling;
}

export function executiveParkingSolidHeight(x,z,{vehicle=false}={}){
 const [u,v]=local(x,z);if(!contains(u,v))return undefined;
 let top=within(u,v,ramp)?(decks-2)*rise+slopeAt(v):roof;
 if(vehicle)return top;
 if(onEdge(u,v,.04,false))top=Math.max(top,roof+.91);
 if(v>=ramp.north&&v<=ramp.south&&Math.min(Math.abs(u-ramp.west),Math.abs(u-ramp.east))<.15)top=Math.max(top,roof+.69);
 if(u>=ramp.west&&u<=ramp.east&&Math.abs(v-ramp.north)<.14)top=Math.max(top,roof+.69);
 return top;
}

export function executiveParkingRoute(){
 const entry=[[18,72],[33,72],[39,72],[39,57],[49,57],[49,65]];
 const route=entry.map(p=>({p:point(...p),y:0}));
 for(let flight=0;flight<decks-1;flight++){
  for(let i=1;i<=44;i++){
   const v=ramp.north+(ramp.south-ramp.north)*i/44;
   route.push({p:point(49,v),y:flight*rise+slopeAt(v)});
  }
  const h=(flight+1)*rise;
  for(const p of [[49,107],[63,107],[63,57],[49,57]])route.push({p:point(...p),y:h});
  if(flight<decks-2)route.push({p:point(49,65),y:h});
 }
 return route;
}
