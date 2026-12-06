// All poses use the game's 0.31 m plan grid. A display's visible side is local +Z.
import {portalHouses} from './district-scenery.mjs';
const monroeBungalow=portalHouses[0];
export const roadsideDisplays=[
 {id:'shaq',p:[561,-368],y:0,yaw:-Math.PI/2,aim:[-.20,2.50,.793],eras:['photo','modern'],
  clue:'Look up at a quiet driveway hoop on the east side of Sepulveda, just south of the 101.'},
 {id:'eastwood',p:[867,489],y:0,yaw:0,aim:[.59,1.76,.19],eras:['brick','photo','modern'],
  clue:'Look in a dry cleaner’s window on Ventura, east of Sepulveda.'},
 {id:'monroe',p:[monroeBungalow.x,monroeBungalow.z+21],y:0,yaw:0,aim:[.97,1.17,-.047],eras:['brick','photo','modern'],
  clue:'Read the mail on the little bungalow block south of the dam, west of the 405.'},
 {id:'dean',p:[-507,606],y:0,yaw:Math.PI,aim:[-.15,.535,2.228],eras:['brick','photo','modern'],
  clue:'Pull up to the air hose at the Ventura service station west of Pioneer Chicken.'}
];

// Make an extruded profile in the XY plane. A little bevel catches the sun on rounded edges.
function profile(k,points,x,y,z,depth,color,bevel=.012){
 const s=new k.T.Shape();s.moveTo(...points[0]);
 for(const p of points.slice(1))s.lineTo(...p);
 s.closePath();
 return k.mesh(new k.T.ExtrudeGeometry(s,{depth,bevelEnabled:bevel>0,bevelSegments:1,steps:1,
  bevelSize:bevel,bevelThickness:bevel}),x,y,z,color);
}

function buildHoop(k){
 const {box,rod,ellipsoid,torus,label}=k,white='#efe8cb',purple='#472269',gold='#efb537';
 // A short apron joins the street's existing east sidewalk.
 box(0,.013,1.6,5.6,.045,7.5,'#ada99a');
 box(0,1.31,-2.24,5.65,2.62,.30,'#e7d7b7');
 box(0,1.22,-2.05,4.89,2.32,.14,'#8e9891');
 for(let j=0;j<6;j++)box(0,.29+j*.37,-1.965,4.78,.026,.022,'#61736b');
 for(const x of [-1.62,-.58,.58,1.62])box(x,2.08,-1.955,.84,.25,.025,'#4d6468');
 box(0,2.68,-2.25,6.0,.16,.76,'#834c3e');
 box(0,.10,-.66,.55,.20,.52,'#928d82');
 k.cylinder(0,1.62,-.66,.089,.11,3.22,'#606863',{metalness:.38});
 rod([0,2.70,-.66],[0,3.45,.05],.066,'#6b726c');
 rod([0,3.48,-.66],[0,3.57,.05],.058,'#6b726c');
 box(0,3.49,.02,2.08,1.15,.095,'#536358');
 box(0,3.49,.084,1.99,1.07,.037,'#e8dfc2');
 for(const x of [-.40,.40])box(x,3.40,.109,.051,.42,.012,'#a24e36');
 for(const y of [3.19,3.61])box(0,y,.109,.848,.049,.012,'#a24e36');
 box(0,3.15,.19,.35,.17,.22,'#a74f2a');
 const ringPoint=a=>[.34*Math.cos(a),3.115-.20*Math.max(0,Math.sin(a))-.058*Math.cos(a),.49+.33*Math.sin(a)];
 for(let i=0;i<16;i++)rod(ringPoint(i*Math.PI/8),ringPoint((i+1)*Math.PI/8),.029,'#c56230');
 for(let i=0;i<8;i++){
  const a=i*Math.PI/4;
  const [x,y,z]=ringPoint(a),b=[.18*Math.cos(a+.24),y-.32,.5+.14*Math.sin(a+.24)];
  rod([x,y,z],b,.011,white);if(i%2===0)rod(b,[.13*Math.cos(a+.5),y-.47,.5+.09*Math.sin(a+.5)],.009,white);
 }
 // The boots hang heel-high with oversized toes dropping outward. Independent
 // front profiles give their purple ankle panels and broad gold soles real depth.
 function boot(s,drop){
  const cx=s*.23,cy=2.31+drop,pt=([x,y])=>[cx+s*x,cy+y];
  const body=[[-.16,.22],[.09,.26],[.18,.15],[.22,-.025],[.38,-.21],[.60,-.36],[.63,-.48],[.55,-.53],[.35,-.46],[-.12,-.17],[-.22,-.06]];
  profile(k,body.map(pt),0,0,.57,.205,purple,.026);
  profile(k,[[-.21,-.07],[-.10,-.14],[.38,-.424],[.62,-.46],[.64,-.51],[.54,-.56],[.35,-.50],[-.15,-.20],[-.23,-.12]].map(pt),0,0,.548,.235,white,.010);
  profile(k,[[.035,.04],[.154,.015],[.26,-.17],[.49,-.285],[.56,-.375],[.39,-.33],[.19,-.23],[.125,-.14]].map(pt),0,0,.784,.013,gold,.004);
  const p3=p=>[...pt(p),.814];
  for(let j=0;j<4;j++){
   const d=j*.042;rod(p3([.044+d,.055-d*1.10]),p3([.162+d,-.015-d*1.10]),.012,white);
  }
  const [tx,ty]=pt([-.035,.17]);
  box(tx,ty,.788,.27,.151,.016,gold);
  label(tx,ty,.804,.25,.132,[s<0?'SHAQ':'34'],{bg:gold,ink:'#31174c'});
  const tie=p3([.055,.225]);
  rod(tie,[s*.09,2.76,.81],.015,white);rod([s*.09,2.76,.81],[.02,2.98,.78],.014,white);
 }
 boot(-1,.02);boot(1,-.095);
 torus(.027,2.85,.83,.058,.009,white,{rz:.23});
 box(0,1.22,-.50,1.02,.44,.063,'#84653b');
 label(0,1.22,-.459,.95,.37,['SHAQUILLE O’NEAL','LOS ANGELES  ·  34'],{bg:'#553e28',ink:'#ffe5a2'});
}

