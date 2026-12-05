import * as T from './vendor/three.module.min.js';
import {venturaYaw} from './road-grid.mjs';
import {stCyril as site} from './st-cyril-plan.mjs';

function seeded(seed){
 return ()=>((seed=(Math.imul(seed,1664525)+1013904223)>>>0)/4294967296);
}
function masonry(g,w,h){
 const r=seeded(15520),rows=22,columns=7;
 g.fillStyle='#aa8d7e';g.fillRect(0,0,w,h);
 for(let j=0;j<rows;j++)for(let i=-1;i<columns;i++){
  const t=r()*15,u=(i+(j%2)/2)*w/columns,v=j*h/rows;
  g.fillStyle='rgb('+Math.round(145+t)+','+Math.round(87+t*.76)+','+Math.round(76+t*.70)+')';
  g.fillRect(u+.45,v+.75,w/columns-1,h/rows-1.5);
  g.fillStyle='rgba(89,51,46,.28)';g.fillRect(u+.65,v+.65,w/columns-.7,.85);
 }
}
function leaves(g,w,h){
 const r=seeded(272);
 g.fillStyle='#c7ccb7';g.fillRect(0,0,w,h);
 for(let j=0;j<700;j++){
  const t=r(),x=r()*w,y=r()*h,shade=Math.round(125+t*109);
  g.fillStyle='rgba('+shade+','+Math.round(shade*.98)+','+Math.round(shade*.88)+',.63)';
  g.beginPath();g.moveTo(x,y-2);g.lineTo(x+2.3,y-.7);g.lineTo(x+.8,y+2.0);g.lineTo(x-2.8,y+1.5);g.closePath();g.fill();
 }
}
function leafSprays(g,w,h){
 // Draw small sprays on transparent canvas. They break up the canopy edges
 // and allow glimpses of sky between the shaded boughs.
 const rand=seeded(19664);
 for(let arm=0;arm<20;arm++){
  const a=arm*2.39996,rr=(.17+rand()*.30)*w;
  const bx=w*.49+Math.cos(a)*rr,by=h*.47+Math.sin(a)*rr;
  g.strokeStyle='rgba(91,86,61,.70)';g.lineWidth=1.45;g.beginPath();
  g.moveTo(w*.49,h*.50);g.lineTo((w*.49+bx)*.50+3,(h*.50+by)*.50-4);g.lineTo(bx,by);g.stroke();
  for(let j=0;j<39;j++){
   const az=rand()*Math.PI*2,rad=rand()*.116*w,xx=bx+Math.cos(az)*rad,yy=by+Math.sin(az)*rad;
   const length=1.7+rand()*3.6,tilt=rand()*3.4,dx=Math.cos(tilt)*length,dy=Math.sin(tilt)*length;
   const t=rand();g.fillStyle='rgb('+Math.round(68+t*96)+','+Math.round(82+t*86)+','+Math.round(59+t*73)+')';
   g.beginPath();g.moveTo(xx-dx,yy-dy);g.lineTo(xx-dy*.43,yy+dx*.43);g.lineTo(xx+dx,yy+dy);g.lineTo(xx+dy*.43,yy-dx*.43);g.fill();
  }
 }
}
function pendingScreen(g,w,h){
 // A small, immediate rendering of the screen while the photo atlas decodes.
 const r=seeded(1966),cut=h*.747;
 g.fillStyle='#3e4550';g.fillRect(0,0,w,h);g.strokeStyle='#c5c1af';g.lineWidth=1.45;
 for(let y=0;y<cut;y+=14){
  g.beginPath();g.moveTo(0,y);
  for(let x=0;x<w+17;x+=13)g.lineTo(x,y+r()*11);g.stroke();
 }
 for(let x=0;x<w;x+=13){
  g.beginPath();g.moveTo(x,0);
  for(let y=0;y<cut;y+=15)g.lineTo(x+r()*13-6,y);g.stroke();
 }
 g.fillStyle='#ddd9c9';g.fillRect(0,cut,w,h-cut);
 for(const x of [.18,.33,.50,.67,.82]){
  g.fillStyle='#4a4847';g.fillRect(x*w,cut,2,h-cut);
 }
 for(const x of [.40,.60]){
  g.fillStyle='#374543';g.beginPath();
  g.moveTo(w*(x-.065),h*.867);g.lineTo(w*x,h*.905);g.lineTo(w*(x+.065),h*.866);
  g.lineTo(w*(x+.045),h*.975);g.lineTo(w*(x-.042),h*.975);g.closePath();g.fill();
  g.beginPath();g.arc(w*x,h*.872,w*.023,0,2*Math.PI);g.fill();
 }
}
function plaqueArt(g,w,h){
 g.fillStyle='#654e40';g.fillRect(0,0,w,h);
 g.lineWidth=5;g.strokeStyle='#bba882';g.strokeRect(9,9,w-18,h-18);
 g.textAlign='center';g.textBaseline='middle';g.fillStyle='#f2dfb5';
 g.font='bold 48px Georgia,serif';g.fillText('ST. CYRIL',w/2,h*.30,w*.86);
 g.font='bold 30px Georgia,serif';g.fillText('OF JERUSALEM',w/2,h*.53,w*.87);
 g.font='21px Georgia,serif';g.fillText('CATHOLIC CHURCH',w/2,h*.78,w*.82);
}
export function buildStCyril({material,box,beam,shape,at,add,canvasMap}){
 const {point,nave:[w,n,e,b],peak,eave,roofHalf,glassHalf,bladeFront,porch}=site;
 const mat=(name,color,opts={})=>material('St Cyril '+name,color,opts);
 const tiles=canvasMap(384,256,masonry);tiles.wrapS=tiles.wrapT=T.RepeatWrapping;
 const bricks=mat('red brick blades',0xffffff,{map:tiles,roughness:.94,side:T.DoubleSide});
 const buff=mat('stucco and soffits',0xd8c5aa,{side:T.DoubleSide});
 const gold=mat('bronze hardware',0x82745d,{metalness:.26,roughness:.64});
 const white=mat('ivory gable fascia',0xf2ead9,{side:T.DoubleSide}),dark=mat('steel window sections',0x454641);
 const walk=mat('churchyard paving',0xbcb6a6,{side:T.DoubleSide}),steps=mat('pale stair nosings',0xe1daca,{side:T.DoubleSide});
 const roof=mat('slate roof',0x73766b,{side:T.DoubleSide}),grass=mat('grounds',0x6a7953),soil=mat('beds',0x6b6550),bark=mat('grey bark',0x726953);
 const leafMap=canvasMap(96,96,leaves);
 const sprays=mat('sunlit outer foliage',0xe1e1c5,{map:canvasMap(192,192,leafSprays),alphaTest:.34,side:T.DoubleSide,roughness:.97});
 const greens=[0x476044,0x586e46,0x688055,0x819162].map((clr,i)=>mat('oak leaves '+i,clr,{map:leafMap,roughness:1}));
 const screenMap=canvasMap(512,1024,pendingScreen);
 const glazing=mat('photographed screen and doors',0xffffff,{map:screenMap,emissive:0xffffff,emissiveMap:screenMap,emissiveIntensity:.105,roughness:.82,side:T.DoubleSide});
 if(typeof Image!=='undefined'){
  const image=new Image();
  image.onload=()=>{
   const canvas=screenMap.image;canvas.getContext('2d').drawImage(image,0,0,canvas.width,canvas.height);
   screenMap.needsUpdate=true;window.dispatchEvent(new Event('galleria:billboard-texture'));
  };
  image.src=new URL('./artwork/st-cyril-ornament.webp',import.meta.url).href;
 }
 const plaque=mat('bronze parish plaque',0xffffff,{map:canvasMap(384,192,plaqueArt),side:T.DoubleSide});
 const xyz=([u,v,y])=>at(point(u,v),y),unit=new T.Quaternion();
 const block=(u,v,y,ww,hh,dd,m)=>box(point(u,v),y,ww,hh,dd,m,venturaYaw);
 const rail=(u,v,y,eu,ev,ey,rad,m,rect=false)=>beam(point(u,v),y,point(eu,ev),ey,rad,m,rect);
 const flat=(a,n,c,s,y,m)=>shape([[a,n],[c,n],[c,s],[a,s]].map(p=>point(...p)),[],y,m);
 function face(ps,m,uv){
  const indices=[];for(let i=1;i<ps.length-1;i++)indices.push(0,i,i+1);
  const g=new T.BufferGeometry();
  g.setAttribute('position',new T.Float32BufferAttribute(indices.flatMap(i=>xyz(ps[i]).toArray()),3));
  const tex=uv||ps.map(([u,v,y])=>[(u+v)/2.9,y/1.58]);
  g.setAttribute('uv',new T.Float32BufferAttribute(indices.flatMap(i=>tex[i]),2));
  g.computeVertexNormals();add(g,m);g.dispose();
 }
 const wall=(ua,va,ub,vb,ha,hb=ha,base=0,m=bricks)=>face([[ua,va,base],[ub,vb,base],[ub,vb,hb],[ua,va,ha]],m);
 flat(...site.lotLocal,.002,grass);
 flat(-12.3,.06,12.1,2.06,.020,walk);flat(-5.07,1.8,5.17,9.36,.025,walk);
 flat(3.4,7.02,12.05,9.31,.027,walk);flat(10.95,1.80,12.05,8.45,.026,walk);
 // Long nave, low rear service wing and the two splayed front brick blades.
 const [aw,an,ae,ab]=site.wing;
 for(const u of [w,e]){
  wall(u,n,u,b,eave+.05);wall(u,bladeFront,u,n+.22,11.76);
  wall(Math.sign(u)*glassHalf,bladeFront,Math.sign(u)*glassHalf,n+.22,15.64);
  wall(u,bladeFront,Math.sign(u)*glassHalf,bladeFront,11.76,15.64);
  face([[u,bladeFront,11.76],[Math.sign(u)*glassHalf,bladeFront,15.64],[Math.sign(u)*glassHalf,n+.22,15.64],[u,n+.22,11.76]],bricks);
  const edge=Math.sign(u)*roofHalf;
  face([[edge,8.87,eave],[0,8.87,peak],[0,b+.32,peak],[edge,b+.32,eave]],roof);
  face([[edge,8.87,eave-.25],[0,8.87,peak-.25],[0,n+.53,peak-.25],[edge,n+.53,eave-.25]],buff);
  rail(edge,8.87,eave-.07,0,8.87,peak-.07,.15,white,true);
  rail(edge,8.90,eave-.06,edge,b+.32,eave-.06,.12,white,true);
  for(const v of [13,17.1,21.2,25.3,29.4]){
   block(u+Math.sign(u)*.03,v,5.16,.09,6.17,.82,dark);
   for(const yy of [3.62,5.18,6.72])block(u+Math.sign(u)*.08,v,yy,.12,.08,.83,white);
  }
  wall(Math.sign(u)*roofHalf,b,0,b,eave,peak);
  rail(edge,b+.32,eave-.07,0,b+.32,peak-.07,.14,white,true);
  wall(u,an,u,ab,4.47);
 }
 wall(aw,ab,ae,ab,4.47);
 block(0,(an+ab)/2,4.42,ae-aw+.25,.15,ab-an+.2,roof);
 // The photo atlas consists only of the five-sided architectural screen:
 // daylight-visible leadwork, transom, iron angels and original door leaves.
 const edgeY=12.13,apex=13.84,screenV=n-.062;
 const glassShape=[[glassHalf,screenV,porch],[-glassHalf,screenV,porch],[-glassHalf,screenV,edgeY],[0,screenV,apex],[glassHalf,screenV,edgeY]];
 const uv=glassShape.map(([u,v,y])=>[(glassHalf-u)/(glassHalf*2),T.MathUtils.clamp((y-.72)/(15.96-.72),0,1)]);
 face([[w,n,eave],[e,n,eave],[0,n,peak-.18]],buff);wall(e,n,w,n,eave,eave,0,buff);
 face(glassShape,glazing,uv);
 for(const side of [-1,1]){
  rail(side*glassHalf,screenV-.03,porch,side*glassHalf,screenV-.03,edgeY,.05,dark,true);
  rail(side*glassHalf,screenV-.03,edgeY,0,screenV-.03,apex,.055,dark,true);
  const lamp=mat('sconce base',0x524d40);
  block(side*4.06,bladeFront-.07,2.22,.14,.64,.16,lamp);
  block(side*4.06,bladeFront-.15,2.22,.075,.46,.032,white);
 }
 for(const [u,h] of [[-1.38,1.74],[-.12,1.7],[.15,1.7],[1.38,1.74]]){
  rail(u,screenV-.072,h-.17,u,screenV-.072,h+.17,.023,gold);
 }
 rail(0,8.92,peak-.06,0,8.92,18.08,.075,gold,true);
 rail(-.68,8.92,17.49,.68,8.92,17.49,.067,gold,true);
 const {firstStep,lastStep,stepHalf,stepCount,rampStart,rampEnd,rampFront,rampBack}=site;
 for(let j=0;j<stepCount;j++){
  const length=(lastStep-firstStep)/stepCount,top=porch*(j+1)/stepCount,start=firstStep+j*length;
  block(0,start+length/2,top/2,stepHalf*2,top,length,steps);
  block(0,start+.039,top-.009,stepHalf*2+.016,.023,.067,walk);
 }
 block(0,(lastStep+n)/2,porch/2,stepHalf*2,porch,n-lastStep,steps);
 // The sloping side entrance joins the same landing as the five broad steps.
 face([[rampStart,rampFront,.025],[rampEnd,rampFront,porch],[rampEnd,rampBack,porch],[rampStart,rampBack,.025]],walk);
 for(const v of [rampFront,rampBack]){
  face([[rampStart,v,.023],[rampEnd,v,.023],[rampEnd,v,porch]],steps);
  const end=rampEnd+.86,railH=u=>.94+porch*(rampStart-u)/(rampStart-rampEnd);
  rail(end,v,railH(end),rampStart,v,railH(rampStart),.036,dark);
  rail(end,v,railH(end)-.36,rampStart,v,railH(rampStart)-.36,.026,dark);
  for(let i=0;i<=6;i++){
   const u=end+(rampStart-end)*i/6;
   rail(u,v,railH(u)-.94,u,v,railH(u),.032,dark);
  }
 }
 const [pw,pn,pe,pb]=site.plaque,px=(pw+pe)/2;
 block(px,(pn+pb)/2,.71,pe-pw,1.42,pb-pn,bricks);
 block(px,pn-.026,.81,pe-pw-.16,1.02,.068,gold);
 face([[pe-.12,pn-.066,.34],[pw+.12,pn-.066,.34],[pw+.12,pn-.066,1.28],[pe-.12,pn-.066,1.28]],plaque,[[0,0],[1,0],[1,1],[0,1]]);
 // Forked trunks and irregular clusters create the mature street-side grove.
 // Use one shared crown mesh and four tonal variations for all eight trees.
 const crown=new T.IcosahedronGeometry(1,1),twig=new T.CylinderGeometry(1,1,1,8);
 const leafCard=new T.PlaneGeometry(1,1),axis=new T.Vector3(0,1,0);
 const spray=(u,v,y,w,h,yaw)=>add(leafCard,sprays,xyz([u,v,y]),new T.Quaternion().setFromAxisAngle(axis,yaw),new T.Vector3(w,h,1));
 const crownPos=crown.attributes.position;
 for(let i=0;i<crownPos.count;i++){
  const x=crownPos.getX(i),y=crownPos.getY(i),z=crownPos.getZ(i);
  const rr=1+.115*Math.sin(13*x+5*z)*Math.cos(6*y+z);
  crownPos.setXYZ(i,x*rr,y*rr,z*rr);
 }
 crown.computeVertexNormals();
 const leaf=(u,v,y,rx,ry,rz,shade)=>add(crown,greens[shade],xyz([u,v,y]),unit,new T.Vector3(rx,ry,rz));
 function limb(u,v,y,eu,ev,ey,r){
  const p=xyz([u,v,y]),tip=xyz([eu,ev,ey]),d=tip.clone().sub(p);
  const q=new T.Quaternion().setFromUnitVectors(new T.Vector3(0,1,0),d.clone().normalize());
  add(twig,bark,p.add(tip).multiplyScalar(.5),q,new T.Vector3(r,d.length(),r));
 }
 for(const [u,v,cy,spread,tall,trunk,seed] of site.trees){
  const r=seeded(seed),lean=(r()-.5)*.60,leanV=(r()-.5)*.68,split=cy*.36;
  const front=v<8,arms=front?8:6;
  limb(u,v,0,u+lean,v+leanV,split,trunk);
  for(let j=0;j<arms;j++){
   const a=j*2.39996+r()*.37,radius=spread*(.40+r()*.25);
   const bx=u+radius*.43*Math.cos(a),bz=v+radius*.43*Math.sin(a),by=cy*(.56+r()*.10);
   const ex=u+radius*Math.cos(a),ez=v+radius*Math.sin(a),ey=cy+tall*(.27+r()*.12)*Math.sin(j*1.71);
   limb(u+lean,v+leanV,split,bx,bz,by,trunk*.48);
   limb(bx,bz,by,ex,ez,ey-.35,trunk*.23);
   leaf(ex,ez,ey,spread*.48,tall*(.50+r()*.12),spread*.49,j%3);
   for(let k=0;k<3;k++){
    const az=a+(k-1)*1.2+.11,rho=spread*.28,dx=rho*Math.cos(az),dz=rho*Math.sin(az);
    leaf(ex+dx,ez+dz,ey+tall*(.08+r()*.22),spread*.29,tall*.33,spread*.29,(j+k+1)%4);
   }
  }
  // Low, asymmetric boughs spread toward the sidewalk. Translucent gaps
  // around crooked twigs soften the boundary between branches and foliage.
  if(front){
   for(let j=0;j<9;j++){
    const a=j*2.39996+r()*.45,len=spread*(.49+.39*r()),dx=Math.cos(a)*len,dz=Math.sin(a)*len;
    const low=cy-tall*(.30+r()*.54),cu=u+dx,cv=v+dz;
    const bx=u+dx*.52,bv=v+dz*.53;
    limb(u+lean,v+leanV,split+r()*.6,bx,bv,low+.68,trunk*.29);
    limb(bx,bv,low+.68,cu,cv,low-.12,trunk*.13);
    leaf(cu,cv,low,spread*(.25+r()*.15),tall*(.20+r()*.17),spread*.30,j%3);
    for(let k=0;k<5;k++){
     const az=a+(k-2)*.68,rho=spread*(.21+r()*.15),uu=cu+Math.cos(az)*rho,vv=cv+Math.sin(az)*rho;
     spray(uu,vv,low-(.16+r()*.69),1.80+r()*.75,1.94+r()*.62,az);
    }
   }
   for(let j=0;j<26;j++){
    const a=j*2.39996,rho=spread*(.81+.17*r());
    spray(u+Math.cos(a)*rho,v+Math.sin(a)*rho,cy+tall*(r()-.37),2.08+r()*.71,1.70+r()*.69,a+.48);
   }
  }
  leaf(u+.15,v,cy+tall*.45,spread*.59,tall*.51,spread*.57,2);
 }
 for(const side of [-1,1]){
  const u=side*6.05;
  flat(u-1.12,5.5,u+1.12,7.09,.028,soil);
  for(let j=0;j<6;j++){
   const x=u+Math.sin(j*2.4)*.9,v=6.33+Math.cos(j*2.4)*.44;
   leaf(x,v,.48,.56,.54,.49,j%3);
  }
 }
 crown.dispose();twig.dispose();leafCard.dispose();
}
