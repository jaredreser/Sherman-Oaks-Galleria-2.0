import * as T from './vendor/three.module.min.js';
import {genestaPark as site,genestaParkPoint as point,genestaCourtPoint as courtPoint} from './genesta-park-plan.mjs';

// Static, batched neighborhood scenery. The same metre plan supplies furniture,
// hoops, tree stems and the walking/driving/flight footprints.
export function buildGenestaPark({material,box,panel,beam,cylinder,shape,add,at,canvasMap,snowCaps}){
 const yaw=-Math.atan(.06),up=new T.Vector3(0,1,0),yq=new T.Quaternion().setFromAxisAngle(up,site.court.yaw);
 const mat=(name,color,extra={})=>material('Genesta Park '+name,color,extra);
 const lawn=mat('oak lawn grass',0x809766,{roughness:1}),path=mat('walking path paving',0xd1c8af,{roughness:.96});
 const apron=mat('court concrete paving',0xb7b5a1,{roughness:.94}),court=mat('basketball court paving',0x64877a,{roughness:.9});
 const keyPaint=mat('painted court key paving',0x718d87,{roughness:.9}),line=mat('court line paint',0xe6e2c8,{roughness:.85});
 const steel=mat('park fixture steel',0x667470,{metalness:.18,roughness:.68}),dark=mat('signboard green',0x264d40,{roughness:.86});
 const white=mat('backboards and netting',0xf0eee2,{roughness:.76}),orange=mat('basketball rims',0xc86b38,{roughness:.66});
 const wood=mat('picnic table planks',0x8c7353,{roughness:.95}),legs=mat('picnic table concrete legs',0xa3a397,{roughness:.98});
 const bark=mat('mature oak bark',0x665f4b,{roughness:1});
 const leaves=[0x456c43,0x587947,0x6b8950].map((c,i)=>mat('mature oak leaves '+i,c,{flatShading:true,roughness:1}));
 const lamp=mat('court lamp glass',0xe1e9d9,{emissive:0xa9bb96,emissiveIntensity:.2,roughness:.62});
 const rect=b=>[[b[0],b[1]],[b[2],b[1]],[b[2],b[3]],[b[0],b[3]]];
 const flat=(b,y,m)=>shape(rect(b).map(p=>point(...p)),[],y,m);
 const courtFlat=(b,y,m)=>shape(rect(b).map(p=>courtPoint(...p)),[],y,m);
 const block=(u,v,y,w,h,d,m)=>box(point(u,v),y,w,h,d,m,yaw);
 const courtBlock=(u,v,y,w,h,d,m)=>box(courtPoint(u,v),y,w,h,d,m,site.court.yaw);
 const stroke=(a,b,y,width,m)=>panel(courtPoint(...a),courtPoint(...b),y,.009,width,m);
 const outline=(b,y,width,m)=>{const ps=rect(b);for(let i=0;i<4;i++)stroke(ps[i],ps[(i+1)%4],y,width,m)};
 const arc=(u,v,r,start,end,y,width,m,segments=40)=>{
  for(let i=0;i<segments;i++){const a=start+(end-start)*i/segments,b=start+(end-start)*(i+1)/segments;
   stroke([u+Math.cos(a)*r,v+Math.sin(a)*r],[u+Math.cos(b)*r,v+Math.sin(b)*r],y,width,m);
  }
 };
 shape(site.lotOutline,[],.008,lawn);
 courtFlat(site.court.local.apron,.019,apron);courtFlat(site.court.local.bounds,site.court.height,court);
 for(const p of site.paths)flat(p.bounds,.027,path);
 // The west cross-path meets the apron without painting a route over play.
 for(const t of site.tables)flat([t.u-1.65,t.v-1.35,t.u+1.65,t.v+1.35],.023,path);
 for(const b of site.benches)flat([b.u-1.3,b.v-.72,b.u+1.3,b.v+.72],.023,path);
 // Court stripes are raised by only a centimetre to avoid depth flicker.
 const c=site.court.local,[w,n,e,s]=c.bounds,v=c.center[1],paintY=.044;
 courtFlat([w,n+5.05,w+5.8,s-5.05],.036,keyPaint);courtFlat([e-5.8,n+5.05,e,s-5.05],.036,keyPaint);
 outline(c.bounds,paintY,.065,line);stroke([c.center[0],n],[c.center[0],s],paintY,.065,line);
 arc(...c.center,1.8,0,Math.PI*2,paintY,.065,line);
 for(const side of [-1,1]){
  const base=side<0?w:e,free=base-side*5.8;
  outline([Math.min(base,free),v-2.45,Math.max(base,free),v+2.45],paintY,.065,line);
  arc(free,v,1.8,side<0?-Math.PI/2:Math.PI/2,side<0?Math.PI/2:Math.PI*1.5,paintY,.065,line,24);
  arc(base-side*1.575,v,6.15,side<0?-Math.PI/2:Math.PI/2,side<0?Math.PI/2:Math.PI*1.5,paintY,.065,line,48);
 }
 for(const h of c.hoops){
  cylinder(courtPoint(...h.post),h.postHeight/2,.09,h.postHeight,steel);
  beam(courtPoint(...h.post),3.70,courtPoint(...h.board),3.70,.075,steel);
  // Board faces run across the short court dimension. A white raised target
  // square sits on both sides so each hoop reads from either park approach.
  courtBlock(...h.board,(h.boardBottom+h.boardTop)/2,.10,h.boardTop-h.boardBottom,h.boardWidth,white);
  for(const side of [-1,1]){
   const u=h.board[0]+side*.057,v=h.board[1];
   for(const z of [v-.30,v+.30])courtBlock(u,z,3.285,.009,.45,.035,orange);
   for(const y of [3.06,3.51])courtBlock(u,v,y,.009,.035,.635,orange);
  }
  const rim=new T.TorusGeometry(.225,.018,5,24);rim.rotateX(Math.PI/2);
  add(rim,orange,at(courtPoint(...h.rim),h.rimHeight),yq);rim.dispose();
  const [ru,rv]=h.rim;
  for(let i=0;i<12;i++){
   const a=i/12*Math.PI*2,b=a+.17;
   beam(courtPoint(ru+Math.cos(a)*.225,rv+Math.sin(a)*.225),3.035,
    courtPoint(ru+Math.cos(b)*.125,rv+Math.sin(b)*.125),2.62,.008,white);
  }
  for(const [r,y] of [[.18,2.84],[.125,2.62]]){
   const netRing=new T.TorusGeometry(r,.006,3,12);netRing.rotateX(Math.PI/2);
   add(netRing,white,at(courtPoint(...h.rim),y),yq);netRing.dispose();
  }
 }
 for(const [u,v] of c.lights){
  cylinder(courtPoint(u,v),3.725,.10,7.45,steel);
  courtBlock(u,v,7.47,.52,.22,.56,steel);courtBlock(u,v,7.345,.44,.025,.46,lamp);
 }
 for(const t of site.tables){
  for(const dv of [-.28,-.09,.10,.29])block(t.u,t.v+dv,.745,2.38,.09,.17,wood);
  for(const side of [-1,1]){
   block(t.u,t.v+side*.75,.445,2.42,.09,.31,wood);
   for(const du of [-.80,.80]){
    block(t.u+du,t.v+side*.50,.22,.20,.44,.24,legs);
    beam(point(t.u+du,t.v+side*.83),.14,point(t.u+du,t.v+side*.25),.70,.075,steel);
   }
  }
 }
 for(const b of site.benches){
  for(const v of [-.18,0,.18])block(b.u,b.v+v,.445,2,.085,.15,wood);
  for(const y of [.73,.90])block(b.u,b.v+.25,y,2,.15,.065,wood);
  for(const u of [-.78,.78]){
   block(b.u+u,b.v,.22,.12,.44,.52,legs);
   block(b.u+u,b.v+.25,.65,.065,.65,.065,steel);
  }
 }
 const canopy=new T.IcosahedronGeometry(1,1);
 for(const [i,t] of site.trees.entries()){
  cylinder(t.p,t.height*.29,t.radius,t.height*.58,bark);
  for(let b=0;b<4;b++){
   const a=t.phase+b*Math.PI*.5,u=t.u+Math.cos(a)*t.crown*.50,v=t.v+Math.sin(a)*t.crown*.50;
   beam(t.p,t.height*.39,point(u,v),t.height*.70,t.radius*.42,bark);
  }
  for(const [j,[du,dv,h,r,vScale]] of site.oakLobes.entries()){
   add(canopy,leaves[(i+j)%leaves.length],at(point(t.u+du*t.crown,t.v+dv*t.crown),t.height*h),
    new T.Quaternion().setFromAxisAngle(up,t.phase+j*.8),new T.Vector3(t.crown*r,t.height*vScale*.5,t.crown*r*.92));
  }
 }
 canopy.dispose();
 const sign=site.sign,map=canvasMap(1024,256,(g,w,h)=>{
  g.fillStyle='#264d40';g.fillRect(0,0,w,h);g.strokeStyle='#a8b59a';g.lineWidth=5;g.strokeRect(16,16,w-32,h-32);
  g.fillStyle='#f0ebd9';g.textAlign='center';g.textBaseline='middle';g.font='bold 86px Arial, sans-serif';g.fillText('GENESTA PARK',w/2,105);
  g.font='34px Arial, sans-serif';g.fillText('ENCINO',w/2,188);
 });
 const signInk=mat('park name artwork',0xffffff,{map,roughness:.85});
 block(sign.u,sign.v,(sign.bottom+sign.top)/2,sign.width,sign.height,.085,dark);
 for(const du of [-1.95,1.95])cylinder(point(sign.u+du,sign.v),1.01,.055,2.02,steel);
 for(const front of [-1,1]){
  const g=new T.PlaneGeometry(sign.width-.035,sign.height-.035);
  const q=new T.Quaternion().setFromAxisAngle(up,yaw+(front>0?0:Math.PI));
  add(g,signInk,at(point(sign.u,sign.v-front*.048),(sign.bottom+sign.top)/2),q);g.dispose();
 }
 // The common snow material already owns seasonal visibility in architecture.
 if(snowCaps)shape(site.lotOutline,[],.055,snowCaps);
 return {trees:site.trees.length,tables:site.tables.length,benches:site.benches.length,hoops:site.court.hoops.length};
}
