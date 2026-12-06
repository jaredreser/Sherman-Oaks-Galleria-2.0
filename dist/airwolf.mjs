import * as T from './vendor/three.module.min.js';
import {metalwork} from './movie-vehicles.mjs';
import {airwolfDimensions as dimensions} from './airwolf-plan.mjs';

const ink=Object.freeze({upper:0x26333d,shoulder:0x37454e,belly:0xd8dedc,trim:0x789299,
 dark:0x101c25,glass:0x305767,glint:0x6d9baa,metal:0xa9b9bd,rubber:0x141a20,
 letters:0xd7e5e5,rotor:0x26323a,tip:0xe5c879});
const glyphs={
 A:['01110','11011','11011','11111','11011','11011','11011'],
 I:['11111','00100','00100','00100','00100','00100','11111'],
 R:['11110','11011','11011','11110','11100','11010','11011'],
 W:['11011','11011','11011','11011','11111','11111','01010'],
 O:['01110','11011','11011','11011','11011','11011','01110'],
 L:['11000','11000','11000','11000','11000','11000','11111'],
 F:['11111','11000','11000','11110','11000','11000','11000']
};

function shell(b,sections,offset=0,cockpit=false){
 const rings=sections.map(([z,lo,hi,w])=>{
  const h=hi-lo;
  return [[-.54*w,lo],[.54*w,lo],[.86*w,lo+.14*h],[w,lo+.42*h],
   [.96*w,lo+.73*h],[.70*w,hi-.04*h],[0,hi],[-.70*w,hi-.04*h],
   [-.96*w,lo+.73*h],[-w,lo+.42*h],[-.86*w,lo+.14*h]].map(([x,y])=>[x+offset,y,z]);
 });
 for(let r=1;r<rings.length;r++)for(let i=0;i<11;i++){
  const glazed=cockpit&&((r===2||r===3)&&i>=3&&i<=8||r===4&&(i===3||i===4||i===7||i===8));
  const j=(i+1)%11,color=glazed?ink.glass:i<=2||i>=9?ink.belly:i===3||i===8?ink.shoulder:ink.upper;
  b.quad(rings[r-1][i],rings[r-1][j],rings[r][j],rings[r][i],color);
 }
 b.polygon(rings[0],ink.upper,[0,0,-1]);b.polygon(rings.at(-1),ink.upper,[0,0,1]);
}

function sideLettering(b,side){
 const {text,halfWidth:x,z,y,width,height}=dimensions.labels,sx=width/(text.length*6-1),sy=height/7;
 for(const [i,ch] of [...text].entries())for(let row=0;row<7;row++){
  // Merge neighboring pixels into short bars. Both signs remain geometry,
  // readable on devices with no canvas fonts or external image requests.
  const pattern=glyphs[ch][row];
  for(let col=0;col<5;col++)if(pattern[col]==='1'){
   const start=col;while(col+1<5&&pattern[col+1]==='1')col++;
   const left=-width/2+(i*6+start)*sx,right=-width/2+(i*6+col+.90)*sx,
    top=y+height/2-row*sy,bottom=top-sy*.90;
   b.side(side,[[z-side*left,bottom],[z-side*right,bottom],[z-side*right,top],[z-side*left,top]],ink.letters,x);
  }
 }
}

