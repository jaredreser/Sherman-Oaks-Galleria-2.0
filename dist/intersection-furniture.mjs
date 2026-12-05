import * as T from './vendor/three.module.min.js';
import {SCALE} from './plan.mjs';
import {intersectionPayphones,intersectionMailboxes,intersectionStreetlights} from './intersection-furniture-plan.mjs';

// A single 512-square atlas supplies every printed face. The static geometry
// joins the exterior's existing material batches, without individual meshes,
// animation, transparent booth panes or additional real-time lights.
const regions={telephone:[0,0,512,64],dial:[0,76,192,432],mail:[208,80,288,144],collection:[208,240,176,224],directory:[392,240,120,112]};
function paintAtlas(g){
 g.fillStyle='#184c88';g.fillRect(0,0,512,512);
 g.fillStyle='#f5f4e6';g.textAlign='center';g.textBaseline='middle';
 g.font='bold 48px Arial';g.fillText('Telephone',293,32,414);
 // Familiar white handset on the blue public-telephone panel.
 g.save();g.translate(47,32);g.rotate(-.65);g.strokeStyle='#fff9e4';g.lineWidth=10;g.lineCap='round';
 g.beginPath();g.moveTo(-16,-10);g.quadraticCurveTo(0,10,16,-10);g.stroke();
 g.fillRect(-23,-18,12,17);g.fillRect(11,-18,12,17);g.restore();
 const cell=(name,draw)=>{const [x,y,w,h]=regions[name];g.save();g.translate(x,y);draw(w,h);g.restore()};
 cell('dial',(w,h)=>{
  const silver=g.createLinearGradient(0,0,w,0);silver.addColorStop(0,'#909d9d');silver.addColorStop(.42,'#d8dfd7');silver.addColorStop(1,'#879493');
  g.fillStyle=silver;g.fillRect(0,0,w,h);
  g.fillStyle='#213f55';g.fillRect(9,10,w-18,56);g.fillStyle='#f4f4e4';g.font='bold 17px Arial';g.fillText('LOCAL CALLS',w/2,28);g.font='12px Arial';g.fillText('Deposit coins first',w/2,49);
  g.fillStyle='#424f51';g.fillRect(112,82,57,35);g.fillStyle='#142e3a';g.fillRect(121,88,38,6);
  g.font='bold 10px Arial';g.fillText('COINS',140,128);
  g.fillStyle='#f3eee0';g.fillRect(59,146,116,27);g.fillStyle='#243a49';g.font='bold 12px monospace';g.fillText('213 555 0198',117,160);
  const keys=['1','2','3','4','5','6','7','8','9','*','0','#'];
  const letters=['','ABC','DEF','GHI','JKL','MNO','PRS','TUV','WXY','','OPER',''];
  g.fillStyle='#384b55';g.fillRect(60,187,116,144);
  for(let i=0;i<12;i++){
   const x=64+i%3*37,y=192+Math.floor(i/3)*34;
   g.fillStyle='#82908e';g.fillRect(x,y,33,30);g.fillStyle='#ecede1';g.fillRect(x,y,30,27);
   g.fillStyle='#173346';g.font='bold 16px Arial';g.fillText(keys[i],x+15,y+11);
   g.font='bold 7px Arial';g.fillText(letters[i],x+15,y+22);
  }
  g.fillStyle='#354e5d';g.fillRect(70,353,95,51);g.fillStyle='#152a36';g.fillRect(78,365,80,24);
  g.fillStyle='#e2e4da';g.fillRect(78,363,80,5);g.fillStyle='#354650';g.font='bold 9px Arial';g.fillText('COIN RETURN',116,417);
 });
 cell('mail',(w,h)=>{
  g.fillStyle='#184c88';g.fillRect(0,0,w,h);g.fillStyle='#fffdf1';
  // A compact eagle head identifies the blue collection box at walking scale.
  g.beginPath();g.moveTo(26,70);g.lineTo(80,27);g.lineTo(221,27);g.lineTo(196,45);g.lineTo(242,45);g.lineTo(228,66);g.lineTo(186,68);g.lineTo(155,86);g.lineTo(85,86);g.lineTo(137,52);g.closePath();g.fill();
  g.fillStyle='#184c88';g.fillRect(190,38,8,5);g.fillStyle='#fffdf1';g.font='bold 37px Arial';g.fillText('U.S. MAIL',w/2,117,w-20);
 });
 cell('collection',(w,h)=>{
  g.fillStyle='#f1f0df';g.fillRect(0,0,w,h);g.fillStyle='#1c4770';g.font='bold 20px Arial';g.fillText('COLLECTION',w/2,24);g.fillText('TIMES',w/2,47);
  g.fillRect(12,64,w-24,3);g.font='bold 14px Arial';g.fillText('MONDAY – SATURDAY',w/2,88,w-18);
  g.font='24px monospace';g.fillText('5:00 PM',w/2,122);g.font='11px Arial';g.fillText('UNITED STATES',w/2,166);g.fillText('POSTAL SERVICE',w/2,183);
 });
 cell('directory',(w,h)=>{
  g.fillStyle='#d8bd58';g.fillRect(0,0,w,h);g.fillStyle='#464338';g.font='bold 13px Arial';g.fillText('SHERMAN OAKS',w/2,21,w-8);
  g.fillRect(7,39,w-14,2);g.font='bold 20px Georgia';g.fillText('Yellow',w/2,63);g.fillText('Pages',w/2,87);
 });
}

