import {collisionParts} from './vehicle-scenery-policy.mjs';
import {venturaCenterZ} from './road-grid.mjs';
import {mcgeesStorage} from './mcgees-storage-plan.mjs';

// A compressed Fashion Square in the requested eastern game parcel. Horizontal
// positions use the .31 m grid. Heights, radii and fixture sizes are metres.
const M=.31,F=Object.freeze,P=p=>F([...p]),B=b=>F([...b]);
// Architectural coordinates compact east/west into the restored world. Fixture
// sizes, round objects, car clearances and street connections stay full-size.
export const fashionSquareScaleX=9/14;
export const fashionSquareX=x=>850+(x-1160)*fashionSquareScaleX;
// Move the existing architecture inland, leaving the original Ventura frontage
// in place. A shared translation also carries trim, fixtures and vehicle homes.
export const fashionSquareOffsetZ=-120;
export const fashionSquareZ=z=>z+fashionSquareOffsetZ;
export const fashionSquarePoint=([x,z])=>P([fashionSquareX(x),fashionSquareZ(z)]);
export const fashionSquareBounds=([w,n,e,s])=>B([fashionSquareX(w),fashionSquareZ(n),fashionSquareX(e),fashionSquareZ(s)]);
const X=fashionSquareX,Z=fashionSquareZ,A=fashionSquarePoint,R=fashionSquareBounds;
const rect=b=>F([[b[0],b[1]],[b[2],b[1]],[b[2],b[3]],[b[0],b[3]]].map(P));
const inside=(x,z,b,pad=0)=>x>=b[0]-pad&&x<=b[2]+pad&&z>=b[1]-pad&&z<=b[3]+pad;
const overlap=(y,h,a,b)=>y<b-.015&&y+h>a+.015;
function polygonHas(poly,x,z,margin=0){
 let yes=false;
 for(let i=0,j=poly.length-1;i<poly.length;j=i++){
  const a=poly[i],b=poly[j];
  if((a[1]>z)!==(b[1]>z)&&x<(b[0]-a[0])*(z-a[1])/(b[1]-a[1])+a[0])yes=!yes;
  {const dx=b[0]-a[0],dz=b[1]-a[1],t=Math.max(0,Math.min(1,((x-a[0])*dx+(z-a[1])*dz)/(dx*dx+dz*dz||1)));
   if(Math.hypot(x-a[0]-dx*t,z-a[1]-dz*t)*M<=Math.max(margin,1e-7))return true}
 }
 return yes;
}
// The shortened rear parking strip clears the 101 terminal and keeps the
// existing East Valley street connection. Building depths remain unchanged.
const rearAisle=-375,bounds=B([X(1160),-395,X(2280),Z(480)]),southEntry=P([1360,venturaCenterZ(1360)]),northEntry=P([1490,-360]);
const retainedStorageLot=mcgeesStorage.lotOutline;
const outline=rect(bounds);
const southApproach=B([1342,bounds[3],1378,southEntry[1]-40]),northApproach=B([1472,rearAisle-18,1508,northEntry[1]+18]);
const ferrariX=X(1590),ferrariApron=B([ferrariX-18,Z(338),ferrariX+18,Z(362)]);
export const fashionSquareFerrariParking=F({p:P([ferrariX,Z(350)]),yaw:Math.PI/2,apron:ferrariApron,
 apronOutline:rect(ferrariApron),
 exitRoute:F([[ferrariX,Z(350)],[ferrariX+50,Z(350)],[ferrariX+50,Z(400)],[1360,Z(400)],southEntry].map(P)),
 approachRoute:F([southEntry,[1360,Z(400)],[ferrariX,Z(400)],[ferrariX,Z(370)]].map(P))});
const solids=[],roundSolids=[],roofs=[],slopedRoofs=[];
const solid=(id,b,bottom,top,kind='building',poly=null)=>{
 const s=F({id,bounds:B(b),outline:poly||rect(b),bottom,top,kind});solids.push(s);return s;
};
const supported=s=>{roofs.push(F({id:s.id,bounds:s.bounds,outline:s.outline,height:s.top}));return s};
const mass=(id,b,h,poly=null)=>supported(solid(id,R(b),-.03,h,'building',poly));
const cover=(id,b,bottom,top,kind='canopy',poly=null)=>supported(solid(id,R(b),bottom,top,kind,poly));
const westOutline=F([[1240,-210],[1470,-210],[1470,260],[1266,260],
 ...Array.from({length:11},(_,i)=>{const a=Math.PI/2+i*Math.PI/20;return [1266+Math.cos(a)*26,234+Math.sin(a)*26]})].map(A));