function fuselage(b){
 shell(b,[[-4.06,1.02,1.34,.16],[-3.78,.79,1.64,.55],[-3.15,.62,2.06,.90],
  [-2.25,.60,2.47,1.05],[-1.25,.62,2.51,1.09],[.20,.69,2.46,1.10],
  [1.10,.79,2.29,.91],[1.75,1.10,2.06,.61],[2.25,1.42,1.92,.31]],0,true);
 // Broad, sloped windscreen and the rounded side glazing form one continuous
 // cockpit silhouette. Thin structural frames remain visible between panes.
 for(const s of [-1,1]){
  b.line([[s*.55,1.149,-3.78],[s*.90,1.225,-3.15],[s*1.05,1.385,-2.25],[s*1.09,1.415,-1.25]],.018,ink.upper);
  b.line([[s*1.097,1.415,-1.25],[s*1.053,2.004,-1.25],[s*.766,2.438,-1.25]],.026,ink.upper);
  b.line([[s*.635,2.012,-3.15],[s*.741,2.413,-2.25]],.013,ink.glint);
  b.polygon([[s*1.102,1.93,-1.24],[s*1.061,2.36,-1.23],[s*1.055,2.31,-.42],[s*1.115,1.93,-.42]],ink.glass,[s,0,0]);
  b.polygon([[s*1.116,1.93,-.30],[s*1.057,2.29,-.30],[s*.975,2.18,.56],[s*1.084,1.91,.56]],ink.glass,[s,0,0]);
  b.line([[s*.83,1.64,-3.20],[s*1.071,1.64,-1.35],[s*1.102,1.91,-1.29]],.016,ink.trim);
  b.line([[s*1.074,1.65,-1.34],[s*1.034,2.36,-1.34]],.018,ink.dark);
  b.line([[s*1.102,1.30,-1.29],[s*1.115,1.88,-1.29]],.009,ink.dark);
  b.line([[s*1.11,1.30,-1.28],[s*1.115,1.30,-.41]],.009,ink.dark);
  b.box(s*1.123,1.86,-.53,.025,.035,.18,ink.metal);
  // Pale sponsons flank the rear cabin, carrying the wheeled undercarriage.
  b.polygon([[s*.86,1.22,-.89],[s*1.53,1.15,-.78],[s*1.57,1.26,.94],[s*.85,1.40,1.23]],ink.upper,[0,1,0]);
  shell(b,[[-1.25,.92,1.12,.10],[-.90,.73,1.29,.29],[.10,.68,1.41,.39],[1.12,.83,1.46,.30],[1.50,1.03,1.31,.10]],s*1.32);
  b.box(s*1.728,1.17,.32,.025,.07,.14,s<0?0xd74b4c:0x5ebc90);
  sideLettering(b,s);
 }
 b.line([[0,1.65,-3.78],[0,2.07,-3.15],[0,2.48,-2.25]],.025,ink.dark);
 b.line([[-.70,2.41,-2.23],[0,2.47,-2.23],[.70,2.41,-2.23]],.025,ink.upper);
 b.disk([0,.905,-3.868],[0,-.2,-1],.10,0xf3edd2,14);
 // Two compact rounded engine nacelles above the tapering rear fuselage.
 for(const s of [-1,1]){
  const cx=s*.48;
  shell(b,[[-1.10,2.37,2.57,.14],[-.80,2.31,2.85,.29],[.47,2.27,2.84,.31],[1.26,2.20,2.67,.24],[1.62,2.23,2.56,.17]],cx);
  b.rod([cx,2.48,1.48],[cx,2.48,1.73],.176,ink.metal,14,.152);
  b.disk([cx,2.48,1.738],[0,0,1],.124,ink.dark,14);
  b.disk([cx,2.55,-.954],[0,0,-1],.118,ink.dark,14);
  for(let z=-.54;z<.42;z+=.17)b.box(cx,2.856,z,.31,.014,.035,ink.dark);
 }
 b.rod([0,2.48,-.65],[0,3.38,-.65],.102,ink.metal,12,.085);
 b.rod([0,2.84,-.65],[0,3.08,-.65],.21,ink.upper,12,.17);
 for(const s of [-1,1])b.rod([s*.20,3.13,-.65],[s*.31,3.41,-.65],.025,ink.metal);
}

function tail(b){
 shell(b,[[2.25,1.42,1.92,.31],[3.40,1.67,2.02,.22],[4.60,1.91,2.14,.14],[5.60,2.14,2.32,.08]]);
 // Swept stabilizers and the tall, narrow fin preserve the recognizable
 // long tail even when the helicopter is seen from the rear chase camera.
 for(const s of [-1,1]){
  const foil=[[s*.07,2.02,4.38],[s*1.54,2.13,4.84],[s*1.51,2.14,5.15],[s*.07,2.09,4.95]];
  b.polygon(foil,ink.upper,[0,1,0]);
  b.polygon(foil.map(([x,y,z])=>[x,y-.05,z]),ink.belly,[0,-1,0]);
  b.line([[s*.08,2.02,4.38],[s*1.54,2.13,4.84],[s*1.51,2.14,5.15]],.022,ink.trim);
  b.side(s,[[4.93,2.13],[5.34,3.65],[5.72,3.62],[6.08,2.23],[5.65,2.08]],ink.upper,.072);
  b.side(s,[[5.34,3.56],[5.42,3.60],[5.64,3.58],[5.77,3.13],[5.63,3.15]],ink.belly,.076);
  b.side(s,[[5.13,2.12],[5.62,1.50],[5.96,1.54],[5.71,2.18]],ink.belly,.065);
 }
 b.line([[0,2.12,4.93],[0,3.65,5.34],[0,3.62,5.72],[0,2.23,6.08]],.045,ink.upper);
 b.rod([.05,2.37,5.35],[.36,2.37,5.35],.075,ink.metal,10);
 b.rod([0,3.64,5.42],[0,3.70,5.42],.051,0xc74747,10);
}

