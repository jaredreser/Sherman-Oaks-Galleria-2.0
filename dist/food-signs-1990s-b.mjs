import {paradiseTrace,dairyQueenTrace,elPolloTrace} from './food-signs-1990s-b-traces.mjs';

// Artwork only. The caller supplies the renovated-era frontage and tenant.
// H remains the production sign atlas's logical 128 pixels. The distinctive
// brand outlines are local traces; no network requests are made at runtime.
const H=128;
const SERIF='Georgia, "Times New Roman", serif';
const ROUND='"Court Geometric", "Trebuchet MS", sans-serif';

function line(g,x1,y1,x2,y2,color,width=1){
 g.beginPath();g.moveTo(x1,y1);g.lineTo(x2,y2);g.strokeStyle=color;g.lineWidth=width;g.stroke();
}
function paths(g,items){
 g.beginPath();for(const p of items){g.moveTo(p[0],p[1]);for(let i=2;i<p.length;i+=2)g.lineTo(p[i],p[i+1]);g.closePath();}
}
function fillTrace(g,items,ink){paths(g,items);g.fillStyle=ink;g.fill();}
function panel(g,w,ground,edge){
 g.fillStyle=ground;g.fillRect(0,0,w,H);g.strokeStyle=edge;g.lineWidth=2;g.strokeRect(4,4,w-8,H-8);
}
function type(g,word,x,y,width,height,{font=ROUND,weight='',ink='#fff',outline=null,stroke=2,glow=null,depth=null}={}){
 g.save();g.font=`${weight?weight+' ':''}100px ${font}`;g.textAlign='center';g.textBaseline='alphabetic';
 const m=g.measureText(word),asc=m.actualBoundingBoxAscent||74,desc=m.actualBoundingBoxDescent||0;
 const s=Math.min(width/Math.max(m.width,1),height/(asc+desc));g.translate(x,y);g.scale(s,s);
 const base=(asc-desc)/2;g.lineJoin='round';
 if(depth){g.fillStyle=depth;g.fillText(word,3,base+4);}
 if(outline){g.strokeStyle=outline;g.lineWidth=stroke;g.strokeText(word,0,base);}
 if(glow){g.shadowColor=glow;g.shadowBlur=8;}
 g.fillStyle=ink;g.fillText(word,0,base);g.restore();
}
function centeredTrace(g,art,w,h,top,paint){
 const s=Math.min((w-30)/art.width,h/art.height);
 g.save();g.translate((w-art.width*s)/2,top+(h-art.height*s)/2);g.scale(s,s);paint();g.restore();
}

function paradise(g,w){
 panel(g,w,'#fff8d9','#cc9c37');
 // The 1997 source has a deliberately uneven yellow/orange brushstroke.
 // These broad overlapping strokes reconstruct that ground without tracing
 // paper grain or turning the handwritten name into a substitute typeface.
 const grad=g.createLinearGradient(0,0,w,128);
 grad.addColorStop(0,'#fff5b2');grad.addColorStop(.34,'#ffed73');grad.addColorStop(.72,'#ffc83a');grad.addColorStop(1,'#ffeaa1');
 g.fillStyle=grad;g.beginPath();g.moveTo(15,32);g.lineTo(w*.17,15);g.lineTo(w*.36,23);g.lineTo(w*.60,10);g.lineTo(w*.81,17);g.lineTo(w-17,7);g.lineTo(w-7,82);g.lineTo(w*.88,109);g.lineTo(w*.72,111);g.lineTo(w*.55,121);g.lineTo(w*.30,108);g.lineTo(10,119);g.closePath();g.fill();
 for(let i=0;i<12;i++){
  const y=14+i*8.1;g.strokeStyle=i%3===0?'rgba(247,144,23,.12)':'rgba(255,255,212,.24)';g.lineWidth=3.7;g.lineCap='butt';
  g.beginPath();g.moveTo(13+(i%4)*5,y+6);g.bezierCurveTo(w*.24,y-14,w*.65,y+8,w-14-(i%5)*6,y-3);g.stroke();
 }
 // Separate headline and descriptor at their source boundaries. Their
 // actual letter shapes and the long hand-drawn underline are retained.
 const main=paradiseTrace.paths.filter(p=>Math.min(...p.filter((_,i)=>i%2))<375);
 const sub=paradiseTrace.paths.filter(p=>Math.min(...p.filter((_,i)=>i%2))>=375);
 const mainScale=Math.min((w-56)/1130,82/280);
 g.save();g.translate(w/2-565*mainScale,12-80*mainScale);g.scale(mainScale,mainScale);fillTrace(g,main,'#18190f');g.restore();
 const subScale=Math.min((w-90)/970,19/78);
 g.save();g.translate(w/2-565*subScale,102-420*subScale);g.scale(subScale,subScale);fillTrace(g,sub,'#202117');g.restore();
}

