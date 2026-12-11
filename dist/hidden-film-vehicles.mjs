import * as T from './vendor/three.module.min.js';
import {metalwork, wheels} from './movie-vehicles.mjs';
import {addVehicleBadges} from './vehicle-badges.mjs';

// Static, low-poly film tributes. Both use the existing shared vertex-color
// material. Local -Z is forward and the tire contact patches are at y=0.
// NRVOUS plate colors/text: Propstore lot 113 (2024), Heritage lot 89726.
// Ferrari silhouette/interior: Hagerty Drivers Foundation's 1985 Modena record.
// Batmobile silhouette: licensed DC/Warner Bros. 1989 DeAgostini model guide.

const letters={
 A:['01110','10001','10001','11111','10001','10001','10001'],
 C:['01111','10000','10000','10000','10000','10000','01111'],
 D:['11110','10001','10001','10001','10001','10001','11110'],
 E:['11111','10000','10000','11110','10000','10000','11111'],
 F:['11111','10000','10000','11110','10000','10000','10000'],
 I:['111','010','010','010','010','010','111'],
 L:['1000','1000','1000','1000','1000','1000','1111'],
 N:['10001','11001','11001','10101','10011','10011','10001'],
 O:['01110','10001','10001','10001','10001','10001','01110'],
 R:['11110','10001','10001','11110','10100','10010','10001'],
 S:['01111','10000','10000','01110','00001','00001','11110'],
 U:['10001','10001','10001','10001','10001','10001','01110'],
 V:['10001','10001','10001','10001','10001','01010','00100'],
 '5':['11111','10000','10000','11110','00001','00001','11110'],
 '6':['01110','10000','10000','11110','10001','10001','01110'],
 '8':['01110','10001','10001','01110','10001','10001','01110'],
 ' ':['000','000','000','000','000','000','000']
};

// Merge each horizontal glyph run into one flat polygon. No text textures,
// transparent planes or extra materials, even on the small plate legends.
function plateText(b,text,centerX,centerY,z,width,height,front,ink){
 const widths=[...text].map(c=>(letters[c]||letters[' '])[0].length);
 const columns=widths.reduce((sum,w)=>sum+w,0)+text.length-1;
 const sx=width/columns,sy=height/7,direction=front?-1:1;
 let cursor=centerX-width/2;
 for(let letter=0;letter<text.length;letter++){
  const rows=letters[text[letter]]||letters[' '];
  for(let row=0;row<7;row++){
   let start=-1;
   for(let column=0;column<=widths[letter];column++){
    if(rows[row][column]==='1'){if(start<0)start=column;continue}
    if(start<0)continue;
    const x0=cursor+start*sx,x1=cursor+column*sx,y1=centerY+height/2-row*sy,y0=y1-sy;
    b.polygon([[direction*x0,y0,z],[direction*x1,y0,z],[direction*x1,y1,z],[direction*x0,y1,z]],ink,[0,0,direction]);
    start=-1;
   }
  }
  cursor+=(widths[letter]+1)*sx;
 }
}

function nervousPlate(b,z,y,front){
 const sign=front?-1:1,cream=0xf1ecd8,blue=0x254879;
 b.box(0,y,z,.448,.235,.025,0xb7b9af);
 b.box(0,y,z+sign*.016,.423,.211,.008,cream);
 const face=z+sign*.021;
 plateText(b,'NRVOUS',0,y-.004,face,.346,.091,front,blue);
 plateText(b,'ILLINOIS',0,y+.073,face,.155,.027,front,blue);
 plateText(b,'LAND OF LINCOLN',0,y-.080,face,.235,.021,front,blue);
 for(const x of [-.183,.183])b.disk([x,y+.077,face+sign*.001],[0,0,sign],.006,0x6f7877,6);
 // The screen-used plate has yellow and blue registration tags at the top.
 const tag=(x,ink)=>b.polygon([[sign*(x-.028),y+.064,face],[sign*(x+.028),y+.064,face],[sign*(x+.028),y+.099,face],[sign*(x-.028),y+.099,face]],ink,[0,0,sign]);
 tag(-.146,0xdcc24e);tag(.146,0x3f72a3);
 plateText(b,'85',-.146,y+.077,face+sign*.001,.035,.021,front,blue);
 plateText(b,'86',.146,y+.077,face+sign*.001,.035,.021,front,cream);
 plateText(b,'DEC',-.146,y+.094,face+sign*.001,.039,.008,front,blue);
 plateText(b,'DEC',.146,y+.094,face+sign*.001,.039,.008,front,cream);
}

