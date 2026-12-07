import * as T from './vendor/three.module.min.js';
import {retailTenantName} from './retail-tenants.mjs';
import {paintSimplyItalian} from './simply-italian-sign.mjs';
import {paintFoodCourt80} from './food-signs-1980s.mjs';
import {paintFoodCourt90,paintFoodMenu90} from './food-signs-1990s.mjs';
import {foodCourtTenants90} from './food-court-tenants-1990s.mjs';

// Lettering is drawn in physical proportions before being packed into texture sheets.
const blockFace='"Court Block", "Arial Narrow", sans-serif';
const scriptFace='"Court Script", Georgia, serif';
const roundFace='"Court Geometric", "Trebuchet MS", sans-serif';
const serifFace='Georgia, "Times New Roman", serif';
const plainFace='Arial, sans-serif';

const treatments={
 pizza:    {ground:'#797260',ink:'#ffbd45',edge:'#cbbba0',font:blockFace,finish:'rivets',caps:true},
 kaboby:   {ground:'#a66e50',ink:'#95b0ff',edge:'#d5ad81',font:scriptFace,finish:'kaboby'},
 mexican:  {ground:'#75402e',ink:'#fff0c5',edge:'#d2a177',font:blockFace,finish:'fiesta',caps:true},
 deli:     {ground:'#1d252b',ink:'#d7f4ff',edge:'#baa284',font:blockFace,finish:'marquee',caps:true},
 creamery: {ground:'#304b43',ink:'#f2f7e9',edge:'#c5c8b6',font:serifFace,finish:'creamery',caps:true},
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
 comics:   {ground:'#1c405e',ink:'#ffdf46',edge:'#d94541',font:blockFace,finish:'print'},
 toys:     {ground:'#ffde56',ink:'#c42329',edge:'#2151a0',font:blockFace,finish:'train'},
 metro:    {ground:'#242b39',ink:'#f1ead8',edge:'#8fcec4',font:roundFace,finish:'deco'},
 software: {ground:'#292331',ink:'#efc5ff',edge:'#ab74de',font:serifFace,finish:'tube'},
 goody:    {ground:'#142f55',ink:'#f8cf37',edge:'#fff8d9',font:roundFace,finish:'groove'},
 cinema:   {ground:'#ba362b',ink:'#173f88',edge:'#ffd065',font:blockFace,finish:'lightbox'},
 cookies:  {ground:'#59362c',ink:'#ffdfaa',edge:'#c28c59',font:scriptFace,finish:'wood'},
 sportswear:{ground:'#f8eee0',ink:'#bd3633',edge:'#282323',font:blockFace,finish:'keyline'},
 wayfinding:{ground:'#c7baa3',ink:'#49433f',edge:'#8a7c67',font:plainFace,finish:'keyline'},
 italian:  {ground:'#fdfdfb',ink:'#c72229',edge:'#ff6cb8',font:plainFace,finish:'italian-neon'}
};
const signsByTreatment={
 pizza:[355],kaboby:[357],mexican:[359],deli:[367],creamery:[353],
 comics:[144],toys:[106],metro:[279],software:[238],goody:[375],cinema:[350],cookies:[352],sportswear:[114],
 brass:[126,233,322,360,150,267,368],italian:[205],
 velvet:[101,137,201,202,230,295,310,372,354],
 enamel:[110,169,210,225,239,263,271,317,379],
 timber:[121,133,165,178,215,223,242,245,309,376],
 sport:[109,146,149,214,250,258,312,325],
 varsity:[162,170,246,275,363,331],
 records:[125],citrus:[343],stick:[369],modern:[127,145,218,264,329,364,384],
 electric:[117,259,287,313,380],
 sun:[251,333,335],cherry:[141,153,356],
 garden:[104,154,206,211,219,229,254,365,371],
 ink:[118,130,138,207,222,226,234]
};
const bySuite=new Map(Object.entries(signsByTreatment).flatMap(([kind,ids])=>ids.map(id=>[id,kind])));
const custom={
 110:['Lady Foot Locker','','runner'],114:['Foot Locker','','referee'],
 121:['B. Dalton','BOOKSELLER','book'],125:['Licorice Pizza','','record'],
 133:["Miller’s Outpost",'','mountains'],145:['Contempo','CASUALS'],
 149:['Ritz','CAMERA','camera'],153:['Farr’s','HALLMARK'],
 169:["O’Malley’s",'ROWERS'],178:['R B','FURNITURE'],
 215:['California','SPORTSMAN'],
 225:['Crabtree & Evelyn',''],226:['Casual Corner',''],
 242:['Baldwin','PIANO','keys'],245:["Kirwin’s",'RESTAURANT AND BAR'],
 251:["McDonald’s",'','arches'],254:['General Nutrition','CENTER'],
 313:['Video Concepts','','scan'],322:['Kay','JEWELERS','gem'],
 343:['Orange Julius','','orange'],329:['gap','the'],333:['Potatoes, Potatoes',''],
 353:["SWENSEN’S",''],354:['Donna’s','HALLMARK'],355:["PERRY’S PIZZA",''],
 365:['Chinese Little','EATING PLACE'],368:['Eyeglasses','BY DR. MAST'],
 369:['HOT DOG','ON A STICK'],352:['The Chipyard','CHOCOLATE CHIP COOKIES','cookie'],
 238:['Software Etc.','VIDEO GAMES','diskette'],279:['METROPOLIS','CLOTHING','skyline'],
 380:['Radio Shack','','signal']
};

