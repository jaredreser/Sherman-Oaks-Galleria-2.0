import * as T from './vendor/three.module.min.js';
import {hayvenhurstHouse as site,southernHouseRoofFaces} from './hayvenhurst-house-plan.mjs';

// Exterior interpretation of the supplied photographs. Leaves are soft scenery;
// visible walls, closed gate, steps, roof skins and palm stems are shared solids.
export function buildHayvenhurstHouse({material,box,panel,beam,shape,add,at,quad,snowCaps}){
 const M=.31;
 const stucco=material('Hayvenhurst house warm tan stucco',0xc7b592,{roughness:1});
 const cream=material('Hayvenhurst house cream fascia and garage',0xe6dfca,{roughness:.87});
 const roof=material('Hayvenhurst house brown hip shingles',0x6b5747,{roughness:1,side:T.DoubleSide});
 const glass=material('Hayvenhurst house shaded corner glass',0x7d9b9d,{roughness:.38,metalness:.12});
 const darkGlass=material('Hayvenhurst house dark garage panes',0x34494c,{roughness:.5});
 const iron=material('Hayvenhurst house decorative dark entry gate',0x344446,{roughness:.62,metalness:.25});
 const stone=material('Hayvenhurst house gray flagstone',0x8b938b,{roughness:1});
 const paleStone=material('Hayvenhurst house light stone and coping',0xc8c6b8,{roughness:1});
 const concrete=material('Hayvenhurst house concrete driveway and deck',0xb5b5a5,{roughness:1});
 const joint=material('Hayvenhurst house stone joints',0x6f786f,{roughness:1});
 const hedge=material('Hayvenhurst house clipped ivy hedges',0x4c6639,{roughness:1});
 const leaves=material('Hayvenhurst house tropical garden leaves',0x62834d,{roughness:1,side:T.DoubleSide});
 const flowers=material('Hayvenhurst house coral flowering vines',0xc78181,{roughness:1});
 const water=material('Hayvenhurst house kidney pool water',0x21696c,{roughness:.2,metalness:.2,transparent:true,opacity:.86});
 const poolFloor=material('Hayvenhurst house pool basin',0x618c88,{roughness:1});
 const blue=material('Hayvenhurst house blue garden loungers',0x426d92,{roughness:.87});
 const rectangle=([w,n,e,s])=>[[w,n],[e,n],[e,s],[w,s]];
 const slab=(b,base,top,mat)=>box([(b[0]+b[2])/2,(b[1]+b[3])/2],(base+top)/2,(b[2]-b[0])*M,top-base,(b[3]-b[1])*M,mat);
 const face=(vertices,mat)=>quad(vertices.map(([x,y,z])=>at([x,z],y)),mat);
 const round=new T.IcosahedronGeometry(1,1),pebble=new T.IcosahedronGeometry(1,0),identity=new T.Quaternion();
 const shrub=(p,y,s,mat=hedge)=>add(round,mat,at(p,y),identity,new T.Vector3(...s));
 // Sloped paved surfaces use the same endpoint heights as walking and driving.
 for(const s of [site.driveway,site.approach]){
  const [w,n,e,z]=s.bounds;
  face([[w,s.westHeight,n],[w,s.westHeight,z],[e,s.eastHeight,z],[e,s.eastHeight,n]],concrete);
 }
 for(let x=-1025;x<-989;x+=12){
  const t=(x-site.driveway.bounds[0])/(site.driveway.bounds[2]-site.driveway.bounds[0]);
  const y=site.driveway.westHeight+t*(site.driveway.eastHeight-site.driveway.westHeight)+.004;
  panel([x,1302],[x,1322],y,.006,.022,joint);
 }
 for(const p of site.walls)slab(p.bounds,p.base,p.top,stucco);
 for(const p of site.fixtures)if(p.finish!=='gate')slab(p.bounds,p.base,p.top,p.finish==='stone'?stone:p.finish==='roof'?roof:stucco);
 for(const p of site.stairs){
  slab(p.bounds,p.base,p.top,stone);
  // Small varied flagstones follow the tread rather than floating above it.
  const [w,n,e,s]=p.bounds;
  for(let j=0;j<4;j++){
   const z=n+(s-n)*(j+.5)/4;
   box([(w+e)/2,z],p.top+.003,(e-w)*M-.025,.006,(s-n)*M/4-.025,j%2?stone:paleStone);
  }
 }
 // Broad blank panel with a white frame is the reference's defining feature.
 // It is stucco, not glazing; only the narrow flanking panes are windows.
 box([-988.09,1312.5],4.62,.05,2.33,5.42,cream);
 box([-988.19,1312.5],4.62,.025,2.02,5.10,stucco);
 function westWindow(x,z,y,w,h){
  box([x,z],y,.075,h+.12,w+.12,cream);
  box([x-.17,z],y,.035,h,w,glass);
 }
 westWindow(-988.13,1299.6,4.64,.67,2.28);westWindow(-988.13,1325.3,4.64,.67,2.28);
 // Projecting upper floor and its simple cream corbels over the double garage.
 panel([-988.13,1298],[-988.13,1327],2.76,.13,.16,cream);
 for(const z of [1300.5,1305.3,1310.1,1314.9,1319.7,1324.5]){
  box([-987.25,z],2.58,.47,.33,.22,cream);
  beam([-985.7,z],2.35,[-988.2,z],2.75,.14,cream,true);
 }
 box([-985.12,1312],1.25,.065,2.35,7.35,cream);
 for(const y of [.34,.73,1.12,1.51,1.90])panel([-985.28,1300.25],[-985.28,1323.75],y,.017,.019,stone);
 for(const z of [1303.2,1309.1,1314.9,1320.8])box([-985.28,z],2.17,.025,.31,1.63,darkGlass);
 for(const z of [1300.0,1324.0])box([-985.24,z],1.25,.10,2.52,.15,cream);
 // Upper corner glazing and quiet garden-facing windows on the low wing.
 for(const x of [-981.7,-973.8,-965.9,-958]){
  box([x,1327.13],4.65,2.13,2.31,.07,cream);box([x,1327.3],4.65,2.0,2.18,.025,glass);
 }
 for(const x of [-946,-933,-920]){
  box([x,1330.12],1.95,2.85,1.62,.07,cream);box([x,1330.28],1.95,2.70,1.47,.025,glass);
 }
 for(const z of [1343,1361,1390])westWindow(-909.13,z,1.96,3.10,1.65);
 for(const r of site.roofs){
  const [w,n,e,s]=r.bounds;
  for(const vertices of southernHouseRoofFaces(r)){
   face([...vertices].reverse(),roof);
   face(vertices.map(([x,y,z])=>[x,y-r.thickness,z]),cream);
   if(snowCaps)face([...vertices].reverse().map(([x,y,z])=>[x,y+.014,z]),snowCaps);
  }
  for(const [a,b] of [[[w,n],[e,n]],[[e,n],[e,s]],[[e,s],[w,s]],[[w,s],[w,n]]])
   panel(a,b,r.eave-r.thickness/2,r.thickness,.10,cream);
 }
 // The closed wrought iron gate sits at the top of the actual stone approach.
 // Its thin body corresponds to the shared gate collision volume.
 const gate=site.fixtures.find(p=>p.id==='closed-entry-gate'),gx=(gate.bounds[0]+gate.bounds[2])/2;
 for(const z of [1337.65,1343,1348.35])beam([gx,z],1.2,[gx,z],3.25,.036,iron,true);
 for(const y of [1.25,3.20])panel([gx,1337.5],[gx,1348.5],y,.07,.08,iron);
 for(let z=1338;z<1348.5;z+=1.05)beam([gx,z],1.3,[gx,z],3.16,.022,iron);
 for(const z of [1340.1,1345.8])for(let i=0;i<12;i++){
  const a=i*Math.PI/6,b=(i+1)*Math.PI/6;
  beam([gx-.10,z+Math.sin(a)*.52/M],2.21+Math.cos(a)*.58,[gx-.10,z+Math.sin(b)*.52/M],2.21+Math.cos(b)*.58,.016,iron);
 }
 // White pebble rings and a low stone edge frame the three tall front palms.
 for(const [i,p] of site.palms.slice(0,3).entries()){
  const radius=1.28+i*.08,ring=[];
  for(let j=0;j<20;j++){const a=j*Math.PI/10;ring.push([p.p[0]+Math.cos(a)*radius/M,p.p[1]+Math.sin(a)*radius/M]);}
  shape(ring,[],.025,paleStone);
  for(let j=0;j<26;j++){
   const a=j*2.399963,r=radius*Math.sqrt((j+.5)/26),pos=[p.p[0]+Math.cos(a)*r/M,p.p[1]+Math.sin(a)*r/M];
   add(pebble,j%3?stone:paleStone,at(pos,.07),identity,new T.Vector3(.10+(j%3)*.025,.06,.08+(j%4)*.018));
  }
  for(let j=0;j<20;j++){const a=j*Math.PI/10,b=(j+1)*Math.PI/10;panel([p.p[0]+Math.cos(a)*radius/M,p.p[1]+Math.sin(a)*radius/M],[p.p[0]+Math.cos(b)*radius/M,p.p[1]+Math.sin(b)*radius/M],.065,.12,.11,stone);}
 }
 for(const [i,b] of site.hedges.entries()){
  slab(b,.06,i===0?2.45:1.9,hedge);
  const longX=b[2]-b[0]>b[3]-b[1],length=longX?b[2]-b[0]:b[3]-b[1];
  for(let j=0;j<length;j+=8){const p=longX?[b[0]+j,(b[1]+b[3])/2]:[(b[0]+b[2])/2,b[1]+j];shrub(p,i===0?2.12:1.6,[.95,.45,.95]);}
 }
 // The gate-side vines remain soft and leave the full stair width open.
 for(let i=0;i<9;i++){
  const p=[-982+(i%3)*2.3,1350.4+Math.floor(i/3)*2.4];
  shrub(p,1.75+(i%2)*.4,[.68,.67,.68],leaves);
  for(let j=0;j<3;j++)shrub([p[0]-.8+j*.8,p[1]-.5+j*.45],2.22+(j%2)*.12,[.10,.085,.10],flowers);
 }
 // A shallow, visibly open kidney basin uses the very same outline as support.
 // The deck is genuinely cut out; no hidden rectangular garden collider.
 const pool=site.pool;
 shape(rectangle(pool.deck),[pool.coping],pool.deckHeight,concrete);
 shape(pool.coping,[pool.outline],pool.copingHeight,paleStone);
 shape(pool.outline,[],pool.floorHeight,poolFloor);
 shape(pool.outline,[],pool.waterHeight,water);
 for(let i=0;i<pool.outline.length;i++){
  const a=pool.outline[i],b=pool.outline[(i+1)%pool.outline.length];
  panel(a,b,(pool.floorHeight+pool.copingHeight)/2,pool.copingHeight-pool.floorHeight,.018,paleStone);
 }
 // Low garden loungers are decorative cloth strips flush with the deck, so
 // their silhouettes do not add an invisible furniture obstacle to the yard.
 for(const x of [-961,-953]){
  box([x,1396],.07,.75,.08,1.85,blue);
  box([x,1393.3],.13,.75,.20,.18,cream);
 }
 // Small tropical leaves around the southern palm soften the garden corner.
 for(let j=0;j<9;j++){
  const a=j*2.399963,p=[-984,1399],dx=Math.cos(a),dz=Math.sin(a),tx=-dz,tz=dx,h=1.1+(j%3)*.3;
  const b=[p[0],.2,p[1]],tip=[p[0]+dx*1.0/M,h,p[1]+dz*1.0/M],mid=[p[0]+dx*.52/M,h*.7,p[1]+dz*.52/M];
  face([b,[mid[0]+tx*.22/M,mid[1],mid[2]+tz*.22/M],tip],leaves);
  face([b,tip,[mid[0]-tx*.22/M,mid[1],mid[2]-tz*.22/M]],leaves);
 }
 round.dispose();pebble.dispose();
 return {wallParts:site.walls.length,roofParts:site.roofs.length,steps:site.stairs.length,palms:site.palms.length,materials:16,roofTop:site.roofTop};
}
