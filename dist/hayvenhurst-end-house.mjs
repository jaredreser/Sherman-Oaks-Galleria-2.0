import * as T from './vendor/three.module.min.js';
import {hayvenhurstEndHouse as site,endHouseRoofFaces,endHouseRoofPlaneHeight,endHouseDrivewayHeight,endHouseApproachHeight,endHouseInPolygon} from './hayvenhurst-end-house-plan.mjs';

// The wide brick approach, pale ranch facade and low hip roof interpret the
// supplied front photograph. Geometry and colors need no added runtime image.
export function buildHayvenhurstEndHouse({material,box,panel,beam,shape,add,at,snowCaps}){
 const M=.31,I=new T.Quaternion(),prefix='Hayvenhurst end house ';
 const mat=(name,color,options={})=>material(prefix+name,color,{roughness:1,...options});
 const stucco=mat('warm white stucco',0xd9dbcf,{side:T.DoubleSide});
 const trim=mat('white fascia and window trim',0xe7e8dd,{roughness:.84});
 const roof=mat('low charcoal hip roof',0x52594f,{side:T.DoubleSide});
 const seams=mat('fine roof courses',0x465044,{side:T.DoubleSide});
 const brick=mat('warm red brick',0x966c53,{side:T.DoubleSide});
 const brickLight=mat('varied brick tones',0xa57a5f,{side:T.DoubleSide});
 const mortar=mat('recessed brick mortar',0x756e59,{side:T.DoubleSide});
 const concrete=mat('pale driveway concrete',0xb5b7a8,{side:T.DoubleSide});
 const earth=mat('raised garden earth',0x776d4e,{side:T.DoubleSide});
 const lawn=mat('raised garden lawn',0x778c59,{side:T.DoubleSide});
 const ivy=mat('deep garden leaves',0x405d37);
 const shrubs=mat('soft garden shrubs',0x697f4d);
 const bark=mat('mature shade tree bark',0x74684d);
 const leaves=mat('mature shade tree leaves',0x566b3c);
 const leafLight=mat('sunlit tree leaves',0x6e8047);
 const glass=mat('shaded window glass',0x43554c,{roughness:.39,metalness:.11});
 const reflections=mat('soft window reflections',0x718476,{roughness:.48});
 const door=mat('recessed dark front door',0x34372d,{roughness:.86});
 const metal=mat('black porch lantern metal',0x3e4435,{roughness:.65});
 const lamp=mat('porch lantern glass',0xc6b77f,{roughness:.6});
 const brass=mat('small door hardware',0x9e956f,{roughness:.5,metalness:.25});
 const rect=([w,n,e,s])=>[[w,n],[e,n],[e,s],[w,s]];
 const slab=(b,base,top,m)=>box([(b[0]+b[2])/2,(b[1]+b[3])/2],(base+top)/2,(b[2]-b[0])*M,top-base,(b[3]-b[1])*M,m);
 function face(points,m){
  const vertices=[];
  for(let i=1;i<points.length-1;i++)vertices.push(...points[0].toArray(),...points[i].toArray(),...points[i+1].toArray());
  const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(vertices,3));g.computeVertexNormals();add(g,m);g.dispose();
 }
 const wallFace=(p,m)=>face(p.map(([x,y,z])=>at([x,z],y)),m);
 function surface(poly,height,m){
  if(poly.length<3)return;
  const points=poly.map(p=>at(p,height(p[1]))),triangles=T.ShapeUtils.triangulateShape(poly.map(p=>new T.Vector2(p[0],-p[1])),[]),vertices=[];
  for(let tri of triangles){const [a,b,c]=tri.map(i=>points[i]);if(new T.Vector3().subVectors(b,a).cross(new T.Vector3().subVectors(c,a)).y<0)tri=[tri[0],tri[2],tri[1]];for(const i of tri)vertices.push(...points[i].toArray());}
  const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(vertices,3));g.computeVertexNormals();add(g,m);g.dispose();
 }
 function clip(poly,z,above){
  const out=[];for(let i=0;i<poly.length;i++){
   const a=poly[i],b=poly[(i+1)%poly.length],ai=above?a[1]>=z:a[1]<=z,bi=above?b[1]>=z:b[1]<=z;
   if(ai)out.push(a);if(ai!==bi){const t=(z-a[1])/(b[1]-a[1]);out.push([a[0]+(b[0]-a[0])*t,z]);}
  }return out;
 }
 function pavedSurface(p,height,m){
  for(let i=1;i<p.breaks.length;i++){
   const poly=clip(clip(p.outline,p.breaks[i-1],true),p.breaks[i],false);surface(poly,height,m);
  }
  for(let i=0;i<p.outline.length;i++){
   const a=p.outline[i],b=p.outline[(i+1)%p.outline.length];
   const cuts=[0,1,...p.breaks.filter(z=>z>Math.min(a[1],b[1])&&z<Math.max(a[1],b[1])).map(z=>(z-a[1])/(b[1]-a[1]))].sort((a,b)=>a-b);
   for(let k=1;k<cuts.length;k++){const atT=t=>[a[0]+(b[0]-a[0])*t,a[1]+(b[1]-a[1])*t],p0=atT(cuts[k-1]),p1=atT(cuts[k]);wallFace([[p0[0],-.13,p0[1]],[p1[0],-.13,p1[1]],[p1[0],height(p1[1]),p1[1]],[p0[0],height(p0[1]),p0[1]]],m);}
  }
 }
 pavedSurface(site.driveway,endHouseDrivewayHeight,concrete);
 pavedSurface(site.approach,endHouseApproachHeight,brick);
 // Expansion joints follow the exact sloped driveway, rather than floating.
 for(const z of [1362,1370,1383,1392]){
  const band=clip(clip(site.driveway.outline,z,true),z+.055,false);surface(band,q=>endHouseDrivewayHeight(q)+.003,mortar);
 }
 // Brick courses are shallow colored faces on solid surfaces. No new atlas or
 // text asset is used, and the low joints never change the supporting floor.
 function brickFacing(a,b,base,top){
  const dx=b[0]-a[0],dz=b[1]-a[1],len=Math.hypot(dx,dz)*M;if(len<.01)return;
  const p=t=>[a[0]+dx*t,a[1]+dz*t],patch=(t0,t1,y0,y1,m)=>{const c=p(t0),d=p(t1);wallFace([[c[0],y0,c[1]],[d[0],y0,d[1]],[d[0],y1,d[1]],[c[0],y1,c[1]]],m);};
  for(let row=0,y=base+.19;y<top-.02;row++,y+=.19){
   patch(0,1,y-.006,y+.006,mortar);
   for(let u=.35+(row%2)*.18;u<len-.10;u+=.37)patch((u-.006)/len,(u+.006)/len,Math.max(base,y-.18),y-.01,mortar);
  }
 }
 function brickFloor(poly,height){
  let minZ=Math.min(...poly.map(p=>p[1])),maxZ=Math.max(...poly.map(p=>p[1]));
  for(let row=0,z=minZ+.69;z<maxZ-.08;row++,z+=.69){
   const band=clip(clip(poly,z,true),z+.035,false);surface(band,q=>height(q)+.003,mortar);
   const z0=Math.max(minZ,z-.66),z1=z-.025;
   for(let x=Math.min(...poly.map(p=>p[0]))+(row%2)*.58;x<Math.max(...poly.map(p=>p[0]));x+=1.15){
    const sample=[[x-.018,z0],[x+.018,z0],[x+.018,z1],[x-.018,z1]];
    if(sample.every(p=>endHouseInPolygon(...p,poly)))surface(sample,q=>height(q)+.004,mortar);
   }
  }
 }
 brickFloor(site.approach.outline,endHouseApproachHeight);
 for(const g of site.gardens){slab(g.bounds,g.base,g.top-.012,earth);shape(rect(g.bounds),[],g.top,lawn);}
 function wallUpperEdge(a,b,r){
  const [w,n,e,s]=r.bounds,dx=b[0]-a[0],dz=b[1]-a[1],ts=[0,1];
  for(const [cx,cz,k] of [[1,-1,w-n],[1,1,e+n],[1,1,w+s],[1,-1,e-s],[0,1,(n+s)/2]]){
   const denominator=cx*dx+cz*dz;if(Math.abs(denominator)<1e-8)continue;
   const t=(k-cx*a[0]-cz*a[1])/denominator;if(t>1e-6&&t<1-1e-6)ts.push(t);
  }
  return [...new Set(ts)].sort((a,b)=>b-a).map(t=>{const x=a[0]+dx*t,z=a[1]+dz*t;return [x,endHouseRoofPlaneHeight(r,x,z)-r.thickness,z];});
 }
 for(const w of site.walls){
  slab(w.bounds,w.base,w.brickTop,brick);
  const p=rect(w.bounds);
  for(let i=0;i<4;i++){const a=p[i],b=p[(i+1)%4];wallFace([[a[0],w.brickTop,a[1]],[b[0],w.brickTop,b[1]],...wallUpperEdge(a,b,w.roof)],stucco);}
  brickFacing([w.bounds[0],w.bounds[1]-.025],[w.bounds[2],w.bounds[1]-.025],.03,w.brickTop);
 }
 for(const r of site.roofs){
  for(const p of endHouseRoofFaces(r)){wallFace(p,roof);wallFace(p.map(([x,y,z])=>[x,y-r.thickness,z]),trim);if(snowCaps)wallFace(p.map(([x,y,z])=>[x,y+.015,z]),snowCaps);}
  const points=rect(r.bounds);
  for(let i=0;i<4;i++){const a=points[i],b=points[(i+1)%4];beam(a,r.eave-.05,b,r.eave-.05,.14,trim,true);}
  // The visible long front and rear slopes receive quiet shingle courses.
  const [w,n,e,s]=r.bounds,mid=(n+s)/2;
  for(let z=n+.83;z<s-.2;z+=.83){
   const inset=Math.min(z-n,s-z),a=w+inset,b=e-inset;
   if(b>a)surface([[a,z],[b,z],[b-.035,z+.035],[a+.035,z+.035]],q=>endHouseRoofPlaneHeight(r,(a+b)/2,q)+.003,seams);
  }
 }
 for(const s of site.stairs){
  slab(s.bounds,s.base,s.top,brick);brickFloor(rect(s.bounds),()=>s.top);
  const prev=s.top-.15;brickFacing([s.bounds[0],s.bounds[1]-.018],[s.bounds[2],s.bounds[1]-.018],Math.max(0,prev),s.top);
 }
 for(const f of site.fixtures){
  if(f.finish==='lantern'){
   const [w,n,e,s]=f.bounds,p=[(w+e)/2,(n+s)/2];slab(f.bounds,f.base,f.base+.06,metal);
   box(p,f.base+.22,(e-w)*M*.74,.29,(s-n)*M*.74,lamp);
   for(const x of [w+.10,e-.10])for(const z of [n+.10,s-.10])beam([x,z],f.base+.05,[x,z],f.top-.05,.018,metal,true);
   slab([w-.10,n-.10,e+.10,s+.10],f.top-.065,f.top,metal);continue;
  }
  slab(f.bounds,f.base,f.top,f.finish==='cap'?roof:brick);
  if(f.finish==='brick-step'){brickFloor(rect(f.bounds),()=>f.top);continue;}
  if(f.finish==='brick'){
   const [w,n,e,s]=f.bounds;brickFacing([w,n-.018],[e,n-.018],Math.max(0,f.base),f.top);
   brickFacing([w-.018,s],[w-.018,n],Math.max(0,f.base),f.top);
   brickFacing([e+.018,n],[e+.018,s],Math.max(0,f.base),f.top);
   if(f.id.includes('pier'))slab([w-.12,n-.12,e+.12,s+.12],f.top-.045,f.top,brickLight);
  }
 }
 // North-facing windows use white multi-pane frames characteristic of the
 // reference. The glass remains opaque closed-house scenery in every era.
 function frontWindow(cx,z,bottom,width,height,cols,rows=2){
  box([cx,z-.12],bottom+height/2,width+.15,height+.15,.10,trim);
  box([cx,z-.30],bottom+height/2,width,height,.032,glass);
  box([cx,z-.365],bottom+height*.70,width-.18,.075,.012,reflections);
  for(let i=1;i<cols;i++)box([cx+(i/cols-.5)*width/M,z-.39],bottom+height/2,.035,height,.025,trim);
  for(let j=1;j<rows;j++)box([cx,z-.39],bottom+height*j/rows,width,.035,.025,trim);
  box([cx,z-.32],bottom-.055,width+.23,.11,.20,trim);
 }
 frontWindow(-1032.6,1397,1.78,5.42,1.65,7,3);
 frontWindow(-1049.8,1399,1.83,2.35,1.50,3,3);
 frontWindow(-1070.6,1399,1.83,3.42,1.50,5,3);
 // Broad garage at the viewer's right, above its gently rising approach.
 const garageX=-1093;
 box([garageX,1399.84],2.41,6.55,2.42,.13,trim);
 for(const y of [1.59,1.98,2.37,2.76,3.15])box([garageX,1399.59],y,6.39,.021,.020,concrete);
 for(const x of [garageX-6.6,garageX+6.6])box([x,1399.59],2.41,.022,2.29,.020,concrete);
 // The entry recess is a dark closed door framed by a shallow porch surround.
 box([-1060,1398.82],2.34,1.52,2.31,.12,trim);
 box([-1060,1398.58],2.34,1.30,2.17,.055,door);
 for(const x of [-1061.05,-1058.95])for(const y of [1.81,2.80])box([x,1398.46],y,.43,.75,.018,metal);
 box([-1058.62,1398.41],2.30,.035,.17,.06,brass);
 // Restrained side and rear glazing completes the walk-around exterior.
 for(const x of [-1091,-1074,-1056,-1034]){
  box([x,1432.12],2.62,2.35,1.34,.10,trim);box([x,1432.31],2.62,2.19,1.18,.028,glass);
  box([x,1432.38],2.62,.04,1.18,.018,trim);
 }
 for(const [x,sgn] of [[-1106,-1],[-1022,1]])for(const z of [1410,1423]){
  box([x+sgn*.12,z],2.66,.10,1.26,1.80,trim);box([x+sgn*.32,z],2.66,.028,1.10,1.64,glass);
 }
 const soft=new T.IcosahedronGeometry(1,1),coarse=new T.IcosahedronGeometry(1,0);
 const bush=(p,base,r,h,m)=>add(soft,m,at(p,base+h*.58),I,new T.Vector3(r,h*.72,r*.87));
 let gardenPlants=0;
 for(const bed of site.gardens){
  const [w,n,e,s]=bed.bounds;
  for(let x=w+2.5;x<e-1.8;x+=4.5)for(let z=n+2;z<s-1.7;z+=5.1){
   if(site.trees.some(t=>Math.hypot(x-t.p[0],z-t.p[1])*M<.9))continue;
   const k=Math.round(x+z),r=.40+(Math.abs(k)%3)*.075,h=.36+(Math.abs(k)%4)*.08;bush([x,z],bed.top,r,h,k%3===0?ivy:shrubs);gardenPlants++;
  }
 }
 for(const [p,r,h] of [[[-1115,1398],.64,.60],[[-1117,1404],.70,.72],[[-1112,1411],.69,.60],[[-1020.2,1406],.45,.56],[[-1019.4,1415],.54,.68],[[-1104,1442],.58,.55],[[-1088,1446],.70,.60],[[-1031,1445],.68,.63]]){bush(p,0,r,h,shrubs);gardenPlants++;}
 for(let index=0;index<site.trees.length;index++){
  const t=site.trees[index];beam(t.p,t.base,t.p,t.stemHeight,t.radius,bark);
  const fork=t.base+(t.stemHeight-t.base)*.42;
  for(let branch=0;branch<4;branch++){
   const angle=branch*Math.PI/2+.40+index*.55,dx=Math.cos(angle),dz=Math.sin(angle);
   const mid=[t.p[0]+dx*t.crown*.32/M,t.p[1]+dz*t.crown*.32/M],tip=[t.p[0]+dx*t.crown*.72/M,t.p[1]+dz*t.crown*.72/M];
   beam(t.p,fork,mid,t.stemHeight-.85,t.radius*.40,bark);beam(mid,t.stemHeight-.85,tip,t.stemHeight+.60,t.radius*.19,bark);
   add(coarse,(branch+index)%2?leaves:leafLight,at(tip,t.stemHeight+.74),I,new T.Vector3(t.crown*.53,1.75,t.crown*.49));
   const higher=[t.p[0]+dx*t.crown*.25/M,t.p[1]+dz*t.crown*.25/M];
   add(coarse,leaves,at(higher,t.height-1.4),I,new T.Vector3(t.crown*.58,1.8,t.crown*.53));
  }
 }
 soft.dispose();coarse.dispose();
 return {walls:site.walls.length,hipRoofs:site.roofs.length,brickSteps:site.stairs.length,raisedGardens:site.gardens.length,trees:site.trees.length,gardenPlants,roofTop:site.roofTop,enterable:false,newTextures:0};
}
