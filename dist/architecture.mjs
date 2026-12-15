import {paintCanvas} from './mobile-graphics.mjs';
import {buildFilmShopping} from './film-shopping.mjs';
import {buildFilmReflections} from './film-reflections.mjs';
import {buildFilmPhones} from './film-phones.mjs';
import {buildFilmCurios} from './film-curios.mjs';
import {buildFilmTempest} from './film-tempest.mjs';
import {createFilmKit} from './film-kit.mjs';
import {buildRoofWalk,roofPlan} from './roof-walk.mjs';
import {skylightTriangles,skylightFraming} from './skylight-plan.mjs';
import {buildSecurityShowroom} from './security-showroom.mjs';
import {buildHistoryWall} from './history-wall.mjs';
import {buildWindowBooth,isBoothWindow} from './window-booth.mjs';
import {buildAuditorium} from './auditorium.mjs';
import {pacificAuditorium} from './plan.mjs';
import * as T from './vendor/three.module.min.js';
import {cacheStaticTransform} from './static-transform.mjs';
import {indexExactGeometry} from './geometry-index.mjs';
import {Float32Builder,consumeFloat32} from './geometry-buffers.mjs';
import {overlayDepth} from './render-depth.mjs';
import {cabinetArtFor} from './arcade-art.mjs';
import {castleArcadeBounds,castleArcadeFloor,castleArcadeCabinets,castleArcadeFeatures} from './castle-arcade-plan.mjs';
import {polishedStone,courtReflection,rustCarpet,benchTimber} from './atrium-finishes.mjs';
import {joinedFloorTrim,unionFloorTrim,originalFloorTrim} from './storefront-floor-trim.mjs';
import {createShopSigns,storefrontTreatment} from './shop-signs.mjs';
import {paintAnchorStoreSign} from './anchor-store-signs.mjs';
import {resolveStorefrontPresentation} from './storefront-sign-placement.mjs';
import {createFoodCounterDetails} from './food-counter-details.mjs';
import {foodCourtTables,foodCourtPlanters} from './food-court-plan.mjs';
import {buildRenovatedFoodCourt} from './renovated-food-court.mjs';
import {createFavoriteDisplays,hasWindowEraChange} from './store-windows.mjs';
import {hasStockEraChange,stockFor} from './store-stock.mjs';
import {hasTenantEraChange} from './retail-tenants.mjs';
import {createWindowMerchandise} from './window-merchandise.mjs';
import {buildPacificTheater} from './pacific-theater.mjs';
import {buildLowerPlaza} from './lower-plaza.mjs';
import {lowerOpening,lowerEscalatorPoint,modernLowerClosure} from './lower-plaza-plan.mjs';
import {buildCanyonCabinet} from './canyon-cabinet.mjs';
import {buildFelixPinballCabinet} from './felix-pinball-cabinet.mjs';
import {buildTimeOutRoom} from './time-out-room.mjs';
import {buildExterior} from './exterior.mjs';
import {robinsonsStairs} from './robinsons-stairs-plan.mjs';
import {buildRobinsonsStairs} from './robinsons-stairs.mjs';
import {isHayvenhurstRevealed,setHayvenhurstRevealed as setHayvenhurstRevealState} from './hayvenhurst-reveal.mjs';
import {createValleyTributes} from './valley-tributes.mjs';
import {buildBillboards} from './billboards.mjs';
import {buildModernGalleria} from './modern-galleria.mjs';
import {createDistantNeighborhood} from './distant-neighborhood.mjs';
import {buildScatteredHouses} from './scattered-houses.mjs';
import {createBarrysCars} from './barrys-cars.mjs';
import {world,grid,SCALE,RISE,outer,mallWalls,holes,groundCourtOutline,blocks,blocksForEra,inside,stairPoint,northPier,flights,flightPoint,halfLandings,bridgeRims,landings,liftDock,floorEscalatorDocks,nearEscalatorDock,nearNorthStairAccess,escalatorEnds,escalatorPoint,isDeck,lookouts,treadHeight,shopFace,retailRooms,courtBenches,arcadeCabinetsForEra,arcadeForEra,isArcadeBlock,liftCenter,suiteName,arcade,cinema,cinemaEntrance,backWalls} from './plan.mjs';

import {holidayTreePoint,santaPoint,santaYaw} from './holiday-court.mjs';
import {buildHolidayTree} from './holiday-tree.mjs';
import {buildHolidayTrim} from './holiday-trim.mjs';
import {buildSanta} from './holiday-santa.mjs';

