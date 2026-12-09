import * as T from './vendor/three.module.min.js';
import {courtyardApartments as site,courtyardRoofFaces} from './courtyard-apartments-plan.mjs';
import {addApartmentLettering} from './apartment-lettering.mjs';

// Photo-based south frontage with tiled caps, pale flat roof decks and a real
// open central court. Private interiors remain closed. The requested door
// lettering travels with its green panel, frame and handle. The named ground-
// floor door sits slightly left of the unchanged upper-floor apartment door.
export function buildCourtyardApartments({material,box,panel,beam,shape,add,at,quad,snowCaps}){
 const M=.31,identity=new T.Quaternion(),up=new T.Vector3(0,1,0);
 const mats={
  stucco:material('Courtyard apartments pale ivory stucco',0xdde0d4,{roughness:1}),
  trim:material('Courtyard apartments warm white trim',0xeeeee1,{roughness:.9}),
  siding:material('Courtyard apartments gray green siding',0xbfc8b9,{roughness:1}),
  plinth:material('Courtyard apartments raised pale plinth',0xb6bcae,{roughness:1}),
  paving:material('Courtyard apartments pale courtyard paving',0xc4c4b6,{roughness:1}),
  step:material('Courtyard apartments cream entry steps',0xd5cdb4,{roughness:.96}),
  balcony:material('Courtyard apartments solid white balcony fronts',0xe5e7dc,{roughness:.95}),
  gallery:material('Courtyard apartments gallery concrete',0xc7cbbc,{roughness:.97}),
  roof:material('Courtyard apartments pale flat roof decks',0xcbd0c6,{roughness:1}),
  hvac:material('Courtyard apartments small roof units',0x9aa6a3,{roughness:.75,metalness:.15}),
  iron:material('Courtyard apartments charcoal metalwork',0x313d38,{roughness:.6,metalness:.22})
 };
 const glass=material('Courtyard apartments charcoal shaded glazing',0x425552,{roughness:.44,metalness:.12});
 const curtain=material('Courtyard apartments quiet pale curtains',0xaab4a6,{roughness:.95});
 const door=material('Courtyard apartments closed sage doors',0x59685a,{roughness:.87});
 const tileBase=material('Courtyard apartments terracotta tile joints',0xa96248,{roughness:1,side:T.DoubleSide});
 const tiles=[
  material('Courtyard apartments warm terracotta tiles',0xc27c58,{roughness:.97,side:T.DoubleSide}),
  material('Courtyard apartments sunlit terracotta tiles',0xd18c68,{roughness:.98,side:T.DoubleSide}),
  material('Courtyard apartments muted terracotta tiles',0xb97556,{roughness:.97,side:T.DoubleSide})
 ];
 const lawn=material('Courtyard apartments narrow front lawn',0x6b844d,{roughness:1});
 const mulch=material('Courtyard apartments planted soil',0x79634b,{roughness:1});
 const bark=material('Courtyard apartments broadleaf trunks',0x847f64,{roughness:1});
 const leaves=material('Courtyard apartments clipped dark hedges',0x44623a,{roughness:1});
 const leafLight=material('Courtyard apartments airy sunlit leaves',0x70864a,{roughness:1});
 const lamp=material('Courtyard apartments small entry lamps',0xffdf9a,{roughness:.6,emissive:0xe9be70,emissiveIntensity:.23});
 const sphere=new T.IcosahedronGeometry(1,1),lowSphere=new T.IcosahedronGeometry(1,0);
 const rectangle=([w,n,e,s])=>[[w,n],[e,n],[e,s],[w,s]];
 const slab=(b,base,top,mat)=>box([(b[0]+b[2])/2,(b[1]+b[3])/2],(base+top)/2,(b[2]-b[0])*M,top-base,(b[3]-b[1])*M,mat);
 function face(vertices,mat){
  if(vertices.length<3)return;
  if(vertices.length<=4)quad(vertices.map(([x,y,z])=>at([x,z],y)),mat);
  else for(let i=1;i<vertices.length-1;i++)quad([vertices[0],vertices[i],vertices[i+1]].map(([x,y,z])=>at([x,z],y)),mat);
 }
 const shrub=(p,y,s,mat=leaves,low=false)=>add(low?lowSphere:sphere,mat,at(p,y),identity,new T.Vector3(...s));
 shape(rectangle(site.bounds),[],.008,lawn);
 shape(rectangle(site.entryPath),[],.02,mats.paving);
 for(let z=-1068;z<-1052;z+=5.5)panel([site.entryPath[0],z],[site.entryPath[2],z],.025,.006,.018,mats.plinth);
 for(const s of site.solids)slab(s.bounds,s.base,s.top,mats[s.finish]||mats.stucco);
 for(const b of site.beams)beam(b.a,b.ay,b.b,b.by,b.radius,mats[b.finish]||mats.iron);

 function window(p,y,width,height,axis='z',normal=1,curtains=true){
  const size=(w,h,d)=>axis==='z'?[w,h,d]:[d,h,w];
  box(p,y,...size(width+.14,height+.14,.06),mats.trim);
  const q=[p[0]+(axis==='x'?normal*.10:0),p[1]+(axis==='z'?normal*.10:0)];
  box(q,y,...size(width+.055,height+.055,.035),mats.iron);
  const r=[q[0]+(axis==='x'?normal*.065:0),q[1]+(axis==='z'?normal*.065:0)];
  box(r,y,...size(width,height,.02),glass);
  const f=[r[0]+(axis==='x'?normal*.045:0),r[1]+(axis==='z'?normal*.045:0)];
  box(f,y,...size(.045,height,.018),mats.iron);
  if(curtains){
   const c=axis==='z'?[f[0]+width*.28/M,f[1]+normal*.025]:[f[0]+normal*.025,f[1]+width*.28/M];
   box(c,y,...size(width*.35,height*.96,.012),curtain);
   for(let i=0;i<4;i++){
    const t=axis==='z'?[c[0]+(i-1.5)*width*.07/M,c[1]+normal*.025]:[c[0]+normal*.025,c[1]+(i-1.5)*width*.07/M];
    box(t,y,...size(.012,height*.96,.010),mats.plinth);
   }
  }
 }
 function unitDoor(p,floor,axis,normal){
  const size=axis==='z'?[.96,2.12,.055]:[.055,2.12,.96];
  box(p,floor+1.06,...size,mats.trim);
  const q=[p[0]+(axis==='x'?normal*.12:0),p[1]+(axis==='z'?normal*.12:0)];
  box(q,floor+1.04,...(axis==='z'?[.85,2.05,.024]:[.024,2.05,.85]),door);
  const h=axis==='z'?[q[0]+.95,q[1]+normal*.09]:[q[0]+normal*.09,q[1]+.95];
  box(h,floor+1.0,.06,.07,.06,mats.iron);
 }
 // The long street frontage combines dark recessed windows with broad plain
 // white balcony parapets. Fine horizontal lines remain on the end siding.
 const namedDoor=site.northeastDoorLabel;
 for(const floor of site.floors){
  window([658,-1090.94],floor+1.70,6.0,1.85);window([726.5,-1090.94],floor+1.70,6.2,1.85);
  window([635.4,-1084.94],floor+1.76,2.35,1.64);window([750.6,-1084.94],floor+1.76,2.35,1.64);
  window([679.2,-1084.94],floor+1.73,1.55,1.58);window([704.8,-1084.94],floor+1.73,1.55,1.58);
  for(const z of [-1169,-1148,-1127,-1112]){
   window([627.94,z],floor+1.72,2.65,1.55,'x',-1);window([758.06,z],floor+1.72,2.65,1.55,'x',1);
  }
  for(const x of [639,657,675,693,711,731,748])window([x,-1182.06],floor+1.72,2.75,1.55,'z',-1);
  for(const z of [-1151,-1136,-1120]){
   unitDoor([674.06,z-4],floor,'x',1);window([674.06,z+2],floor+1.64,1.85,1.44,'x',1);
   unitDoor([709.94,z-4],floor,'x',-1);window([709.94,z+2],floor+1.64,1.85,1.44,'x',-1);
  }
  unitDoor([680.3,-1162.94],floor,'z',1);window([692,-1162.94],floor+1.68,2.8,1.5);
  unitDoor(floor===namedDoor.floor?namedDoor.door:[703.8,-1162.94],floor,'z',1);
 }
 for(const line of namedDoor.lines)addApartmentLettering({add,at},line.text,namedDoor.p,line.y,line.width,mats.trim,namedDoor.heading);
 for(const [w,e] of [[628,643],[743,758]])for(let y=.82;y<6.9;y+=.19)
  panel([w,-1084.90],[e,-1084.90],y,.012,.014,mats.plinth);
 for(const b of site.balconies){
  const [w,n,e,s]=b.bounds;
  panel([w,s+.17],[e,s+.17],b.floor+1.015,.045,.08,mats.trim);
  panel([w,s+.10],[e,s+.10],b.floor-.10,.10,.045,mats.trim);
 }
 // A restrained recessed entry has lamps, folded iron leaves and clear
 // passage to the courtyard. The photo's address/map pins are not signage.
 for(const x of [685.4,698.6]){
  box([x,-1084.75],2.50,.17,.32,.16,lamp);
  box([x,-1084.70],2.69,.22,.045,.20,mats.iron);
 }
 for(const x of [687.15,696.85])panel([x,-1100.9],[x,-1084.95],3.53,.12,.12,mats.trim);

 // The roof pattern is clipped into each exact hip plane. Narrow color seams
 // describe the photographed terracotta courses without textures or a second
 // collision envelope; the decorative paint skin sits just4mm above the roof.
 function clip(poly,axis,limit,greater){
  const result=[];for(let i=0,j=poly.length-1;i<poly.length;j=i++){
   const a=poly[j],b=poly[i],ia=greater?a[axis]>=limit:a[axis]<=limit,ib=greater?b[axis]>=limit:b[axis]<=limit;
   if(ia!==ib){const t=(limit-a[axis])/(b[axis]-a[axis]);result.push(a.map((v,k)=>v+(b[k]-v)*t));}
   if(ib)result.push(b);
  }return result;
 }
 let tilePatches=0;
 for(const [ri,r] of site.roofs.entries()){
  if(r.kind==='flat'){
   if(snowCaps)shape(rectangle(r.bounds),[],r.top+.014,snowCaps);
   continue;
  }
  for(const vertices of courtyardRoofFaces(r)){
   face([...vertices].reverse(),tileBase);
   face(vertices.map(([x,y,z])=>[x,y-r.thickness,z]),mats.trim);
   const edgeX=Math.abs(vertices[1][0]-vertices[0][0])>=Math.abs(vertices[1][2]-vertices[0][2]);
   const sx=edgeX?.92:1.70,sz=edgeX?1.70:.92;
   const xs=vertices.map(p=>p[0]),zs=vertices.map(p=>p[2]),xmin=Math.min(...xs),xmax=Math.max(...xs),zmin=Math.min(...zs),zmax=Math.max(...zs);
   for(let ix=Math.floor(xmin/sx);ix<Math.ceil(xmax/sx);ix++)for(let iz=Math.floor(zmin/sz);iz<Math.ceil(zmax/sz);iz++){
    let p=clip(vertices,0,ix*sx+.026,true);p=clip(p,0,(ix+1)*sx-.026,false);p=clip(p,2,iz*sz+.032,true);p=clip(p,2,(iz+1)*sz-.032,false);
    if(p.length<3)continue;
    const shade=Math.abs(ix*7+iz*3+ri)%7,mat=shade===0?tiles[1]:shade===1?tiles[2]:tiles[0];
    face(p.map(([x,y,z])=>[x,y+.004,z]).reverse(),mat);tilePatches++;
   }
   if(snowCaps)face(vertices.map(([x,y,z])=>[x,y+.014,z]).reverse(),snowCaps);
  }
  const [w,n,e,s]=r.bounds;
  for(const [a,b] of [[[w,n],[e,n]],[[e,n],[e,s]],[[e,s],[w,s]],[[w,s],[w,n]]])panel(a,b,r.eave-.08,.16,.11,mats.trim);
 }
 // Small vents read clearly in the pale flat roof area seen from above.
 for(const u of site.solids.filter(s=>s.finish==='hvac')){
  const [w,n,e,s]=u.bounds,c=[(w+e)/2,(n+s)/2];
  box(c,u.top+.008,(e-w)*M-.06,.016,(s-n)*M-.06,mats.trim);
  for(let j=0;j<5;j++)panel([w+.25,n+.6+j*.62],[e-.25,n+.6+j*.62],u.top+.022,.006,.026,mats.iron);
 }
 for(const h of site.hedges){
  slab(h,.04,1.14,leaves);
  for(let x=h[0]+2;x<h[2];x+=4.5)shrub([x,(h[1]+h[3])/2],1.02,[.78,.24,.59]);
 }
 for(const b of site.gardenBeds){
  shape(rectangle(b),[],.648,mulch);
  for(let z=b[1]+1.7;z<b[3]-1;z+=3.2)shrub([(b[0]+b[2])/2,z],.94,[.55,.39,.58],(Math.round(z)%2)?leaves:leafLight);
 }
 // Airy multi-clump trees preserve views of the stepped tile roofline. The
 // solid trunks use the same radii/heights as gameplay; branches/leaves soften
 // the garden but never create a broad invisible collision box.
 for(const [ti,t] of site.trees.entries()){
  const base=t.base||0,stemTop=base+t.stemHeight;
  const trunk=new T.CylinderGeometry(t.radius,t.radius,t.stemHeight,10);
  add(trunk,bark,at(t.p,base+t.stemHeight/2));trunk.dispose();
  for(let j=0;j<5;j++){
   const a=t.yaw+j*2.399963,reach=t.crown*(.49+(j%2)*.08),end=[t.p[0]+Math.cos(a)*reach/M,t.p[1]+Math.sin(a)*reach/M];
   beam(t.p,stemTop-.95,end,stemTop+.50+(j%3)*.26,.055,bark);
   const level=stemTop+.50+(j%3)*.26,size=t.crown*(.44+(j%2)*.05);
   shrub(end,level,[size,size*.96,size],j%3?leafLight:leaves,true);
   const q=[t.p[0]+Math.cos(a+.5)*t.crown*.37/M,t.p[1]+Math.sin(a+.5)*t.crown*.37/M];
   shrub(q,stemTop+1.10,[t.crown*.40,t.crown*.49,t.crown*.39],j%2?leaves:leafLight,true);
  }
 }
 sphere.dispose();lowSphere.dispose();
 return {wallParts:site.walls.length,roofParts:site.roofs.length,steps:site.steps.length,trees:site.trees.length,materials:24,tilePatches,roofTop:site.roofTop};
}
