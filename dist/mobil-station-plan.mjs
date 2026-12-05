// Historic design vocabulary on a representative site. All horizontal positions
// use the mall plan grid; elevations, curb radii and object dimensions are metres.
const metre=.31;
const store=[643,-313,681,-225],lot=[539,-341,687,-196];
const canopies=[[597,-298],[597,-238]];
const islandHalfWidth=.74,islandHalfLength=3.75;
const sign={p:[553,-269],yaw:-.24,width:5.85,height:2.46,depth:.26,y:9.20};
export const mobilStation=Object.freeze({
 id:'mobil-station',bounds:store,lot,shopRoof:4.35,shopCoping:[642,-314,682,-224],
 canopies,canopyRadius:5.85,canopyBottom:4.85,canopyTop:5.25,
 islandHalfWidth,islandHalfLength,sign,
 visitorStop:{id:'mobil-station',name:'Mobil service station',directoryName:'Mobil service station · Sepulveda',
  p:[548,-188],target:[590,-269],height:0,pitch:.13,fov:68,level:0,outdoor:true,regional:true}
});
const within=(x,z,[w,n,e,s])=>x>=w&&x<=e&&z>=n&&z<=s;
function onIsland(x,z,cx,cz){
 const dx=(x-cx)*metre,dz=Math.max(Math.abs(z-cz)*metre-(islandHalfLength-islandHalfWidth),0);
 return dx*dx+dz*dz<=islandHalfWidth*islandHalfWidth;
}
function beneathSign(x,z){
 const dx=(x-sign.p[0])*metre,dz=(z-sign.p[1])*metre;
 const c=Math.cos(sign.yaw),s=Math.sin(sign.yaw);
 return Math.abs(c*dx-s*dz)<=sign.width/2&&Math.abs(s*dx+c*dz)<=sign.depth/2+.015;
}
export function mobilGroundBlocked(x,z,height=0){
 if(!within(x,z,lot)||height<-.30)return false;
 if(height<mobilStation.shopRoof&&within(x,z,store))return true;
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
 if(!within(x,z,lot))return Infinity;
 return canopies.some(([cx,cz])=>Math.hypot(x-cx,z-cz)*metre<=mobilStation.canopyRadius)?
  mobilStation.canopyBottom:Infinity;
}
export function mobilFlightHeight(x,z){
 if(!within(x,z,lot))return undefined;
 if(beneathSign(x,z)||Math.hypot(x-sign.p[0],z-sign.p[1])*metre<=.28)return sign.y+sign.height/2;
 if(within(x,z,mobilStation.shopCoping))return mobilStation.shopRoof;
 if(Number.isFinite(mobilCanopyCeiling(x,z)))return mobilStation.canopyTop;
 return undefined;
}