// Loft a rounded eight-sided lower shell, including genuine tire cut-ups.
// An optional rectangular opening leaves the convertible cabin open to the sky.
function shell(b,rows,ink,underside,opening){
 const rings=rows.map(([z,lo,hi,w])=>[
  [-w+.09,lo,z],[w-.09,lo,z],[w,lo+.055,z],[w,hi-.11,z],
  [w-.11,hi,z],[-w+.11,hi,z],[-w,hi-.11,z],[-w,lo+.055,z]
 ]);
 for(let k=1;k<rings.length;k++){
  const middle=(rows[k-1][0]+rows[k][0])/2;
  for(let i=0;i<8;i++){
   const j=(i+1)%8;
   if(i===4&&opening&&middle>opening.near&&middle<opening.far){
    for(const side of [-1,1]){
     const a=rings[k-1][side===1?4:5],d=rings[k][side===1?4:5];
     b.polygon([a,[side*opening.halfWidth,a[1],a[2]],[side*opening.halfWidth,d[1],d[2]],d],ink,[0,1,0]);
    }
   }else b.quad(rings[k-1][i],rings[k-1][j],rings[k][j],rings[k][i],i===0?underside:ink);
  }
 }
 b.polygon(rings[0],ink,[0,0,-1]);b.polygon(rings.at(-1),ink,[0,0,1]);
}

function ellipse(b,x,y,z,rx,ry,ink,front=true,n=24){
 b.polygon(Array.from({length:n},(_,i)=>[x+Math.cos(i*2*Math.PI/n)*rx,y+Math.sin(i*2*Math.PI/n)*ry,z]),ink,[0,0,front?-1:1]);
}

