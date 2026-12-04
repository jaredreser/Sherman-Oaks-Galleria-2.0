import * as T from './vendor/three.module.min.js';
import {mallFloorRise} from './north-garage-stairs.mjs';

// Against the east-facing interior wall of the Pacific Four foyer, between its two entrances.
const cabinet=[108.99,244.05],yaw=Math.atan2(29,8),floor=mallFloorRise*2;
export const tempestStop={
 id:'tempest-lobby',name:'Pacific Four · Tempest high scores',level:2,
 p:[115.08,242.64],target:cabinet,pitch:-.207,fov:46
};
export const tempestSolids=[{p:cabinet,y:floor,w:.77,d:.87,yaw}];

const sheetSize=1024;
const marquee=[4,4,636,136],screen=[4,148,486,505],controls=[4,664,634,146];
const coin=[4,822,265,192],sideArt=[654,5,363,1009];
const profile=[[-.401,.055],[.265,.055],[.309,.134],[.309,.788],[.436,.866],
 [.436,.990],[.274,1.043],[.003,1.51],[.003,1.580],[.273,1.673],
 [.273,1.857],[-.139,1.937],[-.401,1.731]];

function drawCabinet(g){
 function paint([x,y,w,h],bg,draw){
  g.save();g.beginPath();g.rect(x,y,w,h);g.clip();g.translate(x,y);
  g.fillStyle=bg;g.fillRect(0,0,w,h);draw(w,h);g.restore();
 }
 function line(points,color,width=2,closed=false){
  g.beginPath();g.moveTo(...points[0]);for(const p of points.slice(1))g.lineTo(...p);
  if(closed)g.closePath();g.strokeStyle=color;g.lineWidth=width;g.stroke();
 }
 function label(s,x,y,font,color,align='center'){
  g.font=font;g.textAlign=align;g.fillStyle=color;g.fillText(s,x,y);
 }
 function web(cx,cy,rx,ry,n,color){
  const ring=(r,move)=>Array.from({length:n},(_,i)=>{
   const a=Math.PI*2*i/n+.20;return [cx+rx*r*Math.cos(a)+move,cy+ry*r*Math.sin(a)-move*.3];
  });
  const outer=ring(1,0),inner=ring(.19,rx*.19);line(outer,color,2,true);line(inner,color,2,true);
  for(let i=0;i<n;i++)line([outer[i],inner[i]],color,2);
  line(ring(.47,rx*.12),color,1,true);
 }
 paint(marquee,'#131121',(w,h)=>{
  for(let i=0;i<54;i++){g.fillStyle=i%4?'#9aa6cf':'#f9a93b';g.fillRect((i*101+15)%w,(i*i*71+17)%h,i%3+1,2)}
  web(60,90,142,61,12,'#a14296');web(536,42,111,51,12,'#214c9c');
  g.save();g.translate(w/2,102);g.transform(1,0,-.13,1,0,0);
  g.textAlign='center';g.font='bold 96px Impact, Arial Black, sans-serif';g.lineJoin='round';
  g.strokeStyle='#070719';g.lineWidth=14;g.strokeText('TEMPEST',0,0);
  g.strokeStyle='#ff8239';g.lineWidth=5;g.strokeText('TEMPEST',0,0);
  const glow=g.createLinearGradient(0,-67,0,2);glow.addColorStop(0,'#fff5a6');glow.addColorStop(.34,'#ffb443');
  glow.addColorStop(.52,'#fa8640');glow.addColorStop(.56,'#c64d8c');glow.addColorStop(1,'#743853');
  g.fillStyle=glow;g.fillText('TEMPEST',0,0);g.restore();
 });
 paint(screen,'#040817',(w,h)=>{
  label('HIGH SCORES',w/2,54,'bold 44px monospace','#ffea56');
  line([[52,68],[w-52,68]],'#257bdd');
  const scores=['148960','145228','138717','135004','127318','121805','119784','118409','114026','112640'];
  scores.forEach((score,i)=>{
   const y=108+i*35,c=i===5?'#ff678d':'#79f7d6';
   label(String(i+1).padStart(2,'0'),54,y,'bold 27px monospace','#7286e1','left');
   label(score,w*.52,y,'bold 32px monospace',c);
   label(i===5?'DMK':'REG',w-55,y,'bold 32px monospace',c,'right');
  });
  web(w*.5,h-45,w*.22,31,12,'#305ff7');
  line([[137,h-35],[147,h-44],[160,h-40],[148,h-35],[137,h-35]],'#fdda42',3);
 });
 paint(controls,'#171a2c',(w,h)=>{
  for(let i=0;i<11;i++)line([[i*81-230,0],[i*81+130,h]],i%2?'#ab3467':'#28529e',4);
  line([[0,128],[w,128]],'#ec993c',3);
  label('SPINNER',150,124,'bold 17px sans-serif','#fed254');
  label('FIRE',416,124,'bold 15px sans-serif','#e9c775');label('SUPERZAPPER',548,124,'bold 15px sans-serif','#e9c775');
 });
 paint(coin,'#252525',(w,h)=>{
  g.strokeStyle='#65686a';g.lineWidth=4;g.strokeRect(4,4,w-8,h-8);
  for(const x of [39,147]){
   g.fillStyle='#090a0b';g.fillRect(x-6,15,62,67);g.fillStyle='#f29658';g.fillRect(x,22,50,50);
   label('25¢',x+25,55,'bold 25px sans-serif','#6a211b');
   g.fillStyle='#0a0b0b';g.fillRect(x,127,52,32);g.fillStyle='#7b7c75';g.fillRect(x+3,125,46,4);
  }
  g.fillStyle='#c0bba8';g.beginPath();g.arc(w-20,94,6,0,2*Math.PI);g.fill();g.fillStyle='#292525';g.fillRect(w-21,91,2,7);
 });
 paint(sideArt,'#f2e7ca',(w,h)=>{
  const poly=(points,fill)=>{g.beginPath();g.moveTo(...points[0]);for(const pt of points.slice(1))g.lineTo(...pt);g.closePath();g.fillStyle=fill;g.fill()};
  poly([[0,27],[w,184],[w,275],[59,553],[170,844],[24,h],[0,h]],'#181322');
  web(105,343,200,127,12,'#6856ac');
  for(let i=0;i<5;i++){
   const t=i*11;
   line([[-5,575+t],[80,711+t],[143,834+t],[117,864+t],[53,917+t]],['#d94c49','#f38939','#ddad41','#ae509b','#5a55b1'][i],5);
  }
  const comet=(x,y,s,c)=>{
   g.save();g.translate(x,y);g.scale(s,s);
   poly([[0,-29],[13,-11],[10,-2],[28,-8],[47,-37],[40,1],[17,14],[5,34],[-5,17],[-31,38],[-21,10],[-48,1],[-19,0],[-12,-15]],c);
   line([[-17,1],[-6,-4],[0,4],[12,-2]],'#30263c',2);g.restore();
  };
  comet(97,342,1.55,'#f08044');comet(139,431,.69,'#db5868');comet(81,465,.53,'#ffb741');
 });
}

