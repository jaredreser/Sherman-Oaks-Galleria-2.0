import * as T from './vendor/three.module.min.js';
import {encinoCarWash as site,carWashPoint as point} from './encino-car-wash-plan.mjs';

const regions={main:[3,3,455,362],donuts:[467,3,553,304],reader:[3,371,652,256],shop:[3,637,700,384],
 eyebrow:[467,313,553,51],entry:[666,375,352,103],detail:[666,486,352,103],menu:[714,637,306,384]};
// The warm cream panel lettering has a broad C, short V-shaped W notches,
// and a squared leg on the R. Keep these shapes identical on every platform.
const letters={
 C:[[[97,5],[89,0],[22,0],[9,7],[4,18],[1,76],[4,88],[14,98],[77,100],[90,96],[98,88],[99,69],[74,69],[71,76],[35,76],[31,71],[32,29],[37,23],[71,23],[75,29],[98,29]]],
 A:[[[0,100],[31,0],[70,0],[100,100],[69,100],[65,83],[33,83],[29,100]],[[41,62],[58,62],[50,30]]],
 R:[[[2,100],[3,0],[73,0],[90,4],[98,14],[98,45],[91,54],[83,58],[92,65],[96,75],[100,99],[71,99],[65,72],[59,66],[32,66],[32,100]],[[33,22],[33,45],[64,45],[70,40],[70,27],[64,22]]],
 W:[[[0,0],[28,0],[34,53],[42,0],[62,0],[70,53],[76,0],[100,0],[85,100],[57,100],[51,54],[43,100],[15,100]]],
 S:[[[94,6],[80,0],[25,0],[10,5],[3,17],[3,43],[10,53],[58,66],[68,70],[67,76],[34,77],[30,72],[2,72],[2,89],[10,97],[28,100],[76,100],[92,93],[98,83],[98,60],[93,50],[78,41],[36,31],[32,27],[35,22],[67,22],[71,28],[96,29]]],
 H:[[[1,0],[34,0],[34,37],[66,37],[66,0],[99,0],[99,100],[66,100],[66,63],[34,63],[34,100],[1,100]]]
};
function blockWord(g,value,x,y,w,h){
 const gap=6,cell=(w-gap*(value.length-1))/value.length;
 for(const [i,char] of [...value].entries()){
  g.save();g.translate(x+i*(cell+gap),y);g.scale(cell/100,h/100);g.beginPath();
  for(const outline of letters[char]){g.moveTo(...outline[0]);for(const pt of outline.slice(1))g.lineTo(...pt);g.closePath()}
  g.fillStyle='#fff2cf';g.fill('evenodd');g.restore();
 }
}
function drawGraphics(g){
 const dark='#2c3031',navy='#213e5c',cream='#fff5cf';
 function rectangle(color,x,y,w,h){g.fillStyle=color;g.fillRect(x,y,w,h)}
 function word(value,x,y,width,size,color,opts={}){
  g.save();g.translate(x,y);g.font=(opts.font||'bold')+' '+size+'px '+(opts.family||'Arial, sans-serif');g.textAlign='center';g.textBaseline='middle';
  const measured=g.measureText(value).width;if(measured>0)g.scale(width/measured,1);
  if(opts.shadow){g.fillStyle=opts.shadow;g.fillText(value,1.6,2.6)}g.fillStyle=color;g.fillText(value,0,0);g.restore();
 }
 function ellipse(x,y,rx,ry,c){g.fillStyle=c;g.beginPath();g.ellipse(x,y,rx,ry,0,0,2*Math.PI);g.fill()}
 function tile(key,draw){const [x,y,w,h]=regions[key];g.save();g.translate(x,y);g.beginPath();g.rect(0,0,w,h);g.clip();draw(w,h);g.restore()}
 tile('main',(w,h)=>{
  const patina=g.createLinearGradient(0,0,w,h);patina.addColorStop(0,'#a84839');patina.addColorStop(.52,'#bd4c3a');patina.addColorStop(1,'#a63d32');
  g.fillStyle=patina;g.fillRect(0,0,w,h);word('ENCINO CENTER',w/2,40,372,43,'#f4d39a');
  blockWord(g,'CAR',55,76,345,119);blockWord(g,'WASH',13,208,429,135);
  g.strokeStyle='#d37858';g.strokeRect(3,3,w-6,h-6);
 });
 tile('donuts',(w,h)=>{
  rectangle('#f4e8c9',0,0,w,h);rectangle('#e3ba36',0,0,w,91);word('AUTO DETAIL',w/2,48,w*.91,70,'#242c2c');
  rectangle('#423f33',0,89,w,6);word("K’S DONUTS",w/2,154,w*.93,76,navy,{family:'Georgia, serif'});
  word('& Burgers',w/2,249,w*.89,83,'#9b302b',{family:'Georgia, serif'});
 });
 tile('reader',(w,h)=>{
  rectangle('#e7bf32',0,0,w,h);for(let row=0;row<8;row++){rectangle('#b49c47',0,row*30+6,w,2);rectangle('#f4d965',0,row*30+8,w,1)}
  word('C A R  W A S H',w/2,26,207,34,dark);
  word('$9.99',201,112,352,119,'#aa2e31',{shadow:'#654233'});
  word('S U V',504,83,129,34,dark);word('E X T R A',505,131,184,36,dark);
  word('B E F O R E   1 0 A M',w/2,180,336,34,dark);word('2 4  H R   R A I N C H E C K',w/2,229,460,31,dark);
 });
 tile('eyebrow',(w,h)=>{rectangle('#50382d',0,0,w,h);word("K’S DONUTS  &  BURGERS",w/2,h*.54,w*.94,32,'#ffe7ab',{family:'Georgia, serif'})});
 for(const [key,title] of [['entry','CAR WASH'],['detail','AUTO DETAIL']])tile(key,(w,h)=>{
  rectangle('#63463a',0,0,w,h);g.strokeStyle='#d1ad70';g.lineWidth=3;g.strokeRect(5,5,w-10,h-10);word(title,w/2,h*.53,w*.85,48,cream);
 });
 tile('shop',(w,h)=>{
  const gradient=g.createLinearGradient(0,0,0,h);gradient.addColorStop(0,'#44463e');gradient.addColorStop(.48,'#816a50');gradient.addColorStop(1,'#504739');g.fillStyle=gradient;g.fillRect(0,0,w,h);
  rectangle('#52402f',0,257,w,127);rectangle('#bd9168',0,261,w,11);
  for(let i=0;i<21;i++)rectangle(i%2?'#7e5341':'#845740',i*35,278,2,104);
  for(let i=0;i<6;i++){rectangle('#cfb792',49+i*100,30,74,41);rectangle('#a16d50',52+i*100,35,68,6);for(let j=0;j<3;j++)rectangle('#746d5e',57+i*100,49+j*7,39+(i+j)%5,2)}
  // Original window artwork showing a glass bakery case and rows of iced doughnuts.
  rectangle('#534d40',32,119,412,137);rectangle('#94a598',38,126,400,120);rectangle('#675e48',42,137,393,104);
  for(let row=0;row<3;row++){
   for(let i=0;i<9;i++){const cx=67+i*42,cy=147+row*39;
    ellipse(cx,cy+2,17,6,'#bb8754');ellipse(cx,cy,16,6,['#d7ad77','#bd7780','#81553d'][(row+i)%3]);ellipse(cx,cy,4.3,1.8,'#634c3b');
    if((row+i)%3===1)for(let k=0;k<4;k++)rectangle(k%2?'#e8cc89':'#a7b19e',cx-10+k*4,cy-3+k%2,2.4,1);
   }rectangle('#bfbaaa',40,159+row*39,396,2.5);
  }
  for(const x of [492,535,580]){rectangle('#bba48b',x,166,34,69);ellipse(x+17,166,17,6,'#d2c8ac');rectangle('#54594c',x+3,184,27,12)}
  rectangle('#aea99a',478,233,151,12);rectangle('#ccbea3',510,90,99,40);word('COFFEE',559,110,78,16,'#583b2f');
  for(const x of [84,462,635]){g.fillStyle='rgba(182,209,207,.12)';g.beginPath();g.moveTo(x,0);g.lineTo(x+32,0);g.lineTo(x-63,h);g.lineTo(x-72,h);g.fill()}
 });
 tile('menu',(w,h)=>{rectangle('#f0d9a4',0,0,w,h);g.strokeStyle='#976c44';g.lineWidth=6;g.strokeRect(8,8,w-16,h-16);
  word("K’S",w/2,51,116,50,'#8a3f31',{family:'Georgia'});word('DONUTS',w/2,97,226,49,navy);
  for(const [i,name] of ['GLAZED','OLD FASHIONED','COFFEE','BURGERS','FRIES'].entries()){
   rectangle('#c89a68',30,126+i*44,w-60,2);word(name,w/2,150+i*44,Math.min(225,name.length*16),21,'#654c39');
  }
 });
}