// A draped panel described by width, hem and depth across the body. Each
// woven band follows those folds, including the low diamond point of the hem.
function poncho(k){
 const surface=(u,v,push=0)=>{
  const t=Math.abs(u),half=1.04-.32*v;
  return [.12+half*u,1.06+.32*t+v*(1.43-.45*t),-.005+.094*(1-u*u)+.056*Math.cos(3.4*Math.PI*u)*(1-.5*v)+push];
 };
 const strip=(u0,u1,v0,v1,color,push=0)=>{
  const pts=[],idx=[],n=Math.max(2,Math.ceil((u1-u0)*12));
  for(let i=0;i<=n;i++){
   const u=u0+(u1-u0)*i/n;
   for(const v of [v0,v1])pts.push(...surface(u,typeof v==='function'?v(u):v,push));
   if(i<n){const a=i*2;idx.push(a,a+2,a+1,a+1,a+2,a+3)}
  }
  const g=new k.T.BufferGeometry();g.setAttribute('position',new k.T.Float32BufferAttribute(pts,3));g.setIndex(idx);g.computeVertexNormals();
  k.mesh(g,0,0,0,color);
 };
 strip(-1,1,0,1,'#696a48');
 strip(-1,1,.085,.112,'#e6d8b4',.006);strip(-1,1,.20,.235,'#e6d8b4',.006);
 for(let j=0;j<12;j++){
  const l=-1+j/6,r=l+1/6,mid=(l+r)/2;
  const zig=u=>.118+.069*(1-Math.abs(u-mid)/(r-l)*2);
  strip(l,r,zig,u=>zig(u)+.019,'#e6d8b4',.008);
 }
 const top=surface(0,1,.019);
 for(const side of [-1,1]){
  k.rod([top[0]+side*.19,top[1]-.015,top[2]],[top[0],top[1]-.18,top[2]+.045],.028,'#382f26');
  for(let n=1;n<11;n++){
   const u=side*n/11,p=surface(u,0,.011);
   k.rod(p,[p[0]+u*.014,p[1]-.075-.02*(n%2),p[2]+.015],.009,'#aa9a75');
  }
 }
}
function buildCleaner(k){
 const {box,rod,label}=k;
 box(0,1.65,-.49,5.72,3.30,.11,'#365557');
 box(0,1.62,-.418,5.38,2.75,.042,'#bcc5b5');
 box(0,.30,-.15,5.80,.41,.65,'#7e9387');
 for(const x of [-2.79,2.79])box(x,1.60,-.045,.11,2.90,.44,'#b8b3a3',{metalness:.40});
 box(0,3.02,-.045,5.72,.13,.44,'#c6c3b6',{metalness:.45});
 box(0,3.40,-.08,5.95,.64,.63,'#345956');
 label(0,3.39,.246,4.26,.46,['VALLEY CLEANERS'],{bg:'#345956',ink:'#fbefd2'});
 rod([-2.63,2.64,-.17],[2.63,2.64,-.17],.034,'#777d77');
 // Bags are illustrated with seam highlights rather than a transparent plane
 // over the clue. The glass's reflection stays at the two ends of the window.
 for(const [i,x] of [-2.33,-1.68,1.69,2.29].entries()){
  const color=['#3f4f55','#676159','#474f4b','#746d5e'][i];
  profile(k,[[-.30,-.64],[.30,-.64],[.29,.47],[.15,.58],[.07,.64],[-.07,.64],[-.15,.58],[-.29,.47]],x,1.68,-.24,.07,color);
  rod([x,2.62,-.15],[x,2.32,-.15],.012,'#7d7164');
  rod([x,2.27,-.148],[x-.27,2.14,-.148],.014,'#e0e5d9');rod([x-.27,2.14,-.148],[x-.30,1.06,-.148],.009,'#dbe5df');
  rod([x+.03,2.2,-.15],[x+.16,1.94,-.15],.009,'#c2c7bf');
 }
 rod([.12,2.64,-.04],[.12,2.46,.012],.017,'#77654e');poncho(k);
 rod([.24,2.22,.15],[.43,1.91,.18],.007,'#b7a16d');
 box(.59,1.76,.176,.96,.36,.021,'#c6ae80');
 label(.59,1.76,.196,.925,.335,['CLAIM  2714','EASTWOOD, CLINT'],{bg:'#fff0c5',ink:'#211d19'});
 k.ellipsoid(.21,1.88,.214,.026,.026,.010,'#6c583c');
 for(const x of [-2.58,2.61])rod([x,.62,.222],[x+.08,2.75,.222],.011,'#dce7de');
}