function mappedMesh(vertices,uvs,indices){
 const geom=new T.BufferGeometry();
 geom.setAttribute('position',new T.Float32BufferAttribute(vertices.flat(),3));
 geom.setAttribute('uv',new T.Float32BufferAttribute(uvs.flat(),2));
 geom.setIndex(indices);geom.computeVertexNormals();return geom;
}
function uv([x,y,w,h],u,v){return [(x+.5+(w-1)*u)/sheetSize,1-(y+.5+(h-1)*v)/sheetSize]}

export function buildFilmTempest(kit){
 const prop=kit.prop(cabinet,floor+.046,yaw);
 const black=kit.mat('Tempest black laminate',0x161a22,{roughness:.69});
 const trim=kit.mat('Tempest edge trim',0x292a2c,{roughness:.53}),knob=kit.mat('Tempest lathed aluminum',0xb0b2ae,{metalness:.54,roughness:.32});
 const red=kit.mat('Tempest pushbutton red',0xeb4534,{emissive:0x83311f,emissiveIntensity:.4});
 const yellow=kit.mat('Tempest pushbutton amber',0xf0a931,{emissive:0xb15b11,emissiveIntensity:.38});
 const ink=kit.print('Tempest screen and cabinet ink',sheetSize,sheetSize,drawCabinet);
 const emit=(geometry,mat)=>{prop.mesh(geometry,mat,0,0,0);geometry.dispose()};
 function panel(vertices,rect,mat=ink){
  emit(mappedMesh(vertices,[[0,1],[1,1],[1,0],[0,0]].map(([u,v])=>uv(rect,u,v)),[0,1,2,0,2,3]),mat);
 }
 const triangles=T.ShapeUtils.triangulateShape(profile.map(([z,y])=>new T.Vector2(z,y)),[]);
 for(const s of [-1,1]){
  const pts=profile.map(([z,y])=>[s*.378,y,z]);
  const sideUV=profile.map(([z,y])=>uv(sideArt,(s>0?1:-1)*z/.89+.48,1-y/1.94));
  emit(mappedMesh(pts,sideUV,triangles.flatMap(([a,b,c])=>s<0?[a,b,c]:[c,b,a])),ink);
 }
 // Each section joins the two cheeks. This closes the shoulder, speaker hood and recessed monitor.
 for(let i=0;i<profile.length;i++){
  const [z1,y1]=profile[i],[z2,y2]=profile[(i+1)%profile.length];
  panel([[-.379,y1,z1],[.379,y1,z1],[.379,y2,z2],[-.379,y2,z2]],marquee,black);
 }
 panel([[-.357,1.681,.275],[.357,1.681,.275],[.357,1.847,.275],[-.357,1.847,.275]],marquee);
 const atScreen=y=>.274+(1.043-y)*(.271/.467)+.007;
 panel([[-.268,1.068,atScreen(1.068)],[.268,1.068,atScreen(1.068)],[.268,1.496,atScreen(1.496)],[-.268,1.496,atScreen(1.496)]],screen);
 panel([[-.367,.994,.43],[.367,.994,.43],[.367,1.044,.278],[-.367,1.044,.278]],controls);
 prop.cyl(-.188,1.024,.36,.058,.061,.028,trim,20);prop.cyl(-.188,1.049,.36,.048,.051,.039,knob,20);
 for(const [x,m] of [[.108,red],[.25,yellow]]){
  prop.cyl(x,1.025,.36,.032,.032,.012,trim);
  prop.cyl(x,1.043,.36,.023,.025,.027,m);
 }
 panel([[-.158,.352,.312],[.158,.352,.312],[.158,.604,.312],[-.158,.604,.312]],coin);
 prop.box(0,.076,0,.69,.11,.64,black);
}
