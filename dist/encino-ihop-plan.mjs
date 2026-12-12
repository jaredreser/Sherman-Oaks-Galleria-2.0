import {diningParcel} from './ventura-dining-plan.mjs';

const {point,local}=diningParcel(-1);
const rect=([w,n,e,s])=>[[w,n],[e,n],[e,s],[w,s]];
const project=ps=>ps.map(p=>point(...p));
const bounds=ps=>[Math.min(...ps.map(p=>p[0])),Math.min(...ps.map(p=>p[1])),Math.max(...ps.map(p=>p[0])),Math.max(...ps.map(p=>p[1]))];
const within=(u,v,[w,n,e,s])=>u>=w&&u<=e&&v>=n&&v<=s;
const lotLocal=[-16.8,0,20,35],walls=[-8.1,5.8,2.7,24.25],roof=[-9.45,5.02,4.05,24.98];
const annex=[-5.65,24.2,1.95,27.35],ridge=-2.7,eave=1.77,peak=10.75;
const lotOutline=project(rect(lotLocal)),lot=bounds(lotOutline);
const footprint=[[-8.1,5.8],[2.7,5.8],[2.7,24.25],[1.95,24.25],[1.95,27.35],[-5.65,27.35],[-5.65,24.25],[-8.1,24.25]];
const chimney=[-9.16,11.8,-7.98,14.05],palm=[-12.2,5.35];
const sign={center:[8.1,4.70],axis:[.54,-Math.sqrt(1-.54*.54)],width:4.32,top:7.12,post:[6.74,6.82]};
const rails=[
 [[-7.98,5.70],[-7.98,3.25]],[[-7.98,3.25],[-2.04,3.25]],
 [[-.10,3.25],[2.95,3.25]],[[2.95,3.25],[2.95,5.20]]
];
const beds=[[-10.65,6.8,-9.54,11.55],[-10.65,14.6,-9.54,23.9],[3.25,7.2,4.0,20.85]];
const visitorStop={id:'encino-ihop',name:'IHOP',directoryName:'IHOP · Ventura Boulevard',
 p:point(-25,-10),target:point(-1.5,8.5),level:0,height:-.11,outdoor:true,regional:true,pitch:.10,fov:42};
export const encinoIhop=Object.freeze({id:visitorStop.id,name:visitorStop.name,visitorStop,lot,lotLocal,lotOutline,
 buildingOutline:project(footprint),point,walls,roof,annex,ridge,eave,peak,chimney,palm,sign,rails,beds,
 entrance:point(-1.06,5.5),driveway:point(15.25,.15),wallSample:point(-2.7,15),roofSample:point(-2.7,15),
 parkingRoute:project([[15.25,-4],[15.25,6],[15.25,15.5],[7.5,15.5]]),
 walkRoute:project([[7.5,15.5],[5.15,15.5],[5.15,2.05],[-1.06,2.05],[-1.06,5.5]])
});
function heightOfRoof(u,v){
 if(!within(u,v,roof))return 0;
 return peak-(peak-eave)*Math.abs(u-ridge)/(ridge-roof[0]);
}
function nearRail(u,v,[a,b]){
 const dx=b[0]-a[0],dz=b[1]-a[1],t=Math.max(0,Math.min(1,((u-a[0])*dx+(v-a[1])*dz)/(dx*dx+dz*dz)));
 return Math.hypot(u-a[0]-t*dx,v-a[1]-t*dz)<.085;
}
function inSign(u,v){
 const [du,dv]=[u-sign.center[0],v-sign.center[1]],[a,b]=sign.axis;
 return Math.abs(du*a+dv*b)<=sign.width/2+.04&&Math.abs(dv*a-du*b)<=.20;
}
function blocked(x,z,h,body,vehicle=false){
 if(h<-.32||h>peak+.4||!within(x,z,lot))return false;
 const [u,v]=local(x,z),roofHeight=heightOfRoof(u,v);
 if(within(u,v,walls)&&h<Math.max(3.17,roofHeight)||within(u,v,annex)&&h<3.30||within(u,v,chimney)&&h<7.9)return true;
 if(roofHeight>0&&h+body>roofHeight-.20&&h<roofHeight+.16)return true;
 if(vehicle)return false;
 if(h<1.02&&rails.some(r=>nearRail(u,v,r))||h<.80&&beds.some(b=>within(u,v,b)))return true;
 if(h<11&&Math.hypot(u-palm[0],v-palm[1])<.23)return true;
 if(h<sign.top&&Math.hypot(u-sign.post[0],v-sign.post[1])<.18)return true;
 return h+body>4.94&&h<sign.top&&inSign(u,v);
}
export const ihopGroundBlocked=(x,z,h=0)=>blocked(x,z,h,1.64);
export const ihopVehicleBlocked=(x,z,h=0,bodyHeight=1.55)=>blocked(x,z,h,bodyHeight,true);
export function ihopFlightHeight(x,z,{vehicle=false}={}){
 if(!within(x,z,lot))return undefined;
 const [u,v]=local(x,z);
 let top=heightOfRoof(u,v);
 if(within(u,v,annex))top=Math.max(top,3.30);
 if(within(u,v,chimney))top=Math.max(top,7.90);
 if(vehicle)return top||undefined;
 if(rails.some(r=>nearRail(u,v,r)))top=Math.max(top,1.00);
 if(beds.some(b=>within(u,v,b)))top=Math.max(top,.80);
 if(Math.hypot(u-palm[0],v-palm[1])<1.75)top=Math.max(top,11.25);
 if(inSign(u,v)||Math.hypot(u-sign.post[0],v-sign.post[1])<.18)top=Math.max(top,sign.top);
 return top||undefined;
}
