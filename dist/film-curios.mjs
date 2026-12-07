import * as T from './vendor/three.module.min.js';
import {gridMetres} from './district-plan.mjs';
import {mallFloorRise} from './north-garage-stairs.mjs';
import {blocks,shopFace,foodCourtFace} from './plan.mjs';

const ritzYaw=-Math.atan2(13,9);
function offset(p,x,z,yaw=0){
 const c=Math.cos(yaw),s=Math.sin(yaw);
 return [p[0]+(x*c+z*s)/gridMetres,p[1]+(z*c-x*s)/gridMetres];
}
const ritz=offset([133.5,147.5],-.83,-2.55,ritzYaw);
const foodBlock=blocks[2][5],swensenFace=shopFace(foodBlock,foodBlock.ids.indexOf(353));
const swensenStart=swensenFace.point(0),swensenEnd=swensenFace.point(1);
const swensenYaw=-Math.atan2(swensenEnd[1]-swensenStart[1],swensenEnd[0]-swensenStart[0]);
const swensons=swensenFace.point(.5+.95/swensenFace.w,-2.66);
const renovatedSwensenFace=foodCourtFace(353,'photo');
const renovatedSwensenStart=renovatedSwensenFace.point(0),renovatedSwensenEnd=renovatedSwensenFace.point(1);
const renovatedSwensenYaw=-Math.atan2(renovatedSwensenEnd[1]-renovatedSwensenStart[1],renovatedSwensenEnd[0]-renovatedSwensenStart[0]);
// Keep this full-size freezer within the new bay and its visitor in the entry lane.
const renovatedSwensons=renovatedSwensenFace.point(.5+.55/renovatedSwensenFace.w,-2.66);
const windowCenter=[65.4,426.10],ventCenter=[56.03,427.92];
export const curioStops=[
 {id:'phantom-window',name:'The broken mannequin',where:'Robinson’s window',film:'Phantom of the Mall: Eric’s Revenge',level:0,p:[64.05,430.65],target:windowCenter,pitch:-.105,fov:44},
 {id:'phantom-grille',name:'Behind the service grille',where:'Robinson’s service grille',film:'Phantom of the Mall: Eric’s Revenge',level:0,p:[60.24,429.67],target:ventCenter,pitch:-.108,fov:37},
 {id:'innerspace-pod',name:'The magnified pod',where:'Ritz Camera',film:'Innerspace',level:0,p:offset(ritz,.03,1.16,ritzYaw),target:ritz,pitch:-.19,fov:36},
 {id:'protective-ice',name:'The protective ice',where:'Swensen’s Ice Cream',film:'Mother',level:2,p:offset(swensons,-.17,1.09,swensenYaw),target:swensons,pitch:-.46,fov:38,
  eraOverrides:{photo:{p:offset(renovatedSwensons,-.17,1.09,renovatedSwensenYaw),target:renovatedSwensons}}}
];
export const curioSolids=[
 {p:windowCenter,y:0,w:1.66,d:.60,yaw:0},
 {p:ritz,y:0,w:1.46,d:.72,yaw:ritzYaw},
 {p:swensons,y:2*mallFloorRise,w:1.56,d:.78,yaw:swensenYaw,finish:'brick'},
 {p:renovatedSwensons,y:2*mallFloorRise,w:1.56,d:.78,yaw:renovatedSwensenYaw,finish:'photo'}
];

function text(ctx,words,x,y,font,color,align='left'){
 ctx.fillStyle=color;ctx.font=font;ctx.textAlign=align;ctx.fillText(words,x,y);
}
function ellipse(ctx,x,y,rx,ry,color){
 ctx.beginPath();ctx.ellipse(x,y,rx,ry,0,0,2*Math.PI);ctx.fillStyle=color;ctx.fill();
}
function line(ctx,points,color,width){
 ctx.beginPath();points.forEach(([x,y],i)=>i?ctx.lineTo(x,y):ctx.moveTo(x,y));
 ctx.strokeStyle=color;ctx.lineWidth=width;ctx.lineJoin='round';ctx.stroke();
}

