import {freewayVehiclePassages,freewayPassageAtZ} from './freeway-passages-plan.mjs';
export {freewayVehiclePassages} from './freeway-passages-plan.mjs';
import {venturaCenterZ,onVentura} from './road-grid.mjs';
// Plan coordinates use the directory grid (0.31 m per unit). Heights are metres.
export const freewayDeck={west:-188,east:-96,north:-1400,south:1450,height:5.65};
// The remote ends descend within the existing corridor, leaving a level apron
// before each open end. Heights are shared by the mesh, walking and car probes.
export const freewayEndRamps=Object.freeze({
 north:Object.freeze({crest:-1140,foot:-1360,end:freewayDeck.north}),
 south:Object.freeze({crest:1170,foot:1410,end:freewayDeck.south})
});
function easedGrade(t){
 t=Math.max(0,Math.min(1,t));
 return (t<.12?t*t/.24:t>.88?.88-(1-t)*(1-t)/.24:t-.06)/.88;
}
export function freewayDeckHeight(z){
 const {north,south}=freewayEndRamps;
 if(z<north.crest)return freewayDeck.height*easedGrade((z-north.foot)/(north.crest-north.foot));
 if(z>south.crest)return freewayDeck.height*easedGrade((south.foot-z)/(south.foot-south.crest));
 return freewayDeck.height;
}
// The west boundary of the mall widens toward Ventura. The transport corridor
// follows that shallow bend, then straightens before crossing the boulevard.
// x values in freewayDeck and the service street are local cross-sections.
const alignment=[[-1500,-130],[-1400,-150],[-1100,-180],[-850,-130],[-650,-80],[-400,-35],
 [-180,0],[-100,0],[-35,5],[100,31],[260,73],[400,96],[460,98],[529,100],[650,89],
 [790,65],[990,16],[1190,-48],[1450,-126]];
