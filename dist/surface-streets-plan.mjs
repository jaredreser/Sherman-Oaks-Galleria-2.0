import {venturaOutline,sepulvedaOutline,hayvenhurstAsphalt,hayvenhurstNorthAsphalt} from './road-grid.mjs';
import {regionalAccessRoads} from './regional-access-plan.mjs';
import {basinRoads} from './sepulveda-basin-plan.mjs';
import {vanNuysAirport} from './van-nuys-airport-plan.mjs';
import {fashionSquare} from './fashion-square-plan.mjs';
import {valleyCollege} from './valley-college-plan.mjs';
import {combineStreetRegions,streetSurface,streetStroke,roundStreetPath,streetSegmentDistance,streetBounds,insideStreetRegion,clipStreetLine} from './street-geometry.mjs';

export const surfaceStreets=Object.freeze([...regionalAccessRoads,...basinRoads]);
export const principalStreetRegions=[venturaOutline,sepulvedaOutline,hayvenhurstAsphalt,hayvenhurstNorthAsphalt].map(p=>[p]);
const gradeBounds=principalStreetRegions.map(rings=>({rings,bounds:streetBounds(rings.flat()),edges:rings.flatMap(r=>r.map((a,i)=>({a,b:r[(i+1)%r.length],bounds:streetBounds([a,r[(i+1)%r.length]])})))}));
let network;
export function surfaceStreetNetwork(){
 if(network)return network;
 const roads=surfaceStreets.map(road=>({road,surface:streetSurface(road).rings,
  shoulder:streetStroke(road.points,road.halfWidth+2),paintClearance:streetStroke(road.points,road.halfWidth+3),
  inner:streetStroke(road.points,road.halfWidth-2.6)}));
 const principal=combineStreetRegions(principalStreetRegions),surfaces=roads.map(r=>r.surface),shoulders=roads.map(r=>r.shoulder);
 // Airport access already has its own finished pavement. End the public
 // approach at that boundary instead of stamping a circular pad over it.
 const airport=[[vanNuysAirport.accessOutline]];
 const rectangle=([w,n,e,s])=>[[w,n],[e,n],[e,s],[w,s]];
 const localConnections=[...fashionSquare.drives,...valleyCollege.drives].map(r=>streetStroke(roundStreetPath(r.points,r.width/2),r.width/2+2));
 localConnections.push(...[fashionSquare.northApproach,fashionSquare.southApproach,...valleyCollege.approaches].map(b=>[rectangle(b)]));
 network={roads,principal,
  pavement:combineStreetRegions(surfaces,[principal,...airport]),
  shoulders:combineStreetRegions(shoulders,[...surfaces,principal,...airport,...localConnections]),
  paintClearance:roads.map(r=>r.paintClearance),airport,localConnections};
 return network;
}
export function surfaceStreetHeight(x,z){
 let distance=28;
 const near=b=>x>=b[0]-distance&&x<=b[2]+distance&&z>=b[1]-distance&&z<=b[3]+distance;
 for(const {rings,bounds,edges} of gradeBounds){
  if(!near(bounds))continue;
  if(insideStreetRegion(x,z,rings))return -.111;
  for(const {a,b,bounds} of edges)if(near(bounds))distance=Math.min(distance,streetSegmentDistance(x,z,a,b));
 }
 // A short graded join meets the retained urban gutters exactly. Away from
 // those joins the existing access-road and bridge elevation is unchanged.
 return -.111+.123*Math.min(1,distance/28);
}
export function clipPrincipalStreetPaint(a,b){return clipStreetLine(a,b,surfaceStreetNetwork().paintClearance)}
