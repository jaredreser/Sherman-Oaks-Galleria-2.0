import {venturaCenterZ,venturaYaw} from './road-grid.mjs';

// The collection uses the south Ventura curb, with fifteen cars between the
// 405 and Sepulveda and the five longest vehicles just east of the junction.
// Slots and vehicle identities remain in driving.mjs; this plan only relocates
// their parked homes. Dimensions and all progress rules stay with their owners.
const freeze=Object.freeze,metresPerGrid=.31;
const bearing=-venturaYaw,s=Math.sin(bearing),c=Math.cos(bearing);
export const vehicleCurbYaw=Math.PI/2+bearing;
export const vehicleCurbSpots=freeze([
 ['ferris-ferrari',47.020],['ecto-1',76.386],['a-team-van',107.427],
 ['tmnt-van',136.278],['kitt',164.486],['jurassic-explorer',192.661],
 ['mystery-machine',220.514],['simpsons-sedan',248.303],
 ['inspectormobile',276.059],['kaneda-bike',300.467],
 // The starter time machine is across Ventura from the entrance steps in
 // both classic malls and the rebuilt plaza, facing east with the collection.
 ['delorean',324.456],['cobra-hiss',350.989],['benny-cab',376.298],
 ['thundertank',402.445],['angelyne-corvette',429.944],
 ['batmobile-1989',772.135],['optimus-prime',636.572],
 ['lafd-truck-88',688.414],['montana-realty-van',727.860],
 // Place the helicopter behind the eastbound large vehicles so its broad
 // rotor does not cross their pullout lane. Its cabin remains curb-accessible.
 ['airwolf',589.012,6.0]
].map(([id,x,offset])=>freeze({id,x,...(offset===undefined?{}:{offset})})));
const spots=new Map(vehicleCurbSpots.map(spot=>[spot.id,spot]));
export const vehicleHomeId=home=>home?.id||(home?.profile==='DeLorean'?'delorean':null);
export function vehicleCurbHome(home){
 const spot=spots.get(vehicleHomeId(home));
 if(!spot)return home;
 const offset=spot.offset??(home.body?.halfWidth??.98)+.35;
 const p=freeze([spot.x+s*offset/metresPerGrid,venturaCenterZ(spot.x)+40-c*offset/metresPerGrid]);
 if(home.y===-.11&&home.yaw===vehicleCurbYaw&&home.p[0]===p[0]&&home.p[1]===p[1])return home;
 return freeze({...home,p,y:-.11,yaw:vehicleCurbYaw});
}
