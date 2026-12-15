import {compact} from './mobile-graphics.mjs';
import * as T from './vendor/three.module.min.js';
import {SCALE,RISE,blocksForEra,shopFace} from './plan.mjs';
import {createCameraWindow} from './camera-window.mjs';
import {electronicsStop} from './district-plan.mjs';
import {stockFor,allStockItems} from './store-stock.mjs';
import {onRetailImageReady,drawRetailImage} from './retail-image-atlas.mjs';
import {softwareDemoScreens,softwareScreensFor} from './software-game-art.mjs';
import {fitWindowItem} from './window-display-fit.mjs';
import {getToyWindowFigure} from './toy-window-figures.mjs';
import {createWindowArtwork,windowAdItems} from './window-artwork.mjs';
import {comicWindowItems} from './comic-window-posters.mjs';

const windowSelections=new Map();
const paneKey=(id,point,base)=>id+':'+[base,...point].map(n=>n.toFixed(6)).join(':');
const classicEra=finish=>finish==='brick'?'brick':'photo';
const albumWindowItems=new WeakMap();
// Window-only artwork: preserve the selected album identity and original
// shelf package, but show the square cover without cassette/CD-case graphics.
function albumWindowItem(item){
 if(albumWindowItems.has(item))return albumWindowItems.get(item);
 const cover=item.coverArt;
 if(!cover?.atlas||!cover.rect)return item;
 const display=Object.freeze({...item,id:'sam-goody-window-'+item.musicCoverId,
  sourceItem:item,windowAlbum:true,musicPackage:false,format:'album cover poster',
  size:Object.freeze([1,1,.012]),
  art:(g,w,h)=>{
   if(drawRetailImage(cover.atlas,cover.rect,g,w,h))return;
   g.fillStyle='#302f3b';g.fillRect(0,0,w,h);
  }});
 albumWindowItems.set(item,display);return display;
}
// Separate promotional art from actual merchandise. Full size means the
// original pre-171 safe cavity fit, not a blanket enlargement of all goods.
export function fitStoreWindowItem(id,item,paneWidth,{preferred=false}={}){
 const poster=id===144||([238,380].includes(id)&&!!(item.windowPoster||item.coverArt)&&!item.model);
 const full=id===106||item.windowAlbum||id===380&&poster;
 if(full||poster){
  // The signed Sam Goody front matches the existing 1.1439 m side albums
  // (Thriller/Purple Rain and Millennium/Spice). Side frontages keep their fit.
  const maxScale=id===375&&item.windowAlbum&&preferred?1.1439:Infinity;
  const fitted=fitWindowItem(item,paneWidth,maxScale);
  return full?fitted:fitWindowItem(item,paneWidth,fitted.scale*.8);
 }
 return fitWindowItem(item,paneWidth,1);
}
export const hasWindowEraChange=id=>windowAdItems.some(item=>item.windowSource.storeId===id);