function buildMailbox(k){
 const {box,label,ellipsoid,cylinder,rod}=k;
 box(-.47,.55,0,.16,1.10,.18,'#8b8069');box(-.47,.99,.09,.58,.089,.37,'#a89c7e');
 const s=new k.T.Shape();s.moveTo(-.34,0);s.lineTo(.34,0);s.lineTo(.34,.26);
 s.absarc(0,.26,.34,0,Math.PI,false);s.closePath();
 k.mesh(new k.T.ExtrudeGeometry(s,{depth:.64,bevelEnabled:true,bevelSize:.012,bevelThickness:.012,bevelSegments:1,curveSegments:12}),
  -.47,1.00,-.32,'#789188',{metalness:.22});
 box(-.47,1.075,.34,.68,.058,.042,'#d3cbb1');
 box(-.47,1.50,.355,.17,.045,.068,'#d4d6c0',{metalness:.52});
 box(-.47,1.296,.346,.61,.19,.016,'#c2ae87');
 label(-.47,1.296,.359,.58,.173,['N. JEANE','DOUGHERTY'],{bg:'#efe4c7',ink:'#293c38'});
 box(-.089,1.40,-.007,.040,.36,.042,'#b04437');
 box(-.089,1.56,.074,.044,.094,.17,'#bd4f3f');
 for(const x of [.62,1.31])box(x,.65,-.13,.085,1.26,.10,'#80725d');
 box(.97,1.17,-.10,1.42,.78,.09,'#615844');
 label(.97,1.17,-.041,1.37,.72,['NEIGHBORHOOD HISTORY','Before She Was','Marilyn Monroe'],{bg:'#3b504a',ink:'#fae9b7',border:'#bfa678'});
 for(const x of [.325,1.615])for(const y of [.85,1.49])ellipsoid(x,y,-.031,.022,.022,.012,'#d7bd77');
 // A low path and two fence sections tie the mailbox to the existing bungalow.
 box(-.03,.016,-1.95,1.03,.042,2.48,'#bbae94');
 for(const side of [-1,1]){
  const x=side<0?-2.40:2.70;
  for(const y of [.27,.67])box(x,y,-1.43,1.50,.070,.08,'#a09b83');
  for(let j=0;j<6;j++){
   const q=x-.66+j*.264;box(q,.46,-1.38,.106,.87,.08,'#d2c9a9');
   const fin=cylinder(q,.94,-1.38,0,.075,.13,'#d2c9a9');fin.rotation.y=Math.PI/4;
  }
 }
}

