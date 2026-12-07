import * as T from './vendor/three.module.min.js';
import {fashionSquare as site,fashionSquareX as X,fashionSquareZ as Z,fashionSquarePoint as A,fashionSquareBounds as R,fashionSquareScaleX as sx} from './fashion-square-plan.mjs';

// Shared static mall geometry. Only the anchor lettering changes with the
// existing historic/modern scene groups; circulation and roof physics do not.
export function buildFashionSquare({material,box,panel,beam,cylinder,shape,add,at,canvasMap,snowCaps,historic=draw=>draw(),modernOnly=()=>{}}){
 const M=.31,up=new T.Vector3(0,1,0),q=a=>new T.Quaternion().setFromAxisAngle(up,a);
 const mat=(name,color,extra={})=>material('Fashion Square '+name,color,extra);
 const cream=mat('pale anchor stone',0xd9d8cb,{roughness:.87}),white=mat('white crossbeams',0xeae9df,{roughness:.77});
 const tan=mat('sandstone tile walls',0xc5c0ac,{roughness:.92}),brown=mat('walnut entrance fascia',0x655447,{roughness:.83});
 const dark=mat('charcoal storefront and skylight frames',0x303a3e,{roughness:.48,metalness:.22});
 const glass=mat('closed blue gray storefront glass',0x486b71,{roughness:.25,metalness:.30});
 const skylight=mat('transparent skylight glazing',0x9fc4c5,{roughness:.25,metalness:.12,transparent:true,opacity:.29,depthWrite:false,side:T.DoubleSide});
 const metal=mat('canopy and fixture metal',0x84989d,{roughness:.48,metalness:.37});
 const roof=mat('flat roof membrane',0xa3a59b,{roughness:1}),asphalt=mat('parking asphalt',0x777c79,{roughness:1});
 const paving=mat('cream concourse tile paving',0xdfd9c5,{roughness:.9}),pavingDark=mat('tile paving borders',0xada48b,{roughness:.91});
 const grass=mat('landscaped verge grass',0x8a9a72,{roughness:1}),paint=mat('parking road paint',0xeee9d6,{roughness:.95});
 const planter=mat('court planter stone',0xb4ac98,{roughness:.93}),soil=mat('planter soil',0x514a3b,{roughness:1});
 const wood=mat('court bench wood',0x967957,{roughness:.92}),bark=mat('palm bark',0x907e64,{roughness:1});
 const leaf=[0x537947,0x689147,0x386344].map((c,i)=>mat('folded palm fronds '+i,c,{roughness:.95,side:T.DoubleSide}));
 const hedge=mat('clipped planting',0x526c45,{roughness:1,flatShading:true});
 const water=mat('court fountain water',0x548f96,{roughness:.20,metalness:.24}),bronze=mat('fountain bronze',0x887652,{roughness:.42,metalness:.43});
 const glow=mat('fixture diffuser',0xe9eadb,{emissive:0xd8d6af,emissiveIntensity:.17,roughness:.62});
 const displayGlass=mat('display window glazing',0xb5d5d9,{roughness:.14,metalness:.10,transparent:true,opacity:.13,depthWrite:false});
 const displayBack=mat('warm display interiors',0xe5d8bd,{roughness:.84});
 const stock=[0x9c3948,0x315e7f,0xd2a44c,0x506c4e,0xd1c6b2,0x634e79].map((c,i)=>mat('display merchandise '+i,c,{roughness:.71}));
 const gold=mat('jewelry and display trim',0xc49b53,{roughness:.36,metalness:.63});
 for(const m of [paving,pavingDark,grass,asphalt,paint,water])m.userData.worldDamageSupportSurface=true;
 const rectangle=b=>[[b[0],b[1]],[b[2],b[1]],[b[2],b[3]],[b[0],b[3]]];
 const flat=(b,y,m,holes=[])=>shape(rectangle(b),holes,y,m);
 const block=(b,low,high,m)=>box([(b[0]+b[2])/2,(b[1]+b[3])/2],(low+high)/2,(b[2]-b[0])*M,high-low,(b[3]-b[1])*M,m);
 const stroke=(a,b,y,width,m)=>panel(a,b,y,.009,width,m);
 function volume(s,m){
  if(s.outline.length===4){block(s.bounds,s.bottom,s.top,m);return}
  const p=[(s.bounds[0]+s.bounds[2])/2,(s.bounds[1]+s.bounds[3])/2];
  const ring=s.outline.map(([x,z])=>new T.Vector2((x-p[0])*M,-(z-p[1])*M));
  const g=new T.ExtrudeGeometry(new T.Shape(ring),{depth:s.top-s.bottom,bevelEnabled:false});g.rotateX(-Math.PI/2);
  add(g,m,at(p,s.bottom));g.dispose();
 }
 const floorPath=(points,width,y,m)=>{
  for(let i=1;i<points.length;i++){
   const a=points[i-1],b=points[i],dx=b[0]-a[0],dz=b[1]-a[1],l=Math.hypot(dx,dz),nx=-dz/l*width/2,nz=dx/l*width/2;
   shape([[a[0]+nx,a[1]+nz],[a[0]-nx,a[1]-nz],[b[0]-nx,b[1]-nz],[b[0]+nx,b[1]+nz]],[],y,m);
  }
  for(const p of points)shape(Array.from({length:16},(_,i)=>[p[0]+Math.cos(i*Math.PI/8)*width/2,p[1]+Math.sin(i*Math.PI/8)*width/2]),[],y,m);
 };
 const labels=[
  {text:'SHERMAN OAKS   FASHION SQUARE',paper:'#655447',ink:'#fffdf0',font:'500 65px Arial',aspect:19.5*sx/2.1},
  {text:'The Broadway',paper:'#d9d8cb',ink:'#343b36',font:'600 90px Georgia',aspect:24*sx/2.1},
  {text:"Bullock’s",paper:'#d9d8cb',ink:'#343b36',font:'italic 600 90px Georgia',aspect:22*sx/2.5},
  {text:"bloomingdale’s",paper:'#d9d8cb',ink:'#111715',font:'400 85px Arial',aspect:24*sx/2.1},
  {text:"macy’s",paper:'#d9d8cb',ink:'#111715',font:'500 94px Arial',star:true,aspect:22*sx/2.5},
  {text:'FASHION SQUARE',paper:'#eeeadd',ink:'#3a4c43',font:'500 80px Arial',aspect:4.8},
  ...site.shopCategories.map(text=>({text,paper:'#303a3e',ink:'#f2ecda',font:'500 70px Arial',aspect:6.6*.94/.62})),
  {text:'COURT DIRECTORY',paper:'#eeeadd',ink:'#3a4c43',font:'500 74px Arial'}
 ];
 const atlas=canvasMap(2048,labels.length*128,(g,w,h)=>{
  labels.forEach((r,i)=>{
   g.fillStyle=r.paper;g.fillRect(0,i*128,w,128);g.fillStyle=r.ink;g.font=r.font;g.textAlign='center';g.textBaseline='middle';
   const fontSize=Number(r.font.match(/(\d+)px/)?.[1]||70),measured=g.measureText(r.text)?.width||r.text.length*fontSize*.56;
   const fit=Math.min(1,(Math.min(w,(r.aspect||16)*128)*.92-(r.star?fontSize:0))/measured),size=fontSize*fit;
   g.font=r.font.replace(/\d+px/,size.toFixed(2)+'px');g.fillText(r.text,w*.5,i*128+69);
   if(r.star){g.fillStyle='#ad343b';g.beginPath();for(let k=0;k<10;k++){const a=-Math.PI/2+k*Math.PI/5,radius=size*(k%2?.17:.40),x=(w-measured*fit)/2-size*.65+Math.cos(a)*radius,y=i*128+65+Math.sin(a)*radius;k?g.lineTo(x,y):g.moveTo(x,y)}g.closePath();g.fill()}
  });
 });
 atlas.name='Fashion Square shared names and era anchor lettering';
 const lettering=new T.MeshBasicMaterial({name:'Fashion Square opaque legible signs',map:atlas,toneMapped:false});
 function title(row,p,y,width,height,normal){
  const g=new T.PlaneGeometry(width,height),uv=g.attributes.uv;
  const crop=Math.min(1,(width/height)/16);
  for(let i=0;i<uv.count;i++){uv.setX(i,(1-crop)/2+uv.getX(i)*crop);uv.setY(i,1-(row+1)/labels.length+uv.getY(i)/labels.length)}
  add(g,lettering,at(p,y),q(Math.atan2(normal[0],normal[1])));g.dispose();
 }
 function facade(p,y,w,h,d,normal,m){box(p,y,w,h,d,m,Math.atan2(normal[0],normal[1]))}

 // The retained Ferrari builder owns its original asphalt/paint patch. Its
 // exact hole here prevents nearly coplanar duplicate parking surfaces.
 shape(site.outline,[site.ferrariParking.apronOutline],.005,grass);
 if(snowCaps)shape(site.outline,[site.ferrariParking.apronOutline],.011,snowCaps);
 for(const b of site.parking)flat(b,.017,asphalt,b[1]>0?[site.ferrariParking.apronOutline]:[]);
 flat(site.southApproach,.012,asphalt);flat(site.northApproach,.012,asphalt);
 for(const drive of site.drives){
  floorPath(drive.points,drive.width+5,.019,paving);floorPath(drive.points,drive.width,.025,asphalt);
  for(let i=1;i<drive.points.length;i++){
   const a=drive.points[i-1],b=drive.points[i],l=Math.hypot(b[0]-a[0],b[1]-a[1]);
   for(let k=14;k<l-14;k+=29){const t=k/l,u=Math.min(l-14,k+12)/l;stroke(a.map((v,j)=>v+(b[j]-v)*t),a.map((v,j)=>v+(b[j]-v)*u),.039,.085,paint)}
  }
 }
 for(const {z,end,ferrari} of site.parkingRows)for(let x=X(1220);x<X(2230);x+=9.5){
  if(ferrari&&x>site.ferrariParking.apron[0]-7&&x<site.ferrariParking.apron[2]+7)continue;
  stroke([x,z],[x,end],.031,.075,paint);
 }
 for(const path of site.paths)floorPath(path.points,path.width,.027,paving);
 flat(R([1660,260,1780,327]),.029,paving);
 for(const b of site.concourse)flat(b,.035,paving);
 // Large tile modules make the concourse read as indoor paving without
 // introducing a texture per storefront or fine geometry across the lot.
 for(const b of site.concourse){
  for(let x=Math.ceil(b[0]/12)*12;x<b[2];x+=12)stroke([x,b[1]],[x,b[3]],.041,.025,pavingDark);
  for(let z=Math.ceil(b[1]/12)*12;z<b[3];z+=12)stroke([b[0],z],[b[2],z],.041,.025,pavingDark);
 }
 for(const z of [298,310])stroke(A([1240,z]),A([2200,z]),.041,.14,pavingDark);
 for(let z=370;z<420;z+=6)flat(R([1705,z,1735,z+2.5]),.043,paint);

 for(const s of site.solids){
  if(s.kind==='building')volume(s,s.id.includes('anchor')?cream:tan);
  else if(s.kind==='glazing')volume(s,skylight);
  else if(s.kind==='header')volume(s,brown);
  else if(s.kind==='canopy')volume(s,s.id.includes('anchor')?metal:white);
  else if(s.kind==='column')volume(s,s.id.includes('canopy')?white:dark);
  else if(s.kind==='beam')volume(s,white);
  else if(s.kind==='parapet')volume(s,cream);
  else if(s.kind==='pylon')volume(s,white);
  else if(s.kind==='sign')volume(s,s.id==='main-identity'?brown:cream);
  else if(s.kind==='planter'){
   volume(s,planter);const b=s.bounds;block([b[0]+.4,b[1]+.4,b[2]-.4,b[3]-.4],s.top-.09,s.top-.025,soil);
  }else if(s.kind==='hvac'){
   volume(s,metal);const b=s.bounds;block(b,s.top-.065,s.top,dark);
   for(let x=b[0]+2;x<b[2]-1;x+=2.3)stroke([x,b[1]+1],[x,b[3]-1],s.top+.004,.055,metal);
  }else if(s.kind==='light'){
   volume(s,dark);block(s.bounds,s.bottom,s.bottom+.025,glow);
  }
 }
 for(const r of site.roofs){
  if(!r.id.includes('skylight')&&!r.id.includes('canopy'))shape(r.outline,[],r.height+.006,roof);
  if(snowCaps)shape(r.outline,[],r.height+.015,snowCaps);
 }
 const roofHeight=(r,x)=>r.edge+(r.peak-r.edge)*(1-Math.abs((x-(r.bounds[0]+r.bounds[2])/2)/((r.bounds[2]-r.bounds[0])/2)));
 function slopedGlass(r,w,e){
  const n=r.bounds[1],s=r.bounds[3],corners=[[w,n],[e,n],[e,s],[w,s]],top=corners.map(([x,z])=>at([x,z],roofHeight(r,x)));
  const vertices=[...top,...top.map(v=>v.clone().add(new T.Vector3(0,-r.thickness,0)))],pos=[];
  for(const v of vertices)pos.push(v.x,v.y,v.z);
  const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(pos,3));
  g.setIndex([0,3,2,0,2,1,4,5,6,4,6,7,0,1,5,0,5,4,1,2,6,1,6,5,2,3,7,2,7,6,3,0,4,3,4,7]);g.computeVertexNormals();
  add(g,skylight);g.dispose();
  if(snowCaps){
   const cap=new T.BufferGeometry(),p=top.flatMap(v=>[v.x,v.y+.015,v.z]);cap.setAttribute('position',new T.Float32BufferAttribute(p,3));
   cap.setIndex([0,3,2,0,2,1]);cap.computeVertexNormals();add(cap,snowCaps);cap.dispose();
  }
 }
 for(const r of site.slopedRoofs){
  const [w,n,e,s]=r.bounds,c=(w+e)/2;slopedGlass(r,w,c);slopedGlass(r,c,e);
  for(let x=w;x<=e;x+=14)beam([x,n],roofHeight(r,x)-.09,[x,s],roofHeight(r,x)-.09,.067,dark,true);
  for(const z of [n,n+32,n+65,n+98,s]){
   beam([w,z],r.edge-.09,[c,z],r.peak-.09,.065,dark,true);beam([c,z],r.peak-.09,[e,z],r.edge-.09,.065,dark,true);
  }
 }
 for(const c of site.galleryCovers){
  const [w,n,e,s]=c.bounds;
  if(e-w>s-n)for(let z=n;z<=s;z+=10)beam([w,z],c.top-.09,[e,z],c.top-.09,.055,dark,true);
  else for(let x=w;x<=e;x+=10)beam([x,n],c.top-.09,[x,s],c.top-.09,.055,dark,true);
 }

 // The western rounded cream corner and eastern arched glass portal distinguish
 // the anchors. The common architecture remains compatible across all eras.
 const west=site.buildings[0];
 for(const y of [3.5,7.4,10.7])for(let i=0;i<west.outline.length;i++){
  const a=west.outline[i],b=west.outline[(i+1)%west.outline.length];panel(a,b,y,.10,.045,white);
 }
 for(const b of site.buildings.filter(b=>b.id.includes('anchor'))){
  const [w,n,e,s]=b.bounds;
  for(let x=w+12;x<e-6;x+=22)for(const z of [n-.025/M,s+.025/M])box([x,z],7.3,.025,14.5,.045,white);
  for(const y of [4.8,9.0])for(const z of [n-.03/M,s+.03/M])box([(w+e)/2,z],y,(e-w)*M,.035,.05,white);
 }
 const arch=new T.Shape();arch.moveTo(-8.35,1);arch.lineTo(-8.35,5.0);
 for(let i=0;i<=32;i++){const a=Math.PI-i*Math.PI/32;arch.lineTo(Math.cos(a)*8.35,5+Math.sin(a)*8.35)}
 arch.lineTo(8.35,1);arch.closePath();const archGeo=new T.ShapeGeometry(arch);
 add(archGeo,glass,at([X(2085),Z(260)+.045/M],0));archGeo.dispose();
 for(let dx=-7.2;dx<=7.3;dx+=2.4){
  const top=5+Math.sqrt(Math.max(0,8.35**2-dx*dx));box([X(2085)+dx/M,Z(260)+.07/M],(top+1)/2,.075,top-1,.055,metal);
 }
 for(const y of [3.6,6.0,8.4,10.8]){
  const half=y<=5?8.35:Math.sqrt(Math.max(0,8.35**2-(y-5)**2));box([X(2085),Z(260)+.075/M],y,half*2,.075,.065,metal);
 }
 for(const [x,z,normal] of [[1355,260,[0,1]]]){
  facade([X(x)+normal[0]*.045/M,Z(z)+normal[1]*.045/M],2.1,8.4,4.2,.055,normal,glass);
  for(const d of [-1,0,1])facade([X(x)+normal[1]*d*4.2/M+normal[0]*.07/M,Z(z)-normal[0]*d*4.2/M+normal[1]*.07/M],2.1,.09,4.25,.075,normal,dark);
 }
 const storefronts=site.storefronts;
 for(const shop of storefronts){
  const n=shop.normal,w=shop.width,along=[n[1],-n[0]],local=(u,depth)=>[shop.p[0]+(along[0]*u+n[0]*depth)/M,shop.p[1]+(along[1]*u+n[1]*depth)/M];
  const item=(u,y,width,height,depth,m,inset=.28)=>facade(local(u,inset),y,width,height,depth,n,m);
  // These occupied window displays replace the former blind corridors. Their
  // glass, top, base and sides use the plan's exact shallow collision volume.
  item(0,.11,w,.22,shop.depth,dark,shop.depth/2);
  item(0,3.825,w,.15,shop.depth,dark,shop.depth/2);
  for(const u of [-(w-.09)/2,(w-.09)/2])item(u,1.95,.09,3.9,shop.depth,dark,shop.depth/2);
  item(0,1.96,w-.18,3.42,.015,displayBack,.018);
  item(0,1.96,w-.18,3.42,.012,displayGlass,shop.depth-.006);
  item(0,3.58,w-.36,.055,.035,glow,shop.depth-.05);
  const style=shop.categoryIndex;
  for(const y of (style===0||style===7?[.65]:[.65,1.55,2.45]))item(0,y,w-.42,.065,.42,wood,.275);
  if(style===0||style===7){
   // Full outfit silhouettes read as clothing or sportswear from the court.
   for(const [i,u] of [-w*.24,w*.24].entries()){
    item(u,2.05,.63,.82,.20,stock[(style+i)%stock.length]);
    item(u,2.52,.30,.25,.18,stock[4]);
    for(const side of [-1,1]){
     item(u+side*.18,1.25,.24,.82,.19,stock[(i+1)%stock.length]);
     item(u+side*.44,2.13,.20,.58,.18,stock[(style+i)%stock.length]);
     item(u+side*.18,.79,.27,.15,.25,dark);
    }
   }
  }else if(style===1||style===4||style===5){
   for(let shelf=0;shelf<3;shelf++)for(let k=0;k<5;k++){
    const u=(k-2)*w*.16,y=.70+shelf*.9;
    item(u,y+.08,.48,.16,.29,stock[4]);
    if(style===5){
     for(const dx of [-.11,.11]){
      const ring=new T.RingGeometry(.08,.11,12);add(ring,dark,at(local(u+dx,.35),y+.22),q(Math.atan2(n[0],n[1])));ring.dispose();
     }
     item(u,y+.22,.09,.02,.02,dark,.35);
    }else if(style===1){
     const ring=new T.RingGeometry(.096,.144,14);add(ring,gold,at(local(u,.35),y+.27),q(Math.atan2(n[0],n[1])));ring.dispose();
    }else{
     item(u,y+.27,.37,.30,.22,stock[(shelf+k)%stock.length]);
     const ring=new T.RingGeometry(.082,.118,12);add(ring,gold,at(local(u,.29),y+.47),q(Math.atan2(n[0],n[1])));ring.dispose();
    }
   }
  }else if(style===2){
   for(let shelf=0;shelf<3;shelf++)for(let k=0;k<18;k++){
    const u=(k-8.5)*w*.046,h=.43+(k%4)*.06;
    item(u,.69+shelf*.9+h/2,w*.035,h,.21,stock[(k+shelf)%stock.length]);
    item(u,.75+shelf*.9+h*.65,w*.025,.023,.012,gold,.40);
   }
  }else if(style===3){
   for(let shelf=0;shelf<3;shelf++)for(let k=0;k<6;k++){
    const u=(k-2.5)*w*.14,y=.77+shelf*.9;
    item(u,y,.55,.15,.27,stock[(k+shelf)%stock.length]);item(u-.13,y+.10,.28,.20,.25,stock[(k+shelf)%stock.length]);
    item(u,y-.07,.59,.045,.29,white);
   }
  }else if(style===8){
   for(let shelf=0;shelf<3;shelf++)for(let k=0;k<11;k++){
    const u=(k-5)*w*.075,y=.68+shelf*.9,h=.24+(k%3)*.09;
    cylinder(local(u,.28),y+h/2,.09,h,stock[(k+shelf)%stock.length]);
    cylinder(local(u,.28),y+h+.035,.055,.07,gold);
   }
  }else{
   for(let shelf=0;shelf<3;shelf++)for(let k=0;k<5;k++){
    const u=(k-2)*w*.165,y=.70+shelf*.9,h=style===9?.55:.32;
    item(u,y+h/2,style===9?.65:.45,h,.28,stock[(k+shelf)%stock.length]);
    if(style===9){item(u,y+h+.05,.22,.055,.08,dark);item(u,y+h/2,.025,h,.013,gold,.43)}
    else{item(u,y+h/2,.045,h+.02,.29,gold);item(u,y+h/2,.47,.035,.29,gold)}
   }
  }
  const p=local(0,.03);
  facade(p,4.57,w+.25,.77,.055,n,dark);
  title(6+shop.categoryIndex,local(0,.08),4.57,w*.94,.62,n);
  // Tall clerestory bands recall the second-storey galleries without opening
  // unsupported upper floors or adding a second gameplay circulation system.
  facade(p,6.65,w,1.35,.035,n,glass);
  for(const y of [5.92,7.36])facade(p,y,w+.25,.10,.07,n,white);
 }
 for(const sign of site.signs){
  const p=[sign.p[0]+sign.normal[0]*(sign.depth/2+.007)/M,sign.p[1]+sign.normal[1]*(sign.depth/2+.007)/M],y=sign.bottom+sign.height/2;
  if(sign.art==='fashion-square')title(0,p,y,sign.width,sign.height,sign.normal);
  else{
   const west=sign.art==='west-anchor';
   historic(()=>title(west?1:2,p,y,sign.width,sign.height,sign.normal));
   modernOnly(()=>title(west?3:4,p,y,sign.width,sign.height,sign.normal));
  }
 }
 title(5,[X(1810),Z(429)+.02/M],7.65,4.8,1.0,[0,1]);title(5,[X(1810),Z(421)-.02/M],7.65,4.8,1.0,[0,-1]);
 for(const y of [3.4,4.1,4.8,5.5])box([X(1810),Z(429)+.022/M],y,3.8,.075,.025,dark);
 for(const bench of site.benches){
  const [x,z]=bench.p;box(bench.p,.44,2.3,.10,.60,wood);box([x,z+.31/M],.75,2.3,.42,.08,wood);
  for(const dx of [-.9,.9])box([x+dx/M,z],.22,.14,.44,.66,dark);
 }
 for(const r of site.roundSolids){
  if(r.kind==='fountain-ring'||r.kind==='fountain-water')continue;
  cylinder(r.p,(r.bottom+r.top)/2,r.radius,r.top-r.bottom,r.kind==='tree'?bark:r.kind==='pot'?planter:r.kind==='fountain'?bronze:dark);
 }
 const f=site.fountain,ring=new T.RingGeometry(f.innerRadius,f.radius,48);ring.rotateX(-Math.PI/2);add(ring,planter,at(f.p,f.rim));ring.dispose();
 const outer=new T.CylinderGeometry(f.radius,f.radius,f.rim,48,1,true);add(outer,planter,at(f.p,f.rim/2));outer.dispose();
 const inner=new T.CylinderGeometry(f.innerRadius,f.innerRadius,f.rim-f.water,48,1,true);inner.scale(-1,1,1);add(inner,planter,at(f.p,(f.rim+f.water)/2));inner.dispose();
 cylinder(f.p,f.water/2,f.innerRadius,f.water,water,true);
 for(const palm of site.palms){
  const p=palm.p;for(let y=.9;y<palm.height-.3;y+=.35)cylinder(p,y,.172,.035,bark);
  const grouped=[[],[],[]];
  palm.triangles.forEach((triangle,i)=>{for(const v of triangle){const p=at([v[0],v[2]],v[1]);grouped[i%3].push(p.x,p.y,p.z)}});
  for(let i=0;i<3;i++){const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(grouped[i],3));g.computeVertexNormals();add(g,leaf[i]);g.dispose()}
 }
 const shrub=new T.IcosahedronGeometry(1,1);
 for(const p of site.planters)for(const d of [-1.4,0,1.4])add(shrub,hedge,at([p.p[0]+(p.axis==='x'?d/M:0),p.p[1]+(p.axis==='z'?d/M:0)],.63),new T.Quaternion(),new T.Vector3(.64,.03,.62));
 shrub.dispose();
 return {anchors:2,storefronts:storefronts.length,courtDisplayFronts:storefronts.filter(s=>s.court).length,palms:site.palms.length,signTextures:1};
}
