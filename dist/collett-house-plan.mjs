import {collisionParts} from './vehicle-scenery-policy.mjs';

// Photo-based, east-facing two-story house just north of 7-Eleven. Local u
// points east and v points south, in metres; plan coordinates use .31 m units.
// Closed domestic scenery, with no new discovery identity or saved state.
const M=.31,F=Object.freeze,point=p=>F([...p]),bounds=b=>F([...b]);
const origin=point([-385,305]);
export const collettHousePoint=(u,v)=>[origin[0]+u/M,origin[1]+v/M];
export const collettHouseLocal=(x,z)=>[(x-origin[0])*M,(z-origin[1])*M];
const localBounds=b=>bounds([...collettHousePoint(b[0],b[1]),...collettHousePoint(b[2],b[3])]);
const localPath=ps=>F(ps.map(p=>point(collettHousePoint(...p))));
const rectangle=b=>F([[b[0],b[1]],[b[2],b[1]],[b[2],b[3]],[b[0],b[3]]].map(point));
const inside=(x,z,b,m=0)=>x>=b[0]-m&&x<=b[2]+m&&z>=b[1]-m&&z<=b[3]+m;
const roof=(id,b,kind,eave,top)=>F({id,bounds:localBounds(b),kind,eave,top,thickness:.13});
const roofs=F([
 roof('main-upper-hip',[-10.5,-7.6,-2.0,7.35],'hip',6.15,7.20),
 roof('south-front-gable',[-5.8,2.5,-1.45,6.55],'gable',5.96,7.05),
 roof('north-front-gable',[-5.8,-3.0,-1.45,.95],'gable',5.96,7.05),
 roof('broad-garage-hip',[-4.9,-4.05,.48,7.3],'hip',3.06,4.08),
 roof('recessed-entry-hip',[-2.6,-7.35,-.95,-4.0],'hip',3.55,3.95)
]);

export function collettHouseRoofPlaneHeight(r,x,z){
 const [w,n,e,s]=r.bounds,half=r.kind==='gable'?(s-n)/2:Math.min(e-w,s-n)/2;
 const inset=r.kind==='gable'?Math.min(z-n,s-z):Math.min(x-w,e-x,z-n,s-z);
 return r.eave+(r.top-r.eave)*Math.max(0,Math.min(1,inset/half));
}

// Top faces are wound upward. Geometry, flight clearance and roof support
// consume the same planes rather than a tall rectangular collision box.
export function collettHouseRoofFaces(r){
 const [w,n,e,s]=r.bounds,h=r.eave,t=r.top;
 if(r.kind==='gable'){
  const z=(n+s)/2;
  return [[[w,h,n],[w,t,z],[e,t,z],[e,h,n]],[[w,t,z],[w,h,s],[e,h,s],[e,t,z]]];
 }
 if(e-w>=s-n){
  const z=(n+s)/2,a=w+(s-n)/2,b=e-(s-n)/2;
  return [[[w,h,n],[a,t,z],[b,t,z],[e,h,n]],[[e,h,n],[b,t,z],[e,h,s]],[[e,h,s],[b,t,z],[a,t,z],[w,h,s]],[[w,h,s],[a,t,z],[w,h,n]]];
 }
 const x=(w+e)/2,a=n+(e-w)/2,b=s-(e-w)/2;
 return [[[w,h,n],[x,t,a],[e,h,n]],[[e,h,n],[x,t,a],[x,t,b],[e,h,s]],[[e,h,s],[x,t,b],[w,h,s]],[[w,h,s],[x,t,b],[x,t,a],[w,h,n]]];
}

