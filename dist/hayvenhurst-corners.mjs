import * as T from './vendor/three.module.min.js';
import {cornersPoint,hayvenhurstCorners} from './hayvenhurst-corners-plan.mjs';

function seeded(seed){
 return ()=>((seed=(Math.imul(1664525,seed)+1013904223)>>>0)/4294967296);
}
function granite(g,w,h){
 const random=seeded(16501);
 g.fillStyle='#e2dad0';g.fillRect(0,0,w,h);
 for(let i=0;i<4900;i++){
  const light=random()>.46,alpha=.05+random()*.18;
  g.fillStyle=light?'rgba(255,249,233,'+alpha+')':'rgba(87,71,67,'+alpha+')';
  g.fillRect(random()*w,random()*h,1+random()*1.6,1+random()*1.25);
 }
 // Narrow, deliberately straight joints in the polished stone veneer.
 for(let i=0;i<4;i++){
  g.fillStyle='rgba(94,89,82,.40)';g.fillRect(w*i/4,0,1,h);
  g.fillStyle='rgba(252,243,225,.54)';g.fillRect(1+w*i/4,0,1,h);
 }
 g.fillStyle='rgba(91,78,70,.38)';g.fillRect(0,h-1,w,1);
}
function reflectedBoulevard(g,w,h){
 const random=seeded(16500),sky=g.createLinearGradient(0,0,0,h);
 for(const [at,color] of [[0,'#a5c5cc'],[.28,'#8cb8be'],[.55,'#719ca4'],[.71,'#849e9e'],[.83,'#597577'],[1,'#394d52']])sky.addColorStop(at,color);
 g.fillStyle=sky;g.fillRect(0,0,w,h);
 // A reflected roofline, roadside tree crowns and palms occupy the lower
 // windows. The upper bands pick up open sky. The four wings sample
 // different parts of this continuous reflection as the facade changes angle.
 g.fillStyle='#677f85';
 for(let i=0;i<13;i++){
  const x=i*w/12-8,y=h*(.7+random()*.15),height=h-y,width=20+random()*48;
  g.fillRect(x,y,width,height);g.fillStyle='#82979a';g.fillRect(x,y+2,width,3);
  g.fillStyle='#617980';
  for(let r=0;r<2;r++)g.fillRect(x+2,y+9+r*10,width-4,4);
  g.fillStyle='#677f85';
 }
 for(let i=0;i<36;i++){
  const x=random()*w,y=h*(.76+random()*.15),r=8+random()*15;
  g.fillStyle=i%2?'#516c64':'#566e68';g.beginPath();g.arc(x,y,r,0,2*Math.PI);g.fill();
  g.fillRect(x-1.4,y,2.8,h-y);
 }
 g.strokeStyle='#4e6865';g.lineWidth=2.3;
 for(const [x,y] of [[92,.63],[207,.54],[222,.62],[399,.57],[462,.68]]){
  const yy=h*y;g.beginPath();g.moveTo(x+2,h);g.lineTo(x,yy);g.stroke();
  for(let i=0;i<10;i++){
   const a=i*.63,dx=13*Math.cos(a),dy=7*Math.sin(a);
   g.beginPath();g.moveTo(x,yy);g.quadraticCurveTo(x+dx*.65,yy+dy-4,x+dx,yy+dy+2);g.stroke();
  }
 }
 for(let i=0;i<32;i++){
  const pane=w/32;
  g.fillStyle='rgba(242,246,225,'+(.018+random()*.085)+')';g.fillRect(i*pane+1.2,0,pane-1.8,h);
  g.fillStyle='rgba(37,56,60,.77)';g.fillRect(i*pane,0,1,h);
 }
}
function textArt(g,w,h,lines,color,family){
 g.fillStyle=color;g.textBaseline='middle';g.textAlign='center';
 for(const [text,position,size] of lines){
  g.font=size*h+'px '+family;g.fillText(text,w/2,h*position,w*.94);
 }
}
const mix=(a,b,t)=>[a[0]+(b[0]-a[0])*t,a[1]+(b[1]-a[1])*t];
const rect=(w,n,e,s)=>[[w,n],[e,n],[e,s],[w,s]];
const loop=(p,draw)=>p.forEach((a,i)=>draw(a,p[(i+1)%p.length],i));
export function buildHayvenhurstCorners({material,box,panel,beam,cylinder,shape,add,at,canvasMap}){
 const {buildings:[executive,professional],columns,monument,palms,gardens,beds}=hayvenhurstCorners;
 const point=p=>cornersPoint(...p),pos=(p,y)=>at(point(p),y);
 const mat=(name,color,options={})=>material('Hayvenhurst corners '+name,color,options);
 const stoneMap=canvasMap(512,128,granite),reflection=canvasMap(512,256,reflectedBoulevard);
 stoneMap.wrapS=stoneMap.wrapT=reflection.wrapS=T.RepeatWrapping;
 const graniteOptions={map:stoneMap,roughness:.62,metalness:.06,side:T.DoubleSide};
 const warm=mat('Spanish pink granite',0xe4e0d1,graniteOptions),gray=mat('sandstone grey granite',0xcfc3b6,graniteOptions);
 const foldStone=mat('shaded granite returns',0xb6beb7,graniteOptions);
 const glassOpts={map:reflection,roughness:.23,metalness:.12,side:T.DoubleSide};
 const mirrored=mat('silver teal glazing',0xc6dee4,glassOpts),foldGlass=mat('oblique reflected glass',0x668891,glassOpts);
 const darkBlue=mat('blue ribbon windows',0x86a4cb,glassOpts),doorGlass=mat('shaded lobby glass',0x4c6666,{roughness:.36,metalness:.22});
 const brass=mat('bronze door frames',0x5b584e,{roughness:.48,metalness:.34});
 const seam=mat('polished dark reveals',0x6e7168),cap=mat('light parapet coping',0xddd3bb,{side:T.DoubleSide}),roof=mat('office roof membrane',0x999990);
 const finShade=mat('west directory fin',0xb9a992,{side:T.DoubleSide,roughness:.72});
 const sandstone=mat('honed buff directory stone',0xe0d2b7,{side:T.DoubleSide,roughness:.72}),bronze=mat('bronze strip',0x796c58);
 const bark=mat('palm bark',0x87755c),leaves=mat('dark green fronds',0x486440,{side:T.DoubleSide});
 const tips=mat('silver green fronds',0x708555,{side:T.DoubleSide}),leavesLow=mat('olive foliage',0x5e7250);
 const paving=mat('jointed concrete',0xd0c5ad),joint=mat('paving score lines',0xad9e87);
 const mulch=mat('planter soil',0x72634e),planted=mat('planting beds',0x758266);
 const up=new T.Vector3(0,1,0);
 const surface=(polygon,y,m)=>shape(polygon.map(point),[],y,m);
 const segment=(a,b,y,h,d,m)=>panel(point(a),point(b),y,h,d,m);
 const stem=(a,y,b,h,r,m)=>beam(point(a),y,point(b),h,r,m);
 const block=(p,y,w,h,d,m,angle=0)=>box(point(p),y,w,h,d,m,angle);
 const disc=(p,y,r,h,m)=>cylinder(point(p),y,r,h,m,true);
 // A textured face has a local horizontal axis pointing from a to b and an
 // outward normal to its left in plan. Both outlines are wound accordingly.
 function face(a,b,y0,y1,m,uv=[0,1,0,1],out=0){
  const start=pos(a,(y0+y1)/2),end=pos(b,(y0+y1)/2),dx=end.x-start.x,dz=end.z-start.z,len=Math.hypot(dx,dz);
  const geom=new T.PlaneGeometry(len,y1-y0),coords=geom.attributes.uv;
  for(let i=0;i<coords.count;i++)coords.setXY(i,uv[0]+coords.getX(i)*(uv[1]-uv[0]),uv[2]+coords.getY(i)*(uv[3]-uv[2]));
  const center=start.add(end).multiplyScalar(.5);center.x-=out*dz/len;center.z+=out*dx/len;
  add(geom,m,center,new T.Quaternion().setFromAxisAngle(up,-Math.atan2(dz,dx)));geom.dispose();
 }
 function triangleGeometry(vertices,m){
  const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(vertices.flatMap(v=>v.toArray()),3));
  g.computeVertexNormals();add(g,m);g.dispose();
 }
 const art=(name,w,h,lines,color,font='Arial, sans-serif')=>{
  const map=canvasMap(w,h,(g,width,height)=>textArt(g,width,height,lines,color,font));
  return mat(name,0xffffff,{map,transparent:true,alphaTest:.3,depthWrite:false,side:T.FrontSide,roughness:.68});
 };
 // Front public paths are separate paving polygons on either side of Ventura.
 surface(rect(-67.2,-78.6,-8.45,-12.43),.001,paving);
 surface(rect(-52.4,12.43,-8.45,51.1),.001,paving);
 for(const [v0,v1] of [[-78.6,-12.43],[12.43,51.10]]){
  for(let v=v0+2.8;v<v1;v+=3.9)segment([-8.46,v],[-12.0,v],.007,.008,.024,joint);
 }
 for(let u=-65;u<-9;u+=4){
  segment([u,-12.46],[u,-17],.007,.007,.024,joint);
  if(u> -52)segment([u,12.46],[u,16.0],.007,.007,.024,joint);
 }
 // The lobby of the smaller office is inset, creating the actual covered walk.
 surface(professional.footprint,3.63,cap);
 loop(professional.ground,(a,b)=>{
  const width=pos(a,0).distanceTo(pos(b,0));
  face(a,b,.05,3.63,doorGlass);
  for(let i=1;i<Math.ceil(width/1.85);i++){
   const p=mix(a,b,i/Math.ceil(width/1.85));stem(p,.06,p,3.63,.08,brass);
  }
  segment(a,b,2.57,.085,.13,brass);
 });
 for(const p of columns){
  block(p,1.82,.83,3.64,.84,gray);block(p,.22,.94,.44,.95,cap);block(p,3.51,1.0,.24,1.04,cap);
 }
 function ribbons(building,stone,glass,base,story){
  const isPlaza=building===executive;
  loop(building.footprint,(a,b,k)=>{
   const w=pos(a,0).distanceTo(pos(b,0)),normalPhase=(a[0]+a[1])*.027;
   const paneWidth=w/(Math.max(1,Math.round(w/1.72))*1.72),stoneWidth=Math.max(1,Math.round(w/1.64))/4;
   const recessed=isPlaza&&(k===3||k===7||k===11||k===15);
   const stoneBand=(y0,y1)=>face(a,b,y0,y1,recessed?foldStone:stone,[0,stoneWidth,0,(y1-y0)/1.38]);
   const windows=(y0,y1,level)=>{
    const color=recessed?foldGlass:glass;
    face(a,b,y0,y1,color,[normalPhase,normalPhase+w/(32*paneWidth*1.72),.04+.91*y0/building.roof,.04+.91*y1/building.roof]);
    segment(a,b,y0+.018,.055,.055,seam);
    if(level===0&&isPlaza&&k===0){
     const lo=mix(a,b,.70),hi=mix(a,b,.84),mid=mix(lo,hi,.5);
     face(lo,hi,.02,2.78,doorGlass,[0,1,0,1],.035);
     for(const t of [.03,.26,.50,.74,.97]){
      const p=mix(lo,hi,t);stem(p,.09,p,2.78,.1,brass);
     }
     segment(lo,hi,2.15,.085,.13,brass);
     block(mid,2.96,w*.146,.28,1.2,cap,-Math.atan2(pos(b,0).z-pos(a,0).z,pos(b,0).x-pos(a,0).x));
    }
   };
   let y=base;
   const count=building.floors-(isPlaza?0:1);
   for(let level=0;level<count;level++){
    const lower=y+(isPlaza&&level===0?.31:1.00),upper=lower+(isPlaza&&level===0?2.05:1.61);
    stoneBand(y,lower);windows(lower,upper,level);
    const end=level===count-1?building.roof:y+story;
    stoneBand(upper,end);y=end;
   }
   segment(a,b,building.roof-.065,.085,.09,cap);
  });
  surface(building.footprint,building.roof,roof);
 }
 ribbons(executive,warm,mirrored,.035,3.46);
 ribbons(professional,gray,darkBlue,3.63,3.81);
 // Pale stone columns, a short transom and frosted nameplate on the south portico.
 const entryLabel=art('portico address',384,96,[['16500',.51,.78]],'#e6dfcf','Georgia, serif');
 face([-20.15,19.08],[-25.5,19.08],2.74,3.27,entryLabel,[0,1,0,1],.05);
 const bankLabel=art('professional building letters',768,128,[['ENCINO PROFESSIONAL',.28,.34],['B U I L D I N G',.71,.34]],'#f8f3e6');
 const facade=professional.footprint,a=facade[4],b=facade[5];
 face(mix(a,b,.03),mix(a,b,.97),14.27,15.29,bankLabel,[0,1,0,1],.016);
 // Split directory at the edge of the north forecourt. The two upright fins
 // meet in a valley, leaving two separate peaked silhouettes against the glass.
 surface(monument.plinth,.265,sandstone);
 loop(monument.plinth,(a,b)=>segment(a,b,.135,.26,.09,sandstone));
 const directoryText=art('plaza directory inscription',320,960,[
  ['ENCINO',.13,.078],['EXECUTIVE',.20,.062],['PLAZA',.27,.074],
  ['16501',.53,.105],['VENTURA',.73,.06],['BOULEVARD',.79,.052]
 ],'#403f37','Georgia, serif');
 for(const f of monument.fins){
  const {a,b,y0,y1}=f,dx=b[0]-a[0],dv=b[1]-a[1],len=Math.hypot(dx,dv),nx=-dv/len,nz=dx/len;
  const move=(p,q)=>[p[0]+q*nx,p[1]+q*nz],A=move(a,-.18),B=move(b,-.18),C=move(b,.18),D=move(a,.18);
  const triangles=[];
  for(const [p,q,yp,yq] of [[D,C,y0,y1],[C,B,y1,y1],[B,A,y1,y0],[A,D,y0,y0]]){
   triangles.push(pos(p,.26),pos(q,.26),pos(q,yq),pos(p,.26),pos(q,yq),pos(p,yp));
  }
  triangles.push(pos(A,y0),pos(B,y1),pos(C,y1),pos(A,y0),pos(C,y1),pos(D,y0));
  triangleGeometry(triangles,f===monument.fins[0]?sandstone:finShade);
  face(D,C,1.3,8.8,directoryText,[0,1,0,1],.022);
  for(const h of [.55,3.5,5.45,8.9])segment(D,C,h,.038,.047,bronze);
 }
 const crown=new T.IcosahedronGeometry(1,1),q=new T.Quaternion(),rng=seeded(1986);
 const puff=(p,y,x,h,z,m)=>add(crown,m,pos(p,y),q,new T.Vector3(x,h,z));
 function planting(p,r){
  disc(p,.055,r+.10,.105,cap);disc(p,.104,r,.032,mulch);
 }
 for(const tree of gardens){
  const p=[tree.u,tree.v];planting(p,.87);
  stem(p,.1,p,tree.h*.66,.18,bark);
  for(let i=0;i<6;i++){
   const a=i*2.4,x=Math.cos(a)*tree.r*.42,z=Math.sin(a)*tree.r*.42;
   const end=[p[0]+x,p[1]+z],h=tree.h*(.70+rng()*.09);
   if(i<4)stem(p,tree.h*.39,end,h,.09,bark);
   puff(end,h,tree.r*.69,tree.h*.23,tree.r*.65,leavesLow);
  }
 }
 crown.dispose();
 for(const palm of palms){
  const {u,v,h,r,lean}=palm,p=[u,v],head=[u+lean,v+.12];
  planting(p,.77);stem(p,.1,head,h,.28,bark);
  const crownStart=pos(head,h),blades=[[],[]];
  for(let i=0;i<13;i++){
   const angle=i*2.399,dirX=Math.cos(angle),dirZ=Math.sin(angle),length=r*(.76+.24*rng());
   const blade=(t,side,dy)=>pos([head[0]+length*t*dirX-side*dirZ,head[1]+length*t*dirZ+side*dirX],h+dy);
   const mid=blade(.50,0,.30),left=blade(.53,.14,.21),right=blade(.53,-.14,.18),end=blade(1,0,-.72);
   blades[i%2].push(crownStart,left,mid,crownStart,mid,right,mid,left,end,mid,end,right);
   // The long, separate leaflets droop from the midrib of these queen palms.
   for(let k=2;k<=7;k++){
    const t=k/9,y=.95*Math.sin(t*Math.PI)-1.04*t,root=blade(t,0,y*.83);
    for(const s of [-1,1]){
     const side=s*(.065+.32*Math.sin(t*Math.PI));
     blades[i%2].push(root,blade(t+.16,side,y-.28),blade(t+.08,.024*s,y-.04));
    }
   }
  }
  triangleGeometry(blades[0],leaves);triangleGeometry(blades[1],tips);
 }
 // Low planting at the foot of the faceted wall keeps the monument and lobby visible.
 for(const [west,east,v] of beds){
  const a=[west,v],b=[east,v];
  segment(a,b,.24,.36,.91,cap);segment(a,b,.45,.14,.76,planted);
 }
}
