import * as T from './vendor/three.module.min.js';

// The twin windows share one print sheet, just as the film offers and enlargements
// share one graphic treatment. Each shelf remains entirely behind its display glass.
export function createCameraWindow({add,at,box,paint}){
 const ink='#19292f',paper='#f0e7cb',saffron='#f3b12f',red='#c85139',teal='#47817e';
 const c=document.createElement('canvas');c.width=768;c.height=512;
 const g=c.getContext('2d'),regions=new Map();
 function tile(name,x,y,w,h,draw){
  g.save();g.translate(x,y);g.beginPath();g.rect(0,0,w,h);g.clip();draw();g.restore();
  const p=new T.PlaneGeometry(1,1),uv=p.attributes.uv;
  for(let i=0;i<uv.count;i++)uv.setXY(i,(x+1+uv.getX(i)*(w-2))/c.width,1-(y+1+(1-uv.getY(i))*(h-2))/c.height);
  regions.set(name,p);
 }
 function rect(x,y,w,h,color){g.fillStyle=color;g.fillRect(x,y,w,h)}
 function label(text,x,baseline,font,color){g.fillStyle=color;g.font=font;g.fillText(text,x,baseline)}
 function polygon(points,color){
  g.fillStyle=color;g.beginPath();points.forEach(([x,y],i)=>i?g.lineTo(x,y):g.moveTo(x,y));g.closePath();g.fill();
 }
 // An original travel slide and a darkroom contact strip become backlit counter enlargements.
 tile('slide',0,0,280,376,()=>{
  rect(0,0,280,376,paper);rect(10,10,260,356,ink);
  label('COLOR SLIDES',24,40,'bold 24px Arial',paper);
  rect(24,53,232,204,'#588e98');rect(24,151,232,106,'#f4bd72');
  g.fillStyle='#fee3aa';g.beginPath();g.arc(195,113,24,0,2*Math.PI);g.fill();
  g.save();g.beginPath();g.rect(24,53,232,204);g.clip();
  polygon([[24,170],[96,84],[154,158],[185,126],[256,187],[256,232],[24,232]],'#6b757b');
  polygon([[70,116],[96,84],[125,121],[111,112],[103,117],[93,103],[81,116]],'#f6e9ce');
  polygon([[24,183],[101,159],[150,173],[208,147],[256,167],[256,257],[24,257]],'#416965');
  polygon([[24,209],[103,199],[153,184],[196,185],[256,169],[256,257],[24,257]],'#224649');
  polygon([[124,257],[105,245],[165,221],[141,216],[208,195],[230,188],[191,203],[157,215],[184,221],[134,244],[165,257]],'#97beb0');
  g.restore();
  label('35mm',23,317,'bold 71px Arial',saffron);
  label('TRANSPARENCY FILM',25,346,'bold 18px Arial',paper);
 });
 tile('print',288,0,280,376,()=>{
  rect(0,0,280,376,paper);rect(10,10,260,356,ink);
  label('BLACK & WHITE',23,40,'bold 24px Arial',paper);
  rect(24,53,232,204,'#bcbeba');rect(24,172,232,85,'#767e7d');
  // A monochrome California pier print under a contact-sheet edge.
  for(let i=0;i<14;i++){const x=26+i*17;rect(x,62,10,5,ink);rect(x,243,10,5,ink)}
  for(let i=0;i<10;i++)rect(24+(i*19)%46,170+i*6,185-(i*17)%82,1,'#c6c5bc');
  polygon([[24,194],[215,145],[248,145],[24,207]],ink);
  for(let i=0;i<8;i++){
   const t=i/8,x=33+198*t,y=202-52*t;
   rect(x,y,8-5*t,40-21*t,ink);rect(x,y-19+9*t,2,15-7*t,ink);
  }
  polygon([[24,174],[230,137],[242,137],[24,179]],ink);
  label('PRINTS',22,317,'bold 61px Arial',paper);
  label('DARKROOM SERVICES',24,346,'bold 18px Arial','#b9c5bf');
 });
 for(const [i,key,bg,accent,speed] of [[0,'gold',saffron,red,'100'],[1,'green',teal,'#d69b54','400']]){
  tile(key,576,i*96,184,88,()=>{
   rect(0,0,184,88,bg);rect(0,0,184,13,ink);
   for(let n=0;n<3;n++)polygon([[121+9*n,14],[126+9*n,14],[159+9*n,65],[154+9*n,65]],accent);
   label('COLOR',8,37,'bold 20px Arial',ink);label(speed,7,69,'bold 36px Arial',paper);
   rect(0,74,184,14,ink);label('35 mm   •   36 EXP.',7,85,'bold 11px Arial',paper);
  });
 }
 tile('grip',576,386,184,92,()=>{
  rect(0,0,184,92,'#28292b');
  for(let y=3;y<90;y+=4)for(let x=(y%3)+1;x<182;x+=5)rect(x,y,2,1,'#4b4c48');
  rect(0,4,184,2,'#898b82');rect(163,8,16,81,'#1c2021');
  for(let x=165;x<179;x+=4)rect(x,10,1,77,'#71736d');
 });
 tile('lens',576,192,184,184,()=>{
  rect(0,0,184,184,'#22282a');
  function disk(r,color){g.fillStyle=color;g.beginPath();g.arc(92,92,r,0,Math.PI*2);g.fill()}
  disk(88,'#99968e');disk(85,'#242629');disk(73,'#161a1b');disk(68,'#677a74');disk(65,'#233941');
  const coating=g.createRadialGradient(68,59,2,97,103,73);coating.addColorStop(0,'#a1c7bd');coating.addColorStop(.26,'#426767');coating.addColorStop(.66,'#334352');coating.addColorStop(1,'#776580');disk(60,coating);
  const iris=Array.from({length:6},(_,i)=>[92+27*Math.cos(i*Math.PI/3),92+27*Math.sin(i*Math.PI/3)]);polygon(iris,'#15282b');
  polygon([[61,62],[83,50],[93,53],[65,70]],'#c3d9c6');
  label('50 mm',76,25,'bold 10px Arial',paper);
 });
 const texture=new T.CanvasTexture(c);texture.name='Ritz Camera window prints';texture.colorSpace=T.SRGBColorSpace;texture.anisotropy=8;
 const print=new T.MeshStandardMaterial({map:texture,emissiveMap:texture,emissive:0xffffff,emissiveIntensity:.30,roughness:.6});
 const up=new T.Vector3(0,1,0),barrel=new T.CylinderGeometry(1,1,1,16);
 barrel.rotateX(Math.PI/2);
 const prism=new T.CylinderGeometry(.50,1,1,4,1,false,Math.PI/4);
 const metal='#b9b9ab',charcoal='#34383a';
 return function dressCameraWindow(point,length,yaw,base,side){
  const pos=(x,d)=>point(.5+x/length,d),yawQ=new T.Quaternion().setFromAxisAngle(up,yaw);
  const block=(x,y,d,w,h,z,color)=>box(pos(x,d),base+y,w,h,z,paint(color),yaw);
  const image=(name,x,y,d,w,h)=>add(regions.get(name),print,at(pos(x,d),base+y),yawQ,new T.Vector3(w,h,1));
  const width=Math.min(side===0?.73:.84,length*.70),photoH=width*376/280;
  const printX=side===0?length*.13:0;
  block(0,1.45,-.699,length*.92,.64,.040,'#b3a78d');
  block(0,1.24,-.671,length*.92,.025,.008,paper);
  block(printX,2.10,-.69,width+.042,photoH+.042,.042,metal);
  image(side===0?'print':'slide',printX,2.10,-.663,width,photoH);
  block(0,1.01,-.50,length*.88,.38,.37,charcoal);
  block(0,1.217,-.50,length*.89,.034,.38,paper);
  block(0,1.161,-.31,length*.87,.012,.014,side===0?saffron:teal);
  function camera(x,d,plinthHeight,silver,longLens){
   const y=1.234+plinthHeight,top=silver?metal:charcoal;
   block(x,1.234+plinthHeight/2,d,.29,plinthHeight,.23,'#9f8d77');
   block(x,y+.073,d,.229,.146,.091,charcoal);
   image('grip',x,y+.077,d+.047,.222,.101);
   block(x,y+.022,d+.048,.196,.016,.010,top);
   block(x,y+.127,d+.001,.229,.029,.098,top);
   add(prism,paint(top),at(pos(x,d),base+y+.151),yawQ,new T.Vector3(.065,.05,.061));
   block(x-.081,y+.159,d,.037,.036,.043,charcoal);
   block(x+.082,y+.152,d+.017,.028,.024,.024,metal);
   const z=longLens?.132:.08;
   const tube=(radius,depth,dz,color)=>add(barrel,paint(color),at(pos(x,d+dz),base+y+.077),yawQ,new T.Vector3(radius,radius,depth));
   tube(.060,.016,.055,metal);tube(.055,z,.061+z/2,charcoal);
   for(const k of [.22,.38,.78])tube(.056,.005,.061+z*k,'#6d6a62');
   // The printed lens element is inset in the physical focus barrel.
   const r=.054,glass=regions.get('lens'),face=new T.CircleGeometry(r,16);
   const uv=face.attributes.uv,source=glass.attributes.uv;
   for(let i=0;i<uv.count;i++)uv.setXY(i,source.getX(0)+(source.getX(1)-source.getX(0))*uv.getX(i),source.getY(2)+(source.getY(0)-source.getY(2))*uv.getY(i));
   add(face,print,at(pos(x,d+.063+z),base+y+.077),yawQ);face.dispose();
  }
  camera(-length*.225,-.52,.085,side===0,false);
  camera(length*.14,-.57,.19,side!==0,true);
  for(let i=0;i<5;i++){
   const x=(i%3-1)*.110+length*.25,d=-.395-(i>2?.01:0),y=1.234+.044+(i>2?.088:0);
   block(x,y,d,.104,.087,.065,side===0?saffron:teal);
   image(side===0?'gold':'green',x,y,d+.034,.102,.084);
  }
  // A pair of opened 135 cartridges gives the packs a familiar scale.
  const cartridge=new T.CylinderGeometry(.025,.025,.065,12);
  const cap=new T.CylinderGeometry(.026,.026,.006,12);
  for(let i=0;i<2;i++){
   const x=-length*.39+i*.064,d=-.366;
   add(cartridge,paint(i?saffron:teal),at(pos(x,d),base+1.268),yawQ);
   for(const y of [1.238,1.302])add(cap,paint(charcoal),at(pos(x,d),base+y),yawQ);
   add(cap,paint(charcoal),at(pos(x,d),base+1.311),yawQ,new T.Vector3(.36,2,.36));
  }
  cartridge.dispose();cap.dispose();
 };
}
