import * as T from './vendor/three.module.min.js';

// Location and two-story massing follow the Camarillo/Sepulveda environmental
// survey. Arch windows and the freestanding sign interpret the surviving inn.
export const motorInnBounds=[353,-154,444,-132];
export const motorInnWing=[353,-100,376,-87];
const signPost=[454,-143],palms=[[445,-153],[417,-128]];
const fixtures=[signPost,...palms];
export function motorInnFixture(x,z){
 if(x<414||x>456||z< -155||z> -126)return false;
 return fixtures.some(([px,pz])=>(x-px)**2+(z-pz)**2<1.5**2);
}
export function buildMotorInn({canvasMap,material,slab,box,beam,panel,add,at,quad,iron,white,wood,curb,dark,paint}){
 const [w,n,e,s]=motorInnBounds,roof=6.55;
 const jade=material('Motor Inn enameled fascia',0x147c70);
 slab(motorInnBounds,roof,roof,white);
 slab([w-.35,n-.35,e+.35,s+.35],roof+.12,.14,curb);
 function elevation(center,y,width,height,skin,rotation){
  const plane=new T.PlaneGeometry(width,height);
  add(plane,skin,at(center,y),new T.Quaternion().setFromAxisAngle(new T.Vector3(0,1,0),rotation));
  plane.dispose();
 }
 const archArt=canvasMap(128,128,g=>{
  g.fillStyle='#e7e1cf';g.fillRect(0,0,128,128);
  const arch=()=>{g.beginPath();g.moveTo(19,111);g.lineTo(19,61);g.arc(64,61,45,Math.PI,Math.PI*2);g.lineTo(109,111);g.closePath()};
  arch();g.fillStyle='#344958';g.fill();g.strokeStyle='#b5b09c';g.lineWidth=5;g.stroke();
  g.save();arch();g.clip();
  const shade=g.createLinearGradient(0,0,78,128);shade.addColorStop(0,'#8096a0');shade.addColorStop(.7,'#3d4a50');shade.addColorStop(1,'#263436');g.fillStyle=shade;g.fillRect(19,18,90,92);
  g.fillStyle='#75817c';g.beginPath();g.moveTo(19,51);g.lineTo(51,51);g.lineTo(32,108);g.lineTo(19,108);g.fill();
  g.strokeStyle='#d3cdbb';g.lineWidth=2.6;
  for(const x of [43,65,88]){g.beginPath();g.moveTo(x,54);g.lineTo(x,111);g.stroke()}
  for(const y of [60,86]){g.beginPath();g.moveTo(18,y);g.lineTo(110,y);g.stroke()}
  for(const angle of [-2.45,-1.57,-.69]){g.beginPath();g.moveTo(64,60);g.lineTo(64+46*Math.cos(angle),60+46*Math.sin(angle));g.stroke()}
  g.restore();g.fillStyle='#bab4a4';g.fillRect(15,111,98,4);
 });
 const arch=material('Arched motel windows',0xffffff,{map:archArt});
 for(let x=w+5;x<e;x+=10)elevation([x,s+.09],4.85,2.50,2.58,arch,0);
 for(let x=w+5;x<e;x+=10)elevation([x,n-.09],4.85,2.50,2.58,arch,Math.PI);
 for(let z=n+5;z<s;z+=10)elevation([e+.09,z],4.85,2.5,2.58,arch,Math.PI/2);
 for(let x=w+7;x<e;x+=12){
  box([x,s+.09],1.35,1.82,1.40,.08,dark);
  box([x,s+.24],1.35,.06,1.41,.08,white);
  box([x-5.2,s+.08],1.08,.84,2.12,.1,wood);
  box([x-6,s+.33],1.0,.08,.1,.08,paint);
  box([x,n-.09],1.4,1.78,1.41,.08,dark);
 }
 // A gallery over the open court entrance keeps the garage-to-Sepulveda lane clear.
 const [ww,wn,we,ws]=motorInnWing;
 slab(motorInnWing,roof,roof,white);
 slab([ww,s,we,wn],roof,roof-3.16,white);
 slab([ww-.35,s,we+.35,ws+.35],roof+.12,.14,curb);
 for(let z=s+5;z<ws;z+=10)elevation([we+.09,z],4.85,2.5,2.58,arch,Math.PI/2);
 for(let x=ww+5;x<we;x+=10)elevation([x,ws+.09],4.85,2.5,2.58,arch,0);
 for(let z=wn+3;z<ws;z+=7)box([we+.10,z],1.46,.10,1.38,1.27,dark);
 for(let x=385;x<426;x+=10){
  panel([x,-99],[x,-85],.022,.017,.07,paint);
  box([x+5,-86],.09,1.24,.17,.22,curb);
 }
 // Continuous ribbed shed awning over the courtyard and front office.
 const face=pts=>quad(pts,jade);
 face([at([w-1,s+.15],3.4),at([w-1,s+4.1],2.71),at([e+1,s+4.1],2.71),at([e+1,s+.15],3.4)]);
 face([at([e+.15,s+1],3.42),at([e+4.2,s+1],2.7),at([e+4.2,n-1],2.7),at([e+.15,n-1],3.42)]);
 panel([w-1,s+4.1],[e+1,s+4.1],2.66,.14,.12,jade);
 panel([e+4.2,n-1],[e+4.2,s+1],2.66,.14,.12,jade);
 for(let x=w;x<e;x+=3.25)beam([x,s+.15],3.415,[x,s+4.1],2.725,.024,jade,true);
 box([e+.1,-143],1.29,.10,2.50,2.42,dark);
 box([e+.32,-143],1.3,.08,2.58,.08,white);
 const office=canvasMap(128,32,g=>{
  g.fillStyle='#1d665d';g.fillRect(0,0,128,32);g.fillStyle='#fff5d4';g.font='bold 24px Arial';
  g.textAlign='center';g.textBaseline='middle';g.fillText('OFFICE',64,17);
 });
 elevation([e+.4,-143],2.26,1.13,.29,new T.MeshBasicMaterial({map:office}),Math.PI/2);
 const ink=canvasMap(256,256,g=>{
  g.fillStyle='#a9302a';g.fillRect(0,0,256,256);g.fillStyle='#fff7cf';g.fillRect(3,3,250,250);
  g.fillStyle='#ffcf4c';g.fillRect(8,8,240,139);g.fillStyle='#b52623';g.fillRect(8,150,240,60);
  g.font='italic 900 135px Arial';g.textAlign='center';g.textBaseline='middle';
  g.lineWidth=5;g.strokeStyle='#fff4ce';g.strokeText('777',124,88,229);g.fillStyle='#da2b21';g.fillText('777',124,88,229);
  g.fillStyle='#fff5cf';g.font='bold 38px Arial';g.fillText('MOTOR INN',128,183,230);
  g.fillStyle='#393d38';g.fillRect(8,216,240,30);g.fillStyle='#fe9273';g.font='bold 24px Arial';g.fillText('VACANCY',128,232);
 });
 const lit=new T.MeshBasicMaterial({map:ink,toneMapped:false});
 const [px,pz]=signPost;
 // Broad faces point up and down Sepulveda.
 box(signPost,2.1,.22,4.2,.22,iron);
 box(signPost,4.55,3.48,2.92,.30,white);
 for(const side of [-1,1]){
  const p=[px,pz+side*.53];
  elevation(p,4.55,3.47,2.91,lit,side===1?0:Math.PI);
 }
 // The real roadside sign wears a playful gold crown above its red 777.
 // A shallow solid silhouette reads from both directions without another map.
 const crownGold=material('Motor Inn gold cartoon crown',0xf4bc35,{roughness:.42,metalness:.25});
 const crownEdge=material('Motor Inn crown amber edge',0xa77015,{roughness:.58});
 const crownPoints=[[-1.10,.92],[-.70,.42],[-.56,1.10],[-.28,.50],[0,1.24],
  [.28,.50],[.56,1.10],[.70,.42],[1.10,.92],[.84,0],[-.84,0]];
 const crownShape=new T.Shape();
 crownPoints.forEach(([x,y],i)=>i?crownShape.lineTo(x,y):crownShape.moveTo(x,y));crownShape.closePath();
 const crown=new T.ExtrudeGeometry(crownShape,{depth:.14,bevelEnabled:false});
 crown.translate(0,0,-.07);add(crown,crownGold,at(signPost,6.06));crown.dispose();
 box(signPost,6.13,1.79,.20,.18,crownEdge);
 box([px,pz+.34],6.15,1.71,.13,.045,crownGold);
 box([px,pz-.34],6.15,1.71,.13,.045,crownGold);
 const palmGreen=material('Motor Inn palm fronds',0x547b4d,{side:T.DoubleSide});
 for(let i=0;i<palms.length;i++){
  const p=palms[i],h=8.2+i*1.5,tip=[p[0]-.5,p[1]+.5];
  beam(p,0,tip,h,.18,wood);
  for(let j=0;j<9;j++){
   const angle=j*Math.PI*2/9+i,dx=Math.cos(angle),dz=Math.sin(angle);
   const point=(reach,side,y)=>at([tip[0]+reach*dx-side*dz,tip[1]+reach*dz+side*dx],y);
   quad([point(0,0,h),point(3,.87,h+.66),point(7.4,0,h-.95),point(3,-.87,h+.59)],palmGreen);
  }
 }
}
