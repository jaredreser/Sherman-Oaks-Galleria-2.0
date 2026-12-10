import {swensensTrace,chipyardTrace} from './food-signs-1980s-b-traces.mjs';

// 1980s artwork only. The caller selects the era and existing frontage; this
// module creates no geometry, tenant entries, lights, textures, or allocations.
const H=128;
const BLOCK='"Court Block", "Arial Narrow", sans-serif';
const ROUND='"Court Geometric", "Trebuchet MS", sans-serif';
const SCRIPT='"Court Script", Georgia, serif';
const SERIF='Georgia, "Times New Roman", serif';

function line(g,a,b,color,width=1){
 g.beginPath();g.moveTo(...a);g.lineTo(...b);g.strokeStyle=color;g.lineWidth=width;g.stroke();
}
function rounded(g,x,y,w,h,r){
 r=Math.min(r,w/2,h/2);g.beginPath();g.moveTo(x+r,y);g.lineTo(x+w-r,y);g.quadraticCurveTo(x+w,y,x+w,y+r);
 g.lineTo(x+w,y+h-r);g.quadraticCurveTo(x+w,y+h,x+w-r,y+h);g.lineTo(x+r,y+h);g.quadraticCurveTo(x,y+h,x,y+h-r);
 g.lineTo(x,y+r);g.quadraticCurveTo(x,y,x+r,y);g.closePath();
}
function board(g,w,ground,edge){
 const grad=g.createLinearGradient(0,0,0,H);grad.addColorStop(0,ground);grad.addColorStop(1,ground);
 g.fillStyle=grad;g.fillRect(0,0,w,H);g.strokeStyle=edge;g.lineWidth=2;g.strokeRect(4,4,w-8,H-8);
 g.strokeStyle='rgba(255,255,225,.25)';g.lineWidth=.6;g.strokeRect(7,7,w-14,H-14);
}
function type(g,word,x,y,width,height,{font=BLOCK,ink='#fff6d6',weight='',outline=null,stroke=2,glow=null,depth=null}={}){
 g.save();g.font=`${weight?weight+' ':''}100px ${font}`;g.textAlign='center';g.textBaseline='alphabetic';
 const m=g.measureText(word),asc=m.actualBoundingBoxAscent||74,desc=m.actualBoundingBoxDescent||0;
 const s=Math.min(width/Math.max(m.width,1),height/(asc+desc));g.translate(x,y);g.scale(s,s);
 const baseline=(asc-desc)/2;g.lineJoin='round';
 if(depth){g.fillStyle=depth;for(const d of [4,2])g.fillText(word,d,baseline+d);}
 if(outline){g.strokeStyle=outline;g.lineWidth=stroke;g.strokeText(word,0,baseline);}
 if(glow){g.shadowColor=glow;g.shadowBlur=8;}
 g.fillStyle=ink;g.fillText(word,0,baseline);g.restore();
}
function bulbs(g,w,inset=10){
 const bulb=(x,y)=>{g.fillStyle='rgba(255,184,74,.25)';g.beginPath();g.arc(x,y,4,0,Math.PI*2);g.fill();g.fillStyle='#fff3cf';g.beginPath();g.arc(x,y,1.75,0,Math.PI*2);g.fill();};
 for(let x=inset+3;x<w-inset;x+=16){bulb(x,inset);bulb(x,H-inset);}
 for(let y=inset+16;y<H-inset;y+=16){bulb(inset,y);bulb(w-inset,y);}
}
function trace(g,paths){
 g.beginPath();
 for(const p of paths){g.moveTo(p[0],p[1]);for(let i=2;i<p.length;i+=2)g.lineTo(p[i],p[i+1]);g.closePath();}
}
function star(g,x,y,r,color){
 g.beginPath();for(let k=0;k<8;k++){const a=k*Math.PI/4,rr=k%2?r*.30:r;k?g.lineTo(x+Math.cos(a)*rr,y+Math.sin(a)*rr):g.moveTo(x+r,y);}
 g.closePath();g.fillStyle=color;g.fill();
}

function newYorkDeli(g,w){
 board(g,w,'#101d30','#9a7963');bulbs(g,w);
 const light=g.createLinearGradient(0,24,0,104);light.addColorStop(0,'#ffffff');light.addColorStop(.55,'#e7fcff');light.addColorStop(1,'#8fd5f0');
 type(g,'NEW YORK DELI',w/2,65,w-58,72,{font:ROUND,weight:'bold',ink:light,outline:'#397eb2',stroke:2.5,glow:'#74caff',depth:'#06152b'});
}

