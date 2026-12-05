import * as T from './vendor/three.module.min.js';
import {metalwork} from './movie-vehicles.mjs';
import {fireTruckSpec} from './fire-truck-plan.mjs';

// A compact rigid aerial truck inspired by LAFD Truck 88's red body, white
// stripes, silver equipment, and trussed ladder. The raised aerial and basket
// are an intentionally playful, static viewing platform. One batched mesh,
// the existing fleet material, no image textures, lights, or animation.
const ink={red:0xc92332,brightRed:0xe5353d,deepRed:0x941f2c,white:0xf3efe2,
 steel:0xc3cbd0,light:0xe3e9e9,shade:0x85949c,dark:0x26343c,rubber:0x1b2025,
 glass:0x37566b,sky:0x87afc0,gold:0xf0c36a,amber:0xec9b36,blue:0x2e78b7,
 hose:0xcbb68e,black:0x171f24};
const glyphs={
 A:['01110','11011','11011','11111','11011','11011','11011'],
 D:['11110','11011','11011','11011','11011','11011','11110'],
 E:['11111','11000','11000','11110','11000','11000','11111'],
 F:['11111','11000','11000','11110','11000','11000','11000'],
 I:['11111','00100','00100','00100','00100','00100','11111'],
 L:['11000','11000','11000','11000','11000','11000','11111'],
 R:['11110','11011','11011','11110','11100','11010','11011'],
 T:['11111','00100','00100','00100','00100','00100','00100'],
 '8':['01110','11011','11011','01110','11011','11011','01110']
};
function sideText(b,side,text,z,y,width,height,color,x){
 const columns=text.length*6-1,cw=width/columns,ch=height/7;
 for(const [i,letter] of [...text].entries())for(const [row,line] of (glyphs[letter]||[]).entries())
  for(let col=0;col<5;col++)if(line[col]==='1'){
   const u=(i*6+col)*cw-width/2,v=height/2-row*ch;
   b.side(side,[[z-side*u,y+v],[z-side*(u+cw*.94),y+v],
    [z-side*(u+cw*.94),y+v-ch*.94],[z-side*u,y+v-ch*.94]],color,x);
  }
}
function endText(b,text,z,y,width,height,front,color){
 const columns=text.length*6-1,cw=width/columns,ch=height/7,normal=[0,0,front?-1:1],side=front?-1:1;
 for(const [i,letter] of [...text].entries())for(const [row,line] of (glyphs[letter]||[]).entries())
  for(let col=0;col<5;col++)if(line[col]==='1'){
   const u=(i*6+col)*cw-width/2,v=height/2-row*ch;
   b.polygon([[side*u,y+v,z],[side*(u+cw*.94),y+v,z],
    [side*(u+cw*.94),y+v-ch*.94,z],[side*u,y+v-ch*.94,z]],color,normal);
  }
}
function wheel(b,side,z){
 const y=.49,inner=.97,outer=1.33;
 b.rod([side*inner,y,z],[side*outer,y,z],.49,ink.rubber,16);
 b.disk([side*(outer+.006),y,z],[side,0,0],.365,ink.dark,16);
 b.disk([side*(outer+.010),y,z],[side,0,0],.290,ink.steel,16);
 b.disk([side*(outer+.014),y,z],[side,0,0],.165,ink.shade,12);
 b.disk([side*(outer+.018),y,z],[side,0,0],.095,ink.light,12);
 for(let i=0;i<8;i++){
  const a=i*Math.PI/4;
  b.disk([side*(outer+.016),y+Math.sin(a)*.217,z+Math.cos(a)*.217],[side,0,0],.026,ink.dark,6);
 }
}
function badge(b,side,z,y){
 b.disk([side*1.306,y,z],[side,0,0],.177,ink.gold,16);
 b.disk([side*1.309,y,z],[side,0,0],.141,ink.deepRed,16);
 const points=[[-.11,.12],[-.04,.05],[.04,.05],[.11,.12],[.12,.04],[.05,-.01],[.05,-.05],[.12,-.12],
  [.04,-.12],[0,-.05],[-.04,-.12],[-.12,-.12],[-.05,-.05],[-.05,-.01],[-.12,.04]];
 b.side(side,points.map(([u,v])=>[z+u,y+v]),ink.gold,1.312);
 b.disk([side*1.315,y,z],[side,0,0],.045,ink.white,10);
}

