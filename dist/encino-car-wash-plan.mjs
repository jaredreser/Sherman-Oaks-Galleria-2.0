import {venturaCenterZ} from './road-grid.mjs';

// u and v are metres. Facing the shop from Ventura, +u points right (west)
// and +v leads into the site. The lot starts flush with the boulevard curb.
const M=.31,slope=.06,norm=Math.hypot(1,slope),anchor=[-805,venturaCenterZ(-805)+40];
export function carWashPoint(u,v){return [anchor[0]-(u+slope*v)/(M*norm),anchor[1]+(v-slope*u)/(M*norm)]}
function local(x,z){const dx=(x-anchor[0])*M/norm,dz=(z-anchor[1])*M/norm;return [-dx-slope*dz,dz-slope*dx]}
const rect=([a,b,c,d])=>[[a,b],[c,b],[c,d],[a,d]],ring=r=>rect(r).map(p=>carWashPoint(...p));
const aabb=ps=>[Math.min(...ps.map(p=>p[0])),Math.min(...ps.map(p=>p[1])),Math.max(...ps.map(p=>p[0])),Math.max(...ps.map(p=>p[1]))];
const inside=(x,z,[w,n,e,s])=>x>=w&&x<=e&&z>=n&&z<=s;
const lotLocal=[-24,0,25,38],lotOutline=ring(lotLocal),lot=aabb(lotOutline);
const shop=[-7.6,12.6,5.1,23.5],front=11.8,back=24.1,centers=[8.75,16.05],halfOpening=3.18;
const arch={centers,front,back,halfOpening,spring:2.77,rise:1.80,roof:5.24,capTop:5.94,wing:3.65};
// Move the roadside pylon west to the seam between Kay's counter and the
// first wash bay. Its planting island, bollards and all clearance queries
// follow this one placement, leaving both brush-bay approaches open.
const sign={u:4.2,v:3.6,angle:-.65,base:[.82,.68],readerBottom:3.02,readerWidth:4.54,
 readerTop:4.88,donutTop:6.69,faceTop:9.28,roofTop:9.86};
const awning=[-16.8,8.8,-7.1,15.4];
const flowerBed=[19.83,11.0,20.97,17.43],floweringTree={u:20.34,v:12.50};
const cafeCanopy=[-8.15,9.35,4.95,15.0];
const posts=[[-16.55,9],[-7.35,9],[-7.88,9.63],[4.68,9.63]];
const bollards=[[sign.u-2.25,sign.v+.6],[sign.u+.45,sign.v+1.57],[-5.7,9.15],[3.1,9.15]];
const brushStations=[15.25,21.25],brushOffset=2.68,brushRadius=.59;
const signP=carWashPoint(sign.u,sign.v);
function signLocal(u,v){const du=u-sign.u,dv=v-sign.v,c=Math.cos(sign.angle),s=Math.sin(sign.angle);return [du*c+dv*s,-du*s+dv*c]}
const visitorStop={id:'encino-car-wash',name:'Encino Center Car Wash',directoryName:'Encino Center Car Wash · Ventura Boulevard',
 p:carWashPoint(-16,-22),target:carWashPoint(-5.75,9),level:0,height:-.11,outdoor:true,regional:true,pitch:.115,fov:75};
const bayLeft=centers[0]-arch.wing,bayRight=centers[1]+arch.wing;
const buildingOutline=[[shop[0],shop[1]],[bayLeft,shop[1]],[bayLeft,front],[bayRight,front],[bayRight,back],
 [bayLeft,back],[bayLeft,shop[3]],[shop[0],shop[3]]].map(p=>carWashPoint(...p));
export const encinoCarWash=Object.freeze({id:visitorStop.id,name:visitorStop.name,anchor,lot,lotLocal,lotOutline,
 buildingOutline,bounds:aabb(buildingOutline),shop,shopTop:4.13,arch,awning,cafeCanopy,posts,bollards,
 flowerBed,floweringTree,sign:{...sign,p:signP},brushStations,brushOffset,brushRadius,visitorStop,
 route:[carWashPoint(centers[0],-5),carWashPoint(centers[0],front),carWashPoint(centers[0],back),carWashPoint(centers[0],32),carWashPoint(22.7,32),carWashPoint(22.7,-5)]});
