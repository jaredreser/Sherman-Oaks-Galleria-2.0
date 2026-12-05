import * as T from './vendor/three.module.min.js';
import {venturaYaw} from './road-grid.mjs';
import {casaDeCadillac as site} from './casa-de-cadillac-plan.mjs';
import {buildCadillacDisplayCars} from './cadillac-display-cars.mjs';

// Both original signs are raised metal letters. The roof signature has wide,
// low loops that share a ruled baseline; the tall fin uses condensed capitals.
function outline(points){return new T.Shape(points.map(([x,y])=>new T.Vector2(x,y)))}
function roofLetters(){
 const C=new T.Shape();
 C.moveTo(1.85,1.13);C.bezierCurveTo(1.24,1.20,.58,1.10,.17,.61);
 C.bezierCurveTo(-.17,.19,.00,.035,.29,.035);C.lineTo(1.20,.035);C.lineTo(1.24,.15);
 C.lineTo(.35,.15);C.bezierCurveTo(.08,.15,.21,.41,.37,.61);C.bezierCurveTo(.71,1.00,1.29,1.06,1.81,.99);C.closePath();
 function bowl(ascender){
  const s=new T.Shape();s.moveTo(.02,.055);s.bezierCurveTo(.06,.30,.33,.82,1.24,.84);
  if(ascender){s.lineTo(1.34,1.13);s.lineTo(1.55,1.13);s.lineTo(1.15,.045)}
  else{s.lineTo(1.41,.84);s.lineTo(1.10,.045)}
  s.closePath();const h=new T.Path();h.moveTo(.22,.16);h.lineTo(.93,.16);h.lineTo(1.20,.68);
  h.bezierCurveTo(.69,.67,.35,.46,.22,.16);h.closePath();s.holes.push(h);return s;
 }
 const s=new T.Shape();s.moveTo(.02,.07);s.lineTo(.47,.25);s.lineTo(.91,.73);s.lineTo(1.13,.83);
 s.lineTo(1.31,.42);s.bezierCurveTo(1.40,.17,1.36,.05,1.18,.04);s.lineTo(.94,.04);s.lineTo(1.05,.15);
 s.bezierCurveTo(1.23,.15,1.23,.24,1.20,.36);s.lineTo(1.04,.64);s.lineTo(.58,.20);s.lineTo(.24,.065);s.closePath();
 const e=new T.Shape();e.moveTo(.02,.045);e.bezierCurveTo(.10,.40,.53,.80,1.24,.82);e.lineTo(1.37,.81);e.lineTo(1.18,.38);
 e.lineTo(.45,.38);e.lineTo(.27,.15);e.lineTo(1.12,.15);e.lineTo(1.06,.045);e.closePath();
 const eye=new T.Path();eye.moveTo(.58,.49);eye.lineTo(1.03,.49);eye.lineTo(1.12,.68);eye.bezierCurveTo(.88,.69,.68,.59,.58,.49);eye.closePath();e.holes.push(eye);
 const c=new T.Shape();c.moveTo(.02,.04);c.bezierCurveTo(-.01,.50,.35,.83,.99,.78);c.lineTo(.93,.65);c.bezierCurveTo(.52,.68,.22,.48,.22,.16);c.lineTo(.98,.16);c.lineTo(.90,.04);c.closePath();
 const i=outline([[0,.045],[.18,.045],[.43,.73],[.24,.73]]),dot=outline([[.27,.84],[.47,.84],[.55,1.0],[.34,1.0]]);
 const l=outline([[0,.04],[.23,.04],[.56,1.09],[.34,1.09]]);
 return {C:[C],a:[bowl(false)],s:[s],d:[bowl(true)],e:[e],i:[i,dot],l:[l],c:[c]};
}
function finLetters(){
 const C=new T.Shape();C.moveTo(.80,.91);C.bezierCurveTo(.33,1.17,.02,.87,.02,.51);
 C.bezierCurveTo(.01,.12,.35,-.13,.78,.085);C.lineTo(.70,.22);C.bezierCurveTo(.45,.04,.23,.21,.23,.50);
 C.bezierCurveTo(.23,.78,.44,.97,.70,.78);C.closePath();
 const A=outline([[0,0],[.25,1],[.47,1],[.74,0],[.53,0],[.48,.22],[.24,.22],[.19,0]]);
 A.holes.push(new T.Path([new T.Vector2(.285,.38),new T.Vector2(.432,.38),new T.Vector2(.356,.75)]));
 const D=new T.Shape();D.moveTo(0,0);D.lineTo(0,1);D.lineTo(.27,1);D.bezierCurveTo(.62,1,.77,.78,.77,.53);D.bezierCurveTo(.77,.19,.60,0,.28,0);D.closePath();
 const hole=new T.Path();hole.moveTo(.19,.16);hole.lineTo(.28,.16);hole.bezierCurveTo(.48,.16,.55,.34,.55,.52);hole.bezierCurveTo(.55,.70,.48,.84,.29,.84);hole.lineTo(.19,.84);hole.closePath();D.holes.push(hole);
 return {C,A,D,I:outline([[0,0],[.17,0],[.17,1],[0,1]]),L:outline([[0,0],[.59,0],[.59,.16],[.18,.16],[.18,1],[0,1]])};
}

