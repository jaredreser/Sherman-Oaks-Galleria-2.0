// Small authored history displays. Local dimensions are metres; local +Z is
// the visitor-facing side. Every display is available in all developed eras.
import {busStops,busStopPoint} from './bus-stops.mjs';
import {venturaYaw} from './road-grid.mjs';
import {losEncinosParkPoint} from './los-encinos-plan.mjs';
import {laReinaPoint} from './la-reina-plan.mjs';
import {blockbusterPoint} from './blockbuster-video-plan.mjs';
import {neighborhoodBuildings,infillPoint} from './neighborhood-infill-plan.mjs';

const developed=()=>['brick','photo','modern'];
const cvs=neighborhoodBuildings.find(b=>b.retailId==='cvs');
const fedex=neighborhoodBuildings.find(b=>b.retailId==='fedex');
const marshalls=neighborhoodBuildings.find(b=>b.retailId==='marshalls');
const southFront=Math.PI+venturaYaw;
const storeFront=b=>b.yaw+Math.PI;
export const heritageDisplays=[
 {id:'moses-sherman',p:busStopPoint(busStops[0],-5.8,.45),y:0,yaw:venturaYaw-Math.PI/2,aim:[0,1.39,.105],eras:developed(),
  clue:'A little streetcar and old neighborhood map wait beside the Ventura bus stop west of the Galleria entrance.'},
 {id:'fitzgerald',p:losEncinosParkPoint(-23.0,59.0),y:0,yaw:venturaYaw,aim:[0,1.61,-.10],eras:developed(),
  clue:'Find a typewriter in the quiet western garden at Los Encinos, near the path to the adobe.'},
 {id:'burroughs',p:infillPoint(cvs,6.5,-cvs.depth/2-2.2),y:0,yaw:storeFront(cvs),aim:[0,1.40,.13],eras:developed(),
  clue:'A jungle-green book and a curling vine stand in the CVS forecourt on western Ventura.'},
 {id:'wonderful-life',p:laReinaPoint(7.4,-.65),y:0,yaw:southFront,aim:[.43,1.45,.045],eras:developed(),
  clue:'Look for a silver bell and a Bedford Falls keepsake in La Reina’s forecourt.'},
 {id:'jaws',p:blockbusterPoint(3.75,2.25),y:0,yaw:southFront,aim:[.78,1.40,.16],eras:developed(),
  clue:'There is a shark fin in a tiny pool outside Blockbuster Video.'},
 {id:'forty-year-old-virgin',p:infillPoint(fedex,-3.6,-fedex.depth/2-2.2),y:0,yaw:storeFront(fedex),aim:[.58,1.65,.12],eras:developed(),
  clue:'Look for a red bicycle and a Smart Tech display beside FedEx on western Ventura.'},
 {id:'encino-man',p:infillPoint(marshalls,8.5,-marshalls.depth/2-2.2),y:0,yaw:storeFront(marshalls),aim:[0,1.72,.415],eras:developed(),
  clue:'A frozen visitor and a skateboard have appeared in the Marshalls forecourt.'},
 {id:'pta-valley-films',p:[784,-1968.5],y:0,yaw:-Math.PI/2,aim:[0,1.62,.105],eras:developed(),
  clue:'Three Valley films share a clapperboard display on the west side of 20 / 20 Video, north of Costco.'}
];