function bayIndex(u){return Math.abs(u-centers[0])<Math.abs(u-centers[1])?0:1}
function bayBounds(u,v){return v>=front-.21&&v<=back+.21&&u>=centers[0]-arch.wing&&u<=centers[1]+arch.wing}
function brushed(u,v){return centers.some((center,i)=>brushStations.some((dv,j)=>(i===0||j===1)&&[-1,1].some(side=>Math.hypot(u-center-side*brushOffset,v-dv)<brushRadius)))}
export function carWashGroundBlocked(x,z,height=0,vehicle=false){
 if(height<-.32||!inside(x,z,lot))return false;
 const [u,v]=local(x,z),[su,sv]=signLocal(u,v);
 if(!vehicle&&height<.7&&inside(u,v,flowerBed))return true;
 if(!vehicle&&height<2.78&&Math.hypot(u-floweringTree.u,v-floweringTree.v)<.12)return true;
 if(height<encinoCarWash.shopTop&&inside(u,v,shop))return true;
 if(!vehicle&&(height<3.02&&Math.abs(su)<.36&&Math.abs(sv)<.30||height<.18&&Math.abs(su)<.62&&Math.abs(sv)<.53))return true;
 if(height<3.28&&posts.some(([a,b])=>Math.hypot(a-u,b-v)<.095))return true;
 if(!vehicle&&height<1.04&&bollards.some(([a,b])=>Math.hypot(a-u,b-v)<.106))return true;
 if(bayBounds(u,v)){
  const dist=Math.abs(u-centers[bayIndex(u)]);
  if(dist>=halfOpening&&height<arch.roof)return true;
  if(!vehicle&&height<3.35&&brushed(u,v))return true;
 }
 return false;
}
export function carWashCanopyCeiling(x,z,{vehicle=false}={}){
 if(!inside(x,z,lot))return Infinity;
 const [u,v]=local(x,z),[su,sv]=signLocal(u,v);
 let clearance=Infinity;
 if(!vehicle&&Math.abs(su)<=sign.readerWidth/2&&Math.abs(sv)<.23)clearance=sign.readerBottom;
 if(inside(u,v,awning))clearance=Math.min(clearance,2.63+(.82*(v-awning[1])/(awning[3]-awning[1])));
 if(inside(u,v,cafeCanopy))clearance=Math.min(clearance,2.97);
 if(bayBounds(u,v)){
  const dx=Math.abs(u-centers[bayIndex(u)]);
  clearance=Math.min(clearance,4.84);
  if(Math.min(Math.abs(v-front),Math.abs(v-back))<=.24&&dx<=halfOpening)
   clearance=Math.min(clearance,arch.spring+arch.rise*Math.sqrt(Math.max(0,1-(dx/halfOpening)**2)));
  if(!vehicle&&Math.abs(v-19)<.46&&dx<2.62)clearance=Math.min(clearance,3.95);
 }
 return clearance;
}
export function carWashFlightHeight(x,z,{vehicle=false}={}){
 if(!inside(x,z,lot))return undefined;
 const [u,v]=local(x,z),[su,sv]=signLocal(u,v);let top;
 if(!vehicle&&Math.abs(su)<=sign.readerWidth/2&&Math.abs(sv)<=.23)top=sign.readerTop;
 if(!vehicle&&Math.abs(su)<2.04&&Math.abs(sv)<.79)top=sign.roofTop;
 if(!vehicle&&inside(u,v,flowerBed))top=Math.max(top??0,.73);
 if(!vehicle&&Math.hypot(u-floweringTree.u,v-floweringTree.v)<.79)top=Math.max(top??0,2.73);
 if(inside(u,v,awning))top=Math.max(top??0,3.49);
 if(inside(u,v,cafeCanopy))top=Math.max(top??0,4.22);
 if(inside(u,v,shop))top=Math.max(top??0,encinoCarWash.shopTop);
 if(bayBounds(u,v)){
  top=Math.max(top??0,arch.roof);
  const nearEnd=Math.min(Math.abs(v-front),Math.abs(v-back));
  if(nearEnd<.32)top=Math.max(top,5.50);
  if(nearEnd<.55&&Math.abs(u-centers[bayIndex(u)])>3.0)top=Math.max(top,arch.capTop);
 }
 return top;
}
