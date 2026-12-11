import * as T from './vendor/three.module.min.js';
import {garageLegendGeometry} from './garage-legend-geometry.mjs';

// Four static, driveable-scale film/cartoon tributes. All painted details join
// one mesh using the caller's existing fleet material. Forward is local -Z;
// tire/track contact is y=0. The integration layer adds only sourced markings.
// Shape references: original 1983 Bandai Gadgetmobile and Hasbro HISS photos,
// The Simpsons production still/JAKKS sedan, and the AKIRA production cel plus
// Bandai's Otomo-supervised Kaneda bike. See the release161 source manifest.
const names={
 'simpsons-sedan':'The Simpsons pink family sedan',
 inspectormobile:'Inspector Gadget 1983 Inspectormobile',
 'kaneda-bike':"Kaneda's motorcycle · AKIRA 1988",
 'cobra-hiss':'Cobra H.I.S.S. · 1983'
};
const ink={rubber:0x24252b,black:0x242832,metal:0xb4bbc0,lightMetal:0xd9dedb,glass:0x7eafc3,glassLight:0xb4d8e0};
const policeGlyph={P:['110','101','110','100','100'],O:['111','101','101','101','111'],
 L:['100','100','100','100','111'],I:['111','010','010','010','111'],C:['111','100','100','100','111'],E:['111','100','110','100','111']};
function sideLetters(b,side,text,x,y,z,width,height,color){
 const dx=width/(text.length*4-1),dy=height/5;
 for(let letter=0;letter<text.length;letter++)for(let row=0;row<5;row++){
  const pattern=policeGlyph[text[letter]];if(!pattern)continue;
  for(let col=0;col<3;col++)if(pattern[row][col]==='1'){
   const u=-width/2+(letter*4+col)*dx,top=y+height/2-row*dy;
   b.side(side,[[z-side*u,top],[z-side*(u+dx*.90),top],[z-side*(u+dx*.90),top-dy*.88],[z-side*u,top-dy*.88]],color,x);
  }
 }
}
function wheel(b,side,z,{radius=.34,track=.89,width=.23,hub=ink.metal,plain=false}={}){
 const center=side*track,outer=track+width/2;
 b.latheX(center,radius,z,[[-width/2,radius*.91],[-width*.32,radius],[width*.32,radius],[width/2,radius*.91]],ink.rubber,24);
 b.disk([side*(outer+.004),radius,z],[side,0,0],radius*.73,0x343841,24);
 b.disk([side*(outer+.009),radius,z],[side,0,0],radius*.63,hub,24);
 b.disk([side*(outer+.012),radius,z],[side,0,0],radius*.46,plain?hub:ink.lightMetal,20);
 if(!plain)for(let i=0;i<8;i++){
  const a=i*Math.PI/4,rr=radius*.51;
  b.disk([side*(outer+.014),radius+Math.sin(a)*rr,z+Math.cos(a)*rr],[side,0,0],radius*.055,0x5f6870,6);
 }
 b.disk([side*(outer+.017),radius,z],[side,0,0],radius*.18,plain?0xacb0ad:hub,16);
 return [center,radius,z];
}
function pane(b,points,color,normal,frame=.014,frameColor=ink.black){
 b.polygon(points,color,normal);if(frame)b.line([...points,points[0]],frame,frameColor,5);
}
function lamp(b,x,y,z,r,color,front=true){
 const n=[0,0,front?-1:1],d=front?-1:1;
 b.disk([x,y,z],n,r*1.13,ink.metal,20);
 b.disk([x,y,z+d*.007],n,r,color,20);
 b.disk([x-r*.2,y+r*.24,z+d*.009],n,r*.25,0xf6f4df,12);
}

