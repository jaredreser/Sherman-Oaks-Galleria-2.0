import {castleArcadeBounds,castleArcadeBlocked,castleArcadeStops} from './castle-arcade-plan.mjs';
import {castleParkPropSpecs} from './castle-park-prop-specs.mjs';

// A compressed interpretation of the real parcel between the river and 101.
// Plan coordinates use 0.31 metres per unit. All vertical sizes are metres.
// The diagonal southwest edge stays north of the existing interchange ramp.
const M=.31,freeze=value=>Object.freeze(value);
const rectangle=([w,n,e,s])=>[[w,n],[e,n],[e,s],[w,s]];
const within=(x,z,[w,n,e,s])=>x>=w&&x<=e&&z>=n&&z<=s;
function polygon(x,z,points){
 let hit=false;
 for(let i=0,j=points.length-1;i<points.length;j=i++){
  const a=points[i],b=points[j];
  if((a[1]>z)!==(b[1]>z)&&x<(b[0]-a[0])*(z-a[1])/(b[1]-a[1])+a[0])hit=!hit;
 }
 return hit;
}
const grounds=freeze([[70,-778],[340,-778],[340,-562],[219,-562],[70,-665]].map(freeze));
const lot=freeze([343,-761,463,-571]);
export const castlePark=freeze({
 id:'castle-park',name:'Sherman Oaks Castle Park',bounds:freeze([70,-778,463,-562]),
 grounds,lot,lotOutline:freeze(rectangle(lot).map(freeze)),castle:castleArcadeBounds,
 entrance:freeze([325,-690]),gardenEntrance:freeze([238,-690]),driveway:freeze([463,-640]),
 entranceWidth:4.2,gardenEntranceWidth:3.0,wallHeight:5.2,roofTop:5.35,parapetTop:6.25,
 wallThickness:.40,floor:.025,sign:freeze({p:freeze([447,-600]),height:8.7,radius:.52}),
 parkingSign:freeze({p:freeze([453,-628]),centerHeight:1.4,height:1.91,halfWidth:1.3,halfDepth:.04,postRadius:.045,postOffset:1.02}),
 palms:freeze([[70,-750],[70,-720],[340,-757],[340,-617],[219,-562]].map((p,i)=>freeze({p:freeze(p),radius:.205,trunkHeight:5.6+(i%3)*.55,height:6.15+(i%3)*.55,crownRadius:2.85}))),
 gate:freeze({x:340,north:-706,south:-674}),
 pond:freeze([221,-762,233,-619]),pool:freeze([208,-634,233,-609]),
 bridges:freeze([[217,-695,238,-685],[204,-631,238,-621]].map(freeze)),
 turrets:freeze([
  {p:freeze([325,-732]),radius:2.35,height:7.1},
  {p:freeze([325,-648]),radius:2.35,height:7.1},
  {p:freeze([238,-732]),radius:1.8,height:6.4},
  {p:freeze([238,-648]),radius:1.8,height:6.4}
 ].map(freeze)),
 bollards:freeze([-705,-699,-693,-687,-681,-675].map(z=>freeze({p:freeze([338.5,z]),radius:.18,height:.90}))),
 parkingRows:freeze([{z:-742,from:358,to:446},{z:-590,from:358,to:430}].map(freeze))
});
export const castleParkPaths=freeze([
 {id:'arrival',points:[[463,-640],[390,-640],[390,-690],[325,-690]],width:3.6},
 {id:'castle-garden',points:[[238,-690],[83,-690]],width:2.4},
 {id:'north-garden',points:[[338,-690],[335.5,-690],[335.5,-772],[82,-772],[82,-667]],width:1.5},
 {id:'south-garden',points:[[338,-690],[335.5,-690],[335.5,-568],[220,-568],[84,-667]],width:1.5},
 {id:'course-loop',points:[[124,-769],[124,-645],[171,-640],[214,-640],[214,-769]],width:1.5},
 {id:'garden-bridge',points:[[200,-626],[238,-626],[330,-626]],width:1.8}
].map(path=>freeze({...path,points:freeze(path.points.map(freeze))})));
export const castleParkProps=freeze([
 {type:'windmill',p:[104,-757],yaw:0,scale:1},
 {type:'lighthouse',p:[145,-758],yaw:0,scale:1},
 {type:'dragon-castle',p:[194,-756],yaw:0,scale:1},
 {type:'red-barn',p:[197,-714],yaw:0,scale:1},
 {type:'candy-house',p:[148,-714],yaw:0,scale:1},
 {type:'haunted-house',p:[104,-713],yaw:0,scale:1}
].map(prop=>freeze({...prop,p:freeze(prop.p)})));
const holeDefinitions=[
 [104,-750,26,34],[145,-750,26,34],[194,-750,32,34],
 [197,-708,28,28],[148,-708,30,28],[104,-708,28,28],
 [103,-679,24,18],[147,-668,27,26],[195,-665,28,28],
 [103,-660,24,18],[147,-633,27,22],[190,-622,25,24],
 [251,-756,20,21],[281,-756,20,21],[311,-756,20,21],
 [248,-602,24,33],[283,-602,24,33],[317,-602,22,33]
];
export const castleParkHoles=freeze(holeDefinitions.map(([x,z,w,d],i)=>{
 const c=2,poly=[[x-w/2+c,z-d/2],[x+w/2-c,z-d/2],[x+w/2,z-d/2+c],
  [x+w/2,z+d/2-c],[x+w/2-c,z+d/2],[x-w/2+c,z+d/2],[x-w/2,z+d/2-c],[x-w/2,z-d/2+c]];
 return freeze({id:i+1,course:Math.floor(i/6),p:freeze([x,z]),poly:freeze(poly.map(freeze)),
  tee:freeze([x,z+d*.33]),cup:freeze([x,z-d*.33]),prop:i<6?castleParkProps[i]:null});
}));
export const castleParkFences=freeze([
 [[70,-778],[340,-778]],[[340,-778],[340,-706]],[[340,-674],[340,-562]],
 [[340,-562],[219,-562]],[[219,-562],[70,-665]],[[70,-665],[70,-778]]
].map(edge=>freeze(edge.map(freeze))));
export const castleParkStop=freeze({id:'castle-park',name:'Sherman Oaks Castle Park',
 directoryName:'Castle Park · Mini golf & retro arcade',level:0,height:0,
 p:freeze([374,-690]),target:castlePark.entrance,pitch:.08,fov:72,outdoor:true,regional:true});
