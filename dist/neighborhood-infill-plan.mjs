import {sepulvedaCenterX,venturaCenterZ,venturaYaw} from './road-grid.mjs';

// Compact infill for the reconstruction's intentionally compressed neighborhood.
// The three requested retail conversions share the same closed scenery contract;
// their locations are game placements, not claims about historical leases.
const scale=.31;
const types=['brick-shop','deco-office','spanish-office','walkup','midcentury','workshop'];
const names=['Cea-Lo L.A. Soul Food','PACIFIC TRAVEL','OAKS DENTAL','PALM COURT','CAMERA REPAIR','VALLEY SERVICE',
 'THE FLOWER BOX','VENTURA OPTICAL','MISSION INSURANCE','SUNSET APARTMENTS','PRINT & COPY','RADIO REPAIR',
 'VALLEY BOOKS','CRESCENT OFFICE','OAK TERRACE','THE COURTYARD','PALM DENTAL','MAPLE APARTMENTS',
 'SILVER SCREEN PHOTO','VALLEY CYCLE','CITRUS COURT','LAUREL COURT','CAMARILLO COTTAGE','OAKS COTTAGE',
 'CVS','FedEx','Marshalls','PALM BUNGALOWS','VALLEY TERRACE','SYCAMORE COURT',
 'OAKS DESIGN','VALLEY WORKSHOP'];
const seeds=[];
[-310,-235,-160,-85,-10,65,140,215,290].forEach((z,i)=>seeds.push({p:[585+(i%3)*5,z],yaw:Math.PI/2,style:types[i%6],sector:'Sepulveda north',frontage:'sepulveda'}));
// Requested restaurant identity at the existing Sepulveda storefront. This
// is an interpretive game placement, retaining the same closed scenery shell.
seeds[0].category='restaurant';
[[720,-260],[720,-95],[730,80],[735,240]].forEach((p,i)=>seeds.push({p,yaw:Math.PI/2,style:types[(i+2)%6],sector:'Northeast back streets'}));
[1145,1240,1335,1430].forEach((z,i)=>seeds.push({p:[sepulvedaCenterX(z)+95,z],yaw:Math.PI/2,style:types[(i+1)%6],sector:'Sepulveda southeast',frontage:'sepulveda'}));
[1030,1150,1270].forEach((z,i)=>seeds.push({p:[sepulvedaCenterX(z)-95,z],yaw:-Math.PI/2,style:types[(i+3)%6],sector:'Sepulveda southwest',frontage:'sepulveda'}));
// Keep the north jump's straight acceleration corridor open. Laurel Court
// and Oaks Cottage move beside the retained western homes; their old lots
// remain seed reservations so this cannot reshuffle the district's palms.
[[-760,25],[-855,25],[-760,130],[-855,130]].forEach((p,i)=>seeds.push({p,
 ...(i%2?{plantingP:[-650,p[1]]}:{}),yaw:i<2?Math.PI:0,
 style:i%2?'spanish-office':'walkup',sector:'West of the freeway'}));
// The former park-side shops retain their stable identities. Their retail
// replacements below now meet Ventura after the park moves west of 16501.
[-984,-898,-816].forEach((x,i)=>seeds.push({p:[x,i<2?183+i*2:venturaCenterZ(x)-85],yaw:Math.PI+venturaYaw,style:types[i],
 sector:i<2?'North of Genesta Park':'West Ventura',...(i<2?{}:{frontage:'ventura'})}));
[[-820,770],[-710,785],[-620,805]].forEach((p,i)=>seeds.push({p,yaw:0,style:i===1?'walkup':'spanish-office',sector:'Southwest residential'}));
[[70,800],[150,920]].forEach((p,i)=>seeds.push({p,yaw:0,style:i?'workshop':'midcentury',sector:'South of Ventura'}));
// Jared's named apartment addition fills the clear parcel between Mission
// Insurance and Union Bank Plaza. Retain every prior seed and atlas index.
seeds.push({id:'the-madison',name:'The Madison',p:[604,345],yaw:Math.PI/2,
 style:'walkup',sector:'Sepulveda north',frontage:'sepulveda',width:15,depth:12,
 height:6.85,floors:2,residential:true,palette:3});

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
// A level 6.6 m forecourt reaches the existing north curb. Front-facing local
// -v points south toward Ventura, keeping signs, closed doors and access aligned.
const venturaStore=(x,depth)=>({p:[x,venturaCenterZ(x)-40-(depth/2+6.6)*Math.hypot(1,.06)/scale],
 frontage:'ventura',sector:'Ventura Boulevard',frontageDepth:6.6});
