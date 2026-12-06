import * as T from './vendor/three.module.min.js';
import {blockbusterVideo as site} from './blockbuster-video-plan.mjs';

// Classic torn-ticket sign, based on surviving store signs rather than a
// rectangular substitute. The custom chamfered glyphs do not depend on fonts.
// Reference: https://propstoreauction.com/lot-details/index/catalog/525/lot/209219/538-Light-Up-Blockbuster-Video-Store-Ticket-Stub-Sign-BLOCKBUSTER
const ticket=[[.02,.02],[.98,.02],[.98,.11],[.945,.19],[.98,.27],[.945,.35],[.98,.43],[.945,.51],[.98,.59],[.945,.67],[.98,.75],[.945,.83],[.98,.91],[.98,.98],[.02,.98],[.02,.68],[.055,.655],[.077,.61],[.085,.55],[.085,.45],[.077,.39],[.055,.345],[.02,.32]];
const glyphs={
 B:[[[0,0],[58,0],[70,12],[70,57],[58,69],[70,81],[70,128],[58,140],[0,140]],[[21,21],[21,58],[48,58],[49,57],[49,22]],[[21,80],[21,119],[48,119],[49,118],[49,81]]],
 L:[[[0,0],[22,0],[22,118],[70,118],[70,140],[0,140]]],
 O:[[[12,0],[58,0],[70,12],[70,128],[58,140],[12,140],[0,128],[0,12]],[[22,22],[22,118],[48,118],[48,22]]],
 C:[[[12,0],[70,0],[70,22],[22,22],[22,118],[70,118],[70,140],[12,140],[0,128],[0,12]]],
 K:[[[0,0],[22,0],[22,53],[46,0],[70,0],[39,68],[70,140],[46,140],[22,84],[22,140],[0,140]]],
 U:[[[0,0],[22,0],[22,118],[48,118],[48,0],[70,0],[70,128],[58,140],[12,140],[0,128]]],
 S:[[[12,0],[70,0],[70,22],[22,22],[22,57],[58,57],[70,69],[70,128],[58,140],[0,140],[0,118],[48,118],[48,80],[12,80],[0,68],[0,12]]],
 T:[[[0,0],[70,0],[70,22],[46,22],[46,140],[24,140],[24,22],[0,22]]],
 E:[[[0,0],[70,0],[70,22],[22,22],[22,57],[59,57],[59,79],[22,79],[22,118],[70,118],[70,140],[0,140]]],
 R:[[[0,0],[58,0],[70,12],[70,68],[59,80],[70,140],[46,140],[35,81],[22,81],[22,140],[0,140]],[[22,22],[22,59],[48,59],[48,22]]],
 V:[[[0,0],[22,0],[35,104],[48,0],[70,0],[49,140],[21,140]]],
 I:[[[15,0],[55,0],[55,20],[46,20],[46,120],[55,120],[55,140],[15,140],[15,120],[24,120],[24,20],[15,20]]],
 D:[[[0,0],[51,0],[70,19],[70,121],[51,140],[0,140]],[[22,22],[22,118],[43,118],[48,113],[48,27],[43,22]]]
};
function path(g,points,w,h){g.beginPath();points.forEach(([x,y],i)=>i?g.lineTo(x*w,y*h):g.moveTo(x*w,y*h));g.closePath()}
function ticketArtwork(g,w,h){
 g.clearRect(0,0,w,h);path(g,ticket,w,h);g.fillStyle='#ffda00';g.fill();
 g.save();g.translate(w*.021,h*.046);g.scale(.958,.908);path(g,ticket,w,h);g.fillStyle='#064bb7';g.fill();g.restore();
 function word(text,x,y,width,height){
  const gap=8,total=text.length*70+(text.length-1)*gap;
  g.save();g.translate(x,y);g.scale(width/total,height/140);g.fillStyle='#ffda00';
  [...text].forEach((letter,i)=>{
   g.save();g.translate(i*(70+gap),0);g.beginPath();
   for(const loop of glyphs[letter]){loop.forEach(([xx,yy],j)=>j?g.lineTo(xx,yy):g.moveTo(xx,yy));g.closePath()}
   g.fill('evenodd');g.restore();
  });g.restore();
 }
 word('BLOCKBUSTER',w*.115,h*.20,w*.765,h*.335);
 word('VIDEO',w*.345,h*.62,w*.33,h*.20);
}
const filmNames=['BACK TO THE FUTURE','GHOSTBUSTERS','STAR WARS','THE GOONIES','THE KARATE KID','RAIDERS'];
function cassetteArtwork(g,w,h){
 g.fillStyle='#0b346c';g.fillRect(0,0,w,h);const cell=w/filmNames.length;
 filmNames.forEach((title,i)=>{
  const x=i*cell;g.fillStyle=['#172c4b','#24292e','#191a25','#30433d','#a64336','#9d7143'][i];g.fillRect(x+3,3,cell-6,h-6);
  g.fillStyle=['#d19d53','#d05443','#d4ce97','#a8b882','#e4d7af','#d5aa64'][i];
  g.beginPath();g.moveTo(x+cell*.18,h*.67);g.lineTo(x+cell*.51,h*.19);g.lineTo(x+cell*.84,h*.67);g.fill();
  g.fillStyle='#111825';g.fillRect(x+cell*.24,h*.43,cell*.52,h*.10);
  g.fillStyle='#e7d39d';g.textAlign='center';g.font='bold 22px Arial';
  const parts=title==='BACK TO THE FUTURE'?['BACK TO','THE FUTURE']:title==='THE KARATE KID'?['THE KARATE','KID']:title.split(' ');
  parts.forEach((line,j)=>g.fillText(line,x+cell/2,h*(.77+j*.064),cell*.90));
  g.fillStyle='#f1c82e';g.fillRect(x+3,3,cell-6,h*.055);g.fillStyle='#173d76';g.font='bold 11px Arial';g.fillText('VHS',x+cell/2,h*.044);
 });
}
export function buildBlockbusterVideo({material,box,panel,beam,cylinder,shape,add,at,canvasMap}){
 const {point,shell:[w,n,e,b],racks,sign}=site,yaw=Math.PI-Math.atan(.06),up=new T.Vector3(0,1,0);
 const mat=(name,color,opts={})=>material('Blockbuster '+name,color,opts);
 const blue=mat('royal blue fascia',0x064bb7,{roughness:.78}),yellow=mat('golden yellow trim',0xffda00,{roughness:.78});
 const pale=mat('stucco shell',0xd8d5c6,{roughness:.91,side:T.DoubleSide}),brick=mat('brick base',0x947565,{roughness:.94});
 const navy=mat('dark blue shelf sides',0x123c70,{roughness:.65}),white=mat('warm white shelves',0xe1dfc9,{roughness:.72});
 const dark=mat('aluminum door frames',0x334047,{roughness:.45,metalness:.36}),steel=mat('return slot steel',0x909d9e,{metalness:.54,roughness:.38});
 const glass=mat('clear storefront glazing',0xa3bfc9,{transparent:true,opacity:.16,depthWrite:false,roughness:.18,side:T.DoubleSide});
 const sidewalk=mat('concrete sidewalk',0xc2bfb1,{roughness:.94}),seam=mat('pavement joints',0x8a8d84,{roughness:.95});
 const roofMat=mat('roof membrane',0x94978c,{roughness:.95,side:T.DoubleSide}),ceiling=mat('acoustic ceiling',0xd5d8ca,{roughness:.92,side:T.DoubleSide});
 const lamp=mat('ceiling fluorescent strips',0xfff6d9,{emissive:0xffefc7,emissiveIntensity:.72,roughness:.5});
 const carpetMap=canvasMap(128,128,(g,W,H)=>{g.fillStyle='#3e6575';g.fillRect(0,0,W,H);for(let i=0;i<1800;i++){g.fillStyle=i%2?'rgba(158,171,139,.13)':'rgba(12,42,61,.16)';g.fillRect(i*37%W,i*67%H,2,1)}});
 const carpet=mat('blue patterned carpet',0xffffff,{map:carpetMap,roughness:1});
 // The backlit acrylic keeps its solid royal blue and yellow ink in every
 // atmosphere. White emissive light had washed the dark blue into pale gray.
 const ticketMap=canvasMap(1024,384,ticketArtwork);
 const ticketInk=new T.MeshBasicMaterial({name:'Blockbuster classic ticket face',map:ticketMap,alphaTest:.15,toneMapped:false});
 const vhsMap=canvasMap(768,256,cassetteArtwork),vhsInk=mat('VHS jacket atlas',0xffffff,{map:vhsMap,roughness:.75,emissive:0xffffff,emissiveIntensity:.11,side:T.DoubleSide});
 const block=(u,v,y,ww,h,d,m)=>box(point(u,v),y,ww,h,d,m,yaw);
 const rod=(u,v,y,eu,ev,ey,r,m,rect=false)=>beam(point(u,v),y,point(eu,ev),ey,r,m,rect);
 const floor=(ww,nn,ee,bb,y,m)=>shape([[ww,nn],[ee,nn],[ee,bb],[ww,bb]].map(p=>point(...p)),[],y,m);
 function surface(points,indices,m,uv){
  const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(points.flatMap(([u,v,y])=>at(point(u,v),y).toArray()),3));
  if(uv)g.setAttribute('uv',new T.Float32BufferAttribute(uv.flat(),2));g.setIndex(indices);g.computeVertexNormals();add(g,m);g.dispose();
 }
 function art(a,b,y,h,m,uv=[0,1]){surface([[...a,y-h/2],[...b,y-h/2],[...b,y+h/2],[...a,y+h/2]],[0,1,2,0,2,3],m,[[uv[0],0],[uv[1],0],[uv[1],1],[uv[0],1]])}
 function label(text,u,v,y,width,height,paper='#0953a1',ink='#ffdb36'){
  const tex=canvasMap(768,128,(g,W,H)=>{g.fillStyle=paper;g.fillRect(0,0,W,H);g.textAlign='center';g.textBaseline='middle';g.font='bold 70px Arial';g.fillStyle=ink;g.fillText(text,W/2,H*.54,W*.95)});
  const m=mat(text+' lettering',0xffffff,{map:tex,roughness:.66,emissive:0xffffff,emissiveIntensity:.18});
  art([u-width/2,v],[u+width/2,v],y,height,m);
 }
 floor(...site.lotLocal,.004,sidewalk);
 for(const v of [.1,2.0,4.0])panel(point(-6.45,v),point(6.45,v),.012,.008,.02,seam);
 for(const u of [-6,-3,0,3,6])panel(point(u,.1),point(u,4.0),.012,.008,.02,seam);
 floor(w,n,e,b,.009,carpet);
 for(const u of [w,e])block(u,(n+b)/2,2.25,.24,4.5,b-n,pale);
 block(0,b,2.25,e-w,4.5,.24,pale);
 for(const [a,z] of [[w,-site.doorHalf],[site.doorHalf,e]]){
  block((a+z)/2,n,.23,z-a,.46,.23,brick);
  block((a+z)/2,n,1.75,z-a,2.56,.045,glass);
  for(let u=a;u<z+.01;u+=1.35)block(u,n-.045,1.75,.054,2.64,.07,dark);
  block((a+z)/2,n-.04,.47,z-a,.07,.08,dark);block((a+z)/2,n-.04,3.05,z-a,.085,.08,dark);
 }
 for(const u of [-site.doorHalf,site.doorHalf])block(u,n,1.52,.095,3.04,.12,dark);
 block(0,n-.015,3.78,e-w,1.44,.27,blue);
 block(0,n-.17,4.47,e-w+.12,.065,.36,yellow);
 floor(w-.08,n-.08,e+.08,b+.08,site.roof,roofMat);
 floor(w+.13,n+.05,e-.13,b-.13,site.ceiling,ceiling);
 for(let v=n+1.25;v<b;v+=1.25)panel(point(w+.13,v),point(e-.13,v),site.ceiling-.003,.008,.016,seam);
 for(const u of [-4.6,-2.3,0,2.3,4.6])panel(point(u,n+.1),point(u,b-.13),site.ceiling-.003,.008,.016,seam);
 for(const u of [-3.9,0,3.9])for(const v of [7.2,12.2,17.2])block(u,v,3.80,.20,.06,1.75,lamp);
 const [hw,hn,he,hb]=site.hvac;block((hw+he)/2,(hn+hb)/2,(site.roof+site.hvacTop)/2,he-hw,site.hvacTop-site.roof,hb-hn,steel);
 for(let v=hn+.1;v<hb;v+=.15)block((hw+he)/2,v,site.hvacTop+.004,he-hw-.15,.008,.04,dark);
 // Continuous blue awning and thin yellow lip retain the old video-store silhouette.
 const [aw,af,ae,ab]=site.awning;
 surface([[aw,af,3.19],[ae,af,3.19],[ae,ab,3.57],[aw,ab,3.57]],[0,1,2,0,2,3],blue);
 block(0,af,3.12,ae-aw,.20,.13,blue);block(0,af-.02,3.025,ae-aw,.04,.14,yellow);
 for(const u of [-5.7,5.7])rod(u,ab,3.48,u,af,3.13,.035,dark);
 label('VIDEO RENTALS',0,af-.071,3.14,4.6,.16);
 // The actual sign body is cut to the ticket outline, including its scallops.
 const shapeSign=new T.Shape(ticket.map(([x,y])=>new T.Vector2((x-.5)*sign.width,(.5-y)*sign.height)));
 const signGeo=new T.ExtrudeGeometry(shapeSign,{depth:sign.depth,steps:1,bevelEnabled:false});
 // The printed acrylic front is the housing's actual front cap, not a decal
 // placed almost coplanar over a second solid yellow cap. Split those cap
 // triangles into their own material and give them normalized artwork UVs.
 const pos=signGeo.getAttribute('position'),front=[],housing=[];
 for(let i=0;i<pos.count;i+=3){
  const dest=[0,1,2].every(j=>Math.abs(pos.getZ(i+j)-sign.depth)<1e-6)?front:housing;
  dest.push(i,i+1,i+2);
 }
 const faceGeo=signGeo.clone(),faceUV=[];
 for(let i=0;i<pos.count;i++)faceUV.push(pos.getX(i)/sign.width+.5,pos.getY(i)/sign.height+.5);
 faceGeo.setAttribute('uv',new T.Float32BufferAttribute(faceUV,2));faceGeo.setIndex(front);faceGeo.clearGroups();
 signGeo.setIndex(housing);signGeo.clearGroups();
 const signAt=at(point(sign.u,sign.v),(sign.bottom+sign.top)/2),signYaw=new T.Quaternion().setFromAxisAngle(up,yaw);
 add(signGeo,yellow,signAt,signYaw);add(faceGeo,ticketInk,signAt,signYaw);signGeo.dispose();faceGeo.dispose();
 // Return hatch beside the glass entry is a recognizable late-night detail.
 block(1.78,n-.145,1.05,.70,.76,.16,steel);block(1.78,n-.235,1.20,.53,.12,.035,dark);
 label('RETURNS',1.78,n-.263,1.48,.77,.16,'#e0d9a8','#154b87');
 label('BE KIND · REWIND',-3.20,n-.081,2.69,3.25,.30);
 label('MOVIES · GAMES',3.48,n-.081,2.69,3.15,.30);
 label('NEW RELEASES',0,b-.255,2.75,8.5,.44);
 // A pair of double-sided VHS gondolas flank the clear center aisle. Six
 // jacket designs are repeated in the shared atlas to keep the model light.
 racks.forEach((r,ri)=>{
  const front=r.v-r.depth/2,back=r.v+r.depth/2;
  block(r.u,r.v,.07,r.width+.06,.14,r.depth,navy);
  block(r.u,r.v,.88,.10,1.46,r.depth,navy);
  for(const end of [front,back])block(r.u,end,.87,r.width,1.46,.12,navy);
  for(const y of [.28,.68,1.08,1.48]){
   block(r.u,r.v,y,r.width,.055,r.depth,white);
   for(let j=0;j<19;j++)for(const side of [-1,1]){
    const v=front+.23+j*.38,u=r.u+side*(r.width/2-.065),i=(j+ri*2+Math.round(y*10))%6;
    block(u,v,y+.18,.075,.30,.205,dark);
    const pu=u+side*.041,a=[pu,v+(side<0?-.1:.1)],b=[pu,v+(side<0?.1:-.1)];
    art(a,b,y+.18,.29,vhsInk,[i/6,(i+1)/6]);
   }
  }
  block(r.u,r.v,1.595,r.width+.035,.045,r.depth,yellow);
 });
 const [bw,bn,be,bb]=site.backShelf;
 block(0,(bn+bb)/2,1.10,be-bw,2.2,bb-bn,navy);
 for(const y of [.25,.70,1.15,1.60,2.05]){
  block(0,bn-.015,y,be-bw,.05,.42,white);
  for(let j=0;j<27;j++){
   const u=bw+.25+j*.40,i=j%6;block(u,bn-.055,y+.18,.23,.31,.055,dark);
   art([u-.115,bn-.086],[u+.115,bn-.086],y+.18,.30,vhsInk,[i/6,(i+1)/6]);
  }
 }
 const [cw,cn,ce,cb]=site.counter;
 block((cw+ce)/2,(cn+cb)/2,.52,ce-cw,1.04,cb-cn,blue);
 block((cw+ce)/2,(cn+cb)/2,1.09,ce-cw+.10,.10,cb-cn+.08,yellow);
 block(4.8,6.1,1.36,.43,.44,.41,dark);block(4.8,5.88,1.39,.34,.25,.018,navy);
 block(4.1,5.91,1.17,.55,.065,.26,white);
 label('CHECKOUT',4.38,cn-.063,.65,1.70,.30);
 // Front window display faces out to Ventura; it uses the same VHS artwork.
 for(const side of [-1,1]){
  const u=side*3.65;
  block(u,n+.32,.72,2.65,.12,.44,blue);
  for(let i=0;i<5;i++){
   const x=u-1.04+i*.52,index=(i+(side>0?1:0))%6;
   block(x,n+.30,1.03,.34,.49,.10,dark);
   art([x-.17,n+.244],[x+.17,n+.244],1.03,.48,vhsInk,[index/6,(index+1)/6]);
  }
 }
 return site;
}