function yanagi(g,w){
 board(g,w,'#172b2f','#d9aa57');
 const cx=Math.min(78,w*.14),r=42;
 g.fillStyle='#dc3b3f';g.beginPath();g.arc(cx,62,r,0,Math.PI*2);g.fill();
 g.strokeStyle='#f7bc69';g.lineWidth=1.5;g.beginPath();g.arc(cx,62,r-5,0,Math.PI*2);g.stroke();
 // A small lacquer-red sun and two chopsticks are an interpretive period motif.
 line(g,[cx-27,79],[cx+30,39],'#ffefc2',5);line(g,[cx-26,87],[cx+35,50],'#ffefc2',4);
 const left=cx+r+20,right=w-25,mid=(left+right)/2;
 type(g,'YANAGI',mid,48,right-left,58,{font:SERIF,weight:'bold',ink:'#fff1d0',outline:'#b93735',stroke:2,depth:'#091f21'});
 type(g,'S U S H I',mid,99,right-left-16,22,{font:ROUND,ink:'#9fe0cf',weight:'bold'});
 for(const y of [13,116])line(g,[18,y],[w-18,y],'#d34b42',2);
}

function thai(g,w){
 board(g,w,'#142f35','#c5a15b');
 const left=35,right=w-35;
 type(g,'Thai',w/2,49,right-left,67,{font:SCRIPT,ink:'#e8ffff',outline:'#5caaa9',stroke:1.5,glow:'#70cfdf'});
 type(g,'P A V I L I O N',w/2,103,w*.68,18,{font:SERIF,ink:'#efc76d'});
 for(const side of [-1,1]){
  const x=side<0?38:w-38;g.save();g.translate(x,69);g.scale(side,1);g.lineCap='round';g.strokeStyle='#e1b854';g.lineWidth=2;
  g.beginPath();g.moveTo(0,13);g.bezierCurveTo(19,2,24,-15,12,-27);g.bezierCurveTo(9,-12,3,-6,0,0);g.bezierCurveTo(-2,-15,0,-26,5,-35);g.stroke();g.restore();
 }
}

function bubbleWord(g,word,x,y,width,height,ink){
 g.save();g.font=`bold 100px ${ROUND}`;const ms=Array.from(word,ch=>g.measureText(ch).width),raw=ms.reduce((a,b)=>a+b,0);
 const s=Math.min(width/raw,height/77);g.translate(x-raw*s/2,y);g.scale(s,s);g.textAlign='left';g.textBaseline='middle';g.lineJoin='round';
 let dx=0;for(let i=0;i<word.length;i++){
  g.save();g.translate(dx+ms[i]/2,Math.sin(i*1.7)*2.7);g.rotate(Math.sin(i*2.1)*.035);g.textAlign='center';
  g.strokeStyle='#a53012';g.lineWidth=10;g.strokeText(word[i],1,2);g.strokeStyle=ink;g.lineWidth=6;g.strokeText(word[i],0,0);g.fillStyle=ink;g.fillText(word[i],0,0);g.restore();dx+=ms[i];
 }g.restore();
}
function potatoes(g,w){
 board(g,w,'#f8bc73','#d84b17');
 g.fillStyle='#ed6b24';g.fillRect(10,10,w-20,108);
 for(const [x,y,r] of [[24,26,10],[w-24,28,9],[25,101,8],[w-25,96,12]])star(g,x,y,r,'#ffd69a');
 bubbleWord(g,'POTATOES,',w/2,39,w-70,43,'#ffdd9a');
 bubbleWord(g,'POTATOES',w/2,91,w-65,46,'#ffdd9a');
}

function pretzel(g,x,y,scale){
 g.save();g.translate(x,y);g.scale(scale,scale);g.lineCap='round';g.lineJoin='round';
 g.beginPath();g.moveTo(-27,25);g.bezierCurveTo(-73,-11,-31,-53,-4,-19);g.bezierCurveTo(8,-4,19,15,33,27);
 g.bezierCurveTo(71,-7,31,-52,6,-20);g.bezierCurveTo(-4,-6,-18,16,-31,28);g.bezierCurveTo(-19,40,17,39,33,27);
 for(const [color,width] of [['#4a2019',17],['#e99b35',13],['#ffd88b',4]]){g.strokeStyle=color;g.lineWidth=width;g.stroke();}
 for(const [sx,sy] of [[-28,-18],[-40,1],[-19,22],[11,-10],[35,-13],[40,11],[5,31]])line(g,[sx,sy],[sx+3,sy-2],'#fff5cd',2.5);
 g.restore();
}
function pretzels(g,w){
 board(g,w,'#334774','#e7ad48');
 g.fillStyle='#812e36';g.fillRect(11,10,w-22,108);
 const icon=Math.min(78,w*.16);pretzel(g,icon,62,.77);
 const l=icon+58,r=w-22,c=(l+r)/2;
 type(g,'PRETZELS',c,44,r-l,47,{font:SERIF,weight:'bold',ink:'#fff2cb',outline:'#3a1630',stroke:3,depth:'#5d1e30'});
 type(g,'with Cheese',c,91,r-l,29,{font:SCRIPT,ink:'#ffd15d'});
 line(g,[l,114],[r,114],'#e8b05a',1.3);
}

