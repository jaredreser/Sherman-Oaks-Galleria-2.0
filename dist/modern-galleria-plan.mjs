// Rebuilt from the architectural first/second-floor plans in the Galleria
// leasing package, pages 4–5, with early-2000s names restored from photographs.
// The source plan has north to the right. Its drawing coordinates are retained
// in modern-footprints.mjs so positions can be compared directly with the plan.
import {tracedModernBuildings,sourceToModernGrid,modernRotundaFacade} from './modern-footprints.mjs';
import {modernPlazaOutline,sepulvedaPlazaEdges} from './modern-plaza-outline.mjs';
import {modernHeight,modernObstacle,modernPolygonContains,modernStairSurface} from './modern-circulation.mjs';
import {pfChangsCourt,modernNorthernCourt,modernCourtObstacle} from './modern-holiday-court-plan.mjs';
import {towerRecordsInterior} from './tower-records-plan.mjs';
// Imperial Bank's original tower and Warner Bros. suite survive the mall
// redevelopment. Do not replace them with the shifted traced bank mass.
export const modernBuildings=tracedModernBuildings.filter(b=>b.id!=='comerica')
 .map(b=>b.id==='tower-records'?{...b,interior:towerRecordsInterior}:b);
export const modernSourcePoint=sourceToModernGrid;
export const MODERN_SCALE=.31;
export const modernFloorHeights=[1.2,5.7,10.2];
export const modernInside=modernPolygonContains;
const P=modernSourcePoint,poly=points=>points.map(P),rect=([w,n,e,s])=>[[w,n],[e,n],[e,s],[w,s]];
// The retained tower has a ground-level south entrance. Pull the raised
// modern plaza back from its footprint and leave an open paved approach from
// Sepulveda. A broad eight-tread flight reconnects it to the modern court.
export const imperialStudioForecourt=rect([318,98,449,116]);
const retainedTowerPlazaOutline=modernPlazaOutline.flatMap(([x,z])=>{
 if(x===444.6&&z===66.575)return [
  [446.801,116],[390.5,116],[390.5,126.5],[373.5,126.5],
  [373.5,116],[318,116],[318,61.825]
 ];
 if(x===325.2&&(z===50.475||z===72.325))return [];
 return [[x,z]];
});
const bounds=points=>[Math.min(...points.map(p=>p[0])),Math.min(...points.map(p=>p[1])),Math.max(...points.map(p=>p[0])),Math.max(...points.map(p=>p[1]))];
const mix=(a,b,t)=>a.map((v,i)=>v+(b[i]-v)*t);
const circle=(p,r,n=72)=>Array.from({length:n},(_,i)=>[p[0]+Math.cos(i/n*2*Math.PI)*r/MODERN_SCALE,p[1]+Math.sin(i/n*2*Math.PI)*r/MODERN_SCALE]);
export const modernProperty=poly([[83,978],[73,952],[98,885],[113,851],[132,734],[132,608],[145,583],[282,583],[511,515],[511,472],[810,380],[837,382],[837,365],[1056,365],[1056,723],[982,724],[939,745],[880,785],[845,808],[883,808],[855,1007],[691,1014],[676,1008],[674,962],[655,961],[655,1012],[610,1012],[610,962],[593,961],[593,1015],[413,1015],[405,1001],[114,992]]);
export const modernSiteBounds=[-25,-78,466,530];
export const modernCourtyards=[
 {id:'office-court',name:'Office garden court',poly:poly([[624,553],[694,553],[694,611],[624,611]]),p:P([659,582])},
 {id:'north-office-court',name:'North office court',poly:poly([[805,479],[839,479],[839,587],[805,587]]),p:P([822,533])},
 {id:'sepulveda-court',name:'Sepulveda court',poly:circle(P([646,864]),8.7),p:P([646,864])}
].map(c=>({...c,bounds:bounds(c.poly)}));
export const modernPlaza={poly:modernProperty,bounds:bounds(modernProperty),height:1.2};
const center=P([344,713]),direction=[Math.SQRT1_2,Math.SQRT1_2],normal=[-direction[1],direction[0]];
const shift=(p,along,side)=>p.map((v,i)=>v+(along*direction[i]+side*normal[i])/MODERN_SCALE);
function stair(id,a,b,halfWidth,low,high,steps,extra={}){
 const dx=b[0]-a[0],dz=b[1]-a[1],l=Math.hypot(dx,dz),n=[-dz/l*halfWidth,dx/l*halfWidth];
 const outline=[[a[0]+n[0],a[1]+n[1]],[b[0]+n[0],b[1]+n[1]],[b[0]-n[0],b[1]-n[1]],[a[0]-n[0],a[1]-n[1]]];
 return {id,a,b,halfWidth,poly:outline,bounds:bounds(outline),low,high,steps,kind:'steps',wide:false,rails:false,thickness:.17,...extra};
}
export const modernStairs=[
 // These broad perimeter flights join the actual plaza slab to street ground.
 // Their feet clear the diagonal plaza edge and the corner flights stop
 // before the adjoining stair's side rail, so the whole entrance is usable.
 stair('ventura-plaza-steps',P([96,839]),P([134,839]),29,0,1.2,8,{wide:true,rails:true}),
 stair('corner-plaza-steps',P([64,943.333333333]),P([102,943.333333333]),24,0,1.2,8,{wide:true,rails:true,bow:3.9}),
 stair('sepulveda-plaza-steps',P([143.391304348,1021]),P([143.391304348,985.333333333]),21.75,0,1.2,8,{wide:true,rails:true}),
 stair('sepulveda-court-steps',P([632,1018]),P([632,971]),10.5,0,1.2,8,{wide:true,rails:true}),
 stair('north-parking-steps',P([1080,716]),P([1039,709]),11,0,1.2,8,{wide:true,rails:true}),
 stair('imperial-studio-steps',[382,109],[382,129],8.5,0,1.2,8,{wide:true,rails:true}),
 // The two pairs live in the circular court, not along the promenade. Their
 // offset tracks leave distinct landings on both sides at every storey.
 ...[-3.05,-1.80].map((side,i)=>stair('rotunda-escalator-1-'+i,shift(center,8.8,side),shift(center,-8.8,side),1.65,1.2,5.7,30,{kind:'escalator',rails:true})),
 ...[1.80,3.05].map((side,i)=>stair('rotunda-escalator-2-'+i,shift(center,-8.8,side),shift(center,8.8,side),1.65,5.7,10.2,30,{kind:'escalator',rails:true}))
];
export const modernStairHeight=modernStairSurface;
const outer=circle(center,12),baseHole=circle(center,7.2);
// Add only the incoming flight's last half to its destination-level opening.
// A single radial outline joins the holes cleanly, without overlapping holes
// that triangulate differently in the renderer and the movement model.
function stairOpening(height){
 const cuts=modernStairs.filter(s=>s.kind==='escalator'&&s.high===height).map(s=>{
  const a=mix(s.a,s.b,.5),b=mix(s.a,s.b,1-1/s.steps),dx=s.b[0]-s.a[0],dz=s.b[1]-s.a[1],l=Math.hypot(dx,dz),w=s.halfWidth+.35,n=[-dz/l*w,dx/l*w];
  return [[a[0]+n[0],a[1]+n[1]],[b[0]+n[0],b[1]+n[1]],[b[0]-n[0],b[1]-n[1]],[a[0]-n[0],a[1]-n[1]]];
 });
 if(!cuts.length)return baseHole;
 const tau=Math.PI*2,angles=Array.from({length:96},(_,i)=>i/96*tau);
 for(const cut of cuts)for(const p of cut){const a=(Math.atan2(p[1]-center[1],p[0]-center[0])+tau)%tau;angles.push(a,a+1e-5,a-1e-5)}
 angles.sort((a,b)=>a-b);
 return angles.map(a=>{
  const d=[Math.cos(a),Math.sin(a)];let radius=7.2/MODERN_SCALE;
  for(const cut of cuts)for(let i=0;i<cut.length;i++){
   const p=cut[i],q=cut[(i+1)%cut.length],v=[q[0]-p[0],q[1]-p[1]],r=[p[0]-center[0],p[1]-center[1]],den=d[0]*v[1]-d[1]*v[0];
   if(Math.abs(den)<1e-8)continue;
   const t=(r[0]*v[1]-r[1]*v[0])/den,u=(r[0]*d[1]-r[1]*d[0])/den;
   if(t>radius&&u>=0&&u<=1)radius=t;
  }
  return [center[0]+d[0]*radius,center[1]+d[1]*radius];
 });
}
export const modernSurfaces=[
 {id:'modern-plaza',level:0,height:1.2,poly:retainedTowerPlazaOutline,holes:[baseHole],thickness:1.2,material:'paving'},
 {id:'imperial-studio-forecourt',level:0,height:0,poly:imperialStudioForecourt,holes:[],thickness:.08,material:'stone'},
 {id:'tower-records-floor',level:0,height:1.2,poly:towerRecordsInterior.poly,holes:[],thickness:.14,material:'record-shop'},
 {id:'rotunda-lower-court',level:-1,height:-5.15,poly:baseHole,holes:[],thickness:.2,material:'paving'},
 ...[5.7,10.2].map((height,i)=>({id:'rotunda-gallery-'+(i+1),level:i+1,height,poly:outer,holes:[stairOpening(height)],thickness:.20,material:'paving'}))
].map(s=>({...s,bounds:bounds(s.poly)}));
export const modernDecks=modernSurfaces.filter(s=>s.level>0).map(s=>({...s,hole:s.holes[0]}));
function nearStairMouth(p,y){
 return modernStairs.some(s=>s.kind==='escalator'&&(s.low===y||s.high===y)&&modernInside(...p,stair('mouth',s.a,s.b,s.halfWidth+.8,s.low,s.high,s.steps).poly));
}
export const modernRails=[];
// The raised plaza's new garage opening has matching visible and collision
// guards. The lower street-level ramp has its own shared retaining walls.
for(const [a,b] of sepulvedaPlazaEdges)modernRails.push({a,b,y:1.2});
for(const [a,b] of [
 [[446.801,116],[390.5,116]],[[373.5,116],[318,116]],[[318,116],[318,61.825]]
])modernRails.push({a,b,y:1.2});
for(const surface of modernSurfaces.filter(s=>s.level>=0)){
 for(const hole of surface.holes)for(let i=0;i<hole.length;i++){
  const a=hole[i],b=hole[(i+1)%hole.length];if(nearStairMouth(mix(a,b,.5),surface.height))continue;
  modernRails.push({a,b,y:surface.height});
 }
 if(surface.level>0)for(let i=0;i<outer.length;i++){
  const a=outer[i],b=outer[(i+1)%outer.length];
  // The public diagonal entrance has no enclosing upper shop wall.
  const middle=mix(a,b,.5),angle=Math.atan2(middle[1]-center[1],middle[0]-center[0]);
  if(angle>.18&&angle<1.5)modernRails.push({a,b,y:surface.height});
 }
}
const liftCenter=shift(center,0,-6.0);
export const modernLift={bounds:[liftCenter[0]-3.8,liftCenter[1]-3.8,liftCenter[0]+3.8,liftCenter[1]+3.8],base:-5.15,height:20.4};
export const modernRotunda={p:center,outerRadius:12,innerRadius:7.2,heights:modernFloorHeights,roofHeight:17.6,roofRadius:12.6,wallSegments:[],lift:modernLift};
export const modernCanopies=[{id:'promenade-canopy',poly:poly([[259,834],[616,834],[616,884],[259,884]]),...(()=>{const b=bounds(poly([[259,834],[616,834],[616,884],[259,884]]));return {west:b[0],north:b[1],east:b[2],south:b[3]}})(),roofWest:16.1,roofEast:14.5}];
// The lower glass roof at the street entrance is separate from the taller
// promenade roof. The renderer and flying-car collision share this surface.
const entranceNear=poly([[182,846],[202,921]]),entranceFar=poly([[267,832],[270,894]]);
export const modernEntranceCanopy={id:'corner-entrance-canopy',near:entranceNear,far:entranceFar,
 poly:[entranceNear[0],entranceNear[1],entranceFar[1],entranceFar[0]],bayCount:6,beamDepth:.46};