// These select the tenant's visual language rather than inheriting the former
// occupant's piano, nutrition or candy sign merely because the bay is shared.
const eraTreatments={
 brick:{238:'brass',279:'velvet',375:'cookies'},
 photo:{259:'comics',154:'velvet',142:'enamel',113:'ink',242:'ink',233:'brass',141:'brass',371:'cookies',363:'garden'}
};
const eraCustom={
 brick:{
  238:['Orofino','FINE JEWELERS','gem'],
  279:['Laury’s','BOUTIQUE'],
  375:['The Chipyard','CHOCOLATE CHIP COOKIES','cookie']
 },
 photo:{
  259:['Cartoon Junction','','star'],
  154:['Victoria’s Secret',''],
  142:['Footnotes',''],
  113:['Circle Gallery',''],
  242:['Essex',''],
  233:['Hudson Goodman','JEWELRY','gem'],
  141:['Swiss','JEWELERS','gem'],
  371:['Belgian Waffle',''],
  363:['Fast and Natural','']
 }
};

export function storefrontTreatment(id,era='photo'){
 id=Number(id);
 const variant=era==='brick'?'brick':'photo';
 if(variant==='photo'&&foodCourtTenants90[id])return {...foodCourtTenants90[id].style,font:blockFace};
 return treatments[eraTreatments[variant][id]||(id===399?'wayfinding':bySuite.get(id)||'enamel')];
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
 for(let d=deep?5:2;d>0;d--){g.fillStyle=style.finish==='kaboby'?'#11245c':style.finish==='rivets'?(d>2?'#302a24':'#59422f'):d>2?'#412d28':'#614638';g.fillText(word,start+d*.55,baseline+d);}
 g.lineJoin='round';
 if(style.finish==='kaboby'){
  g.shadowColor='#2456ff';g.shadowBlur=9;g.lineWidth=3;g.strokeStyle='#3561ff';g.strokeText(word,start,baseline);
 }
 if(style.finish==='rivets'||style.finish==='tube'){g.lineWidth=style.finish==='tube'?2:1.8;g.strokeStyle=style.finish==='tube'?style.edge:'#fee1a0';g.strokeText(word,start,baseline-.5)}
 g.fillStyle=ink;g.fillText(word,start,baseline);
 if(colored){
  const colors=['#ffcf41','#e75a45','#98c451','#eeb346','#e5534b'];let prefix='';
  for(const ch of word){g.fillStyle=colors[prefix.length%colors.length];g.fillText(ch,start+g.measureText(prefix).width,baseline);prefix+=ch}
 }
 g.restore();
}

