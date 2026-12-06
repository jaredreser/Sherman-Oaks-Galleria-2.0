// Compact geographic interpretation of the Sepulveda Basin, north of US 101
// and west of I-405. Grid positions are horizontal; heights are in metres.
// The dam's north launch spur is an intentional playable adaptation.
const freeze=Object.freeze, M=.31;
const clamp=(v,a,b)=>Math.max(a,Math.min(b,v));
export const basinBounds=freeze([-1590,-2700,-350,-1335]);
export const futureAirportParcel=freeze([-1460,-3520,-500,-2770]);
export const basinWorldBounds=freeze([-1650,-3600,1595,1520]);
export const basinLandingClearance=freeze([-965,-2020,-740,-1640]);
// Include the creek outlet and the river bridge. Most city footprint probes
// never enter this rectangle, so they need no lake, path or woodland scans.
const physicsBounds=freeze([-1590,-2700,-350,-1080]);
export const basinInsideRect=(x,z,b,margin=0)=>x>=b[0]-margin&&x<=b[2]+margin&&z>=b[1]-margin&&z<=b[3]+margin;
export function basinInsidePolygon(x,z,poly){
 let hit=false;for(let i=0,j=poly.length-1;i<poly.length;j=i++){
  const a=poly[i],b=poly[j];if((a[1]>z)!==(b[1]>z)&&x<(b[0]-a[0])*(z-a[1])/(b[1]-a[1])+a[0])hit=!hit;
 }return hit;
}
export function basinSegmentDistance(x,z,a,b){
 const dx=b[0]-a[0],dz=b[1]-a[1],t=clamp(((x-a[0])*dx+(z-a[1])*dz)/(dx*dx+dz*dz||1),0,1);
 return Math.hypot(x-a[0]-dx*t,z-a[1]-dz*t);
}
export const basinPathDistance=(x,z,points)=>Math.min(...points.slice(1).map((p,i)=>basinSegmentDistance(x,z,points[i],p)));
function oval(cx,cz,rx,rz,phase=0,n=40){
 return freeze(Array.from({length:n},(_,i)=>{const a=i/n*Math.PI*2,r=1+.045*Math.sin(a*3+phase)+.025*Math.cos(a*5-phase);return freeze([cx+Math.cos(a)*rx*r,cz+Math.sin(a)*rz*r])}));
}
function lake(id,name,center,rx,rz,islands=[]){
 const outline=oval(...center,rx,rz,id.length*.7),xs=outline.map(p=>p[0]),zs=outline.map(p=>p[1]);
 return freeze({id,name,center:freeze(center),height:.025,outline,islands:freeze(islands),bounds:freeze([Math.min(...xs),Math.min(...zs),Math.max(...xs),Math.max(...zs)])});
}
export const basinLakes=freeze([
 lake('lake-balboa','Lake Balboa',[-1240,-2320],180,180),
 lake('wildlife-lake','Wildlife Lake',[-650,-2210],118,188,[oval(-635,-2214,28,41,.3,24)]),
 lake('south-reserve-pond','South Reserve Pond',[-615,-1720],56,32)
]);
export const basinCreek=freeze({id:'haskell-creek',name:'Haskell Creek',halfWidth:6,height:.018,points:freeze([
 [-778,-2550],[-782,-2390],[-798,-2235],[-820,-2110],[-752,-1970],[-724,-1840],
 [-700,-1750],[-610,-1600],[-535,-1485],[-535,-1370],[-535,-1095]
 ].map(freeze))});
