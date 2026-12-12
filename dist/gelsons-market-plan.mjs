import {hayvenhurstRoad,venturaCenterZ,venturaYaw} from './road-grid.mjs';
import {gelsonsFixtureBlocked} from './gelsons-groceries.mjs';

// The market's north wall follows Ventura. Local dimensions are metres, u east,
// v south. The west edge of its parcel meets the straight Hayvenhurst sidewalk.
const metres=.31, east=Math.cos(venturaYaw), south=-Math.sin(venturaYaw);
const anchor=[hayvenhurstRoad.centerX+35,venturaCenterZ(hayvenhurstRoad.centerX+35)+40];
export function gelsonsPoint(u,v){
 return [anchor[0]+(east*u-south*v)/metres,anchor[1]+(south*u+east*v)/metres];
}
function marketLocal(x,z){
 const dx=(x-anchor[0])*metres,dz=(z-anchor[1])*metres;
 return [east*dx+south*dz,-south*dx+east*dz];
}
const rect=([w,n,e,s])=>[[w,n],[e,n],[e,s],[w,s]];
const polygon=pts=>pts.map(([u,v])=>gelsonsPoint(u,v));
const limits=pts=>[Math.min(...pts.map(p=>p[0])),Math.min(...pts.map(p=>p[1])),Math.max(...pts.map(p=>p[0])),Math.max(...pts.map(p=>p[1]))];
const within=(x,z,[w,n,e,s])=>x>=w&&x<=e&&z>=n&&z<=s;
const sidewalkX=hayvenhurstRoad.centerX+hayvenhurstRoad.halfWidth+hayvenhurstRoad.sidewalk;
export const gelsonsLotWest=v=>((sidewalkX-anchor[0])*metres+south*v)/east;
const lotDepth=54,lotEast=38.1;
const lotOutline=polygon([[gelsonsLotWest(0),0],[lotEast,0],[lotEast,lotDepth],[gelsonsLotWest(lotDepth),lotDepth]]);
const lot=limits(lotOutline),shop=[8.4,4.25,36.8,28.5];
const vestibule=[6.8,11,8.4,26.2],door=[16.0,19.3];
const buildingOutline=polygon([
 [shop[0],shop[1]],[shop[2],shop[1]],[shop[2],shop[3]],[shop[0],shop[3]],
 [shop[0],vestibule[3]],[vestibule[0],vestibule[3]],[vestibule[0],vestibule[1]],[shop[0],vestibule[1]]
]);
const roof=6.95,parapet=7.48;
const palms=[
 {u:34.6,v:2.22,h:12.8,lean:.28},{u:29.1,v:2.34,h:14.6,lean:-.36},{u:25.0,v:2.27,h:11.6,lean:.30},
 {u:21.8,v:2.22,h:13.9,lean:-.43},{u:9.2,v:2.18,h:13.1,lean:.33},{u:3.47,v:26.5,h:11.1,lean:-.34}
];
const monument={u:1.0,v:4.1,angle:.44,w:4.6,d:.46,h:1.35};
const benches=[[5.44,21.66],[5.44,23.96]],posts=[[5.60,14.65],[5.60,20.35]];
const frontTrees=[[19.25,3.3],[31.95,3.3]];
const rooftop=[[27,19.0,3.3,1.9,1.12],[33,21.0,2.5,1.5,.93],[27.5,24.0,2.1,1.45,.82]];
const interiorStop={id:'gelsons-market-interior',name:'Gelson’s Market · Sales floor',directoryName:'Gelson’s Market · Sales floor',
 p:gelsonsPoint(8,17.65),target:gelsonsPoint(20,17.55),level:0,height:0,outdoor:true,regional:true,pitch:-.0183,fov:68};
const visitorStop={id:'gelsons-market',name:'Gelson’s Market',directoryName:'Gelson’s Market · Encino',
 p:gelsonsPoint(-10.8,-17.7),target:gelsonsPoint(10.8,6.7),level:0,height:-.11,outdoor:true,regional:true,pitch:.095,fov:66};
export const gelsonsMarket=Object.freeze({id:visitorStop.id,name:visitorStop.name,visitorStop,interiorStop,anchor,lot,lotOutline,
 bounds:limits(buildingOutline),buildingOutline,shop,vestibule,door,palms,monument,benches,posts,frontTrees,rooftop,
 roof,parapet,lotDepth,lotEast,entrance:gelsonsPoint(6.8,17.65),interiorCenter:gelsonsPoint(21,17.45),
 parkingRoute:polygon([[-12,40],[1,40],[24,40],[28.175,43.5],[28.175,48.4]]),
 walkRoute:polygon([[28.175,48.4],[23,44],[2.4,41],[2.4,17.65],[8.5,17.65],[21,17.45]])});
