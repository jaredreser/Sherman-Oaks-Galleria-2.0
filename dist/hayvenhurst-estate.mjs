import {hayvenhurstX as streetX} from './road-grid.mjs';
import * as T from './vendor/three.module.min.js';
import {hayvenhurstEstate as estate,hayvenhurstRect as rect,estatePoint,estateBounds} from './hayvenhurst-estate-plan.mjs';

// A compact exterior drawn from front, courtyard and aerial Hayvenhurst
// photographs. The gallery is deliberately open and its props are built by
// hayvenhurst-memorabilia.mjs. Everything joins the existing static batches.
export function buildHayvenhurstEstate({canvasMap,material,slab,box,panel,beam,cylinder,shape,add,at,quad,
 white,curb,bronze,green,wood,black,snowCaps}){
 const M=.31,up=new T.Vector3(0,1,0);
 const brickMap=canvasMap(128,128,(g,W,H)=>{
  g.fillStyle='#b29e88';g.fillRect(0,0,W,H);
  for(let row=0;row<8;row++)for(let col=-1;col<3;col++){
   const x=col*64+(row%2)*32,y=row*16;
   g.fillStyle=['#8c5143','#985744','#a15f4a','#885344'][(row*3+col+4)%4];g.fillRect(x+1,y+1,62,14);
   g.fillStyle='rgba(213,172,143,.13)';g.fillRect(x+2,y+2,60,1);
  }
 });
 brickMap.wrapS=brickMap.wrapT=T.RepeatWrapping;
 const brick=material('Hayvenhurst red brick masonry',0xffffff,{map:brickMap,roughness:.95});
 const brickBody=material('Hayvenhurst masonry body',0x8e5547,{roughness:.94});
 const cream=material('Hayvenhurst cream Tudor panels',0xe5dfcd,{roughness:.91});
 const timber=material('Hayvenhurst dark brown timber',0x3f3027,{roughness:.86});
 const slate=material('Hayvenhurst slate gray roofs',0x657078,{roughness:.92});
 const glass=material('Hayvenhurst leaded glass',0x344b4d,{roughness:.35,metalness:.12});
 const pale=material('Hayvenhurst carved fountain stone',0xddd8c5,{roughness:.86});
 const water=material('Hayvenhurst still fountain water',0x638b84,{roughness:.48,metalness:.08});
 const redPaving=material('Hayvenhurst brick courtyard',0xb17b62,{roughness:.97});
 const gold=material('Hayvenhurst aged brass details',0xb7a363,{roughness:.42,metalness:.38});
 const face=(a,b,y,h,mat,{tile=false,uv}={})=>{
  const p=at(a,y),q=at(b,y),g=new T.PlaneGeometry(p.distanceTo(q),h),u=g.attributes.uv;
  if(tile)for(let i=0;i<u.count;i++)u.setXY(i,u.getX(i)*p.distanceTo(q)/.64,u.getY(i)*h/.64);
  if(uv)for(let i=0;i<u.count;i++)u.setXY(i,uv[0]+u.getX(i)*(uv[2]-uv[0]),uv[1]+u.getY(i)*(uv[3]-uv[1]));
  add(g,mat,p.add(q).multiplyScalar(.5),new T.Quaternion().setFromAxisAngle(up,-Math.atan2(q.z-p.z,q.x-p.x)));g.dispose();
 };
 function wallFaces(bounds,bottom,top,mat,tile=false){
  const [w,n,e,s]=bounds,eps=.045;
  for(const [a,b] of [[[e,n-eps],[w,n-eps]],[[w,s+eps],[e,s+eps]],[[w-eps,n],[w-eps,s]],[[e+eps,s],[e+eps,n]]])face(a,b,(top+bottom)/2,top-bottom,mat,{tile});
 }
 function masonry(bounds,top=3.30,bottom=0){
  slab(bounds,top,top-bottom,brickBody);wallFaces(bounds,bottom,top,brick,true);
 }
 function upper(bounds){
  slab(bounds,estate.wallTop,estate.wallTop-3.3,cream);
  const [w,n,e,s]=bounds;
  for(const [a,b] of [[[e+.16,n],[e+.16,s]],[[w-.16,n],[w-.16,s]],[[w,n-.16],[e,n-.16]],[[w,s+.16],[e,s+.16]]]){
   const dx=b[0]-a[0],dz=b[1]-a[1],length=Math.hypot(dx,dz),count=Math.max(1,Math.ceil(length/14));
   panel(a,b,3.36,.18,.14,timber);panel(a,b,6.68,.18,.14,timber);
   for(let i=0;i<=count;i++){
    const t=i/count,p=[a[0]+dx*t,a[1]+dz*t];beam(p,3.40,p,6.65,.12,timber,true);
   }
   for(let i=0;i<count;i++){
    const p=t=>[a[0]+dx*(i+t)/count,a[1]+dz*(i+t)/count];
    beam(p(.04),i%2?3.52:6.55,p(.96),i%2?6.55:3.52,.085,timber,true);
   }
  }
 }
 // A wide forecourt and open entrance let ordinary cars turn around the
 // fountain. The masonry floor is visually flat and supports ground-height
 // walking all the way into the memorabilia gallery.
 shape(rect(estate.lot),[],-.12,green);
 shape(estate.driveway,[],.008,curb);
 shape(rect(estate.courtyard),[],.014,redPaving);
 // Carry the forecourt into the U-shaped recess right up to the main door.
 shape(rect(estateBounds(-278,852,-234,920)),[],.014,redPaving);
 for(let x=streetX(-228);x<streetX(-109);x+=10)panel([x,854],[x,1009],.016,.004,.009,curb);
 for(let z=854;z<1010;z+=10)panel(estatePoint(-233,z),estatePoint(-108,z),.016,.004,.009,curb);
 shape(rect(estateBounds(-266,930,-222,971)),[],.018,redPaving);

 masonry(estate.main);masonry(estate.northWing);
 const [sw,sn,se,ss]=estate.southWing,g=estate.gallery,[gw,gn,ge,gs]=g.bounds;
 // Three ground-floor masses leave a real alcove under the upper story.
 masonry([sw,sn,gw,ss]);masonry([gw,sn,se,gn]);masonry([gw,gs,se,ss]);
 for(const b of [estate.main,estate.northWing,estate.southWing])upper(b);
 shape(rect(g.bounds),[],.020,curb);
 slab(g.bounds,3.38,.08,cream);
 face([gw+.10,gs-.1],[gw+.10,gn+.1],1.65,3.28,cream);
 face([gw+.1,gn+.10],[ge-.1,gn+.10],1.65,3.28,cream);
 face([ge-.1,gs-.10],[gw+.1,gs-.10],1.65,3.28,cream);
 for(const z of [gn,gs])box([ge+.10,z],1.62,.16,3.24,.16,timber);
 panel([ge+.12,gn],[ge+.12,gs],3.39,.18,.19,timber);

 function gable(r){
  const [w,n,e,s]=r.bounds,{eave,ridge,axis}=r,cx=(w+e)/2,cz=(n+s)/2;
  const a=axis==='z'?[cx,n]:[w,cz],b=axis==='z'?[cx,s]:[e,cz];
  const roofFaces=axis==='z'?[
   [[w,n,eave],[w,s,eave],[b[0],b[1],ridge],[a[0],a[1],ridge]],
   [[e,s,eave],[e,n,eave],[a[0],a[1],ridge],[b[0],b[1],ridge]]
  ]:[
   [[e,n,eave],[w,n,eave],[a[0],a[1],ridge],[b[0],b[1],ridge]],
   [[w,s,eave],[e,s,eave],[b[0],b[1],ridge],[a[0],a[1],ridge]]
  ];
  for(const points of roofFaces){
   quad(points.map(([x,z,h])=>at([x,z],h)),slate);
   if(snowCaps)quad(points.map(([x,z,h])=>at([x,z],h+.022)),snowCaps);
  }
  const ends=axis==='z'?[
   [[e,n,eave],[w,n,eave],[cx,n,ridge]],[[w,s,eave],[e,s,eave],[cx,s,ridge]]
  ]:[
   [[w,n,eave],[w,s,eave],[w,cz,ridge]],[[e,s,eave],[e,n,eave],[e,cz,ridge]]
  ];
  for(const points of ends){
   quad(points.map(([x,z,h])=>at([x,z],h)),cream);
   const [[ax,az],[bx,bz],[cx,cz]]=points;
   beam([ax,az],eave,[cx,cz],ridge,.14,timber,true);
   beam([bx,bz],eave,[cx,cz],ridge,.14,timber,true);
   beam([(ax+bx)/2,(az+bz)/2],eave,[cx,cz],ridge,.10,timber,true);
   panel([ax,az],[bx,bz],eave,.16,.18,timber);
  }
  beam(a,ridge+.015,b,ridge+.015,.035,slate,true);
 }
 for(const r of estate.roofs)gable(r);

 // Narrow mullioned windows are literal shallow geometry, with a restrained
 // diamond-lead pattern that reads from the courtyard without a large atlas.
 function window(a,b,bottom=0.65,h=2.20,columns=2){
  const dx=b[0]-a[0],dz=b[1]-a[1],p=t=>[a[0]+dx*t,a[1]+dz*t];
  face(a,b,bottom+h/2,h,glass);
  for(const y of [bottom,bottom+h])panel(a,b,y,.11,.12,timber);
  for(let i=0;i<=columns;i++)beam(p(i/columns),bottom,p(i/columns),bottom+h,.045,timber,true);
  panel(a,b,bottom+h*.52,.045,.09,timber);
  for(let i=0;i<columns;i++)for(let j=0;j<3;j++){
   const t0=(i+.08)/columns,t1=(i+.92)/columns,lo=bottom+.10+j*(h-.2)/3,hi=lo+(h-.2)/3;
   beam(p(t0),lo,p(t1),hi,.012,bronze,true);beam(p(t0),hi,p(t1),lo,.012,bronze,true);
  }
 }
 // Rear and end windows keep the mansion legible from every approach.
 for(const z of [833,854,878,904,930])for(const y of [.65,4.05])window(estatePoint(-322.12,z),estatePoint(-322.12,z+13),y,2.05,2);
 for(const x of [streetX(-311),streetX(-293),streetX(-266),streetX(-248)])for(const y of [.65,4.05])window([x+12,819.88],[x,819.88],y,2.05,2);
 for(const x of [streetX(-270),streetX(-252)])for(const y of [.65,4.05])window([x,975.12],[x+12,975.12],y,2.05,2);
 // South wing's gallery has only upper windows above the clear open face.
 for(const z of [925,941,957])window(estatePoint(-233.86,z+10),estatePoint(-233.86,z),4.05,2.05,2);
 window(estatePoint(-233.86,844),estatePoint(-233.86,828),.65,2.05,3);
 window(estatePoint(-233.86,844),estatePoint(-233.86,828),4.05,2.05,3);
 for(const z of [876,901])window(estatePoint(-277.85,z+10),estatePoint(-277.85,z),.65,2.05,2);
 // Warm brown double entrance doors remain attached to the main house.
 const doorZ=891;
 face(estatePoint(-277.8,doorZ+6),estatePoint(-277.8,doorZ-6),1.46,2.90,timber);
 for(const z of [doorZ-6,doorZ,doorZ+6])box(estatePoint(-277.65,z),1.46,.12,2.90,.13,pale);
 for(const z of [doorZ-.65,doorZ+.65])box(estatePoint(-277.42,z),1.28,.08,.37,.04,gold);
 panel(estatePoint(-277.62,doorZ-6),estatePoint(-277.62,doorZ+6),2.91,.16,.20,pale);

 const circle=(p,r,count=8)=>Array.from({length:count},(_,i)=>{
  const angle=-Math.PI/8+i*2*Math.PI/count;return [p[0]+r*Math.cos(angle),p[1]+r*Math.sin(angle)];
 });
 function prism(poly,bottom,top,mat){
  shape(poly,[],top,mat);
  for(let i=0;i<poly.length;i++){
   const a=poly[i],b=poly[(i+1)%poly.length];
   quad([at(a,bottom),at(a,top),at(b,top),at(b,bottom)],mat);
  }
 }
 function turret(t){
  const poly=circle(t.p,t.radius),r=t.radius*M,bodyTop=t.id==='grand-turret'?7.35:t.eave;
  prism(poly,t.bottom,bodyTop,t.clock?cream:brickBody);
  if(!t.clock){
   for(let i=0;i<poly.length;i++){
    const a=poly[i],b=poly[(i+1)%poly.length];
    const outside=p=>[t.p[0]+(p[0]-t.p[0])*1.009,t.p[1]+(p[1]-t.p[1])*1.009];
    face(outside(b),outside(a),(bodyTop+t.bottom)/2,bodyTop-t.bottom,brick,{tile:true});
   }
  }
  if(t.id==='grand-turret'){
   prism(poly,7.35,t.eave,cream);
   for(let i=0;i<8;i++){
    const a=poly[i],b=poly[(i+1)%8];
    for(const y of [7.35,8.98])panel(a,b,y,.13,.15,timber);
    beam(a,7.35,a,t.eave,.10,timber,true);
   }
  }
  const cap=circle(t.p,t.radius+1);
  for(let i=0;i<8;i++){
   const a=cap[i],b=cap[(i+1)%8];
   quad([at(b,t.eave+.04),at(a,t.eave+.04),at(t.p,t.peak)],slate);
   if(snowCaps)quad([at(b,t.eave+.065),at(a,t.eave+.065),at(t.p,t.peak+.022)],snowCaps);
  }
  for(let i=0;i<8;i++){
   const a=poly[i],b=poly[(i+1)%8];
   panel(a,b,t.eave-.08,.19,.17,timber);
   if(!t.clock){
    const mid=[(a[0]+b[0])/2,(a[1]+b[1])/2];
    const dx=(mid[0]-t.p[0])*.018,dz=(mid[1]-t.p[1])*.018;
    const cut=(p,q,f)=>[p[0]+(q[0]-p[0])*f+dx,p[1]+(q[1]-p[1])*f+dz];
    window(cut(b,a,.16),cut(a,b,.16),t.id==='grand-turret'?1.05:3.63,t.id==='grand-turret'?5.68:2.53,1);
   }else for(const y of [5.35,7.53,8.90])panel(a,b,y,.16,.17,timber);
  }
 }
 for(const t of estate.turrets)turret(t);
 // A projecting upper bay directly above the closed main entry resembles
 // the photographed entrance without blocking the open courtyard below it.
 const oriel=estate.oriel,orielPoly=circle(oriel.p,oriel.radius);
 prism(orielPoly,oriel.bottom,oriel.top,cream);
 for(let i=0;i<8;i++){
  const a=orielPoly[i],b=orielPoly[(i+1)%8],mid=[(a[0]+b[0])/2,(a[1]+b[1])/2];
  if(mid[0]<streetX(-278))continue;
  const outward=[(mid[0]-oriel.p[0])*.02,(mid[1]-oriel.p[1])*.02];
  const end=(p,q)=>[p[0]*.8+q[0]*.2+outward[0],p[1]*.8+q[1]*.2+outward[1]];
  window(end(b,a),end(a,b),3.74,2.44,1);
  panel(a,b,3.36,.22,.17,timber);
 }

 // Tall chimneys, crossbanded in the same brick as the lower story.
 for(const c of estate.chimneys){
  masonry(c.bounds,c.top,c.top-5.0);
  const [w,n,e,s]=c.bounds;slab([w-.3,n-.3,e+.3,s+.3],c.top+.11,.18,pale);
  for(const x of [w+1.5,e-1.5])cylinder([x,(n+s)/2],c.top+.30,.20,.38,brickBody);
 }

 // The small clock and gate title share one compact procedural atlas.
 const atlas=canvasMap(512,512,(ctx,W,H)=>{
  ctx.fillStyle='#e9dfbe';ctx.fillRect(0,0,W,H);
  ctx.fillStyle='#f4ecd5';ctx.beginPath();ctx.arc(128,128,116,0,Math.PI*2);ctx.fill();
  ctx.strokeStyle='#322e28';ctx.lineWidth=6;ctx.stroke();
  ctx.font='bold 26px Georgia';ctx.textAlign='center';ctx.textBaseline='middle';ctx.fillStyle='#302c26';
  ['XII','I','II','III','IV','V','VI','VII','VIII','IX','X','XI'].forEach((label,i)=>{
   const a=i*Math.PI/6-Math.PI/2;ctx.fillText(label,128+90*Math.cos(a),128+90*Math.sin(a));
  });
  ctx.lineWidth=8;ctx.beginPath();ctx.moveTo(128,128);ctx.lineTo(112,80);ctx.moveTo(128,128);ctx.lineTo(189,109);ctx.stroke();
  ctx.beginPath();ctx.arc(128,128,7,0,Math.PI*2);ctx.fill();
  ctx.fillStyle='#302e28';ctx.fillRect(0,272,512,160);ctx.strokeStyle='#bca46c';ctx.lineWidth=4;ctx.strokeRect(6,278,500,148);
  ctx.fillStyle='#eae1c6';ctx.font='bold 37px Georgia';ctx.fillText('THE JACKSON FAMILY',256,319,484);
  ctx.font='bold 42px Georgia';ctx.fillText('HAYVENHURST',256,378,480);
  ctx.fillStyle='#302e28';ctx.font='bold 38px Georgia';ctx.fillText('WELCOME',256,472);
 });
 atlas.name='Hayvenhurst clock and entrance atlas';
 const atlasMat=material('Hayvenhurst architectural atlas',0xffffff,{map:atlas,roughness:.82});
 const clock=estate.turrets.find(t=>t.clock),clockY=8.15;
 // Two outward clock faces remain visible from the court and street.
 face([clock.p[0]-3.1,clock.p[1]+5.48],[clock.p[0]+3.1,clock.p[1]+5.48],clockY,1.92,atlasMat,{uv:[0,.5,.5,1]});
 face([clock.p[0]+5.48,clock.p[1]+3.1],[clock.p[0]+5.48,clock.p[1]-3.1],clockY,1.92,atlasMat,{uv:[0,.5,.5,1]});
 face(estatePoint(-233.71,949),estatePoint(-233.71,939),3.53,.45,atlasMat,{uv:[0,0,1,.15]});

 // Brown-and-cream barrel canopy on the gallery-side courtyard wing.
 const awning=estate.awning,[aw,an,ae,as]=awning.bounds,segments=8,stripes=18;
 for(let i=0;i<segments;i++){
  const t0=i/segments,t1=(i+1)/segments;
  const x0=aw+(ae-aw)*t0,x1=aw+(ae-aw)*t1;
  const y0=awning.bottom+(awning.top-awning.bottom)*Math.cos(t0*Math.PI/2),y1=awning.bottom+(awning.top-awning.bottom)*Math.cos(t1*Math.PI/2);
  for(let stripe=0;stripe<stripes;stripe++){
   const z0=an+(as-an)*stripe/stripes,z1=an+(as-an)*(stripe+1)/stripes;
   const pts=[at([x0,z0],y0),at([x0,z1],y0),at([x1,z1],y1),at([x1,z0],y1)];
   quad(pts,stripe%2?cream:timber);
   if(snowCaps)quad(pts.map(v=>v.clone().add(new T.Vector3(0,.021,0))),snowCaps);
  }
 }
 panel([ae,an],[ae,as],awning.bottom-.14,.28,.08,timber);

 // Static tiered fountain. A low-sided basin and a few sculptural supports
 // preserve the photographed silhouette without animated water or particles.
 const f=estate.fountain,ring=new T.RingGeometry(f.radius-.35,f.radius,40);
 ring.rotateX(-Math.PI/2);add(ring,pale,at(f.p,f.rimHeight));ring.dispose();
 const side=new T.CylinderGeometry(f.radius,f.radius,f.rimHeight,40,1,true);
 add(side,brickBody,at(f.p,f.rimHeight/2));side.dispose();
 const circleG=new T.CircleGeometry(f.radius-.36,40);circleG.rotateX(-Math.PI/2);
 add(circleG,water,at(f.p,.28));circleG.dispose();
 const profile=[[0,.25],[.68,.25],[.74,.38],[.40,.54],[.28,1.23],[.50,1.34],[1.37,1.44],[1.38,1.59],[.36,1.65],
  [.22,2.32],[.30,2.42],[.90,2.49],[.91,2.64],[.24,2.70],[.14,3.14],[.45,3.22],[.44,3.34],[.10,3.38],[.06,3.65],[0,3.65]];
 const urn=new T.LatheGeometry(profile.map(([r,y])=>new T.Vector2(r,y)),20);add(urn,pale,at(f.p,0));urn.dispose();
 const statue=new T.SphereGeometry(1,8,5);
 for(let i=0;i<3;i++){
  const a=i*2*Math.PI/3,p=[f.p[0]+Math.cos(a)*.68/M,f.p[1]+Math.sin(a)*.68/M];
  add(statue,pale,at(p,.88),undefined,new T.Vector3(.14,.35,.13));
  add(statue,pale,at(p,1.29),undefined,new T.Vector3(.13,.15,.13));
  beam([p[0]-.3,p[1]],.54,[p[0]-.1,p[1]],.81,.08,pale,true);
  beam([p[0]+.3,p[1]],.54,[p[0]+.1,p[1]],.81,.08,pale,true);
 }
 statue.dispose();

 // Open wrought-iron frontage, low boundary walls, and attached gate plaques.
 for(const fence of estate.fences){
  const {a,b,height,iron}=fence,dx=b[0]-a[0],dz=b[1]-a[1],length=Math.hypot(dx,dz);
  if(iron){
   panel(a,b,.16,.32,.22,brickBody);
   for(const y of [.42,1.64,1.83])beam(a,y,b,y,.04,timber,true);
   const count=Math.ceil(length/2.7);
   for(let i=0;i<=count;i++){
    const t=i/count,p=[a[0]+dx*t,a[1]+dz*t];beam(p,.31,p,height,.03,timber,true);
   }
  }else panel(a,b,height/2,height,.24,brickBody);
 }
 for(const p of estate.gatePosts){
  box(p,1.05,.90,2.10,.90,brickBody);box(p,2.14,1.10,.15,1.10,pale);
  cylinder(p,2.29,.16,.20,pale);
 }
 const plaqueX=streetX(-46.5),plaqueZ=857;
 panel([plaqueX,plaqueZ-10],[plaqueX,plaqueZ+10],1.31,1.20,.12,brickBody);
 face([plaqueX+.25,plaqueZ+10],[plaqueX+.25,plaqueZ-10],1.31,1.14,atlasMat,{uv:[0,80/512,1,240/512]});
 // A few low clipped bushes soften the corners but leave the gallery, drive
 // and fountain circuit open. They reuse the existing weather-tinted green.
 const shrub=new T.IcosahedronGeometry(1,0);
 for(const [p,w,h,d] of [
  [estatePoint(-336,839),2.0,1.5,2.3],[estatePoint(-337,891),2.4,1.5,2.0],[estatePoint(-310,988),2.5,1.2,1.8],
  [estatePoint(-253,809),2.3,1.2,1.5],[estatePoint(-222,828),1.5,1.2,2.3],[estatePoint(-219,982),1.6,1.2,1.9],
  [estatePoint(-82,816),2.4,1.5,2.1],[estatePoint(-82,1054),2.5,1.5,2.2],[estatePoint(-333,1065),2.6,1.8,2.6]
 ])add(shrub,green,at(p,h/2),undefined,new T.Vector3(w,h,d));
 shrub.dispose();
 return {id:estate.id,gallery:estate.gallery,discovery:estate.discovery};
}