export function buildMall(worldScene) {
 const scene=cacheStaticTransform(new T.Group());scene.name='Original enclosed Galleria';worldScene.add(scene);
 const surroundings=cacheStaticTransform(new T.Group());surroundings.name='Shared neighborhood and parking';worldScene.add(surroundings);
 const barrysCars=createBarrysCars(world);barrysCars.traverse(cacheStaticTransform);surroundings.add(barrysCars);
 const hayvenhurstGroup=cacheStaticTransform(new T.Group());hayvenhurstGroup.name='Hidden Hayvenhurst houses';
 hayvenhurstGroup.visible=isHayvenhurstRevealed();surroundings.add(hayvenhurstGroup);
 const mailboxGroup=cacheStaticTransform(new T.Group());mailboxGroup.name='Hayvenhurst reveal mailbox';mailboxGroup.userData.noWorldDamage=true;surroundings.add(mailboxGroup);
 function setHayvenhurstRevealed(visible){setHayvenhurstRevealState(visible);hayvenhurstGroup.visible=isHayvenhurstRevealed()}
 const modernExterior=cacheStaticTransform(new T.Group());modernExterior.name='2000s neighborhood and parking details';modernExterior.visible=false;surroundings.add(modernExterior);
 const distantNeighborhood=createDistantNeighborhood(surroundings);
 let redevelopment=null,snowEnabled=false,christmasEnabled=false,finishPhoto=true,modernEnabled=false;
 const snowGlazingMeshes=[],snowCapMeshes=[];
 function setModern(enabled){
  modernEnabled=!!enabled;
  exteriorDetails?.setEra(modernEnabled?'modern':finishPhoto?'photo':'brick');
  tributes.setEra(modernEnabled?'modern':finishPhoto?'photo':'brick');
  if(enabled&&!redevelopment){redevelopment=buildModernGalleria(worldScene);redevelopment.setSnow(snowEnabled)}
  scene.visible=!enabled;modernExterior.visible=enabled;
  if(redevelopment)redevelopment.group.visible=enabled;
  setChristmas(christmasEnabled);
 }
 const balconyRuns=[];
 let holidayGroup;
 function setChristmas(enabled){
  christmasEnabled=!!enabled;
  if(christmasEnabled&&!modernEnabled&&!holidayGroup){
   const display=cacheStaticTransform(new T.Group());
   display.name='Christmas in the Galleria';
   const tree=buildHolidayTree(T),santa=buildSanta(T);
   tree.position.copy(at(holidayTreePoint,.016));
   santa.position.copy(at(santaPoint,.016));santa.rotation.y=santaYaw;
   display.add(tree,santa,buildHolidayTrim(T,balconyRuns));
   holidayGroup=display;scene.add(display);
  }
  if(holidayGroup)holidayGroup.visible=christmasEnabled&&!modernEnabled;
  redevelopment?.setChristmas(christmasEnabled);
 }
 function dressedBalcony(a,b,y){
  railBetween(a,b,y);
  const [ax,az]=world(a),[bx,bz]=world(b),length=Math.hypot(bx-ax,bz-az);
  if(length<2.5)return;
  const count=Math.max(1,Math.round(length/4.2));
  const dx=(bx-ax)/count,dz=(bz-az)/count;
  for(let i=0;i<count;i++)balconyRuns.push([ax+i*dx,az+i*dz,ax+(i+1)*dx,az+(i+1)*dz,y+.97]);
 }
 const shared=new Map(),original=new Map(),renovated=new Map(),materials={},temps=[];
 let batches=shared;
 function variant(batch,draw){const prior=batches;batches=batch;draw();batches=prior}
 const up=new T.Vector3(0,1,0);
 let seed=1981;
 const random=()=>((seed=Math.imul(1664525,seed)+1013904223>>>0)/4294967296);
 function material(id,color,extra={}) {
  materials[id]=new T.MeshStandardMaterial({color,roughness:.76,...extra});materials[id].name=id;return materials[id];
 }
 const cream=material('porcelain',0xf2e8d8), trim=material('anodized metal',0xc8bfa7,{metalness:.48,roughness:.33});
 const rail=material('white steel',0xfaf3e5,{metalness:.21,roughness:.40}), underside=material('soffit',0xcfbbaa);
 const wood=material('walnut',0x89442e), black=material('rubber',0x242d29), stairMat=material('treads',0x92857c);
 const foodTimber=material('food court ribbed timber',0x8f6a50);
 const brass=material('brass',0xcb9e56,{metalness:.47,roughness:.39}), soil=material('soil',0x302923);
 const pot=material('pots',0x263f43,{roughness:.28,metalness:.16}),bark=material('bark',0x77604a);
 // One leaf texture and two folded blade profiles serve every court planter.
 const leafCanvas=document.createElement('canvas');leafCanvas.width=128;leafCanvas.height=64;
 const leafInk=leafCanvas.getContext('2d'),leafWash=leafInk.createLinearGradient(0,0,0,64);
 for(const [stop,tint] of [[0,'#d3debe'],[.45,'#f2efdf'],[.50,'#feffca'],[.53,'#edf0de'],[1,'#d5dddd']])leafWash.addColorStop(stop,tint);
 leafInk.fillStyle=leafWash;leafInk.fillRect(0,0,128,64);
 leafInk.strokeStyle='rgba(170,190,145,.52)';leafInk.lineWidth=.82;
 for(let x=13;x<103;x+=11)for(const side of [-1,1]){
  leafInk.beginPath();leafInk.moveTo(x,32);leafInk.quadraticCurveTo(x+5,32+side*12,x+17,32+side*26);leafInk.stroke();
 }
 const leafMap=new T.CanvasTexture(leafCanvas);leafMap.colorSpace=T.SRGBColorSpace;
 const leaf=[0x365844,0x456d46,0x5c8050,0x7c9556,0x90a668].map((c,i)=>material('leaves'+i,c,{side:T.DoubleSide,map:leafMap,roughness:.48}));
 function bladeGeometry(rows){
  const points=[],uv=[],indices=[];
  for(const [i,[x,height,width,fold]] of rows.entries()){
   for(const side of [-1,0,1]){points.push(x,height+(side===0?fold:0),side*width);uv.push(x,(side+1)/2)}
   if(i===0)continue;
   const a=(i-1)*3,b=i*3;
   for(const j of [0,1]){
    if(rows[i-1][2]>0)indices.push(a+j,a+j+1,b+j);
    if(width>0)indices.push(a+j+1,b+j+1,b+j);
   }
  }
  const geometry=new T.BufferGeometry();geometry.setAttribute('position',new T.Float32BufferAttribute(points,3));
  geometry.setAttribute('uv',new T.Float32BufferAttribute(uv,2));geometry.setIndex(indices);geometry.computeVertexNormals();temps.push(geometry);return geometry;
 }
 const figBlade=bladeGeometry([[0,0,0,0],[.32,.16,.20,.045],[.64,.15,.193,.046],[1,-.17,0,0]]);
 const lilyBlade=bladeGeometry([[0,0,0,0],[.17,.55,.025,.012],[.42,.93,.138,.046],[.63,1,.19,.057],[.82,.82,.133,.032],[1,.54,0,0]]);
 const branchStem=new T.CylinderGeometry(.52,1,1,5,1,true);temps.push(branchStem);
 const glow=material('incandescent',0xfff5d3,{emissive:0xffdd9d,emissiveIntensity:.8});
 const pink=material('arcade red',0xf27362,{emissive:0xfe5230,emissiveIntensity:.68}), teal=material('arcade teal',0x91eee0,{emissive:0x3bd8cb,emissiveIntensity:.8});
 const glass=material('lift glass',0x96c3c6,{transparent:true,opacity:.24,depthWrite:false,metalness:.15,roughness:.2,side:T.DoubleSide});
 const shopGlass=material('display glass',0xa8d4cf,{transparent:true,opacity:.13,depthWrite:false,side:T.DoubleSide});
 const palette=[0x304842,0x744943,0x453c42,0x645343,0x506677,0x765343,0x3a4e58].map((c,i)=>material('interior'+i,c));
 const goods=[0xc88859,0x6a9391,0xccad7d,0xb35b54,0xeee0bd,0x809073,0x687c8e].map((c,i)=>material('goods'+i,c));
 function add(geo,mat,position=new T.Vector3(),rotation=new T.Quaternion(),scale=new T.Vector3(1,1,1)){
  if(!batches.has(mat))batches.set(mat,{p:new Float32Builder(),n:new Float32Builder(),uv:new Float32Builder()});
  const b=batches.get(mat), matrix=new T.Matrix4().compose(position,rotation,scale), normal=new T.Matrix3().getNormalMatrix(matrix);
  const {position:p,normal:n,uv}=geo.attributes, idx=geo.index, len=idx?idx.count:p.count,v=new T.Vector3();
  for(let i=0;i<len;i++){
   const k=idx?idx.getX(i):i;v.fromBufferAttribute(p,k).applyMatrix4(matrix);b.p.push(v.x,v.y,v.z);
   v.fromBufferAttribute(n,k).applyNormalMatrix(normal);b.n.push(v.x,v.y,v.z);b.uv.push(uv?.getX(k)||0,uv?.getY(k)||0);
  }
 }
 const boxG=new T.BoxGeometry(), cylG=new T.CylinderGeometry(1,1,1,10),roundG=new T.CylinderGeometry(1,1,1,32);
 const qYaw=y=>new T.Quaternion().setFromAxisAngle(up,y);
 const at=(p,y)=>{const [x,z]=world(p);return new T.Vector3(x,y,z)};
 function box(p,y,w,h,d,mat,rot=0){add(boxG,mat,at(p,y),qYaw(rot),new T.Vector3(w,h,d))}
 function cylinder(p,y,r,h,mat,round=false){add(round?roundG:cylG,mat,at(p,y),new T.Quaternion(),new T.Vector3(r,h,r))}
 function beam(a,ay,b,by,r,mat,rect=false){
  const v=at(a,ay),w=at(b,by),delta=w.clone().sub(v),len=delta.length();if(len<.001)return;
  add(rect?boxG:cylG,mat,v.add(w).multiplyScalar(.5),new T.Quaternion().setFromUnitVectors(up,delta.normalize()),new T.Vector3(r,len,r));
 }
 const mix=(a,b,t)=>[a[0]+(b[0]-a[0])*t,a[1]+(b[1]-a[1])*t], mid=(a,b)=>mix(a,b,.5);
 const edges=list=>list.map((p,i)=>[p,list[(i+1)%list.length]]);
 function panel(a,b,y,h,thick,mat){
  const dx=(b[0]-a[0])*SCALE,dz=(b[1]-a[1])*SCALE;box(mid(a,b),y,Math.hypot(dx,dz),h,thick,mat,-Math.atan2(dz,dx));
 }
 function shape(poly,cutouts,y,mat) {
  const points=v=>v.map(p=>{const [x,z]=world(p);return new T.Vector2(x,-z)});
  const s=new T.Shape(points(poly));s.holes=cutouts.map(h=>new T.Path(points(h)));
  const geo=new T.ShapeGeometry(s);geo.rotateX(-Math.PI/2);
  const pos=geo.attributes.position,uv=geo.attributes.uv;for(let i=0;i<uv.count;i++)uv.setXY(i,pos.getX(i),pos.getZ(i));
  add(geo,mat,new T.Vector3(0,y,0));geo.dispose();
 }
 function tileTexture(){
  const c=document.createElement('canvas');c.width=c.height=256;const g=c.getContext('2d');g.fillStyle='#776659';g.fillRect(0,0,256,256);
  for(let row=0;row<8;row++)for(let col=-1;col<5;col++){
   const x=col*64+(row%2)*32,y=row*32,t=Math.floor(random()*27);g.fillStyle='rgb('+(111+t)+','+(77+t*.76)+','+(65+t*.64)+')';g.fillRect(x+1,y+1,62,30);
   g.fillStyle='rgba(232,198,162,.12)';g.fillRect(x+1,y+1,62,1);
  }
  const tex=new T.CanvasTexture(c);tex.wrapS=tex.wrapT=T.RepeatWrapping;tex.repeat.set(.53,.53);tex.colorSpace=T.SRGBColorSpace;tex.anisotropy=4;return tex;
 }
 const brickMap=tileTexture(),stoneMap=polishedStone(),reflections=courtReflection();
 const tiles=material('court floor',0xffffff,{map:stoneMap,roughness:.24,envMap:reflections,envMapIntensity:.45});
 const mirror=material('elevator chrome',0xc7d0db,{metalness:.86,roughness:.19,envMap:reflections});
 const gunmetal=material('graphite steel',0x424852,{metalness:.6,roughness:.29,envMap:reflections});
 const darkRail=material('balcony handrail',0x272b30,{metalness:.32,roughness:.32,envMap:reflections});
 const smoked=material('smoked balcony glass',0x9ab8b5,{transparent:true,opacity:.19,side:T.DoubleSide,depthWrite:false,roughness:.19,envMap:reflections,envMapIntensity:.48});
 const guardBrass=material('renovated balcony brass rail',0xb59b62,{metalness:.66,roughness:.29,envMap:reflections,envMapIntensity:.52});
 const courtGreen=material('renovated court green stone',0x47705f,{roughness:.28,envMap:reflections,envMapIntensity:.30});
 const courtStone=material('renovated court cream stone',0xeee5d1,{map:stoneMap,roughness:.29});
 const graphiteGlass=material('shaft glazing',0x344254,{transparent:true,opacity:.65,side:T.DoubleSide,depthWrite:false,roughness:.18,metalness:.28,envMap:reflections});
 const trough=material('brushed planter',0xbcbac0,{metalness:.44,roughness:.40,envMap:reflections});
 const neon=material('rose storefront lighting',0xffb7ba,{emissive:0xff546e,emissiveIntensity:.98});
 const carpet=material('carpet',0xb5b4b4);
 const redCarpet=material('original rust carpet',0xffffff,{map:rustCarpet(),roughness:.98});
 const silverPaint=material('original lift cladding',0xd6d8d4,{metalness:.24,roughness:.36,envMap:reflections,envMapIntensity:.43});
 const paving=material('terrazzo edging',0xe5cfae);
 const atlas=paintCanvas(2048,2048,()=>{});
 const signHeight=56;
 const ctx=atlas.getContext('2d'),cache=new Map(),labelPainters=[];let slot=0;
 const atlasTex=new T.CanvasTexture(atlas);atlasTex.colorSpace=T.SRGBColorSpace;atlasTex.anisotropy=8;
 atlasTex.name='Wayfinding and counter labels';
 const signMat=new T.MeshBasicMaterial({map:atlasTex,toneMapped:false,...overlayDepth});
 function sign(a,b,y,h,label,style=0,anchor){
  const va=at(a,y),vb=at(b,y),width=va.distanceTo(vb);if(width<.05)return;
  const key=label+'|'+style+(anchor?'|'+anchor.brand+'|'+(width/h):'');
  if(!cache.has(key)){
   const k=slot++,x=(k%4)*512,sy=Math.floor(k/4)*signHeight;
   const bg=['#614133','#243f42','#654742','#e7d9bd','#413a45','#53362f','#302e39','#263c33'][style%8];
   const fg=['#ffebb7','#e8f2db','#ffe7c5','#4b3833','#fbd89d','#ffdec3','#ffd67d','#fcf3d9'][style%8];
   const drawLabel=()=>{
   if(anchor){
    ctx.save();ctx.translate(x,sy);paintAnchorStoreSign(ctx,512,signHeight,anchor.brand,{aspect:width/h,caption:anchor.caption});ctx.restore();
   }else{
    ctx.fillStyle=bg;ctx.fillRect(x,sy,512,signHeight);ctx.fillStyle=fg;ctx.textAlign='center';ctx.textBaseline='middle';
    ctx.font=(style%3===0?'bold 37px Georgia':'bold 37px Arial');ctx.fillText(label,x+256,sy+signHeight/2,484);
   }
   };drawLabel();labelPainters.push(drawLabel);
   cache.set(key,[x,sy]);
  }
  const [px,py]=cache.get(key);
  const geo=new T.PlaneGeometry(width,h),uv=geo.attributes.uv;
  for(let i=0;i<uv.count;i++)uv.setXY(i,(px+1+uv.getX(i)*510)/2048,1-(py+1+(1-uv.getY(i))*(signHeight-2))/2048);
  const ang=-Math.atan2(vb.z-va.z,vb.x-va.x);add(geo,signMat,va.add(vb).multiplyScalar(.5),qYaw(ang));geo.dispose();
 }
 buildHistoryWall({base:2*RISE,panel,add,at,trim,variant:(era,draw)=>variant(era==='brick'?original:renovated,draw)});
 const storefrontSigns=createShopSigns();
 const storefrontBrandFaces=new Map();
 let comicExteriorSignFace,comicInteriorSignFace;
 const appendedOriginalSigns=[];
 const displays=createFavoriteDisplays({add,at,box,material,panel,sign,shape,cylinder,mountedLettering});
 const windowMerchandise=createWindowMerchandise({scene,at,wood,black,cream,brass,trim,goods});
 variant(original,()=>displays.electronics('brick'));
 variant(renovated,()=>displays.electronics('photo'));
 const setBotScan=buildSecurityShowroom({add,at,material,panel,box,pot,trim,black,wood,glow,reflections});
 const drawFoodCounter=createFoodCounterDetails({add,at,material,trim});
 let setCinemaProgram,showProjection;
 function mountedSignFace(start,end,y,height,faceArt){
  const a=at(start,y),b=at(end,y),width=a.distanceTo(b);
  const {mat,u,v,du,dv}=faceArt;
  const face=new T.PlaneGeometry(width,height),uv=face.attributes.uv;
  for(let k=0;k<uv.count;k++)uv.setXY(k,u+du*uv.getX(k),v+dv*uv.getY(k));
  const angle=-Math.atan2(b.z-a.z,b.x-a.x);
  add(face,mat,a.add(b).multiplyScalar(.5),qYaw(angle));face.dispose();
 }
 function mountedLettering(start,end,y,height,id,name,faceType,era='photo'){
  const width=at(start,y).distanceTo(at(end,y));
  const {mat,u,v,du,dv}=storefrontSigns.allocate(id,name,width/height,faceType,era);
  const face={mat,u,v,du,dv};
  mountedSignFace(start,end,y,height,face);
  return {...face,width,height};
 }
 function interiorStorefrontSign(room,base,era='photo'){
  if(!['music','comics','games','toys'].includes(stockFor(room.id,era)?.kind))return;
  // Most shops reuse their exterior face. Comic City uses its alternate
  // colorful comic masthead indoors, with one shared atlas cell for both eras.
  let face=storefrontBrandFaces.get(room.id+':'+era)||
   (!hasTenantEraChange(room.id)&&storefrontBrandFaces.get(room.id+':photo'));
  if(!face)return;
  if(room.id===144){
   comicInteriorSignFace??={...storefrontSigns.allocate(144,'Comic City',face.width/face.height,'comic-masthead'),width:face.width,height:face.height};
   face=comicInteriorSignFace;
  }
  // These two shorter, tapered rooms need a lower and narrower lockup so the
  // full frame fits the established entrance view above the toys and CRTs.
  const compact=room.id===106||room.id===238,maxHeight=room.id===106?.40:room.id===238?.36:.48;
  const rack=room.racks[1],scale=Math.min(1,(rack.length-.50)/face.width,maxHeight/face.height);
  const width=face.width*scale,height=face.height*scale,half=width/(2*rack.length),y=base+(compact?2.86:2.93);
  const a=rack.point(.5-half,.177),b=rack.point(.5+half,.177);
  panel(a,b,y,height+.075,.065,black);
  mountedSignFace(rack.point(.5-half,.215),rack.point(.5+half,.215),y,height,face);
 }
 function storefrontSign(point,w,base,id,name,era='photo',faceType){
  if(id===144){
   const width=Math.min(w*.78,4.1),half=width/(2*w),height=Math.min(.56,width/4.1);
   const left=.5-half,right=.5+half,y=base+3.84;
   panel(point(left,.13),point(right,.13),y,height,.10,material('Comic City blue',0x1c405e));
   // Comic City's exterior is identical in both periods. Share that cell so
   // its alternate interior masthead fits without growing the sign atlas.
   let face=comicExteriorSignFace;
   if(!face||Math.abs(face.width-width)>1e-6||Math.abs(face.height-height)>1e-6){
    face=mountedLettering(point(left,.182),point(right,.182),y,height,id,name,undefined,era);
    comicExteriorSignFace=face;
   }else mountedSignFace(point(left,.182),point(right,.182),y,height,face);
   storefrontBrandFaces.set(id+':'+era,face);
   return;
  }
  const {finish}=storefrontTreatment(id,era);
  const woodwork=['wood','kaboby','fiesta'].includes(finish);
  const frame=finish==='italian-neon'?cream:woodwork?wood:finish==='fine'?brass:finish==='rivets'?trim:black;
  const width=Math.min(w*.94,id===375?9.6:6.35);
  const height=Math.min(id===375?1.0:.88,width/3.35),half=width/(2*w),y=base+3.84;
  panel(point(.015,.02),point(.985,.02),y,1.06,.15,woodwork?wood:frame);
  const lo=.5-half,hi=.5+half;
  panel(point(lo,.151),point(hi,.151),y,height+.055,.21,frame);
  const face=mountedLettering(point(lo,.262),point(hi,.262),y,height,id,name,faceType,era);
  storefrontBrandFaces.set(id+':'+era,face);
  const angle=-Math.atan2(point(1)[1]-point(0)[1],point(1)[0]-point(0)[0]);
  if(woodwork||finish==='rivets'){
   for(const t of [.19,.81]){
    const atWidth=lo+(hi-lo)*t;
    beam(point(atWidth,.14),y+.53,point(atWidth,.41),y+.53,.028,trim);
    box(point(atWidth,.42),y+.50,.19,.08,.13,black,angle);
    box(point(atWidth,.42),y+.455,.14,.018,.095,glow,angle);
   }
  }
 }
 function glassGuard(a,b,y,by=y){
  quad([at(a,y+.15),at(b,by+.15),at(b,by+.94),at(a,y+.94)],smoked);
  beam(a,y+.13,b,by+.13,.067,darkRail,true);
  beam(a,y+1.02,b,by+1.02,.043,guardBrass);
 }
 function railBetween(a,b,y,by=y) {
  const len=at(a,y).distanceTo(at(b,by)),count=Math.max(1,Math.ceil(len/1.7));
  variant(original,()=>{
   for(let i=0;i<count;i++){const k=i/count,p=mix(a,b,k),yy=y+(by-y)*k;beam(p,yy,p,yy+1.03,.033,rail)}
   for(const h of [.16,.36,.56,.76,1.04])beam(a,y+h,b,by+h,h>1?.045:.022,rail);
  });
  variant(renovated,()=>{
   glassGuard(a,b,y,by);
   for(let i=0;i<count;i++){const u=i/count,p=mix(a,b,u),h=y+(by-y)*u;beam(p,h,p,h+1.02,.041,darkRail,true)}
  });
 }
 // The aerial's stepped aperture, shallow glazing and straight white trusses
 // share one mesh definition with roof walking and Christmas snow coverage.
 const roofBase=3*RISE+.1,roofHole=roofPlan.glassOutline;
 const skylightG=material('skylight',0xb8e3ee,{transparent:true,opacity:.13,side:T.FrontSide,depthWrite:false,roughness:.25});
 const roofGlazing=material('skylight outer face',0xbbdce0,{transparent:true,opacity:.085,side:T.BackSide,depthWrite:false,roughness:.33});
 const roofSurface=material('exterior roof surface',0xe1e0dc,{side:T.DoubleSide});
 const snowCaps=material('exterior snow caps',0xf1f4f6,{side:T.DoubleSide,roughness:.96});
 function quad(points,mat){
  const geo=new T.BufferGeometry(),arr=[];
  for(const i of points.length===3?[0,1,2]:[0,1,2,0,2,3])arr.push(...points[i].toArray());
  geo.setAttribute('position',new T.Float32BufferAttribute(arr,3));geo.computeVertexNormals();add(geo,mat);geo.dispose();
 }
 for(const vertices of skylightTriangles){
  // Interior FrontSide and exterior BackSide retain their existing materials.
  const pane=vertices.slice().reverse().map(([x,z,h])=>at([x,z],h));
  quad(pane,skylightG);quad(pane,roofGlazing);
 }
 for(const {a,b,kind} of skylightFraming){
  const size=kind==='rib'?.14:kind==='tie'?.12:kind==='web'?.064:.043;
  beam(a.slice(0,2),a[2],b.slice(0,2),b[2],size,kind==='rib'?cream:rail,true);
 }
 // The same direction is used for displays and collision geometry.
 const floorTrimPolygons=[[],[],[]];
 function shopRow(b,level,base,era){
  const floorTrimEdges=[];
  const lengths=b.front.slice(1).map((z,i)=>Math.hypot(z[0]-b.front[i][0],z[1]-b.front[i][1]));
  const longest=new Map();b.ids.forEach((id,i)=>{if(!longest.has(id)||lengths[i]>lengths[longest.get(id)])longest.set(id,i)});
  if(!isArcadeBlock(b))shape(b.poly,[],base+RISE-.20,underside);
  for(let i=0;i<b.front.length-1;i++){
   const {point,open,w,windows}=shopFace(b,i);
   const a=point(0),c=point(1);
   const id=b.ids[i],wall=b.renovatedFoodBank?courtStone:palette[id%palette.length],isArc=isArcadeBlock(b);
   const mainSign=(b.signFaces?.[id]??longest.get(id))===i;
   const {signId,facadeId,menuId,menuWidth,signRange,faceType}=resolveStorefrontPresentation(b,i,era||'photo',mainSign);
   const name=signId===null?'':suiteName(signId,era||'photo');
   const changing=hasStockEraChange(id)||hasTenantEraChange(id)||hasWindowEraChange(id);
   // Suite 251's east face is a window opening in the perimeter wall.
   if(id===251&&b.front[i][0]===250&&b.front[i+1][0]===250)continue;
   if(b===cinema && i===cinemaEntrance){
    showProjection=buildAuditorium({room:pacificAuditorium,base,box,panel,at,add});
    setCinemaProgram=buildPacificTheater({point,w,base,windows,panel,box,cylinder,at,add,mountedLettering,trim,black,material});
    continue;
   }
   panel(point(0,-.01),point(1,-.01),base+RISE-.44,.86,.28,isArc?black:cream);
   panel(point(0,.11),point(1,.11),base+RISE-.83,.08,.1,isArc?pink:trim);
   if(isArc)continue;
   const foodRow=[355,357,359].includes(facadeId);
   if(b.renovatedFoodBank){
    // Straight pale pilasters and continuous green cornices unify the new banks.
    panel(point(0,.035),point(1,.035),base+4.40,.12,.30,courtGreen);
    panel(point(0,.06),point(1,.06),base+3.30,.055,.18,guardBrass);
    box(point(0,-.06),base+1.65,.20,3.30,.35,courtStone);
    box(point(1,-.06),base+1.65,.20,3.30,.35,courtStone);
   }else if(foodRow&&signId!==null){
    // Frame the serving face; unlettered side returns keep ordinary architectural trim.
    const n=Math.ceil(w/.14);
    panel(point(0,.024),point(1,.024),base+3.89,1.08,.18,foodTimber);
    for(let k=0;k<n;k++){
     const t=(k+.5)/n,post=point(t,.135);
     beam(post,base+3.39,post,base+4.41,.031,foodTimber,true);
    }
    panel(point(0,.14),point(1,.14),base+3.34,.055,.10,brass);
   }
   if(id===251){
    for(const [lo,hi] of windows){
     panel(point(lo,-.13),point(hi,-.13),base+1.83,3.60,.035,shopGlass);
     panel(point(lo,-.13),point(hi,-.13),base+.29,.54,.12,wood);
    }
   }else if(b.renovatedFoodBank&&![355,343].includes(id)){
    // Open serving counters replace retail display windows in the new banks.
    // Their front and rear edges follow the same windows as walking collision.
    const ang=-Math.atan2(c[1]-a[1],c[0]-a[0]);
    panel(point(0,-3.6),point(1,-3.6),base+2.02,4.04,.12,courtStone);
    for(const [lo,hi] of windows){
     const center=(lo+hi)/2,width=w*(hi-lo),p=point(center,-.45);
     box(p,base+.47,Math.max(.05,width-.05),.92,.70,courtStone,ang);
     box(point(center,-.43),base+.97,Math.max(.05,width-.025),.075,.83,courtGreen,ang);
     panel(point(lo,-.015),point(hi,-.015),base+.17,.20,.025,courtGreen);
     panel(point(lo+.035,-.14),point(hi-.035,-.14),base+1.39,.40,.015,shopGlass);
     for(const u of [lo+.035,hi-.035])beam(point(u,-.14),base+1.04,point(u,-.14),base+1.64,.022,trim);
     const menuW=Math.min(width*.86,1.20),half=menuW/(2*w);
     panel(point(center-half,-1.12),point(center+half,-1.12),base+2.35,.58,.075,black);
     for(let line=0;line<4;line++){
      panel(point(center-half+.035,-1.075),point(center+half-.035,-1.075),base+2.52-line*.11,.023,.006,line===0?glow:cream);
     }
     for(const u of [.30,.67]){
      const q=point(lo+(hi-lo)*u,-.45);
      cylinder(q,base+1.025,.12,.018,trim,true);
      cylinder(q,base+1.048,.089,.032,id===353?cream:goods[id%goods.length],true);
     }
     box(point(center,-.70),base+3.08,Math.min(width*.75,1.25),.04,.15,glow,ang);
    }
   }else if(!drawFoodCounter(id,point,w,base,windows))for(const [lo,hi] of windows){
    const pt=(u,depth)=>point(lo+(hi-lo)*u,depth);
    // Sam Goody's windows look into the full shop in both decades. The other
    // storefront vignettes keep their enclosed display-box backing panels.
    if(id!==375)panel(pt(0,-.82),pt(1,-.82),base+1.96,3.91,.14,wall);
    panel(pt(0,-.04),pt(1,-.04),base+.28,.45,.13,stairMat);
    const nw=w*(hi-lo),spans=Math.max(1,Math.ceil(nw/2.5));
    const ang=-Math.atan2(c[1]-a[1],c[0]-a[0]);
    let dedicated;
    const eraDedicated={};
    if(era){
     dedicated=displays.window(id,pt,nw,spans,ang,base,lo,era);
    }else if(changing){
     variant(original,()=>{eraDedicated.brick=displays.window(id,pt,nw,spans,ang,base,lo,'brick')});
     variant(renovated,()=>{eraDedicated.photo=displays.window(id,pt,nw,spans,ang,base,lo,'photo')});
    }else dedicated=displays.window(id,pt,nw,spans,ang,base,lo);
    for(let j=0;j<spans;j++){
     const u=(j+.5)/spans;
     panel(pt(j/spans,-.13),pt((j+1)/spans,-.13),base+1.92,2.86,.025,shopGlass);
     box(pt(j/spans,-.12),base+1.99,.07,3.83,.08,trim);
     box(pt(u,-.48),base+3.24,.46,.045,.23,glow,ang);
     box(pt(u,-.52),base+.75,nw/spans*.65,.14,.45,wood,ang);
     const variation=[random(),random(),random()];
     const section=2*(i-b.ids.indexOf(id))+(lo===0?0:1);
     if(era){
      if(!dedicated)windowMerchandise.dress(id,pt,nw,j,spans,ang,base,section,variation,era);
     }else if(changing){
      for(const era of ['brick','photo'])if(!eraDedicated[era])windowMerchandise.dress(id,pt,nw,j,spans,ang,base,section,variation,era);
     }else if(!dedicated)windowMerchandise.dress(id,pt,nw,j,spans,ang,base,section,variation);
    }
   }
   if(open){
    for(const u of [windows[0][1],windows[1][0]]){box(point(u,-.12),base+1.86,.09,3.72,.12,brass);}
    panel(point(windows[0][1],-.15),point(windows[1][0],-.15),base+3.2,.09,.13,brass);
    box(point(.5,-1.35),base+RISE-.44,.68,.08,.44,glow);
   }
   // Retain one principal wordmark, with explicitly bounded return labels
   // where another public approach cannot see the principal frontage.
   if(signId!==null && (name||suiteName(signId,'brick')) && signId!==350 && w>1.7){
    const signPoint=signRange?(u,depth=0)=>point(signRange[0]+u*(signRange[1]-signRange[0]),depth):point;
    const signWidth=signRange?w*(signRange[1]-signRange[0]):w;
    if(era){
     if(name){
      if(era==='brick'&&signId===390)appendedOriginalSigns.push(()=>storefrontSign(signPoint,signWidth,base,signId,name,era,faceType));
      else storefrontSign(signPoint,signWidth,base,signId,name,era,faceType);
     }
    }else if(hasTenantEraChange(signId)){
     if(suiteName(signId,'brick'))variant(original,()=>storefrontSign(signPoint,signWidth,base,signId,suiteName(signId,'brick'),'brick',faceType));
     if(name)variant(renovated,()=>storefrontSign(signPoint,signWidth,base,signId,name,'photo',faceType));
    }else storefrontSign(signPoint,signWidth,base,signId,name,'photo',faceType);
    if(level===0 && [125,138,142,130].includes(signId))variant(renovated,()=>{
     panel(point(.12,.22),point(.88,.22),base+3.23,.045,.045,neon);
     panel(point(.17,.21),point(.83,.21),base+3.14,.035,.04,neon);
    });
   }
   if(menuId!==null&&w>1.7){
    // The lightbox follows its restaurant's displayed identity. A moved menu
    // can retain its exact size instead of inheriting the new face's width.
    const width=menuWidth??Math.min(2.7,w*.75),half=width/(2*w),lo=.5-half,hi=.5+half;
    const y=base+2.72,menuName=suiteName(menuId,era||'photo');
    panel(point(lo,-1.75),point(hi,-1.75),y,.59,.19,wood);
    mountedLettering(point(lo,-1.64),point(hi,-1.64),y,.54,menuId,menuName,'counter-menu',era||'photo');
    for(const t of [lo+.04,hi-.04]){
     const p=point(t,-1.75);beam(p,y+.28,p,base+RISE-.20,.018,black);
    }
   }
   // Preserve the later tile scene's exact strips. The original carpet gets
   // one joined surface, with no square ends or coplanar seams at each shop.
   if(era!=='brick')variant(renovated,()=>panel(point(0,.62),point(1,.62),base+.014,.023,1.22,paving));
   if(era!=='photo'){
    const p=point(.5),n=point(.5,1);
    floorTrimEdges.push({a:b.front[i],b:b.front[i+1],normal:[n[0]-p[0],n[1]-p[1]]});
   }
  }
  if(floorTrimEdges.length)floorTrimPolygons[level].push(...joinedFloorTrim(floorTrimEdges,SCALE));
 }
 for(let f=0;f<3;f++){
  const y=f*RISE,cut=f?[holes[f],robinsonsStairs.cutout]:[];
  if(f){
   variant(original,()=>shape(outer[f],cut,y,redCarpet));
   variant(renovated,()=>shape(outer[f],cut,y,tiles));
  }else{
   shape(outer[0],[lowerOpening],0,tiles);
   variant(original,()=>{
    // The inset brick court sits inside a pale border and carpeted shopping aisles.
    const ring=(sx,sz)=>groundCourtOutline.map(([x,z])=>[155+(x-155)*sx,205+(z-205)*sz]);
    const insideEdge=ring(1.14,1.11),outsideEdge=ring(1.23,1.17);
    shape(outer[0],[outsideEdge,lowerOpening],.006,redCarpet);
    shape(outsideEdge,[insideEdge],.006,paving);
   });
  }
  for(const [a,b] of mallWalls[f])if(f!==1||!isBoothWindow(a,b))panel(a,b,y+RISE/2,RISE,.16,cream);
  if(f){
   for(const [a,b] of edges(holes[f])){
    panel(a,b,y-.18,.4,.16,cream);
    variant(renovated,()=>panel(a,b,y-.28,.53,.19,cream));
    const parts=Math.max(1,Math.ceil(at(a,y).distanceTo(at(b,y))/0.85));let start=null;
    for(let k=0;k<=parts;k++){
     const middle=mix(a,b,(k+.5)/parts);
     // The panel extends half a segment to each side of its sample point.
     const allowed=k<parts&&!isDeck(...middle,f)&&!nearEscalatorDock(...middle,f,.46/SCALE)&&!nearNorthStairAccess(...middle,f,.46/SCALE);
     if(allowed&&start===null)start=k;
     if(!allowed&&start!==null){dressedBalcony(mix(a,b,start/parts),mix(a,b,k/parts),y);start=null}
    }
   }
   // Underside is visible from the level below.
   const soft=underside;soft.side=T.DoubleSide;shape(outer[f],cut,y-.39,soft);
  }
  blocks[f].forEach((b,index)=>{
   const draw=(era)=>{
    shopRow(b,f,y,era);
    if(!isArcadeBlock(b))for(const [a,c] of backWalls(b)){
     panel(a,c,y+2.25,4.5,.13,cream);
     panel(a,c,y+.15,.28,.17,wood);
    }
   };
   // The old Food Park and arcade move out of the renovated dining room.
   // Include their soffits and service walls, and the trimmed north retail row.
   if(f===2&&index>=3&&index<=7)variant(original,()=>draw('brick'));
   else draw();
  });
  variant(original,()=>{
   const top=y+originalFloorTrim.top,bottom=y+originalFloorTrim.bottom;
   for(const {poly,holes} of unionFloorTrim(floorTrimPolygons[f])){
    shape(poly,holes,top,paving);
    for(const ring of [poly,...holes])for(const [a,b] of edges(ring))quad([at(a,bottom),at(a,top),at(b,top),at(b,bottom)],paving);
   }
  });
  for(const room of retailRooms.filter(r=>r.level===f)){
   if(hasStockEraChange(room.id)){
    if(stockFor(room.id,'brick'))variant(original,()=>displays.interior(room,y,'brick'));
    if(stockFor(room.id,'photo'))variant(renovated,()=>displays.interior(room,y,'photo'));
   }else displays.interior(room,y);
  }
  for(const [name,z,side,xx] of [['MAY CO.',59,1,119],['ROBINSON’S',376,-1,200]]){
   if(name==='MAY CO.'){
    if(f){
     panel([107,z],[125,z],y+3.61,.77,.31,cream);
     sign([108,z+.56],[124,z+.56],y+3.60,.53,'MAY CO.  /  NORTH PARKING',7,{brand:'may',caption:'NORTH PARKING'});
    }
    continue;
   }
   if(f===0 && name==='ROBINSON’S'){
    panel([183,z],[217,z],4.08,1.52,.30,cream);
    sign([214,z-.6],[186,z-.6],3.98,.75,'Robinson’s',3,{brand:'robinsons'});
    sign([209,z-.7],[191,z-.7],3.40,.32,'EXIT TO VENTURA BLVD',1);
    sign([186,z+.6],[214,z+.6],3.87,.63,'GALLERIA  •  ATRIUM',1);
    for(const xx of [184,216])box([xx,z],1.67,.22,3.34,.22,trim);
    continue;
   }
   const a=[xx-side*12,z],b=[xx+side*12,z];panel(a,b,y+2.1,4.2,.3,palette[0]);
   sign([a[0],z+side*.53],[b[0],z+side*.53],y+3.2,.73,name,3,{brand:'robinsons'});
   for(let i=-2;i<=2;i++)box([xx+i*4,z+side*.7],y+1,.07,2,.08,brass);
  }
 }
 // Keep later procedural details deterministic when the extra era is built.
 const beforeRenovationSeed=seed;
 variant(renovated,()=>{
  for(const b of blocksForEra('photo')[2].filter(b=>!blocks[2].includes(b))){
   shopRow(b,2,2*RISE,'photo');
   if(!isArcadeBlock(b))for(const [a,c] of backWalls(b)){
    panel(a,c,2*RISE+2.25,4.5,.13,cream);
    panel(a,c,2*RISE+.15,.28,.17,courtGreen);
   }
  }
 });
 seed=beforeRenovationSeed;
 // Append the new original-only identity after the established allocations,
 // keeping the remodeled court's atlas positions and painted pixels exact.
 variant(original,()=>{for(const draw of appendedOriginalSigns)draw();});
 // The renovated food-court storefronts are allocated after room furniture.
 // Mount interior copies only once both eras' exterior artwork is available.
 for(const room of retailRooms){
  const y=room.level*RISE;
  if(hasStockEraChange(room.id)){
   variant(original,()=>interiorStorefrontSign(room,y,'brick'));
   variant(renovated,()=>interiorStorefrontSign(room,y,'photo'));
  }else interiorStorefrontSign(room,y);
 }
 underside.side=T.DoubleSide;shape(roofPlan.mainOutline,[roofHole],roofPlan.levels.main,roofSurface);
 buildRoofWalk({add,at,material,box,panel,beam,quad,sign,trim,roofMaterial:roofSurface});
 // Only a thin visible dusting is added to the two anchor roofs. Walking
 // still follows their original slabs, steps, and the real skylight surface.
 shape(roofPlan.outlines[0],[],roofPlan.levels.may+.015,snowCaps);
 shape(roofPlan.outlines[2],[],roofPlan.levels.robinsons+.015,snowCaps);
 // Rounded lookouts and the vertical columns visible in the 1981 atrium photo.
 for(const p of lookouts){
  cylinder(p,roofBase/2,.35,roofBase,cream,true);
  // Short pads meet the new truss ties at the retained column centers.
  cylinder(p,(roofBase+roofPlan.levels.eave)/2,.35,roofPlan.levels.eave-roofBase,cream,true);
  variant(renovated,()=>cylinder(p,.24,.356,.48,darkRail,true));
  for(let f=1;f<3;f++){
   const y=f*RISE;cylinder(p,y-.18,1.23,.4,cream,true);
   for(let j=0;j<14;j++){
    const arc=k=>[p[0]+Math.cos(k/14*Math.PI*2)*3.86,p[1]+Math.sin(k/14*Math.PI*2)*3.86];
    if(inside(...arc(j+.5),holes[f])&&![...landings[f],...floorEscalatorDocks(f)].some(deck=>inside(...arc(j+.5),deck)))railBetween(arc(j),arc(j+1),y);
   }
  }
 }
 // Small oval troughs are bracketed to the atrium side of the balcony fascia.
 variant(renovated,()=>{
  for(const level of [1,2])for(const [a,b] of edges(holes[level])){
   const length=at(a,0).distanceTo(at(b,0)),angle=Math.atan2(b[1]-a[1],b[0]-a[0]);
   const count=Math.floor(length/3.5),y=level*RISE;
   for(let i=0;i<count;i++){
    const edge=mix(a,b,(i+.5)/count);
    if(isDeck(...edge,level)||nearEscalatorDock(...edge,level,.94/SCALE)||nearNorthStairAccess(...edge,level,.94/SCALE)||lookouts.some(q=>Math.hypot(q[0]-edge[0],q[1]-edge[1])<5))continue;
    let nx=-Math.sin(angle),nz=Math.cos(angle);
    if(!inside(edge[0]+nx,edge[1]+nz,holes[level])){nx=-nx;nz=-nz}
    const p=[edge[0]+nx*.57,edge[1]+nz*.57],r=qYaw(-angle);
    add(roundG,trough,at(p,y+.04),r,new T.Vector3(.75,.37,.24));
    add(roundG,soil,at(p,y+.227),r,new T.Vector3(.70,.025,.20));
    for(let clump=-1;clump<=1;clump++){
     const u=clump*.41,root=at(p,y+.24);root.x+=Math.cos(angle)*u;root.z+=Math.sin(angle)*u;
     for(let j=0;j<8;j++){
      const dir=j*2.4+clump*.74+angle,reach=.16+.16*((j+2)%3)/2;
      add(lilyBlade,leaf[(j+clump+5)%4],root,qYaw(-dir),new T.Vector3(reach,.12+.15*(j%3)/2,reach*.88));
     }
    }
   }
  }
 });
 // The risers, stair mouths and walking heights all derive from the four flights.
 cylinder(northPier,roofBase/2,.40,roofBase,cream,true);
 beam(stairPoint(0,-30),roofBase,stairPoint(0,30),roofBase,.29,cream,true);
 for(const platform of halfLandings){
  const {height,poly,guardArcs}=platform;
  shape(poly,[],height+.002,stairMat);shape(poly,[],height-.26,underside);
  for(const [a,b] of edges(poly))panel(a,b,height-.13,.26,.045,cream);
  for(const arc of guardArcs)pipeRail(arc,height);
 }
 for(const [level,decks] of landings.entries()){
  const y=level*RISE;
  if(!level)continue;
  for(const [di,deck] of decks.entries()){
   shape(deck,[],y+.006,di===0?carpet:cream);
   shape(deck,[],y-.30,underside);
   for(const [a,b] of edges(deck))panel(a,b,y-.15,.30,.05,cream);
   const sides=di===0?bridgeRims:[[deck[1],deck[2]],[deck[3],deck[0]]];
   for(const side of sides)guardOverVoid(side,level);
  }
 }
 function guardOverVoid(side,level){
  const y=level*RISE,path=[];
  for(let i=1;i<side.length;i++){
   const a=side[i-1],b=side[i],count=Math.ceil(at(a,y).distanceTo(at(b,y))/.28);
   for(let k=0;k<count;k++){
    if(inside(...mix(a,b,(k+.5)/count),holes[level])){
     if(!path.length)path.push(mix(a,b,k/count));
     path.push(mix(a,b,(k+1)/count));
    }else if(path.length){pipeRail(path,y);path.length=0}
   }
  }
  if(path.length)pipeRail(path,y);
 }
 function pipeRail(points,y){
  let distance=0;
  const post=p=>{
   variant(original,()=>beam(p,y,p,y+1.04,.033,rail));
   variant(renovated,()=>beam(p,y,p,y+1.04,.041,darkRail,true));
  };
  for(let i=1;i<points.length;i++){
   const a=points[i-1],b=points[i],len=at(a,y).distanceTo(at(b,y));
   variant(original,()=>{for(const h of [.16,.37,.58,.79,1.04])beam(a,y+h,b,y+h,h===1.04?.041:.024,rail)});
   variant(renovated,()=>glassGuard(a,b,y));
   if(i===1||distance>=1.15){post(a);distance=0}
   distance+=len;
  }
  post(points[points.length-1]);
 }
 const northTread=material('north stair tile',0x785f58);
 for(const flight of flights){
  const {steps,start,end,halfWidth:w,base}=flight;
  const atStep=i=>start+(end-start)*i/steps;
  for(let i=0;i<steps;i++){
   const a=atStep(i),b=atStep(i+1),h=treadHeight(flight,i);
   const p=[flightPoint(flight,a,-w),flightPoint(flight,a,w),flightPoint(flight,b,w),flightPoint(flight,b,-w)];
   shape(p,[],h,northTread);panel(p[0],p[1],h-RISE/(4*steps),RISE/(2*steps),.023,northTread);
   panel(p[0],p[1],h+.005,.012,.050,trim);
  }
  for(const s of [-w,w]){
   const a=flightPoint(flight,start,s),b=flightPoint(flight,end,s);
   railBetween(a,b,base,base+RISE/2);beam(a,base-.12,b,base+RISE/2-.12,.19,cream,true);
  }
 }
 for(let f=0;f<3;f++){
  const y=f*RISE;
  for(const deck of [liftDock,...floorEscalatorDocks(f)]){
   variant(original,()=>shape(deck,[],y+.011,f?redCarpet:tiles));
   variant(renovated,()=>shape(deck,[],y+.002,cream));
   if(f)for(const [a,b] of edges(deck))panel(a,b,y-.10,.2,.085,cream);
  }
  if(f)for(const z of [229,235]){
   const segs=24;
   for(let i=0;i<segs;i++){
    const xx=142+i*29/segs;
    if(inside(xx+.5,z,holes[f]))railBetween([xx,z],[xx+29/segs,z],y);
   }
  }
 }
 const liftCorners=[[-4,-4],[4,-4],[4,4],[-4,4]].map(([x,z])=>[175+x,232+z]);
 edges(liftCorners).forEach(([a,b],i)=>{
  variant(original,()=>beam(a,0,a,roofBase-.32,.11,silverPaint,true));
  variant(renovated,()=>beam(a,0,a,roofBase-.32,.13,mirror,true));
  if(i===3)return;
  variant(original,()=>{
   panel(a,b,roofBase/2,roofBase,.02,glass);
   for(const [lo,hi] of [[0,.18],[.82,1]])panel(mix(a,b,lo),mix(a,b,hi),roofBase/2,roofBase,.10,silverPaint);
   if(i===1)panel(mix(a,b,.18),mix(a,b,.82),roofBase/2,roofBase,.072,silverPaint);
   if(i===0)panel(mix(a,b,.36),mix(a,b,.64),roofBase/2,roofBase,.072,silverPaint);
   for(const u of [.35,.65])beam(mix(a,b,u),.06,mix(a,b,u),roofBase-.14,.046,silverPaint,true);
   for(let f=0;f<3;f++)panel(a,b,f*RISE+2.55,.13,.11,silverPaint);
  });
  variant(renovated,()=>{
   panel(a,b,roofBase/2,roofBase,.036,graphiteGlass);
   for(const [start,end] of [[0,.17],[.83,1]])panel(mix(a,b,start),mix(a,b,end),roofBase/2,roofBase,.10,mirror);
   for(let f=0;f<3;f++){
    const base=f*RISE;
    panel(mix(a,b,.17),mix(a,b,.83),base+3.79,2.5,.065,gunmetal);
    panel(a,b,base+2.51,.13,.12,darkRail);panel(a,b,base+.18,.29,.12,mirror);
    for(const u of [.35,.65])beam(mix(a,b,u),base+.26,mix(a,b,u),base+2.46,.035,gunmetal,true);
   }
  });
 });
 // Short white guards flank the original lift. Leave the boarding side open.
 for(const [a,b] of [[[170,226],[181,226]],[[181,226],[181,238]],[[181,238],[170,238]]]){
  variant(original,()=>{
   const posts=Math.ceil(at(a,0).distanceTo(at(b,0))/1.3);
   for(let j=0;j<=posts;j++){const p=mix(a,b,j/posts);beam(p,.02,p,1,.032,rail)}
   for(const h of [.22,.47,.72,.99])beam(a,h,b,h,h===.99?.04:.024,rail);
  });
 }
 // Rolled stainless kick plate wraps the tower and stops at its west door.
 variant(renovated,()=>{
  const [cx,cz]=liftCenter;
  const ring=(angle,r)=>[cx+r*Math.cos(angle),cz+r*Math.sin(angle)];
  for(let i=0;i<36;i++){
   const a=-2.37+4.74*i/36,b=-2.37+4.74*(i+1)/36;
   for(const [lower,upper,inner,outer,mat] of [[.025,.10,5.75,5.75,darkRail],[.10,.14,5.75,5.58,mirror],[.14,.43,5.58,5.31,mirror],[.43,.47,5.31,5.19,gunmetal],[.47,.60,5.19,5.03,mirror]]){
    quad([at(ring(a,inner),lower),at(ring(a,outer),upper),at(ring(b,outer),upper),at(ring(b,inner),lower)],mat);
   }
  }
 });
 // A common position display serves every landing and the inside of the car.
 const lens=document.createElement('canvas');lens.width=256;lens.height=64;
 const lensInk=lens.getContext('2d'),lensMap=new T.CanvasTexture(lens);
 lensMap.colorSpace=T.SRGBColorSpace;lensMap.anisotropy=4;
 const lensFace=new T.MeshBasicMaterial({map:lensMap,toneMapped:false});
 let indicatedFloor=-1;
 function indicateFloor(height){
  const floor=Math.round(height/RISE);if(indicatedFloor===floor)return;
  indicatedFloor=floor;
  lensInk.fillStyle='#241e19';lensInk.fillRect(0,0,256,64);
  lensInk.textAlign='center';lensInk.textBaseline='middle';lensInk.font='bold 46px Arial';
  for(let i=0;i<3;i++){
   const x=12+i*79,lit=i===floor;
   lensInk.fillStyle='#544437';lensInk.fillRect(x,6,74,52);
   lensInk.fillStyle=lit?'#e6a550':'#36302b';lensInk.fillRect(x+2,8,70,48);
   lensInk.fillStyle=lit?'#fff4cb':'#938071';lensInk.fillText(String(i+1),x+37,34);
  }
  lensMap.needsUpdate=true;
 }
 indicateFloor(0);
 // All dimensions below are in metres relative to the centre of the car.
 const liftPoint=(east,south)=>[liftCenter[0]+east/SCALE,liftCenter[1]+south/SCALE];
 const liftPart=(x,y,z,w,h,d,mat)=>box(liftPoint(x,z),y,w,h,d,mat);
 const lensGeo=new T.PlaneGeometry(.67,.168);
 function positionLens(x,y){
  add(lensGeo,lensFace,at(liftPoint(x,0),y),qYaw(-Math.PI/2));
 }
 for(let f=0;f<3;f++){
  const y=f*RISE;
  for(const z of [-1.16,1.16]){
   liftPart(-1.265,y+1.23,z,.12,2.46,.16,brass);
   liftPart(-1.332,y+1.23,z,.018,2.46,.043,trim);
  }
  liftPart(-1.265,y+2.57,0,.14,.29,2.48,brass);
  liftPart(-1.343,y+2.57,0,.027,.215,1.01,darkRail);
  positionLens(-1.36,y+2.57);
 }
 // Batch the moving fixtures on their own parent so that they ride together.
 const car=new T.Group(),carParts=new Map();scene.add(car);
 variant(carParts,()=>{
  liftPart(0,-.04,0,2.42,.15,2.42,brass);
  liftPart(0,.044,0,2.28,.016,2.28,black);
  for(let k=0;k<4;k++)liftPart(-1.164+k*.028,.053,0,.012,.009,2.25,trim);
  liftPart(0,2.47,0,2.42,.15,2.42,cream);
  liftPart(0,2.393,0,2.33,.015,2.33,brass);
  liftPart(0,2.38,0,2.19,.023,2.19,underside);
  for(const side of [-1,1]){
   liftPart(0,1.25,side*1.18,2.36,2.38,.028,glass);
   liftPart(0,.16,side*1.167,2.34,.235,.037,brass);
   liftPart(0,.97,side*1.095,2.25,.047,.055,brass);
   for(const xx of [-.82,.82])liftPart(xx,.97,side*1.137,.043,.042,.078,brass);
   for(const xx of [-1.17,1.17])liftPart(xx,1.22,side*1.17,.045,2.44,.045,brass);
   liftPart(0,2.36,side*.89,1.87,.03,.16,glow);
  }
  liftPart(1.17,1.22,0,.025,2.44,2.31,glass);
  liftPart(1.15,.16,0,.04,.235,2.32,brass);
  liftPart(1.06,.97,0,.055,.047,2.17,brass);
  for(const z of [-.82,.82])liftPart(1.115,.97,z,.11,.042,.043,brass);
  liftPart(1.145,2.12,0,.046,.265,.90,brass);
  liftPart(1.115,2.12,0,.02,.214,.83,darkRail);
  positionLens(1.102,2.12);
 });
 lensGeo.dispose();
 emit(carParts,car);
 const escalatorSkirt=material('escalator enamel',0xf0eee8,{side:T.DoubleSide,roughness:.39});
 const [ea,eb]=escalatorEnds,angle=-Math.atan2(eb[1]-ea[1],eb[0]-ea[0]);
 for(let f=0;f<2;f++){
  // Short fluted landing plates and a brass comb make the step-off visible.
  for(const [end,direction] of [[0,-1],[1,1]]){
   const y=(f+end)*RISE+.026;
   const comb=escalatorPoint(end),apron=escalatorPoint(end+direction*.065);
   panel(comb,apron,y,.021,1.22,stairMat);
   for(let rib=-4;rib<=4;rib++){
    const s=rib*.126;
    panel(escalatorPoint(end+direction*.006,s),escalatorPoint(end+direction*.058,s),y+.014,.009,.016,trim);
   }
   panel(escalatorPoint(end,-.60),escalatorPoint(end,.60),y+.017,.013,.045,brass);
  }
  for(let i=0;i<30;i++){
   const p=mix(ea,eb,(i+.5)/30),h=(f+(i+1)/30)*RISE;
   box(p,h-RISE/60,.39,RISE/30,1.21,stairMat,angle);
  }
  {
   const across=(p,s)=>[p[0]+Math.sin(-angle)*2.06*s,p[1]-Math.cos(-angle)*2.06*s];
   quad([at(across(ea,-1),f*RISE-.40),at(across(eb,-1),(f+1)*RISE-.40),at(across(eb,1),(f+1)*RISE-.40),at(across(ea,1),f*RISE-.40)],escalatorSkirt);
  }
  for(const side of [-1,1]){
   const ox=Math.sin(-angle)*2.0*side,oz=-Math.cos(-angle)*2.0*side;
   const a=[ea[0]+ox,ea[1]+oz],b=[eb[0]+ox,eb[1]+oz];
   quad([at(a,f*RISE-.41),at(b,(f+1)*RISE-.41),at(b,(f+1)*RISE+.24),at(a,f*RISE+.24)],escalatorSkirt);
   variant(original,()=>quad([at(a,f*RISE+.24),at(b,(f+1)*RISE+.24),at(b,(f+1)*RISE+.89),at(a,f*RISE+.89)],glass));
   variant(renovated,()=>{
    quad([at(a,f*RISE+.24),at(b,(f+1)*RISE+.24),at(b,(f+1)*RISE+.89),at(a,f*RISE+.89)],smoked);
    beam(a,f*RISE+.24,b,(f+1)*RISE+.24,.055,mirror,true);
   });
   beam(a,f*RISE+.92,b,(f+1)*RISE+.92,.085,black);
   beam(a,f*RISE+.42,b,(f+1)*RISE+.42,.23,trim,true);
  }
 }
 // Tapered, footed pots with an inset soil surface and a rolled-over glaze edge.
 const potProfile=[[.62,0],[.62,.075],[.69,.08],[.84,.24],[.96,.72],[1,.83],[1,.94],[.97,1],[.91,1],[.88,.94],[.88,.82]];
 const potShell=new T.LatheGeometry(potProfile.map(v=>new T.Vector2(...v)),32);temps.push(potShell);
 function plantedPot(p,y,r,h,finish){
  add(potShell,finish,at(p,y),qYaw(0),new T.Vector3(r,h,r));
  cylinder(p,y+h*.86,r*.891,h*.035,soil,true);
 }
 function twig(a,b,radius){
  const delta=b.clone().sub(a),length=delta.length();
  add(branchStem,bark,a.clone().lerp(b,.5),new T.Quaternion().setFromUnitVectors(up,delta.normalize()),new T.Vector3(radius,length,radius));
 }
 function tree(p,y,size){
  plantedPot(p,y,size*.43,.75,pot);
  const root=at(p,y+.65),top=at(p,y+size*1.63);
  top.x+=.07*size;twig(root,top,.064*size);
  for(let i=0;i<13;i++){
   const heading=i*2.4+.43*random(),layer=i/12;
   const reach=(.65+.3*Math.sin(Math.PI*layer)+.14*random())*size,dx=Math.cos(heading),dz=Math.sin(heading);
   const fork=root.clone().lerp(top,.4+.55*layer);
   const crown=fork.clone().add(new T.Vector3(dx*reach,size*(.70+.23*random()),dz*reach));
   const elbow=fork.clone().lerp(crown,.57);elbow.y+=size*.12;
   twig(fork,elbow,size*.027);twig(elbow,crown,size*.015);
   for(let j=0;j<6;j++){
    const stem=elbow.clone().lerp(crown,j/5);
    const dir=heading+(j%2?1:-1)*(.53+.96*random()),span=size*(.31+.22*random());
    const tip=stem.clone().add(new T.Vector3(Math.cos(dir)*span,size*(random()*.22-.23),Math.sin(dir)*span));
    twig(stem,tip,.008*size);
    for(let k=1;k<=4;k++)for(const side of [-1,1]){
     const length=size*(.13+.10*random()),bearing=dir+side*(.57+k*.12);
     const leafRoot=stem.clone().lerp(tip,(k-.48+(side+1)*.13)/4);
     add(figBlade,leaf[(i+j+k)%leaf.length],leafRoot,qYaw(-bearing),new T.Vector3(length,length,length));
    }
   }
  }
 }
 for(const [p,sz] of [[[122,201],1.45],[[168,220],1.50],[[193,248],1.50],[[132,157],1.46],[[115,109],1.49],[[194,276],1.52]]){
  if(p[0]===168||p[0]===193)variant(original,()=>tree(p,0,sz));else tree(p,0,sz);
 }
 // Broad-leaved plants sit in low pots at the edges of the elevator court.
 variant(renovated,()=>{
  for(const p of [[143,216],[194,245]]){
   plantedPot(p,0,.36,.47,trough);
   // Three crowns break the radial silhouette. Every blade starts inside the soil.
   for(let clump=0;clump<3;clump++){
    const phase=clump*2.08+p[0],root=at(p,.413);
    root.x+=Math.cos(phase)*.12;root.z+=Math.sin(phase)*.12;
    for(let j=0;j<10;j++){
     const dir=j*2.4+phase,reach=.25+.27*(j%5)/4,rise=.31+.24*((j+2)%5)/4;
     add(lilyBlade,leaf[(clump+j)%leaf.length],root,qYaw(-dir),new T.Vector3(reach,rise,reach*1.05));
    }
   }
  }
 });
 // A single rounded plank is reused for the seat and the tilted back. Keeping
 // its UVs in metres makes the grain run along the full length of each slat.
 const seatWood=material('bench timber',0xffffff,{map:benchTimber(),roughness:.43});
 const plankProfile=new T.Shape();
 const halfLength=1.17,halfWidth=.050,r=.029;
 plankProfile.moveTo(-halfLength+r,-halfWidth);
 plankProfile.lineTo(halfLength-r,-halfWidth);
 plankProfile.quadraticCurveTo(halfLength,-halfWidth,halfLength,-halfWidth+r);
 plankProfile.lineTo(halfLength,halfWidth-r);
 plankProfile.quadraticCurveTo(halfLength,halfWidth,halfLength-r,halfWidth);
 plankProfile.lineTo(-halfLength+r,halfWidth);
 plankProfile.quadraticCurveTo(-halfLength,halfWidth,-halfLength,halfWidth-r);
 plankProfile.lineTo(-halfLength,-halfWidth+r);
 plankProfile.quadraticCurveTo(-halfLength,-halfWidth,-halfLength+r,-halfWidth);
 const plank=new T.ExtrudeGeometry(plankProfile,{depth:.042,steps:1,curveSegments:2,bevelThickness:.009,bevelSize:.009,bevelSegments:1});
 plank.translate(0,0,-.021);plank.rotateX(-Math.PI/2);temps.push(plank);
 const coords=plank.attributes.position,grain=plank.attributes.uv;
 for(let i=0;i<coords.count;i++)grain.setXY(i,coords.getX(i)/2.40+.5,.50+coords.getZ(i)*6+coords.getY(i)*2.4);
 const tiltBack=new T.Quaternion().setFromAxisAngle(new T.Vector3(1,0,0),-1.37);
 function bench(p,angle){
  const rot=(u,v)=>[p[0]+(Math.cos(angle)*u+Math.sin(angle)*v)/SCALE,p[1]+(-Math.sin(angle)*u+Math.cos(angle)*v)/SCALE];
  const frame=qYaw(angle),back=frame.clone().multiply(tiltBack);
  for(const x of [-.81,.81]){
   box(rot(x,0),.035,.19,.055,.55,black,angle);
   beam(rot(x,-.19),.055,rot(x,-.06),.414,.074,black,true);
   beam(rot(x,.19),.055,rot(x,.07),.414,.074,black,true);
   box(rot(x,0),.41,.09,.056,.53,black,angle);
   beam(rot(x,.18),.405,rot(x,.29),.91,.054,black,true);
  }
  for(let j=0;j<4;j++)add(plank,seatWood,at(rot(0,-.195+j*.128),.469),frame);
  for(let j=0;j<3;j++)add(plank,seatWood,at(rot(0,.198+j*.024),.595+j*.125),back);
 }
 for(const {p,yaw} of courtBenches)bench(p,yaw);
 // Photo-based food-court furniture keeps the original table and seat centers.
 // Slim chair backs stay within the old stools' footprints.
 const foodBase=2*RISE;
 variant(original,()=>{
 for(const p of foodCourtTables){
  cylinder(p,foodBase+.779,.596,.077,wood,true);
  cylinder(p,foodBase+.78,.58,.08,cream,true);
  cylinder(p,foodBase+.38,.06,.76,trim);
  cylinder(p,foodBase+.032,.18,.045,trim,true);
  for(const az of [0,2.1,4.2]){
   const radial=[Math.cos(az),Math.sin(az)],tangent=[-radial[1],radial[0]];
   const q=[p[0]+radial[0]*2.45,p[1]+radial[1]*2.45];
   const back=(side,out=.12)=>[q[0]+(radial[0]*out+tangent[0]*side*.16)/SCALE,q[1]+(radial[1]*out+tangent[1]*side*.16)/SCALE];
   cylinder(q,foodBase+.44,.23,.10,wood);
   cylinder(q,foodBase+.2,.046,.4,trim);
   for(const side of [-1,1])beam(back(side),foodBase+.43,back(side,.14),foodBase+.88,.018,rail);
   for(const h of [.65,.80])panel(back(-1,.13),back(1,.13),foodBase+h,.102,.038,wood);
  }
 }
 // Low ceramic-tiled dividers and planting echo the film photographs. The
 // visible outlines are shared with level-three collision in the floor plan.
 const planterJoint=material('food court planter joints',0x8a7561);
 const planterTiles=[material('food court warm ceramic',0xcbb493),material('food court light ceramic',0xd5c2a3)];
 for(const bed of foodCourtPlanters){
  const dx=bed.b[0]-bed.a[0],dz=bed.b[1]-bed.a[1],angle=-Math.atan2(dz,dx);
  box(bed.center,foodBase+(bed.height-.06)/2,bed.length-.008,bed.height-.06,bed.width-.008,planterJoint,angle);
  for(const [a,b] of edges(bed.outline)){
   const length=at(a,0).distanceTo(at(b,0)),cols=Math.ceil(length/.17),rows=3;
   for(let row=0;row<rows;row++)for(let col=0;col<cols;col++){
    const gap=.005/length;
    panel(mix(a,b,col/cols+gap),mix(a,b,(col+1)/cols-gap),foodBase+.105+row*.185,.176,.006,planterTiles[(col+row*3)%5===0?1:0]);
   }
   panel(a,b,foodBase+bed.height-.0175,.035,.085,wood);
  }
  shape(bed.outline,[],foodBase+bed.height-.036,soil);
  for(let clump=0;clump<6;clump++){
   const p=mix(bed.a,bed.b,(clump+.5)/6),root=at(p,foodBase+bed.height-.025);
   for(let j=0;j<11;j++){
    const dir=j*2.4+clump*.73,reach=.18+.045*(j%3),rise=.24+.065*((j+1)%3);
    add(lilyBlade,leaf[(j+clump)%leaf.length],root,qYaw(-dir),new T.Vector3(reach,rise,reach));
   }
  }
  if(bed.tree){
   const {p,height,crownRadius,stemRadius}=bed.tree,root=at(p,foodBase+bed.height-.03);
   const top=at(p,foodBase+height-.40);top.x+=.035;
   twig(root,top,stemRadius);
   for(let i=0;i<10;i++){
    const dir=i*2.4,reach=crownRadius*(.52+.20*Math.sin(i*1.3)**2);
    const fork=root.clone().lerp(top,.43+.045*i),tip=at(p,foodBase+height-.75+.22*Math.sin(i*.9));
    tip.x+=Math.cos(dir)*reach;tip.z+=Math.sin(dir)*reach;
    twig(fork,tip,.013);
    for(let j=0;j<5;j++)for(const side of [-1,1]){
     const bearing=dir+side*(.70+j*.23),origin=fork.clone().lerp(tip,.35+j*.15);
     const end=origin.clone().add(new T.Vector3(Math.cos(bearing)*.16,.06-Math.abs(j-2)*.018,Math.sin(bearing)*.16));
     twig(origin,end,.005);
     for(let k=1;k<=3;k++){
      const sprout=origin.clone().lerp(end,k/3),length=.12+.015*((i+j+k)%3);
      add(figBlade,leaf[(i+j+k)%leaf.length],sprout,qYaw(-bearing-side*.65),new T.Vector3(length,length,length));
     }
    }
   }
  }
 }
 });
 variant(renovated,()=>buildRenovatedFoodCourt({
  base:foodBase,at,add,box,panel,cylinder,beam,quad,shape,material,
  cream:courtStone,green:courtGreen,metal:trim,brass:guardBrass,
  soil,leaf,lilyBlade,glass:smoked,glow
 }));
 const arcadeBase=RISE*2;
 const carpetCanvas=document.createElement('canvas');carpetCanvas.width=carpetCanvas.height=128;
 const cg=carpetCanvas.getContext('2d');cg.fillStyle='#241d38';cg.fillRect(0,0,128,128);
 for(let i=0;i<145;i++){
  const x=random()*128,y=random()*128;cg.fillStyle=['#604569','#b95f83','#428785','#9e8155'][i%4];
  cg.fillRect(x,y,3,1);cg.fillRect(x+2,y-1,2,1);
 }
 const carpetTex=new T.CanvasTexture(carpetCanvas);carpetTex.colorSpace=T.SRGBColorSpace;
 carpetTex.wrapS=carpetTex.wrapT=T.RepeatWrapping;carpetTex.repeat.set(.46,.46);carpetTex.anisotropy=4;
 const arcadeCarpet=material('arcade carpet',0xffffff,{map:carpetTex});
 const ceiling=material('arcade ceiling',0x202431,{side:T.DoubleSide});
 for(const [finish,group] of [['brick',original],['photo',renovated]])variant(group,()=>{
  const {block:room}=arcadeForEra(finish);
  shape(room.poly,[],arcadeBase+.021,arcadeCarpet);
  shape(room.poly,[],arcadeBase+4.38,ceiling);
  for(let i=room.front.length-1;i<room.poly.length;i++){
   const a=room.poly[i],b=room.poly[(i+1)%room.poly.length];
   panel(a,b,arcadeBase+2.1,4.25,.10,palette[4]);panel(a,b,arcadeBase+2.9,.075,.14,pink);panel(a,b,arcadeBase+2.73,.045,.15,teal);
  }
 });
 const screenTextures=[];
 function artwork(canvas,game,animated=false){
  const tex=new T.CanvasTexture(canvas);tex.colorSpace=T.SRGBColorSpace;
  tex.name=game.title+(animated?' attract screen':' marquee');
  if(animated){tex.repeat.x=.25;tex.magFilter=T.NearestFilter;tex.minFilter=T.LinearFilter;screenTextures.push(tex)}
  else tex.anisotropy=8;
  const mat=new T.MeshBasicMaterial({map:tex,toneMapped:false});
  mat.name=tex.name;mat.userData={arcadeTitle:game.title,arcadeYear:game.year,arcadePart:animated?'screen':'marquee'};
  return mat;
 }
 // Shared favorites reuse their art and finishes in both era batches.
 const cabinetStyles=new Map();
 function cabinetStyle(game){
  if(!cabinetStyles.has(game)){
   const art=cabinetArtFor(game);
   cabinetStyles.set(game,{
    laminate:material(game.title+' laminate',game.body),
    edge:material(game.title+' trim',game.accent,{roughness:.4}),
    marquee:artwork(art.marquee,game),screen:artwork(art.screen,game,true)
   });
  }
  return cabinetStyles.get(game);
 }
 const playerColors=[0xcd4247,0x63a3dc,0xf1b52c,0x59b678].map((color,i)=>material('Player '+(i+1)+' controls',color));
 function cabinet({p,yaw,width,game,base=arcadeBase}){
  const off=(x,z)=>[p[0]+(Math.cos(yaw)*x+Math.sin(yaw)*z)/SCALE,p[1]+(-Math.sin(yaw)*x+Math.cos(yaw)*z)/SCALE];
  const y=base,scale=width/.87;
  const {laminate,edge,marquee:marqueeArt,screen:screenArt}=cabinetStyle(game);
  box(p,y+.55,.81*scale,1.08,.76,black,yaw);
  box(off(0,-.09),y+1.41,.81*scale,.82,.53,laminate,yaw);
  for(const side of [-1,1]){
   box(off(side*(width/2-.032),.02),y+.95,.058,1.85,.77,laminate,yaw);
   box(off(side*(width/2-.03),.403),y+.93,.042,1.79,.032,edge,yaw);
  }
  box(off(0,.08),y+1.91,width,.32,.75,black,yaw);
  const marquee=new T.PlaneGeometry(width-.07,.246);
  add(marquee,marqueeArt,at(off(0,.464),y+1.91),qYaw(yaw));marquee.dispose();
  box(off(0,.21),y+1.39,.73*scale,.57,.23,black,yaw);
  const face=game.players?new T.PlaneGeometry(.65,.49):new T.PlaneGeometry(.55,.42);face.rotateX(-.14);
  add(face,screenArt,at(off(0,.364),y+1.39),qYaw(yaw));face.dispose();
  box(off(0,.36),y+.96,.81*scale,.11,.40,laminate,yaw);
  if(game.players){
   const station=(width-.10)/game.players;
   for(let player=0;player<game.players;player++){
    const center=(player+.5-game.players/2)*station;
    const stick=off(center-.26*station,.41),color=playerColors[player];
    cylinder(stick,y+1.068,.018,.115,trim);cylinder(stick,y+1.14,.041,.061,color,true);
    for(let n=0;n<game.buttons;n++){
     const x=center-.015*station+(n%3)*.056,z=.385+Math.floor(n/3)*.067;
     cylinder(off(x,z),y+1.034,.023,.035,color,true);
    }
   }
  }else{
   const control=off(game.buttons===0?0:-.17,.40);
   if(game.control==='dual'){
    for(const sx of [-.19,.19]){
     cylinder(off(sx,.40),y+1.068,.018,.115,trim);cylinder(off(sx,.40),y+1.14,.046,.061,edge,true);
    }
   }else if(game.control==='stick'){
    cylinder(control,y+1.068,.018,.115,trim);cylinder(control,y+1.14,.046,.061,edge,true);
   }else if(game.control==='dial')cylinder(control,y+1.059,.061,.065,black,true);
   else if(game.control==='ball'){
    const ball=new T.SphereGeometry(.065,16,10);
    add(ball,cream,at(control,y+1.014));ball.dispose();
   }
   for(let n=0;n<game.buttons;n++){
    const cx=game.control==='buttons'?-.14+n*.14:.02+n*.075;
    cylinder(off(cx,.41+(n%2)*.047),y+1.034,.031,.035,edge,true);
   }
  }
  box(off(0,.39),y+.52,.31,.40,.047,trim,yaw);box(off(0,.425),y+.52,.26,.32,.02,black,yaw);
  for(const u of [-.064,.064]){box(off(u,.446),y+.60,.067,.09,.023,pink,yaw);box(off(u,.459),y+.61,.013,.05,.01,black,yaw);}
  box(off(0,.434),y+.395,.08,.04,.014,trim,yaw);
 }
 variant(original,()=>arcadeCabinetsForEra('brick').forEach(cabinet));
 variant(renovated,()=>arcadeCabinetsForEra('photo').forEach(cabinet));
 let bankCanyonSeat;
 variant(renovated,()=>{bankCanyonSeat=buildCanyonCabinet({scene,box,at,add,black,trim,material,placement:arcadeForEra('photo').canyon})});
 const felixPinball=buildFelixPinballCabinet();
 let bankCastleCanyonSeat;
 function buildCastleArcade(){
  const [w,n,e,s]=castleArcadeBounds;
  shape([[w,n],[e,n],[e,s],[w,s]],[],castleArcadeFloor+.002,arcadeCarpet);
  castleArcadeCabinets.forEach(cabinet);
  // Geometry and textures are shared with the original machines. Only their
  // transforms and the batched upright vertex positions are new.
  const games=cacheStaticTransform(new T.Group());games.name='Castle Park featured arcade games';surroundings.add(games);
  const feature=castleArcadeFeatures.felix,felix=felixPinball.clone(true);
  felix.name='Castle Park Felix pinball';felix.position.copy(at(feature.p,feature.base));felix.rotation.y=feature.yaw;
  felix.userData={...felix.userData,era:'all-built',location:'castle-park'};games.add(felix);
  bankCastleCanyonSeat=buildCanyonCabinet({scene:games,box,at,add,black,trim,material,
   placement:castleArcadeFeatures.thunderBlade,shared:bankCanyonSeat.resources});
  bankCastleCanyonSeat.root.name='Castle Park Thunder Blade motion seat';
  for(const z of [n+1,s-1]){
   panel([w+2,z],[e-2,z],2.80,.07,.10,pink);
   panel([w+2,z],[e-2,z],2.64,.045,.11,teal);
  }
  return {uprights:castleArcadeCabinets.length,features:games};
 }
 for(const [finish,group] of [['brick',original],['photo',renovated]])variant(group,()=>{
  const {point}=arcadeForEra(finish);
  for(const z of [208,221,232])panel(point([244.8,z]),point([262.2,z]),arcadeBase+4.20,.075,.12,teal);
 });
 const windowBooth=buildWindowBooth({scene,add,base:RISE,box,panel,cylinder,shape,material,cream,trim,wood,black,glow,shopGlass,sign,at});
 const timeOutRooms={};
 for(const [finish,group] of [['brick',original],['photo',renovated]])variant(group,()=>{
  timeOutRooms[finish]=buildTimeOutRoom({material,add,at,box,panel,cylinder,black,wood,trim,brass},{finish});
 });
 const freewayGroup=cacheStaticTransform(new T.Group()),openRoad=cacheStaticTransform(new T.Group()),closedRoad=cacheStaticTransform(new T.Group());
 freewayGroup.name='West freeway';freewayGroup.add(openRoad,closedRoad);surroundings.add(freewayGroup);
 const modernExteriorBatches=new Map(),exteriorBatches=new Map(),roadBatches=new Map(),openBatches=new Map(),closedBatches=new Map(),hayvenhurstBatches=new Map(),mailboxBatches=new Map();
 const billboards=buildBillboards(scene,world,{sharedParent:surroundings});
 let exteriorDetails;
 variant(exteriorBatches,()=>{exteriorDetails=buildExterior({historic:draw=>variant(shared,draw),modernOnly:draw=>variant(modernExteriorBatches,draw),originalHistoric:draw=>variant(original,draw),renovatedHistoric:draw=>variant(renovated,draw),freewayScenery:draw=>variant(roadBatches,draw),original:draw=>variant(openBatches,draw),renovated:draw=>variant(closedBatches,draw),revealHouses:draw=>variant(hayvenhurstBatches,draw),protectedMailbox:draw=>variant(mailboxBatches,draw),treeParents:{historic:scene,shared:surroundings,hayvenhurst:hayvenhurstGroup},buildCastleArcade,material,box,panel,beam,cylinder,shape,sign,add,at,quad,cream,trim,wood,black,glow,tiles,snowCaps})});
 let scatteredHouseStats;
 variant(exteriorBatches,()=>{scatteredHouseStats=buildScatteredHouses({material,box,panel,beam,shape,quad,at,snowCaps})});
 const parkingRail=(a,b,y,by=y)=>{
  railBetween(a,b,y,by);
  variant(modernExteriorBatches,()=>{
   glassGuard(a,b,y,by);
   const count=Math.max(1,Math.ceil(at(a,y).distanceTo(at(b,by))/1.7));
   for(let i=0;i<count;i++){const u=i/count,p=mix(a,b,u),h=y+(by-y)*u;beam(p,h,p,h+1.02,.041,darkRail,true)}
  });
 };
 variant(exteriorBatches,()=>buildLowerPlaza({material,add,at,box,panel,cylinder,shape,beam,railBetween:parkingRail,quad,sign,cream,black,glow,trim}));
 variant(modernExteriorBatches,()=>{
  const closure=modernLowerClosure;
  panel(closure.a,closure.b,-RISE+closure.height/2,closure.height,closure.depth,trim);
  for(const side of [1,-1]){
   const t=1+side*.014,a=lowerEscalatorPoint(t,side*.98),b=lowerEscalatorPoint(t,-side*.98);
   sign(a,b,-RISE+1.76,.31,'ENTRY CLOSED',1);
   sign(a,b,-RISE+1.27,.24,'STREET EXIT VIA',1);
   sign(a,b,-RISE+.94,.24,'PARKING RAMP',1);
  }
  // Replace the old parking-side instruction at the same doorway.
  sign([147.3,262.40],[160.7,262.40],-RISE+3.12,.66,'STREET EXIT VIA PARKING RAMP',1);
 });
 buildRobinsonsStairs({box,panel,beam,shape,sign,SCALE,stairMat,cream,trim,brass,wood});
 atlasTex.needsUpdate=true;
 const earlyGroup=cacheStaticTransform(new T.Group()),photoGroup=cacheStaticTransform(new T.Group());scene.add(earlyGroup,photoGroup);
 earlyGroup.name='1980s interiors and storefronts';photoGroup.name='1990s interiors and storefronts';
 earlyGroup.add(felixPinball);photoGroup.add(bankCanyonSeat.root);
 windowMerchandise.finish({brick:earlyGroup,photo:photoGroup});
 for(const p of [[202,248],[141,238]]){
  const light=new T.PointLight(0xff7187,13,7,2);light.position.copy(at(p,2.7));photoGroup.add(light);
 }
 function emit(source,parent,castShadows=true){
  for(const [m,b] of source){
   const g=new T.BufferGeometry();g.setAttribute('position',new T.BufferAttribute(consumeFloat32(b.p),3));g.setAttribute('normal',new T.BufferAttribute(consumeFloat32(b.n),3));g.setAttribute('uv',new T.BufferAttribute(consumeFloat32(b.uv),2));
   if(b.colors)g.setAttribute('color',new T.BufferAttribute(consumeFloat32(b.colors),3));
   // This batch has its own typed copy now. Release its temporary arrays
   // before indexing and processing the next material, reducing startup peak.
   source.delete(m);indexExactGeometry(g);
   // Exact local bounds let nearby-story raycasts reject unrelated batches
   // before testing their triangles. The rendered geometry stays unchanged.
   g.computeBoundingBox();g.computeBoundingSphere();const mesh=cacheStaticTransform(new T.Mesh(g,m));mesh.castShadow=castShadows&&!m.transparent&&m!==signMat;mesh.receiveShadow=!m.transparent;
   if(m===skylightG||m===roofGlazing)snowGlazingMeshes.push(mesh);
   if(m===snowCaps){mesh.visible=snowEnabled;snowCapMeshes.push(mesh)}
   parent.add(mesh);
  }
  // Typed attributes now own the geometry. Release the construction arrays
  // even when an era/interaction closure keeps this builder's context alive.
  source.clear();
 }
 const filmKit=createFilmKit({add,at,variant,material,reflections});
 // Each display keeps its own bounds for culling. Consolidate opaque paint
 // while retaining artwork, glass and the glove's individually shaded sequins.
 const tributes=createValleyTributes(surroundings,group=>{
  const batch=new Map();
  variant(batch,()=>{
   for(const part of [...group.children]){
    const m=part.material;
    if(!part.isMesh||!m.isMeshStandardMaterial||m.map||m.transparent||m.vertexColors||m.emissive.getHex())continue;
    add(part.geometry,m,part.position,part.quaternion,part.scale);
    group.remove(part);
   }
  });
  emit(filmKit.combinePaints(batch),group,false);
 });
 filmKit.build(buildFilmPhones,46);
 for(const build of [buildFilmShopping,buildFilmCurios,buildFilmReflections,buildFilmTempest])filmKit.build(build,28);
 filmKit.finishBuild(emit,{shared:scene,brick:earlyGroup,photo:photoGroup});
 emit(shared,scene);emit(original,earlyGroup);emit(renovated,photoGroup);
 emit(exteriorBatches,surroundings);emit(modernExteriorBatches,modernExterior);
 emit(hayvenhurstBatches,hayvenhurstGroup);
 emit(mailboxBatches,mailboxGroup);
 emit(roadBatches,freewayGroup);emit(openBatches,openRoad);emit(closedBatches,closedRoad);
 const snowTints=[['planted strips',0xe8edf1],['Castle Park planted gardens',0xe8edf1],['Station 88 forecourt grass',0xe8edf1],
  ['Castle Park course 1',0xf1f3f4],['Castle Park course 2',0xf1f3f4],['Castle Park course 3',0xf1f3f4],['distant ridgeline 0',0xd1dbe5],
  ['distant ridgeline 1',0xdde4eb],['distant ridgeline 2',0xe9edf1]].map(([name,snow])=>{
   const m=materials[name];return {m,snow,normal:m.color.getHex()};
  });
 function applySnow(){
  for(const [m,color,opacity,roughness] of [[skylightG,finishPhoto?0xb8e3ee:0xf4f3e9,finishPhoto?.13:.48,.25],
   [roofGlazing,0xbbdce0,.085,.33]]){
   m.color.set(snowEnabled?0xf1f4f6:color);m.opacity=snowEnabled?1:opacity;m.roughness=snowEnabled?.96:roughness;
   if(m.transparent===snowEnabled){m.transparent=!snowEnabled;m.needsUpdate=true}
   m.depthWrite=snowEnabled;
  }
  roofSurface.color.set(snowEnabled?0xf1f4f6:finishPhoto?0xe1e0dc:0xddd5cb);
  for(const {m,snow,normal} of snowTints)m.color.set(snowEnabled?snow:normal);
  for(const mesh of snowGlazingMeshes){mesh.castShadow=snowEnabled;mesh.receiveShadow=snowEnabled}
  for(const mesh of snowCapMeshes)mesh.visible=snowEnabled;
 }
 function setSnow(enabled){
  snowEnabled=!!enabled;applySnow();
  distantNeighborhood.setSnow(snowEnabled);redevelopment?.setSnow(snowEnabled);
  exteriorDetails?.setBasinSnow?.(snowEnabled);
 }
 function setFinish(photo){
  finishPhoto=!!photo;
  billboards.setFinish(finishPhoto);
  exteriorDetails?.setEra(modernEnabled?'modern':finishPhoto?'photo':'brick');
  tributes.setEra(modernEnabled?'modern':finishPhoto?'photo':'brick');
  exteriorDetails?.setTreeGrowth(photo);
  timeOutRooms.brick.setFinish(false);timeOutRooms.photo.setFinish(true);
  openRoad.visible=!photo;closedRoad.visible=photo;
  earlyGroup.visible=!photo;photoGroup.visible=photo;
  tiles.map=photo?stoneMap:brickMap;tiles.color.set(photo?0xffffff:0xd3cac3);tiles.roughness=photo ? .23 : .75;tiles.envMapIntensity=photo ? .52 : 0;
  if(!!carpet.map!==!!photo){carpet.map=photo?stoneMap:null;carpet.needsUpdate=true}
  carpet.color.set(photo?0xffffff:0x974528);carpet.roughness=photo?.25:.76;paving.color.set(photo?0xe8e0cc:0xc7bda9);
  skylightG.color.set(photo?0xb8e3ee:0xf4f3e9);skylightG.opacity=photo ? .13 : .48;
  underside.color.set(photo?0xe1e0dc:0xddd5cb);cream.color.set(photo?0xf2f0e9:0xf4f1ea);
  seatWood.color.set(photo?0xfff5e1:0xf5c8b1);
  rail.color.set(photo?0xfaf3e5:0xf7f7f3);
  glass.color.set(photo?0x728797:0x96c3c6);glass.opacity=photo ? .40 : .24;
  brass.color.set(photo?0xbdc5ce:0xcb9e56);northTread.color.set(photo?0x727176:0x785f58);
  applySnow();
 }
 setFinish(true);
 [boxG,cylG,roundG,...temps].forEach(g=>g.dispose());
 return {
  setChristmas,setSnow,setBotScan,windowBooth,setModern,setHayvenhurstRevealed,
  neighborhoodStats:distantNeighborhood.stats,scatteredHouseStats,tributes,
  bankCanyonSeat,bankCastleCanyonSeat,
  setFreewayVisible(visible){freewayGroup.visible=visible},
  setFinish,setCinemaProgram,showProjection,redrawStorefrontSigns:storefrontSigns.redraw,
  restoreSigns(){storefrontSigns.redraw();for(const draw of labelPainters)draw();atlasTex.needsUpdate=true},
  refreshScreens(frame){bankCanyonSeat(Math.sin(frame*.33)*.4);screenTextures.forEach((tex,i)=>tex.offset.x=((frame+i)%4)/4)},
  moveCabin(height){car.position.y=height;indicateFloor(height)}
 };
}
