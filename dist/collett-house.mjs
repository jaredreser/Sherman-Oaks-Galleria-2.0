import * as T from './vendor/three.module.min.js';
import {collettHouse as site,collettHousePoint as point,collettHouseRoofPlaneHeight as roofHeight,collettHouseRoofFaces} from './collett-house-plan.mjs';

// The supplied street photograph guides the garage, paired gables, stonework
// and garden. Opaque static batches need no image, light or animation loop.
export function buildCollettHouse({material,box,panel,beam,shape,add,at,quad,snowCaps}){
 const M=.31,identity=new T.Quaternion();
 const mat=(name,color,extra={})=>material('Collett house '+name,color,{roughness:1,...extra});
 const stucco=mat('pale gray stucco',0xcdd1cd,{side:T.DoubleSide});
 const trim=mat('white fascia and frames',0xeeeee4,{roughness:.84});
 const roof=mat('gray brown roof',0x6a6960,{side:T.DoubleSide});
 const seams=mat('roof courses and hardware',0x51574f,{roughness:.86});
 const garage=mat('warm gray garage doors',0xc4c8bf,{roughness:.88});
 const glass=mat('blue gray window glass',0x617c7e,{roughness:.42,metalness:.10});
 const reflection=mat('soft window reflections',0xa7bab5,{roughness:.55});
 const stone=mat('cream gray stone',0xc5c8ba);
 const stoneLight=mat('light stone faces',0xdfdfd0);
 const joints=mat('stone mortar and paving joints',0x929b90);
 const concrete=mat('pale concrete paving',0xc7c9bf);
 const bark=mat('garden tree bark',0x6b6d58);
 const leaves=mat('deep green planting',0x4c6839);
 const leafLight=mat('sunlit green planting',0x72884e);
 const lawn=mat('front lawn',0x788b56);
 const face=(vs,m)=>quad(vs.map(([x,y,z])=>at([x,z],y)),m);
 const localFace=(vs,m)=>face(vs.map(([u,y,v])=>{const p=point(u,v);return [p[0],y,p[1]]}),m);
 const block=(u,v,y,w,h,d,m)=>box(point(u,v),y,w,h,d,m);
 const localBeam=(u,y,v,a,by,b,r,m,rect=false)=>beam(point(u,v),y,point(a,b),by,r,m,rect);
 const slab=(b,lo,hi,m)=>box([(b[0]+b[2])/2,(b[1]+b[3])/2],(lo+hi)/2,(b[2]-b[0])*M,hi-lo,(b[3]-b[1])*M,m);
 const rect=([w,n,e,s])=>[[w,n],[e,n],[e,s],[w,s]];
 const crown=new T.IcosahedronGeometry(1,1),lowCrown=new T.IcosahedronGeometry(1,0);
 const shrub=(p,y,size,m=leaves,low=false)=>add(low?lowCrown:crown,m,at(p,y),identity,new T.Vector3(...size));

 for(const b of site.lawns)shape(rect(b),[],.003,lawn);
 for(const s of site.surfaces)shape(s.outline,[],s.height,concrete);
 // Large, quiet slab joints follow the reference's broad concrete driveway.
 for(const u of [2.95,5.95])localBeam(u,.016,-3.8,u,.016,6.9+u*.35/8.99,.009,joints,true);
 localBeam(0,.016,1.45,8.99,.016,1.45,.009,joints,true);
 for(const i of [4,9]){
  const a=site.walk.centerline[i-1],b=site.walk.centerline[i+1],p=site.walk.centerline[i],dx=b[0]-a[0],dz=b[1]-a[1],l=Math.hypot(dx,dz),n=[-dz/l*.55/M,dx/l*.55/M];
  beam([p[0]+n[0],p[1]+n[1]],.018,[p[0]-n[0],p[1]-n[1]],.018,.008,joints,true);
 }

 // Hip and gable wall edges are split where their roof plane changes. This
 // closes the triangular upper wall areas without an invisible tall box.
 function edgePoints(a,b,r){
  const [w,n,e,s]=r.bounds,dx=b[0]-a[0],dz=b[1]-a[1],ts=[0,1];
  const lines=r.kind==='gable'?[[0,1,(n+s)/2]]:[[1,-1,w-n],[1,1,e+n],[1,1,w+s],[1,-1,e-s],[1,0,(w+e)/2],[0,1,(n+s)/2]];
  for(const [cx,cz,k] of lines){const den=cx*dx+cz*dz;if(Math.abs(den)<1e-8)continue;const t=(k-cx*a[0]-cz*a[1])/den;if(t>1e-6&&t<1-1e-6)ts.push(t);}
  return [...new Set(ts)].sort((a,b)=>a-b).map(t=>[a[0]+dx*t,a[1]+dz*t]);
 }
 for(const w of site.walls){
  const b=rect(w.bounds);
  for(let j=0;j<4;j++){
   const ps=edgePoints(b[j],b[(j+1)%4],w.roof);
   for(let k=1;k<ps.length;k++){const a=ps[k-1],b=ps[k];face([[a[0],w.base,a[1]],[b[0],w.base,b[1]],[b[0],roofHeight(w.roof,...b)-w.roof.thickness,b[1]],[a[0],roofHeight(w.roof,...a)-w.roof.thickness,a[1]]],stucco);}
  }
 }
 const finishes={concrete,stucco,trim,stone};
 for(const f of site.fixtures)if(f.kind!=='gate')slab(f.bounds,f.base,f.top,finishes[f.finish]??stucco);
 for(const r of site.roofs){
  for(const f of collettHouseRoofFaces(r)){
   face(f,roof);face([...f].reverse().map(([x,y,z])=>[x,y-r.thickness,z]),trim);
   if(snowCaps)face(f.map(([x,y,z])=>[x,y+.014,z]),snowCaps);
  }
  const b=rect(r.bounds);
  for(let i=0;i<4;i++){
   const ps=edgePoints(b[i],b[(i+1)%4],r);
   for(let j=1;j<ps.length;j++)beam(ps[j-1],roofHeight(r,...ps[j-1])-.053,ps[j],roofHeight(r,...ps[j])-.053,.11,trim,true);
  }
  // Thin courses sit directly on the sloped faces and share one batch.
  const [w,n,e,s]=r.bounds;
  if(r.kind==='gable'){
   for(let z=n+.31/M;z<s-.20/M;z+=.34/M)beam([w+.04/M,z],roofHeight(r,w,z)+.004,[e-.04/M,z],roofHeight(r,e,z)+.004,.011,seams,true);
  }else{
   const half=Math.min(e-w,s-n)/2;
   for(let d=.32/M;d<half-.12/M;d+=.36/M){
    const ring=rect([w+d,n+d,e-d,s-d]);
    for(let i=0;i<4;i++)beam(ring[i],roofHeight(r,...ring[i])+.004,ring[(i+1)%4],roofHeight(r,...ring[(i+1)%4])+.004,.011,seams,true);
   }
  }
 }

 // Twin gables have the small white kingposts and braces of the photograph.
 for(const r of site.roofs.filter(r=>r.kind==='gable')){
  const [w,n,e,s]=r.bounds,z=(n+s)/2,x=e-.015/M;
  beam([x,z],r.top-.12,[x,z],r.top-.53,.085,trim,true);
  for(const side of [-1,1])beam([x,z],r.top-.38,[x,z+side*.35/M],r.top-.62,.055,trim,true);
 }

 function eastWindow(u,v,y,w,h,blinds=false){
  block(u,v,y,.055,h+.18,w+.18,seams);
  block(u+.043,v,y,.025,h,w,glass);
  // Blinds are subtle opaque lines behind the outside white frame.
  if(blinds)for(let yy=y-h/2+.12;yy<y+h/2;yy+=.13)block(u+.061,v,yy,.012,.014,w-.07,reflection);
  for(const z of [v-w/2-.04,v+w/2+.04])block(u+.076,z,y,.07,h+.18,.08,trim);
  for(const yy of [y-h/2-.04,y+h/2+.04])block(u+.076,v,yy,.07,.08,w+.16,trim);
  block(u+.081,v,y,.065,h,.055,trim);
  block(u+.075,v,y-h/2-.12,.19,.10,w+.26,trim);
  if(!blinds)localFace([[u+.064,y+h*.23,v-w*.47],[u+.064,y+h*.38,v+w*.47],[u+.064,y+h*.29,v+w*.47],[u+.064,y+h*.14,v-w*.47]],reflection);
 }
 eastWindow(-1.68,4.525,4.95,1.52,1.46,true);
 eastWindow(-1.68,-1.025,4.95,1.46,1.46,true);
 // A modest lintel cap and shallow sides emphasize the upper window bays.
 for(const v of [4.525,-1.025])block(-1.57,v,5.85,.22,.12,2.05,trim);

 // The left (southern) garage is double-width beside the single one.
 // Closed sectional doors are decorative faces over the structural envelope.
 for(const d of site.garageDoors){
  const v=(d.p[1]-site.origin[1])*M,y=.16+d.height/2;
  block(.038,v,y,.08,d.height+.12,d.width+.12,joints);
  block(.087,v,y,.035,d.height,d.width,garage);
  const columns=d.id.includes('double')?4:2;
  for(let row=0;row<4;row++)for(let col=0;col<columns;col++){
   const cy=.16+(row+.5)*d.height/4,cz=v-d.width/2+(col+.5)*d.width/columns;
   block(.110,cz,cy,.018,d.height/4-.13,d.width/columns-.15,concrete);
   block(.123,cz,cy-.025,.010,d.height/4-.20,d.width/columns-.22,garage);
  }
  for(let row=1;row<4;row++)block(.139,v,.16+row*d.height/4,.012,.018,d.width,joints);
  block(.15,v,.63,.045,.035,.24,seams);
 }

 // Cream irregular stone piers and header are colored polygons, not a new
 // texture or hundreds of solid stones. The mortar stays slightly behind.
 function stoneFacing(u,z0,z1,y0,y1){
  localFace([[u,y0,z0],[u,y1,z0],[u,y1,z1],[u,y0,z1]],joints);
  const rows=Math.max(1,Math.round((y1-y0)/.37));
  for(let row=0;row<rows;row++){
   const bottom=y0+row*(y1-y0)/rows+.015,top=y0+(row+1)*(y1-y0)/rows-.015;
   let z=z0+.013,index=0;
   while(z<z1-.025){
    const width=.34+.16*(1+Math.sin((row+1)*3.1+index*2.3)),end=Math.min(z1-.013,z+width),skew=Math.min(.085,(end-z)*.16);
    const low=Math.max(bottom,top-.08),m=(row+index)%3?stoneLight:stone;
    localFace([[u+.012,bottom,z],[u+.012,top,z+skew],[u+.012,low,end],[u+.012,bottom+.035,end-skew]],m);
    z=end+.028;index++;
   }
  }
 }
 for(const [a,b] of [[-3.8,-3.04],[-.13,.43],[6.47,6.9]])stoneFacing(.18,a,b,.035,2.88);
 stoneFacing(.18,-3.8,6.9,2.69,3.01);
 // Stone returns finish the side of the garage beside the recessed entrance.
 block(-.045,-3.77,1.48,.31,2.91,.10,stone);

 // The entrance is tucked behind the right garage corner, with the tall
 // white-framed window visible beside it and a shallow solid porch.
 const entryY=.14+1.08;
 block(-2.20,-4.95,entryY,.08,2.20,1.10,trim);
 block(-2.145,-4.95,entryY,.035,2.08,.94,garage);
 for(const y of [.72,1.60])block(-2.12,-4.95,y,.02,.63,.72,concrete);
 block(-2.09,-5.28,1.20,.04,.10,.045,seams);
 eastWindow(-2.20,-6.37,2.12,.95,3.36);
 block(-2.105,-6.37,2.12,.06,.09,.95,trim);
 // A compact porch lantern uses colored geometry and no new point light.
 block(-2.11,-4.15,2.10,.17,.31,.20,stoneLight);
 for(const y of [1.91,2.29])block(-2.05,-4.15,y,.25,.055,.28,seams);

 // Side and rear glazing completes the mass when the player walks around it.
 for(const v of [-4.6,.1,4.5])for(const y of [1.7,4.85]){
  block(-10.075,v,y,.06,1.32,1.62,trim);block(-10.12,v,y,.028,1.16,1.46,glass);
  block(-10.14,v,y,.025,1.17,.048,trim);block(-10.14,v,y,.025,.045,1.47,trim);
 }
 for(const side of [-1,1])for(const u of [-7.7,-4.35])for(const y of [1.7,4.85]){
  const v=side<0?-7.225:6.925;
  block(u,v,y,1.56,1.32,.065,trim);block(u,v+side*.043,y,1.40,1.16,.025,glass);
  block(u,v+side*.060,y,.05,1.16,.022,trim);
 }

 // Narrow metal side gate and low pale boundary wall at photo-left.
 for(let v=7.02;v<8.28;v+=.16)block(-2.28,v,.89,.035,1.77,.028,trim);
 for(const y of [.18,1.62])localBeam(-2.28,y,6.94,-2.28,y,8.30,.035,trim,true);
 block(-2.23,7.05,.96,.028,.10,.04,seams);
 // The small mailbox faces east near the curved path's sidewalk end.
 stoneFacing(7.455,-4.65,-4.05,.03,1.10);
 block(7.48,-4.35,.79,.035,.35,.35,seams);
 block(7.505,-4.35,.79,.020,.27,.27,garage);
 block(7.52,-4.35,.87,.014,.026,.23,seams);

 // Rear cypresses echo the narrow vertical silhouettes above the roof.
 for(const t of site.trees){
  beam(t.p,0,t.p,t.stemHeight,t.radius,bark);
  if(t.style==='cypress'){
   shrub(t.p,t.height*.44,[t.crown,t.height*.40,t.crown],leaves,true);
   shrub([t.p[0]+.07/M,t.p[1]],t.height*.71,[t.crown*.72,t.height*.29,t.crown*.72],leafLight,true);
   shrub(t.p,t.height*.90,[t.crown*.33,t.height*.15,t.crown*.33],leaves,true);
  }else{
   for(let j=0;j<6;j++){
    const a=j*2.399963,r=t.crown*.48,p=[t.p[0]+Math.cos(a)*r/M,t.p[1]+Math.sin(a)*r/M],y=t.height-1.35+(j%2)*.30;
    beam(t.p,t.stemHeight*.80,p,y-.55,.045,bark);
    shrub(p,y,[t.crown*.65,1.02,t.crown*.65],j%3?leaves:leafLight);
   }
   shrub(t.p,t.height-.60,[t.crown*.52,.70,t.crown*.52],leafLight);
  }
 }
 for(const [u,v,scale] of [[-.10,-7.1,.55],[-1.1,-6.9,.48],[3.0,-9.5,.60],[6.7,-6.5,.45],[2.2,9.65,.65],[-8.9,8.85,.62],[-10.9,-9.2,.62]])shrub(point(u,v),scale*.63,[scale,scale*.65,scale],leafLight);
 for(const v of [-9.6,-8.2,-6.8])shrub(point(-12.0,v),.60,[.50,.62,.68],leaves,true);
 crown.dispose();lowCrown.dispose();
 return Object.freeze({buildings:1,wallParts:site.walls.length,roofParts:site.roofs.length,trees:site.trees.length,garageDoors:site.garageDoors.length,materials:15,newTextures:0,lights:0,animations:0,roofTop:site.roofTop});
}
