import {venturaPoint} from './road-grid.mjs';

// Shared, lightweight geometry for the express lift and observation roof.
// Positions use the existing 0.31-metre mall tracing grid; elevations are metres.
const scale=.31;
const fromJunction=([east,south])=>venturaPoint([501+east/scale,569+south/scale]);
const outline=[[50.8,15.7],[80,15.7],[81.7,17.5],[81.6,38.7],[76,44.4],
 [67.5,44.2],[61.8,49.8],[50.7,49.5],[25.7,49.7],[23.5,47.3],[23.4,25.8],
 [29,20.3],[45.3,20.4]].map(fromJunction);
const garage=[[25.7,49.7],[50.7,49.5],[61.8,49.8],[67.5,44.2],[76,44.4],
 [76,125],[38.5,125],[38.5,98],[25.7,98]].map(fromJunction);
const xs=outline.map(p=>p[0]),zs=outline.map(p=>p[1]);
const bounds=[Math.min(...xs),Math.min(...zs),Math.max(...xs),Math.max(...zs)];
const center=[(bounds[0]+bounds[2])/2,(bounds[1]+bounds[3])/2];
const lobbyOutline=outline.map(p=>p.map((v,i)=>center[i]+(v-center[i])*.965));
const front=lobbyOutline[0].map((v,i)=>(v+lobbyOutline[1][i])/2);
const dx=lobbyOutline[1][0]-lobbyOutline[0][0],dz=lobbyOutline[1][1]-lobbyOutline[0][1],length=Math.hypot(dx,dz);
const tangent=[dx/length,dz/length],inward=[-tangent[1],tangent[0]];
export const towerPoint=(across,depth)=>[front[0]+(tangent[0]*across+inward[0]*depth)/scale,
 front[1]+(tangent[1]*across+inward[1]*depth)/scale];
export function towerLocal(x,z){
 const dx=(x-front[0])*scale,dz=(z-front[1])*scale;
 return [dx*tangent[0]+dz*tangent[1],dx*inward[0]+dz*inward[1]];
}
export const towerRect=(left,north,right,south)=>[
 towerPoint(left,north),towerPoint(right,north),towerPoint(right,south),towerPoint(left,south)
];
const roofRail=outline.map(p=>p.map((v,i)=>center[i]+(v-center[i])*.982));
const roofHeight=91.8,entrancePoint=towerPoint(0,-2.6),liftCenter=towerPoint(0,8);
const roofExitPoint=[610,645.5];
export const executiveTower={outline,garage,bounds,lobbyOutline,front,tangent,inward,roofRail,
 roofHeight,lobbyHeight:0,liftCenter,entrancePoint,roofExitPoint,rideSeconds:2.8,
 lobbyWidth:5,lobbyDepth:10,cabinWidth:3.4,cabinDepth:3.2,doorWidth:3.4,
 cabinOpening:towerRect(-1.7,6.4,1.7,9.6)};
export const towerEntranceStop={id:'tower-entrance',name:'Valley Executive Tower entrance',
 directoryName:'Executive Tower · express elevator entrance',level:0,height:0,
 p:entrancePoint,target:towerPoint(0,4),pitch:.025,fov:69,outdoor:true,tower:true};
export const towerLobbyStop={id:'tower-lobby',name:'Executive Tower express elevator',
 directoryName:'Executive Tower · lobby elevator',level:0,height:0,
 p:towerPoint(0,5.1),target:liftCenter,pitch:.015,fov:69,outdoor:true,tower:true};
export const towerRoofStop={id:'tower-overlook',name:'Bird’s-eye view · Executive Tower',
 directoryName:'Bird’s-eye view · Executive Tower roof',level:0,height:roofHeight,
 p:roofExitPoint,target:[210,180],pitch:-.42,fov:74,outdoor:true,tower:true};

function contains(x,z,path){
 let odd=false;
 for(let i=0,j=path.length-1;i<path.length;j=i++){
  const [ax,az]=path[i],[bx,bz]=path[j];
  if((az>z)!==(bz>z)&&x<(bx-ax)*(z-az)/(bz-az)+ax)odd=!odd;
 }
 return odd;
}
function edgeDistance(x,z,a,b){
 const dx=b[0]-a[0],dz=b[1]-a[1],u=Math.max(0,Math.min(1,((x-a[0])*dx+(z-a[1])*dz)/(dx*dx+dz*dz)));
 return Math.hypot(x-a[0]-dx*u,z-a[1]-dz*u)*scale;
}
function cabinWalls(u,v){
 if(v<5.82||v>10.18||Math.abs(u)>2.18)return false;
 return Math.abs(u)>1.52&&v>6.25||v>9.47||Math.abs(u)>1.42&&v>=5.82&&v<=6.27;
}
export function atExecutiveLift(x,z,h){
 if(Math.min(Math.abs(h),Math.abs(h-roofHeight))>.35)return false;
 const [u,v]=towerLocal(x,z);
 return Math.abs(u)<2.05&&v>=4.65&&v<=9.45;
}
export function executiveTowerHeight(x,z,previous){
 const [u,v]=towerLocal(x,z);
 const doorway=Math.abs(u)<1.45&&v>=-.9&&v<=.45;
 const onFootprint=contains(x,z,outline);
 if(!onFootprint&&!doorway)return undefined;
 if(Math.abs(previous-roofHeight)<.34){
  if(!contains(x,z,roofRail)||roofRail.some((a,i)=>edgeDistance(x,z,a,roofRail[(i+1)%roofRail.length])<.34))return null;
  return cabinWalls(u,v)?null:roofHeight;
 }
 if(Math.abs(previous)>.34)return null;
 if(doorway)return 0;
 if(v<0||v>9.46||Math.abs(u)>2.25||cabinWalls(u,v))return null;
 return 0;
}
