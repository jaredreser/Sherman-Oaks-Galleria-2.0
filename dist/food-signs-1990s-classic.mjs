import {orangeJuliusTrace} from './food-signs-1980s-a-traces.mjs';
import {swensensTrace} from './food-signs-1980s-b-traces.mjs';
import {paintFoodCourt80} from './food-signs-1980s.mjs';
import {paintHotDogPeriodSign} from './hot-dog-period-sign.mjs';

// Continuing brands retain their period identity. The lightbox treatments
// below are adapted to the renovated court; no exact 1990s lease or sign
// installation date is asserted by this artwork.
const BLOCK='"Court Block", "Arial Narrow", sans-serif';
const ROUND='"Court Geometric", "Trebuchet MS", sans-serif';
const SCRIPT='"Court Script", Georgia, serif';
const SERIF='Georgia, "Times New Roman", serif';
function text(g,word,x,y,width,height,font,ink,weight=''){
 g.save();g.font=`${weight} 100px ${font}`;g.textAlign='center';g.textBaseline='alphabetic';
 const m=g.measureText(word),a=m.actualBoundingBoxAscent||75,d=m.actualBoundingBoxDescent||0;
 const s=Math.min(width/Math.max(1,m.width),height/(a+d));g.translate(x,y);g.scale(s,s);
 g.fillStyle=ink;g.fillText(word,0,(a-d)/2);g.restore();
}
function paths(g,list){
 g.beginPath();for(const p of list){if(p.length<6)continue;g.moveTo(p[0],p[1]);for(let i=2;i<p.length;i+=2)g.lineTo(p[i],p[i+1]);g.closePath();}
}
function board(g,w,ground,edge){
 g.fillStyle=ground;g.fillRect(0,0,w,128);g.lineWidth=2;g.strokeStyle=edge;g.strokeRect(4,4,w-8,120);
 g.strokeStyle='rgba(255,255,240,.38)';g.lineWidth=.7;g.strokeRect(8,8,w-16,112);
}
function julius(g,w){
 board(g,w,'#fff4d7','#e78629');
 for(const [y,c] of [[10,'#f3c252'],[15,'#ef8c28'],[113,'#ef8c28'],[118,'#f3c252']]){g.fillStyle=c;g.fillRect(12,y,w-24,3);}
 const b=orangeJuliusTrace.box,s=Math.min((w-62)/(b[2]-b[0]),85/(b[3]-b[1]));
 g.save();g.translate(w/2-s*(b[0]+b[2])/2,63-s*(b[1]+b[3])/2);g.scale(s,s);
 paths(g,orangeJuliusTrace.paths);g.fillStyle='#ed6b17';g.fill('evenodd');g.restore();
}
function swensens(g,w){
 board(g,w,'#164b40','#c0a36a');
 const s=Math.min((w-50)/990,98/214);
 g.save();g.translate(w/2-565*s,8-18*s);g.scale(s,s);paths(g,swensensTrace.paths);
 g.lineJoin='round';g.strokeStyle='#082f2d';g.lineWidth=10;g.stroke();
 g.shadowColor='#b9e9e1';g.shadowBlur=7;g.fillStyle='#fff8df';g.fill();g.restore();
 text(g,'I C E   C R E A M',w/2,105,w*.46,17,SERIF,'#f3d79a','bold');
}
function chipyard(g,w){
 board(g,w,'#173f4a','#d7b464');
 const r=35,x=52;g.fillStyle='#e4b65f';g.beginPath();g.arc(x,62,r,0,Math.PI*2);g.fill();
 g.strokeStyle='#f7dca3';g.lineWidth=3;g.stroke();
 for(const [dx,dy,rr]of [[-17,-16,4],[4,-22,5],[19,-7,4],[-9,0,5],[8,12,4],[-20,16,4],[3,26,3]]){
  g.fillStyle='#603b2b';g.beginPath();g.arc(x+dx,62+dy,rr,0,Math.PI*2);g.fill();
 }
 const left=105,right=w-24,c=(left+right)/2;
 text(g,'THE CHIPYARD',c,47,right-left,52,BLOCK,'#d0f3f7');
 text(g,'Chocolate Chip Cookies',c,93,right-left,24,SCRIPT,'#f7d373');
}
const inherited={'perrys-pizza':355,'amirs-falafel':363,'yanagi-sushi':361};
export function paintFoodSigns90Classic(g,w,name){
 if(name==='hot-dog-on-a-stick'){paintHotDogPeriodSign(g,w);return true;}
 if(Object.hasOwn(inherited,name))return paintFoodCourt80(g,w,inherited[name]);
 const painter={swensens,julius,'orange-julius':julius,chipyard}[name];if(!painter)return false;
 g.save();g.beginPath();g.rect(0,0,w,128);g.clip();painter(g,w);g.restore();return true;
}

// The suspended panels must describe the active tenant. Original-era menu
// artwork stays in shop-signs.mjs and is never routed through this function.
export function paintFoodMenu90(g,w,id){
 const menus={357:['PIZZA','PASTA','SALADS'],359:['CHICKEN','TACOS','SIDES']};
 if(!menus[id])return false;
 board(g,w,id===357?'#f5edda':'#f5c548',id===357?'#15633b':'#a9282b');
 const cw=(w-16)/3;
 for(let i=0;i<3;i++){
  const x=8+i*cw,c=x+cw/2;
  g.fillStyle=id===357?'#a71f2b':'#b7232e';g.fillRect(x+3,8,cw-6,24);
  text(g,menus[id][i],c,20,cw-18,16,BLOCK,'#fff6db');
  g.fillStyle='#fdf7df';g.beginPath();g.ellipse(c,76,cw*.34,28,0,0,Math.PI*2);g.fill();
  if(id===357&&i===0){
   g.beginPath();g.moveTo(c-cw*.24,51);g.lineTo(c+cw*.24,51);g.lineTo(c,96);g.closePath();g.fillStyle='#edb84a';g.fill();
   g.strokeStyle='#c88732';g.lineWidth=5;g.beginPath();g.moveTo(c-cw*.24,51);g.lineTo(c+cw*.24,51);g.stroke();
   for(const [dx,dy]of [[-10,61],[9,64],[0,79]]){g.fillStyle='#b4412e';g.beginPath();g.arc(c+dx,dy,4,0,Math.PI*2);g.fill();}
  }else if(id===359&&i===0){
   g.fillStyle='#af5d2c';g.beginPath();g.ellipse(c,74,cw*.22,17,-.18,0,Math.PI*2);g.fill();
   g.strokeStyle='#edb66b';g.lineWidth=3;g.beginPath();g.moveTo(c-17,65);g.lineTo(c+15,80);g.stroke();
  }else{
   const col=(id===357&&i===2)||i===2?['#5b9145','#d45f35','#d4bc61']:['#e6bd69','#b87537','#d9a745'];
   for(let k=0;k<15;k++){g.fillStyle=col[k%3];g.beginPath();g.ellipse(c-cw*.21+(k%5)*cw*.10,61+Math.floor(k/5)*10,6,4,k*.5,0,Math.PI*2);g.fill();}
  }
  g.fillStyle=id===357?'#a12f2c':'#824329';g.fillRect(x+cw*.22,113,cw*.56,2);
 }
 return true;
}
