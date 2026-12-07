import * as T from './vendor/three.module.min.js';
import {RISE,SCALE,arcadePortal,arcadeJambWidth,arcadeCounterBounds,arcadeChanger,arcadeForEra} from './plan.mjs';

// Both rooms belong to one mall build, so their fixed illustrations share art.
// The material factory is unique to that build and does not retain old scenes.
const roomResources=new WeakMap();

function roomGraphic(width,height,draw){
 const canvas=document.createElement('canvas');canvas.width=width;canvas.height=height;
 draw(canvas.getContext('2d'),width,height);
 const map=new T.CanvasTexture(canvas);map.colorSpace=T.SRGBColorSpace;map.anisotropy=8;
 return new T.MeshBasicMaterial({map,toneMapped:false});
}

function entranceClock(g,w,h){
 g.fillStyle='#37202c';g.fillRect(0,0,w,h);
 g.fillStyle='#ffbe51';g.fillRect(w*.03,h*.12,w*.94,h*.045);g.fillRect(w*.03,h*.84,w*.94,h*.045);
 g.textBaseline='middle';g.font='900 106px Arial';g.fillStyle='#fff0c9';
 g.textAlign='right';g.fillText('TIME',w*.43,h*.52);g.textAlign='left';g.fillText('OUT',w*.57,h*.52);
 const x=w*.50,y=h*.5,r=h*.28;
 g.fillStyle='#c95e32';g.beginPath();g.arc(x,y,r+7,0,Math.PI*2);g.fill();
 g.fillStyle='#ffeac6';g.beginPath();g.arc(x,y,r,0,Math.PI*2);g.fill();
 g.strokeStyle='#322931';g.lineWidth=5;g.lineCap='round';g.beginPath();g.moveTo(x-r*.54,y-r*.38);g.lineTo(x,y);g.lineTo(x+r*.49,y-r*.66);g.stroke();
}

function horizonMural(g,w,h){
 const sky=g.createLinearGradient(0,0,0,h);sky.addColorStop(0,'#221c37');sky.addColorStop(1,'#573049');g.fillStyle=sky;g.fillRect(0,0,w,h);
 for(let i=0;i<70;i++){
  const x=(i*491+23)%w,y=(i*73+17)%(h*.67),r=i%9===0?3:1.2;
  g.fillStyle=i%2?'#d3bfaa':'#8b879d';g.fillRect(x-r,y,r*2+1,1);g.fillRect(x,y-r,1,r*2+1);
 }
 const cx=w*.53,cy=h*.54,r=h*.40;g.save();g.beginPath();g.arc(cx,cy,r,0,Math.PI*2);g.clip();
 const sun=g.createLinearGradient(0,cy-r,0,cy+r);sun.addColorStop(0,'#ffe194');sun.addColorStop(.52,'#f39768');sun.addColorStop(1,'#c85862');g.fillStyle=sun;
 for(let i=0;i<13;i++){const y=cy-r+2*r*i/13;g.fillRect(cx-r,y,2*r,2*r/13*(1-i*.047))}
 g.restore();
 const mountains=[[0,.76],[.09,.61],[.15,.71],[.26,.39],[.33,.67],[.41,.56],[.49,.77],[.58,.64],[.64,.74],[.74,.4],[.81,.63],[.90,.51],[1,.68]];
 g.beginPath();g.moveTo(0,h);for(const [x,y] of mountains)g.lineTo(x*w,y*h);g.lineTo(w,h);g.closePath();g.fillStyle='#29263c';g.fill();
 g.beginPath();mountains.forEach(([x,y],i)=>i?g.lineTo(x*w,y*h):g.moveTo(x*w,y*h));g.strokeStyle='#ac7387';g.lineWidth=3;g.stroke();
 for(const [i,color] of ['#eaac51','#d67547','#bd504d','#4c9f9e'].entries()){
  const y=h*.72+i*h*.051;g.beginPath();g.moveTo(-5,y);g.lineTo(w*.16,y);g.bezierCurveTo(w*.21,y,w*.23,y+h*.18,w*.30,y+h*.18);
  g.lineTo(w*.66,y+h*.18);g.bezierCurveTo(w*.75,y+h*.18,w*.78,y-h*.13,w*.84,y-h*.13);g.lineTo(w+5,y-h*.13);g.lineWidth=h*.043;g.strokeStyle=color;g.stroke();
 }
}

