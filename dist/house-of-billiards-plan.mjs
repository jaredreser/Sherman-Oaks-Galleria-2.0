import {venturaCenterZ} from './road-grid.mjs';

// The south frontage follows Ventura's slight northeast/southwest bearing.
// Local u is rightward when facing the shop; v is metres into the pool hall.
const scale=.31,slope=.06,c=1/Math.hypot(1,slope),s=slope*c;
const anchor=[1208,venturaCenterZ(1208)+40];
export function billiardsPoint(u,v){return [anchor[0]-(c*u+s*v)/scale,anchor[1]+(c*v-s*u)/scale]}
export function billiardsLocal(x,z){const dx=(x-anchor[0])*scale,dz=(z-anchor[1])*scale;return [-c*dx-s*dz,-s*dx+c*dz]}
const point=billiardsPoint,local=billiardsLocal;
const rectangle=([w,n,e,b])=>[[w,n],[e,n],[e,b],[w,b]].map(p=>point(...p));
const inRect=(u,v,[w,n,e,b],pad=0)=>u>=w-pad&&u<=e+pad&&v>=n-pad&&v<=b+pad;
const shell=[-7.2,4.3,7.2,28.2],lotLocal=[-8.4,0,8.4,29.4],doorHalf=1.22;
const lotOutline=rectangle(lotLocal),xs=lotOutline.map(p=>p[0]),zs=lotOutline.map(p=>p[1]);
const tables=[8.8,14.5,20.2].flatMap(v=>[-3.35,3.35].map(u=>({u,v,width:1.68,depth:2.92,height:.88})));
const bar=[-6.98,8.0,-5.72,23.55],columns=[[-5.45,12.6],[-5.45,21.9]];
const stools=[9.2,11.4,15,17.5,20].map(v=>[-5.11,v]);
const bench=[-3.7,27.15,4.65,27.88],loungeTable=[-.88,25.5,1.05,26.25];
const sign={u:0,v:1.72,width:7.04,height:3.27,bottom:5.14,top:8.41,post:[2.55,1.72],depth:.28};
const roof=3.62,ceiling=3.25,hvac=[3.8,23.7,5.65,25.35];
const visitorStop={id:'house-of-billiards',name:'House of Billiards',directoryName:'House of Billiards · Ventura Boulevard',
 p:point(.4,-18),target:point(0,7.2),level:0,height:-.11,pitch:.16,fov:58,outdoor:true,regional:true};
const interiorStop={id:'inside-house-of-billiards',name:'House of Billiards · pool hall',directoryName:'House of Billiards · pool hall',
 p:point(0,7.1),target:point(-.2,23.8),level:0,height:0,pitch:-.035,fov:64,outdoor:false,regional:true,shared:true};
export const houseOfBilliards=Object.freeze({id:visitorStop.id,name:visitorStop.name,point,local,anchor,shell,lotLocal,lotOutline,
 lot:[Math.min(...xs),Math.min(...zs),Math.max(...xs),Math.max(...zs)],buildingOutline:rectangle(shell),
 doorHalf,tables,bar,columns,stools,bench,loungeTable,sign,roof,ceiling,hvac,visitorStop,interiorStop,
 walkRoute:[point(0,-.25),point(0,2),point(0,5.1),point(0,10.5),point(0,17),point(0,24.2)],
 aisleRoute:[point(0,6.3),point(3.35,6.3),point(5.15,6.3),point(5.15,24.2),point(0,24.2),point(-3.35,24.2),point(-4.65,24.2),point(-4.65,6.3),point(0,6.3)]});
const potential=(x,z,pad=0)=>inRect(x,z,houseOfBilliards.lot,pad/scale);
export function insideHouseOfBilliards(x,z,h=0){
 if(!potential(x,z)||h<-.25||h>=ceiling-.1)return false;
 const [u,v]=local(x,z);return inRect(u,v,[-7.03,4.3,7.03,28.03]);
}
function blocked(x,z,h,body,pad,vehicle=false){
 if(!potential(x,z,pad)||h<-.35)return false;
 const [u,v]=local(x,z),[w,n,e,b]=shell;
 if(!vehicle&&Math.hypot(u-sign.post[0],v-sign.post[1])<.16+pad&&h<sign.bottom)return true;
 if(!vehicle&&inRect(u,v,[-sign.width/2,sign.v-sign.depth/2,sign.width/2,sign.v+sign.depth/2],pad)&&h<sign.top&&h+body>sign.bottom)return true;
 if(!inRect(u,v,shell,pad))return false;
 if(h<roof&&h+body>ceiling)return true;
 if(h>=roof)return !vehicle&&inRect(u,v,hvac,pad)&&h<4.35;
 if(u<=w+.15+pad||u>=e-.15-pad||v>=b-.15-pad)return true;
 if(v<=n+.17+pad&&Math.abs(u)>=doorHalf-pad)return true;
 if(v<n-.17-pad)return false;
 if(vehicle)return columns.some(([cu,cv])=>Math.abs(u-cu)<.24+pad&&Math.abs(v-cv)<.24+pad);
 if(h<1.19&&inRect(u,v,bar,pad))return true;
 if(columns.some(([cu,cv])=>Math.abs(u-cu)<.24+pad&&Math.abs(v-cv)<.24+pad))return true;
 if(h<.86&&stools.some(([cu,cv])=>Math.hypot(u-cu,v-cv)<.26+pad))return true;
 if(h<1.06&&inRect(u,v,bench,pad)||h<.67&&inRect(u,v,loungeTable,pad))return true;
 return h<.94&&tables.some(t=>Math.abs(u-t.u)<t.width/2+pad&&Math.abs(v-t.v)<t.depth/2+pad);
}
export const billiardsGroundBlocked=(x,z,h=0,margin=.14)=>blocked(x,z,h,1.64,margin);
export const billiardsVehicleBlocked=(x,z,h=0,body=1.55)=>blocked(x,z,h,body,.04,true);
export function billiardsHeight(x,z,previous=0){
 if(!potential(x,z))return undefined;
 if(!inRect(...local(x,z),lotLocal))return undefined;
 return Math.abs(previous)>.34||billiardsGroundBlocked(x,z,previous)?null:0;
}
export function billiardsFlightHeight(x,z,{vehicle=false}={}){
 if(!potential(x,z))return undefined;
 const [u,v]=local(x,z);
 if(vehicle)return inRect(u,v,shell)?roof:undefined;
 if(inRect(u,v,[-sign.width/2,sign.v-.17,sign.width/2,sign.v+.17])||Math.hypot(u-sign.post[0],v-sign.post[1])<.17)return sign.top;
 if(inRect(u,v,hvac))return 4.35;
 if(inRect(u,v,[-7.28,4.13,7.28,4.50]))return 4.05;
 if(inRect(u,v,shell))return roof;
 return undefined;
}
