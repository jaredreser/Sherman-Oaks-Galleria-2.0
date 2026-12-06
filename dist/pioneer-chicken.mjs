import * as T from './vendor/three.module.min.js';
import {SCALE} from './plan.mjs';
import {pioneerChicken} from './pioneer-chicken-plan.mjs';

// A compact, static roadside restaurant. The one 512px mascot texture is used
// on both sides of the pole sign. All wall/roof details join the exterior's
// existing geometry batches, with no room simulation or additional lights.
export function buildPioneerChicken({canvasMap,material,slab,box,panel,beam,shape,add,at,quad,white,curb,dark,bronze,asphalt,paint,snowCaps}){
 const {bounds,roof,lot,pylon}=pioneerChicken,[w,n,e,s]=bounds;
 const red=material('Pioneer Chicken red enamel',0xb62b2d,{roughness:.5,metalness:.1,side:T.DoubleSide});
 const burgundy=material('Pioneer Chicken burgundy trim',0x59262a,{roughness:.68,side:T.DoubleSide});
 const ivory=material('Pioneer Chicken ivory panels',0xf3e9cf,{roughness:.68,side:T.DoubleSide});
 const rect=([a,b,c,d])=>[[a,b],[c,b],[c,d],[a,d]];
 const face=(a,b,y,h,mat)=>{
  const va=at(a,y),vb=at(b,y),geo=new T.PlaneGeometry(va.distanceTo(vb),h);
  const rot=new T.Quaternion().setFromAxisAngle(new T.Vector3(0,1,0),-Math.atan2(vb.z-va.z,vb.x-va.x));
  add(geo,mat,va.add(vb).multiplyScalar(.5),rot);geo.dispose();
 };

 // Flush paving meets the boulevard. The front and rear parking courts stay
 // clear, with a pedestrian strip beside each side wall.
 shape(lot,[],.009,asphalt);
 shape(rect([w-3,n-10,e+3,n]),[],.023,curb);
 shape(rect([w-3,n,w,s+3]),[],.023,curb);
 shape(rect([e,n,e+3,s+3]),[],.023,curb);
 // Small parking bays leave the central approach and both side drives clear.
 for(const offset of [3,12,21,43,52,61]){
  panel([w+offset,n-32],[w+offset,n-18],.024,.012,.075,paint);
 }
 for(const [a,b] of [[3,21],[43,61]])panel([w+a,n-18],[w+b,n-18],.024,.012,.075,paint);
 for(const offset of [8,19,30,41,52,63,74])panel([w+offset,s+7],[w+offset,s+21],.024,.012,.075,paint);

 slab(bounds,roof,roof,ivory);
 panel([w,n-.10],[e,n-.10],.38,.76,.08,burgundy);
 panel([w-.10,n],[w-.10,s],.38,.76,.08,burgundy);
 panel([e+.10,n],[e+.10,s],.38,.76,.08,burgundy);
 // Wide shaded windows and a glazed entrance, with a shallow illustrated
 // counter behind them. These are texture planes rather than extra interiors.
 const windowMap=canvasMap(512,192,(g,W,H)=>{
  const wash=g.createLinearGradient(0,0,0,H);
  wash.addColorStop(0,'#202b27');wash.addColorStop(.42,'#394039');wash.addColorStop(1,'#615746');
  g.fillStyle=wash;g.fillRect(0,0,W,H);
  g.fillStyle='#b5a486';g.fillRect(0,116,W,10);
  g.fillStyle='#542d29';g.fillRect(0,126,W,66);
  for(let x=0;x<W;x+=22){g.fillStyle='#6f3c31';g.fillRect(x,131,2,58)}
  for(const [x,label] of [[25,'CHICKEN'],[139,'FAMILY BOX'],[253,'SIDES'],[367,'PASTRAMI']]){
   g.fillStyle='#e8dfbe';g.fillRect(x,24,102,57);
   g.fillStyle='#a4342b';g.fillRect(x,24,102,12);
   g.fillStyle='#efe7cf';g.font='bold 9px Arial';g.textAlign='center';g.fillText(label,x+51,33);
   g.fillStyle='#857158';for(let i=0;i<4;i++){g.fillRect(x+9,44+i*7,57-i*5,2);g.fillRect(x+82,44+i*7,10,2)}
  }
  for(const x of [48,166,355]){
   g.fillStyle='#d2ba84';g.fillRect(x,100,20,16);
   g.fillStyle='#a8352a';g.fillRect(x,101,20,4);
  }
  g.fillStyle='rgba(178,201,190,.10)';
  for(const x of [-30,145,335]){g.beginPath();g.moveTo(x,0);g.lineTo(x+46,0);g.lineTo(x+125,H);g.lineTo(x+79,H);g.fill()}
 });
 const windows=material('Pioneer Chicken shaded shop windows',0xffffff,{map:windowMap,roughness:.35,emissive:0x65533b,emissiveIntensity:.13});
 face([e-3,n-.20],[w+3,n-.20],1.88,2.48,windows);
 face([w-.20,n+4],[w-.20,s-9],1.88,2.48,windows);
 face([e+.20,s-9],[e+.20,n+4],1.88,2.48,windows);
 for(let x=w+3;x<e-2;x+=9){
  box([x,n-.28],1.88,.095,2.64,.12,bronze);
 }
 for(const x of [w-.28,e+.28])for(let z=n+4;z<s-6;z+=9)box([x,z],1.88,.12,2.64,.095,bronze);
 for(const y of [.66,3.16]){
  panel([w+2,n-.25],[e-2,n-.25],y,.09,.15,bronze);
  panel([w-.25,n+2],[w-.25,s-7],y,.09,.15,bronze);
  panel([e+.25,n+2],[e+.25,s-7],y,.09,.15,bronze);
 }
 // The door is visibly framed in the north wall, aligned with the open walk.
 const doorX=pioneerChicken.doorX;
 panel([doorX-4.3,n-.31],[doorX+4.3,n-.31],1.43,2.82,.09,burgundy);
 face([doorX+3.9,n-.49],[doorX-3.9,n-.49],1.47,2.64,windows);
 for(const x of [doorX-4,doorX,doorX+4])box([x,n-.55],1.46,.075,2.72,.08,white);
 for(const x of [doorX-.65,doorX+.65])box([x,n-.71],1.25,.065,.42,.10,bronze);

 // Broad boxed fascia, red vertical stripes, thin dark panel seams, and the
 // low red mansard cap reproduce the reference's horizontal silhouette.
 const outer=[w-3,n-4,e+3,s+3],inner=[w+2,n+3,e-2,s-2];
 slab(outer,4.36,1.14,ivory);
 for(let x=w-2.2;x<e+2;x+=7){
  box([x,n-4.05],3.79,.30,1.13,.045,red);
  box([x+1.18,n-4.05],3.79,.045,1.13,.045,burgundy);
 }
 for(const x of [w-3.05,e+3.05])for(let z=n-2;z<s+2;z+=7){
  box([x,z],3.79,.045,1.13,.30,red);
  box([x,z+1.18],3.79,.045,1.13,.045,burgundy);
 }
 const ring=rect(outer),top=rect(inner);
 for(let i=0;i<4;i++){
  const j=(i+1)%4;
  quad([at(ring[j],4.38),at(ring[i],4.38),at(top[i],5.05),at(top[j],5.05)],red);
  panel(ring[i],ring[j],3.20,.11,.18,burgundy);
 }
 shape(top,[],5.05,burgundy);
 // White angled pickets beneath the canopy evoke the distinctive photo.
 for(const [a,b] of [[w+1,doorX-5],[doorX+5,e-1]])for(let x=a;x<b;x+=4.2){
  beam([x,n-4.1],.06,[x+.5,n-3.45],.90,.09,ivory,true);
 }
 for(const [a,b] of [[w+1,doorX-5],[doorX+5,e-1]])panel([a,n-3.45],[b,n-3.45],.93,.10,.13,burgundy);

 // The red rooftop half arch is a short barrel canopy, not a tall gable.
 const archX=pioneerChicken.archX,archZ=n+6,archR=3.25,archThick=.47,archBase=4.64,archDepth=1.7;
 const archPoint=(a,r,z)=>at([archX+r*Math.cos(a)/SCALE,z],archBase+r*Math.sin(a));
 for(let i=0;i<16;i++){
  const a=i*Math.PI/16,b=(i+1)*Math.PI/16;
  const z0=archZ,z1=archZ+archDepth/SCALE;
  quad([archPoint(a,archR,z0),archPoint(b,archR,z0),archPoint(b,archR,z1),archPoint(a,archR,z1)],red);
  for(const z of [z0,z1])quad([archPoint(a,archR-archThick,z),archPoint(b,archR-archThick,z),archPoint(b,archR,z),archPoint(a,archR,z)],red);
 }
 // A single small canvas supplies the repeating oval storefront medallions.
 const badge=canvasMap(512,144,(g,W,H)=>{
  g.fillStyle='#542027';g.beginPath();g.ellipse(W/2,H/2,W/2-5,H/2-5,0,0,Math.PI*2);g.fill();
  g.strokeStyle='#f2dfbc';g.lineWidth=4;g.stroke();
  g.fillStyle='#fff0cd';g.textAlign='center';g.font='italic bold 73px Georgia';g.fillText('Pioneer',W/2,84,W*.86);
  g.font='bold 22px Arial';g.fillText('CHICKEN',W/2,118);
 });
 const badgeMat=material('Pioneer Chicken oval facade emblem',0xffffff,{map:badge,alphaTest:.18,side:T.DoubleSide,emissive:0x9a6c46,emissiveIntensity:.15});
 face([w+36,n-4.28],[w+9,n-4.28],3.90,1.54,badgeMat);
 face([e+3.28,n+38],[e+3.28,n+12],3.90,1.54,badgeMat);

 // The pole and mounting crossbars sit entirely within the forecourt's east
 // margin. Front and rear artwork are separate upright, readable faces.
 const [px,pz]=pylon;
 box(pylon,3.73,.46,7.46,.46,ivory);
 box(pylon,.19,.84,.38,.84,curb);
 for(const y of [7.48,9.32])box(pylon,y,4.65,.12,.16,burgundy,Math.PI/4);
 const map=new T.TextureLoader().load(new URL('./artwork/pioneer-chicken-sign.webp',import.meta.url).href);
 map.colorSpace=T.SRGBColorSpace;map.anisotropy=4;map.name='Pioneer Chicken roadside artwork';
 const mascot=material('Pioneer Chicken roadside sign',0xffffff,{map,alphaTest:.28,side:T.FrontSide,roughness:.7,emissiveMap:map,emissive:0xffffff,emissiveIntensity:.38});
 const signWidth=6.9,half=signWidth/(2*SCALE),offset=.12/SCALE,diagonal=Math.SQRT1_2;
 const signPoint=(u,v)=>[px+(u+v)*diagonal,pz+(-u+v)*diagonal];
 // The diagonal heading presents a readable face both across the boulevard
 // and to approaching traffic, rather than showing drivers only its edge.
 face(signPoint(half,-offset),signPoint(-half,-offset),10.12,signWidth,mascot);
 face(signPoint(-half,offset),signPoint(half,offset),10.12,signWidth,mascot);
 // Static period bunting stretches above the roof without animated cloth.
 for(const side of [-1,1]){
  const ax=side<0?w-2:e+2,az=n+7;
  beam([ax,az],4.38,[ax,az],7.72,.05,bronze,true);
  beam([ax,az],7.72,[px,pz],7.65,.018,bronze);
  const count=14;
  for(let i=1;i<count;i++){
   const t=i/count,x=ax+(px-ax)*t,z=az+(pz-az)*t,y=7.72+(7.65-7.72)*t;
   const dx=(px-ax)/count*.74,dz=(pz-az)/count*.74;
   quad([at([x,z],y),at([x+dx,z+dz],y),at([x+dx*.5,z+dz*.5],y-.46)],i%3===0?red:i%3===1?ivory:burgundy);
  }
 }
 // Roof equipment stays low; Christmas uses the existing snow-cap material.
 slab(pioneerChicken.roofEquipment,5.70,.65,white);
 if(snowCaps){
  shape(top,[],5.065,snowCaps);
  shape(rect(pioneerChicken.roofEquipment),[],5.715,snowCaps);
 }
}