function inLot(u,v){return v>=0&&v<=lotDepth&&u>=gelsonsLotWest(v)&&u<=lotEast}
function inShop(u,v){return within(u,v,shop)||within(u,v,vestibule)}
export function gelsonsInside(x,z,h=0){
 if(h<-.32||h>=roof||!within(x,z,gelsonsMarket.bounds))return false;
 return inShop(...marketLocal(x,z));
}
function monumentFoot(u,v){
 const du=u-monument.u,dv=v-monument.v,c=Math.cos(monument.angle),s=Math.sin(monument.angle);
 return Math.abs(c*du-s*dv)<monument.w/2+.07&&Math.abs(s*du+c*dv)<monument.d/2+.08;
}
function solidWall(u,v){
 const [w,n,e,s]=shop,[outer,vn,,vs]=vestibule,margin=.20;
 if((Math.abs(v-n)<margin||Math.abs(v-s)<margin)&&u>w-margin&&u<e+margin)return true;
 if(Math.abs(u-e)<margin&&v>=n-margin&&v<=s+margin)return true;
 if(Math.abs(u-w)<margin&&(v>=n&&v<=vn||v>=vs&&v<=s))return true;
 if((Math.abs(v-vn)<margin||Math.abs(v-vs)<margin)&&u>=outer-margin&&u<=w+margin)return true;
 return Math.abs(u-outer)<margin&&v>=vn&&v<=vs&&(v<=door[0]+margin||v>=door[1]-margin);
}
function outdoorBlocked(u,v,h){
 if(h<monument.h+.16&&monumentFoot(u,v))return true;
 if(palms.some(p=>h<p.h&&Math.hypot(u-p.u,v-p.v)<.26))return true;
 if(h<2.5&&frontTrees.some(([pu,pv])=>Math.hypot(u-pu,v-pv)<.18))return true;
 if(h<1.02&&posts.some(([pu,pv])=>Math.hypot(u-pu,v-pv)<.16))return true;
 return h<.85&&benches.some(([pu,pv])=>Math.abs(u-pu)<.32&&Math.abs(v-pv)<.94);
}
export function gelsonsGroundBlocked(x,z,h=0){
 if(h<-.32||!within(x,z,lot))return false;
 const [u,v]=marketLocal(x,z);
 if(!inLot(u,v))return false;
 return h<parapet&&solidWall(u,v)||inShop(u,v)&&gelsonsFixtureBlocked(u,v,h)||outdoorBlocked(u,v,h);
}
export function gelsonsVehicleBlocked(x,z,h=0,bodyHeight=1.55){
 if(h<-.32||!within(x,z,lot))return false;
 const [u,v]=marketLocal(x,z);
 if(!inLot(u,v))return false;
 if(inShop(u,v)&&h<parapet&&h+bodyHeight>0)return true;
 return false;
}
export function gelsonsFlightHeight(x,z,{vehicle=false}={}){
 if(!within(x,z,lot))return undefined;
 const [u,v]=marketLocal(x,z);if(!inLot(u,v))return undefined;
 let top;
 if(within(u,v,shop)){
  top=roof;
  if(Math.min(u-shop[0],shop[2]-u,v-shop[1],shop[3]-v)<.32)top=parapet;
  for(const [cx,cz,w,d,h] of vehicle?[]:rooftop)if(Math.abs(u-cx)<w/2&&Math.abs(v-cz)<d/2)top=roof+h;
 }
 if(within(u,v,vestibule))top=Math.max(top||0,5.65);
 if(vehicle)return top;
 if(monumentFoot(u,v))top=monument.h+.12;
 for(const p of palms)if(Math.hypot(u-p.u-p.lean,v-p.v)<1.95)top=Math.max(top||0,p.h+.75);
 if(frontTrees.some(([pu,pv])=>Math.hypot(u-pu,v-pv)<.86))top=Math.max(top||0,2.68);
 if(posts.some(([pu,pv])=>Math.hypot(u-pu,v-pv)<.17))top=Math.max(top||0,.98);
 if(benches.some(([pu,pv])=>Math.abs(u-pu)<.32&&Math.abs(v-pv)<.94))top=Math.max(top||0,.85);
 return top;
}
