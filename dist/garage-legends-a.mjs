import * as T from './vendor/three.module.min.js';
import {garageLegendGeometry} from './garage-legend-geometry.mjs';

// Local -Z is forward. Tires and tracks touch y=0. Every decorative part is
// merged into the supplied fleet material; source markings are attached by
// the fleet through garageLegendDecals after the body has been constructed.
// Shape references: licensed Mattel Jurassic Explorer, Super7 cartoon
// ThunderTank, the original 1988 Benny cel, and the classic Mystery Machine.
const ink={rubber:0x20262c,black:0x172126,chrome:0xb9d2d5,light:0xe5eef0,
 glass:0x678d9b,glassLight:0xa7cbd0,red:0xc72a32,amber:0xefaa38};
const glyphs={
 A:['010','101','111','101','101'],B:['110','101','110','101','110'],D:['110','101','101','101','110'],
 E:['111','100','110','100','111'],F:['111','100','110','100','100'],L:['100','100','100','100','111'],
 N:['101','111','111','111','101'],O:['111','101','101','101','111'],P:['110','101','110','100','100'],
 R:['110','101','110','101','101'],X:['101','101','010','101','101'],Y:['101','101','010','010','010'],
 '0':['111','101','101','101','111'],'4':['101','101','111','001','001']
};
function text(b,label,position,width,height,normal,color){
 const n=new T.Vector3(...normal).normalize(),right=new T.Vector3(0,1,0).cross(n).normalize(),up=n.clone().cross(right),step=width/(label.length*4-1),dy=height/5;
 const at=(x,y)=>new T.Vector3(...position).addScaledVector(right,x).addScaledVector(up,y).toArray();
 for(let k=0;k<label.length;k++)for(let row=0;row<5;row++)for(let col=0;col<3;col++)if(glyphs[label[k]]?.[row]?.[col]==='1'){
  const x=-width/2+(k*4+col)*step,y=height/2-row*dy;
  b.polygon([at(x,y),at(x+step*.88,y),at(x+step*.88,y-dy*.86),at(x,y-dy*.86)],color,normal);
 }
}
function wheel(b,side,z,{track=.88,radius=.36,width=.25,hub=ink.chrome,whitewall=false,spokes=6}={}){
 const x=side*track,y=radius,half=width/2,outer=track+half;
 b.latheX(x,y,z,[[-half,radius*.87],[-half*.68,radius], [half*.68,radius],[half,radius*.87]],ink.rubber,20);
 b.disk([side*(outer+.003),y,z],[side,0,0],radius*.79,whitewall?0xf5f2d7:ink.black,20);
 if(whitewall)b.disk([side*(outer+.007),y,z],[side,0,0],radius*.51,hub,20);
 else{
  b.disk([side*(outer+.007),y,z],[side,0,0],radius*.65,hub,20);
  b.disk([side*(outer+.010),y,z],[side,0,0],radius*.49,ink.black,20);
  for(let i=0;i<spokes;i++){
   const a=i*2*Math.PI/spokes,at=(r,q)=>[side*(outer+.014),y+Math.sin(q)*r,z+Math.cos(q)*r];
   b.polygon([at(radius*.12,a-.25),at(radius*.55,a-.11),at(radius*.55,a+.11),at(radius*.12,a+.25)],hub,[side,0,0]);
  }
 }
 b.disk([side*(outer+.019),y,z],[side,0,0],radius*.28,hub,16);
 b.disk([side*(outer+.023),y,z],[side,0,0],radius*.12,whitewall?ink.light:0x6d7062,12);
 for(let i=0;i<5;i++){const a=i*2*Math.PI/5;b.disk([side*(outer+.024),y+Math.sin(a)*radius*.20,z+Math.cos(a)*radius*.20],[side,0,0],radius*.028,ink.light,5)}
}
function arch(b,side,z,y,outer,inner,x,width,color){
 const count=14;
 for(let i=0;i<count;i++){
  const a=i*Math.PI/count,c=(i+1)*Math.PI/count;
  const at=(xx,r,q)=>[side*xx,y+Math.sin(q)*r,z+Math.cos(q)*r];
  b.polygon([at(x+width/2,outer,a),at(x+width/2,outer,c),at(x+width/2,inner,c),at(x+width/2,inner,a)],color,[side,0,0]);
  b.polygon([at(x-width/2,outer,a),at(x+width/2,outer,a),at(x+width/2,outer,c),at(x-width/2,outer,c)],color,[0,Math.sin((a+c)/2),Math.cos((a+c)/2)]);
 }
}
function pane(b,points,normal,frame=ink.black){
 b.polygon(points,ink.glass,normal);b.line([...points,points[0]],.019,frame,5);
 const high=points.slice(0,2).map(p=>[...p]);
 if(high.length===2)b.line(high,.009,ink.glassLight,4);
}