function simpsons(b,root){
 const pink=0xda8cb2,rose=0xc776a0,pale=0xe9a2c2,seam=0x744d68,glass=0x93bdca;
 // Wheel arches are open; the left front stamping itself folds inward at the
 // familiar dent instead of merely drawing a crack over an intact rectangle.
 const rows=[[-2.46,.42,.91,.83],[-2.32,.33,.99,.96],[-2.04,.31,1.01,1.00],[-1.89,.47,1.01,1.00],
  [-1.70,.65,1.02,1.00],[-1.49,.73,1.02,1.00],[-1.25,.65,1.02,1.00],[-1.07,.44,1.02,1.00],[-.99,.30,1.02,.99],
  [.99,.30,1.02,.99],[1.08,.46,1.02,1.00],[1.27,.65,1.02,1.00],[1.49,.73,1.02,1.00],
  [1.70,.65,1.01,1.00],[1.89,.45,1.00,.99],[2.00,.31,.98,.98],[2.36,.35,.91,.92],[2.45,.43,.86,.86]];
 const rings=rows.map(([z,lo,hi,w])=>{
  const dent=z>-2.34&&z<-1.88?.085:0;
  return [[-w+.07,lo,z],[w-.07,lo,z],[w,lo+.055,z],[w,hi-.075,z],[w-.075,hi,z],[-w+.075+dent,hi-dent*.45,z],[-w+dent,hi-.075,z],[-w,lo+.055,z]];
 });
 for(let k=1;k<rings.length;k++)for(let i=0;i<8;i++)b.quad(rings[k-1][i],rings[k-1][(i+1)%8],rings[k][(i+1)%8],rings[k][i],i===0?0x574754:pink);
 b.polygon(rings[0],pink,[0,0,-1]);b.polygon(rings.at(-1),pink,[0,0,1]);
 // Long hood, upright family cabin, thick B-pillars and separate rear trunk.
 const cabin=[[-.86,1.00,.91],[-.35,1.64,.78],[.89,1.64,.78],[1.40,1.00,.91]];
 b.polygon([[-.91,1,-.86],[-.78,1.64,-.35],[.78,1.64,-.35],[.91,1,-.86]],pink,[0,.5,-1]);
 b.bevelBox(0,1.655,.27,1.59,.105,1.33,.055,pale);
 b.polygon([[.91,1,1.4],[.78,1.64,.89],[-.78,1.64,.89],[-.91,1,1.4]],pink,[0,.5,1]);
 for(const side of [-1,1]){
  b.polygon(cabin.map(([z,y,w])=>[side*w,y,z]),pink,[side,0,0]);
  pane(b,[[side*.915,1.065,-.72],[side*.804,1.555,-.306],[side*.804,1.555,.22],[side*.915,1.065,.22]],glass,[side,.2,0],.012,seam);
  pane(b,[[side*.915,1.065,.37],[side*.804,1.555,.37],[side*.804,1.555,.819],[side*.915,1.065,1.25]],glass,[side,.2,0],.012,seam);
  b.line([[side*.997,.995,-.84],[side*.997,.34,-.84],[side*.997,.32,.27],[side*.997,.99,.27]],.010,seam,5);
  b.line([[side*.997,.99,.30],[side*.997,.32,.30],[side*.997,.35,1.20],[side*.997,.96,1.26]],.010,seam,5);
  b.box(side*1.008,.91,.06,.021,.042,.17,ink.metal);b.box(side*1.008,.91,1.04,.021,.042,.17,ink.metal);
  b.line([[side*.95,1.02,-.84],[side*.95,1.02,1.34]],.014,pale,5);
  b.box(side*.976,1.055,-.69,.14,.09,.19,pink);
  b.box(side*1.049,1.062,-.674,.009,.062,.135,glass);
  b.line([[side*.76,1.019,-2.20],[side*.78,1.022,-.95]],.008,rose,5);
  b.line([[side*.78,1.008,1.44],[side*.80,.942,2.20]],.008,rose,5);
  b.box(side*.78,.71,2.438,.21,.24,.031,0xb4324b);
  b.box(side*.78,.74,2.458,.16,.052,.010,0xe78475);
 }
 pane(b,[[-.81,1.074,-.810],[-.697,1.570,-.393],[.697,1.570,-.393],[.81,1.074,-.810]],glass,[0,.5,-1],.015,seam);
 pane(b,[[-.700,1.565,.948],[.700,1.565,.948],[.81,1.069,1.351],[-.81,1.069,1.351]],glass,[0,.5,1],.014,seam);
 b.line([[-.68,1.10,-.796],[-.12,1.13,-.772]],.009,0x4b535e,5);b.line([[.12,1.10,-.796],[.65,1.13,-.772]],.009,0x4b535e,5);
 // Two round lamps flank a horizontal grille; blue plates and broad gray
 // bumpers reproduce the simple animated car rather than a modern saloon.
 b.box(0,.715,-2.455,1.18,.31,.043,0x45464f);
 for(let i=0;i<4;i++)b.box(0,.604+i*.075,-2.483,1.10,.018,.010,0xaaa8ad);
 for(const x of [-.77,.77])lamp(b,x,.737,-2.463,.158,0xe8e7d0);
 b.bevelBox(0,.43,-2.48,2.04,.22,.20,.07,0xc1c1bc);
 b.bevelBox(0,.43,2.47,2.04,.21,.18,.06,0xc1c1bc);
 b.box(0,.411,-2.589,.43,.17,.014,0x57aacd);b.box(0,.454,2.568,.43,.17,.014,0x57aacd);
 // Shallow folded creases sit on the asymmetrical front fender.
 b.line([[-.969,.91,-2.17],[-.892,.87,-2.07],[-.975,.83,-1.96]],.010,seam,5);
 b.line([[-.942,.979,-2.18],[-.901,.953,-2.10],[-.960,.953,-1.99]],.009,rose,5);
 b.line([[-.972,.77,-2.13],[-.930,.76,-2.05],[-.989,.71,-1.96]],.008,rose,5);
 // The bent fender aerial is visible in the original cartoon silhouette.
 b.disk([-.72,1.026,-1.01],[0,1,0],.045,ink.metal,12);
 b.line([[-.72,1.03,-1.01],[-.72,1.36,-1.04],[-.68,1.47,-.95],[-.70,1.72,-.93],[-.65,1.80,-.80]],.010,0x667a8d,6);
 b.ellipsoid(-.65,1.80,-.80,.035,.035,.035,ink.glass,10,5);
 root.userData.wheelCenters=[];
 for(const side of [-1,1])for(const z of [-1.49,1.49])root.userData.wheelCenters.push(wheel(b,side,z,{radius:.34,track:.89,width:.24,hub:0xb1b4ae,plain:true}));
 root.userData.garageLegendFeatures=['long pink four-door body','round headlights','folded left front fender','bent fender aerial'];
}

