// Plan coordinates use the directory grid (0.31 m per unit). Heights are metres.
export const freewayDeck={west:-211,east:-119,north:-240,south:790,height:5.65};
// The clear paved bulbs are wide enough for a car to reverse direction. Both
// endpoints sit inside the walking district, so the driver can exit here.
export const medianEnds={north:freewayDeck.north+45,south:freewayDeck.south-45};
export const camarillo={center:-169,north:-180,south:-158,west:-300,east:463};
// The street ends at a small paved forecourt on each side of the freeway.
export const footPassage={north:-171.5,south:-166.5,height:2.25,apron:12};
export const freewayRamps=[
 {id:'ventura-on',start:529,end:242},
 {id:'ventura-off',start:609,end:739},
 {id:'parking-exit',start:-75,end:175}
];
function smooth(t){
 t=Math.max(0,Math.min(1,t));
 return t*t*(3-2*t);
}
export function rampSection(ramp,t){
 const parking=ramp.id==='parking-exit';
 const bend=smooth((t-.40)/.60);
 // The west-drive exit crosses the sidewalk at street level, then climbs
 // along its own embankment. The other two ramp feet front Ventura.
 const toe=parking?-59-31*smooth(t/.25):-87;
 const x=toe+(-129-toe)*bend,z=ramp.start+(ramp.end-ramp.start)*t;
 const u=Math.max(0,Math.min(1,parking?(t-.23)/.49:t/.74));
 const grade=u<.12?u*u/.24:u>.88?.88-(1-u)*(1-u)/.24:u-.06;
 return {x,z,halfWidth:5.9+.7*bend,height:freewayDeck.height*grade/.88};
}
// Draw the edge wall and query the same openings. They begin just before
// the ramp's inside edge meets the main carriageway.
export const eastParapets=[
 [freewayDeck.north,105],[175,242],[334,697],[739,freewayDeck.south]
];
function nearRamp(x,z,previous,edge){
 for(const ramp of freewayRamps){
  const t=(z-ramp.start)/(ramp.end-ramp.start);
  if(t<0||t>1)continue;
  const cross=rampSection(ramp,t);
  if(Math.abs(x-cross.x)>cross.halfWidth-edge)continue;
  if(Math.abs(previous-cross.height)<.53)return cross.height;
  if(x>freewayDeck.east)return null;
 }
 return undefined;
}
function deckPavement(x,z){
 const {west,east,north,south,height}=freewayDeck;
 if(z<north+.85||z>south-.85||x<west+.8)return null;
 if(z>=medianEnds.north&&z<=medianEnds.south&&Math.abs(x-(west+east)/2)<.8)return null;
 if(x>east-.8&&eastParapets.some(([a,b])=>z>=a&&z<=b))return null;
 return height;
}
export function freewayHeight(x,z,previous,tunnelOpen){
 const {west,east,north,south,height}=freewayDeck;
 if(z<north||z>south)return undefined;
 const ramp=nearRamp(x,z,previous,.33);
 if(ramp!==undefined)return ramp;
 if(x<west||x>east)return undefined;
 if(Math.abs(previous-height)<.46)return z<north+.85||z>south-.85?null:height;
 if(Math.abs(previous)>.45)return null;
 if(z>525&&z<613)return -.11;
 if(tunnelOpen&&z>footPassage.north+.65&&z<footPassage.south-.65)return .025;
 return null;
}
export function freewayVehicleHeight(x,z,previous){
 const {west,east,north,south,height}=freewayDeck;
 if(z<north||z>south)return undefined;
 // Cars stop before either footway, even when the pedestrian portal is open.
 if(previous<1&&x>west-footPassage.apron&&x<east+footPassage.apron&&
    z>=camarillo.north&&z<=camarillo.south)return null;
 const ramp=nearRamp(x,z,previous,.35);
 if(ramp!==undefined)return ramp;
 if(x<west||x>east)return undefined;
 if(Math.abs(previous-height)<.56)return deckPavement(x,z);
 if(Math.abs(previous)<.55&&z>525&&z<613)return -.11;
 return null;
}
export function camarilloExit(x,z,height){
 const {west,east}=freewayDeck;
 if(x<west-1||x>east+1||z<footPassage.north||z>footPassage.south||height>1)return null;
 const exit=x<(west+east)/2?west-9:east+9;
 return [exit,camarillo.center];
}
