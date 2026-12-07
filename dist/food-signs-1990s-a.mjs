// Selected later-era food-court identities. These are local Canvas painters,
// independent of storefront allocation, geometry and the shared sign atlas.
import {sbarroWord90,pandaRed90,pandaBlack90,cinnabonWhite90,mrsFieldsSignature90} from './food-signs-1990s-a-traces.mjs';

const H=128;
const plain='Arial, sans-serif';
const serif='Georgia, "Times New Roman", serif';

function path(g,art){
 g.beginPath();
 for(const p of art.paths){
  g.moveTo(p[0],p[1]);
  for(let i=2;i<p.length;i+=2)g.lineTo(p[i],p[i+1]);
  g.closePath();
 }
}
function rounded(g,x,y,w,h,r){
 r=Math.min(r,w/2,h/2);g.beginPath();g.moveTo(x+r,y);g.lineTo(x+w-r,y);
 g.quadraticCurveTo(x+w,y,x+w,y+r);g.lineTo(x+w,y+h-r);g.quadraticCurveTo(x+w,y+h,x+w-r,y+h);
 g.lineTo(x+r,y+h);g.quadraticCurveTo(x,y+h,x,y+h-r);g.lineTo(x,y+r);g.quadraticCurveTo(x,y,x+r,y);g.closePath();
}
function line(g,x1,y1,x2,y2,color,width=1){
 g.beginPath();g.moveTo(x1,y1);g.lineTo(x2,y2);g.strokeStyle=color;g.lineWidth=width;g.stroke();
}
function panel(g,w,top,bottom){
 const ink=g.createLinearGradient(0,0,0,H);ink.addColorStop(0,top);ink.addColorStop(1,bottom);
 g.fillStyle=ink;g.fillRect(0,0,w,H);
}
function traced(g,art,x,y,w,h,color,{shadow=null,offset=0,blur=0,stroke=null,strokeWidth=0}={}){
 const [x0,y0,x1,y1]=art.box,s=Math.min(w/(x1-x0),h/(y1-y0));
 g.save();g.translate(x+(w-(x1-x0)*s)/2-x0*s,y+(h-(y1-y0)*s)/2-y0*s);g.scale(s,s);
 path(g,art);
 if(shadow){g.shadowColor=shadow;g.shadowOffsetX=offset;g.shadowOffsetY=offset;g.shadowBlur=blur}
 if(stroke){g.strokeStyle=stroke;g.lineWidth=strokeWidth/s;g.lineJoin='round';g.stroke()}
 g.fillStyle=color;g.fill('evenodd');g.restore();
}
function text(g,label,cx,cy,maxW,maxH,{font=plain,weight='bold',color='#fff',shadow=null,depth=0}={}){
 g.save();g.font=weight+' 100px '+font;g.textBaseline='alphabetic';g.textAlign='left';
 const m=g.measureText(label),left=m.actualBoundingBoxLeft||0,right=m.actualBoundingBoxRight||m.width;
 const ascent=m.actualBoundingBoxAscent||75,descent=m.actualBoundingBoxDescent||0;
 const s=Math.min(maxW/(left+right),maxH/(ascent+descent));
 const x=(left-right)/2,y=(ascent-descent)/2;
 g.translate(cx,cy);g.scale(s,s);
 if(shadow&&depth){g.fillStyle=shadow;g.fillText(label,x+depth/s,y+depth/s)}
 g.fillStyle=color;g.fillText(label,x,y);g.restore();
}

