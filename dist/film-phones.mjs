import * as T from './vendor/three.module.min.js';
import {buildOutdoorPhoneFixtures,outdoorKeyFaces,paintOutdoorKeys} from './outdoor-payphone.mjs';
import {mallFloorRise} from './north-garage-stairs.mjs';
import {footPassage} from './freeway-plan.mjs';

const upstairs=2*mallFloorRise;
// The booth sits against the west return of the Vince's Pets / Chipyard
// alcove. Its open face points east into the clear shared forecourt.
const sully={p:[63.5,190.5],y:upstairs,yaw:Math.PI/2};
// The Ventura doors span x=193..207. Use the solid return wall east of the
// glazed entrance, leaving the doorway and its view from the pavement clear.
const entrancePhones=[[229,502.45],[233,502.45]];
const tunnelCase=[-155,footPassage.north+.18];

export const phoneStops=[
 {id:'commando-phone',film:'Commando',where:'Level 3 alcove between Vince’s Pets and the Chipyard',name:'Sully’s telephone booth',directoryName:'Commando · Telephone booth by Vince’s Pets and the Chipyard',level:2,p:[74,190.5],target:sully.p,pitch:-.12,fov:59},
 {id:'public-phones',where:'Robinson’s entrance on Ventura',name:'Robinson’s entrance payphones',level:0,height:-.11,p:[228.8,513.35],target:[231,502.45],pitch:-.12,fov:56,outdoor:true},
 {id:'tunnel-prop-case',film:'Commando',where:'Camarillo pedestrian tunnel',name:'Camarillo tunnel · Prop case',level:0,p:[-158.3,-167.6],target:tunnelCase,pitch:-.10,fov:65,height:.025,outdoor:true,finish:'brick'}
];
export const phoneSolids=[
 {...sully,w:1.12,d:1.08},
 ...entrancePhones.map(p=>({p,y:0,yaw:0,w:.88,d:.49}))
];

function phoneFace(g,w,h,withKeys=true){
 const m=g.createLinearGradient(0,0,w,0);
 m.addColorStop(0,'#757b79');m.addColorStop(.12,'#aeb4af');m.addColorStop(.55,'#ccd1c9');m.addColorStop(.88,'#9ba29d');m.addColorStop(1,'#737b77');
 g.fillStyle=m;g.fillRect(0,0,w,h);
 g.fillStyle='#25353b';g.fillRect(15,10,226,72);
 g.font='bold 21px Arial';g.textAlign='left';g.fillStyle='#faf8df';g.fillText('Local calls',25,40);g.font='17px Arial';g.fillText('Deposit first',25,65);
 g.fillStyle='#e8e8d7';g.fillRect(163,22,65,27);g.fillStyle='#242d30';g.fillRect(174,30,44,8);
 g.fillStyle='#434e51';g.font='bold 11px Arial';g.fillText('COIN RELEASE',146,98);
 g.fillStyle='#dee4d6';g.fillRect(83,111,113,27);g.lineWidth=2;g.strokeStyle='#657770';g.strokeRect(83,111,113,27);
 g.fillStyle='#263c3c';g.textAlign='center';g.font='bold 14px monospace';g.fillText('213  555-0164',139,131);
 if(withKeys){
  const keys=['1','2','3','4','5','6','7','8','9','✱','0','#'];
  const letters=['','ABC','DEF','GHI','JKL','MNO','PRS','TUV','WXY','','OPER',''];
  g.fillStyle='#394244';g.fillRect(79,149,124,146);
  for(let i=0;i<keys.length;i++){
   const x=84+i%3*40,y=154+Math.floor(i/3)*35;
   g.fillStyle='#727a7b';g.fillRect(x,y,34,29);g.fillStyle='#e8ece6';g.fillRect(x,y,31,25);
   g.fillStyle='#1e2b2f';g.font='bold 16px Arial';g.fillText(keys[i],x+15,y+15);
   g.font='bold 7px Arial';g.fillText(letters[i],x+15,y+22);
  }
 }
 g.fillStyle='#162025';g.fillRect(29,170,26,88);
 g.fillStyle='#34464b';g.fillRect(94,313,104,62);g.fillStyle='#181f22';g.fillRect(103,336,86,25);
 g.fillStyle='#b9c4be';g.fillRect(104,331,83,5);
 g.font='bold 10px Arial';g.fillText('COIN RETURN',146,325);
 g.strokeStyle='#677374';g.strokeRect(15,388,227,73);g.fillStyle='#74807e';g.beginPath();g.arc(126,422,10,0,Math.PI*2);g.fill();
 g.fillStyle='#252f30';g.fillRect(122,420,9,3);
}

