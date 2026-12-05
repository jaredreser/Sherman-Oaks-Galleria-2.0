import {venturaPoint} from './road-grid.mjs';

// Phones sit on the building side of each sidewalk. All
// measurements below are metres except the shared, north-up plan coordinates.
// Keep the broad crossing mouths, store doors and modern plaza stair feet open.
const SCALE=.31;
const venturaYaw=-Math.atan(.06);
const item=(id,corner,p,yaw,width,depth,height,ventura=false)=>Object.freeze({
 id,corner,p:Object.freeze(ventura?venturaPoint(p):p),
 yaw:yaw+(ventura?venturaYaw:0),width,depth,height
});
export const intersectionPayphones=Object.freeze([
 // The northwest pair fits the gap between the two rebuilt plaza stairs.
 // Local +Z is the open hood, facing its street in both mall layouts.
 item('payphone-nw-ventura-1','northwest',[374.6,504.8],venturaYaw,.86,.54,2.11),
 item('payphone-nw-ventura-2','northwest',[379.1,505.8],venturaYaw,.86,.54,2.11),
 item('payphone-nw-sepulveda','northwest',[449.2,322],Math.PI/2,.86,.54,2.11),
 item('payphone-ne-sepulveda','northeast',[580.6,435],-Math.PI/2,.86,.54,2.11),
 item('payphone-ne-ventura','northeast',[600,470.4],venturaYaw,.86,.54,2.11),
 item('payphone-sw-ventura-1','southwest',[380,636.6],Math.PI+venturaYaw,.86,.54,2.11),
 item('payphone-sw-ventura-2','southwest',[385,636.6],Math.PI+venturaYaw,.86,.54,2.11),
 item('payphone-sw-sepulveda','southwest',[450.4,674],Math.PI/2,.86,.54,2.11),
 item('payphone-se-sepulveda','southeast',[574.1,683],-Math.PI/2,.86,.54,2.11),
 item('payphone-se-ventura','southeast',[684,628],Math.PI+venturaYaw,.86,.54,2.11)
]);
export const intersectionMailboxes=Object.freeze([
 item('mailbox-nw','northwest',[457,410],-Math.PI/2,.76,.70,1.45),
 item('mailbox-ne','northeast',[621,522],Math.PI,.76,.70,1.45,true),
 item('mailbox-sw','southwest',[427,617],0,.76,.70,1.45,true),
 item('mailbox-se','southeast',[547,647],Math.PI/2,.76,.70,1.45)
]);
export const intersectionStreetlights=Object.freeze([
 item('streetlight-nw-ventura','northwest',[305,524],0,.32,.32,7.30,true),
 item('streetlight-nw-sepulveda','northwest',[456,449],Math.PI/2,.32,.32,7.30),
 item('streetlight-ne-ventura','northeast',[629,524],0,.32,.32,7.30,true),
 item('streetlight-ne-sepulveda','northeast',[546,458],-Math.PI/2,.32,.32,7.30),
 item('streetlight-sw-ventura','southwest',[438,616],Math.PI,.32,.32,7.30,true),
 item('streetlight-se-ventura','southeast',[590,616],Math.PI,.32,.32,7.30,true)
]);
export const intersectionFurnitureSolids=Object.freeze([
 ...intersectionPayphones.map(p=>Object.freeze({...p,kind:'payphone'})),
 ...intersectionMailboxes.map(p=>Object.freeze({...p,kind:'mailbox'})),
 ...intersectionStreetlights.map(p=>Object.freeze({...p,kind:'streetlight'}))
]);

// This check belongs only to pedestrian ground support. The driving model
// intentionally keeps its existing permissive treatment of sidewalk fixtures.
export function intersectionFurnitureBlocked(x,z,y=0,margin=.12){
 if(Math.abs(y)>.34)return false;
 return intersectionFurnitureSolids.some(p=>{
  const dx=(x-p.p[0])*SCALE,dz=(z-p.p[1])*SCALE;
  if(p.kind==='streetlight')return dx*dx+dz*dz<(.16+margin)**2;
  const c=Math.cos(p.yaw),s=Math.sin(p.yaw);
  return Math.abs(dx*c-dz*s)<p.width/2+margin&&
   Math.abs(dx*s+dz*c)<p.depth/2+margin;
 });
}