export const modernEntranceCanopyPoint=(u,v)=>mix(mix(entranceNear[0],entranceNear[1],v),mix(entranceFar[0],entranceFar[1],v),u);
export const modernEntranceCanopyLevel=(u,v)=>12.2+1.9*u-2.15*v;
const entranceRoofTriangles=Array.from({length:modernEntranceCanopy.bayCount},(_,i)=>{
 const a=i/modernEntranceCanopy.bayCount,b=(i+1)/modernEntranceCanopy.bayCount;
 const corners=[[a,0],[a,1],[b,1],[b,0]].map(([u,v])=>({p:modernEntranceCanopyPoint(u,v),y:modernEntranceCanopyLevel(u,v)}));
 return [[corners[0],corners[1],corners[2]],[corners[0],corners[2],corners[3]]];
}).flat();
export function modernEntranceCanopyHeight(x,z){
 for(const [a,b,c] of entranceRoofTriangles){
  const bx=b.p[0]-a.p[0],bz=b.p[1]-a.p[1],cx=c.p[0]-a.p[0],cz=c.p[1]-a.p[1];
  const dx=x-a.p[0],dz=z-a.p[1],det=bx*cz-bz*cx;
  const u=(dx*cz-dz*cx)/det,v=(bx*dz-bz*dx)/det;
  if(u>=-1e-8&&v>=-1e-8&&u+v<=1+1e-8)return a.y+u*(b.y-a.y)+v*(c.y-a.y);
 }
}
// Street-facing roof projections use the same vertices in the renderer and
// flight collision. Their narrow overhangs sit outside the building polygons.
const entranceOffset=(p,n,m)=>[p[0]+n[0]*m/MODERN_SCALE,p[1]+n[1]*m/MODERN_SCALE];
function entranceNormal(a,b,center){
 const dx=b[0]-a[0],dz=b[1]-a[1],length=Math.hypot(dx,dz);
 const direction=(a[0]-center[0])*(-dz)+(a[1]-center[1])*dx>0?1:-1;
 return [-dz/length*direction,dx/length*direction];
}
const pavilion=modernBuildings.find(b=>b.id==='tower-records'),pavilionCenter=P([320,936]);
const pavilionStreet=pavilion.poly.slice(9,21),pavilionNormals=pavilionStreet.slice(1).map((b,i)=>entranceNormal(pavilionStreet[i],b,pavilionCenter));
const pavilionRoofPath=distance=>pavilionStreet.map((p,i)=>{
 const a=pavilionNormals[Math.max(0,i-1)],b=pavilionNormals[Math.min(pavilionNormals.length-1,i)];
 const divisor=(1+a[0]*b[0]+a[1]*b[1])*MODERN_SCALE;
 return [p[0]+(a[0]+b[0])*distance/divisor,p[1]+(a[1]+b[1])*distance/divisor];
});
const pavilionRoofInner=pavilionRoofPath(-.14),pavilionRoofOuter=pavilionRoofPath(1.05);
export const modernPavilionRoof={inner:pavilionRoofInner,outer:pavilionRoofOuter,
 poly:[...pavilionRoofInner,...pavilionRoofOuter.slice().reverse()],height:pavilion.height+.60,copingHeight:.085};
