import * as T from './vendor/three.module.min.js';
import {metalwork,wheels} from './movie-vehicles.mjs';
import {addVehicleBadges} from './vehicle-badges.mjs';

// Static, lightweight television tributes. The front is local -Z and tire
// contact is y=0. Body parts and lamps join one vertex-colored mesh; the
// Party Wagon's four sourced markings share the small vehicle-badge atlas.
// Party Wagon silhouette: https://super7.com/products/tmnt-ultimates-party-wagon
// KITT body/scanner: https://www.kittstillrocks.com/screen-used-kitt-available-for-rent/
// Plate reference: https://knightriderhistorians.com/
const glyphs={
 T:['111','010','010','010','010'],U:['101','101','101','101','111'],
 R:['110','101','110','101','101'],L:['100','100','100','100','111'],
 E:['111','100','110','100','111'],S:['111','100','111','001','111'],
 M:['101','111','111','101','101'],N:['101','111','111','111','101'],
 K:['101','101','110','101','101'],I:['111','010','010','010','111'],
 G:['111','100','101','101','111'],H:['101','101','111','101','101']
};
function letters(b,text,p,w,h,normal,ink){
 const u=[normal[2],0,-normal[0]],step=w/(text.length*4-1),dy=h/5;
 for(let k=0;k<text.length;k++)for(let row=0;row<5;row++)for(let col=0;col<3;col++){
  if(glyphs[text[k]]?.[row]?.[col]!=='1')continue;
  const x=-w/2+(k*4+col)*step,y=h/2-row*dy;
  const at=(xx,yy)=>[p[0]+u[0]*xx,p[1]+yy,p[2]+u[2]*xx];
  b.polygon([at(x,y),at(x+step*.84,y),at(x+step*.84,y-dy*.82),at(x,y-dy*.82)],ink,normal);
 }
}
function hull(b,rows,ink,bottom=ink){
 const rings=rows.map(([z,lo,hi,w])=>[
  [-w+.07,lo,z],[w-.07,lo,z],[w,lo+.055,z],[w,hi-.09,z],
  [w-.055,hi,z],[-w+.055,hi,z],[-w,hi-.09,z],[-w,lo+.055,z]
 ]);
 for(let k=1;k<rings.length;k++)for(let i=0;i<8;i++){
  const j=(i+1)%8;b.quad(rings[k-1][i],rings[k-1][j],rings[k][j],rings[k][i],i===0?bottom:ink);
 }
 b.polygon(rings[0],ink,[0,0,-1]);b.polygon(rings.at(-1),ink,[0,0,1]);
}

