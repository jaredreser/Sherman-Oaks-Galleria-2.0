import * as T from './vendor/three.module.min.js';
import {laReinaPlan as site,laReinaPoint as point,laReinaProgramForEra} from './la-reina-plan.mjs';

// The neon is drawn as a continuous script. Its silhouette is independent of
// the fonts installed on a player's phone and the same glass appears on all three faces.
function neonScript(g){
 g.save();g.scale(840/690,190/170);g.lineCap='round';g.lineJoin='round';
 function strokes(){
  g.beginPath();
  // Long loop and sweeping foot of the capital L.
  g.moveTo(92,67);g.bezierCurveTo(125,63,125,1,92,19);g.bezierCurveTo(58,38,69,106,34,131);
  g.bezierCurveTo(8,150,-2,124,23,115);g.bezierCurveTo(50,103,70,150,103,117);
  function a(x){g.moveTo(x+42,91);g.bezierCurveTo(x+22,62,x-6,107,x+1,126);g.bezierCurveTo(x+8,148,x+30,124,x+43,89);g.bezierCurveTo(x+33,121,x+28,144,x+60,119)}
  a(100);
  // Capital R with a closed bowl and a low, rounded exit stroke.
  g.moveTo(207,58);g.bezierCurveTo(196,87,157,73,180,44);g.bezierCurveTo(206,14,269,1,282,34);
  g.bezierCurveTo(296,69,252,88,215,83);g.bezierCurveTo(248,85,242,109,250,127);g.bezierCurveTo(257,141,272,129,282,119);
  g.moveTo(240,25);g.bezierCurveTo(228,44,223,77,211,108);g.bezierCurveTo(201,135,188,145,172,132);
  // e, i, n, a, with linked baseline strokes and the dot above i.
  g.moveTo(277,116);g.bezierCurveTo(321,109,325,75,308,83);g.bezierCurveTo(287,92,277,129,294,135);g.bezierCurveTo(311,143,331,122,343,108);
  g.moveTo(349,84);g.bezierCurveTo(342,109,325,144,347,134);g.bezierCurveTo(363,127,375,107,389,88);
  g.moveTo(354,63);g.lineTo(357,59);g.moveTo(387,84);g.lineTo(370,136);g.bezierCurveTo(386,109,403,82,418,84);
  g.bezierCurveTo(434,85,403,133,418,135);g.bezierCurveTo(429,136,441,120,447,112);
  a(446);g.moveTo(505,120);g.bezierCurveTo(516,112,523,108,528,105);
  g.stroke();
 }
 // The photographed sign has a navy mounting shadow, turquoise glass and a fine pale core.
 g.translate(11,2);g.scale(1.245,1);
 for(const [color,width] of [['#235c70',10.6],['#0999ac',7.9],['#29eae3',5],['#ccfff4',1.9]]){g.strokeStyle=color;g.lineWidth=width;strokes()}
 g.restore();
}
const region={logo:[0,0,840,190],film:[0,200,640,148],shops:[0,355,640,148],
 filmPoster:[0,530,185,278],noirPoster:[191,530,185,278],shopPoster:[382,530,185,278],shopPoster2:[573,530,185,278],
 show:[649,200,180,147],retail:[649,355,180,147],tickets:[0,839,400,74],directory:[0,925,400,74],blade:[856,0,104,740]};
