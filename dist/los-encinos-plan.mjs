import {collisionParts} from './vehicle-scenery-policy.mjs';
import {venturaCenterZ} from './road-grid.mjs';

// An interpretation of Los Encinos within the game's compressed neighborhood.
// The adobe retains its documented approximately 150 by 20 foot body. The
// roughly 1.05-acre grounds, pond, other buildings and their spacing are modeled
// approximations, not a survey of the real 4.7-acre park. One entrance follows
// Ventura north between the retained IHOP and 7-Eleven before widening behind
// those businesses. The same plan is used in every time period.
// Local u runs east along Ventura, v runs north; local units are metres.
const M=.31,slope=.06,norm=Math.hypot(1,slope),freeze=Object.freeze;
const anchor=freeze([-550,venturaCenterZ(-550)-40]);
export function losEncinosParkPoint(u,v){return [anchor[0]+(u+slope*v)/(M*norm),anchor[1]+(slope*u-v)/(M*norm)]}
export function losEncinosParkLocal(x,z){const dx=(x-anchor[0])*M/norm,dz=(z-anchor[1])*M/norm;return [dx+slope*dz,slope*dx-dz]}
const rect=([w,n,e,s])=>[[w,n],[e,n],[e,s],[w,s]];
const bounds=ps=>[Math.min(...ps.map(p=>p[0])),Math.min(...ps.map(p=>p[1])),Math.max(...ps.map(p=>p[0])),Math.max(...ps.map(p=>p[1]))];
const inside=([u,v],[w,n,e,s],margin=0)=>u>=w-margin&&u<=e+margin&&v>=n-margin&&v<=s+margin;
const project=ps=>ps.map(p=>losEncinosParkPoint(...p));
const withinPolygon=(p,poly)=>{
 let result=false;
 for(let i=0,j=poly.length-1;i<poly.length;j=i++){
  const a=poly[i],b=poly[j];
  if((a[1]>p[1])!==(b[1]>p[1])&&p[0]<(b[0]-a[0])*(p[1]-a[1])/(b[1]-a[1])+a[0])result=!result;
 }
 return result;
};
const distanceToSegment=(p,a,b)=>{
 const dx=b[0]-a[0],dv=b[1]-a[1],t=Math.max(0,Math.min(1,((p[0]-a[0])*dx+(p[1]-a[1])*dv)/(dx*dx+dv*dv||1)));
 return Math.hypot(p[0]-a[0]-t*dx,p[1]-a[1]-t*dv);
};
const regions=[[-7.5,0,7.5,36.3],[-18.4,36.3,19.8,37.2],[-29,37.2,32,97]];
const outlineLocal=[[-7.5,0],[7.5,0],[7.5,36.3],[19.8,36.3],[19.8,37.2],[32,37.2],[32,97],[-29,97],[-29,37.2],[-18.4,37.2],[-18.4,36.3],[-7.5,36.3]];
const lotOutline=project(outlineLocal),lot=bounds(lotOutline);

const adobe={id:'de-la-ossa-adobe',name:'De la Ossa Adobe',bounds:[-23.85,69,21.85,75.1],
 width:45.7,depth:6.1,wall:3.15,eave:3.15,peak:4.95,ridgeV:72.05,
 roof:[-24.30,68.55,22.30,75.55],roofThickness:.13,
 // The adobe's covered verandas occupy both long sides and its west end.
 verandas:[{id:'south-veranda',bounds:[-24.30,66.5,22.30,69],innerV:69,outerV:66.5},
  {id:'north-veranda',bounds:[-24.30,75.1,22.30,77.6],innerV:75.1,outerV:77.6},
  {id:'west-veranda',bounds:[-26.35,66.5,-23.85,77.6],innerU:-23.85,outerU:-26.35}],
 verandaInner:3.15,verandaOuter:2.85,verandaThickness:.12,
 posts:[],chimneys:[{bounds:[-12.7,71.6,-11.85,72.5],top:6.10},{bounds:[10.0,71.6,10.85,72.5],top:5.96}]};
for(const v of [66.7,77.4])for(let i=0;i<=11;i++)adobe.posts.push({u:-23.75+i*4.12,v,radius:.075,top:2.90});
for(const v of [69.1,72.05,75.0])adobe.posts.push({u:-26.15,v,radius:.075,top:2.90});
const garnier={id:'garnier-building',name:'Garnier stone building',bounds:[16.5,84,29.5,91],
 width:13,depth:7,wall:6.45,eave:6.45,peak:8.4,ridgeV:87.5,roof:[16.05,83.55,29.95,91.45],roofThickness:.14};
