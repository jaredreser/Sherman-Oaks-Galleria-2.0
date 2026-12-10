// Three small retrospective displays. Dimensions are metres; local +Z faces
// the visitor. The surrounding college and airport plans own their grounds.
import {valleyCollegeAthleticsPoint} from './valley-college-plan.mjs';
import {airportPoint} from './van-nuys-airport-plan.mjs';
import {createTributeKit} from './tribute-kit.mjs';

const M=.31,developed=()=>['brick','photo','modern'];
const front=(p,yaw,d)=>[p[0]+Math.sin(yaw)*d/M,p[1]+Math.cos(yaw)*d/M];
const gretzky=valleyCollegeAthleticsPoint(2070,-1391),ride=[1024,-1128],pilots=airportPoint(759,-1089);
export const pioneerDisplays=[
 {id:'wayne-gretzky',p:gretzky,y:0,yaw:-Math.PI/2,aim:[0,1.71,.105],eras:developed(),
  readerPoint:front(gretzky,-Math.PI/2,3.2),
  walkRoute:[[1390,-1775],[1390,-1840],front(gretzky,-Math.PI/2,3.2)],
  clue:'A black-and-silver 99 jersey and hockey stick wait beside the west walk at the Monarch Athletic Center.'},
 {id:'sally-ride',p:ride,y:0,yaw:Math.PI/2,aim:[-.042,1.855,.146],eras:developed(),
  readerPoint:front(ride,Math.PI/2,3.2),
  walkRoute:[[1040,-1140],[1040,-1128],front(ride,Math.PI/2,3.2)],
  clue:'Find a small space shuttle on an orbit-shaped base beside the LAVC science colonnade, west of the main quad.'},
 {id:'aviation-pioneers',p:pilots,y:0,yaw:0,aim:[0,1.76,.973],eras:developed(),
  readerPoint:front(pilots,0,3.2),
  walkRoute:[airportPoint(750,-1030),airportPoint(755,-1060),front(pilots,0,3.2)],
  clue:'A miniature biplane and three wing-shaped nameplates stand just south of the Van Nuys Airport terminal.'}
];

