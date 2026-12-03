import * as T from './vendor/three.module.min.js';

// Lettering is drawn in physical proportions before being packed into texture sheets.
const blockFace='"Court Block", "Arial Narrow", sans-serif';
const scriptFace='"Court Script", Georgia, serif';
const roundFace='"Court Geometric", "Trebuchet MS", sans-serif';
const serifFace='Georgia, "Times New Roman", serif';
const plainFace='Arial, sans-serif';

const treatments={
 pizza:    {ground:'#867760',ink:'#ffc358',edge:'#d6b792',font:blockFace,finish:'rivets',caps:true},
 kaboby:   {ground:'#242034',ink:'#647fff',edge:'#ba8662',font:scriptFace,finish:'kaboby'},
 mexican:  {ground:'#823e32',ink:'#ffd67e',edge:'#d4a068',font:roundFace,finish:'fiesta',caps:true},
 brass:    {ground:'#253934',ink:'#ffe7a7',edge:'#ad915b',font:serifFace,finish:'fine',caps:true},
 velvet:   {ground:'#543544',ink:'#fff0da',edge:'#b58f8d',font:scriptFace,finish:'scroll'},
 enamel:   {ground:'#e8d8b5',ink:'#483a38',edge:'#8f6c57',font:serifFace,finish:'keyline'},
 timber:   {ground:'#573b31',ink:'#ffdfab',edge:'#b88d65',font:serifFace,finish:'wood'},
 sport:    {ground:'#193d51',ink:'#f6e9c8',edge:'#db7957',font:blockFace,finish:'speed',caps:true},
 varsity:  {ground:'#733525',ink:'#fff0cb',edge:'#d9a852',font:blockFace,finish:'speed',caps:true},
 modern:   {ground:'#343846',ink:'#ffead1',edge:'#dc8271',font:roundFace,finish:'stripe'},
 electric: {ground:'#232b34',ink:'#c0efe4',edge:'#e27372',font:roundFace,finish:'tube'},
 records:  {ground:'#dda84f',ink:'#603421',edge:'#ac5d25',font:scriptFace,finish:'inset'},
 citrus:   {ground:'#683322',ink:'#fff0b0',edge:'#fa9c36',font:roundFace,finish:'wood'},
 stick:    {ground:'#285481',ink:'#fff7df',edge:'#f4ad3d',font:blockFace,finish:'carnival',caps:true},
 sun:      {ground:'#c9752d',ink:'#fff2ca',edge:'#683635',font:roundFace,finish:'inset'},
 cherry:   {ground:'#80383d',ink:'#fff1d5',edge:'#e4af7e',font:scriptFace,finish:'inset'},
 garden:   {ground:'#e0d8c5',ink:'#304e3f',edge:'#7d926c',font:serifFace,finish:'fine'},
 ink:      {ground:'#242527',ink:'#f6edda',edge:'#777670',font:serifFace,finish:'plain',caps:true},
 numbers:  {ground:'#c7baa3',ink:'#49433f',edge:'#8a7c67',font:plainFace,finish:'keyline'}
};
const signsByTreatment={
 pizza:[355],kaboby:[357],mexican:[359],
 brass:[126,233,238,322,360,150,205,267,368],
 velvet:[101,137,201,202,230,295,310,372,354],
 enamel:[114,110,169,210,225,239,263,271,317,379],
 timber:[121,133,165,178,215,223,242,245,309,367,376],
 sport:[109,146,149,214,250,258,312,325],
 varsity:[162,170,246,275,363,331],
 records:[125],citrus:[343],stick:[369],modern:[127,145,218,264,329,364,375,384],
 electric:[117,259,287,313,350,380],
 sun:[251,333,335],cherry:[141,153,353,356],
 garden:[104,154,206,211,219,229,254,365,371],
 ink:[118,130,138,207,222,226,234]
};
const bySuite=new Map(Object.entries(signsByTreatment).flatMap(([kind,ids])=>ids.map(id=>[id,kind])));
const custom={
 110:['Lady Foot Locker','','runner'],114:['Foot Locker','','runner'],
 121:['B. Dalton','BOOKSELLER','book'],125:['Licorice Pizza','','record'],
 133:["Miller’s Outpost",'','star'],145:['Contempo','CASUALS'],
 149:['Ritz','CAMERA','camera'],153:['Farr’s','HALLMARK'],
 169:["O’Malley’s",'ROWERS'],178:['R B','FURNITURE'],
 215:['California','SPORTSMAN'],
 225:['Crabtree & Evelyn',''],226:['Casual Corner',''],
 242:['Baldwin','PIANO','keys'],245:["Kirwin’s",'RESTAURANT AND BAR'],
 251:["McDonald’s",'','arches'],254:['General Nutrition','CENTER'],
 313:['Video Concepts','','scan'],322:['Kay','JEWELERS','gem'],
 343:['Orange Julius','','orange'],329:['gap','the'],333:['Potatoes, Potatoes',''],350:['PACIFIC FOUR','THEATRES','star'],
 353:["Swenson’s",'ICE CREAM'],354:['Donna’s','HALLMARK'],355:["PERRY’S PIZZA",''],
 365:['Chinese Little','EATING PLACE'],368:['Eyeglasses','BY DR. MAST'],
 369:['HOT DOG','ON A STICK'],375:['The Chipyard','CHOCOLATE CHIP COOKIES'],
 380:['Radio Shack','','signal']
};

