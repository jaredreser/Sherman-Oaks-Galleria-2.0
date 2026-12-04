import * as T from './vendor/three.module.min.js';

// Metres from the midpoint of the freestanding Rubin's sign. Positive u is
// right as seen from Ventura, and positive v is towards the restaurant door.
const metre=.31,front=[62,650],halfWidth=5.76,doorLine=3.35,back=15.6,postU=8.22;
const pt=(u,v)=>[front[0]-u/metre,front[1]+v/metre];
const rect=(u0,v0,u1,v1)=>[...pt(u1,v0),...pt(u0,v1)];
export const rubinsBounds=rect(-halfWidth,doorLine,halfWidth,back);
export const rubinsView={id:'rubins-red-hot',name:'Rubin’s Red Hot',level:0,p:[66,612.7],target:front,pitch:.205,fov:60,outdoor:true};
export function rubinsFixture(x,z){
 const u=(front[0]-x)*metre,v=(z-front[1])*metre;
 return Math.abs(Math.abs(u)-postU)<.36&&Math.abs(v)<.39 ||
  u>5.84&&u<7.08&&v>1.90&&v<2.68 || u> -7.43&&u< -6.85&&v>.60&&v<1.17;
}

// A rounded commercial facade on the footprint of the Valley Center's garage.
export function buildVenturaNeighbor(b,{slab,shape,box,panel,material,smoked,buff,trim,dark,curb}){
 const [w,n,e,s]=b.bounds,r=15,outline=[[w,n]];
 for(let i=0;i<=10;i++){
  const a=-Math.PI/2+i*Math.PI/20;outline.push([e-r+r*Math.cos(a),n+r+r*Math.sin(a)]);
 }
 outline.push([e,s],[w,s]);
 const stone=material('Ventura commercial building sand-colored stone',0xc6a990);
 shape(outline,[],11.7,stone);
 for(let i=0;i<outline.length;i++){
  const a=outline[i],z=outline[(i+1)%outline.length];
  const span=Math.hypot(a[0]-z[0],a[1]-z[1])*metre;
  // The glazed ribbons and full spandrels close every side of the building.
  for(const [y,h,thick,surface] of [[.45,.9,.26,stone],[2.0,2.22,.12,dark],[3.45,.75,.28,stone],
   [4.88,2.12,.14,smoked],[6.43,1.02,.28,stone],[8.12,2.4,.14,smoked],[10.52,2.4,.25,stone]]){
   panel(a,z,y,h,thick,surface);
  }
  for(const y of [3.82,6.91,9.36,11.68])panel(a,z,y,.12,.38,curb);
  const bays=Math.ceil(span/3.45);
  for(let j=0;j<bays;j++){
   const p=[a[0]+(z[0]-a[0])*j/bays,a[1]+(z[1]-a[1])*j/bays];
   for(const [y,h] of [[2.01,2.25],[4.87,2.12],[8.12,2.41]])box(p,y,.11,h,.14,trim);
  }
 }
 slab([w+38,n+21,e-49,s-16],13.16,1.46,buff);
 // Two separate vestibules, window ledges and broad piers give the long frontage scale.
 for(const x of [w+34,e-48]){
  slab([x-10.3,n-4.5,x+10.3,n+.4],3.5,.24,stone);
  for(const dx of [-10,10])box([x+dx,n-3.3],1.7,.24,3.4,.24,trim);
  panel([x-3.6,n-.64],[x+3.6,n-.64],1.47,2.85,.08,smoked);
  box([x,n-.85],1.46,.085,2.92,.10,trim);
 }
}

