import {gridMetres,inRect,nearSegment,rectOutline,pointInOutline} from './district-plan.mjs';
import {sepulvedaParking,onSepulvedaParking,sepulvedaParkingFloor} from './sepulveda-parking-plan.mjs';

// The Level 1 landing is beside Slavick's, clear of the public shop aisle.
// The mall floor covers the lower flight once there is full walking headroom.
const head=[160,258.8],foot=[145,232.8],dx=foot[0]-head[0],dz=foot[1]-head[1];
const length=Math.hypot(dx,dz),ux=dx/length,uz=dz/length;
export const plazaTreads=32,plazaHalfWidth=.78,plazaCover=18/plazaTreads;
export function lowerEscalatorPoint(t,side=0){
 return [head[0]+t*dx-uz*side/gridMetres,head[1]+t*dz+ux*side/gridMetres];
}
export const lowerOpening=[[0,-plazaHalfWidth],[0,plazaHalfWidth],[plazaCover,plazaHalfWidth],[plazaCover,-plazaHalfWidth]].map(([t,s])=>lowerEscalatorPoint(t,s));
// The original Slavick's landing is inside a rebuilt office footprint. In the
// 2000s a visible board closes its lower mouth; the parking ramp stays open.
export const modernLowerClosure={a:lowerEscalatorPoint(1,1.10),b:lowerEscalatorPoint(1,-1.10),height:2.65,depth:.20};
export const lowerBounds=[99,193,333,315];
export const lowerRestaurant=[99,193,132,257],lowerParking=[99,262,333,315];
// Enlarge only the garage, retaining the original restaurant and lower lobby.
export const lowerOutline=[[99,193],[181,193],[181,262],[333,262],[333,315],[99,315]];
// Enter from the side street, turn north on level pavement, and descend
// beside the mall before turning east into the existing underground aisle.
export const parkingDrive={west:50,east:72,start:400,cover:338,foot:302,end:99,north:270,south:290,
 apronWest:43,apronSouth:424};
const drive=parkingDrive;
export const parkingDriveCut=rectOutline([drive.west,drive.cover,drive.east,drive.start]);
export const parkingDriveFloor=(z,rise)=>z>=drive.start?0:-rise*Math.min(1,(drive.start-z)/(drive.start-drive.foot));
export function onWestParkingDrive(x,z){
 return x>=drive.apronWest&&x<=drive.east&&z>=drive.start&&z<=drive.apronSouth ||
  x>=drive.west&&x<=drive.east&&z>=drive.north&&z<=drive.start ||
  x>drive.east&&x<drive.end&&z>=drive.north&&z<=drive.south;
}
export const onParkingDrive=(x,z)=>onWestParkingDrive(x,z)||onSepulvedaParking(x,z);
export const lowerWalls=[
 [[99,193],[181,193]],[[181,193],[181,262]],[[181,262],[333,262]],
 [[333,262],[333,sepulvedaParking.north]],[[333,sepulvedaParking.south],[333,315]],
 [[333,315],[99,315]],
 [[99,315],[99,drive.south]],[[99,drive.north],[99,193]],
 [[132,193],[132,226]],[[132,240],[132,257]],[[99,257],[132,257]],
 [[99,262],[147,262]],[[161,262],[181,262]]
];
export const boothRows=[205,220,236,249];
export const boothBlocks=boothRows.map(z=>[99,z-4.9,108,z+4.9]);
export const tableCenters=[[119,203],[119,216],[119,249]];
export const counterBounds=[121,194,131,199];
export const lowerCars=[
 {p:[108,300],color:'burgundy'},{p:[119,300],color:'teal'},{p:[141,300],color:'cream'},
 {p:[163,300],color:'teal'},{p:[218,300],color:'burgundy',yaw:0}
];
export const lowerColumns=[[124,312],[156,312],[202,312],[246,312],[290,312],[202,264],[246,264],[290,264]];
export const lowerCeilingBeams=[105,137,169,213,257,301];
export const lowerPlaces=[
 {id:'lower-plaza',name:'Lower Plaza',p:[148,223],target:[132,233],pitch:.08},
 {id:'peye-mcflys',name:'P. Eye McFly’s restaurant',p:[126,232],target:[103,215],pitch:.015},
 {id:'lower-parking',name:'Lower Plaza parking',p:[151,268],target:[125,300],pitch:.015}
].map(p=>({...p,level:-1,outdoor:false}));

// undefined delegates to the existing upper floors. null denies an unsupported
// move. Entry is possible only at a comb plate, never over the side of the well.
export function lowerPlazaHeight(x,z,previous,rise,modern=false){
 if(previous>.34)return undefined;
 if(modern&&previous>=-rise-.24&&previous<-rise+modernLowerClosure.height&&
  nearSegment(x,z,[modernLowerClosure.a,modernLowerClosure.b],.18/gridMetres))return null;
 if(onWestParkingDrive(x,z)){
  const overhead=z<drive.cover&&previous>=-.34;
  if(!overhead){
   const h=parkingDriveFloor(z,rise);
   if(z<drive.start&&(x<drive.west+.42 || x>drive.east-.42&&x<=drive.east&&z>drive.south-.45 ||
      z<drive.north+.45||x>drive.east&&z>drive.south-.45))return null;
   return Math.abs(h-previous)<.34?h:null;
  }
 }
 if(onSepulvedaParking(x,z)){
  const d=sepulvedaParking,overhead=x<d.cover&&previous>=-.34;
  if(!overhead){
   const h=sepulvedaParkingFloor(x,rise);
   if(x<d.start&&(z<d.north+.60||z>d.south-.60))return null;
   return Math.abs(h-previous)<.34?h:null;
  }
 }
 const east=sepulvedaParking;
 if(x>=east.cover&&x<east.start&&(Math.abs(z-east.north)<.70||Math.abs(z-east.south)<.70))return null;
 // Guard the exposed shaft on the ground plane from both sides.
 if(z>=drive.cover&&z<drive.start && (Math.abs(x-drive.west)<.65||Math.abs(x-drive.east)<.65))return null;
 const t=((x-head[0])*ux+(z-head[1])*uz)/length;
 const side=Math.abs((z-head[1])*ux-(x-head[0])*uz)*gridMetres;
 // At concourse height the covered half is ordinary, continuous walking floor.
 if(previous>=0 && t>plazaCover+.014)return undefined;
 if(t>=0 && t<=1 && side<=plazaHalfWidth+.07){
  const step=Math.min(plazaTreads,Math.floor(t*plazaTreads));
  const h=step===0?0:-rise*step/plazaTreads;
  if(side<plazaHalfWidth-.10 && Math.abs(previous-h)<.34)return h;
  if(previous>-rise+.34 || h < -rise+2.1)return null;
 }
 // Fixed balcony guards at the two sides and at the far end protect the well.
 if(previous>=-.34 && t>0 && t<plazaCover+.014 && side<plazaHalfWidth+.15)return null;
 if(previous>=-.34)return undefined;
 if(Math.abs(previous+rise)>.34 || !inRect(x,z,lowerBounds)||!pointInOutline(x,z,lowerOutline))return null;
 if(lowerWalls.some(edge=>nearSegment(x,z,edge,.75)))return null;
 if(boothBlocks.some(b=>inRect(x,z,b)) || inRect(x,z,counterBounds))return null;
 if(tableCenters.some(([a,b])=>Math.abs(x-a)<3.35&&Math.abs(z-b)<3.30))return null;
 if(lowerColumns.some(([a,b])=>Math.hypot(x-a,z-b)<1.45))return null;
 return -rise;
}
