import {venturaCenterZ} from './road-grid.mjs';

// A compressed interpretation of Encino / Genesta Park placed, as requested,
// west of the existing 16501 Ventura building, directly east of Newcastle.
// This is not a surveyed parcel.
// u runs east along Ventura; v runs north into the grounds. Units are metres.
const M=.31,slope=.06,norm=Math.hypot(1,slope);
const seedAnchor=Object.freeze([-1530,venturaCenterZ(-1530)-43]);
export const genestaParkOffset=Object.freeze([117,7.02]);
const anchor=Object.freeze([seedAnchor[0]+genestaParkOffset[0],seedAnchor[1]+genestaParkOffset[1]]);
export function genestaParkPoint(u,v){return [anchor[0]+(u+slope*v)/(M*norm),anchor[1]+(slope*u-v)/(M*norm)]}
export function genestaParkLocal(x,z){const dx=(x-anchor[0])*M/norm,dz=(z-anchor[1])*M/norm;return [dx+slope*dz,slope*dx-dz]}
const rect=([w,n,e,s])=>[[w,n],[e,n],[e,s],[w,s]],project=b=>rect(b).map(p=>genestaParkPoint(...p));
const bounds=ps=>[Math.min(...ps.map(p=>p[0])),Math.min(...ps.map(p=>p[1])),Math.max(...ps.map(p=>p[0])),Math.max(...ps.map(p=>p[1]))];
const lotLocal=[-26,0,26,60],lotOutline=project(lotLocal),lot=bounds(lotOutline);
// One court frame rotates the complete 28 by 15 m playing surface, its paint,
// baskets, boards, support arms and lights. Longitudinal +a points north into
// the park; +b points west. Public hoop/light coordinates remain park-local.
const courtCenter=Object.freeze([8,28]);
export const genestaCourtLocal=(a,b)=>[courtCenter[0]-b,courtCenter[1]+a];
export const genestaCourtPoint=(a,b)=>genestaParkPoint(...genestaCourtLocal(a,b));
const courtBounds=b=>bounds(rect(b).map(p=>genestaCourtLocal(...p)));
const hoopShape={postHeight:3.72,boardBottom:2.88,boardTop:3.93,boardWidth:1.80,rimHeight:3.05};
const courtLocal={bounds:[-14,-7.5,14,7.5],apron:[-17,-10.5,17,10.5],center:[0,0],
 hoops:[{post:[-16,0],board:[-12.8,0],rim:[-12.18,0],side:1},{post:[16,0],board:[12.8,0],rim:[12.18,0],side:-1}].map(h=>({...h,...hoopShape})),
 lights:[[-17.7,-9],[17.7,9]]};
const court={bounds:courtBounds(courtLocal.bounds),apron:courtBounds(courtLocal.apron),center:courtCenter,length:28,width:15,height:.032,
 local:courtLocal,yaw:Math.PI/2-Math.atan(slope),
 hoops:courtLocal.hoops.map(h=>({...h,post:genestaCourtLocal(...h.post),board:genestaCourtLocal(...h.board),rim:genestaCourtLocal(...h.rim)})),
 lights:courtLocal.lights.map(p=>genestaCourtLocal(...p))};
// The broad west lawn and promenade separate Newcastle's front gardens from
// the court apron. The cross-path meets that apron without crossing the court.
const paths=[{bounds:[-14.35,0,-11.65,58]},{bounds:[-24,32.4,-2.5,35.1]},{bounds:[-24,57.4,23,59.5]}];
const tables=[[-17,40],[-5,51.5],[21,39],[-19,47.5],[8,53]].map(([u,v],i)=>({id:'genesta-picnic-'+i,u,v,width:2.38,depth:1.78,top:.79}));
const benches=[[-18,3.1],[22.4,18.6],[22,47.5]].map(([u,v],i)=>({id:'genesta-bench-'+i,u,v,width:2.0,depth:.58,top:.98}));
const trees=[[-22,4.7,8.4,3.9],[-10,5.4,9.7,4.2],[22.6,6.1,10.4,4.2],[22.7,28.7,9.8,4.5],
 [-22,36.8,10.5,4.6],[-7,47.3,11.3,5.1],[-3,55.8,9.4,4.0],[22.6,55.6,10.5,4.4],[-22,55.4,9.4,4.2]]
 .map(([u,v,height,crown],i)=>({id:'genesta-oak-'+i,u,v,p:genestaParkPoint(u,v),height,crown,radius:.32+(i%3)*.065,phase:i*2.17}));
