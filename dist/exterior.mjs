import {buildVenturaJunction} from './ventura-junction.mjs';
import {cornerRadius,roundedCorner} from './ventura-junction-plan.mjs';
import {buildVenturaOfficeCorner} from './ventura-office-corners.mjs';
import {buildRubins,buildVenturaNeighbor} from './ventura-frontage.mjs';
import {buildMotorInn} from './motor-inn.mjs';
import {westLine,westPoint,westStrip,westShift,serviceStreet,freewayDeck} from './freeway-plan.mjs';
import {buildFreeway} from './freeway.mjs';
import {buildRegionalRoads} from './regional-roads.mjs';
import {riverBankNorth,riverBankSouth,riverCenterZ,riverHalfWidth,regionalTerrainBounds} from './regional-roads-plan.mjs';
import {venturaOutline,sepulvedaOutline,venturaPoint,sepulvedaPoint,sepulvedaLine,hayvenhurstRoad,hayvenhurstSignals} from './road-grid.mjs';
import {lowerOpening,parkingDriveCut,parkingDrive} from './lower-plaza-plan.mjs';
import {sepulvedaParking,sepulvedaParkingCut} from './sepulveda-parking-plan.mjs';
import * as T from './vendor/three.module.min.js';
import {overlayDepth} from './render-depth.mjs';
import {buildRobinsonsFront} from './robinsons-front.mjs';
import {buildGalleriaWestSign} from './galleria-branding.mjs';
import {createExteriorTreeGrowth} from './exterior-tree-growth.mjs';
import {buildDistrictPalms} from './district-palms.mjs';
import {buildCourtyardMarriott} from './courtyard-marriott.mjs';
import {buildPioneerChicken} from './pioneer-chicken.mjs';
import {buildLiberaceHouse} from './liberace-house.mjs';
import {buildHayvenhurstRoad} from './hayvenhurst-road.mjs';
import {buildSurfaceStreets} from './surface-streets.mjs';
import {createRoadEraFinish} from './road-era-finish.mjs';
import {clipPrincipalStreetPaint} from './surface-streets-plan.mjs';
import {buildHayvenhurstEstate} from './hayvenhurst-estate.mjs';
import {buildHayvenhurstMemorabilia} from './hayvenhurst-memorabilia.mjs';
import {buildSevenEleven} from './seven-eleven.mjs';
import {buildCastlePark} from './castle-park.mjs';
import {buildLaReina} from './la-reina.mjs';
import {buildHayvenhurstCorners} from './hayvenhurst-corners.mjs';
import {buildGenestaPark} from './genesta-park.mjs';
import {buildEncinoIhop} from './encino-ihop.mjs';
import {buildEncinoMcdonalds} from './encino-mcdonalds.mjs';
import {buildMontanaBank} from './montana-bank.mjs';
import {buildNeighborhoodInfill} from './neighborhood-infill.mjs';
import {buildNorthRetail} from './north-retail.mjs';
import {buildTwentyVideo} from './twenty-video.mjs';
import {buildValleyCollege} from './valley-college.mjs';
import {buildFashionSquare} from './fashion-square.mjs';
import {buildVentura76} from './ventura-76.mjs';
import {buildStCyril} from './st-cyril.mjs';
import {buildMcgeesStorage} from './mcgees-storage.mjs';
import {buildHouseOfBilliards} from './house-of-billiards.mjs';
import {buildBlockbusterVideo} from './blockbuster-video.mjs';
import {buildMulberryPizza} from './mulberry-pizza.mjs';
import {buildCasaDeCadillac} from './casa-de-cadillac.mjs';
import {diningCrosswalk} from './ventura-dining-plan.mjs';
import {buildGelsonsMarket} from './gelsons-market.mjs';
import {buildEncinoCarWash} from './encino-car-wash.mjs';
import {buildMobilStation} from './mobil-station.mjs';
import {buildFireStation} from './fire-station.mjs';
import {buildSepulvedaApartments} from './sepulveda-apartments.mjs';
import {buildHayvenhurstHouse} from './hayvenhurst-house.mjs';
import {buildHayvenhurstRanch} from './hayvenhurst-ranch.mjs';
import {buildHayvenhurstEndHouse} from './hayvenhurst-end-house.mjs';
import {buildHayvenhurstMailbox} from './hayvenhurst-mailbox.mjs';
import {districtPalms} from './district-palms-plan.mjs';
import {buildEasternHouse} from './eastern-house.mjs';
import {buildAirportHouse} from './airport-house.mjs';
import {buildCollettHouse} from './collett-house.mjs';
import {buildNewcastleTowers} from './newcastle-towers.mjs';
import {buildCourtyardApartments} from './courtyard-apartments.mjs';
import {buildVanNuysAirport} from './van-nuys-airport.mjs';
import {buildSepulvedaBasin} from './sepulveda-basin.mjs';
import {buildAnimationStudio} from './animation-studio.mjs';
import {buildImperialRooftop} from './imperial-rooftop.mjs';
import {animationStudio} from './animation-studio-plan.mjs';
import {buildCornerOffice} from './corner-office.mjs';
import {buildIntersectionFurniture} from './intersection-furniture.mjs';
import {buildBusStops} from './bus-stops.mjs';
import {movieVehicleAprons} from './movie-vehicles-plan.mjs';
import {hiddenVehicleAprons} from './hidden-vehicles-plan.mjs';
import {buildExecutiveTower,buildExecutiveGarage} from './valley-executive.mjs';
import {portalHouses,backgroundBuildings} from './district-scenery.mjs';
import {ridgeSegments,ridgeVertex} from './distant-ridge-plan.mjs';
import {buildDistantLandmarks} from './distant-landmarks.mjs';
import {SCALE,RISE,outer} from './plan.mjs';
import {buildNorthArrival} from './north-parking.mjs';
import {paintAnchorStoreSign} from './anchor-store-signs.mjs';
import {boulevard,anchorBounds,anchorWalls,plazaBounds,plazaLink,plazaStairs,plazaNorthStairs,districtBuildings,rectOutline,streetTrees} from './district-plan.mjs';