const wall=(id,b,roofIndex,base=.08)=>F({id,kind:'wall',bounds:localBounds(b),base,roof:roofs[roofIndex]});
const walls=F([
 wall('main-two-story-body',[-10.05,-7.2,-2.25,6.9],0),
 wall('south-upper-gabled-front',[-5.75,2.7,-1.7,6.35],1,3.32),
 wall('north-upper-gabled-front',[-5.75,-2.8,-1.7,.75],2,3.32),
 wall('three-car-garage',[-4.6,-3.8,0,6.9],3)
]);
const solid=(id,b,base,top,finish,kind)=>F({id,bounds:localBounds(b),base,top,finish,...(kind?{kind}:{})});
const fixtures=F([
 solid('main-foundation',[-10.05,-7.2,-2.25,6.9],-.025,.08,'concrete','building'),
 solid('garage-foundation',[-4.6,-3.8,0,6.9],-.025,.08,'concrete','building'),
 solid('entry-step',[-1.10,-5.75,-.72,-4.35],0,.07,'concrete'),
 solid('entry-porch',[-2.25,-6.15,-1.10,-4.15],0,.14,'concrete'),
 solid('white-chimney',[-6.2,.95,-5.10,2.10],5.9,7.95,'stucco','building'),
 solid('chimney-cap',[-6.30,.85,-5.0,2.2],7.95,8.08,'trim','roof'),
 solid('south-boundary-wall',[-10.7,8.30,5.0,8.43],0,.72,'stucco','fence'),
 solid('south-side-gate',[-2.38,6.92,-2.28,8.30],0,1.80,'trim','gate'),
 solid('stone-mailbox-pillar',[6.85,-4.65,7.45,-4.05],0,1.12,'stone','mailbox'),
 solid('mailbox-pillar-cap',[6.80,-4.70,7.50,-4.0],1.12,1.20,'trim','mailbox')
]);
const driveway=F({bounds:localBounds([0,-3.8,8.99,6.9]),outline:localPath([[0,-3.8],[8.99,-3.8],[8.99,7.25],[0,6.9]]),height:.012});
const walkCenters=[];
// A gentle S curve runs around the front lawn island to the north entry.
for(let i=0;i<=14;i++){
 const t=i/14,u=8.85-9.94*t,v=-8.15+3.1*(t*t*(3-2*t));
 walkCenters.push([u,v]);
}
const walkEdges=[[],[]];
for(let i=0;i<walkCenters.length;i++){
 const p=walkCenters[i],a=walkCenters[Math.max(0,i-1)],b=walkCenters[Math.min(walkCenters.length-1,i+1)],d=[b[0]-a[0],b[1]-a[1]],l=Math.hypot(...d),n=[-d[1]/l,d[0]/l];
 for(let side=0;side<2;side++){const sign=side?1:-1;walkEdges[side].push([p[0]+n[0]*.55*sign,p[1]+n[1]*.55*sign]);}
}
const walk=F({outline:localPath([...walkEdges[0],...walkEdges[1].reverse()]),height:.014,centerline:localPath(walkCenters)});
const surfaces=F([driveway,walk]);
const trees=F([
 F({id:'south-front-shade-tree',p:point(collettHousePoint(3.2,8.9)),radius:.17,stemHeight:3.0,height:5.9,crown:1.75,style:'broadleaf'}),
 F({id:'north-entry-shade-tree',p:point(collettHousePoint(1.15,-7.95)),radius:.14,stemHeight:2.6,height:5.6,crown:1.65,style:'broadleaf'}),
 ...[-5.6,-2.8,0,2.8,5.6].map((v,i)=>F({id:'rear-cypress-'+i,p:point(collettHousePoint(-11.45,v)),radius:.11,stemHeight:4.4,height:8.9+(i%3)*.36,crown:.57,style:'cypress'}))
]);
const outline=localPath([[-10.05,-7.2],[-2.25,-7.2],[-2.25,-3.8],[0,-3.8],[0,6.9],[-10.05,6.9]]);
export const collettHouse=F({
 id:'collett-house',name:'Collett Avenue house',facing:'east',origin,
 bounds:bounds([-430,268,-356,342]),building:localBounds([-10.05,-7.2,0,6.9]),outline,
 walls,roofs,fixtures,trees,surfaces,driveway,walk,roofTop:8.08,
 lawns:F([localBounds([-12.65,-10.5,8.99,10.5])]),
 garageDoors:F([
  F({id:'south-double-garage',p:point(collettHousePoint(.035,3.45)),width:6.0,height:2.5}),
  F({id:'north-single-garage',p:point(collettHousePoint(.035,-1.55)),width:2.85,height:2.5})
 ]),
 entry:F({p:point(collettHousePoint(-2.20,-4.95)),floor:.14}),
 walkRoute:localPath([[8.99,-8.15],[6.0,-7.5],[3.5,-6.5],[1.1,-5.4],[-.75,-5.05],[-1.65,-5.05]]),
 driveRoute:localPath([[8.5,3.45],[5.5,3.45],[2.8,3.45]])
});