function ferrari(b){
 const red=0xbe1527,scarlet=0xcc2230,chrome=0xbfc9c9,black=0x202425,
  glass=0x789a9f,tan=0xb9905b,tanLight=0xd6b67c,rubber=0x242426;
 const rows=[[-2.16,.32,.60,.58],[-2.05,.28,.69,.76],[-1.85,.24,.84,.84],
  [-1.64,.46,.88,.88],[-1.45,.63,.91,.90],[-1.24,.66,.91,.90],[-1.02,.60,.89,.90],
  [-.82,.39,.87,.88],[-.73,.24,.86,.86],[-.55,.24,.86,.85],[.78,.24,.86,.85],
  [.94,.42,.89,.88],[1.10,.61,.91,.89],[1.29,.66,.92,.90],[1.49,.61,.91,.90],
  [1.70,.41,.88,.88],[1.83,.25,.83,.86],[2.05,.29,.73,.78],[2.16,.36,.66,.66]];
 shell(b,rows,red,black,{near:-.55,far:.78,halfWidth:.64});
 // The open tan cabin is real geometry, with no red cap hiding the seats.
 b.box(0,.405,.115,1.28,.06,1.34,black);
 for(const side of [-1,1]){
  b.box(side*.625,.635,.115,.03,.43,1.33,tan);
  b.box(side*.328,.551,.29,.47,.17,.60,tan);
  b.box(side*.328,.608,.28,.423,.026,.51,tanLight);
  b.box(side*.328,.792,.634,.47,.40,.145,tan);
  b.box(side*.328,.800,.548,.418,.32,.025,tanLight);
  for(let i=0;i<4;i++){
   b.box(side*.328-.15+i*.10,.625,.29,.012,.008,.45,tan);
   b.box(side*.328-.15+i*.10,.800,.532,.012,.31,.006,tan);
  }
  b.line([[side*.64,.869,-.55],[side*.64,.869,.78]],.012,chrome,5);
  b.box(side*.628,.71,.17,.028,.035,.23,chrome);
 }
 b.box(0,.545,.10,.14,.20,.78,tan);
 b.box(0,.657,-.06,.10,.014,.24,black);
 b.rod([0,.66,-.06],[0,.80,-.095],.013,chrome,6);
 b.disk([0,.812,-.095],[0,1,0],.026,black,10);
 b.box(0,.775,-.47,1.24,.18,.17,black);
 // Instrument faces face the driver, with a wooden three-spoke steering wheel.
 for(const x of [-.48,-.34,-.20,.02]){
  b.disk([x,.81,-.378],[0,0,1],x<-.1?.049:.027,chrome,12);
  b.disk([x,.81,-.374],[0,0,1],x<-.1?.040:.021,0x13191b,12);
 }
 const wheelCenter=new T.Vector3(-.34,.906,-.20),normal=new T.Vector3(0,.43,1).normalize();
 const u=new T.Vector3(1,0,0),v=normal.clone().cross(u);
 const wheelPoint=a=>wheelCenter.clone().addScaledVector(u,Math.cos(a)*.153).addScaledVector(v,Math.sin(a)*.153).toArray();
 b.line(Array.from({length:21},(_,i)=>wheelPoint(i*2*Math.PI/20)),.014,0x7c492a,5);
 for(let i=0;i<3;i++)b.rod(wheelCenter.toArray(),wheelPoint(i*2*Math.PI/3),.011,chrome,5);
 b.disk(wheelCenter.clone().addScaledVector(normal,.015).toArray(),normal.toArray(),.032,black,12);
 b.rod([-.34,.79,-.43],wheelCenter.toArray(),.018,black,6);
 // Leaning windshield, one bright frame and a small rear-view mirror.
 const windshield=[[-.68,.875,-.58],[-.60,1.286,-.28],[.60,1.286,-.28],[.68,.875,-.58]];
 b.polygon(windshield,glass,[0,.5,-1]);b.polygon(windshield,0x6f8c91,[0,-.5,1]);
 b.line([...windshield,windshield[0]],.018,chrome,6);
 b.rod([0,1.25,-.29],[0,1.20,-.20],.010,chrome,5);b.box(0,1.20,-.20,.15,.055,.035,chrome);
 for(const side of [-1,1]){
  b.rod([side*.76,.89,-.64],[side*.91,.95,-.66],.015,chrome,5);
  b.box(side*.93,.97,-.66,.13,.062,.09,chrome);
  // Side vents and the door seam follow the original California body outline.
  b.side(side,[[-.92,.43],[-.91,.64],[-.57,.64],[-.54,.43]],chrome,.907);
  b.side(side,[[-.90,.449],[-.89,.621],[-.59,.621],[-.57,.449]],black,.910);
  for(const z of [-.82,-.73,-.64])b.line([[side*.914,.451,z+.04],[side*.914,.618,z]],.012,chrome,5);
  b.line([[side*.856,.835,-.50],[side*.856,.36,-.49],[side*.856,.34,.55],[side*.856,.40,.73],[side*.856,.84,.77]],.006,0x77131d,4);
  b.box(side*.860,.779,.58,.024,.028,.17,chrome);
  b.side(side,[[-.66,.80],[-.64,.72],[-.60,.70],[-.56,.73],[-.55,.80]],0xdab243,.875);
  // Wrapped chrome bumperettes, with the number plate between them.
  b.line([[side*.26,.315,-2.181],[side*.62,.319,-2.215],[side*.82,.335,-2.045]],.028,chrome,6);
  b.line([[side*.26,.336,2.180],[side*.66,.337,2.196],[side*.86,.366,1.975]],.027,chrome,6);
  // Chrome-rimmed headlights are tilted up with the nose.
  const normal=[side*.10,.68,-.74],center=[side*.640,.770,-2.035];
  b.disk(center,normal,.134,chrome,20);
  b.disk([center[0],center[1]+.002,center[2]-.006],normal,.111,0xf3ead2,20);
  b.disk([side*.747,.47,-2.03],[0,0,-1],.033,0xd9aa59,12);
  b.disk([side*.605,.574,2.173],[0,0,1],.065,chrome,16);
  b.disk([side*.605,.574,2.180],[0,0,1],.050,0xb7212e,16);
  b.disk([side*.605,.437,2.176],[0,0,1],.033,0xe1c199,12);
  for(const x of [.59,.69])b.rod([side*x,.205,1.96],[side*x,.205,2.242],.029,chrome,8);
 }
 ellipse(b,0,.493,-2.177,.435,.127,black);
 const rim=Array.from({length:25},(_,i)=>[Math.cos(i*Math.PI/12)*.443,.493+Math.sin(i*Math.PI/12)*.135,-2.183]);
 b.line(rim,.014,chrome,5);
 for(const y of [.448,.495,.542])b.rod([-.375,y,-2.188],[.375,y,-2.188],.006,chrome,4);
 for(const x of [-.26,-.13,0,.13,.26])b.rod([x,.395,-2.19],[x,.591,-2.19],.005,chrome,4);
 // Hood seam, shallow scoop and trunk seam are geometry rather than textures.
 b.line([[-.43,.825,-1.84],[-.52,.874,-.70],[.52,.874,-.70],[.43,.825,-1.84]],.006,0x851020,4);
 b.box(0,.901,-1.25,.43,.022,.40,scarlet);
 b.box(0,.905,-1.456,.35,.032,.012,black);
 b.line([[-.46,.898,1.11],[-.49,.818,1.80],[.49,.818,1.80],[.46,.898,1.11]],.005,0x83101d,4);
 nervousPlate(b,-2.229,.365,true);nervousPlate(b,2.189,.484,false);
 wheels(b,{halfTrack:.763,front:-1.30,rear:1.30,radius:.32,hub:chrome});
 // Thin crossed spokes give a wire-wheel impression in very little geometry.
 for(const side of [-1,1])for(const z of [-1.30,1.30]){
  const x=side*.896;
  for(let i=0;i<20;i++){
   const a=i*Math.PI/10,c=a+.40;
   const center=[z+Math.cos(c)*.056,.32+Math.sin(c)*.056],outer=[z+Math.cos(a)*.216,.32+Math.sin(a)*.216];
   b.side(side,[[center[0]-.003,center[1]],[outer[0]-.003,outer[1]],[outer[0]+.003,outer[1]],[center[0]+.003,center[1]]],chrome,Math.abs(x));
  }
  b.disk([x+side*.002,.32,z],[side,0,0],.044,chrome,12);
  for(let i=0;i<3;i++){
   const a=i*2*Math.PI/3;
   b.side(side,[[z,.32],[z+Math.cos(a)*.088,.32+Math.sin(a)*.088],[z+Math.cos(a+.31)*.061,.32+Math.sin(a+.31)*.061]],chrome,.900);
  }
 }
}