export function paintLaReinaAtlas(g,era='photo'){
 const program=laReinaProgramForEra(era);
 era=program.era;
 g.clearRect(0,0,1024,1024);
 function tile(key,draw){const [x,y,w,h]=region[key];g.save();g.translate(x,y);g.beginPath();g.rect(0,0,w,h);g.clip();draw(w,h);g.restore()}
 function rect(color,x,y,w,h){g.fillStyle=color;g.fillRect(x,y,w,h)}
 function text(value,x,y,font,color,width){g.font=font;g.fillStyle=color;g.textAlign='center';g.textBaseline='middle';g.fillText(value,x,y,width)}
 function line(points,color,width=1){g.strokeStyle=color;g.lineWidth=width;g.beginPath();points.forEach(([x,y],i)=>i?g.lineTo(x,y):g.moveTo(x,y));g.stroke()}
 function circle(x,y,r,color){g.fillStyle=color;g.beginPath();g.arc(x,y,r,0,Math.PI*2);g.fill()}
 tile('logo',()=>neonScript(g));
 function reader(key,lines){tile(key,(w,h)=>{
  rect('#191e2b',0,0,w,h);rect('#b9c4bb',0,0,w,2);rect('#75878a',0,h-3,w,3);
  for(let i=1;i<5;i++)rect('#404451',0,i*h/5,w,1.5);
  lines.forEach(([s,font],i)=>text(s,w/2,(i+.55)*h/lines.length,font,'#fff4d7',w*.93));
 })}
 const listing=[[program.credit,'bold 27px Arial'],[program.title.toUpperCase(),'bold 51px Arial'],
  [program.decade.toUpperCase()+' FEATURE  '+program.year,'bold 25px Arial']];
 reader('film',listing);reader('shops',listing);
 reader('show',[['BOX','bold 27px Arial'],['OFFICE','bold 27px Arial'],['OPEN','bold 31px Arial']]);
 reader('retail',[['BOX','bold 27px Arial'],['OFFICE','bold 27px Arial'],['OPEN','bold 31px Arial']]);
 for(const key of ['tickets','directory'])tile(key,(w,h)=>{rect('#16384a',0,0,w,h);text('TICKETS',w/2,h*.53,'bold 38px Georgia','#f8e5ad',w*.9)});
 tile('blade',(w,h)=>{rect('#263e47',0,0,w,h);rect('#67dfd3',3,0,3,h);rect('#67dfd3',w-7,0,3,h);
  for(const [i,ch] of [...'LA REINA'].entries())if(ch!==' ')text(ch,w/2,52+i*89,'54px Georgia','#d2fff1',w*.75);
 });
 for(const [key,type] of [['filmPoster',0],['noirPoster',1],['shopPoster',2],['shopPoster2',3]])tile(key,(w,h)=>{
  const palettes=era==='modern'?[['#101e2b','#417c9d','#d4e5e8'],['#162939','#77a3af','#c0d2d6']]:
   era==='photo'?[['#112c26','#ae2e1d','#f2cd7d'],['#1b2c21','#8e321c','#edd9a1']]:
   [['#142332','#ae5136','#e7bc80'],['#173849','#b6b3a1','#e5d4a3']];
  const [base,accent,paper]=palettes[type%2];rect(paper,0,0,w,h);rect(base,5,5,w-10,h-10);
  if(era==='brick'){
   circle(126,61,38,accent);for(let i=0;i<10;i++){
    const x=10+i*17,top=102+((i*37)%81);rect(i%2?'#2f4651':'#243641',x,top,16,199-top);if(i%3!==1)rect(paper,x+3,top+6,2,4);
   }
   for(let i=0;i<6;i++)line([[30+i*33,98],[4+i*33,166]],'#a99273',1.3);
   g.fillStyle='#111f29';g.beginPath();g.moveTo(30,194);g.lineTo(52,156);g.lineTo(72,144);g.lineTo(83,117);g.lineTo(100,121);g.lineTo(105,143);g.lineTo(120,154);g.lineTo(153,194);g.fill();
   text(type%2===0?'HARRISON FORD':'A RIDLEY SCOTT FILM',w/2,28,'bold 12px Arial',paper,w*.88);
   text('BLADE',w/2,201,'italic bold 35px Arial',paper,w*.86);text('RUNNER',w/2,230,'italic bold 38px Arial',paper,w*.89);
  }else if(era==='photo'){
   // An original tropical adventure vignette, not a reproduction of the poster.
   circle(94,108,66,paper);circle(94,108,61,accent);
   g.fillStyle='#101c18';g.beginPath();
   for(const [i,[x,y]] of [[19,137],[45,132],[55,112],[70,99],[91,102],[102,89],[117,81],[139,84],[147,93],[136,98],[120,98],[118,111],[135,119],[132,124],[115,118],[106,126],[95,132],[91,153],[103,167],[92,169],[79,155],[80,139],[68,145],[64,166],[52,168],[53,161],[58,139],[40,144]].entries())i?g.lineTo(x,y):g.moveTo(x,y);
   g.closePath();g.fill();
   for(const x of [20,165]){line([[x,169],[x+3,124],[x-2,80]],'#142b20',4);for(const dx of [-22,-13,13,23])line([[x-2,81],[x+dx,74],[x+dx*1.25,86]],'#142b20',3)}
   text('STEVEN SPIELBERG',w/2,27,'bold 11px Arial',paper,w*.89);
   text('JURASSIC',w/2,205,'bold 30px Arial',paper,w*.88);text('PARK',w/2,235,'bold 32px Arial',paper,w*.72);
  }else{
   // An original nocturnal city illustration for the 2000s program.
   circle(97,99,60,accent);
   for(let i=0;i<10;i++){const x=9+i*17,top=125+(i*31)%49;rect(i%2?'#233b4b':'#152b3a',x,top,16,203-top);for(let yy=top+8;yy<191;yy+=13)for(let xx=x+4;xx<x+14;xx+=6)rect('#819aa7',xx,yy,2,3)}
   g.fillStyle='#07131f';g.beginPath();
   for(const [i,[x,y]] of [[26,94],[52,99],[67,111],[79,106],[84,88],[92,96],[100,88],[106,106],[117,111],[132,99],[159,94],[148,115],[129,121],[114,136],[98,137],[92,152],[86,137],[70,136],[54,121],[36,115]].entries())i?g.lineTo(x,y):g.moveTo(x,y);
   g.closePath();g.fill();
   text('A CHRISTOPHER NOLAN FILM',w/2,27,'bold 9px Arial',paper,w*.90);
   text('THE DARK',w/2,211,'bold 27px Arial',paper,w*.88);text('KNIGHT',w/2,239,'bold 31px Arial',paper,w*.87);
  }
  text(program.decade.toUpperCase()+' FEATURE  '+program.year,w/2,258,'bold 9px Arial',paper,w*.86);
 });
}