function turtleVan(b){
 const yellow=0xeebf31,light=0xf6d253,green=0x53942d,lime=0x75aa3b,deep=0x315a24;
 const orange=0xe36a24,red=0xc9382c,black=0x232b2b,glass=0x3d6972,metal=0x929a8a;
 // Chunky cab-over van with open wheel arches and a broad yellow cargo body.
 hull(b,[[-2.30,.40,1.21,1.03],[-1.95,.32,1.25,1.08],[-1.79,.55,1.25,1.08],
  [-1.62,.78,1.25,1.08],[-1.35,.91,1.25,1.08],[-1.08,.78,1.25,1.08],[-.88,.49,1.25,1.08],
  [-.80,.31,1.25,1.08],[.80,.31,1.25,1.08],[.88,.49,1.25,1.08],[1.08,.78,1.25,1.08],
  [1.35,.91,1.25,1.08],[1.62,.78,1.25,1.08],[1.79,.55,1.25,1.08],[1.95,.33,1.25,1.08],[2.28,.42,1.25,1.03]],yellow,deep);
 const cabN=-2.23,roofN=-1.90,back=2.22,base=1.20,roof=2.18;
 b.polygon([[-1.02,base,cabN],[-.96,roof,roofN],[.96,roof,roofN],[1.02,base,cabN]],green,[0,.30,-1]);
 b.polygon([[-.96,roof,roofN],[-.96,roof,back],[.96,roof,back],[.96,roof,roofN]],green,[0,1,0]);
 b.polygon([[1.03,base,back],[.96,roof,back],[-.96,roof,back],[-1.03,base,back]],yellow,[0,0,1]);
 for(const side of [-1,1]){
  b.polygon([[side*1.03,base,cabN],[side*.96,roof,roofN],[side*.96,roof,back],[side*1.03,base,back]],yellow,[side,0,0]);
  b.side(side,[[-2.08,1.34],[-1.83,2.06],[-.94,2.06],[-.94,1.34]],glass,1.035);
  b.side(side,[[-.77,1.63],[-.77,1.99],[.70,1.99],[.70,1.63]],deep,1.035);
  b.side(side,[[-.71,1.68],[-.71,1.94],[.64,1.94],[.64,1.68]],glass,1.039);
  // The original title artwork sits below the window, ahead of the stowed
  // equipment, without retaining the former block-letter substitute.
  b.line([[side*1.088,.43,-.77],[side*1.088,.43,.76]],.035,deep);
  b.line([[side*1.048,1.30,-.86],[side*1.048,2.13,-.86]],.014,green);
  b.box(side*1.086,1.26,-1.00,.035,.06,.20,deep);
  b.rod([side*1.04,1.48,-1.91],[side*1.19,1.48,-1.91],.027,orange);
  b.box(side*1.22,1.52,-1.91,.12,.23,.18,orange);
  // Stowed side accessories remain decorative and do not articulate.
  b.box(side*1.10,1.15,1.86,.11,.54,.32,orange);
  b.rod([side*1.15,1.26,1.62],[side*1.15,1.26,2.16],.065,red,10);
 }
 // The broad windshield sits outside the sloped green cab, not inside it.
 b.polygon([[-.85,1.39,-2.181],[-.84,2.045,-1.960],[.84,2.045,-1.960],[.85,1.39,-2.181]],glass,[0,.3,-1]);
 b.line([[0,1.38,-2.194],[0,2.06,-1.965]],.030,green);
 b.line([[-.91,2.10,-1.970],[.91,2.10,-1.970]],.065,lime);
 b.box(0,1.13,-2.315,1.79,.23,.065,green);
 // The licensed Party Wagon carries a circular shell medallion on its nose.
 b.rod([0,1.12,-2.29],[0,1.12,-2.358],.269,green,24);
 b.box(0,.70,-2.34,1.76,.36,.10,deep);
 // Angled cream teeth make the characteristic grinning front grille.
 for(let j=0;j<10;j++){
  const xx=-.70+j*.155,tilt=Math.abs(xx)*.06;
  b.polygon([[xx,.82-tilt,-2.397],[xx+.11,.82-tilt,-2.397],[xx+.10,.60+tilt,-2.397],[xx+.02,.60+tilt,-2.397]],light,[0,0,-1]);
 }
 for(const side of [-1,1]){
  b.rod([side*.82,.97,-2.32],[side*.82,.97,-2.42],.15,orange,16);
  b.disk([side*.82,.97,-2.427],[0,0,-1],.11,0xffefae,16);
  b.box(side*.92,1.12,2.255,.13,.32,.06,red);
  b.box(side*.92,.98,2.28,.13,.06,.025,orange);
 }
 b.box(0,.42,-2.43,2.21,.20,.18,green);b.box(0,.42,2.33,2.20,.19,.17,green);
 b.rod([-.31,.50,-2.55],[.31,.50,-2.55],.10,orange,12);
 b.box(0,.55,-2.55,.12,.11,.08,metal);
 wheels(b,{halfTrack:1.035,front:-1.35,rear:1.35,radius:.43,hub:lime});
 // Faceted shell with longitudinal hexagonal scutes, following the licensed
 // cartoon roof. Its footprint and height remain those of the existing van.
 const ring=(scale,height)=>Array.from({length:16},(_,i)=>{
  const a=i*Math.PI/8;return [Math.cos(a)*1.05*scale,height,.23+Math.sin(a)*1.94*scale];
 });
 const rings=[ring(1,2.17),ring(.88,2.38),ring(.49,2.55)];
 for(let j=1;j<rings.length;j++)for(let i=0;i<16;i++){
  const k=(i+1)%16;b.quad(rings[j-1][i],rings[j-1][k],rings[j][k],rings[j][i],j===1?green:lime);
 }
 b.polygon(rings[2],green,[0,1,0]);
 b.line([...rings[0],rings[0][0]],.020,deep);
 const shellPoint=(x,z)=>{
  const angle=Math.atan2((z-.23)/1.94,x/1.05),sector=((angle%(Math.PI/8))+Math.PI/8)%(Math.PI/8);
  const rim=Math.cos(Math.PI/16)/Math.cos(sector-Math.PI/16),r=Math.hypot(x/1.05,(z-.23)/1.94)/rim;
  const y=r<=.49?2.55:r<=.88?2.55-(r-.49)*.17/.39:2.38-(Math.min(r,1)-.88)*.21/.12;
  return [x,y+.019,z];
 };
 const shellLine=(points,radius)=>{
  const path=[shellPoint(...points[0])];
  for(let i=1;i<points.length;i++)for(let step=1;step<=3;step++){
   const t=step/3;path.push(shellPoint(points[i-1][0]+(points[i][0]-points[i-1][0])*t,points[i-1][1]+(points[i][1]-points[i-1][1])*t));
  }
  b.line(path,radius,deep,5);
 };
 for(const center of [-.86,.23,1.32]){
  const hex=[[0,center-.545],[.40,center-.30],[.40,center+.30],[0,center+.545],[-.40,center+.30],[-.40,center-.30]];
  shellLine([...hex,hex[0]],.018);
  for(const side of [-1,1])for(const offset of [-.30,.30]){
   const z=center+offset,endZ=z+Math.sign(offset)*.10;
   const outerX=.95*1.05*Math.sqrt(Math.max(0,1-((endZ-.23)/1.94)**2));
   shellLine([[side*.40,z],[side*(.40+outerX)/2,z+Math.sign(offset)*.045],[side*outerX,endZ]],.016);
  }
 }
 // Yellow roof scoop, orange lamps and two closed rear equipment pods.
 b.box(0,2.58,-.63,.91,.24,.63,yellow);b.box(0,2.62,-.965,.71,.095,.035,deep);
 for(const x of [-.76,.76]){
  b.box(x,2.26,-1.63,.28,.18,.25,orange);
  b.rod([x,2.34,.98],[x,2.34,1.87],.14,orange,12);
  b.disk([x,2.34,1.88],[0,0,1],.105,red,12);
 }
 b.box(0,1.80,2.238,1.54,.44,.035,deep);b.box(0,1.80,2.261,1.37,.31,.02,glass);
 b.rod([0,1.08,2.31],[0,1.08,2.58],.44,black,20);
 b.disk([0,1.08,2.588],[0,0,1],.31,lime,16);
 b.disk([0,1.08,2.594],[0,0,1],.18,deep,12);
}