export function collettHouseInPolygon(x,z,poly){
 let hit=false;
 for(let i=0,j=poly.length-1;i<poly.length;j=i++){
  const a=poly[i],b=poly[j];
  if((a[1]>z)!==(b[1]>z)&&x<(b[0]-a[0])*(z-a[1])/(b[1]-a[1])+a[0])hit=!hit;
 }
 return hit;
}
export const collettHouseReservedAt=(x,z,margin=0)=>inside(x,z,collettHouse.bounds,margin);
export function collettHouseGroundHeight(x,z){
 if(!collettHouseReservedAt(x,z))return undefined;
 for(const s of surfaces)if(collettHouseInPolygon(x,z,s.outline))return s.height;
 return 0;
}
function partsAt(x,z,margin=0,vehicle=false){
 const result=[],m=margin/M;
 for(const w of walls)if(inside(x,z,w.bounds,m)){
  const px=Math.max(w.bounds[0],Math.min(w.bounds[2],x)),pz=Math.max(w.bounds[1],Math.min(w.bounds[3],z));
  result.push([w.base,collettHouseRoofPlaneHeight(w.roof,px,pz)-w.roof.thickness]);
 }
 for(const p of collisionParts(fixtures,vehicle))if(inside(x,z,p.bounds,m))result.push([p.base,p.top]);
 for(const r of roofs)if(inside(x,z,r.bounds)){const top=collettHouseRoofPlaneHeight(r,x,z);result.push([top-r.thickness,top]);}
 return result;
}
export const collettHouseTreeBlocked=(x,z,y=0,bodyHeight=1.64,margin=.12)=>trees.some(t=>Math.hypot(x-t.p[0],z-t.p[1])*M<t.radius+margin&&y<t.stemHeight&&y+bodyHeight>0);
export function collettHouseGroundBlocked(x,z,y=0,bodyHeight=1.64,margin=.12,vehicle=false){
 return collettHouseReservedAt(x,z,margin/M)&&(partsAt(x,z,margin,vehicle).some(([base,top])=>y<top-.035&&y+bodyHeight>base+.015)||!vehicle&&collettHouseTreeBlocked(x,z,y,bodyHeight,margin));
}
export function collettHouseHeight(x,z,previous,{vehicle=false,bodyHeight=1.64,margin=.12,step=.34}={}){
 if(!collettHouseReservedAt(x,z,margin/M)||!Number.isFinite(previous))return undefined;
 const candidates=[collettHouseGroundHeight(x,z),...partsAt(x,z,margin,vehicle).map(p=>p[1])].filter(top=>Number.isFinite(top)&&Math.abs(previous-top)<=step).sort((a,b)=>b-a);
 for(const top of candidates)if(!collettHouseGroundBlocked(x,z,top,bodyHeight,margin,vehicle))return top;
 return collettHouseGroundBlocked(x,z,previous,bodyHeight,margin,vehicle)?null:undefined;
}
export function collettHouseRoofHeight(x,z){
 let top;
 for(const r of roofs)if(inside(x,z,r.bounds))top=Math.max(top??-Infinity,collettHouseRoofPlaneHeight(r,x,z));
 for(const p of fixtures)if(p.id.includes('chimney')&&inside(x,z,p.bounds))top=Math.max(top??-Infinity,p.top);
 return top;
}
export function collettHouseFlightHeight(x,z,{ignoreTrees=false,vehicle=false}={}){
 if(!collettHouseReservedAt(x,z))return undefined;
 let top=Math.max(collettHouseGroundHeight(x,z)??0,...partsAt(x,z,0,vehicle).map(p=>p[1]));
 if(!ignoreTrees&&!vehicle)for(const t of trees)if(Math.hypot(x-t.p[0],z-t.p[1])*M<t.radius)top=Math.max(top,t.stemHeight);
 return top;
}
export function collettHouseCeiling(x,z,floor=0,{vehicle=false}={}){
 return !collettHouseReservedAt(x,z)?Infinity:Math.min(Infinity,...partsAt(x,z,0,vehicle).filter(([,top])=>top>floor+.05).map(([base])=>base));
}
