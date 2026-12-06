import * as T from './vendor/three.module.min.js';
import {houseOfBilliards as site} from './house-of-billiards-plan.mjs';

function signArtwork(g,w,h){
 g.fillStyle='#ddd9cd';g.fillRect(0,0,w,h);g.fillStyle='#f0eee5';g.fillRect(9,9,w-18,h-18);
 g.strokeStyle='#5a5b56';g.lineWidth=15;g.strokeRect(5,5,w-10,h-10);
 // Painted, flared red lettering and the top-hatted cue player follow the supplied sign.
 g.textAlign='center';g.textBaseline='middle';g.fillStyle='#aa4433';
 g.font='bold 154px Georgia, serif';g.fillText('HOUSE',w*.575,h*.226,w*.56);
 g.font='bold 85px Georgia, serif';g.fillText('OF',w*.58,h*.491,w*.23);
 g.font='bold 146px Georgia, serif';g.fillText('BILLIARDS',w*.565,h*.760,w*.83);
 g.save();g.translate(59,39);g.scale(.85,.93);g.fillStyle='#1e211f';
 function silhouette(points){g.beginPath();points.forEach(([x,y],i)=>i?g.lineTo(x,y):g.moveTo(x,y));g.closePath();g.fill()}
 silhouette([[53,29],[98,26],[91,58],[103,58],[103,66],[51,70],[48,61],[60,58]]);
 silhouette([[61,66],[93,65],[89,82],[99,88],[89,98],[65,98],[58,86]]);
 silhouette([[65,96],[92,96],[121,121],[146,148],[136,166],[119,159],[92,136],[98,215],[111,268],[91,271],[87,344],[72,362],[62,348],[66,264],[48,270],[36,346],[21,357],[17,340],[23,261],[19,233],[38,148],[27,167],[12,193],[0,188],[12,155],[30,118]]);
 g.lineWidth=4;g.strokeStyle='#242821';g.beginPath();g.moveTo(-7,250);g.lineTo(191,114);g.stroke();g.restore();
 // Very light streaks and chipped border make this a weathered local sign.
 let seed=1982;const rnd=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296);
 for(let i=0;i<170;i++){const x=rnd()*w;g.fillStyle='rgba(72,60,39,'+(.016+rnd()*.045)+')';g.fillRect(x,10,1+rnd()*2,h-20)}
 for(let i=0;i<85;i++){g.fillStyle=i%2?'#a7a69b':'#373e3d';const x=rnd()*w,y=i%2?rnd()*10:h-12+rnd()*12;g.fillRect(x,y,2+rnd()*14,2+rnd()*5)}
}
function ceilingMap(g,w,h){
 g.fillStyle='#c7c8b9';g.fillRect(0,0,w,h);g.fillStyle='#e5e4d4';g.fillRect(3,3,w-6,h-6);
 for(let i=0;i<320;i++){const x=(i*97)%w,y=(i*67)%h;g.fillStyle='rgba(62,65,49,.12)';g.fillRect(x,y,1.1,1.1)}
}
function carpetMap(g,w,h){
 g.fillStyle='#7e3435';g.fillRect(0,0,w,h);
 for(let i=0;i<4200;i++){const x=(i*73.19)%w,y=(i*41.13)%h;g.fillStyle=i%2?'rgba(221,105,85,.13)':'rgba(40,15,24,.14)';g.fillRect(x,y,1,2)}
}
function brickMap(g,w,h){
 g.fillStyle='#62524a';g.fillRect(0,0,w,h);
 for(let row=0;row<8;row++)for(let col=-1;col<4;col++){
  g.fillStyle=['#7e4032','#9a4c38','#8c4939','#693c31'][(row*5+col+13)%4];g.fillRect((col+(row%2)*.5)*w/4+2,row*h/8+2,w/4-4,h/8-4);
 }
}