// Both objects are cast from the same face. The complementary fracture follows
// a jagged mould line. Radial rows around the socket leave a genuine eye opening.
function maskHalf(side){
 const cut=[[-.010,.210],[.008,.163],[-.013,.112],[.005,.071],[-.014,.034],[.004,-.004],
  [-.016,-.039],[.009,-.071],[-.007,-.103],[.003,-.125],[.002,-.149]];
 const rim=[[-.030,-.151],[-.066,-.139],[-.102,-.108],[-.128,-.070],[-.143,-.029],
  [-.151,.020],[-.148,.081],[-.140,.135],[-.119,.177],[-.077,.204],[-.036,.213]];
 const outer=side===-1?[...cut,...rim]:[...cut,...rim.map(([x,y])=>[-x,y])];
 const eye=[side*.064,.051],points=[],indices=[],n=outer.length;
 const profile=(x,y)=>{
  const dome=Math.sqrt(Math.max(.012,1-(x/.163)**2-((y-.030)/.220)**2));
  const nose=.071*Math.exp(-((x/.026)**2+((y-.009)/.067)**2));
  const brow=.018*Math.exp(-(((Math.abs(x)-.061)/.056)**2+((y-.078)/.016)**2));
  const lip=.015*Math.exp(-((x/.055)**2+((y+.078)/.010)**2));
  const cheek=.015*Math.exp(-(((Math.abs(x)-.095)/.048)**2+((y+.005)/.045)**2));
  return .093*dome+nose+brow+lip+cheek;
 };
 const rings=7;
 for(let row=0;row<=rings;row++)for(const [ox,oy] of outer){
  const dx=ox-eye[0],dy=oy-eye[1],scale=1/Math.sqrt((dx/.040)**2+(dy/.019)**2);
  const t=row/rings,s=scale+(1-scale)*t;
  const x=eye[0]+dx*s,y=eye[1]+dy*s;
  points.push(x,y,profile(x,y));
 }
 function face(a,b,c){if(side===1)indices.push(a,c,b);else indices.push(a,b,c)}
 for(let row=1;row<=rings;row++)for(let i=0;i<n;i++){
  const j=(i+1)%n,a=(row-1)*n+i,b=row*n+i,c=row*n+j,d=(row-1)*n+j;
  face(a,c,b);face(a,d,c);
 }
 // Give the cut edge and the eyelid a visible cast thickness.
 for(const row of [0,rings]){
  const start=points.length/3;
  for(let i=0;i<n;i++){
   const [x,y,z]=points.slice((row*n+i)*3,(row*n+i)*3+3);points.push(x,y,z-.008);
  }
  for(let i=0;i<n;i++){
   const j=(i+1)%n,a=row*n+i,b=row*n+j,c=start+j,d=start+i;
   if(row===0){face(a,c,b);face(a,d,c)}else{face(a,b,c);face(a,c,d)}
  }
 }
 const geometry=new T.BufferGeometry();
 geometry.setAttribute('position',new T.Float32BufferAttribute(points,3));
 geometry.setIndex(indices);geometry.computeVertexNormals();return geometry;
}
function phantom(kit,m){
 const panel=kit.prop(windowCenter,0,0);
 panel.box(0,1.18,-.11,1.65,2.36,.30,m.walnut);
 panel.box(0,1.49,.040,1.55,1.57,.065,m.petrol);
 panel.box(0,1.02,.09,1.65,.11,.41,m.brass);
 panel.box(0,1.08,.10,1.59,.060,.40,m.cream);
 panel.box(0,2.29,.11,1.64,.046,.40,m.brass);
 for(const x of [-.80,.80])panel.box(x,1.67,.255,.025,1.20,.028,m.brass);
 // Spare hats set the scale of the life-size millinery form.
 for(const [x,h] of [[-.49,.25],[.48,.18]]){
  panel.cyl(x,1.124,.15,.081,.096,.04,m.brass);
  panel.rod([x,1.14,.15],[x,1.14+h,.15],.012,m.brass);
  panel.ball(x,1.14+h,.15,.163,.024,.12,m.mauve);
  panel.ball(x,1.19+h,.15,.104,.064,.094,m.mauve);
 }
 panel.cyl(0,1.154,.091,.105,.142,.070,m.black);
 panel.rod([0,1.17,.095],[0,1.34,.095],.018,m.brass);
 panel.ball(0,1.286,.069,.196,.077,.094,m.petrol);
 panel.cyl(0,1.36,.077,.056,.081,.128,m.porcelain);
 // Amber interior and exposed mounting pin show where the ivory shell broke away.
 panel.ball(.014,1.548,.089,.119,.158,.031,m.umber);
 panel.rod([.043,1.526,.119],[.080,1.581,.124],.008,m.brass);
 panel.ball(.081,1.584,.122,.014,.014,.006,m.black);
 panel.ball(-.134,1.538,.058,.023,.036,.018,m.porcelain);
 const remnant=maskHalf(-1);
 panel.mesh(remnant,m.porcelain,0,1.53,.120,.05);remnant.dispose();
 panel.ball(-.063,1.580,.138,.032,.015,.022,m.umber);
 const shop=kit.print('Robinson’s millinery foil',384,64,(g)=>{
  g.fillStyle='#244544';g.fillRect(0,0,384,64);
  text(g,'Robinson’s',13,40,'italic bold 36px Georgia','#f7e0ae');
  text(g,'M I L L I N E R Y',227,37,'15px Arial','#f5ddb4');
 });
 panel.art(0,.89,.047,1.23,.205,shop);
 const vent=kit.prop(ventCenter,0,Math.PI/2);
 vent.box(0,1.55,0,.86,1.02,.22,m.black);
 vent.box(0,1.55,.10,.72,.82,.035,m.shadow);
 const removed=maskHalf(1);
 vent.mesh(removed,m.porcelain,-.04,1.52,.132,-.12);removed.dispose();
 vent.ball(.024,1.57,.17,.022,.014,.019,m.glassEye);
 for(const x of [-.419,.419])vent.box(x,1.55,.303,.046,1.05,.038,m.vent);
 for(const y of [1.04,2.06])vent.box(0,y,.303,.884,.055,.038,m.vent);
 // One bent louvre leaves a gap at eye level.
 for(let i=0;i<10;i++){
  const y=1.125+i*.093;
  if(i===5||i===6){vent.rod([-.39,y,.291],[-.16,y+.018,.317],.012,m.vent);continue}
  vent.box(0,y,.283,.79,.021,.061,m.vent);
 }
 for(const x of [-.395,.395])for(const y of [1.055,2.04])vent.ball(x,y,.33,.010,.010,.004,m.brass);
}