function explorer(b){
 const yellow=0xdec841,lime=0x9cb83d,green=0x237c43,deepGreen=0x185535,red=0xbd2633,gold=0xe4bf34;
 const rows=[[-2.25,.40,1.12,.83],[-2.10,.34,1.17,.91],[-1.98,.36,1.18,.94],
  [-1.88,.52,1.18,.94],[-1.70,.74,1.18,.94],[-1.45,.83,1.18,.94],[-1.20,.74,1.18,.94],[-1.02,.49,1.18,.94],
  [-.92,.32,1.18,.94],[.83,.32,1.18,.94],[.94,.48,1.18,.94],[1.13,.72,1.18,.94],
  [1.38,.82,1.18,.94],[1.63,.73,1.18,.94],[1.82,.49,1.18,.94],[1.94,.34,1.18,.94],[2.22,.40,1.16,.89]];
 b.hull(rows,yellow,{bottom:ink.black,bevel:.065});
 for(const side of [-1,1]){
  b.side(side,[[-2.15,1.02],[-2.15,1.12],[2.15,1.16],[2.15,1.02]],green,.945);
  b.side(side,[[-2.12,.92],[-2.12,1.025],[2.15,1.025],[2.15,.92]],lime,.947);
  b.line([[side*.965,.36,-.88],[side*.965,.36,.82]],.055,ink.black,8);
  b.line([[side*.960,.58,-.88],[side*.960,.58,.82]],.018,gold,5);
  for(const z of [-1.45,1.38])arch(b,side,z,.39,.45,.40,.928,.07,green);
 }
 // Green bonnet, red tiger stripes, and the black full-width brush guard.
 b.polygon([[-.84,1.185,-2.16],[.84,1.185,-2.16],[.86,1.202,-.78],[-.86,1.202,-.78]],green,[0,1,-.015]);
 for(const side of [-1,1])for(const [z,length,width] of [[-2.0,.43,.16],[-1.55,.32,.14],[-1.06,.28,.14]]){
  b.polygon([[side*.87,1.207,z-width],[side*(.87-length),1.210,z],[side*.87,1.207,z+width*.5]],red,[0,1,0]);
  b.side(side,[[z-width,1.178],[z+.07,1.178],[z+.01,1.02],[z-.06,.98]],red,.950);
 }
 b.bevelBox(0,.63,-2.27,1.85,.22,.16,.045,ink.black);
 b.box(0,.92,-2.265,1.22,.30,.045,deepGreen);
 for(const y of [.82,.91,1.0])b.box(0,y,-2.293,1.19,.018,.018,ink.chrome);
 for(const side of [-1,1]){
  b.box(side*.75,.98,-2.267,.36,.22,.045,ink.light);
  b.box(side*.75,.81,-2.273,.36,.065,.05,ink.amber);
  b.line([[side*.48,.43,-2.45],[side*.48,1.23,-2.45],[side*.84,1.23,-2.39]],.055,ink.black,8);
  b.line([[side*.49,.78,-2.46],[side*.99,.78,-2.35],[side*.98,1.10,-2.35],[side*.49,1.10,-2.46]],.04,ink.black,8);
  b.rod([side*.48,1.20,-2.45],[side*.48,1.20,-2.51],.13,ink.black,16);
  b.disk([side*.48,1.20,-2.517],[0,0,-1],.092,0x808b76,16);
 }
 b.line([[-.49,.48,-2.46],[.49,.48,-2.46]],.055,ink.black,8);
 b.box(0,.55,-2.49,.45,.19,.10,ink.black);b.rod([-.14,.55,-2.56],[.14,.55,-2.56],.065,ink.chrome,10);
 // Four-door cabin with correctly sloped individual glass surfaces.
 const front=-.81,topFront=-.34,rear=2.16,topRear=1.99,sill=1.17,roof=1.89;
 b.polygon([[-.88,sill,front],[-.80,roof,topFront],[.80,roof,topFront],[.88,sill,front]],green,[0,.5,-1]);
 b.polygon([[.88,sill,rear],[.80,roof,topRear],[-.80,roof,topRear],[-.88,sill,rear]],green,[0,.2,1]);
 for(const side of [-1,1]){
  b.polygon([[side*.89,sill,front],[side*.80,roof,topFront],[side*.80,roof,topRear],[side*.89,sill,rear]],green,[side,.12,0]);
  const xx=y=>side*(.89-(y-sill)*.09/(roof-sill)+.008);
  const glass=(coords)=>pane(b,coords.map(([z,y])=>[xx(y),y,z]),[side,.13,0]);
  glass([[-.69,1.25],[-.28,1.80],[.26,1.80],[.26,1.25]]);
  glass([[.37,1.25],[.37,1.80],[1.10,1.80],[1.10,1.25]]);
  glass([[1.22,1.25],[1.22,1.80],[1.91,1.80],[2.06,1.25]]);
  for(const z of [-.73,.31,1.17])b.line([[side*.952,.43,z],[side*.952,1.17,z]],.006,deepGreen,4);
  for(const z of [.12,1.02])b.box(side*.966,1.14,z,.025,.038,.17,ink.black);
  b.rod([side*.89,1.35,-.65],[side*1.035,1.35,-.71],.020,ink.black,6);
  b.bevelBox(side*1.06,1.40,-.70,.13,.20,.22,.035,ink.black);
  b.box(side*1.132,1.40,-.70,.008,.14,.15,ink.glassLight);
  for(const [z,drop] of [[-.28,.33],[.28,.31],[1.16,.36],[1.83,.24]])b.side(side,[[z-.095,1.19],[z+.075,1.19],[z+.05,1.19-drop],[z-.025,1.17-drop],[z-.07,1.12]],red,.957);
  text(b,'04',[side*.955,.96,1.92],.28,.27,[side,0,0],red);
 }
 pane(b,[[-.79,1.27,-.752],[-.73,1.80,-.397],[.73,1.80,-.397],[.79,1.27,-.752]],[0,.55,-1]);
 for(const side of [-1,1])b.line([[side*.10,1.30,-.752],[side*.62,1.34,-.720]],.013,ink.black,5);
 pane(b,[[.78,1.28,2.144],[.73,1.79,2.032],[-.73,1.79,2.032],[-.78,1.28,2.144]],[0,.2,1]);
 b.line([[-.55,1.30,2.157],[.22,1.34,2.147]],.013,ink.black,5);
 // The characteristic raised transparent tour roof is faceted reflective
 // glazing, with a red rear cap and a few thin structural ribs.
 const roofProfile=[[-.80,1.89],[-.61,1.999],[0,2.035],[.61,1.999],[.80,1.89]];
 for(let i=1;i<roofProfile.length;i++){
  const [x0,y0]=roofProfile[i-1],[x1,y1]=roofProfile[i];
  b.polygon([[x0,y0,-.32],[x1,y1,-.32],[x1,y1,1.41],[x0,y0,1.41]],i===2?0x9fae9d:ink.glass,[0,1,0]);
 }
 for(const z of [-.32,.55,1.41])b.line(roofProfile.map(([x,y])=>[x,y+.008,z]),.017,ink.black,5);
 b.bevelBox(0,1.905,1.73,1.62,.09,.65,.035,red);
 for(const x of [-.22,0,.22])b.bevelBox(x,2.003,1.64,.13,.095,.16,.02,ink.light);
 b.bevelBox(0,.54,2.23,1.86,.19,.16,.035,ink.black);
 for(const side of [-1,1]){b.box(side*.81,1.01,2.184,.15,.37,.045,red);b.box(side*.81,.95,2.211,.15,.055,.01,ink.light)}
 b.box(0,.78,2.229,.46,.20,.022,yellow);text(b,'04',[0,.78,2.243],.20,.13,[0,0,1],red);
 b.ellipsoid(.46,1.09,2.187,.10,.044,.012,0x234d8a,12,6);text(b,'FORD',[.46,1.09,2.201],.14,.038,[0,0,1],ink.light);
 text(b,'EXPLORER',[-.49,1.10,2.193],.48,.05,[0,0,1],ink.chrome);
 for(const side of [-1,1])for(const z of [-1.45,1.38])wheel(b,side,z,{track:.86,radius:.39,width:.28,hub:gold,spokes:6});
 return {wheelbase:2.83,wheelCount:4,wheelCenters:[-1,1].flatMap(s=>[-1.45,1.38].map(z=>[s*.86,.39,z])),decals:[
  ...[-1,1].map(s=>({badge:s<0?'jurassicDoorLeft':'jurassicDoorRight',part:s<0?'driver side':'passenger side',position:[s*.960,.977,.19],normal:[s,0,0],maxWidth:1.80,maxHeight:.39})),
  {badge:'jurassicPark',part:'hood',position:[0,1.214,-1.42],normal:[0,1,-.012],up:[0,0,1],maxWidth:.79,maxHeight:.60}
 ]};
}