export function buildHouseOfBilliards({material,box,panel,beam,cylinder,shape,add,at,canvasMap}){
 const {point,tables,shell:[w,n,e,b],sign}=site,yaw=Math.PI-Math.atan(.06),up=new T.Vector3(0,1,0);
 const mat=(name,color,opts={})=>material('House of Billiards '+name,color,opts);
 const stucco=mat('warm pale stucco',0xcfbea4,{roughness:.92,side:T.DoubleSide});
 const trim=mat('oxblood fascia',0x763d35,{roughness:.68}),brick=mat('brick columns',0xffffff,{map:canvasMap(256,256,brickMap),roughness:.95});
 const roof=mat('dark roof',0x656963,{roughness:.95,side:T.DoubleSide}),dark=mat('charcoal frames',0x292c2a,{roughness:.6});
 const aluminum=mat('weathered aluminum',0x8e9289,{metalness:.5,roughness:.64}),brass=mat('brass details',0xb99c65,{metalness:.53,roughness:.4});
 const wood=mat('mahogany rails',0x59362b,{roughness:.46}),woodTop=mat('polished brown rail tops',0x8e5d38,{roughness:.35});
 const green=mat('green felt',0x16906a,{roughness:.97}),cushion=mat('deep green cushions',0x105e49,{roughness:.87});
 const black=mat('pockets',0x151916),leather=mat('burgundy lounge',0x482b2c,{roughness:.71});
 const tile=canvasMap(128,128,ceilingMap);tile.wrapS=tile.wrapT=T.RepeatWrapping;
 const ceiling=mat('acoustic tile ceiling',0xffffff,{map:tile,roughness:.9,side:T.DoubleSide});
 const carpet=mat('burgundy carpet',0xffffff,{map:canvasMap(192,192,carpetMap),roughness:1});
 const concrete=mat('sidewalk',0xc4bcad,{roughness:.9}),glass=mat('front windows',0x91aaa6,{transparent:true,opacity:.21,depthWrite:false,roughness:.22,side:T.DoubleSide});
 const fluorescent=mat('table lamps',0xfff5cd,{emissive:0xffe6ad,emissiveIntensity:.7,roughness:.4});
 const neon=mat('red neon',0xff694d,{emissive:0xf63c28,emissiveIntensity:.9}),purple=mat('jukebox neon',0xcf75df,{emissive:0x9c30cc,emissiveIntensity:.8});
 const ballColors=[0xf3e8ca,0xe1b92b,0x2e4c87,0xbb3c2c,0x71478e,0xd07b25,0x2f7454,0x7f3434,0x191b1a].map((c,i)=>mat('pool ball '+i,c,{roughness:.25}));
 const panelSign=mat('hand painted pole sign',0xffffff,{map:canvasMap(1024,512,signArtwork),roughness:.72});
 const smallSign=canvasMap(512,96,(g,ww,hh)=>{g.fillStyle='#251c1d';g.fillRect(0,0,ww,hh);g.fillStyle='#f1d8ac';g.font='bold 52px Georgia';g.textAlign='center';g.textBaseline='middle';g.fillText('HOUSE OF BILLIARDS',ww/2,hh/2,ww*.95)});
 const fasciaInk=mat('front name',0xffffff,{map:smallSign,roughness:.6});
 const ruleMap=canvasMap(256,256,(g,ww,hh)=>{g.fillStyle='#b7a789';g.fillRect(0,0,ww,hh);g.fillStyle='#2d3026';g.textAlign='center';g.font='bold 28px Georgia';g.fillText('BILLIARDS',ww/2,48);g.font='18px Arial';['CHALK UP','CALL YOUR SHOT','ENJOY THE GAME'].forEach((v,i)=>g.fillText(v,ww/2,105+i*36))});
 const rules=mat('house rules',0xffffff,{map:ruleMap});
 const block=(u,v,y,ww,h,d,m)=>box(point(u,v),y,ww,h,d,m,yaw);
 const wall=(a,b,y,h,d,m)=>panel(point(...a),point(...b),y,h,d,m);
 const rod=(u,v,y,eu,ev,ey,r,m,rect=false)=>beam(point(u,v),y,point(eu,ev),ey,r,m,rect);
 const floor=(w,n,e,b,y,m)=>shape([[w,n],[e,n],[e,b],[w,b]].map(p=>point(...p)),[],y,m);
 const quat=new T.Quaternion().setFromAxisAngle(up,yaw),ball=new T.IcosahedronGeometry(1,2);
 const ellip=(u,v,y,sx,sy,sz,m)=>add(ball,m,at(point(u,v),y),quat,new T.Vector3(sx,sy,sz));
 function art(a,b,y,h,m){const p=at(point(...a),y),q=at(point(...b),y),d=q.clone().sub(p),g=new T.PlaneGeometry(d.length(),h);add(g,m,p.add(q).multiplyScalar(.5),new T.Quaternion().setFromAxisAngle(up,-Math.atan2(d.z,d.x)));g.dispose()}
 function surface(points,uv,m){const idx=[0,1,2,0,2,3],g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(idx.flatMap(i=>at(point(points[i][0],points[i][1]),points[i][2]).toArray()),3));g.setAttribute('uv',new T.Float32BufferAttribute(idx.flatMap(i=>uv[i]),2));g.computeVertexNormals();add(g,m);g.dispose()}
 floor(-8.4,0,8.4,29.4,-.005,concrete);
 for(const v of [0,2.1,4.25])wall([-8.4,v],[8.4,v],.001,.008,.024,aluminum);
 for(const u of [-6.5,-3.2,0,3.2,6.5])wall([u,0],[u,4.25],.001,.008,.024,aluminum);
 floor(w,n,e,b,.004,carpet);
 // Three solid sides and a genuinely open central doorway lead into the hall.
 for(const u of [w,e])block(u,(n+b)/2,1.66,.24,3.32,b-n,stucco);
 block(0,b,1.66,e-w,3.32,.24,stucco);
 for(const [a,z] of [[w,-site.doorHalf],[site.doorHalf,e]]){
  block((a+z)/2,n,.46,z-a,.92,.23,brick);
  block((a+z)/2,n,1.74,z-a,1.64,.06,glass);
  for(let u=a;u<z+.01;u+=1.46)block(u,n-.016,1.72,.064,1.72,.09,dark);
  block((a+z)/2,n,2.62,z-a,.12,.14,dark);
 }
 for(const u of [-site.doorHalf,site.doorHalf])block(u,n,1.45,.12,2.9,.18,dark);
 block(0,n,2.93,e-w,.64,.24,trim);block(0,n-.01,3.68,e-w+.16,.74,.32,trim);
 art([-4.6,n-.184],[4.6,n-.184],3.66,.55,fasciaInk);
 block(0,n-.14,4.045,e-w+.26,.07,.49,aluminum);
 // The inward ceiling uses a repeated grid of acoustic tiles like the reference.
 surface([[w+.12,n,site.ceiling],[e-.12,n,site.ceiling],[e-.12,b-.12,site.ceiling],[w+.12,b-.12,site.ceiling]],[[0,0],[12,0],[12,40],[0,40]],ceiling);
 floor(w-.05,n,e+.05,b+.05,site.roof,roof);
 for(const u of [w-.03,e+.03])block(u,(n+b)/2,3.45,.16,.36,b-n,aluminum);
 const [hw,hn,he,hs]=site.hvac;block((hw+he)/2,(hn+hs)/2,3.99,he-hw,.72,hs-hn,aluminum);
 for(let v=hn+.14;v<hs;v+=.13)block((hw+he)/2,v,4.36,he-hw-.15,.016,.035,dark);
 // Six playable-scale tables have separate bed, cushions, rails, pockets and balls.
 tables.forEach((t,index)=>{
  const {u,v,width:ww,depth:dd}=t;
  for(const du of [-.56,.56])for(const dv of [-1.02,1.02]){
   block(u+du,v+dv,.34,.18,.60,.20,wood);cylinder(point(u+du,v+dv),.054,.13,.055,brass,true);
  }
  block(u,v,.64,ww-.06,.36,dd-.07,wood);
  block(u,v,.817,ww-.23,.075,dd-.23,green);
  for(const du of [-1,1]){
   block(u+du*(ww/2-.068),v,.864,.137,.105,dd,woodTop);
   block(u+du*(ww/2-.17),v,.859,.095,.074,dd-.27,cushion);
  }
  for(const dv of [-1,1]){
   block(u,v+dv*(dd/2-.068),.864,ww,.105,.137,woodTop);
   block(u,v+dv*(dd/2-.17),.859,ww-.29,.074,.095,cushion);
  }
  for(const du of [-1,1])for(const dv of [-1,0,1]){
   const pu=u+du*(ww/2-.15),pv=v+dv*(dd/2-.15);
   cylinder(point(pu,pv),.869,dv===0?.076:.086,.026,black,true);
   ellip(pu,pv,.805,.081,.112,.081,black);
  }
  for(const du of [-1,1])for(const dv of [-.90,-.46,0,.46,.90])ellip(u+du*(ww/2-.061),v+dv,.924,.019,.006,.019,brass);
  for(let j=0;j<5;j++){
   const bu=u+Math.sin(j*2.3+index)*.38,bv=v+Math.cos(j*1.8+index)*.78;
   ellip(bu,bv,.881,.029,.029,.029,ballColors[(index*3+j)%9]);
  }
  // Long, low hanging lamps are suspended by dark rods above each table.
  for(const dv of [-.66,.66])rod(u,v+dv,site.ceiling,u,v+dv,2.55,.011,dark);
  block(u,v,2.52,.75,.16,2.06,wood);block(u,v,2.43,.65,.025,1.94,fluorescent);
  for(const du of [-.375,.375])block(u+du,v,2.49,.045,.22,2.09,brass);
 });
 // Long side bar, brick supports and a dim neon jukebox establish the photographed room.
 const [bw,bn,be,bs]=site.bar;block((bw+be)/2,(bn+bs)/2,.53,be-bw,1.06,bs-bn,wood);
 block((bw+be)/2+.035,(bn+bs)/2,1.10,be-bw+.16,.12,bs-bn+.16,woodTop);
 for(const [u,v] of site.stools){
  cylinder(point(u,v),.41,.04,.72,dark);cylinder(point(u,v),.79,.26,.13,leather,true);
 }
 for(const [u,v] of site.columns){block(u,v,1.60,.44,3.20,.44,brick);block(u,v,3.17,.72,.16,.72,wood)}
 for(const h of [1.40,2.05,2.62])block(-7.015,16,h,.17,.07,9.4,woodTop);
 for(let j=0;j<32;j++){
  const v=11.8+j*.265;block(-6.96,v,1.57+(j%3===0?.68:0),.08,.26,.10,j%2?green:woodTop);
 }
 // Brick wainscot, a cue rack and a back lounge are visible along clear walking aisles.
 for(const u of [w+.14,e-.14])block(u,(n+b)/2,.48,.04,.92,b-n,wood);
 for(const v of [9.5,10.5,11.5,12.5])rod(e-.19,v,.25,e-.26,v+.06,1.85,.015,woodTop);
 for(const y of [.36,1.55])block(e-.21,11,y,.12,.08,4,wood);
 art([e-.132,18.2],[e-.132,17.2],1.72,1,rules);
 const [lw,ln,le,ls]=site.bench;block((lw+le)/2,(ln+ls)/2,.39,le-lw,.29,ls-ln,leather);
 block((lw+le)/2,ls-.075,.70,le-lw,.72,.16,leather);
 const [tw,tn,te,ts]=site.loungeTable;block((tw+te)/2,(tn+ts)/2,.63,te-tw,.08,ts-tn,woodTop);
 for(const u of [tw+.1,te-.1])for(const v of [tn+.1,ts-.1])block(u,v,.30,.045,.6,.045,dark);
 block(-5.98,25.45,.87,.88,1.74,.55,wood);block(-5.98,25.14,1.04,.66,1.18,.05,dark);
 for(const u of [-6.30,-5.66])rod(u,25.09,.28,u,25.09,1.56,.034,purple);
 block(-5.98,25.09,1.56,.64,.06,.045,purple);block(-5.98,25.07,.89,.52,.36,.045,aluminum);
 // A small neon window glow is geometry, so it stays legible without texture loading.
 const openMap=canvasMap(256,128,(g,ww,hh)=>{g.clearRect(0,0,ww,hh);g.fillStyle='#ffb088';g.strokeStyle='#b42b2b';g.lineWidth=8;g.textAlign='center';g.textBaseline='middle';g.font='bold 76px Arial';g.strokeText('OPEN',ww/2,hh/2,ww*.9);g.fillText('OPEN',ww/2,hh/2,ww*.9)});
 const openInk=mat('OPEN window sign',0xffffff,{map:openMap,transparent:true,alphaTest:.15,emissive:0x8b3025,emissiveIntensity:.3});
 art([3.9,n-.06],[5.1,n-.06],1.94,.60,openInk);
 // Weathered double-sided sign, supported clear of the central entrance route.
 block(...sign.post,sign.bottom/2,.24,sign.bottom,.24,dark);
 rod(sign.post[0],sign.v,sign.bottom-.1,-2.8,sign.v,sign.bottom-.1,.11,dark,true);
 block(sign.u,sign.v,(sign.bottom+sign.top)/2,sign.width,sign.height,sign.depth,aluminum);
 art([-sign.width/2+.06,sign.v-sign.depth/2-.008],[sign.width/2-.06,sign.v-sign.depth/2-.008],(sign.bottom+sign.top)/2,sign.height-.09,panelSign);
 art([sign.width/2-.06,sign.v+sign.depth/2+.008],[-sign.width/2+.06,sign.v+sign.depth/2+.008],(sign.bottom+sign.top)/2,sign.height-.09,panelSign);
 ball.dispose();
 return site;
}
