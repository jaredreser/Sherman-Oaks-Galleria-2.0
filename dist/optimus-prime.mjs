import * as T from './vendor/three.module.min.js';
import {metalwork} from './movie-vehicles.mjs';
import {addVehicleBadges} from './vehicle-badges.mjs';

// A static cartoon cab-over truck and trailer. Local -Z is the front and y=0
// is tire contact. The rig's body uses the shared vertex-colored material;
// five original Autobot emblems share the small vehicle-badge texture.
const ink={red:0xd52b32,redLight:0xf0443d,redDark:0x9c202d,blue:0x174dbe,
 blueLight:0x3977e0,blueDark:0x143374,steel:0xc8d2db,light:0xe5ebeb,
 shade:0x879aa9,dark:0x263844,rubber:0x18212a,glass:0x65c6e6,sky:0xa0e8ee,
 amber:0xf3af3c,cream:0xffedb4};

function truckWheel(b,side,z,center,width=.28,radius=.54){
 const inner=center-width/2,outer=center+width/2,y=radius;
 b.rod([side*inner,y,z],[side*outer,y,z],radius,ink.rubber,16);
 b.disk([side*(outer+.006),y,z],[side,0,0],radius*.78,ink.dark,16);
 b.disk([side*(outer+.010),y,z],[side,0,0],radius*.60,ink.steel,16);
 b.disk([side*(outer+.014),y,z],[side,0,0],radius*.36,ink.shade,12);
 b.disk([side*(outer+.018),y,z],[side,0,0],radius*.19,ink.light,12);
 for(let i=0;i<6;i++){
  const angle=i*Math.PI/3,cy=y+Math.sin(angle)*radius*.46,cz=z+Math.cos(angle)*radius*.46;
  b.disk([side*(outer+.016),cy,cz],[side,0,0],.027,ink.dark,6);
 }
}

function robotBadge(b,side,z,y,size,x){
 const p=(points,color,offset)=>b.side(side,points.map(([u,v])=>[z+u*size,y+v*size]),color,x+offset);
 // Angular crest, brow, eyes, cheek plates and split jaw, baked into the paint.
 p([[-.47,.52],[-.15,.40],[0,.52],[.15,.40],[.47,.52],[.46,.02],[.30,-.22],[.14,-.48],[-.14,-.48],[-.30,-.22],[-.46,.02]],ink.red,0);
 p([[-.41,.42],[-.13,.31],[-.08,.10],[-.38,.19]],ink.light,.003);
 p([[.41,.42],[.13,.31],[.08,.10],[.38,.19]],ink.light,.003);
 p([[-.29,.12],[-.06,.04],[-.07,-.06],[-.27,.00]],ink.blueDark,.005);
 p([[.29,.12],[.06,.04],[.07,-.06],[.27,.00]],ink.blueDark,.005);
 p([[-.03,.28],[.03,.28],[.09,-.21],[.00,-.31],[-.09,-.21]],ink.light,.005);
 p([[-.36,.02],[-.13,-.09],[-.13,-.32],[-.28,-.16]],ink.light,.005);
 p([[.36,.02],[.13,-.09],[.13,-.32],[.28,-.16]],ink.light,.005);
 p([[-.10,-.30],[0,-.37],[.10,-.30],[.07,-.43],[-.07,-.43]],ink.light,.005);
}

