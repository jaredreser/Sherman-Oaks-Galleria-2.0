import * as T from './vendor/three.module.min.js';
import {SCALE} from './plan.mjs';
import {castlePropSpecs} from './castle-park-prop-specs.mjs';

// Static interpretations of photographed Sherman Oaks props, not the Riverside
// attraction. References: the 1981 John Margolies photographs, the 2019 park
// director's photo tour in Alive!, and A Couple of Putts' 2020 course review.
// All six models share this small palette and primitive pool. The caller's add
// copies their geometry into ordinary material batches, with no update loop.
export function buildCastleParkProps({material,add,at},placements=[]){
 const mat={
  ivory:material('Castle Park prop ivory',0xf0dfb9,{roughness:.86}),
  blue:material('Castle Park prop blue',0x3985ad,{roughness:.8}),
  red:material('Castle Park prop red',0xb84f39,{roughness:.84}),
  wood:material('Castle Park prop timber',0x83614a,{roughness:.96}),
  dark:material('Castle Park prop recesses',0x303c3a,{roughness:.92}),
  green:material('Castle Park dragon green',0x61a43c,{roughness:.8}),
  yellow:material('Castle Park prop gold',0xe8b543,{roughness:.75}),
  pink:material('Castle Park candy rose',0xd98b8d,{roughness:.8}),
  stone:material('Castle Park prop stone',0x8b8d7d,{roughness:1}),
  aqua:material('Castle Park prop aqua',0x68ada0,{roughness:.76})
 };
 const geos={
  box:new T.BoxGeometry(1,1,1),
  cylinder:new T.CylinderGeometry(1,1,1,10),
  cone:new T.ConeGeometry(1,1,10),
  ball:new T.SphereGeometry(1,10,6),
  rock:new T.IcosahedronGeometry(1,0)
 };
 const up=new T.Vector3(0,1,0),qYaw=new T.Quaternion(),q=new T.Quaternion();
 let placement,scale=1,base=.035;
 function emit(geo,kind,x,y,z,sx=1,sy=1,sz=1,rotation){
  const yaw=placement.yaw??0,cs=Math.cos(yaw),sn=Math.sin(yaw);
  const p=[placement.p[0]+(cs*x+sn*z)*scale/SCALE,placement.p[1]+(-sn*x+cs*z)*scale/SCALE];
  qYaw.setFromAxisAngle(up,yaw);q.copy(qYaw);if(rotation)q.multiply(rotation);
  add(geo,mat[kind],at(p,base+y*scale),q.clone(),new T.Vector3(sx*scale,sy*scale,sz*scale));
 }
 const box=(kind,x,y,z,w,h,d,rz=0)=>emit(geos.box,kind,x,y,z,w,h,d,
  rz?new T.Quaternion().setFromAxisAngle(new T.Vector3(0,0,1),rz):undefined);
 const ball=(kind,x,y,z,rx,ry=rx,rz=rx)=>emit(geos.ball,kind,x,y,z,rx,ry,rz);
 const cylinder=(kind,x,y,z,r,h)=>emit(geos.cylinder,kind,x,y,z,r,h,r);
 const cone=(kind,x,y,z,r,h)=>emit(geos.cone,kind,x,y,z,r,h,r);
 function beam(kind,a,b,r){
  const v=new T.Vector3(...a),w=new T.Vector3(...b),delta=w.clone().sub(v),length=delta.length();
  if(length<.001)return;
  const middle=v.add(w).multiplyScalar(.5);
  emit(geos.cylinder,kind,middle.x,middle.y,middle.z,r,length,r,new T.Quaternion().setFromUnitVectors(up,delta.normalize()));
 }
 function triangle(kind,a,b,c){
  const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute([...a,...b,...c,...c,...b,...a],3));g.computeVertexNormals();
  emit(g,kind,0,0,0);g.dispose();
 }
 function gable(kind,x,y,z,w,rise,d){
  triangle(kind,[x-w/2,y,z+d/2],[x+w/2,y,z+d/2],[x,y+rise,z+d/2]);
  triangle(kind,[x+w/2,y,z-d/2],[x-w/2,y,z-d/2],[x,y+rise,z-d/2]);
  const length=Math.hypot(w/2,rise),angle=Math.atan2(rise,w/2);
  for(const side of [-1,1])box(kind,x+side*w/4,y+rise/2,z,length,.13,d,-side*angle);
 }
 function window(x,y,z,w,h){
  box('ivory',x,y,z,w+.14,h+.14,.10);box('dark',x,y,z+.065,w,h,.035);
  box('ivory',x,y,z+.09,.055,h,.035);box('ivory',x,y,z+.09,w,.055,.035);
 }
 function bunting(x,y,z,color='yellow'){
  beam('wood',[x,y-.08,z],[x,y+.7,z],.023);
  triangle(color,[x,y+.67,z],[x+.50,y+.52,z],[x,y+.30,z]);
 }
 function castleTower(x,z,h=3.1,r=.43){
  cylinder('ivory',x,h/2,z,r,h);cylinder('blue',x,h-.13,z,r+.07,.24);
  cone('blue',x,h+.39,z,r+.13,.83);
  bunting(x,h+.80,z,'red');
  // The narrow painted slit is deliberately a solid-colored inset.
  box('dark',x,h*.62,z+r+.012,r*.36,.66,.035);
 }
 function windmill(){
  box('stone',0,.14,0,3.2,.28,3);
  box('blue',0,1.53,0,2.55,2.78,2.35);
  // White corner trim and the tall red roof follow the photographed Dutch mill.
  for(const x of [-1.24,1.24])for(const z of [-1.14,1.14])box('ivory',x,1.56,z,.13,2.8,.13);
  gable('red',0,2.91,0,3.12,1.67,2.91);
  window(-.70,1.78,1.21,.50,.67);window(.70,1.78,1.21,.50,.67);
  box('dark',0,.49,1.24,.52,.74,.09);
  cylinder('stone',0,.10,1.31,.29,.20);
  // A broad four-bladed, stationary lattice rotor. All lattice joins are
  // real geometry so the outline stays clear without a transparent texture.
  const center=[0,3.65,1.61],angle=.17;
  for(let arm=0;arm<4;arm++){
   const a=angle+arm*Math.PI/2,ux=Math.cos(a),uy=Math.sin(a),vx=-uy,vy=ux;
   const p=(r,t=0)=>[center[0]+ux*r+vx*t,center[1]+uy*r+vy*t,center[2]];
   beam('wood',p(.08),p(2.78),.055);
   for(const edge of [-.26,.26])beam('ivory',p(.82,edge),p(2.78,edge),.042);
   for(let rung=.88;rung<2.8;rung+=.32)beam('ivory',p(rung,-.29),p(rung,.29),.033);
  }
  ball('yellow',...center,.19,.19,.15);
 }
 function dragonCastle(){
  for(const [x,z,sx,sz] of [[-1.8,-.8,1.1,1.05],[1.65,-.6,1,1],[-.6,.9,1.6,1.12],[1.4,1.25,.9,1]])
   emit(geos.rock,'stone',x,.35,z,sx,.50,sz);
  box('ivory',0,1.34,-.20,2.7,2.05,1.9);
  box('blue',0,2.34,-.20,2.85,.18,2.02);
  for(let x=-1.25;x<=1.26;x+=.42)box('ivory',x,2.57,.75,.24,.36,.28);
  for(const [x,z,h,r] of [[-1.25,-.9,3,.40],[1.25,-.9,3.25,.40],[-1.32,.75,2.8,.43],[1.32,.75,3.05,.43],[0,-.55,4.0,.49]])castleTower(x,z,h,r);
  box('dark',0,.79,.78,.58,1.02,.06);ball('dark',0,1.28,.79,.29,.30,.04);
  for(const x of [-.73,.73])window(x,1.70,.80,.30,.48);
  // The dragon coils around the little white-and-blue castle, with an upright
  // neck, a blunt snout, horns, eyes and yellow spine plates.
  const body=[[-2.28,.64,-.65],[-2.25,.72,.2],[-1.94,.78,1.05],[-1.27,.81,1.73],[-.25,.81,1.99],[.85,.89,1.79],[1.81,1.08,1.22],[2.19,1.54,.53],[2.1,2.17,.06],[1.96,2.82,.22],[1.9,3.30,.64]];
  for(let i=0;i<body.length;i++){
   const [x,y,z]=body[i],radius=i<2?.29:i>7?.29:.39;
   ball('green',x,y,z,radius,radius*1.05,radius);
   if(i)beam('green',body[i-1],body[i],radius*.85);
   if(i>1&&i<9)cone('yellow',x,y+radius+.13,z,.13,.31);
  }
  beam('green',[-2.28,.64,-.65],[-2.54,.38,-1.73],.17);cone('green',-2.54,.38,-1.77,.22,.40);
  ball('green',1.88,3.45,.74,.46,.40,.49);ball('green',1.88,3.35,1.12,.44,.25,.49);
  box('dark',1.88,3.24,1.36,.55,.055,.30);
  for(const x of [1.61,2.15]){
   ball('ivory',x,3.64,.99,.145,.17,.12);ball('dark',x,3.66,1.094,.06,.085,.035);
   cone('ivory',x,3.92,.54,.105,.47);cone('ivory',x,3.18,1.41,.055,.15);
   ball('dark',x,3.45,1.49,.045,.035,.025);
  }
  for(const [x,z] of [[-.45,2.18],[.78,2.02],[-2.24,.62]]){
   ball('green',x,.42,z,.31,.18,.24);
   for(const xx of [-.13,0,.13])cone('ivory',x+xx,.37,z+.18,.055,.15);
  }
  triangle('green',[.3,1.1,-.2],[1.1,2.45,-1.3],[1.6,1.35,-.3]);
  triangle('yellow',[.45,1.25,-.2],[1.08,2.22,-1.12],[1.45,1.4,-.3]);
 }
 function redBarn(){
  box('stone',0,.11,0,4.4,.22,3.2);box('red',0,1.30,0,4.2,2.38,3.05);
  gable('dark',0,2.49,0,4.66,1.22,3.46);
  for(let x=-2.0;x<=2.01;x+=.28)box('wood',x,1.32,1.541,.025,2.35,.025);
  for(const x of [-2.02,2.02])box('ivory',x,1.31,1.58,.12,2.4,.08);
  box('ivory',0,.17,1.60,4.2,.11,.08);box('ivory',0,2.44,1.60,4.2,.11,.08);
  box('dark',0,.57,1.62,1.43,.96,.05);
  for(const side of [-1,1]){
   box('red',side*.70,1.28,1.66,1.17,1.91,.07);
   for(const x of [side*.70-.58,side*.70+.58])box('ivory',x,1.28,1.71,.09,1.91,.055);
   for(const y of [.35,2.2])box('ivory',side*.70,y,1.71,1.17,.09,.055);
   beam('ivory',[side*.70-.54,.39,1.76],[side*.70+.54,2.15,1.76],.043);
   beam('ivory',[side*.70+.54,.39,1.76],[side*.70-.54,2.15,1.76],.043);
  }
  window(0,2.85,1.60,.72,.51);
  box('red',0,.27,1.74,.42,.45,.05); // tiny shoot-through at the foot of the doors
  box('dark',0,.21,1.78,.31,.30,.04);
 }
 function lighthouse(){
  cylinder('stone',0,.15,0,1,.30);
  // Tapered red and white rings retain the photographed lighthouse silhouette.
  for(let i=0;i<6;i++){
   const y=.30+i*.65,r0=.78-i*.055,r1=r0-.055,g=new T.CylinderGeometry(r1,r0,.65,12);
   emit(g,i%2?'red':'ivory',0,y+.325,0);g.dispose();
  }
  cylinder('red',0,4.27,0,.85,.17);cylinder('dark',0,4.67,0,.54,.74);
  for(let i=0;i<8;i++){
   const a=i*Math.PI/4,x=Math.sin(a)*.53,z=Math.cos(a)*.53;
   beam('ivory',[x,4.31,z],[x,5.02,z],.035);
   beam('ivory',[Math.sin(a)*.81,4.28,Math.cos(a)*.81],[Math.sin(a)*.81,4.75,Math.cos(a)*.81],.026);
   beam('ivory',[Math.sin(a)*.81,4.75,Math.cos(a)*.81],[Math.sin(a+Math.PI/4)*.81,4.75,Math.cos(a+Math.PI/4)*.81],.026);
  }
  ball('yellow',0,4.70,0,.25,.31,.25);cylinder('ivory',0,5.04,0,.64,.13);
  cone('red',0,5.36,0,.83,.59);beam('dark',[0,5.62,0],[0,5.84,0],.025);
  box('dark',0,.81,.754,.32,.77,.055);window(0,2.02,.625,.27,.38);
 }
 function candyHouse(){
  box('stone',0,.12,0,4.88,.24,3.6);box('wood',0,1.22,0,3.25,2.18,2.8);
  gable('ivory',0,2.32,0,3.65,1.09,3.3);
  // The photographed candy-house prop has giant ice creams and red accents.
  for(const x of [-1.88,1.88]){
   emit(geos.cone,'yellow',x,1.34,.46,.34,1.49,.34,new T.Quaternion().setFromAxisAngle(new T.Vector3(1,0,0),Math.PI));
   ball('ivory',x,2.13,.46,.53,.53,.53);
   ball('pink',x,2.37,.46,.38,.28,.39);ball('red',x,2.67,.46,.14);
   beam('green',[x,2.77,.46],[x+.10,2.96,.46],.025);
  }
  for(const x of [-1.39,1.39])for(let i=0;i<10;i++)cylinder(i%2?'red':'ivory',x,.39+i*.205,1.48,.115,.205);
  box('pink',0,1.20,1.47,.81,1.67,.06);ball('pink',0,2.02,1.47,.405,.37,.07);
  box('dark',0,.33,1.53,.38,.38,.06);
  for(const x of [-.9,.9]){
   window(x,1.36,1.48,.55,.69);ball('yellow',x,2.45,1.51,.13,.13,.06);
  }
  for(let i=0;i<8;i++){
   const x=-1.59+i*.455,y=2.38+(.95*(1-Math.abs(x)/1.75));
   ball(i%2?'red':'aqua',x,y+.09,1.70,.115,.115,.07);
  }
  ball('ivory',0,3.57,0,.45,.38,.45);ball('red',0,3.98,0,.22);
  beam('green',[0,4.16,0],[.12,4.40,0],.036);
  for(let i=0;i<8;i++)ball(i%2?'yellow':'pink',-1.45+i*.415,.40,1.58,.13,.14,.07);
 }
 function hauntedHouse(){
  box('stone',0,.14,-.18,4.28,.28,4.0);
  box('wood',-.12,1.69,-.4,3.58,3.10,3.33);
  gable('dark',-.12,3.25,-.4,4.03,1.20,3.64);
  // A second gable, dormer and crooked porch distinguish the 1981 haunted house.
  box('wood',-1.04,3.40,.64,1.42,1.14,1.29);gable('dark',-1.04,3.97,.64,1.67,.78,1.58);
  box('wood',.89,3.34,-.21,.8,1.12,.9);gable('dark',.89,3.90,-.21,1.02,.55,1.12);
  box('stone',1.17,4.23,-1.24,.45,1.19,.47);box('dark',1.17,4.85,-1.24,.56,.14,.58);
  for(let y=.39;y<3.20;y+=.22)box(y%1>.5?'stone':'wood',-.12,y,1.285,3.6,.035,.035);
  for(const [x,y,w,h] of [[-1.03,2.54,.62,.83],[.94,2.54,.62,.83],[-1.04,3.63,.60,.56],[.89,3.46,.35,.48]]){
   window(x,y,x<0&&y>3?1.31:1.33,w,h);
   beam('wood',[x-w*.56,y-.21,1.44],[x+w*.56,y+.19,1.44],.070);
  }
  box('dark',0,1.12,1.31,.69,1.63,.08);box('wood',.04,1.12,1.38,.57,1.50,.05,-.045);
  box('dark',0,.27,1.43,.39,.39,.04);
  box('wood',0,1.94,1.51,3.84,.19,.80,-.025);
  for(const x of [-1.68,1.68])beam('wood',[x,.18,1.76],[x-.08,1.91,1.63],.075);
  box('stone',0,.15,1.47,3.94,.18,.86);
  for(const [x,z] of [[-1.98,-1.84],[1.93,-1.78]]){
   box('stone',x,.43,z,.36,.55,.16,.08);ball('stone',x,.70,z,.18,.14,.08);
   box('dark',x,.45,z+.09,.17,.032,.02);
  }
 }
 const builders={'windmill':windmill,'dragon-castle':dragonCastle,'red-barn':redBarn,
  'lighthouse':lighthouse,'candy-house':candyHouse,'haunted-house':hauntedHouse};
 let count=0;
 for(const p of placements){
  if(!builders[p.type]||!Array.isArray(p.p))continue;
  placement=p;scale=p.scale??1;base=p.base??.035;builders[p.type]();count++;
 }
 for(const g of Object.values(geos))g.dispose();
 return {count,specs:castlePropSpecs,materials:mat};
}