function clockAndLetters(g,w,h){
 g.scale(w/1200,h/150);
 const glow=(text,x,width,size)=>{
  g.save();g.translate(x,72);g.font='bold '+size+'px Arial, sans-serif';g.textBaseline='middle';g.textAlign='center';
  const measured=g.measureText(text).width;g.scale(width/measured,1);
  g.strokeStyle='#662c2d';g.lineWidth=6;g.lineJoin='round';g.strokeText(text,2,2);
  g.fillStyle='#ef453c';g.fillText(text,0,0);g.strokeStyle='#ff8b62';g.lineWidth=.95;g.strokeText(text,0,0);g.restore();
 };
 glow("RUBIN’S",254,487,127);glow('Red Hot',948,481,127);
 g.translate(600,74);
 const disk=(r,col)=>{g.fillStyle=col;g.beginPath();g.arc(0,0,r,0,Math.PI*2);g.fill()};
 disk(75,'#293a49');disk(70,'#4084a5');disk(63,'#bfd3d7');
 const dial=g.createRadialGradient(-15,-12,1,0,0,64);dial.addColorStop(0,'#c8dae2');dial.addColorStop(.72,'#93b3c5');dial.addColorStop(1,'#5a899c');disk(60,dial);
 for(let i=0;i<96;i++){
  const theta=i*Math.PI*2/96;g.fillStyle=i%2?'#8ee5ff':'#49b6e9';
  g.beginPath();g.arc(67*Math.sin(theta),-67*Math.cos(theta),2.2,0,Math.PI*2);g.fill();
 }
 g.textAlign='center';g.textBaseline='middle';g.fillStyle='#263c4a';g.font='bold 14px Georgia, serif';
 for(let i=1;i<=12;i++){const a=i*Math.PI/6;g.fillText(String(i),48*Math.sin(a),-48*Math.cos(a))}
 g.font='bold 7px Arial';g.fillText('A FULL',0,-22);g.fillText('FOOD',0,-14);g.fillText('SERVICE',0,20);
 g.lineCap='round';g.strokeStyle='#263945';g.lineWidth=4;g.beginPath();g.moveTo(0,0);g.lineTo(-18,14);g.moveTo(0,0);g.lineTo(26,-22);g.stroke();disk(4,'#273b49');
}
function grillWindow(g,w,h){
 g.scale(w/600,h/340);
 const grad=g.createLinearGradient(0,0,0,340);grad.addColorStop(0,'#f5ab74');grad.addColorStop(.45,'#cc825d');grad.addColorStop(1,'#65453b');g.fillStyle=grad;g.fillRect(0,0,600,340);
 const rect=(c,x,y,b,h)=>{g.fillStyle=c;g.fillRect(x,y,b,h)};
 const word=(s,x,y,n,c)=>{g.fillStyle=c;g.font='bold '+n+'px Arial';g.textAlign='center';g.fillText(s,x,y)};

 rect('#855144',0,133,600,13);rect('#8b6e56',0,178,600,30);
 for(let row=0;row<2;row++)for(let i=0;i<32;i++)rect((row+i)%2?'#ab5c49':'#d6c2a2',i*19,188+row*9,18,8);
 for(const [x,name] of [[15,'RED HOTS'],[111,'CHILI DOGS'],[403,'FRIES'],[499,'DRINKS']]){
  rect('#4b392e',x,147,87,38);rect('#f4d49c',x+3,150,81,29);
  word(name,x+43,160,8,'#9c3f30');
  for(let k=0;k<2;k++){rect('#8e7159',x+10,164+6*k,43+k*11,1);rect('#aa745c',x+68,164+6*k,9,1)}
 }
 // A flattop and order counter are visible behind the large front lights.
 rect('#70534b',14,215,168,15);rect('#ad9e89',22,230,154,35);
 rect('#474d4b',430,204,114,48);rect('#ba6550',434,208,103,17);word('COLD DRINKS',486,220,9,'#fff0cb');
 for(let i=0;i<5;i++){rect('#a3b3aa',440+i*20,230,10,13);rect('#674c43',440+i*20,242,5,5)}
 rect('#dad0af',0,264,600,7);rect('#ab6747',0,271,600,63);
 for(let x=0;x<600;x+=21)rect('#755342',x,274,2,63);
 for(const [x,c] of [[66,'#be402c'],[78,'#e4a73b'],[362,'#b43829'],[375,'#e6a342']]){
  rect(c,x,247,7,15);rect(c,x+2,242,3,5);
 }
 rect('#e9c69b',0,332,600,8);
 // Cool diagonal reflections sit over, rather than obscure, the warm kitchen.
 for(const x of [0,123,440]){g.fillStyle='rgba(194,220,215,.12)';g.beginPath();g.moveTo(x+32,2);g.lineTo(x+66,2);g.lineTo(x-8,335);g.lineTo(x-44,335);g.closePath();g.fill()}
}