function phoneHeader(g,w,h){
 g.fillStyle='#e1eee6';g.fillRect(0,0,w,h);g.fillStyle='#174978';g.fillRect(0,0,87,h);
 g.strokeStyle='#eef7e9';g.lineWidth=4;g.beginPath();g.arc(44,32,24,0,2*Math.PI);g.stroke();
 g.fillStyle='#eef7e9';g.beginPath();g.moveTo(27,41);g.bezierCurveTo(31,35,33,34,33,27);
 g.bezierCurveTo(34,15,53,15,55,27);g.bezierCurveTo(55,34,56,36,61,41);g.closePath();g.fill();
 g.fillRect(40,43,8,3);g.fillStyle='#194878';g.font='bold 47px Arial';g.textAlign='center';g.textBaseline='middle';g.fillText('PHONE',297,h/2+2);
}
function directoryCover(g,w,h){
 g.fillStyle='#d9bc56';g.fillRect(0,0,w,h);g.fillStyle='#373527';g.font='bold 24px Arial';g.fillText('PHONE BOOK',8,32);
 g.font='15px Arial';g.fillText('AREA DIRECTORY',8,55);g.fillRect(8,67,w-16,3);g.font='bold 24px Georgia';g.fillText('Yellow Pages',8,109,w-16);
}
function propLabel(g,w,h){
 g.fillStyle='#212626';g.fillRect(0,0,w,h);
 for(let x=-38;x<w;x+=72){g.fillStyle='#e3dfcc';g.beginPath();g.moveTo(x+15,0);g.lineTo(x+51,0);g.lineTo(x+38,22);g.lineTo(x+2,22);g.fill();}
 g.fillStyle='#f4eedc';g.textAlign='center';g.font='bold 52px Arial';g.fillText('COMMANDO',w/2,78);
 g.font='20px monospace';g.fillText('PROP DEPT.   /   CAST RUBBER   /   1985',w/2,109);
}

// One asymmetric pane survives above the kick plate; its outer corner is missing.
function brokenPane(local,material){
 const points=[[-.43,.60],[-.43,1.95],[.42,1.95],[.42,1.51],[.22,1.30],[.16,1.39],[-.09,1.08],[-.23,1.02],[-.36,.86],[-.36,.60]];
 const shape=new T.Shape(points.map(([z,y])=>new T.Vector2(z,y)));
 const face=new T.ShapeGeometry(shape);local.mesh(face,material,.49,0,0,-Math.PI/2);face.dispose();
}

