import * as T from './vendor/three.module.min.js';
import {venturaYaw} from './road-grid.mjs';
import {gelsonsPoint,gelsonsMarket,gelsonsLotWest} from './gelsons-market-plan.mjs';
import {buildGelsonsGroceries} from './gelsons-groceries.mjs';

// Rectified outlines traced from the supplied close-up. Each group holds a
// letter or ligature followed by its counters. The script is actual metal
// lettering with depth, and is readable from below and from oblique angles.
const scriptContours=[
 [[[32.0,6.4],[37.3,6.6],[41.1,8.1],[43.3,11.0],[43.4,12.8],[42.9,14.0],[41.1,15.5],[38.3,15.7],[37.1,15.0],[34.3,11.5],[31.8,10.6],[29.8,10.5],[26.1,11.2],[21.6,13.0],[16.7,16.3],[11.6,22.3],[7.5,31.3],[6.5,36.3],[6.5,41.5],[8.1,45.9],[11.6,48.9],[14.1,49.8],[17.1,50.0],[22.6,48.9],[29.0,45.7],[34.8,40.3],[37.2,36.9],[37.8,35.0],[37.5,34.2],[36.8,33.9],[34.6,34.7],[22.6,40.5],[21.3,40.4],[20.3,39.8],[19.8,38.8],[19.8,37.8],[20.6,36.3],[23.1,34.5],[32.9,30.4],[36.8,29.4],[39.8,29.5],[41.7,30.4],[42.8,32.5],[42.8,34.5],[41.3,39.9],[39.2,50.5],[39.7,54.8],[42.3,56.4],[43.1,57.5],[43.0,59.0],[42.1,59.9],[40.3,60.4],[38.3,60.1],[36.3,58.7],[35.2,57.1],[34.0,53.0],[34.8,47.0],[34.6,46.5],[27.2,51.4],[23.8,53.0],[17.8,54.7],[13.1,54.9],[8.8,54.2],[5.1,52.4],[2.1,49.6],[1.0,47.5],[0.0,43.7],[0.2,35.7],[2.6,27.8],[6.8,20.8],[11.2,16.0],[17.1,11.4],[23.8,8.2],[27.3,7.1]]],
 [[[90.5,0.0],[91.8,0.0],[93.6,0.9],[94.9,2.7],[95.2,7.0],[94.3,11.2],[93.2,15.1],[89.1,24.4],[85.8,30.2],[79.3,39.9],[79.0,41.9],[79.9,46.7],[81.3,49.1],[83.1,50.4],[85.1,50.4],[87.3,49.4],[92.9,44.1],[103.4,30.4],[105.3,29.5],[106.3,29.8],[106.9,30.6],[106.5,35.1],[109.9,43.0],[110.7,46.8],[110.3,49.3],[109.3,51.2],[108.1,52.8],[105.8,54.4],[103.2,55.2],[100.6,55.3],[98.1,54.9],[95.8,53.8],[94.6,52.0],[94.9,51.0],[95.6,50.3],[97.1,50.3],[99.6,51.5],[101.3,51.6],[102.8,51.0],[104.2,49.2],[104.7,47.3],[104.4,44.5],[102.3,39.8],[101.3,39.1],[91.6,50.4],[87.1,54.1],[84.6,55.0],[82.3,55.0],[79.6,54.0],[77.3,52.4],[75.3,49.4],[74.1,46.7],[73.3,46.4],[67.6,51.6],[63.8,53.9],[59.1,55.4],[56.1,55.3],[52.8,54.2],[50.6,52.2],[49.2,49.8],[48.3,46.0],[49.4,40.6],[51.3,36.9],[54.8,33.8],[58.8,32.8],[61.1,32.9],[63.8,34.3],[65.0,36.1],[65.4,38.7],[64.7,40.9],[63.4,42.8],[61.2,45.2],[56.3,48.9],[56.0,49.9],[56.7,51.0],[59.1,51.7],[61.6,51.2],[65.6,49.0],[71.1,43.8],[73.1,40.8],[74.2,26.4],[76.3,17.5],[77.6,13.8],[80.5,8.2],[83.6,4.3],[86.6,1.5]],[[90.3,3.7],[87.5,6.3],[84.9,10.2],[81.6,17.8],[80.5,21.7],[79.0,32.4],[79.3,33.4],[79.9,33.2],[85.9,23.5],[89.8,14.0],[91.1,9.3],[91.6,5.3],[91.2,4.0]],[[58.6,36.5],[56.8,37.4],[55.3,39.9],[54.2,44.6],[54.8,45.5],[55.8,45.0],[58.8,42.1],[60.6,39.2],[60.3,37.1]]],
 [[[126.2,31.4],[131.3,31.8],[133.6,33.2],[134.2,34.8],[133.7,35.8],[132.8,36.1],[130.1,35.0],[127.1,34.9],[125.1,36.0],[123.8,37.5],[122.6,40.2],[121.7,45.9],[122.3,49.9],[123.3,51.4],[125.6,51.5],[128.2,49.2],[130.8,44.6],[131.9,41.7],[132.4,38.5],[133.1,37.4],[134.1,36.8],[135.3,36.8],[136.3,37.2],[137.1,38.1],[137.1,40.5],[135.0,46.9],[132.9,50.2],[130.6,52.5],[127.8,54.3],[125.1,55.4],[121.6,55.2],[118.8,53.9],[116.4,51.4],[115.3,46.6],[115.5,43.6],[116.5,39.6],[117.5,37.2],[119.6,34.5],[122.3,32.6]]],
 [[[159.2,33.1],[161.3,33.6],[163.0,35.6],[164.2,46.2],[165.1,49.2],[166.1,50.0],[167.1,50.1],[169.8,47.9],[171.1,47.7],[172.1,48.8],[171.8,50.6],[169.6,53.0],[167.1,54.0],[164.8,54.2],[161.6,52.9],[160.1,51.4],[158.5,48.4],[157.4,40.5],[156.8,39.9],[155.0,41.2],[152.1,46.0],[146.6,55.2],[143.8,55.4],[142.0,54.2],[141.5,53.0],[142.2,46.2],[143.3,39.8],[144.7,34.6],[147.6,33.4],[149.3,33.6],[150.3,34.4],[150.6,35.7],[149.3,40.4],[149.8,41.2],[152.2,37.8],[155.6,34.6],[157.3,33.5]]],
 [[[180.5,19.3],[182.1,19.6],[183.3,20.7],[184.1,22.7],[184.0,24.7],[182.9,27.6],[181.1,30.1],[178.3,32.3],[176.3,32.9],[174.8,32.7],[174.4,31.7],[177.8,28.7],[178.9,27.2],[179.1,25.7],[177.7,23.1],[177.5,21.6],[178.7,19.9]]],
 [[[196.7,28.4],[197.8,28.7],[198.6,29.6],[197.9,33.9],[202.4,44.2],[202.9,47.2],[202.1,50.2],[199.5,53.3],[197.3,54.2],[194.1,54.8],[191.8,54.7],[189.3,53.8],[187.4,52.6],[185.8,50.9],[184.8,51.0],[182.8,53.2],[181.1,54.1],[179.3,53.6],[178.4,52.4],[179.0,50.4],[183.4,46.4],[187.5,41.6],[195.0,29.3]],[[193.8,39.3],[188.3,46.9],[188.6,47.8],[191.6,50.1],[193.3,50.6],[194.8,50.3],[196.1,49.6],[196.9,48.4],[196.7,44.1],[194.9,39.8]]],
];