// Four opaque cells serve three displays, including one row of pilot names.
// One 1024 x 512 atlas uses 2 MiB of base RGBA, rather than per-label canvases.
export const pioneerArtworkSize=Object.freeze({width:1024,height:512,cellWidth:512,cellHeight:256,cells:4});
let artwork;
const planes=new Map();
function text(g,s,x,y,size,color='#f5efda',weight='bold',family='Arial'){
 g.fillStyle=color;g.textAlign='center';g.textBaseline='middle';g.font=weight+' '+size+'px '+family;g.fillText(s,x,y,480);
}
function line(g,color,width,points){
 g.strokeStyle=color;g.lineWidth=width;g.lineCap='round';g.lineJoin='round';g.beginPath();
 g.moveTo(...points[0]);for(const p of points.slice(1))g.lineTo(...p);g.stroke();
}
function frame(g,bg,border){
 g.fillStyle=bg;g.fillRect(0,0,512,256);g.strokeStyle=border;g.lineWidth=4;g.strokeRect(7,7,498,242);
}
function paintGretzky(g){
 frame(g,'#171d25','#c9cdd0');
 text(g,'WAYNE GRETZKY',256,36,33,'#e1e3df');
 g.font='bold 177px Arial';g.lineWidth=4;g.strokeStyle='#a5acb2';g.strokeText('99',256,148,380);
 text(g,'99',256,148,174,'#faf7e9');
 text(g,'LOS ANGELES · HOCKEY',256,232,23,'#cdd2d2');
}
function paintRide(g){
 frame(g,'#163e62','#a5c4cc');
 for(const [x,y,r] of [[35,36,3],[470,29,3],[59,200,2],[443,208,3],[105,78,2],[400,93,2],[386,172,2]]){
  g.fillStyle='#f1e5b5';g.beginPath();g.arc(x,y,r,0,Math.PI*2);g.fill();
 }
 text(g,'SALLY RIDE',256,53,57,'#fff0c3');
 g.strokeStyle='#69b6c5';g.lineWidth=3;g.beginPath();g.ellipse(256,143,189,63,-.11,0,Math.PI*2);g.stroke();
 text(g,'1983',256,143,84,'#f6f0dc');
 text(g,'ENCINO TO ORBIT',256,226,29,'#bfe2e0');
}
function paintPilots(g){
 frame(g,'#eadcc0','#6a705e');
 g.fillStyle='#294f59';g.fillRect(12,12,488,81);
 text(g,'VAN NUYS',256,51,52,'#f4e9c9');
 text(g,'AVIATION PIONEERS',256,120,35,'#2b4950');
 // Original silhouette of a small propeller aircraft, rather than a claim
 // that this particular miniature was flown by any of the three pilots.
 g.fillStyle='#b38e42';g.beginPath();g.moveTo(51,182);g.lineTo(224,165);g.lineTo(244,143);
 g.lineTo(268,143);g.lineTo(288,165);g.lineTo(461,182);g.lineTo(458,195);g.lineTo(284,190);
 g.lineTo(274,216);g.lineTo(315,223);g.lineTo(313,232);g.lineTo(199,232);g.lineTo(197,223);
 g.lineTo(238,216);g.lineTo(228,190);g.lineTo(54,195);g.closePath();g.fill();
 line(g,'#3c5a5b',3,[[220,147],[292,147]]);
}
function paintNames(g){
 g.fillStyle='#e9debf';g.fillRect(0,0,512,256);
 for(const [i,name] of ['ELINOR SMITH','BOBBI TROUT','PANCHO BARNES'].entries()){
  const y=i*85;g.fillStyle=i===1?'#3c5960':'#31505b';g.fillRect(5,y+5,502,74);
  g.strokeStyle='#c9b373';g.lineWidth=3;g.strokeRect(9,y+9,494,66);
  text(g,name,256,y+42,36,'#f2e7c8');
 }
}
function atlas(k){
 if(artwork)return artwork;
 const canvas=document.createElement('canvas');canvas.width=1024;canvas.height=512;
 const g=canvas.getContext('2d');
 for(const [i,paint] of [paintGretzky,paintRide,paintPilots,paintNames].entries()){
  g.save();g.translate(i%2*512,Math.floor(i/2)*256);g.beginPath();g.rect(0,0,512,256);g.clip();paint(g);g.restore();
 }
 const map=new k.T.CanvasTexture(canvas);map.colorSpace=k.T.SRGBColorSpace;map.anisotropy=4;
 map.name='Valley pioneers · shared four-cell atlas';
 artwork=new k.T.MeshBasicMaterial({map,toneMapped:false,side:k.T.DoubleSide});
 artwork.name='Valley pioneers illustrations';return artwork;
}
function picture(k,slot,x,y,z,w,h,inscription,region=[0,0,512,256]){
 const key=[slot,w,h,...region].join('|');
 if(!planes.has(key)){
  const geometry=new k.T.PlaneGeometry(w,h),uv=geometry.attributes.uv,[left,top,width,height]=region,pad=.75;
  const column=slot%2,row=Math.floor(slot/2);
  for(let i=0;i<uv.count;i++)uv.setXY(i,
   (column*512+left+pad+uv.getX(i)*(width-2*pad))/1024,
   1-(row*256+top+pad+(1-uv.getY(i))*(height-2*pad))/512);
  planes.set(key,geometry);
 }
 const mesh=new k.T.Mesh(planes.get(key),atlas(k));mesh.position.set(x,y,z);k.root.add(mesh);
 mesh.name=inscription;mesh.userData.inscription=inscription;return mesh;
}
function profile(k,points,x,y,z,depth,color,opts={}){
 const shape=new k.T.Shape();shape.moveTo(...points[0]);for(const p of points.slice(1))shape.lineTo(...p);shape.closePath();
 return k.mesh(new k.T.ExtrudeGeometry(shape,{depth,bevelEnabled:false,steps:1}),x,y,z,color,opts);
}
function buildGretzky(k){
 const {box,cylinder,rod}=k;
 box(0,.06,.02,2.48,.12,.83,'#a8acaa');
 for(const x of [-.84,.84])cylinder(x,1.31,-.23,.032,.044,2.62,'#8e999c',{metalness:.45});
 rod([-.89,2.62,-.23],[.89,2.62,-.23],.035,'#b2b9b8',{metalness:.50});
 // A hanging black-and-silver jersey has real sleeve and shoulder depth.
 const outline=[[-.55,1.00],[-1.01,.71],[-.79,.30],[-.53,.44],[-.53,-.67],
  [.53,-.67],[.53,.44],[.79,.30],[1.01,.71],[.55,1.00],[.25,.91],[.18,.78],[-.18,.78],[-.25,.91]];
 profile(k,outline,0,1.52,-.065,.15,'#1c232c');
 rod([-.48,2.45,-.12],[0,2.58,-.12],.018,'#b6bcba');rod([0,2.58,-.12],[.48,2.45,-.12],.018,'#b6bcba');
 for(const s of [-1,1]){
  box(s*.86,2.02,.021,.31,.075,.17,'#d9dedc',{rz:s*.49});
  box(s*.83,1.95,.023,.30,.044,.175,'#87939a',{rz:s*.49});
 }
 box(0,.98,.020,1.065,.08,.17,'#d4d9d7');box(0,.89,.020,1.065,.055,.17,'#8f9aa0');
 picture(k,0,0,1.71,.105,1.035,.5175,'Wayne Gretzky · 99 · Los Angeles hockey');
 // The stick and puck sit beside the jersey instead of sharing its silhouette.
 rod([1.08,.20,.35],[1.30,2.43,.15],.025,'#b9b6a6');
 rod([1.29,2.31,.16],[1.30,2.48,.15],.032,'#242d35');
 box(.82,.18,.35,.58,.13,.09,'#3c4650',{rz:.03});
 for(let i=0;i<4;i++)box(.62+i*.09,.184,.405,.032,.13,.008,'#989f9e');
 cylinder(-.67,.163,.32,.13,.13,.058,'#242c34');
}
function buildRide(k){
 const {box,cylinder,torus,rod}=k;
 cylinder(0,.10,0,.73,.81,.20,'#607c89');cylinder(0,.22,0,.73,.73,.06,'#bac8c4',{metalness:.30});
 torus(0,.96,-.08,.64,.028,'#b7a969',{rz:.36,rx:.12,metalness:.45});
 rod([0,.22,-.06],[-.17,1.47,-.06],.038,'#7a9298',{metalness:.40});
 // A compact orbiter with delta wings, black nose/windows, fin and engines.
 const shuttle=new k.T.Group();shuttle.position.set(-.07,1.76,-.02);shuttle.rotation.set(-.12,0,-.36);
 shuttle.scale.setScalar(.80);k.root.add(shuttle);shuttle.name='Sally Ride commemorative space shuttle';
 const s=createTributeKit(shuttle);
 const wings=[[-.78,-.63],[-.25,.27],[-.16,.38],[.16,.38],[.25,.27],[.78,-.63],[.28,-.48],[-.28,-.48]];
 profile(s,wings,0,0,-.005,.055,'#d8dfdc');
 for(const side of [-1,1])s.rod([side*.75,-.59,.051],[side*.25,.27,.051],.015,'#313e48');
 s.cylinder(0,.00,.075,.135,.17,1.40,'#ecede2');
 s.ellipsoid(0,.77,.075,.136,.255,.136,'#293943');
 s.box(0,.53,.203,.19,.085,.025,'#172d3b',{rx:-.15});
 s.box(0,.39,.213,.15,.026,.018,'#607581');
 // The tail fin stands above the orbiter's back, visibly separate from wings.
 profile(s,[[-.26,0],[.18,0],[.08,.39],[-.08,.43]],0,-.55,.22,.045,'#dce3de',{ry:Math.PI/2,rz:Math.PI/2});
 for(const [x,z] of [[-.13,.025],[.13,.025],[0,.19]])s.cylinder(x,-.78,z,.075,.11,.18,'#35424b');
 s.box(-.35,-.55,.04,.35,.03,.09,'#b8c8cb');s.box(.35,-.55,.04,.35,.03,.09,'#b8c8cb');
 box(0,.58,.479,1.97,.99,.086,'#63818a');
 picture(k,1,0,.58,.532,1.89,.945,'Sally Ride · 1983 · Encino to orbit');
}
function buildPilots(k){
 const {box,cylinder,rod,ellipsoid}=k;
 box(0,.54,0,3.42,1.08,1.00,'#4e6a67');box(0,1.115,0,3.52,.10,1.12,'#b6a37a');
 box(0,.57,.512,2.22,1.09,.025,'#948364');
 picture(k,2,0,.57,.532,2.12,1.06,'Van Nuys aviation pioneers');
 // An original yellow biplane miniature, with two distinct wings and struts.
 cylinder(0,1.76,-.10,.18,.08,1.70,'#b45135',{rx:Math.PI/2});
 ellipsoid(0,1.76,.77,.19,.19,.16,'#a5a995',{metalness:.45});
 for(const y of [1.64,2.18]){
  box(0,y,-.03,2.60,.065,.55,'#cfad54');
  for(const x of [-1.30,1.30])ellipsoid(x,y,-.03,.10,.033,.275,'#cfad54');
  for(const x of [-1.10,1.10])box(x,y+.037,-.03,.13,.008,.49,'#77664a');
 }
 for(const side of [-1,1])for(const z of [-.20,.17])rod([side*.98,1.67,z],[side*1.03,2.14,z],.021,'#5b6254');
 for(const side of [-1,1])rod([side*.19,1.84,-.14],[side*.40,2.14,-.14],.018,'#5d6659');
 box(0,1.80,-.86,.91,.045,.32,'#d0ae58');
 profile(k,[[0,0],[.39,0],[.29,.40],[.08,.44]],-.025,1.77,-.68,.05,'#c4a14f',{ry:Math.PI/2});
 rod([0,1.45,.21],[-.38,1.29,.21],.026,'#646c5e');rod([0,1.45,.21],[.38,1.29,.21],.026,'#646c5e');
 for(const x of [-.38,.38])cylinder(x,1.30,.21,.15,.15,.085,'#303b3e',{rz:Math.PI/2});
 // The propeller is static; no per-frame work or animated collision is added.
 box(0,1.76,.945,.072,.68,.035,'#34454a',{rz:.45});
 box(0,1.76,.945,.68,.072,.035,'#34454a',{rz:.45});
 cylinder(0,1.76,.973,.062,.062,.065,'#b5baa6',{rx:Math.PI/2,metalness:.45});
 // Three small wing-shaped physical nameplates use three crops of one cell.
 const names=['Elinor Smith','Bobbi Trout','Pancho Barnes'];
 for(let i=0;i<3;i++){
  const x=(i-1)*1.10;
  profile(k,[[-.54,-.11],[.54,-.11],[.63,.07],[.43,.15],[-.43,.15],[-.63,.07]],x,1.28,.61,.055,'#d8c493');
  picture(k,3,x,1.29,.676,.98,.1627,names[i],[0,i*85,512,85]);
 }
}
export function buildPioneerDisplay(id,k){
 switch(id){
  case 'wayne-gretzky':return buildGretzky(k);
  case 'sally-ride':return buildRide(k);
  case 'aviation-pioneers':return buildPilots(k);
 }
}
