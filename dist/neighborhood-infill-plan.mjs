import {sepulvedaCenterX,venturaCenterZ,venturaYaw} from './road-grid.mjs';

// Compact, fictional infill for the reconstruction's intentionally compressed
// neighborhood. These are scenery parcels, not claims about historical leases.
const scale=.31;
const types=['brick-shop','deco-office','spanish-office','walkup','midcentury','workshop'];
const names=['VALLEY TAILORS','PACIFIC TRAVEL','OAKS DENTAL','PALM COURT','CAMERA REPAIR','VALLEY SERVICE',
 'THE FLOWER BOX','VENTURA OPTICAL','MISSION INSURANCE','SUNSET APARTMENTS','PRINT & COPY','RADIO REPAIR',
 'VALLEY BOOKS','CRESCENT OFFICE','OAK TERRACE','THE COURTYARD','PALM DENTAL','MAPLE APARTMENTS',
 'SILVER SCREEN PHOTO','VALLEY CYCLE','CITRUS COURT','LAUREL COURT','CAMARILLO COTTAGE','OAKS COTTAGE',
 'VENTURA TRAVEL','MAGNOLIA PRINTS','RAMONA TAILORS','PALM BUNGALOWS','VALLEY TERRACE','SYCAMORE COURT',
 'OAKS DESIGN','VALLEY WORKSHOP'];
const seeds=[];
[-310,-235,-160,-85,-10,65,140,215,290].forEach((z,i)=>seeds.push({p:[585+(i%3)*5,z],yaw:Math.PI/2,style:types[i%6],sector:'Sepulveda north',frontage:'sepulveda'}));
[[720,-260],[720,-95],[730,80],[735,240]].forEach((p,i)=>seeds.push({p,yaw:Math.PI/2,style:types[(i+2)%6],sector:'Northeast back streets'}));
[1145,1240,1335,1430].forEach((z,i)=>seeds.push({p:[sepulvedaCenterX(z)+95,z],yaw:Math.PI/2,style:types[(i+1)%6],sector:'Sepulveda southeast',frontage:'sepulveda'}));
[1030,1150,1270].forEach((z,i)=>seeds.push({p:[sepulvedaCenterX(z)-95,z],yaw:-Math.PI/2,style:types[(i+3)%6],sector:'Sepulveda southwest',frontage:'sepulveda'}));
// Move these existing parcels south of the dam and its two launch corridors.
[[-760,25],[-650,25],[-760,130],[-650,130]].forEach((p,i)=>seeds.push({p,yaw:i<2?Math.PI:0,style:i%2?'spanish-office':'walkup',sector:'West of the freeway'}));
// The two western fictional shops now sit behind Genesta Park, preserving
// their identities while giving the park its requested Ventura frontage.
[-984,-898,-816].forEach((x,i)=>seeds.push({p:[x,i<2?183+i*2:venturaCenterZ(x)-85],yaw:Math.PI+venturaYaw,style:types[i],
 sector:i<2?'North of Genesta Park':'West Ventura',...(i<2?{}:{frontage:'ventura'})}));
[[-820,770],[-710,785],[-620,805]].forEach((p,i)=>seeds.push({p,yaw:0,style:i===1?'walkup':'spanish-office',sector:'Southwest residential'}));
[[70,800],[150,920]].forEach((p,i)=>seeds.push({p,yaw:0,style:i?'workshop':'midcentury',sector:'South of Ventura'}));

export function infillPoint(building,u,v){
 const c=Math.cos(building.yaw),s=Math.sin(building.yaw);
 return [building.p[0]+(c*u+s*v)/scale,building.p[1]+(-s*u+c*v)/scale];
}
export function infillLocal(building,x,z){
 const c=Math.cos(building.yaw),s=Math.sin(building.yaw),dx=(x-building.p[0])*scale,dz=(z-building.p[1])*scale;
 return [c*dx-s*dz,s*dx+c*dz];
}
const ring=(b,w,n,e,s)=>[[w,n],[e,n],[e,s],[w,s]].map(([u,v])=>infillPoint(b,u,v));
const limits=poly=>[Math.min(...poly.map(p=>p[0])),Math.min(...poly.map(p=>p[1])),Math.max(...poly.map(p=>p[0])),Math.max(...poly.map(p=>p[1]))];
export const neighborhoodBuildings=Object.freeze(seeds.map((seed,i)=>{
 const floors=['deco-office','walkup'].includes(seed.style)?2:1;
 const width=[9.4,11.2,12.0,10.6,12.8][i%5],depth=[10.4,12.0,11.4,13.2][i%4];
 const height=floors===2?6.65+(i%2)*.35:seed.style==='workshop'?4.3:3.65+(i%3)*.18;
 const b={...seed,id:'infill-'+(i+1),name:names[i],floors,width,depth,height,palette:i%6,index:i};
 b.roofHeight=height+(seed.style==='spanish-office'?1.3:seed.style==='midcentury'?1.05:seed.style==='deco-office'?.62:.40);
 b.outline=ring(b,-width/2,-depth/2,width/2,depth/2);b.bounds=limits(b.outline);
 b.lotOutline=ring(b,-width/2-.8,-depth/2-3.6,width/2+.8,depth/2+.8);
 b.awning=['brick-shop','deco-office','walkup','midcentury'].includes(seed.style);
 return Object.freeze(b);
}));
export const neighborhoodStop=Object.freeze({id:'neighborhood-street',name:'Sepulveda neighborhood storefronts',
 directoryName:'Sepulveda · neighborhood storefronts',p:[531,148],target:[593,112],height:-.11,level:0,pitch:.09,fov:66,outdoor:true,regional:true,shared:true});

export function neighborhoodGroundBlocked(x,z,h=0,bodyHeight=1.64){
 for(const b of neighborhoodBuildings){
  const [u,v]=infillLocal(b,x,z),w=b.width/2,d=b.depth/2;
  if(Math.abs(u)<=w+.25&&Math.abs(v)<=d+.25&&h<b.roofHeight+.05&&h+bodyHeight>-.05)return true;
  if(b.awning&&Math.abs(u)<w-.45&&v< -d&&v> -d-.93&&h<2.99&&h+bodyHeight>2.60)return true;
  if(b.style==='walkup'&&Math.abs(u)<w-.41&&v< -d&&v> -d-.84){
   if(h<4.01&&h+bodyHeight>3.83)return true;
   if(v< -d-.76&&h<4.98&&h+bodyHeight>3.93)return true;
  }
 }
 return false;
}
export function neighborhoodSolidHeight(x,z){
 let top;
 for(const b of neighborhoodBuildings){
  const [u,v]=infillLocal(b,x,z),w=b.width/2,d=b.depth/2;
  if(Math.abs(u)<=w+.25&&Math.abs(v)<=d+.25){
   const height=b.style==='spanish-office'?b.height+1.3*(1-Math.min(1,Math.abs(u)/w)):
    b.style==='midcentury'?b.height+.20+.85*Math.min(1,Math.abs(u)/w):b.roofHeight;
   top=Math.max(top??0,height+.05);
  }
  if(b.awning&&Math.abs(u)<w-.45&&v< -d&&v> -d-.93)top=Math.max(top??0,2.99);
  if(b.style==='walkup'&&Math.abs(u)<w-.41&&v< -d&&v> -d-.84)top=Math.max(top??0,v< -d-.76?4.98:4.01);
 }
 return top;
}
