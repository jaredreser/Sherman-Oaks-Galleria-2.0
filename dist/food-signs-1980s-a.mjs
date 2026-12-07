// Eight original Food Park identities. The painter changes only atlas artwork.
// The period trademark paths and the reference-specific color treatments are
// kept separate so a reconstructed panel is not mistaken for an archival sign.
import {orangeJuliusTrace,kabobyTrace,mexicanDansTrace} from './food-signs-1980s-a-traces.mjs';

const block='"Court Block", "Arial Narrow", Arial, sans-serif';
const script='"Court Script", Georgia, serif';
const plain='Arial, sans-serif';
const supported=new Set([355,343,369,335,357,359,363,365]);
const H=128;

function line(g,x1,y1,x2,y2,color,width=1){
 g.beginPath();g.moveTo(x1,y1);g.lineTo(x2,y2);g.strokeStyle=color;g.lineWidth=width;g.stroke();
}
function rounded(g,x,y,w,h,r){
 r=Math.min(r,w/2,h/2);g.beginPath();g.moveTo(x+r,y);g.lineTo(x+w-r,y);g.quadraticCurveTo(x+w,y,x+w,y+r);
 g.lineTo(x+w,y+h-r);g.quadraticCurveTo(x+w,y+h,x+w-r,y+h);g.lineTo(x+r,y+h);g.quadraticCurveTo(x,y+h,x,y+h-r);
 g.lineTo(x,y+r);g.quadraticCurveTo(x,y,x+r,y);g.closePath();
}
function panel(g,w,top,bottom){
 const grad=g.createLinearGradient(0,0,0,H);grad.addColorStop(0,top);grad.addColorStop(1,bottom);
 g.fillStyle=grad;g.fillRect(0,0,w,H);
}
function bulbs(g,w,{bottom=false,sides=false,y=8,spacing=17}={}){
 const n=Math.max(4,Math.round((w-20)/spacing));
 const lamp=(x,yy)=>{
  g.fillStyle='#503b28';g.beginPath();g.arc(x+.6,yy+1,3.25,0,Math.PI*2);g.fill();
  g.shadowColor='#ffd79a';g.shadowBlur=3.8;g.fillStyle='#fff1c9';g.beginPath();g.arc(x,yy,1.9,0,Math.PI*2);g.fill();g.shadowBlur=0;
  g.fillStyle='#fff9e3';g.beginPath();g.arc(x-.35,yy-.4,.75,0,Math.PI*2);g.fill();
 };
 for(let i=0;i<=n;i++){const x=10+i*(w-20)/n;lamp(x,y);if(bottom)lamp(x,H-y)}
 if(sides)for(const yy of [27,45,64,83,101]){lamp(8,yy);lamp(w-8,yy)}
}
function text(g,s,cx,cy,maxW,maxH,{font=block,weight='bold',color='#fff5d7',shadow='#3b241b',depth=0,stroke=null,strokeWidth=1,slant=0}={}){
 g.save();g.font=weight+' 100px '+font;g.textAlign='left';g.textBaseline='alphabetic';
 const m=g.measureText(s),left=m.actualBoundingBoxLeft||0,right=m.actualBoundingBoxRight||m.width;
 const top=m.actualBoundingBoxAscent||75,down=m.actualBoundingBoxDescent||0,bw=left+right,bh=top+down;
 const sy=Math.min(maxH/bh,1.3),sx=Math.min(maxW/bw,sy*1.10);
 g.translate(cx,cy);g.transform(sx,0,slant*sy,sy,0,0);
 const x=(left-right)/2,y=(top-down)/2;
 if(depth){g.fillStyle=shadow;for(let k=depth;k>=1;k--)g.fillText(s,x+k/sx,y+k/sy)}
 if(stroke){g.strokeStyle=stroke;g.lineWidth=strokeWidth/Math.max(sx,sy);g.lineJoin='round';g.strokeText(s,x,y)}
 g.fillStyle=color;g.fillText(s,x,y);g.restore();
}
function path(g,paths){
 g.beginPath();for(const p of paths){g.moveTo(p[0],p[1]);for(let i=2;i<p.length;i+=2)g.lineTo(p[i],p[i+1]);g.closePath()}
}
function traced(g,art,x,y,w,h,color,{stroke=null,strokeWidth=0,shadow=null,blur=0,offset=0}={}){
 const [x0,y0,x1,y1]=art.box,s=Math.min(w/(x1-x0),h/(y1-y0));
 g.save();g.translate(x+(w-(x1-x0)*s)/2-x0*s,y+(h-(y1-y0)*s)/2-y0*s);g.scale(s,s);
 path(g,art.paths);
 if(shadow){g.shadowColor=shadow;g.shadowBlur=blur;g.shadowOffsetY=offset}
 if(stroke){g.strokeStyle=stroke;g.lineWidth=strokeWidth/s;g.lineJoin='round';g.stroke()}
 g.fillStyle=color;g.fill('evenodd');g.restore();return s;
}
function wood(g,w,{top='#b7794d',bottom='#70412c',diagonal=false}={}){
 panel(g,w,top,bottom);g.save();g.beginPath();g.rect(0,0,w,H);g.clip();
 for(let x=-H;x<w+H;x+=25){
  const dx=diagonal?H:0;line(g,x,0,x+dx,H,'rgba(44,20,12,.24)',3);
  line(g,x+3,0,x+dx+3,H,'rgba(255,217,151,.23)',1);
  line(g,x+9,0,x+dx+9,H,'rgba(67,27,13,.11)',.65);
 }
 g.restore();line(g,0,3,w,3,'#e0ab70',4);line(g,0,124,w,124,'#492b20',6);
}
function perrys(g,w){
 panel(g,w,'#b5a991','#756d5f');g.fillStyle='#675f4d';g.fillRect(16,17,w-32,94);
 const bg=g.createLinearGradient(0,18,0,110);bg.addColorStop(0,'#766c55');bg.addColorStop(1,'#8c8066');g.fillStyle=bg;g.fillRect(18,19,w-36,90);
 g.strokeStyle='#d9c7a3';g.lineWidth=1.5;g.strokeRect(3,3,w-6,122);bulbs(g,w,{bottom:true,sides:true,spacing:15});
 const ink=g.createLinearGradient(0,28,0,99);ink.addColorStop(0,'#ffe477');ink.addColorStop(.55,'#ffc344');ink.addColorStop(1,'#f3a525');
 text(g,"PERRY’S PIZZA",w/2-2,62,w-53,77,{color:ink,shadow:'#292a20',depth:5,stroke:'#f6b534',strokeWidth:.65,slant:-.035});
}
function julius(g,w){
 wood(g,w,{top:'#a26032',bottom:'#663b26'});
 const logoW=Math.min(w-48,516),pw=Math.min(w-24,logoW+42),px=(w-pw)/2;
 g.shadowColor='rgba(40,20,5,.55)';g.shadowBlur=4;g.shadowOffsetY=3;
 g.beginPath();g.moveTo(px+10,33);g.bezierCurveTo(px+pw*.17,40,px+pw*.22,11,px+pw*.38,10);
 g.bezierCurveTo(px+pw*.47,3,px+pw*.57,5,px+pw*.67,12);g.bezierCurveTo(px+pw*.82,15,px+pw*.89,39,px+pw-10,33);
 g.lineTo(px+pw-5,98);g.quadraticCurveTo(px+pw-4,119,px+pw-23,120);g.lineTo(px+23,120);g.quadraticCurveTo(px+4,120,px+5,99);g.closePath();
 g.fillStyle='#fff0cd';g.fill();g.shadowBlur=0;g.shadowOffsetY=0;g.strokeStyle='#d7bd8b';g.lineWidth=1.3;g.stroke();
 traced(g,orangeJuliusTrace,(w-logoW)/2,27,logoW,81,'#ee671c',{stroke:'#dd5419',strokeWidth:.35});
 // A single centered period wordmark. The long physical fascia stays timber.
}
function neonText(g,s,cx,cy,maxW,maxH,color,{font=block,weight='normal',inner='#fff5d6',width=2.1}={}){
 g.save();g.font=weight+' 100px '+font;g.textAlign='left';g.textBaseline='alphabetic';
 const m=g.measureText(s),l=m.actualBoundingBoxLeft||0,r=m.actualBoundingBoxRight||m.width,a=m.actualBoundingBoxAscent||75,d=m.actualBoundingBoxDescent||0;
 const sy=maxH/(a+d),sx=Math.min(maxW/(l+r),sy*1.2);g.translate(cx,cy);g.scale(sx,sy);
 const x=(l-r)/2,y=(a-d)/2;g.lineJoin='round';g.lineCap='round';
 g.strokeStyle=color;g.lineWidth=width*4/Math.min(sx,sy);g.shadowColor=color;g.shadowBlur=9;g.strokeText(s,x,y);
 g.shadowBlur=3;g.lineWidth=width*1.8/Math.min(sx,sy);g.strokeText(s,x,y);g.shadowBlur=0;
 g.strokeStyle=inner;g.lineWidth=width*.52/Math.min(sx,sy);g.strokeText(s,x,y);g.restore();
}
function hotDog(g,w){
 panel(g,w,'#1b2343','#070e20');g.strokeStyle='#53669b';g.lineWidth=2;g.strokeRect(4,5,w-8,118);
 // Cross-branch neon colors are an explicitly interpretive 1980s-style choice.
 const pad=20,avail=w-pad*2,top='HOT DOG',colors=['#ff3e48','#ffd834','#347aff','#ff3e48','#ffd834','#347aff'];
 g.font='bold 100px '+block;const widths=[...top].map(c=>g.measureText(c).width),total=widths.reduce((a,b)=>a+b,0);
 const sx=avail/total,sy=.69;let at=pad;let n=0;
 for(let i=0;i<top.length;i++){
  const c=top[i],cw=widths[i]*sx;
  if(c!==' ')neonText(g,c,at+cw/2,43,cw-5,53,colors[n++%colors.length],{weight:'bold',width:1.15});
  at+=cw;
 }
 neonText(g,'ON A STICK',w/2,96,w-58,27,'#ff4745',{font:plain,weight:'bold',width:.85});
 line(g,22,119,w-22,119,'#e7be38',1.5);
}
function papas(g,w){
 panel(g,w,'#aa4535','#642d2c');bulbs(g,w,{spacing:17});
 const x=18,y=25,pw=w-36,ph=76;
 g.save();rounded(g,x,y,pw,ph,ph/2);g.strokeStyle='#ff502e';g.lineWidth=5;g.shadowColor='#ff321f';g.shadowBlur=12;g.stroke();
 g.shadowBlur=3;g.lineWidth=1.9;g.strokeStyle='#ffcf84';g.stroke();g.restore();
 g.save();g.strokeStyle='#fff2aa';g.lineWidth=2.5;g.shadowColor='#efff8a';g.shadowBlur=6;
 g.beginPath();g.moveTo(x+31,y+12);g.bezierCurveTo(w*.35,y+2,w*.66,y+5,w-49,y+12);g.stroke();
 g.beginPath();g.moveTo(x+28,y+ph-11);g.bezierCurveTo(w*.35,y+ph-3,w*.66,y+ph-4,w-48,y+ph-12);g.stroke();g.restore();
 g.save();g.shadowColor='#f3ffa1';g.shadowBlur=5;text(g,'Papa’s Famous',w/2,62,w-70,45,{font:script,weight:'normal',color:'#fff9cf',stroke:'#fff5b5',strokeWidth:.55});g.restore();
}
function kaboby(g,w){
 wood(g,w,{top:'#b67d58',bottom:'#835237'});bulbs(g,w,{spacing:16});
 const px=12,py=25,pw=w*.66-12,ph=82;
 g.beginPath();g.moveTo(px+5,py+4);g.lineTo(px+pw-12,py);g.quadraticCurveTo(px+pw+2,py+38,px+pw-11,py+ph);g.lineTo(px+6,py+ph-4);g.closePath();g.fillStyle='#141a2c';g.fill();g.strokeStyle='#d6ae7e';g.lineWidth=2;g.stroke();
 const [x0,y0,x1,y1]=kabobyTrace.box,s=Math.min((w-42)/(x1-x0),76/(y1-y0));
 const x=(w-(x1-x0)*s)/2-x0*s,y=65-(y0+y1)*s/2;
 g.save();g.translate(x,y);g.scale(s,s);
 path(g,kabobyTrace.paths);g.fillStyle='#4178ff';g.shadowColor='#154eff';g.shadowBlur=5;g.fill('evenodd');g.shadowBlur=0;
 // The complete original skewer remains part of the trace. Tint only its thin
 // horizontal strokes so the calligraphic glyphs and J.W. stay recognizable.
 const bands=[[24,36.5,16,4],[67,36.5,21,3.3],[165,36.5,30,3.4],[241,36.5,17,3.4]];
 for(const [bx,by,bw,bh] of bands){g.save();g.beginPath();g.rect(bx,by,bw,bh);g.clip();path(g,kabobyTrace.paths);g.fillStyle='#f5d79a';g.fill('evenodd');g.restore()}
 g.restore();
}
function mexican(g,w){
 panel(g,w,'#472d25','#241c20');line(g,0,4,w,4,'#9d6941',5);line(g,0,123,w,123,'#724d37',5);bulbs(g,w,{spacing:17});
 const fanW=Math.min(63,w*.15),fanH=fanW*.66,fx=17,fy=65-fanH/2;
 const fanArt={box:mexicanDansTrace.fanBox,paths:mexicanDansTrace.fanPaths};
 traced(g,fanArt,fx,fy,fanW,fanH,'#f8d65d',{stroke:'#ce9740',strokeWidth:.5,shadow:'#9b4427',blur:2});
 const x=fx+fanW+13,right=w-19,wordW=right-x,wordH=65,[x0,y0,x1,y1]=mexicanDansTrace.wordBox;
 g.save();g.translate(x-x0*wordW/(x1-x0),65-(y0+y1)*wordH/(y1-y0)/2);g.scale(wordW/(x1-x0),wordH/(y1-y0));
 path(g,mexicanDansTrace.wordPaths);g.fillStyle='#100c10';g.shadowColor='#09090a';g.shadowOffsetX=3;g.shadowOffsetY=3;g.shadowBlur=1;g.fill('evenodd');g.shadowOffsetX=0;g.shadowOffsetY=0;g.shadowBlur=0;
 const colors=['#f8d857','#79bd83','#ef4f55','#79bd83','#ef4f55','#ffe66a','#ef4f55','#79bd83','#ef4f55','#ffe66a','#79bd83','#ef4f55'];
 for(let i=0;i<mexicanDansTrace.letterRanges.length;i++){
  const [a,b]=mexicanDansTrace.letterRanges[i];g.save();g.beginPath();g.rect(a,25,b-a,32);g.clip();path(g,mexicanDansTrace.wordPaths);g.fillStyle=colors[i];g.fill('evenodd');g.restore();
 }
 g.restore();
}
function amirs(g,w){
 wood(g,w,{top:'#c58642',bottom:'#835029',diagonal:true});
 g.strokeStyle='#5c351e';g.lineWidth=6;g.strokeRect(7,16,w-14,103);g.strokeStyle='#e4af63';g.lineWidth=2;g.strokeRect(11,20,w-22,95);bulbs(g,w,{spacing:17});
 const ink=g.createLinearGradient(0,30,0,100);ink.addColorStop(0,'#fff35e');ink.addColorStop(1,'#ffd52f');
 text(g,"AMIR’S FALAFEL",w/2-2,65,w-48,77,{font:plain,weight:'bold',color:ink,depth:3,shadow:'#614215'});
}
function chinese(g,w){
 panel(g,w,'#3b1b22','#1a111a');g.strokeStyle='#97633b';g.lineWidth=2;g.strokeRect(4,4,w-8,120);bulbs(g,w,{spacing:16});
 neonText(g,'Chinese Little',w/2,46,w-58,43,'#ff3b42',{font:script,weight:'normal',width:1.4,inner:'#fff0ca'});
 neonText(g,'Eating Place',w/2,92,w-76,41,'#ff343d',{font:script,weight:'normal',width:1.4,inner:'#fff0ca'});
}

