import {buildRegionalAccess} from './regional-access.mjs';
import {regionalAccessReservedAt} from './regional-access-plan.mjs';
import * as T from './vendor/three.module.min.js';
import {SCALE} from './plan.mjs';
import {freewayDeck,westShift} from './freeway-plan.mjs';
import {regionalRoads,riverPoints,riverBankNorth,riverBankSouth,riverHalfWidth,waterHalfWidth,riverbedHeight} from './regional-roads-plan.mjs';

// The regional roads are intentionally simple. Their sampled centre lines also
// supply vehicle support; all visible surfaces join the existing static batches.
export function buildRegionalRoads(api){
 const {add,at,box,panel,beam,material,sign,asphalt,curb,buff,paint,gold,iron,metal}=api;
 const concrete=material('Los Angeles River concrete',0xa8ada7,{roughness:1});
 const water=material('Los Angeles River low flow',0x4e879e,{roughness:.58});
 const mesh=()=>({positions:[],indices:[],uv:[]});
 function quad(target,vertices){
  const base=target.positions.length/3;
  for(const p of vertices){target.positions.push(p.x,p.y,p.z);target.uv.push(p.x,p.z)}
  target.indices.push(base,base+1,base+2,base,base+2,base+3);
 }
 function submit(target,mat){
  if(!target.indices.length)return;
  const g=new T.BufferGeometry();
  g.setAttribute('position',new T.Float32BufferAttribute(target.positions,3));
  g.setAttribute('uv',new T.Float32BufferAttribute(target.uv,2));
  g.setIndex(target.indices);g.computeVertexNormals();add(g,mat);g.dispose();
 }
 function stations(points){
  let distance=0;
  return points.map((p,i)=>{
   const a=points[Math.max(0,i-1)],b=points[Math.min(points.length-1,i+1)];
   const dx=b[0]-a[0],dz=b[1]-a[1],length=Math.hypot(dx,dz)||1;
   if(i)distance+=Math.hypot(p[0]-points[i-1][0],p[1]-points[i-1][1]);
   return {p,n:[-dz/length,dx/length],t:[dx/length,dz/length],distance};
  });
 }
 const offset=(s,side,dy=0)=>at([s.p[0]+s.n[0]*side,s.p[1]+s.n[1]*side],s.p[2]+dy);
 function strip(target,a,b,lo,hi,dy=0){quad(target,[offset(a,lo,dy),offset(a,hi,dy),offset(b,hi,dy),offset(b,lo,dy)])}
 function prism(target,a,b,lo,hi,bottom,top,capStart=false,capEnd=false){
  const al=offset(a,lo,bottom),ar=offset(a,hi,bottom),bl=offset(b,lo,bottom),br=offset(b,hi,bottom);
  const au=offset(a,lo,top),av=offset(a,hi,top),bu=offset(b,lo,top),bv=offset(b,hi,top);
  quad(target,[au,av,bv,bu]);quad(target,[bl,br,ar,al]);
  quad(target,[bl,al,au,bu]);quad(target,[ar,br,bv,av]);
  if(capStart)quad(target,[al,ar,av,au]);
  if(capEnd)quad(target,[br,bl,bu,bv]);
 }
 function nearRoad(x,z,road,height,margin=0){
  for(let i=1;i<road.points.length;i++){
   const a=road.points[i-1],b=road.points[i],dx=b[0]-a[0],dz=b[1]-a[1],d=dx*dx+dz*dz;
   const t=d?Math.max(0,Math.min(1,((x-a[0])*dx+(z-a[1])*dz)/d)):0;
   if(Math.hypot(x-a[0]-t*dx,z-a[1]-t*dz)<road.halfWidth+margin&&
      (height===undefined||Math.abs(height-a[2]-(b[2]-a[2])*t)<.7))return true;
  }
  return false;
 }
 function merging(a,b,side,road){
  const x=(a.p[0]+b.p[0])/2+(a.n[0]+b.n[0])*side/2;
  const z=(a.p[1]+b.p[1])/2+(a.n[1]+b.n[1])*side/2,h=(a.p[2]+b.p[2])/2;
  const local=x-westShift(z);
  // The flat approach also overlaps the existing 405 carriageway. Its own
  // parapets already contain shared merge openings, so do not fence off a
  // ramp lane while it is still inside that same-height pavement.
  if(z>=freewayDeck.north&&z<=freewayDeck.south&&Math.abs(h-freewayDeck.height)<.7&&
     local>freewayDeck.west-1.4&&local<freewayDeck.east+1.4)return true;
  return regionalRoads.some(other=>other!==road&&nearRoad(x,z,other,h,1.4));
 }
 function riverZ(x){
  for(let i=1;i<riverPoints.length;i++){
   const a=riverPoints[i-1],b=riverPoints[i];
   if(x>=Math.min(a[0],b[0])&&x<=Math.max(a[0],b[0]))return a[1]+(b[1]-a[1])*(x-a[0])/(b[0]-a[0]);
  }
  return Infinity;
 }
 function pierIsClear(x,z,road){
  if(regionalAccessReservedAt(x,z,9))return false;
  const local=x-westShift(z);
  if(local>freewayDeck.west-9&&local<freewayDeck.east+9)return false;
  if(x>435&&x<567)return false; // Leave the Sepulveda underpass open.
  if(Math.abs(z-riverZ(x))<52)return false;
  return !regionalRoads.some(other=>other!==road&&nearRoad(x,z,other,undefined,7));
 }
 const whiteLines=mesh(),yellowLines=mesh();
 for(const road of regionalRoads){
  const rows=stations(road.points),last=rows.at(-1),paving=mesh(),deck=mesh(),rails=mesh();
  const main=road.kind==='freeway',half=road.halfWidth;
  for(let i=1;i<rows.length;i++){
   const a=rows[i-1],b=rows[i],middle=(a.distance+b.distance)/2;
   const groundLanding=main&&Math.max(a.p[2],b.p[2])<=.04;
   strip(paving,a,b,-half,half,.006);
   prism(deck,a,b,-half,half,-.62,-.012,i===1,i===rows.length-1);
   for(const side of [-1,1]){
    if(!groundLanding&&!merging(a,b,side*half,road)){
     prism(rails,a,b,side*half-.72,side*half+.72,.015,.68,true,true);
     strip(whiteLines,a,b,side*(half-2.1)-.17,side*(half-2.1)+.17,.019);
    }
   }
   if(main&&!groundLanding&&a.distance>70&&last.distance-b.distance>70){
    prism(rails,a,b,-.72,.72,.014,.48,true,true);
    for(const side of [-1,1])strip(yellowLines,a,b,side*2.2-.15,side*2.2+.15,.022);
    if(Math.floor(middle/24)%2===0)for(const side of [-1,1]){
     const line=side*half*.51;strip(whiteLines,a,b,line-.17,line+.17,.022);
    }
   }
  }
  submit(paving,asphalt);submit(deck,curb);submit(rails,buff);
  // Occasional simple columns suggest elevated ramps without filling the
  // lower freeway, river channel or intersecting roads with obstacles.
  let previousPier=-200;
  for(const s of rows){
   if(s.distance<95||last.distance-s.distance<95||s.distance-previousPier<165||s.p[2]<2.7)continue;
   if(!pierIsClear(s.p[0],s.p[1],road))continue;
   const top=s.p[2]-.62;
   box([s.p[0],s.p[1]],(top-.18)/2,main?1.45:.95,top+.18,main?1.45:.95,curb);
   previousPier=s.distance;
  }
  if(main){
   // Both ends are open ground-level aprons. No wall, signpost or turnaround
   // arrow blocks the route off the freeway or the turn onto nearby ground.
   for(const fraction of [.18,.83]){
    const s=rows[Math.round((rows.length-1)*fraction)],h=s.p[2]+5.3;
    const a=[s.p[0]-s.n[0]*(half+3),s.p[1]-s.n[1]*(half+3)];
    const b=[s.p[0]+s.n[0]*(half+3),s.p[1]+s.n[1]*(half+3)];
    for(const p of [a,b])beam(p,s.p[2],p,h,.14,metal,true);
    beam(a,h,b,h,.15,metal,true);
    const c=[s.p[0]-s.n[0]*22,s.p[1]-s.n[1]*22],d=[s.p[0]+s.n[0]*22,s.p[1]+s.n[1]*22];
    panel(c,d,h-.62,1.0,.12,iron);
    const front=.22;
    sign([c[0]-s.t[0]*front,c[1]-s.t[1]*front],[d[0]-s.t[0]*front,d[1]-s.t[1]*front],h-.62,.88,'101  VENTURA FREEWAY',7);
    sign([d[0]+s.t[0]*front,d[1]+s.t[1]*front],[c[0]+s.t[0]*front,c[1]+s.t[1]*front],h-.62,.88,'101  VENTURA FREEWAY',7);
   }
  }
 }
 submit(whiteLines,paint);submit(yellowLines,gold);

 // A dry-weather concrete channel with a narrow blue low-flow ribbon.
 // Bank edges match the terrain cutout exactly. No moving water or texture.
 const channel=mesh(),flow=mesh(),bedHalf=waterHalfWidth*2.6;
 for(let i=1;i<riverPoints.length;i++){
  const a=riverPoints[i-1],b=riverPoints[i];
  const northA=at(riverBankNorth[i-1],-.19),northB=at(riverBankNorth[i],-.19);
  const southA=at(riverBankSouth[i-1],-.19),southB=at(riverBankSouth[i],-.19);
  const an=at([a[0],a[1]-bedHalf],riverbedHeight),bn=at([b[0],b[1]-bedHalf],riverbedHeight);
  const as=at([a[0],a[1]+bedHalf],riverbedHeight),bs=at([b[0],b[1]+bedHalf],riverbedHeight);
  quad(channel,[northA,an,bn,northB]);quad(channel,[an,as,bs,bn]);quad(channel,[as,southA,southB,bs]);
  quad(flow,[at([a[0],a[1]-waterHalfWidth],riverbedHeight+.025),at([a[0],a[1]+waterHalfWidth],riverbedHeight+.025),
   at([b[0],b[1]+waterHalfWidth],riverbedHeight+.025),at([b[0],b[1]-waterHalfWidth],riverbedHeight+.025)]);
 }
 submit(channel,concrete);submit(flow,water);
 // Sepulveda's asphalt spans the channel at street level. A thin concrete
 // deck and two edge rails make that crossing a visibly supported bridge.
 const bridgeWest=463,bridgeEast=539;
 const westChannel=riverZ(bridgeWest),eastChannel=riverZ(bridgeEast);
 const bridgeNorth=Math.min(westChannel,eastChannel)-riverHalfWidth-3;
 const bridgeSouth=Math.max(westChannel,eastChannel)+riverHalfWidth+3;
 box([(bridgeWest+bridgeEast)/2,(bridgeNorth+bridgeSouth)/2],-.30,
  (bridgeEast-bridgeWest)*SCALE,.35,(bridgeSouth-bridgeNorth)*SCALE,curb);
 for(const x of [bridgeWest,bridgeEast])panel([x,bridgeNorth],[x,bridgeSouth],.215,.65,.32,buff);
 const labelIndex=riverPoints.reduce((best,p,i)=>Math.abs(p[0]-690)<Math.abs(riverPoints[best][0]-690)?i:best,0);
 const r=riverBankSouth[labelIndex],a=[r[0]-12,r[1]+12],b=[r[0]+12,r[1]+12];
 for(const p of [[a[0]+2,a[1]],[b[0]-2,b[1]]])box(p,.92,.10,1.84,.10,metal);
 panel(a,b,1.62,.67,.10,iron);
 sign([a[0],a[1]+.18],[b[0],b[1]+.18],1.62,.59,'LOS ANGELES RIVER',7);
 sign([b[0],b[1]-.18],[a[0],a[1]-.18],1.62,.59,'LOS ANGELES RIVER',7);
 buildRegionalAccess(api);
}