function gadget(b,root){
 const blue=0x224b89,navy=0x15345c,silver=0xd2d6d8,light=0xe9ece7,glass=0x5b9fc8,black=0x252f3b;
 b.hull([[-2.25,.36,.69,.80],[-2.08,.29,.80,.93],[-1.81,.28,.85,.96],[-1.65,.46,.88,.97],[-1.45,.65,.91,.97],
  [-1.21,.72,.94,.97],[-.99,.64,.96,.97],[-.82,.40,.97,.97],[-.75,.27,.98,.96],[.86,.27,.98,.96],
  [.97,.47,.98,.98],[1.15,.66,.98,.98],[1.36,.72,.97,.98],[1.58,.64,.95,.98],[1.77,.42,.93,.96],[1.89,.29,.91,.95],[2.25,.40,.84,.89]],silver,{bottom:navy,bevel:.045});
 // Blue belt line and nose stay low, with a broad pale wedge hood.
 b.bevelBox(0,.70,-2.215,1.90,.14,.18,.035,blue);
 b.polygon([[-.80,.814,-2.09],[.80,.814,-2.09],[.79,1.008,-.73],[-.79,1.008,-.73]],light,[0,1,-.14]);
 for(const side of [-1,1]){
  b.side(side,[[-2.10,.55],[-2.10,.655],[-.79,.817],[-.79,.716]],navy,.968);
  b.side(side,[[.90,.71],[.90,.81],[2.17,.72],[2.17,.62]],navy,.979);
  b.side(side,[[-.73,.31],[-.73,1.005],[.84,1.005],[.84,.31]],blue,.979);
  b.line([[side*.985,.32,-.73],[side*.985,.99,-.73],[side*.985,.99,.84],[side*.985,.32,.84]],.011,navy,5);
  b.box(side*.994,.88,.57,.021,.045,.22,ink.metal);
  sideLetters(b,side,'POLICE',.996,.715,.04,1.13,.19,light);
  b.box(side*.99,1.044,-.69,.17,.10,.20,navy);b.box(side*1.08,1.047,-.681,.012,.063,.14,glass);
 }
 // Deeply raked screen and the tall, solid rear buttresses are the distinctive
 // 1983 transforming car's fixed sports-car configuration.
 const wind=[[-.83,1.02,-.81],[-.69,1.51,.02],[.69,1.51,.02],[.83,1.02,-.81]];
 pane(b,wind,glass,[0,.85,-1],.025,navy);
 b.polygon([[-.72,1.55,-.01],[-.72,1.55,.40],[.72,1.55,.40],[.72,1.55,-.01]],silver,[0,1,0]);
 for(const side of [-1,1]){
  b.polygon([[side*.84,1.01,-.76],[side*.69,1.505,.025],[side*.69,1.50,.33],[side*.84,1.01,.36]],glass,[side,.2,0]);
  b.line([[side*.844,1.009,-.76],[side*.696,1.515,.025],[side*.696,1.515,.36],[side*.844,1.009,.36]],.018,navy,5);
  b.side(side,[[.33,1.025],[.33,1.53],[.68,1.49],[2.08,1.02]],navy,.855);
  b.side(side,[[.39,1.035],[.39,1.515],[.70,1.473],[.70,1.035]],silver,.861);
  for(let i=0;i<3;i++)b.line([[side*.867,1.12,.455+i*.073],[side*.867,1.405,.455+i*.073]],.009,light,4);
  b.disk([side*.864,1.30,.96],[side,0,0],.085,0xb9323a,14);
 }
 b.polygon([[-.70,1.49,.40],[.70,1.49,.40],[.82,1.019,2.11],[-.82,1.019,2.11]],silver,[0,.85,1]);
 for(let i=0;i<8;i++){
  const z=.51+i*.197,y=1.49-(z-.40)*(.471/1.71);
  b.box(0,y+.008,z,1.38,.027,.067,i%2?0x8995a2:0xadb5bc);
 }
 // Raised headlamp flaps, stacked nose vents and a single blue beacon.
 for(const side of [-1,1]){
  b.bevelBox(side*.64,.91,-1.925,.42,.18,.29,.025,navy);
  b.box(side*.64,.925,-2.079,.33,.105,.017,0xe0e6d9);
  b.box(side*.83,.46,-2.273,.15,.09,.016,0xe0ab53);
  b.box(side*.73,.685,2.254,.37,.13,.025,0xb22f42);
  b.box(side*.73,.683,2.271,.15,.08,.011,0xf0b960);
 }
 b.box(0,.55,-2.268,.98,.14,.04,navy);
 for(const y of [.512,.555,.598])b.box(0,y,-2.293,.92,.012,.013,ink.metal);
 b.box(0,.345,-2.275,1.87,.15,.14,navy);b.box(0,.35,2.27,1.91,.15,.13,navy);
 b.box(0,.342,-2.352,.36,.11,.010,light);b.box(0,.49,2.284,.40,.14,.016,light);
 b.bevelBox(0,1.575,.18,.37,.075,.28,.026,navy);
 b.bevelBox(0,1.698,.18,.25,.19,.24,.035,0x277ce0);
 b.box(0,1.704,.054,.19,.10,.008,0x76bfe8);
 for(const x of [-.55,.15])b.line([[x,1.063,-.754],[x+.34,1.122,-.656]],.011,black,5);
 root.userData.wheelCenters=[];
 for(const side of [-1,1])for(const z of [-1.21,1.36])root.userData.wheelCenters.push(wheel(b,side,z,{radius:.335,track:.88,width:.24,hub:0xc0c9ce}));
 root.userData.garageLegendFeatures=['silver and blue wedge body','POLICE door panels','angled panoramic windshield','rear wedge buttresses','single blue beacon'];
}