function cabHull(b,badges=b){
 // Raise the lower edge over the front tires instead of burying the wheels
 // in a solid rectangular cab. The roof has softly chamfered front corners.
 const rows=[[-6.15,.66,1.98,1.20],[-5.91,.66,2.00,1.23],[-5.80,.81,2.00,1.24],
  [-5.62,1.01,2.00,1.24],[-5.26,1.13,2.00,1.24],[-4.90,1.01,2.00,1.24],
  [-4.72,.78,2.00,1.24],[-4.60,.66,2.00,1.24],[-3.57,.66,2.00,1.21]];
 const rings=rows.map(([z,lo,hi,w])=>[[-w,lo,z],[w,lo,z],[w,hi,z],[-w,hi,z]]);
 for(let k=1;k<rings.length;k++)for(let i=0;i<4;i++){
  const j=(i+1)%4;b.quad(rings[k-1][i],rings[k-1][j],rings[k][j],rings[k][i],i===0?ink.redDark:ink.red);
 }
 b.polygon(rings[0],ink.red,[0,0,-1]);b.polygon(rings.at(-1),ink.red,[0,0,1]);
 b.box(0,2.59,-4.86,2.42,1.18,2.58,ink.red);
 b.box(0,3.22,-4.84,2.39,.17,2.53,ink.redLight);
 b.box(0,3.245,-6.17,2.48,.13,.25,ink.red);
 b.box(0,1.88,-4.85,2.50,.12,2.61,ink.steel);
 for(const side of [-1,1]){
  // Tall blue side glass, door seams and a small chrome handle.
  b.side(side,[[-6.02,2.13],[-6.02,3.12],[-4.36,3.12],[-4.36,2.13]],ink.redDark,1.218);
  b.side(side,[[-5.94,2.21],[-5.94,3.04],[-4.45,3.04],[-4.45,2.21]],ink.glass,1.225);
  b.side(side,[[-5.84,2.83],[-5.84,2.98],[-4.55,2.98],[-4.55,2.83]],ink.sky,1.229);
  b.line([[side*1.233,2.16,-4.83],[side*1.233,3.08,-4.83]],.024,ink.red);
  b.line([[side*1.253,.77,-4.26],[side*1.253,3.12,-4.26]],.014,ink.redDark);
  b.box(side*1.267,1.70,-4.49,.035,.052,.28,ink.steel);
  b.box(side*1.266,1.11,-3.93,.035,.37,.39,ink.redDark);
  // Two broad steps and a fuel tank stay within the driving envelope.
  b.box(side*1.22,.46,-4.12,.35,.14,.87,ink.blueDark);
  b.box(side*1.23,.64,-4.12,.32,.09,.79,ink.steel);
  b.box(side*1.24,.86,-4.12,.27,.08,.73,ink.steel);
  b.rod([side*.99,.63,-3.55],[side*.99,.63,-2.84],.29,ink.steel,12);
  for(const z of [-3.46,-2.94])b.rod([side*.99,.63,z-.028],[side*.99,.63,z+.028],.304,ink.shade,12);
  // Familiar square mirrors and tall twin exhaust stacks.
  b.line([[side*1.23,2.24,-5.88],[side*1.49,2.24,-5.88],[side*1.49,2.88,-5.88],[side*1.23,2.88,-5.88]],.024,ink.steel);
  b.box(side*1.51,2.57,-5.88,.13,.47,.19,ink.steel);
  b.box(side*1.58,2.57,-5.874,.012,.38,.14,ink.sky);
  b.rod([side*1.30,.92,-3.61],[side*1.30,3.72,-3.61],.095,ink.steel,10);
  b.rod([side*1.30,1.27,-3.61],[side*1.30,2.46,-3.61],.14,ink.shade,10);
  b.rod([side*1.30,3.72,-3.61],[side*1.30,3.79,-3.57],.105,ink.steel,10);
  b.disk([side*1.30,3.796,-3.565],[0,.88,.47],.077,ink.dark,10);
  robotBadge(badges,side,-3.95,2.66,.46,1.222);
 }
 // Bold twin windshields and the silver mouth-like grille define the cab.
 for(const side of [-1,1]){
  b.box(side*.608,2.62,-6.164,1.08,.96,.026,ink.redDark);
  b.box(side*.608,2.62,-6.184,.94,.82,.018,ink.glass);
  b.box(side*.608,2.91,-6.196,.86,.15,.008,ink.sky);
  b.line([[side*.20,2.24,-6.211],[side*.89,2.39,-6.211]],.017,ink.dark);
  b.box(side*.91,1.43,-6.196,.48,.46,.06,ink.steel);
  for(const xx of [.79,1.03]){
   b.box(side*xx,1.47,-6.234,.175,.20,.025,ink.cream);
   b.box(side*xx,1.20,-6.234,.175,.075,.025,ink.amber);
  }
 }
 b.box(0,1.43,-6.191,1.19,.87,.08,ink.dark);
 for(let i=0;i<8;i++)b.box(0,1.075+i*.10,-6.241,1.13,.040,.025,ink.steel);
 for(const x of [-.53,.53])b.box(x,1.43,-6.255,.032,.80,.022,ink.light);
 b.box(0,.64,-6.29,2.62,.32,.25,ink.steel);
 b.box(0,.72,-6.425,1.70,.075,.020,ink.light);
 b.box(0,.64,-6.441,.46,.19,.024,ink.blue);
 for(const x of [-.91,-.455,0,.455,.91])b.box(x,3.34,-5.99,.13,.12,.17,ink.amber);
}