const westAnchor=mass('west-anchor',[1240,-210,1470,260],15.2,westOutline);
const eastAnchor=mass('east-anchor',[1970,-210,2200,260],15.6);
const galleryDefinitions=[
 // The former east/west arms ended at closed anchor walls. Their floor area
 // now belongs to continuous retail wings, whose display fronts face the
 // central court. The real north/south entrance route remains open.
 ['west-retail',[1470,-180,1650,230]],['north-court-west',[1650,-180,1685,-20]],
 ['east-retail',[1790,-180,1970,230]],['north-court-east',[1755,-180,1790,-20]],
 ['south-court-west',[1650,110,1685,230]],['south-court-east',[1755,110,1790,230]]
];
const wings=galleryDefinitions.map(([id,b])=>mass(id,b,8.3));
const court=R([1650,-20,1790,110]),spine=R([1685,-210,1755,260]),gallery=R([1650,10,1790,70]);
const concourse=F([court,R([1685,-210,1755,-20]),R([1685,110,1755,260])]);
const galleryCovers=F([
 cover('north-entry-skylight',[1685,-210,1755,-20],9.0,9.2,'glazing'),
 cover('south-entry-skylight',[1685,110,1755,260],9.0,9.2,'glazing')
]);
const centralRoof=F({id:'court-gabled-skylight',bounds:court,outline:rect(court),axis:'x',edge:10.1,peak:13.4,thickness:.18});
slopedRoofs.push(centralRoof);
const gableHeight=(roof,x,z)=>roof.edge+(roof.peak-roof.edge)*(1-Math.abs((x-(roof.bounds[0]+roof.bounds[2])/2)/((roof.bounds[2]-roof.bounds[0])/2)));
const portalHeaders=F([
 solid('south-entry-header',R([1685,258.8,1755,261.2]),4.2,9.0,'header'),
 solid('north-entry-header',R([1685,-211.2,1755,-208.8]),4.2,9.0,'header')
]);
const diningCanopy=cover('main-entrance-canopy',[1675,260,1765,282],3.65,3.92);
const eastCanopyOutline=F([[2045,260],[2125,260],...Array.from({length:25},(_,i)=>{const a=i*Math.PI/24;return [2085+Math.cos(a)*40,260+Math.sin(a)*16]})].map(A));
const eastCanopy=cover('east-anchor-canopy',[2045,260,2125,276],3.55,3.85,'canopy',eastCanopyOutline);
const westCanopy=cover('west-anchor-canopy',[1312,260,1398,275],3.55,3.85);
for(const [id,xs,z,top] of [['main',[1679,1761],278,3.65],['east',[2064,2106],270,3.55],['west',[1317,1393],272,3.55]])
 for(const [i,x] of xs.entries())solid(id+'-canopy-column-'+i,[X(x)-.18/M,Z(z)-.18/M,X(x)+.18/M,Z(z)+.18/M],0,top,'column');
// Real beams/posts frame the retained entrance spine and central court.
for(const x of [1687,1753])for(const z of [-190,-120,-50,140,210])
 solid('entry-column-'+x+'-'+z,[X(x)-.14/M,Z(z)-.14/M,X(x)+.14/M,Z(z)+.14/M],0,9.0,'column');
for(const [i,p] of [[1652,-18],[1788,-18],[1652,108],[1788,108]].entries())
 solid('court-column-'+i,[X(p[0])-.21/M,Z(p[1])-.21/M,X(p[0])+.21/M,Z(p[1])+.21/M],0,10.1,'column');
const beams=[];
for(const z of [-190,-120,-50,140,210])beams.push(solid('entry-crossbeam-'+z,[X(1685),Z(z)-.10/M,X(1755),Z(z)+.10/M],8.79,9.0,'beam'));
for(const [i,bottom,b] of [[0,15.2,[1270,-170,1295,-145]],[1,15.2,[1405,-100,1430,-75]],
 [2,15.6,[2010,-160,2035,-135]],[3,15.6,[2140,-100,2165,-75]],
 [4,8.3,[1525,-125,1545,-107]],[5,8.3,[1870,-125,1890,-107]],
 [6,8.3,[1525,160,1545,178]],[7,8.3,[1870,160,1890,178]]])solid('roof-equipment-'+i,R(b),bottom,bottom+1.25,'hvac');