function gear(b){
 const wheel=(x,z,r,half=.10)=>{
  b.rod([x-half,r,z],[x+half,r,z],r,ink.rubber,20);
  for(const s of [-1,1])b.disk([x+s*(half+.004),r,z],[s,0,0],r*.52,ink.metal,14);
 };
 wheel(0,-3.10,.22,.085);
 b.rod([0,.39,-3.10],[0,.91,-2.91],.045,ink.metal,10);
 b.rod([0,.58,-2.97],[0,.92,-2.54],.029,ink.upper);
 for(const s of [-1,1]){
  wheel(s*1.48,1.15,.29,.11);
  b.rod([s*1.10,1.05,.82],[s*1.48,.34,1.15],.047,ink.metal,10);
  b.rod([s*1.44,.48,1.10],[s*1.18,.94,1.39],.026,ink.upper);
  b.rod([s*1.38,.41,1.15],[s*1.59,.41,1.15],.039,ink.metal,10);
 }
}

function mainBlades(b){
 // Exactly two opposed blades. Slightly tapered tips remain inside the
 // circular sweep contract, including the blade chord at every angle.
 for(const s of [-1,1]){
  const pts=[[s*.22,-.025,-.16],[s*4.78,-.025,-.23],[s*5.17,-.025,-.10],
   [s*5.17,-.025,.12],[s*.31,-.025,.17]];
  const top=pts.map(([x,y,z])=>[x,y+.05,z]);
  b.polygon(top,ink.rotor,[0,1,0]);b.polygon(pts,ink.rotor,[0,-1,0]);
  for(let i=0;i<pts.length;i++){const j=(i+1)%pts.length;b.quad(pts[i],top[i],top[j],pts[j],ink.rotor)}
  b.polygon([[s*4.99,.026,-.154],[s*5.17,.026,-.10],[s*5.17,.026,.12],[s*4.99,.026,.122]],ink.tip,[0,1,0]);
  b.polygon([[s*4.99,-.026,-.154],[s*5.17,-.026,-.10],[s*5.17,-.026,.12],[s*4.99,-.026,.122]],ink.tip,[0,-1,0]);
 }
 b.rod([0,-.05,0],[0,.05,0],.19,ink.metal,14);
}

function tailBlades(b){
 for(const s of [-1,1]){
  const pts=[[.026,s*.10,-.06],[.026,s*.74,-.09],[.026,s*.77,.02],[.026,s*.17,.105]];
  b.polygon(pts,ink.rotor,[1,0,0]);b.polygon(pts.map(([x,y,z])=>[-x,y,z]),ink.rotor,[-1,0,0]);
  b.polygon([[.027,s*.65,-.084],[.027,s*.74,-.09],[.027,s*.77,.02],[.027,s*.65,.035]],ink.tip,[1,0,0]);
 }
 b.rod([-.04,0,0],[.04,0,0],.09,ink.metal,12);
}

export function createAirwolf(material){
 const root=new T.Group();root.name='Airwolf helicopter';root.rotation.order='YXZ';
 root.userData.airwolf=true;root.userData.noWorldDamage=true;
 const body=metalwork(material);fuselage(body);tail(body);gear(body);body.finish(root);
 const main=new T.Group();main.name='Airwolf two-blade main rotor';main.position.fromArray(dimensions.mainRotor.center);
 const rotor=metalwork(material);mainBlades(rotor);rotor.finish(main);root.add(main);
 const tailRotor=new T.Group();tailRotor.name='Airwolf tail rotor';tailRotor.position.fromArray(dimensions.tailRotor.center);
 const tailBuilder=metalwork(material);tailBlades(tailBuilder);tailBuilder.finish(tailRotor);root.add(tailRotor);
 main.rotation.y=.18;tailRotor.rotation.x=.42;
 root.userData.stats={meshes:3,triangles:root.userData.stats.triangles+main.userData.stats.triangles+tailRotor.userData.stats.triangles,
  geometryBytes:root.userData.stats.geometryBytes+main.userData.stats.geometryBytes+tailRotor.userData.stats.geometryBytes,textures:0};
 root.userData.mainRotorBlades=2;root.userData.labels=dimensions.labels;
 let occupied=false,flight=0,speed=0;
 return {root,
  setOccupied(value){occupied=!!value},
  setFlight(value){flight=Number.isFinite(value)?Math.max(0,Math.min(1,value)):0},
  advance(dt){
   if(!root.visible||!Number.isFinite(dt)||dt<=0)return false;
   const step=Math.min(dt,.12),target=flight>.001?1:occupied?.72:0;
   speed+=(target-speed)*(1-Math.exp(-step*(target>speed?1.9:.72)));
   if(target===0&&speed<.002){speed=0;return false}
   if(speed===0)return false;
   main.rotation.y=(main.rotation.y+step*(34*speed))%(Math.PI*2);
   tailRotor.rotation.x=(tailRotor.rotation.x-step*(54*speed))%(Math.PI*2);
   return true;
  }
 };
}