function trailer(b,badges=b){
 const front=-2.34,rear=6.31,mid=(front+rear)/2;
 b.box(0,2.51,mid,2.54,2.55,rear-front,ink.steel);
 b.box(0,3.82,mid,2.57,.075,rear-front+.04,ink.light);
 b.box(0,1.23,mid,2.58,.16,rear-front+.06,ink.blueDark);
 // Ribbed aluminum panels and the long blue stripe stay low in polygon cost.
 for(const side of [-1,1]){
  for(let i=0;i<23;i++)b.box(side*1.279,2.53,front+.18+i*.376,.024,2.37,.027,ink.shade);
  b.box(side*1.299,2.39,mid,.020,.50,rear-front-.10,ink.blue);
  b.box(side*1.314,2.66,mid,.012,.055,rear-front-.12,ink.blueLight);
  b.box(side*1.313,2.115,mid,.012,.065,rear-front-.12,ink.red);
  b.box(side*1.32,1.38,mid,.025,.04,rear-front-.08,ink.light);
  for(let i=0;i<8;i++)b.box(side*1.339,1.385,front+.33+i*1.11,.015,.047,.25,i%2?ink.red:ink.light);
  for(const z of [front+.12,mid,rear-.12])b.box(side*1.325,1.31,z,.025,.095,.15,ink.amber);
  for(const z of [front+.02,rear-.02])b.box(side*1.288,2.53,z,.065,2.48,.075,ink.light);
  robotBadge(badges,side,1.20,2.45,1.03,1.335);
  b.box(side*.91,.59,4.95,.19,.14,2.90,ink.blueDark);
  b.box(side*1.09,.56,6.27,.45,.78,.055,ink.rubber);
 }
 // Recessed rear doors, hinges, red lamps, and the blue underride bar.
 b.box(0,2.52,6.331,2.36,2.34,.045,ink.shade);
 for(const side of [-1,1]){
  b.box(side*.585,2.52,6.36,1.13,2.23,.025,ink.steel);
  b.rod([side*.35,1.46,6.389],[side*.35,3.59,6.389],.024,ink.light,6);
  for(const y of [1.66,2.51,3.38])b.box(side*1.11,y,6.389,.18,.055,.042,ink.light);
  b.box(side*.35,1.96,6.416,.25,.05,.031,ink.dark);
  b.box(side*.94,1.11,6.389,.33,.14,.045,ink.red);
  b.box(side*.94,1.11,6.415,.11,.10,.012,ink.amber);
 }
 b.box(0,.53,6.36,2.30,.17,.15,ink.blue);
 for(const x of [-.83,.83])b.box(x,.82,6.36,.105,.52,.12,ink.blueDark);
 b.box(0,1.15,6.389,.46,.17,.024,ink.blue);
}

export function createOptimusPrime(material){
 const root=new T.Group();root.name='Optimus Prime';root.rotation.order='YXZ';
 const b=metalwork(material),badges=metalwork(material),fallback=new T.Group();
 // The blue tractor chassis, rear mudguards, and fixed fifth-wheel coupling.
 for(const x of [-.48,.48])b.box(x,.80,-2.91,.20,.34,6.20,ink.blue);
 b.box(0,.90,-.99,2.28,.26,2.38,ink.blue);
 for(const side of [-1,1]){
  b.box(side*1.045,1.17,-1.80,.56,.14,2.76,ink.blueLight);
  b.box(side*1.045,.58,-.39,.59,.83,.06,ink.blueDark);
 }
 b.rod([0,1.04,-1.80],[0,1.16,-1.80],.52,ink.dark,16);
 cabHull(b,badges);trailer(b,badges);
 const wheelCenters=[];
 function wheel(side,z,x,width){truckWheel(b,side,z,x,width);wheelCenters.push([side*x,.54,z])}
 for(const side of [-1,1]){
  wheel(side,-5.26,1.205,.28);
  for(const z of [-2.47,-1.15])for(const x of [.84,1.19])wheel(side,z,x,.28);
  for(const z of [3.48,4.76,5.94])wheel(side,z,1.105,.42);
 }
 b.finish(root);
 badges.finish(fallback);
 addVehicleBadges(root,[...[-1,1].flatMap(side=>[
  {badge:'autobot',part:side<0?'driver cab':'passenger cab',position:[side*1.235,2.66,-3.95],normal:[side,0,0],maxWidth:.46,maxHeight:.46},
  {badge:'autobot',part:side<0?'driver trailer':'passenger trailer',position:[side*1.348,2.45,1.20],normal:[side,0,0],maxWidth:1.03,maxHeight:1.03}
 ]),{badge:'autobot',part:'rear trailer',position:[0,2.70,6.386],normal:[0,0,1],maxWidth:.60,maxHeight:.62}],fallback);
 root.userData.wheelCount=wheelCenters.length;
 root.userData.wheelCenters=wheelCenters;
 root.userData.cabDoorZ=-4.6;
 root.userData.footprint={halfLength:6.55,halfWidth:1.65,height:3.9};
 return root;
}
