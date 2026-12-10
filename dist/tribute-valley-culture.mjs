// Six compact, static retrospective displays. Local dimensions are metres;
// local +Z faces the visitor. Shared artwork keeps their labels inexpensive.
import {neighborhoodBuildings,infillPoint} from './neighborhood-infill-plan.mjs';
import {carWashPoint} from './encino-car-wash-plan.mjs';
import {gymnasticsPoint,gymnasticsBuilding} from './gymnastics-plan.mjs';
import {mulberryPizza} from './mulberry-pizza-plan.mjs';
import {venturaYaw} from './road-grid.mjs';

const M=.31,developed=()=>['brick','photo','modern'];
const radio=neighborhoodBuildings.find(b=>b.name==='RADIO REPAIR');
const books=neighborhoodBuildings.find(b=>b.name==='VALLEY BOOKS');
export function cultureDisplayPoint(item,u,v){
 const c=Math.cos(item.yaw),s=Math.sin(item.yaw);
 return [item.p[0]+(c*u+s*v)/M,item.p[1]+(-s*u+c*v)/M];
}
const display=item=>({...item,eras:developed(),
 readerPoint:cultureDisplayPoint(item,item.aim[0],item.aim[2]+2.1),
 walkRoute:[4,2.1].map(d=>cultureDisplayPoint(item,item.aim[0],item.aim[2]+d))});
export const cultureDisplays=[
 display({id:'sound-city',p:infillPoint(radio,3.5,-radio.depth/2-2.2),y:0,yaw:radio.yaw+Math.PI,aim:[0,2.30,.071],
  clue:'Two silver tape reels and a little mixing desk stand outside Radio Repair on the northeast back streets.'}),
 display({id:'phil-hartman',p:carWashPoint(-11.3,7.0),y:0,yaw:Math.PI+venturaYaw,aim:[.36,1.63,.213],
  clue:'Look for an artist’s pencil and an old television at the waiting area beside K’s Donuts and the Encino car wash.'}),
 display({id:'levar-burton',p:infillPoint(books,-3.5,-books.depth/2-2.2),y:0,yaw:books.yaw+Math.PI,aim:[0,1.35,.25],
  clue:'An open book and a bright rainbow wait outside Valley Books, east of the Galleria.'}),
 display({id:'paula-abdul',p:gymnasticsPoint(6,gymnasticsBuilding.length+2.2),y:0,yaw:0,aim:[.57,1.57,.071],
  clue:'Find the Straight Up record, dance shoes, and purple-and-gold pom-poms beside the gymnastics building’s south entrance.'}),
 display({id:'haim',p:mulberryPizza.point(3.25,5.10),y:0,yaw:Math.PI+venturaYaw,aim:[0,2.03,.081],
  clue:'Three sisters walk across a colorful mural beside Mulberry Street Pizza’s Ventura Boulevard patio.'}),
 display({id:'the-office',p:[645,490],y:0,yaw:0,aim:[-.28,1.47,.332],
  clue:'Dunder Mifflin paper boxes and a World’s Best Boss mug have appeared in the office forecourt east of Sepulveda, north of Ventura.'})
];

// Six identity panels, one sketchbook page and one mug inscription occupy
// eight cells on a single opaque 2048 x 512 atlas. No extra lights or animation.
export const cultureArtworkSize=Object.freeze({width:2048,height:512,cellWidth:512,cellHeight:256,cells:8});
const inscriptions=['Sound City · Van Nuys','Phil Hartman · Art and comedy','LeVar Burton · Reading Rainbow',
 'Paula Abdul · Straight Up','HAIM · Want You Back · Ventura Boulevard','Dunder Mifflin · The Office',
 'Phil Hartman’s artist sketchbook','World’s Best Boss'];