const entranceWing=modernBuildings.find(b=>b.id==='cheesecake'),entranceWingCenter=P([186,788]);
export const modernEntranceFacades=[4,5,6,7].map(edge=>{
 const a=entranceWing.poly[edge],b=entranceWing.poly[(edge+1)%entranceWing.poly.length],n=entranceNormal(a,b,entranceWingCenter);
 const l=entranceOffset(a,n,.13),r=entranceOffset(b,n,.13),span=Math.hypot(r[0]-l[0],r[1]-l[1])*MODERN_SCALE;
 const count=Math.max(1,Math.round(span/3.6));
 const bays=Array.from({length:count},(_,i)=>{
  const left=mix(a,b,i/count),right=mix(a,b,(i+1)/count),eyebrowLeft=mix(left,right,.035),eyebrowRight=mix(left,right,.965);
  return {left,right,blade:[entranceOffset(left,n,.08),entranceOffset(left,n,.54)],eyebrowLeft,eyebrowRight,
   eyebrow:[entranceOffset(eyebrowLeft,n,.12),entranceOffset(eyebrowRight,n,.12),entranceOffset(eyebrowRight,n,1.08),entranceOffset(eyebrowLeft,n,1.08)]};
 });
 const pierCount=Math.max(1,Math.ceil(Math.hypot(b[0]-a[0],b[1]-a[1])*MODERN_SCALE/7.2));
 return {edge,a,b,n,span,bays,piers:Array.from({length:pierCount+1},(_,i)=>mix(a,b,i/pierCount))};
});
export const modernEntranceMonogram={origin:P([163,848]),normal:[1,0],offset:.34,base:16.1,strokes:[
 [[.63,1.12],[.28,1.58],[-.79,1.46],[-.70,.38]],
 [[-.70,.38],[-.64,-.26],[.20,-.38],[.53,.14]],
 [[.53,.14],[.84,.59],[.67,1.14],[.28,1.43]],
 [[.28,1.43],[.71,1.53],[.69,1.83],[.98,1.67]],
 [[-.07,-.24],[-.82,-.46],[-.63,-.87],[.08,-.86]],
 [[.08,-.86],[1.30,-.87],[.66,-1.84],[-.08,-1.94]],
 [[-.08,-1.94],[-.84,-2.08],[-.94,-1.79],[-.96,-1.63]]
]};
function entrancePanelFootprint(a,b,depth){
 const dx=b[0]-a[0],dz=b[1]-a[1],length=Math.hypot(dx,dz),n=[-dz/length,dx/length];
 return [entranceOffset(a,n,-depth/2),entranceOffset(b,n,-depth/2),entranceOffset(b,n,depth/2),entranceOffset(a,n,depth/2)];
}
export const modernEntranceOverhangs=[
 {kind:'pavilion-roof',poly:modernPavilionRoof.poly,height:modernPavilionRoof.height+modernPavilionRoof.copingHeight/2},
 {kind:'monogram',poly:rect([modernEntranceMonogram.origin[0]+(.34-.042)/MODERN_SCALE,
  modernEntranceMonogram.origin[1]-.96/MODERN_SCALE,modernEntranceMonogram.origin[0]+(.34+.042)/MODERN_SCALE,
  modernEntranceMonogram.origin[1]+1.30/MODERN_SCALE]),height:16.1+1.83+.042},
 ...modernEntranceFacades.flatMap(({a,b,n,bays,piers})=>[
  {kind:'parapet',poly:entrancePanelFootprint(entranceOffset(a,n,.13),entranceOffset(b,n,.13),.19),height:entranceWing.height+.64},
  ...piers.map(([x,z])=>({kind:'facade-pier',poly:rect([x-.24/MODERN_SCALE,z-.24/MODERN_SCALE,x+.24/MODERN_SCALE,z+.24/MODERN_SCALE]),height:entranceWing.height-2.6})),
  ...bays.flatMap(bay=>[
   {kind:'eyebrow',poly:bay.eyebrow,height:13.94+.055/2},
   {kind:'window-blade',poly:entrancePanelFootprint(...bay.blade,.26),height:10.02+7.84/2}
  ])
 ])
].map(projection=>({...projection,bounds:bounds(projection.poly)}));
const projectionEdgeMargin=.04/MODERN_SCALE;
const entranceProjectionBounds=bounds(modernEntranceOverhangs.flatMap(projection=>projection.poly));
function onEntranceProjection(x,z,{poly,bounds:[w,n,e,s]}){
 if(x<w-projectionEdgeMargin||x>e+projectionEdgeMargin||z<n-projectionEdgeMargin||z>s+projectionEdgeMargin)return false;
 if(modernInside(x,z,poly))return true;
 // Include the slim coping and strut widths along the canonical edge.
 return poly.some((a,i)=>{
  const b=poly[(i+1)%poly.length],dx=b[0]-a[0],dz=b[1]-a[1],length2=dx*dx+dz*dz;
  const t=length2?Math.max(0,Math.min(1,((x-a[0])*dx+(z-a[1])*dz)/length2)):0;
  return Math.hypot(x-a[0]-t*dx,z-a[1]-t*dz)<=projectionEdgeMargin;
 });
}
export function modernEntranceOverhangHeight(x,z){
 const [w,n,e,s]=entranceProjectionBounds;
 if(x<w-projectionEdgeMargin||x>e+projectionEdgeMargin||z<n-projectionEdgeMargin||z>s+projectionEdgeMargin)return undefined;
 let top;
 for(const projection of modernEntranceOverhangs)if(onEntranceProjection(x,z,projection))top=Math.max(top??-Infinity,projection.height);
 return top;
}
export const modernFountain={p:P([130,937]),radius:3.75,base:1.2,height:.55};
const palm=(u,v,height=8.8)=>({p:P([u,v]),base:1.2,height});
export const modernPalms=[
 palm(268,846,7.5),palm(358,872,7.8),palm(455,846,7.5),palm(546,872,8.0),
 palm(186,992,13.5),palm(276,1003,15.3),palm(387,1006,14.7),{...palm(512,1008,9.5),p:[445.2,258]},
 palm(137,749,14.2),palm(137,703,15.6),palm(137,660,14.9),
 palm(612,930,7.4),palm(680,928,7.8),palm(905,746,8.5),palm(994,719,8.3)
];
export const modernPlanters=[
 ...[[136,749],[136,703],[136,660],[186,992],[276,1003],[387,1006]].map(p=>({p:P(p),base:1.2,radius:.94,height:1.55,hedge:true})),
 ...[[111,899],[108,968],[158,980]].map(p=>({p:P(p),base:1.2,radius:.23,height:4.65,lamp:true})),
 {p:P([623,906]),radius:.75,base:1.2,height:.62},{p:P([672,908]),radius:.75,base:1.2,height:.62}];