for(const volume of [eastAnchor,...wings]){
 const [w,n,e,s]=volume.bounds,t=.20/M;
 for(const [i,b] of [[w,n,e,n+t],[w,s-t,e,s],[w,n,w+t,s],[e-t,n,e,s]].entries())solid(volume.id+'-parapet-'+i,b,volume.top-.03,volume.top+.25,'parapet');
}
// A raised ring and shallow visible basin occupy the fountain's true volumes.
const fountain=F({p:A([1720,45]),radius:5.2,innerRadius:4.7,rim:.62,water:.42});
roundSolids.push(F({id:'court-fountain-ring',p:fountain.p,radius:5.2,innerRadius:4.7,bottom:0,top:.62,kind:'fountain-ring'}),
 F({id:'court-fountain-basin',p:fountain.p,radius:4.7,bottom:0,top:.42,kind:'fountain-water'}),
 F({id:'court-fountain-sculpture',p:fountain.p,radius:.48,bottom:.42,top:2.4,kind:'fountain'}));
const benches=F([[1696,-160],[1744,-110],[1696,-60],[1744,140],[1696,185],[1744,230],[1630,315],[1810,315]].map(A).map((p,i)=>{
 const seat=solid('bench-seat-'+i,[p[0]-1.15/M,p[1]-.33/M,p[0]+1.15/M,p[1]+.33/M],0,.49,'bench');
 const back=solid('bench-back-'+i,[p[0]-1.15/M,p[1]+.27/M,p[0]+1.15/M,p[1]+.35/M],.54,.96,'bench');
 return F({p:P(p),seat,back});
}));
const bollards=F([-1,1].flatMap(side=>Array.from({length:8},(_,i)=>{
 const p=P([X(1720)+(i-3.5)*6,Z(side>0?284:-230)]),r=F({id:'entrance-bollard-'+side+'-'+i,p,radius:.13,bottom:0,top:.92,kind:'bollard'});roundSolids.push(r);return r;
})));
// Set the two rear lamps down the side aisles, clear of long-vehicle turns.
const lights=F([[1172,-200],[2272,-200],[1172,320],[2272,320],[1410,445],[1910,445],[2180,445]].map(p=>p[0]===2272?P([1568,Z(p[1])]):A(p)).map((p,i)=>{
 const r=F({id:'parking-lamp-'+i,p:P(p),radius:.095,bottom:0,top:7.5,kind:'lamp'});roundSolids.push(r);
 return F({p:P(p),head:solid('parking-lamp-head-'+i,[p[0]-.40/M,p[1]-.18/M,p[0]+.40/M,p[1]+.18/M],7.35,7.6,'light')});
}));
const westVerge=(X(1200)+14+X(1240))/2,eastVerge=(X(2250)-14+X(2200))/2;
const planters=F([[westVerge,Z(30)],[eastVerge,Z(40)],[westVerge,Z(300)],[eastVerge,Z(300)],A([1550,438]),A([2010,438])].map((p,i)=>{
 const axis=i<4?'z':'x',rx=(axis==='x'?2.2:.9)/M,rz=(axis==='x'?.9:2.2)/M;
 const s=solid('outer-planter-'+i,[p[0]-rx,p[1]-rz,p[0]+rx,p[1]+rz],0,.66,'planter');return F({p:P(p),axis,solid:s});
}));
// Four interior fan palms share their actual folded triangles with flight and
// headroom queries, so neither leaves nor pots acquire a broad invisible box.
const palmWest=X(1650)+2.3/M,palmEast=X(1790)-2.3/M;
const palms=F([[palmWest,Z(-12)],[palmEast,Z(-12)],[palmWest,Z(102)],[palmEast,Z(102)]].map((p,index)=>{
 const height=6.1+(index%2)*.3,triangles=[];
 const world=v=>P([p[0]+v[0]/M,height+v[1],p[1]+v[2]/M]);
 for(let j=0;j<18;j++){
  const a=j*2.39996,rx=Math.cos(a),rz=Math.sin(a),tx=-rz,tz=rx,tilt=.15+(j%5)*.19,reach=.65+(j%3)*.12;
  const hub=[rx*reach,-.05+tilt*.45,rz*reach],root=[0,-.16,0];
  const blade=(k,r,fold=0)=>{const angle=(k/6-.5)*2.2,side=Math.sin(angle)*1.02*r,away=Math.cos(angle)*1.15*r;
   return [hub[0]+tx*side+rx*away,hub[1]+away*tilt-.45*r*r+fold,hub[2]+tz*side+rz*away]};
  for(let k=0;k<6;k++){const a=blade(k,1),b=blade(k+.5,1,.055),c=blade(k+1,1);triangles.push(F([world(hub),world(a),world(b)]),F([world(hub),world(b),world(c)]))}
  triangles.push(F([world(root),world([hub[0]-.025*tx,hub[1],hub[2]-.025*tz]),world([hub[0]+.025*tx,hub[1],hub[2]+.025*tz])]));
 }
 const stem=F({id:'court-palm-stem-'+index,p:P(p),radius:.16,bottom:.65,top:height,kind:'tree'});
 const pot=F({id:'court-palm-pot-'+index,p:P(p),radius:1.25,bottom:0,top:.65,kind:'pot'});roundSolids.push(stem,pot);
 return F({p:P(p),height,stem,pot,radius:2.1,triangles:F(triangles)});
}));
const signs=F([
 F({id:'main-identity',p:A([1720,261.35]),normal:P([0,1]),width:19.5*fashionSquareScaleX,height:2.1,bottom:5.3,art:'fashion-square'}),
 F({id:'west-anchor-front',p:A([1355,260.25]),normal:P([0,1]),width:24*fashionSquareScaleX,height:2.1,bottom:10.9,art:'west-anchor'}),
 F({id:'west-anchor-side',p:A([1239.75,0]),normal:P([-1,0]),width:27,height:2.2,bottom:10.9,art:'west-anchor'}),
 F({id:'east-anchor-front',p:A([2085,260.25]),normal:P([0,1]),width:22*fashionSquareScaleX,height:2.5,bottom:11.1,art:'east-anchor'}),
 F({id:'east-anchor-side',p:A([2200.25,0]),normal:P([1,0]),width:24,height:2.2,bottom:11.3,art:'east-anchor'})
].map(s=>{
 const [x,z]=s.p,half=s.width/(2*M),thin=.045/M,b=s.normal[0]?[x-thin,z-half,x+thin,z+half]:[x-half,z-thin,x+half,z+thin];
 const occupied=solid(s.id,b,s.bottom,s.bottom+s.height,'sign');return F({...s,...occupied,depth:.09});
}));
// Shallow glazed cases turn the reclaimed wings into visible occupied shops.
// Their true projection is shared by rendering, walking, flight and support.
const shopCategories=F(['FASHION','JEWELRY','BOOKS & MUSIC','FOOTWEAR','ACCESSORIES','OPTICAL','HOME & GIFTS','SPORTS','BEAUTY','TRAVEL']);
const shopfrontDefinitions=[];
for(const x of [1650,1790])for(const z of [-5,20,45,70,95])shopfrontDefinitions.push({p:A([x,z]),normal:P([x===1650?1:-1,0]),width:6.6,court:true});
for(const x of [1685,1755])for(const z of [-165,-95,-35,170,240])shopfrontDefinitions.push({p:A([x,z]),normal:P([x===1685?1:-1,0]),width:8.5,court:false});
const storefronts=F(shopfrontDefinitions.map((s,i)=>{
 const id='display-shop-'+i,depth=.55,n=s.normal,p=s.p,half=s.width/(2*M);
 const front=p[0]+n[0]*depth/M,b=[Math.min(p[0],front),p[1]-half,Math.max(p[0],front),p[1]+half];
 const volume=supported(solid(id,b,0,3.9,'shopfront'));
 return F({...s,id,category:shopCategories[i%shopCategories.length],categoryIndex:i%shopCategories.length,depth,volume});
}));
const pylon=solid('fashion-square-pylon',[X(1810)-8,Z(421),X(1810)+8,Z(429)],0,10.2,'pylon');
const buildings=F([F({id:'west-anchor',name:'West department store',bounds:westAnchor.bounds,outline:westAnchor.outline,volume:westAnchor}),
 F({id:'east-anchor',name:'East department store',bounds:eastAnchor.bounds,outline:eastAnchor.outline,volume:eastAnchor}),
 ...wings.map(s=>F({id:s.id,name:'Fashion Square shops',bounds:s.bounds,outline:s.outline,volume:s}))]);