function opticalInsert(kit){
 return kit.print('Kraken II loupe image',320,320,(g)=>{
  g.save();g.beginPath();g.arc(160,160,155,0,2*Math.PI);g.clip();
  const field=g.createRadialGradient(140,125,10,160,160,165);
  field.addColorStop(0,'#435961');field.addColorStop(.76,'#202e38');field.addColorStop(1,'#09171e');
  g.fillStyle=field;g.fillRect(0,0,320,320);
  // The engraved reticle belongs to the lens. The enlarged specimen is seen behind it.
  const hull=g.createLinearGradient(0,107,0,216);
  hull.addColorStop(0,'#e6d9b4');hull.addColorStop(.26,'#a6b5b4');
  hull.addColorStop(.53,'#646969');hull.addColorStop(.72,'#404d54');hull.addColorStop(1,'#bac6be');
  ellipse(g,171,168,82,46,hull);
  for(const x of [177,198,222]){
   g.beginPath();g.ellipse(x,165,13,41,0,-1.36,1.35);g.lineWidth=3;g.strokeStyle='#3c4d52';g.stroke();
  }
  for(const [y,d] of [[110,-1],[215,1]]){
   line(g,[[136,160],[153,y],[216,y+8*d]],'#c5b892',7);
   line(g,[[136,160],[153,y],[216,y+8*d]],'#635747',2);
   ellipse(g,185,y+3*d,32,9,hull);
  }
  g.fillStyle='#853b34';g.fillRect(155,140,39,11);g.fillStyle='#bac1ad';g.fillRect(158,143,23,2);
  ellipse(g,107,164,39,48,'#222b30');ellipse(g,106,162,34,42,'#adae99');
  ellipse(g,104,162,29,36,'#34404a');ellipse(g,102,158,18,20,'#132d39');
  ellipse(g,97,153,10,9,'#699399');ellipse(g,94,150,4,2,'#d9e4ce');
  for(const [x,y] of [[92,131],[121,142],[125,172],[98,188]]){
   ellipse(g,x,y,6,7,'#303a40');ellipse(g,x-1,y-1,4,5,'#fff0bd');
  }
  for(const [a,b,c] of [[[119,183],[95,204],[78,202]],[[133,144],[123,111],[101,103]]]){
   line(g,[a,b,c],'#8b928e',5);ellipse(g,...b,4,4,'#cfbe9e');
   line(g,[[c[0]+1,c[1]],[c[0]-6,c[1]-4]],'#d8d0ba',2);
   line(g,[[c[0]+1,c[1]],[c[0]-5,c[1]+3]],'#d8d0ba',2);
  }
  for(let i=0;i<48;i++){
   const a=i*Math.PI/24,r=i%4?148:142;
   line(g,[[160+r*Math.cos(a),160+r*Math.sin(a)],[160+151*Math.cos(a),160+151*Math.sin(a)]],'#bbc8ba',i%4?1:2);
  }
  text(g,'8 ×',160,278,'17px monospace','#d0dcc6','center');
  g.restore();
 });
}
function podDisplay(kit,m){
 const p=kit.prop(ritz,0,ritzYaw);
 p.box(0,.47,-.025,1.44,.91,.63,m.petrol);
 p.box(0,.963,0,1.48,.08,.70,m.brass);
 p.box(0,1.011,0,1.47,.024,.69,m.cream);
 p.box(0,1.39,-.343,1.46,.80,.05,m.black);
 const board=kit.print('Ritz optical bench',512,160,(g)=>{
  g.fillStyle='#2a4443';g.fillRect(0,0,512,160);
  g.fillStyle='#c8a470';g.fillRect(16,16,480,2);g.fillRect(16,140,480,2);
  text(g,'RITZ',24,61,'italic bold 41px Georgia','#f1dfba');
  text(g,'O P T I C A L   D E P A R T M E N T',132,55,'14px Arial','#f0dbb5');
  text(g,'Precision magnifiers',24,117,'italic 34px Georgia','#e7e8d9');
 });
 p.art(0,1.637,-.314,1.36,.39,board);
 p.box(0,1.05,.03,.53,.048,.40,m.black);
 p.box(0,1.082,.025,.48,.016,.35,m.umber);
 p.cyl(.245,1.076,.06,.067,.073,.07,m.brass);
 p.rod([.244,1.09,.06],[.244,1.312,.06],.017,m.brass);
 p.rod([.244,1.312,.06],[.167,1.415,.13],.016,m.brass);
 p.ball(.244,1.312,.06,.027,.027,.027,m.black);
 const ring=new T.TorusGeometry(.173,.014,8,44);
 p.mesh(ring,m.brass,0,1.435,.135);ring.dispose();
 p.art(0,1.435,.138,.347,.347,opticalInsert(kit));
 // The pin supports a separate miniature behind the lens, visible from the side.
 p.rod([.015,1.087,-.074],[.015,1.387,-.074],.004,m.brass);
 p.ball(.009,1.405,-.074,.056,.025,.023,m.silver);
 p.ball(-.037,1.406,-.066,.022,.024,.019,m.black);
 p.ball(-.037,1.408,-.050,.014,.015,.008,m.glassEye);
 for(const y of [1.379,1.429]){
  p.rod([.026,1.405,-.075],[.021,y,-.066],.003,m.brass);
  p.ball(.022,y,-.074,.022,.006,.007,m.silver);
 }
 p.box(.023,1.414,-.049,.026,.006,.004,m.rust);
 p.rod([-.029,1.401,-.068],[-.051,1.387,-.055],.003,m.silver);
 p.rod([-.051,1.387,-.055],[-.061,1.391,-.047],.002,m.brass);
 const id=kit.print('Pod specimen card',256,80,(g)=>{
  g.fillStyle='#e9dfc7';g.fillRect(0,0,256,80);
  text(g,'KRAKEN II',12,41,'bold 35px monospace','#334143');
  text(g,'T. PENDLETON   /   SPECIMEN',14,65,'13px monospace','#414c4c');
 });
 p.art(0,1.036,.353,.36,.112,id);
}

