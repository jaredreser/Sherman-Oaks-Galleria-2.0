import {buildMotorInn} from './motor-inn.mjs';
import {buildFreeway} from './freeway.mjs';
import {lowerOpening,parkingDriveCut,parkingDrive} from './lower-plaza-plan.mjs';
import * as T from './vendor/three.module.min.js';
import {buildRobinsonsFront} from './robinsons-front.mjs';
import {buildExecutiveTower} from './valley-executive.mjs';
import {SCALE,RISE} from './plan.mjs';
import {buildNorthArrival} from './north-parking.mjs';
import {boulevard,anchorBounds,anchorWalls,plazaBounds,plazaLink,plazaStairs,districtBuildings,rectOutline,streetCars,streetTrees} from './district-plan.mjs';

export function buildExterior({freewayScenery,original,renovated,material,box,panel,beam,cylinder,shape,sign,add,at,quad,cream,trim,wood,black,glow,tiles}){
 const white=material('enamel cladding',0xebe4d4), buff=material('precast limestone',0xcebda6);
 const curb=material('sidewalk concrete',0xd5c8b1),joint=material('pavement seams',0xa79d89);
 const rubber=material('road tires',0x222522),metal=material('streetlight aluminum',0x919d9b,{metalness:.38,roughness:.44});
 const gold=material('traffic paint',0xe5b04b),paint=material('crosswalk paint',0xe7e0cb);
 const bronze=material('bronze mullions',0x524f48,{roughness:.43,metalness:.25});
 const clay=material('planter bricks',0xb79073), green=material('planted strips',0x778363);
 const iron=material('signal housings',0x343d38), scarlet=material('red signal',0xda533b,{emissive:0x8d1d13});
 const goGreen=material('green signal',0x75c49c,{emissive:0x30805b});
 let state=1981;const rnd=()=>((state=Math.imul(state,1664525)+1013904223>>>0)/4294967296);
 const slab=(bounds,top,h,mat)=>{const [w,n,e,s]=bounds;box([(w+e)/2,(n+s)/2],top-h/2,(e-w)*SCALE,h,(s-n)*SCALE,mat)};
 function canvasMap(w,h,paintFn){const c=document.createElement('canvas');c.width=w;c.height=h;paintFn(c.getContext('2d'),w,h);
  const tex=new T.CanvasTexture(c);tex.colorSpace=T.SRGBColorSpace;tex.anisotropy=4;return tex;}
 const asphaltMap=canvasMap(128,128,(ctx,w,h)=>{
  ctx.fillStyle='#626767';ctx.fillRect(0,0,w,h);
  for(let i=0;i<3300;i++){const v=Math.round(66+rnd()*65);ctx.fillStyle='rgb('+v+','+(v+3)+','+(v+3)+')';ctx.fillRect(rnd()*w,rnd()*h,1,1);}
 });
 asphaltMap.wrapS=asphaltMap.wrapT=T.RepeatWrapping;asphaltMap.repeat.set(.31,.31);
 const asphalt=material('weathered asphalt',0xffffff,{map:asphaltMap});
 const glassMap=canvasMap(256,128,(ctx,w,h)=>{
  const sky=ctx.createLinearGradient(0,0,0,h);sky.addColorStop(0,'#263e4c');sky.addColorStop(.56,'#608192');sky.addColorStop(.79,'#84999a');sky.addColorStop(.81,'#525e57');sky.addColorStop(1,'#343f40');
  ctx.fillStyle=sky;ctx.fillRect(0,0,w,h);
  for(let x=0;x<w;x+=16){ctx.fillStyle='rgba(213,216,194,'+(.025+rnd()*.13)+')';ctx.fillRect(x,0,14,h);}
 });
 const smoked=material('reflective office glass',0xe6dfd4,{map:glassMap,roughness:.3,metalness:.17});
 const dark=material('lobby glazing',0x374651,{roughness:.35,metalness:.20}), sill=material('window shadow reveal',0x70726a);
 function lettering(a,b,y,h,label,{ink='#34342f',face='bold 80px Georgia',paper,wordWidth}={}){
  const tex=canvasMap(1024,128,(ctx,w,hh)=>{if(paper){ctx.fillStyle=paper;ctx.fillRect(0,0,w,hh)}
   ctx.fillStyle=ink;ctx.font=face;ctx.textAlign='center';ctx.textBaseline='middle';
   ctx.translate(w/2,hh*.53);
   if(wordWidth){
    ctx.scale(w*wordWidth/ctx.measureText(label).width,1);
    ctx.fillStyle='#ac9e90';ctx.fillText(label,1.6,3);ctx.fillStyle=ink;
   }
   ctx.fillText(label,0,0,w*.95);});
  const mat=new T.MeshBasicMaterial({map:tex,transparent:true,alphaTest:.08,side:T.FrontSide,depthWrite:false,toneMapped:false});
  const p=at(a,y),q=at(b,y),g=new T.PlaneGeometry(p.distanceTo(q),h);
  const angle=-Math.atan2(q.z-p.z,q.x-p.x);add(g,mat,p.add(q).multiplyScalar(.5),new T.Quaternion().setFromAxisAngle(new T.Vector3(0,1,0),angle));g.dispose();
 }
 const terrain=[-1250,-1250,1350,1400];
 shape(rectOutline(terrain),[lowerOpening,parkingDriveCut],-.19,green);
 const [vn,vs]=boulevard.ventura,[sw,se]=boulevard.sepulveda;
 shape(rectOutline([-1250,vn,1350,vs]),[],-.111,asphalt);
 shape(rectOutline([sw,-1250,se,vn]),[],-.111,asphalt);shape(rectOutline([sw,vs,se,1400]),[],-.111,asphalt);
 // Keep the four pedestrian corners separate so the intersection remains fully open.
 const urbanLots=[[-132,-165,sw,vn],[se,-165,850,vn],[-132,vs,sw,798],[se,vs,850,798]];
 urbanLots.forEach((b,i)=>{
  if(i===0)shape(rectOutline(b),[lowerOpening,parkingDriveCut],-.006,curb);
  else slab(b,-.006,.12,curb);
 });
 // Expansion joints and concrete gutter on both boulevards.
 for(const z of [vn,vs])for(const [w,e] of [[-132,sw],[se,850]]){
  const dir=z===vn?-1:1;
  const runs=w>=0?[[w,e]]:z===vn?[[w,-94],[-52,e]]:[[w,-94],[-80,e]];
  for(const [lo,hi] of runs)panel([lo,z+dir*.45],[hi,z+dir*.45],-.055,.11,.22,buff);
  for(let x=w+8;x<e;x+=10)if(runs.some(([lo,hi])=>x>lo&&x<hi))panel([x,z+dir],[x,z+dir*10],.001,.006,.021,joint);
 }
 for(const x of [sw,se])for(const [n,s] of [[-165,vn],[vs,798]]){
  const dir=x===sw?-1:1;
  const runs=x===sw&&n===-165?[[-158,-127],[-100,s]]:[[n,s]];
  for(const [lo,hi] of runs)panel([x+dir*.45,lo],[x+dir*.45,hi],-.055,.11,.22,buff);
  for(let z=n+8;z<s;z+=10)panel([x+dir,z],[x+dir*10,z],.001,.006,.021,joint);
 }
 const stripe=(a,b,width,m)=>panel(a,b,-.102,.012,width,m);
 for(const z of [566.8,570]){stripe([-1190,z],[425,z],.10,gold);stripe([576,z],[1290,z],.10,gold)}
 for(const x of [499.2,502.2]){stripe([x,-1190],[x,490],.10,gold);stripe([x,648],[x,1340],.10,gold)}
 for(let x=-900;x<1300;x+=37)if(x+14<422||x>581)for(const z of [548,588])stripe([x,z],[x+14,z],.13,paint);
 for(let z=-900;z<1340;z+=37)if(z+14<489||z>650)for(const x of [482,521])stripe([x,z],[x,z+14],.13,paint);
 for(const x of [440,553])for(let z=vn+2;z<vs-2;z+=6)stripe([x,z],[x+11,z],.83,paint);
 for(const z of [506,620])for(let x=sw+2;x<se-2;x+=6)stripe([x,z],[x,z+11],.83,paint);
 stripe([426,570],[426,vs-2],.52,paint);stripe([579,vn+2],[579,567],.52,paint);
 stripe([sw+2,490],[499,490],.5,paint);stripe([503,649],[se-2,649],.5,paint);

 freewayScenery(()=>{
  // West access street between the mall and the freeway. Interrupt the
  // sidewalk and curb at the west-facing garage mouths.
  const drive=parkingDrive;
  shape(rectOutline([-78,-159,-52,vn]),[],.008,asphalt);
  for(const [n,s] of [[-158,-128],[-106,drive.north],[drive.south,vn-3]]){
   slab([-52,n,-49.7,s],.091,.09,curb);
   panel([-52,n],[-52,s],.05,.09,.12,buff);
  }
  for(const [n,s] of [[-158,-60],[-27,vn-3]])slab([-81,n,-78,s],.091,.09,curb);
  for(let z=-145;z<vn-11;z+=27){
   if(z>drive.north-12&&z<drive.south||z< -105&&z> -134)continue;
   panel([-65,z],[-65,z+9],.017,.01,.10,gold);
  }
  panel([-64.4,-151],[-53,-151],.022,.012,.30,paint);
  panel([-77,vn-4],[-65.6,vn-4],.022,.012,.30,paint);
  // Garage thresholds are short concrete aprons, both flush with the street.
  slab([-52,-128,-48,-106],.021,.020,curb);
  for(const [z1,z2,caption] of [[-128,-106,'NORTH PARKING'],[drive.north,drive.south,'LOWER PARKING']]){
   const x=z1<0?-49:drive.cover-.5,z=(z1+z2)/2;
   const y=z1<0?3.23:.16;
   panel([x,z1],[x,z2],y,.57,.17,iron);
   sign([x-.35,z1],[x-.35,z2],y,.49,caption,7);
   // A roadside blade faces drivers approaching from Ventura.
   box([-49,z2+2.7],1.12,.09,2.24,.09,metal);
   panel([-53,z2+2.7],[-45,z2+2.7],2.03,.48,.075,iron);
   sign([-53,z2+2.86],[-45,z2+2.86],2.03,.42,caption+'  →',7);
  }
 });
 // Ground-level Robinson's vestibule and the projecting, mostly solid white frontage.
 const roof=3*RISE+.95;
 shape(rectOutline(anchorBounds),[],.004,tiles);
 slab(anchorBounds,roof,.50,white);slab(anchorBounds,4.48,.16,cream);
 for(const [a,b] of anchorWalls){
  if(a[1]===501&&b[1]===501)continue;
  panel(a,b,roof/2,roof,.34,white);
 }
 // The directory drawings terminate at the department store, where the shell continues.
 panel([187,425],[213,425],(roof+3.65)/2,roof-3.65,.34,white);
 for(const [w,e] of [[55,173],[224,301]])panel([w,501],[e,501],roof/2,roof,.40,white);
 panel([173,501],[224,501],(roof+12.0)/2,roof-12.0,.40,white);
 for(const [w,e] of [[173,193],[207,224]])panel([w,501],[e,501],1.65,3.3,.15,dark);
 panel([173,501],[224,501],7.2,7.95,.18,smoked);
 // Triangular spandrels follow the sloping jambs of the Robinson's glass entry.
 for(const [a,b,c] of [[[173,3.32],[181,3.32],[173,11.2]],[[218,11.2],[224,11.2],[224,3.32]]]){
  const va=at([a[0],501.45],a[1]),vb=at([b[0],501.45],b[1]),vc=at([c[0],501.45],c[1]);
  quad([va,vb,vc,vc],white);
 }
 for(const xx of [174,184,195,206,217])beam([xx,501.45],3.28,[xx+5.3,501.45],11.16,.075,trim,true);
 panel([173,501.5],[224,501.5],7.16,.08,.09,trim);
 for(const xx of [174,184,193,207,216,224])box([xx,501.3],1.64,.13,3.28,.16,trim);
 panel([173,501.4],[224,501.4],3.3,.16,.22,trim);
 for(const [w,e] of [[58,173],[224,299]])for(const y of (e===299?[4.1,12.26]:[4.1,12.26,14.8]))panel([w,501.68],[e,501.68],y,.055,.08,buff);
 slab([223,498,300,505],11.85,6.75,white);
 lettering([228,502.12],[297,502.12],14.24,2.83,'Robinson’s',{ink:'#332e2c',face:'italic bold 107px Georgia, serif',wordWidth:.76});
 sign([188,430],[212,430],3.05,.56,'VENTURA BOULEVARD',1);
 sign([211,495],[189,495],3.0,.54,'GALLERIA  •  ATRIUM',1);
 buildRobinsonsFront({material,box,beam,cylinder,add,at,canvasMap,wood,trim,metal,iron,black,glow,cream,white,buff});
 // The raised plaza has an at-grade mall door on level two and stairs down to Ventura.
 for(const r of [plazaBounds,plazaLink])slab(r,RISE,RISE+.02,buff);
 for(let i=0;i<26;i++){
  const [w,n,e,s]=plazaStairs,z0=n+(s-n)*i/26,z1=n+(s-n)*(i+1)/26;
  const h=RISE*(1-i/26);slab([w,z0,e,z1],h,h+.02,curb);panel([w,z1],[e,z1],h-.035,.06,.06,trim);
 }
 for(const x of [309,321.5,334]){beam([x,462],RISE+.92,[x,501],.92,.042,trim);
  for(const f of [0,.33,.66,1]){const p=[x,462+39*f],h=RISE*(1-f);beam(p,h,p,h+.92,.035,trim);}}
 for(const [a,b] of [[[305,176],[305,196]],[[305,212],[305,462]],[[340,176],[340,462]],[[305,176],[340,176]],[[305,462],[309,462]],[[334,462],[340,462]],[[279.9,210],[305,212]],[[274.4,198],[305,196]]])panel(a,b,RISE+.40,.81,.21,cream);
 for(let z=250;z<=430;z+=55){
  for(const x of [309,336]){cylinder([x,z],RISE+.32,.51,.62,clay,true);cylinder([x,z],RISE+.64,.45,.07,green,true);}
  beam([311,z+6],RISE,[311,z+6],RISE+2.4,.055,metal);cylinder([311,z+6],RISE+2.61,.22,.42,glow,true);
 }
 // A few full-height office masses communicate the different corners of the junction.
 function office(b){
  const [w,n,e,s]=b.bounds,floors=b.floors;
  const valley=b.id==='valley',union=b.id==='union',tower=b.id==='imperial',fh=tower?3.10:union?3.03:3.63;
  const recess=valley||union?7:3;
  slab([w+recess,n+recess,e-recess,s-recess],fh,.98*fh,dark);
  for(const z of [n+2,s-2])for(let x=w+3;x<e;x+=19)box([x,z],fh/2,.43,fh,.45,white);
  for(let f=1;f<floors;f++){
   const y=f*fh;slab(b.bounds,y+.52,.72,valley?metal:white);
   slab([w+.6,n+.6,e-.6,s-.6],y+fh-.22,fh-.73,smoked);
   for(const z of [n,s])for(let x=w+5;x<e;x+=valley?6:13)box([x,z],y+fh*.52,.085,fh-.68,.12,valley?trim:bronze);
   if(union||valley)for(const x of [w,e])for(let z=n+5;z<s;z+=11)box([x,z],y+fh*.52,.16,fh-.64,.08,trim);
   if(!valley&&!union&&!tower)slab(b.bounds,y+1.22,.74,white);
  }
  slab(b.bounds,floors*fh,.62,white);
  if(tower)lettering([w+9,s+.2],[e-9,s+.2],floors*fh-.3,1.9,'I M P E R I A L   B A N K',{face:'bold 76px Georgia'});
  if(valley)lettering([e-8,n-.4],[e-64,n-.4],fh+.27,.74,'15300  VENTURA',{face:'bold 82px Arial'});
  if(union)lettering([w-.4,n+7],[w-.4,s-8],fh+.29,.8,'UNION BANK PLAZA',{face:'bold 78px Arial'});
  if(valley||union||tower)slab([w+8,n+11,w+(e-w)*.43,n+(s-n)*.48],floors*fh+1.08,1.08,sill);
 }
 function parking(b,slatted){
  const [w,n,e,s]=b.bounds,r=slatted?15:0;
  const outline=[[w,n],[e-r,n]];
  for(let j=0;j<=8;j++){const theta=-Math.PI/2+j*Math.PI/16;outline.push([e-r+r*Math.cos(theta),n+r+r*Math.sin(theta)])}
  outline.push([e,s],[w,s]);
  for(let f=0;f<b.floors;f++){
   const y=.35+f*2.75;shape(outline,[],y,curb);
   for(let i=0;i<outline.length;i++){const a=outline[i],q=outline[(i+1)%outline.length];panel(a,q,y+.25,.65,.28,white);}
   for(let x=w+5;x<e-3;x+=18)for(const z of [n+4,s-4])box([x,z],y+1.30,.42,2.6,.42,cream);
  }
  if(slatted){
   const h=b.floors*2.75-.65;
   for(let i=0;i<outline.length;i++){const a=outline[i],q=outline[(i+1)%outline.length];const steps=Math.ceil(Math.hypot(q[0]-a[0],q[1]-a[1])*.42);
    for(let j=0;j<steps;j++){const f=j/steps;box([a[0]+(q[0]-a[0])*f,a[1]+(q[1]-a[1])*f],h/2+.32,.145,h,.22,wood);}}
  }
 }
 for(const b of districtBuildings){
  if(b.id==='motor-inn-wing')continue; // Drawn with the motor inn and its covered court entrance.
  if(b.id==='motor-inn-777'){
   buildMotorInn({canvasMap,material,slab,box,beam,panel,add,at,quad,iron,white,wood,curb,dark,paint});continue;
  }
  if(b.id==='valley-executive'){
   buildExecutiveTower(b,{material,canvasMap,add,at,shape,panel,box,lettering,trim,dark});continue;
  }
  if(b.id==='executive-garage'){
   // Open parking decks sit behind the shaft on its Dickens Street side.
   const ring=b.outline,[w,n,e,s]=b.bounds;
   slab([w+(e-w)*.35,n+18,e-10,s-10],b.floors*2.8-.25,b.floors*2.8-.25,sill);
   for(let i=0;i<b.floors;i++){
    const y=(i+1)*2.8;shape(ring,[],y,curb);
    ring.forEach((p,k)=>{
     const end=ring[(k+1)%ring.length];panel(p,end,y+.23,.72,.28,buff);
     const columns=Math.ceil(Math.hypot(p[0]-end[0],p[1]-end[1])*SCALE/7);
     for(let j=0;j<columns;j++)box([p[0]+(end[0]-p[0])*j/columns,p[1]+(end[1]-p[1])*j/columns],y-1.4,.42,2.8,.42,buff);
    });
   }
   continue;
  }
  if(b.id==='garage'){parking(b,true);continue}
  if(b.id==='may'||b.id==='north-garage'){
   buildNorthArrival(b.id,{sign,at,quad,beam,slab,box,panel,cylinder,lettering,material,white,buff,curb,iron,asphalt,paint,gold,glow,bronze,smoked,wood,tiles,cream,metal,rise:RISE});
   continue;
  }
  office(b);
 }
 // The pylon outside the corner office is visible in contemporary imagery.
 const poleBlue=material('galleria violet',0x34427d),poleRed=material('pylon coral',0xc24c37),yellow=material('pylon ochre',0xf1aa3d);
 // Both street-facing panels sit proud of the case. The thinner, side-mounted
 // uprights and their crossarms stay strictly between the two lettered planes.
 const bladeCenter=[438,503],bladeYaw=Math.PI/6,bladeWidth=8.10,bladeHeight=3.48;
 const bladePoint=(u,v)=>[bladeCenter[0]+(Math.cos(bladeYaw)*u+Math.sin(bladeYaw)*v)/SCALE,
  bladeCenter[1]+(-Math.sin(bladeYaw)*u+Math.cos(bladeYaw)*v)/SCALE];
 box(bladePoint(-4.62,0),5.18,.52,10.36,.32,poleBlue,bladeYaw);
 box(bladePoint(-5.04,0),3.93,.20,7.86,.21,poleRed,bladeYaw);
 for(const y of [4.96,6.84])box(bladePoint(-4.20,0),y,1.40,.15,.19,bronze,bladeYaw);
 const signHeight=5.90,caseDepth=.58;
 box(bladeCenter,signHeight,bladeWidth+.16,bladeHeight+.16,caseDepth,yellow,bladeYaw);
 const streetFace=canvasMap(1280,512,(g,w,h)=>{
  g.fillStyle='#efb248';g.fillRect(0,0,w,h);
  g.strokeStyle='#ac5036';g.lineWidth=8;g.strokeRect(11,11,w-22,h-22);
  g.fillStyle='#482534';g.textAlign='center';g.textBaseline='alphabetic';
  g.font='bold 124px Arial';g.fillText('Sherman Oaks',w/2,164,w*.90);
  g.font='bold 278px Georgia';g.fillText('Galleria',w/2,425,w*.93);
 });
 const faceMat=new T.MeshBasicMaterial({map:streetFace,toneMapped:false});
 const faceGeo=new T.PlaneGeometry(bladeWidth,bladeHeight);
 for(const side of [-1,1]){
  const turn=new T.Quaternion().setFromAxisAngle(new T.Vector3(0,1,0),bladeYaw+(side===1?0:Math.PI));
  add(faceGeo,faceMat,at(bladePoint(0,side*(caseDepth/2+.012)),signHeight),turn);
 }
 faceGeo.dispose();
 // Trees give the sidewalk scale. Crowns use seeded lobes in a single material batch.
 const bark=material('street tree bark',0x6f6354);
 const greens=[0x3a5844,0x526b46,0x5e774b,0x748653].map((v,i)=>material('street crown '+i,v));
 const crown=new T.IcosahedronGeometry(1,1),q=new T.Quaternion(),ellipsoid=(p,y,scale,mat)=>add(crown,mat,at(p,y),q,new T.Vector3(...scale));
 function shade(p,y,w,d){
  const mat=shade.material||(shade.material=material('canopy shade',0xa99e87));
  const g=new T.CircleGeometry(1,24);g.rotateX(-Math.PI/2);add(g,mat,at(p,y),q,new T.Vector3(w,1,d));g.dispose();
 }
 // Globe clusters, trees and benches line the public second-story promenade.
 for(const z of [193,238,291,345,398,447]){
  const x=z%2?332:309,mid=[x,z];
  cylinder(mid,RISE+.32,.64,.64,clay,true);cylinder(mid,RISE+.65,.55,.06,green,true);
  cylinder(mid,RISE+1.6,.09,2.0,bark);
  for(let j=0;j<12;j++){
   const a=j*2.4,rr=.45+rnd()*.44;
   const tip=[x+Math.cos(a)*rr*2.8,z+Math.sin(a)*rr*2.8];
   if(j<4)beam(mid,RISE+1.9,tip,RISE+3.4,.056,bark);
   ellipsoid(tip,RISE+3.12+rnd()*.95,[.7+rnd()*.27,.64+rnd()*.52,.75+rnd()*.24],greens[j%4]);
  }
  const bp=[x===332?309:336,z-7];
  box(bp,RISE+.42,.56,.13,1.7,wood);box(bp,RISE+.19,.27,.38,1.2,bronze);
 }
 for(const z of [195,256,311,366,421]){
  const p=[335,z];beam(p,RISE,p,RISE+2.85,.06,metal);
  for(const side of [-1,1]){const end=[335+side*1.1,z];beam(p,RISE+2.28,end,RISE+2.53,.042,metal);ellipsoid(end,RISE+2.75,[.21,.23,.21],glow);}
  ellipsoid(p,RISE+3.04,[.24,.27,.24],glow);
 }
 for(const [x,z] of streetTrees){
  shade([x+1,z-1],.005,2.05,1.8);slab([x-3,z-3,x+3,z+3],.010,.018,green);const h=3.35+rnd()*.8;
  cylinder([x,z],h/2,.17,h,bark);
  for(let j=0;j<10;j++){const a=j*2.4,rr=.6+rnd(),p=[x+Math.cos(a)*rr*3.2,z+Math.sin(a)*rr*3.2];
   const cy=h+.35+rnd()*1.85;if(j<4)beam([x,z],h*.64,p,cy,.077,bark);
   ellipsoid(p,cy,[1.05+rnd()*.66,1.1+rnd()*.67,1.1+rnd()*.56],greens[j%4]);
   for(let twig=0;twig<4;twig++){const az=twig*1.57+j,tip=[p[0]+Math.cos(az)*2.35,p[1]+Math.sin(az)*2.35];
    ellipsoid(tip,cy+.40+rnd()*.32,[.48+rnd()*.29,.48+rnd()*.3,.55+rnd()*.31],greens[(j+twig)%4]);}}
 }
 // Stationary early-1980s sedan shapes keep both marked crossings clear.
 const bodies=[0xcfbd8a,0x8d503e,0x7696a1,0xdbd7bd].map((v,i)=>material('sedan '+i,v,{roughness:.44,metalness:.22}));
 const tire=new T.CylinderGeometry(.32,.32,.18,12);tire.rotateX(Math.PI/2);
 for(const car of streetCars){
  const [x,z]=car.p,yaw=car.angle,c=Math.cos(yaw),sn=Math.sin(yaw),color=bodies[car.tint];
  const pt=(u,v)=>[x+(c*u+sn*v)/SCALE,z+(-sn*u+c*v)/SCALE];
  box(pt(0,0),.54,4.72,.63,1.75,color,yaw);box(pt(-.22,0),1.03,2.44,.63,1.55,smoked,yaw);box(pt(-.22,0),1.38,2.49,.10,1.60,color,yaw);
  for(const side of [-1,1]){box(pt(side*2.33,0),.38,.12,.14,1.75,metal,yaw);
   for(const v of [-.64,.64])box(pt(side*2.37,v),.61,.045,.17,.33,side>0?glow:scarlet,yaw);
   box(pt(-.32,side*.79),1.04,.085,.56,.05,metal,yaw);
   for(const u of [-1.43,1.43])add(tire,rubber,at(pt(u,side*.83),.22),new T.Quaternion().setFromAxisAngle(new T.Vector3(0,1,0),yaw));}
 }
 // The long view out of the west portal ends on a small residential block.
 // Reuse the street materials, with a few simple rooflines and tree crowns.
 freewayScenery(()=>{
  shape(rectOutline([-565,-180,-300,-158]),[],.018,asphalt);
  for(const [x,z,h,w] of [[-330,-207,3.1,38],[-385,-216,4.4,47],[-363,-118,3.5,41],[-440,-131,3.2,48]]){
   const d=12,ridge=h+1.25,gable=z< -169?1:-1;
   slab([x-w/2,z-d,x+w/2,z+d],h,h,buff);
   for(const side of [-1,1]){
    const eave=z+side*(d+2);
    const pts=[at([x-w/2-1,eave],h),at([x+w/2+1,eave],h),at([x+w/2+1,z],ridge),at([x-w/2-1,z],ridge)];
    quad(side===1?pts:pts.reverse(),clay);
   }
   for(const dx of [-.26,0,.26])box([x+dx*w,z+gable*(d+.16)],h*.50,1.45,1.10,.12,smoked);
   for(const side of [-1,1]){
    const tree=[x+w*.52,z+side*9];cylinder(tree,2.1,.13,4.2,bark);
    ellipsoid(tree,4.4,[2.05,2.45,2.1],greens[side===1?2:0]);
   }
  }
 });
 tire.dispose();crown.dispose();
 function signal(x,z,dx,dz,street){
  const p=[x,z],tip=[x+dx*37,z+dz*37];
  beam(p,0,p,5.9,.104,metal);beam(p,5.82,tip,5.52,.12,metal,true);
  for(const k of [.76,1]){
   const h=[x+(tip[0]-x)*k,z+(tip[1]-z)*k];box(h,4.98,.47,1.2,.46,iron);
   for(let j=0;j<3;j++){
    const a=[h[0]+(dx?0:1)*.78,h[1]+(dz?0:1)*.78];box(a,5.32-j*.34,.25,.23,.10,j===(dx?0:2)?(dx?scarlet:goGreen):black,dx?0:Math.PI/2);
   }
  }
  const label=street==='VENTURA BLVD'?'Ventura Blvd':'Sepulveda Blvd';
  sign([x-6,z+.7],[x+6,z+.7],4.1,.48,label,7);
 }
 signal(457,523,1,0,'VENTURA BLVD');signal(546,614,-1,0,'VENTURA BLVD');signal(545,523,0,1,'SEPULVEDA BLVD');signal(457,615,0,-1,'SEPULVEDA BLVD');
 for(const [x,z] of [[148,524],[266,615],[381,524],[555,275],[451,152],[699,615]]){
  const p=[x,z],a=[x+5,z+6],b=[x+7,z+8];beam(p,0,p,6.6,.09,metal);beam(p,6.6,a,7.18,.075,metal);beam(a,7.18,b,7.2,.07,metal);box(b,7.12,.58,.18,.32,sill);
 }
 freewayScenery(()=>buildFreeway({add,slab,box,panel,beam,shape,at,quad,asphalt,curb,buff,joint,iron,metal,gold,paint,glow,green,clay,scarlet,bronze,original,renovated}));
 // Background frontage and ridge profiles provide depth past the walkable block.
 for(const [x,z,w,d,h] of [[-355,696,64,60,6],[-445,760,120,85,8],[-508,665,152,96,6],[875,446,120,81,9],[1035,411,140,80,8],[874,677,100,72,6],[1043,674,162,80,11],[318,873,150,88,8],[596,1040,130,77,6]]){
  const x0=x-w/2,x1=x+w/2,z0=z-d/2,z1=z+d/2;slab([x0,z0,x1,z1],h,h,clay);
  slab([x0-1,z0-1,x1+1,z1+1],h+.12,.35,white);
  panel([x0+3,z0-.5],[x1-3,z0-.5],1.83,2.11,.18,smoked);
  panel([x0+3,z1+.5],[x1-3,z1+.5],1.83,2.11,.18,smoked);
 }
 // Low layers of foothills close the long views beyond the modeled blocks.
 const hills=[0xa5b2a0,0x929e8e,0x858f76].map((v,i)=>material('distant ridgeline '+i,v,{side:T.DoubleSide}));
 for(let layer=0;layer<3;layer++){
  const r=4300-layer*800,base=20-layer*7,points=[];
  for(let i=0;i<=120;i++){
   const a=(i%120)/120*Math.PI*2,rolling=24*Math.sin(3*a+.7)+14*Math.sin(8*a+layer)+8*Math.cos(17*a)+4*Math.sin(36*a);
   const height=base+95*Math.max(0,Math.cos(a-.12))+(24+rolling)*(.65+.35*Math.cos(a));points.push([at([360+r*Math.sin(a),385+r*Math.cos(a)],height),at([360+r*Math.sin(a),385+r*Math.cos(a)],-3)]);
  }
  for(let i=1;i<points.length;i++)quad([points[i-1][0],points[i][0],points[i][1],points[i-1][1]],hills[layer]);
 }
}
