import * as T from './vendor/three.module.min.js';
import {venturaYaw} from './road-grid.mjs';
import {mcgeesStorage as site} from './mcgees-storage-plan.mjs';

// The cream letter faces are traced from the supplied photograph after
// rectifying the signboard. This preserves the little raised C and dot,
// open G, sharply cut serifs and the unusually broad terminal S.
const wordmark=[
 [29,5,39,5,42,6,35,8,52,10,55,12,64,25,77,48,79,49,81,48,82,43,105,7,107,6,110,10,126,10,130,9,115,5,127,5,134,6,139,14,131,18,130,22,126,26,125,28,134,61,143,103,140,105,108,114,106,114,105,111,107,108,121,107,124,104,125,100,116,68,111,40,109,37,107,37,104,45,87,71,78,71,75,69,54,39,52,41,51,50,47,64,46,78,44,83,43,97,39,105,43,112,47,112,46,109,50,108,56,110,59,114,61,111,62,111,62,116,27,117,12,116,10,115,9,111,17,107,22,97,30,44,35,26,34,21,26,16,27,7],
 [171,7,183,7,195,11,196,12,191,12,190,13,199,19,193,22,191,22,188,14,184,11,179,10,172,11,164,20,156,37,156,45,158,51,161,54,167,58,177,60,177,59,170,58,164,53,162,49,170,54,174,56,182,56,193,53,194,53,194,56,198,58,194,61,180,66,179,70,176,72,182,78,181,80,178,82,173,81,169,76,170,72,174,69,175,66,174,64,163,62,154,57,149,52,145,46,143,36,144,27,151,15,159,10],
 [261,3,284,5,292,3,299,7,298,15,295,20,291,20,276,13,263,12,253,14,245,19,239,26,230,46,229,56,231,64,235,71,243,77,245,77,239,71,233,63,242,71,250,76,263,78,274,76,279,73,281,71,281,50,279,47,269,47,267,46,266,40,268,38,275,38,301,40,303,42,302,43,296,43,301,46,295,56,296,79,292,82,262,85,245,84,234,79,228,75,221,66,217,56,216,40,218,30,223,21,230,15,239,9,251,5],
 [291,5,290,6,291,8,295,11,297,11,296,6],
 [315,5,317,4,335,6,358,4,376,6,381,8,381,13,378,19,376,21,372,19,369,13,365,10,347,11,343,13,340,21,341,36,343,36,345,34,357,35,364,33,369,35,372,41,371,43,369,44,348,43,343,44,341,50,341,78,344,80,370,78,375,75,383,68,389,71,391,74,389,83,387,87,381,88,373,84,337,85,319,83,319,81,324,79,327,75,326,20,325,16,323,13,314,9],
 [395,4,412,5,446,3,459,6,459,12,457,18,454,20,451,19,450,14,446,11,443,10,425,10,421,13,417,21,418,33,419,36,424,34,444,34,451,40,450,42,448,43,425,42,421,44,419,50,419,77,420,79,422,80,433,78,447,78,453,75,461,67,463,67,465,69,469,70,470,73,467,84,465,87,460,88,452,84,398,84,398,81,403,78,405,74,405,32,404,15,400,11,393,9,393,7],
 [471,3,474,2,479,5,483,10,484,16,482,19,477,22,474,21,475,15,470,11,468,5],
 [562,5,565,5,571,10,565,25,555,23,538,16,526,17,520,19,515,23,509,32,509,40,512,45,515,48,553,62,561,67,566,72,571,82,573,95,571,103,568,110,556,119,543,124,531,125,517,124,480,111,479,109,480,105,486,95,492,95,495,97,496,105,500,110,509,113,518,114,532,112,538,109,545,105,551,99,553,94,554,89,553,82,549,77,542,73,508,62,502,59,497,54,491,42,492,24,498,14,510,7,520,5,528,6,554,12]
];
const cells={wordmark:[3,3,600,180],self:[3,192,440,80],storage:[3,280,570,86],counter:[3,380,816,158],
 glass:[616,3,360,368],boxes:[2,552,544,62],office:[552,552,306,62],blade:[2,624,469,95],number:[479,624,115,70]};
