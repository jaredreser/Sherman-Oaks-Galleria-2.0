import {freewayDeck,westPoint} from './freeway-plan.mjs';
import {basinWorldBounds} from './sepulveda-basin-plan.mjs';

// A compact interpretation of the regional road geometry in the supplied map.
// Horizontal positions and widths use the plan grid; elevations use metres.
// Rendering, walking and driving all consume these same sampled centre lines.
export const regionalBounds=basinWorldBounds;
// The eastern gray scenery begins at the movement boundary. Retain the
// established horizon margins on the other three sides of the district.
export const regionalTerrainBounds=Object.freeze([
 Math.min(-1600,regionalBounds[0]-100),Math.min(-1700,regionalBounds[1]-100),
 regionalBounds[2],Math.max(1600,regionalBounds[3]+100)
]);
export const riverHalfWidth=38,waterHalfWidth=7,riverbedHeight=-1.8;
const clamp=(v,a,b)=>Math.max(a,Math.min(b,v));

function smoothPoints(anchors,spacing=24){
 const result=[];
 for(let i=0;i<anchors.length-1;i++){
  const p0=anchors[Math.max(0,i-1)],p1=anchors[i],p2=anchors[i+1],p3=anchors[Math.min(anchors.length-1,i+2)];
  const count=Math.max(2,Math.ceil(Math.hypot(p2[0]-p1[0],p2[1]-p1[1])/spacing));
  for(let j=0;j<count;j++){
   const t=j/count,t2=t*t,t3=t2*t;
   const point=[0,1].map(k=>.5*((2*p1[k])+(-p0[k]+p2[k])*t+
    (2*p0[k]-5*p1[k]+4*p2[k]-p3[k])*t2+(-p0[k]+3*p1[k]-3*p2[k]+p3[k])*t3));
   // Equal-height approach sections remain exactly flat. The smooth grade
   // between them cannot overshoot either endpoint or choose another deck.
   if(p1.length===3)point.push(p1[2]+(p2[2]-p1[2])*t2*(3-2*t));
   result.push(Object.freeze(point));
  }
 }
 result.push(Object.freeze([...anchors.at(-1)]));
 return Object.freeze(result);
}
function zAt(points,x){
 if(x<=points[0][0])return points[0][1];
 if(x>=points.at(-1)[0])return points.at(-1)[1];
 let lo=0,hi=points.length-1;
 while(hi-lo>1){const mid=(lo+hi)>>1;if(points[mid][0]>x)hi=mid;else lo=mid}
 const a=points[lo],b=points[hi];return a[1]+(b[1]-a[1])*(x-a[0])/(b[0]-a[0]);
}

const freeway101Trace=smoothPoints([
 [-1450,-1190,11.8],[-1100,-1180,11.8],[-850,-1090,11.8],[-600,-910,11.8],
 [-400,-750,11.8],[-230,-650,11.8],[0,-545,11.8],[250,-510,11.8],
 [501,-500,11.8],[950,-510,11.8],[1450,-450,11.8]
],45);
// Descend inside the existing model footprint and leave a level, unfenced
// landing before each world boundary. The interchange remains at deck height.
export const freeway101Ends=Object.freeze({
 west:Object.freeze({crest:-1000,foot:-1390,end:-1450}),
 east:Object.freeze({crest:1000,foot:1390,end:1450})
});
export function freeway101HeightAtX(x){
 const end=x<0?freeway101Ends.west:freeway101Ends.east;
 const t=clamp((x-end.foot)/(end.crest-end.foot),0,1);
 // Short eased ends and a steady middle grade keep long vehicles supported
 // through the transition, without a sharp crest or an abrupt toe.
 const grade=t<.12?t*t/.24:t>.88?.88-(1-t)*(1-t)/.24:t-.06;
 return 11.8*grade/.88;
}
const terminalStations=Object.values(freeway101Ends).flatMap(({crest,foot})=>
 Array.from({length:27},(_,i)=>foot+(crest-foot)*i/26));
const freeway101=Object.freeze([...freeway101Trace.map(p=>p[0]),...terminalStations]
 .sort((a,b)=>a-b).filter((x,i,xs)=>i===0||Math.abs(x-xs[i-1])>1e-6)
 .map(x=>Object.freeze([x,zAt(freeway101Trace,x),freeway101HeightAtX(x)])));
const lane101=(x,side)=>[x,zAt(freeway101,x)+side*24,11.8];
const lane405=(side,z,offset=18,h=freewayDeck.height)=>[
 ...westPoint([side==='east'?freewayDeck.east-offset:freewayDeck.west+offset,z]),h
];
const ramp=(id,name,side,anchors)=>Object.freeze({id,name,kind:'ramp',side405:side,halfWidth:15,points:smoothPoints(anchors,24)});
export const regionalRoads=Object.freeze([
 Object.freeze({id:'us101',name:'US 101 · Ventura Freeway',kind:'freeway',halfWidth:42,points:freeway101}),
 ramp('north-to-east','I-405 North to US 101 East','east',[
  lane405('east',-335),lane405('east',-400),lane405('east',-455,-28),
  [0,-435,9.8],[65,-450,11.8],lane101(210,1),lane101(330,1)
 ]),
 ramp('east-to-north','US 101 West to I-405 North','east',[
  lane101(350,-1),lane101(220,-1),[80,zAt(freeway101,80)-100,11.8],
  [-80,-730,8.1],lane405('east',-850,-24),lane405('east',-930),lane405('east',-1050)
 ]),
 ramp('north-to-west','I-405 South to US 101 West','west',[
  lane405('west',-1050),lane405('west',-940),lane405('west',-850,-24),
  [-440,-885,8.6],[-550,-960,11.8],lane101(-650,-1),lane101(-820,-1)
 ]),
 ramp('west-to-south','US 101 East to I-405 South','west',[
  lane101(-930,1),lane101(-780,1),[-620,-810,11.8],[-490,-725,8.3],
  [-350,-630,6.6],lane405('west',-510,-20),lane405('west',-420),lane405('west',-330)
 ])
]);