// One pure selection plan drives rendering, source preparation and checks.
// Album identities remain unique across all frontage calls, regardless of
// package format or rendering order. Display ads never enter shelf stock.
export function getWindowSelections(finish='photo'){
 const era=classicEra(finish);if(windowSelections.has(era))return windowSelections.get(era).rows;
 const rows=[],usedMusic=new Map();
 for(const [level,blocks] of blocksForEra(era).entries())for(const block of blocks){
  for(const [frontage,id] of block.ids.entries()){
   const stock=stockFor(id,era);if(!stock)continue;
   const face=shopFace(block,frontage),merchandise=id===238?stock.items.filter(item=>!item.model):stock.items;
   const music=stock.kind==='music';if(music&&!usedMusic.has(id))usedMusic.set(id,new Set());
   for(const [lo,hi] of face.windows){
    const spans=Math.max(1,Math.ceil(face.w*(hi-lo)/2.5)),start=Math.round(Math.abs(face.point(lo)[0]))%merchandise.length;
    for(let pane=0;pane<spans;pane++){
     let item=merchandise[(start+pane)%merchandise.length];
     if(id===106){
      const heroes=era==='brick'?['Optimus Prime','Luke Skywalker']:['Dino Megazord','Iron Man'];
      item=merchandise.find(candidate=>candidate.name===heroes[((lo===0?0:1)+pane)%2])||item;
     }else if(music){
      const used=usedMusic.get(id),identity=candidate=>candidate.musicCoverId||candidate.artist+'|'+candidate.name;
      item=undefined;
      for(let step=0;step<merchandise.length;step++){
       const candidate=merchandise[(start+pane+step)%merchandise.length];
       if(!used.has(identity(candidate))){item=candidate;used.add(identity(candidate));break}
      }
     }
     if(!item)continue;
     // Sam Goody's windows show promotional square album artwork, not
     // physical packages. The original shelf items and art remain untouched.
     if(id===375)item=albumWindowItem(item);
     const point=face.point(lo+(hi-lo)*(pane+.5)/spans),base=level*RISE;
     rows.push({id,era,level,frontage,side:lo,pane,point,base,item,
      preferred:frontage===(block.signFaces?.[id]??block.ids.indexOf(id)),key:paneKey(id,point,base)});
    }
   }
  }
 }
 for(const id of new Set(windowAdItems.map(item=>item.windowSource.storeId))){
  const ads=windowAdItems.filter(item=>item.windowSource.storeId===id&&item.windowSource.era===era);
  const slots=rows.filter(row=>row.id===id).sort((a,b)=>Number(b.preferred)-Number(a.preferred)||a.pane-b.pane);
  ads.forEach((item,index)=>{if(slots[index])slots[index].item=item});
 }
 if(era==='photo'){
  const slots=rows.filter(row=>row.id===144&&row.preferred).sort((a,b)=>a.side-b.side||a.pane-b.pane);
  const uncanny=stockFor(144,era).items.find(item=>item.coverArt?.id==='cover-uncanny-x-men-268');
  // Keep the approved Uncanny #268 in its existing third pane. The other
  // three fronts follow the requested Spider-Man, X-Men, Deadpool order.
  [comicWindowItems[0],comicWindowItems[1],uncanny,comicWindowItems[2]].forEach((item,index)=>{
   if(item&&slots[index])slots[index].item=item;
  });
 }
 windowSelections.set(era,{rows,byPane:new Map(rows.map(row=>[row.key,row]))});return rows;
}

function selectedWindow(id,finish,point,base){
 const era=classicEra(finish);getWindowSelections(era);
 return windowSelections.get(era).byPane.get(paneKey(id,point,base));
}