function artwork(g){
 function area(key,paint){
  const [x,y,w,h]=cells[key];g.save();g.translate(x,y);g.beginPath();g.rect(0,0,w,h);g.clip();paint(w,h);g.restore();
 }
 function fill(color,x,y,w,h){g.fillStyle=color;g.fillRect(x,y,w,h)}
 function print(str,x,y,maxW,size,color,font='bold Arial'){
  g.fillStyle=color;g.font=font.replace(' ', ' '+size+'px ');g.textAlign='center';g.textBaseline='middle';g.fillText(str,x,y,maxW);
 }
 area('wordmark',(w,h)=>{
  fill('#355347',0,0,w,h);
  function letters(dx,dy,color){
   g.fillStyle=color;
   for(const points of wordmark){
    g.beginPath();g.moveTo(points[0]+dx,points[1]+dy);
    for(let j=2;j<points.length;j+=2)g.lineTo(points[j]+dx,points[j+1]+dy);
    g.closePath();g.fill();
   }
  }
  letters(3,4,'#182f29');letters(1.2,1.6,'#9da69b');letters(0,0,'#fffbed');
 });
 for(const key of ['self','storage'])area(key,(w,h)=>{
  fill('#365347',0,0,w,h);
  const str=key.toUpperCase(),spacing=w*.85/str.length;
  for(let j=0;j<str.length;j++)print(str[j],w*.075+(j+.5)*spacing,h*.53,spacing*.98,h*.90,'#fffdee');
 });
 area('glass',(w,h)=>{
  fill('#6d7775',0,0,w,h);
  const cw=w/8,ch=h/11;
  for(let y=0;y<11;y++)for(let x=0;x<8;x++){
   const n=(x*19+y*31+x*y*7)%29;
   const a=x*cw,b=y*ch;
   fill('rgb('+(137+n)+','+(153+n)+','+(150+n)+')',a+1.25,b+1.2,cw-2.5,ch-2.4);
   fill('#c0cbc5',a+2,b+2,cw-5,1.7);fill('#adbeb7',a+2,b+3,1.8,ch-6);
   fill('#758b86',a+cw-4,b+6,1.5,ch-9);fill('#85958f',a+6,b+ch-4,cw-10,1.5);
   fill('rgba(225,233,218,.27)',a+5+n%7,b+6,cw*.22,ch*.41);
  }
 });
 area('counter',(w,h)=>{
  const wash=g.createLinearGradient(0,0,0,h);wash.addColorStop(0,'#536864');wash.addColorStop(.45,'#384540');wash.addColorStop(1,'#514b3e');fill(wash,0,0,w,h);
  for(let ix=0;ix<3;ix++){
   const x=ix*272;
   fill('#a6a391',x+14,36,68,1.7);fill('#b7b3a4',x+134,35,74,1.7);
   for(let row=0;row<2;row++)for(let j=0;j<6;j++){
    const xx=x+j*29+4,yy=95+row*25+(j%3)*2;
    fill(['#ad916d','#b1a084','#967f62'][(ix+j+row)%3],xx,yy,26,19);fill('#cec0a2',xx+12,yy,2,7);
   }
   fill('#8b6049',x+5,120,180,2.5);
   g.beginPath();g.moveTo(x+18,0);g.lineTo(x+57,0);g.lineTo(x+162,h);g.lineTo(x+112,h);g.fillStyle='rgba(211,224,214,.075)';g.fill();
  }
 });
 for(const [cell,text] of [['boxes','BOXES & MOVING SUPPLIES'],['office','STORAGE OFFICE']])area(cell,(w,h)=>{
  fill('#244c3b',0,0,w,h);print(text,w/2,h*.56,w*.94,h*.59,'#f7f1d9','normal Georgia');
 });
 area('blade',(w,h)=>{
  fill('#284c3b',0,0,w,h);fill('#d9d9bb',4,3,w-8,h-6);
  print('SELF STORAGE',w/2,h*.54,w*.94,h*.75,'#355740');
 });
 area('number',(w,h)=>{fill('#34513e',0,0,w,h);print('15111',w/2,h/2,w*.92,h*.70,'#f0ebd8')});
}
export function buildMcgeesStorage({material,box,panel,beam,cylinder,shape,at,add,canvasMap}){
 const {point,shell:[w,f,e,b],roof,sign,palm}=site;
 const named=(id,color,options)=>material('McGee’s '+id,color,options);
 const white=named('ivory stucco',0xece7d3),stone=named('limestone base',0xccc6b2),lip=named('parapet coping',0xefebdc);
 const green=named('bottle green enamel',0x27513b),jamb=named('green window reveals',0x416553),metal=named('sign ironwork',0x37443d,{metalness:.36,roughness:.57});
 const opaque=named('roof membrane',0xaca998),shade=named('shaded frames',0x384e45),concrete=named('city sidewalk',0xc9c5b5);
 const soil=named('soil',0x6e6650),bark=named('date palm trunk',0x78644b),fronds=named('palm leaflets',0x517147,{side:T.DoubleSide}),dead=named('skirt fronds',0x877453,{side:T.DoubleSide});
 const atlas=canvasMap(1024,768,artwork),print=named('letter faces and storefronts',0xffffff,{map:atlas,emissiveMap:atlas,emissive:0xffffff,emissiveIntensity:.15,roughness:.64,side:T.DoubleSide});
 const block=(u,v,y,sw,hh,dd,mat)=>box(point(u,v),y,sw,hh,dd,mat,venturaYaw);
 const rod=(u,v,y,a,b,h,r,m)=>beam(point(u,v),y,point(a,b),h,r,m);
 const rect=([a,n,c,d])=>[[a,n],[c,n],[c,d],[a,d]].map(p=>point(...p));
 const vtx=(u,v,y)=>at(point(u,v),y);
 function surface(verts,indices,mat,uv){
  const geo=new T.BufferGeometry();
  geo.setAttribute('position',new T.Float32BufferAttribute(verts.flatMap(p=>p.toArray()),3));
  if(uv)geo.setAttribute('uv',new T.Float32BufferAttribute(uv.flat(),2));
  geo.setIndex(indices);geo.computeVertexNormals();add(geo,mat);geo.dispose();
 }
 function texel(key,s,t){const [a,b,w,h]=cells[key];return [(a+1+s*(w-2))/1024,1-(b+1+t*(h-2))/768]}
 function label(key,a,b,y,h){
  surface([vtx(...a,y-h/2),vtx(...b,y-h/2),vtx(...b,y+h/2),vtx(...a,y+h/2)],
   [0,1,2,0,2,3],print,[[0,1],[1,1],[1,0],[0,0]].map(([s,t])=>texel(key,s,t)));
 }
 shape(rect(site.lotLocal),[],.009,concrete);
 // Expansion joints, low office windows and the deep glass-block bays make
 // the broad, largely blank warehouse legible down at pedestrian scale.
 for(let u=-11.7;u<12.2;u+=3.05)panel(point(u,.18),point(u,5.4),.015,.011,.027,stone);
 panel(point(-12.05,.06),point(12.4,.06),.040,.083,.14,stone);
 block(0,(f+b)/2,1.65,e-w,3.30,b-f,stone);
 block(0,(f+.64+b)/2,(3.3+roof)/2,e-w,roof-3.3,b-f-.64,white);
 const slots=[[-6.54,-5.66,15.97],[-1.16,1.15,15.43],[5.60,6.49,15.97]];
 let left=w;
 for(const [lo,hi,top] of slots){
  block((left+lo)/2,f+.32,(3.3+roof)/2,lo-left,roof-3.3,.64,white);
  block((lo+hi)/2,f+.32,(roof+top)/2,hi-lo,roof-top,.64,white);
  const mid=(lo+hi)/2,height=top-3.3;
  block(mid,f+.42,top-height/2,hi-lo,height,.20,jamb);
  // Stack glass-block panels, using the same atlas scale in every slot.
  const cols=hi-lo>1.3?6:3,rows=Math.ceil(height/(hi-lo)*cols),segments=Math.ceil(rows/11);
  for(let j=0;j<segments;j++){
   const h=height/segments;
   label('glass',[lo+.055,f+.30],[hi-.045,f+.30],3.30+(j+.5)*h,h);
  }
  block(hi-.02,f+.20,3.3+height/2,.07,height,.32,jamb);
  block(mid,f+.23,3.3+.065,hi-lo,.13,.40,jamb);left=hi;
 }
 block((left+e)/2,f+.32,(3.3+roof)/2,e-left,roof-3.3,.64,white);
 block(0,(f+b)/2,roof-.105,e-w+.16,.20,b-f+.16,lip);
 block(0,(f+b)/2,roof-.075,e-w-.44,.11,b-f-.47,opaque);
 for(const v of [f+4,f+8,f+12,f+16,f+20]){
  block(w-.008,v,9.82,.018,11.80,.029,stone);
 }
 block(w-.008,(f+b)/2,6.67,.06,.10,b-f,lip);
 function storefront(west,east,door){
  block((west+east)/2,f-.045,1.39,east-west,2.76,.105,shade);
  label('counter',[west+.07,f-.104],[east-.07,f-.104],1.42,2.59);
  for(let u=west+.08;u<east;u+=1.16)block(u,f-.119,1.43,.055,2.65,.048,metal);
  block((west+east)/2,f-.131,2.22,east-west,.055,.056,metal);
  for(const u of [door-.48,door+.48])block(u,f-.14,1.13,.065,2.26,.055,metal);
  block(door+.31,f-.19,1.05,.053,.38,.10,lip);
 }
 storefront(-7.7,-1.2,-4.05);storefront(2.42,7.60,5.87);
 const canopy=(bounds,key)=>{
  const [a,front,c,end]=bounds,verts=[],inds=[],R=end-front;
  // Half-barrel awnings slant into the wall and leave the storefront doors open.
  for(let j=0;j<=8;j++){
   const t=Math.PI*.5*j/8,v=end-R*Math.sin(t),h=2.66+.77*Math.cos(t);
   verts.push(vtx(a,v,h),vtx(c,v,h));
   if(j){const i=2*j;inds.push(i-2,i-1,i,i-1,i+1,i)}
  }
  surface(verts,inds,green);
  for(const u of [a,c]){
   const v=[vtx(u,end,2.64)];
   for(let j=0;j<=8;j++){const t=j*Math.PI/16;v.push(vtx(u,end-R*Math.sin(t),2.66+.77*Math.cos(t)))}
   const ix=[];for(let j=1;j<=8;j++){if(u===a)ix.push(0,j+1,j);else ix.push(0,j,j+1)}
   surface(v,ix,green);
  }
  block((a+c)/2,front,2.64,c-a,.24,.12,green);
  label(key,[a+.08,front-.066],[c-.08,front-.066],2.64,.215);
 };
 canopy(site.awnings[0],'boxes');canopy(site.awnings[1],'office');
 block(-4.33,5.27,3.84,4.77,1.05,.55,green);
 label('blade',[-6.65,4.984],[-2.01,4.984],3.84,.92);
 label('number',[-1.00,f-.08],[-.36,f-.08],1.95,.32);
 // The narrow west service drive ends at a corrugated loading door under
 // a striped canopy. Keep the pedestrian apron continuous along Ventura.
 const lane=named('service lane',0x747770),stripe=named('canvas stripes',0x66776d);
 shape(rect([-12.02,2.86,w-.14,30.22]),[],.022,lane);
 shape(rect([w-.14,29.44,e+.62,32.18]),[],.022,lane);
 const bayV=20.72,bayW=4.25,doorFar=bayV-bayW/2,doorNear=bayV+bayW/2;
 block(w-.035,bayV,1.74,.085,3.48,bayW+.21,shade);
 block(w-.10,bayV,1.71,.082,3.26,bayW,stone);
 for(let j=0;j<19;j++)block(w-.145,bayV,.17+j*.17,.019,.025,bayW,metal);
 for(const v of [doorFar-.19,doorNear+.19]){
  cylinder(point(w-.33,v),.51,.10,1.02,stone,true);
  cylinder(point(w-.33,v),.86,.105,.14,green,true);
 }
 const stripeCount=16,step=(bayW+.78)/stripeCount,back=w-.02,front=w-1.12;
 for(let j=0;j<stripeCount;j++){
  const near=doorFar-.39+j*step,far=near+step;
  const mat=j%3===0?stripe:lip;
  surface([vtx(back,near,3.92),vtx(front,near,3.56),vtx(front,far,3.56),vtx(back,far,3.92)],[0,2,1,0,3,2],mat);
  block(front,(near+far)/2,3.48,.05,.16,step,mat);
 }
 // The roof sign is freestanding and can be read from both directions. Three
 // housings sit on an open, X-braced rack. The large panel curves underneath
 // the lettering, exposing the sky between it and the smaller SELF panel.
 const signPos=(q,d,h)=>vtx(...sign.point(q,d),h);
 function signRod(a,ad,ah,b,bd,bh,r){
  const p=sign.point(a,ad),q=sign.point(b,bd);rod(...p,ah,...q,bh,r,metal);
 }
 for(const x of [-4.60,0,4.60]){
  signRod(x,-.32,roof,x,-.32,sign.height-.12,.075);
  signRod(x,-2.1,roof,x,-.32,sign.height-.32,.078);
  signRod(x,-.34,roof+.16,x,-2.12,roof+.16,.07);
 }
 function braceDepth(y){return -2.10+1.78*(y-roof)/(sign.height-.32-roof)}
 for(const y of [roof+.17,sign.base+.16,sign.base+1.72,sign.base+2.96]){
  for(const depth of [-.32,braceDepth(y)])signRod(-4.60,depth,y,4.60,depth,y,.058);
 }
 for(const x of [-4.58,0])for(const rear of [false,true]){
  const low=roof+.16,high=sign.base+2.94,d0=rear?braceDepth(low):-.32,d1=rear?braceDepth(high):-.32;
  signRod(x,d0,low,x+4.58,d1,high,.055);signRod(x,d1,high,x+4.58,d0,low,.055);
 }
 function rectangleSign(key,width,y,height){
  const [a,b]=[sign.point(-width/2,0),sign.point(width/2,0)];
  panel(point(...a),point(...b),y,height,.23,green);
  for(const side of [1,-1])label(key,sign.point(-side*(width-.08)/2,side*.122),sign.point(side*(width-.08)/2,side*.122),y,height-.045);
 }
 rectangleSign('storage',7.87,sign.base+.96,1.29);
 rectangleSign('self',5.30,sign.base+2.47,1.30);
 const width=sign.width,top=sign.height,boardHeight=3.0,thickness=.26;
 const curve=(t)=>.59+.40*(t*2-1)**2;
 for(const side of [1,-1]){
  const verts=[],uv=[],ix=[],d=side*(thickness/2+.011);
  for(let i=0;i<=24;i++){
   const t=i/24,q=side*(t-.5)*width,bottom=curve(t);
   verts.push(signPos(q,d,top-boardHeight*bottom),signPos(q,d,top));uv.push(texel('wordmark',t,bottom),texel('wordmark',t,0));
   if(i){const k=i*2;ix.push(k-2,k,k-1,k,k+1,k-1)}
  }
  surface(verts,ix,print,uv);
 }
 for(let i=0;i<24;i++){
  const t=i/24,t1=(i+1)/24,q=(t-.5)*width,r=(t1-.5)*width;
  const h=top-boardHeight*curve(t),h1=top-boardHeight*curve(t1);
  surface([signPos(q,-.14,h),signPos(r,-.14,h1),signPos(r,.14,h1),signPos(q,.14,h)],[0,1,2,0,2,3],green);
 }
 const a=-width/2,d=width/2;
 surface([signPos(a,.14,top),signPos(d,.14,top),signPos(d,-.14,top),signPos(a,-.14,top)],[0,1,2,0,2,3],green);
 for(const q of [a,d])surface([signPos(q,-.14,top-boardHeight),signPos(q,.14,top-boardHeight),signPos(q,.14,top),signPos(q,-.14,top)],[0,1,2,0,2,3],green);
 // A fan palm stands to one side of the sign sightline, as on Ventura.
 const [pu,pv,ph]=palm;
 cylinder(point(pu,pv),.035,.80,.065,soil,true);
 rod(pu,pv,0,pu+.13,pv,ph,.20,bark);
 for(let k=0;k<20;k++)cylinder(point(pu+.13*k/20,pv),.55+k*.52,.215,.075,bark,false);
 for(let j=0;j<26;j++){
  const angle=j*2.4,dx=Math.cos(angle),dz=Math.sin(angle),old=j>18;
  const length=old?1.04+Math.abs(dx)*.34:1.92+Math.abs(dx)*.38,h0=ph-(j%4)*.09;
  function blade(t,fraction){
   const width=Math.sin(Math.PI*t)*(.25+.09*(j%3)/3),r=length*t;
   return vtx(pu+.13+dx*r-dz*width*fraction,pv+dz*r+dx*width*fraction,h0+(.44-(old?.27:0))*Math.sin(t*Math.PI)-(old?2.15:1.20)*t*t-Math.abs(fraction)*.09);
  }
  const verts=[],ix=[];
  for(let i=0;i<8;i++){
   const t=i/8,t1=(i+1)/8,mid=(t+t1)/2,base=verts.length;
   verts.push(blade(t,0),blade(mid,-1),blade(t1,0),blade(mid,1));
   ix.push(base,base+1,base+2,base,base+2,base+3);
  }
  surface(verts,ix,old?dead:fronds);
 }
}
