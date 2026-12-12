import {diningParcel} from './ventura-dining-plan.mjs';

const parcel=diningParcel(1);
export const mcdonaldsPoint=parcel.point;
const {point,local}=parcel;
const lotLocal=[-20.7,0,18.5,40],shop=[-8.2,14.4,9,27.2];
const rect=([w,n,e,s])=>[[w,n],[e,n],[e,s],[w,s]];
const project=ps=>ps.map(([u,v])=>point(u,v));
const outline=project(rect(lotLocal)),buildingOutline=project(rect(shop));
const lot=[Math.min(...outline.map(p=>p[0])),Math.min(...outline.map(p=>p[1])),Math.max(...outline.map(p=>p[0])),Math.max(...outline.map(p=>p[1]))];
const palms=[[-4.7,29.7,13.6],[-.8,30.25,15.8],[5.8,29.6,14.3],[7.8,7.8,5.1],[-.1,6.5,4.4],[3.0,7.0,3.2],[-8.5,10.6,3.75]];
const islands=[[-6.8,4.25,2.0,1.78],[3.8,6.7,5.25,1.89],[-9.2,10.25,1.82,1.34]];
const sign={u:-6.8,v:4.25,width:5.65,dx:-.47,dv:Math.sqrt(1-.47**2),height:11.34};
const flag={u:-9.4,v:10.3,height:11.55};
const board={u:-12.83,v:19.3},speaker={u:-13.55,v:16.6};
const serviceWindow=[9,18.5],door=[3.35,14.4],topOld=6.10,topModern=5.94;
const ac=[[-1.0,24.7,2.15,1.52,.70],[3.55,24.8,1.58,1.36,.53]];
const curve=(cx,cy,r,a,b)=>Array.from({length:7},(_,i)=>{
 const t=a+(b-a)*i/6;return [cx+r*Math.cos(t),cy+r*Math.sin(t)];
});
// The loop keeps the driver's window next to the order board on the inbound
// leg, then beside the collection window on the return leg.
const drive=[[-16,-3.2],[-16,9],[-15.8,18],...curve(-8.0,26.0,7.8,Math.PI,Math.PI/2),
 ...curve(3.22,26.0,7.8,Math.PI/2,0),[11.02,18.5],[12.64,9],[14,-3.2]];
const walk=[[4,-1],[4,1.9],[-3.5,1.9],[-3.2,5.1],[-3.2,10.6],[3.35,12.35],[3.35,13.85]];
const visitorStop={id:'encino-mcdonalds',name:'McDonald’s',directoryName:'McDonald’s · Ventura Boulevard',p:point(-31,-6),target:point(-2.5,11.4),
 level:0,height:-.11,pitch:.126,fov:37,outdoor:true,regional:true};
export const encinoMcdonalds=Object.freeze({id:visitorStop.id,name:visitorStop.name,visitorStop,lotLocal,lot,lotOutline:outline,shop,buildingOutline,
 sign:{...sign,p:point(sign.u,sign.v)},flag,palms,islands,board,speaker,serviceWindow,door,ac,topOld,topModern,
 walkRoute:project(walk),driveThruRoute:project(drive),entrance:point(...door),serviceStop:point(11.02,18.5),roofSample:point(1,20)});
const within=(u,v,[w,n,e,s])=>u>=w&&u<=e&&v>=n&&v<=s;
function poleLocal(u,v){
 const du=u-sign.u,dv=v-sign.v;
 return [du*sign.dx+dv*sign.dv,-du*sign.dv+dv*sign.dx];
}
function overPylon(u,v){const [s,t]=poleLocal(u,v);return Math.abs(s)<sign.width/2&&Math.abs(t)<.28}
function blocked(x,z,h,bodyHeight,vehicle=false){
 if(h<-.30||!within(x,z,lot))return false;
 const [u,v]=local(x,z);
 if(h<5.94&&within(u,v,shop))return true;
 if(h<3.6&&h+bodyHeight>3.02&&within(u,v,[-8.42,12.98,9.2,14.4]))return true;
 if(h<2.82&&h+bodyHeight>2.48&&within(u,v,[9,17.1,9.78,19.9]))return true;
 if(vehicle)return false;
 if(h<2.25&&Math.abs(u-board.u)<.26&&Math.abs(v-board.v)<1.24)return true;
 if(h<1.29&&Math.hypot(u-speaker.u,v-speaker.v)<.26)return true;
 if(h<flag.height&&Math.hypot(u-flag.u,v-flag.v)<.15)return true;
 if(h<5.17&&Math.hypot(u-sign.u,v-sign.v)<.28)return true;
 if(h<sign.height&&h+bodyHeight>4.63&&overPylon(u,v))return true;
 if(h<.53&&islands.some(([a,b,w,d])=>((u-a)/w)**2+((v-b)/d)**2<.95))return true;
 if(h<1.24&&Math.hypot(u-11.3,v-3)<.13)return true;
 return palms.some(([a,b,ht])=>h<ht&&Math.hypot(u-a,v-b)<.22);
}
export const mcdonaldsGroundBlocked=(x,z,h=0)=>blocked(x,z,h,1.64);
export const mcdonaldsVehicleBlocked=(x,z,h=0,bodyHeight=1.55)=>blocked(x,z,h,bodyHeight,true);
export function mcdonaldsFlightHeight(x,z,modern=false,{vehicle=false}={}){
 if(!within(x,z,lot))return undefined;
 const [u,v]=local(x,z);let top=0;
 if(modern){
  if(within(u,v,shop))top=4.99;
  if(within(u,v,[-8.27,14.33,8.97,20.91]))top=topModern;
 }else{
  const edge=Math.min((u+8.6)/1.65,(9.4-u)/1.65,(v-13.96)/1.61,(27.64-v)/1.61);
  if(edge>=0)top=3.59+(topOld-3.59)*Math.min(edge,1);
 }
 if(modern&&!vehicle)for(const [cu,cv,w,d,ht] of ac)if(Math.abs(u-cu)<w/2&&Math.abs(v-cv)<d/2)top=Math.max(top,5.05+ht);
 if(within(u,v,[-8.42,12.98,9.2,14.4]))top=Math.max(top,3.6);
 if(within(u,v,[9,17.1,9.78,19.9]))top=Math.max(top,2.82);
 if(vehicle)return top||undefined;
 if(overPylon(u,v))top=Math.max(top,sign.height);
 if(Math.hypot(u-flag.u,v-flag.v)<.18)top=Math.max(top,flag.height);
 if(u<=flag.u&&u>flag.u-2.8&&Math.abs(v-flag.v)<.42)top=Math.max(top,flag.height-.17);
 for(const [a,b,ht] of palms)if(Math.hypot(u-a,v-b)<(ht>7?1.60:1.32))top=Math.max(top,ht+.24);
 if(Math.abs(u-board.u)<.26&&Math.abs(v-board.v)<1.24)top=Math.max(top,2.25);
 if(Math.hypot(u-speaker.u,v-speaker.v)<.26)top=Math.max(top,1.29);
 if(Math.hypot(u-11.3,v-3)<.42)top=Math.max(top,1.24);
 for(const [a,b,w,d] of islands)if(((u-a)/w)**2+((v-b)/d)**2<1)top=Math.max(top,.47);
 return top||undefined;
}
