import * as T from './vendor/three.module.min.js';
import {SCALE} from './plan.mjs';
import {basinBounds,basinLandingClearance,basinDam,basinDamSurfaceAt,basinStructures,
 basinRoads,basinBridges,basinLakes,basinCreek,basinTrails,basinTrees,basinRecreation,
 basinInsideRect,basinInsidePolygon,basinPathDistance,basinRoadAt} from './sepulveda-basin-plan.mjs';

// All scenery is static and shares the exterior's material batches. Horizontal
// locations, water, tree stems and dam grades come from the collision plan.
export function buildSepulvedaBasin({material,box,panel,beam,cylinder,shape,quad,add,at,canvasMap,snowCaps}){
 const up=new T.Vector3(0,1,0),q=new T.Quaternion(),snowMaterials=[];
 const mat=(name,color,extra={})=>material('Sepulveda Basin '+name,color,extra);
 const snowMat=(name,color)=>{const m=mat(name,color,{roughness:1});snowMaterials.push([m,color]);return m};
 const lawn=snowMat('recreation grass',0x82956d),meadow=snowMat('dry meadow',0xa5a576),habitat=snowMat('wetland ground',0x718767);
 const bank=snowMat('shoreline gravel paving',0xb9b493),trail=snowMat('nature trail paving',0xc8b992),paving=mat('promenade concrete paving',0xc8c9b9,{roughness:.95});
 const earth=mat('dam earth embankment',0xa5a48b,{roughness:1}),concrete=mat('dam concrete',0xb4b8ad,{roughness:.94}),darkConcrete=mat('dam weathered concrete',0x8b958e,{roughness:.96});
 const asphalt=mat('road asphalt',0x646d6b,{roughness:.98}),paint=mat('road traffic paint',0xe6dfc8,{roughness:.85}),yellow=mat('yellow traffic paint',0xdcb65b,{roughness:.85});
 const wood=mat('weathered wood and bark',0x77664d,{roughness:.98}),metal=mat('park rail metal',0x647477,{roughness:.68,metalness:.18}),dark=mat('outlet shadows',0x263c3d,{roughness:1});
 const leaves=[0x536f49,0x688551,0x7d915b].map((color,i)=>mat('native tree foliage '+i,color,{roughness:1,flatShading:true}));
 const reed=mat('wetland reeds',0x86985d,{roughness:1,side:T.DoubleSide}),reedGold=mat('dry reed seedheads',0x9c8759,{roughness:1,side:T.DoubleSide});
 const birdWhite=mat('egret ivory',0xe2e4d8,{roughness:.9}),birdDark=mat('waterfowl plumage',0x56634f,{roughness:.94});
 const waterMap=canvasMap(128,128,(g,w,h)=>{
  g.fillStyle='#c5ded6';g.fillRect(0,0,w,h);
  for(let i=0;i<24;i++){
   const y=(i*29)%h,x=(i*47)%w;g.strokeStyle=i%3?'rgba(239,250,238,.14)':'rgba(73,121,118,.10)';g.lineWidth=.7;
   g.beginPath();g.moveTo(x,y);g.quadraticCurveTo(x+7,y-1.3,x+18,y);g.stroke();
  }
 });
 waterMap.wrapS=waterMap.wrapT=T.RepeatWrapping;waterMap.repeat.set(.08,.08);
 const lakeWater=mat('Lake Balboa water',0x4a929b,{map:waterMap,roughness:.34,metalness:.1});
 const reserveWater=mat('Wildlife Lake water',0x537f78,{map:waterMap,roughness:.42,metalness:.07});
 const ripple=mat('water ripple highlights',0x95b9ac,{roughness:.5});
 for(const m of [asphalt,earth,concrete,darkConcrete,paving,trail,bank,lawn,meadow,habitat,wood])m.userData.worldDamageSupportSurface=true;
 const rect=b=>[[b[0],b[1]],[b[2],b[1]],[b[2],b[3]],[b[0],b[3]]];
 const slab=(b,top,h,m)=>box([(b[0]+b[2])/2,(b[1]+b[3])/2],top-h/2,(b[2]-b[0])*SCALE,h,(b[3]-b[1])*SCALE,m);
 const grow=(outline,center,scale)=>outline.map(([x,z])=>[center[0]+(x-center[0])*scale,center[1]+(z-center[1])*scale]);
 const oval=(p,rx,rz,n=32)=>Array.from({length:n},(_,i)=>[p[0]+Math.cos(i/n*Math.PI*2)*rx,p[1]+Math.sin(i/n*Math.PI*2)*rz]);
 const hash=n=>{const a=Math.sin(n*91.731+13.71)*43758.5453;return a-Math.floor(a)};
 const clear=(x,z,margin=0)=>!basinInsideRect(x,z,basinLandingClearance,margin)&&!basinInsideRect(x,z,basinDam.bounds,margin);
 function stations(points,halfWidth){
  return points.map((p,i)=>{
   const a=points[Math.max(0,i-1)],b=points[Math.min(points.length-1,i+1)],dx=b[0]-a[0],dz=b[1]-a[1],len=Math.hypot(dx,dz)||1;
   return {p,side:[-dz/len*halfWidth,dx/len*halfWidth]};
  });
 }
 function ribbon(points,halfWidth,y,m){
  const ss=stations(points,halfWidth);
  for(let i=1;i<ss.length;i++){
   const a=ss[i-1],b=ss[i],p=(s,sign)=>at([s.p[0]+s.side[0]*sign,s.p[1]+s.side[1]*sign],y+(s.p[2]||0));
   quad([p(a,1),p(b,1),p(b,-1),p(a,-1)],m);
  }
 }
 function dashLine(points,width,m,{spacing=26,length=12,y=.055,offset=0}={}){
  for(let i=1;i<points.length;i++){
   const a=points[i-1],b=points[i],dx=b[0]-a[0],dz=b[1]-a[1],len=Math.hypot(dx,dz),nx=-dz/len,nz=dx/len;
   for(let d=3;d<len-3;d+=spacing){const end=Math.min(len-3,d+length);panel([a[0]+dx*d/len+nx*offset,a[1]+dz*d/len+nz*offset],[a[0]+dx*end/len+nx*offset,a[1]+dz*end/len+nz*offset],y,.009,width,m)}
  }
 }

 // Broad low lawns distinguish the recreation grounds from the dry reserve.
 shape([[-1590,-2700],[-350,-2700],[-350,-1335],[-950,-1335],[-1040,-1390],[-1590,-1550]],[],-.17,lawn);
 shape([[-1520,-2670],[-1010,-2670],[-976,-2480],[-1055,-2150],[-1120,-2068],[-1440,-2072],[-1488,-2290]],[],-.15,meadow);
 shape([[-910,-2600],[-445,-2590],[-411,-2320],[-435,-2040],[-615,-1980],[-800,-2060]],[],-.14,habitat);
 shape([[-705,-1810],[-440,-1830],[-425,-1600],[-670,-1620]],[],-.14,habitat);
 for(const lake of basinLakes){
  const outer=grow(lake.outline,lake.center,lake.id==='lake-balboa'?1.055:1.045);
  shape(outer,[],.004,lake.id==='lake-balboa'?bank:meadow);
  shape(lake.outline,lake.islands,lake.height,lake.id==='lake-balboa'?lakeWater:reserveWater);
  for(const island of lake.islands){shape(island,[],.07,bank);shape(grow(island,[-635,-2214],.91),[],.085,habitat)}
  // A few fine arcs catch the light without adding animated water surfaces.
  for(let i=0;i<(lake.id==='lake-balboa'?17:9);i++){
   const x=lake.center[0]+(hash(i+17)-.5)*(lake.bounds[2]-lake.bounds[0])*.72,z=lake.center[1]+(hash(i+51)-.5)*(lake.bounds[3]-lake.bounds[1])*.68;
   if(lake.islands.some(p=>basinInsidePolygon(x,z,p)))continue;
   const length=5+hash(i+11)*12,points=Array.from({length:7},(_,j)=>[x-length/2+length*j/6,z+Math.sin(j/6*Math.PI)*.4]);
   ribbon(points,.09,.038,ripple);
  }
 }
 ribbon(basinCreek.points,basinCreek.halfWidth+2.2,-.01,bank);
 ribbon(basinCreek.points,basinCreek.halfWidth,basinCreek.height,reserveWater);

 // Road joins and the three short bridges use the shared plan elevations.
 for(const road of basinRoads){
  ribbon(road.points,road.halfWidth+2,.006,bank);ribbon(road.points,road.halfWidth,.035,asphalt);
  if(!['lake-balboa-access','wildlife-access','dam-approach'].includes(road.id)){
   dashLine(road.points,.11,yellow,{spacing:23,length:13,offset:-.6});
   dashLine(road.points,.11,yellow,{spacing:23,length:13,offset:.6});
  }
  const ss=stations(road.points,road.halfWidth-1.4);
  for(let i=1;i<ss.length;i++)for(const side of [-1,1]){
   const a=ss[i-1],b=ss[i];panel([a.p[0]+a.side[0]*side,a.p[1]+a.side[1]*side],[b.p[0]+b.side[0]*side,b.p[1]+b.side[1]*side],.052,.009,.09,paint);
  }
 }
 for(const bridge of basinBridges){
  const b=bridge.bounds,foot=bridge.id==='wildlife-footbridge';slab(b,bridge.height+.035,foot?.16:.28,foot?wood:concrete);
  if(bridge.id==='river-access-bridge'){
   for(const x of [b[0]+.65,b[2]-.65]){
    panel([x,b[1]+2],[x,b[3]-2],.31,.62,.25,concrete);
    for(let z=b[1]+6;z<b[3]-3;z+=15)beam([x,z],.61,[x,z],1.09,.055,metal);
    beam([x,b[1]+2],1.09,[x,b[3]-2],1.09,.055,metal);
   }
   ribbon([[(b[0]+b[2])/2,b[1],0],[(b[0]+b[2])/2,b[3],0]],19,.044,asphalt);
  }
 }
 for(const path of basinTrails){
  const y=(path.height??.037),board=path.id==='wildlife-boardwalk';
  ribbon(path.points,path.width/2,y,board?wood:path.paved?paving:trail);
  if(board){
   const ss=stations(path.points,path.width/2);
   for(let i=1;i<ss.length;i++){
    const a=ss[i-1],b=ss[i];
    for(const side of [-1,1]){
     const ap=[a.p[0]+a.side[0]*side,a.p[1]+a.side[1]*side],bp=[b.p[0]+b.side[0]*side,b.p[1]+b.side[1]*side];
     beam(ap,y+.88,bp,y+.88,.035,wood);
     for(let t=0;t<=1;t+=.25){const p=[ap[0]+(bp[0]-ap[0])*t,ap[1]+(bp[1]-ap[1])*t];beam(p,y-.16,p,y+.9,.055,wood)}
    }
   }
  }
 }
 const deck=(b,h,rail=false)=>{
  slab(b,h,.16,wood);
  for(let z=b[1]+1.4;z<b[3];z+=2.2)panel([b[0],z],[b[2],z],h+.005,.009,.021,dark);
  for(const x of [b[0]+.6,b[2]-.6])for(const z of [b[1]+.6,b[3]-.6])beam([x,z],-.1,[x,z],rail?h+.95:h+.20,.08,wood);
  if(rail)for(const x of [b[0]+.6,b[2]-.6])beam([x,b[1]+.6],h+.91,[x,b[3]-.6],h+.91,.05,wood);
 };
 deck(basinRecreation.boatDock.bounds,basinRecreation.boatDock.height);
 deck(basinRecreation.birdLookout.bounds,basinRecreation.birdLookout.height,true);

 // The dam is a broad berm, with a continuous graded western approach. The
 // underlying bilinear surface and the north launch lip match the pure plan.
 const d=basinDam,L=d.launch;
 const baseHeight=(x,z)=>d.height*(x<-970?Math.max(0,Math.min(1,(x+1260)/290)):x>-470?Math.max(0,Math.min(1,(-390-x)/80)):1)*Math.max(0,Math.min(1,1-Math.max(0,Math.abs(z+1500)-14)/136));
 // Short subdivisions bound the difference between triangular rendering and
 // the collision plan's bilinear embankment to less than five centimetres.
 const xs=[...Array.from({length:21},(_,i)=>-1260+i*14.5),-850,-700,-600,...Array.from({length:11},(_,i)=>-470+i*8)];
 const zs=[...Array.from({length:9},(_,i)=>-1650+i*17),-1500,...Array.from({length:9},(_,i)=>-1486+i*17)];
 for(let i=1;i<xs.length;i++)for(let j=1;j<zs.length;j++){
  const a=[xs[i-1],zs[j-1]],b=[xs[i-1],zs[j]],c=[xs[i],zs[j]],e=[xs[i],zs[j-1]];
  quad([a,b,c,e].map(p=>at(p,baseHeight(...p))),zs[j]<=-1500?earth:concrete);
 }
 ribbon(d.crestPoints,14,.025,asphalt);
 for(const z of [-1511.5,-1488.5]){
  const pts=d.crestPoints.map(p=>[p[0],z,p[2]]);ribbon(pts,.22,.045,paint);
 }
 const launchP=(x,z,extra=0)=>at([x,z],L.startHeight+(L.height-L.startHeight)*(L.startZ-z)/(L.startZ-L.lipZ)+extra);
 const lw=L.centerX-L.halfWidth,le=L.centerX+L.halfWidth;
 quad([launchP(lw,L.lipZ,.035),launchP(lw,L.startZ,.035),launchP(le,L.startZ,.035),launchP(le,L.lipZ,.035)],asphalt);
 for(const x of [lw,le]){
  const a=[x,L.startZ],b=[x,L.lipZ];
  const side=[at(a,baseHeight(...a)),at(b,baseHeight(...b)),launchP(x,L.lipZ),launchP(x,L.startZ)];
  quad(x===lw?side.reverse():side,earth);
  beam(a,L.startHeight+.055,b,L.height+.055,.055,paint);
  // Side rails stop before the lip, leaving its whole width open for a jump.
  for(let z=L.startZ-14;z>L.lipZ+12;z-=18){const h=basinDamSurfaceAt(x,z);beam([x,z],h,[x,z],h+.82,.045,metal)}
  beam([x,L.startZ-14],basinDamSurfaceAt(x,L.startZ-14)+.82,[x,L.lipZ+14],basinDamSurfaceAt(x,L.lipZ+14)+.82,.04,metal);
 }
 quad([at([lw,L.lipZ],baseHeight(lw,L.lipZ)),launchP(lw,L.lipZ),launchP(le,L.lipZ),at([le,L.lipZ],baseHeight(le,L.lipZ))],concrete);
 // Repeated shallow seams on the concrete slope reveal the dam's scale.
 for(let x=-940;x<-475;x+=31){
  const a=[x,-1485],b=[x,-1352];beam(a,baseHeight(...a)+.025,b,baseHeight(...b)+.025,.026,darkConcrete);
 }
 for(const z of [-1452,-1418,-1384])beam([-967,z],baseHeight(-967,z)+.028,[-473,z],baseHeight(-473,z)+.028,.026,darkConcrete);
 for(const sideZ of [-1514,-1486])for(const [a,b] of [[-968,lw-5],[le+5,-472]]){
  if(sideZ===-1486){beam([a,sideZ],14.76,[b,sideZ],14.76,.045,metal)}
  else beam([a,sideZ],14.76,[b,sideZ],14.76,.045,metal);
  for(let x=a;x<=b;x+=22)beam([x,sideZ],14,[x,sideZ],14.78,.045,metal);
 }
 // Concrete outlet piers and a separate high control house create the dam's
 // characteristic central works without obstructing the drivable crest.
 for(const s of basinStructures){
  slab(s.bounds,s.height,s.height-s.base,concrete);
  if(s.id==='dam-control-house'){
   slab(s.bounds,s.height,.19,darkConcrete);
   const [w,n,e,south]=s.bounds;
   for(let x=w+7;x<e-3;x+=13)for(const z of [n-.12,south+.12])panel([x-4,z],[x+4,z],17.55,1.32,.07,dark);
   for(const x of [w+2,e-2])for(const z of [n+2,south-2])beam([x,z],baseHeight(x,z),[x,z],14,.22,darkConcrete);
   if(snowCaps)shape(rect(s.bounds),[],s.height+.012,snowCaps);
  }else{
   slab([s.bounds[0]-.6,s.bounds[1]-.6,s.bounds[2]+.6,s.bounds[3]+.6],s.height,.18,darkConcrete);
  }
 }
 const piers=basinStructures.filter(s=>s.id.startsWith('outlet-pier'));
 for(let i=1;i<piers.length;i++){
  const a=piers[i-1].bounds[2],b=piers[i].bounds[0];
  panel([a,-1340],[b,-1340],6.7,4.1,.25,concrete);
  panel([a+.7,-1339.5],[b-.7,-1339.5],2.3,4.15,.11,dark);
  for(let x=a+2;x<b-1;x+=3)beam([x,-1339.15],.32,[x,-1339.15],4.15,.055,metal);
 }
 shape([[-615,-1336],[-455,-1336],[-455,-1295],[-615,-1295]],[],-.006,darkConcrete);
 ribbon([[-535,-1370],[-535,-1295]],basinCreek.halfWidth,.04,reserveWater);

 // Recreation field, picnic grove and a compact lakeside shade shelter.
 const ball=basinRecreation.ballfield,bc=ball.center;
 shape(oval(bc,ball.radius,ball.radius),[],-.10,lawn);
 const home=[bc[0],bc[1]+39],first=[bc[0]+24,bc[1]+15],second=[bc[0],bc[1]-9],third=[bc[0]-24,bc[1]+15];
 shape([home,first,second,third],[],.026,bank);
 for(const p of [home,first,second,third])box(p,.048,.46,.026,.46,paint,Math.PI/4);
 for(const p of [[bc[0]-48,bc[1]-10],[bc[0]+48,bc[1]-10]])panel(home,p,.045,.009,.085,paint);
 cylinder([bc[0],bc[1]+15],.12,1.12,.20,bank);
 for(const x of [bc[0]-30,bc[0]+30]){
  beam([x,bc[1]+49],0,[x,bc[1]+49],3.25,.055,metal);
  beam([x,bc[1]+49],3.25,[bc[0],bc[1]+56],3.25,.045,metal);
 }
 beam([bc[0],bc[1]+56],0,[bc[0],bc[1]+56],3.25,.055,metal);
 const picnic=basinRecreation.picnicArea;
 shape(rect(picnic),[],.02,trail);
 function picnicTable(p,yaw=0){
  box(p,.76,1.95,.10,.84,wood,yaw);
  for(const side of [-1,1]){
   const offset=[p[0]+Math.sin(yaw)*side*.71/SCALE,p[1]+Math.cos(yaw)*side*.71/SCALE];box(offset,.43,2.10,.09,.28,wood,yaw);
   for(const u of [-.66,.66]){const x=p[0]+(Math.cos(yaw)*u+Math.sin(yaw)*side*.47)/SCALE,z=p[1]+(-Math.sin(yaw)*u+Math.cos(yaw)*side*.47)/SCALE;beam([x,z],.06,[x,z],.71,.055,metal)}
  }
 }
 for(const x of [-1340,-1300,-1260,-1220,-1180,-1135])picnicTable([x,-2094],.08);
 const shelter=[-1338,-2138,-1266,-2112];
 for(const x of [shelter[0]+2,shelter[2]-2])for(const z of [shelter[1]+2,shelter[3]-2])beam([x,z],0,[x,z],2.55,.12,wood);
 const mid=(shelter[1]+shelter[3])/2;
 quad([at([shelter[0]-2,shelter[1]-2],2.6),at([shelter[0]-2,mid],3.2),at([shelter[2]+2,mid],3.2),at([shelter[2]+2,shelter[1]-2],2.6)],wood);
 quad([at([shelter[0]-2,mid],3.2),at([shelter[0]-2,shelter[3]+2],2.6),at([shelter[2]+2,shelter[3]+2],2.6),at([shelter[2]+2,mid],3.2)],wood);

 // Native oak and willow crowns stay low and broad. Reused low-detail shapes
 // add no individual scene nodes or per-frame vegetation work.
 const trunkG=new T.CylinderGeometry(.65,1,1,7),crownG=new T.IcosahedronGeometry(1,0),stoneG=new T.IcosahedronGeometry(1,0);
 function tree(p,height,style,index,radius=.21){
  add(trunkG,wood,at(p,height*.32),new T.Quaternion(),new T.Vector3(radius,height*.64,radius));
  const angle=hash(index+1)*Math.PI*2;
  for(let k=0;k<4;k++){
   const a=angle+k*Math.PI/2,spread=height*.13,center=[p[0]+Math.cos(a)*spread/SCALE,p[1]+Math.sin(a)*spread/SCALE];
   const h=height*(style==='willow'?.65:.75),sx=height*(style==='willow'?.27:.25),sy=height*(style==='willow'?.31:.23);
   add(crownG,leaves[(index+k)%leaves.length],at(center,h),q.setFromAxisAngle(up,a),new T.Vector3(sx,sy,sx*.91));
   beam(p,height*.42,center,height*.69,.075,wood);
  }
 }
 basinTrees.forEach((t,i)=>tree(t.p,t.height,t.style,i,t.radius));
 const reedPositions=[],seedPositions=[];
 for(let i=0;i<7;i++){
  const a=i*2.4,x=Math.cos(a)*.3,z=Math.sin(a)*.3,h=.65+hash(i+22)*.58,w=.035;
  reedPositions.push(x-w,0,z,x+w,0,z,x+.16,h,z+.02);
  reedPositions.push(x,0,z-w,x,0,z+w,x+.02,h*.85,z+.13);
  if(i%2===0)seedPositions.push(x-.035,h*.78,z,x+.035,h*.78,z,x+.035,h,z,x-.035,h*.78,z,x+.035,h,z,x-.035,h,z);
 }
 function geo(vertices){const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(vertices,3));g.computeVertexNormals();return g}
 const reedG=geo(reedPositions),seedG=geo(seedPositions);let reedCount=0;
 for(const lake of basinLakes){
  if(lake.id==='lake-balboa')continue;
  for(let i=0;i<lake.outline.length;i++){
   const a=lake.outline[i],b=lake.outline[(i+1)%lake.outline.length];
   for(let j=0;j<4;j++){
    const t=(j+.2)/4,p=[a[0]+(b[0]-a[0])*t,a[1]+(b[1]-a[1])*t];
    if(!clear(...p,8)||basinTrails.some(path=>path.height!==undefined&&basinPathDistance(...p,path.points)<path.width/2+5))continue;
    const scale=.76+hash(reedCount+13)*.56;q.setFromAxisAngle(up,hash(reedCount+50)*Math.PI*2);
    add(reedG,reed,at(p,.03),q,new T.Vector3(scale,scale,scale));add(seedG,reedGold,at(p,.03),q,new T.Vector3(scale,scale,scale));reedCount++;
   }
  }
 }
 for(let i=0;i<24;i++){
  const lake=basinLakes[1],a=i/24*Math.PI*2,p=[lake.center[0]+Math.cos(a)*128,lake.center[1]+Math.sin(a)*204];
  if(!clear(...p,8)||basinRoadAt(...p,8))continue;
  add(stoneG,bank,at(p,.22),q.setFromAxisAngle(up,a),new T.Vector3(.55,.30,.42));
 }
 const birdG=new T.IcosahedronGeometry(1,1);
 function duck(p,index){
  const angle=index*.8,rot=q.setFromAxisAngle(up,angle),shift=(x,z)=>[p[0]+(Math.cos(angle)*x+Math.sin(angle)*z)/SCALE,p[1]+(-Math.sin(angle)*x+Math.cos(angle)*z)/SCALE];
  add(birdG,birdDark,at(p,.19),rot,new T.Vector3(.21,.15,.36));add(birdG,birdWhite,at(shift(0,-.26),.38),rot,new T.Vector3(.13,.13,.13));
  box(shift(0,-.39),.36,.095,.055,.13,reedGold,angle);
 }
 for(const [i,p] of [[-1200,-2220],[-1211,-2214],[-1220,-2220],[-1285,-2355],[-1296,-2350],[-672,-2113],[-663,-2124],[-706,-2262],[-710,-2251],[-611,-1707]].entries())duck(p,i);
 for(const [i,p] of [[-737,-2162],[-558,-2299],[-608,-1746]].entries()){
  add(birdG,birdWhite,at(p,.55),q.setFromAxisAngle(up,i),new T.Vector3(.18,.22,.34));
  for(const dx of [-.08,.08])beam([p[0]+dx/SCALE,p[1]],.03,[p[0]+dx/SCALE,p[1]],.48,.018,wood);
  const neck=[p[0],p[1]-.16/SCALE],head=[p[0],p[1]-.26/SCALE];beam(neck,.58,neck,1.13,.041,birdWhite);add(birdG,birdWhite,at(head,1.16),new T.Quaternion(),new T.Vector3(.10,.10,.13));
  beam(head,1.16,[head[0],head[1]-.23/SCALE],1.12,.025,reedGold);
 }

 // A dedicated small atlas keeps the park labels legible and does not consume
 // slots in the mall's existing wayfinding texture.
 const labels=[['SEPULVEDA BASIN','RECREATION AREA'],['LAKE BALBOA','PICNIC GROVE  /  LAKESIDE WALK'],['WILDLIFE LAKE','SEPULVEDA BASIN WILDLIFE RESERVE'],['SEPULVEDA DAM','CREST ROAD'],['SOUTH RESERVE','NATURE TRAIL'],['BURBANK BLVD','LAKE BALBOA  /  WILDLIFE RESERVE']];
 const atlas=canvasMap(1024,768,(g,w,h)=>{
  for(const [i,[title,small]] of labels.entries()){
   const y=i*128;g.fillStyle='#314f42';g.fillRect(0,y,w,128);g.strokeStyle='#d1c9a5';g.lineWidth=4;g.strokeRect(7,y+7,w-14,114);
   g.textAlign='center';g.textBaseline='middle';g.fillStyle='#f0e5c5';g.font='bold 64px Arial, sans-serif';g.fillText(title,w/2,y+48,w-46);g.font='24px Arial, sans-serif';g.fillText(small,w/2,y+96,w-46);
  }
 });
 const signMat=new T.MeshBasicMaterial({map:atlas,toneMapped:false});signMat.name='Sepulveda Basin park sign lettering';
 function parkSign(p,index,width=6.7,yaw=0,height=1.26){
  const a=[p[0]-Math.cos(yaw)*width/(2*SCALE),p[1]+Math.sin(yaw)*width/(2*SCALE)],b=[p[0]+Math.cos(yaw)*width/(2*SCALE),p[1]-Math.sin(yaw)*width/(2*SCALE)];
  const h=2.23;
  for(const t of [.10,.90]){const v=[a[0]+(b[0]-a[0])*t,a[1]+(b[1]-a[1])*t];beam(v,0,v,h+height/2,.085,wood)}
  panel(a,b,h,height+.10,.13,wood);
  for(const side of [-1,1]){
   const offset=.073/SCALE,center=[p[0]+Math.sin(yaw)*offset*side,p[1]+Math.cos(yaw)*offset*side],g=new T.PlaneGeometry(width-.06,height);
   const uv=g.attributes.uv;for(let i=0;i<uv.count;i++)uv.setXY(i,.008+uv.getX(i)*.984,1-(index+(1-uv.getY(i)))/6);
   add(g,signMat,at(center,h),q.setFromAxisAngle(up,yaw+(side<0?Math.PI:0)));g.dispose();
  }
 }
 parkSign([-1260,-1457],3,7.7);
 parkSign([-1230,-2074],1,7.9);
 parkSign([-482,-2000],2,7.8,-.32);
 parkSign([-463,-1585],0,7.8,-.36);
 parkSign([-512,-1770],4,5.5,-.3);
 parkSign([-1120,-1803],5,8.5);
 [trunkG,crownG,stoneG,reedG,seedG,birdG].forEach(g=>g.dispose());
 return {stats:{lakes:basinLakes.length,trees:basinTrees.length,reeds:reedCount,birds:13,roads:basinRoads.length},setSnow(enabled){
  for(const [m,color] of snowMaterials)m.color.setHex(enabled?0xe7ece7:color);
 }};
}
