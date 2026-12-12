import {venturaCenterZ,venturaYaw} from './road-grid.mjs';

// A narrow south-side storefront directly south of Angelyne's pink Corvette.
// Local metres run east along the sloping boulevard (u), then south into the property (v).
const centerX=833,centerZ=venturaCenterZ(centerX)+40,scale=.31;
const c=Math.cos(venturaYaw),s=-Math.sin(venturaYaw);
const point=(u,v)=>[centerX+(c*u-s*v)/scale,centerZ+(s*u+c*v)/scale];
function local(x,z){
 const dx=(x-centerX)*scale,dz=(z-centerZ)*scale;
 return [c*dx+s*dz,-s*dx+c*dz];
}
const rectangle=([w,f,e,b])=>[[w,f],[e,f],[e,b],[w,b]].map(([u,v])=>point(u,v));
const inRect=(u,v,[w,f,e,b],pad=0)=>u>=w-pad&&u<=e+pad&&v>=f-pad&&v<=b+pad;
const shell=[-5.45,5.45,5.45,18.40],lotLocal=[-7.6,0,7.4,19.4],roof=5.72;
const lotOutline=rectangle(lotLocal),xs=lotOutline.map(p=>p[0]),zs=lotOutline.map(p=>p[1]);
const awning=[-5.29,3.28,5.29,5.40],awningLow=2.82,awningTop=3.68;
const tables=[-4.20,-1.45,1.45,4.20].map(u=>({u,v:4.10,r:.44,height:.76}));
const chairs=tables.flatMap(({u,v})=>[-1,1].map(side=>({u,v:v+side*.73,side,width:.43,depth:.46,height:.91})));
const palm={u:-6.35,v:.68,height:11.45,radius:.21,canopy:2.18};
// A small projecting blade reads along the sidewalk; the broad wall sign
// remains legible directly across Ventura. Both stay above walking clearance.
const blade={u:4.98,front:3.16,back:5.34,base:3.94,top:5.38,thickness:.14};
const visitorStop={id:'mulberry-pizza',name:'Mulberry Street Pizza',directoryName:'Mulberry Street Pizza · Ventura Boulevard',
 p:point(10,-10.2),target:point(0,5.1),level:0,height:-.11,pitch:.055,fov:55,outdoor:true,regional:true};
export const mulberryPizza=Object.freeze({id:visitorStop.id,name:visitorStop.name,visitorStop,point,local,shell,roof,
 lot:[Math.min(...xs),Math.min(...zs),Math.max(...xs),Math.max(...zs)],lotLocal,lotOutline,buildingOutline:rectangle(shell),
 awning,awningLow,awningTop,tables,chairs,palm,blade,entrance:point(0,4.99),
 sidewalkRoute:[point(-7.45,2.04),point(7.25,2.04)],
 walkRoute:[point(0,-.6),point(0,2.04),point(0,4.99)],roofSample:point(0,10)});
function potentiallyHere(x,z){return inRect(x,z,mulberryPizza.lot,7.6)}
function fixtures(u,v,h,pad=0){
 if(h<.85&&tables.some(t=>Math.hypot(u-t.u,v-t.v)<t.r+pad))return true;
 if(h<1.02&&chairs.some(ch=>Math.abs(u-ch.u)<ch.width/2+pad&&Math.abs(v-ch.v)<ch.depth/2+pad))return true;
 return h<palm.height&&Math.hypot(u-palm.u,v-palm.v)<palm.radius+pad;
}
function blocked(x,z,h,body,pad,vehicle=false){
 if(!potentiallyHere(x,z)||h<-.36)return false;
 const [u,v]=local(x,z);
 if(inRect(u,v,[shell[0],shell[1]-.32,shell[2],shell[3]],pad)&&h<roof)return true;
 if(!vehicle&&fixtures(u,v,h,pad))return true;
 if(h<awningTop&&h+body>awningLow&&inRect(u,v,awning,pad))return true;
 return !vehicle&&h<blade.top&&h+body>blade.base&&Math.abs(u-blade.u)<blade.thickness/2+pad&&v>=blade.front-pad&&v<=blade.back+pad;
}
export const mulberryGroundBlocked=(x,z,h=0)=>blocked(x,z,h,1.64,.10);
export const mulberryVehicleBlocked=(x,z,h=0,body=1.55)=>blocked(x,z,h,body,.10,true);
export function mulberryFlightHeight(x,z,{vehicle=false}={}){
 if(!potentiallyHere(x,z))return undefined;
 const [u,v]=local(x,z);
 if(inRect(u,v,[shell[0],shell[1]-.27,shell[2],shell[3]]))return roof;
 if(vehicle)return inRect(u,v,awning)?awningTop:undefined;
 if(Math.abs(u-blade.u)<blade.thickness/2+.03&&v>=blade.front&&v<=blade.back)return blade.top;
 if(Math.hypot(u-palm.u,v-palm.v)<palm.canopy)return palm.height+.60;
 if(inRect(u,v,awning))return awningTop;
 if(chairs.some(ch=>Math.abs(u-ch.u)<ch.width/2&&Math.abs(v-ch.v)<ch.depth/2))return 1.02;
 if(tables.some(t=>Math.hypot(u-t.u,v-t.v)<t.r))return .81;
 return undefined;
}