// Abstract reflected street trees and a low skyline give the glass a readable
// surface. The transparent artwork lets the cars and rear offices show through.
function reflections(g,w,h){
 const sky=g.createLinearGradient(0,0,0,h);
 sky.addColorStop(0,'rgba(134,172,192,.62)');sky.addColorStop(.45,'rgba(161,190,193,.34)');
 sky.addColorStop(.64,'rgba(91,116,115,.24)');sky.addColorStop(.83,'rgba(128,139,134,.21)');
 sky.addColorStop(1,'rgba(202,207,192,.18)');g.fillStyle=sky;g.fillRect(0,0,w,h);
 let state=1949;const random=()=>((state=(Math.imul(1664525,state)+1013904223)>>>0)/4294967296);
 g.fillStyle='rgba(91,102,100,.34)';
 for(let i=0;i<19;i++){const x=i*w/18-6,y=h*(.61+random()*.11);g.fillRect(x,y,35+random()*42,h*.80-y);}
 for(const x of [.08,.22,.59,.85,.97]){
  const base=h*.80,top=h*(.37+random()*.16),r=w*(.02+random()*.025);
  g.fillStyle='rgba(59,72,68,.49)';g.fillRect(x*w-.9,top,1.8,base-top);
  for(let j=0;j<32;j++){const a=random()*6.283,rad=Math.sqrt(random());
   const xx=x*w+Math.cos(a)*r*rad,yy=top+Math.sin(a)*r*.57*rad;
   g.beginPath();g.arc(xx,yy,2.5+random()*r*.22,0,Math.PI*2);g.fill();}
 }
 for(const x of [.38,.78]){
  const base=h*.80,top=h*(.28+random()*.10);
  g.strokeStyle='rgba(66,79,77,.54)';g.lineWidth=1.7;g.beginPath();g.moveTo(x*w,base);g.lineTo(x*w+2,top);g.stroke();
  for(let j=0;j<14;j++){const a=j*2.40,dx=Math.cos(a)*(9+random()*9),dy=Math.sin(a)*5;
   g.beginPath();g.moveTo(x*w+2,top);g.quadraticCurveTo(x*w+2+dx*.52,top+dy-8,x*w+2+dx,top+dy+5);g.stroke();}
 }
 for(const x of [.18,.57,.94]){g.fillStyle='rgba(216,232,223,.13)';g.beginPath();g.moveTo(w*x,0);
  g.lineTo(w*(x+.035),0);g.lineTo(w*(x-.05),h);g.lineTo(w*(x-.059),h);g.closePath();g.fill();}
}
export function buildCasaDeCadillac(kit){
 const {material,box,panel,beam,cylinder,shape,at,add,canvasMap}=kit;
 const {point,shell:[w,f,e,b],roofTop,roofBottom,roofBounds:roof,serviceWall,door}=site;
 const make=(label,color,options={})=>material('Casa de Cadillac '+label,color,options);
 const stucco=make('rich cream stucco',0xf2e4c9),ivory=make('ivory cap and soffit',0xf6edda),membrane=make('roof membrane',0xc1baaa);
 const steel=make('brushed aluminum',0x838c88,{metalness:.30,roughness:.45}),dark=make('window gaskets',0x46504d);
 const burgundy=make('burgundy raised letters',0x9a283e,{roughness:.38,metalness:.18,emissive:0x651126,emissiveIntensity:.35});
 const bronze=make('bronze details',0x90745e),walnut=make('bookmatched walnut',0x805b43),creamWall=make('salesroom plaster',0x978e7c);
 const sidewalk=make('concrete footway',0xcac6bb),floorMat=make('showroom terrazzo',0xc8bca7),pavement=make('motor court',0x706f68),stripe=make('parking lines',0xdfd8bb);
 const redCurb=make('red curb paint',0xb54e45),soil=make('landscaped beds',0x655c42),bark=make('queen palm trunk',0x8c7961);
 const leafDark=make('palm dark leaves',0x4e7446,{side:T.DoubleSide}),leafLight=make('palm sunlit leaves',0x688f50,{side:T.DoubleSide});
 const hedge=make('privet',0x608347),hedgeTop=make('privet tips',0x809952);
 const lamp=make('ceiling lights',0xfff4d6,{emissive:0xffeac0,emissiveIntensity:.75});
 const glass=make('clear blue plate glass',0xe0efec,{map:canvasMap(768,192,reflections),transparent:true,opacity:.83,depthWrite:false,side:T.DoubleSide,roughness:.23});
 const officeGlass=make('shaded interior glazing',0x4e6060),shadow=make('shadowed sales office',0x454039);
 const polished=make('showroom aluminum trim',0xd7d6c7,{metalness:.26,roughness:.36});
 const block=(u,v,y,W,H,D,m)=>box(point(u,v),y,W,H,D,m,venturaYaw);
 const flat=(u,v,U,V,y,m)=>shape([[u,v],[U,v],[U,V],[u,V]].map(p=>point(...p)),[],y,m);
 const bar=(u,v,U,V,y,H,D,m)=>panel(point(u,v),point(U,V),y,H,D,m);
 const xyz=(u,v,y)=>at(point(u,v),y);
 function face(vertices,indices,m,uv){
  const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(vertices.flatMap(([u,v,y])=>xyz(u,v,y).toArray()),3));
  if(uv)g.setAttribute('uv',new T.Float32BufferAttribute(uv.flat(),2));
  g.setIndex(indices);g.computeVertexNormals();add(g,m);g.dispose();
 }
 function plane(a,b,y0,y1,m){
  const lateral=Math.abs(a[0]-b[0])>.01,offset=t=>lateral?(t[0]-w)/(e-w):.16+(t[1]-f)/20;
  const A=offset(a),B=offset(b),low=y0/roofBottom,high=y1/roofBottom;
  face([[...a,y0],[...b,y0],[...b,y1],[...a,y1]],[0,1,2,0,2,3],m,[[A,low],[B,low],[B,high],[A,high]]);
 }
 function lettering(glyph,u,v,y,orientation,scaleX,scaleY,depth){
  const g=new T.ExtrudeGeometry(glyph,{depth,bevelEnabled:false,curveSegments:8});
  add(g,burgundy,xyz(u,v,y),new T.Quaternion().setFromAxisAngle(new T.Vector3(0,1,0),orientation),new T.Vector3(scaleX,scaleY,1));g.dispose();
 }
 // A public sidewalk runs past the storefront. Inventory can be seen beyond
 // the curb breaks on either side, with the pedestrian entrance between beds.
 shape(site.lotOutline,[],.011,pavement);flat(-21,0,22,1.84,.025,sidewalk);
 for(const [a,z] of [[-15.7,-1.18],[1.5,7.6],[10.15,15.6]])bar(a,.03,z,.03,.053,.10,.15,redCurb);
 for(let u=-19;u<=20;u+=3.15)bar(u,.12,u,1.80,.027,.006,.02,pavement);
 flat(-15.75,1.84,15.75,3.62,.037,sidewalk);
 for(const u of [-18.3,18.3])for(const v of [5.3,11.95,19.08])bar(u-1.47,v,u+1.50,v,.025,.008,.056,stripe);
 block(0,(b+f)/2,.025,e-w,.07,b-f,floorMat);
 block(0,(b+serviceWall)/2,2.90,e-w,5.73,b-serviceWall,stucco);
 block(0,14.178,2.88,29.69,5.69,.065,creamWall);
 block(0,14.12,.18,29.75,.24,.07,walnut);
 // The salesroom windows have continuously glazed corners and two full rows
 // of panes. Raised transoms preserve the street-level view into the showroom.
 const top=roofBottom,railH=2.36;
 function bay(a,z){
  plane(a,z,.12,top-.05,glass);
  for(const [y,h] of [[.11,.12],[railH,.085],[top-.06,.105]])bar(...a,...z,y,h,.092,steel);
 }
 for(const [a,z] of [[w,door[0]],[door[1],e]]){
  bay([a,f],[z,f]);const count=Math.ceil((z-a)/3.05);
  for(let j=0;j<=count;j++)block(a+(z-a)*j/count,f,2.90,.087,5.68,.105,steel);
 }
 for(const u of [w,e]){
  bay([u,serviceWall],[u,f]);for(const v of [6.1,8.8,11.5,14.18])block(u,v,2.90,.101,5.68,.087,steel);
 }
 // Open entrance, with sidelights and a shallow recessed track behind the jambs.
 plane([.8,f],[3.2,f],2.42,top-.05,glass);bar(.8,f,3.2,f,2.42,.12,.16,steel);bar(.8,f,3.2,f,top-.055,.10,.10,steel);
 for(const u of [.76,3.24])block(u,f+.025,1.23,.088,2.42,.14,polished);
 for(const [a,z] of [[-.51,.70],[3.31,4.52]]){
  plane([a,f+.125],[z,f+.125],.13,2.36,glass);bar(a,f+.13,z,f+.13,.14,.14,.085,steel);
  block((a+z)/2,f+.10,1.02,.33,.031,.037,polished);
 }
 // Shallow cantilever and an almost hairline cream edge, prominent against
 // the sky in the photograph. The gold soffit stays visible from Ventura.
 const rc=(roof[0]+roof[2])/2,rv=(roof[1]+roof[3])/2;
 block(rc,rv,5.89,roof[2]-roof[0],.26,roof[3]-roof[1],stucco);
 block(rc,rv,roofTop-.035,roof[2]-roof[0]+.06,.07,roof[3]-roof[1]+.06,ivory);
 flat(roof[0]+.15,roof[1]+.16,roof[2]-.15,roof[3]-.15,roofTop+.004,membrane);
 for(const u of [-14.15,-7.4,0,7.4,14.1]){
  cylinder(point(u,2.94),5.749,.105,.026,polished,true);cylinder(point(u,2.94),5.730,.071,.017,lamp,true);
 }
 // Visible from the street: period-neutral ceiling luminaires, a sales desk,
 // sample finishes and a long, warm wood band along the rear sales offices.
 for(const v of [5.4,9.95,13.05])for(const u of [-10.8,-3.7,3.5,10.6]){
  block(u,v,5.65,2.54,.10,.31,steel);block(u,v,5.584,2.39,.045,.25,lamp);
 }
 // A glass sales-office clerestory spans the rear wall under the long roof.
 // Deep reveals and a band of walnut give the cars a darker backdrop.
 block(0,14.11,2.13,29.80,4.02,.10,walnut);
 block(0,14.075,3.88,29.65,.32,.15,shadow);
 for(let j=0;j<8;j++){
  const u=-13.02+j*3.72;
  block(u,14.064,4.60,3.63,.97,.059,shadow);
  block(u,14.021,4.63,3.49,.77,.038,officeGlass);
  block(u-.87,13.994,4.62,.038,.77,.025,steel);
  block(u+.91,13.994,4.62,.038,.77,.025,steel);
 }
 for(const u of [-12.0,-8.30,-4.6,3.56,7.26,10.96]){
  block(u,14.042,2.05,3.53,2.56,.07,bronze);block(u,14.004,2.08,3.36,2.39,.06,shadow);
  block(u,13.978,2.08,3.13,2.20,.06,officeGlass);
  block(u-.40,13.93,2.08,.05,2.20,.048,bronze);
  for(const h of [2.64,2.77,2.90])block(u,13.919,h,3.10,.036,.02,steel);
 }
 block(-.60,14.012,1.29,1.10,2.41,.06,shadow);block(-.60,13.97,1.50,.80,1.52,.037,officeGlass);
 block(-.24,13.93,1.05,.045,.26,.05,polished);

 block(8.99,13.56,.62,3.86,1.10,1.10,walnut);block(8.99,13.49,1.20,4.0,.12,1.30,ivory);
 for(const u of [7.28,8.06,8.84,9.62,10.4])block(u,12.992,.62,.016,1.05,.013,bronze);
 const swatches=[burgundy,leafDark,steel,bronze,ivory,dark];
 for(let i=0;i<6;i++){const u=.34+i*.34;block(u,14.09,2.02,.28,.70,.105,polished);block(u,14.02,2.10,.22,.42,.07,swatches[i]);}
 // A cream fin crosses the slab diagonally. Its long western face presents
 // CADILLAC to an eastbound driver and its narrow return reads from the front.
 const {a:fa,b:fb,top:finTop,thickness}=site.fin,len=Math.hypot(fb[0]-fa[0],fb[1]-fa[1]);
 const du=(fb[0]-fa[0])/len,dv=(fb[1]-fa[1])/len,base=roofTop;
 const fp=(along,front)=>[fa[0]+along*du+front*dv,fa[1]+along*dv-front*du];
 bar(...fa,...fb,(base+finTop)/2,finTop-base,thickness,stucco);
 bar(...fa,...fb,finTop-.032,.064,thickness+.035,ivory);
 const p0=xyz(...fa,0),p1=xyz(...fb,0),yaw=-Math.atan2(p1.z-p0.z,p1.x-p0.x);
 const caps=finLetters(),capWidth={C:.80,A:.74,D:.77,I:.17,L:.59},word='CADILLAC';
 const raw=[...word].reduce((sum,c)=>sum+capWidth[c],0)+.14*(word.length-1),sx=(len-1.15)/raw;
 let cursor=.575;
 for(const c of word){const p=fp(cursor,thickness/2+.004);lettering(caps[c],...p,8.91,yaw,sx,1.86,.125);cursor+=(capWidth[c]+.14)*sx;}
 // Signature strokes follow the photograph, including the three long feet
 // and the elevated dot of the i. The letters stand free of a signboard.
 const script=roofLetters();
 function signature(text,[start,end],positions){
  const baseline=6.14,v=site.signatureV,width=end-start;
  bar(start,v,end,v,baseline+.041,.116,.094,burgundy);
  for(let j=0;j<text.length;j++)for(const glyph of script[text[j]])lettering(glyph,start+positions[j],v,baseline,venturaYaw,1.19,1.11,.09);
  for(const t of [.07,.53,.91])block(start+width*t,v+.03,6.09,.073,.13,.063,bronze);
 }
 signature('Casa',site.signatureRuns[0],[0,2.88,5.38,7.44]);
 signature('de',site.signatureRuns[1],[0,2.18]);
 signature('Cadillac',site.signatureRuns[2],[0,2.34,4.08,5.99,7.21,8.48,9.68,11.63]);
 // Storefront beds frame the open door. Small, varied facets prevent the low
 // hedges from reading as opaque rails in front of the display vehicles.
 const sprig=new T.IcosahedronGeometry(1,0),unit=new T.Quaternion();
 let seed=147;const rand=()=>((seed=(Math.imul(1664525,seed)+1013904223)>>>0)/4294967296);
 for(const [lo,front,hi,back] of site.hedges){
  flat(lo,front,hi,back,.055,soil);
  for(let u=lo+.24;u<hi-.03;u+=.29){const v=2.18+(rand()-.5)*.13,h=.19+rand()*.10;
   add(sprig,hedge,xyz(u,v,h),unit,new T.Vector3(.38,.24+rand()*.06,.33));
   add(sprig,hedgeTop,xyz(u-.08,v-.095,h+.13),unit,new T.Vector3(.24,.14+rand()*.06,.19));
  }
 }
 sprig.dispose();
 for(const [u,v,height] of site.palms){
  const trunkX=.21,leanU=u+trunkX;
  cylinder(point(u,v),.043,.55,.064,soil,true);beam(point(u,v),.04,point(leanU,v+.04),height,trunkX,bark);
  for(let k=0;k<21;k++)cylinder(point(u+trunkX*k/21,v+.04*k/21),(.5+k*.45)*height/11.8,trunkX+.015,.063,bark);
  // Long drooping leaflets on the queen palms let the roof sign show through.
  const verts=[],ix=[];
  for(let j=0;j<19;j++){
   const az=j*2.399963,dx=Math.cos(az),dz=Math.sin(az),scale=height/11.8,L=(2.10+rand()*.60)*scale,drop=(1.30+rand()*1.0)*scale;
   const rise=(j<13?.86:.23)*scale,Hy=height-(j%5)*.055;
   const crown=(t,side,dist,lower)=>[leanU+dx*L*t-dz*side*dist,v+.04+dz*L*t+dx*side*dist,Hy+rise*Math.sin(t*Math.PI)-drop*t*t-lower];
   for(let k=0;k<10;k++){
    const t=k/10,t1=(k+1)/10,ww=(.06+.46*Math.sin(Math.PI*(t+.05)))*scale;
    for(const side of [-1,1]){
     const o=verts.length;verts.push(crown(t,0,0,0),crown(t1+.07,side,ww,.23+.32*t),crown(t1,side,.026,.01));
     ix.push(o,o+1,o+2);
    }
   }
  }
  face(verts,ix,leafDark);
  for(let j=0;j<11;j++){
   const a=j*2.40,t=.48*Math.sin(a),k=.48*Math.cos(a);
   face([[leanU,v,height-.21],[leanU+k*.24-t*.20,v+t*.24+k*.20,height+.78],[leanU+k*1.23,v+t*1.23,height+1.31],[leanU+k*.23+t*.19,v+t*.23-k*.19,height+.63]],[0,1,2,0,2,3],leafLight);
  }
 }
 buildCadillacDisplayCars(kit,site);
}