function kitt(b){
 const black=0x141a20,body=0x1e252c,edge=0x303941,glass=0x3d525e,trim=0x343b40;
 const red=0xe22c35,smoke=0x23242b;
 // Long low wedge, narrow front bumper, and cut-away Trans Am wheel arches.
 hull(b,[[-2.44,.31,.66,.83],[-2.22,.25,.79,.94],[-1.90,.24,.86,.96],[-1.78,.45,.88,.96],
  [-1.64,.66,.90,.96],[-1.44,.73,.91,.96],[-1.23,.67,.92,.96],[-1.04,.45,.93,.96],[-.95,.23,.93,.96],
  [.90,.23,.95,.97],[1.02,.47,.96,.98],[1.18,.68,.97,.98],[1.37,.74,.97,.98],[1.59,.67,.97,.98],
  [1.78,.46,.96,.98],[1.88,.25,.94,.97],[2.33,.33,.87,.91]],body,black);
 const front=-.96,roofN=-.44,roofS=.48,rear=1.70,lo=.91,top=1.36;
 b.polygon([[-.87,lo,front],[-.72,top,roofN],[.72,top,roofN],[.87,lo,front]],black,[0,.5,-1]);
 b.polygon([[-.72,top,roofN],[-.72,top,roofS],[.72,top,roofS],[.72,top,roofN]],black,[0,1,0]);
 b.polygon([[.87,.93,rear],[.72,top,roofS],[-.72,top,roofS],[-.87,.93,rear]],black,[0,.5,1]);
 for(const side of [-1,1]){
  b.polygon([[side*.88,lo,front],[side*.72,top,roofN],[side*.72,top,roofS],[side*.88,.93,rear]],black,[side,0,0]);
  b.polygon([[side*.883,.974,-.84],[side*.754,1.285,-.405],[side*.754,1.285,.35],[side*.883,.974,.63]],glass,[side,.25,0]);
  b.polygon([[side*.883,.979,.73],[side*.755,1.285,.455],[side*.883,.979,1.54]],glass,[side,.25,0]);
  b.line([[side*.892,.974,-.88],[side*.892,.974,1.56]],.013,edge);
  b.line([[side*.977,.83,-.87],[side*.977,.83,.73]],.012,trim);
  b.line([[side*.977,.30,-.93],[side*.977,.30,.90]],.033,black);
  b.line([[side*.976,.31,.78],[side*.976,.90,.78]],.010,black);
  b.box(side*.976,.86,.54,.018,.035,.18,edge);
  b.box(side*1.012,.97,-.78,.14,.10,.20,black);
  // Thin hood lines and closed pop-up headlight lids.
  b.polygon([[side*.31,.814,-2.14],[side*.78,.814,-2.14],[side*.78,.871,-1.87],[side*.31,.871,-1.87]],edge,[0,1,-.1]);
  b.polygon([[side*.325,.819,-2.125],[side*.765,.819,-2.125],[side*.765,.870,-1.885],[side*.325,.870,-1.885]],black,[0,1,-.1]);
 }
 // Windshield and fastback panes are just above their structural slopes.
 b.polygon([[-.795,.970,-.904],[-.682,1.315,-.489],[.682,1.315,-.489],[.795,.970,-.904]],glass,[0,.5,-1]);
 b.polygon([[-.686,1.319,.555],[.686,1.319,.555],[.807,.983,1.608],[-.807,.983,1.608]],glass,[0,.5,1]);
 for(const side of [-1,1])b.polygon([[side*.07,1.367,-.36],[side*.65,1.367,-.36],[side*.65,1.367,.37],[side*.07,1.367,.37]],glass,[0,1,0]);
 b.line([[0,1.378,-.40],[0,1.378,.44]],.034,black);
 b.line([[-.66,1.374,.42],[.66,1.374,.42]],.025,edge);
 // Distinctive red scanner is static, with no added light or animation loop.
 b.box(0,.60,-2.452,1.43,.13,.035,black);
 b.box(0,.615,-2.477,.72,.055,.016,0x712331);
 for(let i=0;i<8;i++)b.box(-.3075+i*.088,.615,-2.488,.071,.041,.011,i===3||i===4?0xff5a4b:red);
 for(const side of [-1,1]){
  for(const xx of [.52,.73])b.box(side*xx,.405,-2.455,.15,.085,.015,0xd4d7cd);
  b.box(side*.87,.43,-2.39,.08,.056,.07,0xcb7b31);
  b.box(side*.58,.69,2.346,.52,.16,.022,smoke);
  for(const z of [1.79,2.14])b.box(side*.64,.973,z,.085,.115,.09,black);
 }
 b.box(0,1.055,2.04,1.88,.075,.35,black);
 b.box(0,.48,2.35,1.88,.12,.10,black);
 b.box(0,.69,2.362,.48,.19,.015,0x1f365c);
 letters(b,'KNIGHT',[0,.69,2.374],.405,.095,[0,0,1],0xdec95c);
 wheels(b,{halfTrack:.885,front:-1.44,rear:1.37,radius:.32,hub:0x485056});
 for(const side of [-1,1])for(const z of [-1.44,1.37]){
  b.disk([side*1.018,.32,z],[side,0,0],.226,black,20);
  b.disk([side*1.021,.32,z],[side,0,0],.08,0x454e54,16);
 }
}

export function createHiddenTvVehicle(profile,material){
 if(profile!=='Turtle van'&&profile!=='KITT')throw new RangeError('Unknown hidden television vehicle: '+profile);
 const root=new T.Group();root.name=profile;root.rotation.order='YXZ';
 const builder=metalwork(material);
 if(profile==='Turtle van')turtleVan(builder);else kitt(builder);
 builder.finish(root);
 if(profile==='Turtle van')addVehicleBadges(root,[
  {badge:'tmnt-shell',part:'front shell medallion',position:[0,1.12,-2.364],normal:[0,0,-1],maxWidth:.52,maxHeight:.52},
  ...[-1,1].map(side=>({badge:'tmnt-logo',part:side<0?'driver side title':'passenger side title',position:[side*1.098,1.19,.95],normal:[side,0,0],maxWidth:1.25,maxHeight:.36})),
  {badge:'tmnt-turtle-power',part:'rear spare cartoon',position:[0,1.08,2.604],normal:[0,0,1],maxWidth:.53,maxHeight:.43}
 ]);
 return root;
}