function thundertank(b){
 const grey=0x91a7b3,light=0xbdced4,shade=0x657d89,dark=0x344a56,red=0xaf2832;
 b.hull([[-2.29,.25,.77,.61],[-1.8,.25,.82,.75],[-.48,.26,.86,.80],[.40,.27,.94,.83],[2.26,.30,.97,.82]],shade,{bottom:dark,bevel:.10});
 // Long rear caterpillars, individual road wheels, and raised tread pads.
 const trackProfile=[[.09,.31],[.22,.71],[.48,.89],[2.16,.89],[2.39,.68],[2.42,.29],[2.17,.035],[.40,.035]];
 for(const side of [-1,1]){
  b.extrudeX(side*1.015,.46,trackProfile,ink.rubber);
  for(const z of [.43,.76,1.09,1.42,1.75,2.08]){
   b.rod([side*.99,.29,z],[side*1.254,.29,z],.204,shade,14);
   b.disk([side*1.261,.29,z],[side,0,0],.151,grey,14);
   b.disk([side*1.266,.29,z],[side,0,0],.075,light,10);
  }
  for(let i=0;i<13;i++){
   const z=.44+i*.137;b.box(side*1.016,.904,z,.475,.042,.102,0x2e383c);
   b.line([[side*.79,.928,z-.035],[side*1.015,.928,z+.022],[side*1.24,.928,z-.035]],.010,0x111b22,4);
   b.box(side*1.016,.032,z,.475,.05,.103,0x313a3e);
  }
  for(const [z,y] of [[.20,.47],[.32,.72],[2.30,.76],[2.41,.49],[2.28,.15]])b.box(side*1.016,y,z,.475,.10,.10,0x303b40);
 }
 // Closed cargo hatch, deep panel seams and the large rear roof crest.
 b.bevelBox(0,1.22,1.35,1.78,.75,1.88,.10,grey);
 b.bevelBox(0,1.605,1.35,1.70,.10,1.78,.03,light);
 for(const side of [-1,1]){
  for(const z of [.65,1.27,1.89])b.side(side,[[z-.23,.99],[z-.23,1.40],[z+.23,1.40],[z+.23,.99]],dark,.897);
  for(const x of [side*.48,side*.55])b.line([[x,1.662,.51],[x,1.662,2.18]],.008,shade,4);
  b.box(side*.65,1.36,2.307,.34,.15,.024,dark);
  b.box(side*.67,1.35,2.324,.18,.035,.01,red);
 }
 b.disk([0,1.666,1.35],[0,1,0],.44,grey,28);
 // Recessed two-seat cockpit between the feline prow and cargo bay.
 b.box(0,.88,.03,1.40,.08,.90,dark);
 for(const side of [-1,1]){
  b.bevelBox(side*.35,1.03,.09,.49,.13,.42,.045,shade);
  b.bevelBox(side*.35,1.23,.28,.49,.42,.13,.045,grey);
  b.box(side*.35,1.25,.205,.36,.27,.014,shade);
  b.box(side*.74,1.02,.02,.13,.31,.95,grey);
  const glass=[[side*.10,1.15,-.44],[side*.11,1.52,-.24],[side*.67,1.49,-.24],[side*.69,1.14,-.44]];
  pane(b,glass,[0,.5,-1],light);
  b.bevelBox(side*.35,1.06,-.36,.49,.15,.18,.025,dark);
  for(let i=0;i<3;i++)b.box(side*.35-.13+i*.12,1.145,-.355,.07,.008,.05,i===1?ink.amber:light);
  b.rod([side*.35,1.12,-.20],[side*.35,1.23,-.12],.014,dark,6);
 }
 // Rounded angular cat prow, narrowed eyes and a shallow mechanical jaw.
 b.hull([[-2.35,.97,1.22,.57],[-2.18,.91,1.35,.73],[-1.75,.88,1.46,.78],[-1.10,.86,1.43,.73],[-.53,.86,1.30,.67]],grey,{bevel:.11});
 b.polygon([[-.59,1.34,-2.14],[-.28,1.42,-1.62],[-.13,1.435,-1.47],[-.35,1.30,-2.16]],dark,[0,.7,-.7]);
 b.polygon([[.59,1.34,-2.14],[.28,1.42,-1.62],[.13,1.435,-1.47],[.35,1.30,-2.16]],dark,[0,.7,-.7]);
 for(const side of [-1,1])b.polygon([[side*.54,1.346,-2.10],[side*.29,1.414,-1.68],[side*.25,1.412,-1.62],[side*.37,1.326,-2.10]],0xc9d7c8,[0,.7,-.7]);
 b.line([[0,1.233,-2.36],[0,1.40,-1.89],[.12,1.467,-1.56],[0,1.45,-1.36]],.015,shade,5);
 const mouth=[[-.60,.44,-2.38],[-.69,.99,-2.38],[.69,.99,-2.38],[.60,.44,-2.38]];
 b.polygon(mouth,dark,[0,0,-1]);
 b.line([[-.65,.98,-2.40],[-.67,.51,-2.43],[-.50,.36,-2.48],[.50,.36,-2.48],[.67,.51,-2.43],[.65,.98,-2.40]],.075,grey,8);
 for(const side of [-1,1]){
  b.rod([side*.51,1.02,-2.41],[side*.43,.48,-2.45],.105,light,10,.012);
  b.rod([side*.20,1.02,-2.42],[side*.18,.72,-2.45],.068,light,10,.008);
  b.rod([side*.30,.41,-2.48],[side*.29,.61,-2.48],.059,light,10,.005);
 }
 // Red running gear supports the two broad claw arms. The wrists and three
 // exposed talons remain distinct from the black front rollers.
 for(const side of [-1,1]){
  b.bevelBox(side*1.04,.39,-1.28,.38,.30,2.27,.07,red);
  b.rod([side*.84,.19,-2.19],[side*1.23,.19,-2.19],.19,ink.rubber,16);
  for(let i=0;i<8;i++)b.box(side*1.036,.367,-2.34+i*.041,.40,.017,.019,0x3d4444);
  b.extrudeX(side*1.055,.55,[[-2.57,.69],[-2.44,1.13],[-1.54,1.17],[-.28,1.01],[.11,.86],[-.09,.62],[-1.58,.68]],grey);
  b.extrudeX(side*1.055,.49,[[-2.48,1.139],[-1.55,1.19],[-.29,1.031],[-.07,.94],[-1.52,1.10]],light);
  b.rod([side*.81,.91,-.10],[side*1.36,.91,-.10],.235,grey,16);
  b.disk([side*1.367,.91,-.10],[side,0,0],.184,light,16);
  b.side(side,[[-.23,.84],[-.23,.91],[.03,.91],[.03,.84]],shade,1.372);
  for(let i=0;i<3;i++){
   const x=side*(.87+i*.18);
   b.line([[x,1.14,-2.43],[x,.72,-2.58]],.010,shade,4);
   b.rod([x,.73,-2.53],[x,.39,-2.60],.064,light,8,.006);
  }
 }
 return {wheelbase:3.48,trackCount:2,wheelCount:14,decals:[
  {badge:'thundercats',part:'rear cargo roof hatch',position:[0,1.675,1.35],normal:[0,1,0],up:[0,0,1],maxWidth:.80,maxHeight:.80}
 ]};
}