export function buildIntersectionFurniture({material,box,beam,cylinder,add,at,metal,iron,glow}){
 const blue=material('intersection public-service blue',0x184c88,{roughness:.52,metalness:.12});
 const silver=material('intersection payphone aluminum',0xb8c1bd,{roughness:.38,metalness:.48});
 const canvas=document.createElement('canvas');canvas.width=canvas.height=512;paintAtlas(canvas.getContext('2d'));
 const map=new T.CanvasTexture(canvas);map.colorSpace=T.SRGBColorSpace;map.anisotropy=2;
 const ink=material('intersection shared printed details',0xffffff,{map,roughness:.69});
 const up=new T.Vector3(0,1,0),sphere=new T.SphereGeometry(1,8,5);
 const dome=new T.CylinderGeometry(.30,.30,.72,12,1,false,0,Math.PI);dome.rotateZ(Math.PI/2);
 const faces=Object.fromEntries(Object.entries(regions).map(([name,[x,y,w,h]])=>{
  const geo=new T.PlaneGeometry(1,1),uv=geo.attributes.uv;
  for(let i=0;i<uv.count;i++)uv.setXY(i,(x+1+uv.getX(i)*(w-2))/512,1-(y+h-1-uv.getY(i)*(h-2))/512);
  return [name,geo];
 }));
 function local(item){
  const c=Math.cos(item.yaw),s=Math.sin(item.yaw),rotation=new T.Quaternion().setFromAxisAngle(up,item.yaw);
  const point=(x,z)=>[item.p[0]+(x*c+z*s)/SCALE,item.p[1]+(-x*s+z*c)/SCALE];
  return {
   point,
   box:(x,y,z,w,h,d,mat)=>box(point(x,z),y,w,h,d,mat,item.yaw),
   rod:(a,b,r,mat)=>beam(point(a[0],a[2]),a[1],point(b[0],b[2]),b[1],r,mat),
   ball:(x,y,z,w,h,d,mat)=>add(sphere,mat,at(point(x,z),y),rotation,new T.Vector3(w,h,d)),
   art:(name,x,y,z,w,h,turn=0)=>add(faces[name],ink,at(point(x,z),y),new T.Quaternion().setFromAxisAngle(up,item.yaw+turn),new T.Vector3(w,h,1)),
   mesh:(geo,x,y,z,mat)=>add(geo,mat,at(point(x,z),y),rotation)
  };
 }
 for(const phone of intersectionPayphones){
  const p=local(phone);
  p.box(0,.035,0,.46,.07,.43,iron);p.box(0,.415,-.035,.25,.76,.22,silver);
  p.box(0,1.37,-.105,.79,1.33,.08,blue);
  for(const side of [-1,1])p.box(side*.400,1.38,0,.054,1.36,.48,silver);
  p.box(0,2.07,0,.86,.075,.54,silver);p.box(0,1.98,.246,.80,.12,.035,blue);
  p.art('telephone',0,1.98,.265,.77,.104);
  p.box(0,.731,.015,.81,.055,.50,silver);
  p.box(0,1.355,-.017,.34,.75,.12,iron);p.art('dial',0,1.355,.045,.317,.713);
  p.box(-.127,1.55,.085,.058,.032,.07,silver);
  const handle=[[-.124,1.32,.104],[-.109,1.365,.145],[-.108,1.49,.145],[-.124,1.535,.104]];
  for(let i=1;i<handle.length;i++)p.rod(handle[i-1],handle[i],.022,iron);
  for(const y of [1.317,1.539])p.ball(-.125,y,.10,.043,.042,.044,iron);
  const cord=[[-.124,1.30,.132],[-.151,1.10,.16],[-.096,1.02,.18],[-.043,1.075,.15],[-.038,1.24,.09]];
  for(let i=1;i<cord.length;i++)p.rod(cord[i-1],cord[i],.009,iron);
  p.box(.234,.853,.03,.205,.17,.058,blue);p.art('directory',.234,.853,.061,.195,.15);
  // Reuse the existing fixture emission, which stays warm in night and snow.
  p.box(0,2.022,.015,.66,.018,.30,glow);
 }
 for(const mailbox of intersectionMailboxes){
  const p=local(mailbox);
  for(const x of [-.27,.27])for(const z of [-.20,.20])p.box(x,.115,z,.075,.23,.075,blue);
  p.box(0,.69,0,.72,.91,.60,blue);p.mesh(dome,0,1.145,0,blue);
  p.box(0,1.005,.311,.59,.24,.027,blue);p.box(0,1.121,.329,.51,.027,.02,iron);
  p.box(0,1.058,.341,.27,.022,.018,silver);
  p.art('mail',0,.79,.314,.54,.27);p.art('collection',0,.43,.314,.20,.255);
  for(const side of [-1,1])p.art('mail',side*.364,.77,0,.49,.245,side*Math.PI/2);
 }
 for(const lamp of intersectionStreetlights){
  const p=local(lamp);
  cylinder(lamp.p,.16,.16,.32,metal);
  p.rod([0,.12,0],[0,6.6,0],.09,metal);
  p.rod([0,6.6,0],[.55,7.18,1.8],.075,metal);
  p.rod([.55,7.18,1.8],[.70,7.20,2.5],.070,metal);
  p.box(.70,7.13,2.5,.58,.18,.36,iron);
  p.box(.70,7.029,2.5,.49,.023,.30,glow);
 }
 for(const geometry of [sphere,dome,...Object.values(faces)])geometry.dispose();
 return {payphones:intersectionPayphones.length,mailboxes:intersectionMailboxes.length,streetlights:intersectionStreetlights.length,atlasSize:512};
}