const road=(id,name,points,halfWidth=20)=>freeze({id,name,points:freeze(points.map(p=>freeze(p.length===2?[...p,0]:p))),halfWidth,height:0});
export const basinRoads=freeze([
 road('burbank','Burbank Boulevard',[[501,-1480],[-270,-1480],[-350,-1560],[-390,-1760],[-520,-1840],[-1530,-1840]],22),
 road('basin-west-access','Basin access road',[[-1060,195],[-1060,-1270],[-1310,-1270],[-1310,-1840]],21),
 road('balboa','Balboa Boulevard',[[-1515,-1840],[-1515,-2700]],19),
 road('woodley','Woodley Avenue',[[-965,-1840],[-940,-2050],[-930,-2400],[-930,-2700]],17),
 road('victory','Victory Boulevard',[[-1515,-2700],[-390,-2700]],21),
 road('dam-approach','Sepulveda Dam approach',[[-1310,-1500],[-1260,-1500]],19),
 road('lake-balboa-access','Lake Balboa picnic access',[[-1515,-2060],[-1390,-2060],[-1110,-2060]],13),
 road('wildlife-access','Wildlife Reserve entrance',[[-390,-1840],[-465,-1950],[-500,-1980]],12)
]);
export const basinBridges=freeze([
 freeze({id:'river-access-bridge',bounds:freeze([-1332,-1460,-1288,-1330]),height:0}),
 freeze({id:'burbank-creek-bridge',bounds:freeze([-751,-1865,-697,-1815]),height:0}),
 freeze({id:'wildlife-footbridge',bounds:freeze([-832,-2107,-775,-2095]),height:.12})
]);
const loop=(lake,scale)=>freeze(lake.outline.map(([x,z])=>freeze([lake.center[0]+(x-lake.center[0])*scale, lake.center[1]+(z-lake.center[1])*scale])).concat([freeze([lake.center[0]+(lake.outline[0][0]-lake.center[0])*scale,lake.center[1]+(lake.outline[0][1]-lake.center[1])*scale]) ]));
export const basinTrails=freeze([
 freeze({id:'balboa-promenade',name:'Lake Balboa promenade',width:9,points:loop(basinLakes[0],1.10),paved:true}),
 freeze({id:'wildlife-trail',name:'Wildlife Lake trail',width:6,points:loop(basinLakes[1],1.17),paved:false}),
 freeze({id:'reserve-entrance-path',name:'Reserve path',width:7,points:freeze([[-500,-1980],[-500,-2070],[-478,-2210]].map(freeze))}),
 freeze({id:'south-reserve-loop',name:'South Reserve trail',width:6,points:freeze([[-680,-1840],[-560,-1810],[-465,-1700],[-530,-1620],[-670,-1650],[-710,-1750],[-680,-1840]].map(freeze))}),
 freeze({id:'wildlife-boardwalk',name:'Birdwatching boardwalk',width:7,points:freeze([[-792,-2098],[-745,-2105],[-720,-2130]].map(freeze)),height:.12})
]);
export const basinDam=freeze({
 name:'Sepulveda Dam',bounds:freeze([-1260,-1650,-390,-1350]),crest:freeze([-970,-1514,-470,-1486]),height:14,
 westToe:freeze([-1260,-1500,0]),westCrest:freeze([-970,-1500,14]),
 crestPoints:freeze([[-1260,-1500,0],[-970,-1500,14],[-470,-1500,14]].map(freeze)),
 launch:freeze({centerX:-850,halfWidth:26,startZ:-1500,lipZ:-1640,startHeight:14,height:17}),
 outlet:freeze({center:freeze([-535,-1370]),width:140,depth:70}),
 controlHouse:freeze({bounds:freeze([-569,-1550,-511,-1520]),base:14,height:20.5})
});
export const basinStructures=freeze([
 freeze({id:'dam-control-house',...basinDam.controlHouse}),
 ...Array.from({length:6},(_,i)=>freeze({id:'outlet-pier-'+i,bounds:freeze([-607+i*27,-1410,-601+i*27,-1338]),base:0,height:8.8}))
]);
export const basinRecreation=freeze({
 ballfield:freeze({center:freeze([-1370,-1985]),radius:64}),
 picnicArea:freeze([-1360,-2118,-1100,-2076]),
 boatDock:freeze({bounds:freeze([-1163,-2184,-1147,-2120]),height:.16}),
 birdLookout:freeze({bounds:freeze([-734,-2150,-703,-2120]),height:.12}),
 meadow:freeze([-1030,-2600,-970,-2420])
});
// Park furniture has separate solids so the dam builder never treats a table
// or a shelter as part of its outlet architecture. Roof intervals preserve
// pedestrian headroom beneath the open picnic shelter.
const parkSolids=[];
const parkSolid=(id,bounds,base,height)=>parkSolids.push(freeze({id,bounds:freeze(bounds),base,height}));
for(const [i,x] of [-1340,-1300,-1260,-1220,-1180,-1135].entries())parkSolid('picnic-table-'+i,[x-3.60,-2097.01,x+3.60,-2090.99],0,.81);
for(const x of [-1336,-1268])for(const z of [-2136,-2114])parkSolid('picnic-shelter-post-'+x+'-'+z,[x-.39,z-.39,x+.39,z+.39],0,2.55);
parkSolid('picnic-shelter-roof',[-1340,-2140,-1264,-2110],2.52,3.2);
const riverBridge=basinBridges.find(b=>b.id==='river-access-bridge');
for(const x of [riverBridge.bounds[0]+.65,riverBridge.bounds[2]-.65])parkSolid('river-bridge-rail-'+x,[x-.41,riverBridge.bounds[1]+2,x+.41,riverBridge.bounds[3]-2],0,1.145);
for(const x of [basinRecreation.birdLookout.bounds[0]+.6,basinRecreation.birdLookout.bounds[2]-.6])parkSolid('bird-lookout-rail-'+x,[x-.26,basinRecreation.birdLookout.bounds[1]+.6,x+.26,basinRecreation.birdLookout.bounds[3]-.6],basinRecreation.birdLookout.height,basinRecreation.birdLookout.height+1.03);
export const basinParkSolids=freeze(parkSolids);
const physicalSolids=freeze([...basinStructures,...basinParkSolids]);
export const basinPlaces=freeze([
 freeze({id:'sepulveda-dam',name:'Sepulveda Dam',label:'Sepulveda Dam',kind:'basin',point:freeze([-420,-1265]),spawn:freeze([-420,-1265]),look:freeze([-655,-1490]),area:'Sepulveda Basin',description:'Climb the western dam approach, then turn north on the crest toward the open launch ramp.'}),
 freeze({id:'lake-balboa',name:'Lake Balboa',label:'Lake Balboa',kind:'basin',point:freeze([-1235,-2084]),spawn:freeze([-1235,-2084]),look:freeze([-1240,-2320]),area:'Sepulveda Basin',description:'Waterfront promenade, picnic lawns and recreation grounds.'}),
 freeze({id:'wildlife-lake',name:'Wildlife Lake & Reserve',label:'Wildlife Lake & Reserve',kind:'basin',point:freeze([-718.5,-2135]),spawn:freeze([-718.5,-2135]),look:freeze([-650,-2210]),height:.12,area:'Sepulveda Basin',description:'A quieter lake with a nesting island, reeds, birds and nature trails.'})
]);
export const basinStops=freeze(basinPlaces.map(p=>freeze({id:p.id,name:p.name,p:p.spawn,target:p.look,
 height:p.height??0,level:0,pitch:p.id==='sepulveda-dam'?.085:p.id==='wildlife-lake'?.014:-.015,fov:p.id==='sepulveda-dam'?68:p.id==='wildlife-lake'?66:72,
 outdoor:true,regional:true,shared:true})));