function batmobile(b){
 const black=0x171c20,body=0x262c31,shoulder=0x30383e,edge=0x465157,
  glass=0x354c58,steel=0x67747b,dark=0x0d1216;
 const rows=[[-3.14,.25,.57,.49],[-2.90,.23,.66,.82],[-2.62,.21,.79,1.11],
  [-2.28,.22,.91,1.19],[-2.16,.43,.95,1.20],[-1.97,.74,.96,1.21],[-1.75,.83,.96,1.21],
  [-1.54,.75,.94,1.20],[-1.33,.47,.91,1.16],[-1.20,.20,.85,1.10],
  [-.55,.18,.81,1.06],[.65,.18,.83,1.08],[1.10,.20,.91,1.16],[1.35,.50,.97,1.21],
  [1.56,.76,.99,1.23],[1.80,.83,1.00,1.23],[2.05,.75,1.00,1.21],
  [2.28,.44,.96,1.16],[2.42,.20,.91,1.10],[2.90,.24,.78,1.02],[3.15,.29,.61,.84]];
 shell(b,rows,body,dark);
 // Long center bonnet and raised fender ridges give the 1989 car its shape.
 b.polygon([[-.48,.685,-2.87],[-.65,.96,-1.82],[-.58,.864,-.33],[.58,.864,-.33],[.65,.96,-1.82],[.48,.685,-2.87]],black,[0,1,0]);
 for(const side of [-1,1]){
  b.line([[side*.63,.73,-2.74],[side*.78,.994,-2.10],[side*.88,.999,-1.67],[side*.79,.925,-1.21],[side*.68,.864,-.47]],.030,shoulder,6);
  b.line([[side*.92,.876,1.03],[side*1.05,1.034,1.78],[side*.99,.984,2.30],[side*.80,.725,3.03]],.027,shoulder,6);
  // Recessed paired lamps sit low beside the central jet inlet.
  b.box(side*.78,.568,-2.806,.39,.16,.032,dark);
  for(const dx of [-.095,.095])b.box(side*.78+dx,.578,-2.829,.13,.079,.012,0xb6c1ba);
  b.line([[side*.36,.295,-3.103],[side*.81,.293,-2.89],[side*1.04,.319,-2.62]],.028,black,6);
 }
 // Turbine nose: an open dark mouth, small radial blades, and a central cone.
 b.rod([0,.556,-3.075],[0,.556,-3.305],.326,shoulder,24,.294);
 b.disk([0,.556,-3.310],[0,0,-1],.257,dark,24);
 for(let i=0;i<12;i++){
  const a=i*Math.PI/6,c=a+.28;
  b.polygon([[Math.cos(a)*.08,.556+Math.sin(a)*.08,-3.316],
   [Math.cos(a)*.235,.556+Math.sin(a)*.235,-3.316],
   [Math.cos(c)*.19,.556+Math.sin(c)*.19,-3.316]],steel,[0,0,-1]);
 }
 b.rod([0,.556,-3.315],[0,.556,-3.411],.081,edge,12,.015);
 // A low hood scoop and its vent lines stay well below the driver sightline.
 b.box(0,.967,-.97,.41,.11,.47,black);b.box(0,1.020,-1.205,.33,.057,.020,dark);
 for(let i=0;i<6;i++)b.box(0,.941,-2.07+i*.105,.40,.018,.027,edge);
 // Enclosed bubble-like cockpit, deliberately behind the long turbine hood.
 const front=[[-.61,.847,-.38],[-.48,1.354,.28],[.48,1.354,.28],[.61,.847,-.38]];
 b.polygon(front,black,[0,.5,-1]);
 b.polygon([[-.551,.922,-.305],[-.438,1.327,.222],[.438,1.327,.222],[.551,.922,-.305]],glass,[0,.5,-1]);
 b.line([[0,.930,-.316],[0,1.335,.211]],.017,black,6);
 b.polygon([[-.48,1.354,.28],[-.46,1.413,1.08],[.46,1.413,1.08],[.48,1.354,.28]],black,[0,1,0]);
 for(const side of [-1,1]){
  b.polygon([[side*.61,.847,-.38],[side*.48,1.354,.28],[side*.46,1.413,1.08],[side*.62,.915,1.67]],black,[side,0,0]);
  const panePoint=(u,v)=>{
   const lo=new T.Vector3(side*.61,.847,-.38).lerp(new T.Vector3(side*.62,.915,1.67),u);
   const hi=new T.Vector3(side*.48,1.354,.28).lerp(new T.Vector3(side*.46,1.413,1.08),u);
   return lo.lerp(hi,v).add(new T.Vector3(side*.026,0,0)).toArray();
  };
  for(const [near,far] of [[.055,.47],[.52,.945]])b.polygon([panePoint(near,.12),panePoint(near,.88),panePoint(far,.88),panePoint(far,.12)],glass,[side,.20,0]);
  b.line([[side*.613,.901,-.30],[side*.624,.944,1.55]],.017,edge,6);
  b.box(side*.646,.972,.61,.026,.032,.13,edge);
 }
 b.polygon([[-.46,1.413,1.08],[-.62,.915,1.67],[.62,.915,1.67],[.46,1.413,1.08]],black,[0,.3,1]);
 b.polygon([[-.406,1.351,1.166],[-.532,1.006,1.575],[.532,1.006,1.575],[.406,1.351,1.166]],glass,[0,.3,1]);
 for(let i=0;i<5;i++)b.box(0,.965,1.79+i*.125,.67,.025,.036,black);
 // Side hardware: cylindrical turbine housings and recessed slatted sills.
 for(const side of [-1,1]){
  b.side(side,[[-1.16,.31],[-1.08,.67],[.65,.67],[1.05,.34]],dark,1.092);
  for(let i=0;i<10;i++)b.box(side*1.102,.455,-1.02+i*.19,.028,.185,.050,shoulder);
  b.rod([side*1.117,.555,-.82],[side*1.117,.555,.65],.109,steel,12);
  for(const z of [-.82,-.67,.34,.52,.66])b.rod([side*1.117,.555,z-.022],[side*1.117,.555,z+.022],.132,black,12);
  b.rod([side*1.117,.555,.687],[side*1.117,.555,.716],.105,dark,16);
  b.line([[side*1.04,.295,-1.17],[side*1.15,.265,-.62],[side*1.15,.265,.58],[side*1.06,.305,1.11]],.037,black,6);
  b.line([[side*.99,.786,-1.08],[side*.94,.786,-.66],[side*.94,.787,.60],[side*1.04,.837,1.12]],.016,edge,6);
  // Thin rear fins with a scalloped trailing edge, extruded for both views.
  const fin=[[.99,.95],[1.42,1.07],[1.84,1.30],[2.40,1.60],[2.90,1.66],
   [2.79,1.43],[2.69,1.29],[2.71,1.17],[2.83,1.08],[2.72,.95],[2.65,.83],[2.83,.73],[2.55,.69],[1.63,.94]];
  const inner=side*.98,outer=side*1.035;
  b.polygon(fin.map(([z,y])=>[inner,y,z]),black,[-side,0,0]);
  b.polygon(fin.map(([z,y])=>[outer,y,z]),shoulder,[side,0,0]);
  for(let i=0;i<fin.length;i++){
   const a=fin[i],d=fin[(i+1)%fin.length];
   b.polygon([[inner,a[1],a[0]],[outer,a[1],a[0]],[outer,d[1],d[0]],[inner,d[1],d[0]]],black,[0,d[0]-a[0],a[1]-d[1]]);
  }
  b.line([[side*1.04,.96,.99],[side*1.04,1.08,1.42],[side*1.04,1.31,1.84],[side*1.04,1.61,2.40],[side*1.04,1.67,2.90]],.010,edge,5);
  b.box(side*.68,.566,3.065,.23,.068,.035,0x7f1522);
 }
 // Rear turbine, a dark vent face and short exhaust rings.
 b.box(0,.493,3.145,1.50,.24,.04,black);
 for(let i=0;i<13;i++)b.box(-.64+i*.107,.499,3.171,.026,.18,.016,edge);
 b.rod([0,.52,3.07],[0,.52,3.27],.242,shoulder,20,.262);
 b.disk([0,.52,3.277],[0,0,1],.218,dark,20);
 b.disk([0,.52,3.282],[0,0,1],.116,0x442c25,16);
 b.box(0,.286,3.12,1.70,.10,.19,black);
 wheels(b,{halfTrack:1.095,front:-1.75,rear:1.80,radius:.40,hub:edge});
 // Almost-solid disc wheels suit the Keaton car better than open spokes.
 for(const side of [-1,1])for(const z of [-1.75,1.80]){
  b.disk([side*1.228,.40,z],[side,0,0],.267,black,24);
  b.disk([side*1.232,.40,z],[side,0,0],.122,shoulder,16);
  b.disk([side*1.235,.40,z],[side,0,0],.063,edge,12);
  for(let i=0;i<8;i++){
   const a=i*Math.PI/4;
   b.disk([side*1.233,.40+Math.sin(a)*.205,z+Math.cos(a)*.205],[side,0,0],.018,edge,6);
  }
 }
}

export function createHiddenFilmVehicle(profile,material){
 if(profile!=='Ferris Ferrari'&&profile!=='1989 Batmobile')throw new RangeError('Unknown hidden film vehicle: '+profile);
 const root=new T.Group();root.name=profile;root.rotation.order='YXZ';
 const b=metalwork(material);
 if(profile==='Ferris Ferrari')ferrari(b);else batmobile(b);
 b.finish(root);
 // Requested 1989 oval on the forward bonnet, clear of the existing vents.
 if(profile==='1989 Batmobile')addVehicleBadges(root,[
  {badge:'batman',part:'hood oval',position:[0,.890,-2.375],normal:[0,.943,-.333],up:[0,.333,.943],maxWidth:.75,maxHeight:.38}
 ]);
 return root;
}