export function buildExterior({historic=draw=>draw(),modernOnly=()=>{},originalHistoric=draw=>draw(),renovatedHistoric=draw=>draw(),revealHouses=draw=>draw(),protectedMailbox=draw=>draw(),freewayScenery,original,renovated,material,box,panel,beam,cylinder,shape,sign,add,at,quad,cream,trim,wood,black,glow,tiles,snowCaps,treeParents,buildCastleArcade}){
 const roadFinish=createRoadEraFinish(material);material=roadFinish.material;
 const white=material('enamel cladding',0xebe4d4), buff=material('precast limestone',0xcebda6);
 const curb=material('sidewalk concrete',0xd5c8b1),joint=material('pavement seams',0xa79d89);
 const metal=material('streetlight aluminum',0x919d9b,{metalness:.38,roughness:.44});
 const gold=material('traffic paint',0xe5b04b),paint=material('crosswalk paint',0xe7e0cb);
 const bronze=material('bronze mullions',0x524f48,{roughness:.43,metalness:.25});
 const clay=material('planter bricks',0xb79073), green=material('planted strips',0x778363);
 const iron=material('signal housings',0x343d38), scarlet=material('red signal',0xda533b,{emissive:0x8d1d13});
 const goGreen=material('green signal',0x75c49c,{emissive:0x30805b});
 let state=1981;const rnd=()=>((state=Math.imul(state,1664525)+1013904223>>>0)/4294967296);
 const slab=(bounds,top,h,mat)=>{const [w,n,e,s]=bounds;box([(w+e)/2,(n+s)/2],top-h/2,(e-w)*SCALE,h,(s-n)*SCALE,mat)};
 // Each side has a printed face outside the housing. Reversing the endpoints
 // keeps the type upright and allows separate destinations and arrows.
 function signboard(a,b,y,h,front,back=front,style=7){
  const dx=b[0]-a[0],dz=b[1]-a[1],length=Math.hypot(dx,dz);
  const depth=.085,offset=(depth/2+.004)/(length*SCALE);
  const face=(p,side)=>[p[0]-side*dz*offset,p[1]+side*dx*offset];
  panel(a,b,y,h+.038,depth,iron);
  sign(face(a,1),face(b,1),y,h,front,style);
  sign(face(b,-1),face(a,-1),y,h,back,style);
 }
 function canvasMap(w,h,paintFn){const c=document.createElement('canvas');c.width=w;c.height=h;paintFn(c.getContext('2d'),w,h);
  const tex=new T.CanvasTexture(c);tex.colorSpace=T.SRGBColorSpace;tex.anisotropy=4;return tex;}
 const asphaltMap=canvasMap(128,128,(ctx,w,h)=>{
  ctx.fillStyle='#626767';ctx.fillRect(0,0,w,h);
  for(let i=0;i<3300;i++){const v=Math.round(66+rnd()*65);ctx.fillStyle='rgb('+v+','+(v+3)+','+(v+3)+')';ctx.fillRect(rnd()*w,rnd()*h,1,1);}
 });
 asphaltMap.wrapS=asphaltMap.wrapT=T.RepeatWrapping;asphaltMap.repeat.set(.31,.31);
 const asphalt=material('weathered asphalt',0xffffff,{map:asphaltMap});
 const glassMap=canvasMap(256,128,(ctx,w,h)=>{
  const sky=ctx.createLinearGradient(0,0,0,h);sky.addColorStop(0,'#263e4c');sky.addColorStop(.56,'#608192');sky.addColorStop(.79,'#84999a');sky.addColorStop(.81,'#525e57');sky.addColorStop(1,'#343f40');
  ctx.fillStyle=sky;ctx.fillRect(0,0,w,h);
  for(let x=0;x<w;x+=16){ctx.fillStyle='rgba(213,216,194,'+(.025+rnd()*.13)+')';ctx.fillRect(x,0,14,h);}
 });
 const smoked=material('reflective office glass',0xe6dfd4,{map:glassMap,roughness:.3,metalness:.17});
 const dark=material('lobby glazing',0x374651,{roughness:.35,metalness:.20}), sill=material('window shadow reveal',0x70726a);
 function lettering(a,b,y,h,label,{ink='#34342f',face='bold 80px Georgia',paper,wordWidth,anchor}={}){
  const tex=canvasMap(1024,128,(ctx,w,hh)=>{
   if(anchor){paintAnchorStoreSign(ctx,w,hh,anchor.brand,{aspect:Math.hypot(b[0]-a[0],b[1]-a[1])*SCALE/h,caption:anchor.caption});return}
   if(paper){ctx.fillStyle=paper;ctx.fillRect(0,0,w,hh)}
   ctx.fillStyle=ink;ctx.font=face;ctx.textAlign='center';ctx.textBaseline='middle';
   ctx.translate(w/2,hh*.53);
   if(wordWidth){
    ctx.scale(w*wordWidth/ctx.measureText(label).width,1);
    ctx.fillStyle='#ac9e90';ctx.fillText(label,1.6,3);ctx.fillStyle=ink;
   }
   ctx.fillText(label,0,0,w*.95);});
  const mat=new T.MeshBasicMaterial({map:tex,transparent:true,alphaTest:.08,side:T.FrontSide,depthWrite:false,toneMapped:false,...overlayDepth});
  const p=at(a,y),q=at(b,y),g=new T.PlaneGeometry(p.distanceTo(q),h);
  const angle=-Math.atan2(q.z-p.z,q.x-p.x);add(g,mat,p.add(q).multiplyScalar(.5),new T.Quaternion().setFromAxisAngle(new T.Vector3(0,1,0),angle));g.dispose();
 }
 // Separate banks leave a real opening for the shallow concrete river channel.
 const [groundW,groundN,groundE,groundS]=regionalTerrainBounds;
 const eastBank=(bank,side)=>bank.at(-1)[0]>groundE?
  [...bank.filter(p=>p[0]<groundE),[groundE,riverCenterZ(groundE)+side*riverHalfWidth]]:bank;
 const northBank=eastBank(riverBankNorth,-1),southBank=eastBank(riverBankSouth,1);
 shape([[groundW,southBank[0][1]],...southBank,[groundE,groundS],[groundW,groundS]],[lowerOpening,parkingDriveCut,sepulvedaParkingCut],-.19,green);
 shape([[groundW,groundN],[groundE,groundN],...northBank.slice().reverse(),[groundW,northBank[0][1]]],[],-.19,green);
 // Only the western horizon needs fill beyond the river. At the eastern
 // boundary the channel meets gray, undrivable scenery with no green bypass.
 shape(rectOutline([groundW,riverBankNorth[0][1],-1600,riverBankSouth[0][1]]),[],-.19,green);
 const [vn,vs]=boulevard.ventura,[sw,se]=boulevard.sepulveda;
 buildSurfaceStreets({add,at,shape,material,asphalt,buff,paint,gold});
 buildHayvenhurstRoad({shape,panel,box,beam,asphalt,curb,paint,gold,metal,iron,glow});
 // Keep the four pedestrian corners separate so the intersection remains fully open.
 const urbanLots=[[-132,-165,sw,vn],[se,-165,850,vn],[-132,vs,sw,798],[se,vs,850,798]];
 urbanLots.forEach((b,i)=>{
  const [w,n,e,s]=b,d=sepulvedaParking;
  // The entrance reaches the street boundary, so it is a true sidewalk
  // notch rather than a hole touching the polygon's outer edge.
  const outline=i===0?[[w,n],[e,n],[e,d.north],[d.cover,d.north],
   [d.cover,d.south],[e,d.south],[e,s],[w,s]]:rectOutline(b);
  const ring=outline.flatMap((p,j)=>{
   if((p[0]===sw||p[0]===se)&&(p[1]===vn||p[1]===vs)){
    const arc=roundedCorner(outline,j).map(venturaPoint);
    shape([venturaPoint(p),...arc],[],-.111,asphalt);
    for(let k=1;k<arc.length;k++)panel(arc[k-1],arc[k],-.058,.093,.13,buff);
    return arc;
   }
   return [p[1]===vn||p[1]===vs?venturaPoint(p):p];
  });
  shape(ring,i===0?[lowerOpening,parkingDriveCut]:[],-.006,curb);
 });
 const vpanel=(a,b,...rest)=>panel(venturaPoint(a),venturaPoint(b),...rest);
 const spanel=(a,b,...rest)=>{const points=sepulvedaLine(a,b);for(let i=1;i<points.length;i++)panel(points[i-1],points[i],...rest)};
 // Connect the dealer's forecourt and its opposite viewing spot to the
 // existing McGee's and La Reina sidewalks. Their finished paving sits on top.
 for(const [start,z,offset] of [[1282,vn,-6],[1376,vs,6]]){
  shape([[start,z],[1596,z],[1596,z+offset],[start,z+offset]].map(venturaPoint),[],-.041,curb);
 }
 // Expansion joints and concrete gutter on both boulevards.
 for(const z of [vn,vs])for(const [w,e] of [[-132,sw],[se,850]]){
  const dir=z===vn?-1:1;
  const runs=w>=0?[[w,e]]:z===vn?[[w,-94+westShift(z)],[-52+westShift(z),e]]:[[w,-94+westShift(z)],[-78+westShift(z),e]];
  for(const [lo,hi] of runs)vpanel([lo+(lo===se?cornerRadius:0),z+dir*.45],[hi-(hi===sw?cornerRadius:0),z+dir*.45],-.055,.11,.22,buff);
  for(let x=w+8;x<e;x+=10)if(runs.some(([lo,hi])=>x>lo&&x<hi)&&Math.min(Math.abs(x-sw),Math.abs(x-se))>cornerRadius)vpanel([x,z+dir],[x,z+dir*10],.001,.006,.021,joint);
 }
 for(const x of [sw,se])for(const [n,s] of [[-165,vn],[vs,798]]){
  const dir=x===sw?-1:1;
  const d=sepulvedaParking;
  const runs=x===sw&&n===-165?[[-158,-127],[-100,d.north],[d.south,s]]:[[n,s]];
  for(const [lo,hi] of runs)spanel([x+dir*.45,lo===vs?venturaPoint([x,vs+cornerRadius])[1]:lo],[x+dir*.45,hi===vn?venturaPoint([x,vn-cornerRadius])[1]:hi],-.055,.11,.22,buff);
  for(let z=n+8;z<s;z+=10)if(!(x===sw&&z>=d.north&&z<=d.south)&&Math.min(Math.abs(z-vn),Math.abs(z-vs))>cornerRadius+3)
   spanel([x+dir,z],[x+dir*10,z],.001,.006,.021,joint);
 }
 const stripe=(a,b,width,m)=>{
  const points=Math.abs(b[0]-a[0])>=Math.abs(b[1]-a[1])?[venturaPoint(a),venturaPoint(b)]:sepulvedaLine(a,b);
  for(let i=1;i<points.length;i++)for(const [p,q] of clipPrincipalStreetPaint(points[i-1],points[i]))panel(p,q,-.102,.012,width,m);
 };
 for(const z of [566.8,570]){
  const hx=hayvenhurstRoad.centerX;
  stripe([-1598,z],[hx-40,z],.10,gold);stripe([hx+40,z],[425,z],.10,gold);stripe([576,z],[1598,z],.10,gold);
 }
 for(const x of [499.2,502.2]){stripe([x,-1190],[x,490],.10,gold);stripe([x,648],[x,1340],.10,gold)}
 // Continue the same lane spacing west of the mall, leaving both junctions clear.
 for(let x=-900-18*37;x<=1584;x+=37){
  const hx=hayvenhurstRoad.centerX;
  if(x+14>=hx-40&&x<=hx+40||x+14>=422&&x<=581)continue;
  for(const z of [548,588])stripe([x,z],[x+14,z],.13,paint);
 }
 for(let z=-900;z<1340;z+=37)if(z+14<489||z>650)for(const x of [482,521])stripe([x,z],[x,z+14],.13,paint);
 buildVenturaJunction({material,panel,modernOnly,shape,box,beam,cylinder,add,at,canvasMap,metal,iron,paint});

 freewayScenery(()=>{
  // West access street between the mall and the freeway. Interrupt the
  // sidewalk and curb at the west-facing garage mouths.
  const drive=parkingDrive;
  const laneEnd=serviceStreet.south;
  shape(westStrip(-78,-159,-52,laneEnd+1.2),[],.008,asphalt);
  function roadside(a,b,y,h,d,mat){
   const line=westLine(a,b);for(let i=1;i<line.length;i++)panel(line[i-1],line[i],y,h,d,mat);
  }
  for(const [n,s] of [[-158,-128],[-106,drive.start],[drive.apronSouth,laneEnd-3]]){
   shape(westStrip(-52,n,-49.7,s),[],.091,curb);
   roadside([-52,n],[-52,s],.05,.09,.12,buff);
  }
  for(const [n,s] of [[-158,-68],[-29,laneEnd-3]])shape(westStrip(-81,n,-78,s),[],.091,curb);
  for(let z=-145;z<laneEnd-11;z+=27){
   if(z>drive.start-12&&z<drive.apronSouth||z< -105&&z> -134)continue;
   roadside([-65,z],[-65,z+9],.017,.01,.10,gold);
  }
  panel(westPoint([-64.4,-151]),westPoint([-53,-151]),.022,.012,.30,paint);
  panel(westPoint([-77,laneEnd-4]),westPoint([-65.6,laneEnd-4]),.022,.012,.30,paint);
  box(westPoint([-83,-148]),1.42,.075,2.84,.075,metal);
  signboard(westPoint([-92,-148]),westPoint([-74,-148]),2.58,.45,'GALLERIA LANE');
  // The southern blade formerly stood in the Ventura on-ramp. Mount it
  // along the retaining wall, clear of both the ramp and Galleria Lane.
  const laneSignX=freewayDeck.east+.55,laneSignZ=laneEnd-18;
  signboard(westPoint([laneSignX,laneSignZ+9]),westPoint([laneSignX,laneSignZ-9]),2.58,.45,'GALLERIA LANE');
  slab([-52,-128,-48,-106],.021,.020,curb);
  panel([-49,-128],[-49,-106],3.23,.57,.17,iron);
  sign([-49.35,-128],[-49.35,-106],3.23,.49,'NORTH PARKING',7);
  panel([drive.west,drive.cover+.5],[drive.east,drive.cover+.5],.16,.57,.17,iron);
  sign([drive.west,drive.cover+.87],[drive.east,drive.cover+.87],.16,.49,'LOWER PARKING',7);
  for(const [z,caption] of [[-103,'NORTH PARKING'],[drive.apronSouth+3,'LOWER PARKING']]){
   box(westPoint([-49,z]),1.12,.09,2.24,.09,metal);
   signboard(westPoint([-53,z]),westPoint([-45,z]),2.03,.42,caption+'  →','←  '+caption);
  }
 });
 historic(()=>{
 // Ground-level Robinson's vestibule and the projecting, mostly solid white frontage.
 const roof=3*RISE+.95;
 shape(rectOutline(anchorBounds),[],.004,tiles);
 slab(anchorBounds,roof,.50,white);slab(anchorBounds,4.48,.16,cream);
 for(const [a,b] of anchorWalls){
  if(a[1]===501&&b[1]===501)continue;
  panel(a,b,roof/2,roof,.34,white);
 }
 // The directory drawings terminate at the department store, where the shell continues.
 panel([187,425],[213,425],(roof+3.65)/2,roof-3.65,.34,white);
 for(const [w,e] of [[55,173],[224,301]])panel([w,501],[e,501],roof/2,roof,.40,white);
 panel([173,501],[224,501],(roof+12.0)/2,roof-12.0,.40,white);
 for(const [w,e] of [[173,193],[207,224]])panel([w,501],[e,501],1.65,3.3,.15,dark);
 panel([173,501],[224,501],7.2,7.95,.18,smoked);
 // Triangular spandrels follow the sloping jambs of the Robinson's glass entry.
 for(const [a,b,c] of [[[173,3.32],[181,3.32],[173,11.2]],[[218,11.2],[224,11.2],[224,3.32]]]){
  const va=at([a[0],501.45],a[1]),vb=at([b[0],501.45],b[1]),vc=at([c[0],501.45],c[1]);
  quad([va,vb,vc,vc],white);
 }
 for(const xx of [174,184,195,206,217])beam([xx,501.45],3.28,[xx+5.3,501.45],11.16,.075,trim,true);
 panel([173,501.5],[224,501.5],7.16,.08,.09,trim);
 for(const xx of [174,184,193,207,216,224])box([xx,501.3],1.64,.13,3.28,.16,trim);
 panel([173,501.4],[224,501.4],3.3,.16,.22,trim);
 for(const [w,e] of [[58,173],[224,299]])for(const y of (e===299?[4.1,12.26]:[4.1,12.26,14.8]))panel([w,501.68],[e,501.68],y,.055,.08,buff);
 slab([223,498,300,505],11.85,6.75,white);
 lettering([232.14,502.12],[292.86,502.12],13.49,2.49,'Robinson’s',{ink:'#332e2c',face:'italic bold 107px Georgia, serif',wordWidth:.76});
 // The freeway side identifies the southern department store directly on its
 // west wall. North-to-south endpoints face the lettering toward Galleria Lane.
 lettering([54.40,434],[54.40,492],12.3,2.9,'Robinson’s',{ink:'#171717',face:'italic bold 107px Georgia, serif',wordWidth:.88});
 buildGalleriaWestSign({canvasMap,add,at,wall:[outer[2][0],outer[2].at(-1)],rise:RISE});
 for(const [z,half,y] of [[430,12,3.05],[495,11,3.00]]){
  signboard([200-half,z],[200+half,z],y,.55,'GALLERIA  •  ATRIUM','VENTURA BOULEVARD',1);
  for(const x of [201-half,199+half])beam([x,z],y+.29,[x,z],4.33,.022,bronze);
 }
 buildRobinsonsFront({renovated:renovatedHistoric,material,box,beam,cylinder,add,at,canvasMap,wood,trim,metal,iron,black,glow,cream,white,buff});
 // The raised plaza joins the mall's second level, with stairs to Ventura at
 // the south and a second flight down toward the north parking east apron.
 for(const r of [plazaBounds,plazaLink])slab(r,RISE,RISE+.02,buff);
 for(let i=0;i<26;i++){
  const [w,n,e,s]=plazaStairs,z0=n+(s-n)*i/26,z1=n+(s-n)*(i+1)/26;
  const h=RISE*(1-i/26);slab([w,z0,e,z1],h,h+.02,curb);panel([w,z1],[e,z1],h-.035,.06,.06,trim);
 }
 for(const x of [309,321.5,334]){beam([x,462],RISE+.92,[x,501],.92,.042,trim);
  for(const f of [0,.33,.66,1]){const p=[x,462+39*f],h=RISE*(1-f);beam(p,h,p,h+.92,.035,trim);}}
 const {bounds:[nw,nn,ne,ns],steps:northSteps}=plazaNorthStairs;
 for(let i=0;i<northSteps;i++){
  const z0=nn+(ns-nn)*i/northSteps,z1=nn+(ns-nn)*(i+1)/northSteps,h=RISE*(i+1)/northSteps;
  slab([nw,z0,ne,z1],h,h+.02,curb);panel([nw,z0],[ne,z0],h-.035,.06,.06,trim);
 }
 for(const x of [nw,ne]){
  beam([x,nn],.92,[x,ns],RISE+.92,.042,trim);
  for(const f of [0,.25,.5,.75,1]){const p=[x,nn+(ns-nn)*f],h=RISE*f;beam(p,h,p,h+.92,.035,trim);}
 }
 for(const [a,b] of [[[305,176],[305,196]],[[305,212],[305,462]],[[340,176],[340,462]],[[305,176],[nw,176]],[[ne,176],[340,176]],[[305,462],[309,462]],[[334,462],[340,462]],[[279.9,210],[305,212]],[[274.4,198],[305,196]]])panel(a,b,RISE+.40,.81,.21,cream);
 for(let z=250;z<=430;z+=55){
  for(const x of [309,336]){cylinder([x,z],RISE+.32,.51,.62,clay,true);cylinder([x,z],RISE+.64,.45,.07,green,true);}
  beam([311,z+6],RISE,[311,z+6],RISE+2.4,.055,metal);cylinder([311,z+6],RISE+2.61,.22,.42,glow,true);
 }
 });
 // A few full-height office masses communicate the different corners of the junction.
 function office(b){
  const [w,n,e,s]=b.bounds,floors=b.floors;
  const tower=b.id==='imperial',fh=tower?3.10:3.63;
  const lobby=[w+3,n+3,e-3,s-3];
  if(b.id==='corner'){
   buildCornerOffice({box,panel,shape,white,dark,bronze,curb,glow});
  }else if(tower){
   // Keep the bank tower intact above a real south-facing studio entrance.
   // The closed north and side portions no longer fill the walkable room.
   const [rw,rn,re]=animationStudio.room;
   for(const bounds of [[lobby[0],lobby[1],lobby[2],rn],
    [lobby[0],rn,rw,lobby[3]],[re,rn,lobby[2],lobby[3]]])
    slab(bounds,fh,.98*fh,dark);
   buildAnimationStudio({material,box,panel,beam,cylinder,shape,sign,add,at,renovatedHistoric});
  }else if(b.id==='middle'){
   const d=sepulvedaParking;
   // Preserve the upper office floors over the driveway while opening the
   // ground-floor mass through to the ramp's covered section.
   for(const bounds of [[lobby[0],lobby[1],d.cover,lobby[3]],
    [d.cover,lobby[1],lobby[2],d.north],[d.cover,d.south,lobby[2],lobby[3]]])
    slab(bounds,fh,.98*fh,dark);
  }else slab(lobby,fh,.98*fh,dark);
  for(const z of [n+2,s-2])for(let x=w+3;x<e;x+=19){
   // The studio front already has mullions and a clear doorway. Do not place
   // the bank's generic ground-floor columns inside that room or entrance.
   if(tower&&z===s-2&&x>animationStudio.room[0]&&x<animationStudio.room[2])continue;
   box([x,z],fh/2,.43,fh,.45,white);
  }
  for(let f=1;f<floors;f++){
   const y=f*fh;slab(b.bounds,y+.52,.72,white);
   slab([w+.6,n+.6,e-.6,s-.6],y+fh-.22,fh-.73,smoked);
   for(const z of [n,s])for(let x=w+5;x<e;x+=13)box([x,z],y+fh*.52,.085,fh-.68,.12,bronze);
   if(!tower)slab(b.bounds,y+1.22,.74,white);
  }
  slab(b.bounds,floors*fh,.62,white);
  if(snowCaps)shape(rectOutline(b.bounds),[],floors*fh+.015,snowCaps);
  if(tower)lettering([w+9,s+.2],[e-9,s+.2],floors*fh-.3,1.9,'I M P E R I A L   B A N K',{face:'bold 76px Georgia'});
  if(tower){
   const service=[w+8,n+11,w+(e-w)*.43,n+(s-n)*.48];
   slab(service,floors*fh+1.08,1.08,sill);
   if(snowCaps)shape(rectOutline(service),[],floors*fh+1.095,snowCaps);
   buildImperialRooftop({canvasMap,material,slab,box,panel,beam,cylinder,shape,sign,add,at,quad,snowCaps});
  }
 }
 for(const b of districtBuildings){
  const draw=['corner','middle','north-office','may','rubins'].includes(b.id)?historic:fn=>fn();
  draw(()=>{
  if(b.id==='courtyard-marriott'){
   buildCourtyardMarriott({box,panel,shape,sign,canvasMap,material,add,at,white,buff,curb,dark,bronze,asphalt,snowCaps});return;
  }
  if(b.id==='pioneer-chicken'){
   buildPioneerChicken({canvasMap,material,slab,box,panel,beam,shape,add,at,quad,white,curb,dark,bronze,asphalt,paint,snowCaps});return;
  }
  if(b.id==='liberace-house'){
   buildLiberaceHouse({canvasMap,material,slab,box,panel,beam,cylinder,shape,sign,add,at,quad,white,curb,dark,bronze,asphalt,paint,green,wood,black,snowCaps});return;
  }
  if(b.id==='hayvenhurst-estate'){
   const kit={canvasMap,material,slab,box,panel,beam,cylinder,shape,sign,add,at,quad,white,curb,dark,bronze,asphalt,paint,green,wood,black,snowCaps};
   buildHayvenhurstEstate(kit);buildHayvenhurstMemorabilia(kit);return;
  }
  if(b.id==='seven-eleven'){
   buildSevenEleven({canvasMap,material,slab,box,panel,shape,add,at,white,curb,bronze,asphalt,paint,snowCaps});return;
  }
  if(b.id==='castle-park')return; // The complete enterable park is built below.
  if(b.id==='fire-station-88')return; // The station exterior and forecourt are built below.
  if(b.id==='sepulveda-apartments'||b.id==='hayvenhurst-house'||b.id==='hayvenhurst-ranch'||b.id==='hayvenhurst-end-house'||b.id==='twenty-video'||b.id==='eastern-house'||b.id==='airport-house'||b.id==='airport-back-house'||b.id==='collett-house'||b.id==='newcastle-towers'||b.id==='courtyard-apartments')return; // Dedicated shared exteriors below.
  if(b.id==='motor-inn-wing')return; // Drawn with the motor inn and its covered court entrance.
  if(b.id==='motor-inn-777'){
   buildMotorInn({canvasMap,material,slab,box,beam,panel,add,at,quad,iron,white,wood,curb,dark,paint});return;
  }
  if(b.id==='valley-executive'){
   buildExecutiveTower(b,{material,canvasMap,add,at,shape,panel,box,lettering,trim,snowCaps,modernOnly});return;
  }
  if(b.id==='executive-garage'){
   buildExecutiveGarage(b,{material,at,shape,panel,box,quad,beam,sign,lettering,snowCaps});
   return;
  }
  if(b.id==='ventura-commercial'){buildVenturaNeighbor(b,{slab,shape,box,panel,material,smoked,buff,trim,dark,curb});return}
  if(b.id==='rubins'){buildRubins({canvasMap,material,slab,box,beam,add,at,quad,iron,trim,dark,curb});return}
  if(b.id==='may'||b.id==='north-garage'){
   buildNorthArrival(b.id,{sign,signboard,at,quad,beam,slab,box,panel,cylinder,lettering,material,white,buff,curb,iron,asphalt,paint,gold,glow,bronze,smoked,wood,tiles,cream,metal,rise:RISE});
   if(b.id==='may')lettering([-17.08,-35],[-17.08,44],11.8,3.1,'May Company',{ink:'#171717',face:'bold 96px Arial, sans-serif',wordWidth:.90});
   return;
  }
  if(['valley','union','valley-garage'].includes(b.id)){
   buildVenturaOfficeCorner(b.id,{material,canvasMap,add,at,slab,shape,panel,box,beam,cylinder,quad,lettering,snowCaps});
   return;
  }
  office(b);
  });
 }
 // Small flat parking aprons keep the movie vehicles clear of surrounding
 // buildings and pedestrian routes. They add no new collision obstacles.
 for(const bounds of [...movieVehicleAprons,...hiddenVehicleAprons]){
  shape(rectOutline(bounds),[],.009,asphalt);
  const [w,n,e,s]=bounds;
  for(const x of [w+2,e-2])panel([x,n+3],[x,s-3],.015,.012,.085,paint);
  panel([w+2,s-3],[e-2,s-3],.015,.012,.085,paint);
 }
 historic(()=>{
 // The pylon outside the corner office is visible in contemporary imagery.
 const poleBlue=material('galleria violet',0x34427d),poleRed=material('pylon coral',0xc24c37),yellow=material('pylon ochre',0xf1aa3d);
 // Both street-facing panels sit proud of the case. The thinner, side-mounted
 // uprights and their crossarms stay strictly between the two lettered planes.
 const bladeCenter=[438,503],bladeYaw=Math.PI/6,bladeWidth=8.10,bladeHeight=3.48;
 const bladePoint=(u,v)=>[bladeCenter[0]+(Math.cos(bladeYaw)*u+Math.sin(bladeYaw)*v)/SCALE,
  bladeCenter[1]+(-Math.sin(bladeYaw)*u+Math.cos(bladeYaw)*v)/SCALE];
 box(bladePoint(-4.62,0),5.18,.52,10.36,.32,poleBlue,bladeYaw);
 box(bladePoint(-5.04,0),3.93,.20,7.86,.21,poleRed,bladeYaw);
 for(const y of [4.96,6.84])box(bladePoint(-4.20,0),y,1.40,.15,.19,bronze,bladeYaw);
 const signHeight=5.90,caseDepth=.58;
 box(bladeCenter,signHeight,bladeWidth+.16,bladeHeight+.16,caseDepth,yellow,bladeYaw);
 const streetFace=canvasMap(1280,512,(g,w,h)=>{
  g.fillStyle='#efb248';g.fillRect(0,0,w,h);
  g.strokeStyle='#ac5036';g.lineWidth=8;g.strokeRect(11,11,w-22,h-22);
  g.fillStyle='#482534';g.textAlign='center';g.textBaseline='alphabetic';
  g.font='bold 124px Arial';g.fillText('Sherman Oaks',w/2,164,w*.90);
  g.font='bold 278px Georgia';g.fillText('Galleria',w/2,425,w*.93);
 });
 const faceMat=new T.MeshBasicMaterial({map:streetFace,toneMapped:false});
 const faceGeo=new T.PlaneGeometry(bladeWidth,bladeHeight);
 for(const side of [-1,1]){
  const turn=new T.Quaternion().setFromAxisAngle(new T.Vector3(0,1,0),bladeYaw+(side===1?0:Math.PI));
  add(faceGeo,faceMat,at(bladePoint(0,side*(caseDepth/2+.012)),signHeight),turn);
 }
 faceGeo.dispose();
 });
 // Trees give the sidewalk scale. Crowns use seeded lobes in a single material batch.
 const bark=material('street tree bark',0x6f6354);
 const greens=[0x3a5844,0x526b46,0x5e774b,0x748653].map((v,i)=>material('street crown '+i,v));
 const treeGrowth=createExteriorTreeGrowth({parents:treeParents,at,bark,greens});
 const crown=new T.IcosahedronGeometry(1,1),q=new T.Quaternion(),ellipsoid=(p,y,scale,mat)=>add(crown,mat,at(p,y),q,new T.Vector3(...scale));
 function shade(p,y,w,d){
  const mat=shade.material||(shade.material=material('canopy shade',0xa99e87));
  const g=new T.CircleGeometry(1,24);g.rotateX(-Math.PI/2);add(g,mat,at(p,y),q,new T.Vector3(w,1,d));g.dispose();
 }
 historic(()=>{
 // Globe clusters, trees and benches line the public second-story promenade.
 for(const z of [193,238,291,345,398,447]){
  const x=z%2?332:309,mid=[x,z];
  cylinder(mid,RISE+.32,.64,.64,clay,true);cylinder(mid,RISE+.65,.55,.06,green,true);
  treeGrowth.tree('historic',mid,RISE+.6,tree=>{
   tree.cylinder(mid,RISE+1.6,.09,2.0);
   for(let j=0;j<12;j++){
    const a=j*2.4,rr=.45+rnd()*.44;
    const tip=[x+Math.cos(a)*rr*2.8,z+Math.sin(a)*rr*2.8];
    if(j<4)tree.beam(mid,RISE+1.9,tip,RISE+3.4,.056);
    tree.crown(tip,RISE+3.12+rnd()*.95,[.7+rnd()*.27,.64+rnd()*.52,.75+rnd()*.24],j%4);
   }
  });
  const bp=[x===332?309:336,z-7];
  box(bp,RISE+.42,.56,.13,1.7,wood);box(bp,RISE+.19,.27,.38,1.2,bronze);
 }
 for(const z of [195,256,311,366,421]){
  const p=[335,z];beam(p,RISE,p,RISE+2.85,.06,metal);
  for(const side of [-1,1]){const end=[335+side*1.1,z];beam(p,RISE+2.28,end,RISE+2.53,.042,metal);ellipsoid(end,RISE+2.75,[.21,.23,.21],glow);}
  ellipsoid(p,RISE+3.04,[.24,.27,.24],glow);
 }
 });
 for(const [x,z] of streetTrees){
  const classic=x<463&&z> -49&&z<529,draw=classic?historic:fn=>fn();
  draw(()=>{
  shade([x+1,z-1],.005,2.05,1.8);slab([x-3,z-3,x+3,z+3],.010,.018,green);const h=3.35+rnd()*.8;
  treeGrowth.tree(classic?'historic':'shared',[x,z],0,tree=>{
   tree.cylinder([x,z],h/2,.17,h);
   for(let j=0;j<10;j++){const a=j*2.4,rr=.6+rnd(),p=[x+Math.cos(a)*rr*3.2,z+Math.sin(a)*rr*3.2];
    const cy=h+.35+rnd()*1.85;if(j<4)tree.beam([x,z],h*.64,p,cy,.077);
    tree.crown(p,cy,[1.05+rnd()*.66,1.1+rnd()*.67,1.1+rnd()*.56],j%4);
    for(let twig=0;twig<4;twig++){const az=twig*1.57+j,tip=[p[0]+Math.cos(az)*2.35,p[1]+Math.sin(az)*2.35];
     tree.crown(tip,cy+.40+rnd()*.32,[.48+rnd()*.29,.48+rnd()*.3,.55+rnd()*.31],(j+twig)%4);}}
  });
  });
 }
 treeGrowth.finish();
 buildDistrictPalms({parent:treeParents.shared,at,palms:districtPalms.filter(p=>p.zone!=='hayvenhurst-house')});
 buildDistrictPalms({parent:treeParents.hayvenhurst||treeParents.shared,at,palms:districtPalms.filter(p=>p.zone==='hayvenhurst-house')});
 // The long view out of the west portal ends on a small residential block.
 // Reuse the street materials, with a few simple rooflines and tree crowns.
 freewayScenery(()=>{
  shape(rectOutline([-565,-180,-300,-158]),[],.018,asphalt);
  for(const {x,z,height:h,width:w} of portalHouses){
   const d=12,ridge=h+1.25,gable=z< -169?1:-1;
   slab([x-w/2,z-d,x+w/2,z+d],h,h,buff);
   for(const side of [-1,1]){
    const eave=z+side*(d+2);
    const pts=[at([x-w/2-1,eave],h),at([x+w/2+1,eave],h),at([x+w/2+1,z],ridge),at([x-w/2-1,z],ridge)];
    quad(side===1?pts:pts.reverse(),clay);
    if(snowCaps)quad(pts.map(p=>p.clone().add(new T.Vector3(0,.015,0))),snowCaps);
   }
   for(const dx of [-.26,0,.26])box([x+dx*w,z+gable*(d+.16)],h*.50,1.45,1.10,.12,smoked);
   for(const side of [-1,1]){
    const tree=[x+w*.52,z+side*9];cylinder(tree,2.1,.13,4.2,bark);
    ellipsoid(tree,4.4,[2.05,2.45,2.1],greens[side===1?2:0]);
   }
  }
 });
 crown.dispose();
 for(const {x,z,dx,dz} of hayvenhurstSignals){
  const p=[x,z],span=31,blade=t=>[x+dx*t,z+dz*t],tip=blade(span),elbow=blade(span*.30);
  beam(p,0,p,5.9,.104,metal);beam(p,4.55,elbow,5.48,.12,metal,true);beam(elbow,5.48,tip,5.73,.10,metal,true);
  for(const k of [.76,1]){
   const h=blade(span*k);box(h,5.14,.47,1.2,.46,iron);
   for(let j=0;j<3;j++)box([h[0]-dz*.78,h[1]+dx*.78],5.48-j*.34,.25,.23,.10,j===(dx?0:2)?(dx?scarlet:goGreen):black,dx?0:Math.PI/2);
  }
  signboard(blade(.24),blade(12.24),4.1,.48,dx?'Ventura Blvd':'Hayvenhurst Ave');
 }
 for(const [x,z] of [[148,524],[266,615],[381,524],[555,275],[451,152],[699,615]]){
  const shift=z>500?venturaPoint:point=>point;
  const p=shift([x,z]),a=shift([x+5,z+6]),b=shift([x+7,z+8]);beam(p,0,p,6.6,.09,metal);beam(p,6.6,a,7.18,.075,metal);beam(a,7.18,b,7.2,.07,metal);box(b,7.12,.58,.18,.32,sill);
 }
 // All developed eras share these sidewalk props; the whole surroundings
 // group is hidden during the 1880s. The lamps reuse the warm fixture material.
 historic(()=>buildBusStops({material,box,beam,add,at,SCALE}));
 buildIntersectionFurniture({material,box,beam,cylinder,add,at,metal,iron,glow});
 const castleDetails=buildCastlePark({material,box,panel,beam,cylinder,shape,add,at,canvasMap,asphalt,paint,curb,black,trim,glow,snowCaps,buildCastleArcade});
 const laReinaDetails=buildLaReina({material,box,panel,beam,cylinder,shape,add,at,canvasMap,original,renovated});
 buildHayvenhurstCorners({material,box,panel,beam,cylinder,shape,add,at,canvasMap});
 const boulevardKit={material,box,panel,beam,cylinder,shape,add,at,quad,canvasMap,historic,modernOnly,original,renovated,originalHistoric,renovatedHistoric,snowCaps};
 buildGenestaPark(boulevardKit);
 buildEncinoIhop(boulevardKit);
 buildEncinoMcdonalds(boulevardKit);
 buildMontanaBank(boulevardKit);
 buildNeighborhoodInfill(boulevardKit);
 buildNorthRetail(boulevardKit);
 buildTwentyVideo(boulevardKit);
 buildValleyCollege(boulevardKit);
 buildFashionSquare(boulevardKit);
 buildSepulvedaApartments(boulevardKit);
 revealHouses(()=>{
  buildHayvenhurstHouse(boulevardKit);
  buildHayvenhurstRanch(boulevardKit);
  buildHayvenhurstEndHouse(boulevardKit);
 });
 protectedMailbox(()=>buildHayvenhurstMailbox(boulevardKit));
 buildEasternHouse(boulevardKit);
 buildAirportHouse(boulevardKit);
 buildCollettHouse(boulevardKit);
 buildNewcastleTowers(boulevardKit);
 buildCourtyardApartments(boulevardKit);
 buildVanNuysAirport(boulevardKit);
 const basinDetails=buildSepulvedaBasin(boulevardKit);
 buildStCyril(boulevardKit);
 buildMcgeesStorage(boulevardKit);
 buildHouseOfBilliards(boulevardKit);
 buildBlockbusterVideo(boulevardKit);
 buildMulberryPizza(boulevardKit);
 buildCasaDeCadillac(boulevardKit);
 buildVentura76(boulevardKit);
 for(const [a,b] of diningCrosswalk)panel(a,b,-.095,.012,.16,paint);
 buildGelsonsMarket({material,box,panel,beam,cylinder,shape,add,at,canvasMap});
 buildEncinoCarWash({material,box,panel,beam,cylinder,shape,add,at,canvasMap});
 buildMobilStation({canvasMap,material,slab,box,panel,beam,cylinder,shape,add,at,white,curb,metal,dark,asphalt,paint,snowCaps});
 buildFireStation({material,box,panel,beam,cylinder,shape,add,at,canvasMap,asphalt,paint,curb,black,trim,glow,snowCaps});
 freewayScenery(()=>buildFreeway({add,slab,box,panel,beam,shape,at,quad,sign,asphalt,curb,buff,joint,iron,metal,gold,paint,glow,green,clay,scarlet,bronze,original,renovated}));
 freewayScenery(()=>buildRegionalRoads({add,shape,quad,at,box,panel,beam,material,sign,asphalt,curb,buff,paint,gold,iron,metal,green}));
 // Background frontage and ridge profiles provide depth past the walkable block.
 for(const {bounds:[x0,z0,x1,z1],height:h} of backgroundBuildings){
  slab([x0,z0,x1,z1],h,h,clay);
  slab([x0-1,z0-1,x1+1,z1+1],h+.12,.35,white);
  if(snowCaps)shape(rectOutline([x0-1,z0-1,x1+1,z1+1]),[],h+.135,snowCaps);
  panel([x0+3,z0-.5],[x1-3,z0-.5],1.83,2.11,.18,smoked);
  panel([x0+3,z1+.5],[x1-3,z1+.5],1.83,2.11,.18,smoked);
 }
 // Low layers of foothills close the long views beyond the modeled blocks.
 const hills=[0xa5b2a0,0x929e8e,0x858f76].map((v,i)=>material('distant ridgeline '+i,v,{side:T.DoubleSide}));
 for(let layer=0;layer<3;layer++){
  const points=[];
  for(let i=0;i<=ridgeSegments;i++){
   const {p,height}=ridgeVertex(layer,i);points.push([at(p,height),at(p,-3)]);
  }
  for(let i=1;i<points.length;i++)quad([points[i-1][0],points[i][0],points[i][1],points[i-1][1]],hills[layer]);
 }
 buildDistantLandmarks({material,box,cylinder,beam});
 return {setTreeGrowth:treeGrowth.setTreeGrowth,setEra:era=>{roadFinish.setEra(era);castleDetails.setEra(era);laReinaDetails.setEra(era)},castlePark:castleDetails,
  setBasinSnow:basinDetails.setSnow,basinStats:basinDetails.stats};
}
