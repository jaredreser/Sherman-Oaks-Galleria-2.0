import * as T from './vendor/three.module.min.js';
import {venturaYaw} from './road-grid.mjs';
import {encinoMcdonalds as site,mcdonaldsPoint as point} from './encino-mcdonalds-plan.mjs';

const cells={
 sign:[3,3,700,166],drive:[3,174,550,78],menu:[2,260,640,332],
 front:[3,602,790,284],flag:[710,3,309,164],pick:[654,260,363,83],poster:[810,604,185,275]
};
function artwork(g){
 function paint(id,draw){const [x,y,w,h]=cells[id];g.save();g.translate(x,y);g.beginPath();g.rect(0,0,w,h);g.clip();draw(w,h);g.restore()}
 function rect(color,x,y,w,h){g.fillStyle=color;g.fillRect(x,y,w,h)}
 function word(title,x,y,size,w,color,font='bold Arial'){
  g.textAlign='center';g.textBaseline='middle';g.fillStyle=color;
  const bold=font.startsWith('bold ');g.font=(bold?'bold ':'')+size+'px '+(bold?font.slice(5):font);
  g.fillText(title,x,y,w);
 }
 function circle(x,y,r,color){g.fillStyle=color;g.beginPath();g.arc(x,y,r,0,Math.PI*2);g.fill()}
 paint('sign',(w,h)=>{
  rect('#c62135',0,0,w,h);rect('#b51d2f',0,h-6,w,6);
  word('McDonald’s',w*.504,h*.549,125,w*.92,'#6d1623','bold Georgia');
  word('McDonald’s',w*.50,h*.525,125,w*.92,'#fff9df','bold Georgia');
 });
 paint('drive',(w,h)=>{
  rect('#ece3c9',0,0,w,h);rect('#ac2030',4,4,w-8,h-8);
  word('DRIVE-THRU',w/2,h*.53,67,w*.92,'#fff9e5');
 });
 paint('pick',(w,h)=>{
  rect('#a51d2f',0,0,w,h);word('PICK UP',w/2,h*.54,62,w*.88,'#fff8e5');
 });
 paint('menu',(w,h)=>{
  rect('#302d2a',0,0,w,h);rect('#ae2832',7,7,w-14,52);word('McDonald’s',w/2,34,42,w*.66,'#fff8e9','bold Georgia');
  for(const [i,title] of ['BIG MAC','FRIES','CHEESEBURGER'].entries()){
   const x=13+i*208;rect('#efe1b8',x,70,198,246);rect('#fff6dc',x+4,74,190,237);
   if(i===1){
    for(let q=0;q<13;q++)rect(q%2?'#edac30':'#ffe092',x+43+q*8,113+(q*11)%24,7,72);
    g.beginPath();g.moveTo(x+33,159);g.lineTo(x+167,159);g.lineTo(x+144,223);g.lineTo(x+53,223);g.closePath();g.fillStyle='#b82433';g.fill();
    word('M',x+101,188,43,48,'#ffc938');
   }else{
    g.fillStyle='#cd882e';g.beginPath();g.ellipse(x+100,149,71,37,0,Math.PI,2*Math.PI);g.fill();
    for(let q=0;q<19;q++)rect('#ffe5a1',x+52+(q*29)%94,121+(q*17)%21,4,2);
    for(const [j,c] of ['#e3aa51','#5f7b35','#814d2a','#e6b750','#82472a','#cc832f'].entries())
     rect(c,x+30+(j%2)*4,147+j*10,141-(j%2)*8,11);
   }
   word(title,x+99,260,21,183,'#292725');rect('#c3a872',x+36,283,127,3);
  }
 });
 paint('front',(w,h)=>{
  const sky=g.createLinearGradient(0,0,0,h);sky.addColorStop(0,'#547379');sky.addColorStop(.40,'#526367');sky.addColorStop(.65,'#675e4c');sky.addColorStop(1,'#423c35');g.fillStyle=sky;g.fillRect(0,0,w,h);
  for(let i=0;i<4;i++){
   const x=35+i*198;rect('#342e28',x+12,0,2,31);g.fillStyle='#f2ddaf';g.beginPath();g.moveTo(x+1,40);g.lineTo(x+8,28);g.lineTo(x+18,28);g.lineTo(x+28,40);g.fill();
   rect('#7b3933',x-11,171,68,52);rect('#ad6250',x-11,170,68,9);rect('#6b3e34',x+111,171,61,52);rect('#a15c4a',x+111,170,61,9);
   rect('#ded0a9',x+44,165,75,8);rect('#403e38',x+77,172,6,65);
   rect('#bec6bb',x-11,101,184,2);rect('rgba(190,209,201,.12)',x,52,65,32);
  }
 });
 paint('poster',(w,h)=>{
  rect('#f2e1bc',0,0,w,h);rect('#a62a36',6,8,w-12,68);word('Breakfast',w/2,44,27,w-17,'#fff6de','bold Georgia');
  circle(w/2,164,58,'#b57c3b');circle(w/2,156,54,'#e7bb73');circle(w/2,150,50,'#edc98b');rect('#f2c44c',w/2-12,142,24,13);word('McDonald’s',w/2,249,19,w*.85,'#6b382c','bold Georgia');
 });
 paint('flag',(w,h)=>{
  const strip=h/13;rect('#faf7e9',0,0,w,h);for(let i=0;i<13;i+=2)rect('#bb2d40',0,i*strip,w,strip+.3);
  const cw=w*.40,ch=strip*7;rect('#263a69',0,0,cw,ch);
  for(let row=0;row<9;row++)for(let col=0;col<(row%2?5:6);col++){
   const x=cw*((row%2?1:.5)+col)/6,y=ch*(row+1)/10;
   g.beginPath();for(let j=0;j<10;j++){const a=j*Math.PI/5-Math.PI/2,r=j%2?1.48:3.28;const px=x+r*Math.cos(a),py=y+r*Math.sin(a);if(j)g.lineTo(px,py);else g.moveTo(px,py)}
   g.closePath();g.fillStyle='#fffaf1';g.fill();
  }
 });
}
// Raised enamel arches are extruded as one silhouette. The space below each
// bow is open sky, as on the two-sided pylon in the supplied photographs.
function archesGeometry(){
 const a=new T.Shape();a.moveTo(-.5,0);a.lineTo(-.421,0);
 a.bezierCurveTo(-.36,1.10,-.094,1.12,-.039,.042);a.lineTo(.039,.042);
 a.bezierCurveTo(.094,1.12,.36,1.10,.421,0);a.lineTo(.5,0);
 a.bezierCurveTo(.438,1.34,.099,1.39,0,.275);a.bezierCurveTo(-.099,1.39,-.438,1.34,-.5,0);a.closePath();
 const g=new T.ExtrudeGeometry(a,{depth:.055,bevelEnabled:true,bevelSize:.009,bevelThickness:.008,bevelSegments:1,curveSegments:20});
 g.computeBoundingBox();const b=g.boundingBox,size=b.getSize(new T.Vector3());
 g.translate(-(b.min.x+b.max.x)/2,-b.min.y,-(b.min.z+b.max.z)/2);g.scale(1/size.x,1/size.y,1/size.z);return g;
}
export function buildEncinoMcdonalds({material,box,panel,beam,cylinder,shape,add,at,canvasMap,historic,modernOnly}){
 const mat=(name,c,props={})=>material('Encino McDonald’s '+name,c,props);
 const buff=mat('warm beige stucco',0xcbb797),red=mat('roadside red enamel',0xb92031,{roughness:.47}),
  burgundy=mat('burgundy stucco',0x633c40),tile=mat('red mansard tiles',0xa6392d,{side:T.DoubleSide}),gold=mat('golden arches',0xffc428,{emissive:0xffb121,emissiveIntensity:.20,roughness:.37}),
  cream=mat('cream enamel',0xf1e7ce),silver=mat('aluminum',0xb9bbad,{roughness:.47,metalness:.39}),dark=mat('dark bronze',0x463e38),
  glass=mat('shaded counter glass',0x404e4f,{roughness:.28}),asphalt=mat('paved lane',0x676761),
  concrete=mat('apron concrete',0xbdb7a5),paint=mat('lane paint',0xe2d5a9),soil=mat('planting soil',0x745f48),
  bark=mat('palm bark',0x836d51),leaf=mat('palm fronds',0x527646,{side:T.DoubleSide}),leafLight=mat('sunlit fronds',0x809251,{side:T.DoubleSide}),boulder=mat('landscape boulders',0xa6987d),
  roof=mat('roof membrane',0xa79f8d);
 const atlas=canvasMap(1024,1024,artwork),ink=mat('printed sign and glazing',0xffffff,{map:atlas,roughness:.69,emissive:0xffffff,emissiveMap:atlas,emissiveIntensity:.11});
 const flagMat=mat('woven flag',0xffffff,{map:atlas,side:T.DoubleSide,roughness:.95});
 const up=new T.Vector3(0,1,0),q=a=>new T.Quaternion().setFromAxisAngle(up,a);
 const block=(u,v,y,w,h,d,m,rot=0)=>box(point(u,v),y,w,h,d,m,venturaYaw+rot);
 const strip=(a,b,y,h,d,m)=>panel(point(...a),point(...b),y,h,d,m);
 const rod=(a,ay,b,by,r,m)=>beam(point(...a),ay,point(...b),by,r,m);
 const circ=(u,v,y,r,h,m)=>cylinder(point(u,v),y,r,h,m,true);
 const pos=(u,v,y)=>at(point(u,v),y),rect=([a,b,c,d])=>[[a,b],[c,b],[c,d],[a,d]];
 const slab=(r,y,m)=>shape(rect(r).map(p=>point(...p)),[],y,m);
 function multi(vertices,m,uv){
  const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(vertices.flatMap(p=>pos(...p).toArray()),3));
  if(uv)g.setAttribute('uv',new T.Float32BufferAttribute(uv.flat(),2));g.computeVertexNormals();add(g,m);g.dispose();
 }
 function face(key,a,b,y,h){
  const p=pos(...a,y),t=pos(...b,y),g=new T.PlaneGeometry(p.distanceTo(t),h),uv=g.attributes.uv,[x,v,w,d]=cells[key];
  for(let i=0;i<uv.count;i++)uv.setXY(i,(x+1+uv.getX(i)*(w-2))/1024,1-(v+1+(1-uv.getY(i))*(d-2))/1024);
  const yaw=-Math.atan2(t.z-p.z,t.x-p.x);add(g,ink,p.add(t).multiplyScalar(.5),q(yaw));g.dispose();
 }
 const arch=archesGeometry();
 function mark(a,b,base,h,thick){
  const p=pos(...a,base),t=pos(...b,base),yaw=-Math.atan2(t.z-p.z,t.x-p.x),width=p.distanceTo(t);
  add(arch,gold,p.add(t).multiplyScalar(.5),q(yaw),new T.Vector3(width,h,thick));
 }
 const s=site.sign,signPoint=(x,z)=>[s.u+s.dx*x-s.dv*z,s.v+s.dv*x+s.dx*z];
 function signPlaque(key,y,w,h,d){
  strip(signPoint(-w/2,0),signPoint(w/2,0),y,h,d,red);
  for(const side of [-1,1])face(key,signPoint(-side*(w-.07)/2,side*(d/2+.008)),signPoint(side*(w-.07)/2,side*(d/2+.008)),y,h-.055);
 }
 slab(site.lotLocal,.002,asphalt);
 // Leave two driveway cuts along Ventura and a sidewalk to the dining-room door.
 for(const [w,e] of [[-20.7,-19.2],[-12.6,10.7],[17.5,18.5]]){slab([w,.1,e,2.12],.028,concrete);strip([w,.18],[e,.18],.077,.12,.16,concrete)}
 slab([-9.25,12.68,9.78,14.43],.045,concrete);
 slab([-5.0,2.12,-2.7,13.05],.020,concrete);
 for(const u of [-8,-5,-2,1,4,7.0])strip([u,8.75],[u,12.38],.020,.012,.095,paint);
 // Angled drive-lane arrows trace the same loop as the physical route.
 function arrow(u,v,dx,dz){
  const p=(x,t)=>[u-dz*x+dx*t,v+dx*x+dz*t];
  shape([p(-.13,-1.04),p(.13,-1.04),p(.13,.28),p(.62,.28),p(0,1.14),p(-.62,.28),p(-.13,.28)].map(a=>point(...a)),[],.022,paint);
 }
 arrow(-16,6,0,1);arrow(-15.7,23.7,0,1);arrow(-1.1,33.9,1,0);arrow(13.4,7,0,-1);
 for(const [u,v,ru,rv] of site.islands){
  const ring=Array.from({length:28},(_,i)=>[u+ru*Math.cos(i*Math.PI/14),v+rv*Math.sin(i*Math.PI/14)]);
  shape(ring.map(p=>point(...p)),[],.163,soil);for(let i=0;i<ring.length;i++)strip(ring[i],ring[(i+1)%ring.length],.086,.161,.12,concrete);
 }
 circ(s.u,s.v,.16,.56,.32,concrete);circ(s.u,s.v,2.46,.235,4.50,dark);
 signPlaque('drive',5.04,3.24,.70,.27);circ(s.u,s.v,5.52,.15,.29,dark);
 signPlaque('sign',6.58,s.width,1.87,.43);mark(signPoint(-2.63,0),signPoint(2.63,0),7.42,3.92,.32);
 // The driver's smaller directional sign sits on the far edge of the exit.
 circ(11.3,3,.39,.072,.78,silver);strip([10.81,3],[11.79,3],.70,.38,.17,red);
 face('drive',[11.77,2.901],[10.83,2.901],.69,.27);mark([10.9,3],[11.7,3],.88,.36,.07);
 const [w,n,e,b]=site.shop,cx=(w+e)/2,cz=(n+b)/2;
 block(cx,cz,1.55,e-w,3.1,b-n,buff);
 block(cx,cz,.30,e-w+.035,.54,b-n+.034,burgundy);
 // The windows show the booths behind each mullion, even at night.
 const frontWindows=[[-7.65,-2.45],[-2.20,2.2],[4.8,8.45]];
 for(const [lo,hi] of frontWindows){
  strip([lo,n-.028],[hi,n-.028],1.71,2.24,.09,dark);face('front',[hi-.07,n-.084],[lo+.07,n-.084],1.70,2.05);
  for(let u=lo+1.25;u<hi;u+=1.30)block(u,n-.098,1.70,.067,2.17,.10,silver);
  strip([lo,n-.09],[hi,n-.09],2.30,.065,.08,silver);
 }
 strip([2.43,n-.029],[4.53,n-.029],1.32,2.64,.08,dark);
 for(const u of [2.99,3.99]){
  block(u,n-.085,1.40,.91,2.43,.045,glass);block(u-.33,n-.126,1.12,.064,.46,.075,silver);
 }
 for(const [z1,z2] of [[15.15,20.2],[20.46,25.7]]){
  strip([w-.04,z1],[w-.04,z2],1.74,2.02,.085,dark);face('front',[w-.097,z1+.05],[w-.097,z2-.05],1.74,1.89);
  for(let v=z1+1.35;v<z2;v+=1.37)block(w-.105,v,1.74,.10,1.98,.06,silver);
 }
 face('poster',[6.65,n-.147],[5.91,n-.147],1.78,1.05);
 // From the east side, the shelf, sliding sash and small canopy mark the collection window.
 block(e+.035,18.5,1.62,.12,1.56,2.48,dark);block(e+.107,18.5,1.65,.064,1.29,2.24,glass);
 block(e+.15,18.54,1.65,.085,1.30,.063,silver);block(e+.22,18.5,.956,.46,.13,2.67,silver);
 block(e+.36,18.5,2.65,.79,.27,2.76,burgundy);face('pick',[e+.764,19.74],[e+.764,17.26],2.65,.22);
 block(cx,13.7,3.22,e-w+.4,.32,1.42,cream);block(cx,12.98,3.15,e-w+.4,.17,.11,silver);
 for(let u=w+.78;u<e;u+=2.94)block(u,13.43,3.058,.31,.025,.23,cream);
 const bd=site.board;
 block(bd.u,bd.v,.49,.16,.98,.22,dark);block(bd.u,bd.v,1.47,.36,1.57,2.38,dark);
 face('menu',[bd.u-.193,bd.v-1.12],[bd.u-.193,bd.v+1.12],1.47,1.37);
 block(site.speaker.u,site.speaker.v,.66,.33,1.31,.34,dark);
 for(let j=0;j<5;j++)block(site.speaker.u-.17,site.speaker.v,.93+j*.049,.012,.020,.19,silver);
 modernOnly(()=>{
  // The photograph shows a lower, silver-capped kitchen wing next to the
  // taller burgundy block carrying the two freestanding gold wall emblems.
  block(cx,24.00,4.01,e-w,1.86,6.40,buff);
  block(cx,17.60,4.47,e-w,2.87,6.40,burgundy);
  block(.35,17.62,5.87,17.24,.14,6.57,silver);
  block(.41,24.1,4.99,17.17,.12,6.31,roof);
  block(8.94,24.1,4.81,.14,.48,6.32,silver);
  mark([-3.85,n-.074],[-6.05,n-.074],3.97,1.40,.11);
  mark([w-.142,15.0],[w-.142,17.06],3.99,1.32,.11);
  for(const [u,v,ww,dd,ht] of site.ac){
   block(u,v,5.04+ht/2,ww,ht,dd,silver);
   for(let a=-ww*.38;a<ww*.42;a+=.16)block(u+a,v-dd/2-.025,5.05+ht/2,.066,ht*.69,.049,dark);
  }
 });
 historic(()=>{
  // Low square-edged mansard, red molded tiles and gold ribs were a
  // characteristic McDonald’s exterior in the game's earlier decades.
  const lower=[w-.40,n-.44,e+.40,b+.44],upper=[w+1.25,n+1.17,e-1.25,b-1.17];
  const outer=rect(lower),inner=rect(upper),bottom=3.59,top=6.10;
  block(cx,cz,3.34,e-w+.80,.53,b-n+.88,red);
  slab(upper,top,roof);
  for(let i=0;i<4;i++){
   const j=(i+1)%4,a=outer[i],q=outer[j],a2=inner[i],q2=inner[j];
   multi([[...a,bottom],[...q,bottom],[...q2,top],[...a,bottom],[...q2,top],[...a2,top]],tile);
   strip(a,q,bottom,.14,.14,cream);
   const steps=Math.max(4,Math.round(Math.hypot(a[0]-q[0],a[1]-q[1])/.65));
   const lerp=(a,b,t)=>[a[0]+(b[0]-a[0])*t,a[1]+(b[1]-a[1])*t];
   for(let k=0;k<=steps;k++){
    const lo=lerp(a,q,k/steps),hi=lerp(a2,q2,k/steps);
    rod(lo,bottom+.014,hi,top+.014,k%4===0?.061:.021,k%4===0?gold:red);
   }
   for(const t of [.21,.42,.63,.84])strip(lerp(a,a2,t),lerp(q,q2,t),bottom+(top-bottom)*t+.012,.03,.038,red);
  }
  strip([-3.26,n-.49],[1.82,n-.49],3.34,.52,.09,red);
  face('sign',[1.78,n-.55],[-3.22,n-.55],3.34,.47);
 });
 const flag=site.flag;
 circ(flag.u,flag.v,.14,.35,.28,concrete);circ(flag.u,flag.v,flag.height/2,.083,flag.height,silver);
 const orb=new T.IcosahedronGeometry(1,1);
 const ball=(a,b,y,ww,hh,dd,m)=>add(orb,m,pos(a,b,y),q(venturaYaw),new T.Vector3(ww,hh,dd));
 ball(flag.u,flag.v,flag.height,.115,.115,.115,gold);
 // A folded mesh gives the static flag a silhouette from either side. Its
 // canton stays beside the pole on the face seen from Ventura.
 const fv=[],uv=[],[fx,fy,fw,fh]=cells.flag;
 function flagVertex(t,down){
  const wave=Math.sin(t*9+.35)*(Math.min(t*2.8,1)*.24);
  return [flag.u-.05-2.78*t,flag.v+wave+.08*down,flag.height-.18-1.48*down-.23*t-.24*Math.sin(t*2.4)];
 }
 for(let j=0;j<12;j++)for(const [a,y] of [[j/12,0],[(j+1)/12,0],[(j+1)/12,1],[j/12,0],[(j+1)/12,1],[j/12,1]]){
  fv.push(flagVertex(a,y));uv.push([(fx+1+a*(fw-2))/1024,1-(fy+1+y*(fh-2))/1024]);
 }
 multi(fv,flagMat,uv);
 // Tall California fan palms form a rear silhouette. A smaller cluster,
 // stones and radiating yucca blades fill the flag island at the street.
 for(const [u,v,h] of site.palms){
  const tall=h>7,dx=tall?.27:.13,dv=.11;
  rod([u,v],.12,[u+dx,v+dv],h,tall?.205:.16,bark);
  for(let j=0;j<4;j++)circ(u+dx,v+dv,h-.40+j*.1,tall?.25:.18,.048,bark);
  const verts=[[],[]];
  for(let j=0;j<16;j++){
   const ang=j*2.399+u*.24,sx=Math.cos(ang),sz=Math.sin(ang),length=(tall?1.57:1.30)*(.77+.25*Math.abs(Math.cos(j*2.17)));
   const blade=(t,side,y)=>[u+dx+length*t*sx-side*sz,v+dv+length*t*sz+side*sx,h+y];
   const center=blade(0,0,0),middle=blade(.62,0,.15),end=blade(1,0,-.54);
   const a=blade(.6,.29,.068),b=blade(.6,-.29,.068);
   verts[j%2].push(center,a,middle,center,middle,b);
   for(let k=-3;k<3;k++){
    const f=k/3,f2=(k+1)/3,base=blade(.55,f*.25,.088);
    const tip=blade(.99-Math.abs(f)*.09,f*.40,-.53+.25*Math.abs(f)),next=blade(.55,f2*.25,.088);
    verts[j%2].push(base,tip,next);
   }
   verts[j%2].push(middle,blade(.82,.085,-.27),end);
  }
  multi(verts[0],leaf);multi(verts[1],leafLight);
 }
 for(const [u,v,sz] of [[-.26,6.23,.61],[2.14,6.8,.55],[6.36,7.67,.66],[7.45,6.05,.52],[-7.56,4.50,.44],[-5.88,3.91,.50],[-10.2,10.13,.44]])
  ball(u,v,.22,sz,.40*sz,sz*.78,boulder);
 for(const [u,v,sz] of [[2,5.65,.62],[-.34,7.15,.64],[5.30,6.39,.67],[-6.9,5.4,.44]]){
  const blades=[];
  for(let j=0;j<12;j++){
   const a=j*2.399,cu=Math.cos(a),cv=Math.sin(a);
   blades.push([u-.058*cv,v+.058*cu,.13],[u+.058*cv,v-.058*cu,.13],[u+cu*sz,v+cv*sz,.40+sz*(j%3)*.24]);
  }multi(blades,leafLight);
 }
 orb.dispose();arch.dispose();
}
