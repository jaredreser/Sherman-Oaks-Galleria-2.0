import * as T from './vendor/three.module.min.js';
import {animationStudio,animationStudioLayout as studio,animationStudioPoint as placed} from './animation-studio-plan.mjs';
import {animationAtlasRegions,createAnimationStudioCanvas} from './animation-studio-art.mjs';

const SCALE=.31;
const rectOutline=([w,n,e,s])=>[[w,n],[e,n],[e,s],[w,s]];

// Called inside the retained Imperial Bank exterior batch. All furniture is
// static. The Batman tribute survives in all developed eras. Only the
// Animaniacs addition uses the 1990s finish batch, without a scene loop.
export function buildAnimationStudio({material,box:worldBox,panel:worldPanel,cylinder:worldCylinder,shape:worldShape,sign:worldSign,add,at:worldAt,renovatedHistoric=draw=>draw()}){
 // Relocate the whole existing asset collection without duplicating textures
 // or creating another scene. Furniture retains its original dimensions.
 const box=(p,...args)=>worldBox(placed(p),...args);
 const panel=(a,b,...args)=>worldPanel(placed(a),placed(b),...args);
 const cylinder=(p,...args)=>worldCylinder(placed(p),...args);
 const shape=(ring,holes,...args)=>worldShape(ring.map(placed),holes.map(h=>h.map(placed)),...args);
 const sign=(a,b,...args)=>worldSign(placed(a),placed(b),...args);
 const at=(p,y)=>worldAt(placed(p),y);
 const plaster=material('animation studio warm plaster',0xe7ddc4);
 const ceiling=material('animation studio acoustic ceiling',0xd6d1bb);
 const blue=material('animation studio blue paint',0x214760);
 const brass=material('animation studio brass trim',0xbfa05c,{metalness:.3,roughness:.47});
 const wood=material('animation studio oak desks',0xb39366);
 const dark=material('animation studio charcoal',0x28363b);
 const cream=material('animation studio drawing paper',0xf3ead0);
 const carpet=material('animation studio blue green carpet',0x53706f,{roughness:.97});
 const cloth=material('animation studio upholstery',0x9e5d45,{roughness:.97});
 const iron=material('ACME anvil iron',0x59616a,{metalness:.72,roughness:.38});
 const light=material('animation studio ceiling diffuser',0xfff1cf,{emissive:0x807154,emissiveIntensity:.5});
 const glass=material('animation studio storefront glass',0x88b5bd,{transparent:true,opacity:.21,side:T.DoubleSide,depthWrite:false,roughness:.23});
 const atlas=new T.CanvasTexture(createAnimationStudioCanvas());atlas.name='animation studio shared picture atlas';
 atlas.colorSpace=T.SRGBColorSpace;atlas.anisotropy=4;
 const ink=new T.MeshBasicMaterial({map:atlas,side:T.FrontSide,toneMapped:false});ink.name='animation studio shared picture atlas';
 const up=new T.Vector3(0,1,0);

 function slab(bounds,y,h,mat){const[w,n,e,s]=bounds;box([(w+e)/2,(n+s)/2],y-h/2,(e-w)*SCALE,h,(s-n)*SCALE,mat)}
 function image(a,b,y,h,key,{frame=true}={}){
  const r=animationAtlasRegions[key],p=at(a,y),q=at(b,y),g=new T.PlaneGeometry(p.distanceTo(q),h);
  const uv=g.attributes.uv;
  for(let i=0;i<uv.count;i++)uv.setXY(i,(r.x+uv.getX(i)*r.w)/1024,1-(r.y+(1-uv.getY(i))*r.h)/1024);
  const rotation=new T.Quaternion().setFromAxisAngle(up,-Math.atan2(q.z-p.z,q.x-p.x));
  if(frame){
   const dx=b[0]-a[0],dz=b[1]-a[1],l=Math.hypot(dx,dz),off=.035/SCALE;
   const back=v=>[v[0]+dz/l*off,v[1]-dx/l*off];
   panel(back(a),back(b),y,h+.11,.055,dark);
  }
  add(g,ink,p.add(q).multiplyScalar(.5),rotation);g.dispose();
 }
 function wallArt(key,side,center,width,height,y=1.82){
  // The bank's first-floor slab begins at 2.90 m. Lower the wall displays
  // with the ceiling while leaving the desks and freestanding props full size.
  y*=.84;height*=.84;
  const half=width/SCALE/2;
  if(side==='back')image([center-half,440.78],[center+half,440.78],y,height,key);
  if(side==='east')image([444.22,center-half],[444.22,center+half],y,height,key);
  if(side==='west')image([343.78,center+half],[343.78,center-half],y,height,key);
 }
 const b=studio.interior;
 // One level floor reaches the pavement through the open door. The surrounding
 // office mass and upper floors remain the original exterior builder's work.
 shape(rectOutline([341,439.5,447,495]),[],-.002,carpet);
 slab([341,439.5,447,495],2.90,.09,ceiling);
 slab([341,439.5,343.7,495],2.81,2.81,plaster);
 slab([444.3,439.5,447,495],2.81,2.81,plaster);
 slab([341,439.5,447,440.7],2.81,2.81,plaster);
 // Baseboard bands make the room edges and the genuine doorway easy to read.
 panel([b[0],b[1]],[b[2],b[1]],.13,.26,.055,blue);
 panel([b[0],b[1]],[b[0],b[3]],.13,.26,.055,blue);
 panel([b[2],b[1]],[b[2],b[3]],.13,.26,.055,blue);
 for(const[w,e]of[[343.7,384.5],[398.5,444.3]]){
  panel([w,494.35],[e,494.35],1.405,2.81,.403,glass);
  panel([w,494.35],[e,494.35],.12,.24,.43,blue);
  for(let x=w;x<=e;x+=11)box([x,494.35],1.405,.06,2.81,.44,brass);
 }
 // Broad, permanently open entrance, without an invisible leaf across it.
 for(const x of studio.door)box([x,494.35],1.315,.085,2.63,.46,blue);
 panel([studio.door[0],494.35],[studio.door[1],494.35],2.68,.26,.46,blue);
 slab([384.5,492.3,398.5,495],.005,.025,dark);
 // Stand the panel slightly proud of the facade, clearing the retained
 // office-window mullions instead of letting them cross the studio name.
 for(const x of[379,404])box([x,495.21],3.70,.12,1.35,.13,dark);
 image([377,495.50],[406,495.50],3.70,1.685,'brand');
 sign([398,493.58],[385,493.58],2.68,.22,'EXIT  •  SEPULVEDA',7);
 // The studio ceiling is finite and just below the existing first-floor slab.
 for(const z of[449,468,486])for(const x of[359,391,423]){
  box([x,z],2.78,2.2,.055,.36,dark);box([x,z],2.742,2.08,.015,.29,light);
 }
 // Simple carpet insets guide visitors around the furniture, without rails.
 shape(rectOutline([380,463,404,492]),[],.002,blue);
 for(const x of[381,403])panel([x,463],[x,491],.004,.004,.018,brass);

 function legs(p,w,d,height){
  for(const x of[-1,1])for(const z of[-1,1])box([p[0]+x*(w/2-.12)/SCALE,p[1]+z*(d/2-.10)/SCALE],height/2,.065,height,.065,dark);
 }
 function desk(o){
  box(o.p,o.h-.04,o.w,.08,o.d,wood);legs(o.p,o.w,o.d,o.h-.08);
  // Drawing board, paper, ink cup and a compact task-lamp silhouette.
  box([o.p[0]-.8,o.p[1]],o.h+.04,1.07,.06,.72,cream);
  const drawing=o.id==='desk-middle'?'batmanStudy':o.id==='desk-east'?'daffy':'bugs';
  image([o.p[0]-2.35,o.p[1]-.6],[o.p[0]+1.1,o.p[1]-.6],1.1,drawing==='batmanStudy'?.535:.58,drawing);
  box([o.p[0]+3.25,o.p[1]],o.h+.1,.16,.2,.16,blue);
  for(let i=0;i<4;i++)box([o.p[0]+3.12+i*.09,o.p[1]],o.h+.25,.012,.25,.012,i%2?wood:brass);
  cylinder([o.p[0]-3.25,o.p[1]],o.h+.04,.13,.05,dark);
  cylinder([o.p[0]-3.25,o.p[1]],o.h+.26,.025,.42,dark);
  box([o.p[0]-2.9,o.p[1]],o.h+.48,.32,.10,.21,blue);
 }
 for(const o of studio.furniture){
  if(o.kind==='desk'){desk(o);continue}
  if(o.kind==='chair'){
   box(o.p,.48,.62,.10,.62,cloth);box([o.p[0],o.p[1]+.86],.78,.62,.43,.1,cloth);
   cylinder(o.p,.23,.035,.46,dark);box(o.p,.07,.59,.045,.09,dark);box(o.p,.07,.09,.045,.59,dark);continue;
  }
  if(o.kind==='reception'){
   box(o.p,.48,o.w-.2,.96,o.d-.1,blue);box(o.p,1.025,o.w,.11,o.d,wood);
   panel([o.p[0]-o.w/SCALE/2+.5,o.p[1]+o.d/SCALE/2+.02],[o.p[0]+o.w/SCALE/2-.5,o.p[1]+o.d/SCALE/2+.02],.65,.04,.015,brass);
   sign([o.p[0]-6.6,o.p[1]+o.d/SCALE/2+.08],[o.p[0]+6.6,o.p[1]+o.d/SCALE/2+.08],.55,.30,'ANIMATION',7);
   box([o.p[0]-4,o.p[1]],1.1,.55,.05,.38,cream);
   box([o.p[0]+4,o.p[1]],1.15,.28,.13,.21,dark);continue;
  }
  if(o.kind==='shelf'){
   box(o.p,.9,o.w,1.8,o.d,blue);
   for(const y of[.15,.62,1.1,1.58]){
    box([o.p[0]+.1,o.p[1]],y,o.w+.03,.06,o.d,wood);
    for(let i=0;i<6;i++)box([o.p[0]+.25,o.p[1]-2.7+i*.95],y+.15,.97,.23,.20,i%2?cream:wood);
   }
   continue;
  }
  if(o.kind==='anvil'){
   box(o.p,.275,1.25,.55,1.05,wood);
   for(const z of[-.43,.43])box([o.p[0],o.p[1]+z/SCALE],.275,1.28,.09,.06,dark);
   image([o.p[0]-1.7,o.p[1]+1.71],[o.p[0]+1.7,o.p[1]+1.71],.28,.42,'acme',{frame:false});
   const profile=new T.Shape();
   profile.moveTo(-.53,0);profile.lineTo(.48,0);profile.lineTo(.38,.10);profile.lineTo(.18,.15);
   profile.lineTo(.16,.34);profile.lineTo(.52,.35);profile.lineTo(.84,.48);profile.lineTo(.20,.54);
   profile.lineTo(-.56,.54);profile.lineTo(-.71,.45);profile.lineTo(-.35,.34);profile.lineTo(-.27,.15);profile.lineTo(-.49,.10);profile.closePath();
   const g=new T.ExtrudeGeometry(profile,{depth:.37,bevelEnabled:false,steps:1});
   add(g,iron,at([o.p[0],o.p[1]-.185/SCALE],.56));g.dispose();
   continue;
  }
  if(o.kind==='sofa'){
   box(o.p,.29,o.w,.46,o.d,cloth);box([o.p[0],o.p[1]+1.35],.69,o.w,.43,.20,cloth);
   for(const x of[-1,1])box([o.p[0]+x*(o.w/2-.12)/SCALE,o.p[1]],.55,.24,.46,o.d,cloth);
   for(const x of[-.75,0,.75])box([o.p[0]+x/SCALE,o.p[1]-.15],.55,.72,.10,.69,cloth);continue;
  }
  if(o.kind==='table'){
   box(o.p,.41,o.w,.06,o.d,wood);legs(o.p,o.w,o.d,.38);
   box([o.p[0]-1.1,o.p[1]],.47,.47,.045,.36,cream);continue;
  }
 }
 // Face the largest Batman poster toward the doorway, so entering the studio
 // reveals the artwork immediately. Its 2:1 print fits below the 2.81 m ceiling.
 const posterHalf=4.8/SCALE/2;
 image([391-posterHalf,440.80],[391+posterHalf,440.80],1.55,2.4,'batman');
 wallArt('bugs','back',361,2.8,2.1,1.92);
 wallArt('daffy','back',420,2.8,2.1,1.92);
 wallArt('acme','west',466,2.7,2.02,2.0);
 wallArt('process','west',475,2.4,1.2,1.9);
 wallArt('history','west',485,2.9,1.45,1.77);
 // A second drawing uses the same atlas tile as the middle animator's desk.
 const studyHalf=3.6/SCALE/2;
 image([444.22,460-studyHalf],[444.22,460+studyHalf],1.55,1.8,'batmanStudy');
 wallArt('looney','east',479,2.8,2.1,1.88);
 renovatedHistoric(()=>{
  // Match the shared board's bounds so no rim shows through this era overlay.
  const e=2.8/SCALE/2;
  image([444.16,479-e],[444.16,479+e],1.88*.84,2.1*.84,'animaniacs');
  sign([371,440.91],[382,440.91],.57,.29,'TERMITE TOWER',7);
 });
 return {atlas,entrance:animationStudio.entrance,interior:animationStudio.interior};
}