export function storefrontTreatment(id,name){
 return treatments[/^Suite \d+$/.test(name)||id===399?'numbers':(bySuite.get(id)||'enamel')];
}

function line(g,x1,y1,x2,y2,color,weight=1){
 g.strokeStyle=color;g.lineWidth=weight;g.beginPath();g.moveTo(x1,y1);g.lineTo(x2,y2);g.stroke();
}
function lettering(g,word,x,y,maxWidth,height,style,{colored=false,font=style.font,weight='',ink=style.ink}={}){
 g.save();g.translate(x,y);g.font=(weight?weight+' ':'')+'100px '+font;
 g.textAlign='left';g.textBaseline='alphabetic';
 const textMetrics=g.measureText(word),ascent=textMetrics.actualBoundingBoxAscent||73,descent=textMetrics.actualBoundingBoxDescent||0;
 const scale=Math.min(height/(ascent+descent),maxWidth/Math.max(1,textMetrics.width));
 g.scale(scale,scale);const start=-textMetrics.width/2,baseline=(ascent-descent)/2;
 const deep=style.finish==='rivets'||style.finish==='fiesta'||style.finish==='kaboby';
 for(let d=deep?5:2;d>0;d--){g.fillStyle=d>2?'#412d28':'#614638';g.fillText(word,start+d*.55,baseline+d);}
 g.lineJoin='round';
 if(style.finish==='rivets'||style.finish==='tube'){g.lineWidth=style.finish==='tube'?2:1.8;g.strokeStyle=style.finish==='tube'?style.edge:'#fee1a0';g.strokeText(word,start,baseline-.5)}
 g.fillStyle=ink;g.fillText(word,start,baseline);
 if(colored){
  const colors=['#ffcf41','#e75a45','#98c451','#eeb346','#e5534b'];let prefix='';
  for(const ch of word){g.fillStyle=colors[prefix.length%colors.length];g.fillText(ch,start+g.measureText(prefix).width,baseline);prefix+=ch}
 }
 g.restore();
}

