import * as T from './vendor/three.module.min.js';
import {easternHouse as site,easternHouseRoofPlaneHeight,easternHouseRoofFaces,easternHouseInPolygon} from './eastern-house-plan.mjs';

export function buildEasternHouse({material,box,panel,beam,shape,add,at,quad,snowCaps}){
 const M=.31,up=new T.Vector3(0,1,0),identity=new T.Quaternion();
 const stucco=material('Eastern house golden yellow stucco',0xf2c46f,{roughness:1});
 const trim=material('Eastern house pale window trim',0xf5ead1,{roughness:.86});
 const roof=material('Eastern house gray shingles',0x5b534e,{roughness:1,side:T.DoubleSide});
 const glass=material('Eastern house shaded glazing',0x89a6a6,{roughness:.4,metalness:.12});
 const green=material('Eastern house muted green door and shutters',0x719b75,{roughness:.9});
 const iron=material('Eastern house black bowed balcony rail',0x303936,{roughness:.66,metalness:.25});
 const stone=material('Eastern house dark entry stone',0x85857b,{roughness:1});
 const paving=material('Eastern house rose stamped paving',0xdcb5a2,{roughness:1});
 const joint=material('Eastern house paving seams',0xa88b7a,{roughness:1});
 const wood=material('Eastern house wood carport gate',0x997348,{roughness:1});
 const bark=material('Eastern house shade tree bark',0x777262,{roughness:1});
 const leaves=material('Eastern house broadleaf garden foliage',0x526d42,{roughness:1,side:T.DoubleSide});
 const lightLeaves=material('Eastern house lighter garden foliage',0x688052,{roughness:1,side:T.DoubleSide});
 const terra=material('Eastern house terracotta flowerpots',0x9e6b4c,{roughness:1});
 const flowers=material('Eastern house pale flowers',0xe4d4b3,{roughness:1});
 const water=material('Eastern house rear pool water',0x58a6ad,{roughness:.2,metalness:.16,transparent:true,opacity:.86});
 const basin=material('Eastern house rear pool basin',0x87b0aa,{roughness:1});
 const lamp=material('Eastern house warm porch lantern',0xffe4a1,{roughness:.4,emissive:0xffbe62,emissiveIntensity:.65});
 const face=(verts,m)=>quad(verts.map(([x,y,z])=>at([x,z],y)),m);
 const rect=([w,n,e,s])=>[[w,n],[e,n],[e,s],[w,s]];
 const slab=(b,lo,hi,m)=>box([(b[0]+b[2])/2,(b[1]+b[3])/2],(lo+hi)/2,(b[2]-b[0])*M,hi-lo,(b[3]-b[1])*M,m);
 const round=new T.IcosahedronGeometry(1,1),lowRound=new T.IcosahedronGeometry(1,0);
 const shrub=(p,y,s,m=leaves)=>add(round,m,at(p,y),identity,new T.Vector3(...s));
 // Each facade reaches the exact underside of its own roof, including the
 // vertical triangles of the two west-facing gables.
 for(const p of site.walls){
  const [w,n,e,s]=p.bounds,r=p.roof,top=(x,z)=>easternHouseRoofPlaneHeight(r,x,z)-r.thickness;
  const edges=[[[w,n],[w,s]],[[w,s],[e,s]],[[e,s],[e,n]],[[e,n],[w,n]]];
  for(const [a,b] of edges){
   const pts=[a];if(r.kind==='gable'&&a[0]===b[0]&&Math.min(a[1],b[1])<(r.bounds[1]+r.bounds[3])/2&&Math.max(a[1],b[1])>(r.bounds[1]+r.bounds[3])/2)pts.push([a[0],(r.bounds[1]+r.bounds[3])/2]);pts.push(b);
   for(let i=0;i<pts.length-1;i++){const c=pts[i],d=pts[i+1];face([[c[0],p.base,c[1]],[d[0],p.base,d[1]],[d[0],top(...d),d[1]],[c[0],top(...c),c[1]]],stucco);}
  }
 }
 for(const p of site.fixtures)if(p.finish!=='rail')slab(p.bounds,p.base,p.top,p.finish==='stone'?stone:p.finish==='wood'?wood:p.finish==='roof'?roof:stucco);
 for(const r of site.roofs){
  const [w,n,e,s]=r.bounds;
  for(const v of easternHouseRoofFaces(r)){face(v,roof);face([...v].reverse().map(([x,y,z])=>[x,y-r.thickness,z]),trim);if(snowCaps)face(v.map(([x,y,z])=>[x,y+.014,z]),snowCaps);}
  for(const [a,b] of [[[w,n],[e,n]],[[e,n],[e,s]],[[e,s],[w,s]],[[w,s],[w,n]]]){
   const pts=[a];if(r.kind==='gable'&&a[0]===b[0])pts.push([a[0],(n+s)/2]);pts.push(b);
   for(let i=0;i<pts.length-1;i++)beam(pts[i],easternHouseRoofPlaneHeight(r,...pts[i])-.06,pts[i+1],easternHouseRoofPlaneHeight(r,...pts[i+1])-.06,.11,trim,true);
  }
 }
 // West-facing white windows with green paired shutters.
 function westWindow(x,z,y,w,h,shutters=false){
  box([x,z],y,.075,h+.12,w+.12,trim);box([x-.16,z],y,.027,h,w,glass);
  panel([x-.23,z-w/2/M],[x-.23,z+w/2/M],y,.045,.045,trim);
  box([x-.22,z],y,.045,h,.045,trim);
  if(shutters)for(const side of [-1,1]){const zz=z+side*(w/2+.24)/M;box([x-.04,zz],y,.065,h+.02,.35,green);for(let j=-3;j<=3;j++)box([x-.18,zz],y+j*h/8,.017,.025,.30,trim);}
 }
 westWindow(1529.88,-785,4.62,2.0,1.55,true);
 westWindow(1527.88,-771.5,4.62,1.05,1.42,true);
 westWindow(1525.88,-784,1.48,2.62,1.78);
 westWindow(1531.88,-753.8,1.45,1.58,1.95);
 // Balcony access glazing and quiet north/east side windows.
 westWindow(1531.88,-758.5,4.32,1.8,2.15);
 for(const z of [-785,-774,-758]){box([1568.12,z],1.8,.07,1.5,1.7,trim);box([1568.25,z],1.8,.025,1.37,1.57,glass);}
 for(const x of [1542,1557]){box([x,-793.12],1.8,1.6,1.5,.07,trim);box([x,-793.25],1.8,1.47,1.37,.025,glass);box([x,-793.12],4.62,1.6,1.5,.07,trim);box([x,-793.25],4.62,1.47,1.37,.025,glass);}
 // The single green door has a small fanlight, never an open interior portal.
 const dx=1531.80,dz=-761;
 box([dx,dz],1.26,.09,2.16,1.02,trim);box([dx-.20,dz],1.25,.035,2.05,.91,green);
 for(const z of [dz-.72,dz+.72])box([dx-.28,z],1.05,.015,1.30,.028,trim);
 for(const y of [.40,1.69])panel([dx-.28,dz-1.16],[dx-.28,dz+1.16],y,.026,.022,trim);
 const fanCenterY=1.88,fanRadius=.35;
 for(let i=0;i<12;i++){const a=i*Math.PI/12,b=(i+1)*Math.PI/12;face([[dx-.32,fanCenterY,dz],[dx-.32,fanCenterY+Math.sin(b)*fanRadius,dz+Math.cos(b)*fanRadius/M],[dx-.32,fanCenterY+Math.sin(a)*fanRadius,dz+Math.cos(a)*fanRadius/M]],glass);}
 for(const a of [0,Math.PI/4,Math.PI/2,Math.PI*3/4,Math.PI])beam([dx-.38,dz],fanCenterY,[dx-.38,dz+Math.cos(a)*fanRadius/M],fanCenterY+Math.sin(a)*fanRadius,.018,trim,true);
 box([dx-.38,dz-1.0],1.15,.025,.10,.05,iron);
 // Bowed iron bars preserve the balcony's photographed basket profile.
 const railX=1524.74,n=-764.5,s=-750;
 panel([railX,n],[railX,s],4.08,.055,.065,iron);panel([railX,n],[railX,s],3.15,.045,.06,iron);
 for(let z=n;z<=s+.01;z+=.9)for(let j=0;j<5;j++){
  const t=j/5,u=(j+1)/5,bow=t=>-.60*Math.sin(Math.PI*t);
  beam([railX+bow(t),z],3.15+t*.93,[railX+bow(u),z],3.15+u*.93,.022,iron,true);
 }
 for(const z of [n,s]){panel([railX,z],[1532,z],4.08,.055,.06,iron);for(let x=railX;x<=1532;x+=.9)beam([x,z],3.14,[x,z],4.08,.022,iron,true);}
 // Rear wooden gate is visible through the open carport. No invisible wall
 // spans the front opening; only the two square posts carry the shallow roof.
 for(let z=-748;z<-733.5;z+=1.1)box([1553.72,z],1.28,.035,2.46,.028,stone);
 for(const y of [.65,1.9])panel([1553.69,-748.4],[1553.69,-733.6],y,.09,.055,wood);
 // Lanterns use the shared static material system and no extra point lights.
 for(const [x,z,y] of [[1531.5,-765,2.1],[1531.5,-750.6,2.1],[1531.5,-764,5.2],[1531.5,-751.2,5.2],[1525.5,-789.5,2.1]]){
  box([x,z],y,.11,.31,.17,lamp);box([x,z],y+.18,.14,.05,.22,iron);box([x,z],y-.18,.14,.05,.22,iron);
 }
 shape(site.paving,[],.012,paving);
 // Sparse irregular joints suggest stamped stone without an image texture.
 for(let x=1510;x<1551;x+=4.1)for(let z=-773;z<-732;z+=4.5){
  const a=[x+.7*Math.sin(z),z],b=[x+3.4,z+1.6],c=[x+2.8,z+4.2];
  for(const [p,q] of [[a,b],[b,c]])if(easternHouseInPolygon(...p,site.paving)&&easternHouseInPolygon(...q,site.paving))panel(p,q,.015,.004,.014,joint);
 }
 const pool=site.pool;
 shape(rect(pool.deck),[pool.coping],pool.deckHeight,paving);shape(pool.coping,[pool.outline],pool.copingHeight,trim);
 shape(pool.outline,[],pool.floorHeight,basin);shape(pool.outline,[],pool.waterHeight,water);
 for(let i=0;i<pool.outline.length;i++)panel(pool.outline[i],pool.outline[(i+1)%pool.outline.length],(pool.floorHeight+pool.copingHeight)/2,pool.copingHeight-pool.floorHeight,.018,trim);
 for(const b of site.hedges){slab(b,.02,1.7,leaves);const longX=b[2]-b[0]>b[3]-b[1],length=longX?b[2]-b[0]:b[3]-b[1];for(let j=2;j<length;j+=5){const p=longX?[b[0]+j,(b[1]+b[3])/2]:[(b[0]+b[2])/2,b[1]+j];shrub(p,1.5,[.39,.35,.39],lightLeaves);}}
 // Shade trees have exact vertical stems and airy offset leaf clusters. Their
 // front crowns stop short of the east boundary and keep the driveway clear.
 for(const t of site.trees){
  beam(t.p,0,t.p,t.stemHeight,t.radius,bark);
  if(t.style==='broadleaf'){
   for(let j=0;j<10;j++){const a=j*2.399963,r=t.crown*(j%3===0?.40:.62),p=[t.p[0]+Math.cos(a)*r/M,t.p[1]+Math.sin(a)*r/M],y=t.height-2.3+(j%3)*.65;
    beam(t.p,t.stemHeight*.73,p,y-.5,.075,bark);shrub(p,y,[t.crown*.55,1.8,t.crown*.55],j%3?leaves:lightLeaves);}
   shrub(t.p,t.height-1.65,[t.crown*.62,1.7,t.crown*.62],lightLeaves);
  }else for(let j=0;j<10;j++){
   const a=j*Math.PI/5,dx=Math.cos(a),dz=Math.sin(a),tx=-dz,tz=dx,tip=[t.p[0]+dx*t.crown/M,2.4,t.p[1]+dz*t.crown/M],mid=[t.p[0]+dx*t.crown*.5/M,t.height,t.p[1]+dz*t.crown*.5/M];
   face([[t.p[0],t.stemHeight,t.p[1]],[mid[0]+tx*.20/M,mid[1],mid[2]+tz*.20/M],tip],lightLeaves);face([[t.p[0],t.stemHeight,t.p[1]],tip,[mid[0]-tx*.20/M,mid[1],mid[2]-tz*.20/M]],lightLeaves);
  }
 }
 for(const p of site.pots){
  add(new T.CylinderGeometry(p.radius,p.radius*.67,p.top,12),terra,at(p.p,p.top/2));
  add(new T.TorusGeometry(p.radius,.025,5,12),terra,at(p.p,p.top),new T.Quaternion().setFromAxisAngle(new T.Vector3(1,0,0),Math.PI/2));
  shrub(p.p,.75,[.34,.27,.34],lightLeaves);
  for(let j=0;j<7;j++){const a=j*2.399963;add(lowRound,flowers,at([p.p[0]+Math.cos(a)*.22/M,p.p[1]+Math.sin(a)*.22/M],.93+(j%2)*.05),identity,new T.Vector3(.07,.06,.07));}
 }
 // Small low garden clusters sit off the paved approaches.
 for(const p of [[1519,-796],[1526,-801],[1524,-775.5],[1575,-801],[1586,-751]])shrub(p,.45,[.65,.48,.65]);
 round.dispose();lowRound.dispose();
 return {wallParts:site.walls.length,roofParts:site.roofs.length,trees:site.trees.length,pots:site.pots.length,materials:18,roofTop:site.roofTop};
}