export const castleParkStops=freeze([castleParkStop,
 {id:'castle-golf',name:'Castle Park · Miniature golf',level:0,height:0,p:[213,-690],target:[147,-737],pitch:.04,fov:75,outdoor:true,regional:true},
 ...castleArcadeStops
]);

export function insideCastlePark(x,z,height=0){
 return Math.abs(height)<.65&&(within(x,z,lot)||polygon(x,z,grounds)||within(x,z,[325,-706,343,-674]));
}
function nearEdge(x,z,[a,b],margin){
 const dx=b[0]-a[0],dz=b[1]-a[1],t=Math.max(0,Math.min(1,((x-a[0])*dx+(z-a[1])*dz)/(dx*dx+dz*dz)));
 return Math.hypot(x-a[0]-t*dx,z-a[1]-t*dz)*M<margin;
}
function turretAt(x,z){return castlePark.turrets.find(t=>Math.hypot(x-t.p[0],z-t.p[1])*M<t.radius)}
function propLocal(x,z,prop){
 const dx=(x-prop.p[0])*M/prop.scale,dz=(z-prop.p[1])*M/prop.scale,c=Math.cos(prop.yaw),s=Math.sin(prop.yaw);
 return [c*dx-s*dz,s*dx+c*dz];
}
function propAt(x,z,air=false){
 return castleParkProps.find(prop=>{
  const spec=castleParkPropSpecs[prop.type],b=air?(spec.airBounds||spec.bounds):spec.bounds;
  const [u,v]=propLocal(x,z,prop),margin=air?.04:.18;
  return within(u,v,[b[0]-margin,b[1]-margin,b[2]+margin,b[3]+margin]);
 });
}
function waterAt(x,z){
 return (within(x,z,castlePark.pond)||within(x,z,castlePark.pool))&&!castlePark.bridges.some(b=>within(x,z,b));
}
function fixtureAt(x,z){
 const sign=castlePark.parkingSign,dx=Math.abs(x-sign.p[0])*M,dz=Math.abs(z-sign.p[1])*M;
 return castlePark.bollards.some(b=>Math.hypot(x-b.p[0],z-b.p[1])*M<b.radius+.16)||
  Math.hypot(x-castlePark.sign.p[0],z-castlePark.sign.p[1])*M<castlePark.sign.radius+.16||
  dx<sign.halfDepth+.16&&dz<sign.halfWidth+.16||
  castlePark.palms.some(p=>Math.hypot(x-p.p[0],z-p.p[1])*M<p.radius+.16);
}
function castleWall(x,z){
 const [w,n,e,s]=castlePark.castle,edge=(castlePark.wallThickness/2+.16)/M;
 if(turretAt(x,z))return true;
 if(x<w-edge||x>e+edge||z<n-edge||z>s+edge)return false;
 if(Math.abs(z-n)<edge||Math.abs(z-s)<edge)return true;
 if(Math.abs(x-w)<edge&&Math.abs(z-castlePark.gardenEntrance[1])*M>castlePark.gardenEntranceWidth/2-.16)return true;
 if(Math.abs(x-e)<edge&&Math.abs(z-castlePark.entrance[1])*M>castlePark.entranceWidth/2-.16)return true;
 return false;
}
export function castleParkHeight(x,z,previous){
 if(!within(x,z,[63,-784,464,-557]))return undefined;
 if(castleWall(x,z)||castleArcadeBlocked(x,z)||propAt(x,z)||waterAt(x,z)||fixtureAt(x,z)||
  castleParkFences.some(edge=>nearEdge(x,z,edge,.24)))return null;
 if(!insideCastlePark(x,z))return undefined;
 if(Math.abs(previous)>.34)return null;
 return x>=463?-.11:0;
}
export function castleParkVehicleBlocked(x,z){
 if(!within(x,z,[63,-784,464,-557]))return false;
 return within(x,z,castlePark.castle)||!!turretAt(x,z)||!!propAt(x,z)||waterAt(x,z)||fixtureAt(x,z)||
  castleParkFences.some(edge=>nearEdge(x,z,edge,.13));
}
export function castleParkSolidHeight(x,z){
 // Palms on the boundary overhang the garden fence.
 if(!within(x,z,[60,-784,464,-552]))return undefined;
 let h=0;
 if(within(x,z,castlePark.castle)){
  const [w,n,e,s]=castlePark.castle;
  h=Math.min(x-w,e-x,z-n,s-z)*M<.42?castlePark.parapetTop:castlePark.roofTop;
 }
 const turret=turretAt(x,z);if(turret)h=Math.max(h,turret.height);
 const prop=propAt(x,z,true);if(prop)h=Math.max(h,castleParkPropSpecs[prop.type].height*prop.scale);
 if(Math.hypot(x-castlePark.sign.p[0],z-castlePark.sign.p[1])*M<2.35)h=Math.max(h,castlePark.sign.height);
 const parkingSign=castlePark.parkingSign;
 if(Math.abs(x-parkingSign.p[0])*M<parkingSign.halfDepth+.04&&Math.abs(z-parkingSign.p[1])*M<parkingSign.halfWidth+.04)h=Math.max(h,parkingSign.height);
 for(const palm of castlePark.palms)if(Math.hypot(x-palm.p[0],z-palm.p[1])*M<palm.crownRadius)h=Math.max(h,palm.height);
 for(const bollard of castlePark.bollards)if(Math.hypot(x-bollard.p[0],z-bollard.p[1])*M<bollard.radius)h=Math.max(h,bollard.height);
 if(castleParkFences.some(edge=>nearEdge(x,z,edge,.16)))h=Math.max(h,.95);
 return h;
}