let artwork;const planes=new Map();
function text(g,s,x,y,size,color='#f6edcf',family='Arial',weight='bold',width=476){
 g.fillStyle=color;g.textAlign='center';g.textBaseline='middle';g.font=weight+' '+size+'px '+family;g.fillText(s,x,y,width);
}
function line(g,color,width,points){
 g.strokeStyle=color;g.lineWidth=width;g.lineCap='round';g.lineJoin='round';g.beginPath();
 g.moveTo(...points[0]);for(const p of points.slice(1))g.lineTo(...p);g.stroke();
}
function cell(g,fill,accent){g.fillStyle=fill;g.fillRect(0,0,512,256);g.strokeStyle=accent;g.lineWidth=4;g.strokeRect(8,8,496,240)}
function circle(g,x,y,r,color){g.fillStyle=color;g.beginPath();g.arc(x,y,r,0,Math.PI*2);g.fill()}
function soundArt(g){
 cell(g,'#253b43','#bf995b');g.fillStyle='#b47a46';g.fillRect(14,14,484,64);
 text(g,'SOUND CITY',256,48,53,'#fbefc8');
 text(g,'VAN NUYS',256,113,35,'#e9c47b');
 for(const x of [105,407]){circle(g,x,166,35,'#bac6bc');circle(g,x,166,24,'#2d464c');circle(g,x,166,7,'#c6a15e');}
 line(g,'#cfaf6b',3,[[118,187],[166,204],[346,204],[394,187]]);
 text(g,'THE SOUND OF THE VALLEY',256,235,22,'#eee6cd');
}
function hartmanArt(g){
 cell(g,'#d9d8b8','#4c6a6c');
 for(let y=20;y<245;y+=7){g.fillStyle='rgba(53,76,73,.07)';g.fillRect(12,y,488,2)}
 text(g,'PHIL HARTMAN',256,74,53,'#244b52');
 text(g,'ART  /  COMEDY',256,146,33,'#74583d');
 text(g,'An Encino creative life',256,217,26,'#38585c','Georgia','italic');
}
function burtonArt(g){
 cell(g,'#f0e2b9','#255e5b');
 // Two facing pages retain a visible center fold on the open-book model.
 g.fillStyle='#e3cfa2';g.fillRect(252,13,8,230);
 text(g,'LeVar',127,62,49,'#285c59','Georgia');text(g,'Burton',382,62,49,'#285c59','Georgia');
 text(g,'READING',127,132,36,'#3f6b83');text(g,'RAINBOW',382,132,36,'#3f6b83');
 for(const x of [31,288])for(let i=0;i<3;i++)line(g,'#bca87d',2,[[x,183+i*14],[x+189,183+i*14]]);
}
function abdulArt(g){
 cell(g,'#352347','#d8b75c');
 text(g,'PAULA ABDUL',256,52,44,'#f4d98e');
 g.fillStyle='#e3bc48';g.fillRect(20,100,472,77);
 text(g,'STRAIGHT UP',256,140,47,'#332641');
 text(g,'Dance roots in the Valley',256,220,27,'#f1dec2','Georgia','italic');
}
function walkingSister(g,x,y,skin,hair,shirt,pants,phase){
 // Original stylized illustration, not a tracing of a publicity photograph.
 circle(g,x,y,15,skin);g.fillStyle=hair;g.beginPath();g.ellipse(x-5,y-4,19,24,-.16,0,Math.PI*2);g.fill();
 circle(g,x+5,y+1,12,skin);line(g,hair,8,[[x-15,y],[x-20,y+26]]);
 line(g,shirt,27,[[x,y+26],[x-3,y+65]]);
 line(g,skin,7,[[x-9,y+28],[x-24,y+49],[x-30-phase*4,y+60]]);
 line(g,skin,7,[[x+9,y+28],[x+19,y+48],[x+30+phase*4,y+43]]);
 line(g,pants,13,[[x-6,y+63],[x-16-phase*7,y+92],[x-28-phase*7,y+112]]);
 line(g,pants,13,[[x+3,y+63],[x+16+phase*5,y+87],[x+27+phase*5,y+110]]);
 line(g,'#eee8d4',7,[[x-33-phase*7,y+113],[x-18-phase*7,y+113]]);
 line(g,'#eee8d4',7,[[x+22+phase*5,y+111],[x+39+phase*5,y+111]]);
}
function haimArt(g){
 cell(g,'#a8c6ca','#324e56');g.fillStyle='#385e68';g.fillRect(12,12,488,48);
 text(g,'HAIM',256,37,43,'#fff0ce');
 g.fillStyle='#e5bb82';g.fillRect(12,158,488,66);line(g,'#f6e3bc',5,[[18,201],[495,201]]);
 for(const [x,h] of [[28,71],[479,66]]){
  line(g,'#6f6551',4,[[x,160],[x+3,160-h]]);
  for(const dx of [-20,-11,11,20])line(g,'#536f59',4,[[x+3,160-h],[x+dx,153-h+(Math.abs(dx)===20?9:0)]]);
 }
 walkingSister(g,112,88,'#d7a77d','#634731','#343e4c','#eee1bf',-1);
 walkingSister(g,253,86,'#e1b38b','#765137','#d69a5f','#445466',1);
 walkingSister(g,397,88,'#d7a782','#5d4430','#ede2c2','#885f47',-1);
 g.fillStyle='#35585e';g.fillRect(12,222,488,23);
 text(g,'WANT YOU BACK · VENTURA BOULEVARD',256,233,18,'#fff0cc');
}
function officeArt(g){
 cell(g,'#edf0e4','#1d486d');g.fillStyle='#234f7d';g.fillRect(14,14,484,160);
 text(g,'DUNDER MIFFLIN',256,65,45,'#ffffff');text(g,'PAPER COMPANY',256,128,30,'#ffffff');
 text(g,'THE VALLEY BEHIND THE OFFICE',256,213,25,'#244967');
}
function sketchArt(g){
 cell(g,'#eee5cc','#bfa77b');g.fillStyle='#dbcba8';g.fillRect(249,12,9,232);
 // Loose pencil studies recall Hartman's graphic-design work without copying
 // an album cover or implying that this imagined book is a surviving artifact.
 line(g,'#7b7770',3,[[42,183],[68,133],[105,118],[137,136],[163,183],[42,183]]);
 line(g,'#7b7770',3,[[70,143],[87,160],[114,162],[135,143]]);
 circle(g,103,100,26,'#d2c7ac');line(g,'#77746b',3,[[85,100],[94,98],[103,101],[114,98],[122,100]]);
 for(const [x,y,w] of [[286,44,178],[294,65,144],[282,196,172],[291,217,148]])line(g,'#a4987d',2,[[x,y],[x+w,y]]);
 circle(g,372,130,45,'#bf8e60');circle(g,372,130,30,'#e9dcbe');circle(g,372,130,9,'#64655c');
 text(g,'SKETCHES',126,221,22,'#6b6556','Georgia');
}
function mugArt(g){
 g.fillStyle='#f4f0df';g.fillRect(0,0,512,256);
 text(g,'WORLD’S',256,54,59,'#253544');text(g,'BEST',256,128,66,'#253544');text(g,'BOSS',256,205,65,'#253544');
}
const paints=[soundArt,hartmanArt,burtonArt,abdulArt,haimArt,officeArt,sketchArt,mugArt];
function atlas(k){
 if(artwork)return artwork;
 const canvas=document.createElement('canvas');canvas.width=2048;canvas.height=512;const g=canvas.getContext('2d');
 for(const [i,paint] of paints.entries()){
  g.save();g.translate((i%4)*512,Math.floor(i/4)*256);g.beginPath();g.rect(0,0,512,256);g.clip();paint(g);g.restore();
 }
 const texture=new k.T.CanvasTexture(canvas);texture.colorSpace=k.T.SRGBColorSpace;texture.anisotropy=4;
 texture.name='Valley culture · six discoveries on one atlas';
 artwork=new k.T.MeshBasicMaterial({map:texture,toneMapped:false,side:k.T.DoubleSide});artwork.name='Valley culture stories atlas';return artwork;
}
function picture(k,slot,x,y,z,w,h,opts={}){
 const key=[slot,w,h].join('|');
 if(!planes.has(key)){
  const geometry=new k.T.PlaneGeometry(w,h),uv=geometry.attributes.uv,column=slot%4,row=Math.floor(slot/4),pad=.75;
  for(let i=0;i<uv.count;i++)uv.setXY(i,(column*512+pad+uv.getX(i)*(512-2*pad))/2048,
   1-(row*256+pad+(1-uv.getY(i))*(256-2*pad))/512);
  planes.set(key,geometry);
 }
 const mesh=new k.T.Mesh(planes.get(key),atlas(k));mesh.position.set(x,y,z);mesh.rotation.set(opts.rx||0,opts.ry||0,opts.rz||0);
 mesh.name=inscriptions[slot];mesh.userData.inscription=inscriptions[slot];k.root.add(mesh);return mesh;
}
function profile(k,points,x,y,z,depth,color,opts={}){
 const shape=new k.T.Shape();shape.moveTo(...points[0]);for(const p of points.slice(1))shape.lineTo(...p);shape.closePath();
 return k.mesh(new k.T.ExtrudeGeometry(shape,{depth,bevelEnabled:false,steps:1}),x,y,z,color,opts);
}
function table(k,w=2.1,d=.90){
 for(const x of [-w*.38,w*.38])for(const z of [-d*.30,d*.30])k.box(x,.47,z,.075,.94,.075,'#634e39');
 k.box(0,.95,0,w,.09,d,'#96754f');k.box(0,1.008,0,w+.045,.028,d+.025,'#c0a176');
}
function soundCity(k){
 const {box,cylinder,rod}=k;
 box(0,.07,0,1.92,.14,.88,'#8e8974');box(0,.87,-.03,1.72,1.55,.57,'#514335');
 box(0,1.23,.276,1.57,.96,.035,'#7b8b8b');
 // Silver reels with dark inset openings and a shared tape path.
 for(const x of [-.43,.43]){
  cylinder(x,1.43,.325,.35,.35,.075,'#c1cbc6',{rx:Math.PI/2,metalness:.58,roughness:.39});
  for(let i=0;i<3;i++){const a=i*Math.PI*2/3;
   cylinder(x+.185*Math.cos(a),1.43+.185*Math.sin(a),.368,.089,.089,.012,'#354c51',{rx:Math.PI/2});
  }
  cylinder(x,1.43,.38,.075,.075,.048,'#c8a45f',{rx:Math.PI/2,metalness:.45});
 }
 for(const [a,b] of [[[-.41,1.105,.34],[-.23,.945,.34]],[[-.23,.945,.34],[.23,.945,.34]],[[.23,.945,.34],[.41,1.105,.34]]])rod(a,b,.012,'#332c27');
 for(const x of [-.23,.23])cylinder(x,.945,.34,.043,.043,.04,'#d0cbb0',{rx:Math.PI/2});
 // Compact mixer below the tape deck, with staggered faders and colored meters.
 box(0,.68,.40,1.55,.25,.39,'#34454b',{rx:-.20});
 for(let i=0;i<8;i++){
  const x=-.63+i*.18;box(x,.725,.598,.022,.17,.012,'#121e27',{rx:-.20});
  box(x,.71+(i%3)*.035,.609,.069,.025,.020,'#dfd7b6',{rx:-.20});
  cylinder(x,.84,.566,.024,.024,.025,['#d9b663','#ab6653','#5e918a'][i%3],{rx:Math.PI/2});
 }
 for(const x of [-.44,.44])box(x,1.74,.05,.055,1.10,.055,'#434e49');
 box(0,2.30,.015,1.98,1.04,.10,'#6f5d3d');picture(k,0,0,2.30,.071,1.88,.94);
}
function philHartman(k){
 const {box,rod,cylinder,ellipsoid}=k;table(k,2.35,1.00);
 // The retro television supplies a readable name within a real wood cabinet.
 box(.43,1.55,-.045,1.36,1.03,.48,'#754d35');box(.40,1.61,.198,1.25,.75,.015,'#272f30');
 picture(k,1,.36,1.63,.213,1.12,.56);
 for(const y of [1.39,1.72])cylinder(1.06,y,.214,.059,.059,.035,'#c1b48c',{rx:Math.PI/2,metalness:.30});
 for(const x of [.02,.85])box(x,1.055,-.045,.13,.08,.37,'#3b342e');
 rod([.38,2.08,-.03],[.07,2.40,-.07],.014,'#a9b5ad');rod([.42,2.08,-.03],[.78,2.40,-.04],.014,'#a9b5ad');
 ellipsoid(.4,2.082,-.03,.13,.045,.09,'#4e5147');
 // Open sketchbook propped beside the television, plus an oversized pencil.
 box(-.78,1.37,.16,.72,.62,.065,'#766143',{rz:-.08});picture(k,6,-.78,1.37,.199,.69,.345,{rz:-.08});
 const a=[-1.04,1.035,.24],b=[-.89,2.13,.10];rod(a,b,.065,'#d5b448');
 const direction=new k.T.Vector3(...b).sub(new k.T.Vector3(...a)).normalize();
 const ferrule=k.cylinder(...b,.068,.068,.12,'#b1b7ad',{metalness:.55});ferrule.quaternion.setFromUnitVectors(new k.T.Vector3(0,1,0),direction);
 const tip=new k.T.Vector3(...a).addScaledVector(direction,-.13);rod(tip.toArray(),a,.030,'#c0a27a');
 ellipsoid(...tip.toArray(),.021,.035,.021,'#3b3931');
 ellipsoid(...new k.T.Vector3(...b).addScaledVector(direction,.09).toArray(),.066,.075,.066,'#c78079');
}
function levarBurton(k){
 const {box,rod}=k;
 box(0,.06,0,1.95,.12,.76,'#a8a28d');box(0,.56,-.03,.96,.95,.46,'#3a6f65');
 box(0,1.07,-.015,1.67,.09,.72,'#41694f');
 // A thick green cover and separate page edges make the book's silhouette.
 for(const s of [-1,1]){
  box(s*.405,1.35,.095,.86,.91,.13,'#2e6d56',{ry:s*.11});
  box(s*.405,1.35,.172,.79,.84,.055,'#e6d7b0',{ry:s*.11});
 }
 box(0,1.35,.18,.065,.87,.06,'#cbb888');picture(k,2,0,1.35,.25,1.57,.785);
 // Five true semicircular arcs rise above the book, rather than a flat logo.
 const colors=['#ce5949','#e8a247','#e6c659','#699d71','#5c83a6'];
 for(let i=0;i<colors.length;i++){
  const r=1.04-i*.105,g=new k.T.TorusGeometry(r,.045,6,28,Math.PI);
  k.mesh(g,0,1.56,-.11,colors[i]);
 }
 for(const x of [-1.03,1.03])rod([x,.13,-.11],[x,1.56,-.11],.030,'#4f7465');
}
function paulaAbdul(k){
 const {box,cylinder,ellipsoid,torus,rod}=k;
 box(0,.065,0,2.43,.13,.92,'#a39880');box(0,.52,0,2.23,.91,.72,'#49395c');box(0,1.015,0,2.35,.085,.81,'#be9b4f');
 // Upright vinyl record, gold center, and a compact neighboring name panel.
 cylinder(-.65,1.63,.02,.60,.60,.075,'#202830',{rx:Math.PI/2,roughness:.34});
 for(const r of [.35,.43,.51,.56])torus(-.65,1.63,.063,r,.004,'#44505a');
 cylinder(-.65,1.63,.073,.175,.175,.015,'#bd9b4b',{rx:Math.PI/2});
 cylinder(-.65,1.63,.085,.026,.026,.018,'#303446',{rx:Math.PI/2});
 box(.57,1.57,.015,1.28,.69,.10,'#9b7e45');picture(k,3,.57,1.57,.071,1.20,.60);
 // Two small dance shoes: rounded toes, raised heels, insteps and straps.
 for(const [x,z,angle] of [[-.61,.27,-.20],[-.18,.29,.15]]){
  ellipsoid(x,1.10,z,.13,.07,.28,'#d9c1a0',{ry:angle});
  box(x,1.12,z-.15,.17,.15,.12,'#bfa17a',{ry:angle});
  ellipsoid(x,1.15,z+.05,.12,.075,.15,'#eee0c4',{ry:angle});
  rod([x-.105,1.16,z-.02],[x+.105,1.16,z-.02],.018,'#94795f');
 }
 // Static ribbons clustered in two colors avoid costly particles or animation.
 for(const [cx,cz,color] of [[.58,.30,'#b89547'],[.98,.23,'#73539a']]){
  ellipsoid(cx,1.11,cz,.15,.11,.15,color);
  for(let i=0;i<9;i++){
   const a=i*Math.PI*2/9,dx=Math.cos(a),dz=Math.sin(a);
   rod([cx,1.12,cz],[cx+dx*.22,1.15+(i%3)*.045,cz+dz*.22],.025,color);
  }
 }
}
function haimMural(k){
 // This is wall-mounted, leaving the pizza patio's floor and seats unchanged.
 k.box(0,2.03,.008,2.58,1.37,.12,'#4b625b');k.box(0,2.03,.068,2.47,1.26,.012,'#d1b888');
 picture(k,4,0,2.03,.081,2.42,1.21);
 for(const x of [-1.24,1.24])for(const y of [1.39,2.67])k.ellipsoid(x,y,.081,.018,.018,.008,'#c5c7b4',{metalness:.4});
}
function theOffice(k){
 const {box,cylinder,torus}=k;table(k,2.23,.95);
 // Two unmistakable copy-paper cartons with a separate lifted lid and seams.
 box(-.36,1.32,-.04,1.19,.57,.70,'#d8dbcf');box(-.36,1.625,-.04,1.25,.075,.76,'#f0ebd8');
 box(-.36,1.16,.317,1.08,.08,.014,'#315e88');
 // The full label fits the carton body below its projecting lid. Keep the
 // existing discovery aim on the upper name line and its approach unchanged.
 box(-.36,1.31,.323,1.12,.52,.012,'#e5e6d9');picture(k,5,-.36,1.31,.332,1.06,.50);
 box(-.56,1.88,-.15,.86,.43,.57,'#e7e3d0');box(-.56,2.115,-.15,.91,.065,.61,'#f2ecd8');
 box(-.56,1.85,.144,.69,.17,.014,'#2d5c8a');
 // The cup has a hollow-looking rim, coffee surface, real handle and readable
 // three-line inscription. The small front label uses the same shared atlas.
 cylinder(.74,1.285,.23,.19,.175,.50,'#f1edda',{roughness:.40});
 torus(.74,1.542,.23,.176,.018,'#eee8d6',{rx:Math.PI/2});
 cylinder(.74,1.534,.23,.151,.151,.008,'#513e2d');
 torus(1.004,1.29,.23,.145,.036,'#e7e4d2');
 picture(k,7,.74,1.30,.424,.285,.285);
 box(.52,1.035,-.21,.52,.025,.31,'#f0e9d3',{ry:-.14});box(.52,1.054,-.21,.48,.014,.28,'#f7f0dd',{ry:-.14});
}
export function buildCultureDisplay(id,k){
 switch(id){
  case 'sound-city':return soundCity(k);
  case 'phil-hartman':return philHartman(k);
  case 'levar-burton':return levarBurton(k);
  case 'paula-abdul':return paulaAbdul(k);
  case 'haim':return haimMural(k);
  case 'the-office':return theOffice(k);
 }
}
