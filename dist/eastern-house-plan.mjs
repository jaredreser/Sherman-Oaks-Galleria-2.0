import {collisionParts} from './vehicle-scenery-policy.mjs';
// Photo-based west-facing house beside the eastern green map boundary.
// The plan owns every hard surface: the covered carport remains open below
// its actual roof, and planting has stem-only collision. Grid units are .31 m.
const M=.31,F=Object.freeze,point=p=>F([...p]),bounds=b=>F([...b]);
const inside=(x,z,b,m=0)=>x>=b[0]-m&&x<=b[2]+m&&z>=b[1]-m&&z<=b[3]+m;
const solid=(id,b,base,top,finish='stucco')=>F({id,bounds:bounds(b),base,top,finish});
const roofs=F([
 F({id:'main-hip',kind:'hip',bounds:bounds([1530,-795,1570,-748]),eave:6.0,top:7.16,thickness:.13}),
 F({id:'north-front-gable',kind:'gable',bounds:bounds([1528,-795,1550,-775]),eave:6.0,top:7.13,thickness:.13}),
 F({id:'middle-front-gable',kind:'gable',bounds:bounds([1526,-780,1545,-763]),eave:6.0,top:6.96,thickness:.13}),
 F({id:'low-window-hip',kind:'hip',bounds:bounds([1524,-795,1535,-768]),eave:2.88,top:3.29,thickness:.12}),
 F({id:'carport-hip',kind:'hip',bounds:bounds([1529,-750,1556,-731]),eave:2.82,top:3.32,thickness:.14})
]);
export function easternHouseRoofPlaneHeight(r,x,z){
 const [w,n,e,s]=r.bounds,half=r.kind==='gable'?(s-n)/2:Math.min(e-w,s-n)/2;
 const inset=Math.max(0,r.kind==='gable'?Math.min(z-n,s-z):Math.min(x-w,e-x,z-n,s-z));
 return r.eave+(r.top-r.eave)*Math.min(1,inset/half);
}
// Faces are wound upward, and the underside follows the same slope.
export function easternHouseRoofFaces(r){
 const [w,n,e,s]=r.bounds,h=r.eave,t=r.top;
 if(r.kind==='gable'){const z=(n+s)/2;return [[[w,h,n],[w,t,z],[e,t,z],[e,h,n]],[[w,t,z],[w,h,s],[e,h,s],[e,t,z]]];}
 if(e-w>=s-n){const z=(n+s)/2,a=w+(s-n)/2,b=e-(s-n)/2;
  return [[[w,h,n],[a,t,z],[b,t,z],[e,h,n]],[[e,h,n],[b,t,z],[e,h,s]],[[e,h,s],[b,t,z],[a,t,z],[w,h,s]],[[w,h,s],[a,t,z],[w,h,n]]];}
 const x=(w+e)/2,a=n+(e-w)/2,b=s-(e-w)/2;
 return [[[w,h,n],[x,t,a],[e,h,n]],[[e,h,n],[x,t,a],[x,t,b],[e,h,s]],[[e,h,s],[x,t,b],[w,h,s]],[[w,h,s],[x,t,b],[x,t,a],[w,h,n]]];
}
const body=(id,b,roof,base=0)=>F({id,bounds:bounds(b),roof:roofs[roof],base,finish:'stucco'});
const walls=F([
 body('main-two-story',[1532,-793,1568,-750],0),
 body('north-gabled-front',[1530,-793,1548,-777],1),
 body('projected-middle-gable',[1528,-778,1543,-765],2),
 body('low-window-bay',[1526,-793,1533,-770],3)
]);
const fixtures=F([
 solid('entry-step',[1520.8,-764.5,1523,-757.5],0,.09,'stone'),
 solid('entry-terrace',[1523,-767,1532,-749.8],0,.18,'stone'),
 solid('balcony-floor',[1524.8,-764.5,1532,-750],2.80,3.10),
 solid('balcony-front-rail',[1524.15,-764.5,1524.9,-750],3.10,4.10,'rail'),
 solid('balcony-north-rail',[1524.8,-764.7,1532,-764.3],3.10,4.10,'rail'),
 solid('balcony-south-rail',[1524.8,-750.2,1532,-749.8],3.10,4.10,'rail'),
 solid('carport-north-front-post',[1530.6,-749.4,1531.4,-748.6],0,2.89),
 solid('carport-south-front-post',[1530.6,-733.4,1531.4,-732.6],0,2.89),
 solid('carport-north-back-post',[1553.6,-749.4,1554.4,-748.6],0,2.89),
 solid('carport-south-back-post',[1553.6,-733.4,1554.4,-732.6],0,2.89),
 solid('carport-rear-gate',[1553.8,-748.6,1554.2,-733.4],0,2.55,'wood'),
 solid('chimney',[1562.5,-754.5,1566.2,-750.8],5.25,8.0),
 solid('chimney-cap',[1562,-755,1566.7,-750.3],8.0,8.13,'roof')
]);
const trees=F([
 F({id:'north-shade-tree',p:point([1521,-803]),radius:.36,stemHeight:5.7,height:10.1,crown:3.7,style:'broadleaf'}),
 F({id:'front-shade-tree',p:point([1521.5,-785]),radius:.28,stemHeight:5.0,height:8.8,crown:3.0,style:'broadleaf'}),
 F({id:'entry-palm',p:point([1523,-767]),radius:.13,stemHeight:2.8,height:3.7,crown:1.5,style:'feather'})
]);
const pots=F([[1514,-774],[1518,-772],[1522,-770],[1526,-767.4],[1530.4,-753]].map((p,i)=>F({id:'terracotta-pot-'+i,p:point(p),radius:.28,base:0,top:.62})));
const paving=F([[1508,-771],[1514,-771],[1518,-775],[1524,-775],[1526,-771],[1532,-771],[1532,-749],[1554,-749],[1554,-731],[1508,-731]].map(point));
export function easternHouseInPolygon(x,z,poly){let hit=false;for(let i=0,j=poly.length-1;i<poly.length;j=i++){
 const a=poly[i],b=poly[j];if((a[1]>z)!==(b[1]>z)&&x<(b[0]-a[0])*(z-a[1])/(b[1]-a[1])+a[0])hit=!hit;}return hit;}