function emblem(g,mark,x,y,size,style){
 g.save();g.translate(x,y);g.scale(size/100,size/100);g.lineCap='round';g.lineJoin='round';
 const circle=(x,y,r,color)=>{g.fillStyle=color;g.beginPath();g.arc(x,y,r,0,Math.PI*2);g.fill()};
 const stroke=(points,col,width)=>{g.strokeStyle=col;g.lineWidth=width;g.beginPath();points.forEach(([x,y],i)=>i?g.lineTo(x,y):g.moveTo(x,y));g.stroke()};
 switch(mark){
 case 'orange':
  circle(0,2,40,'#e8892b');circle(0,2,33,'#ffe6a0');circle(0,2,28,'#e8892b');
  for(let k=0;k<8;k++){const ang=k*Math.PI/4;stroke([[0,2],[26*Math.cos(ang),2+26*Math.sin(ang)]],'#ffe6a0',3)}break;
 case 'record':
  circle(0,0,42,'#171820');for(const r of [21,27,33]){g.strokeStyle='#736a6e';g.lineWidth=1.8;g.beginPath();g.arc(0,0,r,.5,4.6);g.stroke()}circle(0,0,13,'#eead53');circle(0,0,3,'#282029');break;
 case 'book':
  for(const side of [-1,1]){stroke([[0,29],[side*38,17],[side*38,-25],[0,-13],[0,29]],style.ink,4);stroke([[side*7,-6],[side*30,-14]],style.edge,2)}break;
 case 'camera':
  g.fillStyle=style.ink;g.fillRect(-40,-22,80,52);g.fillRect(-24,-31,22,12);circle(7,3,20,style.ground);circle(7,3,13,style.edge);circle(7,3,8,style.ground);break;
 case 'gem':
  stroke([[-40,-11],[-24,-29],[23,-29],[40,-11],[0,32],[-40,-11],[40,-11]],style.ink,3);stroke([[-15,-11],[0,32],[15,-11],[0,-29],[-15,-11]],style.edge,2);break;
 case 'runner':
  for(let i=0;i<5;i++){g.fillStyle=i%2?'#f7ecda':'#28272a';g.fillRect(-31+i*13,-32,13,64)}break;
 case 'keys':
  for(let i=0;i<6;i++){g.fillStyle=style.ink;g.fillRect(-35+i*12,-22,10,46);if(i!==2&&i<5){g.fillStyle='#302725';g.fillRect(-30+i*12,-22,7,24)}}break;
 case 'arches':
  g.strokeStyle='#ffca42';g.lineWidth=9;g.beginPath();g.moveTo(-39,28);g.bezierCurveTo(-36,-60,-4,-57,0,16);g.bezierCurveTo(4,-57,36,-60,39,28);g.stroke();break;
 case 'signal':case 'scan':
  for(let i=0;i<4;i++)stroke([[-36,-20+i*13],[-14,-20+i*13],[-5,-29+i*13],[8,-12+i*13],[17,-20+i*13],[36,-20+i*13]],i%2?style.ink:style.edge,4);break;
 case 'star':
  g.fillStyle=style.ink;g.beginPath();for(let k=0;k<10;k++){const a=-Math.PI/2+k*Math.PI/5,r=k%2?14:37;k?g.lineTo(r*Math.cos(a),r*Math.sin(a)):g.moveTo(0,-r)}g.closePath();g.fill();break;
 }
 g.restore();
}

function paintStore(g,width,id,name,style){
 const h=128,w=width,{finish,ground,edge,ink}=style;
 g.fillStyle=ground;g.fillRect(0,0,w,h);
 if(['wood','fiesta','kaboby','rivets'].includes(finish)){
  for(let x=0;x<w;x+=finish==='rivets'?10:19){
   line(g,x,0,x,h,'rgba(30,18,21,.18)',2);line(g,x+2,0,x+2,h,'rgba(255,219,160,.16)',1);
  }
 }
 if(finish==='wood'||finish==='fiesta'||finish==='kaboby'){
  g.fillStyle=edge;g.fillRect(0,0,w,4);g.fillRect(0,h-5,w,5);
 }
 if(finish==='keyline'||finish==='fine'||finish==='rivets'||finish==='inset'){
  g.strokeStyle=edge;g.lineWidth=finish==='rivets'?5:2;g.strokeRect(6,6,w-12,h-12);
  if(finish==='fine'){g.lineWidth=1;g.strokeRect(11,11,w-22,h-22)}
 }
 if(finish==='rivets'){
  for(const y of [10,h-10])for(let x=12;x<w-8;x+=22){g.fillStyle='#735a48';g.fillRect(x-1,y-1,4,4);g.fillStyle='#ead3aa';g.fillRect(x-1,y-2,2,2)}
 }
 if(finish==='speed'||finish==='stripe'||finish==='tube'){
  for(const y of [13,20,108,115]){
   const dx=finish==='speed'?21:0;line(g,12+dx,y,w-12-dx,y,edge,y%2?3:1.5);
  }
 }
 if(finish==='carnival'){
  const colors=['#cc4b42','#e7b34d','#f8f0cc','#487aa4'];
  for(let i=0;i<w/19;i++){g.fillStyle=colors[i%4];g.fillRect(i*19,0,19,11);g.fillRect(i*19,h-11,19,11)}
 }
 if(finish==='scroll'){
  for(const side of [-1,1]){
   g.save();g.translate(side<0?14:w-14,64);g.scale(-side,1);g.beginPath();g.moveTo(0,0);g.bezierCurveTo(10,-3,15,-24,24,-15);g.bezierCurveTo(34,-6,13,4,1,0);g.strokeStyle=edge;g.lineWidth=2;g.stroke();g.restore();
  }
 }
 if(id===357){
  const split=w*.68;g.fillStyle='#161924';g.fillRect(11,15,split-12,98);g.strokeStyle='#b99772';g.lineWidth=2;g.strokeRect(11,15,split-12,98);
  lettering(g,'Kaboby',split*.51,62,split-31,69,style);
  // The blue ornament on the timber panel in the photograph is represented by a skewer and three curls.
  const x=split+(w-split)*.50,s=Math.min((w-split)/111,.84);
  g.save();g.translate(x,65);g.scale(s,s);line(g,-41,25,39,13,'#172342',6);line(g,-41,22,39,10,'#6494ff',5);
  for(const k of [-23,0,23]){g.strokeStyle='#557ff8';g.lineWidth=6;g.beginPath();g.moveTo(k-6,6);g.bezierCurveTo(k+12,-2,k-10,-13,k+6,-28);g.stroke()}g.restore();return;
 }
 if(id===359){lettering(g,"MEXICAN DAN’S",w/2,64,w-32,78,style,{colored:true});return}
 const entry=custom[id]||[name,''],main=style.caps?entry[0].toUpperCase():entry[0],sub=entry[1],mark=entry[2];
 const pad=finish==='scroll'?40:17,iconWidth=mark&&w>255?Math.min(105,w*.19):0,left=pad+iconWidth,right=w-pad;
 if(iconWidth)emblem(g,mark,pad+iconWidth*.42,64,iconWidth*.84,style);
 if(id===329){
  lettering(g,'the',left+(right-left)*.30,30,(right-left)*.26,19,style,{font:roundFace});
  lettering(g,'gap',(left+right)/2,73,right-left,81,style,{font:roundFace});return;
 }
 lettering(g,main,(left+right)/2,sub?49:64,right-left,sub?57:finish==='rivets'?80:71,style);
 if(sub){
  const tracking=sub.length<14?' '+Array.from(sub).join(' '):sub;
  lettering(g,tracking,(left+right)/2,97,right-left,19,style,{font:plainFace,weight:'bold'});
 }
}

