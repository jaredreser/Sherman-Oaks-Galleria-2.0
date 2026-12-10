import * as T from './vendor/three.module.min.js';
import {cacheStaticTransform} from './static-transform.mjs';
import {MODERN_SCALE,modernBuildings,modernCourtyards,modernSurfaces,modernStairs,modernRails,modernCanopies,modernRotunda,modernFountain,modernPalms,modernPlanters,modernTables,modernBenches,modernShopSigns,modernWayfinding,modernEntranceFacades} from './modern-galleria-plan.mjs';
import {sepulvedaParking} from './sepulveda-parking-plan.mjs';
import {towerDoorContains,towerDoorSpans} from './tower-records-plan.mjs';
import {buildTowerRecords} from './tower-records.mjs';
import {modernTreadRun} from './modern-circulation.mjs';
import {buildModernEntrance} from './modern-galleria-entrance.mjs';
import {buildModernHolidayCourt} from './modern-holiday-court.mjs';
import {modernBrandForLabel,paintModernStoreSign} from './modern-store-signs.mjs';

const parkingPlanes=[[0,sepulvedaParking.cover,true],[0,sepulvedaParking.start,false],
 [1,sepulvedaParking.north,true],[1,sepulvedaParking.south,false]];
const inParkingPortal=(p,pad=0)=>p[0]>=sepulvedaParking.cover-pad&&p[0]<=sepulvedaParking.start+pad&&
 p[1]>=sepulvedaParking.north-pad&&p[1]<=sepulvedaParking.south+pad;
function clipPlane(poly,axis,value,above){
 const inside=p=>above?p[axis]>=value:p[axis]<=value,out=[];
 for(let i=0;i<poly.length;i++){
  const a=poly[(i+poly.length-1)%poly.length],b=poly[i],ai=inside(a),bi=inside(b);
  if(ai!==bi){const t=(value-a[axis])/(b[axis]-a[axis]);out.push(a.map((v,k)=>v+(b[k]-v)*t))}
  if(bi)out.push(b);
 }
 return out;
}
function subtractParkingPortal(poly){
 let opening=poly;const kept=[];
 for(const [axis,value,above] of parkingPlanes){
  const outside=clipPlane(opening,axis,value,!above);
  if(outside.length>2)kept.push(outside);
  opening=clipPlane(opening,axis,value,above);
 }
 return {kept,opening};
}
function outsideParkingPortal(a,b){
 const cuts=[0,1];
 for(const [axis,value] of parkingPlanes){
  const t=(value-a[axis])/(b[axis]-a[axis]);
  if(Number.isFinite(t)&&t>0&&t<1)cuts.push(t);
 }
 cuts.sort((x,y)=>x-y);const spans=[];
 const at=t=>a.map((v,i)=>v+(b[i]-v)*t);
 for(let i=1;i<cuts.length;i++){
  if(cuts[i]-cuts[i-1]<1e-8||inParkingPortal(at((cuts[i]+cuts[i-1])/2)))continue;
  spans.push([at(cuts[i-1]),at(cuts[i])]);
 }
 return spans;
}