const oakLobes=[[0,0,.79,1,.42],[.48,.18,.72,.72,.34],[-.44,.16,.69,.78,.36],[.06,-.45,.68,.79,.35],[-.12,.43,.72,.66,.32]];
const sign={u:-1.5,v:2.4,width:4.65,height:.92,bottom:1.0,top:1.92};
const solids=[];
const solid=(id,box,bottom,top)=>solids.push({id,bounds:box,bottom,top});
const courtSolid=(id,box,bottom,top)=>solid(id,courtBounds(box),bottom,top);
for(const t of tables)solid(t.id,[t.u-1.24,t.v-.93,t.u+1.24,t.v+.93],0,t.top);
for(const b of benches)solid(b.id,[b.u-1.03,b.v-.34,b.u+1.03,b.v+.34],0,b.top);
for(const [i,h] of courtLocal.hoops.entries()){
 const [pu,pv]=h.post,[bu,bv]=h.board,[ru,rv]=h.rim;
 courtSolid('hoop-post-'+i,[pu-.11,pv-.11,pu+.11,pv+.11],0,h.postHeight);
 courtSolid('hoop-arm-'+i,[Math.min(pu,bu)-.08,pv-.09,Math.max(pu,bu)+.08,pv+.09],3.62,3.78);
 courtSolid('hoop-board-'+i,[bu-.065,bv-.91,bu+.065,bv+.91],h.boardBottom,h.boardTop);
 courtSolid('hoop-rim-'+i,[ru-.25,rv-.25,ru+.25,rv+.25],3.01,3.10);
}
for(const [i,[u,v]] of courtLocal.lights.entries()){
 courtSolid('light-post-'+i,[u-.12,v-.12,u+.12,v+.12],0,7.45);
 courtSolid('light-head-'+i,[u-.28,v-.30,u+.28,v+.30],7.32,7.61);
}
for(const du of [-1.95,1.95])solid('sign-post',[sign.u+du-.06,sign.v-.06,sign.u+du+.06,sign.v+.06],0,2.02);
solid('park-sign',[sign.u-sign.width/2,sign.v-.055,sign.u+sign.width/2,sign.v+.055],sign.bottom,sign.top);
const visitorStop={id:'genesta-park',name:'Genesta Park',directoryName:'Genesta Park · Ventura Boulevard',
 p:genestaParkPoint(15.8,2.2),target:genestaParkPoint(-5.5,25),level:0,height:0,outdoor:true,regional:true,shared:true,pitch:.055,fov:72};
export const genestaPark=Object.freeze({id:visitorStop.id,name:visitorStop.name,anchor,point:genestaParkPoint,lot,lotOutline,lotLocal,
 court,courtOutline:project(court.bounds),courtApronOutline:project(court.apron),paths,tables,benches,trees,oakLobes,sign,solids,visitorStop,
 discoveryPoint:genestaParkPoint(-13,28),walkRoute:[genestaParkPoint(-13,-3),genestaParkPoint(-13,33.8),genestaParkPoint(-2.5,33.8),genestaParkPoint(8,33.8),genestaParkPoint(...courtCenter)],
 picnicRoute:[genestaParkPoint(-13,33.8),genestaParkPoint(-13,57.8),genestaParkPoint(-19,57.8)]});
const inside=([u,v],[w,n,e,s],margin=0)=>u>=w-margin&&u<=e+margin&&v>=n-margin&&v<=s+margin;
export function genestaParkContains(x,z,margin=0){return inside(genestaParkLocal(x,z),lotLocal,margin)}
// The district's established palm IDs/styles come from this original seed
// reservation. Moving the complete park must not regenerate that planting.
export function genestaParkSeedContains(x,z,margin=0){return genestaParkContains(x+genestaParkOffset[0],z+genestaParkOffset[1],margin)}
export function genestaParkHeight(x,z){return genestaParkContains(x,z)?0:undefined}
export function genestaParkGroundBlocked(x,z,y=0,bodyHeight=1.64){
 if(y+bodyHeight<0||!genestaParkContains(x,z,.4))return false;
 const p=genestaParkLocal(x,z);
 if(solids.some(s=>inside(p,s.bounds)&&y<s.top&&y+bodyHeight>s.bottom))return true;
 return trees.some(t=>Math.hypot(p[0]-t.u,p[1]-t.v)<t.radius+.06&&y<t.height*.60);
}
export const genestaParkVehicleBlocked=(x,z,y=0,bodyHeight=1.55)=>genestaParkGroundBlocked(x,z,y,bodyHeight);
export function genestaParkFlightHeight(x,z,{ignoreTrees=false}={}){
 if(!genestaParkContains(x,z,5.3))return undefined;
 const p=genestaParkLocal(x,z);let top;
 for(const s of solids)if(inside(p,s.bounds))top=Math.max(top??0,s.top);
 for(const t of ignoreTrees?[]:trees){
  if(Math.hypot(p[0]-t.u,p[1]-t.v)<t.radius+.03)top=Math.max(top??0,t.height*.58);
  for(const [du,dv,h,r,vertical] of oakLobes){
   const radius=t.crown*r,distance=Math.hypot(p[0]-t.u-du*t.crown,p[1]-t.v-dv*t.crown);
   if(distance<radius)top=Math.max(top??0,t.height*(h+vertical*.5*Math.sqrt(1-distance*distance/(radius*radius))));
  }
 }
 return top;
}
