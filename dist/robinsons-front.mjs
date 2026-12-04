import * as T from './vendor/three.module.min.js';
import {gridMetres,robinsonsIslands,robinsonsCaseSize,robinsonsWallBays} from './district-plan.mjs';

export function buildRobinsonsFront({material,box,beam,cylinder,add,at,canvasMap,wood,trim,metal,iron,black,glow,cream,white,buff}){
 const brass=material('counter brass',0xad8953,{metalness:.52,roughness:.31});
 const velvet=material('oxblood velour',0x592d39), rose=material('rose enamel',0xb63831,{roughness:.39});
 const petrol=material('petrol enamel',0x336665,{roughness:.37});
 const champagne=material('amber flacons',0xc9954d,{roughness:.2,metalness:.15});
 const blush=material('rose glass',0xba7e88,{roughness:.2,metalness:.16});
 const vitrine=material('vitrine glass',0xabcfca,{transparent:true,opacity:.12,depthWrite:false,side:T.DoubleSide,roughness:.16});
 const shift=(p,x,z)=>[p[0]+x/gridMetres,p[1]+z/gridMetres];
 const one=new T.Vector3(1,1,1), unitBox=new T.BoxGeometry(), identity=new T.Quaternion();
 const soft=new T.SphereGeometry(1,12,8);
 // One print sheet supplies all the department signs and miniature dial faces.
 const sections=['Watches','Perfume','Fine Jewelry','Men’s Cologne'];
 const print=canvasMap(1024,1024,(g,w,h)=>{
  const stripe=h/8;
  function placard(row,title,sub,paper,ink){
   const y=row*stripe;
   g.fillStyle=paper;g.fillRect(0,y,w,stripe);g.strokeStyle=ink;
   g.lineWidth=1.6;g.strokeRect(8,y+6,w-16,stripe-12);
   g.textAlign='center';g.textBaseline='middle';g.fillStyle=ink;
   g.font='19px Georgia, serif';g.fillText(sub,w/2,y+27);
   g.font='italic 74px Georgia, serif';g.fillText(title,w/2,y+81);
   g.fillRect(65,y+29,255,1.4);g.fillRect(w-320,y+29,255,1.4);
  }
  sections.forEach((title,i)=>placard(i,title,' R O B I N S O N ’ S ',i%2?'#f1debe':'#482e35',i%2?'#523b35':'#edd6a5'));
  placard(4,'Robinson’s',' V E N T U R A   E N T R A N C E ','#333538','#ebdbb6');
  g.fillStyle='#f4e2b7';g.fillRect(0,stripe*5,w,3*stripe);
  for(let i=0;i<4;i++){
   const x=(i+.5)*256,y=stripe*6.5;
   g.beginPath();g.arc(x,y,108,0,Math.PI*2);g.fillStyle=i%2?'#272e31':'#f2e8cd';g.fill();
   const ink=i%2?'#e5dcb7':'#292e32';g.strokeStyle=ink;g.fillStyle=ink;
   for(let j=0;j<12;j++){g.save();g.translate(x,y);g.rotate(j*Math.PI/6);g.fillRect(-2,-96,4,j%3?9:16);g.restore()}
   g.lineCap='round';g.lineWidth=7;g.beginPath();g.moveTo(x-33,y-26);g.lineTo(x,y);g.lineTo(x+48,y-44);g.stroke();
   g.font='12px Georgia';g.textAlign='center';g.fillText('QUARTZ',x,y+37);
  }
 });
 const ink=material('Robinson’s print',0xffffff,{map:print,roughness:.83});
 const uvPlane=(w,h,u0,v0,u1,v1)=>{
  const geo=new T.PlaneGeometry(w,h),uv=geo.attributes.uv;
  for(let i=0;i<uv.count;i++)uv.setXY(i,u0+(u1-u0)*uv.getX(i),v0+(v1-v0)*uv.getY(i));
  return geo;
 };
 const entryPlate=uvPlane(1.58,.32,.003,1-5/8+.001,.997,1-4/8-.001);
 box([179.3,501.66],1.98,1.63,.365,.033,brass);add(entryPlate,ink,at([179.3,501.719],1.98));entryPlate.dispose();
 const deptIndex={watches:0,perfume:1,jewelry:2,cologne:3};
 const departmentPrint=sections.map((_,i)=>uvPlane(3.82,.48,.002,1-(i+1)/8+.001,.998,1-i/8-.001));
 const dialPrint=[0,1,2,3].map(i=>uvPlane(.092,.092,(i*256+20)/1024,(1024-940)/1024,(i*256+236)/1024,(1024-724)/1024));
 const dialTilt=new T.Quaternion().setFromAxisAngle(new T.Vector3(1,0,0),-.96);
 function component(p,y,geometry,mat,w,h,d,q=identity){add(geometry,mat,at(p,y),q,new T.Vector3(w,h,d))}
 function necklace(p,y,wide){
  component(p,y+.082,soft,velvet,wide*.93,.121,.070);
  component(p,y+.160,soft,velvet,wide*.60,.076,.052);
  const points=[[-.68,.176],[-.55,.12],[-.29,.072],[0,.054],[.29,.072],[.55,.12],[.68,.176]];
  for(let i=1;i<points.length;i++){
   const [px,py]=points[i-1],[xx,yy]=points[i];
   beam(shift(p,px*wide,.062),y+py,shift(p,xx*wide,.062),y+yy,.0055,brass);
  }
  component(shift(p,0,.068),y+.047,soft,champagne,.017,.024,.010);
 }
 function watch(p,i){
  box(p,.872,.22,.055,.28,velvet);
  const q=new T.Quaternion().setFromAxisAngle(new T.Vector3(1,0,0),.34);
  component(shift(p,0,-.006),.931,unitBox,i%2?brass:iron,.051,.045,.182,q);
  const center=at(p,.955);
  add(unitBox,i%2?trim:brass,center,dialTilt,new T.Vector3(.105,.104,.019));
  center.add(new T.Vector3(0,0,.012).applyQuaternion(dialTilt));add(dialPrint[i%4],ink,center,dialTilt,one);
 }
 function bottle(p,base,i,large){
  const size=large?1.36:1,typ=i%5,height=(.145+.021*(i%3))*size;
  const pigment=[champagne,blush,petrol,champagne,iron][typ];
  if(typ===1||typ===3){
   component(p,base+height*.49,soft,pigment,.075*size,height*.51,.041*size);
  }else{
   box(p,base+height/2,.105*size,height,.078*size,pigment);
   box(shift(p,0,.040*size),base+height*.53,.073*size,.059*size,.003,cream);
  }
  cylinder(p,base+height+.012,.029*size,.022,brass);
  if(typ%2)component(p,base+height+.042,soft,cream,.035*size,.031*size,.029*size);
  else box(p,base+height+.041,.059*size,.044,.053*size,typ===0?brass:iron);
 }
 const [width,depth]=robinsonsCaseSize;
 function salesIsland({p,dept}){
  const B=(x,y,z,w,h,d,mat)=>box(shift(p,x,z),y,w,h,d,mat);
  const shelf=(y,z,d,mat)=>B(0,y,z,width-.13,.037,d,mat);
  const scent=dept==='perfume'||dept==='cologne',index=deptIndex[dept];
  B(0,.011,0,width+1.44,.009,depth+1.3,brass);
  B(0,.018,0,width+1.39,.007,depth+1.25,velvet);
  B(0,.055,0,width-.14,.103,depth-.13,iron);
  B(0,.358,0,width,.52,depth,wood);
  // Inset ivory panels with a walnut stile between each.
  for(let n=-1;n<=1;n++)B(n*1.29,.37,.526,1.19,.365,.023,cream);
  B(0,.665,0,width,.09,depth,buff);
  const counterTop=scent?.92:1.08;
  shelf(.797,0,depth-.08,scent?cream:velvet);
  for(const x of [-1.945,0,1.945]){
   B(x,(counterTop+.675)/2,.49,.025,counterTop-.675,.025,brass);
   if(x)B(x,(counterTop+.675)/2,-.49,.025,counterTop-.675,.025,brass);
  }
  for(const y of [.703,counterTop]){B(0,y,.51,width,.025,.025,brass);B(0,y,-.51,width,.025,.025,brass)}
  if(scent)B(0,counterTop,0,width,.055,depth,cream);
  else{
   B(0,counterTop,0,width,.018,depth,vitrine);
   B(0,(counterTop+.70)/2,.501,width,counterTop-.70,.012,vitrine);
  }
  for(const x of [-1.88,1.88]){
   B(x,1.50,-.47,.055,1.49,.065,brass);B(x,2.20,-.44,.13,.10,.16,buff);
  }
  B(0,2.34,-.42,width,.55,.13,wood);B(0,2.61,-.42,width+.05,.035,.16,brass);
  const label=departmentPrint[index],face=shift(p,0,-.348);
  add(label,ink,at(face,2.34),identity,one);
  add(label,ink,at(shift(p,0,-.492),2.34),new T.Quaternion().setFromAxisAngle(new T.Vector3(0,1,0),Math.PI),one);
  B(0,2.052,-.41,width-.28,.022,.06,glow);
  if(dept==='watches'){
   for(let i=0;i<10;i++)watch(shift(p,(i%5-2)*.63,(i<5?.19:-.17)),i);
  }else if(dept==='jewelry'){
   for(let i=0;i<6;i++)necklace(shift(p,(i-2.5)*.55,0),.82,.18);
  }else{
   // A mirrored riser, tester row and fan of paper blotters.
   B(0,1.015,-.255,width-.34,.14,.33,wood);B(0,1.092,-.255,width-.28,.016,.34,trim);
   for(let i=0;i<7;i++){
    bottle(shift(p,(i-3)*.47,-.245),1.102,i+index,true);
    if(i<5)bottle(shift(p,(i-2.9)*.46,.115),.948,i+index+1,false);
   }
   B(1.4,.961,.16,.51,.018,.26,brass);
   for(let i=0;i<5;i++)box(shift(p,1.39+(i-2)*.034,.16),.974+i*.001,.024,.003,.193,white,(i-2)*.16);
  }
  // Opal pendants identify the departments from the boulevard vestibule.
  for(const x of [-1.29,1.29]){
   const fp=shift(p,x,.18);cylinder(fp,4.366,.12,.068,brass);
   cylinder(fp,3.91,.015,.84,brass);cylinder(fp,3.47,.074,.06,brass);
   component(fp,3.305,soft,glow,.161,.157,.161);cylinder(fp,3.285,.162,.018,brass);
  }
  B(0,4.365,0,3.52,.056,.30,brass);B(0,4.328,0,3.39,.014,.20,glow);
 }
 for(const island of robinsonsIslands)salesIsland(island);
 // Shallow built-ins line the perimeter and leave the main door sightlines open.
 function wallDisplay(p,yaw,type){
  const along=(x,z)=>shift(p,x*Math.cos(yaw)+z*Math.sin(yaw),-x*Math.sin(yaw)+z*Math.cos(yaw));
  const B=(x,y,z,w,h,d,m)=>box(along(x,z),y,w,h,d,m,yaw),length=7.1;
  B(0,1.77,.025,length,3.22,.07,wood);B(0,1.78,.073,length-.14,3.05,.055,buff);
  B(0,1.68,.108,length-.31,2.45,.045,type%2?petrol:velvet);
  for(const x of [-3.41,-1.15,1.15,3.41])B(x,1.69,.160,.05,2.52,.075,brass);
  for(const y of [.60,1.38,2.16])B(0,y,.17,length-.32,.060,.24,cream);
  for(let row=0;row<2;row++)for(let k=0;k<13;k++){
   const ix=(type+row+k)%4,x=(k-6)*.495;
   const mat=[champagne,cream,blush,brass][ix];
   const h=.24+ix*.065;
   B(x,.63+row*.78+h/2,.16,.19+ix*.034,h,.095,mat);
   B(x,.63+row*.78+h/2,.213,.12,.09,.008,type%2?petrol:velvet);
  }
  B(0,3.38,.15,length+.12,.095,.22,brass);
 }
 for(const {p,yaw,type} of robinsonsWallBays)wallDisplay(p,yaw,type);

 // Road bikes share a pair of bolted galvanized Sheffield stands outside the entrance.
 const hoop=new T.TorusGeometry(.316,.025,5,36),rim=new T.TorusGeometry(.289,.012,5,36);
 const chainring=new T.TorusGeometry(.083,.009,5,20),rimStripe=new T.TorusGeometry(.305,.0065,4,36);
 function bike(center,yaw,frame,dropBars){
  const cq=Math.cos(yaw),sq=Math.sin(yaw),q=new T.Quaternion().setFromAxisAngle(new T.Vector3(0,1,0),yaw);
  const local=(x,z=0)=>shift(center,x*cq+z*sq,-x*sq+z*cq);
  const tube=(a,b,r,m)=>beam(local(a[0],a[2]),a[1],local(b[0],b[2]),b[1],r,m);
  const part=(x,y,z,w,h,d,m)=>box(local(x,z),y,w,h,d,m,yaw);
  for(const x of [-.52,.52]){
   const centerWheel=at(local(x),.344);
   add(hoop,black,centerWheel,q);add(rim,metal,centerWheel,q);
   add(rimStripe,buff,at(local(x,.016),.344),q);
   tube([x,.344,-.071],[x,.344,.071],.020,metal);
   for(let i=0;i<16;i++){
    const a=i*Math.PI/8,ang=a+(i%2?.41:-.41);
    tube([x+Math.cos(ang)*.025,.344+Math.sin(ang)*.025,i%2?.035:-.035],[x+Math.cos(a)*.281,.344+Math.sin(a)*.281,0],.0045,metal);
   }
  }
  const seat=[-.22,.759,0],bb=[-.05,.313,0],head=[.318,.783,0],fork=[.368,.641,0];
  tube(bb,seat,.023,frame);tube(seat,head,.019,frame);tube(fork,bb,.026,frame);tube(head,fork,.023,frame);
  for(const side of [-.049,.049]){
   const rear=[-.52,.344,side];
   tube(rear,seat,.012,frame);tube(rear,bb,.015,frame);tube(fork,[.52,.344,side],.015,frame);
  }
  tube(seat,[-.253,.871,0],.016,metal);component(local(-.242),.888,soft,black,.103,.031,.064,q);
  tube(head,[.286,.882,0],.016,metal);tube([.286,.882,0],[.399,.882,0],.015,metal);
  tube([.399,.882,-.217],[.399,.882,.217],.013,metal);
  for(const s of [-1,1]){
   if(dropBars){tube([.399,.882,s*.217],[.462,.844,s*.217],.013,black);tube([.462,.844,s*.217],[.459,.782,s*.217],.013,black);tube([.459,.782,s*.217],[.387,.774,s*.217],.014,black)}
   else tube([.399,.882,s*.12],[.369,.887,s*.217],.018,black);
   tube([-.05,.313,s*.058],[-.05+s*.091,.313-s*.064,s*.094],.012,metal);
   part(-.05+s*.091,.313-s*.064,s*.115,.055,.022,.069,iron);
  }
  add(chainring,brass,at(local(-.05,.055),.313),q);
  tube([-.52,.36,.052],[-.05,.392,.056],.0065,iron);tube([-.52,.33,.052],[-.05,.235,.056],.0065,iron);
  tube([-.251,.851,0],[-.32,.831,0],.012,metal);part(-.322,.831,0,.022,.041,.047,rose);
  // A short head badge and the pump clipped beneath the top tube.
  part(.341,.717,.018,.026,.041,.012,cream);
  tube([-.145,.732,.030],[.143,.742,.030],.012,metal);
 }
 function rack(cx,z){
  const pos=x=>shift([cx,z],x,0);
  for(const x of [-.41,.41]){
   box(pos(x),.018,.155,.025,.135,iron);
   beam(pos(x),.022,pos(x),.653,.025,metal);
  }
  beam(pos(-.41),.653,pos(-.36),.711,.025,metal);beam(pos(-.36),.711,pos(.36),.711,.025,metal);
  beam(pos(.36),.711,pos(.41),.653,.025,metal);
 }
 rack(176.1,506.25);rack(180.1,508.21);
 bike([175.3,505.75],.07,petrol,false);
 bike([179.7,508.68],-.10,rose,true);
 const lockAnchor=[179,508.48];
 const lockPoint=(x,z)=>shift(lockAnchor,x,z);
 for(const x of [-.087,.087])beam(lockPoint(x,-.09),.70,lockPoint(x,.10),.763,.009,iron);
 beam(lockPoint(-.087,.1),.763,lockPoint(.087,.1),.763,.009,iron);
 box(lockPoint(0,-.09),.70,.205,.025,.026,black);
 for(const geo of [hoop,rim,chainring,rimStripe,soft,unitBox,...departmentPrint,...dialPrint])geo.dispose();
}
