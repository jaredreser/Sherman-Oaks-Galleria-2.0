import * as T from './vendor/three.module.min.js';
import {liberaceHouse as house,liberaceRectOutline as rect} from './liberace-house-plan.mjs';

// Static, batched scenery. One small identification texture, no extra lights,
// reflection captures, animated water or downloaded photographs are required.
export function buildLiberaceHouse({canvasMap,material,slab,box,panel,beam,cylinder,shape,add,at,quad,
 white,curb,bronze,green,wood,black,snowCaps}){
 const M=.31,up=new T.Vector3(0,1,0);
 const cream=material('Liberace pale cream stucco',0xe7ddc7,{roughness:.92});
 const roof=material('Liberace buff gray hipped roof',0x9c9c90,{roughness:.94});
 const glass=material('Liberace recessed shaded windows',0x40585b,{roughness:.38,metalness:.08});
 const curtains=material('Liberace ivory window curtains',0xcac5b0,{roughness:.94});
 const coping=material('Liberace black piano pool coping',0x202b29,{roughness:.55});
 const water=material('Liberace still turquoise pool',0x36a8ad,{roughness:.34,metalness:.08});
 const basin=material('Liberace pale pool basin',0x71bdba,{roughness:.7});
 const keys=material('Liberace ivory piano keys',0xf6f1dc,{roughness:.72});
 const {pool}=house;
 const face=(a,b,y,h,mat)=>{
  const p=at(a,y),q=at(b,y),g=new T.PlaneGeometry(p.distanceTo(q),h);
  const angle=-Math.atan2(q.z-p.z,q.x-p.x);
  add(g,mat,p.add(q).multiplyScalar(.5),new T.Quaternion().setFromAxisAngle(up,angle));g.dispose();
 };
 const verticalLoop=(outline,bottom,top,mat,reverse=false)=>{
  for(let i=0;i<outline.length;i++){
   const a=outline[i],b=outline[(i+1)%outline.length];
   const vertices=[at(a,bottom),at(b,bottom),at(b,top),at(a,top)];
   quad(reverse?vertices.reverse():vertices,mat);
  }
 };
 // The east walk is broad and open. The front path and pool deck are all
 // essentially flush, so nobody needs to negotiate a decorative curb.
 shape(rect(house.lot),[pool.water],-.12,green);
 shape(house.driveway,[],.012,curb);
 shape(house.frontPath,[],.013,curb);
 shape(rect(pool.deck),[pool.coping],.016,curb);
 shape([[-405,816],[-382,816],[-382,917],[-397,917],[-397,836],[-405,836]],[],.016,curb);
 shape(rect([-518,765,-405,767]),[],.014,curb);

 slab(house.main,house.wallTop,house.wallTop,cream);
 slab(house.wing,house.wallTop,house.wallTop,cream);
 // Two low hip roofs express the original L-shaped ranch silhouette.
 function hip({bounds,eave,ridge}){
  const [w,n,e,s]=bounds,cx=(w+e)/2,cz=(n+s)/2;
  const alongX=e-w>=s-n,half=alongX?(s-n)/2:(e-w)/2;
  const a=alongX?[w+half,cz]:[cx,n+half],b=alongX?[e-half,cz]:[cx,s-half];
  const corners=rect(bounds),surfaces=alongX?[
   [[corners[0],eave],[corners[1],eave],[b,ridge],[a,ridge]],
   [[corners[1],eave],[corners[2],eave],[b,ridge]],
   [[corners[2],eave],[corners[3],eave],[a,ridge],[b,ridge]],
   [[corners[3],eave],[corners[0],eave],[a,ridge]]
  ]:[
   [[corners[0],eave],[corners[1],eave],[a,ridge]],
   [[corners[1],eave],[corners[2],eave],[b,ridge],[a,ridge]],
   [[corners[2],eave],[corners[3],eave],[b,ridge]],
   [[corners[3],eave],[corners[0],eave],[a,ridge],[b,ridge]]
  ];
  for(const points of surfaces){
   const verts=points.map(([p,y])=>at(p,y)).reverse();
   quad(verts,roof);
   if(snowCaps)quad(points.map(([p,y])=>at(p,y+.018)).reverse(),snowCaps);
  }
  for(let i=0;i<4;i++)panel(corners[i],corners[(i+1)%4],eave-.045,.12,.16,white);
  beam(a,ridge+.012,b,ridge+.012,.032,roof,true);
 }
 hip(house.roofMain);hip(house.roofWing);

 // Windows use actual white mullions and shallow curtain strips, avoiding
 // per-window textures. The frames remain visibly attached to their walls.
 function window(a,b,bottom=0.65,height=2.18,divisions=3){
  const dx=b[0]-a[0],dz=b[1]-a[1],length=Math.hypot(dx,dz);
  const mid=[(a[0]+b[0])/2,(a[1]+b[1])/2];
  face(a,b,bottom+height/2,height,glass);
  for(const t of [.04,.18,.81,.95]){
   const p=[a[0]+dx*t,a[1]+dz*t],q=[a[0]+dx*Math.min(1,t+.035),a[1]+dz*Math.min(1,t+.035)];
   panel(p,q,bottom+height/2,height-.12,.022,curtains);
  }
  for(const y of [bottom,bottom+height])panel(a,b,y,.11,.10,white);
  for(let i=0;i<=divisions;i++){
   const p=[a[0]+dx*i/divisions,a[1]+dz*i/divisions];
   beam(p,bottom,p,bottom+height,.035,white,true);
  }
  panel(a,b,bottom+height*.47,.045,.09,white);
  // A shallow sill gives the long street-facing windows some depth.
  panel(a,b,bottom-.07,.12,.23,cream);
 }
 for(const [a,b] of [
  [[-500,769.91],[-484,769.91]],[[-480,769.91],[-461,769.91]],
  [[-430,769.91],[-416,769.91]]
 ])window(b,a);
 for(const [x0,x1] of [[-472,-452],[-446,-424]])window([x0,802.10],[x1,802.10],.66,2.12,4);
 window([-409.90,796],[-409.90,776],.66,2.12,4);
 window([-481.90,829],[-481.90,809],.66,2.12,4);
 window([-512.10,813],[-512.10,827],.74,2.0,3);
 // A simple garage door sits on the front of the short west wing. It does
 // not create an invitation into an unmodeled interior.
 panel([-508,837.08],[-486,837.08],1.30,2.60,.05,white);
 for(const y of [.43,.88,1.33,1.78,2.23])panel([-508,837.15],[-486,837.15],y,.022,.018,roof);
 for(const x of [-503,-491])box([x,837.19],1.34,.30,.055,.06,bronze);

 // Paired small dormers, visible in the historic postcard.
 for(const [w,n,e,s] of house.dormers){
  const b=[w,n,e,s],mid=(w+e)/2;
  slab(b,4.52,1.10,cream);
  window([e-.7,n-.10],[w+.7,n-.10],3.58,.77,1);
  quad([at([w-.6,n-.6],4.54),at([e+.6,n-.6],4.54),at([e+.6,s+.2],4.90),at([w-.6,s+.2],4.90)].reverse(),roof);
  if(snowCaps)quad([at([w-.6,n-.6],4.56),at([e+.6,n-.6],4.56),at([e+.6,s+.2],4.92),at([w-.6,s+.2],4.92)].reverse(),snowCaps);
  panel([w-.6,n-.65],[e+.6,n-.65],4.52,.13,.12,white);
 }
 // Taller entrance surround with a gently arched top and geometric transom.
 const [ew,en,ee,es]=house.entry,ec=(ew+ee)/2;
 slab(house.entry,4.87,4.87,cream);
 face([ee-.95,en-.08],[ew+.95,en-.08],2.66,4.60,glass);
 panel([ew+.80,en-.20],[ew+.80,es],2.50,5.0,.23,white);
 panel([ee-.80,en-.20],[ee-.80,es],2.50,5.0,.23,white);
 for(const x of [ew+.7,ee-.7])box([x,en-.28],2.48,.21,4.96,.24,white);
 for(const y of [.14,2.45,4.93])panel([ew+.75,en-.29],[ee-.75,en-.29],y,.16,.23,white);
 for(const x of [ec-.30,ec+.30])box([x,en-.37],1.16,.055,.48,.095,bronze);
 box([ec,en-.24],1.28,.055,2.35,.08,white);
 // Stylized sheet-music/geometric glazing echoes the photographed transom.
 for(const [i,y] of [2.72,3.22,3.72,4.22,4.72].entries()){
  const inset=i%2?1.7:.7;
  panel([ew+inset,en-.26],[ee-inset,en-.26],y,.055,.075,white);
 }
 for(const [x,y0,y1] of [[ew+3,2.72,3.22],[ee-3,2.72,3.22],[ec,3.22,3.72],[ew+3,3.72,4.22],[ee-3,3.72,4.22],[ec,4.22,4.72]])beam([x,en-.27],y0,[x,en-.27],y1,.028,white,true);
 const arch=[];
 for(let i=0;i<=12;i++){
  const x=ew+(ee-ew)*i/12,y=5.0+.65*Math.sin(Math.PI*i/12);
  arch.push([x,y]);
 }
 for(let i=0;i<12;i++){
  const [x0,y0]=arch[i],[x1,y1]=arch[i+1];
  quad([at([x0,en],4.86),at([x1,en],4.86),at([x1,en],y1),at([x0,en],y0)].reverse(),cream);
  quad([at([x0,es],y0),at([x1,es],y1),at([x1,es],4.86),at([x0,es],4.86)].reverse(),cream);
  quad([at([x0,en],y0),at([x1,en],y1),at([x1,es],y1),at([x0,es],y0)].reverse(),white);
  beam([x0,en-.07],y0,[x1,en-.07],y1,.07,white,true);
  if(snowCaps)quad([at([x0,en],y0+.018),at([x1,en],y1+.018),at([x1,es],y1+.018),at([x0,es],y0+.018)].reverse(),snowCaps);
 }
 // Two restrained chimneys, safely inside the solid building footprint.
 for(const {p,h} of house.chimneys){
  box(p,h-.60,.68,1.20,.85,cream);box(p,h+.04,.79,.14,.96,white);
 }

 // Grand-piano pool: one straight side, a rounded distant end, a pronounced
 // waist opposite the straight side, and a broad straight keyboard end.
 shape(pool.water,[],pool.floorHeight,basin);
 shape(pool.water,[],pool.waterHeight,water);
 shape(pool.coping,[pool.water],pool.copingHeight,coping);
 verticalLoop(pool.water,pool.floorHeight,pool.copingHeight,coping);
 verticalLoop(pool.coping,.004,pool.copingHeight,coping,true);
 // Broad ivory keyboard is painted on the deck, as in the reference photo.
 shape(rect(pool.keyboard),[],.021,keys);
 const [kw,kn,ke,ks]=pool.keyboard,keyWidth=(ke-kw)/52;
 for(let i=1;i<52;i++)panel([kw+keyWidth*i,kn],[kw+keyWidth*i,ks],.025,.008,.012,coping);
 // An 88-key pattern begins on A: black keys fall after A, C, D, F and G.
 for(let i=0;i<51;i++)if([0,2,3,5,6].includes(i%7)){
  const x=kw+(i+1)*keyWidth;
  shape(rect([x-keyWidth*.31,kn,x+keyWidth*.31,kn+(ks-kn)*.60]),[],.030,coping);
 }
 panel([kw,ks],[ke,ks],.025,.012,.035,coping);
 // Small static diving board at the rounded end. Its exact footprint is
 // shared with pedestrian, vehicle and flight collision helpers.
 const [bw,bn,be,bs]=pool.board;
 slab(pool.board,.55,.11,white);
 for(const z of [bn+1,bn+4])box([(bw+be)/2,z],.22,.38,.44,.28,bronze);
 for(let z=bn+1;z<bs;z+=1.2)panel([bw+.3,z],[be-.3,z],.608,.006,.013,curtains);
 // A visible ladder is only a slim fixture at the west lip.
 for(const z of [858.1,861.1]){
  const path=[[-457.6,.22],[-458.0,.68],[-459.1,.79],[-460.1,.65],[-460.4,.08]];
  for(let i=0;i<path.length-1;i++)beam([path[i][0],z],path[i][1],[path[i+1][0],z],path[i+1][1],.022,bronze);
 }
 for(const y of [-.10,.11,.32])beam([-457.6,858.1],y,[-457.6,861.1],y,.023,bronze);

 // Low backyard fencing keeps the residential setting readable, while the
 // broad front and east walk remain open. No decorative gates block entry.
 for(const fence of house.fences){
  const {a,b,height}=fence,dx=b[0]-a[0],dz=b[1]-a[1],length=Math.hypot(dx,dz);
  if(fence.music){
   for(const y of [.22,.35,.48,.61,.74])beam(a,y,b,y,.018,bronze,true);
   for(const t of [0,1]){const p=[a[0]+dx*t,a[1]+dz*t];box(p,height/2,.10,height,.10,bronze)}
   for(const [t,h] of [[.18,.37],[.42,.61],[.67,.48],[.83,.28]]){
    const p=[a[0]+dx*t,a[1]+dz*t],q=[p[0],p[1]-.65];
    const g=new T.SphereGeometry(.11,8,4);
    add(g,bronze,at(p,h),undefined,new T.Vector3(.35,.70,1.25));g.dispose();
    beam(q,h,q,h+.46,.025,bronze,true);
   }
  }else{
   panel(a,b,height/2,height,.10,wood);
   const count=Math.ceil(length/4);
   for(let i=0;i<=count;i++){
    const t=i/count,p=[a[0]+dx*t,a[1]+dz*t];
    box(p,height/2,.055,height+.05,.055,cream);
   }
   beam(a,height,b,height,.045,wood,true);
  }
 }
 // A few clipped shrubs give scale without filling the garden with foliage.
 const shrubGeo=new T.IcosahedronGeometry(1,0);
 for(const [p,w,h,d] of [
  [[-502,763],2.2,.82,1.02],[[-481,763],2.15,.82,1.02],[[-421,763],2.45,.84,1.02],
  [[-520,807],1.30,.95,1.4],[[-365,866],1.5,1.08,1.4],[[-366,900],1.5,1.10,1.4],
  [[-501,889],2.0,1.3,1.8]
 ])add(shrubGeo,green,at(p,h/2),undefined,new T.Vector3(w,h,d));
 shrubGeo.dispose();
 // A simple poolside bench faces the keyboard. The deck around it stays wide.
 box([-483,904],.43,.54,.12,1.92,white);
 box([-484.15,904],.83,.09,.73,1.92,white);
 for(const z of [901.4,906.6])box([-483,z],.20,.34,.40,.12,bronze);

 // One modest plaque identifies the discovery. It uses one 512 x 128 texture.
 const plaqueMap=canvasMap(512,128,(g,W,H)=>{
  g.fillStyle='#233e3b';g.fillRect(0,0,W,H);
  g.strokeStyle='#c7af70';g.lineWidth=4;g.strokeRect(6,6,W-12,H-12);
  g.textAlign='center';g.textBaseline='middle';g.fillStyle='#f3e8c7';
  g.font='bold 38px Georgia';g.fillText('Liberace’s Piano Pool',W/2,48,W-24);
  g.font='22px Arial';g.fillText('Sherman Oaks home · 1953',W/2,91,W-30);
 });
 plaqueMap.name='Liberace piano pool identification';
 const plaqueMat=material('Liberace garden plaque',0xffffff,{map:plaqueMap,roughness:.8});
 const {a,b,p}=house.plaque;
 panel(a,b,1.23,.80,.10,bronze);
 face(a.map((n,i)=>n+(i===1?-.19:0)),b.map((n,i)=>n+(i===1?-.19:0)),1.23,.77,plaqueMat);
 for(const x of [p[0]-3.5,p[0]+3.5])box([x,p[1]],.55,.09,1.10,.09,bronze);
 return {id:house.id,poolOutline:pool.water,discovery:house.discovery};
}
