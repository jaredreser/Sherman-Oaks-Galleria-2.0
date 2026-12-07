import * as T from './vendor/three.module.min.js';
import {sepulvedaApartments as site,apartmentRoofPlaneHeight} from './sepulveda-apartments-plan.mjs';
import {addApartmentLettering} from './apartment-lettering.mjs';

// Photo-derived exterior only. Shared wall and roof parts also supply actual
// walking, car, flight and camera collision. Shrubs and leaves are soft scenery;
// the district's existing palm batches render the visible solid trunks.
export function buildSepulvedaApartments({material,box,panel,beam,shape,add,at,quad,snowCaps}){
 const M=.31;
 const stucco=material('Sepulveda apartments warm tan stucco',0xc6b180,{roughness:1});
 const fascia=material('Sepulveda apartments sandy roof fascia',0xd2bf96,{roughness:.92});
 const roof=material('Sepulveda apartments brown shingle roof',0x776a55,{roughness:1,side:T.DoubleSide});
 const windowTrim=material('Sepulveda apartments ivory window frames',0xe8e6d8,{roughness:.75});
 const glass=material('Sepulveda apartments shaded window glass',0x899b9a,{roughness:.49,metalness:.08});
 const curtain=material('Sepulveda apartments pale curtains',0xc3c8bb,{roughness:.98});
 const dark=material('Sepulveda apartments recessed doorway',0x30423d,{roughness:.66});
 const path=material('Sepulveda apartments concrete approach',0xa9a89a,{roughness:1});
 const lawn=material('Sepulveda apartments green front lawn',0x648746,{roughness:1});
 const leaves=material('Sepulveda apartments broad tropical leaves',0x4e7741,{roughness:.93,side:T.DoubleSide});
 const leafLight=material('Sepulveda apartments sunlit tropical leaves',0x71924c,{roughness:.94,side:T.DoubleSide});
 const hedge=material('Sepulveda apartments clipped hedges',0x708b3e,{roughness:1});
 const shrubs=material('Sepulveda apartments dark foundation shrubs',0x426339,{roughness:1});
 const stone=material('Sepulveda apartments gray planter blocks',0x969d8a,{roughness:1});
 const rail=material('Sepulveda apartments entrance handrails',0x6d7470,{roughness:.55,metalness:.3});
 const rectangle=([w,n,e,s])=>[[w,n],[e,n],[e,s],[w,s]];
 const slab=(b,base,top,mat)=>box([(b[0]+b[2])/2,(b[1]+b[3])/2],(base+top)/2,(b[2]-b[0])*M,top-base,(b[3]-b[1])*M,mat);
 const face=(points,mat,reverse=false)=>quad((reverse?[...points].reverse():points).map(([x,y,z])=>at([x,z],y)),mat);
 const sphere=new T.IcosahedronGeometry(1,1),identity=new T.Quaternion();
 const shrub=(p,y,s,mat)=>add(sphere,mat,at(p,y),identity,new T.Vector3(...s));
 shape(rectangle(site.lawn),[],.021,lawn);
 shape(rectangle(site.path),[],.035,path);
 // Thin concrete expansion joints, without collision ridges or raised curbs.
 for(let x=547;x<589;x+=8)panel([x,site.path[1]],[x,site.path[3]],.041,.008,.025,stone);

 for(const part of site.walls)slab(part.bounds,part.base,part.top,stucco);
 // The entrance remains a real recess beneath the upper-floor bay. Its closed
 // glazed door is at the back, leaving the route and approach plainly open.
 box([589.88,-940],1.23,.035,2.46,3.02,dark);
 for(const z of [-944.85,-940,-935.15])box([589.76,z],1.23,.06,2.46,.055,windowTrim);
 for(const y of [.06,2.44])panel([589.74,-944.85],[589.74,-935.15],y,.055,.06,windowTrim);
 box([589.67,-939.55],1.05,.07,.31,.035,rail);
 // The requested north-facing door is centered in the existing end wall.
 // It is closed exterior detail; the original west recess stays accessible.
 const north=site.northDoor,[nx,nz]=north.p;
 shape(rectangle(north.approach),[],.035,path);
 box(north.p,north.height/2+.035,north.width+.16,north.height+.07,.055,windowTrim);
 box([nx,nz-.08],north.height/2+.035,north.width,north.height,.025,dark);
 for(const x of [nx-(north.width/2-.12)/M,nx+(north.width/2-.12)/M])
  box([x,nz-.14],1.11,.035,.38,.035,rail);
 panel([nx-north.width*.39/M,nz-.13],[nx+north.width*.39/M,nz-.13],.32,.18,.016,rail);
 addApartmentLettering({add,at},north.label,north.labelPoint,north.labelHeight,north.labelWidth,windowTrim,Math.PI);
 // Broad apartment windows have thin ivory frames and a quiet curtain fold.
 function window(x,z,y,width=2.5,height=1.35,normal=-1){
  box([x,z],y,.075,height+.13,width+.13,windowTrim);
  box([x+normal*.045/M,z],y,.025,height,width,glass);
  box([x+normal*.062/M,z-width*.19/M],y,.015,height*.94,width*.42,curtain);
  box([x+normal*.080/M,z],y,.022,height,.045,windowTrim);
 }
 for(const z of [-987,-973,-959,-921,-907,-893]){
  window(585.84,z,4.63);window(585.84,z,1.55,2.35,1.55);
  window(633.14,z,4.63,2.35,1.35,1);window(633.14,z,1.55,2.35,1.55,1);
 }
 window(579.83,-940,4.66,3.55,1.46);
 // A narrow stucco string course separates the two floors along both wings.
 for(const [n,s] of [[-995,-950],[-930,-885]])panel([585.91,n],[585.91,s],3.12,.11,.12,fascia);
 panel([579.88,-950],[579.88,-930],3.12,.11,.12,fascia);

 for(const r of site.roofs){
  const [w,n,e,s]=r.bounds;
  const faces=r.axis==='x'?[
   [[w,r.eave,n],[w,r.eave,s],[r.ridge,r.top,s],[r.ridge,r.top,n]],
   [[r.ridge,r.top,n],[r.ridge,r.top,s],[e,r.eave,s],[e,r.eave,n]]
  ]:[
   [[w,r.eave,n],[w,r.top,r.ridge],[e,r.top,r.ridge],[e,r.eave,n]],
   [[w,r.top,r.ridge],[w,r.eave,s],[e,r.eave,s],[e,r.top,r.ridge]]
  ];
  for(const vertices of faces){
   face(vertices,roof);face(vertices.map(([x,y,z])=>[x,y-r.thickness,z]).reverse(),fascia);
   if(snowCaps)face(vertices.map(([x,y,z])=>[x,y+.015,z]),snowCaps);
  }
  // Exposed fascia around eaves and triangular roof edges. Thin shallow
  // strips reinforce the shingle roof without a high-resolution texture.
  const ends=r.axis==='x'?[n,s]:[w,e];
  for(const edge of ends){
   const a=r.axis==='x'?[w,edge]:[edge,n],b=r.axis==='x'?[r.ridge,edge]:[edge,r.ridge],c=r.axis==='x'?[e,edge]:[edge,s];
   beam(a,r.eave-.045,b,r.top-.045,.15,fascia,true);beam(b,r.top-.045,c,r.eave-.045,.15,fascia,true);
  }
  if(r.axis==='x')for(const x of [w,e])panel([x,n],[x,s],r.eave-.06,.17,.12,fascia);
  else for(const z of [n,s])panel([w,z],[e,z],r.eave-.06,.17,.12,fascia);
 }
 // Filled main end gables and the visible triangular entrance gable.
 const main=site.roofs[0],bay=site.roofs[1];
 for(const z of [-995,-885]){
  const a=apartmentRoofPlaneHeight(main,586,z)-main.thickness,b=apartmentRoofPlaneHeight(main,633,z)-main.thickness;
  face([[586,6.4,z],[609.5,6.4,z],[609.5,7.95-.14,z],[586,a,z]],stucco,z===-995);
  face([[609.5,6.4,z],[633,6.4,z],[633,b,z],[609.5,7.95-.14,z]],stucco,z===-995);
 }
 const bayEnd=apartmentRoofPlaneHeight(bay,580,-950)-bay.thickness;
 face([[580,6.4,-950],[580,bayEnd,-950],[580,8.2-.14,-940],[580,6.4,-940]],stucco,true);
 face([[580,6.4,-940],[580,8.2-.14,-940],[580,bayEnd,-930],[580,6.4,-930]],stucco,true);
 const edgeFill=apartmentRoofPlaneHeight(main,586,-980)-main.thickness-6.4;
 for(const [n,s] of [[-995,-950],[-930,-885]])panel([586,n],[586,s],6.4+edgeFill/2,edgeFill,.06,stucco);
 panel([633,-995],[633,-885],6.4+edgeFill/2,edgeFill,.06,stucco);
 for(const z of [-950,-930])panel([580,z],[586,z],6.4+(bayEnd-6.4)/2,bayEnd-6.4,.06,stucco);
 // Shallow exposed brackets identify the photographed central roof trim.
 for(const z of [-948.8,-944.4,-940,-935.6,-931.2]){
  const h=apartmentRoofPlaneHeight(bay,580,z)-.18;
  beam([580,z],h-.65,[577.7,z],h-.1,.12,fascia,true);
  box([579.8,z],h-.42,.17,.6,.15,fascia);
 }
 for(const z of [-945.1,-934.9]){
  beam([582.7,z],.75,[588.8,z],.75,.028,rail);
  for(const x of [582.7,588.8])beam([x,z],.035,[x,z],.75,.025,rail);
 }

 for(const b of site.hedges){
  const z=(b[1]+b[3])/2,rx=(b[3]-b[1])*M/2;
  slab(b,.1,.94,hedge);
  shrub([b[0],z],.5,[.78,.52,rx],hedge);shrub([b[2],z],.5,[.72,.51,rx],hedge);
  // Rounded low stone ends flank, but never narrow, the concrete approach.
  for(let i=0;i<9;i++){
   const angle=Math.PI/2+i*Math.PI/8,p=[b[0]+Math.cos(angle)*.90/M,z+Math.sin(angle)*(rx+.17)/M];
   box(p,.16,.39,.28,.25,stone,-angle);
  }
 }
 for(const z of [-992,-986,-979,-972,-965,-958,-922,-915,-908,-901,-894,-887]){
  const x=582.8-(Math.round(Math.abs(z))%3)*.6;
  shrub([x,z],.95,[1.25,1.18,1.35],shrubs);
  shrub([x-3,z+1.8],.62,[1.0,.78,1.15],hedge);
 }
 // Upright banana/bird-of-paradise leaves are small folded meshes, shared
 // through the scene's existing material batching. No leaf collision volumes.
 for(const [i,clump] of site.broadleafClumps.entries())for(let j=0;j<7;j++){
  const a=clump.yaw+j*2.399963,dx=Math.cos(a),dz=Math.sin(a),tx=-dz,tz=dx;
  const h=clump.height*(.66+(j%3)*.17),reach=.65+(j%4)*.19,width=.30+(j%3)*.07;
  const p=clump.p,base=[p[0],.24,p[1]],stem=[p[0]+dx*reach*.38/M,h*.64,p[1]+dz*reach*.38/M];
  const tip=[p[0]+dx*reach/M,h,p[1]+dz*reach/M];
  const left=[stem[0]+tx*width/M,h*.81,stem[2]+tz*width/M],right=[stem[0]-tx*width/M,h*.81,stem[2]-tz*width/M];
  beam([base[0],base[2]],base[1],[stem[0],stem[2]],stem[1],.018,leaves);
  face([stem,left,tip],(i+j)%3?leaves:leafLight);face([stem,tip,right],(i+j)%3?leafLight:leaves);
 }
 sphere.dispose();
 return {wallParts:site.walls.length,roofParts:site.roofs.length,palms:site.palms.length,materials:15,roofTop:site.roofTop};
}