export const modernTables=[
 ...[[167,861],[197,867],[226,870]].map(p=>({p:P(p),base:1.2,umbrella:true})),
 ...[[600,816],[635,795],[675,795]].map(p=>({p:P(p),base:1.2,umbrella:false}))
];
export const modernBenches=[{p:P([615,926]),base:1.2,yaw:0},{p:P([680,926]),base:1.2,yaw:0}];
const sign=(id,name,a,b,y,h,style)=>({id,name,a:P(a),b:P(b),y,h,style});
const pathLength=path=>path.slice(1).reduce((sum,p,i)=>sum+Math.hypot(p[0]-path[i][0],p[1]-path[i][1])*MODERN_SCALE,0);
function facadeSpan(path,start,end){
 const result=[];let distance=0;
 for(let i=1;i<path.length;i++){
  const a=path[i-1],b=path[i],length=Math.hypot(b[0]-a[0],b[1]-a[1])*MODERN_SCALE;
  const from=Math.max(start,distance),to=Math.min(end,distance+length);
  if(to>from){
   if(!result.length)result.push(mix(a,b,(from-distance)/length));
   result.push(mix(a,b,(to-distance)/length));
  }
  distance+=length;
 }
 return result;
}
const curvedSign=(id,name,path,y,h,style)=>({id,name,path,a:path[0],b:path.at(-1),y,h,style});
const towerTip=poly([[193.87,918.13],[183.42,927.30],[183.42,945.90],[185.58,948.23],[203.13,961.35]]);
const towerTipCenter=pathLength(towerTip.slice(0,2))+pathLength(towerTip.slice(1,3))/2;
const rotundaWallLength=pathLength(modernRotundaFacade);
const rotundaSign=(id,name,fraction,width,y,h,style)=>curvedSign(id,name,
 facadeSpan(modernRotundaFacade,rotundaWallLength*fraction-width/2,rotundaWallLength*fraction+width/2),y,h,style);