// Original two-ink-style illustration, painted directly onto the station's
// framed print. The sweep of hair and upturned jacket collar carry at a distance.
function deanPortrait(c,w,h){
 c.save();c.scale(w/400,h/500);
 const paper=c.createLinearGradient(0,0,400,500);paper.addColorStop(0,'#c1ab83');paper.addColorStop(.64,'#f0dfb6');paper.addColorStop(1,'#a88d64');
 c.fillStyle=paper;c.fillRect(0,0,400,500);
 const dark='#372e2a',shadow='#967354',light='#e7c39a';
 function paint(color,path){
  c.fillStyle=color;c.beginPath();path();c.closePath();c.fill();
 }
 paint('#796853',()=>{c.moveTo(28,500);c.quadraticCurveTo(41,415,110,385);c.lineTo(156,356);c.lineTo(244,355);c.lineTo(310,391);c.quadraticCurveTo(368,421,386,500)});
 paint(dark,()=>{c.moveTo(15,500);c.quadraticCurveTo(47,414,113,392);c.lineTo(128,330);c.lineTo(182,373);c.lineTo(228,376);c.lineTo(274,331);c.lineTo(278,385);c.quadraticCurveTo(354,402,389,500)});
 paint(shadow,()=>{c.moveTo(157,314);c.lineTo(158,364);c.lineTo(195,390);c.lineTo(236,367);c.lineTo(249,307)});
 paint(light,()=>{c.moveTo(117,185);c.quadraticCurveTo(132,105,202,101);c.quadraticCurveTo(276,97,289,181);c.lineTo(281,266);c.quadraticCurveTo(274,295,235,322);c.quadraticCurveTo(207,347,173,335);c.quadraticCurveTo(133,316,119,284);c.quadraticCurveTo(105,247,117,185)});
 paint('#ad8668',()=>{c.moveTo(116,186);c.quadraticCurveTo(113,212,130,229);c.lineTo(137,263);c.lineTo(151,280);c.lineTo(149,300);c.lineTo(180,329);c.quadraticCurveTo(131,317,119,282);c.quadraticCurveTo(104,245,116,186)});
 paint('#b88e6c',()=>{c.moveTo(287,202);c.quadraticCurveTo(293,185,304,197);c.quadraticCurveTo(311,218,291,239);c.lineTo(282,247)});
 paint(dark,()=>{c.moveTo(120,224);c.quadraticCurveTo(94,213,97,183);c.quadraticCurveTo(69,139,105,114);c.quadraticCurveTo(71,107,94,86);c.quadraticCurveTo(111,71,145,79);c.quadraticCurveTo(133,55,150,47);c.quadraticCurveTo(178,33,208,64);c.quadraticCurveTo(242,32,274,61);c.quadraticCurveTo(321,77,298,126);c.quadraticCurveTo(322,151,287,202);c.lineTo(279,220);c.lineTo(268,191);c.quadraticCurveTo(283,133,251,124);c.quadraticCurveTo(230,113,208,130);c.quadraticCurveTo(159,160,121,157);c.lineTo(124,188)});
 function stroke(color,width,points){
  c.strokeStyle=color;c.lineWidth=width;c.lineCap='round';c.beginPath();c.moveTo(points[0],points[1]);
  for(let j=2;j<points.length;j+=4)c.quadraticCurveTo(points[j],points[j+1],points[j+2],points[j+3]);c.stroke();
 }
 for(const p of [[101,101,129,86,147,98],[129,104,169,99,191,112],[154,69,178,60,198,83],[167,114,207,104,228,84],[218,93,259,55,277,84],[253,104,287,93,287,123]])
  stroke('#79644c',5,p);
 stroke(dark,7,[138,201,159,188,179,203]);stroke(dark,7,[215,195,241,178,261,189]);
 stroke('#4b3c32',4,[139,215,158,205,176,214]);stroke('#4b3c32',4,[216,209,237,197,255,201]);
 paint(dark,()=>c.arc(159,212,4,0,Math.PI*2));paint(dark,()=>c.arc(236,203,4,0,Math.PI*2));
 stroke(shadow,5,[194,211,186,240,178,260,189,264,202,258]);
 stroke('#694e3c',4,[161,285,181,275,193,279,207,276,221,271]);
 stroke(shadow,3,[171,292,194,298,210,284]);stroke('#b29772',4,[127,353,151,390,168,406]);
 stroke('#b29772',4,[265,351,247,386,232,403]);c.restore();
}