function scoreBoard(g,w,h,photo=false){
 g.fillStyle='#24212c';g.fillRect(0,0,w,h);g.strokeStyle='#d2a260';g.lineWidth=4;g.strokeRect(10,10,w-20,h-20);
 g.fillStyle='#f4c876';g.font='bold 32px monospace';g.textAlign='center';g.fillText((photo?'1990s':'1980s')+' HIGH SCORES',w*.5,57);
 g.fillStyle='#a76e57';g.fillRect(32,72,w-64,2);
 const entries=photo?[['NBA JAM','ACE','001320'],['METAL SLUG','KID','126700'],['MK II','JAX','012500']]:[['PAC-MAN','ACE','082640'],['JOUST','KID','126700'],['DEFENDER','JAX','061250']];
 for(const [i,[game,initials,score]] of entries.entries()){
  const y=116+i*49;g.textAlign='left';g.fillStyle='#eee1bb';g.font='bold 26px monospace';g.fillText(game,34,y);
  g.fillStyle='#8fc7b0';g.fillText(initials,w*.53,y);g.textAlign='right';g.fillStyle='#f4bd68';g.fillText(score,w-34,y);
 }
}

export function buildTimeOutRoom(ctx,{finish='brick'}={}){
 const {material,add,black,wood,trim,brass}=ctx,placement=arcadeForEra(finish);
 const at=(p,y)=>ctx.at(placement.point(p),y);
 const box=(p,y,w,h,d,mat,yaw=0)=>ctx.box(placement.point(p),y,w,h,d,mat,yaw+placement.yaw);
 const panel=(a,b,...rest)=>ctx.panel(placement.point(a),placement.point(b),...rest);
 const cylinder=(p,...rest)=>ctx.cylinder(placement.point(p),...rest);
 if(!roomResources.has(material))roomResources.set(material,new Map());
 const resources=roomResources.get(material);
 const graphic=(key,w,h,draw)=>{
  if(!resources.has(key))resources.set(key,roomGraphic(w,h,draw));
  return resources.get(key);
 };
 const floor=RISE*2,turn=angle=>new T.Quaternion().setFromAxisAngle(new T.Vector3(0,1,0),angle);
 const enamel=material('arcade oxblood enamel',0x562a3e),lamplight=material('marquee bulbs',0xffe5a9,{emissive:0xffba63,emissiveIntensity:1.4});
 const gold=material('arcade honey trim',0xedac49),red=material('arcade vermilion',0xe26542),blue=material('arcade blue stripe',0x438c9e);
 const {w,point}=arcadePortal;
 const a=point(0),b=point(1),yaw=-Math.atan2(b[1]-a[1],b[0]-a[0]);
 function picture(a,b,height,size,mat){
  const v=at(a,floor+height),q=at(b,floor+height),plane=new T.PlaneGeometry(v.distanceTo(q),size);
  const angle=-Math.atan2(q.z-v.z,q.x-v.x);add(plane,mat,v.add(q).multiplyScalar(.5),turn(angle));plane.dispose();
 }
 // Each extrusion follows the same rounded opening, including its return around the jamb.
 const top=4.28,radius=1.00;
 function outline(path,inset,reverse){
  const x=w/2-inset,r=radius-inset,y=top-inset,sy=top-radius,sign=reverse?-1:1;
  if(!reverse)path.moveTo(-x,0);else path.lineTo(x,0);
  path.lineTo(-sign*x,sy);path.quadraticCurveTo(-sign*x,y,-sign*(x-r),y);
  path.lineTo(sign*(x-r),y);path.quadraticCurveTo(sign*x,y,sign*x,sy);path.lineTo(sign*x,0);
 }
 let inset=0;
 for(const [width,mat] of [[.19,gold],[.22,red],[.15,blue],[arcadeJambWidth-.56,lamplight]]){
  const profile=new T.Shape();outline(profile,inset,false);outline(profile,inset+width,true);profile.closePath();
  const geo=new T.ExtrudeGeometry(profile,{depth:.23,bevelEnabled:false,curveSegments:12});
  add(geo,mat,at(point(.5,-.07),floor+.015),turn(yaw+placement.yaw));geo.dispose();inset+=width;
 }
 const bulb=new T.SphereGeometry(.046,8,6),jambLight=u=>point(u,.182);
 for(let i=0;i<=20;i++)add(bulb,lamplight,at(jambLight(.135+i*.73/20),floor+top-.09));
 for(const u of [.012, .988])for(let j=0;j<11;j++)add(bulb,lamplight,at(jambLight(u),floor+.23+j*.28));
 bulb.dispose();
 panel(point(.24,.18),point(.76,.18),floor+3.82,.76,.14,enamel);
 for(const u of [.012,.988])panel(point(u,.02),point(u,arcadePortal.recess),floor+4.13,.24,.18,enamel);
 const logo=graphic('entrance clock',824,152,entranceClock);
 picture(point(.245,.255),point(.755,.255),3.82,.72,logo);
 // The relocated arcade's hanging return sign faces due south into the
 // dining room, clear of the eastern restaurants. The early mount remains.
 if(finish==='photo'){
  const p=(x,z)=>placement.toLocal([x,z]);
  panel(p(204,121),p(211.2,121),floor+3.50,.67,.25,enamel);
  picture(p(204.1,121.43),p(211.1,121.43),3.50,.57,logo);
  for(const x of [204.3,205.6,206.9,208.2,209.5,210.8])box(p(x,121.45),floor+3.12,.08,.045,.08,lamplight);
  const top=RISE-.22,bottom=3.84;
  for(const x of [204.4,210.8])box(p(x,121),floor+(top+bottom)/2,.026,top-bottom,.026,black);
 }else{
  panel([230,203.9],[230,211.1],floor+3.50,.67,.25,enamel);
  picture([229.54,204],[229.54,211],3.50,.57,logo);
  for(const z of [204.3,205.6,206.9,208.2,209.5,210.8])box([229.56,z],floor+3.12,.08,.045,.08,lamplight);
 }

 picture([269.70,196.7],[269.70,239.6],3.16,2.02,graphic('horizon mural',1536,260,horizonMural));
 const scores=graphic('scores '+finish,560,242,(g,w,h)=>scoreBoard(g,w,h,finish==='photo'));
 scores.name='Time-Out high scores';
 panel([254.8,239.67],[244.2,239.67],floor+3.09,1.42,.13,wood);
 picture([254.65,239.41],[244.35,239.41],3.09,1.34,scores);
 // A shallow attendant window occupies the wall beside the queue, outside the game aisles.
 const [x0,z0,x1,z1]=arcadeCounterBounds,zc=(z0+z1)/2,counterLength=(z1-z0)*SCALE;
 box([(x0+x1)/2,zc],floor+.54,(x1-x0)*SCALE,1.08,counterLength,enamel);
 box([(x0+x1)/2,zc],floor+1.08,(x1-x0)*SCALE+.05,.09,counterLength+.06,wood);
 box([x0+.27,zc],floor+1.72,.12,1.14,counterLength-.15,black);
 for(const end of [z0+.3,z1-.3])box([x0+.43,end],floor+1.74,.10,1.28,.09,trim);
 box([x0+.44,zc],floor+2.38,.13,.15,counterLength,gold);
 const windowSign=graphic('token exchange',512,92,(g,w,h)=>{
  g.fillStyle='#632d3c';g.fillRect(0,0,w,h);g.font='bold 47px Arial';g.fillStyle='#ffe4a7';g.textBaseline='middle';g.textAlign='center';g.fillText('TOKEN EXCHANGE',w/2,h/2,w*.94);
 });
 picture([x0+.72,z1-.55],[x0+.72,z0+.55],2.38,.34,windowSign);
 const serviceWindow=graphic('service window',512,200,(g,w,h)=>{
  const wash=g.createLinearGradient(0,0,0,h);wash.addColorStop(0,'#744533');wash.addColorStop(.64,'#45323b');wash.addColorStop(1,'#292733');g.fillStyle=wash;g.fillRect(0,0,w,h);
  for(let col=0;col<18;col++){g.fillStyle=col%3?'#a3714c':'#83543e';g.fillRect(12+col*14,40,5,29)}
  g.fillStyle='#bba283';g.fillRect(0,71,278,6);g.fillStyle='#e3bd86';g.fillRect(357,30,120,85);
  g.fillStyle='#583b3b';g.font='bold 19px Arial';g.textAlign='center';g.fillText('TOKENS',417,65);g.fillText('ONLY',417,91);
  g.strokeStyle='#948474';g.lineWidth=3;
  for(let x=8;x<w;x+=24){g.beginPath();g.moveTo(x,0);g.lineTo(x,133);g.stroke()}
  g.fillStyle='#987b5f';g.fillRect(0,133,w,5);
 });
 picture([x0+.54,z1-.40],[x0+.54,z0+.40],1.72,1.04,serviceWindow);
 // Bill till, black coin tray, and loose stacks on the counter.
 box([x0+.88,zc-1.95],floor+1.20,.30,.14,.56,black);box([x0+.74,zc-1.95],floor+1.32,.19,.12,.48,trim);
 box([x1-.27,zc],floor+1.139,.13,.028,.25,black);
 for(const [offset,count] of [[.4,5],[.8,8],[1.2,3]])for(let i=0;i<count;i++)cylinder([x1-.37,zc+offset],floor+1.134+i*.010,.045,.009,gold,true);
 // The change machine faces arriving visitors, with a bill slot and a recessed coin cup.
 const changerAngle=arcadeChanger.yaw,[cx,cz]=arcadeChanger.p;
 const changerPoint=(u,v)=>[cx+(Math.cos(changerAngle)*u+Math.sin(changerAngle)*v)/SCALE,cz+(-Math.sin(changerAngle)*u+Math.cos(changerAngle)*v)/SCALE];
 box(arcadeChanger.p,floor+.76,.75,1.52,.65,wood,changerAngle);
 box(changerPoint(0,.335),floor+.78,.67,1.39,.04,trim,changerAngle);
 const changerFace=graphic('change machine',280,480,(g,w,h)=>{
  g.fillStyle='#472a35';g.fillRect(0,0,w,h);g.fillStyle='#dfa24d';g.fillRect(0,0,w,95);g.fillStyle='#402837';g.font='bold 52px Arial';g.textAlign='center';g.fillText('TOKENS',w/2,65);
  g.strokeStyle='#dfaa55';g.lineWidth=6;g.beginPath();g.arc(w/2,180,50,0,Math.PI*2);g.stroke();g.fillStyle='#ffe3a0';g.font='bold 32px Georgia';g.fillText('T·O',w/2,190);
  g.fillStyle='#f6dbad';g.font='bold 16px monospace';g.fillText('INSERT BILL',w/2,274);g.fillText('COLLECT TOKENS',w/2,378);
 });
 picture(changerPoint(-.31,.361),changerPoint(.31,.361),.78,1.31,changerFace);
 box(changerPoint(0,.38),floor+.65,.28,.045,.028,black,changerAngle);
 box(changerPoint(0,.40),floor+.32,.39,.13,.10,black,changerAngle);
 box(changerPoint(0,.445),floor+.25,.40,.026,.08,trim,changerAngle);
 // Small pools of amber light are suggested by the shades' luminous undersides.
 for(const p of [[245.4,215],[261.6,215],[245.4,228],[261.6,228]]){
  cylinder(p,floor+4.11,.015,.50,black);cylinder(p,floor+3.82,.21,.13,enamel,true);
  cylinder(p,floor+3.75,.185,.018,lamplight,true);
 }
 for(const [x,z] of [[267.2,201],[267.2,229],[241,238.1]]){
  cylinder([x,z],floor+4.25,.035,.28,black);box([x,z],floor+3.92,.38,.49,.34,black);box([x,z+.56],floor+3.92,.30,.40,.016,trim);
  for(let i=0;i<6;i++)box([x,z+.60],floor+3.77+i*.058,.29,.028,.016,black);
 }
 let scoreEra=finish==='photo';
 return {setFinish(photo){
  if(photo===scoreEra)return;
  const canvas=scores.map.image;
  scoreBoard(canvas.getContext('2d'),canvas.width,canvas.height,photo);scores.map.needsUpdate=true;scoreEra=photo;
 }};
}
