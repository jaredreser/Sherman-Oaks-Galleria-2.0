import * as T from './vendor/three.module.min.js';
import {camarillo,freewayDeck,freewayRamps,rampSection} from './freeway-plan.mjs';

// One small print sheet supplies every freeway shield, portal name, closure
// marker and hidden keepsake. All surfaces join the existing static batches.
function freewayPrints(add,at){
 const c=document.createElement('canvas');c.width=512;c.height=256;
 const g=c.getContext('2d'),regions={};
 function text(str,x,y,size,ink='#fff7dc',font='Arial'){
  g.fillStyle=ink;g.font='bold '+size+'px '+font;g.textAlign='center';g.textBaseline='middle';g.fillText(str,x,y);
 }
 function tile(key,x,y,w,h,color,draw){
  regions[key]=[x,y,w,h];g.save();g.translate(x,y);g.beginPath();g.rect(0,0,w,h);g.clip();
  g.fillStyle=color;g.fillRect(0,0,w,h);draw(w,h);g.restore();
 }
 function greenBorder(w,h){g.strokeStyle='#e2e3cb';g.lineWidth=2;g.strokeRect(4,4,w-8,h-8)}
 function shield(x,y){
  g.save();g.translate(x,y);g.fillStyle='#eeeace';
  g.beginPath();g.moveTo(0,4);g.quadraticCurveTo(13,9,29,2);g.quadraticCurveTo(45,9,58,4);g.quadraticCurveTo(58,48,29,58);g.quadraticCurveTo(0,48,0,4);g.fill();
  g.clip();g.fillStyle='#243d73';g.fillRect(2,15,54,39);
  g.fillStyle='#a8413a';g.fillRect(2,5,54,12);text('INTERSTATE',29,11,7);text('405',29,33,24);g.restore();
 }
 tile('entry',0,0,256,74,'#315e4e',(w,h)=>{greenBorder(w,h);shield(12,7);text('NORTH',158,22,21);text('FREEWAY',159,49,28)});
 regions.shield=[12,7,58,59];
 tile('exit',256,0,256,74,'#315e4e',(w,h)=>{greenBorder(w,h);text('VENTURA BLVD',128,26,27);text('EXIT   ↗',128,53,22)});
 tile('street',0,74,256,48,'#294f45',(w,h)=>{greenBorder(w,h);text('CAMARILLO  ST',128,26,27)});
 tile('closed',256,74,256,48,'#f0deaf',(w,h)=>{g.strokeStyle='#444740';g.strokeRect(4,4,w-8,h-8);text('ROAD CLOSED',128,26,29,'#393d36')});
 tile('arcade',0,123,192,130,'#293b40',()=>{
  g.strokeStyle='#405458';g.lineWidth=1;
  for(let x=0;x<192;x+=8){g.beginPath();g.moveTo(x,0);g.lineTo(x,130);g.stroke()}
  for(let y=0;y<130;y+=8){g.beginPath();g.moveTo(0,y);g.lineTo(192,y);g.stroke()}
  const sprite=['00100000100','00010001000','00111111100','01101110110','11111111111','10111111101','10100000101','00011011000'];
  sprite.forEach((row,r)=>[...row].forEach((v,k)=>{if(v==='1'){g.fillStyle=r<4?'#edbf76':'#d98c67';g.fillRect(52+k*8,16+r*8,7,7)}}));
  text('HI-SCORE',96,94,15,'#9ebbad','monospace');text('001981',96,115,20,'#e8cd99','monospace');
 });
 tile('ticket',194,127,310,112,'#cfa66c',(w,h)=>{
  g.fillStyle='#eed7a4';g.fillRect(4,4,w-8,h-8);
  g.strokeStyle='#96563e';g.lineWidth=2;g.strokeRect(10,10,290,92);
  text('PACIFIC FOUR',146,35,27,'#794633','Georgia');text('A D M I T    O N E',145,68,20,'#794633');
  text('SHERMAN OAKS  •  1981',145,88,10,'#794633');g.setLineDash([3,4]);g.beginPath();g.moveTo(263,8);g.lineTo(263,103);g.stroke();
  g.rotate(-Math.PI/2);text('00405',-56,283,14,'#794633','monospace');
 });
 const tex=new T.CanvasTexture(c);tex.name='Freeway signs and tunnel keepsakes';tex.colorSpace=T.SRGBColorSpace;tex.anisotropy=4;
 const mat=new T.MeshBasicMaterial({map:tex});
 const axis=new T.Vector3(0,1,0);
 return function print(id,a,b,y,h){
  const [x,v,w,d]=regions[id],p=at(a,y),q=at(b,y);
  const plane=new T.PlaneGeometry(p.distanceTo(q),h),uv=plane.attributes.uv;
  for(let i=0;i<uv.count;i++)uv.setXY(i,(x+.8+uv.getX(i)*(w-1.6))/512,1-(v+.8+(1-uv.getY(i))*(d-1.6))/256);
  const angle=-Math.atan2(q.z-p.z,q.x-p.x);
  add(plane,mat,p.add(q).multiplyScalar(.5),new T.Quaternion().setFromAxisAngle(axis,angle));plane.dispose();
 };
}
// Baked portal falloff and small pools of amber light on one 256 × 128 sheet.
// The four quads use the same longitudinal coordinate and respond to the
// existing daylight settings. No extra scene lights or shadow maps are used.
function linePassage(add,at,road,deck,clear){
 const c=document.createElement('canvas');c.width=256;c.height=128;
 const ctx=c.getContext('2d'),img=ctx.createImageData(c.width,c.height);
 for(let y=0;y<128;y++)for(let x=0;x<256;x++){
  const u=x/255,dist=Math.min(u,1-u);
  const edge=Math.max(0,1-dist/.32),sky=.24+.76*edge*edge;
  const floor=y<40,ceiling=y>=100;
  const wallH=(y-40)/59;
  const cone=Math.max(0,Math.cos((x-22)*Math.PI/20))**5;
  const lamp=cone*(floor?.06:ceiling?.11:.26*(1-wallH*.72));
  const grain=((x*1597+y*2369+(x*y%11)*251)%19-9)*.31;
  let base=floor?[91,94,93]:ceiling?[139,134,125]:wallH>.79?[124,120,108]:[179,170,151];
  if(floor&&(y===18||y===21))base=[207,164,83];
  if(!floor&&!ceiling&&(x%37===15||y===78))base=base.map(v=>v*.88);
  const i=4*(y*256+x);
  for(let k=0;k<3;k++)img.data[i+k]=base[k]*sky+lamp*[88,57,24][k]+grain;
  img.data[i+3]=255;
 }
 ctx.putImageData(img,0,0);const tex=new T.CanvasTexture(c);tex.colorSpace=T.SRGBColorSpace;tex.anisotropy=4;
 const mat=new T.MeshStandardMaterial({map:tex,roughness:.92});
 function face(points,uv){
  const geo=new T.BufferGeometry(),vertices=points.map(([x,y,z])=>at([x,z],y));
  geo.setFromPoints(vertices);geo.setIndex([0,1,2,0,2,3]);geo.setAttribute('uv',new T.Float32BufferAttribute(uv.flatMap(([x,y])=>[(.5+x*255)/256,1-(y+.5)/128]),2));geo.computeVertexNormals();add(geo,mat);geo.dispose();
 }
 const {west:w,east:e}=deck,n=road.north+.05,s=road.south-.05,roof=deck.height-.90;
 face([[w,.044,n],[w,.044,s],[e,.044,s],[e,.044,n]],[[0,0],[0,39],[1,39],[1,0]]);
 face([[w,roof,n],[e,roof,n],[e,roof,s],[w,roof,s]],[[0,100],[1,100],[1,127],[0,127]]);
 face([[w,0,n],[e,0,n],[e,clear,n],[w,clear,n]],[[0,99],[1,99],[1,40],[0,40]]);
 face([[e,0,s],[w,0,s],[w,clear,s],[e,clear,s]],[[1,99],[0,99],[0,40],[1,40]]);
}
export function buildFreeway({add,at,quad,slab,box,beam,panel,shape,asphalt,curb,buff,joint,iron,metal,gold,paint,glow,clay,original,renovated}){
 const {west,east,north,south,height}=freewayDeck;
 const road=camarillo,clear=height-.91,center=(west+east)/2;
 const print=freewayPrints(add,at);
 const rect=([w,n,e,s])=>[[w,n],[e,n],[e,s],[w,s]];
 const stripe=(a,b,y,width,mat)=>panel(a,b,y,.01,width,mat);
 // Level crossing beneath both carriageways. The east approach meets the
 // side street at x=-65 and continues to Sepulveda at grade.
 shape(rect([road.west,road.north,road.east,road.south]),[],.018,asphalt);
 slab([road.west,road.north-3,road.east,road.north+.9],.11,.13,curb);
 for(const [a,b] of [[road.west,-78],[-52,road.east]])slab([a,road.south-.9,b,road.south+3],.11,.13,curb);
 for(const [a,b] of [[road.west,-79],[-51,road.east-6]]){
  for(const z of [road.center-.36,road.center+.36])stripe([a,z],[b,z],.032,.082,gold);
 }
 // Retained fill terminates on either side of each crossing. The deck's slab
 // is its own soffit; neither portal contains a ground-level transverse pier.
 for(const [a,b] of [[north,road.north],[road.south,525],[613,south]]){
  slab([west,a,east,b],height-.20,height+.04,buff);
  for(const x of [west,east])for(let z=a+10;z<b-1;z+=25){
   box([x,z],(height-1)/2,.052,height-.93,.059,joint);
  }
 }
 slab([west,north,east,south],height-.018,.87,curb);
 shape(rect([west,north,east,south]),[],height,asphalt);
 for(const x of [west+3,center-2.8,center+2.8,east-2.4]){
  if(x===east-2.4){
   for(const [a,b] of [[north,242],[334,697],[739,south]])stripe([x,a],[x,b],height+.015,.11,paint);
  }else stripe([x,north],[x,south],height+.015,.11,x===west+3?paint:gold);
 }
 for(const x of [west+16,west+30,center+15,center+29]){
  for(let z=north+5;z<south-10;z+=31)stripe([x,z],[x,z+11],height+.014,.10,paint);
 }
 // A low concrete median and outside parapets, with breaks for the ramp merges.
 for(const [x,a,b] of [[center,north,south],[west,north,south],[east,north,242],[east,334,697],[east,739,south]]){
  panel([x,a],[x,b],height+.25,.5,.47,curb);
  panel([x,a],[x,b],height+.57,.22,.25,buff);
 }
 for(const [a,b] of [[road.north,road.south],[525,613]]){
  for(const x of [west+.6,east-.6]){
   box([x,(a+b)/2],clear+.12,.48,.36,(b-a)*.31+.50,buff);
   for(const z of [a,b])box([x,z],clear*.5,.63,clear,.41,curb);
  }
 }
 linePassage(add,at,road,freewayDeck,clear);
 // The expansion joints, haunched spring lines and warm lenses give the
 // short concrete tube a legible rhythm even from the far portal.
 for(const [wall,sign] of [[road.north,1],[road.south,-1]]){
  const z=wall+.24*sign,inner=wall+2.1*sign;
  const points=[at([west,z],clear-.58),at([east,z],clear-.58),at([east,inner],clear+.05),at([west,inner],clear+.05)];
  quad(sign===1?points:points.reverse(),buff);

  for(let x=west+8;x<east-2;x+=13){

   if(wall===road.north){
    box([x,wall+1.66],3.93,.64,.16,.18,iron);
    box([x,wall+1.98],3.91,.54,.097,.06,glow);
   }
  }
 }
 for(const [x,dir] of [[east,1],[west,-1]]){
  const frame=x+dir*.78;
  box([frame,road.center+1.55*dir],clear+.33,.12,.77,5.88,iron);
  const shieldZ=road.center+9.03*dir;
  print('shield',[frame+dir*.27,shieldZ+1.19*dir],[frame+dir*.27,shieldZ-1.19*dir],clear+.33,.73);
  print('street',[frame+dir*.26,road.center+7.6*dir],[frame+dir*.26,road.center-7.6*dir],clear+.33,.61);
 }
 renovated(()=>{
  for(const [x,dir] of [[east,1],[west,-1]]){
   slab([x-.36,road.north,x+.36,road.south],clear+.05,clear+.12,curb);
   for(let z=road.north+3;z<road.south;z+=4.0)box([x+dir*.4,z],clear*.5,.027,clear,.030,joint);
   const face=x+dir*.64;
   print('closed',[face,road.center+4.6*dir],[face,road.center-4.6*dir],2.01,.56);
   // Alternating amber-black bars identify the dead end even at a distance.
   box([x+dir*.49,road.center],.72,.07,.27,6.34,iron);
   for(let z=road.north+1.8;z<road.south-1;z+=2.0)box([x+dir*.64,z],.72,.028,.27,.29,gold);
  }
 });
 original(()=>{
  // Two tiny mementos are mounted clear of the footway at midspan.
  const nz=road.north+.43,sz=road.south-.43;
  box([center+1,nz-.05],1.66,.99,.66,.08,clay);
  print('arcade',[center-.52,nz+.15],[center+2.52,nz+.15],1.66,.61);
  box([center-1.8,sz+.03],1.39,.66,.26,.05,iron);
  print('ticket',[center-.78,sz-.10],[center-2.82,sz-.10],1.39,.23);
 });
 // Warm red aggregate panels at the bridge ends echo the poured, scored
 // concrete around the district. Keep all relief tight to its retaining face.
 for(const [x,dir] of [[west,-1],[east,1]])for(const [start,end] of [[road.north-6,road.north-.9],[road.south+.9,road.south+6]]){
  const cx=x+.10*dir,mid=(start+end)/2;
  box([cx,mid],clear*.5,.067,clear,(end-start)*.31,clay);
  for(let z=start+.4;z<end;z+=.78)box([cx+.14*dir,z],clear*.5,.045,clear,.035,buff);
 }
 // Both ramps curve from Ventura into the northbound outside lane. Shared
 // cross sections provide the same grade to the mesh and the walker.
 for(const [index,ramp] of freewayRamps.entries()){
  for(let i=0;i<20;i++){
   const a=rampSection(ramp,i/20),b=rampSection(ramp,(i+1)/20);
   const corner=(s,side,y)=>at([s.x+side*s.halfWidth,s.z],y);
   const points=[corner(a,-1,a.height+.033),corner(a,1,a.height+.033),corner(b,1,b.height+.033),corner(b,-1,b.height+.033)];
   quad(ramp.start>ramp.end?points:points.reverse(),iron);
   for(const side of [-1,1]){
    const p=[a.x+side*a.halfWidth,a.z],q=[b.x+side*b.halfWidth,b.z];
    if((p[0]+q[0])*.5<east-.2)continue;
    const wall=[at(p,-.02),at(q,-.02),at(q,b.height+.03),at(p,a.height+.03)];
    quad((side===1)===(ramp.end<ramp.start)?wall:wall.reverse(),buff);
    if(i>1)beam(p,a.height+.20,q,b.height+.20,.25,curb,true);
    const inset=side*1.05;
    beam([p[0]-inset,p[1]],a.height+.048,[q[0]-inset,q[1]],b.height+.048,.076,side<0?gold:paint,true);
   }
  }
  const s=rampSection(ramp,.19),x=s.x+s.halfWidth+1.75;
  box([x,s.z],1.50,.10,3,.10,metal);
  box([x,s.z],2.74,3.31,1.04,.12,iron);
  const z=s.z+.23;
  print(index===0?'entry':'exit',[x-5.20,z],[x+5.20,z],2.74,.96);
 }
 // Two girders frame the long opening over Ventura, preserving the boulevard below.
 for(const x of [west+14,east-14])panel([x,525],[x,613],clear-.13,.44,.44,joint);
}
