import * as T from './vendor/three.module.min.js';
import {venturaYaw} from './road-grid.mjs';
import {mulberryPizza as site} from './mulberry-pizza-plan.mjs';

// These canvases redraw the photographed identity and street furnishings.
// They share the exterior's geometry batches and add no lights or animations.
function logoArtwork(g,w,h){
 g.fillStyle='#fffdf0';g.fillRect(0,0,w,h);
 const label=(text,x,y,size,color,width,font='Arial')=>{
  g.save();g.fillStyle=color;g.font=size+'px '+font;g.textAlign='center';g.textBaseline='middle';
  if(width){g.translate(x,y);g.scale(width/g.measureText(text).width,1);g.fillText(text,0,0)}else g.fillText(text,x,y);g.restore();
 };
 label('MULBERRY',w*.51,h*.218,h*.33,'#287e43',w*.44,'Arial');
 label('PIZZERIA',w*.51,h*.523,h*.27,'#d34440',w*.76,'Arial Black, Arial');
 label('STREET',w*.51,h*.80,h*.32,'#287e43',w*.40,'Arial');
 label('Richie',w*.135,h*.145,h*.105,'#272b27',w*.19,'cursive');
 label('Palmer’s',w*.17,h*.28,h*.10,'#272b27',w*.22,'cursive');
 label('EST. 1991',w*.215,h*.741,h*.047,'#b43f38',w*.14,'Georgia');
 label('of Beverly',w*.80,h*.79,h*.077,'#222a27',w*.22,'italic Georgia');
 label('Hills',w*.815,h*.883,h*.079,'#222a27',w*.13,'italic Georgia');
 g.strokeStyle='#202924';g.lineWidth=h*.014;
 for(const [x0,x1,y] of [[.13,.29,.365],[.73,.90,.365],[.13,.29,.68],[.73,.90,.68]]){
  g.beginPath();g.moveTo(w*x0,h*y);g.lineTo(w*x1,h*y);g.stroke();
 }
}
function storefrontArtwork(g,w,h){
 const wash=g.createLinearGradient(0,0,0,h);wash.addColorStop(0,'#253d36');wash.addColorStop(.50,'#34453a');wash.addColorStop(1,'#76614c');
 g.fillStyle=wash;g.fillRect(0,0,w,h);
 // A shallow, shaded pizza counter is readable through the real black frame.
 g.fillStyle='#a6a299';g.fillRect(0,h*.68,w,h*.06);
 g.fillStyle='#553a2c';g.fillRect(0,h*.74,w,h*.26);
 for(let x=0;x<w;x+=27){g.fillStyle='#79533c';g.fillRect(x,h*.75,2,h*.25)}
 for(let i=0;i<5;i++){
  const x=w*(.06+i*.19);
  g.fillStyle='#ded9bd';g.fillRect(x,h*.09,w*.14,h*.25);
  g.fillStyle='#3e704b';g.fillRect(x,h*.09,w*.14,h*.037);
  g.fillStyle='#635b49';for(let row=0;row<6;row++)g.fillRect(x+w*.013,h*(.15+row*.028),w*(row%2?.105:.08),h*.007);
 }
 for(let i=0;i<7;i++){
  const x=w*(.075+i*.14),y=h*.66;
  g.fillStyle='#b5b5a5';g.beginPath();g.ellipse(x,y,w*.059,h*.022,0,0,Math.PI*2);g.fill();
  g.fillStyle='#bd8d4d';g.beginPath();g.ellipse(x,y-h*.01,w*.050,h*.018,0,0,Math.PI*2);g.fill();
  g.fillStyle='#b44931';for(let p=0;p<4;p++){g.beginPath();g.ellipse(x+w*(p-1.5)*.019,y-h*.013,w*.005,h*.006,0,0,Math.PI*2);g.fill()}
 }
 g.fillStyle='rgba(171,207,205,.14)';
 for(const x of [-w*.1,w*.24,w*.69]){g.beginPath();g.moveTo(x,0);g.lineTo(x+w*.075,0);g.lineTo(x+w*.4,h);g.lineTo(x+w*.325,h);g.fill()}
}
export function buildMulberryPizza({material,box,panel,beam,cylinder,shape,add,at,canvasMap}){
 const {point,shell:[w,f,e,b],roof,awning,tables,chairs,palm,blade}=site;
 const named=(id,color,options)=>material('Mulberry Street '+id,color,options);
 const wall=named('warm stucco facade',0xc5b49c),side=named('sidewall stucco',0xd3c9b7),pier=named('terracotta piers',0xac7353);
 const concrete=named('city sidewalk',0xbcbcb1),seam=named('paving joints',0x93968b),coping=named('pale parapet edge',0xe1dfd2);
 const iron=named('black steel',0x26332d,{metalness:.45,roughness:.46}),glassFrame=named('storefront frames',0x253d35,{metalness:.35,roughness:.44});
 const roofMat=named('roof membrane',0x8b8c80),ivory=named('awning ivory',0xf1f0da,{side:T.DoubleSide,roughness:.88});
 const green=named('awning green',0x285c3e,{side:T.DoubleSide,roughness:.88}),wood=named('table edge',0x653b2d);
 const signMap=canvasMap(1024,512,logoArtwork),signMat=named('pizzeria logo',0xffffff,{map:signMap,emissiveMap:signMap,emissive:0xffffff,emissiveIntensity:.20,side:T.DoubleSide});
 const windowMap=canvasMap(1024,384,storefrontArtwork),windows=named('pizza counter behind glazing',0xffffff,{map:windowMap,roughness:.28,emissive:0x9e9d75,emissiveIntensity:.10,side:T.DoubleSide});
 const clothMap=canvasMap(256,256,(g,W,H)=>{
  g.fillStyle='#efe4cb';g.fillRect(0,0,W,H);const step=W/12;
  for(let y=0;y<12;y++)for(let x=0;x<12;x++){
   g.fillStyle=(x+y)%2?'#b84442':'#fff2dc';g.fillRect(x*step,y*step,step,step);
   g.fillStyle='rgba(139,37,37,.12)';g.fillRect(x*step,y*step+step*.44,step,step*.12);
  }
 });
 const cloth=named('red white checkered tablecloth',0xffffff,{map:clothMap,roughness:.92,side:T.DoubleSide});
 const block=(u,v,y,sw,hh,dd,mat)=>box(point(u,v),y,sw,hh,dd,mat,venturaYaw);
 const rod=(u,v,y,a,b,h,r,m)=>beam(point(u,v),y,point(a,b),h,r,m);
 const rect=([a,n,c,d])=>[[a,n],[c,n],[c,d],[a,d]].map(p=>point(...p));
 const vtx=(u,v,y)=>at(point(u,v),y);
 function surface(verts,indices,mat,uv){
  const geo=new T.BufferGeometry();geo.setAttribute('position',new T.Float32BufferAttribute(verts.flatMap(p=>p.toArray()),3));
  if(uv)geo.setAttribute('uv',new T.Float32BufferAttribute(uv.flat(),2));
  geo.setIndex(indices);geo.computeVertexNormals();add(geo,mat);geo.dispose();
 }
 function face(a,b,y,h,mat){
  surface([vtx(...a,y-h/2),vtx(...b,y-h/2),vtx(...b,y+h/2),vtx(...a,y+h/2)],[0,1,2,0,2,3],mat,[[0,0],[1,0],[1,1],[0,1]]);
 }
 shape(site.lotOutline,[],.012,concrete);
 for(let u=-7.3;u<7.2;u+=2.45)panel(point(u,.12),point(u,f-.08),.018,.008,.019,seam);
 panel(point(-7.6,.065),point(7.4,.065),.035,.07,.12,coping);
 // The flat-roof shop is modest in width. A recessed black-framed front and
 // terracotta pilasters reproduce the reference's little restaurant frontage.
 block(0,(f+b)/2,roof/2,e-w,roof,b-f,side);
 block(0,f-.015,4.35,e-w,2.55,.16,wall);
 for(const u of [w+.17,e-.17])block(u,f-.105,2.75,.34,5.50,.27,pier);
 block(0,(f+b)/2,roof-.10,e-w+.16,.20,b-f+.16,coping);
 block(0,(f+b)/2,roof-.065,e-w-.38,.08,b-f-.38,roofMat);
 block(0,f-.145,1.55,e-w-.66,3.10,.12,glassFrame);
 face([e-.37,f-.212],[w+.37,f-.212],1.59,2.93,windows);
 for(const u of [-5.04,-3.33,-1.66,-.64,.64,1.66,3.33,5.04])block(u,f-.236,1.58,.055,3.02,.065,iron);
 for(const y of [.14,2.38,3.06])block(0,f-.25,y,e-w-.66,.06,.072,iron);
 // Door glazing remains closed; the doorstep and sidewalk are fully walkable.
 for(const u of [-.64,.64])block(u,f-.27,1.23,.075,2.44,.08,glassFrame);
 for(const u of [-.48,.48])block(u,f-.32,1.06,.032,.35,.055,coping);
 block(0,f-.25,.035,1.3,.05,.32,concrete);
 block(0,f-.18,4.61,3.75,1.70,.13,iron);
 face([1.82,f-.254],[-1.82,f-.254],4.61,1.60,signMat);
 // Sloping green-and-white canvas, with a scalloped skirt and dark support
 // tubes. The cloth hangs above visitors, never across the walking lane.
 const [aw,af,ae,ab]=awning,count=36,stripe=(ae-aw)/count;
 for(let j=0;j<count;j++){
  const left=aw+j*stripe,right=left+stripe,mat=j%2?ivory:green;
  surface([vtx(left,af,3.10),vtx(right,af,3.10),vtx(right,ab,3.68),vtx(left,ab,3.68)],[0,1,2,0,2,3],mat);
  const verts=[vtx(left,af,3.10),vtx(right,af,3.10)];
  for(let k=0;k<=6;k++){const t=k/6;verts.push(vtx(right-(right-left)*t,af,2.96-.14*Math.sin(Math.PI*t)))}
  const inds=[];for(let k=1;k<verts.length-1;k++)inds.push(0,k,k+1);surface(verts,inds,mat);
 }
 rod(aw,af,3.11,ae,af,3.11,.036,iron);
 for(const u of [aw,0,ae])rod(u,ab,3.61,u,af,3.06,.025,iron);
 // The blade sign is perpendicular to the boulevard, readable from either
 // walking direction. It is kept small enough to belong to a storefront.
 block(blade.u,(blade.front+blade.back)/2,(blade.base+blade.top)/2,blade.thickness,blade.top-blade.base,blade.back-blade.front,iron);
 for(const sideSign of [-1,1]){
  // Each printed face has its own outward normal and left-to-right UVs.
  // An inward-facing plane shows mirrored lettering through its reverse side.
  const u=blade.u+sideSign*(blade.thickness/2+.006),a=[u,sideSign<0?blade.front+.045:blade.back-.045],b=[u,sideSign<0?blade.back-.045:blade.front+.045];
  face(a,b,(blade.base+blade.top)/2,blade.top-blade.base-.09,signMat);
 }
 for(const y of [4.04,5.28])rod(blade.u,blade.front+.1,y,blade.u,blade.back+.15,y,.031,iron);
 // Four small café tables with hanging gingham cloth, exactly the black
 // metal chairs and red-and-white colors visible in the sidewalk photograph.
 for(const table of tables){
  const {u,v,r,height}=table;
  cylinder(point(u,v),.39,.045,.72,iron,true);
  for(let i=0;i<4;i++){
   const a=i*Math.PI/2+.2;rod(u,v,.08,u+.32*Math.cos(a),v+.32*Math.sin(a),.045,.026,iron);
  }
  cylinder(point(u,v),height-.025,r,.055,wood,true);
  const half=.48;
  surface([vtx(u-half,v-half,height+.009),vtx(u+half,v-half,height+.009),vtx(u+half,v+half,height+.009),vtx(u-half,v+half,height+.009)],
   [0,2,1,0,3,2],cloth,[[0,0],[1,0],[1,1],[0,1]]);
  for(let edge=0;edge<4;edge++){
   const corners=[[-half,-half],[half,-half],[half,half],[-half,half]],a=corners[edge],b=corners[(edge+1)%4];
   surface([vtx(u+a[0],v+a[1],height+.009),vtx(u+b[0],v+b[1],height+.009),vtx(u+b[0]*.97,v+b[1]*.97,height-.22),vtx(u+a[0]*.97,v+a[1]*.97,height-.22)],
    [0,1,2,0,2,3],cloth,[[0,0],[1,0],[1,.33],[0,.33]]);
  }
 }
 for(const ch of chairs){
  const {u,v,side}=ch,back=v+side*.19;
  block(u,v,.455,.41,.033,.41,iron);
  for(const du of [-.17,.17])for(const dv of [-.17,.17])rod(u+du,v+dv,.45,u+du*1.18,v+dv*1.14,.025,.019,iron);
  for(const du of [-.18,.18])rod(u+du,back,.43,u+du,back+side*.045,.84,.018,iron);
  // Arched tubular backs with two small loops recall the café bistro chairs.
  for(let i=0;i<10;i++){
   const a=i*Math.PI/10,b=(i+1)*Math.PI/10;
   rod(u+.18*Math.cos(a),back+side*.045,.80+.11*Math.sin(a),u+.18*Math.cos(b),back+side*.045,.80+.11*Math.sin(b),.018,iron);
  }
  for(const du of [-.07,.07]){
   for(let i=0;i<10;i++){
    const a=i*Math.PI*2/10,b=(i+1)*Math.PI*2/10;
    rod(u+du+.065*Math.cos(a),back+side*.04,.69+.09*Math.sin(a),u+du+.065*Math.cos(b),back+side*.04,.69+.09*Math.sin(b),.012,iron);
   }
  }
 }
 // A single slim date palm anchors the curb, as in the reference. Its trunk
 // leaves the continuous central sidewalk strip clear.
 const bark=named('palm trunk',0x7d6d52),fronds=named('palm fronds',0x4b6e45,{side:T.DoubleSide}),dry=named('palm skirt',0x877755,{side:T.DoubleSide});
 cylinder(point(palm.u,palm.v),palm.height/2,palm.radius,palm.height,bark,true);
 for(let y=.3;y<palm.height-.5;y+=.32)cylinder(point(palm.u,palm.v),y,palm.radius+.019,.035,side,true);
 for(let i=0;i<13;i++){
  const a=i*Math.PI*2/13,span=1.65+(i%4)*.18,base=palm.height-.2+(i%3)*.12;
  const leaves=[];for(let j=0;j<=7;j++){
   const t=j/7,r=span*t,yy=base+.62*Math.sin(t*Math.PI)-1.1*t*t;
   leaves.push([palm.u+Math.cos(a)*r,palm.v+Math.sin(a)*r,yy]);
   if(j){const p=leaves[j-1],q=leaves[j];rod(p[0],p[1],p[2],q[0],q[1],q[2],.024,fronds)}
  }
  for(let j=1;j<7;j++)for(const sideLeaf of [-1,1]){
   const p=leaves[j],length=.43*(1-j/8),q=leaves[j+1];
   surface([vtx(p[0],p[1],p[2]),vtx(p[0]+Math.cos(a+sideLeaf*1.1)*length,p[1]+Math.sin(a+sideLeaf*1.1)*length,p[2]-.22),vtx(q[0],q[1],q[2])],[0,1,2],fronds);
  }
  if(i%2===0)surface([vtx(palm.u-.15,palm.v,palm.height-.22),vtx(palm.u+.15,palm.v,palm.height-.22),vtx(palm.u+Math.cos(a)*.38,palm.v+Math.sin(a)*.38,palm.height-1.28)],[0,1,2],dry);
 }
}