function cab(b){
 const rows=[[-4.43,.65],[-3.70,.65],[-3.58,.84],[-3.36,1.02],[-3.05,1.10],
  [-2.74,1.02],[-2.52,.84],[-2.40,.65],[-1.62,.65]];
 const rings=rows.map(([z,low])=>[[-1.285,low,z],[1.285,low,z],[1.285,1.88,z],[-1.285,1.88,z]]);
 for(let k=1;k<rings.length;k++)for(let i=0;i<4;i++){
  const j=(i+1)%4;b.quad(rings[k-1][i],rings[k-1][j],rings[k][j],rings[k][i],i===0?ink.deepRed:ink.red);
 }
 b.polygon(rings[0],ink.red,[0,0,-1]);b.polygon(rings.at(-1),ink.red,[0,0,1]);
 b.box(0,2.40,-3.02,2.56,1.05,2.80,ink.red);
 b.box(0,2.97,-3.02,2.58,.14,2.82,ink.white);
 b.box(0,3.07,-3.05,2.48,.075,2.72,ink.white);
 b.box(0,1.62,-3.03,2.59,.13,2.84,ink.white);
 b.box(0,1.49,-3.03,2.60,.035,2.85,ink.white);
 // Wide paired windscreens, black seals, silver grille, and four headlights.
 for(const side of [-1,1]){
  b.box(side*.635,2.44,-4.441,1.18,.86,.027,ink.dark);
  b.box(side*.635,2.45,-4.459,1.09,.75,.016,ink.glass);
  b.box(side*.635,2.70,-4.470,1.04,.15,.009,ink.sky);
  b.line([[side*.16,2.09,-4.485],[side*.89,2.23,-4.485]],.016,ink.black);
  b.box(side*.975,1.24,-4.457,.42,.43,.065,ink.steel);
  for(const y of [1.145,1.345])b.box(side*.975,y,-4.499,.29,.145,.028,ink.white);
  b.box(side*1.087,.96,-4.493,.17,.09,.025,ink.amber);
 }
 b.box(0,1.225,-4.452,1.35,.85,.045,ink.black);
 for(let i=0;i<8;i++)b.box(0,.875+i*.105,-4.486,1.25,.04,.030,ink.steel);
 for(const x of [-.58,.58])b.box(x,1.235,-4.508,.035,.78,.025,ink.light);
 b.box(0,.61,-4.51,2.75,.28,.26,ink.steel);
 b.box(0,.68,-4.65,1.9,.055,.025,ink.light);
 endText(b,'LAFD',-4.502,1.79,.74,.18,true,ink.gold);
 for(const side of [-1,1]){
  b.side(side,[[-4.28,1.98],[-4.28,2.83],[-3.02,2.83],[-3.02,1.98]],ink.dark,1.291);
  b.side(side,[[-4.20,2.06],[-4.20,2.76],[-3.10,2.76],[-3.10,2.06]],ink.glass,1.300);
  b.side(side,[[-4.16,2.61],[-4.16,2.73],[-3.14,2.73],[-3.14,2.61]],ink.sky,1.304);
  b.side(side,[[-2.88,2.01],[-2.88,2.82],[-1.77,2.82],[-1.77,2.01]],ink.dark,1.291);
  b.side(side,[[-2.80,2.08],[-2.80,2.75],[-1.85,2.75],[-1.85,2.08]],ink.glass,1.300);
  b.box(side*1.307,1.85,-3.03,.022,.055,.23,ink.steel);
  b.box(side*1.307,1.85,-1.86,.022,.055,.22,ink.steel);
  for(const z of [-2.96,-1.68])b.line([[side*1.309,.73,z],[side*1.309,2.88,z]],.011,ink.deepRed);
  for(const y of [.48,.68])b.box(side*1.277,y,-2.10,.29,.09,.62,ink.steel);
  b.line([[side*1.30,2.02,-4.20],[side*1.40,2.02,-4.20],[side*1.40,2.75,-4.20]],.022,ink.steel);
  b.box(side*1.405,2.47,-4.20,.13,.46,.17,ink.steel);
  b.box(side*1.475,2.47,-4.20,.008,.37,.12,ink.sky);
  badge(b,side,-3.80,1.78);
  sideText(b,side,'88',-2.23,1.19,.71,.55,ink.white,1.310);
 }
 // Static red and clear light bar; no dynamic lamps or siren.
 b.box(0,3.145,-3.66,2.15,.08,.40,ink.dark);
 for(const x of [-.73,.73])b.box(x,3.235,-3.66,.68,.16,.34,ink.brightRed);
 b.box(0,3.232,-3.66,.45,.15,.34,ink.white);
 for(const x of [-.94,-.47,0,.47,.94])b.box(x,3.055,-4.24,.10,.09,.12,ink.amber);
}