export const modernShopSigns=[
 // The centered corner sign wraps onto the two neighboring facade panels.
 // Its middle is 18 feet from the old angled-flank sign, at the curved tip.
 curvedSign('tower-records','TOWER RECORDS',facadeSpan(towerTip,towerTipCenter-2.40,towerTipCenter+2.40),7.9,1.20,'tower'),
 sign('tower-records-promenade','TOWER RECORDS',[373,883],[307,883],4.3,.85,'tower'),
 sign('cheesecake-factory','The Cheesecake Factory',[209,833],[270,766],4.25,.8,'red'),
 sign('cheesecake-ventura','The Cheesecake Factory',[147.35,774],[147.35,832],5.40,.60,'red'),
 sign('galleria','galleria',[147.35,747],[147.35,843],16.08,2.08,'brand'),
 sign('sherman-oaks','SHERMAN OAKS',[147.35,753],[147.35,837],17.58,.60,'raised'),
 // Facing into the real circular court: DSW south, cinema in the middle,
 // fitness north. The Ventura elevation keeps only Cheesecake and Galleria.
 rotundaSign('dsw','DSW SHOE WAREHOUSE',.18,7.1,9.90,.76,'white'),
 rotundaSign('arclight','ArcLight CINEMAS',.50,8.0,12.9,.95,'arclight'),
 rotundaSign('fitness','24 HOUR FITNESS',.82,7.1,13.50,1.0,'red'),
 sign('el-torito','EL TORITO',[330,834],[392,834],4.3,.87,'white'),
 sign('starbucks','STARBUCKS COFFEE',[710,760.18],[733,760.18],4.1,.73,'green'),
 sign('ben-jerrys','BEN & JERRY’S',[408,833],[430,833],4.15,.7,'white'),
 sign('robeks','ROBEKS',[825,736.10],[836,731.70],4.1,.75,'gold'),
 sign('burke-williams','BURKE WILLIAMS',[461,834],[521,834],8.6,.88,'white')
];
// These destinations remain in Directory. The unsupported floating boards
// formerly placed over the plaza and promenade have been removed.
export const modernWayfinding=[];
const stop=(id,name,p,target,extra={})=>({id,name,p,target,level:0,height:1.2,finish:'modern',outdoor:true,modern:true,...extra});
const rotundaStop=(id,name,signId,height,extra={})=>{
 const board=modernShopSigns.find(s=>s.id===signId),path=board.path;
 const middle=facadeSpan(path,pathLength(path)/2,pathLength(path)/2+.001)[0];
 const angle=Math.atan2(middle[1]-center[1],middle[0]-center[0]);
 const viewAngle=angle+(angle<0?.62:-.62);
 const p=[center[0]+Math.cos(viewAngle)*10.2/MODERN_SCALE,center[1]+Math.sin(viewAngle)*10.2/MODERN_SCALE];
 const distance=Math.hypot(p[0]-middle[0],p[1]-middle[1])*MODERN_SCALE;
 return stop(id,name,p,middle,{height,level:height>9?2:height>5?1:0,pitch:Math.atan2(board.y-height-1.64,distance),...extra});
};
const promenadeSignStop=(id,name,signId,extra={})=>{
 const board=modernShopSigns.find(s=>s.id===signId),a=board.a,b=board.b,distance=5;
 const dx=b[0]-a[0],dz=b[1]-a[1],length=Math.hypot(dx,dz),target=mix(a,b,.5);
 // A real walking position five metres outside the facade keeps the direct
 // store link out of its glass and points at the installed sign's height.
 const p=[target[0]-dz/length*distance/MODERN_SCALE,target[1]+dx/length*distance/MODERN_SCALE];
 return stop(id,name,p,target,{pitch:Math.atan2(board.y-1.2-1.64,distance),...extra});
};
export const modernPlaces=[
 stop('modern-corner','2000s · Fountain plaza',P([61,961]),P([211,890]),{height:0,pitch:.247,fov:60}),
 stop('modern-promenade','Glass-covered promenade',P([282,859]),P([574,859]),{pitch:.08,fov:73}),
 stop('modern-rotunda','Circular retail court',shift(center,9.9,0),center,{pitch:.20,fov:76}),
 stop('modern-cheesecake','The Cheesecake Factory',P([235,869]),P([235,808]),{pitch:.10}),
 stop('modern-tower-records','Tower Records · Curved corner',P([162,924]),P([183.42,936.60]),{pitch:.65,fov:70}),
 towerRecordsInterior.bookmark,
 pfChangsCourt.visitorStop,
 modernNorthernCourt,
 promenadeSignStop('modern-starbucks','Starbucks','starbucks'),
 stop('modern-ben-jerrys','Ben & Jerry’s',P([421,860]),P([421,834]),{pitch:.05}),
 stop('modern-robeks','Robeks',P([835,752]),P([827,728]),{pitch:.05}),
 stop('modern-garden-court','Sepulveda court',P([643,919]),P([646,864]),{pitch:.08,fov:72}),
 stop('modern-north-court','Office courts · North approach',P([990,710]),P([955,674]),{pitch:.15,fov:70}),
 rotundaStop('modern-fitness','24 Hour Fitness · North rotunda','fitness',1.2),
 promenadeSignStop('modern-burke-williams','Burke Williams · Promenade view','burke-williams',{fov:75}),
 rotundaStop('modern-dsw','DSW · South rotunda','dsw',5.7),
 // Retain the existing bookmark while showing the requested cinema identity.
 rotundaStop('modern-pacific-16','ArcLight Cinemas','arclight',10.2,{fov:70}),
 stop('modern-upper-gallery','Cinema rotunda overlook',shift(center,10.2,0),center,{height:10.2,level:2,pitch:-.43,fov:74}),
 stop('modern-lower-parking','Underground parking · West entrance',[43,427],[61,382],{height:0,pitch:-.12}),
 stop('modern-north-parking','North parking connection',P([1089,718]),P([1050,712]),{height:0,pitch:.04})
];
export const modernLayout={scale:MODERN_SCALE,bounds:modernSiteBounds,buildings:modernBuildings,surfaces:modernSurfaces,stairs:modernStairs,rails:modernRails,fountain:modernFountain,palms:modernPalms,planters:modernPlanters,tables:modernTables,benches:modernBenches,lift:modernLift};
export const modernSiteObstacle=(x,z,y=0,margin=0)=>modernObstacle(modernLayout,x,z,y,margin)||modernCourtObstacle(x,z,y,margin,0);
export const modernSiteHeight=(x,z,previous=0)=>modernCourtObstacle(x,z,previous,.10)?null:modernHeight(modernLayout,x,z,previous);
