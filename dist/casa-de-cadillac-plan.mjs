import {venturaCenterZ,venturaYaw} from './road-grid.mjs';

// Local metres along Ventura (u, east) and back from its north curb (v).
const anchor=[1492,venturaCenterZ(1492)-40],scale=.31;
const east=Math.cos(venturaYaw),tilt=-Math.sin(venturaYaw);
const point=(u,v)=>[anchor[0]+(east*u+tilt*v)/scale,anchor[1]+(tilt*u-east*v)/scale];
function local(x,z){
 const dx=(x-anchor[0])*scale,dz=(z-anchor[1])*scale;
 return [east*dx+tilt*dz,tilt*dx-east*dz];
}
const within=(x,y,[w,n,e,s])=>x>=w&&x<=e&&y>=n&&y<=s;
const outline=([w,f,e,b])=>[[w,f],[e,f],[e,b],[w,b]].map(([u,v])=>point(u,v));
const lotLocal=[-21,0,22,24],shell=[-15,3.4,15,17.4],roofBounds=[-16.3,2.35,16.6,18.2],roofTop=6.05,roofBottom=5.76;
const lotOutline=outline(lotLocal),xs=lotOutline.map(p=>p[0]),zs=lotOutline.map(p=>p[1]);
const lot=[Math.min(...xs),Math.min(...zs),Math.max(...xs),Math.max(...zs)];
const palms=[[-9.3,1.28,11.8],[19.3,4.7,9]],hedges=[[-14.85,1.87,.22,2.52],[3.78,1.87,14.85,2.52]];
const fin={a:[3.75,11.8],b:[11.65,4.6],thickness:.8,top:11.5};
const signatureRuns=[[-13.65,-4.59],[-3.35,.83],[2.08,15]],signatureV=2.42,signatureTop=7.48;
const door=[.8,3.2],serviceWall=14.2,counter=[7,12.8,11,14.2];
const displayCars=[[-10.1,7.15,.95],[-3.95,10.85,-.40],[8.6,7.25,.73],[18.3,8.45,.18],[18.3,15.75,-.20]];
const visitorStop={id:'casa-de-cadillac',name:'Casa de Cadillac',directoryName:'Casa de Cadillac · Ventura Boulevard',
 p:point(-8,-25.5),target:point(-1.2,3.9),level:0,height:0,pitch:.124,fov:41,outdoor:true,regional:true};
export const casaDeCadillac=Object.freeze({id:visitorStop.id,name:visitorStop.name,visitorStop,point,lot,lotLocal,lotOutline,
 buildingOutline:outline(shell),shell,roofBounds,roofTop,roofBottom,fin,signatureRuns,signatureV,signatureTop,palms,hedges,door,serviceWall,counter,displayCars});

function carAt(u,v){
 return displayCars.some(([x,y,angle])=>{
  const dx=u-x,dy=v-y,s=Math.sin(angle),c=Math.cos(angle);
  return Math.abs(dx*s-dy*c)<=2.78&&Math.abs(dx*c+dy*s)<=1.02;
 });
}
function wallAt(u,v){
 const [west,front,east,back]=shell,margin=.16;
 if(u<west-margin||u>east+margin||v<front-margin||v>back+margin)return false;
 if(Math.abs(u-west)<margin||Math.abs(u-east)<margin||v>serviceWall-margin)return true;
 return Math.abs(v-front)<margin&&(u<door[0]+margin||u>door[1]-margin);
}
function palmHeight(u,v,radius){
 return palms.find(([x,y])=>Math.hypot(u-x,v-y)<radius)?.[2];
}
function blocked(x,z,h,body,vehicle){
 if(h<-.35||!within(x,z,lot))return false;
 const [u,v]=local(x,z);
 if(h<roofTop&&(wallAt(u,v)||vehicle&&within(u,v,shell)))return true;
 if(h<roofTop&&h+body>roofBottom&&within(u,v,roofBounds))return true;
 if(vehicle)return h<1.53&&carAt(u,v);
 if(h<.55&&hedges.some(rect=>within(u,v,rect)))return true;
 if(h<1.53&&carAt(u,v))return true;
 if(h<1.26&&within(u,v,counter))return true;
 return h<(palmHeight(u,v,.25)??-Infinity);
}
export const cadillacGroundBlocked=(x,z,h=0)=>blocked(x,z,h,1.64,false);
export const cadillacVehicleBlocked=(x,z,h=0,body=1.55)=>blocked(x,z,h,body,true);
export function cadillacFlightHeight(x,z,{vehicle=false}={}){
 if(!within(x,z,lot))return undefined;
 const [u,v]=local(x,z),dx=fin.b[0]-fin.a[0],dy=fin.b[1]-fin.a[1],len=Math.hypot(dx,dy);
 const du=u-fin.a[0],dv=v-fin.a[1],along=(du*dx+dv*dy)/len;
 if(vehicle)return within(u,v,roofBounds)?roofTop:carAt(u,v)?1.53:undefined;
 if(along>=0&&along<=len&&Math.abs(du*dy-dv*dx)<=len*fin.thickness/2)return fin.top;
 const palm=palmHeight(u,v,1.75);
 if(palm!==undefined)return palm+1.31;
 if(Math.abs(v-signatureV)<=.11&&signatureRuns.some(([lo,hi])=>u>=lo&&u<=hi))return signatureTop;
 if(within(u,v,roofBounds))return roofTop;
 if(carAt(u,v))return 1.53;
 if(hedges.some(rect=>within(u,v,rect)))return .55;
}