function equipment(b){
 // Low silver roll-up lockers and a central turntable keep the red silhouette
 // legible from both the street and the elevated camera.
 b.box(0,.79,1.37,2.48,.35,6.05,ink.deepRed);
 b.box(0,1.62,1.42,2.58,1.32,6.05,ink.red);
 b.box(0,2.31,1.42,2.61,.09,6.08,ink.steel);
 for(const side of [-1,1]){
  b.box(side*1.31,1.10,1.41,.025,.16,6.10,ink.white);
  b.box(side*1.325,.95,1.41,.018,.037,6.10,ink.white);
  for(const [z,width] of [[-.86,1.02],[.31,1.02],[1.46,1.01],[2.62,1.02],[3.76,.94]]){
   b.box(side*1.309,1.74,z,.025,.94,width,ink.deepRed);
   b.box(side*1.328,1.75,z,.019,.84,width-.11,ink.steel);
   for(let i=0;i<7;i++)b.box(side*1.341,1.405+i*.10,z,.010,.011,width-.14,ink.shade);
   b.box(side*1.350,1.46,z,.025,.055,.24,ink.dark);
  }
  // Chrome wheel arches, visible hoses, pump-panel valves, and side step.
  for(const z of [1.38,2.65]){
   b.line([[side*1.352,.65,z-.63],[side*1.352,1.12,z-.48],[side*1.352,1.22,z],[side*1.352,1.12,z+.48],[side*1.352,.65,z+.63]],.04,ink.steel,6);
  }
  b.box(side*1.29,.48,-.56,.25,.09,1.86,ink.steel);
  b.box(side*1.355,1.60,-1.32,.03,.91,.48,ink.dark);
  for(const y of [1.38,1.76])b.disk([side*1.380,y,-1.32],[side,0,0],.095,ink.steel,12);
  b.disk([side*1.386,1.76,-1.32],[side,0,0],.064,ink.white,12);
  b.rod([side*1.39,1.38,-1.32],[side*1.46,1.38,-1.32],.063,ink.steel,10);
  for(const z of [-1.26,3.89])b.box(side*1.358,.81,z,.026,.12,.22,ink.amber);
  sideText(b,side,'LAFD',.34,2.20,1.25,.16,ink.gold,1.334);
  sideText(b,side,'88',3.78,2.14,.50,.22,ink.white,1.344);
 }
 for(const x of [-.93,.93]){
  b.line([[x,2.36,-1.45],[x,2.36,4.37]],.03,ink.steel);
  for(let i=0;i<6;i++)b.box(x,2.42,2.45+i*.24,.37,.12,.15,ink.hose);
  b.rod([x,2.44,-.72],[x,2.44,.17],.16,ink.deepRed,12);
 }
 b.box(0,.60,4.52,2.73,.25,.30,ink.steel);
 b.box(0,1.54,4.466,2.44,1.48,.03,ink.deepRed);
 // Red/yellow chevrons and the rear number stay baked into the same mesh.
 for(let i=-4;i<4;i++){
  const x=i*.30;
  b.polygon([[x,.88,4.489],[x+.13,.88,4.489],[x+.43,1.45,4.489],[x+.30,1.45,4.489]],i%2?ink.red:ink.gold,[0,0,1]);
 }
 for(const side of [-1,1]){
  b.box(side*1.04,1.79,4.49,.20,.38,.04,ink.steel);
  b.box(side*1.04,1.86,4.52,.14,.15,.022,ink.brightRed);
  b.box(side*1.04,1.69,4.52,.14,.10,.022,ink.amber);
 }
 endText(b,'88',4.50,1.92,.66,.45,false,ink.white);
 b.rod([0,2.33,1.05],[0,2.53,1.05],.92,ink.dark,20);
 b.rod([0,2.53,1.05],[0,2.64,1.05],.78,ink.steel,20);
 b.box(0,2.69,1.05,1.07,.34,.99,ink.red);
}

