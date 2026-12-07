// Real brand outlines with selected 2000s identities. The shallow fascia
// layouts are adaptations to existing mounts, not newly claimed lease data.
import {starbucks1992,fitnessOval,towerRecords,cheesecakeFactory,elTorito,comericaBank,benJerrys,pfChangsTitle,pfChangsSubtitle} from './modern-store-sign-traces.mjs';

const names=new Map([
 ['TOWER RECORDS','tower-records'],['THE CHEESECAKE FACTORY','cheesecake-factory'],
 ['DSW SHOE WAREHOUSE','dsw'],['ARCLIGHT CINEMAS','arclight'],['24 HOUR FITNESS','fitness'],
 ['EL TORITO','el-torito'],['STARBUCKS COFFEE','starbucks'],["BEN & JERRY'S",'ben-jerrys'],
 ['ROBEKS','robeks'],['BURKE WILLIAMS','burke-williams'],['COMERICA BANK','comerica']
]);
export const modernStoreBrands=Object.freeze([...new Set(names.values()),'pf-changs']);
export function modernBrandForLabel(label){return names.get(String(label).replace(/[’‘]/g,"'").toUpperCase())||null}

// Canonical local outlines use only move, line, cubic, quadratic and close.
// Replaying the commands keeps native exports and browser Canvas identical,
// and lets geometry-only checks build the scene without a global Path2D.
const paths=new Map(),arity={M:2,L:2,C:6,Q:4,Z:0};
function contour(g,d){
 let commands=paths.get(d);
 if(!commands){
  const tokens=d.match(/[MLCQZ]|[-+]?(?:\d*\.\d+|\d+\.?\d*)(?:[eE][-+]?\d+)?/g);commands=[];
  for(let i=0;i<tokens.length;){const op=tokens[i++],n=arity[op];if(n===undefined)throw new Error('Invalid local brand outline');commands.push([op,...tokens.slice(i,i+n).map(Number)]);i+=n}
  paths.set(d,commands);
 }
 g.beginPath();
 for(const [op,...v] of commands){
  if(op==='M')g.moveTo(...v);else if(op==='L')g.lineTo(...v);else if(op==='C')g.bezierCurveTo(...v);else if(op==='Q')g.quadraticCurveTo(...v);else g.closePath();
 }
}
function trace(g,art,x,y,w,h,recolor){
 const [a,b,c,d]=art.box,s=Math.min(w/(c-a),h/(d-b));
 g.save();g.translate(x+(w-(c-a)*s)/2-a*s,y+(h-(d-b)*s)/2-b*s);g.scale(s,s);
 for(const [fill,rule,outline] of art.parts){contour(g,outline);g.fillStyle=typeof recolor==='function'?recolor(fill):recolor||fill;g.fill(rule)}
 g.restore();
}
function text(g,label,x,y,w,h,{font='Arial, sans-serif',weight='bold',color='#fff'}={}){
 g.save();g.font=weight+' 100px '+font;g.textAlign='left';g.textBaseline='alphabetic';
 const m=g.measureText(label),left=m.actualBoundingBoxLeft||0,right=m.actualBoundingBoxRight||m.width,
  up=m.actualBoundingBoxAscent||75,down=m.actualBoundingBoxDescent||0,s=Math.min(w/(left+right),h/(up+down));
 g.translate(x,y);g.scale(s,s);g.fillStyle=color;g.fillText(label,(left-right)/2,(up-down)/2);g.restore();
}
function line(g,x,y,xx,yy,color,width=1){g.beginPath();g.moveTo(x,y);g.lineTo(xx,yy);g.strokeStyle=color;g.lineWidth=width;g.stroke()}
function panel(g,w,color){g.fillStyle=color;g.fillRect(0,0,w,100)}
function fitted(g,w,maxWidth,draw){const width=Math.min(w-18,maxWidth);g.save();g.translate((w-width)/2,0);draw(width);g.restore()}