function iceCream(kit,m,anchor=swensons,yaw=swensenYaw){
 const base=2*mallFloorRise,p=kit.prop(anchor,base,yaw);
 p.box(0,.51,-.02,1.54,1.01,.72,m.mint);
 for(const x of [-.66,.66])p.box(x,.55,.345,.019,.77,.013,m.silver);
 p.box(0,.13,.35,1.48,.056,.025,m.silver);
 p.box(0,.97,0,1.58,.09,.78,m.silver);
 p.box(0,1.026,0,1.57,.033,.77,m.cream);
 p.box(0,1.25,-.345,1.49,.43,.054,m.mint);
 const parlor=kit.print('Swensen’s counter enamel',480,112,(g)=>{
  g.fillStyle='#e9dfc8';g.fillRect(0,0,480,112);
  g.fillStyle='#367b72';g.fillRect(6,6,468,100);
  text(g,'Swensen’s',231,70,'italic bold 61px Georgia','#fff1dc','center');
  text(g,'I C E   C R E A M',243,95,'14px Arial','#f1d9b8','center');
 });
 p.art(0,1.271,-.315,1.28,.30,parlor);
 // The carton has been opened and its printed lid set beside it.
 const cx=.012,cy=1.155,cz=.15,w=.343,h=.193,d=.218;
 p.box(cx,cy,cz,w,h,d,m.cream);
 const band=kit.print('Store brand ice cream',320,176,(g)=>{
  g.fillStyle='#f5e5c4';g.fillRect(0,0,320,176);
  for(const [i,col] of ['#9c5842','#f2cf9d','#cb8791'].entries()){
   g.fillStyle=col;g.fillRect(i*107,0,107,20);g.fillRect(i*107,155,107,21);
  }
  text(g,'F A M I L Y   P A C K',160,42,'14px Arial','#6e513e','center');
  text(g,'Neapolitan',160,95,'italic bold 47px Georgia','#773f3a','center');
  text(g,'ICE CREAM',160,125,'bold 20px Georgia','#705146','center');
  text(g,'½ GALLON',281,148,'11px monospace','#694f45','right');
 });
 p.art(cx,cy,cz+d/2+.002,w,h,band);
 p.box(-.289,1.060,.100,.19,.021,.223,m.cream,-.19);
 const insideLid=kit.print('Folded carton lid',144,168,(g)=>{
  g.fillStyle='#e5cfac';g.fillRect(0,0,144,168);
  g.strokeStyle='#bea786';g.strokeRect(6,6,132,156);
  text(g,'KEEP FROZEN',72,48,'bold 14px Arial','#685c4f','center');
  text(g,'“Protective ice”',70,97,'italic bold 18px Georgia','#815554','center');
  for(const [x,y,s] of [[21,125,6],[27,129,3],[115,34,5]])ellipse(g,x,y,s,2,'#cf9f94');
 });
 const lid=new T.PlaneGeometry(.184,.216);lid.rotateX(-Math.PI/2);
 p.mesh(lid,insideLid,-.289,1.072,.100,-.19);lid.dispose();
 const scoops=[m.cocoa,m.vanilla,m.berry];
 for(let i=0;i<3;i++){
  const x=cx+(i-1)*w*.305;
  p.box(x,1.261,cz,w*.315,.044,d*.89,scoops[i]);
  for(let j=0;j<3;j++)p.ball(x+.007*(j-1),1.277,cz+(j-1)*.048,.050,.014,.044,scoops[i]);
 }
 // A translucent slab exposes the three bands under the rough, chipped front edge.
 const frost=kit.mat('sundae freezer ice',0xbedde3,{transparent:true,opacity:.53,roughness:.37,depthWrite:false});
 const edge=[[-.157,-.087],[-.072,-.094],[.048,-.088],[.131,-.097],[.158,-.079],[.154,.023],
  [.14,.034],[.151,.061],[.131,.087],[.061,.083],[.052,.073],[.023,.093],[-.068,.079],[-.112,.083],[-.155,.061],[-.150,.015]];
 const vertices=[],indices=[],n=edge.length;
 for(let ring=0;ring<3;ring++)for(let i=0;i<n;i++){
  const [x,z]=edge[i],k=[.98,1,.58][ring];
  vertices.push(x*k,(ring===0?-.020:ring===1?.010:.019)+.005*Math.sin(i*1.72+ring*.45),z*k);
 }
 for(let r=0;r<2;r++)for(let i=0;i<n;i++){
  const a=r*n+i,b=r*n+(i+1)%n;indices.push(a,a+n,b,b,a+n,b+n);
 }
 vertices.push(0,.022,0);
 for(let i=0;i<n;i++)indices.push(i+2*n,3*n,(i+1)%n+2*n);
 const crust=new T.BufferGeometry();crust.setAttribute('position',new T.Float32BufferAttribute(vertices,3));
 crust.setIndex(indices);crust.computeVertexNormals();p.mesh(crust,frost,cx,1.295,cz);crust.dispose();
 const shard=new T.OctahedronGeometry(1);
 let seed=1996;
 const next=()=>((seed=(Math.imul(seed,1664525)+1013904223)>>>0)/4294967296);
 for(let i=0;i<30;i++){
  const x=cx+(next()-.5)*w*.92,z=cz+(next()-.5)*d*.82;
  const size=.003+next()*.008;
  p.mesh(shard,m.frost,x,1.318+next()*.002,z,next()*3,new T.Vector3(size,.0025,size*(.5+next())));
 }
 shard.dispose();
 const scoopX=.315;
 p.ball(scoopX,1.068,.166,.040,.022,.052,m.silver);
 p.rod([scoopX,1.069,.137],[scoopX+.123,1.073,.008],.010,m.silver);
 p.rod([scoopX+.070,1.072,.070],[scoopX+.154,1.076,-.019],.017,m.mauve);
}

