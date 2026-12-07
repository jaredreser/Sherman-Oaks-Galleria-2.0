import * as T from './vendor/three.module.min.js';
import {valleyCollege as site,valleyCollegeAthleticsPoint as athleticPoint,valleyCollegeAthleticsNormal as athleticNormal,valleyCollegeAthleticsYaw as athleticYaw} from './valley-college-plan.mjs';
import {buildGymnastics} from './gymnastics.mjs';

const institutionalImage=new URL('./valley-college-art/institutional.png',import.meta.url).href;
const athleticsImage=new URL('./valley-college-art/athletics.jpeg',import.meta.url).href;

// Static scenery uses the same volumes, overhangs, furnishings and foliage as
// the walking, vehicle and aircraft queries. The gymnastics shell is enterable;
// the other established campus buildings keep their closed interiors.
export function buildValleyCollege({material,box,panel,beam,cylinder,shape,add,at,canvasMap,snowCaps,loadTexture}){
 const M=.31,up=new T.Vector3(0,1,0),quat=a=>new T.Quaternion().setFromAxisAngle(up,a);
 const mat=(name,color,extra={})=>material('Valley College '+name,color,extra);
 const cream=mat('warm pale classroom walls',0xd8d7c5,{roughness:.91});
 const white=mat('white colonnade and roof edges',0xe7e7dc,{roughness:.78});
 const rust=mat('library rust red panels',0x9e4d35,{roughness:.78});
 const gold=mat('Student Union golden fins',0xd4ae30,{roughness:.67});
 const sage=mat('Monarch sage walls',0x889b83,{roughness:.83});
 const dark=mat('dark aluminum frames',0x33464c,{roughness:.48,metalness:.26});
 const steel=mat('silver stadium and canopy metal',0xaab6b3,{roughness:.45,metalness:.35});
 const glass=mat('closed blue gray campus glass',0x436f7c,{roughness:.24,metalness:.32});
 const roof=mat('flat roof membrane',0x9a9d94,{roughness:.98});
 const paving=mat('campus concrete paving',0xcbc6b3,{roughness:.98});
 const asphalt=mat('campus parking asphalt',0x737977,{roughness:1});
 const grass=mat('quadrangle lawn grass',0x8da76e,{roughness:1});
 const turf=mat('Monarch football turf grass',0x4e8254,{roughness:.98});
 const turfLight=mat('alternating football turf grass',0x608f5a,{roughness:.98});
 const endZone=mat('Monarch dark green end zones',0x244e3d,{roughness:.95});
 const track=mat('Monarch teal running track paving',0x5e8d94,{roughness:.98});
 const trackAlternate=mat('alternate track lane paving',0x7a9da1,{roughness:.98});
 const paint=mat('campus court line paint',0xeeeede,{roughness:.91});
 const yellow=mat('stadium yellow goalposts',0xe0bd36,{roughness:.58});
 const wood=mat('campus bench wood',0x907653,{roughness:.95});
 const bark=mat('mature campus tree bark',0x625e4a,{roughness:1});
 const leaves=[0x4c704b,0x5c7e4e,0x6a8954].map((c,i)=>mat('mature tree foliage '+i,c,{roughness:1,flatShading:true}));
 const lens=mat('stadium fixture glass',0xe4ebdf,{roughness:.47,emissive:0xa6c5b0,emissiveIntensity:.16});
 for(const m of [paving,asphalt,grass,turf,turfLight,endZone,track,trackAlternate,paint])m.userData.worldDamageSupportSurface=true;
 const rectangle=b=>[[b[0],b[1]],[b[2],b[1]],[b[2],b[3]],[b[0],b[3]]];
 const flat=(b,y,m)=>shape(rectangle(b),[],y,m);
 const block=(b,bottom,top,m)=>box([(b[0]+b[2])/2,(b[1]+b[3])/2],(bottom+top)/2,(b[2]-b[0])*M,top-bottom,(b[3]-b[1])*M,m);
 const physical=(s,m)=>block(s.bounds,s.bottom,s.top,m);
 const stroke=(a,b,y,width,m)=>panel(a,b,y,.009,width,m);
 const lineLoop=(points,y,width,m)=>{for(let i=0;i<points.length;i++)stroke(points[i],points[(i+1)%points.length],y,width,m)};
 const flatPath=(points,width,y,m)=>{
  for(let i=1;i<points.length;i++){
   const a=points[i-1],b=points[i],dx=b[0]-a[0],dz=b[1]-a[1],length=Math.hypot(dx,dz),nx=-dz/length*width/2,nz=dx/length*width/2;
   shape([[a[0]+nx,a[1]+nz],[a[0]-nx,a[1]-nz],[b[0]-nx,b[1]-nz],[b[0]+nx,b[1]+nz]],[],y,m);
  }
  for(const p of points){const r=width/2;shape(Array.from({length:16},(_,i)=>[p[0]+Math.cos(i*Math.PI/8)*r,p[1]+Math.sin(i*Math.PI/8)*r]),[],y,m)}
 };
 function plane(p,y,width,height,normal,m,atlasRow){
  const g=new T.PlaneGeometry(width,height);
  if(atlasRow!==undefined){const uv=g.attributes.uv;for(let i=0;i<uv.count;i++)uv.setY(i,1-(atlasRow+1)/labels.length+uv.getY(i)/labels.length)}
  add(g,m,at(p,y),quat(Math.atan2(normal[0],normal[1])));g.dispose();
 }
 function faceBlock(p,y,width,height,depth,normal,m){
  box(p,y,width,height,depth,m,Math.atan2(normal[0],normal[1]));
 }
 const labels=[
  ['LOS ANGELES VALLEY COLLEGE','#28583e','#ffffff'],
  ['LIBRARY & ACADEMIC RESOURCE CENTER','#264b3d','#e8e7db'],
  ['HUMANITIES','#264b3d','#e8e7db'],['SCIENCE','#264b3d','#e8e7db'],
  ['GYMNASTICS BUILDING','#264b3d','#e8e7db'],['STUDENT UNION','#263e35','#e5c94f'],
  ['MONARCH ATHLETIC CENTER','#254d3d','#e8e7db'],['MONARCH STADIUM','#d7b64b','#244e3d'],
  ['MONARCHS','#e8d15e','#244e3d'],['LA VALLEY','#e8d15e','#244e3d'],
  ['10    20    30    40    50    40    30    20    10','#f1f0db','#4e8254'],
  ['HOME                 MONARCHS                 GUEST','#e8e8d7','#244e3d']
 ];
 const namesMap=canvasMap(2048,labels.length*128,(g,w,h)=>{
  for(let i=0;i<labels.length;i++){
   const [title,ink,paper]=labels[i];g.fillStyle=paper;g.fillRect(0,i*128,w,128);
   g.fillStyle=ink;g.font='600 68px Arial, sans-serif';g.textAlign='center';g.textBaseline='middle';
   g.fillText(title,w/2,i*128+67,w*.95);
  }
 });
 namesMap.name='Valley College shared complete campus titles';
 const names=new T.MeshBasicMaterial({name:'Valley College opaque campus titles',map:namesMap,toneMapped:false});
 const imageLoader=loadTexture||((url)=>{
  // Geometry-only Node checks have no image element. Real browsers and the
  // native scene exporter load the exact supplied image through this URL.
  if(typeof document!=='undefined'&&typeof document.createElementNS==='function')return new T.TextureLoader().load(url);
  const map=new T.Texture();map.userData.assetUrl=url;return map;
 });
 const art=new Map();
 for(const [id,url] of [['institutional',institutionalImage],['athletics',athleticsImage]]){
  const map=imageLoader(url);map.colorSpace=T.SRGBColorSpace;map.name='Valley College supplied '+id+' artwork';
  art.set(id,new T.MeshBasicMaterial({name:'Valley College exact '+id+' artwork',map,toneMapped:false,alphaTest:.01}));
 }

 for(const g of site.grounds)flat(g,.008,grass);
 for(const approach of site.approaches)flat(approach,.014,paving);
 for(const p of site.parking){
  flat(p.bounds,.018,asphalt);
  if(p.axis==='z')for(const x of p.rows){
   const edge=x+p.side*17;
   for(let z=p.z0;z<=p.z1;z+=9)stroke([x,z],[edge,z],.033,.075,paint);
   stroke([x,p.z0],[x,p.z1],.033,.075,paint);
  }
  else for(const z of p.rows){
   const toward=z<-940?1:-1,edge=z+toward*17;
   for(let x=p.x0;x<=p.x1;x+=9)stroke([x,z],[x,edge],.033,.075,paint);
   stroke([p.x0,z],[p.x1,z],.033,.075,paint);
  }
 }
 for(const drive of site.drives){
  flatPath(drive.points,drive.width+5,.020,paving);flatPath(drive.points,drive.width,.025,asphalt);
  for(let i=1;i<drive.points.length;i++){
   const a=drive.points[i-1],b=drive.points[i],length=Math.hypot(b[0]-a[0],b[1]-a[1]);
   for(let k=12;k<length-12;k+=25){const t=k/length,u=Math.min(k+10,length)/length;stroke(a.map((v,j)=>v+(b[j]-v)*t),a.map((v,j)=>v+(b[j]-v)*u),.039,.09,paint)}
  }
 }
 for(const path of site.paths)flatPath(path.points,path.width,.027,paving);
 flat([1026,-1338,1362,-1107],.024,paving);
 for(const lawn of site.quad.lawns)shape(lawn,[],.030,grass);
 flat([1217,-1181,1427,-1114],.027,paving);
 // Keep the public East Valley loop visible. The northern campus link crosses
 // its existing east-west segment on a short marked pedestrian crossing.
 for(let x=1464;x<1518;x+=6)flat([x,-951,x+2.6,-939],.042,paint);
 for(let z=-1596;z<-1564;z+=6)flat([960,z,980,z+2.6],.042,paint);
 if(snowCaps)for(const lawn of site.quad.lawns)shape(lawn,[],.045,snowCaps);

 shape(site.track.outline,[],.025,track);shape(site.track.innerOutline,[],.030,grass);
 for(let i=0;i<site.track.lanes;i+=2)shape(site.track.laneOutlines[i+1],[site.track.laneOutlines[i]],.033,trackAlternate);
 for(const loop of site.track.laneOutlines)lineLoop(loop,.041,.055,paint);
 shape(site.field.outline,[],.038,turf);
 const fp=site.field.point,fw=-54.864,fn=-24.384,fe=54.864,fs=24.384;
 const fieldFlat=(b,y,m)=>shape([[b[0],b[1]],[b[2],b[1]],[b[2],b[3]],[b[0],b[3]]].map(p=>fp(...p)),[],y,m);
 for(let i=1;i<11;i+=2){const a=fw+i*9.144;fieldFlat([a,fn,Math.min(a+9.144,fe),fs],.041,turfLight)}
 for(const end of site.field.endZones)shape(end,[],.043,endZone);
 lineLoop(site.field.outline,.048,.10,paint);
 for(let i=1;i<12;i++){
  const x=fw+i*9.144;stroke(fp(x,fn),fp(x,fs),.049,.09,paint);
  if(i<11)for(let yard=1;yard<5;yard++){
   const hx=x+yard*1.8288;
   for(const z of [fn+1.0,-2.8,2.8,fs-1.0])stroke(fp(hx,z-.25),fp(hx,z+.25),.049,.07,paint);
  }
 }
 function turfTitle(row,p,width,depth,angle=0){
  const g=new T.PlaneGeometry(width,depth),uv=g.attributes.uv;
  for(let i=0;i<uv.count;i++)uv.setY(i,1-(row+1)/labels.length+uv.getY(i)/labels.length);
  g.rotateX(-Math.PI/2);add(g,names,at(p,.053),quat(angle));g.dispose();
 }
 turfTitle(8,fp(fw+4.572,0),42,5.7,-Math.PI/2+athleticYaw);
 turfTitle(9,fp(fe-4.572,0),42,5.7,Math.PI/2+athleticYaw);
 turfTitle(10,fp(0,fn+6.8),81,1.9,athleticYaw);turfTitle(10,fp(0,fs-6.8),81,1.9,Math.PI+athleticYaw);
 // Simple green/gold center diamond is field paint, separate from the exact
 // supplied athletic artwork on the stadium entrance and scoreboard.
 shape([[-15,0],[0,-18],[15,0],[0,18]].map(p=>fp(p[0]*M,p[1]*M)),[],.050,yellow);
 shape([[-11,0],[0,-13],[11,0],[0,13]].map(p=>fp(p[0]*M,p[1]*M)),[],.052,endZone);

 for(const s of site.solids){
  if(s.kind==='building')physical(s,s.id.includes('rust')?rust:s.id.includes('glass')?glass:s.id.includes('athletics')?sage:cream);
  else if(s.kind==='canopy')physical(s,s.id==='student-union-gold-wing'?gold:white);
  else if(s.kind==='column')physical(s,s.id.includes('union')?dark:white);
  else if(s.kind==='parapet')physical(s,s.id.includes('athletics')?sage:white);
  else if(s.kind==='sign-caption')physical(s,white);
  else if(s.kind==='hvac'){
   physical(s,steel);const b=s.bounds;block([b[0]-.1,b[1]-.1,b[2]+.1,b[3]+.1],s.top-.055,s.top,dark);
   for(let x=b[0]+1;x<b[2]-1;x+=2)stroke([x,b[1]+1],[x,b[3]-1],s.top+.004,.055,dark);
  }else if(s.kind==='bleacher')physical(s,cream);
  else if(s.kind==='light-column')physical(s,steel);
  else if(s.kind==='light'){
   physical(s,dark);const b=s.bounds;
   if(s.id.startsWith('stadium'))for(let i=0;i<5;i++){
    const z=b[1]+(i+.5)*(b[3]-b[1])/5,side=Math.sign(site.field.center[0]-(b[0]+b[2])/2);
    faceBlock([side>0?b[2]+.03/M:b[0]-.03/M,z],(s.bottom+s.top)/2,.46,.53,.04,[side,0],lens);
   }
   else block(s.bounds,s.bottom,s.bottom+.03,lens);
  }
 }
 for(const r of site.roofs){
  if(r.id.startsWith('gym-'))continue;
  if(r.id.includes('bleacher')||r.id.includes('colonnade')||r.id.includes('balcony'))continue;
  block(r.bounds,r.height-.055,r.height,r.id.includes('projecting')?steel:roof);
  if(snowCaps)flat(r.bounds,r.height+.017,snowCaps);
 }
 function glazedFace(b,normal,base,height,spacing=18){
  const [w,n,e,s]=b,alongX=normal[1]!==0,start=alongX?w:n,end=alongX?e:s;
  const fixed=alongX?(normal[1]>0?s:n):(normal[0]>0?e:w),width=Math.min(4.6,(end-start)*M*.6);
  for(let a=start+spacing/2;a<end-spacing/3;a+=spacing){
   const p=alongX?[a,fixed+normal[1]*.026/M]:[fixed+normal[0]*.026/M,a];
   faceBlock(p,base+height/2,width,height,.035,normal,glass);
   const side=[normal[1],-normal[0]];
   for(const d of [-1,0,1])faceBlock([p[0]+side[0]*d*width/(2*M),p[1]+side[1]*d*width/(2*M)],base+height/2,.065,height+.06,.055,normal,dark);
   for(const y of [base,base+height])faceBlock(p,y,width+.065,.065,.055,normal,dark);
  }
 }
 for(const b of site.buildings){
  if(b.style==='gymnastics')continue;
  const primary=b.volumes[0];
  if(b.style==='library'){
   for(const normal of [[0,1],[0,-1]]){
    glazedFace(primary.bounds,normal,.9,2.65,17);glazedFace(primary.bounds,normal,4.8,2.55,17);
   }
   // The red center volume has a high clerestory, a shallow roof and closely
   // spaced vertical terracotta seams, the library's principal silhouette.
   for(const normal of [[0,1],[-1,0],[1,0]])glazedFace(site.solids.find(s=>s.id==='library-rust-clerestory').bounds,normal,9.45,1.98,14);
   for(let x=1118;x<1220;x+=7)box([x,-1357.93],5.0,.065,8.7,.045,rust);
   plane([1167,-1357.46],4.4,26,.80,[0,1],names,1);
  }else if(b.style==='classroom'){
   const normal=b.door.normal;glazedFace(primary.bounds,normal,1.1,2.4,17);
   glazedFace(primary.bounds,[-normal[0],-normal[1]],1.25,2.2,22);
   const row=b.id==='humanities'?2:b.id==='science'?3:4;
   const side=[normal[1],-normal[0]],p=[b.door.p[0]+normal[0]*.035/M+side[0]*8/M,b.door.p[1]+normal[1]*.035/M+side[1]*8/M];
   plane(p,3.95,9.5,.67,normal,names,row);
  }else if(b.style==='union'){
   for(const normal of [[-1,0],[0,1]])glazedFace(primary.bounds,normal,.3,8.15,15);
   // The golden upper wing leaves a real 3.5 m ground passage below it.
   for(const z of [-1095-.03/M,-1040+.03/M]){
    faceBlock([1300,z],5.82,39.8,2.45,.035,[0,z<-1070?-1:1],glass);
    for(let x=1238;x<1364;x+=4.2)box([x,z],5.75,.14,4.02,.38,gold);
   }
   plane([1300,-1095-.29/M],7.0,20,.72,[0,-1],names,5);
   for(const rail of site.unionRails){
    const [w,n,e,s]=rail.bounds,a=e-w>s-n?[w,(n+s)/2]:[(w+e)/2,n],b=e-w>s-n?[e,(n+s)/2]:[(w+e)/2,s];
    for(const y of [3.6,4.55])beam(a,y,b,y,.035,dark,true);
    const length=Math.hypot(b[0]-a[0],b[1]-a[1]),count=Math.ceil(length/13);
    for(let i=0;i<=count;i++){const p=a.map((v,k)=>v+(b[k]-v)*i/count);beam(p,3.5,p,4.55,.025,steel,true)}
   }
  }else if(b.style==='athletics'){
   for(const normal of [[0,1],[1,0]])glazedFace(site.solids.find(s=>s.id==='athletics-glass-hall').bounds,athleticNormal(normal),.45,9.5,16);
   plane(athleticPoint(2135,-1404.82),9.15,25,.82,athleticNormal([0,1]),names,6);
   for(let x=1970;x<2055;x+=17){box(athleticPoint(x,-1409.94),4.65,1.35,5.0,.04,endZone,athleticYaw);box(athleticPoint(x+2.0,-1409.91),4.65,.32,5.0,.035,gold,athleticYaw)}
  }else if(b.style==='press'){
   glazedFace(primary.bounds,athleticNormal([0,1]),3.8,2.2,17);plane(athleticPoint(1815,-1433.88),3.05,22,.7,athleticNormal([0,1]),names,7);
  }
  const d=b.door,p=[d.p[0]+d.normal[0]*.045/M,d.p[1]+d.normal[1]*.045/M];
  faceBlock(p,d.height/2,d.width,d.height,.06,d.normal,glass);
  const side=[d.normal[1],-d.normal[0]];
  for(const a of [-1,0,1])faceBlock([p[0]+side[0]*a*d.width/(2*M),p[1]+side[1]*a*d.width/(2*M)],d.height/2,.075,d.height,.08,d.normal,dark);
  faceBlock(p,d.height,d.width+.1,.09,.08,d.normal,dark);
 }
 for(const stand of site.bleachers){
  for(const tier of stand.tiers){
   const [w,n,e,s]=tier.bounds,x=stand.front[0]<0?w+.48/M:e-.48/M;
   box([x,(n+s)/2],tier.top-.035,.31,.07,(s-n)*M,steel);
  }
 }
 for(const sign of site.signs){
  physical(sign,sign.art==='institutional'?white:endZone);
  const normal=sign.normal,offset=(sign.depth/2+.006)/M,p=[sign.p[0]+normal[0]*offset,sign.p[1]+normal[1]*offset];
  plane(p,(sign.bottom+sign.top)/2,sign.width,sign.height,normal,art.get(sign.art));
  if(sign.id==='college-entry-sign')plane([p[0]-.005/M,p[1]],.74,10.7,.48,normal,names,0);
 }
 for(const r of site.roundSolids){
  if(r.id.startsWith('gym-'))continue;
  if(r.kind==='tree')cylinder(r.p,(r.bottom+r.top)/2,r.radius,r.top-r.bottom,bark);
  else if(r.kind==='goal')cylinder(r.p,(r.bottom+r.top)/2,r.radius,r.top-r.bottom,yellow);
  else cylinder(r.p,(r.bottom+r.top)/2,r.radius,r.top-r.bottom,dark);
 }
 for(const g of site.goals)beam(g.a,g.barHeight,g.b,g.barHeight,.095,yellow);
 for(const table of site.tables){
  const [x,z]=table.p;box(table.p,.735,2.32,.09,.76,wood);
  for(const d of [-1,1]){
   box([x,z+d*.68/M],.435,2.32,.09,.30,wood);
   for(const a of [-.8,.8])box([x+a/M,z+d*.42/M],.25,.12,.5,.76,steel);
  }
 }
 for(const bench of site.benches){
  const [x,z]=bench.p,yaw=bench.yaw||0,c=Math.cos(yaw),s=Math.sin(yaw),p=(u,v)=>[x+(c*u+s*v)/M,z+(-s*u+c*v)/M];
  box(bench.p,.43,2.2,.10,.58,wood,yaw);box(p(0,.3),.735,2.2,.35,.085,wood,yaw);
  for(const dx of [-.85,.85])box(p(dx,0),.2,.15,.4,.65,dark,yaw);
 }
 const foliage=new T.SphereGeometry(1,12,8);
 for(const tree of site.trees)for(const [i,c] of tree.foliage.entries())add(foliage,leaves[i%3],at(c.p,c.y),new T.Quaternion(),new T.Vector3(c.rx,c.ry,c.rz));
 foliage.dispose();
 const gymnastics=buildGymnastics({material,box,panel,beam,cylinder,shape,add,at,canvasMap,snowCaps,campusNames:names,campusRows:labels.length});
 return {buildings:site.buildings.length,trees:site.trees.length,trackLanes:site.track.lanes,artworkMaps:art.size,gymnastics};
}