const serviceBuildings=[
 {id:'stone-store-west',name:'Stone storage room',bounds:[20.6,78.9,23.2,81.7],wall:2.25,eave:2.25,peak:2.85,ridgeV:80.3,roof:[20.4,78.7,23.4,81.9],roofThickness:.10},
 {id:'stone-store-east',name:'Stone service room',bounds:[23.4,78.9,26.0,81.7],wall:2.25,eave:2.25,peak:2.85,ridgeV:80.3,roof:[23.2,78.7,26.2,81.9],roofThickness:.10}
];

// A broad, rounded irregular basin follows the recognizable shape in the
// supplied aerial. Its dimensions are deliberately compressed for this map.
const pondCenter=[1,49.3];
let pondRing=[[-7.7,-9.5],[-11.7,-8.1],[-12.6,-5.1],[-10.0,-.7],[-11.2,4.4],[-8.9,8.0],[-3.3,10.0],
 [3.7,9.9],[8.9,7.1],[12.2,3.0],[12.7,-2.2],[10.1,-6.8],[5.0,-9.5],[-1.8,-9.2]];
for(let pass=0;pass<2;pass++)pondRing=pondRing.flatMap((p,i)=>{const q=pondRing[(i+1)%pondRing.length];return [[p[0]*.75+q[0]*.25,p[1]*.75+q[1]*.25],[p[0]*.25+q[0]*.75,p[1]*.25+q[1]*.75]]});
const pond={id:'los-encinos-pond',center:pondCenter,width:25.3,depth:19.5,waterHeight:.025,edgeHeight:.22,edgeWidth:.55,
 outline:pondRing.map(p=>[p[0]+pondCenter[0],p[1]+pondCenter[1]]),
 bankOutline:pondRing.map(p=>[p[0]*1.055+pondCenter[0],p[1]*1.055+pondCenter[1]])};
const spring={id:'spring-inlet',u:8.5,v:59.75,width:2.35,depth:1.55,top:.52,bounds:[7.325,58.975,9.675,60.525]};
const sign={id:'park-name-sign',u:5,v:10,width:4.4,bottom:1.2,top:2.35,postTop:2.48,postOffsets:[-1.88,1.88],depth:.15};
const historySign={id:'park-history-sign',u:-21,v:45,width:1.9,bottom:.65,top:1.80,postTop:1.88,postOffsets:[-.70,.70],depth:.12};
const paths=[
 {id:'ventura-entry',width:2.6,points:[[0,-1.6],[0,26],[0,37.5],[-17.0,37.5],[-17.0,61.8],[-1,63.3]]},
 {id:'pond-east-loop',width:2.5,points:[[0,37.5],[18.4,37.5],[18.4,61.8],[-1,63.3]]},
 {id:'adobe-approach',width:2.8,points:[[-1,63.3],[-1,66.5]]},
 {id:'west-lawn-walk',width:2.2,points:[[-17,61.8],[-27.65,61.8],[-27.65,80.7],[-16,80.7],[-16,91.5],[11,91.5]]},
 {id:'east-lawn-walk',width:2.2,points:[[18.4,61.8],[28.9,63.3],[28.9,82.8],[11.5,82.8],[11.5,91.5]]},
 {id:'history-approach',width:2.2,points:[[-17,41.8],[-21,41.8],[-21,43.0]]},
 {id:'name-sign-approach',width:2.2,points:[[0,6],[5,6]]}
];
const tables=[[-9,86.0],[2,87.0]].map(([u,v],i)=>({id:'los-encinos-picnic-'+i,u,v,width:2.35,depth:1.75,top:.78}));
const benches=[[-20.8,56.3],[23.1,50.7]].map(([u,v],i)=>({id:'los-encinos-bench-'+i,u,v,width:2.1,depth:.58,top:.94}));
const fences=[{a:[-6.15,2],b:[-2.1,2]},{a:[2.1,2],b:[7.1,2]},
 {a:[-6.15,2],b:[-6.15,7.3]},{a:[7.1,2],b:[7.1,3.3]}].map((f,i)=>({...f,id:'entry-wood-rail-'+i,radius:.08,top:1.05}));
const trees=[[-24.5,39.7,11.1,4.7],[-24.5,91.0,12.0,5.0],[-3.0,94.0,11.5,5.1],
 [29.2,40.4,10.6,4.4],[26.2,72.5,11.4,4.4],[-9.3,80.8,10.5,4.6]]
 .map(([u,v,height,crown],i)=>({id:'los-encinos-oak-'+i,u,v,p:losEncinosParkPoint(u,v),height,crown,radius:.34+(i%3)*.045,phase:i*1.91}));
const oakLobes=[[0,0,.77,1,.43],[.43,.18,.72,.72,.35],[-.40,.15,.70,.77,.36],[.04,-.42,.69,.77,.34],[-.12,.40,.72,.67,.33]];

