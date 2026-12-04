// Coordinates follow the directory tracing. Heights are metres above the street.
export const freewayDeck={west:-211,east:-119,north:-350,south:805,height:5.65};
export const camarillo={center:-169,north:-180,south:-158,west:-300,east:463};
export const freewayRamps=[
 {start:529,end:242},
 {start:609,end:739}
];
export function rampSection(ramp,t){
 const bend=Math.max(0,(t-.40)/.60);
 const ease=bend*bend*(3-2*bend),u=Math.min(t/.74,1);
 const x=-87-42*ease,z=ramp.start+(ramp.end-ramp.start)*t;
 // Short transitions ease the two changes of grade. The last section is
 // already level as its paint and paving merge with the outside freeway lane.
 const grade=u<.12?u*u/.24:u>.88?.88-(1-u)*(1-u)/.24:u-.06;
 return {x,z,halfWidth:5.9+.7*ease,height:freewayDeck.height*grade/.88};
}
export function freewayHeight(x,z,previous,tunnelOpen){
 const {west,east,north,south,height}=freewayDeck;
 if(z<north||z>south)return undefined;
 for(const ramp of freewayRamps){
  const t=(z-ramp.start)/(ramp.end-ramp.start);
  if(t<0||t>1)continue;
  const cross=rampSection(ramp,t);
  if(Math.abs(x-cross.x)>cross.halfWidth-.33)continue;
  if(Math.abs(previous-cross.height)<.48)return cross.height;
  if(x>east)return null;
 }
 if(x<west||x>east)return undefined;
 if(Math.abs(previous-height)<.46)return height;
 if(Math.abs(previous)>.45)return null;
 if(z>525&&z<613)return -.11;
 if(tunnelOpen&&z>camarillo.north+.6&&z<camarillo.south-.6)return .025;
 return null;
}
export function camarilloExit(x,z,height){
 const {west,east}=freewayDeck;
 if(x<west-1||x>east+1||z<camarillo.north||z>camarillo.south||height>1)return null;
 const exit=x<(west+east)/2?west-9:east+9;
 return [exit,camarillo.center];
}
