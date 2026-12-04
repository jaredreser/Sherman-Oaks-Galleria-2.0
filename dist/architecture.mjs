import {buildAuditorium} from './auditorium.mjs';
import {pacificAuditorium} from './plan.mjs';
import * as T from './vendor/three.module.min.js';
import {attractStrip,cabinetMarquee} from './arcade-art.mjs';
import {polishedStone,courtReflection,rustCarpet} from './atrium-finishes.mjs';
import {createShopSigns,storefrontTreatment} from './shop-signs.mjs';
import {createFoodCounterDetails} from './food-counter-details.mjs';
import {createFavoriteDisplays} from './store-windows.mjs';
import {buildPacificTheater} from './pacific-theater.mjs';
import {buildLowerPlaza} from './lower-plaza.mjs';
import {lowerOpening} from './lower-plaza-plan.mjs';
import {buildTimeOutRoom} from './time-out-room.mjs';
import {buildExterior} from './exterior.mjs';
import {world,grid,SCALE,RISE,outer,mallWalls,holes,groundCourtOutline,blocks,inside,stairPoint,northPier,flights,flightPoint,halfLandings,bridgeRims,landings,liftDock,floorEscalatorDocks,nearEscalatorDock,escalatorEnds,escalatorPoint,isDeck,lookouts,treadHeight,shopFace,retailRooms,courtBenches,arcadeCabinets,liftCenter,suiteName,arcade,cinema,cinemaEntrance,backWalls} from './plan.mjs';