const solids=[];
const buildings=[adobe,garnier,...serviceBuildings],buildingIds=new Set(buildings.map(b=>b.id));
const solid=(id,box,bottom,top)=>solids.push({id,bounds:box,bottom,top});
for(const b of [adobe,garnier,...serviceBuildings])solid(b.id,b.bounds,0,b.peak);
for(const [i,c] of adobe.chimneys.entries())solid('adobe-chimney-'+i,c.bounds,adobe.eave,c.top);
for(const [i,p] of adobe.posts.entries())solid('adobe-porch-post-'+i,[p.u-p.radius,p.v-p.radius,p.u+p.radius,p.v+p.radius],0,p.top);
for(const s of [sign,historySign]){
 solid(s.id,[s.u-s.width/2,s.v-s.depth/2,s.u+s.width/2,s.v+s.depth/2],s.bottom,s.top);
 for(const [i,du] of s.postOffsets.entries())solid(s.id+'-post-'+i,[s.u+du-.075,s.v-.075,s.u+du+.075,s.v+.075],0,s.postTop);
}
solid(spring.id,spring.bounds,0,spring.top);
for(const t of tables)solid(t.id,[t.u-t.width/2-.10,t.v-t.depth/2-.10,t.u+t.width/2+.10,t.v+t.depth/2+.10],0,t.top);
for(const b of benches)solid(b.id,[b.u-b.width/2-.06,b.v-b.depth/2-.06,b.u+b.width/2+.06,b.v+b.depth/2+.06],0,b.top);
const roofHeight=(b,p)=>{
 if(!inside(p,b.roof))return undefined;
 const half=(b.roof[3]-b.roof[1])/2;
 return b.peak-(b.peak-b.eave)*Math.abs(p[1]-b.ridgeV)/half;
};
const verandaHeight=(v,p)=>{
 if(!inside(p,v.bounds))return undefined;
 const t=v.innerU===undefined?(p[1]-v.innerV)/(v.outerV-v.innerV):(p[0]-v.innerU)/(v.outerU-v.innerU);
 return adobe.verandaInner+(adobe.verandaOuter-adobe.verandaInner)*Math.max(0,Math.min(1,t));
};
const readerPoint=losEncinosParkPoint(-21,41.8),signFocus=losEncinosParkPoint(5,6);
const visitorStop={id:'los-encinos',name:'Los Encinos State Historic Park',directoryName:'Los Encinos State Historic Park · Ventura Boulevard',
 p:losEncinosParkPoint(-7,27),target:losEncinosParkPoint(0,69),level:0,height:0,outdoor:true,regional:true,shared:true,pitch:.065,fov:73};
const walkRoutes=[[[0,-6],[0,6],[5,6]],[[0,-6],[0,37.5],[-17,37.5],[-17,41.8],[-21,41.8]],
 [[-17,41.8],[-17,61.8],[-1,63.3],[-1,68]],[[0,37.5],[18.4,37.5],[18.4,61.8],[28.9,63.3],[28.9,82.8],[23,82.8]],
 [[-17,61.8],[-27.65,61.8],[-27.65,80.7],[-16,80.7],[-16,91.5],[11.5,91.5],[11.5,82.8],[23,82.8]]].map(project);
export const losEncinosPark=freeze({id:visitorStop.id,name:visitorStop.name,anchor,point:losEncinosParkPoint,local:losEncinosParkLocal,
 lot,lotOutline,lotLocal:[-29,0,32,97],outlineLocal,regions,adobe,garnier,serviceBuildings,pond,spring,sign,historySign,paths,tables,benches,fences,trees,oakLobes,solids,
 visitorStop,discoveryPoint:losEncinosParkPoint(-17,43),readerPoint,signFocus,walkRoute:walkRoutes[1],walkRoutes,
 roadsideEntry:losEncinosParkPoint(0,0),roadsideApproach:losEncinosParkPoint(0,-6),
 historicalApproximation:'The compressed grounds preserve the adobe, pond and north lawn relationship; the current park presentation appears in every era.'});

