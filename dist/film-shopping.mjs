import * as T from './vendor/three.module.min.js';
import {gridMetres} from './district-plan.mjs';
import {mallFloorRise} from './north-garage-stairs.mjs';
import {blocks,shopFace,foodCourtFace} from './plan.mjs';

// The anchors sit on existing shop fittings. X runs along each counter, +Z faces the customer.
const fast='Fast Times at Ridgemont High',valley='Valley Girl';
const foodBlock=blocks[2][5],perryFace=shopFace(foodBlock,foodBlock.ids.indexOf(355));
const perryWindow=perryFace.windows.at(-1),perryStart=perryFace.point(0),perryEnd=perryFace.point(1);
const perryAnchor=perryFace.point((perryWindow[0]+perryWindow[1])/2,-.67);
const perryYaw=-Math.atan2(perryEnd[1]-perryStart[1],perryEnd[0]-perryStart[0]);
// The 1990s display moves with its new counter; the 1980s anchor stays exact.
const renovatedPerryFace=foodCourtFace(355,'photo');
const renovatedPerryWindow=renovatedPerryFace.windows.at(-1);
const renovatedPerryStart=renovatedPerryFace.point(0),renovatedPerryEnd=renovatedPerryFace.point(1);
const renovatedPerry={
 anchor:renovatedPerryFace.point((renovatedPerryWindow[0]+renovatedPerryWindow[1])/2,-.67),
 yaw:-Math.atan2(renovatedPerryEnd[1]-renovatedPerryStart[1],renovatedPerryEnd[0]-renovatedPerryStart[0])
};
const scenes=[
 {id:'damones-tickets',name:'Damone’s concert tickets',film:fast,where:'Pacific Four',level:2,anchor:[119.6525,228.5846],yaw:2.872425,eye:[.16,1.86],look:[0,.63],lookY:1.32,fov:39},
 {id:'perrys-shift',name:'Stacy and Linda’s shift',film:fast,where:'Perry’s Pizza',level:2,anchor:perryAnchor,yaw:perryYaw,eye:[.06,1.94],look:[0,.14],lookY:1.87,fov:53},
 {id:'spicolis-vans',name:'Spicoli’s checkerboard Vans',film:fast,where:'Foot Locker',level:0,anchor:[183.5334,313.1281],yaw:-2.801320,eye:[.17,1.65],look:[0,.53],lookY:1.36,fov:36},
 {id:'valley-shopping',name:'Julie’s shopping counter',film:valley,where:'Laury’s',finish:'brick',level:1,anchor:[148.9395,143.9169],yaw:-2.316216,eye:[-.12,2.08],look:[0,.49],lookY:1.53,fov:52},
 {id:'plimsouls-single',name:'The Plimsouls at Sam Goody',film:valley,where:'Sam Goody Records',level:2,anchor:[135.2903,105.5052],yaw:Math.PI/2,eye:[-.18,1.61],look:[0,.22],lookY:2.08,fov:47},
 {id:'julies-prom-dress',name:'Julie’s prom dress',film:valley,where:'Windsor Fashion',level:0,anchor:[142.9127,247.7092],yaw:2.269456,eye:[.16,2.70],look:[.12,0],lookY:1.54,fov:47}
];
function point({anchor,yaw},x,z){
 const c=Math.cos(yaw),s=Math.sin(yaw);
 return [anchor[0]+(c*x+s*z)/gridMetres,anchor[1]+(-s*x+c*z)/gridMetres];
}
export const shoppingStops=scenes.map(scene=>{
 const {id,name,film,where,finish,level,eye,look,lookY,fov}=scene;
 return {id,name,film,where,finish,level,p:point(scene,...eye),target:point(scene,...look),
  pitch:Math.atan2(lookY-1.64,Math.hypot(eye[0]-look[0],eye[1]-look[1])),fov,
  ...(id==='perrys-shift'?{eraOverrides:{photo:{p:point(renovatedPerry,...eye),target:point(renovatedPerry,...look)}}}:{})};
});
// These two shallow fixtures extend a few inches beyond the existing racks.
export const shoppingSolids=[
 {p:point(scenes[3],0,.40),y:mallFloorRise,w:1.28,d:.55,yaw:scenes[3].yaw,finish:'brick'},
 {p:point(scenes[2],0,.51),y:0,w:.81,d:.33,yaw:scenes[2].yaw}
];