function sandwichIcon(g,x,y){
 g.save();g.translate(x,y);g.rotate(-.08);
 rounded(g,-46,-30,92,27,13);g.fillStyle='#e6a74f';g.fill();g.strokeStyle='#6c3524';g.lineWidth=2;g.stroke();
 for(const dx of [-28,-8,12,31])line(g,[dx,-22],[dx+4,-18],'#fff0b4',2);
 g.strokeStyle='#4e7c46';g.lineWidth=9;g.lineJoin='round';g.beginPath();g.moveTo(-44,2);for(let i=0;i<9;i++)g.lineTo(-44+i*11,i%2?-3:5);g.stroke();
 line(g,[-43,10],[44,10],'#c94c38',8);line(g,[-42,19],[43,19],'#f2c94f',7);
 rounded(g,-43,23,87,16,7);g.fillStyle='#e9b26b';g.fill();g.strokeStyle='#72422d';g.lineWidth=1.7;g.stroke();g.restore();
}
function sandwiches(g,w){
 board(g,w,'#f7d9a0','#852e35');
 g.fillStyle='#a13c3a';g.fillRect(10,10,w-20,9);g.fillRect(10,109,w-20,9);
 const icon=Math.min(77,w*.12);sandwichIcon(g,icon,62);
 const l=icon+62,r=w-28,c=(l+r)/2;
 type(g,'Sandwiches',c,47,r-l,57,{font:SERIF,weight:'bold italic',ink:'#8b2637',outline:'#fff4ca',stroke:2,depth:'#d6b279'});
 type(g,'U N L I M I T E D',c,94,r-l-12,23,{font:ROUND,weight:'bold',ink:'#17645c'});
}

function swensens(g,w){
 board(g,w,'#173f39','#e1b96a');
 const cx=w/2,scale=Math.min((w-46)/990,104/214);
 g.save();g.translate(cx-565*scale,8-18*scale);g.scale(scale,scale);
 trace(g,swensensTrace.paths);g.lineJoin='round';g.strokeStyle='#101c22';g.lineWidth=9;g.stroke();
 const gold=g.createLinearGradient(0,20,0,225);gold.addColorStop(0,'#eb6b25');gold.addColorStop(.60,'#f9a42e');gold.addColorStop(1,'#ffe986');
 g.fillStyle=gold;g.fill();g.strokeStyle='#ffe6a4';g.lineWidth=1.4;g.stroke();g.restore();
 // The real letter heights create room beneath the arch for the descriptor.
 type(g,'I C E   C R E A M',cx,104,w*.43,17,{font:SERIF,weight:'bold',ink:'#fff2c5'});
 for(const x of [19,w-19]){star(g,x,64,8,'#ffe2a0');}
}