function speedsterBody(k){
 const {box,ellipsoid,cylinder,torus,rod,label}=k,pz=1.40;
 // Cross sections are taken along the length; low cowl, high rear haunches,
 // little windscreen, and separate soft fenders leave the cockpit open above.
 const rows=[[-2.13,.44,.49],[-1.94,.66,.58],[-1.38,.80,.67],[-.62,.81,.73],[.15,.78,.63],[.91,.81,.64],[1.53,.78,.75],[1.93,.62,.65],[2.10,.43,.51]];
 const pos=[],idx=[];
 for(const [x,w,h] of rows){
  const arc=[[-w*.90,.26],[-w,.41],[-w*.93,h-.05],[-w*.58,h],[0,h+.026],[w*.58,h],[w*.93,h-.05],[w,.41],[w*.90,.26]];
  for(const [z,y] of arc)pos.push(x,y,pz+z);
 }
 const stride=9;
 for(let i=0;i<rows.length-1;i++)for(let j=0;j<stride;j++){
  const a=i*stride+j,b=i*stride+(j+1)%stride,d=a+stride,e=b+stride;
  idx.push(a,b,d,b,e,d);
 }
 for(let j=1;j<stride-1;j++){const e=(rows.length-1)*stride;idx.push(0,j+1,j,e,e+j,e+j+1)}
 const g=new k.T.BufferGeometry();g.setAttribute('position',new k.T.Float32BufferAttribute(pos,3));g.setIndex(idx);g.computeVertexNormals();
 k.mesh(g,-.10,0,0,'#bbc4c2',{metalness:.62,roughness:.29});
 for(const x of [-1.38,1.24])for(const s of [-1,1]){
  const z=pz+s*.735;
  ellipsoid(x,.55,z,.56,.22,.195,'#c3ccca',{metalness:.55});
  torus(x,.355,pz+s*.815,.26,.088,'#302f2e');
  cylinder(x,.355,pz+s*.875,.212,.212,.10,'#b0b8b2',{rx:Math.PI/2,metalness:.64});
  for(let j=0;j<8;j++){const a=j*Math.PI/4;
   ellipsoid(x+.152*Math.cos(a),.355+.152*Math.sin(a),pz+s*.933,.021,.029,.012,'#3e4845');
  }
  ellipsoid(x,.355,pz+s*.942,.078,.078,.022,'#b9bfb5',{metalness:.70});
 }
 for(const s of [-1,1]){
  ellipsoid(-1.81,.63,pz+s*.60,.36,.175,.23,'#c5cecc',{metalness:.55});
  ellipsoid(-2.035,.68,pz+s*.61,.073,.091,.146,'#f1deb4',{metalness:.28});
  ellipsoid(1.88,.60,pz+s*.59,.14,.05,.10,'#ad4436');
 }
 ellipsoid(.18,.67,pz,.75,.075,.50,'#232a29');
 for(const s of [-1,1]){
  ellipsoid(.30,.697,pz+s*.23,.36,.07,.18,'#724637');
  ellipsoid(.59,.80,pz+s*.23,.085,.19,.185,'#704637');
 }
 for(const s of [-1,1])rod([-.57,.73,pz+s*.45],[-.45,.96,pz+s*.43],.022,'#c6c8b8');
 rod([-.45,.96,pz-.43],[-.45,.96,pz+.43],.024,'#bcc1b5');
 torus(-.27,.78,pz+.23,.125,.016,'#58423b',{ry:Math.PI/2-.12});
 for(let i=0;i<5;i++)box(-1.81,.45,pz+(i-2)*.077,.15,.05,.034,'#4d5450');
 const plate=k.mesh(new k.T.CircleGeometry(.27,32),-.15,.537,pz+.817,'#fff6dd');plate.scale.y=.84;
 label(-.15,.534,pz+.834,.37,.21,['130'],{bg:'#fff6dd',ink:'#242422'});
}
function buildService(k){
 const {box,rod,torus,label,art,ellipsoid}=k;
 box(0,.004,6.0,8.64,.028,21.50,'#b0a99b');
 // Dress the existing block wall as the station office. The portrait faces
 // the same forecourt as the doors of the parked roadster.
 box(0,1.57,-3.11,7.43,3.14,.48,'#d3cbb6');
 box(0,1.71,-2.83,6.93,2.30,.08,'#405958');
 box(-.64,1.72,-2.766,.055,2.29,.033,'#b4b3a1');
 box(2.44,1.72,-2.766,.055,2.29,.033,'#b4b3a1');
 for(const x of [-2.81,-2.55])rod([x,.80,-2.75],[x+.34,2.70,-2.75],.014,'#82958b');
 box(0,3.19,-2.17,7.72,.23,1.89,'#974a3c');
 box(0,3.30,-2.17,7.75,.058,1.92,'#e3ceb0');
 label(-1.93,2.17,-2.76,2.41,.58,['VALLEY SERVICE'],{bg:'#405958',ink:'#faebcf'});
 box(1.31,1.95,-2.73,1.39,1.90,.08,'#786a52');
 art(1.31,2.02,-2.673,1.20,1.52,deanPortrait);
 label(1.31,1.18,-2.67,1.23,.23,['JAMES DEAN'],{bg:'#e1cda8',ink:'#392e22'});
 // Cast air meter, dial, coiled wall hose, and bright nickel tire chuck.
 box(-2.98,.08,.06,.57,.16,.57,'#77786d');
 box(-2.98,.92,.06,.34,1.63,.28,'#a54032');
 ellipsoid(-2.98,1.80,.06,.38,.42,.20,'#b54d3a');
 k.mesh(new k.T.CircleGeometry(.24,28),-2.98,1.82,.252,'#e4ddc0');
 label(-2.98,1.85,.261,.30,.20,['AIR'],{bg:'#e4ddc0',ink:'#443d30'});
 rod([-2.98,1.76,.273],[-2.87,1.66,.273],.009,'#483d30');
 for(let i=0;i<3;i++)torus(-3.17-i*.026,1.10-i*.03,.18+i*.047,.19,.018,'#343a35');
 rod([-3.33,1.05,.24],[-3.34,.71,.40],.021,'#343a35');rod([-3.34,.71,.40],[-3.30,.80,.42],.014,'#c1c2ad');
 speedsterBody(k);
}
export function buildRoadsideDisplay(id,k){
 switch(id){
  case 'shaq':return buildHoop(k);
  case 'eastwood':return buildCleaner(k);
  case 'monroe':return buildMailbox(k);
  case 'dean':return buildService(k);
 }
}
