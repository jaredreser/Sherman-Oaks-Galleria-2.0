import {venturaCenterZ,venturaYaw} from './road-grid.mjs';

// Street-facing elevation in metres: u runs east along Ventura, v runs from
// the south curb into the parish grounds. The church opened in 1966.
const x0=-432,z0=venturaCenterZ(x0)+40,scale=.31;
const c=Math.cos(venturaYaw),s=-Math.sin(venturaYaw);
const point=(u,v)=>[x0+(c*u-s*v)/scale,z0+(s*u+c*v)/scale];
function local(x,z){
 const dx=(x-x0)*scale,dz=(z-z0)*scale;
 return [c*dx+s*dz,-s*dx+c*dz];
}
const ring=([a,b,d,e])=>[[a,b],[d,b],[d,e],[a,e]];
const project=ps=>ps.map(([u,v])=>point(u,v));
const rectangle=r=>project(ring(r));
const contains=([w,n,e,s],u,v)=>u>=w&&u<=e&&v>=n&&v<=s;
const lotLocal=[-12.3,0,12.1,40.6],lotOutline=rectangle(lotLocal);
const lot=[Math.min(...lotOutline.map(p=>p[0])),Math.min(...lotOutline.map(p=>p[1])),Math.max(...lotOutline.map(p=>p[0])),Math.max(...lotOutline.map(p=>p[1]))];
const nave=[-7.70,9.25,7.70,33.2],wing=[-7.68,33.2,7.68,36.7];
const glassHalf=3.54,bladeFront=8.73,peak=16.36,eave=10.61,roofHalf=7.94;
const porch=.68,stepCount=5,firstStep=5.36,lastStep=7.16,stepHalf=4.48;
const rampStart=11.52,rampEnd=3.52,rampFront=7.39,rampBack=8.87;
const trees=[
 // u, v, crown centre height, spread, crown depth, trunk radius, seed
 [10.17,5.05,9.45,4.17,4.10,.39,735],[-10.00,4.64,9.76,3.42,3.16,.34,142],
 [10.10,16.0,11.55,3.20,3.80,.31,18],[-10.4,19.2,10.9,3.14,3.20,.34,87],
 [10.3,30.3,11.0,3.35,3.60,.34,52],[-9.79,33.25,10.30,3.47,3.50,.32,293],
 [6.6,38.5,8.80,3.10,2.95,.28,83],[-4.65,38.5,9.65,3.5,3.00,.31,259]
];
const plaque=[5.65,3.1,7.60,3.68];
const visitorStop={id:'st-cyril',name:'St. Cyril of Jerusalem',directoryName:'St. Cyril of Jerusalem · Ventura Boulevard',
 p:point(7.3,-13),target:point(0,9.5),pitch:.265,fov:52,level:0,height:-.11,outdoor:true,regional:true};
const buildingOutline=project([[-7.7,bladeFront],[-glassHalf,bladeFront],[-glassHalf,9.25],[glassHalf,9.25],
 [glassHalf,bladeFront],[7.7,bladeFront],[7.7,33.2],[7.68,33.2],[7.68,36.7],[-7.68,36.7],[-7.68,33.2],[-7.7,33.2]]);
export const stCyril=Object.freeze({id:visitorStop.id,name:visitorStop.name,visitorStop,point,lot,lotOutline,lotLocal,
 nave,wing,buildingOutline,glassHalf,bladeFront,peak,eave,roofHalf,porch,stepCount,firstStep,lastStep,stepHalf,
 rampStart,rampEnd,rampFront,rampBack,plaque,trees,entrance:point(0,9.12),roofSample:point(0,19.1),crossSample:point(0,8.92),
 walkRoute:project([[0,1.07],[0,5.15],[0,7.22],[0,9.12]]),
 rampRoute:project([[11.8,1.12],[11.80,8.08],[3.43,8.08],[.1,8.08],[0,9.12]])});
function surface(u,v){
 if(v>=rampFront&&v<=rampBack&&u>=rampEnd&&u<rampStart)return porch*(rampStart-u)/(rampStart-rampEnd);
 if(Math.abs(u)<=stepHalf){
  if(v>=lastStep&&v<=9.25)return porch;
  if(v>=firstStep&&v<lastStep)return porch*Math.min(stepCount,1+Math.floor((v-firstStep)*stepCount/(lastStep-firstStep)))/stepCount;
 }
 return 0;
}
function roofTop(u,v){
 if(Math.abs(u)<=roofHalf&&v>=8.87&&v<=33.52)return peak-(peak-eave)*Math.abs(u)/roofHalf;
 return contains(wing,u,v)?4.50:0;
}
function obstacle(u,v,h,vehicle=false){
 if(h<peak&&(contains(nave,u,v)||(Math.abs(u)>=glassHalf&&Math.abs(u)<=7.7&&v>=bladeFront&&v<=9.25)))return true;
 if(contains(wing,u,v)&&h<4.50)return true;
 if(vehicle)return false;
 if(contains(plaque,u,v)&&h<1.42)return true;
 if(u>=rampEnd+.86&&u<=rampStart&&((Math.abs(v-rampFront)<.066)||(Math.abs(v-rampBack)<.066))&&h<1.62)return true;
 return trees.some(([x,z,y,,,r])=>h<y&&Math.hypot(x-u,z-v)<r);
}
export function churchHeightAt(x,z,previous=0){
 if(!contains(lot,x,z)||previous<-.39)return undefined;
 const [u,v]=local(x,z);
 if(!contains(lotLocal,u,v))return undefined;
 if(obstacle(u,v,previous))return null;
 const floor=surface(u,v);
 return floor||undefined;
}
export function churchVehicleBlocked(x,z,previous=0,bodyHeight=1.55){
 if(!contains(lot,x,z)||previous<-.4)return false;
 const [u,v]=local(x,z);
 return obstacle(u,v,previous,true)||(surface(u,v)>.06&&previous<porch+.03);
}
export function churchFlightHeight(x,z,{vehicle=false}={}){
 if(!contains(lot,x,z))return undefined;
 const [u,v]=local(x,z);
 let top=Math.max(roofTop(u,v),surface(u,v));
 if(v>=bladeFront&&v<=9.70&&Math.abs(u)>=glassHalf&&Math.abs(u)<=7.70)
  top=Math.max(top,15.64-(Math.abs(u)-glassHalf)*.93);
 if(vehicle)return top||undefined;
 if(Math.abs(u)<.78&&Math.abs(v-8.92)<.13)top=Math.max(top,Math.abs(u)<.09?18.08:17.54);
 if(contains(plaque,u,v))top=Math.max(top,1.42);
 if(u>=rampEnd+.86&&u<=rampStart&&(Math.abs(v-rampFront)<.066||Math.abs(v-rampBack)<.066))top=Math.max(top,surface(u,(rampFront+rampBack)/2)+.94);
 for(const [a,b,y,r,depth] of trees){
  const d=Math.hypot((u-a)/r,(v-b)/r);if(d<1)top=Math.max(top,y+depth*Math.sqrt(1-d*d));
 }
 return top||undefined;
}