function sbarro(g,w){
 panel(g,w,'#ededdf','#d6d6c5');
 rounded(g,7,5,w-14,118,13);g.fillStyle='#fffdf3';g.fill();
 g.save();rounded(g,10,8,w-20,112,10);g.clip();
 // The flat 1981 flag is adapted to a fascia, with the original italic type
 // left undistorted. The later waving flag is deliberately not used.
 const green=g.createLinearGradient(0,8,0,28);green.addColorStop(0,'#009752');green.addColorStop(1,'#008c48');
 g.fillStyle=green;g.fillRect(10,8,w-20,20);
 const red=g.createLinearGradient(0,101,0,120);red.addColorStop(0,'#f21b25');red.addColorStop(1,'#d91021');
 g.fillStyle=red;g.fillRect(10,101,w-20,19);
 g.restore();
 traced(g,sbarroWord90,24,32,w-48,65,'#151617');
 line(g,22,28,w-22,28,'#d5ddc6',.65);line(g,22,100,w-22,100,'#f3d5cc',.65);
 rounded(g,7,5,w-14,118,13);g.strokeStyle='#b7b9a5';g.lineWidth=1;g.stroke();
 line(g,24,6,w-24,6,'#fffff5',1);
}

function panda(g,w){
 panel(g,w,'#df1728','#a90e20');
 line(g,0,3,w,3,'#ff5a57',3);line(g,0,123,w,123,'#610c18',6);
 line(g,0,8,w,8,'#8d1321',1);line(g,0,118,w,118,'#eb5554',1);
 const d=106,x=14,y=11;
 g.save();
 g.shadowColor='rgba(49,0,5,.45)';g.shadowBlur=3;g.shadowOffsetY=2;
 g.beginPath();g.arc(x+d/2,y+d/2,d/2,0,Math.PI*2);g.fillStyle='#fffdf5';g.fill();
 g.shadowBlur=0;g.shadowOffsetY=0;g.translate(x,y);g.scale(d/560,d/560);
 path(g,pandaRed90);g.fillStyle='#ed1528';g.fill('evenodd');
 path(g,pandaBlack90);g.fillStyle='#090909';g.fill('evenodd');g.restore();
 // Preserve every letter of the historic circular seal, then give the brand
 // a second, readable horizontal treatment for the broad physical sign.
 const left=x+d+18,right=w-18,mid=(left+right)/2,width=right-left;
 text(g,'PANDA EXPRESS',mid,53,width,43,{color:'#fff9ec',shadow:'#6c111c',depth:2});
 line(g,left+5,79,right-5,79,'#ee9b85',1);
 text(g,'GOURMET CHINESE FOOD',mid,96,width-4,13,{color:'#fff5db',weight:'normal'});
}

function cinnabon(g,w){
 panel(g,w,'#302e7a','#242365');
 line(g,0,3,w,3,'#b2afe0',2);line(g,0,125,w,125,'#12164d',5);
 const maxW=w-30,maxH=91,s=Math.min(maxW/1280,maxH/306),lw=1280*s,lh=306*s;
 const x=(w-lw)/2,y=8+(91-lh)/2;
 g.save();g.shadowColor='rgba(10,12,49,.42)';g.shadowBlur=3;g.shadowOffsetY=2;
 rounded(g,x,y,lw,lh,38*s);g.fillStyle='#f8bdc9';g.fill();g.shadowBlur=0;g.shadowOffsetY=0;
 rounded(g,x,y,lw,lh,38*s);g.clip();
 g.fillStyle='#2e2b78';g.fillRect(x+300*s,y,lw-300*s,lh);
 g.translate(x,y);g.scale(s,s);path(g,cinnabonWhite90);g.fillStyle='#fffdf8';g.fill('evenodd');g.restore();
 // Period pink-and-blue identity; the later blue/white oval is not used.
 line(g,20,103,w-20,103,'#cb8eab',1);
 text(g,'World Famous Cinnamon Rolls',w/2,114,w-52,12.5,{font:serif,weight:'italic',color:'#f6bfd0'});
}