const ink='#262324',paper='#f1e5c9',red='#ae3d36';
function fill(g,c,x,y,w,h){g.fillStyle=c;g.fillRect(x,y,w,h)}
function type(g,str,x,y,font,color,align='left',width=240){
 g.textAlign=align;g.font=font;g.fillStyle=color;g.fillText(str,x,y,width);
}
// One shared sheet for flat print, cloth, the shoe uppers and the molded waffle sole.
const artCells=['ticket','badge','apronS','apronL','pizzaSlip','pizzaLid','sneaker','waffle','shelf','pinkSlip','priceTag','flyer','sleeve','lace','florist','till'];
function paintCell(key,g){
 const W=256,H=160;
 if(key==='ticket'){
  fill(g,'#e6bea3',0,0,W,H);fill(g,'#f0cabc',3,8,W-6,H-16);
  fill(g,ink,5,12,W-10,8);fill(g,red,8,104,188,4);
  type(g,'PACIFIC CONCERTS',15,40,'bold 14px monospace',ink);
  type(g,'VAN HALEN',13,91,'900 italic 48px sans-serif',ink,'left',181);
  type(g,'ADMIT ONE',14,131,'bold 18px monospace',ink);
  type(g,'FLOOR',220,52,'bold 12px monospace',ink,'center');
  type(g,'B',221,100,'bold 45px monospace',ink,'center');
  type(g,'04182',218,142,'bold 12px monospace',red,'center');
  for(let y=1;y<160;y+=11)fill(g,'#6d5349',196,y,2,6);
 }else if(key==='badge'){
  fill(g,'#ac8852',0,0,W,H);fill(g,'#3d2824',6,9,244,142);fill(g,'#e2c485',13,53,230,3);
  type(g,'PACIFIC FOUR',128,43,'bold 28px serif','#f4d699','center');
  type(g,'M. RATNER',128,110,'bold 43px sans-serif',paper,'center');
  type(g,'U S H E R',128,139,'bold 16px monospace','#e9be74','center');
 }else if(key.startsWith('apron')){
  const c=key==='apronS'?'#f6e1bb':'#ede1b4';g.fillStyle=c;
  g.beginPath();g.moveTo(77,6);g.lineTo(177,6);g.quadraticCurveTo(171,43,221,50);
  g.lineTo(237,153);g.quadraticCurveTo(128,161,19,153);g.lineTo(34,50);
  g.quadraticCurveTo(82,45,77,6);g.fill();
  fill(g,'#b84936',41,110,174,4);fill(g,'#b84936',38,118,180,2);
  type(g,'Perry’s',128,88,'bold italic 36px Georgia',red,'center');
  fill(g,'#573e32',87,20,82,22);type(g,key==='apronS'?'STACY':'LINDA',128,36,'bold 17px monospace','#fff6da','center',78);
  g.strokeStyle='#c4a581';g.lineWidth=2;g.strokeRect(85,92,85,35);
 }else if(key==='pizzaLid'){
  fill(g,'#dec298',0,0,W,H);g.strokeStyle=red;g.lineWidth=4;g.strokeRect(10,10,236,140);
  type(g,'Perry’s',127,83,'bold italic 70px Georgia',red,'center');
  type(g,'P I Z Z A',128,118,'bold 22px serif',red,'center');
 }else if(key==='pizzaSlip'){
  fill(g,'#fff4c8',0,0,W,H);fill(g,'#bd6051',7,34,242,3);
  type(g,'DELIVERY   0182',15,27,'bold 23px monospace',red);
  for(let y=72;y<=137;y+=32)fill(g,'#aac1af',10,y,234,1);
  type(g,'J. Spicoli',13,71,'italic 32px Georgia','#253a54');
  type(g,'Mr. Hand’s class',12,104,'italic 25px Georgia','#253a54');
  type(g,'1 pizza',12,138,'italic 23px Georgia','#253a54');
 }else if(key==='sneaker'){
  for(let y=0;y<8;y++)for(let x=0;x<16;x++)fill(g,(x+y)%2?'#242325':'#eae4d5',x*16,y*20,16,20);
 }else if(key==='waffle'){
  fill(g,'#c38952',0,0,W,H);g.strokeStyle='#784b28';g.lineWidth=4;
  for(let y=-16;y<185;y+=24)for(let x=-16;x<285;x+=25){
   const dx=x+(y%48===8?12:0);g.beginPath();g.moveTo(dx,y+10);g.lineTo(dx+10,y);
   g.lineTo(dx+20,y+10);g.lineTo(dx+10,y+21);g.closePath();g.stroke();
  }
 }else if(key==='shelf'){
  g.save();g.scale(1,.50);fill(g,'#ebdfbc',0,0,W,H);fill(g,'#a6473f',0,0,23,H);
  type(g,'VANS',38,63,'900 italic 59px sans-serif',ink);
  type(g,'CHECKERBOARD',39,101,'bold 24px monospace',ink,'left',196);
  type(g,'SLIP-ON',40,132,'18px monospace',ink);g.restore();
  fill(g,'#ecdab9',0,80,256,80);fill(g,'#785057',0,80,14,80);
  type(g,'A MILLION MILES AWAY',23,113,'bold 20px sans-serif',ink,'left',226);
  type(g,'The Plimsouls  /  7-inch single',23,144,'15px monospace','#65444d','left',225);
 }else if(key==='pinkSlip'){
  fill(g,'#e3a3ad',0,0,W,H);type(g,'CHARGE SLIP',12,32,'bold 25px monospace','#633e51');
  for(const y of [49,87,128])fill(g,'#ac7686',9,y,235,2);
  type(g,'LAURY’S',13,78,'19px monospace','#684557');
  type(g,'Customer copy',16,119,'italic 19px serif','#694955');
 }else if(key==='priceTag'){
  fill(g,'#f4dec3',0,0,W,H);fill(g,'#963b60',0,0,W,26);
  type(g,'LAURY’S',128,59,'bold 22px sans-serif',ink,'center');
  type(g,'$24.95',126,127,'42px monospace',ink,'center');
 }else if(key==='flyer'){
  fill(g,'#e9dcb7',0,0,W,H);fill(g,'#282928',6,7,244,145);
  g.fillStyle='#dc7c98';g.beginPath();g.moveTo(0,140);g.lineTo(210,0);g.lineTo(253,0);g.lineTo(45,160);g.fill();
  type(g,'LIVE IN HOLLYWOOD',128,28,'bold 14px monospace',paper,'center');
  g.save();g.translate(126,87);g.rotate(-.045);type(g,'THE PLIMSOULS',0,0,'900 italic 41px sans-serif','#fff3d7','center',234);g.restore();
  type(g,'POWER POP   /   TONIGHT',126,139,'bold 15px monospace',paper,'center');
  for(let i=0;i<210;i++)fill(g,i%3?'#d0c2a6':'#40373d',(i*83)%251,(i*67)%151,1,1);
 }else if(key==='sleeve'){
  fill(g,'#21343a',0,0,W,H);
  for(let j=0;j<20;j++){g.strokeStyle=j%2?'#778c89':'#b9a387';g.lineWidth=1;g.beginPath();g.moveTo(-15,j*11);g.lineTo(256,148-j*8);g.stroke()}
  fill(g,'#26343a',4,7,248,37);type(g,'THE PLIMSOULS',128,32,'bold 25px sans-serif',paper,'center');
  fill(g,'#bfa18f',8,118,240,29);type(g,'A MILLION MILES AWAY',128,137,'bold 14px monospace',ink,'center');
 }else if(key==='lace'){
  fill(g,'#f4e8d7',0,0,W,H);g.strokeStyle='#c4aaa4';g.lineWidth=1.2;
  for(let j=0;j<5;j++)for(let i=-1;i<9;i++){
   const x=i*35+(j%2)*17,y=j*34+7;
   for(let k=0;k<5;k++){
    const a=k*2*Math.PI/5;g.beginPath();g.ellipse(x+Math.cos(a)*4.5,y+Math.sin(a)*4.5,5.8,2.4,a,0,Math.PI*2);g.stroke();
   }
   g.beginPath();g.moveTo(x+7,y+5);g.quadraticCurveTo(x+13,y+24,x+29,y+30);g.stroke();
  }
 }else if(key==='florist'){
  fill(g,'#e5dfc5',0,0,W,H);g.strokeStyle='#7a9270';g.lineWidth=4;g.strokeRect(7,7,242,146);
  type(g,'for',38,43,'italic 26px Georgia','#695959');type(g,'Julie',130,121,'italic 72px Georgia','#7d4d61','center');
 }else if(key==='till'){
  fill(g,'#162819',0,0,W,H);type(g,'  4.95',230,124,'bold 87px monospace','#aed88d','right',216);
 }
}
function makePrintedFaces(kit){
 const cols=4,rows=4,W=1024,H=640;
 const atlas=kit.print('Movie shop ephemera',W,H,g=>{
  for(const [i,key] of artCells.entries()){
   g.save();g.translate(i%cols*256,Math.floor(i/cols)*160);g.beginPath();g.rect(0,0,256,160);g.clip();paintCell(key,g);g.restore();
  }
 });
 const remap=(geo,key)=>{
  const index=artCells.indexOf(key==='singleLabel'?'shelf':key),uv=geo.attributes.uv;
  const cropped=key==='singleLabel'||key==='shelf',tileH=cropped?80:160,offset=key==='singleLabel'?80:0;
  for(let i=0;i<uv.count;i++)uv.setXY(i,((index%cols)*256+1+254*uv.getX(i))/W,1-(Math.floor(index/cols)*160+offset+1+(tileH-2)*(1-uv.getY(i)))/H);
  return geo;
 };
 return {
  place(prop,key,x,y,z,w,h,tilt=0,angle=0){
   const geo=remap(new T.PlaneGeometry(w,h),key);geo.rotateX(tilt);
   prop.mesh(geo,atlas,x,y,z,angle);geo.dispose();
  },
  cover(prop,geo,key,x,y,z,angle=0){remap(geo,key);prop.mesh(geo,atlas,x,y,z,angle);geo.dispose()}
 };
}