function starbucks(g,w){
 panel(g,w,'#006241');
 const badge=86,word=Math.min(w-badge-34,510),total=badge+18+word,x=(w-total)/2;
 trace(g,starbucks1992,x,7,badge,badge,c=>c==='#397657'?'#006241':c);
 text(g,'STARBUCKS',x+badge+18+word/2,39,word,38,{color:'#fff'});
 text(g,'C O F F E E',x+badge+18+word/2,76,word*.79,16,{color:'#fff',weight:'normal'});
}
function tower(g,w){
 panel(g,w,'#ffe329');
 line(g,0,3,w,3,'#fff49a',1.5);line(g,0,97,w,97,'#b89c12',2);
 trace(g,towerRecords,12,10,w-24,80,'#d41e30');
}
function fitness(g,w){
 panel(g,w,'#fff');
 trace(g,fitnessOval,12,8,w-24,84,c=>c==='#33348e'?'#30328c':c==='#cc2229'?'#cf202e':c);
}
function cheesecake(g,w){
 panel(g,w,'#e6d6b8');
 // The long original wordmark retains its oversize C, flourished F and
 // small The, rather than shrinking a stacked menu logo onto this fascia.
 trace(g,cheesecakeFactory,12,2,w-24,96,c=>c==='#fff'?'#e6d6b8':'#9d2631');
 const logoW=96*(cheesecakeFactory.box[2]-cheesecakeFactory.box[0])/(cheesecakeFactory.box[3]-cheesecakeFactory.box[1]);
 const inset=Math.max(18,(w-logoW)/2-30);
 if(inset>38){line(g,18,51,inset,51,'#b7a17a',.8);line(g,w-inset,51,w-18,51,'#b7a17a',.8)}
}
function elToritoSign(g,w){
 panel(g,w,'#f0e2c6');
 trace(g,elTorito,18,9,w-36,82,'#a3282e');
}
function benJerrysSign(g,w){
 panel(g,w,'#fffaf0');trace(g,benJerrys,12,6,w-24,88);
}
function comerica(g,w){panel(g,w,'#f6f6ef');trace(g,comericaBank,12,7,w-24,86)}