const painters={355:perrys,343:julius,369:hotDog,335:papas,357:kaboby,359:mexican,363:amirs,365:chinese};
export function paintFoodSigns80A(g,w,id){
 if(!supported.has(id))return false;
 g.save();try{
  g.beginPath();g.rect(0,0,w,H);g.clip();g.globalAlpha=1;g.shadowBlur=0;g.shadowOffsetX=0;g.shadowOffsetY=0;
  painters[id](g,w);
 }finally{g.restore()}
 return true;
}

export const foodSigns80AProvenance=Object.freeze({
 355:{name:"Perry’s Pizza",basis:'Period Galleria yellow block marquee, PDF page 3; current rolling-pin artwork excluded.',confidence:'Direct period Galleria color/layout; reconstructed block letterforms.',sources:['https://www.observedimpulse.com/2025/05/lets-digitally-recreate-original.html?m=1']},
 343:{name:'Orange Julius',basis:'Original rounded trademark, first use 1976, filed 1978; cream vintage sign supplies panel/color cue.',confidence:'Traced period wordmark; exact Galleria installation not established.',sources:['https://trademarks.justia.com/731/66/orange-julius-73166143.html','https://www.ebay.com/itm/257802300133']},
 369:{name:'Hot Dog on a Stick',basis:'Red/yellow/blue neon from the PDF’s undated Serramonte mall branch photograph, chosen as an expressive cross-branch design cue.',confidence:'Recognizable branch design; not a proven 1981 Galleria fixture.',sources:['https://www.pinterest.com/pin/hot-dog-on-a-stick-at-the-serramonte-mall-in-daly-city--446137906822741752/','https://smmirror.com/state-approves-demolition-and-renovation-of-original-hot-dog-on-a-stick-in-santa-monica/']},
 335:{name:"Papa’s Famous Hot Dogs",basis:'Cream script and red neon capsule in the Galleria Commando (1985) frame, PDF page 4.',confidence:'Direct period sign treatment; small/soft source requires reconstructed script.',sources:['https://tarpreport.blogspot.com/2014/05/sherman-oaks-galleria-1980s-floor-plan.html']},
 357:{name:'Kaboby J.W.',basis:'Traced 1984 trademark including skewer and J.W.; Galleria film image supplies cobalt blue, dark plaque and timber fascia.',confidence:'Direct period trademark outline and Galleria color treatment.',sources:['https://furm.com/trademarks/kaboby-jw-73473326','https://cdn.furm.com/trademarks/73473326/7d676d71c1d0ae0c5709254235397687.jpg']},
 359:{name:"Mexican Dan’s",basis:'Traced 1984 trademark Western lettering and fan; tall red, yellow and green Galleria letters supply proportions/color.',confidence:'Direct period outline and partial Galleria color; panel proportions adapted to physical bay.',sources:['https://trademarks.justia.com/734/73/mexican-dan-s-73473301.html','https://cdn.furm.com/trademarks/73473301/4e753535af326676183afee631f65d94.jpg']},
 363:{name:"Amir’s Falafel",basis:'Official 1980s Studio City photo: yellow block capitals on diagonal wood with warm bulbs; photo caption and filename disagree on exact year.',confidence:'Period branch sign treatment; original letterforms approximated. Official history dates Galleria move to 1987.',sources:['https://amirsfalafellosangeles.com/our-history/']},
 365:{name:'Chinese Little Eating Place',basis:'Red two-line neon from the partly obscured Galleria Fast Times frame, PDF page 6.',confidence:'Direct period color and arrangement; obscured letterforms reconstructed without invented Chinese characters.',sources:['https://www.observedimpulse.com/2025/05/lets-digitally-recreate-original.html?m=1']}
});