function dairyQueen(g,w){
 panel(g,w,'#fffdf0','#bf1733');
 const badgeWidth=762*(116/505),left=(w-badgeWidth)/2,right=(w+badgeWidth)/2;
 for(const y of [49,59,69,79]){
  line(g,13,y,Math.max(15,left-11),y,'#df0034',y===59||y===69?5:2);
  line(g,Math.min(w-15,right+11),y,w-13,y,'#df0034',y===59||y===69?5:2);
 }
 // Preserve the familiar pointed lozenge and both full-name letter lines.
 centeredTrace(g,dairyQueenTrace,w,116,6,()=>{
  fillTrace(g,dairyQueenTrace.badge,'#ed0034');
  fillTrace(g,dairyQueenTrace.letters,'#fffef4');
 });
}

function elPolloLoco(g,w){
 panel(g,w,'#e4b728','#1b1514');
 g.fillStyle='#b8242b';g.fillRect(10,10,w-20,108);
 const badgeWidth=560*(122/452),left=(w-badgeWidth)/2,right=(w+badgeWidth)/2;
 // Simple period fascia stripes frame the unchanged classic badge. The
 // source's three stacked words stay at their original, undistorted ratio.
 for(const y of [33,95]){
  line(g,18,y,Math.max(20,left-10),y,'#ffe33a',4);
  line(g,Math.min(w-20,right+10),y,w-18,y,'#ffe33a',4);
 }
 centeredTrace(g,elPolloTrace,w,122,3,()=>{
  fillTrace(g,elPolloTrace.badge,'#141112');
  fillTrace(g,elPolloTrace.yellow,'#ffeb35');
  fillTrace(g,elPolloTrace.red,'#c4212d');
  fillTrace(g,elPolloTrace.black,'#141112');
 });
}

function californiaCrisp(g,w){
 // The only securely identified visual is Corsini Stark's 2005 Century
 // City project. This is a later-reference adaptation, not a verified 1990s
 // Galleria logo. Rounded lower-case lettering and white/cyan light follow
 // that observed sign; the wide enamel fascia is reconstructed.
 const steel=g.createLinearGradient(0,0,0,H);
 steel.addColorStop(0,'#3a7c9d');steel.addColorStop(.24,'#235670');steel.addColorStop(.75,'#183d57');steel.addColorStop(1,'#39728b');
 panel(g,w,steel,'#d0e3dc');
 line(g,12,14,w-12,14,'#7be7ee',2);line(g,12,114,w-12,114,'#7be7ee',2);
 type(g,'california crisp',w/2,64,w-62,66,{font:ROUND,ink:'#fffef5',outline:'#5ce3ee',stroke:3,glow:'#49c6f0',depth:'#13354b'});
 // Short silver end bars recall the observed metal-and-blue counter trim.
 for(const x of [14,w-14])line(g,x,38,x,90,'#bfdedb',2.5);
}