function scriptShapes(){
 const path=(loop,hole)=>{
  const pts=loop.map(([x,y])=>new T.Vector2((x-101.45)/202.9,(30.2-y)/202.9));
  const p=hole?new T.Path(pts):new T.Shape(pts);p.closePath();return p;
 };
 return scriptContours.map(([outer,...holes])=>{
  const s=path(outer,false);s.holes=holes.map(loop=>path(loop,true));return s;
 });
}
function brickwork(g,w,h){
 const cols=16,rows=16,bw=w/cols,bh=h/rows;
 g.fillStyle='#ae806c';g.fillRect(0,0,w,h);
 let seed=1945;const rand=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296);
 for(let row=0;row<rows;row++)for(let col=-1;col<=cols;col++){
  const x=(col+(row%2)*.5)*bw,y=row*bh,shade=Math.round(rand()*18);
  g.fillStyle='rgb('+(148+shade)+','+(73+shade)+','+(56+shade)+')';g.fillRect(x+.9,y+.9,bw-1.6,bh-1.6);
  g.fillStyle='rgba(226,175,145,.28)';g.fillRect(x+1,y+1,bw-2,1);
 }
 for(let i=0;i<8600;i++){g.fillStyle=i%2?'rgba(243,201,161,.10)':'rgba(74,41,38,.14)';g.fillRect(rand()*w,rand()*h,1+rand()*2,1)}
}
function marketPlaque(g,w,h){
 g.fillStyle='#204535';g.fillRect(0,0,w,h);g.fillStyle='#39734c';g.fillRect(5,5,w-10,h-10);
 g.strokeStyle='#67926b';g.lineWidth=2;g.strokeRect(8,8,w-16,h-16);
 const line='FRESH MARKET';g.save();g.translate(w/2,h*.51);g.fillStyle='#f3f4dc';g.font='bold 78px Arial, sans-serif';
 g.textAlign='center';g.textBaseline='middle';g.scale((w*.89)/g.measureText(line).width,1);g.fillText(line,0,0);g.restore();
}
// The open sign rack above the glass return has individual freestanding letters.
const rackLetterPaths={
 G:[[[.93,.84],[.74,.97],[.42,.98],[.18,.83],[.07,.56],[.10,.29],[.28,.10],[.60,.04],[.91,.16],[.91,.47],[.59,.47]]],
 E:[[[.88,.96],[.14,.96],[.14,.05],[.9,.05]],[[.16,.51],[.76,.51]]],
 L:[[[.13,.96],[.13,.05],[.88,.05]]],
 S:[[[.87,.85],[.68,.97],[.38,.96],[.19,.83],[.18,.68],[.33,.56],[.69,.45],[.84,.32],[.82,.17],[.63,.06],[.37,.05],[.14,.17]]],
 O:[[[.50,.97],[.76,.91],[.89,.71],[.91,.43],[.84,.19],[.63,.06],[.37,.05],[.16,.20],[.09,.46],[.12,.73],[.25,.91],[.50,.97]]],
 N:[[[.14,.05],[.14,.96],[.88,.05],[.88,.96]]],
 "'":[[[.52,.97],[.47,.80],[.35,.75]]]
};

