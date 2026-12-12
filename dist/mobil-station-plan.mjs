import {sepulvedaCenterX} from './road-grid.mjs';

// Keep the classic station model in its original drafting coordinates, then
// turn it 180 degrees onto the east-side parcel formerly occupied by the
// Valley secession billboard. The transform is shared by every visible part,
// route, collision footprint and map destination, so lettering is not mirrored.
const turnX=992,turnZ=1861;
export const mobilWorldPoint=([x,z])=>[turnX-x,turnZ-z];
export const mobilWorldBounds=([w,n,e,s])=>[turnX-e,turnZ-s,turnX-w,turnZ-n];
const metre=.31,eastCurb=z=>sepulvedaCenterX(z)+38;
const westCurb=z=>turnX-eastCurb(turnZ-z);
const north=825,south=961,back=372;
const lot=[back,north,Math.max(westCurb(north),westCurb(south)),south],store=[374,849,397,937];
const canopies=[[417,866],[417,923]];
const islandHalfWidth=.74,islandHalfLength=3.75;
const sign={p:mobilWorldPoint([sepulvedaCenterX(960)+56,960]),yaw:.16,width:6.25,height:2.54,depth:.28,y:9.72};
function edgeLine(n,s,inset=0){
 const steps=Math.ceil((s-n)/8);
 return Array.from({length:steps+1},(_,i)=>{const z=n+(s-n)*i/steps;return [westCurb(z)-inset,z]});
}
const lotOutline=[[back,north],...edgeLine(north,south),[back,south]];
const shopRoof=4.35,entrance=[398.4,south-35],serviceStop=[425.8,872.8];
// After the shared rotation this is a northbound route, joining the true
// curved east curb at both mouths and passing the road-facing pump aisle.
function approach(a,b){
 return Array.from({length:13},(_,i)=>{
  const t=i/12,s=t*t*(3-2*t);
  return [a[0]+(b[0]-a[0])*s,a[1]+(b[1]-a[1])*t];
 });
}
const driveRoute=[
 [westCurb(782)+12,782],...approach([westCurb(802)+12,802],[425.8,862]),
 serviceStop,[425.8,923],...approach([425.8,932],[westCurb(979)+12,979]),[westCurb(1001)+12,1001]
];
const visitorStop={id:'mobil-station',name:'Mobil service station',directoryName:'Mobil · Sepulveda south of Ventura',
 p:[482,804],target:[422,887],height:-.11,pitch:.207,fov:46,level:0,outdoor:true,regional:true};
const walkRoute=[visitorStop.p,[westCurb(838)-3,838],[433,840],[409,845],[407,892],[407,926],entrance];
const model=Object.freeze({
 id:visitorStop.id,name:visitorStop.name,visitorStop,bounds:store,lot,lotOutline,shopRoof,shopCoping:[373,848,398,938],
 canopies,canopyRadius:5.85,canopyBottom:4.85,canopyTop:5.25,
 islandHalfWidth,islandHalfLength,sign,westCurb,edgeLine,walkRoute,driveRoute,serviceStop,entrance,roofSample:[385,894],
 buildingOutline:[[374,849],[397,849],[397,937],[374,937]]
});
const points=path=>path.map(mobilWorldPoint);
export const mobilStation=Object.freeze({
 id:visitorStop.id,name:visitorStop.name,model,shopRoof,islandHalfWidth,islandHalfLength,
 canopyRadius:model.canopyRadius,canopyBottom:model.canopyBottom,canopyTop:model.canopyTop,
 bounds:mobilWorldBounds(store),lot:mobilWorldBounds(lot),lotOutline:points(lotOutline),
 shopCoping:mobilWorldBounds(model.shopCoping),canopies:points(canopies),
 sign:{...sign,p:mobilWorldPoint(sign.p),yaw:sign.yaw+Math.PI},
 visitorStop:{...visitorStop,p:mobilWorldPoint(visitorStop.p),target:mobilWorldPoint(visitorStop.target),height:0},
 curbSide:'east',curbX:eastCurb,
 edgeLine:(n,s,inset=0)=>points(edgeLine(turnZ-s,turnZ-n,inset)).reverse(),
 walkRoute:points(walkRoute),driveRoute:points(driveRoute),serviceStop:mobilWorldPoint(serviceStop),
 entrance:mobilWorldPoint(entrance),roofSample:mobilWorldPoint(model.roofSample),buildingOutline:points(model.buildingOutline)
});
const within=(x,z,[w,n,e,s])=>x>=w&&x<=e&&z>=n&&z<=s;
function onIsland(x,z,cx,cz){
 const dx=(x-cx)*metre,dz=Math.max(Math.abs(z-cz)*metre-(islandHalfLength-islandHalfWidth),0);
 return dx*dx+dz*dz<=islandHalfWidth*islandHalfWidth;
}
function beneathSign(x,z){
 const {sign}=mobilStation;
 const dx=(x-sign.p[0])*metre,dz=(z-sign.p[1])*metre;
 const c=Math.cos(sign.yaw),s=Math.sin(sign.yaw);
 return Math.abs(c*dx-s*dz)<=sign.width/2&&Math.abs(s*dx+c*dz)<=sign.depth/2+.015;
}
export function mobilGroundBlocked(x,z,height=0,vehicle=false){
 const {lot,bounds:store,sign,canopies}=mobilStation;
 if(!within(x,z,lot)||height<-.30)return false;
 if(height<mobilStation.shopRoof&&within(x,z,store))return true;
 if(vehicle)return height<mobilStation.canopyTop&&canopies.some(([cx,cz])=>Math.hypot(x-cx,z-cz)*metre<=.23);
 if(height<sign.y+sign.height/2&&Math.hypot(x-sign.p[0],z-sign.p[1])*metre<=.28)return true;
 if(height<.32&&Math.abs(x-sign.p[0])*metre<=.48&&Math.abs(z-sign.p[1])*metre<=.48)return true;
 for(const [cx,cz] of canopies){
  if(height<.195&&onIsland(x,z,cx,cz))return true;
  if(height<mobilStation.canopyTop&&Math.hypot(x-cx,z-cz)*metre<=.23)return true;
  if(height<1.96&&Math.abs(x-cx)*metre<=.45&&Math.abs(Math.abs(z-cz)*metre-2.10)<=.42)return true;
 }
 return false;
}
// Infinity means the approach is open overhead. Driving lanes stay open under
// the mushroom caps; flight can use the separate conservative roof-top query.
export function mobilCanopyCeiling(x,z){
 const {lot,canopies}=mobilStation;
 if(!within(x,z,lot))return Infinity;
 return canopies.some(([cx,cz])=>Math.hypot(x-cx,z-cz)*metre<=mobilStation.canopyRadius)?
  mobilStation.canopyBottom:Infinity;
}
export function mobilFlightHeight(x,z,{vehicle=false}={}){
 const {lot,sign}=mobilStation;
 if(!within(x,z,lot))return undefined;
 if(!vehicle&&(beneathSign(x,z)||Math.hypot(x-sign.p[0],z-sign.p[1])*metre<=.28))return sign.y+sign.height/2;
 if(within(x,z,mobilStation.shopCoping))return mobilStation.shopRoof;
 if(Number.isFinite(mobilCanopyCeiling(x,z)))return mobilStation.canopyTop;
 return undefined;
}
