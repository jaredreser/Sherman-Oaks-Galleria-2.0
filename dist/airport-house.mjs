import * as T from './vendor/three.module.min.js';
import {airportHouse as site,airportHousePoint as point,airportHouseRoofPlaneHeight as roofHeight,airportHouseRoofFaces} from './airport-house-plan.mjs';

// An ordinary completed bungalow, with the separate long rear building from
// the aerial reference. Everything joins the existing static material batches.
export function buildAirportHouse({material,box,panel,beam,shape,add,at,quad,snowCaps}){
 const M=.31,identity=new T.Quaternion();
 const stucco=material('Airport house sage gray stucco',0x8eaaa0,{roughness:1});
 const trim=material('Airport house ivory trim',0xf2efe1,{roughness:.86});
 const roof=material('Airport house gray shingles',0x626a70,{roughness:1,side:T.DoubleSide});
 const seams=material('Airport house shingle seams',0x505b62,{roughness:1});
 const glazing=material('Airport house shaded glass',0x72929a,{roughness:.43,metalness:.12});
 const reflections=material('Airport house quiet window reflections',0xa9bdbb,{roughness:.55});
 const door=material('Airport house pale green doors',0xc5cfc1,{roughness:.95});
 const dark=material('Airport house window recesses',0x3e5351,{roughness:.9});
 const concrete=material('Airport house concrete paths',0xc7c7ba,{roughness:1});
 const foundation=material('Airport house foundation',0xa1a69a,{roughness:1});
 const brick=material('Airport house brick chimney',0x9d735f,{roughness:1});
 const mortar=material('Airport house chimney mortar',0xc5ac92,{roughness:1});
 const wood=material('Airport house red brown fences',0x8c5c50,{roughness:1});
 const bark=material('Airport house cypress trunks',0x736653,{roughness:1});
 const leaves=material('Airport house deep green planting',0x3b6035,{roughness:1});
 const lighterLeaves=material('Airport house lighter planting',0x557847,{roughness:1});
 const lawn=material('Airport house lawns',0x66844f,{roughness:1});
 const lamp=material('Airport house porch lantern',0xd9c9a0,{roughness:.7});
 const face=(vs,m)=>quad(vs.map(([x,y,z])=>at([x,z],y)),m);
 const localFace=(vs,m)=>face(vs.map(([u,y,v])=>{const p=point(u,v);return [p[0],y,p[1]]}),m);
 const localBox=(u,v,y,w,h,d,m)=>box(point(u,v),y,w,h,d,m);
 const localBeam=(u,ay,v,a,by,b,r,m,rect=false)=>beam(point(u,v),ay,point(a,b),by,r,m,rect);
 const slab=(b,lo,hi,m)=>box([(b[0]+b[2])/2,(b[1]+b[3])/2],(lo+hi)/2,(b[2]-b[0])*M,hi-lo,(b[3]-b[1])*M,m);
 const rectangle=([w,n,e,s])=>[[w,n],[e,n],[e,s],[w,s]];
 const crown=new T.IcosahedronGeometry(1,1),lowCrown=new T.IcosahedronGeometry(1,0);
 const shrub=(p,y,s,m=leaves,low=false)=>add(low?lowCrown:crown,m,at(p,y),identity,new T.Vector3(...s));

 for(const b of site.lawns)shape(rectangle(b),[],.003,lawn);
 for(const s of site.surfaces)shape(s.outline,[],s.height,concrete);
 // A few fine slab joints make the long concrete drive readable from above.
 const drive=site.driveway.bounds;
 for(let x=drive[0]+6.8;x<drive[2]-1;x+=7.8)panel([x,drive[1]],[x,drive[3]],.016,.007,.015,foundation);
 for(const x of [-9,-5])localBeam(x,.016,-.38,x,.016,1.12,.013,foundation,true);

 function edgePoints(a,b,r){
  const pts=[a],axis=r.axis==='z'?0:1,mid=r.axis==='z'?(r.bounds[0]+r.bounds[2])/2:(r.bounds[1]+r.bounds[3])/2;
  if(a[axis]!==b[axis]&&mid>Math.min(a[axis],b[axis])&&mid<Math.max(a[axis],b[axis])){
   const t=(mid-a[axis])/(b[axis]-a[axis]);pts.push(a.map((v,i)=>v+(b[i]-v)*t));
  }
  pts.push(b);return pts;
 }
 // Complete walls extend into every gable, including the small front wing.
 for(const w of site.walls){
  const [a,n,e,s]=w.bounds,r=w.roof;
  for(const [p,q] of [[[a,n],[a,s]],[[a,s],[e,s]],[[e,s],[e,n]],[[e,n],[a,n]]]){
   const vertices=edgePoints(p,q,r);
   for(let i=1;i<vertices.length;i++){const u=vertices[i-1],v=vertices[i];face([[u[0],w.base,u[1]],[v[0],w.base,v[1]],[v[0],roofHeight(r,...v)-r.thickness,v[1]],[u[0],roofHeight(r,...u)-r.thickness,u[1]]],stucco);}
  }
 }
 const finishes={concrete,foundation,brick,cap:seams,wood};
 for(const f of site.fixtures)slab(f.bounds,f.base,f.top,finishes[f.finish]??stucco);
 for(const r of site.roofs){
  for(const f of airportHouseRoofFaces(r)){
   face(f,roof);face([...f].reverse().map(([x,y,z])=>[x,y-r.thickness,z]),trim);
   if(snowCaps)face(f.map(([x,y,z])=>[x,y+.014,z]),snowCaps);
  }
  const [w,n,e,s]=r.bounds;
  for(const [a,b] of [[[w,n],[e,n]],[[e,n],[e,s]],[[e,s],[w,s]],[[w,s],[w,n]]]){
   const ps=edgePoints(a,b,r);
   for(let i=1;i<ps.length;i++)beam(ps[i-1],roofHeight(r,...ps[i-1])-.052,ps[i],roofHeight(r,...ps[i])-.052,.10,trim,true);
  }
  // Shingle courses follow the real roof planes. The narrow raised lines
  // use shared geometry and do not need image textures or runtime updates.
  if(r.axis==='z')for(let x=w+.32/M;x<e-.20/M;x+=.34/M)beam([x,n+.07/M],roofHeight(r,x,n)+.006,[x,s-.07/M],roofHeight(r,x,s)+.006,.014,seams,true);
  else for(let z=n+.32/M;z<s-.20/M;z+=.34/M)beam([w+.07/M,z],roofHeight(r,w,z)+.006,[e-.07/M,z],roofHeight(r,e,z)+.006,.014,seams,true);
 }

 // White window frames are modeled as slim pieces over recessed blue glass.
 function westWindow(u,v,y,w,h,columns=2,rows=2,diamonds=false){
  localBox(u,v,y,.060,h+.15,w+.15,dark);
  localBox(u-.042,v,y,.035,h,w,glazing);
  for(const z of [v-w/2-.045,v+w/2+.045])localBox(u-.085,z,y,.065,h+.18,.085,trim);
  for(const yy of [y-h/2-.045,y+h/2+.045])localBox(u-.085,v,yy,.065,.085,w+.18,trim);
  localBox(u-.12,v,y-h/2-.105,.18,.09,w+.28,trim);
  for(let c=1;c<columns;c++)localBox(u-.086,v-w/2+c*w/columns,y,.045,h,.052,trim);
  for(let r=1;r<rows;r++)localBox(u-.086,v,y-h/2+r*h/rows,.045,.048,w,trim);
  // A pale reflected band sits behind the muntins, without transparency.
  localFace([[u-.065,y+h*.30,v-w/2+.04],[u-.065,y+h*.42,v+w/2-.04],[u-.065,y+h*.30,v+w/2-.04],[u-.065,y+h*.18,v-w/2+.04]],reflections);
  if(diamonds){
   const halfW=w*.42,halfH=h*.40;
   for(const sign of [-1,1]){
    localBeam(u-.10,y,v-sign*halfW,u-.10,y+halfH,v,.024,trim,true);
    localBeam(u-.10,y+halfH,v,u-.10,y,v+sign*halfW,.024,trim,true);
    localBeam(u-.10,y,v+sign*halfW,u-.10,y-halfH,v,.024,trim,true);
    localBeam(u-.10,y-halfH,v,u-.10,y,v-sign*halfW,.024,trim,true);
   }
  }
 }
 westWindow(-.035,-3.80,1.54,4.1,1.58,4,3);
 westWindow(-1.185,3.40,1.64,1.02,1.25,1,2,true);
 westWindow(-1.185,5.05,1.64,1.02,1.25,1,2,true);
 // The central entry is finished and closed, with quiet inset panels.
 localBox(.82,.35,1.23,.09,2.20,1.10,trim);localBox(.765,.35,1.23,.045,2.08,.98,door);
 for(const z of [.11,.59])for(const y of [.65,1.35]){
  localBox(.732,z,y,.018,.48,.32,foundation);localBox(.718,z,y,.016,.42,.26,door);
 }
 localBox(.718,.35,1.97,.015,.24,.64,glazing);
 localBox(.70,-.02,1.12,.032,.09,.035,seams);
 localBox(.72,-.56,1.98,.13,.24,.14,lamp);localBox(.72,-.56,2.13,.17,.05,.18,seams);
 // Finished base and sill trim replace all of the exposed construction studs.
 for(const [u,n,s] of [[-.065,-6.35,-1.25],[-1.21,2.30,6.35]]){
  panel(point(u,n),point(u,s),.29,.10,.06,trim);
  panel(point(u,n),point(u,s),.70,.06,.035,trim);
 }
 // Slightly scalloped bargeboards give the photographed little gable its
 // distinctive edge while keeping the silhouette modest and lightweight.
 const g=site.roofs[1],u=-1.66,v0=4.35;
 for(const side of [-1,1])for(let i=0;i<12;i++){
  const v=v0+side*(i+.5)*2.45/12,p=point(u,v),y=roofHeight(g,...p)-.10;
  localFace([[u-.025,y+.025,v-.10],[u-.025,y-.055,v],[u-.025,y+.025,v+.10]],trim);
 }
 // The central attic vent and small dark brackets are visible on the gable.
 for(let i=-1;i<=1;i++)localBox(-1.215,4.35+i*.12,3.20-Math.abs(i)*.05,.035,.13,.055,dark);
 for(const v of [2.55,6.10])localBeam(-1.24,2.44,v,-1.45,2.66,v,.055,trim,true);

 // A few side and rear windows make both houses complete from every angle.
 function eastWindow(u,v,y,w,h){
  localBox(u,v,y,.065,h+.16,w+.16,trim);localBox(u+.045,v,y,.025,h,w,glazing);
  localBox(u+.063,v,y,.035,h,.045,trim);localBox(u+.063,v,y,.035,.05,w,trim);
 }
 function southWindow(u,v,y,w,h){
  localBox(u,v,y,w+.16,h+.16,.065,trim);localBox(u,v+.045,y,w,h,.026,glazing);
  localBox(u,v+.064,y,.045,h,.035,trim);localBox(u,v+.064,y,w,.05,.035,trim);
 }
 for(const v of [-4.5,-.2,3.8])eastWindow(8.43,v,1.60,1.32,1.26);
 for(const u of [3.4,6.5])southWindow(u,6.43,1.60,1.3,1.2);
 // A pale wide entry on the back house recalls the light door in the
 // reference. Domestic side glazing keeps the rear building house-like.
 localBox(14.965,7.65,1.19,.075,2.13,2.56,trim);localBox(14.91,7.65,1.18,.04,2.00,2.40,door);
 for(const z of [6.85,7.65,8.45])localBox(14.88,z,1.18,.022,1.98,.026,trim);
 for(const y of [.48,.98,1.48,1.98])localBox(14.88,7.65,y,.022,.027,2.36,trim);
 westWindow(14.96,5.72,1.65,.55,.78,1,2);
 for(const u of [18.0,22.8])southWindow(u,9.93,1.55,1.5,1.10);
 eastWindow(25.33,7.4,1.60,1.6,1.2);
 // North windows on the rear house face the enclosed lawn.
 for(const u of [18,22.4]){
  localBox(u,5.07,1.6,1.65,1.28,.065,trim);localBox(u,5.025,1.6,1.5,1.13,.025,glazing);
  localBox(u,5.005,1.6,.05,1.13,.035,trim);localBox(u,5.005,1.6,1.5,.05,.035,trim);
 }
 // Sparse brick joints distinguish the chimney without a repeating texture.
 for(let y=3.25;y<4.99;y+=.18){
  localBox(1.49,-5.475,y,.018,.018,.85,mortar);localBox(1.925,-5.915,y,.85,.018,.018,mortar);
  localBox(2.36,-5.475,y,.018,.018,.85,mortar);localBox(1.925,-5.035,y,.85,.018,.018,mortar);
 }
 for(let j=0;j<9;j++){const y=3.34+j*.18;for(const v of [-5.67+(j%2)*.18,-5.31+(j%2)*.18])if(v<-5.08)localBox(1.482,v,y,.018,.15,.016,mortar);}

 // Fences remain thin but solid. Their visible posts use the same envelope
 // as the plan, so there is no invisible closed gate across the driveway.
 for(const f of site.fixtures.filter(f=>f.finish==='wood')){
  const b=f.bounds,horizontal=b[2]-b[0]>b[3]-b[1],length=(horizontal?b[2]-b[0]:b[3]-b[1])*M;
  for(let t=.11;t<length;t+=.20){const p=horizontal?[b[0]+t/M,(b[1]+b[3])/2]:[(b[0]+b[2])/2,b[1]+t/M];box(p,f.top*.5,horizontal?.013:.105,f.top-.05,horizontal?.105:.013,foundation);}
  const a=horizontal?[b[0],(b[1]+b[3])/2]:[(b[0]+b[2])/2,b[1]],b2=horizontal?[b[2],a[1]]:[a[0],b[3]];
  panel(a,b2,f.top-.06,.10,.13,wood);
 }
 for(const h of site.hedges){
  const b=h.bounds,longZ=b[3]-b[1]>b[2]-b[0],length=(longZ?b[3]-b[1]:b[2]-b[0])*M;
  slab(b,.015,h.height*.73,leaves);
  for(let d=.25;d<length;d+=.55){const p=longZ?[(b[0]+b[2])/2,b[1]+d/M]:[b[0]+d/M,(b[1]+b[3])/2];shrub(p,h.height*.66,[.38,h.height*.40,.38],lighterLeaves);}
 }
 for(const t of site.trees){
  beam(t.p,0,t.p,t.stemHeight,t.radius,bark);
  shrub(t.p,t.height*.43,[t.crown,t.height*.40,t.crown],leaves);
  shrub([t.p[0]-.10/M,t.p[1]],t.height*.70,[t.crown*.69,t.height*.30,t.crown*.68],lighterLeaves);
  shrub(t.p,t.height*.89,[t.crown*.35,t.height*.16,t.crown*.36],leaves,true);
 }
 for(const [u,v] of [[-1.1,-5.5],[-1.05,-4.4],[-1.1,-3.2],[-1.1,-2.2],[-2.05,3.2],[-2.05,5.3],[9.1,-5.6],[26.4,4.2]])shrub(point(u,v),.36,[.48,.36,.45],lighterLeaves);
 crown.dispose();lowCrown.dispose();
 return {buildings:site.buildings.length,wallParts:site.walls.length,roofParts:site.roofs.length,trees:site.trees.length,materials:18,newTextures:0,roofTop:site.roofTop};
}