function kaneda(b,root){
 const red=0xd82c37,bright=0xf04d4a,shade=0xa52434,deep=0x731c2a,seat=0x3d3437,seatLight=0x514448,steel=0x9aa4ad;
 const front=-1.065,rear=1.055,frontR=.49,rearR=.405;
 // Large road tires and nearly full red side covers give the bike its low,
 // enclosed shape. There is no conventional exposed motorcycle fuel tank.
 for(const [z,r,width] of [[front,frontR,.38],[rear,rearR,.34]]){
  b.latheX(0,r,z,[[-width/2,r*.85],[-width*.38,r*.98],[-width*.15,r],[width*.15,r],[width*.38,r*.98],[width/2,r*.85]],ink.rubber,28);
  for(const side of [-1,1]){
   b.disk([side*(width/2+.004),r,z],[side,0,0],r*.82,0x656970,24);
   b.ellipsoid(side*(width/2+.018),r,z,.080,r*.79,r*.79,red,20,10);
   b.disk([side*(width/2+.099),r,z],[side,0,0],r*.16,shade,14);
  }
 }
 // Visible lower chassis and a broad scooped foot well, open behind the cowl.
 b.bevelBox(0,.255,.16,.69,.17,1.78,.07,deep);
 b.bevelBox(0,.344,.29,.55,.065,1.12,.035,0x302d33);
 for(const side of [-1,1]){
  b.rod([side*.17,.49,front],[side*.23,.37,-.22],.048,steel,8);
  b.rod([side*.13,.41,rear],[side*.23,.36,.38],.049,0x68727d,8);
  b.extrudeX(side*.345,.15,[[-.34,.23],[-.22,.43],[.34,.43],[.77,.57],[1.01,.66],[1.14,.40],[.83,.23]],red);
  b.line([[side*.427,.266,-.22],[side*.427,.266,.57],[side*.427,.395,.94]],.017,bright,6);
  b.box(side*.35,.456,.10,.15,.065,.38,shade);
  b.rod([side*.35,.38,-.02],[side*.51,.38,-.02],.039,steel,8);
  b.rod([side*.43,.38,-.02],[side*.53,.38,-.02],.045,ink.black,8);
 }
 // Flattened cheek panels carry the two stickers verified on production art.
 // Their red top cowl wraps the front tire and narrows toward the cockpit.
 const cheek=[[-1.30,.76],[-1.25,1.00],[-.85,1.15],[-.14,1.10],[-.11,.48],[-.49,.29],[-.72,.37]];
 b.extrudeX(0,.85,cheek,red);
 b.hull([[-1.31,.93,1.04,.30],[-.99,1.00,1.18,.46],[-.66,1.02,1.20,.45],[-.19,1.02,1.17,.38]],bright,{bottom:shade,bevel:.05});
 // A recessed forward light is visible above the wheel. The fairing's thin
 // dark panel joint is geometry, not an added image or material.
 b.polygon([[-.23,1.059,-1.306],[.23,1.059,-1.306],[.25,1.177,-1.002],[-.25,1.177,-1.002]],0x41464f,[0,.9,-.5]);
 b.polygon([[-.17,1.065,-1.296],[.17,1.065,-1.296],[.18,1.164,-1.044],[-.18,1.164,-1.044]],0xd3dce0,[0,.9,-.5]);
 for(const side of [-1,1]){
  b.line([[side*.435,1.021,-1.21],[side*.435,1.073,-.21]],.011,deep,5);
  b.side(side,[[-.30,.66],[-.14,.66],[-.14,.73],[-.30,.73]],0x9b202c,.432);
  b.disk([side*.434,.61,-.30],[side,0,0],.056,steel,16);
  b.disk([side*.437,.61,-.30],[side,0,0],.039,0x343c45,14);
  b.box(side*.424,1.057,-.22,.027,.052,.26,0xe9a055);
 }
 // The shallow curved windshield is opaque tinted glass like the rest of
 // the lightweight fleet. Its perimeter and console preserve the open seat.
 const screenRows=[[-1.00,1.12,.30],[-.73,1.30,.39],[-.31,1.40,.36],[.015,1.355,.29]],segments=6;
 const screen=(row,i)=>{const f=-1+i*2/segments;return [f*row[2],row[1]+(1-f*f)*.028,row[0]]};
 for(let row=1;row<screenRows.length;row++)for(let i=0;i<segments;i++)
  b.quad(screen(screenRows[row-1],i),screen(screenRows[row],i),screen(screenRows[row],i+1),screen(screenRows[row-1],i+1),i<2?0x95b2bd:i>3?0x718f9f:0xa5c2cb);
 for(const edge of [0,segments])b.line(screenRows.map(row=>screen(row,edge)),.010,0xcbd8d9,5);
 b.line(Array.from({length:segments+1},(_,i)=>screen(screenRows.at(-1),i)),.010,0xd8e1df,5);
 b.bevelBox(0,.991,-.115,.51,.18,.16,.027,ink.black);
 b.box(0,1.035,-.026,.40,.092,.012,steel);
 for(const x of [-.12,0,.12]){
  b.disk([x,1.039,-.018],[0,0,1],.031,0x253342,12);
  b.line([[x,1.039,-.016],[x+.011,1.057,-.016]],.003,0xf5d88e,4);
 }
 for(const side of [-1,1]){
  b.rod([side*.12,1.04,-.10],[side*.32,.96,.10],.025,steel,8);
  b.rod([side*.32,.96,.10],[side*.40,.96,.19],.036,ink.black,10);
  for(let j=0;j<4;j++)b.rod([side*(.321+j*.019),.96,.105+j*.021],[side*(.329+j*.019),.96,.114+j*.021],.040,0x4d5057,8);
 }
 // Low padded saddle and a deeply reclined back sit between the red chassis
 // rails. The rising red tail surrounds the rear wheel and backrest.
 b.extrudeX(0,.69,[[.56,.42],[.74,.70],[.99,1.24],[1.12,1.27],[1.28,1.06],[1.35,.60],[1.14,.43]],red);
 b.extrudeX(0,.56,[[.49,.48],[.64,.65],[.94,1.19],[1.055,1.20],[1.11,1.10],[.87,.48]],seat);
 b.ellipsoid(0,.535,.43,.29,.10,.32,seatLight,16,8);
 b.ellipsoid(0,.57,.71,.27,.095,.13,seat,16,6);
 for(const z of [.25,.39,.53])b.line([[-.24,.615,z],[.24,.615,z]],.008,0x2b282e,4);
 b.line([[0,.66,.66],[0,1.17,.96]],.008,0x29272c,5);
 for(const side of [-1,1]){
  b.line([[side*.23,.69,.67],[side*.23,1.11,.92]],.008,0x655257,5);
  b.ellipsoid(side*.25,.59,1.07,.12,.31,.35,red,16,8);
  b.disk([side*.378,.59,1.07],[side,0,0],.18,shade,20);
  b.disk([side*.381,.59,1.07],[side,0,0],.14,red,18);
  for(const [y,z] of [[.33,.61],[.42,.86],[.93,1.09]])b.disk([side*.36,y,z],[side,0,0],.013,steel,6);
 }
 b.box(0,.78,1.362,.40,.13,.036,deep);b.box(0,.80,1.383,.34,.07,.012,0xf26b61);
 b.box(0,.677,1.385,.25,.08,.012,ink.lightMetal);
 root.userData.wheelCenters=[[0,frontR,front],[0,rearR,rear]];
 root.userData.garageLegendDecals=[
  {badge:'kanedaCanon',part:'left front fairing Canon',position:[-.438,.84,-.69],normal:[-1,0,0],maxWidth:.50,maxHeight:.20},
  {badge:'kanedaCitizen',part:'left front fairing Citizen',position:[-.438,.985,-.41],normal:[-1,0,0],maxWidth:.43,maxHeight:.085}
 ];
 root.userData.garageLegendFeatures=['low recumbent red fairing','large covered wheels','open padded seat well','curved windshield','production-art Canon and Citizen sticker positions'];
}