export function buildFilmPhones(kit){
 const {prop,mat,print}=kit;
 const metal=mat('payphone satin aluminum',0xb3b8b2,{roughness:.37,metalness:.48});
 const edge=mat('payphone bright trim',0xd9ded4,{roughness:.32,metalness:.49});
 const feet=mat('payphone iron base',0x494d4a);
 const dark=mat('payphone handset',0x222a2b,{roughness:.38});
 const blue=mat('public telephone enamel',0x245578,{roughness:.43});
 const glass=mat('booth glass',0xaed0d4,{side:T.DoubleSide,transparent:true,opacity:.17,depthWrite:false});
 const book=mat('telephone directory paper',0xd4b46d);
 const lit=mat('booth ceiling diffuser',0xffebc2,{emissive:0xffdda4,emissiveIntensity:.36});
 const legend=print('Bell telephone header',512,64,phoneHeader);
 const dial=print('coin telephone and keypad',256,472,phoneFace);
 const exteriorDial=print('outdoor coin telephone',256,472,(g,w,h)=>phoneFace(g,w,h,false));
 const keyPrint=print('outdoor telephone keys',144,176,paintOutdoorKeys);
 const keyFaces=outdoorKeyFaces(144,176,[0,0,144,176]);
 const cover=print('telephone directory cover',192,128,directoryCover);
 const slate=print('film prop inventory card',512,128,propLabel);
 const repair=print('telephone repair slip',256,128,(g,w,h)=>{
  g.translate(w/2,h/2);g.rotate(-.054);g.fillStyle='#efe0a0';g.fillRect(-115,-52,230,104);
  g.fillStyle='#803e2f';g.textAlign='center';g.font='bold 24px Arial';g.fillText('OUT OF ORDER',0,-10);
  g.fillRect(-90,1,180,2);g.font='14px monospace';g.fillText('SERVICE REQUEST  /  85',0,28);
 });

 // Place both earpieces ahead of the center grip. Each handset has a cast bow.
 function handset(l,x,y,z,angle=0){
  const pose=(a,b,c)=>[x+a*Math.cos(angle)-b*Math.sin(angle),y+a*Math.sin(angle)+b*Math.cos(angle),z+c];
  const path=[pose(0,-.112,0),pose(.014,-.064,.032),pose(.014,.06,.032),pose(0,.112,0)];
  for(let i=1;i<path.length;i++)l.rod(path[i-1],path[i],.021,dark);
  for(const sign of [-1,1]){
   const cup=pose(0,sign*.115,-.005);
   l.ball(...cup,.043,.040,.044,dark);
  }
 }

 function coinPhone(l,h,z,offHook){
  l.box(0,h,z,.32,.68,.12,dark);
  l.art(0,h,z+.064,.299,.648,dial);
  l.box(-.128,h+.092,z+.096,.057,.027,.064,edge);
  if(offHook){
   const cord=[[-.126,h-.04,z+.10],[-.13,h-.19,z+.16],[-.103,h-.41,z+.23],[-.046,h-.58,z+.29],[.022,h-.62,z+.30],[.061,h-.61,z+.29]];
   for(let i=1;i<cord.length;i++)l.rod(cord[i-1],cord[i],.010,feet);
   handset(l,.157,h-.61,z+.29,-1.24);
  }else{
   const cord=[[-.122,h-.12,z+.14],[-.128,h-.277,z+.17],[-.087,h-.335,z+.18],[-.046,h-.308,z+.165],[-.035,h-.14,z+.125]];
   for(let i=1;i<cord.length;i++)l.rod(cord[i-1],cord[i],.009,feet);
   handset(l,-.122,h+.025,z+.131);
  }
 }
 function header(l,y,z){
  l.box(0,y,z,1.06,.17,.13,blue);
  l.art(0,y,z+.067,.99,.125,legend);
 }
 const l=prop(sully.p,sully.y,sully.yaw);
 l.box(0,.046,0,1.04,.089,1.05,feet);
 l.box(0,.10,0,.98,.027,.97,metal);
 l.box(0,2.087,0,1.10,.105,1.10,metal);
 l.box(0,2.025,-.03,.83,.028,.70,lit);
 header(l,1.977,.47);
 l.box(0,1.977,-.42,1.06,.17,.13,blue);l.art(0,1.978,-.489,.99,.125,legend,Math.PI);
 for(const s of [-1,1]){
  const x=s*.49;
  l.box(x,1.04,-.47,.048,1.98,.047,metal);
  l.box(x,.31,0,.038,.40,.95,blue);
  l.box(x,.525,0,.049,.034,.97,edge);
  l.box(x,1.95,0,.049,.048,1.00,metal);
 }
 l.box(-.49,1.01,.47,.051,1.92,.048,metal);
 l.box(-.49,1.225,0,.024,1.37,.91,glass);
 // The right front upright has buckled inwards; its lower and upper ends still meet the frame.
 const bent=[[.49,.10,.47],[.49,.62,.47],[.39,.95,.324],[.43,1.37,.39],[.49,1.91,.47]];
 for(let i=1;i<bent.length;i++)l.rod(bent[i-1],bent[i],.030,metal);
 brokenPane(l,glass);
 l.box(0,1.20,-.47,.94,1.39,.022,glass);
 l.box(0,.31,-.47,.97,.41,.045,blue);
 l.box(0,1.15,-.411,.39,1.49,.089,metal);
 coinPhone(l,1.32,-.30,true);
 l.art(0,.80,-.359,.31,.155,repair);
 l.box(-.31,.87,-.277,.24,.037,.28,metal);

 // Lower, open-front hoods at the Ventura entrance form a bank of ordinary working-era phones.
 for(const p of entrancePhones){
  const b=prop(p,0,0);
  b.box(0,.035,0,.46,.070,.41,feet);b.box(0,.42,-.045,.25,.80,.22,metal);
  b.box(0,1.35,-.095,.80,1.31,.11,blue);
  for(const s of [-1,1]){
   b.box(s*.393,1.37,.03,.050,1.35,.35,metal);
   b.box(s*.391,1.60,.139,.029,.56,.10,glass);
  }
  b.box(0,2.04,.043,.86,.075,.43,metal);b.box(0,1.96,.217,.84,.105,.028,blue);
  b.art(0,1.96,.233,.78,.093,legend);
  b.box(0,.727,.069,.81,.054,.42,metal);
  const front=(name,x,y,z,w,h)=>b.art(x,y,z,w,h,name==='dial'?exteriorDial:cover);
  buildOutdoorPhoneFixtures(b,{metal:edge,dark,pages:book},front,()=>b.mesh(keyFaces,keyPrint,0,0,0));
 }

 keyFaces.dispose();

 // A shallow locked case mounts to the concrete. Its solid rubber film dummy is one casting.
 kit.mode('brick',()=>{
  const f=prop(tunnelCase,.025,0);
  const felt=mat('tunnel prop case felt',0x27382f),olive=mat('stunt rubber olive paint',0x667253);
  f.box(0,1.34,.003,1.47,.78,.058,dark);f.box(0,1.34,.038,1.39,.71,.018,felt);
  for(const x of [-.721,.721])f.box(x,1.34,.079,.033,.78,.144,metal);
  for(const y of [.96,1.72])f.box(0,y,.079,1.46,.032,.144,metal);
  f.rod([-.51,1.28,.098],[.47,1.44,.098],.071,olive);
  f.rod([-.535,1.276,.098],[-.45,1.291,.098],.085,dark);
  f.rod([.40,1.43,.098],[.49,1.444,.098],.084,dark);
  f.rod([-.30,1.301,.102],[-.23,1.313,.102],.077,book);
  f.rod([-.11,1.33,.10],[-.16,1.22,.10],.049,olive);
  for(const x of [-.39,.33])f.box(x,1.19,.081,.038,.14,.134,metal);
  f.art(0,1.083,.095,.61,.153,slate);
  f.box(0,1.34,.171,1.39,.707,.016,glass);
  f.box(.67,1.06,.185,.045,.051,.017,feet);
 });
}