// Ramp approaches overlap the 405's outer lanes at its exact deck height.
// Open these same intervals in the visible parapets as well as support logic.
export const regional405Openings=Object.freeze(regionalRoads.filter(r=>r.kind==='ramp').map(road=>{
 const edge=road.side405==='east'?freewayDeck.east:freewayDeck.west;
 const near=road.points.filter(([x,z,h])=>h<=freewayDeck.height+1&&Math.abs(x-westPoint([edge,z])[0])<road.halfWidth+20);
 return Object.freeze({side:road.side405,from:Math.min(...near.map(p=>p[1]))-16,to:Math.max(...near.map(p=>p[1]))+16});
}));

const roadData=regionalRoads.map(road=>{
 let length=0;const segments=[];
 for(let i=1;i<road.points.length;i++){
  const a=road.points[i-1],b=road.points[i],dx=b[0]-a[0],dz=b[1]-a[1],size=Math.hypot(dx,dz);
  segments.push({a,b,dx,dz,size,d2:size*size,along:length});length+=size;
 }
 const xs=road.points.map(p=>p[0]),zs=road.points.map(p=>p[1]),w=road.halfWidth;
 return {road,segments,length,bounds:[Math.min(...xs)-w,Math.min(...zs)-w,Math.max(...xs)+w,Math.max(...zs)+w]};
});
function roadMatch(x,z,previous,vehicle=false,label=false){
 if(!Number.isFinite(x)||!Number.isFinite(z)||!Number.isFinite(previous))return null;
 let match=null,best=Infinity;
 for(const data of roadData){
  const [w,n,e,s]=data.bounds;
  if(x<w||x>e||z<n||z>s)continue;
  let nearest=null,nearestDistance=Infinity;
  for(const segment of data.segments){
   const {a,b,dx,dz,d2,size,along}=segment;
   const t=clamp(((x-a[0])*dx+(z-a[1])*dz)/d2,0,1);
   const px=a[0]+dx*t,pz=a[1]+dz*t,distance=Math.hypot(x-px,z-pz);
   if(distance<nearestDistance){nearestDistance=distance;nearest={height:a[2]+(b[2]-a[2])*t,station:along+size*t}}
  }
  if(nearestDistance>data.road.halfWidth-(label?0:vehicle?.9:.6))continue;
  const difference=Math.abs(nearest.height-previous);
  if(difference>(label?.8:vehicle?.56:.46))continue;
  if(!label&&data.road.kind==='freeway'){
   // Apply barriers to the closest segment, not any nearby segment's rounded
   // endpoint. Otherwise neighbouring samples could let cars cross a median.
   // The terminal landings meet ordinary ground and have no end walls or
   // median. Keep the elevated central median solid elsewhere on the road.
   if(nearest.height>.04&&nearest.station>70&&nearest.station<data.length-70&&nearestDistance<.8)continue;
  }
  const score=difference*100+nearestDistance;
  if(score<best){best=score;match={height:nearest.height,road:data.road}}
 }
 return match;
}
// Return undefined for a different elevation so an underpass can still select
// its own surface. Unsupported road edges then follow the normal world checks.
export function regionalRoadHeight(x,z,previous,vehicle=false){
 return roadMatch(x,z,previous,vehicle)?.height;
}
export function regionalRoadNameAt(x,z,height){
 return roadMatch(x,z,height,false,true)?.road.name??null;
}

export const riverPoints=smoothPoints([
 [-1600,-1450],[-1100,-1350],[-650,-1150],[-250,-950],[100,-850],
 [501,-810],[900,-780],[1250,-650],[1600,-530]
],55);
export const riverBankNorth=Object.freeze(riverPoints.map(([x,z])=>Object.freeze([x,z-riverHalfWidth])));
export const riverBankSouth=Object.freeze(riverPoints.map(([x,z])=>Object.freeze([x,z+riverHalfWidth])));
export const riverCenterZ=x=>zAt(riverPoints,x);
export function pointNearRiver(x,z){
 return x>=riverPoints[0][0]&&x<=riverPoints.at(-1)[0]&&Math.abs(z-zAt(riverPoints,x))<riverHalfWidth;
}
// The retaining fill must stop at the channel on both edges of the 405.
const riverCrossings=[];
for(let z=-1500;z<-500;z+=1){
 if([freewayDeck.west,(freewayDeck.west+freewayDeck.east)/2,freewayDeck.east].some(x=>pointNearRiver(...westPoint([x,z]))))riverCrossings.push(z);
}
export const riverUnder405=Object.freeze([Math.min(...riverCrossings)-3,Math.max(...riverCrossings)+3]);
