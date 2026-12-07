import * as T from './vendor/three.module.min.js';
import {SCALE} from './plan.mjs';
import {basinBounds,basinLawnPlots,basinLandingClearances,basinDam,basinDamSurfaceAt,basinStructures,
 basinRoads,basinBridges,basinLakes,basinCreek,basinTrails,basinTrees,basinRecreation,basinBirds,basinSigns,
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
 const northArrowPaint=mat('north jump approach arrows',0xf0cb42,{roughness:.82});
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
 const clear=(x,z,margin=0)=>!basinLandingClearances.some(b=>basinInsideRect(x,z,b,margin))&&!basinInsideRect(x,z,basinDam.bounds,margin);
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

 // Keep all recreation lawns south of the freeway, with Hayvenhurst open.
 for(const plot of basinLawnPlots)shape(plot,[],-.17,lawn);
 shape(rect(basinRecreation.meadow),[],-.15,meadow);
 for(const lake of basinLakes.slice(1))shape(grow(lake.outline,lake.center,1.32),[],-.14,habitat);
 for(const lake of basinLakes){
  const outer=grow(lake.outline,lake.center,lake.id==='lake-balboa'?1.055:1.045);
  shape(outer,[],.004,lake.id==='lake-balboa'?bank:meadow);
  shape(lake.outline,lake.islands,lake.height,lake.id==='lake-balboa'?lakeWater:reserveWater);
  for(const island of lake.islands){const center=[0,1].map(k=>island.reduce((sum,p)=>sum+p[k],0)/island.length);shape(island,[],.07,bank);shape(grow(island,center,.91),[],.085,habitat)}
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
  const b=bridge.bounds,foot=bridge.id.endsWith('footbridge');slab(b,bridge.height+.035,foot?.16:.28,foot?wood:concrete);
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

 // A graded western ascent reaches the shared crest and retained north
 // ramp. The east jump has only flat boost arrows on that existing crest.
 const d=basinDam,baseHeight=(x,z)=>basinDamSurfaceAt(x,z,{ignoreLaunch:true})??0;
 const range=(a,b,step)=>Array.from({length:Math.ceil((b-a)/step)+1},(_,i)=>Math.min(b,a+i*step));
 const unique=xs=>[...new Set(xs)].sort((a,b)=>a-b);
 const [dw,dn,de,ds]=d.bounds,[cw,cn,ce,cs]=d.crest,centerZ=d.westCrest[1];
 const xs=unique([...range(dw,cw,14.5),...range(cw,de,14),ce]);
 const zs=unique([...range(dn,ds,12),cn,centerZ,cs,-260,-240,-184]);
 // Subdivide only where the two clearance notches bend across a triangle.
 // This keeps the rendered surface within4cm of the shared height field.
 function patch(w,n,e,s,depth=0){
  const points=[[w,n],[w,s],[e,s],[e,n]],h=points.map(p=>baseHeight(...p));
  let error=0;
  for(const u of [0,.25,.5,.75,1])for(const v of [0,.25,.5,.75,1]){
   const linear=v>=u?h[0]+(h[2]-h[1])*u+(h[1]-h[0])*v:h[0]+(h[3]-h[0])*u+(h[2]-h[3])*v;
   error=Math.max(error,Math.abs(baseHeight(w+(e-w)*u,n+(s-n)*v)-linear));
  }
  if(error>.04&&depth<6){const x=(w+e)/2,z=(n+s)/2;patch(w,n,x,z,depth+1);patch(x,n,e,z,depth+1);patch(w,z,x,s,depth+1);patch(x,z,e,s,depth+1);return}
  quad(points.map((p,i)=>at(p,h[i])),s<=centerZ?earth:concrete);
 }
 for(let i=1;i<xs.length;i++)for(let j=1;j<zs.length;j++)patch(xs[i-1],zs[j-1],xs[i],zs[j]);
 ribbon(d.crestPoints,14,.025,asphalt);
 for(const z of [centerZ-11.5,centerZ+11.5])ribbon(d.crestPoints.map(p=>[p[0],z,p[2]]),.22,.045,paint);
 // Ground paint leads straight up the existing southern slope, through the
 // crest opening and onto the north ramp. It adds no slab or collision volume.
 for(const mark of d.northApproach.arrows){
  const half=mark.length/2,shaft=.50,head=mark.width/2,shoulder=-half*.05;
  const outline=[[-shaft,half],[shaft,half],[shaft,shoulder],[head,shoulder],[0,-half],[-head,shoulder],[-shaft,shoulder]];
  const geometry=new T.ShapeGeometry(new T.Shape(outline.map(([x,z])=>new T.Vector2(x,-z))));
  geometry.rotateX(-Math.PI/2);
  const position=geometry.attributes.position;
  for(let i=0;i<position.count;i++){
   const p=[mark.p[0]+position.getX(i)/SCALE,mark.p[1]+position.getZ(i)/SCALE];
   const damHeight=basinDamSurfaceAt(...p);
   const ground=damHeight===undefined?(basinLawnPlots.some(poly=>basinInsidePolygon(...p,poly))?-.17:-.19):damHeight;
   const paving=damHeight!==undefined&&basinInsideRect(...p,d.crest)?.025:0;
   const v=at(p,ground+paving+.012);position.setXYZ(i,v.x,v.y,v.z);
  }
  geometry.computeVertexNormals();add(geometry,northArrowPaint);geometry.dispose();
 }
 for(const L of d.launches){
  const length=L.axis==='x'?L.lipX-L.startX:L.startZ-L.lipZ;
  const p=(t,side)=>L.axis==='x'?[L.startX+(L.lipX-L.startX)*t,L.centerZ+side*L.halfWidth]:[L.centerX+side*L.halfWidth,L.startZ+(L.lipZ-L.startZ)*t];
  const height=t=>L.startHeight+(L.height-L.startHeight)*t;
  const corners=L.axis==='x'?[[0,-1],[0,1],[1,1],[1,-1]]:[[1,-1],[0,-1],[0,1],[1,1]];
  quad(corners.map(([t,side])=>at(p(t,side),height(t)+.035)),asphalt);
  if(L.boost){
   // Four compact chevrons signal the automatic eastward impulse. They are
   // surface paint, so the dam silhouette and open freeway sky stay clear.
   for(const t of [.16,.36,.56,.76]){
    const [x,z]=p(t,0),chevron=[[-8,-8],[-2,-8],[6,0],[-2,8],[-8,8],[0,0]].map(([dx,dz])=>[x+dx,z+dz]);
    shape(chevron,[],L.height+.055,yellow);
   }
   continue;
  }
  const bottom=(t,side)=>L.openUnderside?height(t)-L.thickness:baseHeight(...p(t,side));
  if(L.openUnderside)quad([...corners].reverse().map(([t,side])=>at(p(t,side),bottom(t,side))),concrete);
  for(const side of [-1,1]){
   const a=p(0,side),b=p(1,side),wall=[at(a,bottom(0,side)),at(b,bottom(1,side)),at(b,L.height),at(a,L.startHeight)];
   quad(side<0?wall.reverse():wall,L.openUnderside?concrete:earth);
   beam(a,L.startHeight+.055,b,L.height+.055,.055,paint);
   for(let along=14;along<length-12;along+=18){const t=along/length;beam(p(t,side),height(t),p(t,side),height(t)+.82,.045,metal)}
   const start=14/length,end=1-14/length;beam(p(start,side),height(start)+.82,p(end,side),height(end)+.82,.04,metal);
  }
  quad([at(p(1,-1),bottom(1,-1)),at(p(1,-1),L.height),at(p(1,1),L.height),at(p(1,1),bottom(1,1))],concrete);
 }
 // Shallow concrete seams reveal the dam's scale without changing support.
 function seam(a,b,depth=0){
  const ha=baseHeight(...a),hb=baseHeight(...b),mid=a.map((q,i)=>(q+b[i])/2);
  const error=Math.max(...[.25,.5,.75].map(t=>Math.abs(baseHeight(...a.map((q,i)=>q+(b[i]-q)*t))-(ha+(hb-ha)*t))));
  if(error>.008&&depth<6){seam(a,mid,depth+1);seam(mid,b,depth+1);return}
  const dx=b[0]-a[0],dz=b[1]-a[1],half=.026/(2*SCALE*Math.hypot(dx,dz)),normal=[-dz*half,dx*half];
  const points=[a.map((q,i)=>q+normal[i]),b.map((q,i)=>q+normal[i]),b.map((q,i)=>q-normal[i]),a.map((q,i)=>q-normal[i])];
  quad(points.map(p=>at(p,baseHeight(...p)+.018)),darkConcrete);
 }
 for(let x=cw+30;x<ce-5;x+=31){const points=range(cs+1,ds-2,12).map(z=>[x,z]);for(let i=1;i<points.length;i++)seam(points[i-1],points[i])}
 for(const z of [cs+34,cs+68,cs+102]){
  const points=range(cw+3,ce-3,12).map(x=>[x,z]);
  for(let i=1;i<points.length;i++)seam(points[i-1],points[i]);
 }
 for(const z of [cn,cs]){
  const L=d.launch,gap=L.halfWidth+(z===cn?5:0);
  const segments=[[cw+2,L.centerX-gap],[L.centerX+gap,ce-2]];
  for(const [a,b] of segments){beam([a,z],14.76,[b,z],14.76,.045,metal);for(let x=a;x<=b;x+=22)beam([x,z],14,[x,z],14.78,.045,metal)}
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
  }else if(s.id.startsWith('outlet-pier')){
   slab([s.bounds[0]-.6,s.bounds[1]-.6,s.bounds[2]+.6,s.bounds[3]+.6],s.height,.18,darkConcrete);
  }
 }
 const piers=basinStructures.filter(s=>s.id.startsWith('outlet-pier')),out=d.outlet.center;
 for(let i=1;i<piers.length;i++){
  const a=piers[i-1].bounds[2],b=piers[i].bounds[0];
  panel([a,out[1]+30],[b,out[1]+30],6.7,4.1,.25,concrete);
  panel([a+.7,out[1]+30.5],[b-.7,out[1]+30.5],2.3,4.15,.11,dark);
  for(let x=a+2;x<b-1;x+=3)beam([x,out[1]+30.85],.32,[x,out[1]+30.85],4.15,.055,metal);
 }
 shape(rect([out[0]-80,out[1]+34,out[0]+80,out[1]+75]),[],-.006,darkConcrete);
 ribbon([out,[out[0],out[1]+75]],basinCreek.halfWidth,.04,reserveWater);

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
 for(const p of basinRecreation.picnicTables)picnicTable(p,.08);
 const shelter=basinRecreation.shelter;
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
  const lake=basinLakes[1],a=i/24*Math.PI*2,p=[lake.center[0]+Math.cos(a)*128,lake.center[1]+Math.sin(a)*151];
  if(!clear(...p,8)||basinRoadAt(...p,8))continue;
  add(stoneG,bank,at(p,.22),q.setFromAxisAngle(up,a),new T.Vector3(.55,.30,.42));
 }
 const birdG=new T.IcosahedronGeometry(1,1);
 function duck(p,index){
  const angle=index*.8,rot=q.setFromAxisAngle(up,angle),shift=(x,z)=>[p[0]+(Math.cos(angle)*x+Math.sin(angle)*z)/SCALE,p[1]+(-Math.sin(angle)*x+Math.cos(angle)*z)/SCALE];
  add(birdG,birdDark,at(p,.19),rot,new T.Vector3(.21,.15,.36));add(birdG,birdWhite,at(shift(0,-.26),.38),rot,new T.Vector3(.13,.13,.13));
  box(shift(0,-.39),.36,.095,.055,.13,reedGold,angle);
 }
 for(const [i,p] of basinBirds.ducks.entries())duck(p,i);
 for(const [i,p] of basinBirds.egrets.entries()){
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
 for(const s of basinSigns)parkSign(s.p,s.index,s.width,s.yaw??0);
 [trunkG,crownG,stoneG,reedG,seedG,birdG].forEach(g=>g.dispose());
 return {stats:{lakes:basinLakes.length,trees:basinTrees.length,reeds:reedCount,birds:13,roads:basinRoads.length},setSnow(enabled){
  for(const [m,color] of snowMaterials)m.color.setHex(enabled?0xe7ece7:color);
 }};
}