function aerial(b){
 const {pivot,tip,basketDeck,basketWidth,basketDepth}=fireTruckSpec.ladder;
 const start=new T.Vector3(...pivot),end=new T.Vector3(...tip),axis=end.clone().sub(start).normalize();
 const depth=new T.Vector3(0,-axis.z,axis.y),length=start.distanceTo(end);
 const p=(distance,side=0,offset=0)=>start.clone().addScaledVector(axis,distance).addScaledVector(depth,offset).add(new T.Vector3(side,0,0)).toArray();
 // Three overlapping, tapering telescopic sections. Rungs and diagonal side
 // bracing are real open geometry, not an opaque pole.
 for(const section of [{a:0,b:8.7,w:1.12,d:.43},{a:7.3,b:15.8,w:.89,d:.36},{a:14.4,b:length,w:.67,d:.29}]){
  for(const side of [-1,1])for(const layer of [-1,1])b.rod(p(section.a,side*section.w/2,layer*section.d/2),p(section.b,side*section.w/2,layer*section.d/2),.045,ink.light,6);
  const count=Math.ceil((section.b-section.a)/.53);
  for(let i=0;i<=count;i++){
   const t=section.a+(section.b-section.a)*i/count;
   b.rod(p(t,-section.w/2,-section.d/2),p(t,section.w/2,-section.d/2),.029,ink.steel,6);
   if(i<count){
    const next=section.a+(section.b-section.a)*(i+1)/count;
    for(const side of [-1,1])b.rod(p(t,side*section.w/2,-section.d/2),p(next,side*section.w/2,section.d/2),.022,ink.shade,5);
   }
  }
  b.rod(p(section.a,-section.w/2,section.d/2),p(section.a,section.w/2,section.d/2),.04,ink.steel,6);
 }
 // Twin lift rams anchor the raised aerial to the fixed turntable.
 for(const side of [-1,1]){
  b.rod([side*.46,1.97,.12],p(2.8,side*.37,-.15),.10,ink.steel,8);
  b.rod([side*.46,1.97,.12],p(1.4,side*.41,-.15),.145,ink.deepRed,8);
 }
 const [x,y,z]=basketDeck,w=basketWidth/2,d=basketDepth/2;
 b.box(x,y,z,basketWidth,.12,basketDepth,ink.steel);
 b.box(x,y-.10,z,basketWidth+.05,.09,basketDepth+.03,ink.dark);
 for(const side of [-1,1]){
  b.box(x+side*w,y+.28,z,.065,.53,basketDepth,ink.red);
  b.box(x+side*w,y+.49,z,.072,.08,basketDepth,ink.white);
  b.line([[x+side*w,y+.02,z-d],[x+side*w,y+.96,z-d],[x+side*w,y+.96,z+d],[x+side*w,y+.02,z+d]],.033,ink.light);
 }
 // The front rail stays below the default downward sightline from the eye.
 b.line([[x-w,y+.02,z-d],[x-w,y+.82,z-d],[x+w,y+.82,z-d],[x+w,y+.02,z-d]],.033,ink.light);
 b.rod([x-w,y+.48,z-d],[x+w,y+.48,z-d],.026,ink.steel,6);
 b.line([[x-w,y+.02,z+d],[x-w,y+.96,z+d],[x+w,y+.96,z+d],[x+w,y+.02,z+d]],.033,ink.light);
 b.box(x,y+.28,z+d,basketWidth,.53,.065,ink.red);
 b.box(x,y+.49,z+d+.005,basketWidth,.08,.072,ink.white);
 endText(b,'88',z+d+.045,y+.28,.48,.32,false,ink.white);
 b.box(x+.56,y+.71,z+.35,.26,.18,.29,ink.dark);
 for(const u of [.49,.62])b.rod([u,y+.80,z+.35],[u,y+.94,z+.35],.025,ink.steel,6);
}

export function createFireTruck(material){
 const root=new T.Group();root.name=fireTruckSpec.name;root.rotation.order='YXZ';
 const b=metalwork(material);
 for(const x of [-.53,.53])b.box(x,.63,.01,.19,.25,8.92,ink.dark);
 cab(b);equipment(b);
 for(const [x,,z] of fireTruckSpec.wheelCenters)wheel(b,Math.sign(x),z);
 aerial(b);b.finish(root);
 root.userData.wheelCount=6;root.userData.wheelCenters=fireTruckSpec.wheelCenters;
 root.userData.footprint=fireTruckSpec.body;root.userData.camera=fireTruckSpec.camera;
 root.userData.basketDeck=fireTruckSpec.ladder.basketDeck;
 root.userData.extendedLadder=true;
 return root;
}