function marqueeBulbs(g,w,h,inset=8){
 // The tiny warm lamps are artwork in the existing sign atlas, not point lights.
 const lamp=(x,y)=>{
  g.fillStyle='rgba(255,216,132,.24)';g.beginPath();g.arc(x,y,4,0,Math.PI*2);g.fill();
  g.fillStyle='#ffedbc';g.beginPath();g.arc(x,y,1.9,0,Math.PI*2);g.fill();
  g.fillStyle='#fffbe8';g.fillRect(x-.6,y-.8,1.2,1.2);
 };
 for(let x=inset+3;x<w-inset;x+=18){lamp(x,inset);lamp(x,h-inset)}
 for(let y=inset+18;y<h-inset;y+=18){lamp(inset,y);lamp(w-inset,y)}
}

function mexicanLetters(g,w){
 // The reference has tall cream letters on individual red, yellow and green panels.
 const word="MEXICAN DAN’S",palette=['#b32a28','#bb9737','#285b3d','#a42526','#366647'];
 g.save();g.font='100px '+blockFace;g.textBaseline='alphabetic';g.textAlign='left';
 const widths=Array.from(word,ch=>ch===' '?24:g.measureText(ch).width+9),total=widths.reduce((a,b)=>a+b,0);
 const metric=g.measureText(word),ascent=metric.actualBoundingBoxAscent||73,descent=metric.actualBoundingBoxDescent||0;
 const scale=Math.min(94/(ascent+descent+14),(w-34)/total);
 g.translate((w-total*scale)/2,64);g.scale(scale,scale);
 let x=0,index=0;
 for(const [i,ch]of Array.from(word).entries()){
  const cw=widths[i];
  if(ch!==' '){
   g.fillStyle='#3e2924';g.fillRect(x-2,-53,cw,110);
   g.fillStyle=palette[index++%palette.length];g.fillRect(x,-52,cw-3,105);
   g.fillStyle='rgba(255,235,178,.22)';g.fillRect(x,-52,2,105);
   const y=(ascent-descent)/2;
   g.fillStyle='#573124';g.fillText(ch,x+6,y+3);
   g.fillStyle='#fff1c8';g.fillText(ch,x+4,y);
  }
  x+=cw;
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
 case 'referee':
  g.fillStyle='#302a28';g.beginPath();g.moveTo(-18,-33);g.lineTo(-40,-16);g.lineTo(-30,-3);g.lineTo(-22,-8);g.lineTo(-22,34);g.lineTo(22,34);g.lineTo(22,-8);g.lineTo(30,-3);g.lineTo(40,-16);g.lineTo(18,-33);g.closePath();g.fill();
  for(const stripe of [-14,0,14]){g.fillStyle='#fff9e8';g.fillRect(stripe-3,-26,6,56)}
  stroke([[-12,-31],[0,-21],[12,-31]],'#c63b37',4);break;
 case 'mountains':
  circle(-21,-14,12,'#ecb666');stroke([[-46,23],[-20,-6],[-6,6],[10,-24],[44,23],[-46,23]],style.ink,4);stroke([[1,-9],[9,-5],[13,-14]],style.edge,3);break;
 case 'diskette':
  g.fillStyle='#a77bb3';g.fillRect(-34,-35,67,69);g.fillStyle='#2e2532';g.fillRect(-18,-35,40,23);g.fillStyle='#c3bfcd';g.fillRect(-11,-34,28,18);g.fillStyle='#312a37';g.fillRect(4,-31,7,13);
  g.fillStyle='#f1d5dd';g.fillRect(-25,-1,49,28);for(const y of [8,15,22])line(g,-19,y,18,y,'#a58287',2);break;
 case 'skyline':
  for(const [x,width,top] of [[-40,13,-4],[-26,12,-21],[-13,12,-30],[0,11,-44],[12,13,-18],[26,14,-8]]){
   g.fillStyle='#8cc9c1';g.fillRect(x,top,width,33-top);g.fillStyle='#354354';g.fillRect(x+4,top+6,2,26-top);
  }
  stroke([[-45,35],[45,35]],style.ink,3);break;
 case 'cookie':
  circle(0,0,38,'#ce9a61');circle(-2,-2,34,'#e0b87a');
  for(const [cx,cy,r] of [[-20,-14,4],[1,-22,4],[17,-14,3],[-8,-6,5],[17,3,4],[-22,11,3],[5,12,4],[-9,23,4]])circle(cx,cy,r,'#603a2a');
  break;
 case 'runner':
  for(let i=0;i<5;i++){g.fillStyle=i%2?'#f7ecda':'#28272a';g.fillRect(-31+i*13,-32,13,64)}break;
 case 'keys':
  for(let i=0;i<6;i++){g.fillStyle=style.ink;g.fillRect(-35+i*12,-22,10,46);if(i!==2&&i<5){g.fillStyle='#302725';g.fillRect(-30+i*12,-22,7,24)}}break;
 case 'arches':
  g.strokeStyle='#ffca42';g.lineWidth=9;g.beginPath();g.moveTo(-39,28);g.bezierCurveTo(-36,-60,-4,-57,0,16);g.bezierCurveTo(4,-57,36,-60,39,28);g.stroke();break;
 case 'signal':
  circle(-17,9,21,'#ed6a5d');circle(-17,9,12,'#fbd4a7');circle(-17,9,6,style.ground);
  for(const r of [23,34,44]){g.strokeStyle=style.ink;g.lineWidth=3;g.beginPath();g.arc(-8,1,r,-Math.PI*.48,-.15);g.stroke()}
  break;
 case 'scan':
  for(let i=0;i<4;i++)stroke([[-36,-20+i*13],[-14,-20+i*13],[-5,-29+i*13],[8,-12+i*13],[17,-20+i*13],[36,-20+i*13]],i%2?style.ink:style.edge,4);break;
 case 'star':
  g.fillStyle=style.ink;g.beginPath();for(let k=0;k<10;k++){const a=-Math.PI/2+k*Math.PI/5,r=k%2?14:37;k?g.lineTo(r*Math.cos(a),r*Math.sin(a)):g.moveTo(0,-r)}g.closePath();g.fill();break;
 }
 g.restore();
}

