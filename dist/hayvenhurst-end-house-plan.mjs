import {collisionParts} from './vehicle-scenery-policy.mjs';
// North-facing interpretation of Jared's supplied white ranch-house photo.
// +x is east and +z is south in 0.31 m grid units. The front steps and garage
// drive meet the retained south street apron, without extending the road.
const M=.31,F=Object.freeze,point=p=>F([...p]),rect=b=>F([...b]);
const origin=point([-1060,1399]);
export const endHousePoint=(u,v)=>[origin[0]-u/M,origin[1]+v/M];
export const endHouseLocal=(x,z)=>[(origin[0]-x)*M,(z-origin[1])*M];
const inside=(x,z,b,m=0)=>x>=b[0]-m&&x<=b[2]+m&&z>=b[1]-m&&z<=b[3]+m;
const polygon=p=>F(p.map(point));
const outline=([w,n,e,s])=>polygon([[w,n],[e,n],[e,s],[w,s]]);
export function endHouseInPolygon(x,z,poly){
 let hit=false;
 for(let i=0,j=poly.length-1;i<poly.length;j=i++){
  const a=poly[i],b=poly[j],dx=b[0]-a[0],dz=b[1]-a[1],t=((x-a[0])*dx+(z-a[1])*dz)/(dx*dx+dz*dz);
  if(t>=0&&t<=1&&Math.hypot(x-a[0]-t*dx,z-a[1]-t*dz)<1e-7)return true;
  if((a[1]>z)!==(b[1]>z)&&x<(b[0]-a[0])*(z-a[1])/(b[1]-a[1])+a[0])hit=!hit;
 }
 return hit;
}
const solid=(id,b,base,top,finish)=>F({id,bounds:rect(b),base,top,finish});
const roofs=F([F({id:'low-hip-roof',bounds:rect([-1108,1395,-1020,1434]),eave:4.13,top:4.98,thickness:.12})]);
export function endHouseRoofPlaneHeight(roof,x,z){
 const [w,n,e,s]=roof.bounds,half=Math.min(e-w,s-n)/2;
 return roof.eave+(roof.top-roof.eave)*Math.min(1,Math.max(0,Math.min(x-w,e-x,z-n,s-z))/half);
}
export function endHouseRoofFaces(roof){
 const [w,n,e,s]=roof.bounds,h=roof.eave,t=roof.top;
 if(e-w>=s-n){const z=(n+s)/2,a=w+(s-n)/2,b=e-(s-n)/2;
  return [[[w,h,n],[e,h,n],[b,t,z],[a,t,z]],[[e,h,n],[e,h,s],[b,t,z]],
   [[e,h,s],[w,h,s],[a,t,z],[b,t,z]],[[w,h,s],[w,h,n],[a,t,z]]];}
 const x=(w+e)/2,a=n+(e-w)/2,b=s-(e-w)/2;
 return [[[w,h,n],[e,h,n],[x,t,a]],[[e,h,n],[e,h,s],[x,t,b],[x,t,a]],
  [[e,h,s],[w,h,s],[x,t,b]],[[w,h,s],[w,h,n],[x,t,a],[x,t,b]]];
}
const wall=(id,b)=>F({id,bounds:rect(b),base:-.02,brickTop:1.2,roof:roofs[0]});
const walls=F([
 wall('west-garage',[-1106,1400,-1080,1432]),
 wall('central-entry-wing',[-1080,1399,-1044,1432]),
 wall('east-picture-window-wing',[-1044,1397,-1022,1432])
]);
const stairs=F(Array.from({length:8},(_,i)=>{
 const inset=i*.25;
 return solid('broad-brick-step-'+i,[-1073+inset,1381.5+i*1.75,-1047-inset,1383.25+i*1.75],-.02,(i+1)*.15,'brick-step');
}));
const gardens=F([
 solid('east-front-lawn',[-1043.5,1373,-1020.5,1387],-.02,.75,'lawn'),
 solid('east-upper-lawn',[-1046,1387,-1020.5,1399],-.02,1.12,'lawn'),
 solid('west-entry-bed',[-1078.1,1384,-1073.5,1399],-.02,.98,'lawn')
]);
const fixtures=F([
 solid('entry-terrace',[-1071.25,1395.5,-1048.75,1399],-.02,1.2,'brick-step'),
 solid('east-front-retaining-wall',[-1043.5,1372.2,-1020.5,1373],-.02,.85,'brick'),
 solid('east-garden-side-wall',[-1021.3,1373,-1020.5,1397],-.02,1.20,'brick'),
 solid('east-stair-cheek',[-1047.0,1381.5,-1045.9,1395.5],-.02,1.05,'brick'),
 solid('west-stair-cheek',[-1074.1,1381.5,-1073,1395.5],-.02,1.05,'brick'),
 solid('west-entry-retaining-wall',[-1078.9,1384,-1078.1,1399],-.02,1.08,'brick'),
 solid('east-front-pier',[-1045.0,1371.4,-1042.2,1374.2],-.02,1.14,'brick'),
 solid('east-side-pier',[-1022.5,1371.4,-1019.7,1374.2],-.02,1.10,'brick'),
 solid('west-stair-pier',[-1073.45,1379.3,-1070.55,1382.2],-.02,1.12,'brick'),
 solid('east-stair-pier',[-1047.9,1379.3,-1045.0,1382.2],-.02,1.12,'brick'),
 solid('west-drive-pier',[-1108.7,1381.3,-1105.9,1384.1],-.02,.96,'brick'),
 solid('west-entry-lantern',[-1072.4,1380.25,-1071.6,1381.05],1.12,1.56,'lantern'),
 solid('east-entry-lantern',[-1046.85,1380.25,-1046.05,1381.05],1.12,1.56,'lantern'),
 solid('rear-chimney',[-1052,1422,-1048.5,1425.5],3.65,5.14,'brick'),
 solid('rear-chimney-cap',[-1052.4,1421.6,-1048.1,1425.9],5.14,5.25,'cap')
]);
const driveway=F({
 outline:polygon([[-1078,1355],[-1066,1355],[-1066,1373.5],[-1079,1383],[-1079,1400],[-1106,1400],[-1106,1383],[-1085.5,1375],[-1083,1361]]),
 bounds:rect([-1106,1355,-1066,1400]),breaks:F([1355,1361,1372,1400]),northHeight:-.11,southHeight:1.2
});
const approach=F({
 outline:polygon([[-1066,1355],[-1046,1355],[-1046,1381.5],[-1073,1381.5],[-1073,1378.6153846154],[-1066,1373.5]]),
 bounds:rect([-1073,1355,-1046,1381.5]),breaks:F([1355,1361,1381.5])
});
export function endHouseDrivewayHeight(z){
 if(z<=1361)return -.11+.11*Math.max(0,Math.min(1,(z-1355)/6));
 if(z<=1372)return 0;
 return 1.2*Math.max(0,Math.min(1,(z-1372)/28));
}
export function endHouseApproachHeight(z){return z<1361?-.11+.11*Math.max(0,(z-1355)/6):0;}
const trees=F([
 F({id:'east-entry-shade-tree',p:point([-1038,1384]),radius:.36,base:.75,stemHeight:6.9,height:10.4,crown:3.8,style:'broadleaf'}),
 F({id:'west-entry-shade-tree',p:point([-1075.8,1387]),radius:.34,base:.98,stemHeight:7.0,height:10.0,crown:3.6,style:'broadleaf'}),
 F({id:'west-drive-shade-tree',p:point([-1116,1386]),radius:.43,base:0,stemHeight:8.0,height:11.3,crown:3.6,style:'broadleaf'})
]);
const building=rect([-1106,1397,-1022,1432]);
export const hayvenhurstEndHouse=F({
 id:'hayvenhurst-end-house',name:'Hayvenhurst end house',facing:'north',origin,
 bounds:rect([-1123,1361,-1016,1462]),building,
 outline:polygon([[-1106,1400],[-1080,1400],[-1080,1399],[-1044,1399],[-1044,1397],[-1022,1397],[-1022,1432],[-1106,1432]]),
 walls,roofs,stairs,gardens,fixtures,trees,driveway,approach,roofTop:5.25,
 curbOpenings:F([
  polygon([[-1078,1355],[-1066,1355],[-1066,1362],[-1083.2,1362],[-1083,1361]]),
  polygon([[-1066,1355],[-1046,1355],[-1046,1362],[-1066,1362]])
 ]),
 visitorStop:F({id:'hayvenhurst-end-house',name:'Hayvenhurst end house',directoryName:'Hayvenhurst · south end house',
  p:point([-1060,1320]),target:point([-1060,1408]),height:-.11,level:0,pitch:.045,fov:64,
  outdoor:true,regional:true,shared:true,description:'The white ranch house and broad brick steps facing north from the end of Hayvenhurst.'}),
 discovery:F({p:point([-1060,1397.6]),height:1.2}),
 walkRoute:F([[-1060,1354],[-1060,1362],[-1060,1381.4],...stairs.map(s=>[-1060,(s.bounds[1]+s.bounds[3])/2]),[-1060,1397.6]].map(point)),
 driveRoute:F([[-1071.7,1345],[-1071.7,1366],[-1076,1374],[-1092,1386.7],[-1092,1391]].map(point))
});
export const endHouseReservedAt=(x,z,margin=0)=>inside(x,z,hayvenhurstEndHouse.bounds,margin);
const owned=(x,z,margin=0)=>endHouseReservedAt(x,z,margin)||inside(x,z,driveway.bounds,margin)&&endHouseInPolygon(x,z,driveway.outline)||inside(x,z,approach.bounds,margin)&&endHouseInPolygon(x,z,approach.outline);
export function endHouseGroundHeight(x,z){
 if(endHouseInPolygon(x,z,driveway.outline))return endHouseDrivewayHeight(z);
 if(endHouseInPolygon(x,z,approach.outline))return endHouseApproachHeight(z);
 return endHouseReservedAt(x,z)?0:undefined;
}
function partsAt(x,z,margin=0,vehicle=false){
 const parts=[],m=margin/M;
 for(const w of walls)if(inside(x,z,w.bounds,m))parts.push([w.base,endHouseRoofPlaneHeight(w.roof,Math.max(w.bounds[0],Math.min(w.bounds[2],x)),Math.max(w.bounds[1],Math.min(w.bounds[3],z)))-w.roof.thickness]);
 for(const f of [...stairs,...(vehicle?[]:gardens),...collisionParts(fixtures,vehicle)])if(inside(x,z,f.bounds,m))parts.push([f.base,f.top]);
 for(const r of roofs)if(inside(x,z,r.bounds)){const top=endHouseRoofPlaneHeight(r,x,z);parts.push([top-r.thickness,top]);}
 return parts;
}
export const endHouseTreeBlocked=(x,z,y=0,bodyHeight=1.64,margin=.12)=>trees.some(t=>Math.hypot(x-t.p[0],z-t.p[1])*M<t.radius+margin&&y<t.stemHeight&&y+bodyHeight>t.base);
export function endHouseGroundBlocked(x,z,y=0,bodyHeight=1.64,margin=.12,vehicle=false){
 return owned(x,z,margin/M)&&(partsAt(x,z,margin,vehicle).some(([base,top])=>y<top-.035&&y+bodyHeight>base+.015)||!vehicle&&endHouseTreeBlocked(x,z,y,bodyHeight,margin));
}
export function endHouseHeight(x,z,previous,{vehicle=false,bodyHeight=1.64,margin=.12,step=.34}={}){
 if(!owned(x,z,margin/M)||!Number.isFinite(previous))return undefined;
 const candidates=[endHouseGroundHeight(x,z),...partsAt(x,z,margin,vehicle).map(p=>p[1])].filter(top=>Number.isFinite(top)&&Math.abs(previous-top)<=step).sort((a,b)=>b-a);
 for(const top of candidates)if(!endHouseGroundBlocked(x,z,top,bodyHeight,margin,vehicle))return top;
 return endHouseGroundBlocked(x,z,previous,bodyHeight,margin,vehicle)?null:undefined;
}
export function endHouseRoofHeight(x,z){
 let h;
 for(const r of roofs)if(inside(x,z,r.bounds))h=Math.max(h??-Infinity,endHouseRoofPlaneHeight(r,x,z));
 for(const f of fixtures)if(f.id.includes('chimney')&&inside(x,z,f.bounds))h=Math.max(h??-Infinity,f.top);
 return h;
}
export function endHouseFlightHeight(x,z,{ignoreTrees=false,vehicle=false}={}){
 if(!owned(x,z))return undefined;
 let h=Math.max(endHouseGroundHeight(x,z)??0,...partsAt(x,z,0,vehicle).map(p=>p[1]));
 if(!ignoreTrees&&!vehicle)for(const t of trees)if(Math.hypot(x-t.p[0],z-t.p[1])*M<t.radius)h=Math.max(h,t.stemHeight);
 return h;
}
export function endHouseCeiling(x,z,floor=0,{vehicle=false}={}){
 return !owned(x,z)?Infinity:Math.min(Infinity,...partsAt(x,z,0,vehicle).filter(([,top])=>top>floor+.05).map(([base])=>base));
}
