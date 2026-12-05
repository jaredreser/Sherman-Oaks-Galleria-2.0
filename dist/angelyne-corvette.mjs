import * as T from './vendor/three.module.min.js';
import {metalwork,wheels} from './movie-vehicles.mjs';
import {angelyneCorvetteSpec} from './angelyne-corvette-plan.mjs';

// Silhouette follows Chevrolet's official 1985 Corvette heritage drawings:
// a long low wedge, closed pop-up lights, targa roof, glass hatch, four round
// rear lamps and turbine-style silver wheels. Color and plate are the tribute.
// All surfaces and lettering share one mesh/material, with no image assets.
const ink={pink:0xf43e98,lightPink:0xff70b4,deepPink:0xc92878,edgePink:0xe72f89,
 dark:0x20262d,glass:0x263c4a,reflection:0x68828e,black:0x141b21,
 silver:0xc3ccd1,chrome:0xe0e6e7,steel:0x85939a,white:0xfff5df,
 red:0xce243d,redLight:0xf75668,amber:0xf4a642,plate:0xfff9e6,blue:0x163566};
const glyphs={
 A:['01110','10001','10001','11111','10001','10001','10001'],
 C:['01111','10000','10000','10000','10000','10000','01111'],
 E:['11111','10000','10000','11110','10000','10000','11111'],
 F:['11111','10000','10000','11110','10000','10000','10000'],
 G:['01111','10000','10000','10111','10001','10001','01111'],
 I:['11111','00100','00100','00100','00100','00100','11111'],
 L:['10000','10000','10000','10000','10000','10000','11111'],
 N:['10001','11001','11001','10101','10011','10011','10001'],
 O:['01110','10001','10001','10001','10001','10001','01110'],
 R:['11110','10001','10001','11110','10100','10010','10001'],
 T:['11111','00100','00100','00100','00100','00100','00100'],
 V:['10001','10001','10001','10001','10001','01010','00100'],
 Y:['10001','10001','01010','00100','00100','00100','00100']
};
function lettering(b,text,y,z,width,height,front,color){
 const direction=front?-1:1,sx=width/(text.length*6-1),sy=height/7;
 for(const [index,ch] of [...text].entries()){
  const rows=glyphs[ch];if(!rows)throw new RangeError('Unsupported Corvette lettering: '+ch);
  for(let row=0;row<7;row++){
   let start=-1;
   for(let column=0;column<=5;column++){
    if(rows[row][column]==='1'){if(start<0)start=column;continue}
    if(start<0)continue;
    const x0=-width/2+(index*6+start)*sx,x1=-width/2+(index*6+column)*sx;
    const y1=y+height/2-row*sy,y0=y1-sy*.97;
    b.polygon([[direction*x0,y0,z],[direction*x1,y0,z],[direction*x1,y1,z],[direction*x0,y1,z]],color,[0,0,direction]);
    start=-1;
   }
  }
 }
}
function plate(b,spec){
 const direction=spec.front?-1:1,[,y,z]=spec.center;
 b.box(0,y,z-direction*.018,.55,.23,.030,ink.silver);
 b.box(0,y,z-direction*.004,.518,.202,.006,ink.plate);
 lettering(b,angelyneCorvetteSpec.plate,y-.012,z,.461,.104,spec.front,ink.blue);
 lettering(b,'CALIFORNIA',y+.071,z,.235,.029,spec.front,ink.red);
 for(const x of [-.230,.230])b.disk([x,y+.073,z+direction*.001],[0,0,direction],.0065,ink.steel,8);
}
function shell(b){
 // Genuine wheel cut-ups keep the arches open above the actual four tires.
 const rows=[[-2.23,.30,.50,.72],[-2.12,.25,.57,.81],[-1.94,.24,.70,.87],
  [-1.73,.32,.77,.895],[-1.51,.55,.80,.905],[-1.25,.665,.81,.905],
  [-.99,.55,.81,.905],[-.77,.31,.80,.90],[-.67,.24,.80,.90],
  [.62,.24,.80,.90],[.74,.31,.80,.90],[.95,.56,.83,.905],
  [1.20,.665,.84,.91],[1.45,.56,.835,.91],[1.66,.29,.82,.90],
  [1.85,.25,.82,.88],[2.10,.30,.79,.85],[2.22,.34,.73,.81]];
 const rings=rows.map(([z,lo,hi,w])=>[
  [-w+.07,lo,z],[w-.07,lo,z],[w,lo+.035,z],[w,hi-.075,z],
  [w-.075,hi,z],[-w+.075,hi,z],[-w,hi-.075,z],[-w,lo+.035,z]
 ]);
 for(let row=1;row<rings.length;row++)for(let i=0;i<8;i++){
  const j=(i+1)%8,color=i===0?ink.dark:i===4?ink.lightPink:i===2||i===6?ink.pink:ink.edgePink;
  b.quad(rings[row-1][i],rings[row-1][j],rings[row][j],rings[row][i],color);
 }
 b.polygon(rings[0],ink.pink,[0,0,-1]);b.polygon(rings.at(-1),ink.pink,[0,0,1]);
 // Black beltline, lower sill and crisp doors distinguish the early C4 body.
 for(const side of [-1,1]){
  for(const [a,c,w] of [[-2.14,-1.76,.88],[-.70,.71,.906],[1.68,2.14,.887]])
   b.side(side,[[a,.429],[a,.463],[c,.463],[c,.429]],ink.dark,w);
  b.line([[side*.899,.247,-.67],[side*.899,.247,.66]],.017,ink.deepPink,5);
  b.line([[side*.908,.774,-.31],[side*.908,.311,-.31],[side*.908,.305,.55],
   [side*.908,.390,.64],[side*.908,.780,.64]],.0055,ink.deepPink,4);
  b.box(side*.912,.697,.49,.016,.042,.16,ink.dark);
  for(const z of [-.61,-.47]){
   b.side(side,[[z-.039,.32],[z-.039,.61],[z+.039,.61],[z+.039,.32]],ink.deepPink,.909);
   b.side(side,[[z-.025,.337],[z-.025,.593],[z+.025,.593],[z+.025,.337]],ink.dark,.912);
  }
  b.side(side,[[-2.078,.38],[-2.078,.425],[-1.91,.425],[-1.91,.38]],ink.amber,.878);
  b.side(side,[[1.92,.39],[1.92,.44],[2.10,.44],[2.10,.39]],ink.red,.889);
 }
}
function cabin(b){
 const front=[[-.72,.811,-.69],[-.625,1.214,-.09],[.625,1.214,-.09],[.72,.811,-.69]];
 const back=[[-.625,1.214,.72],[-.73,.832,1.66],[.73,.832,1.66],[.625,1.214,.72]];
 b.polygon(front,ink.glass,[0,.55,-1]);b.line([...front,front[0]],.013,ink.dark,5);
 b.polygon([[-.608,1.190,-.112],[-.702,.833,-.66],[-.675,.833,-.66],[-.583,1.190,-.112]],ink.reflection,[0,.55,-1]);
 b.polygon(back,ink.glass,[0,.8,1]);b.line([...back,back[0]],.014,ink.dark,5);
 b.polygon([[-.598,1.194,.749],[-.708,.849,1.615],[-.682,.849,1.615],[-.571,1.194,.749]],ink.reflection,[0,.8,1]);
 b.quad([-.625,1.214,-.09],[-.625,1.214,.72],[.625,1.214,.72],[.625,1.214,-.09],ink.black);
 for(const side of [-1,1]){
  const outline=[[side*.72,.808,-.69],[side*.625,1.214,-.09],[side*.625,1.214,.72],[side*.73,.832,1.66]];
  b.polygon(outline,ink.dark,[side,.1,0]);
  const window=[[side*.721,.832,-.622],[side*.643,1.179,-.070],[side*.646,1.179,.618],[side*.727,.835,.688]];
  b.polygon(window,ink.glass,[side,.1,0]);
  b.line([[side*.722,.829,-.644],[side*.635,1.207,-.073]],.013,ink.pink,5);
  b.line([[side*.633,1.211,-.084],[side*.633,1.211,.731]],.014,ink.pink,5);
  b.line([[side*.638,1.206,.713],[side*.727,.834,.792]],.021,ink.pink,5);
  b.line([[side*.735,.824,-.651],[side*.735,.824,1.626]],.012,ink.pink,5);
  b.line([[side*.642,1.202,.744],[side*.735,.840,1.654]],.012,ink.pink,5);
  b.rod([side*.75,.862,-.40],[side*.893,.902,-.42],.016,ink.dark,6);
  b.box(side*.925,.917,-.44,.095,.077,.167,ink.pink);
  b.box(side*.927,.920,-.353,.079,.055,.011,ink.steel);
 }
 // Static wipers and a low pink cowl stay on the sloped windshield.
 for(const side of [-1,1])b.line([[side*.06,.828,-.675],[side*.50,.853,-.638]],.009,ink.dark,5);
 b.line([[-.71,.809,-.701],[.71,.809,-.701]],.012,ink.deepPink,5);
}
function details(b){
 // Closed pop-up lids follow the hood slope, keeping the long wedge profile.
 for(const side of [-1,1]){
  const lidRows=[[-1.90,.718,.69],[-1.73,.774,.70],[-1.57,.796,.71]];
  for(let row=1;row<lidRows.length;row++){
   const [az,ay,ax]=lidRows[row-1],[bz,by,bx]=lidRows[row];
   b.polygon([[side*.37,ay,az],[side*ax,ay,az],[side*bx,by,bz],[side*.37,by,bz]],ink.pink,[0,1,-.15]);
  }
  const lid=[...lidRows.map(([z,y])=>[side*.37,y,z]),...lidRows.slice().reverse().map(([z,y,x])=>[side*x,y,z])];
  b.line([...lid,lid[0]],.005,ink.deepPink,4);
  b.box(side*.485,.375,-2.225,.48,.116,.030,ink.dark);
  b.box(side*.485,.388,-2.246,.365,.071,.011,ink.white);
  b.box(side*.719,.384,-2.239,.075,.066,.014,ink.amber);
  // Four round lamps, each recessed in a dark circular surround.
  for(const x of [.51,.72]){
   b.disk([side*x,.610,2.229],[0,0,1],.094,ink.dark,20);
   b.disk([side*x,.610,2.234],[0,0,1],.078,ink.red,20);
   b.disk([side*x,.627,2.237],[0,0,1],.052,ink.redLight,16);
  }
  for(const x of [.55,.67]){
   b.rod([side*x,.234,2.06],[side*x,.234,2.258],.038,ink.chrome,12);
   b.disk([side*x,.234,2.263],[0,0,1],.026,ink.black,12);
  }
 }
 b.box(0,.271,-2.195,1.43,.045,.08,ink.deepPink);
 b.box(0,.432,2.238,1.68,.035,.018,ink.dark);
 b.box(0,.727,2.198,1.56,.027,.063,ink.lightPink);
 lettering(b,'CORVETTE',.679,2.230,.57,.036,false,ink.dark);
 // Two tiny crossed flags suggest the hood badge without using a texture.
 b.line([[-.036,.621,-2.072],[.035,.666,-2.005]],.006,ink.chrome,4);
 b.line([[.036,.621,-2.072],[-.035,.666,-2.005]],.006,ink.chrome,4);
 b.polygon([[-.003,.652,-2.024],[-.043,.676,-1.995],[-.071,.658,-2.022],[-.031,.638,-2.049]],ink.dark,[0,1,-.2]);
 b.polygon([[.003,.652,-2.024],[.043,.676,-1.995],[.071,.658,-2.022],[.031,.638,-2.049]],ink.red,[0,1,-.2]);
 for(const spec of angelyneCorvetteSpec.plates)plate(b,spec);
 wheels(b,{halfTrack:.74,front:-1.25,rear:1.20,radius:.31,hub:ink.chrome});
 for(const side of [-1,1])for(const z of [-1.25,1.20]){
  const x=side*.875;
  b.disk([x,.31,z],[side,0,0],.235,ink.chrome,24);
  b.disk([x+side*.002,.31,z],[side,0,0],.217,ink.silver,24);
  for(let j=0;j<10;j++){
   const a=j*Math.PI/5;
   b.side(side,[
    [z+Math.cos(a)*.137,.31+Math.sin(a)*.137],
    [z+Math.cos(a+.10)*.201,.31+Math.sin(a+.10)*.201],
    [z+Math.cos(a+.35)*.201,.31+Math.sin(a+.35)*.201],
    [z+Math.cos(a+.21)*.137,.31+Math.sin(a+.21)*.137]
   ],ink.dark,.879);
  }
  b.disk([side*.881,.31,z],[side,0,0],.092,ink.chrome,16);
  b.disk([side*.883,.31,z],[side,0,0],.041,ink.steel,12);
  for(let j=0;j<5;j++){
   const a=j*Math.PI*2/5;
   b.disk([side*.884,.31+Math.sin(a)*.066,z+Math.cos(a)*.066],[side,0,0],.009,ink.dark,8);
  }
 }
}

export function createAngelyneCorvette(material){
 const root=new T.Group();root.name=angelyneCorvetteSpec.name;root.rotation.order='YXZ';
 const builder=metalwork(material);shell(builder);cabin(builder);details(builder);builder.finish(root);
 Object.assign(root.userData,{vehicleId:angelyneCorvetteSpec.id,plateText:angelyneCorvetteSpec.plate,
  plates:angelyneCorvetteSpec.plates,wheelCount:4,wheelCenters:angelyneCorvetteSpec.wheelCenters,
  footprint:angelyneCorvetteSpec.body});
 return root;
}