// Eight opaque 512 × 256 cells share ONE 2048 × 512 atlas: 4 MiB base RGBA,
// approximately 5.33 MiB with mipmaps. Text belongs in the existing HTML reader;
// these compact labels provide the visual hook without eight large canvases.
export const heritageArtworkSize=Object.freeze({width:2048,height:512,cellWidth:512,cellHeight:256,cells:8});
const titles=['Moses Sherman','F. Scott Fitzgerald','Edgar Rice Burroughs','It’s a Wonderful Life','Jaws','The 40-Year-Old Virgin','Encino Man','Paul Thomas Anderson'];
let artwork;
const planeCache=new Map();
function text(g,s,x,y,size,color='#f6edcf',family='Arial',weight='bold'){
 g.fillStyle=color;g.textAlign='center';g.textBaseline='middle';g.font=weight+' '+size+'px '+family;g.fillText(s,x,y,476);
}
function line(g,color,width,points){
 g.strokeStyle=color;g.lineWidth=width;g.lineCap='round';g.lineJoin='round';g.beginPath();
 g.moveTo(...points[0]);for(const p of points.slice(1))g.lineTo(...p);g.stroke();
}
function cell(g,fill,accent){
 g.fillStyle=fill;g.fillRect(0,0,512,256);
 g.strokeStyle=accent;g.lineWidth=4;g.strokeRect(7,7,498,242);
}
function paintSherman(g){
 cell(g,'#e8d9ae','#8a7146');
 g.fillStyle='#3b584d';g.fillRect(12,12,488,62);
 text(g,'SHERMAN OAKS',256,43,35,'#fff2c8','Georgia');
 // A deliberately schematic street grid, rather than a false survey map.
 g.fillStyle='#c7c095';g.fillRect(18,82,476,112);
 for(const y of [102,151,178])line(g,'#f5e6be',8,[[23,y],[489,y]]);
 for(const x of [71,184,322,439])line(g,'#f5e6be',7,[[x,84],[x-8,190]]);
 line(g,'#756a4d',3,[[20,135],[490,135]]);
 line(g,'#756a4d',3,[[20,142],[490,142]]);
 g.fillStyle='#386a5e';g.fillRect(174,111,159,43);g.fillStyle='#d6b86b';g.fillRect(180,117,148,20);
 for(let i=0;i<5;i++){g.fillStyle='#314b47';g.fillRect(187+i*27,119,20,16)}
 for(const x of [197,310]){g.fillStyle='#4b493e';g.beginPath();g.arc(x,157,9,0,Math.PI*2);g.fill()}
 text(g,'MOSES HAZELTINE SHERMAN',256,214,25,'#344b40','Georgia');
 text(g,'A neighborhood takes shape · 1927',256,240,18,'#564932','Georgia','normal');
}
function paintFitzgerald(g){
 cell(g,'#f0e5c8','#a3885b');
 g.fillStyle='#e2d4b2';g.fillRect(254,16,232,225);
 for(let y=104;y<208;y+=17)line(g,'#a99a77',2,[[32,y],[225,y]]);
 text(g,'F. SCOTT FITZGERALD',256,42,30,'#243f43','Georgia');
 text(g,'THE LAST',375,100,30,'#254548','Georgia');text(g,'TYCOON',375,139,38,'#254548','Georgia');
 text(g,'Encino years',132,79,27,'#785332','Georgia','italic');
 // A small Deco sun and skyline recall a manuscript about Hollywood.
 g.fillStyle='#b7934e';g.beginPath();g.arc(375,193,26,Math.PI,0);g.fill();
 for(const [x,h] of [[303,22],[330,38],[358,18],[388,31],[417,46]]){
  g.fillStyle='#435c59';g.fillRect(x,223-h,21,h);
 }
 text(g,'A writer in the Valley',128,228,19,'#6b5437','Georgia','italic');
}
function paintBurroughs(g){
 cell(g,'#183f35','#cfb369');
 for(const [x,y,a] of [[30,48,-.7],[67,175,.2],[462,70,.7],[442,188,-.4]]){
  g.save();g.translate(x,y);g.rotate(a);g.fillStyle='#47794d';
  g.beginPath();g.ellipse(0,0,23,60,0,0,Math.PI*2);g.fill();g.restore();
 }
 text(g,'TARZAN',252,73,63,'#ecd789','Georgia');
 text(g,'EDGAR RICE BURROUGHS',256,226,25,'#f5e8bc','Georgia');
 line(g,'#c0a86b',4,[[374,15],[360,53],[342,100],[315,146]]);
 // The swinging silhouette is an original simple illustration.
 g.fillStyle='#d8b777';g.beginPath();g.arc(298,139,13,0,Math.PI*2);g.fill();
 line(g,'#d8b777',10,[[299,153],[280,179],[265,182]]);
 line(g,'#d8b777',8,[[296,155],[315,145],[329,121]]);
 line(g,'#d8b777',8,[[282,175],[303,190],[323,190]]);
 line(g,'#d8b777',8,[[279,176],[260,195],[244,200]]);
 g.fillStyle='#8d633c';g.beginPath();g.moveTo(274,171);g.lineTo(293,182);g.lineTo(276,190);g.closePath();g.fill();
 text(g,'A name that became Tarzana',150,176,16,'#e4d99f','Georgia','italic');
}
function paintWonderful(g){
 cell(g,'#254b42','#c8b779');
 text(g,'IT’S A WONDERFUL LIFE',256,41,29,'#f4e9c7','Georgia');
 g.fillStyle='#e8dcc1';g.fillRect(32,78,448,77);
 text(g,'BEDFORD FALLS',256,118,40,'#324d45','Georgia');
 line(g,'#b8cfc4',2,[[31,172],[480,172]]);
 text(g,'RKO ENCINO RANCH',256,200,29,'#e5cf8a');
 text(g,'A movie town built in the Valley',256,234,18,'#ebe3c9','Georgia','italic');
 for(const x of [24,490])for(const y of [24,232]){
  g.fillStyle='#d5b95e';g.beginPath();g.arc(x,y,3,0,Math.PI*2);g.fill();
 }
}
function paintJaws(g){
 cell(g,'#103b51','#ccdddd');
 g.fillStyle='#b8322d';g.fillRect(12,12,488,93);text(g,'JAWS',256,61,72,'#fbf0d6');
 for(let y=122;y<198;y+=20){
  g.strokeStyle=y%3?'#438aa0':'#64a8b4';g.lineWidth=4;g.beginPath();
  for(let x=13;x<=499;x+=9){const yy=y+5*Math.sin(x*.055+y);if(x===13)g.moveTo(x,yy);else g.lineTo(x,yy)}g.stroke();
 }
 g.fillStyle='#bcc7c4';g.beginPath();g.moveTo(181,193);g.quadraticCurveTo(231,171,247,115);g.quadraticCurveTo(285,143,303,193);g.closePath();g.fill();
 text(g,'THE VALLEY POOL SHOT',256,228,26,'#f6efd5');
}
function paintForty(g){
 cell(g,'#f0d345','#263d67');
 g.fillStyle='#254b7b';g.fillRect(12,12,488,64);text(g,'SMART TECH',256,46,39,'#fff6c9');
 text(g,'THE 40-YEAR-OLD',256,121,35,'#213f6b');
 text(g,'VIRGIN',256,169,51,'#213f6b');
 text(g,'An Encino movie connection',256,229,23,'#514c36','Georgia','italic');
}
function paintEncino(g){
 cell(g,'#2f81a3','#dbf2e5');
 for(const [x,y,r] of [[42,37,22],[458,35,19],[67,211,26],[451,207,24]]){
  for(let i=0;i<3;i++){const a=i*Math.PI/3;line(g,'#79bed0',3,[[x-Math.cos(a)*r,y-Math.sin(a)*r],[x+Math.cos(a)*r,y+Math.sin(a)*r]])}
 }
 text(g,'ENCINO',256,83,64,'#f4f2ce');text(g,'MAN',256,152,71,'#f4f2ce');
 text(g,'A very unexpected neighbor',256,225,23,'#d8f1e9','Georgia','italic');
}
function paintPta(g){
 cell(g,'#202d39','#e9d7ab');
 text(g,'PAUL THOMAS ANDERSON',256,32,29,'#eee4c9');
 const cards=[{x:20,c:'#92533b',title:['BOOGIE','NIGHTS'],kind:0},
  {x:184,c:'#435b68',title:['MAGNOLIA'],kind:1},{x:348,c:'#a58b39',title:['LICORICE','PIZZA'],kind:2}];
 for(const o of cards){
  g.fillStyle=o.c;g.fillRect(o.x,62,144,161);
  if(o.kind===0){g.strokeStyle='#f3ce7b';g.lineWidth=3;g.beginPath();g.arc(o.x+72,99,23,0,Math.PI*2);g.stroke();line(g,'#f3ce7b',2,[[o.x+49,99],[o.x+95,99]])}
  if(o.kind===1){
   for(let i=0;i<6;i++){g.save();g.translate(o.x+72,101);g.rotate(i*Math.PI/3);g.fillStyle='#e7dcca';g.beginPath();g.ellipse(0,-16,9,20,0,0,Math.PI*2);g.fill();g.restore()}
   g.fillStyle='#ba9c59';g.beginPath();g.arc(o.x+72,101,7,0,Math.PI*2);g.fill();
  }
  if(o.kind===2){g.fillStyle='#263b3d';g.beginPath();g.arc(o.x+72,101,27,0,Math.PI*2);g.fill();g.fillStyle='#dac079';g.beginPath();g.arc(o.x+72,101,8,0,Math.PI*2);g.fill()}
  for(const [i,s] of o.title.entries())text(g,s,o.x+72,154+i*30,23,'#fff0d0');
 }
 text(g,'FILMED IN THE SAN FERNANDO VALLEY',256,242,17,'#e9dfc3');
}
const paints=[paintSherman,paintFitzgerald,paintBurroughs,paintWonderful,paintJaws,paintForty,paintEncino,paintPta];
function atlas(k){
 if(artwork)return artwork;
 const canvas=document.createElement('canvas');canvas.width=heritageArtworkSize.width;canvas.height=heritageArtworkSize.height;
 const g=canvas.getContext('2d');
 for(let i=0;i<paints.length;i++){
  g.save();g.translate((i%4)*512,Math.floor(i/4)*256);
  g.beginPath();g.rect(0,0,512,256);g.clip();paints[i](g);g.restore();
 }
 const texture=new k.T.CanvasTexture(canvas);texture.colorSpace=k.T.SRGBColorSpace;texture.anisotropy=4;
 texture.name='Valley heritage · eight shared illustrations';
 artwork=new k.T.MeshBasicMaterial({map:texture,toneMapped:false,side:k.T.DoubleSide});
 artwork.name='Valley heritage stories atlas';return artwork;
}
function picture(k,slot,x,y,z,w,h,opts={}){
 const key=[slot,w,h].join('|');
 if(!planeCache.has(key)){
  const geometry=new k.T.PlaneGeometry(w,h),uv=geometry.attributes.uv;
  const column=slot%4,row=Math.floor(slot/4),pad=.75;
  for(let i=0;i<uv.count;i++)uv.setXY(i,
   (column*512+pad+uv.getX(i)*(512-2*pad))/2048,
   1-(row*256+pad+(1-uv.getY(i))*(256-2*pad))/512);
  planeCache.set(key,geometry);
 }
 const part=new k.T.Mesh(planeCache.get(key),atlas(k));part.position.set(x,y,z);
 part.rotation.set(opts.rx||0,opts.ry||0,opts.rz||0);k.root.add(part);
 part.name='Valley history card · '+titles[slot];part.userData.inscription=titles[slot];return part;
}
function profile(k,points,x,y,z,depth,color,bevel=0){
 const shape=new k.T.Shape();shape.moveTo(...points[0]);for(const p of points.slice(1))shape.lineTo(...p);shape.closePath();
 return k.mesh(new k.T.ExtrudeGeometry(shape,{depth,bevelEnabled:bevel>0,bevelSize:bevel,bevelThickness:bevel,bevelSegments:1,steps:1}),x,y,z,color);
}
function table(k,width=1.75,depth=.78){
 for(const x of [-width*.39,width*.39])for(const z of [-depth*.32,depth*.32])k.box(x,.455,z,.070,.91,.070,'#5f4937');
 k.box(0,.91,0,width,.10,depth,'#866547');k.box(0,.971,0,width+.04,.033,depth+.025,'#b49467');
}
function buildSherman(k){
 const {box,cylinder,ellipsoid}=k;
 box(0,.048,-.045,1.80,.095,.62,'#b4a489');
 for(const x of [-.62,.62]){
  cylinder(x,.75,-.025,.043,.054,1.50,'#46564b',{metalness:.28});
  ellipsoid(x,1.99,.01,.069,.069,.069,'#b39a59',{metalness:.45});
 }
 box(0,1.39,.014,1.66,1.06,.14,'#786246');box(0,1.39,.091,1.57,.97,.015,'#c7ae6e');
 picture(k,0,0,1.39,.105,1.52,.76);
 // Little bronze rail wheels make this more than another flat roadside sign.
 for(const x of [-.49,.49])cylinder(x,.56,.18,.12,.12,.07,'#9a7a43',{rx:Math.PI/2,metalness:.50});
 box(0,.69,.14,1.22,.27,.24,'#55705a');
 for(const x of [-.42,-.14,.14,.42])box(x,.72,.271,.17,.13,.012,'#d4c58b');
 box(0,.856,.14,1.28,.06,.30,'#415548');
}
function buildFitzgerald(k){
 const {box,rod,cylinder}=k;table(k,1.92,.83);
 // Heavy black typewriter with pale round-edged keys and a carriage roller.
 box(-.25,1.05,.07,.97,.13,.54,'#26332f');
 box(-.25,1.15,-.09,.92,.21,.23,'#32413a',{rx:-.12});
 rod([-.78,1.30,-.14],[.29,1.30,-.14],.061,'#282d2b');
 for(const x of [-.84,.35])cylinder(x,1.30,-.14,.074,.074,.11,'#aaa68b',{rz:Math.PI/2,metalness:.48});
 for(let row=0;row<3;row++)for(let col=0;col<9;col++){
  box(-.61+col*.086+row*.012,1.135+row*.024,.255-row*.096,.062,.033,.051,'#ddd4b9',{rx:-.12});
 }
 box(-.25,1.121,.34,.53,.027,.06,'#c5b99a');
 // The propped manuscript is the reader target; its upper half stays visible
 // above the carriage from both short and longer portrait-camera approaches.
 box(0,1.60,-.13,1.37,.72,.04,'#c2ae7c');picture(k,1,0,1.61,-.10,1.32,.66);
 box(.73,1.20,-.01,.34,.46,.10,'#274647',{ry:-.17});
 box(.73,1.20,.049,.29,.40,.012,'#a58f55',{ry:-.17});
 box(.74,1.20,.057,.25,.36,.012,'#345956',{ry:-.17});
 box(.68,1.011,.27,.43,.032,.30,'#e1d5b5',{ry:.18});
 rod([.51,1.04,.32],[.91,1.04,.25],.012,'#b38b3e');
}
let vineLeafMaterial;
function leaf(k,x,y,z,angle){
 const shape=new k.T.Shape();shape.moveTo(0,-.16);shape.quadraticCurveTo(.13,-.02,0,.16);shape.quadraticCurveTo(-.13,.02,0,-.16);shape.closePath();
 const part=k.mesh(new k.T.ShapeGeometry(shape,3),x,y,z,'#527f49',{rz:angle});
 if(!vineLeafMaterial){vineLeafMaterial=part.material.clone();vineLeafMaterial.side=k.T.DoubleSide}
 part.material=vineLeafMaterial;
}
function buildBurroughs(k){
 const {box,cylinder,rod}=k;
 cylinder(0,.19,0,.52,.43,.38,'#ad7950');cylinder(0,.39,0,.54,.54,.06,'#c19767');
 cylinder(0,.43,0,.48,.48,.035,'#4c4935');
 box(0,.83,.01,.10,.83,.10,'#795a36');
 box(0,1.40,.011,1.54,1.04,.17,'#6c4c2f');
 box(0,1.40,.106,1.45,.95,.026,'#d4c198');
 picture(k,2,0,1.40,.13,1.38,.69);
 // A raised book spine and a curling leafy vine give the illustrated cover depth.
 box(-.76,1.40,.031,.10,1.10,.20,'#254c3c');
 for(const y of [1.01,1.18,1.64,1.82])box(-.76,y,.142,.095,.028,.025,'#bb9c57');
 const vine=[[-.34,.43,.01],[-.60,.78,-.07],[-.92,1.05,-.04],[-.94,1.57,-.01],[-.64,1.97,.06],[-.12,2.08,.03],[.48,1.94,.01],[.79,1.67,.06]];
 for(let i=1;i<vine.length;i++)rod(vine[i-1],vine[i],.024,'#6b7440');
 for(const [i,p] of vine.entries())if(i>0){leaf(k,p[0]-.07,p[1],p[2]+.03,(i%2?1:-1)*.72);leaf(k,p[0]+.08,p[1]-.10,p[2]+.04,(i%2?-1:1)*.84)}
}
function buildWonderful(k){
 const {box,mesh,torus,ellipsoid}=k;
 box(0,.075,0,2.18,.15,.84,'#b6a88d');box(0,.55,0,1.97,.95,.64,'#4b6759');
 box(0,1.045,0,2.11,.085,.75,'#bda374');
 const curve=[[.34,0],[.36,.035],[.30,.07],[.23,.17],[.19,.34],[.14,.46],[.08,.50],[0,.50]];
 mesh(new k.T.LatheGeometry(curve.map(p=>new k.T.Vector2(...p)),20),-.65,1.10,.11,'#c7d1cb',{metalness:.68,roughness:.31});
 torus(-.65,1.68,.11,.087,.026,'#c6c9b8',{metalness:.60});
 ellipsoid(-.65,1.088,.11,.066,.080,.066,'#9c916d',{metalness:.55});
 box(.43,1.45,.005,1.35,.74,.06,'#283c35');picture(k,3,.43,1.45,.045,1.30,.65);
 // A small striped movie slate connects the bell to the Encino studio story.
 box(.43,1.91,.0,1.42,.13,.09,'#e6dfcc',{rz:-.065});
 for(let i=0;i<5;i++)box(-.14+i*.29,1.91,.053,.13,.12,.012,'#283733',{rz:-.30});
}
function buildJaws(k){
 const {cylinder,mesh,box,rod}=k;
 cylinder(-.43,.19,0,.89,.94,.37,'#b7b6a4');cylinder(-.43,.40,0,.92,.92,.075,'#e0d9c4');
 cylinder(-.43,.442,0,.83,.83,.018,'#267691',{roughness:.36});
 const fin=[[-.40,0],[-.27,.15],[-.15,.51],[-.08,1.16],[.08,1.00],[.25,.69],[.39,.32],[.48,0]];
 profile(k,fin,-.43,.453,-.09,.16,'#647779',.018);
 // Surface arcs are thin opaque blue strips, not overlapping transparent water.
 for(const [r,a] of [[.61,.2],[.73,-.4]]){
  const pts=[];for(let i=0;i<=15;i++){const t=a+i*Math.PI/18;pts.push(new k.T.Vector3(-.43+Math.cos(t)*r,.455,Math.sin(t)*r))}
  mesh(new k.T.TubeGeometry(new k.T.CatmullRomCurve3(pts),15,.009,4,false),0,0,0,'#6ba6b7');
 }
 rod([.78,.02,.03],[.78,1.43,.03],.045,'#485b59');box(.78,1.40,.11,1.34,.72,.08,'#83968b');
 picture(k,4,.78,1.40,.16,1.28,.64);
 box(.78,.05,.03,.50,.10,.44,'#a8a697');
}
function buildForty(k){
 const {box,torus,rod,cylinder}=k;
 const wheelX=[-1.10,.27],wheelY=.42,wheelZ=.31;
 for(const x of wheelX){
  torus(x,wheelY,wheelZ,.33,.045,'#343b3b');torus(x,wheelY,wheelZ+.006,.295,.014,'#bbc1b2',{metalness:.48});
  cylinder(x,wheelY,wheelZ,.048,.048,.10,'#b1b8ab',{rx:Math.PI/2,metalness:.48});
  for(let i=0;i<8;i++){const a=i*Math.PI/4;rod([x,wheelY,wheelZ],[x+.286*Math.cos(a),wheelY+.286*Math.sin(a),wheelZ],.006,'#c2c7b8')}
 }
 const A=[-1.10,.42,.31],B=[-.43,.42,.31],C=[-.72,1.03,.31],D=[.10,1.07,.31],E=[.27,.42,.31];
 for(const [a,b] of [[A,B],[A,C],[C,B],[C,D],[D,B],[D,E]])rod(a,b,.028,'#c84735',{roughness:.48});
 rod(C,[-.77,1.17,.31],.025,'#b7bcb0');box(-.77,1.185,.31,.31,.07,.18,'#342f2b');
 rod(D,[.08,1.30,.31],.024,'#b7bcb0');rod([.08,1.30,.31],[.29,1.30,.31],.024,'#b7bcb0');
 box(.29,1.30,.31,.15,.052,.11,'#3c3932');
 torus(-.43,.42,.31,.11,.018,'#a8aa98',{metalness:.45});rod(B,[-.49,.30,.40],.016,'#929b92');box(-.49,.29,.43,.15,.04,.11,'#292f2b');
 rod([-.60,.66,.28],[-.67,.04,.02],.012,'#737e76');
 // A raised screen and stock carton make the small bicycle read as a shop display.
 box(.58,.48,-.08,.86,.94,.66,'#baa46f');box(.58,.49,.258,.034,.90,.012,'#8c754e');
 box(.58,1.08,-.08,.20,.29,.20,'#3e4745');
 box(.58,1.65,.015,1.74,.94,.19,'#263951');picture(k,5,.58,1.65,.12,1.66,.83);
 box(.58,1.15,.03,.66,.06,.32,'#3e4745');
}
function buildEncinoMan(k){
 const {box,ellipsoid,cylinder,rod}=k;
 box(0,.13,0,1.79,.26,.98,'#738f8a');box(0,.48,.0,1.67,.51,.82,'#284c5b');
 picture(k,6,0,.49,.424,1.58,.79);
 // Opaque faceted ice is light on mobile and avoids sorting/flash artifacts.
 profile(k,[[-.58,0],[.58,0],[.65,.40],[.53,1.58],[.29,1.86],[-.37,1.80],[-.64,1.53]],0,.89,-.33,.69,'#72b9cd',.045);
 for(const [x,y,w,h,rz] of [[-.48,1.58,.035,.88,-.10],[.43,1.95,.025,.70,.12],[-.13,2.61,.58,.025,-.14]])
  box(x,y,.410,w,h,.009,'#b5e3e6',{rz});
 // A dark, stylized figure in the front of the ice, with a shaggy head and hide.
 ellipsoid(0,2.30,.395,.17,.20,.032,'#314e59');
 for(const [x,y] of [[-.13,2.34],[-.09,2.46],[.02,2.49],[.14,2.35]])ellipsoid(x,y,.399,.065,.074,.025,'#304a51');
 profile(k,[[-.13,.03],[-.26,-.08],[-.19,-.42],[.16,-.42],[.24,-.09],[.10,.03]],0,2.11,.406,.013,'#385d66');
 rod([-.20,2.04,.425],[-.33,1.76,.425],.045,'#345765');rod([.20,2.04,.425],[.31,1.78,.425],.045,'#345765');
 profile(k,[[-.18,0],[.17,0],[.20,-.26],[.055,-.20],[-.04,-.27],[-.22,-.22]],0,1.76,.430,.014,'#4b686a');
 for(const s of [-1,1]){rod([s*.10,1.52,.425],[s*.14,1.21,.425],.051,'#355a67');ellipsoid(s*.16,1.18,.430,.10,.05,.039,'#2c5362')}
 // Four little wheels and a red deck leave a second unmistakable 1990s cue.
 box(.98,.23,.36,.32,.055,.86,'#c65942',{ry:-.28});
 for(const x of [.81,1.12])for(const z of [.08,.63])cylinder(x,.14,z,.07,.07,.07,'#e7c58b',{rz:Math.PI/2});
}
function buildPta(k){
 const {box,cylinder}=k;
 box(0,.06,0,2.71,.12,.74,'#b2ac97');
 for(const x of [-.92,.92])cylinder(x,.97,-.03,.046,.056,1.94,'#4b5a55',{metalness:.30});
 box(0,1.62,.005,2.66,1.39,.17,'#283934');
 box(0,1.62,.095,2.56,1.29,.016,'#b9a772');picture(k,7,0,1.62,.105,2.50,1.25);
 box(0,2.40,.012,2.76,.20,.20,'#e2dfcd',{rz:-.045});
 for(let i=0;i<9;i++)box(-1.20+i*.30,2.40,.121,.14,.19,.015,'#283b37',{rz:-.30});
 cylinder(-1.19,2.29,.15,.054,.054,.04,'#a79e78',{rx:Math.PI/2,metalness:.52});
}
export function buildHeritageDisplay(id,k){
 switch(id){
  case 'moses-sherman':return buildSherman(k);
  case 'fitzgerald':return buildFitzgerald(k);
  case 'burroughs':return buildBurroughs(k);
  case 'wonderful-life':return buildWonderful(k);
  case 'jaws':return buildJaws(k);
  case 'forty-year-old-virgin':return buildForty(k);
  case 'encino-man':return buildEncinoMan(k);
  case 'pta-valley-films':return buildPta(k);
 }
}
