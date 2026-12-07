import * as T from './vendor/three.module.min.js';
import {newcastleTowers as site,newcastlePoint as place} from './newcastle-towers-plan.mjs';

// The photo-based exterior and shared courts use the plan's exact hard parts.
// All apartment units remain closed. Plant leaves and low planting stay soft.
export function buildNewcastleTowers({material,box,panel,beam,shape,add,at,quad,canvasMap,snowCaps}){
 const M=.31,up=new T.Vector3(0,1,0),identity=new T.Quaternion();
 const mats={
  stucco:material('Newcastle Towers warm beige stucco',0xcfc5a8,{roughness:1}),
  trim:material('Newcastle Towers pale cream trim',0xe2ddc9,{roughness:.88}),
  gallery:material('Newcastle Towers gallery concrete',0xbcb9a6,{roughness:.94}),
  balcony:material('Newcastle Towers olive balcony fascia',0x65695c,{roughness:.93}),
  column:material('Newcastle Towers structural columns',0xbcb9a5,{roughness:.9}),
  step:material('Newcastle Towers concrete stair treads',0xc8c8b9,{roughness:.98}),
  roof:material('Newcastle Towers flat gray roof',0x6a7067,{roughness:1}),
  iron:material('Newcastle Towers black ironwork',0x29312c,{roughness:.58,metalness:.32}),
  sign:material('Newcastle Towers pale sign board',0xcbd0d3,{roughness:.7})
 };
 const glass=material('Newcastle Towers shaded windows',0x8ca5a3,{roughness:.46,metalness:.12});
 const curtain=material('Newcastle Towers pale curtains',0xc9cbbc,{roughness:.93});
 const door=material('Newcastle Towers closed apartment doors',0x414c40,{roughness:.85});
 const concrete=material('Newcastle Towers courtyard and approach',0xc5c5b6,{roughness:1});
 const lawn=material('Newcastle Towers front lawn',0x67804a,{roughness:1});
 const mulch=material('Newcastle Towers garden mulch',0x755d46,{roughness:1});
 const stone=material('Newcastle Towers pale garden stones',0xb8bdb0,{roughness:1});
 const bark=material('Newcastle Towers palm bark',0x827960,{roughness:.98});
 const paleBark=material('Newcastle Towers pale garden trunks',0xc6c6ae,{roughness:.97});
 const leaves=material('Newcastle Towers deep foliage',0x43653c,{roughness:1,side:T.DoubleSide});
 const leafLight=material('Newcastle Towers sunlit foliage',0x72904d,{roughness:1,side:T.DoubleSide});
 const flowers=material('Newcastle Towers small red flowers',0xb04d3f,{roughness:.96});
 const water=material('Newcastle Towers turquoise courtyard water',0x3cc7ce,{roughness:.26,metalness:.15,transparent:true,opacity:.85});
 const basin=material('Newcastle Towers shallow pool basin',0x6ac7c8,{roughness:.86});
 const lamp=material('Newcastle Towers warm entry lanterns',0xffe1a2,{emissive:0xe5bb68,emissiveIntensity:.28,roughness:.55});
 const round=new T.IcosahedronGeometry(1,1),stoneGeometry=new T.IcosahedronGeometry(1,0);
 const rectangle=([w,n,e,s])=>[[w,n],[e,n],[e,s],[w,s]];
 const slab=(b,base,top,mat)=>box([(b[0]+b[2])/2,(b[1]+b[3])/2],(base+top)/2,(b[2]-b[0])*M,top-base,(b[3]-b[1])*M,mat);
 const face=(points,mat)=>quad(points.map(([x,y,z])=>at([x,z],y)),mat);
 const shrub=(p,y,size,mat=leaves)=>add(round,mat,at(p,y),identity,new T.Vector3(...size));
 shape(rectangle(site.bounds),[site.pool.coping],.008,lawn);
 // The continuous courtyard paving contains real pool cutouts. Front grass
 // remains grass, with only a narrow concrete route linking to Genesta Park.
 shape(rectangle(site.court),[site.pool.coping],.02,concrete);
 shape(rectangle(site.entranceBounds),[],.02,concrete);
 for(let i=1;i<site.entryPath.length;i++){
  const a=site.entryPath[i-1],b=site.entryPath[i],dx=b[0]-a[0],dz=b[1]-a[1],r=site.pathWidth/(2*M*Math.hypot(dx,dz)),nx=-dz*r,nz=dx*r;
  shape([[a[0]+nx,a[1]+nz],[b[0]+nx,b[1]+nz],[b[0]-nx,b[1]-nz],[a[0]-nx,a[1]-nz]],[],.02,concrete);
 }
 for(const p of site.entryPath){const outline=Array.from({length:24},(_,i)=>[p[0]+Math.cos(i*Math.PI/12)*site.pathWidth/(2*M),p[1]+Math.sin(i*Math.PI/12)*site.pathWidth/(2*M)]);shape(outline,[],.02,concrete);}
 for(const s of site.solids)slab(s.bounds,s.base,s.top,mats[s.finish]||mats.stucco);
 for(const b of site.beams)beam(b.a,b.ay,b.b,b.by,b.radius,mats[b.finish]||mats.iron);
 if(snowCaps)for(const r of site.roofs)shape(rectangle(r.bounds),[],r.top+.014,snowCaps);
 // Olive gallery fronts distinguish the three levels and keep their concrete
 // undersides visible. These overlays are contained within the shared slabs.
 for(const s of site.gallerySlabs){const [w,n,e,ss]=s.bounds;
  for(const [a,b] of [[[w,n],[e,n]],[[e,n],[e,ss]],[[e,ss],[w,ss]],[[w,ss],[w,n]]])panel(a,b,(s.base+s.top)/2,s.top-s.base,.018,mats.balcony);
 }
 function window(p,y,width,height,axis,normal){
  p=place(p);
  const outer=axis==='x'?[.05,height+.14,width+.14]:[width+.14,height+.14,.05];
  box(p,y,...outer,mats.trim);
  const q=[p[0]+(axis==='x'?normal*.10:0),p[1]+(axis==='z'?normal*.10:0)];
  box(q,y,...(axis==='x'?[.025,height,width]:[width,height,.025]),glass);
  const t=[q[0]+(axis==='x'?normal*.06:0),q[1]+(axis==='z'?normal*.06:0)];
  box(t,y,...(axis==='x'?[.018,height,.045]:[.045,height,.018]),mats.trim);
  const c=axis==='x'?[t[0],t[1]+width*.31/M]:[t[0]+width*.31/M,t[1]];
  box(c,y,...(axis==='x'?[.012,height*.96,width*.26]:[width*.26,height*.96,.012]),curtain);
 }
 function unitDoor(p,floor,axis,normal){
  p=place(p);
  box(p,floor+1.07,...(axis==='x'?[.065,2.14,1.0]:[1.0,2.14,.065]),mats.trim);
  const q=[p[0]+(axis==='x'?normal*.12:0),p[1]+(axis==='z'?normal*.12:0)];
  box(q,floor+1.05,...(axis==='x'?[.02,2.06,.90]:[.90,2.06,.02]),door);
  const k=axis==='x'?[q[0]+normal*.07,q[1]+1]:[q[0]+1,q[1]+normal*.07];
  box(k,floor+1.01,.045,.065,.045,mats.iron);
 }
 for(const f of [0,3.2,6.4]){
  for(const z of [76.5,96.5,148.5,168.5])window([-1511.95,z],f+1.54,3.8,1.68,'x',1);
  if(f>0)window([-1511.95,123.5],f+1.54,3.5,1.68,'x',1);
  for(const x of [-1606,-1585,-1564,-1545]){
   unitDoor([x,86.05],f,'z',1);window([x+7,86.05],f+1.47,2.3,1.42,'z',1);
   unitDoor([x,158.95],f,'z',-1);window([x+7,158.95],f+1.47,2.3,1.42,'z',-1);
  }
  for(const z of [99,120,143]){
   unitDoor([-1619.95,z],f,'x',1);window([-1619.95,z+7],f+1.47,2.3,1.42,'x',1);
   if(f>0||z<113||z>135){unitDoor([-1533.05,z],f,'x',-1);window([-1533.05,z+7],f+1.47,2.3,1.42,'x',-1);}
  }
  // Quiet side/rear windows make a complete exterior from the map perimeter.
  for(const z of [77,99,121,143,167])window([-1642.06,z],f+1.54,2.5,1.45,'x',-1);
  for(const x of [-1631,-1608,-1582,-1556,-1522]){window([x,64.94],f+1.54,2.4,1.45,'z',-1);window([x,180.06],f+1.54,2.4,1.45,'z',1);}
 }
 // Small repeated S-scrolls are contained within the existing balcony rail
 // planes. Flat gallery rails stay simple, as in the courtyard photographs.
 for(const r of site.railRuns.filter(r=>r.ornamental)){
  const dx=r.b[0]-r.a[0],dz=r.b[1]-r.a[1],length=Math.hypot(dx,dz),count=Math.floor(length*M/1.5);
  for(let k=1;k<=count;k++){
   const t=k/(count+1),p=[r.a[0]+dx*t,r.a[1]+dz*t];
   for(let j=0;j<14;j++){
    const a=j*Math.PI*2/14,b=(j+1)*Math.PI*2/14;
    const offset=u=>.22*Math.sin(u),height=u=>r.base+r.height*.55+.27*Math.cos(u);
    beam([p[0]+dx/length*offset(a)/M,p[1]+dz/length*offset(a)/M],height(a),[p[0]+dx/length*offset(b)/M,p[1]+dz/length*offset(b)/M],height(b),.024,mats.iron,true);
   }
  }
 }
 // Entry lanterns use emissive paint rather than introducing point lights.
 for(const z of [115.5,131.5]){box(place([-1511.65,z]),2.02,.18,.34,.23,lamp);box(place([-1511.6,z]),2.22,.23,.055,.28,mats.iron);box(place([-1511.6,z]),1.82,.22,.045,.27,mats.iron);}
 const pool=site.pool;
 shape(pool.coping,[pool.outline],pool.copingHeight,mats.trim);
 shape(pool.outline,[],pool.floorHeight,basin);shape(pool.outline,[],pool.waterHeight,water);
 for(let i=0;i<pool.outline.length;i++)panel(pool.outline[i],pool.outline[(i+1)%pool.outline.length],(pool.floorHeight+pool.copingHeight)/2,pool.copingHeight-pool.floorHeight,.016,mats.trim);
 // A thin dark pool stripe reads under the shallow water without creating a
 // new gameplay volume; the actual basin is the supported pool floor.
 panel(place([-1583,127.5]),place([-1556,127.5]),pool.floorHeight+.006,.006,.055,mats.balcony);
 for(const bed of site.gardenBeds)shape(bed,[],.024,mulch);
 const stream=[[-1610,113],[-1608,117],[-1606,123],[-1603,128],[-1603,132],[-1601,137],[-1599,143],[-1597,149]].map(place);
 for(let i=0;i<stream.length;i++){
  const p=stream[i];for(let j=0;j<8;j++){const a=j*2.399963+i*.7,r=.23+(j%3)*.12,q=[p[0]+Math.cos(a)*r/M,p[1]+Math.sin(a)*r/M];
   add(stoneGeometry,stone,at(q,.08),identity,new T.Vector3(.13+(j%2)*.08,.07,.12+(j%3)*.04));}
 }
 for(const p of [[-1609,119],[-1600,120],[-1608,128],[-1598,139],[-1606,143],[-1610,146],[-1599,149]])shrub(place(p),.58,[.75,.62,.82]);
 // Low flowering beds remain clear of both the central entry and park path.
 for(const z of [69,78,87,96,105,140,149,158,167,176]){
  shrub(place([-1508.8,z]),.53,[.63,.62,.95],leaves);shrub(place([-1505.3,z+2]),.33,[.68,.38,.75],leafLight);
  for(let j=0;j<5;j++)add(stoneGeometry,flowers,at(place([-1505.7+(j%2)*.75,z+j*.65]),.66+(j%2)*.05),identity,new T.Vector3(.06,.05,.06));
 }
 for(const t of site.trees){
  const trunkMaterial=t.style==='pale'?paleBark:bark;
  beam(t.p,0,t.p,t.stemHeight,t.radius,trunkMaterial);
  if(t.style==='palm'){
   // The district palm system's separated, folded feather-leaf pattern
   // gives the supplied frontage its arching, softly drooping silhouette.
   // Narrow exact trunks supply collision while these leaves stay soft.
   for(let f=0;f<14;f++){
    const a=t.yaw+f*2.399963,dx=Math.cos(a),dz=Math.sin(a),length=.80+(f%5)*.05;
    const point=(u,across=0,crease=0)=>{
     const r=u*length*t.crown,y=t.stemHeight+(t.height-t.stemHeight)*Math.sin(u*Math.PI)-u*u*.85+(f%4)*.055-crease;
     return [t.p[0]+(dx*r-dz*across)/M,y,t.p[1]+(dz*r+dx*across)/M];
    };
    for(let j=1;j<=7;j++){
     const u=j/8,wide=Math.sin(Math.PI*u)*t.crown*.18;
     for(const side of [-1,1]){
      face([point(u-.075),point(u+.16,side*wide,.10),point(u+.045)],j%2?leaves:leafLight);
      face([point(u-.075),point(u-.035,side*wide*.96,.06),point(u+.16,side*wide,.10)],j%2?leafLight:leaves);
     }
    }
   }
  }else{
   for(let j=0;j<10;j++){
    const a=j*2.399963+t.yaw,r=t.crown*(j%3===0?.34:.56),p=[t.p[0]+Math.cos(a)*r/M,t.p[1]+Math.sin(a)*r/M],y=t.height-1.6+(j%3)*.38;
    shrub(p,y,[t.crown*.52,1.25,t.crown*.52],j%3?leaves:leafLight);
   }
   shrub(t.p,t.stemHeight+.55,[.8,1.0,.8],leafLight);
  }
 }
 // Recreate the supplied hanging plaque and all clearly readable wording.
 // Fine contact lines and the phone screenshot overlay are not reconstructed.
 if(canvasMap){
  const map=canvasMap(768,992,(g,w,h)=>{
   const ink='#425855',pale='#cbd0d3';
   const rounded=(x,y,width,height,r)=>{g.beginPath();g.moveTo(x+r,y);g.lineTo(x+width-r,y);g.quadraticCurveTo(x+width,y,x+width,y+r);g.lineTo(x+width,y+height-r);g.quadraticCurveTo(x+width,y+height,x+width-r,y+height);g.lineTo(x+r,y+height);g.quadraticCurveTo(x,y+height,x,y+height-r);g.lineTo(x,y+r);g.quadraticCurveTo(x,y,x+r,y);g.closePath();};
   const rule=y=>{g.beginPath();g.moveTo(65,y);g.lineTo(w-65,y);g.stroke();};
   g.fillStyle=pale;g.fillRect(0,0,w,h);
   g.strokeStyle='#e8ebeb';g.lineWidth=9;g.strokeRect(8,8,w-16,h-16);
   g.strokeStyle='#a3adae';g.lineWidth=3;g.strokeRect(18,18,w-36,h-36);
   g.strokeStyle=ink;g.lineWidth=6;rounded(44,108,w-88,h-149,34);g.stroke();
   // The oval interrupts the rounded inset border with a pale double rim.
   g.fillStyle=pale;g.beginPath();g.ellipse(w/2,108,135,68,0,0,Math.PI*2);g.fill();
   g.fillStyle=ink;g.beginPath();g.ellipse(w/2,108,123,57,0,0,Math.PI*2);g.fill();
   g.strokeStyle='#edf0e9';g.lineWidth=4;g.beginPath();g.ellipse(w/2,108,112,47,0,0,Math.PI*2);g.stroke();
   g.textAlign='center';g.textBaseline='middle';g.fillStyle='#e2e6db';g.font='bold 58px Georgia, serif';g.fillText('5415',w/2,111);
   g.fillStyle=ink;g.font='82px Georgia, serif';g.fillText('NEWCASTLE',w/2,238,w-124);g.fillText('TOWERS',w/2,319,w-124);
   g.strokeStyle=ink;g.lineWidth=5;rule(388);
   g.font='35px Arial, sans-serif';g.fillText('Spacious 1, 2 & 3 Bedroom Apts',w/2,433,w-122);
   g.font='34px Arial, sans-serif';g.fillText('• Air Conditioning',w/2,491,w-122);g.fillText('• Modern Kitchens • Pool',w/2,546,w-122);g.fillText('• Gated Covered Parking',w/2,601,w-122);
   g.lineWidth=5;rule(649);g.lineWidth=2;rule(678);
   // The vacancy insert is a separate white plate with a subtle metal rim.
   g.fillStyle='#abb4b5';g.fillRect(126,757,520,99);g.fillStyle='#eff1ec';g.fillRect(120,750,520,99);
   g.strokeStyle='#b1b9b7';g.lineWidth=3;g.strokeRect(120,750,520,99);
   g.fillStyle=ink;g.font='bold 53px Georgia, serif';g.fillText('NO VACANCY',w/2,800,486);
  });
  const signFace=material('Newcastle Towers name lettering',0xffffff,{map,roughness:.82});
  add(new T.PlaneGeometry(1.112,1.436),signFace,at(place([-1498.875,113.8]),1.66),new T.Quaternion().setFromAxisAngle(up,Math.PI/2));
 }
 // Two small opposing iron curls above the arm, and linked suspension loops.
 const signStock=(a,ay,b,by,width=.012)=>{
  const av=at(place(a),ay),bv=at(place(b),by),d=new T.Vector3().subVectors(bv,av);
  add(new T.BoxGeometry(width,d.length(),width),mats.iron,av.clone().add(bv).multiplyScalar(.5),new T.Quaternion().setFromUnitVectors(up,d.normalize()));
 };
 for(const side of [-1,1])for(let i=0;i<18;i++){
  const point=t=>{const angle=-Math.PI/2+side*t*Math.PI*2.05,r=.080*(1-t*.59);return {p:[-1499,113.8+side*.245+Math.cos(angle)*r/M],y:2.645+Math.sin(angle)*r};};
  const a=point(i/18),b=point((i+1)/18);signStock(a.p,a.y,b.p,b.y,.010);
 }
 for(const z of [112.45,115.15])for(let link=0;link<4;link++)for(let i=0;i<10;i++){
  const a=i*Math.PI/5,b=(i+1)*Math.PI/5,y=2.40+link*.044;
  signStock([-1498.97,z+Math.cos(a)*.013/M],y+Math.sin(a)*.026,[-1498.97,z+Math.cos(b)*.013/M],y+Math.sin(b)*.026,.005);
 }
 round.dispose();stoneGeometry.dispose();
 return {stories:3,wallParts:site.walls.length,roofParts:site.roofs.length,gallerySlabs:site.gallerySlabs.length,stairTreads:site.steps.length,trees:site.trees.length,sharedSolids:site.solids.length,sharedBeams:site.beams.length,roofTop:site.roofTop};
}
