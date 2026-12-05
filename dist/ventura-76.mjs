import * as T from './vendor/three.module.min.js';
import {ventura76 as site} from './ventura-76-plan.mjs';

// Original lettering for the round sign. Keeping both numerals in one path
// gives the cream outline the same weight on the globe and the small badges.
function digits(g,x,y,w,h){
 g.save();g.translate(x,y);g.scale(w/160,h/100);
 g.lineJoin='round';g.lineWidth=8;g.strokeStyle='#fff8de';g.fillStyle='#113877';
 g.beginPath();
 g.moveTo(9,9);g.lineTo(84,9);g.lineTo(81,25);g.bezierCurveTo(62,44,49,65,39,90);
 g.lineTo(12,90);g.bezierCurveTo(22,65,36,43,53,29);g.lineTo(4,29);g.closePath();
 g.moveTo(142,6);g.bezierCurveTo(122,24,117,32,113,38);g.bezierCurveTo(136,28,157,40,153,61);
 g.bezierCurveTo(148,88,124,96,102,93);g.bezierCurveTo(72,90,67,70,78,46);
 g.bezierCurveTo(84,32,96,20,105,10);g.closePath();g.stroke();g.fill();
 g.beginPath();g.moveTo(127,58);g.bezierCurveTo(130,47,116,46,107,55);g.bezierCurveTo(96,67,100,78,111,76);
 g.bezierCurveTo(121,75,126,67,127,58);g.closePath();g.fillStyle='#f56a1b';g.fill();g.restore();
}
const regions={
 fascia:[4,4,1008,104],badge:[4,120,228,228],pump:[242,118,390,497],food:[4,629,665,116],
 window:[4,756,1007,259],price:[648,118,365,420],grade:[653,550,348,60]
};
function artwork(g){
 const rect=(c,x,y,w,h)=>{g.fillStyle=c;g.fillRect(x,y,w,h)};
 const circ=(c,x,y,r)=>{g.fillStyle=c;g.beginPath();g.arc(x,y,r,0,2*Math.PI);g.fill()};
 const word=(title,x,y,size,max,c,font='bold Arial')=>{
  g.font=font.replace(' ', ' '+size+'px ');g.fillStyle=c;g.textAlign='center';g.textBaseline='middle';g.fillText(title,x,y,max);
 };
 function cell(name,draw){const [x,y,w,h]=regions[name];g.save();g.translate(x,y);g.beginPath();g.rect(0,0,w,h);g.clip();draw(w,h);g.restore()}
 cell('badge',(w,h)=>{circ('#b53d19',w/2,h/2,h*.497);circ('#f56a1b',w/2,h/2,h*.478);digits(g,w*.112,h*.229,w*.775,h*.535)});
 cell('fascia',(w,h)=>{
  rect('#f2f1e7',0,0,w,h);
  g.beginPath();g.moveTo(5,h);g.bezierCurveTo(w*.27,h*.92,w*.40,h*.12,w*.59,h*.09);
  g.bezierCurveTo(w*.72,0,w*.85,0,w,0);g.bezierCurveTo(w*.77,0,w*.67,h*.17,w*.50,h*.72);
  g.bezierCurveTo(w*.37,h*1.12,w*.17,h,w*.05,h);g.fillStyle='#e85c21';g.fill();
  g.beginPath();g.moveTo(w*.27,h);g.bezierCurveTo(w*.47,h*.76,w*.55,h*.26,w*.78,h*.09);
  g.bezierCurveTo(w*.61,h*.32,w*.50,h*.95,w*.42,h);g.closePath();g.fillStyle='#21669a';g.fill();
  rect('#b6b9b5',0,0,w,3);rect('#d0cfc9',0,h-3,w,3);
 });
 cell('pump',(w,h)=>{
  rect('#dddcd5',0,0,w,h);rect('#aaaead',4,2,w-8,h-4);rect('#e8e7db',12,7,w-24,h-16);
  rect('#343f45',18,18,w-36,65);word('UNLEADED',w/2,51,40,w*.76,'#f5f3e8');
  rect('#646b67',45,97,266,157);rect('#ced4b8',53,106,250,138);
  for(const [j,name,val] of [[0,'SALE','19.40'],[1,'GALLONS','10.000']]){
   word(name,105,137+54*j,18,88,'#323e32');word(val,216,137+54*j,40,145,'#273329','bold monospace');
  }
  rect('#c0bfb3',38,275,135,62);rect('#343634',55,295,95,11);
  for(let j=0;j<3;j++)for(let k=0;k<4;k++)rect('#555e5a',225+24*k,266+j*20,18,14);
  rect('#193457',0,354,w,19);rect('#f26a21',0,375,w,h-375);digits(g,w*.35,389,w*.33,82);
 });
 cell('food',(w,h)=>{rect('#e8e6db',0,0,w,h);word('Food Mart',w/2+3,h*.56,94,w*.93,'#acb0aa');word('Food Mart',w/2,h*.52,94,w*.93,'#be372e')});
 cell('price',(w,h)=>{
  rect('#353b43',0,0,w,h);
  for(const [i,label] of ['Regular','Plus','Premium'].entries()){
   const y=9+i*136;rect(i===1?'#284c82':'#ba381f',7,y,w-14,48);word(label,w/2,y+25,37,w*.85,'#fffae8');
   rect('#e4ded0',7,y+50,w-14,77);word(['87','89','91'][i],w*.35,y+89,63,w*.40,'#263648');
   word('OCTANE',w*.73,y+90,25,w*.38,'#263648');
  }
 });
 cell('grade',(w,h)=>{rect('#3a4750',0,0,w,h);for(let i=0;i<3;i++){rect(['#e7bd51','#cb6d35','#a9c286'][i],10+115*i,5,99,h-10);word(['87','89','91'][i],59+115*i,30,42,80,'#242e39')}});
 cell('window',(w,h)=>{
  const grad=g.createLinearGradient(0,0,0,h);grad.addColorStop(0,'#66858b');grad.addColorStop(.33,'#4f645f');grad.addColorStop(1,'#393a31');g.fillStyle=grad;g.fillRect(0,0,w,h);
  for(let row=0;row<3;row++){
   for(let j=0;j<35;j++){const xx=9+j*29,yy=96+row*51,hh=20+(j*13+row*7)%21;
    rect(['#af7651','#aeab76','#a25745','#6a8990','#999c85'][(j*3+row)%5],xx,yy-hh,19,hh);
    rect('#c9c1a6',xx+2,yy-hh*.58,15,3);
   }
   rect('#c3bfb0',0,95+row*51,w,5);
  }
  for(const x of [67,498]){g.beginPath();g.moveTo(x,7);g.lineTo(x+92,7);g.lineTo(x+202,h-8);g.lineTo(x+148,h-8);g.closePath();g.fillStyle='rgba(155,193,194,.19)';g.fill()}
 });
}
export function buildVentura76({material,box,panel,beam,cylinder,shape,add,at,canvasMap}){
 const {point,canopyBottom,canopyTop,store,islands,sign}=site;
 const material76=(name,color,props={})=>material('Ventura 76 '+name,color,props);
 const apron=material76('forecourt concrete',0xaba9a0),sidewalk=material76('sidewalk',0xc8c5b4),joint=material76('paving joints',0x98978e);
 const cream=material76('enamel',0xe9e7dc),grey=material76('galvanized aluminum',0xbcbfbc,{metalness:.23,roughness:.46}),charcoal=material76('charcoal',0x343e42);
 const orange=material76('safety rails',0xdc5420),darkRubber=material76('fuel hose',0x25292b),light=material76('recessed lighting',0xf9f3d6,{emissive:0xffefd0,emissiveIntensity:.7});
 const atlas=canvasMap(1024,1024,artwork);
 const printed=material76('forecourt graphics',0xffffff,{map:atlas,roughness:.65,emissive:0xffffff,emissiveMap:atlas,emissiveIntensity:.13});
 const emblem=material76('raised canopy badges',0xffffff,{map:atlas,alphaTest:.45,emissive:0xffffff,emissiveMap:atlas,emissiveIntensity:.24});
 const block=(u,v,y,w,h,d,m)=>box(point(u,v),y,w,h,d,m);
 const bar=(a,b,y,h,d,m)=>panel(point(...a),point(...b),y,h,d,m);
 const pipe=(a,ya,b,yb,r,m)=>beam(point(...a),ya,point(...b),yb,r,m,true);
 const post=(u,v,y,r,h,m)=>cylinder(point(u,v),y,r,h,m,true);
 const floor=(poly,y,m)=>shape(poly.map(p=>point(...p)),[],y,m);
 const north=new T.Vector3(0,1,0);
 function plate(key,a,b,y,h,m=printed){
  const s=at(point(...a),y),t=at(point(...b),y),g=new T.PlaneGeometry(s.distanceTo(t),h);
  const uv=g.attributes.uv,[u,v,w,d]=regions[key];
  for(let i=0;i<uv.count;i++)uv.setXY(i,(u+1+uv.getX(i)*(w-2))/1024,1-(v+1+(1-uv.getY(i))*(d-2))/1024);
  const rotation=new T.Quaternion().setFromAxisAngle(north,-Math.atan2(t.z-s.z,t.x-s.x));
  add(g,m,s.add(t).multiplyScalar(.5),rotation);g.dispose();
 }
 // Flush driveway cuts retain a continuous walkway across the station frontage.
 shape(site.lotOutline,[],.012,apron);
 floor([[-11.45,-.687],[11.45,.687],[11.45,2.19],[-11.45,.81]],.023,sidewalk);
 for(const [a,b] of [[-11.45,-10.75],[-2.9,2.5],[9.6,11.45]])bar([a,.06*a+.06],[b,.06*b+.06],.057,.105,.13,sidewalk);
 for(const v of [5.45,15.94,25.94])bar([-11.35,v],[11.35,v],.017,.009,.018,joint);
 for(const u of [-9.85,-2.40,5.30])bar([u,2],[u,27.95],.017,.009,.018,joint);
 const [w,n,e,s]=store,cx=(w+e)/2,cz=(n+s)/2;
 block(cx,cz,2.46,e-w,4.92,s-n,cream);block(cx,cz,4.94,e-w,.08,s-n,grey);
 block(cx,n-.03,3.31,e-w,.27,.22,charcoal);
 for(const [a,b] of [[w+.65,2.12],[4.84,e-.56]]){
  block((a+b)/2,n-.02,1.66,b-a,2.85,.083,charcoal);
  plate('window',[b-.06,n-.073],[a+.06,n-.073],1.64,2.63);
  for(let i=a+1.58;i<b-.12;i+=1.58)block(i,n-.085,1.69,.063,2.81,.092,grey);
 }
 block(3.49,n-.04,1.43,2.52,2.86,.12,charcoal);plate('window',[4.65,n-.112],[2.30,n-.112],1.48,2.66);
 for(const u of [2.30,3.48,4.65])block(u,n-.13,1.39,.05,2.77,.07,grey);
 for(const u of [3.37,3.62])block(u,n-.17,1.03,.035,.39,.067,cream);
 plate('food',[.9,n-.035],[-6.2,n-.035],4.10,.99);
 for(const v of [30.85,33.54]){block(w-.035,v,1.62,.09,2.16,2.36,charcoal);plate('window',[w-.09,v-1.10],[w-.09,v+1.10],1.63,1.97)}
 floor([[w-.3,n-1.6],[e+.3,n-1.6],[e+.3,n],[w-.3,n]],.05,sidewalk);
 for(const bounds of site.canopies){
  const [left,front,right,back]=bounds,mu=(left+right)/2,mv=(front+back)/2,W=right-left,D=back-front;
  block(mu,mv,(canopyBottom+canopyTop)/2,W,canopyTop-canopyBottom,D,cream);
  block(mu,mv,canopyTop-.037,W+.032,.074,D+.032,grey);
  block(mu,mv,canopyBottom+.053,W-.055,.106,D-.055,grey);
  const mid=(canopyBottom+canopyTop)/2;
  plate('fascia',[right,front-.013],[left,front-.013],mid,.68);
  plate('fascia',[left-.013,front],[left-.013,back],mid,.68);
  plate('fascia',[right+.013,back],[right+.013,front],mid,.68);
  const x=left+W*.24,z=front+D*.29;
  plate('badge',[x+.46,front-.036],[x-.46,front-.036],mid,.92,emblem);
  plate('badge',[left-.035,z-.45],[left-.035,z+.45],mid,.9,emblem);
  plate('badge',[right+.035,z+.45],[right+.035,z-.45],mid,.9,emblem);
  for(const side of [-1,1])for(const end of [-1,1]){
   const lx=mu+side*W*.29,lz=mv+end*D*.30;
   block(lx,lz,canopyBottom+.003,.53,.012,.34,charcoal);block(lx,lz,canopyBottom-.005,.42,.012,.23,light);
  }
 }
 for(const [u,v] of islands){
  const radius=.67,run=2.62;
  block(u,v,.095,2*radius,.19,2*run,sidewalk);
  for(const t of [-1,1])post(u,v+t*run,.095,radius,.19,sidewalk);
  block(u,v,canopyBottom/2,.49,canopyBottom,.45,grey);block(u,v,.41,.55,.61,.51,charcoal);
  for(const t of [-1,1]){
   const z=v+t*1.66;
   block(u,z,.81,.85,1.24,.75,cream);block(u,z,1.63,.875,.65,.78,grey);
   block(u,z,2.015,.98,.33,.94,charcoal);block(u,z,2.10,.98,.13,.94,cream);
   plate('grade',[u-.506,z-.424],[u-.506,z+.424],1.95,.16);
   plate('grade',[u+.506,z+.424],[u+.506,z-.424],1.95,.16);
   for(const face of [-1,1]){
    const x=u+face*.451,offset=face*.34;
    plate('pump',[x,z+offset],[x,z-offset],.999,1.52);
    // A short hose loop and a tilted nozzle hang beside each printed meter.
    const ax=u+face*.49,bx=u+face*.595;
    pipe([ax,z+.29],1.66,[bx,z+.39],1.46,.042,darkRubber);
    pipe([bx,z+.39],1.46,[bx,z+.39],.48,.04,darkRubber);
    pipe([bx,z+.39],.48,[bx,z+.22],.38,.04,darkRubber);
    pipe([bx,z+.22],.38,[ax,z+.205],1.16,.04,darkRubber);
    pipe([ax,z+.20],1.12,[bx,z+.14],1.32,.059,charcoal);
   }
   const bz=v+t*2.7;
   for(const side of [-1,1])pipe([u+side*.39,bz],.18,[u+side*.39,bz],.74,.049,orange);
   pipe([u-.39,bz],.74,[u+.39,bz],.74,.052,orange);
  }
 }
 const globeMap=canvasMap(1024,512,(g,W,H)=>{
  g.fillStyle='#f56a1b';g.fillRect(0,0,W,H);
  // These repeats wrap onto the orange sphere. Both traffic approaches see
  // their own upright mark, and the third faces the forecourt.
  for(const center of [.25,.614,.885,-.115,1.25])
   digits(g,(center-.115)*W,.302*H,.23*W,.39*H);
 });
 const globe=material76('illuminated orange globe',0xffffff,{map:globeMap,emissiveMap:globeMap,emissive:0xffffff,emissiveIntensity:.25,roughness:.37});
 post(sign.u,sign.v,.10,.31,.20,grey);
 post(sign.u,sign.v,3.11,.138,6.13,grey);
 post(sign.u,sign.v,sign.centerY-sign.r+.045,.36,.15,cream);
 const sphere=new T.SphereGeometry(sign.r,40,24);add(sphere,globe,at(sign.p,sign.centerY));sphere.dispose();
 block(sign.u,sign.v,2.79,1.25,1.62,.15,grey);
 plate('price',[sign.u+.56,sign.v-.084],[sign.u-.56,sign.v-.084],2.79,1.49);
 plate('price',[sign.u-.56,sign.v+.084],[sign.u+.56,sign.v+.084],2.79,1.49);
}
