import * as T from './vendor/three.module.min.js';
import {airportLocalLayout as site,airportPlanePoint,airportPoint} from './van-nuys-airport-plan.mjs';

// Lightweight, shared scenery: the two fixed-wing aircraft are parked display
// models; Airwolf is supplied separately by the interactive vehicle fleet.
export function buildVanNuysAirport(api){
 const {material,quad,add,canvasMap,snowCaps}=api,point=p=>airportPoint(...p);
 // Apply one rigid horizontal translation at the helper boundary. The authored
 // geometry below retains every dimension, material, marking and sign face.
 const box=(p,...args)=>api.box(point(p),...args),cylinder=(p,...args)=>api.cylinder(point(p),...args);
 const panel=(a,b,...args)=>api.panel(point(a),point(b),...args);
 const beam=(a,ay,b,by,...args)=>api.beam(point(a),ay,point(b),by,...args);
 const shape=(poly,holes,...args)=>api.shape(poly.map(point),holes.map(poly=>poly.map(point)),...args);
 const at=(p,y)=>api.at(point(p),y);
 const M=.31,up=new T.Vector3(0,1,0),q=new T.Quaternion();
 const mat=(name,color,extra={})=>material('Van Nuys Airport '+name,color,extra);
 const asphalt=mat('runway asphalt',0x4c5359,{roughness:.98}),apron=mat('apron concrete paving',0x969a98,{roughness:.94});
 const shoulder=mat('airfield gravel paving',0x9b9f8b,{roughness:1}),paint=mat('runway traffic paint',0xe8e6dd,{roughness:.89,polygonOffset:true,polygonOffsetFactor:-1,polygonOffsetUnits:-1});
 const yellow=mat('taxiway traffic paint',0xe8bc4d,{roughness:.88,polygonOffset:true,polygonOffsetFactor:-1,polygonOffsetUnits:-1}),wall=mat('hangar aluminum',0xc9ceca,{roughness:.72,metalness:.14});
 const blue=mat('blue trim',0x386171,{roughness:.65}),pale=mat('terminal plaster',0xd5d2bd,{roughness:.92});
 const glass=mat('control tower glazing',0x476e7c,{roughness:.28,metalness:.18}),dark=mat('window frames',0x35424b,{roughness:.64});
 const roof=mat('corrugated roof',0x9ca6a7,{roughness:.76,metalness:.15,side:T.DoubleSide}),line=mat('metal panel seams',0x9ba5a1);
 const rubber=mat('aircraft tires',0x24272b),white=mat('aircraft ivory',0xe5e8e0,{roughness:.50,metalness:.08});
 const planeBlue=mat('aircraft cobalt livery',0x3c6c9e,{roughness:.5}),planeRed=mat('aircraft burgundy livery',0x9e534d,{roughness:.5});
 const metal=mat('aircraft metal',0xb3b9bb,{roughness:.5,metalness:.35}),orange=mat('windsock orange',0xec7c43,{side:T.DoubleSide});
 const light=mat('runway edge lights',0xb8def0,{emissive:0x83bedb,emissiveIntensity:.62});
 const floor=(bounds,y,m)=>shape([[bounds[0],bounds[1]],[bounds[2],bounds[1]],[bounds[2],bounds[3]],[bounds[0],bounds[3]]],[],y,m);
 const rect=(bounds,y,height,m)=>box([(bounds[0]+bounds[2])/2,(bounds[1]+bounds[3])/2],y,(bounds[2]-bounds[0])*M,height,(bounds[3]-bounds[1])*M,m);
 const circle=(p,r,count=48)=>Array.from({length:count},(_,i)=>[p[0]+Math.cos(i/count*Math.PI*2)*r/M,p[1]+Math.sin(i/count*Math.PI*2)*r/M]);
 const stripe=(a,b,width=.11,m=paint,y=.065)=>panel(a,b,y,.012,width,m);
 function signMaterial(title,small=''){
  const tex=canvasMap(1024,192,(g,W,H)=>{
   g.fillStyle='#24434e';g.fillRect(0,0,W,H);g.fillStyle='#f0e8d2';g.textAlign='center';g.textBaseline='middle';
   g.font='bold 85px Arial, sans-serif';g.fillText(title,W/2,small?H*.40:H*.52,W*.94);
   if(small){g.font='27px Arial, sans-serif';g.fillText(small,W/2,H*.81,W*.92)}
   g.strokeStyle='#c4d7da';g.lineWidth=4;g.strokeRect(6,6,W-12,H-12);
  });return mat(title+' lettering',0xffffff,{map:tex,roughness:.7});
 }
 const airportSign=signMaterial('VAN NUYS AIRPORT','GENERAL AVIATION'),hangarSigns=[signMaterial('HANGAR 1'),signMaterial('HANGAR 2')];
 function art(a,b,y,h,m){const A=at(a,y),B=at(b,y),delta=B.clone().sub(A),geo=new T.PlaneGeometry(delta.length(),h);add(geo,m,A.add(B).multiplyScalar(.5),q.setFromAxisAngle(up,-Math.atan2(delta.z,delta.x)));geo.dispose()}
 // The translated west entrance meets the northbound Hayvenhurst connection.
 // Its internal taxi route continues around the occupied helicopter pad.
 shape(site.accessOutline,[],.04,asphalt);shape(site.taxiAccessOutline,[],.04,asphalt);
 for(const z of [-1041,-1019])stripe([548,z],[745,z],.10);
 const [rw,rn,re,rs]=site.runway.bounds;
 // Adjacent paving pieces meet at their edges, instead of stacking almost
 // coplanar surfaces. This stays clean at both ground and flight distances.
 for(const [n,s] of [[-1445,-1424],[-1392,-1084],[-1052,-995]])floor([rw-6,n,rw,s],.04,shoulder);
 for(const b of [[re,-1445,re+6,-995],[rw,-1445,re,rn],[rw,rs,re,-995]])floor(b,.04,shoulder);
 floor([817,-1440,976,-1083],.04,apron);
 const [padX,padZ]=site.airwolfPad,r=site.helipadRadius/M,angle=Math.acos((817-padX)/r);
 const notch=Array.from({length:33},(_,i)=>{const a=angle*(1-2*i/32);return [padX+Math.cos(a)*r,padZ+Math.sin(a)*r]});
 shape([[817,-1057],[976,-1057],[976,-969],[817,-969],...notch],[],.04,apron);
 for(const [n,s] of [[-1440,-1424],[-1392,-1084],[-1052,-969]])floor([1018,n,1028,s],.04,apron);
 floor([976,-1000,1018,-969],.04,apron);
 floor(site.taxiway,.04,asphalt);floor(site.runway.bounds,.04,asphalt);
 for(const z of [-1408,-1068])floor([1018,z-16,rw,z+16],.04,asphalt);
 shape(circle(site.airwolfPad,site.helipadRadius),[],.04,asphalt);
 shape(circle(site.airwolfPad,10.3),[circle(site.airwolfPad,10.1)],.065,yellow);
 const [hx,hz]=site.airwolfPad;
 for(const x of [hx-1.45/M,hx+1.45/M])box([x,hz],.065,.48,.016,5.3,paint);
 box([hx,hz],.065,3.35,.016,.48,paint);
 for(const z of [-1433,-1007])stripe([site.runway.bounds[0]+3,z],[site.runway.bounds[2]-3,z],.28);
 for(let z=-1395;z<-1030;z+=32)stripe([1100,z],[1100,z+16],.42);
 for(const x of [site.runway.bounds[0]+2,site.runway.bounds[2]-2])stripe([x,-1433],[x,-1007],.18);
 for(const z of [-1420,-1020])for(const x of [-8,-6,-4,-2,2,4,6,8]){
  const xx=1100+x/M;stripe([xx,z-10],[xx,z+10],.65);
 }
 // White runway numbers use planar geometry rather than extra textures.
 const digits={1:['ur','lr'],3:['top','middle','bottom','ur','lr'],4:['ul','middle','ur','lr'],6:['top','middle','bottom','ul','ll','lr']};
 function number(text,z,reverse){
  const center=1100,bar=.46,w=1.75,h=3.2;
  [...text].forEach((n,i)=>{
   const cx=(i-.5)*3.2;
   const segment={top:[0,-h/2,w,bar],middle:[0,0,w,bar],bottom:[0,h/2,w,bar],ul:[-w/2,-h/4,bar,h/2],ur:[w/2,-h/4,bar,h/2],ll:[-w/2,h/4,bar,h/2],lr:[w/2,h/4,bar,h/2]};
   for(const name of digits[n]){let [x,v,ww,dd]=segment[name];x+=cx;if(reverse){x=-x;v=-v}box([center+x/M,z+v/M],.065,ww,.015,dd,paint)}
  });
 }
 number('16',-1397,true);number('34',-1044,false);
 stripe([997,-1420],[997,-1020],.12,yellow);stripe([997,-1408],[1085,-1408],.12,yellow);stripe([997,-1068],[1085,-1068],.12,yellow);
 for(const p of site.planes){
  const [x,z]=p.p;stripe([x-17,z-22],[x+26,z-22],.09,yellow);stripe([x-17,z+22],[x+26,z+22],.09,yellow);stripe([x-17,z-22],[x-17,z+22],.09,yellow);
 }
 for(const p of site.lights){cylinder(p,.07,.11,.14,metal);cylinder(p,.155,.075,.05,light)}
 for(const [i,h] of site.hangars.entries()){
  const [w,n,e,s]=h.bounds,mid=(n+s)/2;
  rect(h.bounds,h.height/2,h.height,wall);
  for(const z of [n,s])panel([w,z],[e,z],.28,.56,.18,blue);
  for(let x=w+4;x<e;x+=5)for(const z of [n-.025/M,s+.025/M])box([x,z],3.4,.03,6.7,.03,line);
  const a=at([w-.35,n-.35],h.height),b=at([e+.35,n-.35],h.height),c=at([e+.35,mid],h.ridge),d=at([w-.35,mid],h.ridge);
  const aa=at([w-.35,s+.35],h.height),bb=at([e+.35,s+.35],h.height);
  quad([a,b,c,d],roof);quad([d,c,bb,aa],roof);
  for(const x of [w,e]){
   const geo=new T.BufferGeometry();geo.setAttribute('position',new T.Float32BufferAttribute([at([x,n],h.height),at([x,s],h.height),at([x,mid],h.ridge)].flatMap(v=>v.toArray()),3));geo.setIndex(x===e?[2,1,0]:[0,1,2]);geo.computeVertexNormals();add(geo,wall);geo.dispose();
  }
  // Broad closed rolling doors face the apron and the two light aircraft.
  box([e+.065/M,mid],2.60,.12,4.96,18.2,blue);
  for(let z=mid-8.8/M;z<mid+8.9/M;z+=1.20/M)box([e+.13/M,z],2.60,.035,4.88,.025,line);
  for(const z of [mid-8.6/M,mid+8.6/M])box([e+.15/M,z],1.08,.035,.16,.22,metal);
  art([e+.15/M,mid+7.6/M],[e+.15/M,mid-7.6/M],5.91,1.1,hangarSigns[i]);
  if(snowCaps){quad([a,b,c,d].map(v=>v.clone().add(new T.Vector3(0,.015,0))),snowCaps);quad([d,c,bb,aa].map(v=>v.clone().add(new T.Vector3(0,.015,0))),snowCaps)}
 }
 const terminal=site.terminal;
 rect(terminal.bounds,terminal.height/2,terminal.height,pale);rect(terminal.bounds,terminal.height+.08,.16,roof);
 rect(terminal.canopy,(terminal.canopyBottom+terminal.canopyTop)/2,terminal.canopyTop-terminal.canopyBottom,blue);
 for(const x of [716,732,748,764]){
  box([x,-1103.8],1.65,3.40,1.9,.055,glass);for(const dx of [-5.5,0,5.5])box([x+dx,-1103.6],1.65,.055,1.98,.08,dark);
 }
 art([715,-1103.4],[767,-1103.4],3.30,.56,airportSign);
 const t=site.tower;
 rect(t.base,t.stemHeight/2,t.stemHeight,pale);rect(t.cabin,(t.cabinBottom+t.cabinTop)/2,t.cabinTop-t.cabinBottom,glass);rect(t.roof,(t.cabinTop+t.roofTop)/2,t.roofTop-t.cabinTop,roof);
 for(const x of [t.cabin[0],(t.cabin[0]+t.cabin[2])/2,t.cabin[2]])for(const z of [t.cabin[1],t.cabin[3]])box([x,z],10.125,.065,2.65,.065,dark);
 for(const z of [t.cabin[1],(t.cabin[1]+t.cabin[3])/2,t.cabin[3]])for(const x of [t.cabin[0],t.cabin[2]])box([x,z],10.125,.065,2.65,.065,dark);
 for(const z of [t.cabin[1],t.cabin[3]])panel([t.cabin[0],z],[t.cabin[2],z],9.09,.12,.08,blue);
 if(snowCaps){floor(terminal.bounds,terminal.height+.17,snowCaps);floor(t.roof,t.roofTop+.012,snowCaps)}
 const board=site.entranceSign;
 for(const p of board.posts)cylinder(p,board.bottom/2,.085,board.bottom,metal);
 rect(board.bounds,(board.bottom+board.top)/2,board.top-board.bottom,blue);
 art([board.bounds[0]+.4,board.bounds[3]+.12],[board.bounds[2]-.4,board.bounds[3]+.12],(board.top+board.bottom)/2,board.top-board.bottom-.10,airportSign);
 const sock=site.windsock;cylinder(sock.p,.08,sock.baseRadius,.16,metal);cylinder(sock.p,sock.height/2,sock.radius,sock.height,metal);
 // The orange-and-white sock points east, clear of the runway safety strip.
 for(let i=0;i<6;i++){
  const length=sock.length/6,a=.33*(1-i/8),b=.33*(1-(i+1)/8),geo=new T.CylinderGeometry(b,a,length,10,1,true);
  const center=[sock.p[0]+(i+.5)*length/M,sock.p[1]];
  add(geo,i%2?white:orange,at(center,sock.height-.05-(i+.5)*.03),q.setFromAxisAngle(new T.Vector3(0,0,1),-Math.PI/2-.06));geo.dispose();
 }
 for(const p of site.planes){
  const point=(u,v)=>airportPlanePoint(p,u,v),part=(u,v,y,w,h,d,m)=>box(point(u,v),y,w,h,d,m,p.yaw),ink=p.twin?planeRed:planeBlue;
  const f=p.fuselage,rows=[[f.n,.20,1.30,1.75],[f.n+.65,.58,1.02,2.13],[f.n+1.35,f.w,.88,f.top],[-.15,f.w,.88,f.top],[1.25,.56,1.08,2.23],[f.s-.75,.20,1.48,1.94],[f.s,.07,1.63,1.85]];
  const body=rows.map(([v,w,lo,hi])=>[[-w,lo,v],[w,lo,v],[w,(hi+lo)/2,v],[w*.72,hi,v],[-w*.72,hi,v],[-w,(hi+lo)/2,v]]);
  const verts=[];
  function triangle(a,b,c){verts.push(...at(point(a[0],a[2]),a[1]).toArray(),...at(point(b[0],b[2]),b[1]).toArray(),...at(point(c[0],c[2]),c[1]).toArray())}
  for(let k=1;k<body.length;k++)for(let j=0;j<6;j++){const l=(j+1)%6;triangle(body[k-1][j],body[k][l],body[k][j]);triangle(body[k-1][j],body[k-1][l],body[k][l])}
  for(let j=1;j<5;j++){triangle(body[0][0],body[0][j+1],body[0][j]);triangle(body.at(-1)[0],body.at(-1)[j],body.at(-1)[j+1])}
  const geo=new T.BufferGeometry();geo.setAttribute('position',new T.Float32BufferAttribute(verts,3));geo.computeVertexNormals();add(geo,white);geo.dispose();
  for(const side of [-1,1]){
   // Raked dark cockpit and small cabin windows on both sides.
   for(const v of [f.n+1.6,f.n+2.5])part(side*(f.w+.009),v,2.08,.021,.49,.68,glass);
   part(side*(f.w+.02),-.15,1.46,.025,.16,4.4,ink);
  }
  for(const partPlan of [p.wing,p.tail]){
   part(0,(partPlan.n+partPlan.s)/2,(partPlan.bottom+partPlan.top)/2,partPlan.w*2,partPlan.top-partPlan.bottom,partPlan.s-partPlan.n,white);
   for(const side of [-1,1])part(side*(partPlan.w-.25),(partPlan.n+partPlan.s)/2,partPlan.top+.004,.50,.008,partPlan.s-partPlan.n,ink);
  }
  const fin=p.fin;
  const finGeo=new T.BufferGeometry();const fp=[[-fin.w,fin.bottom,fin.n],[-fin.w,fin.bottom,fin.s],[-fin.w,fin.top,fin.s-.25],[fin.w,fin.bottom,fin.n],[fin.w,fin.bottom,fin.s],[fin.w,fin.top,fin.s-.25]];
  finGeo.setAttribute('position',new T.Float32BufferAttribute(fp.flatMap(v=>at(point(v[0],v[2]),v[1]).toArray()),3));finGeo.setIndex([0,1,2,5,4,3,0,3,4,0,4,1,1,4,5,1,5,2,2,5,3,2,3,0]);finGeo.computeVertexNormals();add(finGeo,ink);finGeo.dispose();
  for(const [u,v] of [[-1.08,1.13],[1.08,1.13],[0,p.twin?-3.05:-2.45]]){
   beam(point(u,v),.31,point(u*.68,v),1.16,.055,metal);
   const tire=new T.CylinderGeometry(.31,.31,.17,12),hub=new T.CylinderGeometry(.13,.13,.19,10);
   const rotation=new T.Quaternion().setFromAxisAngle(up,p.yaw).multiply(new T.Quaternion().setFromAxisAngle(new T.Vector3(0,0,1),Math.PI/2));
   add(tire,rubber,at(point(u,v),.31),rotation);add(hub,metal,at(point(u,v),.31),rotation);tire.dispose();hub.dispose();
  }
  const propellers=p.twin?[[-2.05,-1.98,1.73,1.25],[2.05,-1.98,1.73,1.25]]:[[0,-3.84,1.65,1.13]];
  for(const [u,v,h,r] of propellers){
   if(p.twin)part(u,-.50,1.73,.78,.87,2.75,white);
   part(u,v,h,.11,r*2,.09,dark);part(u,v-.015,h,.19,.19,.15,metal);
  }
 }
 return {planes:site.planes.length,hangars:site.hangars.length};
}
