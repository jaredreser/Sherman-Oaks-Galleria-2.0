import {diningParcel} from './ventura-dining-plan.mjs';
import {venturaYaw} from './road-grid.mjs';

// This narrow infill occupies the unused eastern paving beside the car wash,
// immediately west of McDonald's. It leaves both existing businesses intact.
const {point,local}=diningParcel(1);
const lotLocal=[-31.1,0,-20.9,38],shop=[-30.5,16.4,-22.0,32.9];
const door=[-27.07,-25.23],roof=4.86,crown=6.35;
const canopy=[-30.7,14.85,-21.8,16.45],canopyBottom=3.53,canopyTop=3.82;
const planters=[[-30.1,13.85],[-22.4,13.85]];
const chairs=[[-29.26,20.5],[-29.26,22.0]];
const counter=[-29.9,24.9,-22.65,26.05];
const rect=([w,n,e,s])=>[[w,n],[e,n],[e,s],[w,s]];
const project=points=>points.map(p=>point(...p));
const aabb=points=>[Math.min(...points.map(p=>p[0])),Math.min(...points.map(p=>p[1])),Math.max(...points.map(p=>p[0])),Math.max(...points.map(p=>p[1]))];
const lotOutline=project(rect(lotLocal)),buildingOutline=project(rect(shop));
const visitorStop={id:'ventura-bank',name:'Valley Bank & Montana Realty van',directoryName:'Valley Bank · west of McDonald’s',
 p:point(-15,-8.5),target:point(-26.2,17),level:0,height:-.11,pitch:.08,fov:55,outdoor:true,regional:true,shared:true};
const interiorStop={id:'ventura-bank-interior',name:'Valley Bank · lobby',directoryName:'Valley Bank · lobby',
 p:point(-26.15,18.4),target:point(-26.15,25.2),level:0,height:0,pitch:.045,fov:69,outdoor:true,regional:true,shared:true};
export const montanaBank=Object.freeze({id:'ventura-bank',name:'Valley Bank',point,local,lotLocal,
 lot:aabb(lotOutline),lotOutline,shop,buildingOutline,bounds:aabb(buildingOutline),door,roof,crown,
 canopy,canopyBottom,canopyTop,planters,chairs,counter,visitorStop,interiorStop,
 walkRoute:project([[-21.4,-3],[-21.4,12.6],[-26.15,12.6],[-26.15,18.4],[-26.15,23.7]]),
 driveRoute:project([[-26.2,8.5],[-26.2,-4],...Array.from({length:13},(_,i)=>{
  const angle=i*Math.PI/24;return [-20.2-6*Math.cos(angle),-4-6*Math.sin(angle)];
 }),[-8,-10.0],[8,-10.0]]),
 vanDoorApproach:project([[-21.4,-3],[-21.4,4.2],[-28.4,4.2],[-28.4,8.5]])});
export const montanaVanSpec=Object.freeze({
 id:'montana-realty-van',profile:'Montana Realty van',name:'Montana Realty Co. van',
 p:Object.freeze(point(-26.2,8.5)),y:0,yaw:-venturaYaw,
 body:Object.freeze({halfLength:2.70,halfWidth:1.21,height:2.28,wheelbase:3.10,driverEye:1.72}),
 handling:Object.freeze({forwardSpeed:15,reverseSpeed:4.0,acceleration:3.5,reverseAcceleration:2.5,brake:9})
});
const within=(u,v,[w,n,e,s])=>u>=w&&u<=e&&v>=n&&v<=s;
export function montanaBankInside(x,z,h=0){
 if(h<-.32||h>=roof||!within(x,z,montanaBank.bounds))return false;
 const [u,v]=local(x,z);
 return within(u,v,[shop[0]+.16,shop[1]+.16,shop[2]-.16,24.9]);
}
function wall(u,v){
 const [w,n,e,s]=shop,edge=.16;
 if((Math.abs(u-w)<edge||Math.abs(u-e)<edge)&&v>=n-edge&&v<=s+edge)return true;
 if(Math.abs(v-s)<edge&&u>=w-edge&&u<=e+edge)return true;
 return Math.abs(v-n)<edge&&u>=w-edge&&u<=e+edge&&(u<door[0]+.10||u>door[1]-.10);
}
function fixtures(u,v,h){
 if(h<1.91&&within(u,v,[shop[2]-1.23,shop[1]-.40,shop[2]-.43,shop[1]+.02]))return true;
 if(h<1.2&&planters.some(([a,b])=>Math.hypot(u-a,v-b)<.44))return true;
 if(h<1.02&&chairs.some(([a,b])=>Math.abs(u-a)<.46&&Math.abs(v-b)<.40))return true;
 return h<2.15&&within(u,v,counter);
}
export function montanaBankGroundBlocked(x,z,h=0){
 if(h<-.32||!within(x,z,montanaBank.lot))return false;
 const [u,v]=local(x,z);
 if(h<roof&&(wall(u,v)||within(u,v,[shop[0],26.05,shop[2],shop[3]])))return true;
 return fixtures(u,v,h);
}
export function montanaBankVehicleBlocked(x,z,h=0,bodyHeight=1.55){
 if(h<-.32||!within(x,z,montanaBank.lot))return false;
 const [u,v]=local(x,z);
 if(h<roof&&h+bodyHeight>0&&within(u,v,shop))return true;
 if(h<canopyTop&&h+bodyHeight>canopyBottom&&within(u,v,canopy))return true;
 return false;
}
export function montanaBankFlightHeight(x,z,{vehicle=false}={}){
 if(!within(x,z,montanaBank.lot))return undefined;
 const [u,v]=local(x,z);let top;
 if(within(u,v,shop)){
  top=roof;
  if(Math.min(u-shop[0],shop[2]-u,shop[3]-v)<.13)top=roof+.19;
 }
 if(within(u,v,[shop[0]-.08,shop[1]-.085,shop[2]+.08,shop[1]+1.145]))top=6.31;
 if(within(u,v,[shop[0]-.165,shop[1]-.26,shop[2]+.165,shop[1]+.04]))top=crown;
 if(within(u,v,canopy))top=Math.max(top||0,canopyTop);
 if(vehicle)return top;
 if(planters.some(([a,b])=>Math.hypot(u-a,v-b)<.44))top=Math.max(top||0,1.18);
 if(within(u,v,[-28.245,27.955,-26.155,29.945]))top=Math.max(top||0,5.695);
 return top;
}