export function losEncinosParkContains(x,z,marginMetres=0){const p=losEncinosParkLocal(x,z);return regions.some(r=>inside(p,r,marginMetres))}
export const losEncinosReservedAt=losEncinosParkContains;
export function losEncinosGroundBlocked(x,z,y=0,bodyHeight=1.64,margin=.08,vehicle=false){
 if(y+bodyHeight<0||!losEncinosParkContains(x,z,Math.max(.6,margin)))return false;
 const p=losEncinosParkLocal(x,z);
 if(collisionParts(solids,vehicle).some(s=>!buildingIds.has(s.id)&&inside(p,s.bounds,margin)&&y<s.top-.015&&y+bodyHeight>s.bottom+.015))return true;
 if(!vehicle&&y<pond.edgeHeight&&(withinPolygon(p,pond.bankOutline)||pond.bankOutline.some((a,i)=>distanceToSegment(p,a,pond.bankOutline[(i+1)%pond.bankOutline.length])<margin)))return true;
 for(const b of buildings){
  const top=roofHeight(b,p);
  if(inside(p,b.bounds,margin)&&y<(top??b.wall)-.015&&y+bodyHeight>0)return true;
  if(top!==undefined&&y<top-.015&&y+bodyHeight>top-b.roofThickness)return true;
 }
 for(const v of adobe.verandas){const top=verandaHeight(v,p);if(top!==undefined&&y<top-.015&&y+bodyHeight>top-adobe.verandaThickness)return true}
 if(!vehicle&&fences.some(f=>y<f.top&&distanceToSegment(p,f.a,f.b)<f.radius+margin))return true;
 return !vehicle&&trees.some(t=>y<t.height*.60&&Math.hypot(p[0]-t.u,p[1]-t.v)<t.radius+margin);
}
export const losEncinosVehicleBlocked=(x,z,y=0,bodyHeight=1.55,margin=.16)=>losEncinosGroundBlocked(x,z,y,bodyHeight,margin,true);
export function losEncinosRoofHeight(x,z){
 const p=losEncinosParkLocal(x,z);let top;
 for(const b of buildings){const h=roofHeight(b,p);if(h!==undefined)top=Math.max(top??0,h)}
 for(const v of adobe.verandas){const h=verandaHeight(v,p);if(h!==undefined)top=Math.max(top??0,h)}
 for(const c of adobe.chimneys)if(inside(p,c.bounds))top=Math.max(top??0,c.top);
 return top;
}
export function losEncinosParkHeight(x,z,previous=0,{vehicle=false,bodyHeight=vehicle?1.55:1.64,margin=vehicle?.16:.08,step=vehicle?.56:.46}={}){
 if(!losEncinosParkContains(x,z,margin)||!Number.isFinite(previous))return undefined;
 const p=losEncinosParkLocal(x,z),roof=losEncinosRoofHeight(x,z);
 const candidates=[0,...(roof===undefined?[]:[roof]),...collisionParts(solids,vehicle).filter(s=>!buildingIds.has(s.id)&&inside(p,s.bounds)).map(s=>s.top)]
  .filter(y=>Math.abs(previous-y)<=step).sort((a,b)=>b-a);
 for(const y of candidates)if(!losEncinosGroundBlocked(x,z,y,bodyHeight,margin,vehicle))return y;
 if(!vehicle&&withinPolygon(p,pond.bankOutline))return null;
 return losEncinosGroundBlocked(x,z,previous,bodyHeight,margin,vehicle)?null:undefined;
}
export function losEncinosCeiling(x,z,floorY=0){
 const p=losEncinosParkLocal(x,z);let low=Infinity;
 for(const b of buildings){const h=roofHeight(b,p);if(h!==undefined&&h-b.roofThickness>floorY+.02)low=Math.min(low,h-b.roofThickness)}
 for(const v of adobe.verandas){const h=verandaHeight(v,p);if(h!==undefined&&h-adobe.verandaThickness>floorY+.02)low=Math.min(low,h-adobe.verandaThickness)}
 return low;
}
export function losEncinosFlightHeight(x,z,{ignoreTrees=false,vehicle=false}={}){
 if(!losEncinosParkContains(x,z,6))return undefined;
 const p=losEncinosParkLocal(x,z);let top;
 for(const s of collisionParts(solids,vehicle))if(!buildingIds.has(s.id)&&inside(p,s.bounds))top=Math.max(top??0,s.top);
 for(const b of buildings){const h=roofHeight(b,p);if(h!==undefined)top=Math.max(top??0,h)}
 for(const v of adobe.verandas){const h=verandaHeight(v,p);if(h!==undefined)top=Math.max(top??0,h)}
 if(!vehicle&&withinPolygon(p,pond.bankOutline))top=Math.max(top??0,pond.edgeHeight);
 for(const f of vehicle?[]:fences)if(distanceToSegment(p,f.a,f.b)<f.radius+.055)top=Math.max(top??0,f.top);
 for(const t of ignoreTrees||vehicle?[]:trees){
  if(Math.hypot(p[0]-t.u,p[1]-t.v)<t.radius+.03)top=Math.max(top??0,t.height*.60);
  for(const [du,dv,h,r,vertical] of oakLobes){
   const radius=t.crown*r,d=Math.hypot(p[0]-t.u-du*t.crown,p[1]-t.v-dv*t.crown);
   if(d<radius)top=Math.max(top??0,t.height*(h+vertical*.5*Math.sqrt(1-d*d/(radius*radius))));
  }
 }
 return top;
}