export function buildRubins({canvasMap,material,slab,box,beam,add,at,quad,iron,trim,dark,curb}){
 const ribMap=canvasMap(128,32,(g,w,h)=>{
  const tones=['#929c9e','#b8c0be','#d2d5cb','#bac0ba','#a1abad','#879395','#818d90','#a1adae'];
  tones.forEach((c,i)=>{g.fillStyle=c;for(let x=i;x<w;x+=8)g.fillRect(x,0,1,h)});
 });
 const siding=material('Rubin’s brushed corrugated siding',0xe5e0cc,{map:ribMap,roughness:.58,metalness:.22});
 const enamel=material('Rubin’s charcoal sign frame',0x2a2e30,{metalness:.22,roughness:.58});
 const red=material('Rubin’s red canopy',0xc94b3d,{side:T.DoubleSide,emissive:0x68231e,emissiveIntensity:.37});
 const orange=material('Rubin’s counter lights',0xf5d6a6,{emissive:0xf4a467,emissiveIntensity:.55});
 const ink=material('Rubin’s red trim',0xc24838,{roughness:.42});
 const faceTurn=new T.Quaternion().setFromAxisAngle(new T.Vector3(0,1,0),Math.PI);
 const face=(u,y,v,width,height,map,illuminated=false,cutout=false)=>{
  const mat=illuminated?new T.MeshBasicMaterial({map,toneMapped:false,transparent:cutout,alphaTest:cutout?.22:0}):
   new T.MeshStandardMaterial({map,roughness:.76,emissiveMap:map,emissive:0xffffff,emissiveIntensity:.67});
  const panel=new T.PlaneGeometry(width,height);add(panel,mat,at(pt(u,v),y),faceTurn);panel.dispose();
 };
 const block=(u,y,v,w,h,d,m)=>box(pt(u,v),y,w,h,d,m);
 slab(rubinsBounds,4.62,4.62,siding);slab(rect(-halfWidth-.13,doorLine-.10,halfWidth+.13,back+.12),4.80,.19,enamel);
 // The narrow restaurant sits behind the much wider, walk-under sign structure.
 for(const side of [-1,1]){
  block(side*postU,3.05,0,.36,6.1,.42,enamel);block(side*postU,.22,0,.49,.42,.48,curb);
  for(const d of [-1,1])block(side*postU+d*.16,3.05,-.19,.055,5.66,.09,trim);
  const plate=new T.Shape();plate.moveTo(0,0);plate.lineTo(side*-3.10,0);
  plate.bezierCurveTo(side*-1.25,-.05,side*-.35,-.65,0,-2.00);plate.closePath();
  for(const [u,y,r] of [[.32,-.53,.16],[.73,-.28,.12],[1.13,-.15,.065]]){
   const hole=new T.Path();hole.absarc(-side*u,y,r,0,2*Math.PI,true);plate.holes.push(hole);
  }
  const geo=new T.ExtrudeGeometry(plate,{depth:.14,bevelEnabled:false,curveSegments:10});
  add(geo,enamel,at(pt(side*postU,-.03),6.14),faceTurn);geo.dispose();
 }
 for(const y of [6.04,7.76])block(0,y,0,16.80,.17,.42,enamel);
 for(const u of [-6.5,-3.5,0,3.5,6.5])block(u,6.91,.09,.12,1.72,.17,enamel);
 const mark=canvasMap(1024,128,clockAndLetters);
 face(0,6.92,-.23,16.55,2.07,mark,true,true);
 // A barrel canopy in red enamel shelters the dining-room entrance, with rolled edges.
 for(let i=0;i<14;i++){
  const angle=i*Math.PI/14,next=(i+1)*Math.PI/14;
  const u=-4.70*Math.cos(angle),v=-4.70*Math.cos(next),y=3.17+2.28*Math.sin(angle),yy=3.17+2.28*Math.sin(next);
  quad([at(pt(u,.47),y),at(pt(v,.47),yy),at(pt(v,6.1),yy),at(pt(u,6.1),y)],red);
  beam(pt(u,.47),y,pt(v,.47),yy,.052,enamel);
  if(i%2===0)beam(pt(u,.51),y-.024,pt(u,doorLine),y-.024,.021,enamel);
 }
 const fascia=canvasMap(512,42,(g,w,h)=>{
  g.fillStyle='#332e2c';g.fillRect(0,0,w,h);g.fillStyle='#f16b55';g.font='bold 28px Arial';g.textAlign='center';g.fillText('DRIVE-THRU / ENTER ON SEPULVEDA',w/2,31,w-14);
 });
 block(0,4.73,.54,5.85,.40,.20,enamel);face(0,4.73,.43,5.77,.36,fascia,true);
 const glass=canvasMap(600,340,grillWindow);
 face(0,2.12,doorLine-.036,8.23,3.95,glass);
 // A separate luminous tube keeps the transom legible under evening lighting.
 const neon=canvasMap(256,96,(g,w,h)=>{
  g.translate(w/2,h/2);g.rotate(-.15);g.lineJoin='round';g.lineCap='round';
  for(const [stroke,width] of [['rgba(248,112,47,.22)',15],['#ffb15a',5],['#fff3bf',2]]){
   g.strokeStyle=stroke;g.lineWidth=width;g.beginPath();g.moveTo(-76,-2);
   g.bezierCurveTo(-86,-22,-58,-29,-24,-25);g.bezierCurveTo(18,-20,41,-28,65,-25);
   g.bezierCurveTo(89,-23,91,-5,80,3);g.stroke();
   g.beginPath();g.moveTo(-82,3);g.bezierCurveTo(-65,14,-23,9,14,8);
   g.bezierCurveTo(50,7,74,15,87,2);g.bezierCurveTo(83,31,48,31,18,26);
   g.bezierCurveTo(-19,24,-68,32,-82,3);g.stroke();
  }
  g.lineWidth=4;g.strokeStyle='#ff687b';g.beginPath();g.moveTo(-70,0);
  g.bezierCurveTo(-25,-8,20,6,72,-7);g.stroke();
 });
 face(0,3.57,doorLine-.16,2.28,.83,neon,true,true);
 for(const u of [-4.16,-2.49,-.80,.80,2.49,4.16])block(u,2.13,doorLine-.06,.073,4.06,.09,enamel);
 for(const y of [.17,1.13,2.35,3.10,4.13])block(0,y,doorLine-.08,8.39,.061,.10,enamel);
 for(const u of [-.19,.19])block(u,1.04,doorLine-.15,.28,.038,.11,trim);
 for(const u of [-5.12,5.12])block(u,2.86,doorLine-.23,.15,.28,.11,orange);
 for(const u of [-1,1]){block(u*4.02,3.38,1.3,.043,.04,1.1,orange);}
 // A sidewalk newspaper box and the small exit blade visible in the photographs.
 block(6.46,.63,2.29,.91,1.26,.55,ink);block(6.46,.77,1.999,.75,.54,.04,dark);
 block(6.46,1.15,1.98,.22,.06,.05,trim);
 const exit=canvasMap(128,160,(g,w,h)=>{
  g.fillStyle='#323e40';g.fillRect(0,0,w,h);g.strokeStyle='#e3d3aa';g.lineWidth=3;g.strokeRect(3,3,w-6,h-6);
  g.textAlign='center';g.font='bold 36px Arial';g.fillStyle='#fff0c6';g.fillText('EXIT',64,57);g.fillText('ONLY',64,99);
  g.font='19px Arial';g.fillText('DRIVE-THRU',64,136);
 });
 block(-7.14,.59,.90,.59,1.16,.40,enamel);face(-7.14,.67,.68,.52,.70,exit,true);
}
