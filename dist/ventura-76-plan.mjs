import {venturaCenterZ} from './road-grid.mjs';

// Three car lengths east, with the complete forecourt following Ventura's curb.
const metres=.31,centerX=-194,curb=venturaCenterZ(centerX)+40;
const point=(u,v)=>[centerX+u/metres,curb+v/metres];
const local=(x,z)=>[(x-centerX)*metres,(z-curb)*metres];
const within=(u,v,[w,n,e,s])=>u>=w&&u<=e&&v>=n&&v<=s;
const rect=([w,n,e,s])=>[[w,n],[e,n],[e,s],[w,s]];
const project=points=>points.map(([u,v])=>point(u,v));
const w=-11.45,e=11.45,rear=37.8;
const lotOutline=project([[w,.06*w],[e,.06*e],[e,rear],[w,rear]]);
const lot=[lotOutline[0][0],lotOutline[0][1],lotOutline[2][0],lotOutline[2][1]];
const store=[-9.3,29.25,9.3,36.6],shopRoof=4.98;
const canopyBottom=4.68,canopyTop=5.52;
const canopies=[[-9.25,7.5,9.5,15.7],[-4.48,17.3,4.48,23.6]];
// A gray support sits between each pair of pumps on the same narrow island.
const islands=[[-4.25,11.6],[4.25,11.6],[0,20.45]];
const sign={u:9.08,v:2.73,r:1.53,centerY:7.38,p:point(9.08,2.73),height:8.91};
const door=[3.52,store[1]],entrance=point(door[0],door[1]-.45);
const walkRoute=project([[0,1.3],[-1.8,4.1],[-1.8,15.9],[-2.35,24.5],[-2.35,27.15],[3.52,27.8],[3.52,28.8]]);
// Enter through the west driveway and stop with the driver's window beside
// the dispenser. The return lane leaves through the east driveway.
const lane=7.08,turn=18.60;
const arc=(centerU,centerV,r,a,b,n)=>Array.from({length:n+1},(_,i)=>{
 const phi=a+(b-a)*i/n;return [centerU+r*Math.cos(phi),centerV+r*Math.sin(phi)];
});
const approach=arc(-lane-7.5,1.5,7.5,-Math.PI/2,0,9);
const rearTurn=arc(0,turn,lane,Math.PI,0,18);
const returnTurn=arc(lane+7.5,1.5,7.5,Math.PI,Math.PI*1.5,9);
const driveRoute=project([[-25,-6],...approach,[-lane,11.6],...rearTurn,[lane,11.6],...returnTurn,[25,-6]]);
const visitorStop={id:'ventura-76',name:'76 gas station',directoryName:'76 gas station · opposite the Marriott',
 p:point(-17,-8),target:point(2.8,8.4),level:0,height:-.11,pitch:.102,fov:45,outdoor:true,regional:true};

export const ventura76=Object.freeze({
 id:visitorStop.id,name:visitorStop.name,visitorStop,point,lot,lotOutline,store,buildingOutline:project(rect(store)),shopRoof,
 sign,canopies,islands,canopyBottom,canopyTop,door,entrance,walkRoute,driveRoute,serviceStop:point(-lane,11.6),
 roofSample:point(0,33.8),canopySample:point(-lane,11.6)
});
function onIsland(u,v,[a,b]){
 const dx=u-a,dv=Math.max(0,Math.abs(v-b)-2.62);
 return dx*dx+dv*dv<.67**2;
}
function blocked(x,z,y,bodyHeight,vehicle=false){
 if(!within(x,z,lot)||y<-.32)return false;
 const [u,v]=local(x,z),overlaps=(bottom,top)=>y<top&&y+bodyHeight>bottom;
 if(within(u,v,store)&&overlaps(0,shopRoof))return true;
 if(canopies.some(bounds=>within(u,v,bounds))&&overlaps(canopyBottom,canopyTop))return true;
 if(vehicle)return islands.some(([a,b])=>Math.abs(u-a)<=.28&&Math.abs(v-b)<=.27&&overlaps(0,canopyBottom));
 if(islands.some(island=>onIsland(u,v,island)&&overlaps(0,.19)))return true;
 for(const [a,b] of islands){
  if(Math.abs(u-a)<=.28&&Math.abs(v-b)<=.27&&overlaps(0,canopyBottom))return true;
  for(const side of [-1,1])if(Math.abs(u-a)<.63&&Math.abs(v-b-side*1.66)<.51&&overlaps(.12,2.18))return true;
 }
 if(Math.hypot(u-sign.u,v-sign.v)<.27&&overlaps(0,sign.centerY))return true;
 if(Math.abs(u-sign.u)<.62&&Math.abs(v-sign.v)<.12&&overlaps(2.0,3.58))return true;
 const dx=u-sign.u,dv=v-sign.v,dy=Math.sqrt(Math.max(0,sign.r**2-dx*dx-dv*dv));
 return dy>0&&overlaps(sign.centerY-dy,sign.centerY+dy);
}
export const station76GroundBlocked=(x,z,y=0)=>blocked(x,z,y,1.64);
export const station76VehicleBlocked=(x,z,y=0,bodyHeight=1.55)=>blocked(x,z,y,bodyHeight,true);
export function station76FlightHeight(x,z,{vehicle=false}={}){
 if(!within(x,z,lot))return undefined;
 const [u,v]=local(x,z);
 if(canopies.some(bounds=>within(u,v,bounds)))return canopyTop;
 if(within(u,v,store))return shopRoof;
 if(vehicle)return undefined;
 const d2=(u-sign.u)**2+(v-sign.v)**2;
 if(d2<=sign.r**2)return sign.centerY+Math.sqrt(sign.r**2-d2);
 return undefined;
}
