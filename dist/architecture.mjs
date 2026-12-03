import * as T from './vendor/three.module.min.js';
import {buildExterior} from './exterior.mjs';
import {world,grid,SCALE,RISE,outer,mallWalls,holes,blocks,inside,stairPoint,stairs,bridge,liftCenter,suiteName,arcade} from './plan.mjs';

export function buildMall(scene) {
 const batches=new Map(),materials={},temps=[], up=new T.Vector3(0,1,0);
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
  const c=document.createElement('canvas');c.width=c.height=256;const g=c.getContext('2d');g.fillStyle='#8e8075';g.fillRect(0,0,256,256);
  for(let row=0;row<8;row++)for(let col=-1;col<5;col++){
   const x=col*64+(row%2)*32,y=row*32,t=Math.floor(random()*15);g.fillStyle='rgb('+(152+t)+','+(118+t)+','+(103+t)+')';g.fillRect(x+1,y+1,62,30);
   g.fillStyle='rgba(251,239,212,.20)';g.fillRect(x+1,y+1,62,1);
  }
  const tex=new T.CanvasTexture(c);tex.wrapS=tex.wrapT=T.RepeatWrapping;tex.repeat.set(.53,.53);tex.colorSpace=T.SRGBColorSpace;tex.anisotropy=4;return tex;
 }
 const tiles=material('brick pavers',0xffffff,{map:tileTexture(),roughness:.46});
 const carpet=material('burgundy carpet',0x926459),paving=material('terrazzo edging',0xe5cfae);
 const atlas=document.createElement('canvas');atlas.width=2048;atlas.height=2048;
 const ctx=atlas.getContext('2d'),cache=new Map();let slot=0;
 const atlasTex=new T.CanvasTexture(atlas);atlasTex.colorSpace=T.SRGBColorSpace;atlasTex.anisotropy=8;
 const signMat=new T.MeshBasicMaterial({map:atlasTex,side:T.DoubleSide,toneMapped:false});
 function sign(a,b,y,h,label,style=0){
  const key=label+'|'+style;
  if(!cache.has(key)){
   const k=slot++,x=(k%4)*512,sy=Math.floor(k/4)*64;
   const bg=['#614133','#243f42','#654742','#e7d9bd','#413a45','#53362f','#302e39','#263c33'][style%8];
   const fg=['#ffebb7','#e8f2db','#ffe7c5','#4b3833','#fbd89d','#ffdec3','#ffd67d','#fcf3d9'][style%8];
   ctx.fillStyle=bg;ctx.fillRect(x,sy,512,64);ctx.fillStyle=fg;ctx.textAlign='center';ctx.textBaseline='middle';
   ctx.font=(style%3===0?'bold 37px Georgia':'bold 37px Arial');ctx.fillText(label,x+256,sy+32,484);cache.set(key,[x,sy]);
  }
  const [px,py]=cache.get(key),va=at(a,y),vb=at(b,y),width=va.distanceTo(vb);if(width<.05)return;
  const geo=new T.PlaneGeometry(width,h),uv=geo.attributes.uv;
  for(let i=0;i<uv.count;i++)uv.setXY(i,(px+1+uv.getX(i)*510)/2048,1-(py+1+(1-uv.getY(i))*62)/2048);
  const ang=-Math.atan2(vb.z-va.z,vb.x-va.x);add(geo,signMat,va.add(vb).multiplyScalar(.5),qYaw(ang));geo.dispose();
 }
 function railBetween(a,b,y,by=y) {
  const len=at(a,y).distanceTo(at(b,by)),count=Math.max(1,Math.ceil(len/1.7));
  for(let i=0;i<count;i++){const k=i/count,p=mix(a,b,k),yy=y+(by-y)*k;beam(p,yy,p,yy+1.03,.033,rail)}
  for(const h of [.16,.36,.56,.76,1.04])beam(a,y+h,b,by+h,h>1?.045:.022,rail);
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
   let a=b.front[i],c=b.front[i+1],m=mid(a,c),d=lengths[i];if(!d)continue;
   let nx=-(c[1]-a[1])/d,nz=(c[0]-a[0])/d;
   if(inside(m[0]+nx*.15,m[1]+nz*.15,b.poly)){[a,c]=[c,a];nx=-nx;nz=-nz}
   const point=(u,offset)=>{const v=mix(a,c,u);return [v[0]+nx*offset/SCALE,v[1]+nz*offset/SCALE]};
   const id=b.ids[i],name=suiteName(id),wall=palette[id%palette.length],w=d*SCALE,isArc=b===arcade;
   panel(point(0,-.01),point(1,-.01),base+RISE-.44,.86,.28,isArc?black:cream);
   panel(point(0,.11),point(1,.11),base+RISE-.83,.08,.1,isArc?pink:trim);
   if(isArc){
    if(longest.get(id)===i) sign(point(.02,.17),point(.98,.17),base+3.59,.83,'T I M E - O U T',6);
    continue;
   }
   panel(point(0,-.82),point(1,-.82),base+1.96,3.91,.14,wall);
   panel(point(0,-.04),point(1,-.04),base+.28,.45,.13,stairMat);
   const spans=Math.max(1,Math.ceil(w/2.5));
   for(let j=0;j<spans;j++){
    const u=(j+.5)/spans;
    panel(point(j/spans,-.13),point((j+1)/spans,-.13),base+1.92,2.86,.025,shopGlass);
    box(point(j/spans,-.11),base+1.99,.07,3.83,.08,trim);
    if(w/spans>.85){
     const merch=goods[(id+j)%goods.length];
     const angle=-Math.atan2(c[1]-a[1],c[0]-a[0]);
     box(point(u,-.53),base+.71,w/spans*.62,.14,.42,wood,angle);
     for(let n=0;n<3;n++){
      const uu=(j+.24+n*.25)/spans,hh=.22+random()*.46;
      box(point(uu,-.52),base+.80+hh/2,.16+random()*.12,hh,.22,merch,angle);
     }
     box(point(u,-.48),base+3.24,.46,.045,.23,glow,angle);
    }
   }
   if(longest.get(id)===i && w>1.7){
    const half=Math.min(.47,(id===350?4.7:3.5)/w);
    sign(point(.5-half,.15),point(.5+half,.15),base+3.66,.62,name,id%8);
    if(id===350){
     for(let lamp=0;lamp<26;lamp++){
      const p=point(.5-half+lamp/25*half*2,.26);cylinder(p,base+3.24,.047,.07,glow);
     }
    }
   }
   panel(point(0,.62),point(1,.62),base+.014,.023,1.22,paving);
  }
 }
 for(let f=0;f<3;f++){
  const y=f*RISE,cut=f?[holes[f]]:[];
  shape(outer[f],cut,y,f?carpet:tiles);
  for(const [a,b] of mallWalls[f])panel(a,b,y+RISE/2,RISE,.16,cream);
  if(f){
   for(const [a,b] of edges(holes[f])){
    panel(a,b,y-.18,.4,.16,cream);
    const parts=Math.max(1,Math.ceil(at(a,y).distanceTo(at(b,y))/0.85));let start=null;
    for(let k=0;k<=parts;k++){
     const allowed=k<parts&&!inside(...mix(a,b,(k+.5)/parts),bridge);
     if(allowed&&start===null)start=k;
     if(!allowed&&start!==null){railBetween(mix(a,b,start/parts),mix(a,b,k/parts),y);start=null}
    }
   }
   // Underside is visible from the level below.
   const soft=underside;soft.side=T.DoubleSide;shape(outer[f],cut,y-.39,soft);
  }
  blocks[f].forEach(b=>shopRow(b,f,y));
  for(const [name,z,side,xx] of [['MAY CO.',59,1,119],['ROBINSON’S',376,-1,200]]){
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
 for(const p of [[111,152],[127,173],[132,213],[159,193],[191,213],[189,241]]){
  cylinder(p,roofBase/2,.35,roofBase,cream,true);
  for(let f=1;f<3;f++){
   const y=f*RISE;cylinder(p,y-.18,1.23,.4,cream,true);
   for(let j=0;j<14;j++){
    const arc=k=>[p[0]+Math.cos(k/14*Math.PI*2)*3.86,p[1]+Math.sin(k/14*Math.PI*2)*3.86];
    railBetween(arc(j),arc(j+1),y);
   }
  }
 }
 for(let f=0;f<3;f++){
  const y=f*RISE;shape(bridge,[],y+.023,cream);
  if(f>0)for(const [a,b] of edges(bridge))panel(a,b,y-.13,.30,.12,cream);
 }
 const {length,width,gap}=stairs,steps=16;
 for(let f=0;f<2;f++){
  const base=f*RISE;
  for(let side=0;side<2;side++){
   const s0=side?gap:-width,s1=side?gap+width:0;
   for(let i=0;i<steps;i++){
    const t0=length*i/steps,t1=length*(i+1)/steps,yy=base+(side?1-i/steps/2:(i+1)/steps/2)*RISE;
    const p=[stairPoint(t0,s0),stairPoint(t0,s1),stairPoint(t1,s1),stairPoint(t1,s0)];
    shape(p,[],yy,stairMat);panel(p[0],p[1],yy-.09,.18,.04,cream);
    panel(p[0],p[1],yy+.006,.012,.07,trim);
   }
   for(const s of [s0,s1]){const a=stairPoint(0,s),b=stairPoint(length,s);const ya=base+(side?RISE:0),yb=base+RISE/2;
    railBetween(a,b,ya,yb);beam(a,ya-.16,b,yb-.16,.22,cream,true);}
  }
  const landing=[stairPoint(length,-width),stairPoint(length+7,-width),stairPoint(length+7,gap+width),stairPoint(length,gap+width)];
  shape(landing,[],base+RISE/2,cream);for(let i=0;i<3;i++)railBetween(landing[i],landing[i+1],base+RISE/2);
 }
 // Glass lift at the south end of the void.
 const corners=[[-4,-4],[4,-4],[4,4],[-4,4]].map(([x,z])=>[liftCenter[0]+x,liftCenter[1]+z]);
 for(const [a,b] of edges(corners)){
  beam(a,0,a,roofBase-.6,.10,trim,true);panel(a,b,roofBase*.49,roofBase*.98,.025,glass);
  for(let f=0;f<3;f++){panel(a,b,f*RISE+.05,.14,.15,brass);panel(a,b,f*RISE+2.48,.09,.09,trim)}
 }
 cylinder(liftCenter,RISE+.3,1.42,.35,brass,true);cylinder(liftCenter,RISE+2.63,1.42,.25,cream,true);
 // Fixed escalator banks next to the lift.
 for(let f=0;f<2;f++){
  const a=[185,233],b=[176,201],yy=f*RISE;
  for(let i=0;i<30;i++){
   const p=mix(a,b,i/30);box(p,yy+RISE*i/30,1.06,.17,.38,stairMat,.275);
  }
  for(const off of [-2.1,2.1]){
   const l=[a[0]+off,a[1]],r=[b[0]+off,b[1]];
   beam(l,yy+.78,r,yy+RISE+.78,.13,black);beam(l,yy+.35,r,yy+RISE+.35,.34,trim,true);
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
  for(const [q,h] of crown)for(let j=0;j<64;j++){
   const a=random()*6.28,r=Math.sqrt(random())*.40*size,v=at([q[0]+Math.cos(a)*r/SCALE,q[1]+Math.sin(a)*r/SCALE],h+(random()-.5)*size*.71);
   const l=(.055+random()*.08)*size,w=l*.47,ang=random()*6.28;
   const dx=Math.cos(ang)*l,dz=Math.sin(ang)*l;
   quad([v.clone().add(new T.Vector3(-dx,0,-dz)),v.clone().add(new T.Vector3(-Math.sin(ang)*w,w,Math.cos(ang)*w)),v.clone().add(new T.Vector3(dx,-w*.5,dz)),v.clone().add(new T.Vector3(Math.sin(ang)*w,0,-Math.cos(ang)*w))],leaf[Math.floor(random()*leaf.length)]);
  }
 }
 for(const [p,sz] of [[[122,201],2.45],[[159,212],2.2],[[193,248],2.18],[[174,163],2.25],[[115,109],1.55],[[194,276],1.86],[[142,200],1.42]]) tree(p,0,sz);
 tree([160,161],2*RISE,1.32);
 function bench(p,angle){
  const rot=(u,v)=>[p[0]+(Math.cos(angle)*u+Math.sin(angle)*v)/SCALE,p[1]+(-Math.sin(angle)*u+Math.cos(angle)*v)/SCALE];
  for(const x of [-.78,.78]){box(rot(x,0),.22,.11,.44,.52,black,angle);box(rot(x,.19),.57,.07,.48,.07,black,angle)}
  for(let k=0;k<4;k++)box(rot(0,-.23+k*.125),.48,2.40,.065,.10,wood,angle);
  for(let k=0;k<3;k++)box(rot(0,.21),.65+k*.13,2.40,.10,.055,wood,angle);
 }
 bench([191,253],.14);bench([145,200],-.62);bench([169,173],-.54);bench([150,224],-.53);
 // Food court and the arcade fit-out are period-inspired interpretations.
 for(const p of [[146,154],[152,158],[171,175],[179,179],[185,187],[190,193],[197,199],[155,150]]){
  cylinder(p,2*RISE+.78,.58,.08,cream,true);cylinder(p,2*RISE+.38,.06,.76,trim);
  for(const az of [0,2.1,4.2]){const q=[p[0]+Math.cos(az)*2.45,p[1]+Math.sin(az)*2.45];cylinder(q,2*RISE+.44,.23,.10,wood);cylinder(q,2*RISE+.2,.046,.4,trim)}
 }
 const arcadeBase=RISE*2;
 shape(arcade.poly,[],arcadeBase+.021,palette[4]);shape(arcade.poly,[],arcadeBase+4.38,black);
 const af=arcade.front.length;
 for(let i=af-1;i<arcade.poly.length;i++){const a=arcade.poly[i],b=arcade.poly[(i+1)%arcade.poly.length];
  panel(a,b,arcadeBase+2.1,4.25,.10,palette[4]);panel(a,b,arcadeBase+2.9,.075,.14,pink);panel(a,b,arcadeBase+2.73,.045,.15,teal);}
 function cabinet(p,yaw,index){
  const off=(x,z)=>[p[0]+(Math.cos(yaw)*x+Math.sin(yaw)*z)/SCALE,p[1]+(-Math.sin(yaw)*x+Math.cos(yaw)*z)/SCALE];
  box(p,arcadeBase+.75,.8,1.5,.72,black,yaw);
  box(off(0,.09),arcadeBase+1.74,.86,.31,.62,palette[index%7],yaw);
  box(off(0,.39),arcadeBase+1.73,.67,.14,.055,index%2?pink:teal,yaw);
  box(off(0,.372),arcadeBase+1.25,.51,.43,.035,teal,yaw);
  for(let k=0;k<5;k++)box(off((k-2)*.084,.401),arcadeBase+1.18+Math.sin(k+index)*.12,.045,.037,.018,index%2?pink:glow,yaw);
  box(off(0,.43),arcadeBase+.92,.76,.11,.29,wood,yaw);
 }
 for(let i=0;i<4;i++)cabinet([266,217+i*5.8],-Math.PI/2,i);
 for(let i=0;i<5;i++)cabinet([240+i*5.5,237],Math.PI,i+4);
 buildExterior({material,box,panel,beam,cylinder,shape,sign,add,at,quad,cream,trim,wood,black,glow,tiles});
 atlasTex.needsUpdate=true;
 for(const [m,b] of batches){
  const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(b.p,3));g.setAttribute('normal',new T.Float32BufferAttribute(b.n,3));g.setAttribute('uv',new T.Float32BufferAttribute(b.uv,2));
  g.computeBoundingSphere();const mesh=new T.Mesh(g,m);mesh.castShadow=!m.transparent&&m!==signMat;mesh.receiveShadow=!m.transparent;
  scene.add(mesh);
 }
 [boxG,cylG,roundG,...temps].forEach(g=>g.dispose());
}
