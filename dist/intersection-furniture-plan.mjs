import {venturaPoint,venturaYaw} from './road-grid.mjs';
import {gelsonsPoint} from './gelsons-market-plan.mjs';
import {carWashPoint} from './encino-car-wash-plan.mjs';
import {encinoIhop} from './encino-ihop-plan.mjs';
import {mcgeesStorage} from './mcgees-storage-plan.mjs';
import {laReinaPoint} from './la-reina-plan.mjs';
import {mobilWorldPoint} from './mobil-station-plan.mjs';

// Phones sit on the building side of each sidewalk. All
// measurements below are metres except the shared, north-up plan coordinates.
// Keep the broad crossing mouths, store doors and modern plaza stair feet open.
const SCALE=.31;
const item=(id,corner,p,yaw,width,depth,height,ventura=false)=>Object.freeze({
 id,corner,p:Object.freeze(ventura?venturaPoint(p):p),
 yaw:yaw+(ventura?venturaYaw:0),width,depth,height
});
// The open face of each telephone and the collection slot of each box point
// along local +Z. Keep just two of each at Ventura and Sepulveda.
const south=venturaYaw,north=Math.PI+venturaYaw,east=Math.PI/2,west=-Math.PI/2;
const phone=(id,location,p,yaw)=>item(id,location,p,yaw,.86,.54,2.11);
const mailbox=(id,location,p,yaw)=>item(id,location,p,yaw,.76,.70,1.45);
export const intersectionPayphones=Object.freeze([
 phone('payphone-ne-ventura','northeast',[590,470.4],south),
 phone('payphone-sw-sepulveda','southwest',[450.4,674],east),
 phone('payphone-gelsons','Gelson’s Market',gelsonsPoint(16.6,3.65),north),
 phone('payphone-car-wash','Encino Center Car Wash',carWashPoint(-3.2,11.95),north),
 phone('payphone-ihop','IHOP',encinoIhop.point(-8.94,4.85),south),
 phone('payphone-marriott','Courtyard Marriott',[-198,463.3],south),
 phone('payphone-fire-station','Fire Station 88',[407,-1072],east),
 phone('payphone-777','777 Motor Inn',[446.7,-136],east),
 phone('payphone-mobil','Mobil',mobilWorldPoint([400.1,892]),west),
 phone('payphone-mcgees','McGee’s Self Storage',mcgeesStorage.point(.65,4.95),south)
]);
export const intersectionMailboxes=Object.freeze([
 mailbox('mailbox-nw','northwest',[456,437],east),
 mailbox('mailbox-se','southeast',[547,647],west),
 mailbox('mailbox-seven-eleven','7-Eleven by the Marriott',[-382,451.7],south),
 mailbox('mailbox-la-reina','La Reina Theatre',laReinaPoint(12.25,1.1),north)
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