const path=(id,points,width)=>F({id,points:F(points.map(P)),width});
const drives=F([
 path('mall-perimeter-drive',[[X(1200),rearAisle],[X(2250),rearAisle],A([2250,400]),A([1200,400]),[X(1200),rearAisle]],28),
 path('ventura-entrance',[[1360,southEntry[1]-40],[1360,Z(400)]],36),
 // Broad diagonal arrivals avoid a short right-angle spur against the anchor.
 path('east-valley-entrance',[[1430,rearAisle],northEntry,[X(2250),rearAisle]],36)
]);
const driveRoutes=F([
 F([southEntry,[1360,Z(400)],A([1200,400]),[X(1200),rearAisle],[1430,rearAisle],northEntry].map(P)),
 F([northEntry,[X(2250),rearAisle],A([2250,400]),[1360,Z(400)],southEntry].map(P))
]);
const paths=F([
 path('south-front-walk',[[1270,305],[2190,305]].map(A),24),path('mall-arrival-walk',[[1720,450],[1720,285],[1720,110]].map(A),26),
 path('north-entry-walk',[[X(1720),rearAisle],A([1720,-20])],25)
]);
const walkRoutes=F([
 F([...[[1720,440],[1720,130],[1770,95],[1770,0],[1720,-20]].map(A),P([X(1720),rearAisle])]),
 F([[1675,0],[1765,0],[1765,95],[1675,95],[1675,0]].map(A)),
 F([[1660,-5],[1660,20],[1660,45],[1660,70],[1660,95],[1675,95],[1765,95],[1780,95],[1780,70],[1780,45],[1780,20],[1780,-5]].map(A)),
 F([[1270,305],[2190,305]].map(A))
]);
const parking=F([B([X(1175),bounds[1],X(2265),-345]),R([1175,290,2265,465])]);
const parkingRows=F([F({z:-345,end:-361}),F({z:Z(325),end:Z(341),ferrari:true}),F({z:Z(444),end:Z(428)})]);
const visitorStop=F({id:'fashion-square',name:'Sherman Oaks Fashion Square',directoryName:'Sherman Oaks Fashion Square · mall entrance',
 p:A([1717,315]),target:A([1720,260]),height:0,level:0,pitch:.151675,fov:64,outdoor:true,regional:true,shared:true});
