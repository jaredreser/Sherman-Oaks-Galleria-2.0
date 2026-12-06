import * as T from './vendor/three.module.min.js';
import {venturaPoint} from './road-grid.mjs';
import {junctionMasts,armPoint,crossingLegs,guidepost} from './ventura-junction-plan.mjs';

export function buildVenturaJunction({material,panel,modernOnly,shape,box,beam,cylinder,add,at,canvasMap,metal,iron,paint}){
 const line=(a,b,width)=>panel(venturaPoint(a),venturaPoint(b),-.091,.012,width,paint);
 for(const {acrossX,axis,from,to,striped} of crossingLegs){
  const p=(u,t)=>acrossX?[t,axis+u]:[axis+u,t];
  for(const u of [-5,5])line(p(u,from),p(u,to),.18);
  if(striped)for(let t=from+3;t<to-1;t+=7.1)line(p(-4.8,t),p(4.8,t),.63);
 }
 for(const [a,b] of [[[434,570],[434,608]],[[568,530],[568,567]],[[464,499],[499,499]],[[503,639],[538,639]]])line(a,b,.42);
 // Left-turn pavement arrows follow each inner approach lane.
 for(const [cx,cz,dx,dz] of [[406,578,1,0],[593,559,-1,0],[491,472,0,1],[511,665,0,-1]]){
  const arrow=(side,forward)=>venturaPoint([cx+forward*dx+side*dz,cz+forward*dz-side*dx]);
  shape([[-.8,-7],[.8,-7],[.8,.4],[4.3,3.7],[4.3,1.1],[9,5],[4.3,8.6],[4.3,6.35],[-.8,1.2]].map(([s,f])=>arrow(s,f)),[],-.082,paint);
 }
 const atlas=canvasMap(1024,512,ctx=>{
  // Four signs share one texture and material. Facing each approach keeps the type legible from a car.
  const label=(text,x,y,font,color='#fff')=>{ctx.font=font;ctx.fillStyle=color;ctx.textAlign='center';ctx.textBaseline='middle';ctx.fillText(text,x,y)};
  for(const [row,street,block] of [[0,'Ventura','15300'],[1,'Sepulveda','4600']]){
   const y=row*128;ctx.fillStyle='#f3f0e5';ctx.fillRect(0,y,512,128);ctx.fillStyle='#225380';ctx.fillRect(5,y+5,502,118);
   label(street,255,y+50,'bold 77px Arial');label(block,394,y+101,'bold 32px Arial');
  }
  ctx.fillStyle='#f7f5e8';ctx.fillRect(512,0,512,256);ctx.fillStyle='#10513c';ctx.fillRect(519,7,498,242);
  label('NORTH',909,47,'bold 41px Arial');
  function path(points,color){ctx.fillStyle=color;ctx.beginPath();points.forEach(([x,y],i)=>i?ctx.lineTo(x,y):ctx.moveTo(x,y));ctx.closePath();ctx.fill()}
  path([[540,126],[581,91],[581,110],[633,110],[633,140],[581,140],[581,161]],'#fff');
  path([[651,93],[671,79],[693,91],[712,82],[731,91],[752,80],[777,94],[771,117],[778,163],[753,179],[715,193],[675,179],[653,164],[658,116]],'#f6f1df');
  label('101',714,136,'bold 51px Georgia','#16282f');
  path([[829,87],[979,87],[974,149],[949,175],[906,197],[864,178],[837,149]],'#f8f4e8');
  path([[835,94],[973,94],[966,123],[842,123]],'#a93636');label('INTERSTATE',904,108,'bold 17px Arial');
  path([[842,126],[966,126],[963,146],[946,168],[906,189],[867,171],[848,148]],'#205083');label('405',905,149,'bold 42px Arial');
  ctx.fillStyle='#192323';ctx.fillRect(0,256,256,256);
  // A palm and five fingers remain recognizable at the small pedestrian head size.
  ctx.fillStyle='#ff9a51';ctx.fillRect(95,370,74,58);
  for(const [x,y,h] of [[81,359,40],[96,326,60],[115,312,72],[134,317,69],[153,331,56]])ctx.fillRect(x,y,14,h);
  ctx.fillStyle='#202727';ctx.fillRect(256,256,256,256);
  ctx.fillStyle='#e9f0d8';ctx.beginPath();ctx.arc(390,319,14,0,Math.PI*2);ctx.fill();
  ctx.lineCap='round';ctx.strokeStyle='#e9f0d8';ctx.lineWidth=13;
  for(const pts of [[[385,348],[374,378],[393,397],[406,432]],[[376,376],[364,408],[345,432]],[[382,350],[405,372],[427,374]],[[379,350],[362,362],[350,386]]]){
   ctx.beginPath();pts.forEach(([x,y],i)=>i?ctx.lineTo(x,y):ctx.moveTo(x,y));ctx.stroke();
  }
  label('BUS',640,320,'bold 104px Arial','#dddccf');
  label('ONLY',640,448,'bold 88px Arial','#dddccf');
  ctx.fillStyle='#eeeee6';ctx.fillRect(775,263,242,242);
  ctx.strokeStyle='#303b3b';ctx.lineWidth=6;ctx.strokeRect(784,272,224,224);
  label('DO NOT',896,320,'bold 43px Arial','#283536');
  label('BLOCK',896,376,'bold 49px Arial','#283536');
  label('INTERSECTION',896,437,'bold 25px Arial','#283536');
 });
 const glyphs=new T.MeshBasicMaterial({map:atlas,side:T.FrontSide,transparent:true,alphaTest:.12,toneMapped:false});
 function glyph(p,y,w,h,area,yaw,flat=false){
  const geo=new T.PlaneGeometry(w,h),uv=geo.attributes.uv,[x,z,tw,th]=area;
  for(let i=0;i<uv.count;i++)uv.setXY(i,(x+1+uv.getX(i)*(tw-2))/1024,1-(z+1+(1-uv.getY(i))*(th-2))/512);
  if(flat)geo.rotateX(-Math.PI/2);
  add(geo,glyphs,at(p,y),new T.Quaternion().setFromAxisAngle(new T.Vector3(0,1,0),yaw));geo.dispose();
 }
 const rubber=material('traffic signal black enamel',0x1f2624);
 const litRed=material('illuminated red round lens',0xf34230,{emissive:0xa1160b});
 const litGreen=material('illuminated green round lens',0x65ddae,{emissive:0x1a966c});
 const unlit=[0x502622,0x4c3c24,0x21493c].map((c,i)=>material('signal lens '+i,c));
 const disc=new T.CircleGeometry(1,14);
 const arrowShape=new T.Shape();
 [[.88,-.24],[-.12,-.24],[-.12,-.72],[-.94,0],[-.12,.72],[-.12,.24],[.88,.24]].forEach(([x,y],i)=>i?arrowShape.lineTo(x,y):arrowShape.moveTo(x,y));
 arrowShape.closePath();const arrowLens=new T.ShapeGeometry(arrowShape);
 const shift=(p,f,t)=>[p[0]+t*f[0],p[1]+t*f[1]];
 for(const m of junctionMasts){
  const {point:p,face:f,street,go}=m,yaw=Math.atan2(f[0],f[1]);
  cylinder(p,.17,.24,.34,metal);beam(p,.28,p,6.45,.14,metal);
  const knots=[[0,4.48],[4,5.29],[11,5.85],[22,6.14],[42,6.22],[69,6.12]];
  for(let j=1;j<knots.length;j++){
   const [a,ya]=knots[j-1],[b,yb]=knots[j];beam(armPoint(m,a),ya,armPoint(m,b),yb,.117-.011*j,metal);
  }
  for(const t of [51,68]){
   const q=armPoint(m,t);beam(q,6.14,q,5.83,.052,metal);
   box(q,5.31,.47,1.34,.34,rubber,yaw);
   for(let i=0;i<3;i++){
    const y=5.7-i*.39,lens=go&&i===2?litGreen:!go&&i===0?litRed:unlit[i];
    box(shift(q,f,.76),y+.16,.37,.055,.24,rubber,yaw);
    add(t===51?arrowLens:disc,lens,at(shift(q,f,.58),y),new T.Quaternion().setFromAxisAngle(new T.Vector3(0,1,0),yaw),new T.Vector3(.146,.146,1));
   }
  }
  const blue=armPoint(m,12.75);box(blue,4.28,3.65,.76,.09,iron,yaw);
  glyph(shift(blue,f,.17),4.28,3.62,.73,[0,street==='Ventura'?0:128,512,128],yaw);
  glyph(shift(blue,f,-.17),4.28,3.62,.73,[0,street==='Ventura'?0:128,512,128],yaw+Math.PI);
  const ped=shift(p,f,.78);box(ped,2.72,.42,.47,.21,iron,yaw);
  glyph(shift(ped,f,.37),2.72,.40,.44,[go?256:0,256,256,256],yaw);
  box(shift(p,f,.43),1.06,.19,.31,.085,rubber,yaw);
  add(disc,metal,at(shift(p,f,.61),1.04),new T.Quaternion().setFromAxisAngle(new T.Vector3(0,1,0),yaw),new T.Vector3(.038,.038,1));
  glyph(shift(p,f,.51),3.62,.64,.72,[768,256,256,256],yaw);
 }
 arrowLens.dispose();disc.dispose();
 beam(guidepost,0,guidepost,4.72,.09,metal);box(guidepost,3.96,3.32,1.57,.095,iron);
 glyph(shift(guidepost,[0,1],.18),3.96,3.29,1.54,[512,0,512,256],0);
 modernOnly(()=>{
  glyph(venturaPoint([530,692]),-.075,2.68,3.45,[512,256,256,128],Math.PI,true);
  glyph(venturaPoint([530,708]),-.075,2.68,3.45,[512,384,256,128],Math.PI,true);
 });
 // Small flush roadway fittings give the broad crossing the texture visible
 // in the reference photographs without taking room from its sidewalks.
 const cover=material('roadway cast iron access cover',0x42494a,{metalness:.24,roughness:.78});
 const rim=material('roadway iron rim',0x777e7b,{metalness:.34,roughness:.64});
 const lid=new T.CircleGeometry(.34,32);lid.rotateX(-Math.PI/2);
 const ring=new T.RingGeometry(.34,.375,32);ring.rotateX(-Math.PI/2);
 for(const p of [[520,604],[481,537]]){
  const q=venturaPoint(p);add(lid,cover,at(q,-.082));add(ring,rim,at(q,-.081));
  for(const offset of [-.65,-.32,0,.32,.65]){
   const half=Math.sqrt(1.02**2-offset**2);
   panel(venturaPoint([p[0]-half,p[1]+offset]),venturaPoint([p[0]+half,p[1]+offset]),-.079,.004,.012,rim);
  }
 }
 lid.dispose();ring.dispose();
}