function chipyardOriginal(g){
 // Colors are documented in the original trademark. Their placement is a
 // reconstruction; the black ink contours and cookie mascot are source traces.
 g.fillStyle='#2f6481';g.beginPath();g.ellipse(177,104,64,66,0,Math.PI,Math.PI*2);g.lineTo(241,128);g.lineTo(111,128);g.closePath();g.fill();
 g.save();g.beginPath();g.arc(177,104,61,Math.PI,Math.PI*2);g.lineTo(238,128);g.lineTo(116,128);g.closePath();g.clip();
 for(let y=43;y<127;y+=14)for(let x=110;x<242;x+=14)if((Math.floor((x-110)/14)+Math.floor((y-43)/14))%2===0){g.fillStyle='#ffedbb';g.fillRect(x,y,14,14);}g.restore();
 g.fillStyle='#e4a453';g.beginPath();g.ellipse(167,79,29,42,.42,0,Math.PI*2);g.fill();
 g.fillStyle='#b62736';g.beginPath();g.moveTo(49,150);g.quadraticCurveTo(177,78,304,150);g.lineTo(286,197);g.quadraticCurveTo(177,130,67,197);g.closePath();g.fill();
 g.fillStyle='#ffefad';trace(g,chipyardTrace.letterFaces);g.fill();
 g.fillStyle='#382319';trace(g,chipyardTrace.paths);g.fill();
}
function chipyard(g,w){
 board(g,w,'#8f2b32','#f6ce6b');
 g.fillStyle='#f4cb70';g.fillRect(10,11,w-20,106);
 // The wide Galleria frontage needs a horizontal lockup. Separate the two
 // source-traced elements and enlarge the banner at its original aspect ratio,
 // so its real CHIPYARD lettering remains the primary identity at atlas size.
 const bannerScale=Math.min(1.09,w*.49/263),bx=w*.44,by=64;
 g.save();g.translate(bx-176.5*bannerScale,by-153.5*bannerScale);g.scale(bannerScale,bannerScale);
 // Follow the arch itself, rather than rectangularly cropping the old mark.
 // This removes the old medallion fragment and engraved lower oval completely.
 const bannerOutline=()=>{g.beginPath();g.moveTo(49,150);g.quadraticCurveTo(177,78,304,150);g.lineTo(286,197);g.quadraticCurveTo(177,130,67,197);g.closePath();};
 bannerOutline();g.save();g.clip();chipyardOriginal(g);g.restore();bannerOutline();
 g.strokeStyle='#fbe8a2';g.lineWidth=3.1;g.stroke();g.strokeStyle='#70252a';g.lineWidth=1.2;g.stroke();g.restore();
 const mascotScale=Math.min(.84,w*.16/135),mx=w*.13,my=65;
 g.save();g.translate(mx-175.5*mascotScale,my-70*mascotScale);g.scale(mascotScale,mascotScale);
 g.beginPath();g.rect(108,15,135,110);g.clip();chipyardOriginal(g);g.restore();
 const left=Math.max(bx+263*bannerScale/2+19,w*.68),right=w-28,c=(left+right)/2;
 type(g,'CHOCOLATE CHIP',c,46,right-left,19,{font:SERIF,weight:'bold',ink:'#6e2531'});
 type(g,'COOKIES',c,78,right-left,29,{font:SERIF,weight:'bold',ink:'#6e2531'});
 line(g,[left+9,98],[right-9,98],'#b6483c',1.5);
}

const painters={367:newYorkDeli,361:yanagi,371:thai,333:potatoes,331:pretzels,341:sandwiches,353:swensens,352:chipyard};
export function paintFoodSigns80B(g,w,id){
 const paint=painters[Number(id)];if(!paint)return false;
 g.save();paint(g,w);g.restore();return true;
}