function benny(b){
 const yellow=0xf4b52f,gold=0xd98a24,pale=0xcbe4df,cream=0xf7f1d6,brown=0x7c574a,black=0x252633;
 b.hull([[-1.54,.34,.82,.46],[-1.31,.32,1.04,.62],[-.99,.58,1.12,.66],[-.66,.37,1.10,.68],[-.40,.29,1.11,.66],
  [-.18,.29,1.13,.65],[.75,.29,1.17,.69],[.99,.60,1.17,.68],[1.25,.38,1.15,.64],[1.46,.36,1.05,.56]],yellow,
  {bottom:gold,bevel:.11,opening:{near:-.18,far:.75,halfWidth:.54}});
 // A rounded beetle-like bonnet slopes into the grin; the rear cockpit stays
 // genuinely open instead of hiding the seats under a yellow cap.
 b.ellipsoid(0,1.04,-.76,.65,.43,.86,yellow,20,10);
 b.box(0,.52,.34,1.09,.08,.95,brown);
 b.bevelBox(0,.70,.58,.98,.18,.49,.08,brown);
 b.bevelBox(0,.94,.89,1.02,.42,.15,.09,brown);
 for(let i=0;i<5;i++)b.line([[-.40+i*.20,.77,.36],[-.40+i*.20,.78,.76],[-.40+i*.20,1.08,.82]],.010,0x513e39,4);
 const rim=Array.from({length:25},(_,i)=>{const a=i*Math.PI*2/24;return [Math.cos(a)*.61,1.153+Math.sin(a)*.015,.30+Math.sin(a)*.73]});
 b.line(rim,.038,pale,8);
 for(const side of [-1,1]){
  // Tall curving black fenders and a continuous low running board.
  for(const z of [-1.01,.99])arch(b,side,z,.35,.48,.365,.72,.30,black);
  b.line([[side*.82,.39,-.64],[side*.86,.32,-.22],[side*.86,.32,.22],[side*.82,.40,.62]],.085,black,8);
  for(const z of [-1.01,.99])wheel(b,side,z,{track:.73,radius:.35,width:.25,hub:yellow,whitewall:true});
  for(let row=0;row<3;row++)for(let col=0;col<5;col++)if((row+col)%2===0)b.side(side,[[-.34+col*.12,.64+row*.105],[-.22+col*.12,.64+row*.105],[-.22+col*.12,.745+row*.105],[-.34+col*.12,.745+row*.105]],black,.674);
  b.line([[side*.672,.48,-.43],[side*.672,1.05,-.40],[side*.672,1.09,.43],[side*.672,.45,.44]],.007,gold,4);
  b.ellipsoid(side*.688,1.03,.36,.021,.035,.12,pale,12,6);
  // His eyes are the two large headlights, with pupils looking ahead.
  b.ellipsoid(side*.66,1.25,-1.08,.26,.28,.18,black,16,8);
  b.ellipsoid(side*.66,1.25,-1.207,.228,.246,.070,cream,16,8);
  b.ellipsoid(side*.66-.035,1.25,-1.267,.094,.145,.024,0x181820,16,8);
  b.ellipsoid(side*.66-.054,1.315,-1.291,.031,.047,.009,ink.light,12,6);
  const brow=Array.from({length:12},(_,i)=>{const a=.13+i*Math.PI*.84/11;return [side*.66+Math.cos(a)*.231,1.25+Math.sin(a)*.249,-1.247]});
  b.line(brow,.013,pale,5);
 }
 b.polygon([[-.08,1.435,-.83],[.02,1.448,-.75],[.08,1.355,-1.20],[.045,1.331,-1.25]],pale,[0,.8,-.4]);
 // Broad white teeth follow the curved mouth instead of a square grille.
 const mouthPoint=(x,y)=>[x,y,-1.603-.085*(1-(x/.65)**2)];
 const top=x=>.855-.105*(1-(x/.65)**2),bottom=x=>.61-.07*(1-(x/.65)**2);
 const contour=[...Array.from({length:13},(_,i)=>mouthPoint(-.65+i*1.30/12,top(-.65+i*1.30/12)+.025)),
  ...Array.from({length:13},(_,i)=>mouthPoint(.65-i*1.30/12,bottom(.65-i*1.30/12)-.018))];
 b.polygon(contour,black,[0,0,-1]);
 for(let i=0;i<8;i++){
  const x0=-.63+i*1.26/8+.008,x1=-.63+(i+1)*1.26/8-.008;
  b.polygon([mouthPoint(x0,bottom(x0)),mouthPoint(x0,top(x0)),mouthPoint(x1,top(x1)),mouthPoint(x1,bottom(x1))],cream,[0,0,-1]);
 }
 b.line(Array.from({length:13},(_,i)=>{const x=-.63+i*1.26/12;const p=mouthPoint(x,(top(x)+bottom(x))/2);p[2]-=.006;return p}),.006,0x76584d,4);
 b.line([[-.85,.48,-1.61],[-.59,.46,-1.73],[0,.44,-1.79],[.59,.46,-1.73],[.85,.48,-1.61]],.065,pale,10);
 for(const side of [-1,1])b.ellipsoid(side*.65,.52,-1.737,.063,.17,.065,pale,12,8);
 // Open steering wheel, meter flag, rear spare and named cream plate.
 const wheelCenter=new T.Vector3(-.29,1.25,-.13),normal=new T.Vector3(0,.45,-1).normalize(),u=new T.Vector3(1,0,0),v=normal.clone().cross(u);
 const point=a=>wheelCenter.clone().addScaledVector(u,Math.cos(a)*.17).addScaledVector(v,Math.sin(a)*.17).toArray();
 b.line(Array.from({length:21},(_,i)=>point(i*Math.PI/10)),.018,black,6);
 for(let i=0;i<3;i++)b.rod(wheelCenter.toArray(),point(i*Math.PI*2/3),.009,black,5);
 b.rod([-.29,.83,-.33],wheelCenter.toArray(),.02,black,6);
 b.box(.54,1.25,-.11,.018,.23,.018,ink.chrome);b.box(.59,1.37,-.11,.14,.15,.022,ink.red);
 b.rod([0,1.08,1.41],[0,1.08,1.62],.36,black,20);b.disk([0,1.08,1.629],[0,0,1],.195,yellow,20);b.disk([0,1.08,1.636],[0,0,1],.135,pale,20);
 b.line([[-.73,.47,1.49],[-.52,.44,1.63],[.52,.44,1.63],[.73,.47,1.49]],.055,pale,8);
 for(const side of [-1,1])b.ellipsoid(side*.52,.49,1.653,.054,.13,.048,pale,12,6);
 b.box(0,.61,1.557,.46,.22,.027,pale);b.box(0,.61,1.577,.421,.18,.012,cream);text(b,'BENNY',[0,.61,1.586],.36,.122,[0,0,1],ink.red);
 b.rod([.53,.29,1.24],[.63,.29,1.59],.048,ink.chrome,10);b.disk([.635,.29,1.601],[0,0,1],.034,ink.black,10);
 return {wheelbase:2,wheelCount:4,wheelCenters:[-1,1].flatMap(s=>[-1.01,.99].map(z=>[s*.73,.35,z])),decals:[
  {badge:'bennyPlate',part:'rear name plate',position:[0,.61,1.594],normal:[0,0,1],maxWidth:.405,maxHeight:.171}
 ]};
}

