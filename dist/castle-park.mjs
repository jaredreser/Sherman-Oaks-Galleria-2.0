import * as T from './vendor/three.module.min.js';
import {castlePark,castleParkHoles,castleParkPaths,castleParkProps,castleParkFences} from './castle-park-plan.mjs';
import {buildCastleParkProps} from './castle-park-props.mjs';

// The parcel is compressed to the shared road grid. The facade follows Jared's
// photographs; the miniature landmarks follow the documented park photo tours.
// All geometry joins the neighborhood batches. Only stone and signs add maps.
export function buildCastlePark({material,box,panel,beam,cylinder,shape,add,at,canvasMap,
 asphalt,paint,curb,black,trim,glow,snowCaps,buildCastleArcade}){
 const M=.31,up=new T.Vector3(0,1,0),yawQ=yaw=>new T.Quaternion().setFromAxisAngle(up,yaw);
 const rect=([w,n,e,s])=>[[w,n],[e,n],[e,s],[w,s]];
 const slab=(bounds,top,thickness,mat)=>{
  const [w,n,e,s]=bounds;box([(w+e)/2,(n+s)/2],top-thickness/2,(e-w)*M,thickness,(s-n)*M,mat);
 };
 const stoneMap=canvasMap(256,256,g=>{
  g.fillStyle='#6a675e';g.fillRect(0,0,256,256);
  let seed=4989;const rnd=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296);
  for(let row=0;row<8;row++)for(let col=-1;col<5;col++){
   const x=col*64+(row%2)*32,y=row*32,v=145+Math.floor(rnd()*34);
   g.fillStyle=`rgb(${v},${v-4},${v-16})`;g.fillRect(x+1,y+1,62,30);
   g.fillStyle='rgba(244,234,211,.22)';g.fillRect(x+2,y+2,59,2);
   g.fillStyle='rgba(64,56,44,.18)';g.fillRect(x+3,y+28,58,2);
   for(let i=0;i<24;i++){g.fillStyle=i%2?'rgba(255,248,220,.12)':'rgba(40,35,26,.10)';g.fillRect(x+3+rnd()*57,y+3+rnd()*24,1+rnd()*4,1+rnd()*3)}
  }
 });
 stoneMap.name='Castle Park shared sandstone';stoneMap.wrapS=stoneMap.wrapT=T.RepeatWrapping;stoneMap.anisotropy=4;
 const stone=material('Castle Park sandstone',0xffffff,{map:stoneMap,roughness:.96});
 const coping=material('Castle Park pale stone trim',0xd9d2bb,{roughness:.86});
 const rose=material('Castle Park rose concrete paths',0xbe8d87,{roughness:.91});
 const gravel=material('Castle Park garden gravel',0xafa88b,{roughness:1});
 const grass=material('Castle Park planted gardens',0x728554,{roughness:1});
 const greens=[0x3d8b69,0x3e7887,0x9b5552].map((c,i)=>material('Castle Park course '+(i+1),c,{roughness:.96}));
 const brick=material('Castle Park brick putting borders',0xa66b55,{roughness:.96});
 const water=material('Castle Park still turquoise water',0x4b9eaa,{roughness:.31,metalness:.10});
 const iron=material('Castle Park iron railings',0x28332d,{roughness:.48,metalness:.22});
 const foliage=material('Castle Park palm leaves',0x385b36,{side:T.DoubleSide,roughness:.94});
 const bark=material('Castle Park palm trunks',0x81715a,{roughness:.96});
 const stainedRed=material('Castle Park ruby window glass',0x762e37,{emissive:0x55232a,emissiveIntensity:.3});
 const stainedBlue=material('Castle Park blue window glass',0x2a5367,{emissive:0x20465b,emissiveIntensity:.36});
 const pink=material('Castle Park arcade pink trim',0xf3819f,{emissive:0xc14970,emissiveIntensity:.55});
 const aqua=material('Castle Park arcade aqua trim',0x70c8bb,{emissive:0x469a90,emissiveIntensity:.55});
 function masonry(p,y,w,h,d,angle=0){
  const g=new T.BoxGeometry(w,h,d),pos=g.attributes.position,n=g.attributes.normal,uv=g.attributes.uv;
  for(let i=0;i<pos.count;i++){
   const a=Math.abs(n.getY(i))>.5?pos.getX(i):Math.abs(n.getX(i))>.5?pos.getZ(i):pos.getX(i);
   const b=Math.abs(n.getY(i))>.5?pos.getZ(i):pos.getY(i);
   uv.setXY(i,a/.86,b/.86);
  }
  add(g,stone,at(p,y),yawQ(angle));g.dispose();
 }
 function roundStone(p,y,r,h){
  const g=new T.CylinderGeometry(r,r,h,20),uv=g.attributes.uv;
  for(let i=0;i<uv.count;i++)uv.setXY(i,uv.getX(i)*2*Math.PI*r/.86,uv.getY(i)*h/.86);
  add(g,stone,at(p,y));g.dispose();
 }
 let originalName=false;
 function paintSigns(g){
  g.save();g.textBaseline='alphabetic';
  g.fillStyle='#faf5d8';g.fillRect(0,0,512,512);
  // Shield, ribbon, and red/gold/blue lettering from the supplied roadside sign.
  g.save();g.beginPath();g.moveTo(13,12);g.lineTo(243,12);g.lineTo(235,211);g.quadraticCurveTo(215,285,128,360);g.quadraticCurveTo(40,285,21,211);g.closePath();
  g.fillStyle='#b3c071';g.fill();g.lineWidth=9;g.strokeStyle='#bd9c42';g.stroke();g.clip();
  g.fillStyle='#fcf4bf';g.fillRect(27,26,202,54);g.fillStyle='#bd3931';g.font='bold 29px Georgia';g.textAlign='center';g.fillText('Sherman Oaks',128,63,207);
  const shieldName=originalName?'Malibu Castle':'Castle Park';
  g.fillStyle='#264784';g.fillRect(0,85,256,97);g.fillStyle='#e3af43';g.strokeStyle='#fff3b8';g.lineWidth=1.1;g.font='bold 40px Georgia';g.strokeText(shieldName,128,131,211);g.fillText(shieldName,128,131,211);
  g.fillStyle='#fff3bf';g.font='bold 10px Arial';g.fillText('YOUR BIRTHDAY PARTY PLACE',128,160,240);
  g.fillStyle='#d77932';g.font='bold 20px Arial';g.fillText('MINIATURE GOLF',128,212,200);g.fillText('BATTING CAGES',128,242,196);g.fillText('ARCADE',128,271,190);g.fillText('CAFÉ',128,300,190);g.restore();
  const label=(x,y,w,h,text,color='#f8edbb',paper='#315d62',font=26)=>{
   g.fillStyle=paper;g.fillRect(x,y,w,h);g.strokeStyle='#d1b56a';g.lineWidth=2;g.strokeRect(x+3,y+3,w-6,h-6);
   g.fillStyle=color;g.font='bold '+font+'px Georgia';g.textAlign='center';g.textBaseline='middle';g.fillText(text,x+w/2,y+h/2,w-12);
  };
  label(260,0,252,74,originalName?'MALIBU CASTLE':'CASTLE PARK','#f4d785','#304958',29);
  label(260,78,252,58,'ARCADE','#f6d98d','#4b3559',30);
  label(260,140,252,58,'MINIATURE GOLF','#fff3b9','#315d4a',24);
  label(260,202,252,58,'PARKING  ←','#f7efcf','#315d4a',26);
  label(260,264,252,58,'GARDEN EXIT','#f6e6bd','#475b50',24);
  for(let i=0;i<18;i++){
   const x=i%9*56,y=386+Math.floor(i/9)*60;
   g.fillStyle=['#32715b','#366b78','#8b4d4d'][Math.floor(i/6)];g.fillRect(x,y,52,54);
   g.strokeStyle='#e5cd8d';g.lineWidth=2;g.strokeRect(x+2,y+2,48,50);
   g.fillStyle='#ffefc0';g.font='bold 27px Arial';g.fillText(String(i+1),x+26,y+28);
  }
  g.restore();
 }
 const atlas=canvasMap(512,512,paintSigns);
 atlas.name='Castle Park shared shield and course signs';
 // Redraw one atlas in place. Era changes do not allocate geometry, canvases,
 // materials or textures, and the roadside shield and facade always agree.
 function setEra(era){
  const next=era==='brick'||era==='1980s'||era===1980;
  if(next===originalName)return;
  originalName=next;paintSigns(atlas.image.getContext('2d'));atlas.needsUpdate=true;
 }
 const signs=material('Castle Park sign atlas',0xffffff,{map:atlas,roughness:.67,emissiveMap:atlas,emissive:0xffffff,emissiveIntensity:.16});
 const regions={shield:[0,0,256,374],castle:[260,0,252,74],arcade:[260,78,252,58],golf:[260,140,252,58],parking:[260,202,252,58],exit:[260,264,252,58]};
 function face(region,a,b,y,h){
  const [x,v,w,hh]=Array.isArray(region)?region:regions[region],g=new T.PlaneGeometry(1,1),uv=g.attributes.uv;
  for(let i=0;i<uv.count;i++)uv.setXY(i,(x+1+uv.getX(i)*(w-2))/512,1-(v+hh-1-uv.getY(i)*(hh-2))/512);
  const p=at(a,y),q=at(b,y),width=p.distanceTo(q),angle=-Math.atan2(q.z-p.z,q.x-p.x);
  add(g,signs,p.add(q).multiplyScalar(.5),yawQ(angle),new T.Vector3(width,h,1));g.dispose();
 }
 // Forecourt and parking have a wide, flush entrance on Sepulveda.
 shape(castlePark.grounds,[],.006,grass);shape(castlePark.lotOutline,[],.008,asphalt);
 for(const {z,from,to} of castlePark.parkingRows){
  for(let x=from;x<=to;x+=8.5)panel([x,z-8],[x,z+8],.023,.012,.075,paint);
  panel([from,z-8],[to,z-8],.023,.012,.075,paint);
 }
 for(const x of [359,376,393,410,427]){
  // Painted stalls remain empty for the visitor's chosen vehicle.
  panel([x,-609],[x+5,-609],.024,.014,.08,paint);
 }
 for(const path of castleParkPaths)for(let i=1;i<path.points.length;i++)panel(path.points[i-1],path.points[i],.018,.022,path.width,rose);
 const border=castlePark.castle;
 slab([border[0]-3,border[1]-3,border[2]+9,border[3]+3],.022,.023,rose);
 for(const waterBounds of [castlePark.pond,castlePark.pool]){
  shape(rect(waterBounds),[],.030,water);
  const ring=rect(waterBounds);ring.forEach((a,i)=>panel(a,ring[(i+1)%4],.045,.09,.19,coping));
 }
 for(const bridge of castlePark.bridges){
  slab(bridge,.055,.035,rose);
  const [w,n,e,s]=bridge;
  for(const z of [n,s]){
   panel([w,z],[e,z],.64,.045,.045,iron);
   for(let x=w;x<=e;x+=3.7)cylinder([x,z],.35,.026,.70,iron);
  }
 }
 // Eighteen representative greens retain three distinct course colors.
 for(const hole of castleParkHoles){
  shape(hole.poly,[],.040,greens[hole.course]);
  hole.poly.forEach((a,i)=>panel(a,hole.poly[(i+1)%hole.poly.length],.063,.085,.16,brick));
  cylinder(hole.cup,.046,.095,.008,black,true);
  cylinder(hole.cup,.48,.014,.87,trim);
  const flag=new T.BufferGeometry();flag.setAttribute('position',new T.Float32BufferAttribute([0,0,0,.30,-.09,0,0,-.20,0,0,-.20,0,.30,-.09,0,0,0,0],3));flag.computeVertexNormals();
  add(flag,coping,at(hole.cup,.91));flag.dispose();
  const tee=hole.tee;box(tee,.057,.47,.023,.21,black);
  const number=[tee[0]+3.3,tee[1]+1.8];box(number,.25,.29,.50,.065,coping);
  face([(hole.id-1)%9*56,386+Math.floor((hole.id-1)/9)*60,52,54],[number[0]-.43,number[1]+.12],[number[0]+.43,number[1]+.12],.29,.28);
  if(!hole.prop&&hole.id%3===1){
   const p=hole.p;
   for(const side of [-1,1])panel([p[0]+side*5,p[1]-2],[p[0],p[1]+2],.12,.20,.22,brick);
  }
 }
 const propStats=buildCastleParkProps({material,box,cylinder,beam,add,at},castleParkProps);
 // A low perimeter makes the garden edge clear without hiding the landmarks.
 for(const [a,b] of castleParkFences){
  const length=Math.hypot(b[0]-a[0],b[1]-a[1]),count=Math.max(1,Math.ceil(length*M/.68));
  panel(a,b,.91,.045,.045,iron);panel(a,b,.35,.030,.035,iron);
  for(let i=0;i<=count;i++){
   const p=[a[0]+(b[0]-a[0])*i/count,a[1]+(b[1]-a[1])*i/count];cylinder(p,.49,.022,.98,iron);
  }
 }
 for(const b of castlePark.bollards){cylinder(b.p,b.height/2,b.radius,b.height,coping);cylinder(b.p,b.height+.03,b.radius+.025,.06,iron)}
 // Main castle: actual open doorways, stone corner towers, crenellated walls,
 // narrow red/blue pointed windows, and the photograph's rose-colored approach.
 const [w,n,e,s]=castlePark.castle,doorZ=castlePark.entrance[1],wall=castlePark.wallHeight;
 masonry([(w+e)/2,n],wall/2,(e-w)*M,wall,castlePark.wallThickness);
 masonry([(w+e)/2,s],wall/2,(e-w)*M,wall,castlePark.wallThickness);
 function pointedDoor(x,width){
  const half=width/M/2,head=3.25,peak=4.45;
  for(const [a,b] of [[n,doorZ-half],[doorZ+half,s]])masonry([x,(a+b)/2],wall/2,castlePark.wallThickness,wall,(b-a)*M);
  masonry([x,doorZ],(peak+wall)/2,castlePark.wallThickness,wall-peak,width);
  // Wedges above the opening leave its full central walking width uncluttered.
  for(const side of [-1,1]){
   const z=doorZ+side*half,tri=new T.Shape();tri.moveTo(0,peak);tri.lineTo(side*width/2,head);tri.lineTo(side*width/2,peak);tri.closePath();
   const g=new T.ExtrudeGeometry(tri,{depth:castlePark.wallThickness,bevelEnabled:false,steps:1});g.rotateY(Math.PI/2);g.translate(-castlePark.wallThickness/2,0,0);
   add(g,stone,at([x,doorZ],0));g.dispose();
   beam([x+.23/M,z],head,[x+.23/M,doorZ],peak,.10,coping,true);
   box([x+.23/M,z],head/2,.18,head,.20,coping);
  }
 }
 pointedDoor(e,castlePark.entranceWidth);pointedDoor(w,castlePark.gardenEntranceWidth);
 slab(castlePark.castle,castlePark.roofTop,.21,coping);
 if(snowCaps)shape(rect(castlePark.castle),[],castlePark.roofTop+.012,snowCaps);
 const parapetBottom=castlePark.roofTop-.03,merlonBase=castlePark.parapetTop-.47;
 for(const [a,b] of [[ [w,n],[e,n] ],[[e,n],[e,s]],[[e,s],[w,s]],[[w,s],[w,n]]]){
  const len=Math.hypot(b[0]-a[0],b[1]-a[1])*M,angle=-Math.atan2(b[1]-a[1],b[0]-a[0]);
  masonry([(a[0]+b[0])/2,(a[1]+b[1])/2],(parapetBottom+merlonBase)/2,len,merlonBase-parapetBottom,.43,angle);
  panel(a,b,parapetBottom+.03,.14,.58,coping);
  const count=Math.ceil(len/.85);
  for(let i=0;i<count;i++){
   const t=(i+.5)/count,p=[a[0]+(b[0]-a[0])*t,a[1]+(b[1]-a[1])*t];
   masonry(p,merlonBase+.2125,.47,.425,.47,angle);box(p,merlonBase+.4475,.51,.045,.51,coping,angle);
  }
 }
 function pointedWindow(p,angle,width=.83,height=2.3,y=2.55){
  const local=(u,v)=>[p[0]+(Math.cos(angle)*u+Math.sin(angle)*v)/M,p[1]+(-Math.sin(angle)*u+Math.cos(angle)*v)/M];
  const lower=y-height/2,shoulder=y+height*.25,tip=y+height/2;
  box(local(0,0),y-height*.12,width,height*.75,.035,black,angle);
  const tri=new T.Shape();tri.moveTo(-width/2,shoulder);tri.lineTo(0,tip);tri.lineTo(width/2,shoulder);tri.closePath();
  const g=new T.ShapeGeometry(tri);add(g,black,at(p,0),yawQ(angle));g.dispose();
  for(const side of [-1,1]){
   box(local(side*width*.24,.025),lower+height*.37,width*.42,height*.70,.032,side<0?stainedRed:stainedBlue,angle);
   box(local(side*(width/2+.065),.04),lower+height*.37,.12,height*.76,.15,coping,angle);
   beam(local(side*(width/2+.03),.04),shoulder,local(0,.04),tip+.07,.075,coping,true);
  }
  box(local(0,.06),lower+height*.37,.044,height*.75,.04,coping,angle);
  box(local(0,.06),lower+height*.44,width,.055,.04,coping,angle);
  box(local(0,.02),lower-.06,width+.25,.12,.16,coping,angle);
 }
 for(const z of [n+15,n+28,s-28,s-15])pointedWindow([e+.69,z],Math.PI/2);
 for(const x of [w+17,w+38,w+60]){
  pointedWindow([x,n-.69],Math.PI);pointedWindow([x,s+.69],0);
 }
 for(const t of castlePark.turrets){
  const h=t.height-.47;
  roundStone(t.p,h/2,t.radius,h);cylinder(t.p,h-.04,t.radius+.10,.18,coping,true);
  cylinder(t.p,.12,t.radius+.10,.23,coping,true);
  const count=16;
  for(let i=0;i<count;i++){
   const a=i*Math.PI*2/count,p=[t.p[0]+Math.sin(a)*(t.radius-.17)/M,t.p[1]+Math.cos(a)*(t.radius-.17)/M];
   masonry(p,h+.235,.45,.47,.43,a);box(p,h+.45,.49,.035,.47,coping,a);
  }
  if(snowCaps)cylinder(t.p,h+.06,t.radius-.15,.02,snowCaps,true);
  if(t.p[0]===e)pointedWindow([t.p[0]+(t.radius+.02)/M,t.p[1]],Math.PI/2,.78,2.2,2.6);
 }
 face('castle',[e+.88,doorZ+8.7],[e+.88,doorZ-8.7],4.99,1.05);
 box([e+.24/M,doorZ],5.77,.08,.44,3.20,iron);
 face('arcade',[e+.94,doorZ+5.1],[e+.94,doorZ-5.1],5.77,.40);
 box([w+.22/M,doorZ],4.86,.08,.54,2.53,iron);
 face('exit',[w+.86,doorZ+4],[w+.86,doorZ-4],4.86,.50);
 // Warm fixture faces and ceiling strips brighten the arcade without lights.
 for(const x of [w+12,e-12])for(const z of [n+16,s-16]){
  box([x,z],4.94,1.9,.045,.34,glow);box([x,z],4.97,2.05,.10,.44,iron);
 }
 for(const z of [n+1.2,s-1.2]){
  panel([w+5,z],[e-5,z],2.77,.065,.10,pink);panel([w+5,z],[e-5,z],2.61,.04,.10,aqua);
 }
 buildCastleArcade?.();
 // The tall white pylon and shield face traffic on Sepulveda in both directions.
 const sp=castlePark.sign.p,top=castlePark.sign.height,center=top-3.05;
 box(sp,(top-.35)/2,.64,top-.35,1.52,coping);
 for(const z of [-.51,0,.51])box([sp[0],sp[1]+z/M],top-.18,.69,.36,.34,coping);
 box(sp,center,.80,5.64,3.9,coping);
 face('shield',[sp[0]+.41/M,sp[1]+1.92/M],[sp[0]+.41/M,sp[1]-1.92/M],center,5.62);
 face('shield',[sp[0]-.41/M,sp[1]-1.92/M],[sp[0]-.41/M,sp[1]+1.92/M],center,5.62);
 const parking=castlePark.parkingSign,parkingSign=parking.p;
 box(parkingSign,parking.centerHeight,parking.halfDepth*2,1.02,parking.halfWidth*2,iron);
 for(const side of [-1,1])cylinder([parkingSign[0],parkingSign[1]+side*parking.postOffset/M],.49,parking.postRadius,.98,iron);
 face('parking',[parkingSign[0]+.15,parkingSign[1]+4.1],[parkingSign[0]+.15,parkingSign[1]-4.1],parking.centerHeight,.92);
 // A handful of low-poly palms sit on the existing fenced boundary.
 for(const [i,palm] of castlePark.palms.entries()){
  const p=palm.p,h=palm.trunkHeight;cylinder(p,h/2,.19,h,bark);
  for(let ring=0;ring<9;ring++)cylinder(p,.4+ring*.51,.205,.055,coping);
  const points=[],indices=[];
  for(let j=0;j<9;j++){
   const angle=j*Math.PI*2/9+i*.3,cs=Math.cos(angle),sn=Math.sin(angle),side=[-sn*.28,cs*.28],start=points.length/3;
   for(const [d,y] of [[0,h+.25],[1.5,h+.52],[2.8,h-.4]]){
    for(const sign of [-1,1])points.push(cs*d+side[0]*sign*(d===0?.2:1),y,sn*d+side[1]*sign*(d===0?.2:1));
   }
   indices.push(start,start+1,start+2,start+1,start+3,start+2,start+2,start+3,start+4,start+3,start+5,start+4);
  }
  const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(points,3));g.setIndex(indices);g.computeVertexNormals();add(g,foliage,at(p,0));g.dispose();
 }
 return {propStats,holes:castleParkHoles.length,atlasSize:512,stoneSize:256,setEra};
}