export function buildEncinoCarWash({material,box,panel,beam,cylinder,shape,add,at,canvasMap}){
 const {shop,arch,sign}=site,up=new T.Vector3(0,1,0),yaw=Math.PI-Math.atan(.06),yawQ=x=>new T.Quaternion().setFromAxisAngle(up,x);
 const mat=(name,color,options={})=>material('Encino wash '+name,color,options);
 const stucco=mat('sandy stucco',0xc6aa82,{roughness:.96}),sand=mat('limestone coping',0xe0c69b,{roughness:.84});
 const trim=mat('redwood fascia',0x704635),deep=mat('dark cabinet sides',0x34342f,{roughness:.62});
 const porcelain=mat('warm white enamel',0xe7dfca,{roughness:.62}),ochre=mat('yellow safety paint',0xe5ac34);
 const silver=mat('galvanized steel',0x919a91,{metalness:.44,roughness:.46}),light=mat('lamp glass',0xffe9bf,{emissive:0xffd796,emissiveIntensity:.42});
 const pavement=mat('forecourt',0xb3afa0,{roughness:.91}),asphalt=mat('asphalt surround',0x757572,{roughness:.98});
 const joint=mat('expansion joints',0x88867b,{roughness:.88}),glass=mat('shop windows',0x46544d,{roughness:.30,metalness:.18});
 const tiles=[0x925644,0xb16b50,0x9d5d46,0xac694e].map((c,i)=>mat('mission tile '+i,c,{roughness:.90,side:T.DoubleSide}));
 const fabric=mat('ivory sailcloth',0xe1cc96,{roughness:.97,side:T.DoubleSide});
 const shutter=mat('bay lining',0x9ca396),foam=mat('soft wash brushes',0x416776),stripe=mat('brush band',0x5d8290);
 const leaves=mat('island planting',0x6d7946,{roughness:1}),shrubs=mat('shrub leaves',0x526a43,{roughness:1}),
  rose=mat('rose flowers',0xc9798b,{roughness:.98}),paleRose=mat('blush flowers',0xe7a4aa,{roughness:.98}),soil=mat('planting soil',0x8e7659);
 const atlas=canvasMap(1024,1024,drawGraphics);atlas.name='Encino Center pole sign, readerboard and doughnut counter';
 const ink=mat('original shop and sign artwork',0xffffff,{map:atlas,emissive:0xffffff,emissiveMap:atlas,emissiveIntensity:.20,roughness:.62});
 const block=(u,v,y,w,h,d,m)=>box(point(u,v),y,w,h,d,m,yaw);
 const wall=(a,b,y,h,d,m)=>panel(point(...a),point(...b),y,h,d,m);
 const bar=(a,h,b,k,r,m)=>beam(point(...a),h,point(...b),k,r,m);
 const circ=(u,v,y,r,h,m)=>cylinder(point(u,v),y,r,h,m,true);
 const floor=(ring,y,m)=>shape(ring.map(p=>point(...p)),[],y,m);
 const rect=([a,b,c,d])=>[[a,b],[c,b],[c,d],[a,d]],surface=(r,y,m)=>floor(rect(r),y,m);
 const slab=(r,top,h,m)=>block((r[0]+r[2])/2,(r[1]+r[3])/2,top-h/2,r[2]-r[0],h,r[3]-r[1],m);
 function face(a,b,y,h,key){
  const p=at(point(...a),y),q=at(point(...b),y),g=new T.PlaneGeometry(p.distanceTo(q),h),uv=g.attributes.uv,[x,row,w,hh]=regions[key];
  for(let i=0;i<uv.count;i++)uv.setXY(i,(x+1+uv.getX(i)*(w-2))/1024,1-(row+1+(1-uv.getY(i))*(hh-2))/1024);
  const angle=-Math.atan2(q.z-p.z,q.x-p.x);add(g,ink,p.add(q).multiplyScalar(.5),yawQ(angle));g.dispose();
 }
 // Positions are local [u,v,height]. All canopy facets are built as real roof surfaces.
 function surface3(vertices,m){
  const g=new T.BufferGeometry(),pos=[];for(let i=1;i<vertices.length-1;i++)for(const [u,v,y] of [vertices[0],vertices[i],vertices[i+1]]){const p=at(point(u,v),y);pos.push(p.x,p.y,p.z)}
  g.setAttribute('position',new T.Float32BufferAttribute(pos,3));g.computeVertexNormals();add(g,m);g.dispose();
 }
 function ellipse(u,v,y,ru,rv,height,m){const g=new T.CylinderGeometry(1,1,height,20);add(g,m,at(point(u,v),y),yawQ(yaw),new T.Vector3(ru,1,rv));g.dispose()}
 function island(u,v,ru,rv){const path=Array.from({length:24},(_,i)=>[u+ru*Math.cos(i*Math.PI/12),v+rv*Math.sin(i*Math.PI/12)]);
  floor(path,.117,soil);for(let j=0;j<path.length;j++)wall(path[j],path[(j+1)%path.length],.074,.134,.12,ochre);
  for(const [du,dv] of [[-.72,-.26],[.73,.27],[.35,-.42],[-.29,.44]])ellipse(u+du,v+dv,.17,.37,.21,.17,leaves);
 }
 const localSign=(x,z)=>[sign.u+x*Math.cos(sign.angle)-z*Math.sin(sign.angle),sign.v+x*Math.sin(sign.angle)+z*Math.cos(sign.angle)];
 const signBlock=(x,z,y,w,h,d,m)=>{const p=localSign(x,z);box(point(...p),y,w,h,d,m,yaw+sign.angle)};
 const signPanel=(key,y,w,h,d)=>{face(localSign(-w/2,-d),localSign(w/2,-d),y,h,key);face(localSign(w/2,d),localSign(-w/2,d),y,h,key)};
 function signBody(key,bottom,top,width,depth){
  const span=top-bottom,y=(bottom+top)/2;signBlock(0,0,y,width,span,depth,deep);
  signPanel(key,y,width-.12,span-.095,depth/2+.008);
 }
 surface(site.lotLocal,.001,asphalt);surface([-23.6,.2,24.6,37.5],.009,pavement);
 for(const z of [4.6,10.2,26.7,32.75])wall([-23.5,z],[24.5,z],.012,.006,.017,joint);
 for(const u of [-20,-9,-1,12.4,21.0])wall([u,.3],[u,37.4],.013,.006,.018,joint);
 // Two full-width driveway cuts, with a recognizable curb at the sign island.
 for(const [a,b] of [[-23.6,-19.4],[-16.96,-13.83],[-5,3.25]])wall([a,.22],[b,.22],.06,.11,.24,sand);
 island(sign.u,sign.v,2.08,1.08);
 signBlock(0,0,.105,1.14,.19,.98,sand);signBlock(0,0,(sign.readerBottom+.10)/2,.70,sign.readerBottom-.10,.56,porcelain);
 for(const u of [-.25,.25])signBlock(u,-.29,1.55,.025,2.82,.024,sand);
 signBody('reader',sign.readerBottom,sign.readerTop,sign.readerWidth,.44);
 signBody('donuts',sign.readerTop,sign.donutTop,2.95,.48);
 signBody('main',sign.donutTop,sign.faceTop,3.46,.56);
 // Caps overhang and individual rounded Mission tiles give the pole its red roof silhouette.
 signBlock(0,0,9.31,4.00,.14,1.41,trim);
 for(const side of [-1,1]){
  const panelPoints=[[-2.035,side*.74,9.36],[2.035,side*.74,9.36],[1.88,0,9.82],[-1.88,0,9.82]];
  surface3(panelPoints.map(([x,z,h])=>[...localSign(x,z),h]),tiles[0]);
  for(let i=0;i<21;i++){
   const x=-1.89+i*.189,a=localSign(x,side*.77),b=localSign(x*.944,0);bar(a,9.386,b,9.80,.061,tiles[(i+(side>0?1:0))%4]);
  }
 }
 bar(localSign(-1.90,0),9.82,localSign(1.90,0),9.82,.044,tiles[1]);
 for(const [u,v] of site.bollards){circ(u,v,.52,.09,1.025,ochre);circ(u,v,.94,.091,.11,trim)}

 // The doughnut counter occupies a separate stucco shell. Both arches run
 // completely through the adjoining building to an apron behind the shop.
 slab(shop,site.shopTop-.15,site.shopTop-.15,stucco);slab([shop[0]-.09,shop[1]-.10,shop[2]+.09,shop[3]+.09],site.shopTop,.17,sand);
 const windowFront=shop[1]-.08;
 block(-1.33,windowFront,1.58,11.90,2.48,.13,deep);
 face([-7.1,windowFront-.071],[.20,windowFront-.071],1.57,1.94,'shop');
 for(const u of [-7.14,-4.73,-2.28,.25])block(u,windowFront-.11,1.53,.072,2.23,.085,silver);
 for(const h of [.50,2.58])block(-3.45,windowFront-.12,h,7.48,.075,.115,silver);
 block(1.12,windowFront-.07,1.39,1.54,2.57,.11,glass);block(1.12,windowFront-.13,1.06,1.18,.067,.101,silver);
 block(3.20,windowFront-.075,1.62,1.30,1.82,.11,trim);face([2.60,windowFront-.137],[3.80,windowFront-.137],1.62,1.67,'menu');
 slab([-7.75,10.32,4.65,12.65],.125,.12,sand);
 const [cw,cf,ce,cb]=site.cafeCanopy;
 slab([cw,cf,ce,cb],3.10,.13,trim);
 wall([cw,cf],[ce,cf],3.22,.24,.19,trim);
 const shopRoof=[[cw-.08,cf-.10,3.32],[ce+.08,cf-.10,3.32],[ce+.08,cb,3.32],[cw-.08,cb,3.32]],
  ridgeA=[cw+1.08,cb-.39,4.19],ridgeB=[ce-1.08,cb-.39,4.19];
 surface3([shopRoof[0],shopRoof[1],ridgeB,ridgeA],tiles[0]);surface3([shopRoof[0],ridgeA,shopRoof[3]],tiles[1]);
 surface3([shopRoof[1],shopRoof[2],ridgeB],tiles[2]);surface3([shopRoof[2],shopRoof[3],ridgeA,ridgeB],tiles[0]);
 for(let i=0;i<58;i++){
  const t=i/57,u=(cw-.06)+(ce-cw+.12)*t,high=ridgeA[0]+(ridgeB[0]-ridgeA[0])*t;
  bar([u,cf-.10],3.33,[high,ridgeA[1]],4.19,.057,tiles[i%4]);
 }
 for(let j=1;j<5;j++){
  const t=j/5,v=cf-.10+(ridgeA[1]-cf+.10)*t,h=3.32+.87*t;
  wall([cw-.08+1.16*t,v],[ce+.08-1.16*t,v],h+.041,.055,.053,tiles[j%4]);
 }
 face([cw+.24,cf-.109],[ce-.24,cf-.109],3.215,.176,'eyebrow');
 const [aw,af,ae,ab]=site.awning;
 surface3([[aw,af,2.68],[ae,af,2.68],[ae,ab,3.46],[aw,ab,3.46]],fabric);
 wall([aw,af],[ae,af],2.685,.105,.11,sand);
 for(let u=aw+.24;u<ae;u+=1.19)bar([u,af],2.64,[u,ab],3.42,.023,silver);
 for(const [i,[u,v]] of site.posts.entries()){
  const top=i<2?2.66:3.03;circ(u,v,top/2,.075,top,i<2?silver:trim);circ(u,v,.14,.16,.25,sand);
 }
 // Solid arched portals with the aperture subtracted from their outline. Each
 // curve of the cream archivolt follows the same ellipse used for headroom.
 const {centers,front,back,halfOpening:r,spring,rise,wing}=arch;
 function archCurve(draw,rad,height,reverse=false){
  for(let i=0;i<=28;i++){const t=reverse?i/28:1-i/28,a=t*Math.PI;draw(rad*Math.cos(a),spring+height*Math.sin(a))}
 }
 function portalShape(){
  const s=new T.Shape();s.moveTo(-wing,0);s.lineTo(-r,0);archCurve((x,y)=>s.lineTo(x,y),r,rise);
  s.lineTo(r,0);s.lineTo(wing,0);s.lineTo(wing,5.48);s.lineTo(-wing,5.48);s.closePath();return s;
 }
 function archBand(){
  const s=new T.Shape();s.moveTo(-r,0);archCurve((x,y)=>s.lineTo(x,y),r,rise);s.lineTo(r,0);s.lineTo(r+.14,0);
  archCurve((x,y)=>s.lineTo(x,y),r+.14,rise+.14,true);s.lineTo(-r-.14,0);s.closePath();return s;
 }
 const portalGeo=new T.ExtrudeGeometry(portalShape(),{depth:.42,bevelEnabled:false,steps:1});
 const borderGeo=new T.ExtrudeGeometry(archBand(),{depth:.032,bevelEnabled:false,steps:1});
 for(const [i,u] of centers.entries()){
  for(const v of [front,back]){
   add(portalGeo,stucco,at(point(u,v+.21),0),yawQ(yaw));
   add(borderGeo,sand,at(point(u,v+(v===front?-.212:.246)),0),yawQ(yaw));
   block(u,v,5.45,wing*2,.11,.59,sand);
   for(const dir of [-1,1]){
    const x=u+dir*(wing-.20);block(x,v,5.61,.71,.44,.87,stucco);block(x,v,5.88,.80,.12,1.0,sand);
   }
   block(u,v,5.01,2.48,.52,.438,trim);
   if(v===front)face([u-1.20,v-.235],[u+1.20,v-.235],5.00,.43,i===0?'entry':'detail');
  }
  block(u,(back+front)/2,(4.84+arch.roof)/2,wing*2,arch.roof-4.84,back-front,stucco);
  for(const side of [-1,1]){
   const w=wing-r;block(u+side*(r+w/2),(front+back)/2,2.42,w,4.84,back-front,shutter);
   wall([u+side*(r-.033),front+.3],[u+side*(r-.033),back-.3],1.12,.10,.035,ochre);
   wall([u+side*1.75,front-.61],[u+side*1.75,back+.47],.029,.035,.065,deep);
   wall([u+side*1.75,front-.61],[u+side*1.75,back+.47],.054,.015,.064,silver);
  }
  for(const v of [front+1.19,back-1.23]){
   block(u,v,4.81,2.34,.06,.19,deep);block(u,v,4.767,2.20,.031,.13,light);
  }
  for(const [j,v] of site.brushStations.entries()){
   if(i>0&&j===0)continue;
   for(const side of [-1,1]){
    const x=u+side*site.brushOffset;circ(x,v,2.40,.069,4.49,silver);circ(x,v,1.90,.53,2.89,foam);
    for(let k=0;k<8;k++){
     const h=.52+.355*k;circ(x,v,h,.57+(k%3)*.008,.16,k%3===0?stripe:foam);
    }
    for(let k=0;k<10;k++){
     const a=k*2*Math.PI/10,dx=.518*Math.cos(a),dz=.518*Math.sin(a);
     bar([x+dx,v+dz],.55,[x+dx*1.028,v+dz*1.028],3.26,.031,k%3?foam:stripe);
    }
   }
  }
  // The overhead dryer and flexible nozzles leave 3.95 m beneath their lip.
  block(u,19,4.37,5.21,.60,.74,shutter);for(let k=-2;k<=2;k++){
   block(u+k*.91,18.99,4.054,.71,.21,.51,deep);block(u+k*.91,18.99,3.966,.65,.032,.48,shutter);
  }
  // Slotted drainage channels and narrow tyre guides are flush enough for every car.
  for(const v of [front+.61,back-.71]){
   block(u,v,.019,5.96,.018,.37,deep);
   for(let k=0;k<28;k++)block(u-2.86+k*.212,v,.031,.076,.008,.34,silver);
  }
 }
 portalGeo.dispose();borderGeo.dispose();
 // The roadside reference has a modest flowering tree next to the last arch.
 // Its narrow planted strip sits outside the opening and inside the return drive.
 const bed=site.flowerBed;surface(bed,.1,soil);
 const corners=rect(bed);for(let j=0;j<4;j++)wall(corners[j],corners[(j+1)%4],.08,.15,.10,sand);
 const leafGeo=new T.IcosahedronGeometry(1,1),petalGeo=new T.IcosahedronGeometry(1,0);
 function tuft(u,v,y,xr,yr,zr,m,petals=false){add(petals?petalGeo:leafGeo,m,at(point(u,v),y),yawQ(yaw),new T.Vector3(xr,yr,zr))}
 for(let i=0;i<6;i++)tuft(20.34,11.55+i*1.06,.39,.48,.35,.65,i%2?shrubs:leaves);
 const plant=site.floweringTree,base=[plant.u,plant.v];bar(base,.11,base,1.32,.048,trim);
 for(const [j,[du,dv,h]] of [[-.39,-.31,2.0],[.30,-.16,2.16],[.02,.35,2.28],[-.24,.16,2.11],[.15,-.07,2.40]].entries()){
  const crown=[plant.u+du,plant.v+dv];bar(base,.75+j*.10,crown,h,.026,trim);
  tuft(...crown,h,.39,.32,.35,shrubs);
  for(let k=0;k<6;k++){
   const a=k*Math.PI/3+j*.63,dh=k%2?.15:.055;
   tuft(crown[0]+.31*Math.cos(a),crown[1]+.28*Math.sin(a),h+dh,.093,.078,.086,k%3?rose:paleRose,true);
  }
 }
 leafGeo.dispose();petalGeo.dispose();
 // A fixed yellow directional arrow is visible from the road, in front of the actual entrance.
 const a=centers[0];floor([[a-.13,4.0],[a+.13,4.0],[a+.13,6.15],[a+.62,6.15],[a,7.48],[a-.62,6.15],[a-.13,6.15]],.017,ochre);
 return site;
}