function mystery(b){
 const blue=0x4dabc3,blueDark=0x327d99,green=0xa1c83e,greenDark=0x7f9e2c,orange=0xe5822d;
 b.hull([[-2.25,.37,1.18,.91],[-2.07,.31,1.20,1.0],[-1.94,.39,1.20,1.01],[-1.78,.63,1.20,1.01],
  [-1.47,.80,1.20,1.01],[-1.16,.64,1.20,1.01],[-.98,.35,1.20,1.01],[-.84,.31,1.20,1.01],
  [.84,.31,1.20,1.01],[.98,.36,1.20,1.01],[1.18,.66,1.20,1.01],[1.46,.80,1.20,1.01],
  [1.75,.64,1.20,1.01],[1.94,.35,1.20,1.01],[2.20,.37,1.20,.94]],blue,{bottom:blueDark,bevel:.08});
 const front=-2.22,roofFront=-1.91,rear=2.17,roofRear=2.08,sill=1.17,roof=2.15;
 b.polygon([[-.94,sill,front],[-.91,roof,roofFront],[.91,roof,roofFront],[.94,sill,front]],blue,[0,.3,-1]);
 b.polygon([[.96,sill,rear],[.91,roof,roofRear],[-.91,roof,roofRear],[-.96,sill,rear]],blue,[0,.1,1]);
 b.bevelBox(0,2.145,.09,1.84,.13,4.05,.055,blue);
 for(const side of [-1,1]){
  b.polygon([[side*.96,sill,front],[side*.91,roof,roofFront],[side*.91,roof,roofRear],[side*.96,sill,rear]],blue,[side,.05,0]);
  const xx=y=>side*(.96-(y-sill)*.05/(roof-sill)+.009);
  pane(b,[[-2.08,1.35],[-1.84,2.01],[-.93,2.01],[-.93,1.35]].map(([z,y])=>[xx(y),y,z]),[side,.05,0],blueDark);
  b.line([[side*.975,1.32,-.85],[side*.975,2.08,-.85]],.010,blueDark,4);
  b.line([[side*1.02,.42,-.90],[side*1.02,1.19,-.86]],.008,blueDark,4);
  b.line([[side*.970,1.25,.33],[side*.950,2.08,.33]],.006,blueDark,4);
  b.box(side*1.028,1.19,-1.05,.025,.045,.18,ink.chrome);
  // The famous green painted sign field has softened, uneven corners.
  b.side(side,[[-.74,1.26],[-.80,1.52],[-.53,1.89],[1.68,1.93],[1.96,1.61],[1.76,1.20],[.10,1.14]],green,.984);
  b.side(side,[[-2.16,.98],[-2.16,1.16],[-1.88,1.14],[-1.65,.99],[-1.27,.95],[-.97,1.08],[-.77,1.04],[-.72,.82],[-1.03,.81],[-1.40,.79],[-1.75,.84]],green,1.025);
  b.side(side,[[.72,.82],[.74,1.05],[1.02,1.09],[1.38,.96],[1.73,.99],[2.16,1.15],[2.16,.96],[1.78,.82],[1.39,.80],[1.06,.88]],green,1.025);
  b.line([[side*1.035,.36,-.85],[side*1.035,.36,.84]],.035,blueDark,6);
  b.rod([side*.96,1.50,-2.02],[side*1.10,1.50,-2.04],.018,ink.chrome,6);
  b.bevelBox(side*1.12,1.55,-2.04,.11,.21,.15,.02,ink.chrome);
  b.box(side*1.179,1.55,-2.04,.008,.155,.10,ink.glassLight);
  for(const z of [-1.47,1.46])wheel(b,side,z,{track:.91,radius:.37,width:.24,hub:orange,spokes:5});
 }
 // Split sloped windshield, spare cover/flower, and round headlamps.
 for(const side of [-1,1]){
  pane(b,[[side*.055,1.40,-2.160],[side*.055,2.02,-1.963],[side*.80,2.02,-1.963],[side*.83,1.40,-2.160]],[0,.3,-1],blueDark);
  b.line([[side*.12,1.41,-2.175],[side*.64,1.46,-2.156]],.012,ink.black,5);
  b.rod([side*.77,.97,-2.234],[side*.77,.97,-2.286],.145,ink.chrome,16);
  b.disk([side*.77,.97,-2.291],[0,0,-1],.107,0xffedb7,16);
  b.box(side*.79,.73,-2.267,.19,.065,.028,orange);
 }
 b.polygon([[-.91,.78,-2.244],[-.91,1.19,-2.244],[.91,1.19,-2.244],[.91,.78,-2.244]],green,[0,0,-1]);
 // Small lamps stay in front of this painted stripe.
 for(const side of [-1,1]){b.disk([side*.77,.97,-2.296],[0,0,-1],.142,ink.chrome,16);b.disk([side*.77,.97,-2.300],[0,0,-1],.107,0xffedb7,16)}
 b.rod([0,1.08,-2.24],[0,1.08,-2.35],.37,blueDark,24);b.disk([0,1.08,-2.358],[0,0,-1],.345,green,24);
 b.bevelBox(0,.47,-2.29,2.06,.17,.15,.04,ink.chrome);
 b.bevelBox(0,.47,2.25,2.07,.17,.15,.04,ink.chrome);
 // Rear door glass, seams, hinges, lamps and a small green plate.
 for(const side of [-1,1]){
  pane(b,[[side*.10,1.40,2.159],[side*.10,1.97,2.105],[side*.79,1.97,2.105],[side*.82,1.40,2.159]],[0,.08,1],blueDark);
  b.box(side*.89,.94,2.20,.14,.31,.035,ink.red);b.box(side*.89,.85,2.223,.14,.05,.012,orange);
  for(const y of [.71,1.25])b.box(side*.91,y,2.205,.10,.065,.023,ink.chrome);
 }
 b.line([[0,.58,2.225],[0,2.06,2.119]],.008,blueDark,4);
 b.box(.10,1.24,2.189,.04,.12,.024,ink.chrome);
 b.box(0,.74,2.226,.43,.20,.024,greenDark);
 return {wheelbase:2.93,wheelCount:4,wheelCenters:[-1,1].flatMap(s=>[-1.47,1.46].map(z=>[s*.91,.37,z])),decals:[
  ...[-1,1].flatMap(s=>[
   {badge:'mysteryMachine',part:s<0?'driver side title':'passenger side title',position:[s*.997,1.54,.57],normal:[s,0,0],maxWidth:2.18,maxHeight:.62},
   {badge:'mysteryFlower',part:s<0?'driver door flower':'passenger door flower',position:[s*1.035,1.025,-1.61],normal:[s,0,0],maxWidth:.33,maxHeight:.33},
   {badge:'mysteryFlower',part:s<0?'driver rear flower':'passenger rear flower',position:[s*1.035,1.04,1.91],normal:[s,0,0],maxWidth:.31,maxHeight:.31}
  ]),
  {badge:'mysteryFlower',part:'front spare cover',position:[0,1.08,-2.366],normal:[0,0,-1],maxWidth:.53,maxHeight:.53}
 ]};
}

const builders={'jurassic-explorer':explorer,thundertank,'benny-cab':benny,'mystery-machine':mystery};
const names={'jurassic-explorer':'Jurassic Park Ford Explorer',thundertank:'ThunderCats Thundertank','benny-cab':'Benny the Cab','mystery-machine':'The Mystery Machine'};
export function createGarageLegendAModel(id,material){
 if(!Object.hasOwn(builders,id))throw new RangeError('Unknown garage legend: '+id);
 const root=new T.Group();root.name=names[id];root.rotation.order='YXZ';
 const b=garageLegendGeometry(material),details=builders[id](b);b.finish(root);
 root.userData.garageLegendId=id;root.userData.garageLegendDecals=details.decals;
 root.userData.wheelbase=details.wheelbase;root.userData.wheelCount=details.wheelCount;
 if(details.wheelCenters)root.userData.wheelCenters=details.wheelCenters;
 if(details.trackCount)root.userData.trackCount=details.trackCount;
 return root;
}