function pacificMarquee(g,w,style){
 // The separate amber fanlight rises above the large numeral on the illuminated reader panel.
 const cx=w/2,bar=g.createLinearGradient(0,0,0,128);
 bar.addColorStop(0,'#b8d6dc');bar.addColorStop(.21,'#f4f7e9');
 bar.addColorStop(.81,'#d9ebe5');bar.addColorStop(1,'#99b8c3');
 g.fillStyle='#622b30';g.fillRect(0,0,w,128);
 g.fillStyle=bar;g.fillRect(5,5,w-10,117);
 const gap=Math.min(50,w*.073),wing=w/2-gap-18;
 lettering(g,'PACIFIC',cx-gap-wing/2,69,wing,72,style);
 lettering(g,'THEATRES',cx+gap+wing/2,69,wing,72,style);
 lettering(g,'4',cx,62,2*gap,105,style);
 line(g,5,123,w-5,123,'#d9c7a9',3);
}

function comicCitySign(g,w,style){
 // Halftone ink and an offset keyline evoke a printed comic masthead.
 for(let y=12;y<120;y+=12){
  for(let x=9+(y%24?6:0);x<w;x+=12){
   g.fillStyle='#37617c';g.beginPath();g.arc(x,y,2.1,0,Math.PI*2);g.fill();
  }
 }
 const corners=[[.04,83],[.14,67],[.08,34],[.29,43],[.41,17],[.56,36],[.81,16],[.75,38],[.96,28],[.90,56],[.98,74],[.82,83],[.89,111],[.64,96],[.53,114],[.4,96],[.19,114],[.23,90]];
 g.fillStyle=style.edge;g.strokeStyle='#11283e';g.lineWidth=4;g.beginPath();
 corners.forEach(([x,y],i)=>i?g.lineTo(x*w,y):g.moveTo(x*w,y));g.closePath();g.fill();g.stroke();
 g.save();g.translate(w/2,63);g.transform(1,-.012,-.15,1,0,0);
 g.textAlign='center';g.textBaseline='middle';g.font='94px '+blockFace;
 const label='COMIC CITY',scale=Math.min(1,(w-74)/g.measureText(label).width);
 g.scale(scale,1);g.lineJoin='round';g.lineWidth=10;g.strokeStyle='#18283e';g.strokeText(label,3,4);
 g.fillStyle='#14283d';g.fillText(label,3,4);g.lineWidth=5;g.strokeText(label,0,0);
 g.fillStyle=style.ink;g.fillText(label,0,0);g.restore();
}