export function buildLaReina({material,box,panel,beam,cylinder,shape,add,at,canvasMap,original,renovated}){
 const up=new T.Vector3(0,1,0),yaw=Math.PI-Math.atan(.06);
 const mat=(name,color,options={})=>material('La Reina '+name,color,options);
 const plaster=mat('ivory plaster',0xead9bb,{roughness:.87,side:T.DoubleSide});
 const shell=mat('warm shell',0xb89e85,{roughness:.91});
 const pale=mat('crown panels',0x9faeaa,{metalness:.22,roughness:.62,side:T.DoubleSide});
 const silver=mat('satin aluminum',0xc5ccc2,{metalness:.45,roughness:.35});
 const blue=mat('porcelain blue',0x233e54,{roughness:.42});
 const ink=mat('marquee black',0x202a38,{roughness:.65});
 const gold=mat('brass trim',0xbb9659,{metalness:.56,roughness:.38});
 const aqua=mat('neon turquoise',0x6ef1eb,{emissive:0x17baaf,emissiveIntensity:.83});
 const lamps=mat('warm bulbs',0xffedcc,{emissive:0xffcf92,emissiveIntensity:.92});
 const tints=[['buff',0xc79a54],['sable',0x423b3b],['cream',0xe0c99c],['ochre',0xa97045]].map(([name,c])=>mat(name+' terrazzo',c,{roughness:.47}));
 const glass=mat('entrance glazing',0x455e68,{metalness:.24,roughness:.29});
 const roof=mat('roof cap',0x7a817c,{roughness:.94});
 let era='photo';
 const atlas=canvasMap(1024,1024,g=>paintLaReinaAtlas(g,era));atlas.name='La Reina hand-painted lettering & posters';
 const faceInk=new T.MeshBasicMaterial({map:atlas,toneMapped:false,alphaTest:.22,side:T.FrontSide});faceInk.name=atlas.name;
 const wall=(a,b,y,h,d,m)=>panel(point(...a),point(...b),y,h,d,m);
 const block=(u,v,y,w,h,d,m)=>box(point(u,v),y,w,h,d,m,yaw);
 const ring=(outline,y,m)=>shape(outline.map(p=>point(...p)),[],y,m);
 const rect=(a,b,c,d)=>[[a,b],[c,b],[c,d],[a,d]];
 const mix=(a,b,t)=>[a[0]+(b[0]-a[0])*t,a[1]+(b[1]-a[1])*t];
 function outward(a,b,d){const du=b[0]-a[0],dv=b[1]-a[1],l=Math.hypot(du,dv);return [a,b].map(([u,v])=>[u+dv*d/l,v-du*d/l])}
 function face(a,b,y,h,key){
  const p=at(point(...a),y),q=at(point(...b),y),g=new T.PlaneGeometry(p.distanceTo(q),h);
  const [x,row,w,hh]=region[key],uv=g.attributes.uv;
  for(let i=0;i<uv.count;i++)uv.setXY(i,(x+1+(w-2)*uv.getX(i))/1024,1-(row+1+(hh-2)*(1-uv.getY(i)))/1024);
  const rotation=new T.Quaternion().setFromAxisAngle(up,-Math.atan2(q.z-p.z,q.x-p.x));
  add(g,faceInk,p.add(q).multiplyScalar(.5),rotation);g.dispose();
 }
 function extrudedLot(outline,height,stone){
  ring(outline,height,roof);for(let i=0;i<outline.length;i++)wall(outline[i],outline[(i+1)%outline.length],height/2,height,.11,stone);
 }
 const {outside:o,depth,rearWall:rear,wingStart,canopyBottom:bottom,canopyRoof:roofY,front}=site;
 // The street slab joins the edge of Ventura; two poster-lined side walls taper
 // toward the recessed lobby. The booth is free-standing with ample space on both sides.
 ring(rect(-o-.85,-4.54,o+.85,depth+.35),-.006,plaster);
 extrudedLot(rect(-o,rear,o,depth),9.45,shell);
 for(const side of [-1,1]){
  const wing=[[side*9.5,wingStart],[side*o,wingStart],[side*o,rear],[side*6.45,rear]];
  extrudedLot(wing,6.12,plaster);
  for(const h of [.16,.34,3.45,6.07])wall(wing[0],wing[1],h,h>.5?.13:.07,.16,h===6.07?silver:gold);
 }
 // The entry paving is a series of angular terrazzo inlays, open to the sidewalk.
 const entry=[[-9.5,-3.25],[9.5,-3.25],[9.5,1.9],[6.45,rear],[-6.45,rear],[-9.5,1.9]];
 ring(entry,.006,tints[2]);
 for(const side of [-1,1]){
  const band=(pts,m,h)=>ring(pts.map(([u,v])=>[side*u,v]),h,m);
  band([[1.05,-3.25],[3.88,-3.25],[8.84,1.11],[6.19,1.11]],tints[0],.012);
  band([[3.88,-3.25],[6.26,-3.25],[9.22,-.72],[9.22,1.35],[8.84,1.11]],tints[1],.013);
  band([[.87,-2.76],[5.21,1.55],[7.43,1.55],[3.1,5.71],[1.95,5.71],[6.03,1.95],[4.78,1.95]],tints[1],.016);
  band([[2.22,5.88],[3.41,5.88],[5.91,3.58],[7.49,3.58],[3.32,7.77],[2.22,7.77]],tints[3],.017);
  band([[5.31,7.98],[6.97,6.46],[6.42,8.74],[4.54,8.74]],tints[0],.018);
 }
 ring(rect(-.86,-3.25,.86,rear),.019,tints[3]);
 for(const u of [-.88,.88])wall([u,-3.25],[u,rear],.021,.007,.026,gold);
 // Back doors are panels in the closed rear wall. The floors in front of them are open.
 for(let i=-2;i<=2;i++){
  const u=i*1.5;block(u,rear-.09,1.53,1.43,2.96,.09,blue);
  block(u,rear-.145,1.79,1.19,2.09,.035,glass);
  block(u,rear-.18,1.07,1.09,.052,.1,gold);block(u,rear-.15,.29,1.23,.31,.035,silver);
 }
 block(0,rear-.19,3.32,8.14,.42,.19,blue);
 for(const side of [-1,1]){
  const a=side===1?[6.45,rear]:[-9.5,wingStart],b=side===1?[9.5,wingStart]:[-6.45,rear];
  // Each gallery wall faces outward into the open foyer.
  for(let i=0;i<3;i++){
   const mid=(i+.5)/3,l=mix(a,b,mid-.096),r=mix(a,b,mid+.096);
   wall(...outward(l,r,.105),1.76,1.87,.07,gold);
   wall(...outward(l,r,.157),1.76,1.76,.032,ink);
   const p=mix(l,r,.045),q=mix(l,r,.955);
   original(()=>face(...outward(p,q,.181),1.76,1.66,i%2?'noirPoster':'filmPoster'));
   renovated(()=>face(...outward(p,q,.181),1.76,1.66,i%2?'shopPoster2':'shopPoster'));
  }
  for(const h of [.29,3.33])wall(...outward(a,b,.075),h,.085,.085,gold);
 }
 // Curved glass box office, with a ticket slot, curved counter and nickel-framed windows.
 const booth=site.booth,sides=20;
 function oval(rx,rz){return Array.from({length:sides},(_,i)=>[rx*Math.sin(i*2*Math.PI/sides),booth.v-rz*Math.cos(i*2*Math.PI/sides)])}
 const lower=oval(.99,1.16),counter=oval(booth.ru,booth.rv),upper=oval(.96,1.13);
 const boothGlass=mat('box-office glass',0x829fa6,{roughness:.18,metalness:.12,opacity:.38,transparent:true,depthWrite:false,side:T.DoubleSide});
 for(let i=0;i<sides;i++){
  const j=(i+1)%sides;wall(lower[i],lower[j],.51,1.02,.065,plaster);
  wall(counter[i],counter[j],1.04,.115,.085,gold);wall(lower[i],lower[j],.15,.22,.09,blue);
  wall(upper[i],upper[j],1.72,1.27,.035,boothGlass);
  if(i%2===0)cylinder(point(...upper[i]),1.72,.026,1.30,silver);
  wall(counter[i],counter[j],2.52,.38,.09,blue);wall(counter[i],counter[j],2.71,.06,.09,gold);
 }
 ring(counter,1.073,gold);ring(counter,2.74,blue);block(0,booth.v+.19,1.19,.42,.21,.33,ink);
 block(0,booth.v-.62,1.78,.25,.11,.085,silver);
 const ticketEdge=[[-.63,booth.v-1.235],[.63,booth.v-1.235]];
 original(()=>face(...ticketEdge,2.50,.24,'tickets'));renovated(()=>face(...ticketEdge,2.50,.24,'directory'));
 const canopy=[...front,[9.5,rear],[-9.5,rear]];ring(canopy,bottom,plaster);ring(canopy,roofY,roof);
 for(let i=0;i<canopy.length;i++)wall(canopy[i],canopy[(i+1)%canopy.length],(bottom+roofY)/2,roofY-bottom,.10,silver);
 for(const v of [-1,1,3.2,5.6,7.6])for(const u of [-7.6,-5,-2.5,0,2.5,5,7.6]){
  if(v< -2.25+Math.max(0,Math.abs(u)-4.8)*4.15/4.7+.3||Math.abs(u)>9.45-(v>1.9?(v-1.9)*.442:0))continue;
  cylinder(point(u,v),bottom-.016,.112,.026,gold);cylinder(point(u,v),bottom-.039,.079,.018,lamps);
 }
 function crownPanel(a,b,topA,topB){
  // Each shallow ogee dips in the middle between projecting stainless fins.
  const [l,r]=outward(a,b,-.13),positions=[];
  function corner(t,top){const p=mix(l,r,t);return at(point(...p),top?topA+(topB-topA)*t-.32*Math.sin(t*Math.PI)**.78:5.94)}
  for(let j=0;j<8;j++){const v0=j/8,v1=(j+1)/8;for(const v of [corner(v0,false),corner(v1,false),corner(v0,true),corner(v1,false),corner(v1,true),corner(v0,true)])positions.push(v.x,v.y,v.z)}
  const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(positions,3));g.computeVertexNormals();add(g,pale);g.dispose();
  for(let j=1;j<10;j++){
   const t=j/10,v=mix(a,b,t),q=mix(l,r,t),h=topA+(topB-topA)*t-.32*Math.sin(t*Math.PI)**.78;
   const p=mix(v,q,.86);beam(point(...p),6.16,point(...p),h-.07,.012,silver);
  }
  for(const [p,h] of [[a,topA],[b,topB]]){
   const inner=outward(a,b,-.15)[p===a?0:1],outer=outward(a,b,.06)[p===a?0:1];
   beam(point(...inner),6.10,point(...inner),h+.085,.054,silver);wall(inner,outer,h+.045,.075,.067,silver);
  }
 }
 function topAt(u){return 9.99-Math.max(0,Math.abs(u)-4.8)*1.70/4.7}
 for(let i=0;i<3;i++){
  const a=front[i],b=front[i+1],mid=i===1;
  const divisions=mid?3:2;
  for(let j=0;j<divisions;j++){
   const l=mix(a,b,j/divisions),r=mix(a,b,(j+1)/divisions);crownPanel(l,r,topAt(l[0]),topAt(r[0]));
  }
  wall(a,b,5.13,2.14,.17,ink);
  for(const h of [4.16,6.15])wall(...outward(a,b,.086),h,.10,.11,silver);
  wall(...outward(a,b,.15),4.195,.037,.04,aqua);
  // The warm incandescent border and blue-green tube remain distinct when seen obliquely.
  const count=mid?33:23;
  for(let j=1;j<count;j++){const [v,w]=outward(a,b,.155),p=mix(v,w,j/count);block(...p,4.05,.039,.039,.045,lamps)}
  const [l,r]=outward(mix(a,b,.025),mix(a,b,.975),.101);
  original(()=>face(l,r,5.17,1.69,'film'));renovated(()=>face(l,r,5.17,1.69,'shops'));
  face(...outward(mix(a,b,.02),mix(a,b,.98),.155),mid?7.37:7.09,mid?2.23:1.89,'logo');
 }
 for(const side of [-1,1]){
  const a=side<0?[-o,wingStart-.13]:[9.59,wingStart-.13],b=side<0?[-9.59,wingStart-.13]:[o,wingStart-.13];
  wall(a,b,4.94,1.64,.10,ink);for(const y of [4.15,5.73])wall(a,b,y,.102,.14,silver);
  original(()=>face(...outward(mix(a,b,.06),mix(a,b,.94),.058),4.94,1.48,'show'));
  renovated(()=>face(...outward(mix(a,b,.06),mix(a,b,.94),.058),4.94,1.48,'retail'));
  const l=mix(a,b,.22),r=mix(a,b,.78);wall(...outward(l,r,.015),1.77,2.08,.11,gold);
  original(()=>face(...outward(l,r,.084),1.77,1.93,'filmPoster'));
  renovated(()=>face(...outward(l,r,.084),1.77,1.93,'shopPoster2'));
 }
 // Visible in the local 1982 Blade Runner engagement photograph. The tall blade
 // sustained damage in 1994; the later frontage keeps the low canopy and booth.
 original(()=>{
  block(-12.12,2.79,10.91,.92,9.58,2.1,blue);
  for(const u of [-12.62,-11.62]){
   const edge=u< -12?[[u,3.84],[u,1.73]]:[[u,1.73],[u,3.84]];
   face(...edge,10.90,8.88,'blade');
  }
  face([-12.57,1.724],[-11.67,1.724],10.9,8.98,'blade');
  for(const u of [-12.64,-11.60])for(const v of [1.68,3.91]){
   beam(point(u,v),6.1,point(u,v),15.91,.04,silver);beam(point(u,v-.035),6.14,point(u,v-.035),15.85,.014,aqua);
  }
  for(let i=0;i<3;i++)block(-12.12,2.8,15.72+.18*i,1.08-.11*i,.12,2.25-.32*i,silver);
 });
 // Repaint the existing canvas so era changes retain all scene geometry,
 // materials and texture identities instead of accumulating new resources.
 const setEra=next=>{
  const resolved=laReinaProgramForEra(next).era;if(resolved===era)return;
  era=resolved;paintLaReinaAtlas(atlas.image.getContext('2d'),era);atlas.needsUpdate=true;
 };
 return {...site,setEra};
}