const grade=i=>{
 if(i===0||i===alignment.length-1)return 0;
 const [az,ax]=alignment[i-1],[bz,bx]=alignment[i],[cz,cx]=alignment[i+1];
 const a=(bx-ax)/(bz-az),b=(cx-bx)/(cz-bz);
 return a*b>0?2*a*b/(a+b):0;
};
export function westShift(z){
 if(z<=alignment[0][0])return alignment[0][1];
 for(let i=1;i<alignment.length;i++){
  const [a,x]=alignment[i-1],[b,y]=alignment[i];
  if(z<=b){
   const t=(z-a)/(b-a),t2=t*t,t3=t2*t;
   return (2*t3-3*t2+1)*x+(t3-2*t2+t)*(b-a)*grade(i-1)+
    (-2*t3+3*t2)*y+(t3-t2)*(b-a)*grade(i);
  }
 }
 return alignment[alignment.length-1][1];
}
export const westPoint=([x,z])=>[x+westShift(z),z];
export const westHeading=z=>Math.atan2(westShift(z-1)-westShift(z+1),2);
export function westLine(a,b){
 if(a[1]>b[1])return westLine(b,a).reverse();
 const steps=Math.max(1,Math.ceil((b[1]-a[1])/18));
 return Array.from({length:steps+1},(_,i)=>westPoint([a[0]+(b[0]-a[0])*i/steps,a[1]+(b[1]-a[1])*i/steps]));
}
export function westStrip(w,n,e,s){
 return [...westLine([w,n],[w,s]),...westLine([e,s],[e,n])];
}
const venturaEdge=(localX,side)=>{
 let z=569+side*40;
 for(let i=0;i<4;i++)z=venturaCenterZ(localX+westShift(z))+side*40;
 return z;
};
export const serviceStreet={west:-78,east:-52,center:-65,south:venturaEdge(-65,-1)};
export const venturaCrossing={north:venturaEdge(freewayDeck.west,-1)-4,south:venturaEdge(freewayDeck.east,1)+4};
// Rails finish before the level end aprons, which stay open on all three sides.
export const medianEnds={north:freewayEndRamps.north.foot+12,south:freewayEndRamps.south.foot-12};
export const camarillo={center:-169,north:-180,south:-158,west:-300,east:463};
// The street ends at a small paved forecourt on each side of the freeway.
export const footPassage={north:-171.5,south:-166.5,height:2.25,apron:12};
export const freewayRamps=[
 {id:'ventura-on',start:venturaEdge(-80,-1)+2,end:215},
 {id:'ventura-off',start:venturaEdge(-80,1)-2,end:835},
 {id:'parking-exit',start:-92,end:175}
];
function smooth(t){
 t=Math.max(0,Math.min(1,t));
 return t*t*(3-2*t);
}
export function localRampSection(ramp,t){
 const parking=ramp.id==='parking-exit';
 // Climb beside the retaining wall before bending through its deck-level
 // opening. The widened inner shoulder must not run through the solid fill.
 const bend=smooth((t-.62)/.38);
 // The west-drive exit crosses the sidewalk at street level, then climbs
 // along its own embankment. The other two ramp feet front Ventura.
 const toe=parking?-64-16*smooth(t/.25):-80;
 const x=toe+(freewayDeck.east-17-toe)*bend,z=ramp.start+(ramp.end-ramp.start)*t;
 const u=Math.max(0,Math.min(1,parking?(t-.23)/.49:t/.74));
 const grade=u<.12?u*u/.24:u>.88?.88-(1-u)*(1-u)/.24:u-.06;
 // A broad, flared street entrance narrows gently into a generous merge lane.
 // These dimensions leave steering room around the entire car footprint.
 const halfWidth=11.2+2*(1-smooth(t/.24))+1.2*bend;
 return {x,z,halfWidth,height:freewayDeck.height*grade/.88};
}
export function rampSection(ramp,t){
 const section=localRampSection(ramp,t);section.x+=westShift(section.z);return section;
}
// Draw the edge wall and query the same openings. They begin just before
// the ramp's inside edge meets the main carriageway.
const mergeOpenings=freewayRamps.map(ramp=>{
 const merge=[];
 for(let i=0;i<=200;i++){
  const cross=localRampSection(ramp,i/200);
  if(cross.height>=freewayDeck.height-.55&&cross.x-cross.halfWidth<=freewayDeck.east+1.5)merge.push(cross.z);
 }
 return [Math.min(...merge)-12,Math.max(...merge)+12];
});
// The same geometry opens the visible edge walls and the driveable merges.
export const eastParapets=mergeOpenings.reduce((runs,[lo,hi])=>runs.flatMap(([a,b])=>
 hi<=a||lo>=b?[[a,b]]:[[a,Math.max(a,lo)],[Math.min(b,hi),b]].filter(([p,q])=>q>p)
),[[medianEnds.north,medianEnds.south]]);
function nearRamp(x,z,previous,edge){
 for(const ramp of freewayRamps){
  const t=(z-ramp.start)/(ramp.end-ramp.start);
  if(t<0||t>1)continue;
  const cross=localRampSection(ramp,t);
  if(Math.abs(x-cross.x)>cross.halfWidth-edge)continue;
  if(Math.abs(previous-cross.height)<.53)return cross.height;
  if(x>freewayDeck.east)return null;
 }
 return undefined;
}
function deckPavement(x,z){
 const {west,east}=freewayDeck;
 const railed=z>=medianEnds.north&&z<=medianEnds.south;
 if(railed&&x<west+.8)return null;
 if(railed&&Math.abs(x-(west+east)/2)<.8)return null;
 if(x>east-.8&&eastParapets.some(([a,b])=>z>=a&&z<=b))return null;
 return freewayDeckHeight(z);
}
export function freewayHeight(x,z,previous,tunnelOpen){
 const {west,east,north,south}=freewayDeck,height=freewayDeckHeight(z);
 if(z<north||z>south)return undefined;
 x-=westShift(z);
 const ramp=nearRamp(x,z,previous,.33);
 if(ramp!==undefined)return ramp;
 if(x<west||x>east)return undefined;
 if(Math.abs(previous-height)<.46)return height;
 if(Math.abs(previous)>.45)return null;
 if(onVentura(x+westShift(z),z))return -.11;
 if(freewayPassageAtZ(z,.65))return 0;
 if(tunnelOpen&&z>footPassage.north+.65&&z<footPassage.south-.65)return .025;
 return null;
}
export function freewayVehicleHeight(x,z,previous,bodyHeight=1.55){
 const {west,east,north,south}=freewayDeck,height=freewayDeckHeight(z);
 if(z<north||z>south)return undefined;
 x-=westShift(z);
 // Cars stop before either footway, even when the pedestrian portal is open.
 if(previous<1&&x>west-footPassage.apron&&x<east+footPassage.apron&&
    z>=camarillo.north&&z<=camarillo.south)return null;
 const ramp=nearRamp(x,z,previous,.35);
 if(ramp!==undefined)return ramp;
 if(x<west||x>east)return undefined;
 if(Math.abs(previous-height)<.56)return deckPavement(x,z);
 if(Math.abs(previous)<.55&&onVentura(x+westShift(z),z))return -.11;
 if(Math.abs(previous)<.55&&freewayPassageAtZ(z,.65))
  return bodyHeight+.05<height-.888?0:null;
 return null;
}
// A precise ceiling query can preserve the freeway above a ground vehicle.
export function freewayPassageCeiling(x,z){
 const local=x-westShift(z);
 return local>=freewayDeck.west&&local<=freewayDeck.east&&freewayPassageAtZ(z)
  ?freewayDeckHeight(z)-.888:Infinity;
}
export function camarilloExit(x,z,height){
 const {west,east}=freewayDeck;
 if(x<west-1||x>east+1||z<footPassage.north||z>footPassage.south||height>1)return null;
 const exit=x<(west+east)/2?west-9:east+9;
 return [exit,camarillo.center];
}