const courtStop=F({id:'fashion-square-court',name:'Fashion Square · skylit court',directoryName:'Fashion Square · skylit court',
 p:A([1720,100]),target:A([1720,35]),height:0,level:0,pitch:.10,fov:78,outdoor:false,regional:true,shared:true});
const mapSurfaces=F([
 F({outline,color:'#bec6a7'}),...parking.map(b=>F({outline:rect(b),color:'#aeb2a7'})),
 ...buildings.map(b=>F({outline:b.outline,color:'#d8d1bb'})),...concourse.map(b=>F({outline:rect(b),color:'#eee5cf'})),
 F({outline:rect(court),color:'#b5d7d2'})
]);
export const fashionSquare=F({id:'fashion-square',name:'Sherman Oaks Fashion Square',bounds,outline,southEntry,northEntry,southApproach,northApproach,
 buildings,concourse,court,spine,gallery,galleryCovers,centralRoof,diningCanopy,eastCanopy,westCanopy,portalHeaders,beams:F(beams),
 solids:F(solids),roundSolids:F(roundSolids),roofs:F(roofs),slopedRoofs:F(slopedRoofs),fountain,benches,bollards,lights,planters,palms,signs,storefronts,shopCategories,pylon,
 drives,driveRoutes,paths,walkRoutes,parking,parkingRows,mapSurfaces,visitorStop,courtStop,ferrariParking:fashionSquareFerrariParking});
export const fashionSquareStops=F([visitorStop,courtStop]);
export const fashionSquareContains=(x,z,margin=0)=>!polygonHas(retainedStorageLot,x,z)&&
 (inside(x,z,bounds,margin)||inside(x,z,southApproach,margin)||inside(x,z,northApproach,margin));
