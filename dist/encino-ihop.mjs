import * as T from './vendor/three.module.min.js';
import {venturaYaw} from './road-grid.mjs';
import {encinoIhop as site} from './encino-ihop-plan.mjs';

function randomSequence(seed){
 return ()=>((seed=(Math.imul(seed,1664525)+1013904223)>>>0)/4294967296);
}
function blueShingles(g,w,h){
 const random=randomSequence(15635),rows=8,cols=6;
 g.fillStyle='#50839a';g.fillRect(0,0,w,h);
 for(let j=0;j<rows;j++)for(let i=-1;i<cols;i++){
  const x=(i+(j%2)*.5)*w/cols,y=j*h/rows,tone=Math.floor(random()*13);
  g.fillStyle='rgb('+(122+tone)+','+(184+tone)+','+(210+tone)+')';g.fillRect(x+1,y+1,w/cols-1,h/rows-2);
  g.fillStyle='rgba(220,244,246,.42)';g.fillRect(x+1,y+1,w/cols-2,1.7);
 }
}
function plankGrain(g,w,h){
 const random=randomSequence(4712);
 for(let i=0;i<18;i++){
  const left=i*w/18,t=Math.floor(random()*40);
  g.fillStyle='rgb('+(150+t)+','+(99+t*.74)+','+(59+t*.46)+')';g.fillRect(left,0,w/18+1,h);
  g.fillStyle='#845d43';g.fillRect(left,0,1.7,h);
  for(let j=0;j<12;j++){
   g.strokeStyle='rgba(84,45,23,'+(.05+random()*.13)+')';const x=left+random()*w/18,y=random()*h;
   g.beginPath();g.moveTo(x,y);g.quadraticCurveTo(x+2,y+27,x-.4,y+60+random()*49);g.stroke();
  }
 }
}
function blockwork(g,w,h){
 const random=randomSequence(1963);g.fillStyle='#928f7d';g.fillRect(0,0,w,h);
 for(let j=0;j<10;j++)for(let i=-1;i<4;i++){
  const t=Math.floor(random()*13);g.fillStyle='rgb('+(169+t)+','+(166+t)+','+(145+t)+')';
  g.fillRect((i+.5*(j%2))*w/4+1,j*h/10+1,w/4-2,h/10-2);
 }
}
function paintPylon(g,w,h){
 g.fillStyle='#e9dfbb';g.fillRect(0,0,w,h);g.fillStyle='#175888';g.fillRect(6,6,w-12,h-12);
 g.fillStyle='#226a9e';g.fillRect(11,11,w-22,h*.67);
 g.strokeStyle='#e6bd88';g.lineWidth=2;g.strokeRect(10,10,w-20,h-20);
 const cx=w*.5;
 g.strokeStyle='#f6e6c6';g.lineWidth=11;g.beginPath();g.moveTo(w*.17,h*.36);g.lineTo(cx,h*.14);g.lineTo(w*.83,h*.36);g.stroke();
 g.strokeStyle='#ba4238';g.lineWidth=6;g.stroke();
 g.textAlign='center';g.textBaseline='middle';g.font='900 '+Math.round(h*.445)+'px Arial, sans-serif';
 g.fillStyle='#113c66';g.fillText('IHOP',cx+2,h*.55+3,w*.76);g.fillStyle='#fff8de';g.fillText('IHOP',cx,h*.55,w*.76);
 g.fillStyle='#fff0ce';g.font='bold '+Math.round(h*.088)+'px Arial, sans-serif';g.fillText('INTERNATIONAL HOUSE OF PANCAKES',cx,h*.845,w*.89);
}
function paintGableLetters(g,w,h){
 g.textAlign='center';g.textBaseline='middle';g.font='900 '+Math.round(h*.78)+'px Arial, sans-serif';
 g.lineJoin='round';g.lineWidth=9;g.strokeStyle='#eeebd5';g.strokeText('IHOP',w*.5,h*.54,w*.91);
 g.fillStyle='#1c6998';g.fillText('IHOP',w*.50,h*.54,w*.91);
}
function paintHours(g,w,h){
 g.fillStyle='#faf0cf';g.fillRect(0,0,w,h);g.fillStyle='#ac4436';g.fillRect(5,5,w-10,h-10);
 g.textAlign='center';g.textBaseline='middle';g.fillStyle='#fff5de';g.font='bold '+Math.round(h*.50)+'px Arial, sans-serif';
 g.fillText('OPEN 24 HOURS',w*.5,h*.54,w*.92);
}
export function buildEncinoIhop({material,box,beam,cylinder,panel,shape,at,add,canvasMap}){
 const {point,walls:[w,n,e,s],roof:[rw,rn,re,rs],ridge,eave,peak,sign}=site;
 const name=(id,c,extra={})=>material('Encino IHOP '+id,c,extra);
 const tx=(w,h,draw,repeat=false)=>{const t=canvasMap(w,h,draw);if(repeat)t.wrapS=t.wrapT=T.RepeatWrapping;return t};
 const roofBlue=name('blue shingled roof',0xffffff,{map:tx(384,256,blueShingles,true),roughness:.79,side:T.DoubleSide});
 const cedar=name('cedar gable',0xffffff,{map:tx(384,384,plankGrain),side:T.DoubleSide,roughness:.81});
 const stone=name('cream masonry',0xffffff,{map:tx(256,256,blockwork,true),side:T.DoubleSide,roughness:.88});
 const frame=name('enamel burgundy fascia',0x924137),ivory=name('cream stucco',0xf4e6c8,{side:T.DoubleSide});
 const dark=name('dark frames and rails',0x36434a),metal=name('steel',0x85959b,{roughness:.42,metalness:.4});
 const lit=name('warm lamps',0xffe3a7,{emissive:0xf5bb79,emissiveIntensity:.30});
 const vinyl=name('diner booth upholstery',0x944a38),table=name('birch tabletops',0xc39466);
 const glass=name('smoked storefront glass',0x7cabb2,{side:T.DoubleSide,opacity:.25,transparent:true,depthWrite:false,roughness:.32});
 const blue=name('blue sign enamel',0x1d5272),asphalt=name('lot asphalt',0x656867),paving=name('warm concrete',0xc8bdab);
 const stripe=name('bay paint',0xe6dcbd),soil=name('planting soil',0x756750),leaf=name('olive hedges',0x596d51);
 const bark=name('palm bark',0x837563),palmLeaf=name('palm fronds',0x4d704c,{side:T.DoubleSide});
 const roadFace=name('blue roadside lettering',0xffffff,{map:tx(640,384,paintPylon),roughness:.42});
 const cutout=name('gable lettering',0xffffff,{map:tx(512,192,paintGableLetters),alphaTest:.40,transparent:true});
 const hours=name('24 hour plaque',0xffffff,{map:tx(320,96,paintHours)});
 const xyz=(u,v,y)=>at(point(u,v),y),up=new T.Vector3(0,1,0);
 const part=(u,v,y,width,h,depth,m)=>box(point(u,v),y,width,h,depth,m,venturaYaw);
 const rod=(u,v,y,eu,ev,ey,r,m,rect=false)=>beam(point(u,v),y,point(eu,ev),ey,r,m,rect);
 const line=(u,v,eu,ev,y,h,thick,m)=>panel(point(u,v),point(eu,ev),y,h,thick,m);
 function floor(w,n,e,s,y,m){shape([[w,n],[e,n],[e,s],[w,s]].map(p=>point(...p)),[],y,m)}
 function surf(points,uv,m){
  const indices=points.length===3?[0,1,2]:[0,1,2,0,2,3],g=new T.BufferGeometry();
  g.setAttribute('position',new T.Float32BufferAttribute(indices.flatMap(i=>xyz(...points[i]).toArray()),3));
  g.setAttribute('uv',new T.Float32BufferAttribute(indices.flatMap(i=>uv[i]),2));g.computeVertexNormals();add(g,m);g.dispose();
 }
 function art(a,b,y,h,m){
  const A=xyz(...a,y),B=xyz(...b,y),d=B.clone().sub(A),g=new T.PlaneGeometry(d.length(),h);
  add(g,m,A.add(B).multiplyScalar(.5),new T.Quaternion().setFromAxisAngle(up,-Math.atan2(d.z,d.x)));g.dispose();
 }
 const rectUV=[[0,0],[1,0],[1,1],[0,1]];
 const [lw,ln,le,ls]=site.lotLocal;
 floor(lw,ln,le,ls,.003,asphalt);floor(lw,ln,11.75,2.50,.009,paving);floor(18.75,ln,le,2.5,.009,paving);
 floor(w-.78,2.40,4.55,s+.65,.014,paving);floor(4.52,2.35,5.80,23.6,.014,paving);
 for(const v of [10.8,14.0,17.0,20.2,23.4])line(6.03,v,11.13,v,.015,.009,.078,stripe);
 for(const u of [-14.17,-11.15,-8.13,-5.11,-2.09,.93,3.95,6.97,9.99,13.01,16.03])line(u,29.55,u,34.38,.015,.009,.078,stripe);
 // Low windows along the long roof slope reveal seats, table edges and hanging lamps.
 floor(w,n,e,s,.077,paving);
 for(const u of [w,e]){
  part(u,(n+s)/2,.33,.20,.66,s-n,ivory);
  for(let v=n+.01;v<s;v+=2.3){
   const v1=Math.min(v+2.30,s),center=(v+v1)*.5;
   part(u,center,1.64,.045,1.99,v1-v,glass);part(u,v,1.57,.16,2.05,.095,dark);
  }
  part(u,(n+s)/2,2.62,.21,.19,s-n,ivory);
  part(u,(n+s)/2,3.09,.16,.82,s-n,ivory);
 }
 part(ridge,(n+s)/2,2.97,e-w,.12,s-n,ivory);
 part(ridge,s,1.66,e-w,3.31,.17,ivory);
 const [aw,an,ae,as]=site.annex;part((aw+ae)/2,(an+as)/2,1.56,ae-aw,3.12,as-an,ivory);
 part((aw+ae)/2,(an+as)/2,3.20,ae-aw+.24,.19,as-an+.23,metal);
 for(const u of [-6.25,-.17]){
  for(const v of [8.0,11.5,15.0,18.5,22]){
   part(u,v+.77,.65,1.85,1.1,.21,vinyl);part(u,v-.78,.65,1.85,1.1,.21,vinyl);
   part(u,v+.47,.34,1.79,.20,.5,vinyl);part(u,v-.48,.34,1.79,.20,.5,vinyl);
   part(u,v,.77,1.53,.095,.58,table);cylinder(point(u,v),.39,.075,.72,dark);
   if(v<22){rod(u,v,2.92,u,v,2.34,.025,dark);cylinder(point(u,v),2.28,.24,.17,lit,true)}
  }
 }
 // Two full roof planes meet at a single ridge. The lapped blue courses
 // continue around the prominent masonry chimney on the western slope.
 const roofUV=[[0,0],[4.8,0],[4.8,4.45],[0,4.45]];
 for(const edge of [rw,re]){
  surf([[edge,rn,eave],[edge,rs,eave],[ridge,rs,peak],[ridge,rn,peak]],roofUV,roofBlue);
  line(edge,rn,edge,rs,eave-.043,.14,.105,blue);
 }
 line(ridge,rn-.02,ridge,rs+.02,peak,.10,.17,blue);
 for(const v of [rn,rs]){
  const gableV=v===rn?n:s,half=(re-ridge)*(peak-2.67)/(peak-eave)-.05;
  surf([[ridge-half,gableV,2.67],[ridge+half,gableV,2.67],[ridge,gableV,peak-.09]],[[0,0],[1,0],[.5,1]],cedar);
  for(const edge of [rw,re]){
   rod(edge,v,eave,ridge,v,peak,.215,frame,true);
   rod(edge,v+(v===rn?.17:-.17),eave-.02,ridge,v+(v===rn?.17:-.17),peak-.06,.115,ivory,true);
  }
 }
 // Main glazed frontage, recessed double doors and small original-style marquee.
 part(ridge,n,2.68,e-w+.19,.20,.25,ivory);
 const doorU=-1.07,doorHalf=.92;
 for(const [a,b] of [[w,doorU-doorHalf],[doorU+doorHalf,e]]){
  part((a+b)/2,n,.38,b-a,.76,.21,ivory);part((a+b)/2,n,1.72,b-a,1.91,.048,glass);
  part((a+b)/2,n,1.71,.095,1.89,.12,dark);
 }
 for(const a of [w+.03,doorU-doorHalf,doorU,doorU+doorHalf,e-.03])part(a,n-.035,1.37,.105,2.70,.13,dark);
 for(const u of [doorU-.48,doorU+.48]){
  part(u,n,1.25,.84,2.47,.046,glass);part(u,n-.08,1.07,.70,.05,.09,metal);
 }
 art([ridge-2.00,n-.091],[ridge+2.00,n-.091],6.36,1.54,cutout);
 art([ridge-1.20,n-.113],[ridge+1.20,n-.113],3.58,.51,hours);
 const [cw,cn,ce,cs]=site.chimney,chimneyFaces=[
  [[cw,cn],[ce,cn]],[[ce,cn],[ce,cs]],[[ce,cs],[cw,cs]],[[cw,cs],[cw,cn]]];
 for(const [a,b] of chimneyFaces){
  const tiles=Math.hypot(a[0]-b[0],a[1]-b[1])*.71;
  surf([[...a,.08],[...b,.08],[...b,7.56],[...a,7.56]],[[0,0],[tiles,0],[tiles,3.0],[0,3.0]],stone);
 }
 const cu=(cw+ce)/2,cv=(cn+cs)/2;part(cu,cv,7.57,ce-cw+.17,.16,cs-cn+.19,paving);
 for(const v of [cv-.52,cv+.50]){part(cu,v,7.70,.67,.23,.50,dark);part(cu,v,7.86,.91,.10,.82,metal)}
 // Open split in the patio fence is directly on the axis of the double doors.
 for(const [a,b] of site.rails){
  const len=Math.hypot(b[0]-a[0],b[1]-a[1]),count=Math.ceil(len/.45);
  for(let j=0;j<=count;j++){
   const t=j/count,u=a[0]+t*(b[0]-a[0]),v=a[1]+t*(b[1]-a[1]);rod(u,v,.045,u,v,.99,.032,dark);
  }
  rod(...a,.98,...b,.98,.041,dark);rod(...a,.20,...b,.20,.027,dark);
 }
 // Blue pole sign hangs from a cantilever so its lettering faces both approaches.
 const [cx,cvSign]=sign.center,[du,dv]=sign.axis;
 const signPoint=(distance,offset=0)=>[cx+du*distance-dv*offset,cvSign+dv*distance+du*offset];
 const a=signPoint(-sign.width/2),b=signPoint(sign.width/2);
 const pole=sign.post;rod(...pole,.08,...pole,7.11,.125,blue);
 rod(...pole,7.03,...signPoint(1.63),7.03,.11,dark,true);
 for(const off of [-1.47,1.47])rod(...signPoint(off),7.03,...signPoint(off),6.83,.046,dark);
 line(...a,...b,5.91,1.95,.26,blue);
 // North-side parcel coordinates run into the lot; the first face looks southwest.
 art(signPoint(-sign.width/2,-.144),signPoint(sign.width/2,-.144),5.91,1.86,roadFace);
 art(signPoint(sign.width/2,.144),signPoint(-sign.width/2,.144),5.91,1.86,roadFace);
 const ball=new T.IcosahedronGeometry(1,1),q=new T.Quaternion(),prng=randomSequence(15635);
 const ellip=(u,v,y,sx,sy,sz,m)=>add(ball,m,xyz(u,v,y),q,new T.Vector3(sx,sy,sz));
 for(const [bw,bn,be,bs] of site.beds){
  floor(bw,bn,be,bs,.025,soil);
  for(let v=bn+.65;v<bs;v+=1.18)ellip((bw+be)/2,v,.42,.49,.37+prng()*.13,.86,leaf);
 }
 const [pu,pv]=site.palm;
 cylinder(point(pu,pv),.06,.66,.115,paving,true);cylinder(point(pu,pv),.12,.52,.05,soil,true);
 rod(pu,pv,.10,pu+.22,pv+.11,8.0,.17,bark);rod(pu+.22,pv+.11,8.0,pu+.12,pv+.19,10.82,.155,bark);
 for(let i=0;i<13;i++){
  const a=i*2.40,r=1.45+prng()*.40,x=Math.cos(a),v=Math.sin(a);
  const frond=(t,side,h)=>[pu+.12+t*x-side*v,pv+.19+t*v+side*x,h];
  surf([frond(0,0,10.81),frond(r*.53,-.18,11.14),frond(r,0,10.23),frond(r*.53,.18,11.12)],rectUV,palmLeaf);
  for(let j=1;j<=6;j++){
   const t=j/8,mid=10.82+Math.sin(t*Math.PI)*.34-.57*t;
   for(const k of [-1,1])surf([frond(r*t,0,mid),frond(r*(t+.15),k*.28,mid-.24),frond(r*(t+.13),k*.02,mid-.05)],[[0,0],[1,1],[0,1]],palmLeaf);
  }
 }
 ball.dispose();
}