function mrsFields(g,w){
 panel(g,w,'#fffdf4','#f3e5cf');
 rounded(g,5,5,w-10,118,8);g.strokeStyle='#b9243a';g.lineWidth=2.5;g.stroke();
 rounded(g,9,9,w-18,110,5);g.strokeStyle='#e0b8a8';g.lineWidth=.8;g.stroke();
 // The red polka dots are supported by the 1992 book and period trade dress.
 // Confine them to the ends so the entire signature and underline stay clear.
 for(const side of [0,1])for(let row=0;row<5;row++)for(let col=0;col<2;col++){
  const xx=side?w-21-col*15:21+col*15,yy=25+row*19+(col?8:0);
  if(yy>109)continue;
  g.beginPath();g.arc(xx,yy,2.8,0,Math.PI*2);g.fillStyle='#c92942';g.fill();
 }
 const available=Math.min(w-102,490),start=(w-available)/2;
 const markW=Math.min(available*.55,174),gap=Math.max(10,available*.035),labelW=available-markW-gap;
 traced(g,mrsFieldsSignature90,start,13,markW,103,'#c51e39',{shadow:'rgba(111,24,35,.17)',offset:.8,blur:.5});
 const cx=start+markW+gap+labelW/2;
 text(g,'COOKIES',cx,59,labelW,30,{font:serif,weight:'bold',color:'#a91830'});
 const lw=Math.min(labelW*.72,156);
 line(g,cx-lw/2,82,cx+lw/2,82,'#c52b42',1.1);
 g.beginPath();g.arc(cx,95,2.1,0,Math.PI*2);g.fillStyle='#bd263c';g.fill();
}

const painters=Object.freeze({sbarro,panda,cinnabon,mrsFields});
const names=Object.freeze({'sbarro':'sbarro','panda-express':'panda','cinnabon':'cinnabon','mrs-fields':'mrsFields'});

export function paintFoodSigns90A(g,w,name){
 const painter=painters[names[name]];
 if(!painter||!Number.isFinite(w)||w<=0)return false;
 g.save();
 try{
  g.beginPath();g.rect(0,0,w,H);g.clip();g.globalAlpha=1;g.globalCompositeOperation='source-over';
  g.shadowBlur=0;g.shadowOffsetX=0;g.shadowOffsetY=0;
  painter(g,w);
 }finally{g.restore()}
 return true;
}

export const foodSigns90AProvenance=Object.freeze({
 'sbarro':{name:'Sbarro',basis:'Traced italic wordmark from the flat 1981 flag reproduced in PDF page 13. Straight green/white/red bands are adapted to the long physical fascia.',confidence:'Period chain identity. Exact Galleria storefront appearance and installation date remain unverified.',sources:['https://logos-download.com/brands/sbarro','https://i.logos-download.com/5856/36055-s1280-a49eec22d4930017a5e02ecc38e005b1.png/Sbarro_Logo_1981-s1280.png']},
 'panda-express':{name:'Panda Express',basis:'Complete red, white and black Gourmet Chinese Food seal, supported by the June 1995 trademark. Source contours preserve panda, rings and circular lettering. The wide horizontal companion name is an architectural interpretation for legibility.',confidence:'Period chain seal; Galleria tenancy and storefront assignment remain provisional.',sources:['https://seeklogo.com/vector-logo/105748/panda-express','https://trademarks.justia.com/746/90/panda-express-gourmet-chinese-74690553.html']},
 'cinnabon':{name:'Cinnabon',basis:'Traced 1994 pink spiral and tall white letterforms on indigo, from PDF page 16; historical tagline appears below. No later oval or modern script is used.',confidence:'Later reproduction of the 1994 period chain design; Galleria branch use remains provisional.',sources:['https://logos-download.com/brands/cinnabon','https://i.logos-download.com/91285/36579-s1280-2935a717419a6f0af8cc71d565f23d1e.png/Cinnabon_Logo_1994-s1280.png']},
 'mrs-fields':{name:'Mrs. Fields Cookies',basis:'Complete traced red signature and sweeping underline, corroborated by the 1985 trademark and 1992 Cookie Book; the latter also supports red polka dots. Secondary Cookies lettering and fascia placement are reconstructed.',confidence:'Established period identity; exact Galleria installation and dates remain unverified.',sources:['https://jobapplications.net/mrs-fields-job-application/','https://trademarks.justia.com/735/30/mrs-73530088.html','https://www.abebooks.com/9780809467136/Mrs-Fields-Cookie-Book-100-0809467135/plp']}
});
