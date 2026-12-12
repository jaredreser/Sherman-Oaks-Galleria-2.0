import {collisionParts} from './vehicle-scenery-policy.mjs';
// Exterior-only retail parcels in Jared's compressed game geography. Horizontal
// coordinates use the .31 m tracing grid; elevations, widths and radii are metres.
const M=.31,freeze=Object.freeze,point=p=>freeze([...p]),rect=b=>freeze([...b]);
const outline=b=>freeze([[b[0],b[1]],[b[2],b[1]],[b[2],b[3]],[b[0],b[3]]].map(point));
const inside=(x,z,b,margin=0)=>x>=b[0]-margin&&x<=b[2]+margin&&z>=b[1]-margin&&z<=b[3]+margin;
const overlap=(y,h,bottom,top)=>y<top-.015&&y+h>bottom+.015;

const definitions=[
 {id:'target',name:'Target',front:1,lot:[115,-1445,455,-1225],building:[135,-1430,338,-1255],roof:9.4,
  portal:[334,-1356,350,-1284],portalTop:12.2,entrance:[350,-1320],doorWidth:8.4,
  canopy:{bounds:[350,-1344,371,-1296],bottom:3.5,top:3.85,posts:[[369,-1342],[369,-1298]]},
  entries:[[463,-1408],[463,-1238]],driveways:[[455,-1428,463,-1388],[455,-1258,463,-1225]],
  driveRoutes:[[[501,-1408],[410,-1408],[410,-1320]],[[501,-1238],[410,-1238],[410,-1320]]],
  walkRoute:[[439,-1420],[410,-1420],[410,-1320],[354,-1320]],
  stop:{p:[439,-1420],target:[338,-1340],pitch:.085,fov:72},
  parking:[{x:386,z0:-1420,z1:-1360,depth:5.2,side:1},{x:438,z0:-1420,z1:-1270,depth:5.2,side:-1},
   {x:386,z0:-1280,z1:-1260,depth:5.2,side:1}],
  hvac:[[164,-1409,181,-1393],[271,-1286,291,-1272]],
  lights:[[445,-1388],[445,-1280]],corrals:[[355,-1392,366,-1374]],
  balls:[-1356,-1338,-1302,-1284].map(z=>[376,z]),
  signs:[{kind:'facade',p:[350.4,-1320],width:17.4,height:4.5,bottom:6.4,normal:1},
   {kind:'pylon',p:[444,-1365],width:7.4,height:2.4,bottom:6.3,normal:1}]},
 {id:'wendys',name:"Wendy's",front:1,lot:[240,-1775,455,-1515],building:[290,-1725,380,-1640],roof:5.8,
  portal:[377,-1677,385,-1640],portalTop:8.6,entrance:[385,-1660],doorWidth:3.8,
  canopy:{bounds:[385,-1672,398,-1643],bottom:3.05,top:3.4,posts:[]},
  entries:[[463,-1545],[463,-1615]],driveways:[[455,-1565,463,-1525],[455,-1635,463,-1595]],
  driveRoutes:[[[501,-1545],[443,-1545],[443,-1660]],[[501,-1615],[443,-1615],[443,-1660]]],
  driveThrough:[[443,-1615],[443,-1755],[260,-1755],[260,-1600],[443,-1600]],
  walkRoute:[[439,-1728],[420,-1728],[420,-1660],[389,-1660]],
  stop:{p:[439,-1728],target:[376,-1680],pitch:.075,fov:70},
  parking:[{x:431,z0:-1722,z1:-1668,depth:4.8,side:-1},{x:330,z0:-1582,z1:-1534,depth:4.8,side:1}],
  hvac:[[313,-1711,325,-1700],[343,-1672,354,-1662]],
  lights:[[401,-1705],[276,-1544]],corrals:[],balls:[],
  signs:[{kind:'facade',p:[385.4,-1660],width:4.6,height:4.6,bottom:3.7,normal:1},
   {kind:'pylon',p:[400,-1578],width:3.6,height:4,bottom:4.8,normal:1}]},
 {id:'costco',name:'Costco',front:-1,lot:[547,-1870,940,-1605],building:[715,-1820,915,-1620],roof:12.2,
  portal:[709,-1724,719,-1630],portalTop:13.5,entrance:[709,-1660],doorWidth:9.4,
  canopy:{bounds:[690,-1693,709,-1627],bottom:3.6,top:4.0,posts:[[692,-1690],[692,-1630]]},
  entries:[[539,-1635]],driveways:[[539,-1658,547,-1612]],
  driveRoutes:[[[501,-1635],[655,-1635],[655,-1775]],[[501,-1635],[655,-1635],[655,-1845],[928,-1845],[928,-1712]]],
  walkRoute:[[593,-1660],[655,-1660],[705,-1660]],
  stop:{p:[590,-1610],target:[720,-1712],pitch:.085,fov:76},
  parking:[{x:578,z0:-1805,z1:-1715,depth:5.5,side:1},{x:682,z0:-1805,z1:-1725,depth:5.5,side:-1}],
  hvac:[[745,-1790,770,-1768],[805,-1790,830,-1768],[865,-1790,890,-1768],
   [745,-1680,770,-1658],[805,-1680,830,-1658],[865,-1680,890,-1658]],
  lights:[[595,-1785],[695,-1785],[595,-1735],[695,-1735]],corrals:[[680,-1770,696,-1746]],
  balls:[],signs:[{kind:'facade',p:[708.6,-1677],width:21,height:6.2,bottom:6.7,normal:-1},
   {kind:'pylon',p:[557,-1690],width:7.4,height:2.5,bottom:6.1,normal:-1}]}
];