function chinaInn(g,w){
 // The tenant is documented, but no authenticated storefront artwork has
 // been recovered. This complete design is original, not another China Inn.
 const red=g.createLinearGradient(0,0,0,H);
 red.addColorStop(0,'#aa2534');red.addColorStop(.5,'#742133');red.addColorStop(1,'#4c1828');
 panel(g,w,red,'#ecbd61');g.strokeStyle='#9b6e37';g.lineWidth=1;g.strokeRect(10,10,w-20,H-20);
 const medallion=(x)=>{
  g.save();g.translate(x,64);g.strokeStyle='#e7bd6a';g.lineWidth=2;
  g.beginPath();g.arc(0,0,21,0,Math.PI*2);g.stroke();
  g.beginPath();g.rect(-10,-10,20,20);g.moveTo(0,-20);g.lineTo(0,20);g.moveTo(-20,0);g.lineTo(20,0);g.stroke();g.restore();
 };
 if(w>330){medallion(39);medallion(w-39);}
 const gold=g.createLinearGradient(0,28,0,101);gold.addColorStop(0,'#fff0b4');gold.addColorStop(.55,'#edbd59');gold.addColorStop(1,'#d78b38');
 type(g,'CHINA INN',w/2,64,w-(w>330?132:36),66,{font:SERIF,weight:'bold',ink:gold,outline:'#4a1321',stroke:2.1,depth:'#3e1021'});
 for(const x of [17,w-17]){const s=x<w/2?1:-1;for(const y of [20,108]){line(g,x,y,x+s*21,y,'#f4cb74',2);line(g,x,y,x,y+(y<64?14:-14),'#f4cb74',2);}}
}

const painters=Object.freeze({'paradise-bakery':paradise,'dairy-queen':dairyQueen,'el-pollo-loco':elPolloLoco,'california-crisp':californiaCrisp,'china-inn':chinaInn});
export const foodSign90BNames=Object.freeze(Object.keys(painters));
export function paintFoodSigns90B(g,w,name){
 const painter=Object.prototype.hasOwnProperty.call(painters,name)?painters[name]:null;if(!painter)return false;
 g.save();g.beginPath();g.rect(0,0,w,H);g.clip();painter(g,w);g.restore();return true;
}

export const foodSign90BProvenance=Object.freeze([
 {key:'paradise-bakery',name:'Paradise Bakery',page:14,confidence:'period primary brand reference',design:'Actual handwritten name, underline and subtitle traced from the May 1997 corporate document. Yellow/orange brushstroke reconstructed as local Canvas paint. It dates the chain artwork, not a Galleria installation.',source:'https://wmhoffman.com/pdf_files/javacentraleexecsummary.pdf'},
 {key:'dairy-queen',name:'Dairy Queen',page:15,confidence:'period brand, later reproduction',design:'Full-name white two-line lettering and pointed red lozenge traced from the classic artwork. No later DQ initials. Horizontal fascia stripes are reconstructed; food court placement remains provisional.',source:'https://logowik.com/dairy-queen-1961-logo-vector-37597.html'},
 {key:'el-pollo-loco',name:'El Pollo Loco',page:17,confidence:'period brand, later reproduction',design:'Classic stacked red name, black outlines and arched yellow badge traced at the original proportions. Excludes modern flame lettering, the Mexican-chain variant and anniversary text. Galleria tenancy remains provisional.',source:'https://seeklogo.com/vector-logo/494283/el-pollo-loco'},
 {key:'california-crisp',name:'California Crisp',page:15,confidence:'later reference adapted interpretively',design:'White/cyan lower-case illuminated treatment from Corsini Stark’s 2005 Century City project. The architects identify new signs; this is explicitly a later visual fallback, not an authenticated 1990s Galleria logo.',source:'https://corsinistark.com/portfolio/westfield-century-city-dining-terrace/'},
 {key:'china-inn',name:'China Inn',page:13,confidence:'interpretive',design:'Documented Galleria tenant with no authenticated sign. Original red lacquer, ivory-gold capitals, double border and geometric medallions. No unrelated contemporary China Inn logo is reused.',source:'https://trademarks.justia.com/744/44/china-inn-74444629.html'}
]);