function belgianWaffle(g,w){
 board(g,w,'#181b2d','#92765d');bulbs(g,w);
 type(g,'Belgian Waffle',w/2,66,w-58,69,{font:ROUND,weight:'bold',ink:'#eaff79',outline:'#729440',stroke:1.7,glow:'#b9e951'});
}
function smoothMoves(g,w){
 board(g,w,'#3c2b65','#f7a6cf');
 for(const [yy,col] of [[14,'#84e2cf'],[20,'#df86b7'],[110,'#df86b7'],[116,'#84e2cf']])line(g,[13,yy],[w-13,yy],col,2.5);
 const ix=Math.min(64,w*.14);g.save();g.translate(ix,62);g.rotate(-.1);
 g.fillStyle='#e9bf74';g.beginPath();g.moveTo(-22,9);g.lineTo(0,47);g.lineTo(22,9);g.closePath();g.fill();
 g.strokeStyle='#af7948';g.lineWidth=1.3;for(const y of [17,25,33])line(g,[-14+(y-17)*.4,y],[15-(y-17)*.4,y+4],'#af7948',1.3);
 g.fillStyle='#fff3dd';for(const [y,rx] of [[7,29],[-7,24],[-20,17],[-30,9]]){g.beginPath();g.ellipse(0,y,rx,9,0,0,Math.PI*2);g.fill();}
 g.strokeStyle='#ec90bd';g.lineWidth=3;g.beginPath();g.moveTo(-25,3);g.bezierCurveTo(24,10,27,-12,-13,-13);g.stroke();g.restore();
 const l=ix+47,r=w-24,c=(l+r)/2;
 type(g,'Smooth Moves',c,51,r-l,55,{font:SCRIPT,ink:'#9aefdf',outline:'#242351',stroke:3,depth:'#1a1946'});
 type(g,'F R O Z E N   Y O G U R T',c,96,r-l,16,{font:ROUND,ink:'#ffd0e4',weight:'bold'});
}
function fastNatural(g,w){
 board(g,w,'#3b2631','#b1885d');
 for(let x=16;x<w;x+=26)line(g,[x,9],[x,119],'rgba(246,201,123,.055)',1);
 const ix=Math.min(53,w*.10);g.strokeStyle='#ffe8a1';g.lineWidth=2.8;g.lineCap='round';g.beginPath();
 g.moveTo(ix-4,83);g.bezierCurveTo(ix-8,57,ix+4,48,ix+7,38);g.bezierCurveTo(ix+15,45,ix+24,48,ix+18,64);
 g.moveTo(ix+5,43);g.bezierCurveTo(ix-5,24,ix-27,42,ix-26,54);g.moveTo(ix+2,42);g.bezierCurveTo(ix-5,34,ix-15,48,ix-14,65);g.stroke();
 type(g,'Fast & Natural',(ix+25+w-22)/2,65,w-ix-53,69,{font:SCRIPT,ink:'#ffe59a',outline:'#8d713e',stroke:1.2,glow:'#c79642'});
}
const optionalPainters={'belgian-waffle':belgianWaffle,'smooth-moves':smoothMoves,'fast-natural':fastNatural};
export const optionalFoodSign80Names=Object.freeze(Object.keys(optionalPainters));
export function paintOptionalFoodSign80B(g,w,name){
 const paint=optionalPainters[name];if(!paint)return false;
 g.save();paint(g,w);g.restore();return true;
}

export const foodSign80BProvenance=Object.freeze([
 {id:367,name:'New York Deli',page:7,confidence:'partial period image',design:'Rounded icy-white illuminated capitals on a dark marquee with warm perimeter bulbs. Hidden letters completed in the same treatment.'},
 {id:361,name:'Yanagi Sushi',page:7,confidence:'interpretive',design:'No securely identified sign. Lacquer red, deep teal, ivory lettering, gold trim, sun and chopstick motif are an original period-inspired reconstruction.'},
 {id:371,name:'Thai Pavilion',page:8,confidence:'partial period image',design:'White/cyan glowing Thai script from the visible word. Pavilion subtitle and gold flourishes are interpretive additions.'},
 {id:333,name:'Potatoes, Potatoes',page:8,confidence:'partial period film design',design:'Swollen orange/cream bubble typography and bright peach-orange field drawn from the film wall graphic. Exact Galleria sign arrangement unresolved.'},
 {id:331,name:'Pretzels with Cheese',page:9,confidence:'interpretive',design:'No securely identified sign. Original red/blue bakery board, golden pretzel, ivory title and cheese-gold script.'},
 {id:341,name:'Sandwiches Unlimited',page:9,confidence:'interpretive',design:'No securely identified sign. Original cream, tomato-red and teal deli treatment with illustrated sandwich.'},
 {id:353,name:"Swensen's Ice Cream",page:10,confidence:'period brand lettering',design:'Exact polygon trace of supplied 1982-ad ornamental lettering, orange-to-yellow infill. Dark green board echoes the Galleria treatment, whose letters were white.',source:'https://trademarks.justia.com/731/72/swensen-s-73172302.html'},
 {id:352,name:'The Chipyard',page:10,confidence:'period trademark shape',design:'Original 1979 trademark contours, cookie mascot and arched name. Red/brown/gold/blue/yellow are documented; color placement and descriptor arrangement are interpretive. Reassigned to the shared Chipyard alcove when Sam Goody expanded.',source:'https://furm.com/trademarks/the-chipyard-73240146'},
 {key:'belgian-waffle',name:'Belgian Waffle',page:11,allocated:false,confidence:'partial period image',design:'Yellow-green rounded lettering, near-black board and warm marquee bulbs. Prepared optional art only.'},
 {key:'smooth-moves',name:'Smooth Moves Frozen Yogurt',page:11,allocated:false,confidence:'interpretive',design:'Original mint, pink and purple script treatment with a frozen-yogurt cone. No visual identification and no use of the separate Chill Factory lead.'},
 {key:'fast-natural',name:'Fast & Natural',page:12,allocated:false,confidence:'partial period image',design:'Golden connected script on dark plum-brown wood with the partial organic line emblem; obscured letters completed. Prepared optional art only.'}
]);