function tickets(p,a,m){
 // The two perforated tickets project from under the brass cashier's ledge.
 for(const [i,x,yaw] of [[0,-.17,-.10],[1,.12,.09]]){
  p.box(x,1.147,.756,.25,.012,.11,i?m.rose:m.ivory,yaw);
  a.place(p,'ticket',x,1.155,.757,.25,.11,-Math.PI/2,yaw);
 }
 p.rod([-.11,2.089,.40],[.025,1.66,.46],.008,m.oxblood);
 p.rod([.025,1.66,.46],[.19,2.084,.40],.008,m.oxblood);
 p.box(.025,1.60,.465,.29,.122,.018,m.brass);
 a.place(p,'badge',.025,1.6,.476,.278,.112);
}
function pizza(p,a,m){
 p.box(0,2.235,.056,1.14,.99,.057,m.cream);
 p.box(0,2.70,.092,1.06,.074,.057,m.walnut);
 for(const [i,x] of [-.263,.263].entries()){
  p.cyl(x,2.72,.132,.029,.029,.035,m.brass);
  p.rod([x,2.73,.155],[x-.10,2.48,.163],.011,m.ivory);
  p.rod([x,2.73,.155],[x+.10,2.48,.163],.011,m.ivory);
  a.place(p,i?'apronL':'apronS',x,2.096,.16,.48,.80);
  for(const s of [-1,1])p.rod([x+s*.16,2.25,.161],[x+s*.244,2.11,.16],.012,m.ivory);
 }
 // A shallow pickup shelf above the pizza pans, with ledger slip clipped to the carton.
 p.box(0,1.316,.27,1.13,.045,.43,m.cream);
 for(const x of [-.43,.42])p.rod([x,1.07,.096],[x,1.30,.445],.013,m.brass);
 p.box(-.244,1.373,.275,.45,.067,.38,m.kraft,-.04);
 p.box(-.244,1.409,.275,.463,.02,.39,m.kraft,-.04);
 a.place(p,'pizzaLid',-.24,1.42,.275,.442,.367,-Math.PI/2,-.04);
 // The order stub folds over the shelf lip so the delivery address faces the visitor.
 p.box(-.145,1.422,.454,.259,.004,.095,m.ivory);
 a.place(p,'pizzaSlip',-.145,1.34,.511,.259,.161,-.10);
 p.box(-.146,1.418,.502,.058,.012,.012,m.brass);
 p.box(.277,1.378,.25,.31,.08,.263,m.olive);
 p.box(.277,1.448,.179,.29,.106,.088,m.cream);
 a.place(p,'till',.277,1.455,.226,.221,.062);
 for(let i=0;i<4;i++)for(let j=0;j<2;j++)
  p.box(.19+i*.053,1.429,.281+j*.048,.037,.013,.033,i===3?m.oxblood:m.ivory);
}
function shoe(p,a,m,x,y,z,flipped,turn){
 // Curved canvas uppers wrap around an asymmetric heel-to-toe profile.
 const xs=[-.16,-.147,-.117,-.069,-.036,.011,.065,.118,.147,.162];
 const widths=[.021,.051,.060,.062,.059,.062,.071,.066,.045,.017];
 const rise=[.050,.071,.078,.079,.087,.094,.065,.040,.028,.017];
 const half=10,verts=[],uv=[],indices=[];
 for(let i=0;i<xs.length;i++){
  for(let j=0;j<=half;j++){
   const angle=(j/half-.5)*Math.PI;
   verts.push(xs[i],.025+rise[i]*Math.cos(angle),widths[i]*Math.sin(angle));
   uv.push((xs[i]+.16)/.322,j/half);
   if(i===xs.length-1||j===half)continue;
   const k=i*(half+1)+j;indices.push(k,k+1,k+half+1,k+1,k+half+2,k+half+1);
  }
 }
 const upper=new T.BufferGeometry();
 upper.setAttribute('position',new T.Float32BufferAttribute(verts,3));upper.setAttribute('uv',new T.Float32BufferAttribute(uv,2));upper.setIndex(indices);upper.computeVertexNormals();
 const outline=new T.Shape();outline.moveTo(xs[0],-widths[0]);
 for(let i=1;i<xs.length;i++)outline.lineTo(xs[i],-widths[i]);
 for(let i=xs.length-1;i>=0;i--)outline.lineTo(xs[i],widths[i]);
 outline.closePath();
 const sole=new T.ExtrudeGeometry(outline,{depth:.024,bevelEnabled:false});sole.rotateX(-Math.PI/2);
 const tread=new T.ShapeGeometry(outline),tu=tread.attributes.uv,tp=tread.attributes.position;
 for(let i=0;i<tu.count;i++)tu.setXY(i,(tp.getX(i)+.16)/.322,(tp.getY(i)+.072)/.144);
 tread.rotateX(Math.PI/2);tread.translate(0,-.001,0);
 const align=geo=>{if(flipped)geo.rotateZ(Math.PI);return geo};
 p.mesh(align(sole),m.ivory,x,y,z,turn);sole.dispose();
 a.cover(p,align(upper),'sneaker',x,y,z,turn);a.cover(p,align(tread),'waffle',x,y,z,turn);
 if(!flipped){
  // Ankle opening and the doubled collar distinguish a loafer from a patterned trainer.
  const mid=-.090;
  p.ball(x+mid*Math.cos(turn),y+.096,z-mid*Math.sin(turn),.051,.007,.033,m.ink);
 }
}
function footLocker(p,a,m){
 p.box(0,1.388,.404,.818,.90,.025,m.teal);
 p.box(0,1.832,.425,.827,.024,.056,m.brass);
 p.box(0,1.423,.525,.78,.031,.325,m.ivory);
 for(const x of [-.31,.31])p.rod([x,1.33,.42],[x,1.409,.638],.010,m.brass);
 shoe(p,a,m,-.079,1.439,.537,false,-.30);
 p.box(.208,1.481,.515,.153,.077,.020,m.ink);
 a.place(p,'shelf',.208,1.481,.527,.149,.072);
 p.box(-.03,1.025,.525,.76,.035,.34,m.ivory);
 p.box(.018,1.052,.524,.405,.018,.229,m.kraft);
 for(const dz of [-.112,.112])p.box(.018,1.095,.524+dz,.405,.079,.012,m.kraft);
 for(const dx of [-.198,.198])p.box(.018+dx,1.095,.524,.011,.079,.223,m.kraft);
 p.box(-.235,1.09,.465,.04,.13,.225,m.rose,.09);
 shoe(p,a,m,.019,1.173,.526,true,-.05);
}
function shirt(p,m){
 const shape=new T.Shape();
 shape.moveTo(-.145,.262);shape.quadraticCurveTo(-.28,.24,-.325,.128);
 shape.lineTo(-.244,.057);shape.lineTo(-.156,.113);shape.lineTo(-.183,-.260);shape.quadraticCurveTo(0,-.287,.18,-.26);
 shape.lineTo(.157,.113);shape.lineTo(.244,.057);shape.lineTo(.325,.128);shape.quadraticCurveTo(.28,.24,.145,.262);
 shape.quadraticCurveTo(0,.095,-.145,.262);
 const top=new T.ExtrudeGeometry(shape,{depth:.022,bevelEnabled:false});
 p.mesh(top,m.rose,-.16,1.520,.524);top.dispose();
 p.rod([-.16,2.093,.514],[-.16,2.028,.514],.009,m.brass);
 p.rod([-.16,2.028,.514],[-.423,1.91,.514],.009,m.cream);
 p.rod([-.16,2.028,.514],[.103,1.91,.514],.009,m.cream);
}
function jewelry(p,a,m){
 p.box(0,.51,.397,1.22,.94,.53,m.teal);p.box(0,1.004,.405,1.28,.067,.55,m.cream);
 p.box(0,.169,.667,1.19,.035,.018,m.brass);p.box(0,.847,.667,1.19,.018,.018,m.brass);
 p.box(0,1.58,.465,1.15,1.10,.056,m.teal);
 p.box(0,2.134,.465,1.17,.024,.055,m.brass);
 shirt(p,m);
 p.rod([.012,1.877,.554],[.071,1.742,.559],.0035,m.ivory);
 a.place(p,'priceTag',.071,1.69,.560,.069,.101,0,.10);
 // The bracelet tray has a wine velvet insert and rounded stacks of enamel bangles.
 p.box(-.28,1.064,.501,.54,.048,.335,m.walnut);
 p.box(-.28,1.091,.501,.49,.019,.290,m.oxblood);
 const jewelColors=[m.gold,m.teal,m.rose,m.ivory];
 for(let row=0;row<2;row++)for(let col=0;col<3;col++)for(let stack=0;stack<2;stack++){
  const torus=new T.TorusGeometry(.046,.008,5,20);torus.rotateX(Math.PI/2);torus.rotateZ((row-.5)*.13);
  p.mesh(torus,jewelColors[(row*3+col+stack)%4],-.436+col*.148,1.111+stack*.014,.439+row*.113);torus.dispose();
 }
 p.box(.312,1.059,.520,.412,.041,.21,m.olive);
 p.box(.313,1.091,.520,.373,.025,.183,m.cream);
 a.place(p,'pinkSlip',.325,1.107,.566,.255,.117,-Math.PI/2);
 for(const zz of [.459,.585])p.rod([.125,1.119,zz],[.501,1.119,zz],.007,m.brass);
 p.box(.205,1.15,.520,.089,.077,.222,m.olive);
 p.box(.205,1.195,.520,.103,.027,.222,m.ink);
}
function records(p,a,m){
 p.box(0,2.196,.156,.773,.711,.064,m.walnut);
 p.box(0,2.196,.197,.732,.674,.022,m.kraft);
 a.place(p,'flyer',0,2.225,.216,.584,.465,0,-.015);
 p.ball(-.177,2.436,.229,.011,.011,.009,m.brass);
 p.ball(.202,2.436,.229,.011,.011,.009,m.brass);
 p.box(0,1.68,.395,.456,.078,.23,m.walnut);
 p.box(0,1.72,.504,.455,.084,.021,m.walnut);
 for(const [j,mat] of [m.rose,m.ivory,m.teal].entries())p.box(.037-.018*j,1.812+j*.008,.309+j*.046,.255,.254,.012,mat);
 p.box(-.003,1.89,.465,.275,.278,.016,m.ink);
 a.place(p,'sleeve',-.003,1.89,.475,.271,.273);
 // A seven-inch disc peeks out over the paper sleeve.
 p.box(0,1.576,.479,.75,.13,.045,m.walnut);
 a.place(p,'singleLabel',0,1.577,.506,.73,.113);
 const disc=new T.CircleGeometry(.112,28);p.mesh(disc,m.ink,.004,1.926,.449);disc.dispose();
 const label=new T.CircleGeometry(.032,16);p.mesh(label,m.rose,.004,1.926,.452);label.dispose();
}
function sewnPanels(rings){
 const pos=[],uv=[],indices=[],n=48;
 for(let j=0;j<rings.length;j++){
  const [y,rx,rz,flute]=rings[j];
  for(let i=0;i<=n;i++){
   const angle=2*Math.PI*i/n,fold=1+flute*Math.cos(12*angle);
   pos.push(rx*Math.sin(angle)*fold,y,rz*Math.cos(angle)*fold);uv.push(i/n,j/(rings.length-1));
   if(i<n&&j<rings.length-1){
    const k=j*(n+1)+i;indices.push(k,k+1,k+n+1,k+1,k+n+2,k+n+1);
   }
  }
 }
 const geo=new T.BufferGeometry();geo.setAttribute('position',new T.Float32BufferAttribute(pos,3));
 geo.setAttribute('uv',new T.Float32BufferAttribute(uv,2));geo.setIndex(indices);geo.computeVertexNormals();return geo;
}
function gown(p,a,m){
 // The narrow storefront vitrine sets the depth of the full skirt.
 p.box(0,.816,0,1.028,.054,.405,m.ivory);
 p.box(0,.853,0,.958,.027,.372,m.rose);p.cyl(0,1.08,0,.021,.021,.46,m.brass);
 const skirt=sewnPanels([[.97,.412,.173,.10],[1.01,.427,.178,.10],[1.13,.403,.170,.09],[1.48,.285,.152,.07],[1.76,.155,.113,.04],[1.79,.143,.106,.02]]);
 a.cover(p,skirt,'lace',0,0,0);
 const hem=sewnPanels([[.96,.417,.177,.10],[.987,.430,.182,.10]]);
 p.mesh(hem,m.ivory,0,0,0);hem.dispose();
 const bodice=sewnPanels([[1.77,.142,.110,.02],[1.89,.151,.112,.01],[2.04,.210,.135,.01],[2.13,.195,.105,.01],[2.17,.105,.084,.01]]);
 a.cover(p,bodice,'lace',0,0,0);
 const sash=sewnPanels([[1.777,.148,.114,0],[1.812,.149,.114,0]]);
 p.mesh(sash,m.blush,0,0,0);sash.dispose();
 for(const s of [-1,1]){
  p.ball(s*.209,2.078,0,.108,.105,.092,m.cream);
  p.ball(s*.250,2.010,.001,.073,.052,.074,m.ivory);
  const scallop=new T.TorusGeometry(.067,.008,5,16);scallop.rotateX(Math.PI/2);p.mesh(scallop,m.cream,s*.249,1.991,.001);scallop.dispose();
 }
 p.ball(0,2.194,0,.063,.099,.053,m.walnut);p.cyl(0,2.275,0,.046,.063,.05,m.walnut);
 p.ball(0,2.305,0,.056,.035,.05,m.brass);
 for(let i=-4;i<=4;i++){
  const u=i/4;p.ball(.099*u,2.125+.035*u*u,.091-.035*u*u,.010,.010,.009,m.cream);
 }
 p.box(.596,.532,.101,.310,.036,.243,m.walnut);
 p.box(.596,.610,.101,.271,.128,.208,m.sage);
 p.box(.596,.683,.101,.283,.023,.219,m.ivory);
 p.box(.596,.703,.101,.030,.011,.218,m.rose);
 a.place(p,'florist',.596,.618,.207,.237,.078);
 for(const s of [-1,1]){
  const loop=new T.TorusGeometry(.031,.005,4,14);
  loop.scale(1.12,.68,1);loop.rotateY(s*.34);p.mesh(loop,m.rose,.596+s*.028,.733,.11);loop.dispose();
 }
}
export function buildFilmShopping(kit){
 const a=makePrintedFaces(kit),m={};
 for(const [name,color] of Object.entries({ivory:0xf8eed5,cream:0xe1d5be,ink:0x292728,walnut:0x6d4937,rose:0xba6680,
  blush:0xe9bfb8,teal:0x345d60,sage:0x83977d,oxblood:0x873f3d,kraft:0xc89760,olive:0x6b7161})){
  m[name]=kit.mat('Movie shop '+name,color);
 }
 m.brass=kit.mat('Movie shop brushed brass',0xb39a76,{roughness:.46,metalness:.38});
 m.gold=kit.mat('Movie shop polished gold',0xe0ba62,{roughness:.37,metalness:.37});
 const build=[tickets,pizza,footLocker,jewelry,records,gown];
 for(const [i,s] of scenes.entries()){
  if(s.id==='perrys-shift'){
   kit.mode('brick',()=>build[i](kit.prop(s.anchor,s.level*mallFloorRise,s.yaw),a,m));
   kit.mode('photo',()=>build[i](kit.prop(renovatedPerry.anchor,s.level*mallFloorRise,renovatedPerry.yaw),a,m));
  }else kit.mode(s.finish||'shared',()=>build[i](kit.prop(s.anchor,s.level*mallFloorRise,s.yaw),a,m));
 }
}