export function buildFilmCurios(kit){
 const m={
  cream:kit.mat('curio parchment',0xebdec3),black:kit.mat('curio black enamel',0x292d2b),
  walnut:kit.mat('curio walnut',0x80503d),umber:kit.mat('curio leather',0x44312f),
  brass:kit.mat('curio brushed brass',0xc4a375,{roughness:.42,metalness:.37}),
  silver:kit.mat('curio brushed steel',0xafbbbc,{roughness:.34,metalness:.42}),
  porcelain:kit.mat('cast mannequin ivory',0xebe0cb,{roughness:.48,side:T.DoubleSide}),
  mauve:kit.mat('plum felt',0x73515f),petrol:kit.mat('curio green velvet',0x264642),
  vent:kit.mat('service vent oxide',0x686b61,{roughness:.61,metalness:.22}),shadow:kit.mat('service vent shadow',0x151a1b),
  glassEye:kit.mat('curio blue glass',0x6ca5ae,{roughness:.23}),rust:kit.mat('pod livery',0xa64036),
  mint:kit.mat('ice cream parlor enamel',0x91bcaf),berry:kit.mat('strawberry',0xe69daa),
  cocoa:kit.mat('chocolate',0x946751),vanilla:kit.mat('vanilla',0xffe4b3),frost:kit.mat('freezer crystals',0xdcebf0)
 };
 phantom(kit,m);podDisplay(kit,m);
 kit.mode('brick',()=>iceCream(kit,m));
 kit.mode('photo',()=>iceCream(kit,m,renovatedSwensons,renovatedSwensenYaw));
}
