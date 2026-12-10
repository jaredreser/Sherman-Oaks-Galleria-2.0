import * as T from './vendor/three.module.min.js';
import {world} from './plan.mjs';
import {venturaYaw} from './road-grid.mjs';
import {losEncinosPark as site} from './los-encinos-plan.mjs';
import {Float32Builder} from './geometry-buffers.mjs';
import {indexExactGeometry} from './geometry-index.mjs';
import {cacheStaticTransform} from './static-transform.mjs';
import {overlayDepth} from './render-depth.mjs';

// A single preserved historic core is mounted directly in the scene. Its
// geometry, signs and pond remain the same when the surrounding era changes.
// The adobe follows the supplied photographs: brown shingles, white plaster,
// fine red veranda posts, red doors and sash frames, and two brick chimneys.
export function createLosEncinosPark(parent,makeCanvas=()=>document.createElement('canvas')){
 const group=new T.Group();group.name='Los Encinos State Historic Park';
 const [x,z]=world(site.point(0,0));group.position.set(x,0,z);group.rotation.y=venturaYaw;
 parent?.add(group);
 const opaque=new T.MeshStandardMaterial({name:'Los Encinos painted stone, timber and foliage',vertexColors:true,roughness:.87,side:T.DoubleSide});
 const ground=new T.MeshStandardMaterial({name:'Los Encinos lawn and decomposed granite',vertexColors:true,roughness:1,side:T.DoubleSide});
 ground.userData.worldDamageSupportSurface=true;
 const water=new T.MeshStandardMaterial({name:'Los Encinos quiet spring-fed pond',vertexColors:true,roughness:.31,metalness:.10,side:T.DoubleSide});
 const palette=new Map(),batches=new Map(),up=new T.Vector3(0,1,0),one=new T.Vector3(1,1,1),identity=new T.Quaternion();
 const cube=new T.BoxGeometry(),tube=new T.CylinderGeometry(1,1,1,8),fineTube=new T.CylinderGeometry(1,1,1,4,1,true),roundTube=new T.CylinderGeometry(1,1,1,24);
 const disk=new T.CircleGeometry(1,12);disk.rotateX(-Math.PI/2);
 const crown=new T.IcosahedronGeometry(1,1),smallCrown=new T.IcosahedronGeometry(1,0),plane=new T.PlaneGeometry(1,1);
 const matrix=new T.Matrix4(),normalMatrix=new T.Matrix3(),position=new T.Vector3(),normal=new T.Vector3();
 let component='grounds';
 const P=(u,y,v)=>new T.Vector3(u,y,-v),rgb=hex=>{
  if(!palette.has(hex)){const c=new T.Color(hex);palette.set(hex,[c.r,c.g,c.b])}
  return palette.get(hex);
 };
 function batch(m){
  const key=component+'|'+m.uuid;
  if(!batches.has(key))batches.set(key,{name:component,m,p:new Float32Builder(),n:new Float32Builder(),c:new Float32Builder(),uv:new Float32Builder()});
  return batches.get(key);
 }
 function put(g,ink,p=new T.Vector3(),q=identity,size=one,m=opaque){
  const b=batch(m),color=rgb(ink);matrix.compose(p,q,size);normalMatrix.getNormalMatrix(matrix);
  const a=g.attributes,index=g.index,count=index?index.count:a.position.count;
  for(let i=0;i<count;i++){
   const k=index?index.getX(i):i;
   position.fromBufferAttribute(a.position,k).applyMatrix4(matrix);normal.fromBufferAttribute(a.normal,k).applyNormalMatrix(normalMatrix);
   b.p.push(position.x,position.y,position.z);b.n.push(normal.x,normal.y,normal.z);
   if(m.vertexColors)b.c.push(...color);
   if(m.map)b.uv.push(a.uv?.getX(k)||0,a.uv?.getY(k)||0);
  }
 }
 const box=(u,y,v,w,h,d,ink,yaw=0,m=opaque)=>put(cube,ink,P(u,y,v),new T.Quaternion().setFromAxisAngle(up,yaw),new T.Vector3(w,h,d),m);
 const ball=(u,y,v,sx,sy,sz,ink,low=false)=>put(low?smallCrown:crown,ink,P(u,y,v),identity,new T.Vector3(sx,sy,sz));
 function rod(a,b,r,ink,square=false){
  const p=P(...a),q=P(...b),delta=q.clone().sub(p),length=delta.length();if(length<1e-6)return;
  put(square?cube:r<.04?fineTube:tube,ink,p.lerp(q,.5),new T.Quaternion().setFromUnitVectors(up,delta.multiplyScalar(1/length)),new T.Vector3(r,length,r));
 }
 function tri(a,b,c,ink,m=opaque){
  const points=[P(...a),P(...b),P(...c)],n=points[1].clone().sub(points[0]).cross(points[2].clone().sub(points[0])).normalize(),color=rgb(ink),dst=batch(m);
  for(const p of points){dst.p.push(p.x,p.y,p.z);dst.n.push(n.x,n.y,n.z);if(m.vertexColors)dst.c.push(...color)}
 }
 const quad=(a,b,c,d,ink,m=opaque)=>{tri(a,b,c,ink,m);tri(a,c,d,ink,m)};
 function flat(points,y,ink,m=ground,holes=[]){
  const polygon=new T.Shape(points.map(([u,v])=>new T.Vector2(u,v)));
  polygon.holes=holes.map(h=>new T.Path(h.map(([u,v])=>new T.Vector2(u,v))));
  const g=new T.ShapeGeometry(polygon);g.rotateX(-Math.PI/2);put(g,ink,new T.Vector3(0,y,0),identity,one,m);g.dispose();
 }
 const rect=([w,n,e,s])=>[[w,n],[e,n],[e,s],[w,s]],center=b=>[(b[0]+b[2])/2,(b[1]+b[3])/2];
 function slab(bounds,top,height,ink,m=opaque){const [u,v]=center(bounds);box(u,top-height/2,v,bounds[2]-bounds[0],height,bounds[3]-bounds[1],ink,0,m)}
 function path(points,width,y=.025,ink=0xc2ad87){
  for(let i=1;i<points.length;i++){
   const [a,b]=[points[i-1],points[i]],du=b[0]-a[0],dv=b[1]-a[1],length=Math.hypot(du,dv),ox=-dv/length*width/2,ov=du/length*width/2;
   flat([[a[0]-ox,a[1]-ov],[b[0]-ox,b[1]-ov],[b[0]+ox,b[1]+ov],[a[0]+ox,a[1]+ov]],y,ink);
  }
  for(const [u,v] of points)put(disk,ink,P(u,y,v),identity,new T.Vector3(width/2,1,width/2),ground);
 }
 function roofSlope(w,e,va,vb,ya,yb,rows,inkOffset=0,thickness=.13){
  const tones=[0x39342d,0x41392f,0x463d32,0x3d362e,0x4b4034,0x43392e];
  quad([w,ya,va],[e,ya,va],[e,yb,vb],[w,yb,vb],0x352f29);
  quad([w,ya-thickness,va],[e,ya-thickness,va],[e,yb-thickness,vb],[w,yb-thickness,vb],0xb7ac90);
  for(const u of [w,e])quad([u,ya-thickness,va],[u,ya,va],[u,yb,vb],[u,yb-thickness,vb],0x77654d);
  quad([w,ya-thickness,va],[e,ya-thickness,va],[e,ya,va],[w,ya,va],0x6c5b44);
  const cols=Math.ceil((e-w)/.54),step=(e-w)/cols;
  for(let row=0;row<rows;row++)for(let col=-1;col<cols;col++){
   const left=Math.max(w,w+(col+(row%2)*.5)*step),right=Math.min(e,w+(col+1+(row%2)*.5)*step);
   if(right-left<.03)continue;
   const t0=row/rows,t1=(row+1)/rows,a=va+(vb-va)*t0,b=va+(vb-va)*t1;
   const y0=ya+(yb-ya)*t0+.012,y1=ya+(yb-ya)*t1+.018;
   quad([left+.007,y0,a],[right-.007,y0,a],[right-.007,y1,b],[left+.007,y1,b],tones[(col*13+row*7+inkOffset+tones.length*3)%tones.length]);
  }
 }
 function roofEnd(w,v1,v2,eave,peak,ink=0xeee8d5){tri([w,eave,v1],[w,eave,v2],[w,peak,(v1+v2)/2],ink)}
 function adobeWindow(u,v,end=false){
  const yaw=end?Math.PI/2:0;
  box(u,1.88,v,.94,1.50,.12,0x8f3a2d,yaw);
  box(u+(end?-.068:0),1.89,v+(end?0:-.068),.74,1.28,.025,0x65736b,yaw);
  for(const a of [-.24,0,.24])box(u+(end?-.087:a),1.89,v+(end?a:-.087),.022,1.27,.028,0xc8baa0,yaw);
  for(const y of [1.47,1.89,2.31])box(u+(end?-.09:0),y,v+(end?0:-.09),.74,.024,.028,0xc8baa0,yaw);
  box(u,1.12,v,.99,.095,.18,0x7a352b,yaw);
 }
 function adobeDoor(u,v,back=false){
  const out=back?.085:-.085;
  box(u,1.28,v,1.10,2.45,.12,0x8e3729);
  box(u,1.22,v+out,.83,2.21,.032,0x713126);
  for(const y of [.62,1.63])box(u,y,v+out*1.2,.65,.78,.025,0x863b2b);
  box(u+.27,1.12,v+out*1.4,.055,.10,.065,0x98805c);
 }
 function verandaPost(u,v,top=2.85){
  box(u,(top+.07)/2,v,.115,top-.07,.115,0x944532);
  box(u,.14,v,.15,.17,.15,0x82402f);box(u,top-.13,v,.23,.13,.23,0x8b3b2c);
  box(u,top-.37,v,.18,.075,.18,0x9f4b35);
  // Small red scroll brackets distinguish the adobe's delicate timber porch.
  for(const side of [-1,1]){
   const curve=[[.04,0],[.19,-.015],[.32,-.07],[.39,-.17],[.36,-.25],[.29,-.27],[.25,-.22]];
   for(let i=1;i<curve.length;i++)rod([u+side*curve[i-1][0],top-.07+curve[i-1][1],v],[u+side*curve[i][0],top-.07+curve[i][1],v],.027,0x8b3a2a);
  }
 }
 function chimney(bounds,bottom,top){
  const [u,v]=center(bounds),width=bounds[2]-bounds[0],depth=bounds[3]-bounds[1],bodyTop=top-.10;box(u,(bottom+bodyTop)/2,v,width,bodyTop-bottom,depth,0x765f4d);
  for(let row=0;row<12;row++){
   const y=bottom+(row+.5)*(bodyTop-bottom)/12,h=(bodyTop-bottom)/12-.014;
   for(const side of [-1,1])for(let col=0;col<3;col++){
    const shift=((col+(row%2)*.5)%3+.5)/3-.5,c=[0x9d765a,0xad8367,0x926e55][(row+col)%3];
    const x=u+shift*(width-.018),z=v+side*(depth/2+.006),half=((width-.026)/3-.012)/2;
    quad([x-half,y-h/2,z],[x+half,y-h/2,z],[x+half,y+h/2,z],[x-half,y+h/2,z],c);
    const xx=u+side*(width/2+.006),zz=v+shift*(depth-.018),hz=((depth-.026)/3-.012)/2;
    quad([xx,y-h/2,zz-hz],[xx,y-h/2,zz+hz],[xx,y+h/2,zz+hz],[xx,y+h/2,zz-hz],c);
   }
  }
  box(u,top-.055,v,width,.09,depth,0x9b795d);box(u,top-.008,v,width*.64,.016,depth*.60,0x39352e);
 }

 // All printed names share one modest atlas. The long history text lives in
 // the ordinary reader, leaving a legible physical heading and three dates.
 const canvas=makeCanvas();canvas.width=1024;canvas.height=512;const g=canvas.getContext('2d');
 g.fillStyle='#553a26';g.fillRect(0,0,1024,512);
 const cells={welcome:[0,0,1024,192],history:[0,192,512,320],adobe:[512,192,512,128],garnier:[512,320,512,96],pond:[512,416,256,96],service:[768,416,256,96]};
 function cell(key,paint){const [x,y,w,h]=cells[key];g.save();g.translate(x,y);g.textAlign='center';g.textBaseline='middle';paint(w,h);g.restore()}
 cell('welcome',(w,h)=>{
  g.fillStyle='#563d29';g.fillRect(0,0,w,h);g.strokeStyle='#eee0ba';g.lineWidth=6;g.strokeRect(7,7,w-14,h-14);
  g.fillStyle='#f6edcf';g.font='50px Georgia, serif';g.fillText('LOS ENCINOS',w/2,51,w-50);
  g.font='51px Georgia, serif';g.fillText('STATE HISTORIC PARK',w/2,108,w-50);
  g.font='24px Georgia, serif';g.fillText('California State Park System',w/2,157,w-56);
 });
 cell('history',(w,h)=>{
  g.fillStyle='#e9dfbe';g.fillRect(0,0,w,h);g.strokeStyle='#655139';g.lineWidth=9;g.strokeRect(6,6,w-12,h-12);
  g.fillStyle='#244638';g.fillRect(15,15,w-30,81);g.fillStyle='#fbf2d9';g.font='bold 35px Georgia, serif';g.fillText('LOS ENCINOS',w/2,47,w-48);
  g.font='18px Arial, sans-serif';g.fillText('A RANCHO BY THE SPRING',w/2,78,w-48);
  g.fillStyle='#3f4b36';g.font='bold 24px Arial, sans-serif';g.fillText('De la Ossa Adobe · 1849',w/2,133,w-45);
  g.fillText('Garnier Building · 1872',w/2,178,w-45);g.fillText('Spring-fed pond · 1874',w/2,223,w-45);
  g.strokeStyle='#a99b72';g.lineWidth=2;g.beginPath();g.moveTo(35,252);g.lineTo(w-35,252);g.stroke();
  g.font='bold 20px Arial, sans-serif';g.fillText('READ THE PARK’S STORY',w/2,281,w-46);
 });
 for(const [key,title,date] of [['adobe','DE LA OSSA ADOBE','1849'],['garnier','GARNIER BUILDING','1872'],['pond','SPRING-FED POND','1874'],['service','STONE STOREHOUSES','HISTORIC RANCHO']])cell(key,(w,h)=>{
  g.fillStyle='#624a32';g.fillRect(0,0,w,h);g.strokeStyle='#c4ad7b';g.lineWidth=3;g.strokeRect(5,5,w-10,h-10);
  g.fillStyle='#f2e7ca';g.font='bold '+(w>300?29:18)+'px Georgia, serif';g.fillText(title,w/2,h*.38,w-24);
  g.font=(w>300?23:15)+'px Arial, sans-serif';g.fillText(date,w/2,h*.73,w-24);
 });
 const map=new T.CanvasTexture(canvas);map.name='Los Encinos shared welcome and historic names';map.colorSpace=T.SRGBColorSpace;map.anisotropy=4;
 const ink=new T.MeshBasicMaterial({name:'Los Encinos printed park signs',map,toneMapped:false,...overlayDepth});
 function art(key,u,y,v,width,height,yaw=0){
  const [x,z,w,h]=cells[key],geo=plane.clone(),uv=geo.attributes.uv;
  for(let i=0;i<uv.count;i++)uv.setXY(i,(x+1+uv.getX(i)*(w-2))/1024,1-(z+h-1-uv.getY(i)*(h-2))/512);
  put(geo,0xffffff,P(u,y,v),new T.Quaternion().setFromAxisAngle(up,yaw),new T.Vector3(width,height,1),ink);geo.dispose();
 }

 function buildAdobe(){
  component='De la Ossa Adobe';const a=site.adobe,[w,n,e,s]=a.bounds,c=a.ridgeV,eave=a.eave,peak=a.peak,veranda=a.verandas.map(p=>p.bounds);
  const [rw,rn,re,rs]=a.roof,bodyEave=peak-(peak-eave)*(c-n)/(c-rn);
  slab(a.bounds,bodyEave,bodyEave-.035,0xeee9d8);
  for(const b of veranda)slab(b,.065,.055,0xb5ada0);
  roofEnd(w,n,s,bodyEave,peak);roofEnd(e,n,s,bodyEave,peak);
  roofSlope(rw,re,rn,c,eave,peak,10);roofSlope(rw,re,rs,c,eave,peak,10,2);
  const front=Math.min(...veranda.map(b=>b[1])),back=Math.max(...veranda.map(b=>b[3])),outerWest=Math.min(...veranda.map(b=>b[0]));
  roofSlope(a.verandas[0].bounds[0],re,front,n,a.verandaOuter,a.verandaInner,4,1,a.verandaThickness);
  roofSlope(a.verandas[1].bounds[0],re,back,s,a.verandaOuter,a.verandaInner,4,4,a.verandaThickness);
  // The short western veranda has its own shallow return, below the gable.
  const westTop=a.verandaInner,westEdge=a.verandaOuter,steps=5;
  quad([outerWest,westEdge,front],[w,westTop,front],[w,westTop,back],[outerWest,westEdge,back],0x494136);
  quad([outerWest,westEdge-a.verandaThickness,front],[w,westTop-a.verandaThickness,front],[w,westTop-a.verandaThickness,back],[outerWest,westEdge-a.verandaThickness,back],0xb7ac90);
  for(let i=0;i<steps;i++){
   const u1=outerWest+(w-outerWest)*i/steps,u2=outerWest+(w-outerWest)*(i+1)/steps,y1=westEdge+(westTop-westEdge)*i/steps+.02,y2=westEdge+(westTop-westEdge)*(i+1)/steps+.02;
   for(let j=0;j<21;j++){const v1=front+(back-front)*j/21,v2=front+(back-front)*(j+1)/21;quad([u1,y1,v1],[u2,y2,v1],[u2,y2,v2-.014],[u1,y1,v2-.014],[0x40372e,0x463c31,0x3b342c][(i+j)%3])}
  }
  for(const v of [front,back]){
   box((outerWest+re)/2,2.83,v,re-outerWest,.17,.13,0xe6dfc9);
  }
  for(const post of a.posts)verandaPost(post.u,post.v,post.top);
  box(outerWest,2.83,(front+back)/2,.13,.17,back-front+.13,0xe6dfc9);
  box((w+e)/2,peak+.026,c,e-w+.88,.075,.12,0x483f34);
  for(let i=0;i<11;i++){
   const u=w+(i+.5)*(e-w)/11;
   if(i%2===0){adobeDoor(u,n-.055);adobeDoor(u,s+.055,true)}
   else {adobeWindow(u,n-.065);box(u,1.88,s+.068,.94,1.50,.12,0x8f3a2d);box(u,1.89,s+.136,.74,1.28,.025,0x68756d);for(const dx of [-.24,0,.24])box(u+dx,1.89,s+.151,.022,1.27,.028,0xc8baa0);for(const y of [1.47,1.89,2.31])box(u,y,s+.153,.74,.024,.028,0xc8baa0)}
  }
  adobeWindow(w-.067,c,true);box(e+.068,1.88,c,.12,1.50,.94,0x8f3a2d);box(e+.137,1.88,c,.026,1.28,.74,0x65736b);
  for(const c of a.chimneys)chimney(c.bounds,3.90,c.top);
  art('adobe',w+3.1,2.65,n-.133,1.77,.44);
 }

 function garnierWindow(u,v,y,side=0){
  const yaw=side?Math.PI/2:0,ox=side*.078,ov=side?0:-.078;
  box(u,y,v,1.03,1.74,.13,0xa8a79a,yaw);box(u+ox,y,v+ov,.77,1.46,.026,0x43544e,yaw);
  box(u+ox*1.2,y,v+ov*1.2,.035,1.45,.027,0xd4d1ba,yaw);
  for(const yy of [y-.48,y,y+.48])box(u+ox*1.2,yy,v+ov*1.2,.77,.035,.027,0xd4d1ba,yaw);
  box(u,y-.92,v,1.16,.12,.22,0xb6b4a3,yaw);box(u,y+.92,v,1.14,.13,.17,0xb6b4a3,yaw);
 }
 function buildGarnier(){
  component='Garnier limestone building';const a=site.garnier,[w,n,e,s]=a.bounds,c=a.ridgeV,[rw,rn,re,rs]=a.roof,bodyEave=a.peak-(a.peak-a.eave)*(c-n)/(c-rn);
  slab(a.bounds,bodyEave,bodyEave-.03,0xe2e0cd);slab([w-.14,n-.14,e+.14,s+.14],.24,.21,0xaead9a);
  roofEnd(w,n,s,bodyEave,a.peak,0xe3e0cf);roofEnd(e,n,s,bodyEave,a.peak,0xe3e0cf);
  roofSlope(rw,re,rn,c,a.eave,a.peak,10,3,a.roofThickness);roofSlope(rw,re,rs,c,a.eave,a.peak,10,1,a.roofThickness);
  for(const v of [rn,rs])box((w+e)/2,a.eave-.04,v,re-rw,.19,.14,0xb4b09b);
  box((w+e)/2,a.peak+.02,c,e-w+.85,.08,.13,0x4d4437);
  // Pale limestone quoins and sparse courses keep the walls distinct from
  // the adobe's smooth white plaster without adding a masonry texture.
  for(let row=0;row<15;row++)for(const u of [w,e])for(const v of [n,s]){
   const d=row%2?.50:.31,y=.40+row*.40;
   box(u+(u===w?d/2:-d/2),y,v+(v===n?-.013:.013),d,.32,.035,row%3?0xc3c1ac:0xb8baa8);
   box(u+(u===w?-.013:.013),y,v+(v===n?d/2:-d/2),.035,.32,d,row%3?0xc5c2ad:0xb8baa8);
  }
  for(let i=0;i<6;i++){
   const u=w+1.18+i*(e-w-2.36)/5;garnierWindow(u,n-.068,4.97);
   if(i===2){box(u,1.50,n-.069,1.15,2.62,.14,0xb0ad98);box(u,1.42,n-.151,.91,2.41,.035,0x4c5143);for(const y of [.72,1.70])box(u,y,n-.178,.66,.73,.025,0x666957)}
   else garnierWindow(u,n-.068,1.78);
   for(const y of [1.78,4.97]){box(u,y,s+.07,1.03,1.74,.13,0xa8a79a);box(u,y,s+.142,.77,1.46,.026,0x43544e);box(u,y,s+.16,.035,1.46,.027,0xd4d1ba);box(u,y,s+.16,.77,.035,.027,0xd4d1ba)}
  }
  for(const v of [n+1.65,s-1.65])for(const y of [1.78,4.97]){garnierWindow(w-.068,v,y,-1);garnierWindow(e+.068,v,y,1)}
  for(const side of [-1,1]){
   const u=side<0?w-.03:e+.03;put(roundTube,0xb5b29f,P(u,7.05,c),new T.Quaternion().setFromAxisAngle(new T.Vector3(0,0,1),Math.PI/2),new T.Vector3(.34,.09,.34));
   put(roundTube,0x657267,P(u+side*.06,7.05,c),new T.Quaternion().setFromAxisAngle(new T.Vector3(0,0,1),Math.PI/2),new T.Vector3(.245,.018,.245));
  }
  art('garnier',w+1.90,.55,n-.17,1.65,.31);
 }

 function buildGrounds(){
  component='lawn and clear walking paths';flat(site.outlineLocal,.008,0x788c5b,ground,[site.pond.bankOutline]);
  for(const p of site.paths)path(p.points,p.width);
  // Broad gravel aprons visually join the veranda and the stone buildings.
  flat([[-26.75,65.75],[22.9,65.75],[22.9,78.25],[-26.75,78.25]],.028,0xc5b491,ground,[rect(site.adobe.bounds)]);
  flat([[15.75,82.9],[30.2,82.9],[30.2,91.8],[15.75,91.8]],.028,0xc4b391,ground,[rect(site.garnier.bounds)]);
 }
 function buildPond(){
  component='spring-fed pond and stone coping';const p=site.pond,inner=p.outline,outer=p.bankOutline,[cu,cv]=p.center;
  for(let i=0;i<inner.length;i++){
   const j=(i+1)%inner.length,a=inner[i],b=inner[j],c=outer[j],d=outer[i];
   tri([cu,p.waterHeight,cv],[a[0],p.waterHeight,a[1]],[b[0],p.waterHeight,b[1]],0x3c5c4f,water);
   const tone=[0xb9ac8f,0xc6b99b,0xb5aa91,0xc1b596,0xbeb094][i%5];
   quad([a[0],p.edgeHeight,a[1]],[b[0],p.edgeHeight,b[1]],[c[0],p.edgeHeight,c[1]],[d[0],p.edgeHeight,d[1]],tone);
   quad([d[0],.01,d[1]],[c[0],.01,c[1]],[c[0],p.edgeHeight,c[1]],[d[0],p.edgeHeight,d[1]],0x9d947e);
   quad([a[0],p.waterHeight,a[1]],[b[0],p.waterHeight,b[1]],[b[0],p.edgeHeight,b[1]],[a[0],p.edgeHeight,a[1]],i%3?0x9d8061:0xb08e6b);
   // Thin radial mortar lines articulate the broad coping at close range.
   const dv=d[1]-a[1],du=d[0]-a[0],len=Math.hypot(du,dv),ox=-dv/len*.009,ov=du/len*.009;
   quad([a[0]-ox,p.edgeHeight+.003,a[1]-ov],[d[0]-ox,p.edgeHeight+.003,d[1]-ov],[d[0]+ox,p.edgeHeight+.003,d[1]+ov],[a[0]+ox,p.edgeHeight+.003,a[1]+ov],0x8c8975);
  }
  // Muted, static arcs suggest the quiet surface without an animation or a
  // transparent full-pond overlay. They remain inside the blocked water area.
  for(const [u,v,r] of [[cu+2,cv+1,1.3],[cu-4,cv-3,.85],[cu+5,cv-3,1.8]]){
   for(let i=0;i<28;i++){
    const a=i*Math.PI/14,b=(i+.75)*Math.PI/14,yy=p.waterHeight+.004;
    quad([u+Math.cos(a)*r,yy,v+Math.sin(a)*r*.61],[u+Math.cos(b)*r,yy,v+Math.sin(b)*r*.61],
     [u+Math.cos(b)*(r+.026),yy,v+Math.sin(b)*(r+.026)*.61],[u+Math.cos(a)*(r+.026),yy,v+Math.sin(a)*(r+.026)*.61],0x537366,water);
   }
  }
  const s=site.spring,[w,n,e,v]=s.bounds;
  slab(s.bounds,.10,.09,0x99947e);box((w+e)/2,.29,n,e-w,.46,.21,0xb1aa90);box((w+e)/2,.29,v,e-w,.46,.21,0xb1aa90);
  box(w,.29,(n+v)/2,.22,.46,v-n,0xaaa38a);box(e,.29,(n+v)/2,.22,.46,v-n,0xaaa38a);
  flat([[w+.12,n+.12],[e-.12,n+.12],[e-.12,v-.12],[w+.12,v-.12]],.31,0x4f7163,water);
  // Three small resting ducks are static scenery on the spring-fed water.
  for(const [u,v,turn] of [[cu-2,cv+1,.2],[cu+3,cv-2,-.4],[cu+3.7,cv-2.5,.3]]){
   ball(u,p.waterHeight+.14,v,.27,.15,.14,0x947b52);ball(u+.23,p.waterHeight+.29,v,.085,.11,.08,0x355546);
   box(u+.32,p.waterHeight+.27,v,.10,.026,.046,0xcba355,turn);ball(u+.255,p.waterHeight+.315,v-.063,.013,.013,.010,0x1c2721,true);
  }
 }
 function buildServiceBuildings(){
  component='paired limestone storehouses';
  for(const [i,a] of site.serviceBuildings.entries()){
   const [w,n,e,s]=a.bounds,[rw,rn,re,rs]=a.roof,c=a.ridgeV,wallTop=a.peak-(a.peak-a.eave)*(c-n)/(c-rn);
   slab(a.bounds,wallTop,wallTop-.03,0xbab9a3);roofEnd(w,n,s,wallTop,a.peak,0xc0beaa);roofEnd(e,n,s,wallTop,a.peak,0xc0beaa);
   roofSlope(rw,re,rn,c,a.eave,a.peak,6,i,a.roofThickness);roofSlope(rw,re,rs,c,a.eave,a.peak,6,i+1,a.roofThickness);
   for(let row=0;row<7;row++)for(let col=0;col<6;col++){
    const u=w+(col+.5)*(e-w)/6,yy=.17+row*.29,color=[0xc5c3ae,0xb3b4a1,0xd0ccb8,0xbbbca6][(row*3+col+i)%4];
    if(Math.abs(u-(w+e)/2)<.63&&yy<1.95)continue;
    box(u,yy,n-.011,(e-w)/6-.023,.265,.026,color);
   }
   box((w+e)/2,1.0,n-.047,.96,1.95,.10,0x666349);box((w+e)/2,1.0,n-.104,.77,1.79,.025,0x60563e);
   for(let j=0;j<5;j++)box((w+e)/2-.30+j*.15,1.0,n-.12,.018,1.77,.018,0x827459);
   box(e+.065,1.37,c,.13,.65,.60,0x6f6c52);box(e+.14,1.37,c,.02,.47,.43,0x35463f);
  }
  art('service',21.9,2.08,78.816,1.25,.34);
 }
 function buildSign(s,key,name){
  component=name;const h=s.top-s.bottom,cy=(s.top+s.bottom)/2;
  for(const du of s.postOffsets){box(s.u+du,s.postTop/2,s.v,.14,s.postTop,s.depth-.02,0x59422e);box(s.u+du,s.postTop-.025,s.v,.15,.05,s.depth-.02,0x65513a)}
  box(s.u,cy,s.v,s.width,h,s.depth,0x563c29);
  art(key,s.u,cy,s.v-s.depth/2-.006,s.width-.025,h-.025);
  if(key==='welcome')art(key,s.u,cy,s.v+s.depth/2+.006,s.width-.025,h-.025,Math.PI);
 }
 function buildFurniture(){
  component='wood rail entrance fence and picnic furniture';
  for(const f of site.fences){
   const length=Math.hypot(f.b[0]-f.a[0],f.b[1]-f.a[1]),count=Math.ceil(length/1.8);
   for(let i=0;i<=count;i++){
    const u=f.a[0]+(f.b[0]-f.a[0])*i/count,v=f.a[1]+(f.b[1]-f.a[1])*i/count;
    rod([u,0,v],[u,f.top,v],f.radius,0x766044);box(u,f.top-.04,v,.19,.10,.19,0x846a47);
   }
   for(const h of [.44,.82])rod([f.a[0],h,f.a[1]],[f.b[0],h,f.b[1]],.12,0x8d714c,true);
  }
  for(const t of site.tables){
   for(let j=0;j<5;j++)box(t.u,t.top-.045,t.v+(j-2)*.146,t.width,.09,.135,0x536845);
   for(const side of [-1,1]){
    box(t.u,.40,t.v+side*.67,t.width,.085,.31,0x596e48);
    for(const du of [-.77,.77])rod([t.u+du,.08,t.v+side*.77],[t.u+du,t.top-.11,t.v+side*.27],.11,0x516043,true);
   }
   for(const du of [-.77,.77])rod([t.u+du,.31,t.v-.79],[t.u+du,.31,t.v+.79],.105,0x5a6848,true);
  }
  for(const b of site.benches){
   for(let j=0;j<3;j++)box(b.u,.43,b.v+(j-1)*.16,b.width,.075,.145,0x866c46);
   for(const du of [-.78,.78]){
    box(b.u+du,.235,b.v-.19,.085,.47,.085,0x485041);box(b.u+du,.46,b.v+.20,.085,.92,.085,0x485041);
   }
   for(const h of [.68,.86])box(b.u,h,b.v+.24,b.width,.14,.075,0x826944);
  }
 }
 function agave(u,v,size,phase){
  for(let i=0;i<15;i++){
   const a=i*2.399963+phase,dir=[Math.cos(a),Math.sin(a)],r=size*(.71+(i%3)*.14),height=size*(.62+(i%4)*.14),w=size*.12;
   const mid=[u+dir[0]*r*.55,.23+height*.52,v+dir[1]*r*.55],tip=[u+dir[0]*r,height*.69,v+dir[1]*r];
   const left=[mid[0]-dir[1]*w,mid[1],mid[2]+dir[0]*w],right=[mid[0]+dir[1]*w,mid[1]-.045,mid[2]-dir[0]*w];
   quad([u,.03,v],left,tip,right,[0x587744,0x6d8849,0x768e4d,0x486b3d][i%4]);
  }
 }
 function buildTrees(){
  for(const [i,t] of site.trees.entries()){
   component='mature shade tree '+i;
   rod([t.u,.015,t.v],[t.u,t.height*.60,t.v],t.radius,0x969582);
   for(let j=0;j<5;j++){
    const angle=t.phase+j*2.399963,du=Math.cos(angle)*t.crown*.45,dv=Math.sin(angle)*t.crown*.45;
    rod([t.u,t.height*(.35+j*.018),t.v],[t.u+du,t.height*(.67+(j%2)*.035),t.v+dv],t.radius*(.47-j*.035),[0xa5a18a,0x858875,0x949782][j%3]);
   }
   for(const [j,[du,dv,height,radius,vertical]] of site.oakLobes.entries()){
    const shade=[0x4f6e42,0x5c7849,0x698250,0x557240,0x748951][(j+i)%5];
    ball(t.u+du*t.crown,t.height*height,t.v+dv*t.crown,t.crown*radius,t.height*vertical*.5,t.crown*radius,shade);
   }
  }
  component='entry agaves and prickly pear';
  for(const [u,v,size,phase] of [[-5.3,4.7,1.2,.2],[-4.9,8.0,.78,1.1],[6.0,15.4,1.15,.7],[4.0,14.8,.65,2.1]])agave(u,v,size,phase);
  for(const [u,v] of [[-5.9,6.4],[-4.5,3.4],[6.3,12.3]]){
   ball(u,.39,v,.18,.36,.11,0x78915c);ball(u-.20,.70,v-.02,.21,.30,.095,0x718a51);ball(u+.17,.91,v+.025,.18,.30,.09,0x7e965c);
   ball(u-.31,.97,v-.02,.13,.20,.075,0x8d9f60);ball(u+.24,1.15,v+.025,.12,.19,.07,0x7b9252);
  }
 }

 // Further park components below use the very same local plan as movement
 // and reservations; nothing is scattered into the clear entrance route.
 buildGrounds();buildPond();buildAdobe();buildGarnier();buildServiceBuildings();
 buildSign(site.sign,'welcome','welcome sign');buildSign(site.historySign,'history','history sign');buildFurniture();buildTrees();

 const plaqueMeshes=[],stats={meshes:0,triangles:0,geometryBytes:0,textures:1,animatedObjects:0,lights:0,components:{}};
 for(const b of batches.values()){
  const geo=new T.BufferGeometry();geo.setAttribute('position',new T.BufferAttribute(b.p.drain(),3));geo.setAttribute('normal',new T.BufferAttribute(b.n.drain(),3));
  if(b.m.vertexColors)geo.setAttribute('color',new T.BufferAttribute(b.c.drain(),3));if(b.m.map)geo.setAttribute('uv',new T.BufferAttribute(b.uv.drain(),2));
  indexExactGeometry(geo);geo.computeBoundingBox();geo.computeBoundingSphere();
  const mesh=cacheStaticTransform(new T.Mesh(geo,b.m));mesh.name='Los Encinos · '+b.name;mesh.castShadow=b.m===opaque;mesh.receiveShadow=b.m!==ink;group.add(mesh);
  const triangles=(geo.index?geo.index.count:geo.attributes.position.count)/3,bytes=Object.values(geo.attributes).reduce((n,a)=>n+a.array.byteLength,geo.index?.array.byteLength||0);
  stats.meshes++;stats.triangles+=triangles;stats.geometryBytes+=bytes;stats.components[b.name]=(stats.components[b.name]||0)+triangles;
  if(b.name==='history sign'&&b.m===ink)plaqueMeshes.push(mesh);
 }
 batches.clear();for(const geo of [cube,tube,fineTube,roundTube,disk,crown,smallCrown,plane])geo.dispose();
 cacheStaticTransform(group);group.userData.losEncinosPark={id:site.id,closedBuildings:true,sharedAcrossEras:true,stats};
 return {group,signFocus:site.signFocus,plaqueMeshes,stats};
}
