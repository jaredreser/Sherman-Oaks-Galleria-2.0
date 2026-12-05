import * as T from './vendor/three.module.min.js';
import {SCALE} from './plan.mjs';
import {sevenEleven} from './seven-eleven-plan.mjs';

// One shared 512px canvas supplies the colorful logos, shelf-filled windows,
// and small convenience-store posters. Everything joins static exterior batches.
export function buildSevenEleven({canvasMap,material,slab,box,panel,shape,add,at,white,curb,bronze,asphalt,paint,snowCaps}){
 const {bounds,roof,lot,entrance,pylon}=sevenEleven,[w,n,e,s]=bounds;
 const orange=material('7-Eleven orange fascia',0xeb7c28,{roughness:.6});
 const red=material('7-Eleven red fascia',0xc9352d,{roughness:.58});
 const green=material('7-Eleven green enamel',0x196849,{roughness:.53});
 const regions={logo:[0,0,256,256],hours:[256,0,256,64],coffee:[256,80,128,96],slurpee:[384,80,128,96],shop:[0,256,512,256]};
 const map=canvasMap(512,512,g=>{
  g.fillStyle='#f5eee0';g.fillRect(0,0,512,512);
  // A crisp classic 7-Eleven mark: orange cap, red descending stroke, green word.
  g.fillStyle='#197049';g.fillRect(0,0,256,256);g.fillStyle='#fffcdf';g.fillRect(11,11,234,234);
  g.fillStyle='#ed7c28';g.beginPath();g.moveTo(52,40);g.lineTo(205,40);g.lineTo(205,76);g.lineTo(83,76);g.lineTo(72,94);g.lineTo(47,94);g.closePath();g.fill();
  g.fillStyle='#d63327';g.beginPath();g.moveTo(204,76);g.lineTo(144,210);g.lineTo(94,210);g.lineTo(150,76);g.closePath();g.fill();
  g.fillStyle='#fffcdf';g.fillRect(28,143,200,42);g.fillStyle='#196c48';g.font='900 37px Arial';g.textAlign='center';g.textBaseline='middle';g.fillText('ELEVEN',129,165,196);
  const cell=(key,paint)=>{const [x,y,W,H]=regions[key];g.save();g.translate(x,y);paint(W,H);g.restore()};
  cell('hours',(W,H)=>{
   g.fillStyle='#196849';g.fillRect(0,0,W,H);g.strokeStyle='#fff5d4';g.lineWidth=2;g.strokeRect(5,5,W-10,H-10);
   g.fillStyle='#fff7df';g.font='bold 25px Arial';g.fillText('OPEN 24 HOURS',W/2,H/2,230);
  });
  cell('coffee',(W,H)=>{
   g.fillStyle='#f2dfb5';g.fillRect(0,0,W,H);g.fillStyle='#904a31';g.font='bold 17px Arial';g.fillText('FRESH COFFEE',W/2,15,118);
   g.fillStyle='#fff8e6';g.fillRect(45,31,42,46);g.fillStyle='#196849';g.fillRect(44,40,44,11);g.fillStyle='#362921';g.fillRect(43,27,46,8);
   g.strokeStyle='#fff8e6';g.lineWidth=5;g.beginPath();g.arc(89,53,12,-Math.PI/2,Math.PI/2);g.stroke();
  });
  cell('slurpee',(W,H)=>{
   g.fillStyle='#e9f0df';g.fillRect(0,0,W,H);g.fillStyle='#c7352f';g.font='italic bold 21px Arial';g.fillText('Slurpee',W/2,16);
   g.fillStyle='#2e79a4';g.beginPath();g.moveTo(44,39);g.lineTo(85,39);g.lineTo(78,83);g.lineTo(51,83);g.closePath();g.fill();
   g.fillStyle='#f5f3df';g.fillRect(46,49,36,13);g.fillStyle='#db332e';g.beginPath();g.arc(65,39,22,Math.PI,Math.PI*2);g.fill();g.fillStyle='#ef6d3b';g.fillRect(70,22,5,20);
  });
  cell('shop',(W,H)=>{
   const wash=g.createLinearGradient(0,0,0,H);wash.addColorStop(0,'#263a37');wash.addColorStop(.65,'#4b6155');wash.addColorStop(1,'#6f7462');g.fillStyle=wash;g.fillRect(0,0,W,H);
   // Lit shelves and coolers suggest a stocked shop through the shaded glass.
   g.fillStyle='#f1ddab';g.fillRect(20,15,310,9);
   for(const x of [344,396,448]){
    g.fillStyle='#293d39';g.fillRect(x,28,45,171);g.strokeStyle='#becabd';g.lineWidth=3;g.strokeRect(x,28,45,171);
    g.fillStyle='#bad4c8';g.fillRect(x+5,33,35,4);
    for(let row=0;row<4;row++)for(let j=0;j<4;j++){
     g.fillStyle=['#ddbe64','#aa4934','#88ae7b','#d7d9c2'][(row+j)%4];g.fillRect(x+7+j*8,47+row*33,5,20);
    }
    g.fillStyle='#e7e2cc';g.fillRect(x+37,107,3,24);
   }
   const colors=['#d6a343','#b94836','#498783','#e4d4a9','#6e9b55','#b06051'];
   for(let row=0;row<4;row++){
    const y=66+row*34;
    for(let col=0;col<24;col++){g.fillStyle=colors[(row*3+col)%colors.length];g.fillRect(25+col*12,y-23,9,22);g.fillStyle='#e5ddba';g.fillRect(27+col*12,y-13,5,4)}
    g.fillStyle='#e4d5b3';g.fillRect(18,y,303,4);
   }
   g.fillStyle='#a5764b';g.fillRect(54,196,270,14);g.fillStyle='#716049';g.fillRect(58,210,262,46);
   g.fillStyle='#293934';g.fillRect(241,173,39,23);g.fillStyle='#c6d8b9';g.fillRect(247,178,26,11);
   g.fillStyle='rgba(203,224,214,.12)';
   for(const x of [-55,145,350]){g.beginPath();g.moveTo(x,0);g.lineTo(x+37,0);g.lineTo(x+159,H);g.lineTo(x+112,H);g.closePath();g.fill()}
  });
 });
 map.name='7-Eleven shared logo and storefront atlas';
 const art=material('7-Eleven illustrated signs and windows',0xffffff,{map,roughness:.48,emissiveMap:map,emissive:0xffffff,emissiveIntensity:.16});
 const faces=Object.fromEntries(Object.entries(regions).map(([key,[x,y,W,H]])=>{
  const geo=new T.PlaneGeometry(1,1),uv=geo.attributes.uv;
  for(let i=0;i<uv.count;i++)uv.setXY(i,(x+1+uv.getX(i)*(W-2))/512,1-(y+H-1-uv.getY(i)*(H-2))/512);
  return [key,geo];
 }));
 function face(key,a,b,y,h){
  const p=at(a,y),q=at(b,y),width=p.distanceTo(q),yaw=-Math.atan2(q.z-p.z,q.x-p.x);
  add(faces[key],art,p.add(q).multiplyScalar(.5),new T.Quaternion().setFromAxisAngle(new T.Vector3(0,1,0),yaw),new T.Vector3(width,h,1));
 }
 const rect=([a,b,c,d])=>[[a,b],[c,b],[c,d],[a,d]];
 shape(lot,[],.009,asphalt);
 shape(rect([w-4,n-4,e+4,s+7]),[],.022,curb);
 // The forecourt has two short rows of parking markings and an open center.
 for(const [a,b] of [[-482,-450],[-416,-384]]){
  for(let x=a;x<=b;x+=8)panel([x,440],[x,456],.024,.012,.075,paint);
  panel([a,440],[b,440],.024,.012,.075,paint);
 }
 slab(bounds,roof-.30,roof-.30,white);
 slab([w-1.2,n-1.2,e+1.2,s+1.2],roof,.30,white);
 panel([w,s+.10],[e,s+.10],.34,.68,.12,green);
 for(const x of [w-.10,e+.10])panel([x,n],[x,s],.34,.68,.12,green);
 face('shop',[w+2,s+.22],[entrance[0]-5,s+.22],1.68,2.04);
 face('shop',[entrance[0]+5,s+.22],[e-2,s+.22],1.68,2.04);
 face('shop',[e+.22,s-2],[e+.22,n+5],1.68,2.04);
 face('shop',[w-.22,n+5],[w-.22,s-2],1.68,2.04);
 for(let x=w+2;x<e-1;x+=7){if(Math.abs(x-entrance[0])<5)continue;box([x,s+.28],1.68,.075,2.12,.12,bronze)}
 for(const x of [w-.28,e+.28])for(let z=n+5;z<s-1;z+=8)box([x,z],1.68,.12,2.12,.075,bronze);
 for(const y of [.65,2.71]){
  panel([w+1,s+.30],[e-1,s+.30],y,.09,.13,bronze);
  panel([w-.30,n+4],[w-.30,s-1],y,.09,.13,bronze);
  panel([e+.30,n+4],[e+.30,s-1],y,.09,.13,bronze);
 }
 // A paired glazed door and low sidewalk make the entrance read from Ventura.
 const [doorX]=entrance;
 panel([doorX-4.5,s+.33],[doorX+4.5,s+.33],1.39,2.76,.11,green);
 face('shop',[doorX-4.1,s+.55],[doorX+4.1,s+.55],1.39,2.65);
 for(const x of [doorX-4.2,doorX,doorX+4.2])box([x,s+.62],1.40,.075,2.70,.10,white);
 for(const x of [doorX-.72,doorX+.72])box([x,s+.83],1.25,.058,.39,.09,bronze);
 face('hours',[doorX-3.9,s+.70],[doorX+3.9,s+.70],2.42,.30);
 face('coffee',[w+5,s+.38],[w+9.8,s+.38],1.46,1.12);
 face('slurpee',[e-10,s+.38],[e-5.2,s+.38],1.46,1.12);
 // The three saturated horizontal bands wrap the whole flat-roof storefront.
 const fascia=[w-2,n-2,e+2,s+2];
 for(const [y,h,mat] of [[3.82,.34,orange],[3.46,.27,green],[3.15,.28,red]]){
  const [a,b,c,d]=fascia;
  panel([a,d],[c,d],y,h,.25,mat);panel([a,b],[c,b],y,h,.25,mat);
  panel([a,b],[a,d],y,h,.25,mat);panel([c,b],[c,d],y,h,.25,mat);
 }
 // A square logo mounted over the doors and another facing the hotel driveway.
 box([doorX,s+2.55],3.60,2.0,2.0,.18,green);
 face('logo',[doorX-3.15,s+2.89],[doorX+3.15,s+2.89],3.60,1.95);
 box([e+2.55,397],3.60,.18,1.90,1.90,green);
 face('logo',[e+2.89,400],[e+2.89,394],3.60,1.86);
 // Double-faced roadside sign, angled toward boulevard traffic and the hotel.
 const [px,pz]=pylon,yaw=-Math.PI/6,half=1.85/SCALE,offset=.14/SCALE;
 const p=(x,z)=>[px+Math.cos(yaw)*x+Math.sin(yaw)*z,pz-Math.sin(yaw)*x+Math.cos(yaw)*z];
 box(pylon,2.51,.45,5.02,.45,white);box(pylon,.12,.76,.24,.76,curb);
 box(pylon,6.90,3.80,3.80,.22,green,yaw);
 face('logo',p(-half,offset),p(half,offset),6.90,3.70);
 face('logo',p(half,-offset),p(-half,-offset),6.90,3.70);
 slab(sevenEleven.roofEquipment,5.13,.53,curb);
 if(snowCaps){shape(rect([w-1.2,n-1.2,e+1.2,s+1.2]),[],roof+.014,snowCaps);shape(rect(sevenEleven.roofEquipment),[],5.145,snowCaps)}
 for(const geometry of Object.values(faces))geometry.dispose();
 return {bounds,roof,atlasSize:512};
}
