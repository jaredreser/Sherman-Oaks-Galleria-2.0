import * as T from './vendor/three.module.min.js';

// Each entry lists real-world product dimensions in metres and a painter for its three display variations.
export function createFavoriteDisplays({add,at,box,material}){
 const cell=128,columns=8,rows=4;
 const canvas=document.createElement('canvas');canvas.width=columns*cell;canvas.height=rows*cell;
 const ctx=canvas.getContext('2d');
 const fill=(c,x,y,w,h)=>{ctx.fillStyle=c;ctx.fillRect(x,y,w,h)};
 function polygon(color,points){
  ctx.fillStyle=color;ctx.beginPath();points.forEach(([x,y],i)=>i?ctx.lineTo(x,y):ctx.moveTo(x,y));ctx.closePath();ctx.fill();
 }
 function stroke(color,width,points){
  ctx.strokeStyle=color;ctx.lineWidth=width;ctx.beginPath();points.forEach(([x,y],i)=>i?ctx.lineTo(x,y):ctx.moveTo(x,y));ctx.stroke();
 }
 const dot=(c,x,y,r)=>{ctx.fillStyle=c;ctx.beginPath();ctx.arc(x,y,r,0,Math.PI*2);ctx.fill()};
 function label(word,x,y,size,color,maxWidth=116){
  ctx.font='bold '+size+'px sans-serif';ctx.fillStyle=color;ctx.textAlign='center';ctx.fillText(word,x,y,maxWidth);
 }
 function comic(i){
  const sky=['#b84942','#376f9f','#683e73'][i],ink=['#ffe159','#e1f7f8','#ffbe64'][i],cloth=['#315479','#c33344','#429996'][i];
  fill(sky,0,0,128,128);
  for(let y=8;y<110;y+=9)for(let x=5;x<128;x+=9)dot('#fbdb993e',x+(y%2)*4,y,1.1);
  polygon('#273544',[[0,103],[15,93],[16,84],[28,82],[32,90],[49,78],[59,88],[82,75],[92,83],[110,77],[128,82],[128,128],[0,128]]);
  polygon(ink,[[58,67],[91,43],[81,65],[99,64],[69,87],[44,100]]);
  polygon(cloth,[[56,75],[66,58],[78,60],[82,72],[67,99],[42,116],[36,111]]);
  stroke(cloth,8,[[67,65],[83,44],[97,36]]);dot('#eec39b',98,35,5);
  dot('#eec39b',72,53,8);fill(cloth,64,48,17,5);
  fill('#fff1c7',4,4,13,17);label(String(i+1),10,17,10,'#19283b',10);
  label(['BOLT!','ORBIT','NOVA'][i],74,29,26,ink,96);
  fill('#eee2c4',5,110,21,12);
  for(let k=0;k<7;k++)fill('#222c34',7+k*2.3,113,1,7);
 }
 function records(i){
  fill(['#193b55','#6b3857','#184e54'][i],0,0,128,128);
  if(i===0){
   dot('#efb379',83,49,21);polygon('#c87855',[[0,109],[34,59],[58,80],[78,54],[128,93],[128,128],[0,128]]);
   polygon('#243d54',[[0,126],[30,90],[52,104],[90,66],[128,95],[128,128],[0,128]]);
  }else if(i===1){
   for(let n=0;n<5;n++){ctx.strokeStyle=['#f0ae7d','#cb6084'][n%2];ctx.lineWidth=2;ctx.beginPath();ctx.arc(64,77,15+n*7,0,Math.PI*2);ctx.stroke()}
   stroke('#efd0ab',6,[[10,100],[43,66],[56,81],[85,46],[116,84]]);
  }else{
   for(let y=0;y<7;y++){
    const pts=[];for(let x=0;x<=128;x+=4)pts.push([x,58+y*7+Math.sin(x*.065+y*.4)*9]);stroke(y%2?'#73bbac':'#e4c788',3,pts);
   }
  }
  label(['NIGHT DRIVE','STEREO','LONG WAVE'][i],64,23,13,'#fff1ce');fill('#dab878',47,28,34,2);
 }
 function games(i){
  fill('#1a2133',0,0,128,128);fill(['#524d9a','#256d65','#963b49'][i],6,14,116,98);
  if(i===0){
   for(const [x,y] of [[11,27],[82,44],[104,21],[39,50],[11,87]])dot('#f8d98b',x,y,2);
   polygon('#cbd8d1',[[28,94],[64,40],[98,96],[71,82],[63,89],[55,82]]);
   polygon('#6a8bb3',[[55,77],[64,51],[75,77],[65,71]]);
   polygon('#f2ab57',[[53,84],[65,111],[76,84],[66,92]]);
  }else if(i===1){
   dot('#e8cb78',86,48,15);polygon('#22473f',[[5,87],[49,57],[80,81],[121,59],[121,111],[5,111]]);
   for(const x of [37,70]){fill('#d4bc8a',x,70,19,26);for(let j=0;j<3;j++)fill('#d4bc8a',x+j*7,63,5,9)}
   fill('#a79978',49,78,32,18);fill('#3f4542',57,84,8,13);
  }else{
   polygon('#ebbb7c',[[3,106],[55,44],[77,44],[124,106]]);polygon('#3f4058',[[12,106],[59,44],[72,44],[113,106]]);
   stroke('#f7ce79',3,[[62,72],[64,62]]);polygon('#45a6a5',[[29,91],[42,78],[75,74],[95,89],[93,100],[33,100]]);fill('#d5ddce',33,91,12,4);fill('#d5ddce',80,91,12,4);
  }
  label(['ORBIT RUN','ARCADIA','TURBO'][i],64,32,16,'#ffeab5');fill('#c4c3bb',8,117,67,3);fill('#e2d6ac',96,116,23,5);
 }
 function toy(i){
  const frame=['#d34d3c','#24568c','#db9538'][i],figure=['#3373b3','#eac760','#da6958'][i];
  fill(frame,0,0,128,128);fill('#ead8ac',8,25,112,85);fill('#5f8490',12,29,104,76);
  if(i===0){
   dot('#efb999',62,48,10);fill(figure,48,60,29,22);fill('#1f3850',51,82,10,19);fill('#1f3850',65,82,10,19);
   stroke(figure,7,[[47,64],[37,74],[29,61]]);stroke(figure,7,[[76,64],[87,77],[97,72]]);
  }else if(i===1){
   fill(figure,29,64,65,19);fill('#e9bc4b',60,50,24,22);fill('#c3e4db',64,54,15,10);
   for(const x of [39,79]){dot('#28343e',x,84,11);dot('#c1b99e',x,84,5)}
  }else{
   for(const [x,y,col] of [[26,77,'#e36745'],[53,77,'#3f83ba'],[80,77,'#e9c354'],[40,49,'#baca70'],[67,49,'#dd8aaf']]){fill(col,x,y,23,23);fill('#e8e1bd',x+3,y+4,17,15)}
  }
  stroke('#d0eadb',2,[[15,100],[15,34],[38,34]]);label(['ACTION!','RALLY','BLOCKS'][i],64,18,15,'#fff5b6');
  fill('#f0d482',9,115,67,5);
 }
 function apparel(i,denim){
  const color=denim?['#466783','#3f5274','#64859a'][i]:['#bb5355','#5c998e','#d1ac64'][i];
  const light=denim?'#d6b388':'#f2d7ac';
  polygon(color,[[36,20],[54,13],[74,13],[92,20],[113,54],[105,83],[91,80],[91,113],[37,113],[37,80],[24,83],[16,54]]);
  polygon('#384051',[[49,17],[63,26],[79,17],[70,35],[64,29],[57,35]]);
  stroke(light,2,[[65,32],[65,110]]);stroke(light,2,[[40,44],[89,44]]);
  for(const x of [43,72]){stroke(light,2,[[x,52],[x+13,52],[x+13,63],[x+7,66],[x,63],[x,52]])}
  for(const y of [45,61,77,93])dot('#dcc691',67,y,1.8);
  stroke('#35404e',4,[[36,108],[91,108]]);
  // Thin dress stand visible through the silhouette, rooted on the shelf.
  fill('#6c655d',61,112,5,12);fill('#6c655d',45,121,37,5);
 }
 function sneaker(i){
  ctx.translate(0,31);
  const trim=['#bc4f4a','#396882','#67916b'][i];
  polygon('#eee4cb',[[6,80],[17,75],[23,36],[42,47],[57,42],[82,63],[111,73],[122,86],[121,96],[7,96]]);
  polygon(trim,[[20,76],[26,44],[40,54],[36,79]]);stroke(trim,6,[[42,80],[71,61],[101,78]]);
  for(let j=0;j<4;j++)stroke('#efe3cb',3,[[49+j*6,55+j*3],[59+j*5,52+j*3]]);
  stroke('#283648',4,[[8,93],[86,94],[118,90]]);
 }
 function radio(i){
  fill(['#303943','#41504e','#645254'][i],0,0,128,128);
  fill('#28312f',7,12,114,23);fill('#eac88e',10,14,105,12);
  for(let k=0;k<15;k++)fill('#725c41',14+k*6,17,1,k%2?5:8);
  fill('#e64b37',40+i*20,12,2,14);
  for(const x of [24,104]){dot('#78817a',x,77,20);dot('#222d33',x,77,17);dot('#5a6968',x,77,8)}
  fill('#1b2528',47,60,34,35);fill('#b1ada2',51,67,26,15);dot('#3b4749',58,73,3);dot('#3b4749',70,73,3);
  fill('#a6a59b',49,99,30,4);
 }
 const items=new Map([
  [144,{size:[.19,.29,.025],paint:comic}],[375,{size:[.315,.315,.02],paint:records}],
  [238,{size:[.235,.285,.055],paint:games}],[106,{size:[.32,.32,.11],paint:toy}],
  [279,{size:[.45,.59,0],paint:i=>apparel(i,false)}],[133,{size:[.45,.59,0],paint:i=>apparel(i,true)}],
  [114,{size:[.29,.21,0],paint:sneaker}],[380,{size:[.365,.21,.13],paint:radio}]
 ]);
 const artwork=new T.CanvasTexture(canvas);artwork.colorSpace=T.SRGBColorSpace;artwork.anisotropy=4;artwork.name='Merchandise artwork';
 const print=new T.MeshBasicMaterial({map:artwork,alphaTest:.5,toneMapped:false,side:T.DoubleSide});
 const sides=material('Merchandise box sides',0x65544c),riser=material('Window display stands',0xb8a893);
 let slot=0;
 for(const product of items.values()){
  product.faces=[];
  for(let i=0;i<3;i++){
   const col=slot%columns,row=Math.floor(slot/columns);
   ctx.save();ctx.translate(col*cell+2,row*cell+2);ctx.scale((cell-4)/128,(cell-4)/128);ctx.beginPath();ctx.rect(0,0,128,128);ctx.clip();
   product.paint(i);ctx.restore();
   const face=new T.PlaneGeometry(product.size[0],product.size[1]),uv=face.attributes.uv;
   for(let k=0;k<uv.count;k++){
    uv.setXY(k,(col*cell+2.5+uv.getX(k)*(cell-5))/canvas.width,1-(row*cell+2.5+(1-uv.getY(k))*(cell-5))/canvas.height);
   }
   product.faces.push(face);slot++;
  }
 }
 artwork.needsUpdate=true;
 const up=new T.Vector3(0,1,0);
 return function draw(id,pt,nw,spans,ang,base){
  const product=items.get(id);if(!product)return false;
  const [width,height,depth]=product.size,section=nw/spans,shelf=section*.65;
  const count=Math.max(1,Math.min(4,Math.floor(shelf/(width+.04))));
  const [gx,gz]=pt(0,0),first=Math.abs(Math.round(gx+2*gz))%3;
  const rotation=new T.Quaternion().setFromAxisAngle(up,ang);
  for(let span=0;span<spans;span++){
   const center=(span+.5)/spans;
   for(let j=0;j<count;j++){
    const x=center+(j-(count-1)/2)*(width+.04)/nw;
    // Alternate shelf stands give the covers a low stepped silhouette.
    const stand=(j+span)%2?.079:.022,z=stand>.03?-.57:-.42;
    const scale=Math.min(1,shelf/width),itemWidth=width*scale;
    box(pt(x,z),base+.82+stand/2,itemWidth*.92,stand,Math.max(.12,depth+.018),riser,ang);
    const y=base+.82+stand+height/2;
    if(depth)box(pt(x,z),y,itemWidth,height,depth,sides,ang);
    const variation=(first+span+j)%3;
    add(product.faces[variation],print,at(pt(x,z+depth/2+.002),y),rotation,new T.Vector3(scale,1,1));
   }
  }
  return true;
 };
}