export const northRetailSites=freeze(definitions.map(d=>{
 const solids=[],roundSolids=[],roofs=[],carts=[];
 const solid=(id,bounds,bottom,top,kind)=>{const s=freeze({id:d.id+'-'+id,bounds:rect(bounds),bottom,top,kind});solids.push(s);return s};
 const mass=(id,bounds,top)=>{solid(id,bounds,-.03,top,'building');roofs.push(freeze({bounds:rect(bounds),height:top}));
  const [w,n,e,s]=bounds,t=.23/M;
  for(const [i,b] of [[w,n,e,n+t],[w,s-t,e,s],[w,n,w+t,s],[e-t,n,e,s]].entries())solid(id+'-parapet-'+i,b,top-.05,top+.34,'parapet');
 };
 mass('main',d.building,d.roof);mass('entrance',d.portal,d.portalTop);
 const c=d.canopy;solid('canopy',c.bounds,c.bottom,c.top,'canopy');roofs.push(freeze({bounds:rect(c.bounds),height:c.top}));
 for(const [i,p] of c.posts.entries())solid('canopy-post-'+i,[p[0]-.16/M,p[1]-.16/M,p[0]+.16/M,p[1]+.16/M],0,c.bottom,'post');
 const hvac=d.hvac.map((b,i)=>solid('roof-unit-'+i,b,d.roof,d.roof+(d.id==='costco'?1.7:1.35),'hvac'));
 const signs=d.signs.map((s,i)=>{
  const depth=s.kind==='pylon'?.30:.18,b=[s.p[0]-depth/(2*M),s.p[1]-s.width/(2*M),s.p[0]+depth/(2*M),s.p[1]+s.width/(2*M)];
  solid('sign-'+i,b,s.bottom,s.bottom+s.height,'sign');
  const posts=s.kind==='pylon'?[s.p]:[];
  for(const [j,p] of posts.entries())roundSolids.push(freeze({id:d.id+'-sign-post-'+i+'-'+j,p:point(p),radius:.14,bottom:0,top:s.bottom}));
  return freeze({...s,brand:d.id,p:point(s.p),depth,posts:freeze(posts.map(point)),bounds:rect(b)});
 });
 for(const [i,p] of d.lights.entries()){
  roundSolids.push(freeze({id:d.id+'-light-'+i,p:point(p),radius:.095,bottom:0,top:7.6}));
  solid('light-head-'+i,[p[0]-.38/M,p[1]-.19/M,p[0]+.38/M,p[1]+.19/M],7.45,7.68,'light');
 }
 for(const [i,p] of d.balls.entries())roundSolids.push(freeze({id:d.id+'-red-ball-'+i,p:point(p),radius:.46,bottom:0,top:.92,kind:'ball'}));
 for(const [i,b] of d.corrals.entries()){
  const [w,n,e,s]=b,t=.055/M;
  for(const [j,r] of [[w-t,n,w+t,s],[e-t,n,e+t,s],[w,s-t,e,s+t]].entries())solid('cart-corral-'+i+'-'+j,r,0,1.12,'corral');
  for(let z=n+3;z<s-2;z+=3.5){
   const x=(w+e)/2,cart=solid('nested-cart-'+i+'-'+carts.length,[x-.55/M,z-.34/M,x+.55/M,z+.34/M],0,.97,'cart');
   carts.push(freeze({...cart,p:point([x,z])}));
  }
 }
 const lot=rect(d.lot),visitorStop=freeze({id:d.id,name:d.name,directoryName:d.name+' · Sepulveda Boulevard',
  p:point(d.stop.p),target:point(d.stop.target),height:0,level:0,pitch:d.stop.pitch,fov:d.stop.fov,outdoor:true,regional:true,shared:true});
 return freeze({...d,lot,lotOutline:outline(lot),building:rect(d.building),buildingOutline:outline(d.building),portal:rect(d.portal),
  entrance:point(d.entrance),canopy:freeze({...c,bounds:rect(c.bounds),posts:freeze(c.posts.map(point))}),
  entries:freeze(d.entries.map(point)),driveways:freeze(d.driveways.map(rect)),
  driveRoutes:freeze(d.driveRoutes.map(r=>freeze(r.map(point)))),driveThrough:d.driveThrough?freeze(d.driveThrough.map(point)):null,
  walkRoute:freeze(d.walkRoute.map(point)),parking:freeze(d.parking.map(freeze)),
  hvac:freeze(hvac),lights:freeze(d.lights.map(point)),corrals:freeze(d.corrals.map(rect)),balls:freeze(d.balls.map(point)),
  signs:freeze(signs),solids:freeze(solids),roundSolids:freeze(roundSolids),roofs:freeze(roofs),carts:freeze(carts),visitorStop,
  discoveryPoint:point(d.walkRoute.at(-1))});
}));
export const northRetailStops=freeze(northRetailSites.map(s=>s.visitorStop));
export const northRetailOutlines=freeze(northRetailSites.map(s=>s.buildingOutline));
const siteAt=(x,z,margin=0)=>northRetailSites.find(s=>inside(x,z,s.lot,margin)||s.driveways.some(b=>inside(x,z,b,margin)));
export const northRetailContains=(x,z,margin=0)=>!!siteAt(x,z,margin);
export const northRetailReservedAt=northRetailContains;
function solidsAt(site,x,z,margin=0,vehicle=false){
 return collisionParts(site.solids,vehicle).filter(s=>inside(x,z,s.bounds,margin/M)).concat(collisionParts(site.roundSolids,vehicle).filter(s=>Math.hypot(x-s.p[0],z-s.p[1])*M<s.radius+margin));
}
export function northRetailGroundBlocked(x,z,y=0,bodyHeight=1.64,margin=.10,vehicle=false){
 const site=siteAt(x,z,margin/M);return !!site&&solidsAt(site,x,z,margin,vehicle).some(s=>overlap(y,bodyHeight,s.bottom,s.top));
}
export const northRetailVehicleBlocked=(x,z,y=0,bodyHeight=1.55)=>northRetailGroundBlocked(x,z,y,bodyHeight,.035,true);
export function northRetailRoofHeight(x,z){
 const site=siteAt(x,z);if(!site)return undefined;
 const tops=site.roofs.filter(r=>inside(x,z,r.bounds)).map(r=>r.height);
 return tops.length?Math.max(...tops):undefined;
}
// Preserve closed exterior volumes while allowing a previously landed aircraft
// or pedestrian to remain on the actual roof. Margin is measured in metres.
export function northRetailHeight(x,z,previous,{vehicle=false,bodyHeight=1.64,margin=vehicle?.035:.10}={}){
 const site=siteAt(x,z,margin/M);if(!site||!Number.isFinite(previous))return undefined;
 const step=vehicle?.56:.46,roof=northRetailRoofHeight(x,z);
 if(roof!==undefined&&Math.abs(previous-roof)<=step)
  return northRetailGroundBlocked(x,z,roof,bodyHeight,margin,vehicle)?null:roof;
 if(northRetailGroundBlocked(x,z,previous,bodyHeight,margin,vehicle))return null;
 return Math.abs(previous)<=step?0:null;
}
export function northRetailFlightHeight(x,z,{vehicle=false}={}){
 const site=siteAt(x,z);if(!site)return undefined;
 const solids=solidsAt(site,x,z,0,vehicle);return solids.length?Math.max(...solids.map(s=>s.top)):0;
}
export function northRetailCeiling(x,z,floor=0,{vehicle=false}={}){
 const site=siteAt(x,z);if(!site)return Infinity;
 return Math.min(Infinity,...solidsAt(site,x,z,0,vehicle).filter(s=>s.top>floor+.05).map(s=>s.bottom));
}