function toyTrainSign(g,w,style,era='photo'){
 // Yellow locomotive and red dimensional toy lettering share the blue awning.
 for(const [y,h,c] of [[0,12,'#18498c'],[12,5,'#e35141'],[111,5,'#e35141'],[116,12,'#18498c']]){
  g.fillStyle=c;g.fillRect(0,y,w,h);
 }
 const inner=w-30,height=81;g.font='95px '+blockFace;
 const wordW=Math.min(inner*.6,g.measureText('TOYS').width),trainW=104;
 const left=(w-wordW-trainW-14)/2;
 g.save();g.translate(left,17);
 g.fillStyle='#1d4486';g.fillRect(24,24,65,44);g.fillRect(8,6,28,63);g.fillRect(69,9,10,22);g.fillRect(63,6,22,7);
 g.fillStyle='#d43934';g.fillRect(4,4,36,7);g.fillRect(8,64,87,8);
 for(const x of [23,51,76]){g.fillStyle='#273958';g.beginPath();g.arc(x,73,9,0,Math.PI*2);g.fill();g.fillStyle='#f2bd45';g.beginPath();g.arc(x,73,4,0,Math.PI*2);g.fill()}
 lettering(g,'KB',48,45,60,36,style,{font:blockFace,ink:'#fff2ba'});g.restore();
 if(era==='brick'){
  lettering(g,'KAY-BEE',left+trainW+14+wordW/2,48,wordW,47,style);
  lettering(g,'TOYS',left+trainW+14+wordW/2,94,wordW,25,style);
 }else lettering(g,'TOYS',left+trainW+14+wordW/2,64,wordW,height,style);
}

function samGoodySign(g,w,style){
 const ground=g.createLinearGradient(0,0,0,128);ground.addColorStop(0,'#263e64');ground.addColorStop(.7,style.ground);ground.addColorStop(1,'#101b34');
 g.fillStyle=ground;g.fillRect(0,0,w,128);
 g.font='95px '+roundFace;const a=g.measureText('sam').width,b=g.measureText('goody').width,fit=Math.min(1,(w-42)/(a+b+6));
 g.save();g.translate((w-fit*(a+b+6))/2,75);g.scale(fit,fit);g.font='95px '+roundFace;g.textAlign='left';g.textBaseline='alphabetic';
 g.fillStyle='#090f1e';g.fillText('sam',1,4);g.fillText('goody',a+7,4);
 g.fillStyle=style.ink;g.fillText('sam',0,0);g.fillStyle=style.edge;g.fillText('goody',a+6,0);g.restore();
 lettering(g,'R E C O R D S',w/2,108,w-50,16,style,{font:plainFace,ink:'#e7d7a8',weight:'bold'});
}

