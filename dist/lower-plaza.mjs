import * as T from './vendor/three.module.min.js';
import {RISE,SCALE} from './plan.mjs';
import {rectOutline} from './district-plan.mjs';
import {lowerEscalatorPoint,plazaTreads,plazaHalfWidth,plazaCover,lowerOpening,lowerOutline,lowerRestaurant,lowerParking,lowerWalls,boothRows,tableCenters,lowerColumns,lowerCeilingBeams,parkingDrive,parkingDriveFloor} from './lower-plaza-plan.mjs';
import {sepulvedaParking,sepulvedaParkingFloor} from './sepulveda-parking-plan.mjs';
import {parkingPaint,parkingAtlasRegions,createParkingMuralCanvas} from './parking-mural-art.mjs';

export function buildLowerPlaza({material,add,at,box,panel,cylinder,shape,beam,railBetween,quad,sign,cream,black,glow,trim}){
 const floor=-RISE;
 const brass=material('plaza oiled brass',0xb38a46,{metalness:.34,roughness:.47});
 const oak=material('plaza dark oak',0x523124);
 const oxblood=material('McFly’s oxblood leather',0x863a34);
 const bottle=material('McFly’s bottle glass',0x375544,{roughness:.32});
 const parchment=material('plaza parchment',0xe6ce99);
 const stone=material('plaza terrazzo',0xbea78e);
 const concrete=material('garage painted concrete',0x939a9a,{side:T.DoubleSide});
 const parkingWhite=material('parking white paint',parkingPaint.white,{side:T.DoubleSide,roughness:.94});
 const parkingGreen=material('parking green paint',parkingPaint.green,{side:T.DoubleSide,roughness:.94});
 const parkingMint=material('parking mint stripe',parkingPaint.mint,{side:T.DoubleSide,roughness:.94});
 const asphalt=material('garage asphalt',0x484d51);
 const amber=material('tungsten lamps',0xffdb99,{emissive:0xffc279,emissiveIntensity:.89});
 const yellow=material('parking ochre',0xd9aa4a);
 const roof=material('plaza acoustic ceiling',0xc7b6a3,{side:T.DoubleSide});
 const blue=material('McFly’s wainscot',0x2a413e);
 function repeatedSurface(name,draw,u,v){
  const c=document.createElement('canvas');c.width=c.height=128;draw(c.getContext('2d'));
  const tex=new T.CanvasTexture(c);tex.colorSpace=T.SRGBColorSpace;tex.wrapS=tex.wrapT=T.RepeatWrapping;tex.repeat.set(u,v);tex.anisotropy=4;
  return material(name,0xffffff,{map:tex,roughness:.92});
 }
 const diningFloor=repeatedSurface('McFly’s parquet',ctx=>{
  ctx.fillStyle='#684830';ctx.fillRect(0,0,128,128);
  const tones=['#98683f','#a17049','#986b48','#895e3b','#a77c52'];
  for(let j=0;j<4;j++)for(let i=0;i<4;i++){
   ctx.save();ctx.translate(i*32+16,j*32+16);if((i+j)%2)ctx.rotate(Math.PI/2);
   for(let strip=0;strip<4;strip++){
    ctx.fillStyle=tones[(i+strip*3+j*2)%5];ctx.fillRect(-15.7,-15.7+strip*8,31.4,7.4);
   }ctx.restore();
  }
 },.43,.43);
 const plazaTile=repeatedSurface('lower plaza tile',ctx=>{
  ctx.fillStyle='#99866e';ctx.fillRect(0,0,128,128);ctx.fillStyle='#d7c7ad';ctx.fillRect(1,1,126,126);
  for(let i=0;i<580;i++){const x=(i*73)%127,y=(i*53+Math.floor(i/127)*11)%127;ctx.fillStyle=i%4?'#cfc1a9':'#e2d6c4';ctx.fillRect(x+1,y+1,1.2,1.4);}
  ctx.fillStyle='#a98d72';ctx.beginPath();ctx.moveTo(0,0);ctx.lineTo(14,0);ctx.lineTo(0,14);ctx.fill();ctx.beginPath();ctx.moveTo(128,128);ctx.lineTo(114,128);ctx.lineTo(128,114);ctx.fill();
 },1.55,1.55);
 const wallpaper=material('tavern amber plaster',0xb9936b);
 const ceiling=-.36;
 function fill(bounds,y,m){shape(rectOutline(bounds),[],y,m)}
 function centered(x,z,y,w,h,d,m){box([x,z],floor+y,w,h,d,m)}

 // All signs use a single opaque atlas and share a material. The wall prints are
 // original illustrations inspired by mystery paperbacks and period desk ephemera.
 const paper=document.createElement('canvas');paper.width=1536;paper.height=768;
 const g=paper.getContext('2d'),sw=768,sh=192;
 function design(slot,paint){
  g.save();g.translate((slot%2)*sw,Math.floor(slot/2)*sh);g.beginPath();g.rect(0,0,sw,sh);g.clip();paint();g.restore();
 }
 function card(bg,fg){
  g.fillStyle=bg;g.fillRect(0,0,sw,sh);g.strokeStyle=fg;g.lineWidth=2;
  g.strokeRect(8,8,sw-16,sh-16);g.strokeRect(13,13,sw-26,sh-26);
 }
 function ink(str,x,y,font,color,max=700){
  g.fillStyle=color;g.textBaseline='middle';g.textAlign='center';g.font=font;g.fillText(str,x,y,max);
 }
 function magnifier(x,y,r,col){
  g.strokeStyle=col;g.lineWidth=5;g.beginPath();g.arc(x,y,r,0,2*Math.PI);g.stroke();
  g.lineWidth=10;g.beginPath();g.moveTo(x+r*.7,y+r*.7);g.lineTo(x+r*1.54,y+r*1.54);g.stroke();
 }
 design(0,()=>{
  card('#233a34','#c3a169');magnifier(75,81,36,'#e3bc77');
  ink('P. Eye McFly’s',421,91,'italic bold 91px Georgia','#f6dfa7',620);
  ink('R E S T A U R A N T   •   L O W E R   P L A Z A',384,154,'bold 21px Georgia','#dcb574');
 });
 function wayfinding(slot,head,sub){
  design(slot,()=>{card('#324842','#b99d70');ink(head,384,77,'bold 58px Georgia','#f8ebca');ink(sub,384,139,'bold 28px Arial','#dfc99d');});
 }
 wayfinding(1,'Lower Plaza','P. EYE McFLY’S    •    COVERED PARKING');
 wayfinding(2,'PARKING','LOWER PLAZA    •    PEDESTRIAN ENTRY');
 wayfinding(3,'GALLERIA','▲   ESCALATOR TO SLAVICK’S');
 design(4,()=>{
  card('#e2cf9c','#563d2d');ink('THE PRIVATE EYE',390,65,'bold 62px Georgia','#392b26');
  ink('Midnight on Ventura',390,135,'italic 45px Georgia','#67432f');magnifier(91,109,22,'#51382c');
 });
 design(5,()=>{
  card('#69372d','#d9bd7f');ink('THE MISSING ALIBI',384,68,'bold 52px Georgia','#edd9a7');
  ink('A   M c F L Y   M Y S T E R Y',384,136,'23px Georgia','#e3c389');
 });
 design(6,()=>{card('#ece0bd','#775d3f');ink('DINNER',384,53,'bold 46px Georgia','#473a2a');
  ink('House specials   •   Sandwiches   •   Desserts',384,118,'italic 31px Georgia','#624e36');});
 design(7,()=>{card('#4c5960','#f1deb0');ink('PARKING    /    P1',384,72,'bold 63px Arial','#fff0c7');
  ink('GALLERIA LANE   /   SEPULVEDA EXITS',384,139,'bold 25px Arial','#fff0c7');});
 const map=new T.CanvasTexture(paper);map.colorSpace=T.SRGBColorSpace;map.anisotropy=4;
 const lettering=new T.MeshBasicMaterial({map,toneMapped:false});
 function placard(a,b,y,h,slot){
  const va=at(a,y),vb=at(b,y),face=new T.PlaneGeometry(va.distanceTo(vb),h),uv=face.attributes.uv;
  const xx=(slot%2)*sw,yy=Math.floor(slot/2)*sh;
  for(let i=0;i<uv.count;i++)uv.setXY(i,(xx+1+uv.getX(i)*(sw-2))/paper.width,1-(yy+1+(1-uv.getY(i))*(sh-2))/paper.height);
  const rot=-Math.atan2(vb.z-va.z,vb.x-va.x);
  add(face,lettering,va.add(vb).multiplyScalar(.5),new T.Quaternion().setFromAxisAngle(new T.Vector3(0,1,0),rot));face.dispose();
 }
 // One small opaque atlas supplies every painted logo and botanical mural.
 // Faces sit against existing walls; they add no collision or scene objects.
 const paintCanvas=createParkingMuralCanvas(),paintMap=new T.CanvasTexture(paintCanvas);
 paintMap.name='Green and white Galleria parking murals';paintMap.colorSpace=T.SRGBColorSpace;paintMap.anisotropy=4;
 const wallPaint=material('parking wall murals',0xffffff,{map:paintMap,roughness:.96});
 function paintedWall(center,direction,kind,y=floor+1.47,height=2.40){
  const region=parkingAtlasRegions[kind],width=height*region.aspect,half=width/(2*SCALE);
  const a=[center[0]-direction[0]*half,center[1]-direction[1]*half];
  const b=[center[0]+direction[0]*half,center[1]+direction[1]*half];
  const va=at(a,y),vb=at(b,y),face=new T.PlaneGeometry(width,height),uv=face.attributes.uv;
  for(let i=0;i<uv.count;i++)uv.setXY(i,
   (region.x+2+uv.getX(i)*(region.w-4))/paintCanvas.width,
   1-(region.y+2+(1-uv.getY(i))*(region.h-4))/paintCanvas.height);
  const rotation=new T.Quaternion().setFromAxisAngle(new T.Vector3(0,1,0),-Math.atan2(vb.z-va.z,vb.x-va.x));
  add(face,wallPaint,va.add(vb).multiplyScalar(.5),rotation);face.dispose();
 }
 function parkingBands(a,b){
  panel(a,b,floor+.55,1.10,.19,parkingGreen);
  panel(a,b,floor+1.13,.06,.21,parkingMint);
 }
 shape(lowerOutline,[],floor,plazaTile);
 shape(lowerOutline,[lowerOpening],ceiling,roof);
 for(const [a,b] of lowerWalls){
  const garage=a[1]>=262&&b[1]>=262;
  panel(a,b,(ceiling+floor)*.5,ceiling-floor,.16,garage?parkingWhite:cream);
  if(garage)parkingBands(a,b);
  else{
   panel(a,b,floor+.42,.84,.19,stone);
   panel(a,b,floor+.85,.055,.21,brass);
  }
 }
 const pair=lowerEscalatorPoint,w=plazaHalfWidth;
 // Leave the entrance flush. The parapet ends where the flight passes under Level 1.
 for(const s of [-w,w]){
  panel(pair(0,s),pair(plazaCover,s),-.17,.34,.065,trim);
  railBetween(pair(0,s),pair(plazaCover,s),.01);
  const a=pair(0,s),b=pair(1,s);
  quad([at(a,.69),at(b,floor+.69),at(b,floor-.21),at(a,-.21)],concrete);
  beam(a,.81,b,floor+.81,.061,black);
  beam(a,.12,b,floor+.12,.04,trim);
 }
 panel(pair(plazaCover,-w),pair(plazaCover,w),-.17,.34,.065,trim);
 railBetween(pair(plazaCover,-w),pair(plazaCover,w),.01);
 for(let i=0;i<plazaTreads;i++){
  const t=i/plazaTreads,next=(i+1)/plazaTreads,h=floor*t,left=-w+.04,right=w-.04;
  shape([pair(t,left),pair(t,right),pair(next,right),pair(next,left)],[],h+.003,concrete);
  panel(pair(next,left),pair(next,right),h+floor/plazaTreads*.5,-floor/plazaTreads,.018,black);
  panel(pair(next,left),pair(next,right),h+.007,.012,.033,brass);
 }
 for(const t of [0,1]){
  const a=t===0?-.042:1,b=t===0?0:1.042;
  shape([pair(a,-w),pair(a,w),pair(b,w),pair(b,-w)],[],floor*t+.012,trim);
 }
 // A small double-sided guide is mounted on the outside of the handrail.
 const guideSide=w+.10,a=pair(.035,guideSide),b=pair(.20,guideSide);
 panel(a,b,.77,.37,.056,blue);
 placard(pair(.035,guideSide+.10),pair(.20,guideSide+.10),.77,.32,1);
 placard(pair(.20,guideSide-.10),pair(.035,guideSide-.10),.77,.32,1);

 // Paneled restaurant front, broad open doorway, leaded panes and brass jambs.
 fill(lowerRestaurant,floor+.009,diningFloor);
 // A paneled snug with a warm frieze, wallpaper and a coffered ceiling.
 const interiorFaces=[[[99.44,193.45],[131.6,193.45]],[[99.44,256.55],[99.44,193.45]],[[131.6,256.55],[99.44,256.55]],[[131.54,193.45],[131.54,225.8]],[[131.54,240.2],[131.54,256.55]]];
 for(const [a,b] of interiorFaces){
  panel(a,b,floor+2.63,2.9,.07,wallpaper);panel(a,b,floor+.62,1.24,.10,blue);
  for(const h of [.15,1.17,1.27,3.83])panel(a,b,floor+h,.055,.14,brass);
  const count=Math.round(Math.hypot(b[0]-a[0],b[1]-a[1])/2.6);
  for(let i=0;i<=count;i++){const p=[a[0]+i/count*(b[0]-a[0]),a[1]+i/count*(b[1]-a[1])];box(p,floor+.65,.12,.91,.12,oak);}
 }
 for(const z of [203,219,235,251])panel([99.3,z],[131.6,z],ceiling-.10,.21,.21,oak);
 for(const x of [102,113,128])panel([x,193.45],[x,256.55],ceiling-.08,.16,.16,oak);
 for(const [n,s] of [[195,225],[241,255]]){
  const take=(a,b,y,h,d,m)=>panel([132.6,a],[132.6,b],floor+y,h,d,m);
  take(n,s,1.72,2.42,.14,oak);take(n+.5,s-.5,1.92,1.43,.18,bottle);
  for(let z=n+1;z<s;z+=4.1)take(z,z+.12,1.92,1.43,.22,brass);
  take(n,s,2.08,.045,.23,brass);take(n,s,.9,.15,.23,brass);
 }
 for(const z of [225.8,240.2]){
  centered(132.45,z,1.45,.48,2.9,.34,oak);
  centered(132.45,z,1.45,.50,2.78,.09,brass);
 }
 panel([132,224],[132,242],floor+3.26,.90,.31,oak);
 placard([132.57,241.65],[132.57,224.35],floor+3.26,.76,0);
 placard([131.4,224.35],[131.4,241.65],floor+3.26,.76,0);
 for(const z of [202,215,247]){
  panel([99.79,z+4.1],[99.79,z-4.1],floor+1.98,.85,.13,brass);
  placard([100.05,z+4],[100.05,z-4],floor+1.98,.78,z===215?5:4);
 }
 for(const z of boothRows){
  // Each booth has two facing upholstered benches and a central table.
  for(const dz of [-3.25,3.25]){
   centered(103.8,z+dz,.25,2.27,.45,.66,oxblood);
   centered(103.8,z+dz+Math.sign(dz)*.91,.67,2.27,.81,.15,oxblood);
  }
  centered(104,z,.39,.29,.76,.26,brass);
  centered(104,z,.78,1.64,.085,.80,parchment);
  cylinder([104.7,z],floor+.92,.053,.19,bottle);
  for(const side of [-1,1]){
   cylinder([103.6,z+side*.72],floor+.833,.15,.019,cream,true);
   cylinder([105.5,z+side*.77],floor+.90,.047,.145,amber);
  }
 }
 for(const [x,z] of tableCenters){
  cylinder([x,z],floor+.38,.091,.70,brass);cylinder([x,z],floor+.76,.54,.085,parchment,true);
  for(const s of [-1,1]){
   centered(x,z+s*2.55,.28,.45,.51,.44,oak);centered(x,z+s*2.55,.53,.48,.055,.48,oxblood);
   centered(x,z+s*3.1,.72,.46,.47,.065,oak);
  }
 }
 centered(126,196.6,.52,3.27,1.04,1.38,oak);centered(126,196.6,1.08,3.42,.10,1.49,brass);
 placard([121,193.71],[131,193.71],floor+2.12,.76,6);
 for(const z of [202,217,231,246]){
  for(const x of [106,122]){
   beam([x,z],ceiling,[x,z],floor+3.00,.023,brass);
   cylinder([x,z],floor+2.85,.235,.27,amber,true);
   cylinder([x,z],floor+3.0,.25,.045,brass,true);
  }
 }
 for(const [z,start] of [[205,139],[229,139],[250,162]]){
  panel([start,z],[175,z],ceiling-.13,.105,.3,trim);
  panel([start+1,z],[174,z],ceiling-.192,.022,.2,glow);
 }
 placard([160.7,261.64],[147.3,261.64],floor+3.12,.66,2);
 panel([147,262],[161,262],floor+3.14,1.02,.16,stone);
 placard([147.3,262.36],[160.7,262.36],floor+3.12,.66,3);
 placard([168.0,193.36],[178.5,193.36],floor+2.52,.58,3);

 // Parking bay numbers, wall bands, structural beams and fluorescent luminaires.
 fill(lowerParking,floor+.012,asphalt);
 fill(lowerParking,floor+3.18,parkingWhite);
 const drive=parkingDrive,n=drive.north,s=drive.south;
 const {west:rampWest,east:e,start,foot,cover}=drive;
 const h=z=>parkingDriveFloor(z,RISE);
 function rampPatch(x1,x2,z1,z2,lift,ink){
  quad([at([x1,z1],h(z1)+lift),at([x1,z2],h(z2)+lift),at([x2,z2],h(z2)+lift),at([x2,z1],h(z1)+lift)],ink);
 }
 fill([drive.apronWest,start,e,drive.apronSouth],.014,asphalt);
 // Painted on the flat apron, the arrows are visible before the slope drops away.
 for(const [x,z,dir] of [[rampWest+5.5,start+13,1],[e-5.5,start+10,-1]]){
  const arrow=[[0,7],[2.5,1.5],[.72,2.7],[.72,-6],[-.72,-6],[-.72,2.7],[-2.5,1.5]];
  shape(arrow.map(([dx,dz])=>[x+dx,z+dz*dir]),[],.025,parchment);
 }
 for(const [front,back] of [[start,cover],[cover,foot],[foot,s],[s,n]]){
  rampPatch(rampWest,e,back,front,.012,asphalt);
  for(const x of [rampWest,e]){
   if(x===e&&front<=s)continue; // Turn east off the bottom landing.
   const a=[x,back],b=[x,front],top=front>cover?.35:-.23;
   const wall=[at(a,h(back)),at(b,h(front)),at(b,top),at(a,top)];
   quad(x===e?wall.reverse():wall,parkingWhite);
  }
 }
 fill([e,n,drive.end,s],floor+.012,asphalt);
 for(const [a,b] of [[[rampWest,n],[drive.end,n]],[[e,s],[drive.end,s]]]){
  panel(a,b,(floor-.26)/2,-floor-.26,.15,parkingWhite);parkingBands(a,b);
 }
 for(const x of [rampWest,e]){
  for(const y of [.34,.65])panel([x,cover],[x,start],y,.08,.10,trim);
  for(let z=cover;z<=start;z+=10)box([x,z],.38,.055,.68,.055,trim);
 }
 for(let z=foot+6;z<start-4;z+=13)rampPatch((rampWest+e)/2-.14,(rampWest+e)/2+.14,z,z+5.5,.025,yellow);
 for(const x of [rampWest+.9,e-1.2])rampPatch(x,x+.32,foot,start,.023,parchment);
 box([(rampWest+e)/2,(cover+n)/2],-.30,(e-rampWest)*SCALE,.32,(cover-n)*SCALE,concrete);
 box([(e+drive.end)/2,(s+n)/2],-.30,(drive.end-e)*SCALE,.32,(s-n)*SCALE,concrete);
 panel([rampWest,cover],[e,cover],.12,.65,.22,stone);
 // The low clearance band faces the approaching driver, below the green sign.
 panel([rampWest,cover+.52],[e,cover+.52],-.236,.14,.17,yellow);
 for(let x=rampWest+.8;x<e-1.2;x+=2.05){
  const points=[[x,-.303],[x+.70,-.303],[x+1.14,-.170],[x+.44,-.170]];
  quad(points.map(([px,y])=>at([px,cover+.82],y)),black);
 }
 for(const [x,z] of [[61,330],[61,307],[61,281],[83,280]])box([x,z],-.48,1.35,.04,.18,glow);
 for(const x of lowerCeilingBeams){
  panel([x,263],[x,314],floor+3.01,.32,.34,parkingWhite);
  for(const z of [273,298]){
   centered(x+4,z,3.04,.23,.10,2.08,trim);centered(x+4,z,2.98,.17,.025,1.97,glow);
  }
 }
 for(const [x,z] of lowerColumns){
  centered(x,z,1.60,.56,3.2,.6,parkingWhite);
  centered(x,z,.55,.58,1.10,.62,parkingGreen);
  centered(x,z,1.13,.58,.06,.62,parkingMint);
 }
 for(let x=102.5;x<=lowerParking[2]-2;x+=11){
  panel([x,291.3],[x,311.5],floor+.023,.014,.079,parchment);
  if(x<lowerParking[2]-8)centered(x+5.5,308.7,.075,1.54,.13,.26,concrete);
 }
 placard([200,314.64],[186,314.64],floor+2.04,.76,7);

 // Alternate the two painted designs between columns along both long walls.
 // The original stacked wordmark remains an unframed, four-row wall painting.
 for(const x of [110,179,268])paintedWall([x,314.65],[-1,0],'logo');
 for(const x of [140,224,307])paintedWall([x,314.65],[-1,0],'botanical');
 for(const x of [189,268])paintedWall([x,262.35],[1,0],'logo');
 for(const x of [119,223,310])paintedWall([x,262.35],[1,0],'botanical');
 paintedWall([85,n+.35],[1,0],'logo');

 // A straight, broad eastern driveway joins the same basement aisle.
 // It is an actual sloped floor, with the exposed ground cut out above it.
 const east=sepulvedaParking,eh=x=>sepulvedaParkingFloor(x,RISE);
 function eastPatch(x1,x2,z1,z2,lift,m){
  quad([at([x1,z1],eh(x1)+lift),at([x1,z2],eh(x1)+lift),at([x2,z2],eh(x2)+lift),at([x2,z1],eh(x2)+lift)],m);
 }
 for(const [a,b] of [[east.foot,east.cover],[east.cover,east.start],[east.start,east.apronEast]]){
  eastPatch(a,b,east.north,east.south,.012,asphalt);
  if(a>=east.start)continue;
  const top=b<=east.cover?east.roofTop:east.wallTop;
  for(const z of [east.north,east.south]){
   const face=[at([a,z],eh(a)),at([b,z],eh(b)),at([b,z],top),at([a,z],top)];
   quad(z===east.north?face.reverse():face,parkingWhite);
  }
 }
 for(const z of [east.north+.85,east.south-1.17])eastPatch(east.foot,east.apronEast,z,z+.32,.026,parchment);
 for(let x=east.foot+6;x<east.start-5;x+=15)eastPatch(x,x+7,east.center-.18,east.center+.18,.026,yellow);
 // Simple paired entry/exit arrows, with no animated traffic or new textures.
 for(const [x,z,direction] of [[455,east.center-7,-1],[455,east.center+7,1],[350,east.center-7,-1],[350,east.center+7,1]]){
  const p=(u,v)=>{const xx=x+u*direction;return at([xx,z+v],eh(xx)+.029)};
  const shaft=[p(-6,-.65),p(-6,.65),p(1.8,.65),p(1.8,-.65)];
  const head=[p(1,-2.4),p(1,2.4),p(7,0),p(7,0)];
  quad(direction>0?shaft:shaft.reverse(),parchment);
  quad(direction>0?head:head.reverse(),parchment);
 }
 box([(east.foot+east.cover)/2,east.center],(east.ceiling+east.roofTop)/2,(east.cover-east.foot)*SCALE,east.roofTop-east.ceiling,(east.south-east.north)*SCALE,concrete);
 // Carry the green band down the covered Sepulveda drive, following its slope.
 for(const z of [east.north+.055,east.south-.055]){
  const a=[east.foot,z],b=[east.cover,z];
  quad([at(a,eh(a[0])),at(b,eh(b[0])),at(b,eh(b[0])+1.10),at(a,eh(a[0])+1.10)],parkingGreen);
  quad([at(a,eh(a[0])+1.10),at(b,eh(b[0])+1.10),at(b,eh(b[0])+1.16),at(a,eh(a[0])+1.16)],parkingMint);
 }
 paintedWall([348,east.north+.08],[1,0],'logo',eh(354)+1.47);
 for(const x of [346,370])box([x,east.center],east.ceiling-.025,.18,.04,1.5,glow);
 for(const z of [east.north,east.south]){
  for(const y of [.49,.95])panel([east.cover,z],[east.start,z],y,.065,.09,trim);
  for(let x=east.cover;x<=east.start;x+=13)box([x,z],.48,.065,.96,.065,trim);
 }
 // A mounted beam sign is visible from both approaches along Sepulveda.
 const signX=453;
 for(const z of [east.north-.8,east.south+.8])box([signX,z],1.83,.20,3.66,.20,concrete);
 panel([signX,east.north-.8],[signX,east.south+.8],3.52,.65,.20,trim);
 sign([signX+.34,east.south],[signX+.34,east.north],3.52,.55,'GALLERIA PARKING',7);
 panel([east.cover+.4,east.north],[east.cover+.4,east.south],-.30,.16,.18,yellow);
 sign([east.cover+.72,east.south-.7],[east.cover+.72,east.north+.7],-.30,.14,'2.8 m CLEARANCE',7);
 // Wayfinding is fixed to the garage walls, clear of the driving aisle.
 panel([249,262.4],[261,262.4],floor+2.1,.53,.10,trim);
 sign([249,262.58],[261,262.58],floor+2.1,.45,'←  GALLERIA LANE',7);
 panel([276,262.4],[288,262.4],floor+2.1,.53,.10,trim);
 sign([276,262.58],[288,262.58],floor+2.1,.45,'SEPULVEDA EXIT  →',7);
}