const outline=[];
for(const [cx,cz,r,start] of [[1586.4,-793.4,1.6,-Math.PI/2],[1586.4,-767.6,1.6,0],[1578,-770,4,Math.PI/2],[1575.6,-793.4,1.6,Math.PI]])
 for(let i=0;i<=6;i++){const a=start+i*Math.PI/12;outline.push(point([cx+Math.cos(a)*r,cz+Math.sin(a)*r]));}
const outset=(path,d)=>F(path.map((p,i)=>{const a=path[(i+path.length-1)%path.length],b=path[(i+1)%path.length],u=[p[0]-a[0],p[1]-a[1]],v=[b[0]-p[0],b[1]-p[1]],ul=Math.hypot(...u),vl=Math.hypot(...v),n=[u[1]/ul,-u[0]/ul],m=[v[1]/vl,-v[0]/vl],s=[n[0]+m[0],n[1]+m[1]],den=s[0]*n[0]+s[1]*n[1];return point([p[0]+d*s[0]/den,p[1]+d*s[1]/den]);}));
const pool=F({outline:F(outline),coping:outset(outline,.20/M),floorHeight:-.15,waterHeight:-.025,copingHeight:.06,deckHeight:.012,deck:bounds([1570,-804,1592,-747])});
export const easternHouse=F({
 id:'eastern-house',name:'Eastern neighborhood house',bounds:bounds([1512,-815,1592,-705]),building:bounds([1526,-793,1568,-733]),
 outline:F([[1526,-793],[1568,-793],[1568,-750],[1554,-750],[1554,-733],[1531,-733],[1531,-750],[1526,-750]].map(point)),
 walls,roofs,fixtures,trees,pots,pool,paving,roofTop:8.13,
 hedges:F([bounds([1516,-810,1592,-807.5]),bounds([1590,-807.5,1592,-710]),bounds([1516,-710,1592,-707.5])]),
 visitorStop:F({id:'eastern-house',name:'Eastern neighborhood house',p:point([1448,-763]),target:point([1543,-763]),height:0,level:0,pitch:.095,fov:49,outdoor:true,regional:true,shared:true,description:'The yellow house facing west at the eastern edge of the neighborhood.'}),
 discovery:F({p:point([1526,-761]),height:.18}),walkRoute:F([[1490,-761],[1518,-761],[1522,-761],[1526,-761],[1530,-761]].map(point))
});
export const easternHouseReservedAt=(x,z,m=0)=>inside(x,z,easternHouse.bounds,m);
const ownedAt=(x,z,m=0)=>inside(x,z,[1508,-815,1592,-705],m);
export function easternHouseGroundHeight(x,z,vehicle=false){
 if(!vehicle&&easternHouseInPolygon(x,z,pool.outline))return pool.floorHeight;
 if(!vehicle&&easternHouseInPolygon(x,z,pool.coping))return pool.copingHeight;
 if(inside(x,z,pool.deck)||easternHouseInPolygon(x,z,paving))return .012;
 return 0;
}
const bodyTop=(p,x,z)=>easternHouseRoofPlaneHeight(p.roof,x,z)-p.roof.thickness;
function partsAt(x,z,margin=0,vehicle=false){const parts=[],m=margin/M;
 for(const p of walls)if(inside(x,z,p.bounds,m))parts.push([p.base,bodyTop(p,Math.max(p.bounds[0],Math.min(p.bounds[2],x)),Math.max(p.bounds[1],Math.min(p.bounds[3],z)))]);
 for(const p of collisionParts(fixtures,vehicle))if(inside(x,z,p.bounds,m))parts.push([p.base,p.top]);
 for(const r of roofs)if(inside(x,z,r.bounds)){const top=easternHouseRoofPlaneHeight(r,x,z);parts.push([top-r.thickness,top]);}
 for(const p of collisionParts(pots,vehicle))if(Math.hypot(x-p.p[0],z-p.p[1])*M<p.radius+margin)parts.push([p.base,p.top]);
 return parts;
}
export function easternHouseTreeBlocked(x,z,y=0,bodyHeight=1.64,margin=.12){return trees.some(p=>Math.hypot(x-p.p[0],z-p.p[1])*M<p.radius+margin&&y<p.stemHeight&&y+bodyHeight>0);}
export function easternHouseGroundBlocked(x,z,y=0,bodyHeight=1.64,margin=.12,vehicle=false){
 return ownedAt(x,z,margin/M)&&(partsAt(x,z,margin,vehicle).some(([base,top])=>y<top-.035&&y+bodyHeight>base+.015)||!vehicle&&easternHouseTreeBlocked(x,z,y,bodyHeight,margin));
}
export function easternHouseHeight(x,z,previous,{vehicle=false,bodyHeight=1.64,margin=.12,step=.34}={}){
 if(!ownedAt(x,z,margin/M))return undefined;
 const candidates=[easternHouseGroundHeight(x,z,vehicle),...partsAt(x,z,margin,vehicle).map(p=>p[1])].filter(top=>Math.abs(previous-top)<=step).sort((a,b)=>b-a);
 for(const top of candidates)if(!easternHouseGroundBlocked(x,z,top,bodyHeight,margin,vehicle))return top;
 return easternHouseGroundBlocked(x,z,previous,bodyHeight,margin,vehicle)?null:undefined;
}
export function easternHouseRoofHeight(x,z){let h;for(const r of roofs)if(inside(x,z,r.bounds))h=Math.max(h??-Infinity,easternHouseRoofPlaneHeight(r,x,z));for(const p of fixtures)if(p.id.startsWith('chimney')&&inside(x,z,p.bounds))h=Math.max(h??-Infinity,p.top);return h;}
export function easternHouseFlightHeight(x,z,{ignoreTrees=false,vehicle=false}={}){
 if(!ownedAt(x,z))return undefined;let h=Math.max(easternHouseGroundHeight(x,z,vehicle),...partsAt(x,z,0,vehicle).map(p=>p[1]));
 if(!ignoreTrees&&!vehicle)for(const t of trees)if(Math.hypot(x-t.p[0],z-t.p[1])*M<t.radius)h=Math.max(h,t.stemHeight);return h;
}
export function easternHouseCeiling(x,z,floor=0,{vehicle=false}={}){return !ownedAt(x,z)?Infinity:Math.min(Infinity,...partsAt(x,z,0,vehicle).filter(([,top])=>top>floor+.05).map(([base])=>base));}