export function buildGelsonsMarket(kit){
 const {material,box,panel,beam,cylinder,shape,add,at,canvasMap}=kit;
 const site=gelsonsMarket,point=gelsonsPoint,up=new T.Vector3(0,1,0),qYaw=a=>new T.Quaternion().setFromAxisAngle(up,a);
 const mat=(name,col,opts={})=>material('Gelsons '+name,col,opts);
 const stucco=mat('warm gray stucco',0xc5c1af),coping=mat('stone coping',0xcecfc3),brick=mat('brick masonry',0xac705a);
 const silver=mat('silver paneling',0xaeb5b4,{metalness:.24,roughness:.48}),trim=mat('window mullions',0xb7c1ba,{metalness:.36,roughness:.41});
 const joint=mat('silver panel seams',0x76827f),earth=mat('bark mulch',0x745b42),grass=mat('corner grass',0x7e995e);
 const dark=mat('letter returns',0x283238),white=mat('ivory script',0xfffbed,{emissive:0xf2ecd7,emissiveIntensity:.32});
 const green=mat('evergreen paint',0x36614e),red=mat('red enamel',0x872c24,{emissive:0x63180e,emissiveIntensity:.14});
 const glass=mat('storefront tinted glass',0x345653,{transparent:true,opacity:.53,depthWrite:false,roughness:.26,metalness:.18,side:T.DoubleSide});
 const upperGlass=mat('curved canopy glass',0x3c5557,{side:T.DoubleSide,roughness:.25,metalness:.26});
 const paving=mat('store sidewalk concrete',0xbdb9a6),floorMat=mat('market terrazzo',0xc3bda6,{roughness:.57});
 const parking=mat('customer lot asphalt',0x6a6c68),lines=mat('parking stall paint',0xece9d5);
 const blue=mat('accessible blue enamel',0x446c88),yellow=mat('traffic yellow',0xcbac66);
 const roofMat=mat('market roof membrane',0x9e9e93),ceiling=mat('cream acoustic ceiling',0xd4d1b7);
 const lamp=mat('fluorescent diffuser',0xfff3c5,{emissive:0xffedc0,emissiveIntensity:.65});
 const leaf=[0x537947,0x689147,0x386344,0x749951].map((col,i)=>mat('palm blades '+i,col,{side:T.DoubleSide,roughness:1}));
 const trunk=mat('palm bark',0x92826d),ringMat=mat('leaf scar',0x70614d),skirt=mat('palm thatch',0x8d7859,{side:T.DoubleSide});
 const lowLeaf=mat('clipped planting',0x587749),newLeaf=mat('new leaf growth',0x749559);
 const block=(u,v,y,w,h,d,m,extraYaw=0)=>box(point(u,v),y,w,h,d,m,venturaYaw+extraYaw);
 const wall=(a,b,y,h,d,m)=>panel(point(...a),point(...b),y,h,d,m);
 const bar=(a,h,b,k,r,m,flat=false)=>beam(point(...a),h,point(...b),k,r,m,flat);
 const circ=(u,v,y,r,h,m)=>cylinder(point(u,v),y,r,h,m,true);
 const rect=([w,n,e,s])=>[[w,n],[e,n],[e,s],[w,s]];
 const surface=(corners,y,m)=>shape(corners.map(p=>point(...p)),[],y,m);
 const deck=(bounds,y,m)=>surface(rect(bounds),y,m);
 const slab=([w,n,e,s],top,h,m)=>block((w+e)/2,(n+s)/2,top-h/2,e-w,h,s-n,m);
 const shell=site.shop,[w,n,e,s]=shell,[vw,vn,,vs]=site.vestibule;
 function meshFaces(triangles,m){
  const g=new T.BufferGeometry(),vertices=[];
  for(const triangle of triangles)for(const [u,v,h] of triangle){const p=at(point(u,v),h);vertices.push(p.x,p.y,p.z)}
  g.setAttribute('position',new T.Float32BufferAttribute(vertices,3));g.computeVertexNormals();add(g,m);g.dispose();
 }
 function facade(a,b,y0,y1,m,uvScale){
  const A=at(point(...a),(y1+y0)/2),B=at(point(...b),(y1+y0)/2),width=A.distanceTo(B),h=y1-y0;
  const g=new T.PlaneGeometry(width,h);
  if(uvScale){const uv=g.attributes.uv;for(let i=0;i<uv.count;i++)uv.setXY(i,uv.getX(i)*width/uvScale[0],uv.getY(i)*h/uvScale[1])}
  const angle=-Math.atan2(B.z-A.z,B.x-A.x);add(g,m,A.add(B).multiplyScalar(.5),qYaw(angle));g.dispose();
 }
 const brickMap=canvasMap(512,256,brickwork);
 brickMap.wrapS=brickMap.wrapT=T.RepeatWrapping;
 const bricks=mat('fired red brick faces',0xffffff,{map:brickMap,roughness:.94});
 const plaqueMap=canvasMap(768,128,marketPlaque);
 const plaque=mat('green FRESH MARKET sign',0xffffff,{map:plaqueMap,emissive:0xffffff,emissiveMap:plaqueMap,emissiveIntensity:.16});
 const scripts=scriptShapes(),signGeo=new T.ExtrudeGeometry(scripts,{depth:.012,bevelEnabled:false,steps:1}),scriptFace=new T.ShapeGeometry(scripts);
 // Face normals are supplied in the market's u,v system. Letter X follows
 // the viewer's right, both on the street side and on the parking entrance.
 function script(u,v,y,width,nu,nv,ink,shadow=true){
  const a=at(point(u,v),y),end=at(point(u+nv,v-nu),y),dir=-Math.atan2(end.z-a.z,end.x-a.x);
  const orient=qYaw(dir),scale=new T.Vector3(width,width,width);
  if(shadow){
   const drop=at(point(u-nu*.008+nv*.042,v-nv*.008-nu*.042),y-.055);
   add(signGeo,dark,drop,orient,scale);
  }
  const push=shadow?width*.010+.011:.010;
  add(signGeo,ink,at(point(u+nu*push,v+nv*push),y),orient,scale);
  add(scriptFace,ink,at(point(u+nu*(push+width*.012+.001),v+nv*(push+width*.012+.001)),y),orient,scale);
 }
 // Join the Ventura sidewalk to the Hayvenhurst pavement and leave a flush
 // entrance wide enough for a vehicle to turn from the avenue into the lot.
 surface([[gelsonsLotWest(0),0],[site.lotEast,0],[site.lotEast,site.lotDepth],[gelsonsLotWest(site.lotDepth),site.lotDepth]],.003,paving);
 surface([[gelsonsLotWest(33.2),33.2],[37.9,33.2],[37.9,53.7],[gelsonsLotWest(53.7),53.7]],.016,parking);
 for(const [a,b] of [[33.2,35.4],[44.4,53.7]])wall([gelsonsLotWest(a)+.15,a],[gelsonsLotWest(b)+.15,b],.082,.14,.20,coping);
 deck([1.3,30.95,37.8,33.2],.045,paving);
 for(const u of [5.3,8.35,11.4,14.45,17.5,20.55,23.6,26.65,29.7,32.75,35.8]){
  wall([u,45.1],[u,50.8],.024,.01,.075,lines);
 }
 for(const [i,u] of [6.825,9.875,12.925,15.975,19.025,22.075,25.125,28.175,31.225,34.275].entries()){
  block(u,50.1,.082,1.58,.13,.19,i===0?blue:coping);
 }
 for(let i=0;i<6;i++)wall([2.12,44.9+i*.95],[4.5,45.7+i*.95],.024,.012,.10,blue);
 // Corner monument on a small tapered lawn, visible on either approach.
 surface([[-.85,1.44],[5.65,1.44],[5.65,4.88],[3.5,8.55],[-.78,8.55]],.033,grass);
 const mon=site.monument,cs=Math.cos(mon.angle),sn=Math.sin(mon.angle),mn=[sn,cs];
 const signBox=(y,width,h,d,m)=>block(mon.u,mon.v,y,width,h,d,m,mon.angle);
 signBox(.10,mon.w+.22,.2,mon.d+.24,earth);signBox(.27,mon.w,.29,mon.d,brick);signBox(.85,mon.w,1.07,mon.d,stucco);
 signBox(1.40,mon.w+.05,.095,mon.d+.06,coping);
 for(const side of [-1,1]){
  const nu=mn[0]*side,nv=mn[1]*side,offset=mon.d/2+.012;
  script(mon.u+nu*offset,mon.v+nv*offset,.89,3.36,nu,nv,dark,false);
 }
 // Long Ventura elevation: stippled red-brick plinth and parapet, silver
 // horizontal panels, concrete cap and a shadow below the sheet-metal band.
 const northWall=[w,n,e,n+.21];
 slab(northWall,site.parapet,site.parapet,brick);
 facade([e,n-.015],[w,n-.015],0,7.44,bricks,[4.8,1.6]);
 block((w+e)/2,n-.068,4.02,e-w,2.98,.13,silver);
 for(const y of [2.56,3.49,4.46,5.48])wall([w,n-.144],[e,n-.144],y,.025,.024,joint);
 for(let u=w+2.14;u<e;u+=4.18)block(u,n-.145,4.03,.021,2.89,.022,joint);
 wall([w,n-.13],[e,n-.13],2.51,.12,.17,joint);
 wall([w,n],[e,n],site.parapet,.10,.34,coping);
 // Behind the front parapet, the interior is a genuinely open room.
 slab([e-.19,n,e,s],site.parapet,site.parapet,stucco);slab([w,s-.19,e,s],site.parapet,site.parapet,stucco);
 slab([w,n,w+.20,vn],site.parapet,site.parapet,stucco);slab([w,vs,w+.20,s],site.parapet,site.parapet,stucco);
 facade([w-.015,n],[w-.015,vn],.015,2.48,bricks,[4.8,1.6]);facade([w-.015,vs],[w-.015,s],.015,2.48,bricks,[4.8,1.6]);
 wall([w,n],[w,vn],site.parapet,.12,.28,coping);wall([w,vs],[w,s],site.parapet,.12,.28,coping);
 wall([w, vn],[w,vs],5.93,3.07,.23,stucco);
 slab(shell,site.roof,.22,roofMat);slab([w+.1,n+.1,e-.1,s-.1],5.67,.065,ceiling);
 slab(shell,.046,.039,floorMat);slab([vw,vn,w+.02,vs],.046,.039,floorMat);
 for(const [u,v,rw,rd,rh] of site.rooftop){block(u,v,site.roof+rh/2,rw,rh,rd,joint);block(u,v,site.roof+rh,rw+.15,.10,rd+.15,silver)}
 for(const v of [7.5,12.3,17.4,22.0,26.1])for(const u of [11.8,18.5,25.2,32.1]){
  block(u,v,5.60,3.25,.054,.47,silver);block(u,v,5.555,3.13,.04,.40,lamp);
 }
 const terrazzoMap=canvasMap(128,128,(g,m,n)=>{
  g.fillStyle='#d4cebb';g.fillRect(0,0,m,n);
  let seed=828;const next=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296);
  for(let i=0;i<510;i++){g.fillStyle=i%3?'#c2bcae':'#e0dbcc';g.fillRect(next()*m,next()*n,.8+next()*1.15,.8+next()*1.1)}
  g.fillStyle='#bcb8a8';g.fillRect(0,0,1,n);g.fillRect(0,0,m,1);
 });
 terrazzoMap.wrapS=terrazzoMap.wrapT=T.RepeatWrapping;
 const terrazzo=mat('speckled stone floor',0xffffff,{map:terrazzoMap,roughness:.55});
 deck(shell,.054,terrazzo);deck([vw,vn,w,vs],.054,terrazzo);
 const ceilingRail=mat('suspended ceiling grid',0xbcbca9);
 for(let u=w+.9;u<e;u+=1.22)wall([u,n],[u,s],5.601,.011,.018,ceilingRail);
 for(let v=n+1.04;v<s;v+=2.44)wall([w,v],[e,v],5.601,.011,.018,ceilingRail);
 script(e-.215,17.45,3.58,5.10,-1,0,green,false);
 wall([e-.208,n+.12],[e-.208,s-.18],2.70,.083,.064,green);
 wall([e-.204,n+.12],[e-.204,s-.18],2.82,.038,.054,coping);
 const scriptU=15.55;
 script(scriptU,n-.161,5.36,8.1,0,-1,white);
 // The smaller badge is seen when turning into Hayvenhurst.
 script(w-.14,7.62,5.03,4.45,-1,0,white);
 block(w-.06,7.62,3.78,.12,.89,4.31,dark);
 facade([w-.132,5.50],[w-.132,9.74],3.37,4.17,plaque);
 // The barrel-shaped glazing turns through a quarter circle to reach the
 // store wall. Clear curved ribs carry on into vertical mullions below it.
 const radius=w-vw,baseY=2.78;
 function bend(v,theta){return [w-radius*Math.cos(theta),v,baseY+radius*Math.sin(theta)]}
 const steelArc=(v)=>{
  for(let i=0;i<8;i++){
   const [au,av,ay]=bend(v,i*Math.PI/16),[bu,bv,by]=bend(v,(i+1)*Math.PI/16);
   bar([au,av],ay,[bu,bv],by,.033,trim);
  }
 };
 const mullions=[vn,12.65,14.32,...site.door,21.05,22.76,24.49,vs];
 const glazing=[];
 for(let i=1;i<mullions.length;i++){
  const a=mullions[i-1],b=mullions[i];
  if(a!==site.door[0]){
   block(vw,(a+b)/2,1.53,.049,2.42,b-a-.05,glass);
   block(vw+.018,(a+b)/2,.25,.15,.4,b-a,stucco);
   block(vw-.031,(a+b)/2,1.15,.062,.044,b-a,trim);
  }else{
   // The sliding leaves are stacked at the jambs. There is a real doorway
   // from the parking path into the aisle, with nothing drawn across it.
   for(const [edge,dir] of [[a,-1],[b,1]]){
    block(vw-.06,edge+dir*.36,1.28,.055,2.39,.72,glass);
    block(vw-.077,edge+dir*.71,1.29,.057,2.41,.044,trim);
    block(vw-.08,edge+dir*.36,1.05,.065,.055,.72,trim);
   }
   block(vw-.006,(a+b)/2,2.62,.21,.23,b-a,trim);
   block(vw-.058,(a+b)/2,2.447,.10,.12,.32,dark);
  }
  for(let k=0;k<8;k++){
   const angle=k*Math.PI/16,t=(k+1)*Math.PI/16;
   glazing.push([bend(a,angle),bend(a,t),bend(b,t)],[bend(a,angle),bend(b,t),bend(b,angle)]);
  }
 }
 meshFaces(glazing,upperGlass);
 for(const v of mullions){block(vw-.02,v,baseY/2,.083,baseY,.072,trim);steelArc(v)}
 for(const t of [0,Math.PI/4,Math.PI/2]){
  const [u,,y]=bend(0,t);wall([u,vn],[u,vs],y,.05,.055,trim);
 }
 for(const v of [vn,vs]){
  block((vw+w)/2,v,1.40,w-vw,2.8,.055,glass);
  const glassCap=[];
  for(let j=0;j<8;j++)glassCap.push([[w,v,baseY],bend(v,j*Math.PI/16),bend(v,(j+1)*Math.PI/16)]);
  meshFaces(glassCap,upperGlass);
 }
 // Individual raised red letters on a white steel framework above the
 // glazed entrance, with visible empty sky between the letters and crossbars.
 const rackU=vw+.43;
 for(const v of [vn+.20,vn+3.9,18.3,22.05,vs-.20]){
  bar([rackU,v],3.88,[rackU,v],5.81,.047,trim,true);
  bar([rackU,v],5.73,[w+.02,v],5.10,.042,trim,true);
 }
 for(const h of [4.56,5.69])bar([rackU,vn],h,[rackU,vs],h,.045,trim,true);
 const signName="GELSON'S",spacing=1.715;
 for(let i=0;i<signName.length;i++){
  const center=(vn+vs)/2+(i-(signName.length-1)/2)*spacing;
  for(const path of rackLetterPaths[signName[i]]){
   for(let j=1;j<path.length;j++){
    const [ax,ay]=path[j-1],[bx,by]=path[j],u=rackU-.075;
    bar([u,center+(ax-.5)*.96],4.68+ay*.99,[u,center+(bx-.5)*.96],4.68+by*.99,.080,red,true);
   }
  }
 }
 // Low white guardrail by the planted wall, interrupted before the doorway.
 for(const [a,b] of [[5.4,10.2],[26.65,28.5]]){
  for(const v of [a,b])circ(w-1.21,v,.525,.034,1.05,white);
  for(const h of [.35,.67,1.02])bar([w-1.21,a],h,[w-1.21,b],h,.028,white);
 }
 for(const [u,v] of site.posts){circ(u,v,.45,.095,.90,dark);circ(u,v,.87,.099,.05,yellow)}
 for(const [u,v] of site.benches){
  block(u,v,.48,.49,.11,1.64,green);block(u-.20,v,.69,.065,.40,1.64,green);
  for(const d of [-.55,.55])block(u,v+d,.245,.34,.37,.09,trim);
 }
 // Fan palms with individually folded blades. The opening over the western
 // sign bay preserves the view of the script across Ventura.
 function palm(p,i){
  const h=p.h,u=p.u,v=p.v,head=u+p.lean;
  bar([u,v],0,[head,v],h,.187,trunk);
  for(let j=1;j<=10;j++){const frac=j/11; circ(u+p.lean*frac,v,h*frac,.19,.085,ringMat)}
  bar([head,v],h-.48,[head,v],h+.08,.23,skirt);
  const fans=[[],[],[],[]],dead=[];
  for(let j=0;j<23;j++){
   const a=i*1.81+j*2.39996,rx=Math.cos(a),rz=Math.sin(a),tx=-rz,tz=rx;
   const lower=j>=19,tilt=lower?-.87:j>=14?-.55+(j%3)*.12:.18+1.05*((j%5)/4);
   const radius=lower?.76:1.14+(j%4)*.15,reach=lower?.41:.69+(j%3)*.14,rootY=h-.19+(j%3)*.095;
   const hub=[head+rx*reach,v+rz*reach,rootY+tilt*.62];
   bar([head,v],rootY,[hub[0],hub[1]],hub[2],lower?.026:.032,lower?skirt:leaf[j%4]);
   const leafPoint=(k,n,r,fold)=>{
    const theta=(k/n-.5)*2.35,side=Math.sin(theta)*radius*r,away=Math.cos(theta)*radius*r;
    return [hub[0]+tx*side+rx*away*.86,hub[1]+tz*side+rz*away*.86,
     hub[2]+away*tilt-(lower?.68:.31)*r*r+fold];
   };
   for(let k=0;k<7;k++){
    const left=leafPoint(k,7,.76,0),mid=leafPoint(k+.5,7,.99+(k+j)%3*.045,.075),right=leafPoint(k+1,7,.76,0);
    if(lower){dead.push([hub,left,mid],[hub,mid,right])}else{
     fans[(i+j)%4].push([hub,left,mid]);fans[(i+j+1)%4].push([hub,mid,right]);
    }
   }
  }
  fans.forEach((triangles,k)=>meshFaces(triangles,leaf[k]));meshFaces(dead,skirt);
 }
 for(const [i,p] of site.palms.entries())palm(p,i);
 const foliage=new T.IcosahedronGeometry(1,0),tuft=(u,v,y,ru,h,rv,m)=>add(foliage,m,at(point(u,v),y),qYaw(u),new T.Vector3(ru,h,rv));
 for(const [a,b] of [[9.65,12.4],[18.5,20.8],[22.85,25.85],[29.65,32.8]]){
  deck([a,2.6,b,3.91],.061,earth);
  for(let i=0;i<4;i++){const u=a+.20+i*(b-a-.45)/3;tuft(u,3.25,.41,.58,.46,.50,i%2?newLeaf:lowLeaf)}
 }
 for(const [u,v] of site.frontTrees){
  circ(u,v,.90,.085,1.80,trunk);
  for(const [du,dv,h] of [[-.43,.10,2.13],[.38,.28,2.22],[.26,-.31,2.30],[-.08,.04,2.58]]){
   bar([u,v],1.43,[u+du,v+dv],h-.22,.045,trunk);
   tuft(u+du,v+dv,h,.67,.43,.57,h>2.4?newLeaf:lowLeaf);
  }
 }
 for(const u of [11.0,20.0,23.5,30.1,32.55]){
  const v=3.13,blades=[];
  for(let j=0;j<12;j++){
   const a=j*2.40,dx=Math.cos(a),dz=Math.sin(a),r=.48+.12*(j%3),y=.58+.18*(j%4);
   blades.push([[u-.074*dz,v+.074*dx,.09],[u+.074*dz,v-.074*dx,.09],[u+r*dx,v+r*dz,y]]);
  }
  meshFaces(blades,leaf[2]);
 }
 foliage.dispose();signGeo.dispose();scriptFace.dispose();
 buildGelsonsGroceries(kit,point,venturaYaw);
 return site;
}
