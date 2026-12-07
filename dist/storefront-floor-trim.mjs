import {combineStreetRegions,streetShapes} from './street-geometry.mjs';

// Original-era pale edging follows a whole storefront chain. Separate boxes
// leave triangular gaps at outside turns and coplanar wedges at inside turns.
// Offsetting both rails through the same miter makes one continuous surface.
export const originalFloorTrim=Object.freeze({inner:.01,outer:1.23,top:.0255,bottom:.0025});

const close=(a,b)=>Math.hypot(a[0]-b[0],a[1]-b[1])<1e-8;
const area=poly=>poly.reduce((sum,a,i)=>{const b=poly[(i+1)%poly.length];return sum+a[0]*b[1]-b[0]*a[1]},0)/2;

export function joinedFloorTrim(segments,scale=1){
 const runs=[];
 for(const segment of segments){
  const {a,b,normal}=segment,length=Math.hypot(b[0]-a[0],b[1]-a[1]),n=Math.hypot(...normal);
  if(length<1e-8||n<1e-8)continue;
  const edge={a,b,normal:normal.map(v=>v/n)},prior=runs.at(-1)?.at(-1);
  // An omitted facade (an arcade or theater entrance) keeps its real gap.
  // Reversals cannot share a finite miter and start a separate run as well.
  if(!prior||!close(prior.b,a)||prior.normal[0]*edge.normal[0]+prior.normal[1]*edge.normal[1]<-.999)runs.push([]);
  runs.at(-1).push(edge);
 }
 function rail(run,distance){
  const offset=distance/scale,first=run[0],last=run.at(-1);
  const points=[[first.a[0]+first.normal[0]*offset,first.a[1]+first.normal[1]*offset]];
  for(let i=1;i<run.length;i++){
   const a=run[i-1].normal,b=run[i].normal,p=run[i].a,divisor=1+a[0]*b[0]+a[1]*b[1];
   const delta=[(a[0]+b[0])*offset/divisor,(a[1]+b[1])*offset/divisor];
   // Bound future acute corners instead of allowing a long decorative spike.
   // Existing mall turns fit the ordinary miter and never need this bevel.
   if(Math.hypot(...delta)>Math.abs(offset)*3){
    points.push([p[0]+a[0]*offset,p[1]+a[1]*offset],[p[0]+b[0]*offset,p[1]+b[1]*offset]);
   }else points.push([p[0]+delta[0],p[1]+delta[1]]);
  }
  points.push([last.b[0]+last.normal[0]*offset,last.b[1]+last.normal[1]*offset]);
  return points;
 }
 return runs.map(run=>{
  const poly=[...rail(run,originalFloorTrim.inner),...rail(run,originalFloorTrim.outer).reverse()];
  // A consistent winding also gives the thin vertical perimeter outward normals.
  return area(poly)<0?poly.reverse():poly;
 });
}

// Adjacent storefront rows can make a T-junction. Dissolve their overlap with
// the same tested planar arrangement used by the street surfaces.
export function unionFloorTrim(polygons){
 return streetShapes(combineStreetRegions(polygons.map(poly=>[poly])))
  .map(({outline,holes})=>({poly:outline,holes}));
}