const retailConversions={
 25:{retailId:'cvs',brand:'cvs',...venturaStore(-975,20),width:20,depth:20,height:6.1,signHeight:1.85,viewDistance:9,fov:78},
 26:{retailId:'fedex',brand:'fedex',...venturaStore(-898,14),width:13,depth:14,height:4.8,signHeight:1.2,viewDistance:9,fov:68},
 27:{retailId:'marshalls',brand:'marshalls',p:[-780,venturaCenterZ(-780)-105],width:26,depth:20,height:6.4,signHeight:2.3,viewDistance:10,fov:84}
};
export const neighborhoodBuildings=Object.freeze(seeds.map((seed,i)=>{
 const retail=retailConversions[i+1],style=retail?'retail-store':seed.style;
 const floors=seed.floors??(!retail&&['deco-office','walkup'].includes(style)?2:1);
 const width=retail?.width??seed.width??[9.4,11.2,12.0,10.6,12.8][i%5],depth=retail?.depth??seed.depth??[10.4,12.0,11.4,13.2][i%4];
 const height=retail?.height??seed.height??(floors===2?6.65+(i%2)*.35:style==='workshop'?4.3:3.65+(i%3)*.18);
 const b={...seed,...retail,style,id:seed.id??'infill-'+(i+1),name:seed.name??names[i],floors,width,depth,height,palette:seed.palette??i%6,index:i};
 b.roofHeight=height+(style==='spanish-office'?1.3:style==='midcentury'?1.05:style==='deco-office'?.62:.40);
 b.outline=ring(b,-width/2,-depth/2,width/2,depth/2);b.bounds=limits(b.outline);
 b.lotOutline=ring(b,-width/2-.8,-depth/2-(b.frontageDepth??3.6),width/2+.8,depth/2+.8);
 if(b.plantingP)b.plantingLotOutline=ring({...b,p:b.plantingP},-width/2-.8,-depth/2-(b.frontageDepth??3.6),width/2+.8,depth/2+.8);
 b.awning=['brick-shop','deco-office','walkup','midcentury'].includes(style);
 if(retail){
  b.signWidth=b.signHeight*508/60;
  b.discoveryPoint=Object.freeze(infillPoint(b,0,-depth/2-3));
  if(b.frontageDepth){
   b.frontageWalkRoute=Object.freeze([infillPoint(b,0,-depth/2-b.frontageDepth-5.8),infillPoint(b,0,-depth/2-.65)]);
   b.frontageDriveRoute=Object.freeze([infillPoint(b,0,-depth/2-b.frontageDepth-5.8),infillPoint(b,0,-depth/2-4.8)]);
  }
  b.visitorStop=Object.freeze({id:b.retailId,name:b.name,directoryName:b.name+' · '+b.sector,
   p:Object.freeze(infillPoint(b,0,-depth/2-b.viewDistance)),target:Object.freeze(infillPoint(b,0,-depth/2)),
   height:0,level:0,pitch:.14,fov:b.fov,outdoor:true,regional:true,shared:true});
 }
 if(b.residential)b.visitorStop=Object.freeze({id:b.id,name:b.name,directoryName:b.name+' · Sepulveda apartments',
  p:Object.freeze(infillPoint(b,0,-depth/2-12)),target:Object.freeze(infillPoint(b,0,-depth/2)),
  height:0,level:0,pitch:.12,fov:62,outdoor:true,regional:true,shared:true});
 return Object.freeze(b);
}));
export const madisonApartments=neighborhoodBuildings.find(b=>b.id==='the-madison');
export const neighborhoodRetailStores=Object.freeze(neighborhoodBuildings.filter(b=>b.retailId)
 .map(b=>Object.freeze({...b,id:b.retailId,infillId:b.id,buildingOutline:b.outline})));
export const neighborhoodRetailStops=Object.freeze(neighborhoodRetailStores.map(b=>b.visitorStop));
export const neighborhoodStop=Object.freeze({id:'neighborhood-street',name:'Sepulveda neighborhood storefronts',
 directoryName:'Sepulveda · neighborhood storefronts',p:[531,148],target:[593,112],height:-.11,level:0,pitch:.09,fov:66,outdoor:true,regional:true,shared:true});

// Include the padded walls, projecting awnings and walkup balconies before
// rejecting distant flight probes. Their largest local corner extension is
// sqrt(.25² + .93²) metres, so 1.1 m also covers every building rotation.
const flightBounds=neighborhoodBuildings.map(b=>{
 const m=1.1/scale,[w,n,e,s]=b.bounds;return [w-m,n-m,e+m,s+m];
});

export function neighborhoodGroundBlocked(x,z,h=0,bodyHeight=1.64,vehicle=false){
 for(const b of neighborhoodBuildings){
  const [u,v]=infillLocal(b,x,z),w=b.width/2,d=b.depth/2;
  if(Math.abs(u)<=w+.25&&Math.abs(v)<=d+.25&&h<b.roofHeight+.05&&h+bodyHeight>-.05)return true;
  if(b.awning&&Math.abs(u)<w-.45&&v< -d&&v> -d-.93&&h<2.99&&h+bodyHeight>2.60)return true;
  if(b.style==='walkup'&&Math.abs(u)<w-.41&&v< -d&&v> -d-.84){
   if(h<4.01&&h+bodyHeight>3.83)return true;
   if(!vehicle&&v< -d-.76&&h<4.98&&h+bodyHeight>3.93)return true;
  }
 }
 return false;
}
export function neighborhoodSolidHeight(x,z,{vehicle=false}={}){
 let top;
 for(let i=0;i<neighborhoodBuildings.length;i++){
  const bounds=flightBounds[i];
  if(x<bounds[0]||x>bounds[2]||z<bounds[1]||z>bounds[3])continue;
  const b=neighborhoodBuildings[i];
  const [u,v]=infillLocal(b,x,z),w=b.width/2,d=b.depth/2;
  if(Math.abs(u)<=w+.25&&Math.abs(v)<=d+.25){
   const height=b.style==='spanish-office'?b.height+1.3*(1-Math.min(1,Math.abs(u)/w)):
    b.style==='midcentury'?b.height+.20+.85*Math.min(1,Math.abs(u)/w):b.roofHeight;
   top=Math.max(top??0,height+.05);
  }
  if(b.awning&&Math.abs(u)<w-.45&&v< -d&&v> -d-.93)top=Math.max(top??0,2.99);
  if(b.style==='walkup'&&Math.abs(u)<w-.41&&v< -d&&v> -d-.84)top=Math.max(top??0,!vehicle&&v< -d-.76?4.98:4.01);
 }
 return top;
}