export function buildMall(scene) {
 const shared=new Map(),original=new Map(),renovated=new Map(),materials={},temps=[];
 let batches=shared;
 function variant(batch,draw){const prior=batches;batches=batch;draw();batches=prior}
 const up=new T.Vector3(0,1,0);
 let seed=1981;
 const random=()=>((seed=Math.imul(1664525,seed)+1013904223>>>0)/4294967296);
 function material(id,color,extra={}) {
  materials[id]=new T.MeshStandardMaterial({color,roughness:.76,...extra});return materials[id];
 }
 const cream=material('porcelain',0xf2e8d8), trim=material('anodized metal',0xc8bfa7,{metalness:.48,roughness:.33});
 const rail=material('white steel',0xfaf3e5,{metalness:.21,roughness:.40}), underside=material('soffit',0xcfbbaa);
 const wood=material('walnut',0x89442e), black=material('rubber',0x242d29), stairMat=material('treads',0x92857c);
 const brass=material('brass',0xcb9e56,{metalness:.47,roughness:.39}), soil=material('soil',0x302923);
 const pot=material('pots',0x263f43,{roughness:.28,metalness:.16}),bark=material('bark',0x77604a);
 const leaf=[0x284b39,0x406246,0x5d794c,0x759354,0x9ea467].map((c,i)=>material('leaves'+i,c,{side:T.DoubleSide}));
 const glow=material('incandescent',0xfff5d3,{emissive:0xffdd9d,emissiveIntensity:.8});
 const pink=material('arcade red',0xf27362,{emissive:0xfe5230,emissiveIntensity:.68}), teal=material('arcade teal',0x91eee0,{emissive:0x3bd8cb,emissiveIntensity:.8});
 const glass=material('lift glass',0x96c3c6,{transparent:true,opacity:.24,depthWrite:false,metalness:.15,roughness:.2,side:T.DoubleSide});
 const shopGlass=material('display glass',0xa8d4cf,{transparent:true,opacity:.13,depthWrite:false,side:T.DoubleSide});
 const palette=[0x304842,0x744943,0x453c42,0x645343,0x506677,0x765343,0x3a4e58].map((c,i)=>material('interior'+i,c));
 const goods=[0xc88859,0x6a9391,0xccad7d,0xb35b54,0xeee0bd,0x809073,0x687c8e].map((c,i)=>material('goods'+i,c));
 function add(geo,mat,position=new T.Vector3(),rotation=new T.Quaternion(),scale=new T.Vector3(1,1,1)){
  if(!batches.has(mat))batches.set(mat,{p:[],n:[],uv:[]});
  const b=batches.get(mat), matrix=new T.Matrix4().compose(position,rotation,scale), normal=new T.Matrix3().getNormalMatrix(matrix);
  const {position:p,normal:n,uv}=geo.attributes, idx=geo.index, len=idx?idx.count:p.count,v=new T.Vector3();
  for(let i=0;i<len;i++){
   const k=idx?idx.getX(i):i;v.fromBufferAttribute(p,k).applyMatrix4(matrix);b.p.push(v.x,v.y,v.z);
   v.fromBufferAttribute(n,k).applyNormalMatrix(normal);b.n.push(v.x,v.y,v.z);b.uv.push(uv?.getX(k)||0,uv?.getY(k)||0);
  }
 }
 const boxG=new T.BoxGeometry(), cylG=new T.CylinderGeometry(1,1,1,10),roundG=new T.CylinderGeometry(1,1,1,32);
 const qYaw=y=>new T.Quaternion().setFromAxisAngle(up,y);
 const at=(p,y)=>{const [x,z]=world(p);return new T.Vector3(x,y,z)};
 function box(p,y,w,h,d,mat,rot=0){add(boxG,mat,at(p,y),qYaw(rot),new T.Vector3(w,h,d))}
 function cylinder(p,y,r,h,mat,round=false){add(round?roundG:cylG,mat,at(p,y),new T.Quaternion(),new T.Vector3(r,h,r))}
 function beam(a,ay,b,by,r,mat,rect=false){
  const v=at(a,ay),w=at(b,by),delta=w.clone().sub(v),len=delta.length();if(len<.001)return;
  add(rect?boxG:cylG,mat,v.add(w).multiplyScalar(.5),new T.Quaternion().setFromUnitVectors(up,delta.normalize()),new T.Vector3(r,len,r));
 }
 const mix=(a,b,t)=>[a[0]+(b[0]-a[0])*t,a[1]+(b[1]-a[1])*t], mid=(a,b)=>mix(a,b,.5);
 const edges=list=>list.map((p,i)=>[p,list[(i+1)%list.length]]);
 function panel(a,b,y,h,thick,mat){
  const dx=(b[0]-a[0])*SCALE,dz=(b[1]-a[1])*SCALE;box(mid(a,b),y,Math.hypot(dx,dz),h,thick,mat,-Math.atan2(dz,dx));
 }
 function shape(poly,cutouts,y,mat) {
  const points=v=>v.map(p=>{const [x,z]=world(p);return new T.Vector2(x,-z)});
  const s=new T.Shape(points(poly));s.holes=cutouts.map(h=>new T.Path(points(h)));
  const geo=new T.ShapeGeometry(s);geo.rotateX(-Math.PI/2);
  const pos=geo.attributes.position,uv=geo.attributes.uv;for(let i=0;i<uv.count;i++)uv.setXY(i,pos.getX(i),pos.getZ(i));
  add(geo,mat,new T.Vector3(0,y,0));geo.dispose();
 }
 function tileTexture(){
  const c=document.createElement('canvas');c.width=c.height=256;const g=c.getContext('2d');g.fillStyle='#776659';g.fillRect(0,0,256,256);
  for(let row=0;row<8;row++)for(let col=-1;col<5;col++){
   const x=col*64+(row%2)*32,y=row*32,t=Math.floor(random()*27);g.fillStyle='rgb('+(111+t)+','+(77+t*.76)+','+(65+t*.64)+')';g.fillRect(x+1,y+1,62,30);
   g.fillStyle='rgba(232,198,162,.12)';g.fillRect(x+1,y+1,62,1);
  }
  const tex=new T.CanvasTexture(c);tex.wrapS=tex.wrapT=T.RepeatWrapping;tex.repeat.set(.53,.53);tex.colorSpace=T.SRGBColorSpace;tex.anisotropy=4;return tex;
 }
 const brickMap=tileTexture(),stoneMap=polishedStone(),reflections=courtReflection();
 const tiles=material('court floor',0xffffff,{map:stoneMap,roughness:.24,envMap:reflections,envMapIntensity:.45});
 const mirror=material('elevator chrome',0xc7d0db,{metalness:.86,roughness:.19,envMap:reflections});
 const gunmetal=material('graphite steel',0x424852,{metalness:.6,roughness:.29,envMap:reflections});
 const darkRail=material('balcony handrail',0x272b30,{metalness:.32,roughness:.32,envMap:reflections});
 const smoked=material('smoked balcony glass',0x687985,{transparent:true,opacity:.31,side:T.DoubleSide,depthWrite:false,roughness:.19,envMap:reflections,envMapIntensity:.48});
 const graphiteGlass=material('shaft glazing',0x344254,{transparent:true,opacity:.65,side:T.DoubleSide,depthWrite:false,roughness:.18,metalness:.28,envMap:reflections});
 const trough=material('brushed planter',0xbcbac0,{metalness:.44,roughness:.40,envMap:reflections});
 const neon=material('rose storefront lighting',0xffb7ba,{emissive:0xff546e,emissiveIntensity:.98});
 const carpet=material('carpet',0xb5b4b4);
 const redCarpet=material('original rust carpet',0xffffff,{map:rustCarpet(),roughness:.98});
 const silverPaint=material('original lift cladding',0xd6d8d4,{metalness:.24,roughness:.36,envMap:reflections,envMapIntensity:.43});
 const paving=material('terrazzo edging',0xe5cfae);
 const atlas=document.createElement('canvas');atlas.width=2048;atlas.height=2048;
 const signHeight=56;
 const ctx=atlas.getContext('2d'),cache=new Map();let slot=0;
 const atlasTex=new T.CanvasTexture(atlas);atlasTex.colorSpace=T.SRGBColorSpace;atlasTex.anisotropy=8;
 const signMat=new T.MeshBasicMaterial({map:atlasTex,side:T.DoubleSide,toneMapped:false});
 function sign(a,b,y,h,label,style=0){
  const key=label+'|'+style;
  if(!cache.has(key)){
   const k=slot++,x=(k%4)*512,sy=Math.floor(k/4)*signHeight;
   const bg=['#614133','#243f42','#654742','#e7d9bd','#413a45','#53362f','#302e39','#263c33'][style%8];
   const fg=['#ffebb7','#e8f2db','#ffe7c5','#4b3833','#fbd89d','#ffdec3','#ffd67d','#fcf3d9'][style%8];
   ctx.fillStyle=bg;ctx.fillRect(x,sy,512,signHeight);ctx.fillStyle=fg;ctx.textAlign='center';ctx.textBaseline='middle';
   ctx.font=(style%3===0?'bold 37px Georgia':'bold 37px Arial');ctx.fillText(label,x+256,sy+signHeight/2,484);cache.set(key,[x,sy]);
  }
  const [px,py]=cache.get(key),va=at(a,y),vb=at(b,y),width=va.distanceTo(vb);if(width<.05)return;
  const geo=new T.PlaneGeometry(width,h),uv=geo.attributes.uv;
  for(let i=0;i<uv.count;i++)uv.setXY(i,(px+1+uv.getX(i)*510)/2048,1-(py+1+(1-uv.getY(i))*(signHeight-2))/2048);
  const ang=-Math.atan2(vb.z-va.z,vb.x-va.x);add(geo,signMat,va.add(vb).multiplyScalar(.5),qYaw(ang));geo.dispose();
 }
 const storefrontSigns=createShopSigns();
 const displays=createFavoriteDisplays({add,at,box,material,panel,sign,shape,cylinder});
 const drawFoodCounter=createFoodCounterDetails({add,at,material,trim});
 let setCinemaProgram,showProjection;
 function mountedLettering(start,end,y,height,id,name,menu=false){
  const a=at(start,y),b=at(end,y),width=a.distanceTo(b);
  const {mat,u,v,du,dv}=storefrontSigns.allocate(id,name,width/height,menu);
  const face=new T.PlaneGeometry(width,height),uv=face.attributes.uv;
  for(let k=0;k<uv.count;k++)uv.setXY(k,u+du*uv.getX(k),v+dv*uv.getY(k));
  const angle=-Math.atan2(b.z-a.z,b.x-a.x);
  add(face,mat,a.add(b).multiplyScalar(.5),qYaw(angle));face.dispose();
 }
 function storefrontSign(point,w,base,id,name){
  const {finish}=storefrontTreatment(id);
  const woodwork=['wood','kaboby','fiesta'].includes(finish);
  const frame=woodwork?wood:finish==='fine'?brass:finish==='rivets'?trim:black;
  const width=Math.min(w*.94,6.35);
  const height=Math.min(.88,width/3.35),half=width/(2*w),y=base+3.84;
  panel(point(.015,.02),point(.985,.02),y,1.06,.15,woodwork?wood:frame);
  const lo=.5-half,hi=.5+half;
  panel(point(lo,.151),point(hi,.151),y,height+.055,.21,frame);
  mountedLettering(point(lo,.262),point(hi,.262),y,height,id,name);
  const angle=-Math.atan2(point(1)[1]-point(0)[1],point(1)[0]-point(0)[0]);
  if(woodwork||finish==='rivets'){
   for(const t of [.19,.81]){
    const atWidth=lo+(hi-lo)*t;
    beam(point(atWidth,.14),y+.53,point(atWidth,.41),y+.53,.028,trim);
    box(point(atWidth,.42),y+.50,.19,.08,.13,black,angle);
    box(point(atWidth,.42),y+.455,.14,.018,.095,glow,angle);
   }
  }
 }
 function glassGuard(a,b,y,by=y){
  quad([at(a,y+.15),at(b,by+.15),at(b,by+.94),at(a,y+.94)],smoked);
  beam(a,y+.13,b,by+.13,.067,darkRail,true);
  beam(a,y+1.02,b,by+1.02,.043,darkRail);
 }
 function railBetween(a,b,y,by=y) {
  const len=at(a,y).distanceTo(at(b,by)),count=Math.max(1,Math.ceil(len/1.7));
  variant(original,()=>{
   for(let i=0;i<count;i++){const k=i/count,p=mix(a,b,k),yy=y+(by-y)*k;beam(p,yy,p,yy+1.03,.033,rail)}
   for(const h of [.16,.36,.56,.76,1.04])beam(a,y+h,b,by+h,h>1?.045:.022,rail);
  });
  variant(renovated,()=>{
   glassGuard(a,b,y,by);
   for(let i=0;i<count;i++){const u=i/count,p=mix(a,b,u),h=y+(by-y)*u;beam(p,h,p,h+1.02,.041,darkRail,true)}
  });
 }
 // Arched glass over the long diagonal courtyard, with tapered and stepped ends.
 const roofBase=3*RISE+.1,roofOrigin=[109,128],roofEnd=[183,257];
 const roofDirection=new T.Vector2(roofEnd[0]-roofOrigin[0],roofEnd[1]-roofOrigin[1]).normalize();
 const ribStations=[[-.10,12],[0,21],[.12,24],[.24,26],[.36,26],[.48,26],[.60,26],[.72,26],[.84,25],[.95,22],[1.06,13]];
 const roofAt=(t,w)=>{const p=mix(roofOrigin,roofEnd,t);return [p[0]+roofDirection.y*w,p[1]-roofDirection.x*w]};
 const roofHole=[...ribStations.map(([t,w])=>roofAt(t,-w)),...ribStations.slice().reverse().map(([t,w])=>roofAt(t,w))];
 const altitude=(w,k)=>roofBase+.34+Math.sin(k*Math.PI)*w*SCALE*.57;
 const skylightG=material('skylight',0xb8e3ee,{transparent:true,opacity:.13,side:T.DoubleSide,depthWrite:false,roughness:.25});
 function quad(points,mat){
  const geo=new T.BufferGeometry(),arr=[];
  for(const i of [0,1,2,0,2,3])arr.push(...points[i].toArray());
  geo.setAttribute('position',new T.Float32BufferAttribute(arr,3));geo.computeVertexNormals();add(geo,mat);geo.dispose();
 }
 for(let k=0;k<ribStations.length;k++){
  const [t,w]=ribStations[k];const [nt,nw]=ribStations[Math.min(k+1,ribStations.length-1)];
  for(let i=0;i<=8;i++){
   const u=i/8,p=roofAt(t,w*(2*u-1)),yy=altitude(w,u),n=roofAt(nt,nw*(2*u-1));
   if(k<ribStations.length-1)beam(p,yy,n,altitude(nw,u),i%2===0?.09:.055,rail,true);
   if(i===8)continue;
   const v=(i+1)/8,q=roofAt(t,w*(2*v-1));
   beam(p,yy,q,altitude(w,v),.14,cream,true);
   if(k<ribStations.length-1)quad([at(p,yy),at(q,altitude(w,v)),at(roofAt(nt,nw*(2*v-1)),altitude(nw,v)),at(n,altitude(nw,u))],skylightG);
  }
  beam(roofAt(t,-w),roofBase,roofAt(t,w),roofBase,.14,rail,true);
  for(const s of [-.5,0,.5])beam(roofAt(t,w*s),roofBase,roofAt(t,w*(s+.22)),altitude(w,(s+.22+1)/2),.065,trim,true);
 }
 // The same direction is used for displays and collision geometry.
 function shopRow(b,level,base){
  const lengths=b.front.slice(1).map((z,i)=>Math.hypot(z[0]-b.front[i][0],z[1]-b.front[i][1]));
  const longest=new Map();b.ids.forEach((id,i)=>{if(!longest.has(id)||lengths[i]>lengths[longest.get(id)])longest.set(id,i)});
  if(b!==arcade)shape(b.poly,[],base+RISE-.20,underside);
  for(let i=0;i<b.front.length-1;i++){
   const {point,open,w,windows}=shopFace(b,i);
   const a=point(0),c=point(1);
   const id=b.ids[i],name=suiteName(id),wall=palette[id%palette.length],isArc=b===arcade;
   if(b===cinema && i===cinemaEntrance){
    showProjection=buildAuditorium({room:pacificAuditorium,base,box,panel,at,add});
    setCinemaProgram=buildPacificTheater({point,w,base,windows,panel,box,cylinder,at,add,mountedLettering,trim,black,material});
    continue;
   }
   panel(point(0,-.01),point(1,-.01),base+RISE-.44,.86,.28,isArc?black:cream);
   panel(point(0,.11),point(1,.11),base+RISE-.83,.08,.1,isArc?pink:trim);
   if(isArc)continue;
   const foodRow=[355,357,359].includes(id);
   if(foodRow){
    // The ribbed valance continues around each bend above the food counters.
    const n=Math.ceil(w/.14);
    panel(point(0,.024),point(1,.024),base+3.89,1.08,.18,wood);
    for(let k=0;k<n;k++){
     const t=(k+.5)/n,post=point(t,.135);
     beam(post,base+3.39,post,base+4.41,.031,wood,true);
    }
    panel(point(0,.14),point(1,.14),base+3.34,.055,.10,brass);
   }
   if(!drawFoodCounter(id,point,w,base,windows))for(const [lo,hi] of windows){
    const pt=(u,depth)=>point(lo+(hi-lo)*u,depth);
    panel(pt(0,-.82),pt(1,-.82),base+1.96,3.91,.14,wall);
    panel(pt(0,-.04),pt(1,-.04),base+.28,.45,.13,stairMat);
    const nw=w*(hi-lo),spans=Math.max(1,Math.ceil(nw/2.5));
    const ang=-Math.atan2(c[1]-a[1],c[0]-a[0]);
    const dedicated=displays.window(id,pt,nw,spans,ang,base);
    for(let j=0;j<spans;j++){
     const u=(j+.5)/spans;
     panel(pt(j/spans,-.13),pt((j+1)/spans,-.13),base+1.92,2.86,.025,shopGlass);
     box(pt(j/spans,-.12),base+1.99,.07,3.83,.08,trim);
     box(pt(u,-.48),base+3.24,.46,.045,.23,glow,ang);
     box(pt(u,-.52),base+.75,nw/spans*.65,.14,.45,wood,ang);
     for(let n=0;n<3;n++){
      const h=.22+random()*.45;
      if(!dedicated)box(pt((j+.25+n*.24)/spans,-.5),base+.82+h/2,.20,h,.2,goods[(id+j+n)%7],ang);
     }
    }
   }
   if(open){
    for(const u of [windows[0][1],windows[1][0]]){box(point(u,-.12),base+1.86,.09,3.72,.12,brass);}
    panel(point(windows[0][1],-.15),point(windows[1][0],-.15),base+3.2,.09,.13,brass);
    box(point(.5,-1.35),base+RISE-.44,.68,.08,.44,glow);
   }
   // Kaboby's sign faces the food-court seating at the south end of its angled frontage.
   const mainSign=id===357?i===b.ids.lastIndexOf(id):id===359?i===b.ids.indexOf(id):longest.get(id)===i;
   if(name && id!==350 && mainSign && w>1.7){
    if(id===355 && i>0 && b.ids[i-1]===id){
     // Both pizzeria bays lie on one straight wall and share one continuous sign.
     const fullWidth=w+lengths[i-1]*SCALE;
     const across=(t,offset)=>point(1-(1-t)*fullWidth/w,offset);
     storefrontSign(across,fullWidth,base,id,name);
    }else storefrontSign(point,w,base,id,name);
    if(foodRow){
     // A suspended lightbox can be read through the open doorway from the seating area.
     const width=Math.min(2.7,w*.75),half=width/(2*w),lo=.5-half,hi=.5+half;
     const y=base+2.72;
     panel(point(lo,-1.75),point(hi,-1.75),y,.59,.19,wood);
     mountedLettering(point(lo,-1.64),point(hi,-1.64),y,.54,id,name,true);
     for(const t of [lo+.04,hi-.04]){
      const p=point(t,-1.75);beam(p,y+.28,p,base+RISE-.20,.018,black);
     }
    }
    if(level===0 && [125,138,142,130].includes(id))variant(renovated,()=>{
     panel(point(.12,.22),point(.88,.22),base+3.23,.045,.045,neon);
     panel(point(.17,.21),point(.83,.21),base+3.14,.035,.04,neon);
    });
   }
   panel(point(0,.62),point(1,.62),base+.014,.023,1.22,paving);
  }
 }
 for(let f=0;f<3;f++){
  const y=f*RISE,cut=f?[holes[f]]:[];
  if(f){
   variant(original,()=>shape(outer[f],cut,y,redCarpet));
   variant(renovated,()=>shape(outer[f],cut,y,carpet));
  }else{
   shape(outer[0],[lowerOpening],0,tiles);
   variant(original,()=>{
    // The inset brick court sits inside a pale border and carpeted shopping aisles.
    const ring=(sx,sz)=>groundCourtOutline.map(([x,z])=>[155+(x-155)*sx,205+(z-205)*sz]);
    const insideEdge=ring(1.14,1.11),outsideEdge=ring(1.23,1.17);
    shape(outer[0],[outsideEdge,lowerOpening],.006,redCarpet);
    shape(outsideEdge,[insideEdge],.006,paving);
   });
  }
  for(const [a,b] of mallWalls[f])panel(a,b,y+RISE/2,RISE,.16,cream);
  if(f){
   for(const [a,b] of edges(holes[f])){
    panel(a,b,y-.18,.4,.16,cream);
    variant(renovated,()=>panel(a,b,y-.28,.53,.19,cream));
    const parts=Math.max(1,Math.ceil(at(a,y).distanceTo(at(b,y))/0.85));let start=null;
    for(let k=0;k<=parts;k++){
     const middle=mix(a,b,(k+.5)/parts);
     // The panel extends half a segment to each side of its sample point.
     const allowed=k<parts&&!isDeck(...middle,f)&&!nearEscalatorDock(...middle,f,.46/SCALE);
     if(allowed&&start===null)start=k;
     if(!allowed&&start!==null){railBetween(mix(a,b,start/parts),mix(a,b,k/parts),y);start=null}
    }
   }
   // Underside is visible from the level below.
   const soft=underside;soft.side=T.DoubleSide;shape(outer[f],cut,y-.39,soft);
  }
  blocks[f].forEach(b=>{
   shopRow(b,f,y);
   if(b!==arcade)for(const [a,c] of backWalls(b)){
    panel(a,c,y+2.25,4.5,.13,cream);
    panel(a,c,y+.15,.28,.17,wood);
   }
  });
  for(const room of retailRooms.filter(r=>r.level===f))displays.interior(room,y);
  for(const [name,z,side,xx] of [['MAY CO.',59,1,119],['ROBINSON’S',376,-1,200]]){
   if(f===0 && name==='MAY CO.')continue; // The open north hall has its own entrance sign.
   if(f===0 && name==='ROBINSON’S'){
    panel([183,z],[217,z],4.08,1.52,.30,cream);
    sign([214,z-.6],[186,z-.6],3.98,.75,'Robinson’s',3);
    sign([209,z-.7],[191,z-.7],3.40,.32,'EXIT TO VENTURA BLVD',1);
    for(const xx of [184,216])box([xx,z],1.67,.22,3.34,.22,trim);
    continue;
   }
   const a=[xx-side*12,z],b=[xx+side*12,z];panel(a,b,y+2.1,4.2,.3,palette[0]);sign(a,b,y+3.2,.73,name,3);
   for(let i=-2;i<=2;i++)box([xx+i*4,z+side*.7],y+1,.07,2,.08,brass);
  }
 }
 underside.side=T.DoubleSide;shape(outer[2],[roofHole],roofBase-.08,underside);
 // Rounded lookouts and the vertical columns visible in the 1981 atrium photo.
 for(const p of lookouts){
  cylinder(p,roofBase/2,.35,roofBase,cream,true);
  variant(renovated,()=>cylinder(p,.24,.356,.48,darkRail,true));
  for(let f=1;f<3;f++){
   const y=f*RISE;cylinder(p,y-.18,1.23,.4,cream,true);
   for(let j=0;j<14;j++){
    const arc=k=>[p[0]+Math.cos(k/14*Math.PI*2)*3.86,p[1]+Math.sin(k/14*Math.PI*2)*3.86];
    if(inside(...arc(j+.5),holes[f])&&![...landings[f],...floorEscalatorDocks(f)].some(deck=>inside(...arc(j+.5),deck)))railBetween(arc(j),arc(j+1),y);
   }
  }
 }
 // Small oval troughs are bracketed to the atrium side of the balcony fascia.
 variant(renovated,()=>{
  for(const level of [1,2])for(const [a,b] of edges(holes[level])){
   const length=at(a,0).distanceTo(at(b,0)),angle=Math.atan2(b[1]-a[1],b[0]-a[0]);
   const count=Math.floor(length/3.5),y=level*RISE;
   for(let i=0;i<count;i++){
    const edge=mix(a,b,(i+.5)/count);
    if(edge[1]<199||isDeck(...edge,level)||nearEscalatorDock(...edge,level,.94/SCALE)||lookouts.some(q=>Math.hypot(q[0]-edge[0],q[1]-edge[1])<5))continue;
    let nx=-Math.sin(angle),nz=Math.cos(angle);
    if(!inside(edge[0]+nx,edge[1]+nz,holes[level])){nx=-nx;nz=-nz}
    const p=[edge[0]+nx*.57,edge[1]+nz*.57],r=qYaw(-angle);
    add(roundG,trough,at(p,y+.04),r,new T.Vector3(.75,.37,.24));
    add(roundG,soil,at(p,y+.225),r,new T.Vector3(.70,.025,.20));
    for(let j=0;j<23;j++){
     const u=Math.sin(j*17.2)*.61,v=Math.cos(j*8.6)*.12;
     const base=at(p,y+.235).add(new T.Vector3(Math.cos(angle)*u+nx*v,0,Math.sin(angle)*u+nz*v));
     const dir=j*2.4,tip=new T.Vector3(.20*Math.cos(dir),.07+.115*(j%3),.20*Math.sin(dir));
     const mid=base.clone().addScaledVector(tip,.57);mid.y+=.06;
     const side=new T.Vector3(-.046*Math.sin(dir),0,.046*Math.cos(dir));
     quad([base,mid.clone().add(side),base.clone().add(tip),mid.clone().sub(side)],leaf[j%4]);
    }
   }
  }
 });
 // The risers, stair mouths and walking heights all derive from the four flights.
 cylinder(northPier,roofBase/2,.40,roofBase,cream,true);
 beam(stairPoint(0,-30),roofBase,stairPoint(0,30),roofBase,.29,cream,true);
 for(const platform of halfLandings){
  const {height,poly,guardArcs}=platform;
  shape(poly,[],height+.002,stairMat);shape(poly,[],height-.26,underside);
  for(const [a,b] of edges(poly))panel(a,b,height-.13,.26,.045,cream);
  for(const arc of guardArcs)pipeRail(arc,height);
 }
 for(const [level,decks] of landings.entries()){
  const y=level*RISE;
  if(!level)continue;
  for(const [di,deck] of decks.entries()){
   shape(deck,[],y+.006,di===0?carpet:cream);
   shape(deck,[],y-.30,underside);
   for(const [a,b] of edges(deck))panel(a,b,y-.15,.30,.05,cream);
   const sides=di===0?bridgeRims:[[deck[1],deck[2]],[deck[3],deck[0]]];
   for(const side of sides)guardOverVoid(side,level);
  }
 }
 function guardOverVoid(side,level){
  const y=level*RISE,path=[];
  for(let i=1;i<side.length;i++){
   const a=side[i-1],b=side[i],count=Math.ceil(at(a,y).distanceTo(at(b,y))/.28);
   for(let k=0;k<count;k++){
    if(inside(...mix(a,b,(k+.5)/count),holes[level])){
     if(!path.length)path.push(mix(a,b,k/count));
     path.push(mix(a,b,(k+1)/count));
    }else if(path.length){pipeRail(path,y);path.length=0}
   }
  }
  if(path.length)pipeRail(path,y);
 }
 function pipeRail(points,y){
  let distance=0;
  for(let i=1;i<points.length;i++){
   const a=points[i-1],b=points[i],len=at(a,y).distanceTo(at(b,y));
   variant(original,()=>{for(const h of [.16,.37,.58,.79,1.04])beam(a,y+h,b,y+h,h===1.04?.041:.024,rail)});
   variant(renovated,()=>glassGuard(a,b,y));
   if(i===1||distance>=1.15){beam(a,y,a,y+1.04,.033,rail);distance=0}
   distance+=len;
  }
  const end=points[points.length-1];beam(end,y,end,y+1.04,.033,rail);
 }
 const northTread=material('north stair tile',0x785f58);
 for(const flight of flights){
  const {steps,start,end,halfWidth:w,base}=flight;
  const atStep=i=>start+(end-start)*i/steps;
  for(let i=0;i<steps;i++){
   const a=atStep(i),b=atStep(i+1),h=treadHeight(flight,i);
   const p=[flightPoint(flight,a,-w),flightPoint(flight,a,w),flightPoint(flight,b,w),flightPoint(flight,b,-w)];
   shape(p,[],h,northTread);panel(p[0],p[1],h-RISE/(4*steps),RISE/(2*steps),.023,northTread);
   panel(p[0],p[1],h+.005,.012,.050,trim);
  }
  for(const s of [-w,w]){
   const a=flightPoint(flight,start,s),b=flightPoint(flight,end,s);
   railBetween(a,b,base,base+RISE/2);beam(a,base-.12,b,base+RISE/2-.12,.19,cream,true);
  }
 }
 for(let f=0;f<3;f++){
  const y=f*RISE;
  for(const deck of [liftDock,...floorEscalatorDocks(f)]){
   variant(original,()=>shape(deck,[],y+.011,f?redCarpet:tiles));
   variant(renovated,()=>shape(deck,[],y+.002,cream));
   if(f)for(const [a,b] of edges(deck))panel(a,b,y-.10,.2,.085,cream);
  }
  if(f)for(const z of [229,235]){
   const segs=24;
   for(let i=0;i<segs;i++){
    const xx=142+i*29/segs;
    if(inside(xx+.5,z,holes[f]))railBetween([xx,z],[xx+29/segs,z],y);
   }
  }
 }
 const liftCorners=[[-4,-4],[4,-4],[4,4],[-4,4]].map(([x,z])=>[175+x,232+z]);
 edges(liftCorners).forEach(([a,b],i)=>{
  variant(original,()=>beam(a,0,a,roofBase-.32,.11,silverPaint,true));
  variant(renovated,()=>beam(a,0,a,roofBase-.32,.13,mirror,true));
  if(i===3)return;
  variant(original,()=>{
   panel(a,b,roofBase/2,roofBase,.02,glass);
   for(const [lo,hi] of [[0,.18],[.82,1]])panel(mix(a,b,lo),mix(a,b,hi),roofBase/2,roofBase,.10,silverPaint);
   if(i===1)panel(mix(a,b,.18),mix(a,b,.82),roofBase/2,roofBase,.072,silverPaint);
   if(i===0)panel(mix(a,b,.36),mix(a,b,.64),roofBase/2,roofBase,.072,silverPaint);
   for(const u of [.35,.65])beam(mix(a,b,u),.06,mix(a,b,u),roofBase-.14,.046,silverPaint,true);
   for(let f=0;f<3;f++)panel(a,b,f*RISE+2.55,.13,.11,silverPaint);
  });
  variant(renovated,()=>{
   panel(a,b,roofBase/2,roofBase,.036,graphiteGlass);
   for(const [start,end] of [[0,.17],[.83,1]])panel(mix(a,b,start),mix(a,b,end),roofBase/2,roofBase,.10,mirror);
   for(let f=0;f<3;f++){
    const base=f*RISE;
    panel(mix(a,b,.17),mix(a,b,.83),base+3.79,2.5,.065,gunmetal);
    panel(a,b,base+2.51,.13,.12,darkRail);panel(a,b,base+.18,.29,.12,mirror);
    for(const u of [.35,.65])beam(mix(a,b,u),base+.26,mix(a,b,u),base+2.46,.035,gunmetal,true);
   }
  });
 });
 // Short white guards flank the original lift. Leave the boarding side open.
 for(const [a,b] of [[[170,226],[181,226]],[[181,226],[181,238]],[[181,238],[170,238]]]){
  variant(original,()=>{
   const posts=Math.ceil(at(a,0).distanceTo(at(b,0))/1.3);
   for(let j=0;j<=posts;j++){const p=mix(a,b,j/posts);beam(p,.02,p,1,.032,rail)}
   for(const h of [.22,.47,.72,.99])beam(a,h,b,h,h===.99?.04:.024,rail);
  });
 }
 // Rolled stainless kick plate wraps the tower and stops at its west door.
 variant(renovated,()=>{
  const [cx,cz]=liftCenter;
  const ring=(angle,r)=>[cx+r*Math.cos(angle),cz+r*Math.sin(angle)];
  for(let i=0;i<36;i++){
   const a=-2.37+4.74*i/36,b=-2.37+4.74*(i+1)/36;
   for(const [lower,upper,inner,outer,mat] of [[.025,.10,5.75,5.75,darkRail],[.10,.14,5.75,5.58,mirror],[.14,.43,5.58,5.31,mirror],[.43,.47,5.31,5.19,gunmetal],[.47,.60,5.19,5.03,mirror]]){
    quad([at(ring(a,inner),lower),at(ring(a,outer),upper),at(ring(b,outer),upper),at(ring(b,inner),lower)],mat);
   }
  }
 });
 const car=new T.Group();scene.add(car);const cp=at(liftCenter,0);car.position.copy(cp);
 function cabinBox(x,y,z,w,h,d,m){
  const part=new T.Mesh(new T.BoxGeometry(w,h,d),m);part.position.set(x,y,z);car.add(part);
 }
 cabinBox(0,-.075,0,2.42,.15,2.42,wood);cabinBox(0,2.46,0,2.42,.15,2.42,cream);
 for(const side of [-1,1]){
  cabinBox(0,1.25,side*1.18,2.36,2.38,.028,glass);
  cabinBox(0,.97,side*1.14,2.29,.047,.055,brass);
  for(const xx of [-1.17,1.17])cabinBox(xx,1.22,side*1.17,.045,2.44,.045,brass);
 }
 cabinBox(1.17,1.22,0,.025,2.44,2.31,glass);
 cabinBox(0,2.35,0,1.18,.03,.38,glow);
 const escalatorSkirt=material('escalator enamel',0xf0eee8,{side:T.DoubleSide,roughness:.39});
 const [ea,eb]=escalatorEnds,angle=-Math.atan2(eb[1]-ea[1],eb[0]-ea[0]);
 for(let f=0;f<2;f++){
  // Short fluted landing plates and a brass comb make the step-off visible.
  for(const [end,direction] of [[0,-1],[1,1]]){
   const y=(f+end)*RISE+.026;
   const comb=escalatorPoint(end),apron=escalatorPoint(end+direction*.065);
   panel(comb,apron,y,.021,1.22,stairMat);
   for(let rib=-4;rib<=4;rib++){
    const s=rib*.126;
    panel(escalatorPoint(end+direction*.006,s),escalatorPoint(end+direction*.058,s),y+.014,.009,.016,trim);
   }
   panel(escalatorPoint(end,-.60),escalatorPoint(end,.60),y+.017,.013,.045,brass);
  }
  for(let i=0;i<30;i++){
   const p=mix(ea,eb,(i+.5)/30),h=(f+(i+1)/30)*RISE;
   box(p,h-RISE/60,.39,RISE/30,1.21,stairMat,angle);
  }
  {
   const across=(p,s)=>[p[0]+Math.sin(-angle)*2.06*s,p[1]-Math.cos(-angle)*2.06*s];
   quad([at(across(ea,-1),f*RISE-.40),at(across(eb,-1),(f+1)*RISE-.40),at(across(eb,1),(f+1)*RISE-.40),at(across(ea,1),f*RISE-.40)],escalatorSkirt);
  }
  for(const side of [-1,1]){
   const ox=Math.sin(-angle)*2.0*side,oz=-Math.cos(-angle)*2.0*side;
   const a=[ea[0]+ox,ea[1]+oz],b=[eb[0]+ox,eb[1]+oz];
   quad([at(a,f*RISE-.41),at(b,(f+1)*RISE-.41),at(b,(f+1)*RISE+.24),at(a,f*RISE+.24)],escalatorSkirt);
   variant(original,()=>quad([at(a,f*RISE+.24),at(b,(f+1)*RISE+.24),at(b,(f+1)*RISE+.89),at(a,f*RISE+.89)],glass));
   variant(renovated,()=>{
    quad([at(a,f*RISE+.24),at(b,(f+1)*RISE+.24),at(b,(f+1)*RISE+.89),at(a,f*RISE+.89)],smoked);
    beam(a,f*RISE+.24,b,(f+1)*RISE+.24,.055,mirror,true);
   });
   beam(a,f*RISE+.92,b,(f+1)*RISE+.92,.085,black);
   beam(a,f*RISE+.42,b,(f+1)*RISE+.42,.23,trim,true);
  }
 }
 function tree(p,y,size){
  cylinder(p,y+.35,size*.38,.70,pot,true);cylinder(p,y+.67,size*.43,.13,pot,true);cylinder(p,y+.74,size*.37,.04,soil,true);
  const top=y+size*1.43;beam(p,y+.64,p,top,.065*size,bark);
  const crown=[];
  for(let i=0;i<13;i++){
   const a=random()*Math.PI*2,r=(.20+.65*random())*size;
   const q=[p[0]+Math.cos(a)*r/SCALE,p[1]+Math.sin(a)*r/SCALE],h=top+(.2+random())*size;
   beam(p,top-size*.4,q,h,.027*size,bark);crown.push([q,h]);
  }
  // Every leaf originates on a twig. Keep ground-floor crowns below the soffit.
  for(const [q,h] of crown)for(let j=0;j<7;j++){
   const ang=random()*Math.PI*2,reach=size*(.18+.25*random());
   const end=[q[0]+Math.cos(ang)*reach/SCALE,q[1]+Math.sin(ang)*reach/SCALE],ey=h+size*(random()-.5)*.42;
   beam(q,h,end,ey,.009*size,bark);
   for(let k=1;k<=5;k++)for(const side of [-1,1]){
    const u=k/6,v=at(mix(q,end,u),h+(ey-h)*u),l=size*(.075+random()*.05);
    const heading=ang+side*.87,dx=Math.cos(heading)*l,dz=Math.sin(heading)*l;
    quad([v,v.clone().add(new T.Vector3(dx*.55-dz*.26,.036,dz*.55+dx*.26)),v.clone().add(new T.Vector3(dx,-.028,dz)),v.clone().add(new T.Vector3(dx*.55+dz*.26,.01,dz*.55-dx*.26))],leaf[(k+j)%leaf.length]);
   }
  }
 }
 for(const [p,sz] of [[[122,201],1.45],[[168,220],1.50],[[193,248],1.50],[[132,157],1.46],[[115,109],1.49],[[194,276],1.52]]){
  if(p[0]===168||p[0]===193)variant(original,()=>tree(p,0,sz));else tree(p,0,sz);
 }
 // Broad-leaved plants sit in low pots at the edges of the elevator court.
 variant(renovated,()=>{
  for(const p of [[143,216],[194,245]]){
   cylinder(p,.22,.34,.44,trough,true);cylinder(p,.43,.32,.035,soil,true);
   for(let i=0;i<38;i++){
    const a=i*2.4,r=.23+.27*(i%7)/6,h=.27+.28*(i%5)/4;
    const base=at(p,.44).add(new T.Vector3(.13*Math.cos(a),0,.13*Math.sin(a)));
    const along=new T.Vector3(Math.cos(a),0,Math.sin(a)),side=new T.Vector3(-Math.sin(a),0,Math.cos(a)).multiplyScalar(.055);
    const middle=base.clone().addScaledVector(along,r*.54);middle.y+=h;
    const tip=base.clone().addScaledVector(along,r);tip.y+=h*.70;
    quad([base,middle.clone().add(side),tip,middle.clone().sub(side)],leaf[i%4]);
   }
  }
 });
 function bench(p,angle){
  const rot=(u,v)=>[p[0]+(Math.cos(angle)*u+Math.sin(angle)*v)/SCALE,p[1]+(-Math.sin(angle)*u+Math.cos(angle)*v)/SCALE];
  for(const x of [-.78,.78]){box(rot(x,0),.22,.11,.44,.52,black,angle);box(rot(x,.19),.57,.07,.48,.07,black,angle)}
  for(let k=0;k<4;k++)box(rot(0,-.23+k*.125),.48,2.40,.065,.10,wood,angle);
  for(let k=0;k<3;k++)box(rot(0,.21),.65+k*.13,2.40,.10,.055,wood,angle);
 }
 for(const {p,yaw} of courtBenches)bench(p,yaw);
 // Food court and the arcade fit-out are period-inspired interpretations.
 for(const p of [[146,154],[152,158],[171,175],[179,179],[185,187],[190,193],[197,199],[155,150]]){
  cylinder(p,2*RISE+.78,.58,.08,cream,true);cylinder(p,2*RISE+.38,.06,.76,trim);
  for(const az of [0,2.1,4.2]){const q=[p[0]+Math.cos(az)*2.45,p[1]+Math.sin(az)*2.45];cylinder(q,2*RISE+.44,.23,.10,wood);cylinder(q,2*RISE+.2,.046,.4,trim)}
 }
 const arcadeBase=RISE*2;
 const carpetCanvas=document.createElement('canvas');carpetCanvas.width=carpetCanvas.height=128;
 const cg=carpetCanvas.getContext('2d');cg.fillStyle='#241d38';cg.fillRect(0,0,128,128);
 for(let i=0;i<145;i++){
  const x=random()*128,y=random()*128;cg.fillStyle=['#604569','#b95f83','#428785','#9e8155'][i%4];
  cg.fillRect(x,y,3,1);cg.fillRect(x+2,y-1,2,1);
 }
 const carpetTex=new T.CanvasTexture(carpetCanvas);carpetTex.colorSpace=T.SRGBColorSpace;
 carpetTex.wrapS=carpetTex.wrapT=T.RepeatWrapping;carpetTex.repeat.set(.46,.46);carpetTex.anisotropy=4;
 shape(arcade.poly,[],arcadeBase+.021,material('arcade carpet',0xffffff,{map:carpetTex}));
 const ceiling=material('arcade ceiling',0x202431,{side:T.DoubleSide});
 shape(arcade.poly,[],arcadeBase+4.38,ceiling);
 for(let i=arcade.front.length-1;i<arcade.poly.length;i++){
  const a=arcade.poly[i],b=arcade.poly[(i+1)%arcade.poly.length];
  panel(a,b,arcadeBase+2.1,4.25,.10,palette[4]);panel(a,b,arcadeBase+2.9,.075,.14,pink);panel(a,b,arcadeBase+2.73,.045,.15,teal);
 }
 const screenTextures=[];
 function artwork(canvas,animated=false){
  const tex=new T.CanvasTexture(canvas);tex.colorSpace=T.SRGBColorSpace;
  if(animated){tex.repeat.x=.25;tex.magFilter=T.NearestFilter;tex.minFilter=T.LinearFilter;screenTextures.push(tex)}
  else tex.anisotropy=8;
  return new T.MeshBasicMaterial({map:tex,toneMapped:false});
 }
 const playerColors=[0xcd4247,0x63a3dc,0xf1b52c,0x59b678].map((color,i)=>material('Player '+(i+1)+' controls',color));
 function cabinet({p,yaw,width,game}){
  const off=(x,z)=>[p[0]+(Math.cos(yaw)*x+Math.sin(yaw)*z)/SCALE,p[1]+(-Math.sin(yaw)*x+Math.cos(yaw)*z)/SCALE];
  const y=arcadeBase,scale=width/.87;
  const laminate=material(game.title+' laminate',game.body);
  const edge=material(game.title+' trim',game.accent,{roughness:.4});
  box(p,y+.55,.81*scale,1.08,.76,black,yaw);
  box(off(0,-.09),y+1.41,.81*scale,.82,.53,laminate,yaw);
  for(const side of [-1,1]){
   box(off(side*(width/2-.032),.02),y+.95,.058,1.85,.77,laminate,yaw);
   box(off(side*(width/2-.03),.403),y+.93,.042,1.79,.032,edge,yaw);
  }
  box(off(0,.08),y+1.91,width,.32,.75,black,yaw);
  const marquee=new T.PlaneGeometry(width-.07,.246);
  add(marquee,artwork(cabinetMarquee(game)),at(off(0,.464),y+1.91),qYaw(yaw));marquee.dispose();
  box(off(0,.21),y+1.39,.73*scale,.57,.23,black,yaw);
  const face=game.players?new T.PlaneGeometry(.65,.49):new T.PlaneGeometry(.55,.42);face.rotateX(-.14);
  add(face,artwork(attractStrip(game),true),at(off(0,.364),y+1.39),qYaw(yaw));face.dispose();
  box(off(0,.36),y+.96,.81*scale,.11,.40,laminate,yaw);
  if(game.players){
   const station=(width-.10)/game.players;
   for(let player=0;player<game.players;player++){
    const center=(player+.5-game.players/2)*station;
    const stick=off(center-.26*station,.41),color=playerColors[player];
    cylinder(stick,y+1.068,.018,.115,trim);cylinder(stick,y+1.14,.041,.061,color,true);
    for(let n=0;n<game.buttons;n++){
     const x=center-.015*station+(n%3)*.056,z=.385+Math.floor(n/3)*.067;
     cylinder(off(x,z),y+1.034,.023,.035,color,true);
    }
   }
  }else{
   const control=off(game.buttons===0?0:-.17,.40);
   if(game.control==='stick'){
    cylinder(control,y+1.068,.018,.115,trim);cylinder(control,y+1.14,.046,.061,edge,true);
   }else if(game.control==='dial')cylinder(control,y+1.059,.061,.065,black,true);
   else if(game.control==='ball'){
    const ball=new T.SphereGeometry(.065,16,10);
    add(ball,cream,at(control,y+1.014));ball.dispose();
   }
   for(let n=0;n<game.buttons;n++){
    const cx=game.control==='buttons'?-.14+n*.14:.02+n*.075;
    cylinder(off(cx,.41+(n%2)*.047),y+1.034,.031,.035,edge,true);
   }
  }
  box(off(0,.39),y+.52,.31,.40,.047,trim,yaw);box(off(0,.425),y+.52,.26,.32,.02,black,yaw);
  for(const u of [-.064,.064]){box(off(u,.446),y+.60,.067,.09,.023,pink,yaw);box(off(u,.459),y+.61,.013,.05,.01,black,yaw);}
  box(off(0,.434),y+.395,.08,.04,.014,trim,yaw);
 }
 arcadeCabinets.forEach(cabinet);
 for(const z of [208,221,232]){panel([245,z],[256,z],arcadeBase+4.20,.075,.12,teal);}
 buildTimeOutRoom({material,add,at,box,panel,cylinder,black,wood,trim,brass});
 buildExterior({material,box,panel,beam,cylinder,shape,sign,add,at,quad,cream,trim,wood,black,glow,tiles});
 buildLowerPlaza({material,add,at,box,panel,cylinder,shape,beam,railBetween,quad,cream,black,glow,trim});
 atlasTex.needsUpdate=true;
 const earlyGroup=new T.Group(),photoGroup=new T.Group();scene.add(earlyGroup,photoGroup);
 for(const p of [[202,248],[141,238]]){
  const light=new T.PointLight(0xff7187,13,7,2);light.position.copy(at(p,2.7));photoGroup.add(light);
 }
 function emit(source,parent){
  for(const [m,b] of source){
   const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(b.p,3));g.setAttribute('normal',new T.Float32BufferAttribute(b.n,3));g.setAttribute('uv',new T.Float32BufferAttribute(b.uv,2));
   g.computeBoundingSphere();const mesh=new T.Mesh(g,m);mesh.castShadow=!m.transparent&&m!==signMat;mesh.receiveShadow=!m.transparent;
   parent.add(mesh);
  }
 }
 emit(shared,scene);emit(original,earlyGroup);emit(renovated,photoGroup);
 function setFinish(photo){
  earlyGroup.visible=!photo;photoGroup.visible=photo;
  tiles.map=photo?stoneMap:brickMap;tiles.color.set(photo?0xffffff:0xd3cac3);tiles.roughness=photo ? .23 : .75;tiles.envMapIntensity=photo ? .52 : 0;
  carpet.color.set(photo?0xb5b4b4:0x974528);paving.color.set(photo?0xe1e0db:0xc7bda9);
  skylightG.color.set(photo?0xb8e3ee:0xf4f3e9);skylightG.opacity=photo ? .13 : .48;
  underside.color.set(photo?0xe1e0dc:0xddd5cb);cream.color.set(photo?0xf2f0e9:0xf4f1ea);
  rail.color.set(photo?0xfaf3e5:0xf7f7f3);
  glass.color.set(photo?0x728797:0x96c3c6);glass.opacity=photo ? .40 : .24;
  brass.color.set(photo?0xbdc5ce:0xcb9e56);northTread.color.set(photo?0x727176:0x785f58);
 }
 setFinish(true);
 [boxG,cylG,roundG,...temps].forEach(g=>g.dispose());
 return {
  setFinish,setCinemaProgram,showProjection,redrawStorefrontSigns:storefrontSigns.redraw,
  refreshScreens(frame){screenTextures.forEach((tex,i)=>tex.offset.x=((frame+i)%4)/4)},
  moveCabin(height){car.position.y=height}
 };
}