export function basinWaterAt(x,z){
 if(!basinInsideRect(x,z,physicsBounds))return null;
 for(const lake of basinLakes)if(basinInsideRect(x,z,lake.bounds)&&basinInsidePolygon(x,z,lake.outline)&&!lake.islands.some(p=>basinInsidePolygon(x,z,p)))return lake;
 if(z>=-2556&&z<=-1089&&x>=-830&&x<=-529&&basinPathDistance(x,z,basinCreek.points)<basinCreek.halfWidth)return basinCreek;
 return null;
}
export function basinDamSurfaceAt(x,z,{ignoreLaunch=false}={}){
 const d=basinDam,L=d.launch;
 if(!ignoreLaunch&&x>=L.centerX-L.halfWidth&&x<=L.centerX+L.halfWidth&&z>=L.lipZ&&z<=L.startZ)
  return L.startHeight+(L.height-L.startHeight)*(L.startZ-z)/(L.startZ-L.lipZ);
 if(!basinInsideRect(x,z,d.bounds))return undefined;
 const longitudinal=x<-970?clamp((x+1260)/290,0,1):x>-470?clamp((-390-x)/80,0,1):1;
 const cross=clamp(1-Math.max(0,Math.abs(z+1500)-14)/136,0,1);
 return d.height*longitudinal*cross;
}
function bridgeAt(x,z){return basinBridges.find(b=>basinInsideRect(x,z,b.bounds))?.height}
function deckAt(x,z){
 for(const d of [basinRecreation.boatDock,basinRecreation.birdLookout])if(basinInsideRect(x,z,d.bounds))return d.height;
 for(const p of basinTrails)if(p.height!==undefined&&basinPathDistance(x,z,p.points)<p.width/2)return p.height;
 return undefined;
}
export function basinDamTransition(from,to){
 if(!from||!to)return null;const L=basinDam.launch;
 if(from.z<L.lipZ||from.z>L.startZ||to.z>=L.lipZ||to.z>=from.z||Math.abs(from.x-L.centerX)>L.halfWidth||Math.abs(to.x-L.centerX)>L.halfWidth)return null;
 const h=basinDamSurfaceAt(from.x,from.z);if(!Number.isFinite(from.y)||Math.abs(from.y-h)>.55)return null;
 const grade=(L.height-L.startHeight)/((L.startZ-L.lipZ)*M)*(from.z-to.z)/Math.max(1e-8,Math.hypot(to.x-from.x,to.z-from.z));
 return {launch:true,surfaceY:L.height,grade,pitch:Math.atan(grade)};
}
export function basinDamFootprintHeight(centerX,centerZ,x,z){
 const L=basinDam.launch;
 if(centerZ<L.lipZ||centerZ>L.startZ||Math.abs(centerX-L.centerX)>L.halfWidth||z>=L.lipZ||z<L.lipZ-42||Math.abs(x-L.centerX)>L.halfWidth)return undefined;
 return L.height+(L.lipZ-z)*(L.height-L.startHeight)/(L.startZ-L.lipZ);
}
export function basinRoadAt(x,z,margin=0){return basinRoads.find(r=>basinPathDistance(x,z,r.points)<=r.halfWidth+margin)}
export function basinReservedAt(x,z,margin=0){
 return basinInsideRect(x,z,basinBounds,margin)||basinInsideRect(x,z,futureAirportParcel,margin)||!!basinRoadAt(x,z,margin+5);
}
// Deterministic native woodland avoids paths, recreational lawns and the entire
// north-facing jump approach/landing. One plan also supplies solid tree stems.
const trees=[];
for(let row=0,z=-2600;z<-1380;row++,z+=76)for(let col=0,x=-1540;x<-390;col++,x+=78){
 const px=x+Math.sin(row*3.7+col*2.4)*17,pz=z+Math.cos(row*4.1-col*1.8)*16;
 if((row+col)%4===0||basinInsideRect(px,pz,basinLandingClearance,20)||basinInsideRect(px,pz,basinDam.bounds,18)||basinRoadAt(px,pz,15)||basinWaterAt(px,pz))continue;
 if(basinLakes.some(l=>basinPathDistance(px,pz,[...l.outline,l.outline[0]])<22)||basinTrails.some(p=>basinPathDistance(px,pz,p.points)<p.width/2+12))continue;
 if(Math.hypot(px-basinRecreation.ballfield.center[0],pz-basinRecreation.ballfield.center[1])<80||basinInsideRect(px,pz,basinRecreation.picnicArea,22))continue;
 trees.push(freeze({p:freeze([px,pz]),height:5.5+((row*13+col*7)%7)*.7,radius:.21,style:(row+col)%3===0?'willow':'oak'}));
}
// The small refuge island shares the same solid stems as its willow scenery.
for(const [i,p] of [[-647,-2218],[-625,-2230],[-627,-2192]].entries())trees.push(freeze({p:freeze(p),height:4.4+i*.5,radius:.16,style:'willow'}));
export const basinTrees=freeze(trees);
function treeAt(x,z){return basinTrees.find(t=>Math.abs(x-t.p[0])<2&&Math.abs(z-t.p[1])<2&&Math.hypot(x-t.p[0],z-t.p[1])*M<t.radius+.14)}
export function basinSolidHeight(x,z,{ignoreTrees=false}={}){
 if(!basinInsideRect(x,z,physicsBounds))return undefined;
 let h=basinDamSurfaceAt(x,z);const b=bridgeAt(x,z),d=deckAt(x,z);
 for(const n of [b,d])if(n!==undefined)h=Math.max(h??-Infinity,n);
 for(const s of physicalSolids)if(basinInsideRect(x,z,s.bounds))h=Math.max(h??-Infinity,s.height);
 const tree=ignoreTrees?null:treeAt(x,z);if(tree)h=Math.max(h??-Infinity,tree.height);
 return h;
}
export function basinHeightAt(x,z,previous,{vehicle=false,bodyHeight=1.64,ignoreLaunch=false}={}){
 if(!Number.isFinite(previous)||!basinInsideRect(x,z,physicsBounds))return undefined;
 if(physicalSolids.some(s=>basinInsideRect(x,z,s.bounds)&&previous<s.height-.35&&previous+bodyHeight>s.base))return null;
 const tree=treeAt(x,z);if(tree&&previous<tree.height&&previous+bodyHeight>0)return null;
 const dam=basinDamSurfaceAt(x,z,{ignoreLaunch}),bridge=bridgeAt(x,z),deck=deckAt(x,z),step=vehicle?.56:.46;
 for(const height of [deck,bridge,dam])if(height!==undefined){
  if(Math.abs(height-previous)<=step)return height;
  if(height>previous+step)return null;
 }
 if(basinWaterAt(x,z)&&!basinRoadAt(x,z))return null;
 return undefined;
}
export function basinLocationAt(x,z){
 if(basinInsideRect(x,z,basinDam.bounds,20))return 'Sepulveda Dam';
 if(basinInsideRect(x,z,[-1460,-2570,-1000,-2050]))return 'Lake Balboa / Beilenson Park';
 if(basinInsideRect(x,z,[-900,-2540,-420,-1930]))return 'Wildlife Lake / Sepulveda Basin Wildlife Reserve';
 if(basinInsideRect(x,z,[-730,-1840,-400,-1600]))return 'Sepulveda Basin South Reserve';
 if(basinInsideRect(x,z,basinBounds))return 'Sepulveda Basin Recreation Area';
 return null;
}
