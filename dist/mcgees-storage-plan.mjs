import {venturaCenterZ,venturaYaw} from './road-grid.mjs';

// Local metres east along Ventura (u), then north from its curb (v).
const centerX=1282,centerZ=venturaCenterZ(centerX)-40,scale=.31;
const c=Math.cos(venturaYaw),s=-Math.sin(venturaYaw);
const point=(u,v)=>[centerX+(c*u+s*v)/scale,centerZ+(s*u-c*v)/scale];
function local(x,z){
 const dx=(x-centerX)*scale,dz=(z-centerZ)*scale;
 return [c*dx+s*dz,s*dx-c*dz];
}
const rectangle=([w,f,e,b])=>[[w,f],[e,f],[e,b],[w,b]].map(([u,v])=>point(u,v));
const inRect=(u,v,[w,f,e,b])=>u>=w&&u<=e&&v>=f&&v<=b;
const shell=[-8.40,5.55,8.40,30.1],lotLocal=[-12.05,0,12.40,33.55];
const lotOutline=rectangle(lotLocal),xs=lotOutline.map(p=>p[0]),zs=lotOutline.map(p=>p[1]);
const roof=17.48,signBase=19.18,signTop=25.22,signCenter=[-4.10,7.85];
const signAlong=[.84,-Math.sqrt(1-.84**2)],signNormal=[signAlong[1],-signAlong[0]];
const signPoint=(u,v)=>[signCenter[0]+signAlong[0]*u+signNormal[0]*v,signCenter[1]+signAlong[1]*u+signNormal[1]*v];
const sign={center:signCenter,point:signPoint,width:10.72,base:signBase,height:signTop,p:point(...signCenter)};
const palm=[-8.90,2.60,11.55],entrance=point(-4.05,5.29);
const awnings=[[-7.42,3.68,-1.25,5.57],[2.65,3.90,7.41,5.57]];
const visitorStop={id:'mcgees-storage',name:'McGee’s Self Storage',directoryName:'McGee’s Self Storage · Ventura Boulevard',
 p:point(-20,-18.7),target:point(-.7,7.0),level:0,height:-.11,pitch:.255,fov:54,outdoor:true,regional:true};
export const mcgeesStorage=Object.freeze({id:visitorStop.id,name:visitorStop.name,visitorStop,point,shell,
 lot:[Math.min(...xs),Math.min(...zs),Math.max(...xs),Math.max(...zs)],lotLocal,lotOutline,buildingOutline:rectangle(shell),
 entrance,walkRoute:[point(-1.2,-.85),point(-1.2,1.36),point(-4.05,3.01),entrance],roofSample:point(0,21),roof,
 sign,signSample:sign.p,signTop,palm,awnings});
function signHeight(u,v){
 const dx=u-signCenter[0],dz=v-signCenter[1],across=dx*signAlong[0]+dz*signAlong[1],depth=dx*signNormal[0]+dz*signNormal[1];
 if(Math.abs(across)<5.36&&Math.abs(depth)<.16)return signTop;
 if(Math.abs(across)<4.70&&depth>=-2.18&&depth<=-.20)
  return roof+(signTop-.32-roof)*Math.min(1,Math.max(0,(depth+2.18)/1.78));
 return undefined;
}
function obstructs(x,z,h,body,vehicle=false){
 if(!inRect(x,z,mcgeesStorage.lot)||h<-.36)return false;
 const [u,v]=local(x,z);
 if(inRect(u,v,shell)&&h<roof)return true;
 if(!vehicle&&Math.hypot(u-palm[0],v-palm[1])<.25&&h<palm[2])return true;
 if(!vehicle&&Math.abs(u+8.73)<.11&&Math.abs(Math.abs(v-20.72)-2.315)<.11&&h<1.02)return true;
 if(inRect(u,v,[-9.52,18.20,-8.4,23.24])&&h<3.92&&h+body>3.40)return true;
 return h<3.43&&h+body>2.52&&awnings.some(bounds=>inRect(u,v,bounds));
}
export const mcgeesGroundBlocked=(x,z,h=0)=>obstructs(x,z,h,1.64);
export const mcgeesVehicleBlocked=(x,z,h=0,body=1.55)=>obstructs(x,z,h,body,true);
export function mcgeesFlightHeight(x,z,{vehicle=false}={}){
 if(!inRect(x,z,mcgeesStorage.lot))return undefined;
 const [u,v]=local(x,z);
 const signHeightHere=signHeight(u,v);
 if(!vehicle&&signHeightHere!==undefined)return signHeightHere;
 if(inRect(u,v,shell))return roof;
 if(inRect(u,v,[-9.52,18.20,-8.4,23.24]))return 3.92;
 if(awnings.some(bounds=>inRect(u,v,bounds)))return 3.43;
 if(!vehicle&&Math.hypot(u-palm[0],v-palm[1])<2.22)return palm[2]+.38;
 return undefined;
}