// Constructed once, when the 2000s is first selected. The neighborhood, both
// parking areas and their vehicle models stay in their existing shared groups.
export function buildModernGalleria(parent,makeCanvas=()=>document.createElement('canvas')){
 const group=cacheStaticTransform(new T.Group());group.name='2000s open-air Galleria';parent.add(group);
 const metre=MODERN_SCALE,up=new T.Vector3(0,1,0),batches=new Map(),materials=[];
 const at=([x,z],y=0)=>new T.Vector3((x-150)*metre,y,(z-195)*metre);
 const qYaw=a=>new T.Quaternion().setFromAxisAngle(up,a),unit=new T.Vector3(1,1,1);
 const cube=new T.BoxGeometry(),drum=new T.CylinderGeometry(1,1,1,10),round=new T.CylinderGeometry(1,1,1,40);
 const cone=new T.CylinderGeometry(1,.7,1,12),crown=new T.IcosahedronGeometry(1,1);
 const mat=(name,color,extra={})=>{const m=new T.MeshStandardMaterial({color,roughness:.72,...extra});m.name=name;materials.push(m);return m};
 const stone=mat('2000s warm limestone',0xd7c7a7),cream=mat('2000s pale coping',0xece1c8);
 const stepStone=mat('2000s entrance concrete',0xbfc2bd,{roughness:.85});
 const graphite=mat('2000s graphite steel',0x394a50,{metalness:.38,roughness:.42});
 const silver=mat('2000s canopy aluminum',0xa5b6b3,{metalness:.48,roughness:.35});
 const shadow=mat('2000s recessed storefronts',0x293735,{roughness:.55,side:T.DoubleSide});
 const glass=mat('2000s teal curtain wall',0x4f8c8c,{metalness:.27,roughness:.27});
 const darkGlass=mat('2000s blue glass shadows',0x355963,{metalness:.22,roughness:.34});
 const canopyGlass=mat('2000s canopy glass',0x6cb8b0,{transparent:true,opacity:.24,depthWrite:false,side:T.DoubleSide,roughness:.27,metalness:.1});
 // Overhead glazing has its own finish so snow leaves the lift shaft clear.
 const roofGlass=mat('2000s roof glazing',0x6cb8b0,{transparent:true,opacity:.24,depthWrite:false,side:T.DoubleSide,roughness:.27,metalness:.1});
 const roofFinish=mat('2000s roof finish',0xece1c8,{roughness:.76});
 const railGlass=mat('2000s balustrade glass',0x75a5a0,{transparent:true,opacity:.3,depthWrite:false,side:T.DoubleSide,roughness:.3});
 const darkPaving=mat('2000s paving border',0x7d8277),soil=mat('2000s planter soil',0x554e38);
 const timber=mat('2000s bench timber',0x968164),bark=mat('2000s palm bark',0x8c7b59);
 const leaf=mat('2000s palm foliage',0x476b43,{side:T.DoubleSide}),lightLeaf=mat('2000s sunlit foliage',0x769050,{side:T.DoubleSide});
 const pot=mat('2000s bronze planters',0x3c514a,{metalness:.23,roughness:.51});
 const water=mat('2000s still fountain water',0x4b999e,{roughness:.22,metalness:.18});
 const jets=mat('2000s fountain jets',0xd8eeeb,{transparent:true,opacity:.66,roughness:.22});
 const lamps=mat('2000s lamp diffusers',0xf1ebcf,{emissive:0xe8d7a6,emissiveIntensity:.18});

 function add(g,m,p=new T.Vector3(),q=new T.Quaternion(),s=unit){
  if(!batches.has(m))batches.set(m,{p:[],n:[],uv:[]});
  const b=batches.get(m),matrix=new T.Matrix4().compose(p,q,s),normal=new T.Matrix3().getNormalMatrix(matrix),v=new T.Vector3();
  const pos=g.attributes.position,n=g.attributes.normal,uv=g.attributes.uv,index=g.index,len=index?index.count:pos.count;
  for(let i=0;i<len;i++){
   const k=index?index.getX(i):i;v.fromBufferAttribute(pos,k).applyMatrix4(matrix);b.p.push(v.x,v.y,v.z);
   v.fromBufferAttribute(n,k).applyNormalMatrix(normal);b.n.push(v.x,v.y,v.z);b.uv.push(uv?.getX(k)||0,uv?.getY(k)||0);
  }
 }
 const box=(p,y,w,h,d,m,yaw=0)=>add(cube,m,at(p,y),qYaw(yaw),new T.Vector3(w,h,d));
 const cyl=(p,y,r,h,m,smooth=false)=>add(smooth?round:drum,m,at(p,y),new T.Quaternion(),new T.Vector3(r,h,r));
 const midpoint=(a,b)=>[(a[0]+b[0])/2,(a[1]+b[1])/2];
 const mix=(a,b,t)=>[a[0]+(b[0]-a[0])*t,a[1]+(b[1]-a[1])*t];
 const outline=([w,n,e,s])=>[[w,n],[e,n],[e,s],[w,s]];
 function panel(a,b,y,h,depth,m){
  const dx=(b[0]-a[0])*metre,dz=(b[1]-a[1])*metre;
  box(midpoint(a,b),y,Math.hypot(dx,dz),h,depth,m,-Math.atan2(dz,dx));
 }
 function beam(a,ay,b,by,r,m,rectangular=false){
  const p=at(a,ay),q=at(b,by),d=q.clone().sub(p),len=d.length();
  if(len<.001)return;
  add(rectangular?cube:drum,m,p.add(q).multiplyScalar(.5),new T.Quaternion().setFromUnitVectors(up,d.normalize()),new T.Vector3(r,len,r));
 }
 function quad(points,m,uv=[0,0,1,0,1,1,0,1]){
  const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(points.flatMap(p=>p.toArray()),3));
  g.setAttribute('uv',new T.Float32BufferAttribute(uv,2));g.setIndex([0,1,2,0,2,3]);g.computeVertexNormals();add(g,m);g.dispose();
 }
 function floor(poly,holes,y,m){
  const points=arr=>arr.map(([x,z])=>new T.Vector2((x-150)*metre,-(z-195)*metre));
  const s=new T.Shape(points(poly));s.holes=holes.map(p=>new T.Path(points(p)));
  const g=new T.ShapeGeometry(s);g.rotateX(-Math.PI/2);
  const p=g.attributes.position,uv=g.attributes.uv;for(let i=0;i<uv.count;i++)uv.setXY(i,p.getX(i),p.getZ(i));
  add(g,m,new T.Vector3(0,y,0));g.dispose();
 }
 function slab(poly,holes,y,thick,m){
  floor(poly,holes,y,m);
  for(const ring of [poly,...holes])for(let i=0;i<ring.length;i++)panel(ring[i],ring[(i+1)%ring.length],y-thick/2,thick,.018,m);
 }
 const tileCanvas=makeCanvas();tileCanvas.width=tileCanvas.height=128;const tileInk=tileCanvas.getContext('2d');
 for(let i=0;i<2;i++)for(let j=0;j<2;j++){
  tileInk.fillStyle=(i+j)%2?'#9ca6a9':'#d4ccbb';tileInk.fillRect(i*64,j*64,64,64);
  tileInk.strokeStyle='#969894';tileInk.lineWidth=1.1;tileInk.strokeRect(i*64+.5,j*64+.5,63,63);
 }
 const tileMap=new T.CanvasTexture(tileCanvas);tileMap.colorSpace=T.SRGBColorSpace;tileMap.wrapS=tileMap.wrapT=T.RepeatWrapping;tileMap.repeat.set(.55,.55);tileMap.rotation=Math.PI/4;tileMap.anisotropy=4;
 const paving=mat('2000s checkerboard stone',0xffffff,{map:tileMap,roughness:.7});
 const atlas=makeCanvas();atlas.width=2048;atlas.height=1024;const ink=atlas.getContext('2d'),labels=new Map(),signTiles=[];let slot=0;
 const atlasMap=new T.CanvasTexture(atlas);atlasMap.colorSpace=T.SRGBColorSpace;atlasMap.anisotropy=4;
 atlasMap.userData.signTiles=signTiles;
 const signMat=new T.MeshBasicMaterial({map:atlasMap,toneMapped:false,alphaTest:.4});signMat.name='2000s shared sign atlas';materials.push(signMat);
 function sign(a,b,y,h,label,style='white',{u0=0,u1=1,offset=.30,aspect}={}){
  const brand=modernBrandForLabel(label),faceAspect=aspect??Math.hypot(b[0]-a[0],b[1]-a[1])*metre/h/(u1-u0);
  const key=style+'|'+label+(brand?'|'+faceAspect.toFixed(6):'');
  if(!labels.has(key)){
   if(slot>=32)throw new Error('2000s sign atlas capacity exceeded');
   const x=(slot%4)*512,z=Math.floor(slot/4)*128;slot++;
   ink.save();ink.translate(x,z);
   if(brand)paintModernStoreSign(ink,label,512,128,faceAspect);
   else{
   // Retain the earlier generic lettering layout at twice its vertical
   // raster resolution. Galleria's raised identity and wayfinding stay put.
   ink.scale(1,2);
   const colors={white:['#344640','#f0e9d8'],red:['#d5c7a9','#8a302e'],green:['#245243','#faf1db'],gold:['#244d45','#e7c66e'],tower:['#e2c34d','#b6352d'],stone:['#d5c7a9','#526260'],brand:['#d5c7a9','#657975'],arclight:['#293b40','#f4d383']};
   const [bg,fg]=colors[style]||colors.white;
   const cast=style==='brand'||style==='raised';
   if(!cast){ink.fillStyle=bg;ink.fillRect(0,0,512,64);}
   ink.fillStyle=fg;ink.textAlign='center';ink.textBaseline='middle';
   ink.font=style==='brand'?'56px Georgia':'bold 36px Arial';
   if(cast){
    // Raised lettering on the actual limestone, with open stone between the
    // characters. A compressed font atlas can span the full sign at this size.
    ink.save();ink.translate(256,32);
    const width=ink.measureText(label).width||170;
    ink.scale((style==='brand'?380:448)/width,1);
    ink.fillStyle='#786e5c';ink.fillText(label,2.4,3.2);
    ink.fillStyle=style==='brand'?'#e0dacc':'#504e47';ink.fillText(label,0,0);ink.restore();
   }else if(style==='red'){
    ink.font='bold italic 42px Georgia';ink.fillStyle='#742a29';ink.fillText(label,257,35,496);
    ink.fillStyle='#b93436';ink.fillText(label,255,33,496);
   }else ink.fillText(label,256,34,492);
   }
   ink.restore();
   labels.set(key,[x,z]);
   signTiles.push({key,label,style,brand,aspect:faceAspect,x,y:z,width:512,height:128});
  }
  const [x,z]=labels.get(key),a3=at(a,y),b3=at(b,y),g=new T.PlaneGeometry(a3.distanceTo(b3),h),uv=g.attributes.uv;
  for(let i=0;i<uv.count;i++)uv.setXY(i,(x+1+(u0+uv.getX(i)*(u1-u0))*510)/2048,1-(z+2+(1-uv.getY(i))*124)/1024);
  const angle=-Math.atan2(b[1]-a[1],b[0]-a[0]);
  const center=a3.add(b3).multiplyScalar(.5).add(new T.Vector3(Math.sin(angle)*offset,0,Math.cos(angle)*offset));
  add(g,signMat,center,qYaw(angle));g.dispose();
 }
 function mountedSign(store){
  const path=store.path||[store.a,store.b],normals=[],lengths=[];
  for(let i=1;i<path.length;i++){
   const dx=path[i][0]-path[i-1][0],dz=path[i][1]-path[i-1][1],length=Math.hypot(dx,dz);
   normals.push([-dz/length,dx/length]);lengths.push(length*metre);
  }
  // Miter the continuous fascia at each real facade corner. The rear face
  // reaches the wall; the text is only a few millimetres ahead of its backing.
  const offsetPath=distance=>path.map((p,i)=>{
   const a=normals[Math.max(0,i-1)],b=normals[Math.min(normals.length-1,i)];
   const divisor=1+a[0]*b[0]+a[1]*b[1];
   return [p[0]+(a[0]+b[0])/divisor*distance/metre,p[1]+(a[1]+b[1])/divisor*distance/metre];
  });
  const cast=store.style==='brand'||store.style==='raised';
  const face=cast?.226:.295;
  const front=offsetPath(face),back=offsetPath(-.32),lettering=offsetPath(face+.007);
  const backing=cast?stone:graphite;
  const low=store.y-(store.h+.14)/2,high=store.y+(store.h+.14)/2;
  const total=lengths.reduce((sum,n)=>sum+n,0);let distance=0;
  for(let i=1;i<path.length;i++){
   const a=front[i-1],b=front[i],c=back[i-1],d=back[i];
   quad([at(a,low),at(b,low),at(b,high),at(a,high)],backing);
   quad([at(d,low),at(c,low),at(c,high),at(d,high)],backing);
   quad([at(a,high),at(b,high),at(d,high),at(c,high)],backing);
   quad([at(c,low),at(d,low),at(b,low),at(a,low)],backing);
   sign(lettering[i-1],lettering[i],store.y,store.h,store.name,store.style,
    {offset:0,u0:distance/total,u1:(distance+lengths[i-1])/total,aspect:total/store.h});
   distance+=lengths[i-1];
  }
  for(const i of [0,path.length-1]){
   const a=i===0?back[i]:front[i],b=i===0?front[i]:back[i];
   quad([at(a,low),at(b,low),at(b,high),at(a,high)],backing);
  }
 }
 const railPostSites=[];
 function rail(a,b,y,{opaque=false,by=y}={}){
  const low=opaque?0:.15,high=opaque?.90:.96;
  quad([at(a,y+low),at(b,by+low),at(b,by+high),at(a,y+high)],opaque?graphite:railGlass);
  beam(a,y+1,b,by+1,.046,silver,true);beam(a,y+.13,b,by+.13,.032,graphite,true);
  const count=Math.max(1,Math.ceil(Math.hypot(b[0]-a[0],b[1]-a[1])*metre/2.3));
  for(let i=0;i<=count;i++){
   const t=i/count,h=y+(by-y)*t,p=mix(a,b,t);
   if(railPostSites.some(q=>Math.abs(h-q.y)<.1&&Math.hypot(p[0]-q.p[0],p[1]-q.p[1])*metre<1.65))continue;
   railPostSites.push({p,y:h});beam(p,h,p,h+1,.032,silver,true);
  }
 }

 // Every visible walking slab and opening comes from the same traced data
 // used by collision. There are no invented galleries over the promenade.
 for(const surface of modernSurfaces){
  const finish=surface.material==='stone'?cream:paving;
  slab(surface.poly,surface.holes||[],surface.height,surface.thickness??.18,finish);
 }
 for(const guard of modernRails)rail(guard.a,guard.b,guard.y,{opaque:guard.opaque,by:guard.by??guard.y});
 // The northern Sepulveda court is a concentric paving motif, not a second
 // fountain. Its open centre remains one continuous walking surface.
 for(const court of modernCourtyards.filter(c=>c.id==='sepulveda-court')){
  const ring=r=>Array.from({length:64},(_,i)=>[court.p[0]+Math.cos(i*Math.PI/32)*r/metre,court.p[1]+Math.sin(i*Math.PI/32)*r/metre]);
  for(let i=0;i<10;i++){
   const r=8.55-i*.80;floor(ring(r),[ring(r-.11)],1.214,darkPaving);
  }
 }


 function facade(b){
  const base=b.base??1.2,top=b.height,style=b.style||'retail';
  const parkingPortal=b.id==='pf-changs'||b.id==='tower-records';
  const bank=b.id==='comerica'||style==='bank',retail=!bank&&style!=='office';
  const fasciaDepth=style==='cinema'?2.6:0;
  const floors=b.floors||3;
  const levels=floors===3&&Math.abs(base-1.2)<.02&&top>11?
   [base,5.7,10.2,top]:Array.from({length:floors+1},(_,i)=>base+(top-base)*i/floors);
  floor(b.poly,b.holes||[],top,roofFinish);
  if(parkingPortal){
   // The ground-floor base is genuinely open over the shared ramp. Keep the
   // original tenant footprint and upper floor as a bridge above the portal.
   const {kept,opening}=subtractParkingPortal(b.poly);
   for(const poly of kept)floor(poly,[],base+.008,shadow);
   if(opening.length>2)floor(opening,[],levels[1],shadow);
  }else floor(b.poly,b.holes||[],base+.008,shadow);
  const rings=[b.poly,...b.holes||[]];
  for(const ring of rings)for(let edge=0;edge<ring.length;edge++){
   const a=ring[edge],c=ring[(edge+1)%ring.length];
   const span=Math.hypot(c[0]-a[0],c[1]-a[1])*metre;
   if(span<.03)continue;
   const signedArea=ring.reduce((sum,p,i)=>{const q=ring[(i+1)%ring.length];return sum+p[0]*q[1]-q[0]*p[1]},0);
   const orient=signedArea>0?1:-1,nx=(c[1]-a[1])*orient,nz=(a[0]-c[0])*orient;
   const plazaFacing=nx>Math.abs(nz)*.12||nz>Math.abs(nx)*.12;
   const groundSpans=(parkingPortal?outsideParkingPortal(a,c):[[a,c]])
    .flatMap(([p,q])=>b.id==='tower-records'?towerDoorSpans(p,q):[[p,q]]);
   // These facade panels follow the real tenant polygons, including the
   // rounded Tower Records tip and the cuts beside the rotunda entrance.
   for(const [p,q] of groundSpans)panel(p,q,base+.25,.50,.20,stone);
   for(let level=0;level<levels.length-1;level++){
    const low=levels[level],high=levels[level+1],rise=high-low;
    const windowBase=low+(level?.40:.56),windowTop=high-(level===levels.length-2&&fasciaDepth?fasciaDepth:bank?.62:.68);
    const solidUpper=style==='cinema'&&level===levels.length-2&&!plazaFacing;
    if(windowTop>windowBase)for(const [p,q] of level===0?groundSpans:[[a,c]])
     panel(p,q,(windowBase+windowTop)/2,windowTop-windowBase,.13,solidUpper?stone:(level+edge)%5?glass:darkGlass);
    panel(a,c,high-.30,.60,bank?.40:.32,bank?cream:stone);
    if(retail)panel(a,c,high-.66,.075,.24,silver);
    const bays=Math.max(1,Math.ceil(span/(bank?2.8:retail?3.2:3.8)));
    for(let i=0;i<=bays;i++){
     const q=mix(a,c,i/bays);
     if(level===0&&(parkingPortal&&inParkingPortal(q,.32)||b.id==='tower-records'&&towerDoorContains(...q)))continue;
     const postTop=Math.min(high,top-fasciaDepth),postHeight=postTop-low;
     if(postHeight>0)box(q,low+postHeight/2,retail?.16:.11,postHeight,.18,retail?graphite:silver);
    }
   }
   panel(a,c,top+.32-fasciaDepth/2,.64+fasciaDepth,.38,stone);
   if(retail){
    const count=Math.max(1,Math.ceil(span/7.2));
    const entrancePiers=b.id==='cheesecake'?modernEntranceFacades.find(front=>front.edge===edge)?.piers:undefined;
    for(let i=0;i<=count;i++){
     const p=entrancePiers?.[i]??mix(a,c,i/count),bottom=parkingPortal&&inParkingPortal(p,.85)||b.id==='tower-records'&&towerDoorContains(...p)?levels[1]:base;
     box(p,bottom+(top-fasciaDepth-bottom)/2,.48,top-fasciaDepth-bottom,.48,graphite);
    }
   }
  }
  // Small rooftop service boxes sit on the solid roofs rather than over a
  // courtyard. All public stairs and walkways are supplied separately.
  if(bank){
   const [w,n,e,s]=b.bounds;
   box([(w+e)/2,(n+s)/2],top+.75,8,1.5,5,stone);
   sign([w+.8,s+.3],[e-.8,s+.3],top+.42,1.45,'Comerica Bank','stone');
   sign([e+.3,n+.8],[e+.3,s-.8],top+.42,1.45,'Comerica Bank','stone');
  }
 }
 modernBuildings.forEach(facade);
 buildModernEntrance({at,beam,panel,quad,slab,mat,mix,makeCanvas,roofGlass,roofFinish,stone,silver,buildings:modernBuildings});
 buildTowerRecords({box,panel,floor,mat,sign,add,at,makeCanvas});
 modernShopSigns.forEach(mountedSign);

 function stairCross(stair,u){
  const dx=stair.b[0]-stair.a[0],dz=stair.b[1]-stair.a[1],length=Math.hypot(dx,dz);
  const normal=[-dz/length,dx/length],center=mix(stair.a,stair.b,u),half=stair.halfWidth;
  return [[center[0]+normal[0]*half,center[1]+normal[1]*half],
   [center[0]-normal[0]*half,center[1]-normal[1]*half]];
 }
 for(const stair of modernStairs){
  const ramp=stair.kind==='ramp',n=ramp?1:stair.steps;
  if(ramp){
   const [a,b]=stairCross(stair,0),[c,d]=stairCross(stair,1);
   quad([at(a,stair.low),at(c,stair.high),at(d,stair.high),at(b,stair.low)],paving);
  }else for(let i=0;i<n;i++){
   const [a,b]=stairCross(stair,i/n),[c,d]=stairCross(stair,(i+1)/n);
   const h=stair.low+(i+1)*(stair.high-stair.low)/n;
   if(stair.bow){
    const point=(step,side)=>{
     const t=modernTreadRun(stair,step/n,side),cross=stairCross(stair,t);
     return mix(cross[0],cross[1],(side+1)/2);
    };
    for(let j=0;j<16;j++){
     const l=j/8-1,r=(j+1)/8-1;
     const fl=point(i,l),fr=point(i,r),hl=point(i+1,l),hr=point(i+1,r);
     floor([fl,hl,hr,fr],[],h,stepStone);
     const riser=h-(stair.high-stair.low)/stair.steps;
     quad([at(fr,riser),at(fl,riser),at(fl,h-.016),at(fr,h-.016)],stepStone);
     quad([at(fr,h-.016),at(fl,h-.016),at(fl,h),at(fr,h)],darkPaving);
    }
    continue;
   }
   slab([a,c,d,b],[],h,stair.kind==='escalator'?.11:.16,stair.kind==='escalator'?silver:stepStone);
   panel(a,b,h+.005,.012,.036,stair.kind==='escalator'?graphite:darkPaving);
  }
  if(!stair.rails)continue;
  const foot=stairCross(stair,0),head=stairCross(stair,1);
  for(let side=0;side<2;side++){
   const a=foot[side],b=head[side],escalator=stair.kind==='escalator';
   if(escalator||!stair.id.includes('plaza-steps'))
    quad([at(a,stair.low+.10),at(b,stair.high+.10),at(b,stair.high+.92),at(a,stair.low+.92)],railGlass);
   else{
    beam(a,stair.low+.56,b,stair.high+.56,.034,silver);
    beam(a,stair.low+.80,b,stair.high+.80,.029,silver);
   }
   beam(a,stair.low+.97,b,stair.high+.97,escalator?.085:.042,escalator?graphite:silver);
   if(!escalator&&stair.id.includes('plaza-steps')){
    // The photographed silver rails return in short, rounded loops. Keep
    // those returns inside the flight's existing collision envelope.
    const length=Math.hypot(b[0]-a[0],b[1]-a[1]),axis=[(b[0]-a[0])/length,(b[1]-a[1])/length];
    for(const [end,base,inward] of [[a,stair.low,1],[b,stair.high,-1]]){
     const radius=.105;let previous=end,previousY=base+.97;
     for(let k=1;k<=8;k++){
      const angle=k*Math.PI/8,point=end.map((v,i)=>v+axis[i]*inward*radius*Math.sin(angle)/metre);
      const y=base+.97-radius*(1-Math.cos(angle));
      beam(previous,previousY,point,y,.032,silver);previous=point;previousY=y;
     }
    }
   }
   beam(a,stair.low-.07,b,stair.high-.07,escalator?.20:.12,graphite,true);
   if(!escalator)for(const t of [0,.25,.5,.75,1]){
    const q=mix(a,b,t),h=stair.low+(stair.high-stair.low)*t;
    beam(q,h,q,h+.97,.032,silver);
   }
  }
 }

 // The original redevelopment uses a tall glass canopy above a single
 // narrow ground-level promenade. The upper windows belong to the buildings.
 for(const canopy of modernCanopies){
  const {west,east,north,south,roofWest,roofEast}=canopy;
  const roofY=x=>roofWest+(roofEast-roofWest)*(x-west)/(east-west);
  const point=(x,z)=>at([x,z],roofY(x));
  const count=Math.max(4,Math.ceil((south-north)*metre/4.5));
  for(let i=0;i<count;i++){
   const n=north+(south-north)*i/count,s=north+(south-north)*(i+1)/count;
   quad([point(west,n),point(west,s),point(east,s),point(east,n)],roofGlass);
  }
  for(let i=0;i<=count;i++){
   const z=north+(south-north)*i/count;
   beam([west,z],roofWest,[east,z],roofEast,.10,silver,true);
   beam([west,z],roofWest-.65,[east,z],roofEast-.65,.05,silver);
   for(let j=0;j<3;j++){
    const a=west+(east-west)*j/3,b=west+(east-west)*(j+1)/3;
    beam([a,z],roofY(a)-.65,[b,z],roofY(b),.032,silver);
   }
  }
  for(const t of [0,.14,.28,.50,.72,.86,1]){
   const x=west+(east-west)*t;beam([x,north],roofY(x),[x,south],roofY(x),.058,silver,true);
  }
  // Banners hang from the existing facade line. No extra floor obstruction is
  // introduced along the pedestrian route.
  for(let i=0;i<count;i+=2){
   const z=north+(south-north)*(i+.35)/count;
   for(const [x,dir] of [[west,1],[east,-1]]){
    const p=[x+dir*.7,z];
    const a=[p[0],p[1]-2.3*dir],b=[p[0],p[1]+2.3*dir];
    panel(a,b,7.8,2.1,.045,darkGlass);
    sign(a,b,8.0,1.0,'g','green');sign(a,b,7.22,.27,'galleria','green');
   }
  }
 }

 // The western retail rotunda has its own annular floors and the cinema's
 // vertical circulation. It is distinct from the northern outdoor court.
 const rotunda=modernRotunda,center=rotunda.p;
 const circle=(radius,a)=>[center[0]+Math.cos(a)*radius/metre,center[1]+Math.sin(a)*radius/metre];
 const roofRadius=rotunda.roofRadius,roofHeight=rotunda.roofHeight;
 const roofY=r=>roofHeight+.88*(1-(r/roofRadius)**2);
 const parts=40;
 for(let ring=0;ring<3;ring++)for(let i=0;i<parts;i++){
  const a=i/parts*Math.PI*2,b=(i+1)/parts*Math.PI*2,r=roofRadius*ring/3,q=roofRadius*(ring+1)/3;
  quad([at(circle(r,a),roofY(r)),at(circle(r,b),roofY(r)),at(circle(q,b),roofY(q)),at(circle(q,a),roofY(q))],roofGlass);
 }
 for(let i=0;i<parts;i++){
  const a=i/parts*Math.PI*2,b=(i+1)/parts*Math.PI*2;
  beam(circle(roofRadius,a),roofHeight,circle(roofRadius,b),roofHeight,.13,silver);
  if(i%4===0){
   for(let ring=0;ring<3;ring++){
    const r=roofRadius*ring/3,q=roofRadius*(ring+1)/3;
    beam(circle(r,a),roofY(r),circle(q,a),roofY(q),.08,silver,true);
   }
  }
 }
 for(const segment of rotunda.wallSegments||[]){
  const {a,b}=segment;
  const y0=rotunda.heights[2]+2.7,h=roofHeight-y0;
  if(h>0)panel(a,b,y0+h/2,h,.09,canopyGlass);
  beam(a,rotunda.heights[0],a,roofHeight,.13,graphite,true);
 }
 const lift=rotunda.lift;
 if(lift){
  const [w,n,e,s]=lift.bounds,base=lift.base,h=lift.height;
  for(const [a,b] of [[[w,n],[e,n]],[[e,n],[e,s]],[[e,s],[w,s]],[[w,s],[w,n]]]){
   panel(a,b,base+h/2,h,.07,canopyGlass);
   beam(a,base,a,base+h,.12,graphite,true);
   for(const y of [...rotunda.heights,base+h])beam(a,y,b,y,.085,silver,true);
  }
  slab(outline(lift.bounds),[],base+h+.12,.20,cream);
  // A visible cab and paired door leaves make the shaft readable from every
  // ring without filling the whole opening with opaque glass.
  const cabY=rotunda.heights[0];
  slab(outline([w+.6,n+.6,e-.6,s-.6]),[],cabY,.17,graphite);
  for(const x of [w+1,(w+e)/2,e-1])beam([x,s+.12],cabY,[x,s+.12],cabY+2.45,.045,silver);
  panel([w+.8,s+.1],[e-.8,s+.1],cabY+1.2,2.4,.04,railGlass);
 }

 // The low circular stone basin sits in the traced corner plaza.
 const fountain=modernFountain;
 // A dark granite bowl with a short central plume and a low ring of aerators.
 const granite=mat('2000s fountain granite',0x474e4e,{roughness:.42});
 const ring=(p,r,a)=>[p[0]+Math.cos(a)*r/metre,p[1]+Math.sin(a)*r/metre];
 cyl(fountain.p,fountain.base+.10,fountain.radius-.23,.20,granite,true);
 add(cone,granite,at(fountain.p,fountain.base+.34),new T.Quaternion(),new T.Vector3(fountain.radius,.46,fountain.radius));
 cyl(fountain.p,fountain.base+.54,fountain.radius,.11,granite,true);
 cyl(fountain.p,fountain.base+.60,fountain.radius-.18,.025,water,true);
 for(let i=0;i<56;i++){
  const angle=i*Math.PI*2/56,top=.16+.24*(.5+.5*Math.cos(i*2.4));
  const nozzle=ring(fountain.p,fountain.radius*.79,angle);
  const tip=ring(fountain.p,fountain.radius*.73,angle);
  beam(nozzle,fountain.base+.61,tip,fountain.base+.61+top,.025,jets);
 }
 for(let i=0;i<13;i++){
  const angle=i*2.4,reach=.30+(i%3)*.11,height=2.15+1.05*(.5+.5*Math.sin(i*3.1));
  let prev=ring(fountain.p,reach*.50,angle),py=fountain.base+.61;
  for(let j=1;j<=5;j++){
   const f=j/5,q=ring(fountain.p,reach*(.50-.26*f+.55*f*f),angle),y=fountain.base+.61+height*Math.sin(f*Math.PI*.67);
   beam(prev,py,q,y,.065*(1-.48*f),jets);prev=q;py=y;
  }
 }
 function plantPot(p,base,r,h){
  add(cone,pot,at(p,base+h/2),new T.Quaternion(),new T.Vector3(r,h,r));
  cyl(p,base+h,r*.86,.07,soil);cyl(p,base+h+.015,r*.99,.055,pot);
 }
 function palm({p,base,height},index){
  plantPot(p,base,.72,.65);
  beam(p,base+.50,[p[0]+.65,p[1]],base+height,.14,bark);
  for(let j=1;j<16;j++){const h=base+height*j/16;cyl([p[0]+.65*j/16,p[1]],h,.165,.038,timber);}
  const top=[p[0]+.65,p[1]],topY=base+height;
  for(let j=0;j<10;j++){
   const a=j*Math.PI/5+index*.73,reach=2.1+.5*(j%3)/2,points=[];
   for(let k=0;k<=4;k++){
    const t=k/4,r=reach*t,w=Math.sin(Math.PI*t)*.44;
    const center=[top[0]+Math.cos(a)*r/metre,top[1]+Math.sin(a)*r/metre],y=topY+.9*Math.sin(t*Math.PI)-t*t*1.2;
    points.push([at([center[0]-Math.sin(a)*w/metre,center[1]+Math.cos(a)*w/metre],y),at([center[0]+Math.sin(a)*w/metre,center[1]-Math.cos(a)*w/metre],y)]);
   }
   for(let k=1;k<points.length;k++)quad([points[k-1][0],points[k][0],points[k][1],points[k-1][1]],j%3?leaf:lightLeaf);
  }
 }
 modernPalms.forEach(palm);
 for(const planter of modernPlanters){
  const {p,base,radius,height,tree}=planter;
  if(planter.lamp){
   cyl(p,base+.08,.24,.16,graphite,true);cyl(p,base+.38,.105,.60,silver);
   beam(p,base+.18,p,base+height-.34,.067,silver);
   add(cone,silver,at(p,base+height-.20),new T.Quaternion(),new T.Vector3(.56,.40,.56));
   cyl(p,base+height-.06,.53,.075,lamps,true);cyl(p,base+height,.57,.07,silver,true);
   continue;
  }
  if(planter.hedge){
   cyl(p,base+.10,radius,.20,stone,true);
   box(p,base+height/2+.10,radius*1.40,height-.18,radius*1.40,leaf,.03);
   for(let j=0;j<15;j++){
    const angle=j*2.4,offset=radius*.58,point=ring(p,offset,angle);
    add(crown,j%4?leaf:lightLeaf,at(point,base+.32+((j%3)/2)*(height-.58)),
     qYaw(angle),new T.Vector3(radius*.39,.29,radius*.41));
   }
   continue;
  }
  plantPot(p,base,radius,height);
  if(tree){
   beam(p,base+height,p,base+height+3.2,.12,bark);
   for(let j=0;j<5;j++){const a=j*2.4;add(crown,j%2?leaf:lightLeaf,at([p[0]+Math.cos(a)*2,p[1]+Math.sin(a)*2],base+height+3.3+j*.1),new T.Quaternion(),new T.Vector3(.95,.7,.95));}
  }else for(let j=0;j<7;j++){
   const a=j*2.4;add(crown,j%2?leaf:lightLeaf,at([p[0]+Math.cos(a),p[1]+Math.sin(a)],base+height+.34),new T.Quaternion(),new T.Vector3(.45,.37,.45));
  }
 }
 for(const {p,base,umbrella} of modernTables){
  cyl(p,base+.69,.60,.07,timber,true);cyl(p,base+.33,.045,.66,graphite);cyl(p,base+.025,.31,.05,graphite);
  for(let j=0;j<4;j++){
   const a=j*Math.PI/2,c=[p[0]+Math.sin(a)*.94/metre,p[1]+Math.cos(a)*.94/metre];
   box(c,base+.43,.42,.08,.44,graphite,a);box([c[0]+Math.sin(a)*.2/metre,c[1]+Math.cos(a)*.2/metre],base+.72,.42,.57,.055,graphite,a);
   for(const d of [-.15,.15]){const q=[c[0]+Math.cos(a)*d/metre,c[1]-Math.sin(a)*d/metre];beam(q,base,q,base+.41,.022,silver);}
  }
  if(umbrella){
   beam(p,base,p,base+2.5,.027,silver);
   for(let j=0;j<8;j++){
    const a=j*Math.PI/4,b=(j+1)*Math.PI/4,r=1.38/metre;
    quad([at(p,base+2.52),at([p[0]+Math.cos(a)*r,p[1]+Math.sin(a)*r],base+2.15),at([p[0]+Math.cos(b)*r,p[1]+Math.sin(b)*r],base+2.15),at(p,base+2.52)],j%2?stone:cream);
   }
  }
 }
 for(const {p,base,yaw} of modernBenches){
  box(p,base+.43,1.9,.12,.65,timber,yaw);
  const back=[p[0]+Math.sin(yaw)*.26/metre,p[1]+Math.cos(yaw)*.26/metre];box(back,base+.76,1.9,.55,.08,timber,yaw);
  for(const d of [-.7,.7]){const q=[p[0]+Math.cos(yaw)*d/metre,p[1]-Math.sin(yaw)*d/metre];box(q,base+.2,.12,.4,.52,graphite,yaw);}
 }
 // Thin bowl lamps repeat the source photographs. Their bases coincide
 // with the exported planters, so the renderer adds no invisible obstacles.
 for(const item of modernPlanters.filter(p=>!p.tree&&!p.lamp&&!p.hedge)){
  const p=item.p,base=item.base;
  beam(p,base+item.height,p,base+4.15,.045,silver);
  add(cone,silver,at(p,base+4.23),new T.Quaternion(),new T.Vector3(.35,.17,.35));
  cyl(p,base+4.19,.22,.10,lamps,true);
 }
 for(const guide of modernWayfinding||[]){
  const p=guide.p,yaw=guide.yaw||0,width=guide.width||4.8;
  const dx=Math.cos(yaw)*width/(2*metre),dz=Math.sin(yaw)*width/(2*metre);
  const a=[p[0]-dx,p[1]-dz],b=[p[0]+dx,p[1]+dz],y=guide.y??3.2;
  panel(a,b,y,.58,.07,graphite);sign(a,b,y,.46,guide.text,guide.style||'green');
 }
 atlasMap.needsUpdate=true;
 let triangles=0,bytes=0;
 for(const [material,b] of batches){
  // Share identical face vertices within each material batch. Normals and UVs
  // stay in the key, retaining the sharp limestone corners and texture seams.
  const vertices=new Map(),p=[],n=[],uv=[],indices=[];
  for(let i=0;i<b.p.length/3;i++){
   const values=[b.p[i*3],b.p[i*3+1],b.p[i*3+2],b.n[i*3],b.n[i*3+1],b.n[i*3+2],b.uv[i*2],b.uv[i*2+1]];
   const key=values.map(v=>Math.round(v*1e5)).join('/');
   if(!vertices.has(key)){vertices.set(key,p.length/3);p.push(...values.slice(0,3));n.push(...values.slice(3,6));uv.push(...values.slice(6));}
   indices.push(vertices.get(key));
  }
  const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(p,3));g.setAttribute('normal',new T.Float32BufferAttribute(n,3));g.setAttribute('uv',new T.Float32BufferAttribute(uv,2));g.setIndex(indices);g.computeBoundingSphere();
  const mesh=cacheStaticTransform(new T.Mesh(g,material));mesh.name=material.name;mesh.castShadow=!material.transparent&&material!==signMat;mesh.receiveShadow=!material.transparent;group.add(mesh);
  triangles+=indices.length/3;bytes+=(p.length+n.length+uv.length)*4+g.index.array.byteLength;
 }
 batches.clear();
 [cube,drum,round,cone,crown].forEach(g=>g.dispose());
 const stats={meshes:group.children.length,triangles,geometryBytes:bytes,textures:new Set(materials.map(m=>m.map).filter(Boolean)).size,atlasLabels:slot};
 group.userData.stats=stats;
 let snowy=false;
 function setSnow(enabled){
  enabled=!!enabled;if(enabled===snowy)return;snowy=enabled;
  roofGlass.color.set(snowy?0xf1f4f6:0x6cb8b0);roofGlass.opacity=snowy?1:.24;
  roofGlass.transparent=!snowy;roofGlass.depthWrite=snowy;roofGlass.roughness=snowy?.96:.27;roofGlass.metalness=snowy?0:.1;
  roofGlass.needsUpdate=true;roofFinish.color.set(snowy?0xf1f4f6:0xece1c8);
  for(const mesh of group.children)if(mesh.material===roofGlass){mesh.castShadow=snowy;mesh.receiveShadow=snowy}
 }
 const northernCourt=buildModernHolidayCourt(group,makeCanvas);
 return {group,stats,northernCourt,setSnow,setChristmas:northernCourt.setChristmas,setVisible(visible){this.group.visible=visible}};
}