function hiss(b,root){
 const black=0x292e35,panel=0x343c44,edge=0x46505b,track=0x20262c,raised=0x424b53,glass=0x425d6b,glassLight=0x6b8490;
 // Each molded track is a short, sloping triangle with a long flat road
 // contact. Raised links and inset idlers are part of the one static mesh.
 const outline=[[-1.12,.88],[-.92,1.06],[1.50,.73],[1.84,.39],[1.73,.10],[1.53,0],[-.62,0],[-.96,.27]];
 const inside=[[-.98,.83],[-.87,.93],[1.43,.62],[1.68,.37],[1.58,.16],[-.57,.14],[-.82,.33]];
 for(const side of [-1,1]){
  b.extrudeX(side*.918,.43,outline,track);
  b.side(side,inside,panel,1.137);
  // Crosswise raised tread shoes follow each actual polygon edge.
  const center=[.38,.48];
  for(let segment=0;segment<outline.length;segment++){
   const a=outline[segment],c=outline[(segment+1)%outline.length],dz=c[0]-a[0],dy=c[1]-a[1],length=Math.hypot(dz,dy),steps=Math.max(1,Math.ceil(length/.15));
   let nz=dy/length,ny=-dz/length;
   if(nz*((a[0]+c[0])/2-center[0])+ny*((a[1]+c[1])/2-center[1])<0){nz=-nz;ny=-ny}
   for(let j=0;j<steps;j++){
    const t=(j+.5)/steps,zc=a[0]+dz*t,yc=a[1]+dy*t,half=Math.min(.047,length/steps*.37),tz=dz/length,ty=dy/length;
    const shoe=[[-half,-.006],[half,-.006],[half,.025],[-half,.025]].map(([along,out])=>[zc+tz*along+nz*out,Math.max(0,yc+ty*along+ny*out)]);
    b.extrudeX(side*.918,.446,shoe,raised);
   }
  }
  for(const [z,y,r] of [[-.94,.76,.235],[-.62,.275,.235],[1.47,.365,.31]]){
   b.disk([side*1.148,y,z],[side,0,0],r,0x59626a,20);
   b.disk([side*1.153,y,z],[side,0,0],r*.81,0x303840,20);
   for(let i=0;i<8;i++){
    const a=i*Math.PI/4,rr=r*.65;
    b.line([[side*1.157,y,z],[side*1.157,y+Math.sin(a)*rr,z+Math.cos(a)*rr]],.018,edge,4);
   }
   b.disk([side*1.161,y,z],[side,0,0],r*.28,raised,12);
  }
  b.line([[side*1.143,.80,-.63],[side*1.143,.55,1.29],[side*1.143,.18,1.08],[side*1.143,.18,-.35]],.012,edge,4);
  for(const z of [-.36,.11,.58,1.04]){
   b.line([[side*1.148,.23,z],[side*1.148,.66-z*.09,z]],.007,raised,4);
   b.disk([side*1.153,.43,z],[side,0,0],.022,edge,6);
  }
 }
 b.box(0,1.03,.30,1.68,.27,2.73,black);
 b.hull([[-.72,1.03,1.96,.96],[-.48,1.00,1.96,.99],[1.39,.99,1.91,.99],[1.75,.87,1.72,.89],[1.96,.79,1.36,.76]],black,{bottom:track,bevel:.045});
 // The canopy pod projects far forward above the tracks. Its long inclined
 // dark windshield and high rear block define the 1983 HISS silhouette.
 const cockpit=[[-2.33,1.31,1.58,.67],[-2.20,1.22,1.66,.77],[-.78,1.22,2.02,.77],[-.59,1.23,2.04,.79]];
 b.hull(cockpit,black,{bottom:track,bevel:.028});
 pane(b,[[-.643,1.625,-2.224],[-.664,1.980,-.811],[.664,1.980,-.811],[.643,1.625,-2.224]],glass,[0,1,-.25],.025,edge);
 b.polygon([[-.584,1.652,-2.14],[-.602,1.953,-.93],[-.465,1.953,-.93],[-.450,1.652,-2.14]],glassLight,[0,1,-.25]);
 b.box(0,2.023,-.685,1.61,.085,.20,panel);
 for(let i=0;i<6;i++)b.box(-.64+i*.255,2.064,-.62,.069,.047,.23,edge);
 for(const side of [-1,1]){
  b.side(side,[[-2.17,1.29],[-2.17,1.54],[-.84,1.88],[-.84,1.29]],panel,.778);
  b.line([[side*.788,1.31,-2.15],[side*.788,1.31,-.85],[side*.788,1.88,-.85]],.012,edge,5);
  b.side(side,[[-.42,1.16],[-.42,1.75],[.96,1.75],[1.43,1.39],[1.52,1.16]],panel,.997);
  for(let i=0;i<11;i++)b.disk([side*1.005,1.683,-.31+i*.119],[side,0,0],.013,edge,6);
  for(let i=0;i<5;i++)b.disk([side*1.005,1.21,.86+i*.12],[side,0,0],.013,edge,6);
  b.line([[side*.92,1.83,-.50],[side*.92,1.93,-.50],[side*.92,1.93,-.10],[side*.92,1.83,-.10]],.025,edge,6);
  b.box(side*.69,1.015,1.79,.31,.19,.40,track);
  b.box(side*.69,.914,1.94,.34,.072,.28,raised);
  b.line([[side*.72,1.14,1.92],[side*.72,1.43,1.82],[side*.72,1.43,1.57]],.024,black,6);
 }
 // Open round turret collar with two long parallel barrels. Nothing moves
 // or fires; the gunner well, trunnions and collars are decorative geometry.
 b.rod([0,1.90,.63],[0,2.04,.63],.56,black,24);
 b.disk([0,2.045,.63],[0,1,0],.38,0x121b23,24);
 for(let i=0;i<24;i++){
  const a=i*Math.PI/12,c=(i+1)*Math.PI/12,p=(r,angle)=>[Math.cos(angle)*r,2.053,.63+Math.sin(angle)*r];
  b.polygon([p(.40,a),p(.55,a),p(.55,c),p(.40,c)],edge,[0,1,0]);
 }
 b.extrudeX(0,.53,[[.87,2.02],[.91,2.43],[1.03,2.48],[1.17,2.36],[1.13,2.06]],panel);
 b.box(0,2.21,1.045,.34,.23,.12,black);
 for(const side of [-1,1]){
  b.latheX(side*.40,2.16,.67,[[-.085,.17],[.085,.17]],edge,16);
  b.bevelBox(side*.36,2.20,.27,.22,.21,1.0,.035,black);
  const start=[side*.36,2.22,-.18],end=[side*.36,2.29,-2.08];
  b.rod(start,end,.068,black,12,.058);
  for(const z of [-.31,-.78,-1.48]){
   const y=2.22+(-.18-z)/1.90*.07;
   b.rod([side*.36,y,z+.07],[side*.36,y+.004,z-.07],.081,panel,12);
  }
  b.rod([side*.36,2.282,-1.89],[side*.36,2.298,-2.16],.091,edge,12,.077);
  b.disk([side*.36,2.298,-2.165],[0,0,-1],.052,0x101920,12);
 }
 for(let i=0;i<5;i++)b.box(0,1.917,1.40+i*.066,.68,.025,.032,edge);
 b.box(0,1.36,1.908,.84,.20,.04,track);
 for(const side of [-1,1]){
  b.box(side*.68,1.24,1.933,.13,.12,.035,0x7c2631);
  b.box(side*.63,1.35,-2.335,.15,.085,.018,0x8b9da5);
 }
 root.userData.trackContacts=[[-1.133,0,-.62],[-.703,0,-.62],[-1.133,0,1.53],[-.703,0,1.53],[.703,0,-.62],[1.133,0,-.62],[.703,0,1.53],[1.133,0,1.53]];
 root.userData.garageLegendDecals=[-1,1].flatMap(side=>[
  {badge:'hiss788',part:side<0?'left cockpit 788':'right cockpit 788',position:[side*.795,1.535,-1.45],normal:[side,0,0],maxWidth:.55,maxHeight:.25},
  {badge:'cobra',part:side<0?'left rear Cobra':'right rear Cobra',position:[side*1.008,1.72,1.09],normal:[side,0,0],maxWidth:.32,maxHeight:.33}
 ]);
 root.userData.garageLegendFeatures=['short triangular tread units','extended wedge cockpit','raised dark canopy','open rear turret ring','parallel static twin barrels','original Cobra and 788 positions'];
}

export function createGarageLegendBModel(id,material){
 if(!Object.hasOwn(names,id))throw new RangeError('Unknown garage legend B: '+id);
 const root=new T.Group();root.name=names[id];root.rotation.order='YXZ';
 root.userData.garageLegendId=id;root.userData.garageLegendDecals=[];
 const b=garageLegendGeometry(material);
 ({'simpsons-sedan':simpsons,inspectormobile:gadget,'kaneda-bike':kaneda,'cobra-hiss':hiss})[id](b,root);
 b.finish(root);
 const bounds=root.children[0].geometry.boundingBox;
 root.userData.modelBounds={min:bounds.min.toArray(),max:bounds.max.toArray()};
 root.userData.footprint={halfWidth:Math.max(Math.abs(bounds.min.x),Math.abs(bounds.max.x)),halfLength:Math.max(Math.abs(bounds.min.z),Math.abs(bounds.max.z)),height:bounds.max.y};
 root.userData.wheelCount=root.userData.wheelCenters?.length??0;
 root.userData.stats={...root.userData.stats,bounds:root.userData.modelBounds,materials:1,sourceDecalPlacements:root.userData.garageLegendDecals.length};
 return root;
}