function paintStore(g,width,id,name,style,era='photo'){
 const h=128,w=width,{finish,ground,edge,ink}=style;
 g.fillStyle=ground;g.fillRect(0,0,w,h);
 if(!name)return;
 if(era==='brick'&&paintFoodCourt80(g,w,id))return;
 if(era==='photo'&&paintFoodCourt90(g,w,id))return;
 if(id===205){paintSimplyItalian(g,w);return}
 if(id===350){pacificMarquee(g,w,style);return}
 if(id===144){
  g.fillStyle='#ffffff';g.font='80px '+blockFace;g.textAlign='center';g.textBaseline='middle';
  g.fillText('COMIC CITY',w/2,65,w*.80);return;
 }
 if(id===106){toyTrainSign(g,w,style,era);return}
 if(id===375&&era!=='brick'){samGoodySign(g,w,style);return}
 if(id===353){
  g.fillStyle=edge;g.fillRect(0,0,w,h);
  g.fillStyle='#859283';g.fillRect(17,8,w-34,h-16);
  g.fillStyle=ground;g.fillRect(21,11,w-42,h-22);
  lettering(g,'SWENSEN’S',w/2,64,w-81,77,style,{font:serifFace,weight:'bold'});return;
 }
 if(id===367){
  g.strokeStyle=edge;g.lineWidth=2;g.strokeRect(3,3,w-6,h-6);marqueeBulbs(g,w,h,8);
  lettering(g,'NEW YORK DELI',w/2,64,w-48,73,style);return;
 }
 if(finish==='deco'){
  for(let i=0;i<3;i++){
   const inset=6+i*5,y=inset;
   line(g,inset,y,w-inset,y,edge,2);line(g,inset,h-y,w-inset,h-y,edge,2);
  }
 }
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
  g.fillStyle='#4a483e';g.fillRect(17,16,w-34,h-32);
  g.fillStyle='#77715f';g.fillRect(19,18,w-38,h-36);
  marqueeBulbs(g,w,h,9);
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
  const split=w*.62;g.fillStyle='#101524';g.fillRect(11,15,split-12,98);g.strokeStyle='#c9a985';g.lineWidth=2;g.strokeRect(11,15,split-12,98);
  lettering(g,'Kaboby',split*.51,62,split-31,75,style);
  // The blue ornament on the timber panel in the photograph is represented by a skewer and three curls.
  const x=split+(w-split)*.50,s=Math.min((w-split-24)/115,1.48);
  g.save();g.translate(x,65);g.scale(s,s);line(g,-50,24,49,13,'#172342',7);
  g.shadowColor='#214fe4';g.shadowBlur=7;line(g,-50,21,49,10,'#426aff',5);
  for(const k of [-28,0,28]){g.strokeStyle='#7899ff';g.lineWidth=6;g.beginPath();g.moveTo(k-6,7);g.bezierCurveTo(k+12,-2,k-10,-13,k+6,-28);g.stroke()}g.restore();return;
 }
 if(id===359){mexicanLetters(g,w);return}
 const entry=eraCustom[era==='brick'?'brick':'photo'][id]||custom[id]||[name,''],main=style.caps?entry[0].toUpperCase():entry[0],sub=entry[1],mark=entry[2];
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
 if(id===357||id===359){
  // Small illustrated dishes reproduce the burgundy menu grid visible below
  // the signs. They are original procedural art, with no invented prices.
  g.fillStyle='#732f34';g.fillRect(0,0,w,128);
  const col=w/3;
  for(let k=0;k<3;k++){
   const x=k*col;
   lettering(g,counterMenus[id][k],x+col/2,13,col-15,14,style,{font:blockFace,ink:'#fff4d5'});
   for(let row=0;row<2;row++){
    const y=25+row*49,cx=x+col/2,cy=y+19,rx=Math.min(col*.29,49),ry=15;
    g.fillStyle='#3b4b49';g.fillRect(x+4,y,col-8,45);
    g.fillStyle='#b7beb2';g.beginPath();g.ellipse(cx,cy+1,rx+3,ry+2,0,0,Math.PI*2);g.fill();
    g.fillStyle='#f1ead8';g.beginPath();g.ellipse(cx,cy,rx,ry,0,0,Math.PI*2);g.fill();
    g.fillStyle='#dfc59a';g.beginPath();g.ellipse(cx-8,cy+3,rx*.55,ry*.56,-.15,0,Math.PI*2);g.fill();
    if(id===359&&k===2){
     g.fillStyle='#f4e6be';g.fillRect(cx-8,cy-12,16,24);
     g.fillStyle=row?'#d38732':'#b94e30';g.fillRect(cx-7,cy-7,14,12);
     line(g,cx+2,cy-10,cx+6,cy-20,'#efe7cc',2);
     line(g,cx-10,cy-12,cx+10,cy-12,'#fff5dd',2);
    }else if(id===357&&k===1){
     for(let t=0;t<14;t++){
      const dx=cx-rx*.55+(t%5)*rx*.25,dy=cy-5+Math.floor(t/5)*4;
      line(g,dx,dy,dx+3,dy+1,t%3?'#fbefc7':'#d3ab6e',2);
     }
    }else if(id===357&&k===2){
     for(let t=0;t<9;t++){
      g.fillStyle=['#59834c','#a05238','#a9a35c'][t%3];g.beginPath();
      g.ellipse(cx-rx*.5+(t%3)*rx*.45,cy-5+Math.floor(t/3)*5,7,4,t*.3,0,Math.PI*2);g.fill();
     }
    }else if(id===357){
     for(let t=0;t<4;t++){
      const dx=cx-rx*.68+t*rx*.43;
      g.fillStyle=(k+row+t)%2?'#985535':'#ba7748';g.fillRect(dx,cy-8,rx*.30,8);
      g.fillStyle='#e6b36f';g.fillRect(dx+1,cy-8,rx*.23,1.5);
     }
     line(g,cx-rx*.72,cy-3,cx+rx*.78,cy-3,'#b5936a',1.2);
    }else if(k===1){
     g.fillStyle='#b9884c';g.beginPath();g.ellipse(cx,cy-2,rx*.73,9,-.2,0,Math.PI*2);g.fill();
     g.fillStyle='#e7ce97';g.beginPath();g.ellipse(cx,cy-4,rx*.70,7,-.2,0,Math.PI*2);g.fill();
     for(const off of [-8,6])line(g,cx+off,cy-9,cx+off+4,cy+1,'#bba274',1.5);
    }else{
     for(let t=0;t<2;t++){
      const dx=cx-rx*.45+t*rx*.65;
      g.fillStyle='#c2863b';g.beginPath();g.ellipse(dx,cy-3,rx*.30,8,-.25,0,Math.PI*2);g.fill();
      g.fillStyle='#efd28a';g.beginPath();g.ellipse(dx,cy-5,rx*.28,5,-.25,0,Math.PI*2);g.fill();
      line(g,dx-rx*.18,cy-6,dx+rx*.18,cy-5,'#6d4432',2.5);
     }
    }
    for(let t=0;t<(id===359&&k===2?0:5);t++){
     g.fillStyle=t%2?'#b65339':'#64834a';g.beginPath();g.arc(cx+rx*.40+(t%3)*3,cy+3+Math.floor(t/3)*3,2.5,0,Math.PI*2);g.fill();
    }
    line(g,x+col*.25,y+39,x+col*.75,y+39,'#ded4b8',1.2);
   }
  }
  return;
 }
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
  const {sheet,px,py,id,name,width,style,face,era}=entry,{ctx}=sheet;
  ctx.save();ctx.beginPath();ctx.rect(px,py,cellW,cellH);ctx.clip();ctx.translate(px,py);ctx.scale(cellW/width,1);
  if(face==='counter-menu'){
   if(!(era==='photo'&&paintFoodMenu90(ctx,width,id)))paintMenu(ctx,width,id,style);
  }
  else if(face==='comic-masthead'&&name){
   ctx.fillStyle=style.ground;ctx.fillRect(0,0,width,128);comicCitySign(ctx,width,style);
  }else paintStore(ctx,width,id,name,style,era);
  ctx.restore();
 }
 function allocate(id,name,aspect,face,era='photo'){
  id=Number(id);name=retailTenantName(id,name,era);
  const index=entries.length,slot=index%capacity;
  if(slot===0){
   const c=document.createElement('canvas');c.width=c.height=sheetSize;
   const tex=new T.CanvasTexture(c);tex.name='Storefront lettering';tex.colorSpace=T.SRGBColorSpace;tex.anisotropy=8;
   sheets.push({ctx:c.getContext('2d'),tex,mat:new T.MeshBasicMaterial({map:tex,toneMapped:false})});
  }
  const sheet=sheets[sheets.length-1],px=(slot%columns)*cellW,py=Math.floor(slot/columns)*cellH;
  const entry={id,name,face,era,width:cellH*aspect,style:storefrontTreatment(id,era),sheet,px,py};
  entries.push(entry);paint(entry);sheet.tex.needsUpdate=true;
  return {mat:sheet.mat,u:(px+1)/sheetSize,v:1-(py+cellH-1)/sheetSize,du:(cellW-2)/sheetSize,dv:(cellH-2)/sheetSize};
 }
 return {allocate,redraw(){entries.forEach(paint);for(const sheet of sheets)sheet.tex.needsUpdate=true}};
}

export const shopFontFamilies=['Court Block','Court Script','Court Geometric'];