const counterMenus={
 355:['CHEESE','PEPPERONI','COMBINATION'],
 357:['KABOBS','RICE','SIDES'],
 359:['TACOS','BURRITOS','DRINKS']
};
function paintMenu(g,w,id,style){
 g.fillStyle='#50372d';g.fillRect(0,0,w,128);
 const col=w/3;
 for(let k=0;k<3;k++){
  const x=k*col;
  g.fillStyle='#eed7a7';g.fillRect(x+3,4,col-6,120);
  g.fillStyle=k%2?'#70433a':'#774b37';g.fillRect(x+6,9,col-12,27);
  lettering(g,counterMenus[id][k],x+col/2,22,col-18,15,style,{font:blockFace,ink:'#fff1c9'});
  for(let r=0;r<4;r++){
   const y=51+r*17;
   line(g,x+col*.11,y,x+col*(.53+((k+r)%3)*.07),y,'#936f50',2);
   line(g,x+col*.80,y,x+col*.89,y,'#936f50',2);
  }
 }
}

// Keep small signs sharp without allocating one texture or draw call per storefront.
export function createShopSigns(){
 const sheetSize=2048,cellW=512,cellH=128,columns=sheetSize/cellW,capacity=columns*sheetSize/cellH;
 const sheets=[],entries=[];
 function paint(entry){
  const {sheet,px,py,id,name,width,style,menu}=entry,{ctx}=sheet;
  ctx.save();ctx.beginPath();ctx.rect(px,py,cellW,cellH);ctx.clip();ctx.translate(px,py);ctx.scale(cellW/width,1);
  if(menu)paintMenu(ctx,width,id,style);else paintStore(ctx,width,id,name,style);
  ctx.restore();
 }
 function allocate(id,name,aspect,menu=false){
  const index=entries.length,slot=index%capacity;
  if(slot===0){
   const c=document.createElement('canvas');c.width=c.height=sheetSize;
   const tex=new T.CanvasTexture(c);tex.name='Storefront lettering';tex.colorSpace=T.SRGBColorSpace;tex.anisotropy=8;
   sheets.push({ctx:c.getContext('2d'),tex,mat:new T.MeshBasicMaterial({map:tex,toneMapped:false})});
  }
  const sheet=sheets[sheets.length-1],px=(slot%columns)*cellW,py=Math.floor(slot/columns)*cellH;
  const entry={id,name,menu,width:cellH*aspect,style:storefrontTreatment(id,name),sheet,px,py};
  entries.push(entry);paint(entry);sheet.tex.needsUpdate=true;
  return {mat:sheet.mat,u:(px+1)/sheetSize,v:1-(py+cellH-1)/sheetSize,du:(cellW-2)/sheetSize,dv:(cellH-2)/sheetSize};
 }
 return {allocate,redraw(){entries.forEach(paint);for(const sheet of sheets)sheet.tex.needsUpdate=true}};
}

export const shopFontFamilies=['Court Block','Court Script','Court Geometric'];
