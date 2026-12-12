import {freewayVehiclePassages,freewayDeck,freewayPassageCeiling,westShift} from './freeway-plan.mjs';
import {riverCenterZ,riverHalfWidth,pointNearRiver} from './regional-roads-plan.mjs';
import {sepulvedaCenterX} from './road-grid.mjs';
import {basinBridges} from './sepulveda-basin-plan.mjs';
import {vanNuysAirport,airportPoint} from './van-nuys-airport-plan.mjs';
import {roundStreetPath,onStreetSurface} from './street-geometry.mjs';

// Extra roads join existing streets on both ends. These are gameplay links in
// the compressed district, not claims about historical street alignments.
const freeze=Object.freeze,M=.31,clamp=(v,a,b)=>Math.max(a,Math.min(b,v));
const point=p=>freeze([...p]);
const road=(id,name,points,halfWidth=18)=>freeze({id,name,halfWidth,controlPoints:freeze(points.map(point)),points:freeze(roundStreetPath(points,halfWidth).map(point)),height:0});
// Cross the retained west river bridge before bending toward the airport.
// The short approach sits north of the river and south of the entrance sign.
const airportGate=airportPoint(501,-1030),airportApproachZ=airportGate[1]+35;
const northCrossingZ=freewayVehiclePassages.find(p=>p.id==='north-neighborhood-underpass').z;
export const regionalAccessRoads=freeze([
 ...freewayVehiclePassages.map(p=>road(p.id,p.name,p.id==='basin-underpass'
  ?[[-1060,p.z],[160,p.z],[200,-1195],[501,-1195]]
  :[[-1060,p.z],[sepulvedaCenterX(p.z),p.z]])),
 // One continuous east/west street joins the recreation grounds, new 405
 // portal, Castle Park bridge and East Valley loop at the same junction.
 road('castle-river-link','Castle Park west river bridge',[[35,northCrossingZ],[35,-1480]]),
 road('east-valley-link','East Valley river bridge',[[501,northCrossingZ],[1250,northCrossingZ],[1490,-360],[1490,-1580],[501,-1580]]),
 // Keep the existing west river span, then approach the relocated airport
 // from its original west entrance. The runway and buildings stay intact.
 road('airport-approach','Van Nuys Airport approach',[[-1060,195],[-1060,-1270],[-1310,-1270],
  [-1310,airportApproachZ],[airportGate[0],airportApproachZ],airportGate,vanNuysAirport.driveRoute[1]],21)
]);
const rect=b=>freeze([...b]);
function horizontalRiverSpan(z,half){
 const hits=[];
 for(let x=-900;x<-350;x++)if([-half,0,half].some(d=>pointNearRiver(x,z+d)))hits.push(x);
 return [Math.min(...hits)-8,z-half-2,Math.max(...hits)+8,z+half+2];
}
function verticalRiverSpan(x,half){
 const a=riverCenterZ(x-half-2),b=riverCenterZ(x+half+2);
 return [x-half-2,Math.min(a,b)-riverHalfWidth-6,x+half+2,Math.max(a,b)+riverHalfWidth+6];
}
export const regionalRiverBridges=freeze([
 freeze({id:'basin-connector-bridge',name:'Basin connector bridge',road:'basin-underpass',axis:'x',bounds:rect(horizontalRiverSpan(-1110,18)),height:0}),
 freeze({id:'castle-river-bridge',name:'Castle Park west bridge',road:'castle-river-link',axis:'z',bounds:rect(verticalRiverSpan(35,18)),height:0}),
 freeze({id:'east-valley-river-bridge',name:'East Valley bridge',road:'east-valley-link',axis:'z',bounds:rect(verticalRiverSpan(1490,18)),height:0})
]);
const inside=(x,z,[w,n,e,s],margin=0)=>x>=w-margin&&x<=e+margin&&z>=n-margin&&z<=s+margin;
const roadData=regionalAccessRoads.map(r=>({road:r,segments:r.controlPoints.slice(1).map((b,i)=>{
 const a=r.controlPoints[i],dx=b[0]-a[0],dz=b[1]-a[1];return {a,b,dx,dz,d2:dx*dx+dz*dz};
})}));
function nearest(x,z,{segments}){
 let distance=Infinity;
 for(const {a,dx,dz,d2} of segments){
  const t=clamp(((x-a[0])*dx+(z-a[1])*dz)/d2,0,1);
  distance=Math.min(distance,Math.hypot(x-a[0]-dx*t,z-a[1]-dz*t));
 }
 return distance;
}
export function regionalAccessRoadAt(x,z,margin=0){
 for(const road of regionalAccessRoads)if(onStreetSurface(road,x,z,margin))return road;
 return null;
}
// Keep the established broad planting reservation while actual support uses
// the same flat-ended, curved outline as the pavement.
export const regionalAccessReservedAt=(x,z,margin=0)=>roadData.some(data=>nearest(x,z,data)<=data.road.halfWidth+margin)||!!regionalAccessRoadAt(x,z,margin)||regionalRiverBridges.some(b=>inside(x,z,b.bounds,margin));
const railHalf=.16/M;
export const regionalAccessSolids=freeze(regionalRiverBridges.flatMap(b=>{
 const [w,n,e,s]=b.bounds,rails=b.axis==='x'?[[w,n+.6-railHalf,e,n+.6+railHalf],[w,s-.6-railHalf,e,s-.6+railHalf]]:
  [[w+.6-railHalf,n,w+.6+railHalf,s],[e-.6-railHalf,n,e-.6+railHalf,s]];
 return rails.map((bounds,i)=>freeze({id:b.id+'-rail-'+i,bounds:rect(bounds),base:0,height:1.1}));
}));
export function regionalAccessHeight(x,z,previous,{vehicle=false,bodyHeight=1.64}={}){
 if(!Number.isFinite(previous))return undefined;
 for(const rail of vehicle?[]:regionalAccessSolids)if(inside(x,z,rail.bounds,.12/M)&&previous<rail.height-.25&&previous+bodyHeight>rail.base)return null;
 const bridge=regionalRiverBridges.find(b=>inside(x,z,b.bounds));
 if(!bridge&&!regionalAccessRoadAt(x,z))return undefined;
 if(Math.abs(previous)>(vehicle?.56:.46))return undefined;
 // No access strip can override the main freeway's retaining walls. The
 // physical portal is slightly inset from its frame and uses one ceiling.
 const local=x-westShift(z);
 if(z>=freewayDeck.north&&z<=freewayDeck.south&&local>=freewayDeck.west&&local<=freewayDeck.east){
  const passage=freewayVehiclePassages.find(p=>Math.abs(z-p.z)<p.halfWidth-.65);
  if(!passage||bodyHeight+.05>freewayPassageCeiling(x,z))return null;
 }
 // The older west bridge retains its own deck and railing physics in the
 // basin plan. Let that exact support resolve after these new roads.
 if(pointNearRiver(x,z)&&!bridge)return basinBridges.some(b=>inside(x,z,b.bounds))?undefined:vehicle?0:null;
 return 0;
}
export function regionalAccessSolidHeight(x,z,{vehicle=false}={}){
 let top=regionalAccessRoadAt(x,z)||regionalRiverBridges.some(b=>inside(x,z,b.bounds))?0:undefined;
 for(const rail of vehicle?[]:regionalAccessSolids)if(inside(x,z,rail.bounds))top=Math.max(top??0,rail.height);
 return top;
}
export const regionalAccessCeiling=(x,z)=>freewayPassageCeiling(x,z);
export const regionalAccessStops=freeze(regionalRiverBridges.map(b=>{
 const [w,n,e,s]=b.bounds,p=b.axis==='x'?[e+18,(n+s)/2]:[(w+e)/2,s+18],target=b.axis==='x'?[w,(n+s)/2]:[(w+e)/2,n];
 return freeze({id:b.id,name:b.name,p:point(p),target:point(target),height:0,level:0,pitch:.06,fov:70,outdoor:true,regional:true,shared:true});
}));
