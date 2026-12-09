// One shared switch keeps the secret houses, their physical surfaces and the
// exploration journal in agreement. The controller restores this from the
// existing discovery save before constructing the world.
import {hayvenhurstHouse} from './hayvenhurst-house-plan.mjs';
import {hayvenhurstRanch} from './hayvenhurst-ranch-plan.mjs';
import {hayvenhurstEndHouse} from './hayvenhurst-end-house-plan.mjs';
const F=Object.freeze,M=.31;
export const hayvenhurstRevealId='open-hayvenhurst-mailbox';
export const hayvenhurstHouseIds=F(['hayvenhurst-house','hayvenhurst-ranch','hayvenhurst-end-house']);
let revealed=false;
export const isHayvenhurstRevealed=()=>revealed;
export function setHayvenhurstRevealed(value){
 const next=!!value,changed=next!==revealed;revealed=next;return changed;
}
const p=F([-1025.5,1349]);
const part=(id,w,d,bottom,top,dx=0,dz=0)=>F({id,bounds:F([
 p[0]+(dx-w/2)/M,p[1]+(dz-d/2)/M,p[0]+(dx+w/2)/M,p[1]+(dz+d/2)/M
]),bottom,top});
export const hayvenhurstMailbox=F({
 id:'hayvenhurst-mailbox',name:'Hayvenhurst mailbox',p,groundHeight:0,radiusMetres:2.8,
 // The front faces north along the street. The player approaches from the
 // asphalt west of this curb, safely outside all three revealed parcels.
 facing:'north',approach:F([-1033,1349]),
 parts:F([
  part('post',.16,.16,0,1.05),
  part('mailbox',.58,.80,.86,1.35),
  part('red-flag',.07,.20,1.13,1.53,.325,.06),
  part('nameplate',1.18,.045,.51,.69,0,-.43)
 ])
});
const atPart=(x,z,part,margin=0)=>x>=part.bounds[0]-margin/M&&x<=part.bounds[2]+margin/M&&
 z>=part.bounds[1]-margin/M&&z<=part.bounds[3]+margin/M;
export function hayvenhurstMailboxBlocked(x,z,y=0,bodyHeight=1.64,margin=.12){
 return hayvenhurstMailbox.parts.some(part=>atPart(x,z,part,margin)&&y<part.top-.015&&y+bodyHeight>part.bottom+.015);
}
export function hayvenhurstMailboxSolidHeight(x,z){
 let h;
 for(const part of hayvenhurstMailbox.parts)if(atPart(x,z,part))h=Math.max(h??-Infinity,part.top);
 return h;
}
// Empty secret parcels cannot acquire future smash holes before they exist.
// Keep the required mailbox intact after reveal as well. A margin lets the
// destruction grid protect every cell that overlaps one of these footprints.
const secretBounds=F([hayvenhurstHouse,hayvenhurstRanch,hayvenhurstEndHouse]
 .flatMap(site=>[site.bounds,site.driveway.bounds,site.approach.bounds]));
export const hayvenhurstMailboxProtectedAt=(x,z,margin=0)=>hayvenhurstMailbox.parts.some(part=>atPart(x,z,part,margin));
export function hayvenhurstUncutAt(x,z,margin=0){
 if(hayvenhurstMailboxProtectedAt(x,z,margin))return true;
 return !revealed&&secretBounds.some(b=>x>=b[0]-margin/M&&x<=b[2]+margin/M&&z>=b[1]-margin/M&&z<=b[3]+margin/M);
}