export const fashionSquareReservedAt=(x,z,margin=0)=>fashionSquareContains(x,z,margin+7)||inside(x,z,[1335,bounds[3],1385,southEntry[1]],margin)||inside(x,z,[1465,rearAisle-18,1515,northEntry[1]+18],margin);
export const fashionSquareInside=(x,z,h=0)=>Math.abs(h)<.4&&concourse.some(b=>inside(x,z,b))&&!fashionSquareGroundBlocked(x,z,h);
const solidAt=(s,x,z,margin=0)=>inside(x,z,s.bounds,margin/M)&&polygonHas(s.outline,x,z,margin);
function fixturesAt(x,z,margin=0,vehicle=false){
 return collisionParts(solids,vehicle).filter(s=>solidAt(s,x,z,margin)).concat(collisionParts(roundSolids,vehicle).filter(s=>{
  const r=Math.hypot(x-s.p[0],z-s.p[1])*M;return r<s.radius+margin&&(!s.innerRadius||r>s.innerRadius-margin);
 }));
}
function palmTops(palm,x,z){
 if(Math.hypot(x-palm.p[0],z-palm.p[1])*M>palm.radius)return [];
 const heights=[];
 for(const [a,b,c] of palm.triangles){
  const den=(b[2]-c[2])*(a[0]-c[0])+(c[0]-b[0])*(a[2]-c[2]);if(Math.abs(den)<1e-9)continue;
  const u=((b[2]-c[2])*(x-c[0])+(c[0]-b[0])*(z-c[2]))/den,v=((c[2]-a[2])*(x-c[0])+(a[0]-c[0])*(z-c[2]))/den,w=1-u-v;
  if(u>=0&&v>=0&&w>=0)heights.push(u*a[1]+v*b[1]+w*c[1]);
 }
 return heights;
}
export function fashionSquareGroundBlocked(x,z,y=0,bodyHeight=1.64,margin=.10,vehicle=false){
 if(!fashionSquareContains(x,z,margin/M))return false;
 if(fixturesAt(x,z,margin,vehicle).some(s=>overlap(y,bodyHeight,s.bottom,s.top)))return true;
 for(const roof of slopedRoofs)if(inside(x,z,roof.bounds,margin/M)){const h=gableHeight(roof,x,z);if(overlap(y,bodyHeight,h-roof.thickness,h))return true}
 if(!vehicle&&y+bodyHeight>4.8)for(const palm of palms)if(palmTops(palm,x,z).some(h=>overlap(y,bodyHeight,h-.025,h+.025)))return true;
 return false;
}
export function fashionSquareRoofHeight(x,z){
 if(!fashionSquareContains(x,z))return undefined;
 let height;for(const r of roofs)if(solidAt(r,x,z))height=Math.max(height??-Infinity,r.height);
 for(const r of slopedRoofs)if(inside(x,z,r.bounds))height=Math.max(height??-Infinity,gableHeight(r,x,z));return height;
}
export function fashionSquareHeight(x,z,previous,{vehicle=false,bodyHeight=1.64,margin=vehicle?.035:.10}={}){
 if(!fashionSquareContains(x,z,margin/M)||!Number.isFinite(previous))return undefined;
 const step=vehicle?.56:.46,roof=fashionSquareRoofHeight(x,z);
 if(roof!==undefined&&Math.abs(roof-previous)<=step&&!fashionSquareGroundBlocked(x,z,roof,bodyHeight,margin,vehicle))return roof;
 if(fashionSquareGroundBlocked(x,z,previous,bodyHeight,margin,vehicle))return null;
 return Math.abs(previous)<=step?0:null;
}
export const fashionSquareCameraFixture=(x,z,y=0)=>fashionSquareContains(x,z)&&fixturesAt(x,z).some(s=>(s.kind==='lamp'||s.kind==='light')&&y<s.top+.05);
export function fashionSquareFlightHeight(x,z,{ignoreTrees=false,ignoreStreetFixtures=false,vehicle=false}={}){
 if(!fashionSquareContains(x,z))return undefined;
 let h=0;for(const s of fixturesAt(x,z,0,vehicle))if((!ignoreTrees||s.kind!=='tree')&&(!ignoreStreetFixtures||s.kind!=='lamp'&&s.kind!=='light'))h=Math.max(h,s.top);
 for(const r of slopedRoofs)if(inside(x,z,r.bounds))h=Math.max(h,gableHeight(r,x,z));
 if(!ignoreTrees&&!vehicle)for(const p of palms)for(const top of palmTops(p,x,z))h=Math.max(h,top+.025);
 return h;
}
export function fashionSquareCeiling(x,z,floor=0,{ignoreTrees=false,ignoreStreetFixtures=false,vehicle=false}={}){
 if(!fashionSquareContains(x,z))return Infinity;
 let h=Infinity;for(const s of fixturesAt(x,z,0,vehicle))if((!ignoreTrees||s.kind!=='tree')&&(!ignoreStreetFixtures||s.kind!=='lamp'&&s.kind!=='light')&&s.bottom>floor+.02)h=Math.min(h,s.bottom);
 for(const r of slopedRoofs)if(inside(x,z,r.bounds)){const low=gableHeight(r,x,z)-r.thickness;if(low>floor+.02)h=Math.min(h,low)}
 if(!ignoreTrees&&!vehicle)for(const p of palms)for(const top of palmTops(p,x,z))if(top-.025>floor+.02)h=Math.min(h,top-.025);
 return h;
}
