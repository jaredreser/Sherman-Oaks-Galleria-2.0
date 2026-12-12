import {collisionParts} from './vehicle-scenery-policy.mjs';
// Exterior interpretation of Jared's supplied ranch-house photograph.
// Front faces east across the existing southern Hayvenhurst street. Local u
// runs right in the front view (north); local v runs back into the lot (west).
// The plan owns visible hard surfaces, roof planes, stems and access routes.
const M=.31,F=Object.freeze,point=p=>F([...p]),rect=b=>F([...b]);
const origin=F([-1125,1316]);
export const ranchPoint=(u,v)=>[origin[0]-v/M,origin[1]-u/M];
export const ranchLocal=(x,z)=>[(origin[1]-z)*M,(origin[0]-x)*M];
const inside=(x,z,b,m=0)=>x>=b[0]-m&&x<=b[2]+m&&z>=b[1]-m&&z<=b[3]+m;
const worldBounds=([u0,v0,u1,v1])=>rect([origin[0]-v1/M,origin[1]-u1/M,origin[0]-v0/M,origin[1]-u0/M]);
const outline=b=>F([[b[0],b[1]],[b[2],b[1]],[b[2],b[3]],[b[0],b[3]]].map(point));
const roof=(id,local,axis,eave,top)=>F({id,local:rect(local),bounds:worldBounds(local),axis,eave,top,thickness:.12});
const roofs=F([
 roof('garage-front-gable',[-13.45,-.55,-5.75,9.85],'v',2.72,3.87),
 roof('central-cross-roof',[-6.65,0,4.0,9.85],'u',2.95,4.05),
 roof('living-front-gable',[3.0,-.77,13.45,9.85],'v',2.95,4.35)
]);
export function ranchRoofPlaneHeight(r,x,z){
 const [u,v]=ranchLocal(x,z),[u0,v0,u1,v1]=r.local,lo=r.axis==='v'?u0:v0,hi=r.axis==='v'?u1:v1,cross=r.axis==='v'?u:v;
 return r.eave+(r.top-r.eave)*Math.max(0,1-Math.abs(cross-(lo+hi)/2)/((hi-lo)/2));
}
export function ranchRoofFaces(r){
 const [a,b,c,d]=r.local,mid=r.axis==='v'?(a+c)/2:(b+d)/2;
 const p=(u,v,y)=>{const [x,z]=ranchPoint(u,v);return [x,y,z]};
 return r.axis==='v'?
  [[p(a,b,r.eave),p(mid,b,r.top),p(mid,d,r.top),p(a,d,r.eave)],
   [p(mid,b,r.top),p(c,b,r.eave),p(c,d,r.eave),p(mid,d,r.top)]]:
  [[p(a,b,r.eave),p(c,b,r.eave),p(c,mid,r.top),p(a,mid,r.top)],
   [p(a,mid,r.top),p(c,mid,r.top),p(c,d,r.eave),p(a,d,r.eave)]];
}
const body=(id,local,r)=>F({id,local:rect(local),bounds:worldBounds(local),roof:roofs[r],base:.08});
const walls=F([
 body('garage',[-13,0,-6.2,9.4],0),
 body('central-wing',[-6.2,.5,3.5,9.4],1),
 body('living-wing',[3.5,-.22,13,9.4],2)
]);
const solid=(id,local,base,top,finish)=>F({id,local:rect(local),bounds:worldBounds(local),base,top,finish});
const fixtures=F([
 solid('front-chimney',[-5.0,.30,-3.8,1.65],.08,5.12,'brick'),
 solid('front-chimney-cap',[-5.12,.18,-3.68,1.77],5.12,5.25,'brick-cap'),
 solid('rear-chimney',[.2,7.4,1.1,8.3],3.4,4.83,'brick'),
 solid('rear-chimney-cap',[.1,7.3,1.2,8.4],4.83,4.94,'brick-cap'),
 solid('front-step',[.06,-1.70,2.38,-.72],0,.14,'stone'),
 solid('entry-landing',[.06,-.72,2.38,.60],0,.28,'stone')
]);
const driveway=F({bounds:rect([-1125.35,1339,-1081,1354]),westHeight:.08,eastHeight:-.11});
const approach=F({bounds:rect([-1127,1307.5,-1081,1317.0]),westHeight:0,eastHeight:-.11,curbX:-1087});
const slope=(s,x)=>s.westHeight+(s.eastHeight-s.westHeight)*Math.max(0,Math.min(1,(x-s.bounds[0])/(s.bounds[2]-s.bounds[0])));
const steppingStones=F(Array.from({length:8},(_,i)=>{
 const u=1.15+.26*Math.sin(i*.85),v=-10.5+i*1.16;
 return F({id:'stepping-stone-'+i,p:point(ranchPoint(u,v)),u,v,radiusU:.43,radiusV:.37,base:.008,top:.055});
}));
const trees=F([
 F({id:'front-pine',p:point(ranchPoint(12.5,-7.8)),radius:.45,stemHeight:11.4,height:15.1,crown:4.8,style:'pine'}),
 F({id:'garage-shade-tree',p:point(ranchPoint(-6.8,-5.8)),radius:.24,stemHeight:6.1,height:9.5,crown:3.0,style:'broadleaf'})
]);
const building=worldBounds([-13,-.22,13,9.4]);
export const hayvenhurstRanch=F({
 id:'hayvenhurst-ranch',name:'Hayvenhurst ranch house',facing:'east',origin,
 bounds:rect([-1182,1262,-1087,1374]),building,outline:outline(building),
 walls,roofs,fixtures,trees,steppingStones,driveway,approach,roofTop:5.25,
 garden:rect([-1124.8,1270,-1087,1337]),
 visitorStop:F({id:'hayvenhurst-ranch',name:'Hayvenhurst ranch house',directoryName:'Hayvenhurst · ranch house',
  p:point([-1046,1315]),target:point([-1132,1315]),height:-.11,level:0,pitch:.09,fov:64,
  outdoor:true,regional:true,shared:true,description:'The gray-green ranch house facing east across southern Hayvenhurst.'}),
 discovery:F({p:point(ranchPoint(1.2,-.30)),height:.28}),
 walkRoute:F([[-1081,1312.2],[-1087,1312.2],...steppingStones.map(p=>p.p),ranchPoint(1.2,-1.25),ranchPoint(1.2,-.3)].map(point)),
 driveRoute:F([[-1060,1346.5],[-1082,1346.5],[-1098,1346.5],[-1118,1346.5]].map(point))
});
export const ranchReservedAt=(x,z,margin=0)=>inside(x,z,hayvenhurstRanch.bounds,margin);
const owned=(x,z,margin=0)=>ranchReservedAt(x,z,margin)||inside(x,z,driveway.bounds,margin)||inside(x,z,approach.bounds,margin);
const stoneAt=(x,z,s,margin=0)=>{const [u,v]=ranchLocal(x,z);return ((u-s.u)/(s.radiusU+margin))**2+((v-s.v)/(s.radiusV+margin))**2<=1;};
export function ranchGroundHeight(x,z){
 if(inside(x,z,driveway.bounds))return slope(driveway,x);
 if(inside(x,z,approach.bounds)&&x>approach.curbX)return -.11*Math.min(1,(x-approach.curbX)/(approach.bounds[2]-approach.curbX));
 return 0;
}
const wallHeight=(w,x,z)=>ranchRoofPlaneHeight(w.roof,Math.max(w.bounds[0],Math.min(w.bounds[2],x)),Math.max(w.bounds[1],Math.min(w.bounds[3],z)))-w.roof.thickness;
function partsAt(x,z,margin=0,vehicle=false){
 const parts=[],m=margin/M;
 for(const w of walls)if(inside(x,z,w.bounds,m))parts.push([-.03,wallHeight(w,x,z)]);
 for(const f of collisionParts(fixtures,vehicle))if(inside(x,z,f.bounds,m))parts.push([f.base,f.top]);
 for(const r of roofs)if(inside(x,z,r.bounds)){const top=ranchRoofPlaneHeight(r,x,z);parts.push([top-r.thickness,top]);}
 for(const s of collisionParts(steppingStones,vehicle))if(stoneAt(x,z,s))parts.push([s.base,s.top]);
 return parts;
}
export const ranchTreeBlocked=(x,z,y=0,bodyHeight=1.64,margin=.12)=>trees.some(t=>Math.hypot(x-t.p[0],z-t.p[1])*M<t.radius+margin&&y<t.stemHeight&&y+bodyHeight>0);
export function ranchGroundBlocked(x,z,y=0,bodyHeight=1.64,margin=.12,vehicle=false){
 return owned(x,z,margin/M)&&(partsAt(x,z,margin,vehicle).some(([base,top])=>y<top-.035&&y+bodyHeight>base+.015)||!vehicle&&ranchTreeBlocked(x,z,y,bodyHeight,margin));
}
export function ranchHeight(x,z,previous,{vehicle=false,bodyHeight=1.64,margin=.12,step=.34}={}){
 if(!owned(x,z,margin/M)||!Number.isFinite(previous))return undefined;
 const candidates=[ranchGroundHeight(x,z),...partsAt(x,z,margin,vehicle).map(p=>p[1])].filter(top=>Math.abs(previous-top)<=step).sort((a,b)=>b-a);
 for(const top of candidates)if(!ranchGroundBlocked(x,z,top,bodyHeight,margin,vehicle))return top;
 return ranchGroundBlocked(x,z,previous,bodyHeight,margin,vehicle)?null:undefined;
}
export function ranchRoofHeight(x,z){
 let h;
 for(const r of roofs)if(inside(x,z,r.bounds))h=Math.max(h??-Infinity,ranchRoofPlaneHeight(r,x,z));
 for(const f of fixtures)if(f.id.includes('chimney')&&inside(x,z,f.bounds))h=Math.max(h??-Infinity,f.top);
 return h;
}
export function ranchFlightHeight(x,z,{ignoreTrees=false,vehicle=false}={}){
 if(!owned(x,z))return undefined;
 let h=Math.max(ranchGroundHeight(x,z),...partsAt(x,z,0,vehicle).map(p=>p[1]));
 if(!ignoreTrees&&!vehicle)for(const t of trees)if(Math.hypot(x-t.p[0],z-t.p[1])*M<t.radius)h=Math.max(h,t.stemHeight);
 return h;
}
export function ranchCeiling(x,z,floor=0,{vehicle=false}={}){
 return !owned(x,z)?Infinity:Math.min(Infinity,...partsAt(x,z,0,vehicle).filter(([,top])=>top>floor+.05).map(([base])=>base));
}
