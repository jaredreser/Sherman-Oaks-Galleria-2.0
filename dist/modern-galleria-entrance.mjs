// The street elevations of the open-air Galleria. Source positions use the
// same leasing-plan coordinates as the walkable storefronts and stairheads.
import * as T from './vendor/three.module.min.js';
import {modernSourcePoint as P, MODERN_SCALE,modernEntranceCanopy,
 modernEntranceCanopyPoint,modernEntranceCanopyLevel,modernPavilionRoof,modernEntranceFacades,modernEntranceMonogram} from './modern-galleria-plan.mjs';

export function buildModernEntrance({at,beam,panel,quad,slab,mat,mix,makeCanvas,roofGlass,roofFinish,stone,silver,buildings}){
 const wall=mat('2000s pavilion charcoal aluminum',0x43515a,{metalness:.42,roughness:.4});
 // A single low-contrast streetscape reflection spans the bays. Its horizon
 // stays level across floor divisions; individual panes pick up different
 // swaths of sky as the front turns. It never covers the record-shop door.
 const cv=makeCanvas();cv.width=640;cv.height=192;
 const ctx=cv.getContext('2d');
 for(let y=0;y<cv.height;y++){
  const f=y/(cv.height-1),mixColor=(hi,lo)=>Math.round(hi+(lo-hi)*f);
  ctx.fillStyle='rgb('+[mixColor(79,137),mixColor(122,153),mixColor(143,156)].join(',')+')';
  ctx.fillRect(0,y,cv.width,1);
 }
 function shape(points,color){
  ctx.fillStyle=color;ctx.beginPath();ctx.moveTo(...points[0]);
  for(const point of points.slice(1))ctx.lineTo(...point);
  ctx.closePath();ctx.fill();
 }
 for(const [x,w,h] of [[32,152,78],[324,117,52],[494,103,37]]){
  const y=170-h;
  shape([[x,y+8],[x+w*.27,y],[x+w,y+6],[x+w,192],[x,192]],'#687e86');
  for(let row=1;row*9<h;row++){
   const a=y+row*9;
   shape([[x,a+8],[x+w*.27,a],[x+w,a+6],[x+w,a+9],[x+w*.27,a+3],[x,a+11]],'#81969a');
  }
 }
 for(let i=0;i<17;i++){
  const x=12+((i*151)%616),height=34+(i*13)%35,y=177-height,width=10+i%5;
  const color=i%3?'#48676d':'#537378';
  shape([[x-1,183],[x+1,y],[x+2,y],[x+2,183]],color);
  for(let k=0;k<8;k++){
   const angle=k*Math.PI/4,dx=Math.cos(angle)*width,dy=Math.sin(angle)*width*.52;
   shape([[x,y],[x+dx*.48,y+dy-3],[x+dx,y+dy+3],[x+dx*.48,y+dy+.3]],color);
  }
 }
 const reflections=new T.CanvasTexture(cv);reflections.wrapS=T.RepeatWrapping;reflections.colorSpace=T.SRGBColorSpace;reflections.anisotropy=4;
 const teal=[0xc4d9d8,0xd2ddda,0xcbd6d9,0xb6cacd].map((color,i)=>
  mat('2000s pavilion glazed panel '+i,color,{map:reflections,roughness:.25,metalness:.13,side:T.DoubleSide}));
 const sill=mat('2000s limestone panel joint',0xb5a891);
 const letters=mat('2000s cast mall monogram',0x998970,{metalness:.22});
 const move=(p,n,m)=>[p[0]+n[0]*m/MODERN_SCALE,p[1]+n[1]*m/MODERN_SCALE];
 function outward(a,b,center){
  const dx=b[0]-a[0],dz=b[1]-a[1],len=Math.hypot(dx,dz);
  const direction=(a[0]-center[0])*(-dz)+(a[1]-center[1])*dx>0?1:-1;
  return [-dz/len*direction,dx/len*direction];
 }

 function glazed(a,b,n,low,high,offset,uStart,material){
  const l=move(a,n,offset),r=move(b,n,offset),len=Math.hypot(r[0]-l[0],r[1]-l[1])*MODERN_SCALE;
  const u0=uStart/42,u1=(uStart+len)/42,v0=(low-1.2)/15,v1=(high-1.2)/15;
  quad([at(l,low),at(r,low),at(r,high),at(l,high)],material,[u0,v0,u1,v0,u1,v1,u0,v1]);
 }
 // Dark metal blades project through three storeys of glass. Follow each
 // surveyed bend around the tip, leaving the walk-in shop door at ground level.
 const tower=buildings.find(b=>b.id==='tower-records'),center=P([320,936]);
 const signCenter=P([183.42,936.60]);
 let wrapDistance=0;
 for(let edge=9;edge<=19;edge++){
  const a=tower.poly[edge],b=tower.poly[edge+1],n=outward(a,b,center);
  const length=Math.hypot(b[0]-a[0],b[1]-a[1])*MODERN_SCALE;
  const bays=Math.max(1,Math.round(length/3.6)),top=tower.height;
  for(let i=0;i<bays;i++){
   const l=mix(a,b,i/bays),r=mix(a,b,(i+1)/bays),c=mix(l,r,.5);
   // Keep the jambs, inset transoms, and mounted sign legible through the turn.
   for(const [j,[low,high]] of [[4.5,5.65],[5.87,9.72],[10.02,14.30],[14.54,top]].entries()){
    glazed(l,r,n,low,high,.21,wrapDistance+length*i/bays,teal[(i+edge+j)%teal.length]);
    panel(move(l,n,.22),move(r,n,.22),low,.10,.11,silver);
   }
   const blade=move(l,n,.22),nearSign=Math.hypot(l[0]-signCenter[0],l[1]-signCenter[1])*MODERN_SCALE<2.9;
   const sections=nearSign?[[4.35,7.14],[8.63,top]]:[[4.35,top]];
   for(const [lo,hi] of sections)
    panel(move(blade,n,-.14),move(blade,n,.33),(lo+hi)/2,hi-lo,.22,wall);
   if(length/bays>2.2){
    beam(move(c,n,.22),4.5,move(c,n,.22),top,.055,silver,true);
   }
  }
  // Charcoal spandrels and recessed silver seams replace the generic cream
  // bands on the curved pavilion shown in the reference photographs.
  for(const [y,h] of [[5.76,.22],[9.87,.30],[14.42,.24],[top+.31,.64]]){
   const l=move(a,n,.29),r=move(b,n,.29);
   panel(l,r,y,h,.15,wall);
   panel(move(l,n,.025),move(r,n,.025),y+h/2-.035,.045,.03,silver);
  }
  wrapDistance+=length;
 }
 const outerRoof=modernPavilionRoof.outer;
 slab(modernPavilionRoof.poly,[],modernPavilionRoof.height,.26,wall);
 for(let i=1;i<outerRoof.length;i++){
  panel(outerRoof[i-1],outerRoof[i],tower.height+.60,.085,.075,roofFinish);
  panel(outerRoof[i-1],outerRoof[i],tower.height+.37,.055,.045,silver);
 }

 // On the opposite wing, broad limestone panels crown tall shopfront bays.
 // The mall name stays on its original Ventura-facing wall.
 const cheese=buildings.find(b=>b.id==='cheesecake');
 let frontageDistance=11;
 for(const {edge,a,b,n,span,bays} of modernEntranceFacades){
  const l=move(a,n,.13),r=move(b,n,.13),top=cheese.height+.59,base=14.02;
  panel(l,r,(top+base)/2,top-base,.19,stone);
  panel(move(a,n,.24),move(b,n,.24),14.19,.038,.02,sill);
  const count=bays.length;
  for(let i=0;i<=count;i++){
   const p=mix(l,r,i/count),q=move(p,n,.11);
   beam(q,base,q,top,.026,sill,true);
  }
  for(let bay=0;bay<count;bay++){
   const {left,right,blade,eyebrow:brow,eyebrowLeft,eyebrowRight}=bays[bay];
   for(const [low,high] of [[1.82,4.14],[6.16,9.51],[10.63,13.72]]){
    glazed(left,right,n,low,high,.14,frontageDistance+bay*span/count,teal[(edge+bay)%4]);
    panel(move(left,n,.16),move(right,n,.16),low+(high-low)*.42,.052,.09,silver);
   }
   // Deep aluminum blades frame two floors of glass. Each bay has its own
   // projecting visor, leaving the narrow shadow gaps visible from Ventura.
   panel(...blade,10.02,7.84,.26,wall);
   slab(brow,[],13.94,.18,wall);
   panel(brow[2],brow[3],13.94,.055,.05,silver);
   for(const q of [eyebrowLeft,eyebrowRight])beam(move(q,n,.14),13.22,move(q,n,.91),13.83,.055,wall,true);
  }
  for(const [y,h] of [[5.74,.27],[10.02,.38]])panel(move(a,n,.22),move(b,n,.22),y,h,.14,wall);
  frontageDistance+=span;
 }
 // The tall, open-loop lower-case g cast on the return wall of the parapet.
 // Coordinates below are the pen path in a rectangular lettering field.
 const {origin:glyphOrigin,normal:n,offset:glyphOffset,base:glyphBase,strokes}=modernEntranceMonogram;
 const glyph=(x,y)=>({p:move([glyphOrigin[0],glyphOrigin[1]+x/MODERN_SCALE],n,glyphOffset),y:glyphBase+y});
 for(const controls of strokes){
  let last=glyph(...controls[0]);
  for(let j=1;j<=9;j++){
   const t=j/9,k=1-t;
   const xy=[0,1].map(d=>k*k*k*controls[0][d]+3*k*k*t*controls[1][d]+3*k*t*t*controls[2][d]+t*t*t*controls[3][d]);
   const q=glyph(...xy);beam(last.p,last.y,q.p,q.y,.042,letters);last=q;
  }
 }

 // The short, low entrance canopy frames a view down the taller promenade.
 // Its ends cantilever from the two retail wings, keeping the plaza open.
 const roof=modernEntranceCanopyPoint,height=modernEntranceCanopyLevel,bays=modernEntranceCanopy.bayCount;
 for(let i=0;i<bays;i++){
  const a=i/bays,b=(i+1)/bays;
  quad([at(roof(a,0),height(a,0)),at(roof(a,1),height(a,1)),
   at(roof(b,1),height(b,1)),at(roof(b,0),height(b,0))],roofGlass);
 }
 for(let i=0;i<=bays;i++){
  const u=i/bays;
  beam(roof(u,0),height(u,0),roof(u,1),height(u,1),i===0?.23:.13,wall,true);
  if(i%2===0)beam(roof(u,0),height(u,0)-.42,roof(u,1),height(u,1)-.42,.065,silver,true);
 }
 for(let j=0;j<=8;j++){
  const v=j/8;
  beam(roof(0,v),height(0,v),roof(1,v),height(1,v),.085,silver,true);
 }
 for(const v of [0,1]){
  // Slender triangular struts at each end support the projecting front truss.
  beam(roof(.10,v),height(.10,v)-1.9,roof(0,v),height(0,v),.10,wall,true);
 }
}