// Window merchandise, shelf fronts and browsing share illustrations and supplied photos.
export function createFavoriteDisplays({add,at,box,material,panel,sign,shape,cylinder,mountedLettering}){
 const colors=new Map(),windowColors=new WeakMap();
 function paint(color){
  if(!colors.has(color))colors.set(color,material('Retail '+color,color));
  return colors.get(color);
 }
 function windowPaint(palette,color){
  const options=palette[color];if(!options)return paint(color);
  let colors=windowColors.get(palette);
  if(!colors){colors=new Map();windowColors.set(palette,colors)}
  if(!colors.has(color))colors.set(color,material('Window figure '+color,color,options));
  return colors.get(color);
 }
 const up=new T.Vector3(0,1,0),ball=new T.SphereGeometry(1,12,8);
 const rotation=angle=>new T.Quaternion().setFromAxisAngle(up,angle);
 const blank='#e3d9c4',edge='#484541';
 const items=allStockItems,artwork=[...items,...softwareDemoScreens];
 // Keep shelf art in a single texture that fits the minimum WebGL 2 texture limit.
 // The browse panel draws the original artwork directly at its own resolution.
 const columns=Math.ceil(Math.sqrt(artwork.length)),cell=Math.min(256,Math.floor((compact?1024:2048)/columns)),tileScale=cell/256;
 const atlas=document.createElement('canvas');atlas.width=columns*cell;atlas.height=Math.ceil(artwork.length/columns)*cell;
 const g=atlas.getContext('2d'),tiles=new Map();
 function faceGeometry(x,y,w,h){
  const face=new T.PlaneGeometry(1,1),uv=face.attributes.uv;
  for(let i=0;i<uv.count;i++)uv.setXY(i,(x+.5+uv.getX(i)*(w-1))*tileScale/atlas.width,1-(y+.5+(1-uv.getY(i))*(h-1))*tileScale/atlas.height);
  return face;
 }
 g.scale(tileScale,tileScale);
 function drawArtwork(item,index){
  const x=index%columns*256+2,y=Math.floor(index/columns)*256+2;
  g.save();g.translate(x,y);g.beginPath();g.rect(0,0,252,196);g.clip();g.fillStyle='#f4ecd6';g.fillRect(0,0,252,196);
  item.art(g,252,196);g.restore();
 }
 items.forEach((item,index)=>{
  const x=index%columns*256+2,y=Math.floor(index/columns)*256+2;
  drawArtwork(item,index);
  g.fillStyle='#fff6df';g.fillRect(x,y+199,252,52);
  g.fillStyle='#322f30';g.textAlign='center';g.textBaseline='middle';g.font='bold 21px Arial';g.fillText(item.name,x+126,y+214,244);
  g.fillStyle='#544c49';g.font='15px Arial';g.fillText(item.detail,x+126,y+238,242);
  tiles.set(item,{art:faceGeometry(x,y,252,196),tag:faceGeometry(x,y+199,252,52)});
 });
 softwareDemoScreens.forEach((screen,i)=>{
  const index=items.length+i,x=index%columns*256+2,y=Math.floor(index/columns)*256+2;
  drawArtwork(screen,index);tiles.set(screen,{art:faceGeometry(x,y,252,196)});
 });
 const tex=new T.CanvasTexture(atlas);tex.name='Shop merchandise and shelf labels';tex.colorSpace=T.SRGBColorSpace;tex.anisotropy=8;
 tex.userData.stockItems=items;tex.userData.demoScreens=softwareDemoScreens;tex.userData.atlasColumns=columns;
 const sourceFor=item=>item.toyPackage?.atlas||item.coverArt?.atlas||item.atlas;
 const sources=new Set(artwork.map(sourceFor).filter(Boolean));
 for(const source of sources)onRetailImageReady(source,()=>{
  artwork.forEach((item,index)=>{if(sourceFor(item)===source)drawArtwork(item,index)});
  tex.needsUpdate=true;
 });
 const print=new T.MeshBasicMaterial({map:tex,toneMapped:false});
 function card(item,type,p,y,yaw,w,h){
  add(tiles.get(item)[type],print,at(p,y),rotation(yaw),new T.Vector3(w,h,1));
 }
 let windowArtwork;
 function windowCard(item,p,y,yaw,w,h){
  windowArtwork??=createWindowArtwork(['brick','photo'].flatMap(era=>getWindowSelections(era).map(row=>row.item)));
  const tile=windowArtwork.get(item);
  if(!tile){card(item,'art',p,y,yaw,w,h);return}
  add(tile.geometry,tile.material,at(p,y),rotation(yaw),new T.Vector3(w,h,1));
 }
 function packageDimensions(item,maxWidth,maxHeight){
  const aspect=item.toyPackage?.aspect||.8,h=Math.min(maxHeight,maxWidth/aspect);
  return [h*aspect,h];
 }
 function sample(item,rack,u,depth,y,scale=1,window=false){
  const pos=(x,z)=>rack.point(u+x*scale/rack.length,depth+z*scale),angle=rack.yaw;
  if(item.model){
   const modelPaint=item.windowFigure&&item.windowMaterials?color=>windowPaint(item.windowMaterials,color):paint;
   item.model({
    box:(x,h,z,w,ht,d,c,a=0)=>box(pos(x,z),y+h*scale,w*scale,ht*scale,d*scale,modelPaint(c),angle+a),
    cylinder:(x,h,z,r,ht,c)=>cylinder(pos(x,z),y+h*scale,r*scale,ht*scale,modelPaint(c),true),
    oval:(x,h,z,rx,ry,rz,c)=>add(ball,modelPaint(c),at(pos(x,z),y+h*scale),rotation(angle),new T.Vector3(rx*scale,ry*scale,rz*scale)),
    mesh:(geo,x,h,z,c,a=0)=>add(geo,modelPaint(c),at(pos(x,z),y+h*scale),rotation(angle+a),new T.Vector3(scale,scale,scale))
   });
  }else{
   const [w,h,d]=item.size;
   const caseColor=item.musicPackage&&item.format!=='vinyl LP'?'#a4afb5':edge;
   box(pos(0,0),y+h*scale/2,w*scale,h*scale,d*scale,paint(caseColor),angle);
   if(window)windowCard(item,pos(0,d/2+.002),y+h*scale/2,angle,w*scale,h*scale);
   else card(item,'art',pos(0,d/2+.002),y+h*scale/2,angle,w*scale,h*scale);
  }
 }
 let dressCameraWindow;
 function windowDisplay(id,point,length,spans,yaw,base,side,finish='photo'){
  if(id===149){
   dressCameraWindow??=createCameraWindow({add,at,box,paint});
   dressCameraWindow(point,length,yaw,base,side);return true;
  }
  const stock=stockFor(id,finish);if(!stock)return false;
  const rack={point,length,yaw};
  for(let i=0;i<spans;i++){
   const selection=selectedWindow(id,finish,point((i+.5)/spans),base),selected=selection?.item;
   if(!selected)continue;
   const item=id===106?getToyWindowFigure(selected):selected;
   // Radio Shack posters and KB figures fill the safe cavity. Sam Goody's
   // signed front matches its side albums; Comic City and Software Etc. keep
   // their 80% print fit. Ordinary merchandise retains its existing scale.
   const fit=fitStoreWindowItem(id,item,length/spans,selection);
   sample(item,rack,(i+.5)/spans+fit.xOffset/length,fit.depth,base+fit.lift,fit.scale,true);
  }
  return true;
 }
 function electronics(finish='photo'){
  const stock=stockFor('electronics',finish),[cx,cz]=electronicsStop.target;
  const pt=(x,z)=>[cx+x/SCALE,cz+z/SCALE];
  const block=(x,y,z,w,h,d,col)=>box(pt(x,z),y,w,h,d,paint(col));
  block(0,1.65,.08,7.0,3.22,.15,'#6c5245');
  block(0,1.61,.18,6.82,2.76,.07,'#44454a');
  block(0,2.93,.24,6.86,.40,.09,'#d9cbb2');
  sign(pt(-1.64,.30),pt(1.64,.30),2.93,.245,'ROBINSON’S  /  ELECTRONICS',0);
  for(const y of [.54,1.24,1.94])block(0,y,.22,3.3,.082,.41,'#e3d9c4');
  for(const x of [-2.28,2.28]){
   block(x,1.18,.23,1.44,1.12,.36,'#272930');block(x-.09,1.21,.418,1.00,.72,.035,'#80898a');
   // A few bands of pixel art suggest the shop's CRT demo feed.
   const screenX=x-.09;
   block(screenX,1.22,.439,.93,.66,.008,'#31394c');
   block(screenX,1.00,.446,.93,.20,.008,'#465346');
   for(let j=0;j<11;j++){
    const ht=.03+((j*7+(x>0?2:5))%9)*.024;
    block(screenX-.414+j*.083,.99+ht/2,.453,.084,ht,.009,'#74824e');
   }
   block(screenX+.21,1.43,.452,.105,.062,.009,'#ecb468');
   for(const y of [.91,1.05])block(x+.57,y,.425,.09,.06,.024,'#b9b9ae');
   for(let i=0;i<5;i++)block(x+.53,1.22+i*.038,.425,.17,.013,.016,'#55565b');
  }
  stock.items.forEach((item,i)=>{
   const x=(i%8-3.5)*.39,y=.60+Math.floor(i/8)*.70,w=.27,h=Math.min(.42,w*item.size[1]/item.size[0]);
   block(x,y+h/2,.28,w,h,.08,edge);
   card(item,'art',pt(x,.324),y+h/2,0,w-.003,h-.003);
   card(item,'tag',pt(x,.44),y-.055,0,.37,.076);
  });
  sign(pt(-1.64,.30),pt(1.64,.30),2.62,.17,finish==='brick'?'1980s  /  CARTRIDGES & COMPUTERS':'1990s  /  CONSOLES & PC GAMES',0);
 }
 const light=material('Retail strip lights',0xffe5b5,{emissive:0xffe8c6,emissiveIntensity:.88});
 const longBoxBody=material('Comic long-box cardboard',0xe8e1d2);
 const longBoxLid=material('Comic long-box lids',0xf3eedf);
 const longBoxHandle=material('Comic long-box handholds',0x5a554b);
 function closedComicLongBox(rack,u,y){
  const {point,yaw,length}=rack,depth=.28;
  // These closed props have no product artwork or interaction. The long axis
  // follows the wall, within its existing 0.57 m shelf collision strip.
  box(point(u,depth),y+.135,.90,.27,.28,longBoxBody,yaw);
  box(point(u,depth),y+.2825,.94,.035,.32,longBoxLid,yaw);
  for(const end of [-1,1])box(point(u+end*.451/length,depth),y+.15,.004,.035,.10,longBoxHandle,yaw);
 }
 // Stock below the eye-level shelves gives each shop its own display furniture.
 function bins(id,kind,item,rack,u,y,k){
  const {point,yaw}=rack,p=(x,z)=>point(u+x/rack.length,z);
  const block=(x,h,z,w,ht,d,color)=>box(p(x,z),y+h,w,ht,d,paint(color),yaw);
  if(id===375&&item.musicPackage){
   // Low open trays respect each package's shape. The earlier cassette cases
   // are enlarged deliberately; later bins contain CD jewel cases only.
   const [iw,ih,d]=item.size,tw=Math.max(.31,iw+.08),caseColor=item.format==='vinyl LP'?'#b8a58d':'#a4afb5';
   block(0,.025,.26,tw,.05,.36,'#9f7356');
   block(0,.055,.43,tw,.06,.025,'#9f7356');
   for(const x of [-tw/2,tw/2])block(x,.075,.26,.02,.10,.36,'#9f7356');
   for(let copy=0;copy<3;copy++)block(0,.07+ih/2,.12+copy*.06,iw,ih,Math.max(.014,d),caseColor);
   sample(item,rack,u,.34,y+.07);
  }else if(kind==='comics'||kind==='music'){
   const record=kind==='music',w=record?.48:.38,h=record?.25:.20,color=record?'#9f7356':'#e7dfc9';
   block(0,.035,.26,w,.07,.36,color);block(0,h/2,.43,w,h,.028,color);
   for(const x of [-w/2,w/2])block(x,h/2,.26,.026,h,.36,color);
   for(let j=0;j<9;j++)block(0,h*.86,.10+j*.031,w-.045,h+.042-j*.002,.02,
    ['#d9cbb2','#baaa8c','#e4d9c0','#716b79'][j%4]);
   const ih=record?.32:.28,iw=record&&!(item.coverArt&&item.format==='vinyl LP')?w-.07:ih*item.size[0]/item.size[1];
   block(0,ih/2+.06,.39,iw+.003,ih,.016,edge);
   card(item,'art',p(0,.402),y+ih/2+.06,yaw,iw,ih);
   block(0,h*.58,.45,.11,.027,.006,edge);
  }else if(id===114){
   const body=['#aa392b','#354c69','#a85a32'][k%3];
   for(let n=0;n<3;n++){
    const x=(n%2)*.023,z=.26+(n%2)*.014,h=n*.115;
    block(x,h+.05,z,.36,.10,.23,body);block(x,h+.108,z,.37,.019,.24,'#e8dfce');
    block(x-.09,h+.053,z+.117,.088,.038,.008,'#f6e9cf');
   }
  }else if(id===106){
   const [w,h]=packageDimensions(item,.46,.31);
   block(0,h/2,.25,w+.006,h+.006,.13,'#c99c73');
   card(item,'art',p(0,.318),y+h/2,yaw,w,h);
  }else if(id===279||id===133){
   for(let i=0;i<4;i++){
    block(i%2*.012,i*.052+.025,.26,.34,.05,.24,['#385071','#54758e','#627983','#425772'][i]);
    block(.09,i*.052+.033,.385,.075,.029,.008,'#bc9c70');
   }
  }else{
   for(let i=0;i<3;i++){
    const x=(i-1)*.155;
    block(x,.12,.25,.145,.24,.1,edge);
    card(item,'art',p(x,.303),y+.12,yaw,.141,.235);
   }
  }
 }
 function interior(room,base,finish='photo'){
  const {id,poly,racks,pos}=room,stock=stockFor(id,finish),{items,wall,trim,floor,headers,kind}=stock;
  const wood=id===133||id===121||kind==='music',slat=wood?'#7b563f':'#9c9a93';
  shape(poly,[],base+.028,paint(floor));
  const floorEdge=(point,t)=>[point[0]+(room.view.p[0]-point[0])*t,point[1]+(room.view.p[1]-point[1])*t];
  const border=poly.map(p=>floorEdge(p,.07));
  shape(poly,[border],base+.033,paint(wood?'#715d4d':'#666665'));
  // Uprights, slatwall and lit cornices define each section even from the concourse.
  racks.forEach((rack,side)=>{
   const {length,point,yaw}=rack,indices=stock.groups?.[side]||items.map((_,i)=>i);
   const consoleWall=id===238&&side===1;
   const span=(y,h,d,depth,mat,lo=0,hi=1)=>panel(point(lo,depth),point(hi,depth),base+y,h,d,mat);
   span(2.30,4.60,.11,0,paint(wall));
   for(let k=0;k<10;k++)span(.45+k*.23,.014,.012,.064,paint(slat));
   for(let k=0;k<=Math.floor(length);k++)box(point(k/Math.floor(length),.089),base+1.42,.027,2.40,.025,paint(slat),yaw);
   span(.22,.39,.43,.22,paint(wood?'#664731':'#44454a'));
   span(.44,.07,.47,.24,paint(blank));
   const binsAcross=Math.max(2,Math.floor((length-.65)/.58));
   if(kind==='comics'){
    for(const u of side===1?[.30,.70]:[.5])closedComicLongBox(rack,u,base+.477);
    if(finish==='photo'&&indices.some(j=>/Inferno/.test(items[j].name))){
     // Retain the established marker next to the upright Inferno back issue.
     const u=.5+(.5/binsAcross-.5)*(1-1.02/length);
     box(point(u,.20),base+.93,.42,.13,.025,paint('#fdedb6'),yaw);
     sign(point(u-.18/length,.215),point(u+.18/length,.215),base+.93,.071,'INFERNO  /  BACK ISSUES',0);
    }
   }else for(let i=0;i<binsAcross;i++){
    const u=.5+((i+.5)/binsAcross-.5)*(1-1.02/length);
    if(consoleWall)continue; // Keep the central hardware display clear of game boxes.
    bins(id,kind,items[indices[i%indices.length]],rack,u,base+.477,i);
   }
   if(consoleWall){
    // One prominent instance of each console sits at the front of a raised
    // counter. Its entire 0.56 m depth stays inside the existing shelf collision.
    span(.805,.71,.50,.30,paint(finish==='brick'?'#735849':'#33435a'),.5-1.15/length,.5+1.15/length);
    span(1.19,.06,.52,.30,paint('#d6d2bf'),.5-1.21/length,.5+1.21/length);
    indices.forEach((index,i)=>{
     const item=items[index],u=.5+(i-(indices.length-1)/2)*1.10/length;
     box(point(u,.30),base+1.245,.64,.05,.48,paint('#24313c'),yaw);
     sample(item,rack,u,.30,base+1.27,1.4);
     card(item,'tag',point(u,.552),base+1.06,yaw,.90,.16);
    });
    if(stock.tradeIn)sign(point(.5-.94/length,.553),point(.5+.94/length,.553),base+.67,.18,'USED GAME TRADE-IN',1);
   }
   span(2.80,.34,.16,.09,paint(trim));
   const headerHalf=Math.min(.43,1.58/length);
   // The main wall in these favorite shops carries its actual exterior logo,
   // mounted by architecture from the same atlas cell. Side headers stay put.
   if(side!==1||!['music','comics','games','toys'].includes(kind))
    sign(point(.5-headerHalf,.185),point(.5+headerHalf,.185),base+2.80,.252,headers[side],wood?0:1);
   span(2.60,.026,.048,.16,light,.035,.965);
   span(3.27,.11,.29,.15,paint(blank));
   if(!consoleWall){
   const rows=2,musicFeatureShelf=id===375&&side===0&&stock.musicPackages;
   const regularColumns=Math.max(Math.ceil(indices.length/rows),Math.floor((length-1.04)/.84),2);
   const inset=.48/length;
   for(let row=0;row<rows;row++){
    // The preserved Plimsouls flyer and projecting single occupy the middle
    // of Sam Goody's upper left shelf. Five lower and two outer upper faces
    // keep all seven soul albums readable in both decades, without moving it.
    const columns=musicFeatureShelf?(row?2:5):regularColumns;
    const step=(1-2*inset)/columns,tagWidth=Math.min(.60,step*length*.82);
    const shelf=.96+row*.68;
    span(shelf-.045,.09,.46,.25,paint(wood?'#aa8060':'#e7dfcc'),inset*.54,1-inset*.54);
    span(shelf-.071,.047,.026,.48,paint(trim),inset*.54,1-inset*.54);
    for(let col=0;col<columns;col++){
     const itemIndex=musicFeatureShelf?(row?5+col:col):row*columns+col;
     const item=items[indices[itemIndex%indices.length]];
     const u=musicFeatureShelf&&row?inset+(1-2*inset)*(col?.9:.1):inset+step*(col+.5);
     if(id===106){
      // Original packaging and the unchanged loose model stand side by side,
      // so a wide box is not squeezed into a portrait card or hidden by a toy.
      const modelWidth=Math.max(.15,item.size[0]),gap=.065;
      const [w,h]=packageDimensions(item,Math.min(.52,step*length-modelWidth-.14),.39);
      const packageU=u-(modelWidth+gap)/(2*length),modelU=u+(w+gap)/(2*length);
      sample(item,rack,modelU,.27,base+shelf);
      box(point(packageU,.10),base+shelf+h/2,w+.006,h+.006,.075,paint(trim),yaw);
      card(item,'art',point(packageU,.14),base+shelf+h/2,yaw,w,h);
     }else sample(item,rack,u,.246,base+shelf);
     if(id!==144&&id!==375&&(id!==238||item.model))card(item,'tag',point(u,.497),base+shelf-.062,yaw,tagWidth,.115);
     if(!item.model && ['comics','games','music','books'].includes(kind)){
      // A second facing and copies behind the featured cover fill out each bay.
      const [w,h,d]=item.size,additional=u+(w+.035)/length;
      if(!musicFeatureShelf&&(w*2+.08)<step*length){
       box(point(additional,.19),base+shelf+h/2,w,h,Math.max(.09,d),paint(edge),yaw);
       card(item,'art',point(additional,.19+Math.max(.09,d)/2+.002),base+shelf+h/2,yaw,w,h);
      }
     }
    }
   }
   }
   if(side===1){
    // Gameplay stills fill Software Etc.'s CRTs; other shops reuse their cover art.
    const featured=id===144||id===375?stock.featuredCovers:null;
    const count=id===238?softwareScreensFor(finish).length:featured?.length||Math.min(3,indices.length);
    for(let i=0;i<count;i++){
     const item=items[featured?featured[i]:indices[Math.floor(i*indices.length/count)]],u=.5+(i-(count-1)/2)*.84/length;
     if(id===238||id===380){
      // CRT demo monitors sit on steel wall brackets above the hardware.
      box(point(u,.18),base+2.06,.51,.05,.35,paint(slat),yaw);
      box(point(u,.22),base+2.30,.59,.45,.31,paint('#46464b'),yaw);
      box(point(u,.381),base+2.31,.51,.352,.02,paint('#161b25'),yaw);
      if(id===238){
       const screen=softwareScreensFor(finish)[i],aspect=screen.displayAspect||screen.rect[2]/screen.rect[3];
       const h=Math.min(.29,.447/aspect);
       card(screen,'art',point(u,.394),base+2.32,yaw,h*aspect,h);
      }else card(item,'art',point(u,.394),base+2.32,yaw,.447,.29);
      box(point(u+.225/length,.395),base+2.13,.023,.012,.013,light,yaw);
     }else{
      const [w,h]=item.toyPackage?packageDimensions(item,.70,.47):
       [(kind==='comics'||item.musicPackage||(kind==='music'&&item.coverArt)) ? .47*item.size[0]/item.size[1] : .58,.47];
      box(point(u,.093),base+2.29,w+.04,h+.04,.056,paint(trim),yaw);
      card(item,'art',point(u,.124),base+2.29,yaw,w,h);
     }
    }
   }
  });
  // Slim suspended battens light the open sales floor without obstructing the entrance.
  const front=pos(0,-1.28),rear=racks[1].point(.5,.76);
  for(const t of [.26,.78]){
   const p=[front[0]+(rear[0]-front[0])*t,front[1]+(rear[1]-front[1])*t];
   for(const dx of [-.64,.64]){
    const a=racks[1].yaw,post=[p[0]+dx*Math.cos(a)/SCALE,p[1]-dx*Math.sin(a)/SCALE];
    cylinder(post,base+4.175,.014,1.45,paint(slat));
   }
   box(p,base+3.42,1.85,.08,.18,paint(edge),racks[1].yaw);
   box(p,base+3.37,1.78,.025,.14,light,racks[1].yaw);
  }
 }
 return {window:windowDisplay,interior,electronics};
}
