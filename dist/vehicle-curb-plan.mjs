import {venturaCenterZ,venturaYaw,sepulvedaCenterX} from './road-grid.mjs';
import {fireStationPlan} from './fire-station-plan.mjs';
import {vanNuysAirport} from './van-nuys-airport-plan.mjs';
import {fashionSquareFerrariParking} from './fashion-square-plan.mjs';
import {basinRecreation} from './sepulveda-basin-plan.mjs';
import {montanaVanSpec} from './montana-bank-plan.mjs';
import {angelyneCorvetteSpec} from './angelyne-corvette-plan.mjs';

// The former curb collection now belongs to landmark parking across the map.
// Preserve these exports, saved fleet slots and identities for existing users.
// The DeLorean alone retains its familiar south Ventura entrance position.
const freeze=Object.freeze,M=.31,bearing=-venturaYaw,s=Math.sin(bearing),c=Math.cos(bearing);
export const vehicleCurbYaw=Math.PI/2+bearing;
const southCurb=(x,width)=>({p:[x+s*(width+.35)/M,venturaCenterZ(x)+40-c*(width+.35)/M],y:-.11,yaw:vehicleCurbYaw});
const northCurb=(x,width)=>({p:[x-s*(width+.35)/M,venturaCenterZ(x)-40+c*(width+.35)/M],y:-.11,yaw:vehicleCurbYaw-Math.PI});
const picnic=basinRecreation.picnicParking;
const homes=[
 ['ferris-ferrari',{p:fashionSquareFerrariParking.p,yaw:fashionSquareFerrariParking.yaw}],
 ['ecto-1',{p:[400,-740],yaw:Math.PI}],
 ['a-team-van',{p:[1000,-976],yaw:Math.PI}],
 ['tmnt-van',{p:[(picnic[0]+picnic[2])/2,(picnic[1]+picnic[3])/2],yaw:Math.PI/2}],
 ['kitt',{p:[-140,421],yaw:Math.PI}],
 ['jurassic-explorer',{p:[-1030,-585],yaw:0}],
 ['mystery-machine',northCurb(-1420,1.21)],
 ['simpsons-sedan',{p:[-1076,1280],y:-.11,yaw:0}],
 ['inspectormobile',southCurb(-840,1.12)],
 ['kaneda-bike',{p:[1475,-1300],yaw:Math.PI}],
 ['delorean',southCurb(324.456,.98)],
 ['cobra-hiss',{p:[725,-1990],yaw:Math.PI}],
 ['benny-cab',southCurb(1340,.98)],
 ['thundertank',{p:[998,-2240],yaw:-Math.PI/2}],
 ['angelyne-corvette',angelyneCorvetteSpec],
 ['batmobile-1989',{p:[sepulvedaCenterX(850)+38-(1.26+.35)/M,850],y:-.11,yaw:0}],
 ['optimus-prime',{p:[620,-1830],yaw:Math.PI}],
 ['lafd-truck-88',fireStationPlan.truckHome],
 ['montana-realty-van',montanaVanSpec],
 ['airwolf',{p:vanNuysAirport.airwolfPad,yaw:Math.PI/4}]
];
export const vehicleCurbSpots=freeze(homes.map(([id,home])=>freeze({id,p:freeze([...home.p]),x:home.p[0],y:home.y??0,yaw:home.yaw})));
const spots=new Map(vehicleCurbSpots.map(spot=>[spot.id,spot]));
export const vehicleHomeId=home=>home?.id||(home?.profile==='DeLorean'?'delorean':null);
export function vehicleCurbHome(home){
 const spot=spots.get(vehicleHomeId(home));
 if(!spot)return home;
 if(home.y===spot.y&&home.yaw===spot.yaw&&home.p?.[0]===spot.p[0]&&home.p?.[1]===spot.p[1])return home;
 return freeze({...home,p:spot.p,y:spot.y,yaw:spot.yaw});
}
