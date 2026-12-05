// Shared east entrance to the existing basement. Placement follows Jared's
// recollection of the Sepulveda entrance in Commando; dimensions are simplified.
// Grid units are .31 m. The two-way ramp descends west from the boulevard.
export const sepulvedaParking=Object.freeze({
 start:463,apronEast:477,foot:333,cover:380,north:265,south:295,center:280,
 ceiling:-.46,roofTop:-.14,wallTop:.48
});
const d=sepulvedaParking;
export const sepulvedaParkingCut=[[d.cover,d.north],[d.start,d.north],[d.start,d.south],[d.cover,d.south]];
export const onSepulvedaParking=(x,z)=>x>=d.foot&&x<=d.apronEast&&z>=d.north&&z<=d.south;
export const coveredSepulvedaParking=(x,z)=>x>=d.foot&&x<=d.cover&&z>=d.north&&z<=d.south;
export function sepulvedaParkingFloor(x,rise){
 if(x>=d.start)return -.11*Math.min(1,(x-d.start)/(d.apronEast-d.start));
 return -rise*Math.min(1,(d.start-x)/(d.start-d.foot));
}