// DSW's compact block monogram is drawn as lettering, rather than replacing
// the identity with a sentence in the old generic sign font.
function dsw(g,w){
 panel(g,w,'#f5f3e9');
 fitted(g,w,610,width=>{
  const s=70/100,x=14,y=14;g.save();g.translate(x,y);g.scale(s,s);g.fillStyle='#111313';
  contour(g,'M0 0L41 0C71 0 83 17 83 50C83 83 70 100 41 100L0 100ZM25 21L25 79L39 79C53 79 58 71 58 50C58 29 53 21 39 21Z');g.fill('evenodd');
  contour(g,'M92 75L116 75C118 82 124 84 136 84C148 84 153 81 153 76C153 71 149 69 130 65C105 60 92 53 92 33C92 11 110 0 135 0C162 0 178 12 179 32L154 32C153 25 146 22 135 22C125 22 119 25 119 30C119 35 124 38 141 41C166 46 180 54 180 74C180 94 163 103 136 103C108 103 94 94 92 75Z');g.fill();
  contour(g,'M185 0L211 0L224 66L239 0L266 0L281 66L295 0L321 0L295 100L268 100L252 34L238 100L211 100Z');g.fill();g.restore();
  const left=255,right=width-12,cx=(left+right)/2;
  text(g,'SHOE',cx,33,right-left,29,{color:'#151616'});text(g,'WAREHOUSE',cx,72,right-left,29,{color:'#151616'});
 });
}
function arcLight(g,w){
 panel(g,w,'#222f32');
 // Hand-drawn narrow strokes and uneven letter heights follow the cinema's
 // architectural wordmark. This is an outline reconstruction, not a font.
 fitted(g,w,480,width=>{
  const s=(width-20)/420;g.save();g.translate(10,1);g.scale(s,.61);
  g.strokeStyle='#f7f4e5';g.lineWidth=5.2;g.lineCap='round';g.lineJoin='round';g.beginPath();
  g.moveTo(5,91);g.lineTo(34,8);g.quadraticCurveTo(39,-1,42,10);g.lineTo(65,91);
  g.moveTo(18,60);g.lineTo(53,51);
  g.moveTo(80,88);g.lineTo(82,42);g.moveTo(83,57);g.quadraticCurveTo(94,30,110,40);
  g.moveTo(151,42);g.bezierCurveTo(116,27,112,90,145,89);g.lineTo(157,83);
  g.moveTo(174,4);g.lineTo(171,91);g.lineTo(222,89);
  g.moveTo(240,42);g.lineTo(236,89);g.moveTo(242,20);g.lineTo(243,19);
  g.moveTo(292,42);g.bezierCurveTo(253,21,252,94,285,79);g.lineTo(294,66);
  g.moveTo(296,39);g.lineTo(290,104);g.bezierCurveTo(286,123,261,125,251,112);
  g.moveTo(322,5);g.lineTo(317,89);g.moveTo(320,63);g.bezierCurveTo(340,28,360,31,354,88);
  g.moveTo(390,18);g.lineTo(385,87);g.quadraticCurveTo(394,95,406,83);g.moveTo(370,43);g.lineTo(415,37);
  g.stroke();g.restore();
  text(g,'C I N E M A S',width/2,91,width*.70,12,{weight:'normal',color:'#f5db83'});
 });
}
function robeks(g,w){
 panel(g,w,'#fffaf0');
 fitted(g,w,292,width=>{
  g.save();g.translate(width/2,54);g.scale(width/280,1);
  g.beginPath();g.ellipse(0,0,132,39,0,0,Math.PI*2);g.strokeStyle='#bd2931';g.lineWidth=2.4;g.stroke();
  // Compact old oval, orange O and hovering bird from the branch reference.
  text(g,'R',-88,0,31,31,{color:'#171817'});
  g.fillStyle='#ef8a22';g.beginPath();g.arc(-55,-.5,17,0,Math.PI*2);g.fill();
  text(g,'BEKS',29,0,126,31,{color:'#171817'});
  text(g,'Fresh Smoothies & Juices',0,26,208,11,{color:'#1d612f',weight:'normal'});
  g.save();g.translate(-44,-30);g.scale(.8,.8);g.translate(44,33);
  g.fillStyle='#237b39';contour(g,'M-52 -28C-66 -36 -67 -47 -58 -54C-50 -47 -45 -41 -39 -39C-32 -45 -26 -47 -21 -43C-17 -40 -18 -35 -23 -33L-10 -27L-26 -29C-29 -24 -35 -22 -41 -25L-50 -13L-53 -18L-61 -14L-55 -24C-66 -23 -73 -27 -77 -34C-66 -31 -59 -30 -52 -28Z');g.fill();
  g.fillStyle='#bd2730';g.beginPath();g.ellipse(-26,-40,5,4,-.3,0,Math.PI*2);g.fill();g.restore();g.restore();
 });
}
function burkeWilliams(g,w){
 panel(g,w,'#f2eee4');
 text(g,'Burke Williams',w/2,41,w-36,47,{font:'Georgia, "Times New Roman", serif',weight:'normal',color:'#252724'});
 text(g,'beyond the spa',w/2,81,Math.min(w-48,380),15,{font:'Georgia, "Times New Roman", serif',weight:'normal',color:'#53605a'});
}
const painters={'tower-records':tower,'cheesecake-factory':cheesecake,dsw,arclight:arcLight,fitness,'el-torito':elToritoSign,starbucks,'ben-jerrys':benJerrysSign,robeks,'burke-williams':burkeWilliams,comerica};

// Width is the COMPLETE curved face length, not a single polygon segment.
// Circles therefore remain circles when the texture crosses facade corners.
export function paintModernStoreSign(g,label,pixelWidth,pixelHeight,aspect){
 const brand=modernBrandForLabel(label);if(!brand)return false;
 if(!Number.isFinite(aspect)||aspect<=0)throw new Error('Modern sign requires its physical aspect');
 const w=aspect*100;g.save();g.beginPath();g.rect(0,0,pixelWidth,pixelHeight);g.clip();g.scale(pixelWidth/w,pixelHeight/100);painters[brand](g,w);g.restore();return true;
}

export function paintPfChangsSign(g,width,height){
 g.clearRect(0,0,width,height);g.save();g.scale(width/2048,height/512);
 g.fillStyle='#363840';g.fillRect(0,257,2048,235);
 trace(g,pfChangsTitle,68,38,1912,202,'#a22b35');
 g.strokeStyle='#c85559';g.lineWidth=8;g.beginPath();g.moveTo(60,248);g.quadraticCurveTo(1024,213,1988,248);g.stroke();
 trace(g,pfChangsSubtitle,120,323,1808,104,'#f1e9d6');g.restore();
}
