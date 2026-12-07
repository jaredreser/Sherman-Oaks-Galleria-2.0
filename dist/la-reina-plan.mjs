import {venturaCenterZ} from './road-grid.mjs';

// Local metres follow the south side of Ventura. Viewed from the boulevard,
// u increases to the right and v increases toward the recessed entrance.
const grid=.31,slope=.06,norm=Math.hypot(1,slope),anchor=[1376,venturaCenterZ(1376)+55];
export function laReinaPoint(u,v){
 return [anchor[0]-(u+slope*v)/(grid*norm), anchor[1]+(v-slope*u)/(grid*norm)];
}
function local(x,z){
 const dx=(x-anchor[0])*grid/norm,dz=(z-anchor[1])*grid/norm;
 return [-dx-slope*dz,dz-slope*dx];
}
const front=[[-9.5,1.9],[-4.8,-2.25],[4.8,-2.25],[9.5,1.9]];
const outside=14,depth=26,rearWall=8.8,wingStart=1.9;
const booth={v:2.8,ru:1.04,rv:1.22};
const canopyBottom=3.86,canopyRoof=4.12;
// Curated decade programs requested for the scene. These are not a claim
// about La Reina's historical bookings or its later retail conversion.
export const laReinaPrograms=Object.freeze({
 brick:Object.freeze({era:'brick',decade:'1980s',title:'Blade Runner',year:1982,credit:'HARRISON FORD',
  source:'https://catalog.afi.com/Film/68260-Blade-Runner',presentation:'decade-themed reconstruction'}),
 photo:Object.freeze({era:'photo',decade:'1990s',title:'Jurassic Park',year:1993,credit:'STEVEN SPIELBERG',
  source:'https://www.universalpicturesathome.com/movies/jurassic-park',presentation:'decade-themed reconstruction'}),
 modern:Object.freeze({era:'modern',decade:'2000s',title:'The Dark Knight',year:2008,credit:'A CHRISTOPHER NOLAN FILM',
  source:'https://www.legendary.com/film/thedarkknight/',presentation:'decade-themed reconstruction'})
});
export const laReinaProgramForEra=era=>laReinaPrograms[era]??laReinaPrograms.photo;
export const laReinaPlan=Object.freeze({
 id:'la-reina-theatre',name:'La Reina Theatre',anchor,front,outside,depth,rearWall,wingStart,booth,canopyBottom,canopyRoof,
 visitorStop:{id:'la-reina-theatre',name:'La Reina Theatre',directoryName:'La Reina Theatre · Ventura Boulevard',level:0,height:-.11,
  p:laReinaPoint(4,-24),target:laReinaPoint(0,2),pitch:.15,fov:66,outdoor:true,regional:true}
});
const potential=(x,z)=>x>1320&&x<1432&&z>656&&z<770;
const canopyFront=u=>-2.25+Math.max(0,Math.abs(u)-4.8)*(4.15/4.7);
const throat=v=>9.5-(v-wingStart)*(3.05/(rearWall-wingStart));
const inMarquee=(u,v)=>Math.abs(u)<=9.5&&v>=canopyFront(u)&&v<=rearWall;
const wing=(u,v)=>Math.abs(u)<=outside&&v>=wingStart&&v<rearWall&&Math.abs(u)>=throat(v);
const hall=(u,v)=>Math.abs(u)<=outside&&v>=rearWall&&v<=depth;
const inBooth=(u,v,pad=0)=>(u/(booth.ru+pad))**2+((v-booth.v)/(booth.rv+pad))**2<=1;
function groundBlocked(u,v,pad=0){return hall(u,v)||wing(u,v)||inBooth(u,v,pad)}
export function laReinaCanopyCeiling(x,z){
 if(!potential(x,z))return undefined;
 const [u,v]=local(x,z);return inMarquee(u,v)?canopyBottom:undefined;
}
export function laReinaVehicleBlocked(x,z,bodyHeight=1.5){
 if(!potential(x,z))return false;
 const [u,v]=local(x,z);return groundBlocked(u,v)||(bodyHeight+.045>canopyBottom&&inMarquee(u,v));
}
export function laReinaHeight(x,z,previous=0){
 if(!potential(x,z))return undefined;
 const [u,v]=local(x,z);
 if(Math.abs(u)>outside+.9||v< -4.5||v>depth+.45)return undefined;
 return Math.abs(previous)>.34||groundBlocked(u,v,.15)?null:0;
}
export function laReinaSolidHeight(x,z,original=false){
 if(!potential(x,z))return undefined;
 const [u,v]=local(x,z);let top;
 if(hall(u,v))top=9.45;
 if(wing(u,v))top=6.12;
 if(inMarquee(u,v))top=Math.max(top??0,canopyRoof);
 if(Math.abs(u)<=9.56){
  const d=v-canopyFront(u);
  if(d>=-.12&&d<=.36)top=Math.max(top??0,Math.abs(u)<=4.92?10.08:9.88-1.7*(Math.abs(u)-4.8)/4.7);
 }
 if(original&&u>=-12.7&&u<=-11.55&&v>=1.6&&v<=3.98)top=16.2;
 return top;
}
