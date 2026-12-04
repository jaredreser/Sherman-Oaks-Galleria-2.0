import {camarilloExit,freewayDeck,footPassage,freewayRamps,rampSection} from './freeway-plan.mjs';
import {onParkingDrive,parkingDrive,lowerBounds,lowerOutline,lowerOpening,lowerRestaurant,lowerParking,lowerWalls,lowerCars,boothBlocks,tableCenters} from './lower-plaza-plan.mjs';
import {createMallLighting} from './mall-lighting.mjs';
import * as T from './vendor/three.module.min.js';
import {districtBounds,anchorBounds,plazaBounds,plazaStairs,plazaLink,districtBuildings,rectOutline,inRect,boulevard} from './district-plan.mjs';
import {storeStock} from './store-stock.mjs';
import {shopFontFamilies} from './shop-signs.mjs';
import {buildMall} from './architecture.mjs';
import {world,grid,RISE,outer,holes,blocks,inside,retailRooms,places,heightAt,landings,halfLandings,flights,flightPoint,liftDock,floorEscalatorDocks,liftCenter,inCabin} from './plan.mjs';
import {archiveViews,createVisits} from './visits.mjs';
import {carContains,createDriveState,advanceCar,canEnterCar,carExitPoint} from './driving.mjs';
import {createMotorcars} from './motorcars.mjs';
import {northGarageBounds,northRoofLaunch} from './north-parking.mjs';
import {createWheelWalk} from './wheel-walk.mjs';
const root=document.getElementById('galleria-window');
const $=id=>root.querySelector('#'+id);
const canvas=$('walk'), keys=new Set(),held=new Set(),panel=$('panel');
const wheel=createWheelWalk();
const coupes=[createDriveState(),Object.assign(createDriveState(),{x:274,z:-98,yaw:-Math.PI/2})];
const carHomes=coupes.map(car=>({...car}));
let motors=null,driving=-1,carNearby=-1,trafficTime=0;
const touchControls=Array.from(root.querySelectorAll('[data-move]'));
const pressed=(...codes)=>codes.some(code=>keys.has(code));
const moveLabels={forward:['Move forward','Accelerate'],back:['Move back','Brake or reverse'],left:['Step left','Steer left'],right:['Step right','Steer right'],brake:['Brake','Brake']};
function showCar(slot){
 const car=coupes[slot];motors?.setPlayer(car.x,car.z,car.y,car.yaw,car.pitch,slot,!car.airborne);
}
function driveMode(slot){
 driving=slot;carNearby=-1;const on=slot>=0;
 root.classList.toggle('driving',on);
 for(const b of touchControls){
  const move=b.dataset.move;b.setAttribute('aria-label',moveLabels[move][Number(on)]);
  if(move==='brake')b.hidden=!on;
 }
 $('drive-hint').hidden=!on;$('drive-hint').textContent=window.matchMedia?.('(pointer: coarse)').matches?'Arrows to drive · Brake to stop':'W/S pedals · A/D steer · Space brakes';
 if(!on)$('walk-pace').textContent=wheel.rate===1?'Walkthrough':'Walk '+wheel.rate+'×';
 releaseMovement();
}
function park(){
 if(driving<0)return;
 const car=coupes[driving];
 if(car.airborne)Object.assign(car,carHomes[driving]);
 car.speed=0;car.steer=0;showCar(driving);driveMode(-1);
}
function updateCarPrompt(gx,gz){
 carNearby=driving<0&&ready?coupes.findIndex(c=>canEnterCar(c,gx,gz,y)):-1;
 const on=driving>=0,visible=on||carNearby>=0;
 $('car-controls').hidden=!visible;if(!visible)return;
 const car=coupes[on?driving:carNearby],button=$('car-action');
 const stop=on&&(car.airborne||Math.abs(car.speed)>.25);
 const noSpace=on&&!stop&&!carExitPoint(car,finishChoice.value==='brick',otherObstacle);
 const text=on?(stop?'Stop to exit':noSpace?'Move to exit':'Exit coupe · E'):'Drive coupe · E';
 if(button.textContent!==text)button.textContent=text;
 button.disabled=stop||noSpace;
 const status=on?(car.speed<-.25?'R · ':'')+Math.round(Math.abs(car.speed)*2.237)+' mph':carNearby===0?'West drive coupe':'North garage coupe';
 if($('car-status').textContent!==status)$('car-status').textContent=status;
}
function toggleCar(){
 if(!ready)return;
 if(driving>=0){
  const car=coupes[driving],exit=carExitPoint(car,finishChoice.value==='brick',otherObstacle);
  if(!exit||otherObstacle(...exit.p,exit.height))return;
  [x,z]=world(exit.p);eyeY=y=exit.height;
  yaw=Math.atan2(car.x-exit.p[0],exit.p[1]-car.z);pitch=-.19;park();
 }else{
  const nearby=coupes.findIndex(c=>canEnterCar(c,...grid([x,z]),y));if(nearby<0)return;
  const car=coupes[nearby];driveMode(nearby);[x,z]=world([car.x,car.z]);eyeY=y=car.y;yaw=car.yaw;
 }
 walkFov=69;lensShift=0;leavingPhoto=false;projectView();dirty=true;updateLabels();canvas.focus({preventScroll:true});
}
function otherObstacle(gx,gz,h){
 return motors?.trafficBlocked(gx,gz,h)||coupes.some((c,i)=>i!==driving&&carContains(c,gx,gz,h));
}
$('car-action').onclick=toggleCar;
let x=0,z=0,y=0,yaw=0,pitch=0,mapLevel=0,dirty=true,renderer,camera,scene,applyLighting,model,lastArcadeFrame=-1,ready=false,first=true;
let walkFov=69,lensShift=0,leavingPhoto=false,nearVisit=null;
const visits=createVisits($,(program,film)=>{model?.setCinemaProgram(program,film);dirty=true});
function projectView(){
 if(!camera)return;
 camera.fov=walkFov;camera.updateProjectionMatrix();camera.projectionMatrix.elements[9]+=lensShift;
 camera.projectionMatrixInverse.copy(camera.projectionMatrix).invert();
}
const finishChoice=$('finish-choice'),timeChoice=$('time-choice');
const eraButtons=Array.from(root.querySelectorAll('[data-finish]'));
// On the public walkthrough the address doubles as a bookmark for a directory stop.
function updateBookmark(){
 if(window.self!==window.top || !/^https?:$/.test(location.protocol) || !viewId)return;
 const url=new URL(location.href);url.hash=viewId;
 if(finishChoice.value==='brick')url.searchParams.set('finish','1981');
 else url.searchParams.delete('finish');
 if(timeChoice.value==='day')url.searchParams.delete('time');else url.searchParams.set('time',timeChoice.value);
 if(url.href!==location.href)history.replaceState(history.state,'',url);
}
function changeFinish(finish,bookmark=false){
 const photo=finish==='photo';
 if(photo&&finishChoice.value==='brick'){
  const exit=camarilloExit(...grid([x,z]),y);
  if(exit){
   [x,z]=world(exit);y=0;eyeY=0;wheel.clear();yaw=exit[0]<freewayDeck.west?Math.PI/2:-Math.PI/2;pitch=.04;viewId='camarillo-tunnel';
  }
 }
 finishChoice.value=finish;
 for(const button of eraButtons)button.setAttribute('aria-pressed',String(button.dataset.finish===finish));
 if(model){model.setFinish(photo);renderer.shadowMap.needsUpdate=true}
 visits.setFinish(finish);dirty=true;redrawStill?.();if(bookmark)updateBookmark();
}
for(const button of eraButtons)button.onclick=()=>changeFinish(button.dataset.finish,true);
finishChoice.onchange=()=>changeFinish(finishChoice.value,true);
let redrawStill=null,viewId=null;
function changeTime(time,bookmark=false){
 timeChoice.value=['day','cloudy','sunset','night'].includes(time)?time:'day';
 root.dataset.light=timeChoice.value;dirty=true;redrawStill?.();if(bookmark)updateBookmark();
}
timeChoice.onchange=()=>changeTime(timeChoice.value,true);
let liftY=0,liftTarget=0,eyeY=0;
const liftMoving=()=>liftY!==liftTarget;
const level=()=>Math.max(-1,Math.min(2,Math.round(y/RISE)));
const go=(p,bookmark=true)=>{
 park();wheel.clear();viewId=p.id;
 let point=p.p,target=p.target,height=p.height??p.level*RISE;
 if(p.id==='drive'||p.id==='north-coupe'){
  const slot=p.id==='drive'?0:1,car=coupes[slot],home=carHomes[slot];
  if(car.x!==home.x||car.z!==home.z||car.yaw!==home.yaw){
   const exit=carExitPoint(car,finishChoice.value==='brick');
   if(exit){point=exit.p;height=exit.height;target=[car.x,car.z]}
   else{Object.assign(car,home);showCar(slot)}
  }
 }
 [x,z]=world(point);eyeY=y=height;
 leavingPhoto=false;walkFov=p.fov||69;lensShift=p.lensShift||0;projectView();
 if(archiveViews[p.id])changeFinish(archiveViews[p.id].finish);
 yaw=Math.atan2(target[0]-point[0],-(target[1]-point[1]));pitch=p.pitch;dirty=true;updateLabels();if(panel.open)panel.close();
 if(bookmark)updateBookmark();redrawStill?.();canvas.focus({preventScroll:true});
};
const mayFootprint=districtBuildings.find(b=>b.id==='may').bounds;
function isOutside(gx,gz){
 const f=level();
 if(f<0||y<-.18)return false;
 if(f===0&&(inRect(gx,gz,anchorBounds)||inRect(gx,gz,mayFootprint)))return false;
 return !inside(gx,gz,outer[f]);
}
function streetLocation(gx,gz){
 if(gx<=-77 && y>.4)return 'Interstate 405';
 if(Math.abs(gz+169)<14&&gx<463)return gx>=-212&&gx<=-118?'Camarillo tunnel':'Camarillo Street';
 if(Math.abs(gx+65)<13&&gz>=-156&&gz<529)return 'West parking drive';
 if(inRect(gx,gz,northGarageBounds)){
  const deck=Math.round(y/(northRoofLaunch.roof/4));
  return y>=northRoofLaunch.roof-.15?'North garage roof':'North garage · N'+(deck+1);
 }
 if(gz< -90&&gz> -143&&gx>=238&&gx<463)return 'North garage east apron';
 if(gz< -46&&gx<235)return 'May Co. forecourt';
 if(inRect(gx,gz,plazaStairs))return 'Promenade steps';
 if(inRect(gx,gz,plazaBounds)||inRect(gx,gz,plazaLink))return 'Raised promenade';
 if(gx>425&&gx<580&&gz>498&&gz<650)return 'Ventura & Sepulveda';
 if(gx>539&&gx<775&&gz>=609&&gz<=740)return 'Valley Executive Tower plaza';
 if(gz>502)return gz>609?'Across Ventura Boulevard':'Ventura Boulevard';
 if(gx>445)return 'Sepulveda Boulevard';
 return 'Galleria grounds';
}
function currentMap(){const [gx,gz]=grid([x,z]);return isOutside(gx,gz)?-2:level()}
const exteriorShopViews=new Set(retailRooms.map(room=>room.slug));
const mapFloors=new Map([-2,-1,0,1,2].map(f=>[f,places.filter(p=>f===-2?p.outdoor:!p.outdoor&&p.level===f&&!exteriorShopViews.has(p.id))]));
const mapPlaces=f=>mapFloors.get(f);
function nearestPlace(f,x,z,radius=Infinity){
 let nearest=null,best=radius*radius;
 for(const p of mapPlaces(f)){
  const dx=p.p[0]-x,dz=p.p[1]-z,d=dx*dx+dz*dz;
  if(d<best){nearest=p;best=d}
 }
 return nearest;
}
const visitStops=places.filter(p=>archiveViews[p.id]||p.id==='theatre');
let currentShop=null;
let browsing=null;
function updateLift(gx,gz){
 const aboard=y>=-.05&&inCabin(gx,gz),near=aboard||(y>=-.05&&gx>159&&gx<171.4&&Math.abs(gz-232)<3);
 const controls=$('lift-controls');controls.hidden=!near;
 if(!near)return;
 const docked=!liftMoving()&&Math.abs(liftY-y)<.02;
 $('lift-action').hidden=aboard;
 $('lift-action').disabled=liftMoving();
 $('lift-action').textContent=docked?'Step inside':'Call elevator';
 $('lift-levels').hidden=!aboard;
 const destination=Math.round(liftTarget/RISE)+1;
 $('lift-status').textContent=liftMoving()?'Elevator to Level '+destination:'Glass elevator';
 for(const b of $('lift-levels').querySelectorAll('button'))b.disabled=liftMoving()||Number(b.value)===level();
}
$('lift-action').onclick=()=>{
 if(liftMoving())return;
 if(Math.abs(liftY-y)<.02){[x,z]=world(liftCenter);yaw=-Math.PI/2;pitch=.03}
 else liftTarget=level()*RISE;
 dirty=true;canvas.focus({preventScroll:true});
};
for(const b of $('lift-levels').querySelectorAll('button'))b.onclick=()=>{
 if(liftMoving()||!inCabin(...grid([x,z])))return;
 liftTarget=Number(b.value)*RISE;dirty=true;canvas.focus({preventScroll:true});
};
function updateLabels(){
 const f=level(),[gx,gz]=grid([x,z]),outside=isOutside(gx,gz);
 const site=nearestPlace(outside?-2:f,gx,gz);
 let name=['Ground concourse','Second-floor concourse','Third-floor concourse'][f];
 if(outside)name=site&&Math.hypot(site.p[0]-gx,site.p[1]-gz)<12?site.name:streetLocation(gx,gz);
 else if(y<-.05&&onParkingDrive(gx,gz))name='Lower parking entrance ramp';
 else if(y<-.05)name=y> -RISE+.2?'Lower Plaza escalator':inRect(gx,gz,lowerRestaurant)?'P. Eye McFly’s restaurant':inRect(gx,gz,lowerParking)?'Lower Plaza parking':'Lower Plaza';
 else if(f===0&&gz>=376)name=site?.id==='robinsons-counters'&&Math.hypot(site.p[0]-gx,site.p[1]-gz)<22?site.name:'Robinson’s';
 else if(f===0&&gz<56)name='May Co.';
 else if(inCabin(gx,gz))name='Glass elevator';
 else if(Math.abs(y-f*RISE)>.32)name=gx>173?'Escalators':'North stairs';
 else if(site&&!site.id.startsWith('inside-')&&Math.hypot(site.p[0]-gx,site.p[1]-gz)<36)name=site.name;
 currentShop=outside?null:retailRooms.find(room=>room.level===f && inside(gx,gz,room.poly));
 if(currentShop)name=currentShop.view.name.slice(7);
 $('browse-stock').hidden=!currentShop;
 nearVisit=null;
 if(!outside&&!currentShop&&Math.abs(y-f*RISE)<.32){
  let closest=Infinity;
  for(const p of visitStops){
   const d=Math.hypot(gx-p.p[0],gz-p.p[1]);
   if(p.level===f&&d<(p.id==='theatre'?25:18)&&d<closest){closest=d;nearVisit=p}
  }
 }
 const visitButton=$('visit-action');visitButton.hidden=!nearVisit;
 if(nearVisit)visitButton.textContent=nearVisit.id==='theatre'?'Box office · showtimes':'Compare photograph';
 $('level').textContent=outside?'STREET & PLAZA':f===-1?'LOWER PLAZA':'LEVEL '+(f+1);$('location-name').textContent=name;
 $('street-switch').textContent=outside?'Atrium':'Street view';
 updateLift(gx,gz);updateCarPrompt(gx,gz);
 $('needle').style.transform='rotate('+(-yaw)+'rad)';
}
function mapFrame(f){
 if(f===-2)return {x:96,y:136,s:.288};
 if(f===-1){const s=3;return {x:(340-s*(lowerBounds[0]+lowerBounds[2]))/2,y:(435-s*(lowerBounds[1]+lowerBounds[3]))/2,s}}
 return f===0?{x:48,y:45,s:.77}:{x:14,y:-18,s:1};
}
function drawLowerMap(g,draw){
 draw(rectOutline([parkingDrive.start,parkingDrive.north,parkingDrive.end,parkingDrive.south]),'#c9cdc3');
 draw(lowerOutline,'#eee3ca','#746d59');
 draw(rectOutline(lowerRestaurant),'#e5c6a8');draw(rectOutline(lowerParking),'#c9cdc3');
 draw(lowerOpening,'#d5bea0','#91826c');
 for(const box of boothBlocks)draw(rectOutline(box),'#b39479');
 for(const [x,z] of tableCenters)draw(rectOutline([x-2,z-1.5,x+2,z+1.5]),'#b39479');
 for(const {p:[x,z]} of lowerCars)draw(rectOutline([x-2.8,z-6.7,x+2.8,z+6.7]),'#8b9990');
 g.strokeStyle='#776e5f';g.lineWidth=.65;
 for(const [a,b] of lowerWalls){g.beginPath();g.moveTo(...a);g.lineTo(...b);g.stroke()}
 g.textAlign='center';g.fillStyle='#46594b';g.font='bold 3.5px Arial';g.fillText('PARKING',140,285);
}
function renderMap(){
 const c=$('map'),g=c.getContext('2d'),f=mapLevel;
 g.clearRect(0,0,c.width,c.height);g.save();const frame=mapFrame(f);g.translate(frame.x,frame.y);g.scale(frame.s,frame.s);
 const draw=(points,fill,stroke)=>{g.beginPath();points.forEach(([a,b],i)=>i?g.lineTo(a,b):g.moveTo(a,b));g.closePath();g.fillStyle=fill;g.fill();if(stroke){g.strokeStyle=stroke;g.stroke()}};
 if(f===-2){
  draw(rectOutline(districtBounds),'#efe9d8','#828f7c');
  const [w,n,e,s]=districtBounds,[vn,vs]=boulevard.ventura,[sw,se]=boulevard.sepulveda;
  draw(rectOutline([w,vn,e,vs]),'#abb8af');draw(rectOutline([sw,n,se,s]),'#abb8af');
  draw(rectOutline([-77,-169,-53,vn]),'#a3aca0');
  draw(rectOutline([-300,-180,sw,-158]),'#b3bcb1');
  for(const ramp of freewayRamps){
   const slices=Array.from({length:13},(_,i)=>rampSection(ramp,i/12));
   draw([...slices.map(p=>[p.x-p.halfWidth,p.z]),...slices.reverse().map(p=>[p.x+p.halfWidth,p.z])],'#89988c');
  }
  draw(rectOutline([238,-142,463,-91]),'#b3bcb1');draw(rectOutline([255,-158,290,-142]),'#b3bcb1');
  draw(rectOutline([freewayDeck.west,freewayDeck.north,freewayDeck.east,freewayDeck.south]),'#89988c','#718276');
  draw(rectOutline([freewayDeck.west,footPassage.north,freewayDeck.east,footPassage.south]),finishChoice.value==='brick'?'#ddd8c1':'#718276');
  draw(rectOutline([parkingDrive.start,parkingDrive.north,parkingDrive.end,parkingDrive.south]),'#c4b79a');draw(rectOutline([-55,-126,-49,-108]),'#b3bcb1');
  draw(outer[0],'#b2bea8','#607261');draw(rectOutline(anchorBounds),'#b2bea8','#607261');
  for(const b of districtBuildings)draw(b.outline||rectOutline(b.bounds),'#c4c8b7','#86917e');
  draw(rectOutline(plazaBounds),'#d9bba0','#8c7156');draw(rectOutline(plazaStairs),'#d9bba0');
  g.textAlign='center';g.font='bold 25px Arial';g.fillStyle='#314a40';
  g.fillText('GALLERIA',149,290);g.fillText('VENTURA BLVD',170,580);
  g.font='bold 21px Arial';g.fillText('CAMARILLO ST',180,-175);
  g.save();g.translate(-164,145);g.rotate(-Math.PI/2);g.fillText('I-405',0,0);g.restore();
  g.save();g.translate(511,235);g.rotate(-Math.PI/2);g.fillText('SEPULVEDA BLVD',0,0);g.restore();
 }else if(f===-1){
  drawLowerMap(g,draw);
 }else{
  draw(outer[f],'#efe9d8','#4a5a4c');for(const b of blocks[f])draw(b.poly,'#c2cab6','#82917b');
  if(f===0){
   draw(rectOutline(anchorBounds),'#efe9d8','#899783');draw(rectOutline(mayFootprint),'#efe9d8','#899783');
   draw(lowerOpening,'#c2ad92','#897760');
  }
  if(f)draw(holes[f],'#fcf8ec','#a49b83');
  for(const deck of [...landings[f],liftDock,...floorEscalatorDocks(f)])draw(deck,'#e3d6ba','#b4a98f');
  for(const platform of halfLandings.filter(p=>Math.abs(p.height-f*RISE)<=RISE*.51))draw(platform.poly,'#e5d2b5','#99856e');
  for(const flight of flights.filter(r=>Math.abs(r.base+RISE/4-f*RISE)<.76*RISE)){
   const {start,end,halfWidth:w}=flight;
   draw([[start,-w],[start,w],[end,w],[end,-w]].map(([r,s])=>flightPoint(flight,r,s)),'#dccebb','#95836e');
  }
  g.textAlign='center';g.font='bold 10px Arial';g.fillStyle='#46594b';g.fillText('MAY CO.',107,53);g.fillText('ROBINSON’S',203,402);
 }
 g.textAlign='center';
 const list=mapPlaces(f),k=1/frame.s;
 list.forEach((p,i)=>{g.beginPath();g.arc(...p.p,8*k,0,2*Math.PI);g.fillStyle='#a84329';g.fill();g.fillStyle='#fffaf0';g.font='bold '+(10*k)+'px Arial';g.fillText(String(i+1),p.p[0],p.p[1]+3.5*k)});
 if(f===currentMap()){
  const [px,pz]=grid([x,z]);g.translate(px,pz);g.scale(k,k);g.rotate(yaw);g.beginPath();g.moveTo(0,-13);g.lineTo(5,-3);g.lineTo(-5,-3);g.closePath();g.fillStyle='#163f3c';g.fill();g.beginPath();g.arc(0,0,3.8,0,2*Math.PI);g.fill();
 }
 g.restore();
 root.querySelectorAll('[data-floor]').forEach(b=>b.setAttribute('aria-pressed',String(+b.dataset.floor===f)));
 const listEl=$('places');listEl.replaceChildren();
 list.forEach((p,i)=>{const b=document.createElement('button'),n=document.createElement('span');n.className='place-index';n.textContent=i+1;b.append(n,document.createTextNode(p.directoryName||p.name));b.onclick=()=>go(p);listEl.append(b)});
}
function showItem(index){
 const list=storeStock[browsing.id].items;
 const i=(index+list.length)%list.length,item=list[i];
 $('stock-select').selectedIndex=i;
 $('stock-name').textContent=item.name;
 $('stock-detail').textContent=item.detail;
 $('stock-count').textContent=(i+1)+' of '+list.length;
 const art=$('stock-art');
 const ratio=browsing.id===144?.72:browsing.id===238&&!item.model?item.size[0]/item.size[1]:1;
 art.width=Math.round(560*ratio);art.height=560;
 art.setAttribute('aria-label',item.name+' illustrated display card');
 const ctx=art.getContext('2d');ctx.fillStyle='#f5ecd7';ctx.fillRect(0,0,art.width,art.height);
 ctx.save();item.art(ctx,art.width,art.height);ctx.restore();
}
$('stock-select').onchange=()=>showItem($('stock-select').selectedIndex);
$('stock-prev').onclick=()=>showItem($('stock-select').selectedIndex-1);
$('stock-next').onclick=()=>showItem($('stock-select').selectedIndex+1);
$('browse-stock').onclick=()=>openPanel('stock');
function openVisit(){
 if(!nearVisit)return;
 const p=nearVisit;
 if(p.id==='theatre'){openPanel('cinema');return}
 go(p);visits.photo(p.id);openPanel('photo');
}
$('visit-action').onclick=openVisit;
function openPanel(type){
 if(root.classList.contains('filming'))setFilming(false);
 wheel.clear();keys.clear();held.clear();const dir=type==='directory',stock=type==='stock';
 if(stock&&!currentShop)return;
 for(const name of ['directory','help','stock','photo','cinema'])$(name+'-content').hidden=name!==type;
 $('panel-title').textContent=dir?'Floor directory':stock?currentShop.view.name.slice(7):'Visitor guide';$('panel-kicker').textContent='SHERMAN OAKS GALLERIA';
 if(type==='photo'){$('panel-title').textContent=archiveViews[viewId].label;$('panel-kicker').textContent='PHOTOGRAPHIC VIEWPOINT'}
 if(type==='cinema'){$('panel-title').textContent='Pacific Four box office';$('panel-kicker').textContent='THIRD FLOOR · SHERMAN OAKS';visits.cinema()}
 if(stock){
  browsing=currentShop;
  $('panel-kicker').textContent='SHOP COLLECTION';
  $('stock-select').replaceChildren(...storeStock[browsing.id].items.map(item=>{
   const option=document.createElement('option');option.textContent=item.name;return option;
  }));
  showItem(0);
 }
 if(dir){mapLevel=currentMap();renderMap()}if(!panel.open)panel.showModal();(stock?$('stock-select'):type==='photo'?$('photo-hold'):type==='cinema'?$('program-film'):$('close')).focus();
}
$('directory').onclick=()=>openPanel('directory');$('help').onclick=()=>openPanel('help');$('close').onclick=()=>panel.close();
panel.addEventListener('close',()=>{visits.reset();keys.clear();held.clear();canvas.focus({preventScroll:true})});
panel.addEventListener('click',e=>{if(e.target!==panel)return;const r=panel.getBoundingClientRect();if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)panel.close()});
$('street-switch').onclick=()=>go(currentMap()===-2?places.find(p=>p.id==='elevator-court'):places.find(p=>p.id==='ventura-view'));
$('reset').onclick=()=>go(places[0]);
$('find-car').onclick=()=>{
 park();coupes.forEach((car,i)=>{Object.assign(car,carHomes[i]);showCar(i)});
 go(places.find(p=>p.id==='drive'));
};
root.querySelectorAll('[data-floor]').forEach(b=>b.onclick=()=>{mapLevel=+b.dataset.floor;renderMap()});
$('map').onclick=e=>{const r=e.target.getBoundingClientRect();
 const scale=Math.min(r.width/340,r.height/435),frame=mapFrame(mapLevel),px=((e.clientX-r.left-(r.width-340*scale)/2)/scale-frame.x)/frame.s,pz=((e.clientY-r.top-(r.height-435*scale)/2)/scale-frame.y)/frame.s;
 const match=nearestPlace(mapLevel,px,pz,15/frame.s);if(match)go(match);
};
function setFilming(on){
 root.classList.toggle('filming',on);
 canvas.setAttribute('aria-label',on?'Recording view. Press H or Escape to show controls.':'Interactive mall. Move with W A S D or arrow keys and drag to look.');
 canvas.focus({preventScroll:true});dirty=true;
}
$('film-view').onclick=()=>setFilming(true);
let pointer=null,lx=0,ly=0,pointerTravel=0;
canvas.addEventListener('pointerdown',e=>{if(pointer!==null)return;canvas.focus({preventScroll:true});pointer=e.pointerId;pointerTravel=0;lx=e.clientX;ly=e.clientY;canvas.setPointerCapture(pointer)});
canvas.addEventListener('pointermove',e=>{if(pointer!==e.pointerId||driving>=0)return;pointerTravel+=Math.hypot(e.clientX-lx,e.clientY-ly);yaw+=(e.clientX-lx)*.0042;pitch=T.MathUtils.clamp(pitch-(e.clientY-ly)*.0036,-1.15,1.28);lx=e.clientX;ly=e.clientY;dirty=true});
canvas.addEventListener('pointerup',e=>{
 if(pointer===e.pointerId&&pointerTravel<5&&root.classList.contains('filming'))setFilming(false);
});
canvas.addEventListener('lostpointercapture',()=>pointer=null);
const movementKeys=['KeyW','KeyA','KeyS','KeyD','ArrowUp','ArrowDown','ArrowLeft','ArrowRight','ShiftLeft','ShiftRight'];
root.addEventListener('keydown',e=>{if(panel.open||e.ctrlKey||e.metaKey||e.altKey)return;
 if(e.target instanceof HTMLSelectElement)return;
 if(e.code==='KeyH'||(e.code==='Escape'&&root.classList.contains('filming'))){
  e.preventDefault();if(!e.repeat)setFilming(e.code==='KeyH'&&!root.classList.contains('filming'));return;
 }
 if(movementKeys.includes(e.code)||(driving>=0&&e.code==='Space')){e.preventDefault();keys.add(e.code)}
 if(e.code==='KeyE'&&(driving>=0||carNearby>=0)&&!e.repeat){e.preventDefault();toggleCar();return}
 if(e.code==='KeyE'&&(currentShop||nearVisit)&&!e.repeat){e.preventDefault();if(currentShop)openPanel('stock');else openVisit()}
 if(e.code==='KeyM'){e.preventDefault();openPanel('directory')}
});
window.addEventListener('keyup',e=>keys.delete(e.code));
function releaseMovement(){keys.clear();held.clear();wheel.clear()}
window.addEventListener('blur',releaseMovement);
document.addEventListener('visibilitychange',()=>{if(document.hidden)releaseMovement()});
const walkingKeys=['KeyW','KeyA','KeyS','KeyD','ArrowUp','ArrowDown'];
canvas.addEventListener('wheel',event=>{
 if(!ready||driving>=0||panel.open||event.ctrlKey||event.metaKey||event.altKey||!event.deltaY||Math.abs(event.deltaX)>Math.abs(event.deltaY))return;
 if(window.self!==window.top&&document.activeElement!==canvas)return;
 event.preventDefault();
 if(y>=-.05&&liftMoving()&&inCabin(...grid([x,z])))return;
 const unit=event.deltaMode===1?30:event.deltaMode===2?canvas.clientHeight:1;
 const before=wheel.rate;
 wheel.roll(Math.max(-300,Math.min(300,event.deltaY*unit)),walkingKeys.some(key=>keys.has(key))||held.size>0);
 if(wheel.rate!==before)$('walk-pace').textContent='Walk '+wheel.rate+'×';
},{passive:false});
root.querySelectorAll('[data-move]').forEach(b=>{
 b.onpointerdown=e=>{e.preventDefault();b.setPointerCapture(e.pointerId);held.add(b.dataset.move)};
 b.onlostpointercapture=()=>held.delete(b.dataset.move);
});
function step(dx,dz){
 const attempt=(xx,zz)=>{const [a,b]=grid([xx,zz]);if(otherObstacle(a,b,y)||(y>=-.05&&liftMoving()&&inCabin(a,b)))return false;const h=heightAt(a,b,y,liftY,finishChoice.value==='brick');if(h===null)return false;x=xx;z=zz;y=h;return true};
 if(!attempt(x+dx,z+dz)){attempt(x+dx,z);attempt(x,z+dz)}
}
function initialise(){
 renderer=new T.WebGLRenderer({canvas,antialias:true,powerPreference:'high-performance',alpha:false});
 renderer.setPixelRatio(Math.min(window.devicePixelRatio||1,1.65));renderer.outputColorSpace=T.SRGBColorSpace;
 renderer.toneMapping=T.ACESFilmicToneMapping;renderer.toneMappingExposure=1.12;
 renderer.shadowMap.enabled=true;renderer.shadowMap.type=T.PCFSoftShadowMap;renderer.shadowMap.autoUpdate=false;renderer.shadowMap.needsUpdate=true;
 scene=new T.Scene();applyLighting=createMallLighting(scene,renderer);
 camera=new T.PerspectiveCamera(69,1,.065,2250);camera.rotation.order='YXZ';
 model=buildMall(scene);motors=createMotorcars(scene);coupes.forEach((_,i)=>showCar(i));
 const projection=$('projected-title');
 const lightScreen=()=>{model.showProjection(projection);dirty=true};
 if(projection.complete&&projection.naturalWidth)lightScreen();
 else projection.addEventListener('load',lightScreen,{once:true});
 changeFinish(finishChoice.value,true);ready=true;
 if(document.fonts){
  Promise.allSettled(shopFontFamilies.map(family=>document.fonts.load('72px "'+family+'"'))).then(()=>{
   model.redrawStorefrontSigns();dirty=true;
  });
 }
 function resize(){const w=canvas.clientWidth,h=canvas.clientHeight;if(!w||!h)return;
  camera.aspect=w/h;projectView();renderer.setSize(w,h,false);dirty=true}
 new ResizeObserver(resize).observe(canvas);resize();
}
const gaze=new T.Vector3();
function positionCarCamera(car){
 const sn=Math.sin(yaw),cs=Math.cos(yaw),garage=inRect(car.x,car.z,northGarageBounds);
 // Use a driver's-eye view under low ceilings. A tail camera would pass through the deck above.
 const covered=(garage&&car.y<northRoofLaunch.roof-.18)||(car.y<-.22&&car.x>parkingDrive.cover-12);
 if(covered){
  camera.position.set(x+sn*.70,y+1.48,z-cs*.70);
  camera.rotation.set(car.pitch-.055,-yaw,0,'YXZ');return;
 }
 let distance=4.95;
 // Shorten the chase arm near a portal, parapet or grade change.
 for(let d=1;d<=distance;d+=.45){
  const [a,b]=grid([x-sn*d,z+cs*d]);
  if(car.airborne)break;
  const h=heightAt(a,b,y,0,finishChoice.value==='brick');
  if(h===null||Math.abs(h-y)>1.55){distance=Math.max(1.1,d-.44);break}
 }
 camera.position.set(x-sn*distance,y+1.45+distance*.31,z+cs*distance);
 camera.lookAt(gaze.set(x+sn*3.15,y+1.06+3.15*Math.sin(car.pitch),z-cs*3.15));
}
let prevTime=0;
function tick(time){
 requestAnimationFrame(tick);if(!ready||document.hidden)return;
 const dt=Math.min(.05,Math.max(0,(time-prevTime)/1000));prevTime=time;
 const riding=y>=-.05&&liftMoving()&&inCabin(...grid([x,z]));
 if(liftMoving()){
  const remaining=liftTarget-liftY;
  liftY=Math.abs(remaining)<=dt*1.95?liftTarget:liftY+Math.sign(remaining)*dt*1.95;
  model.moveCabin(liftY);if(riding)y=liftY;dirty=true;
 }
 if(!panel.open&&driving>=0){
  const car=coupes[driving];
  const controls={forward:pressed('KeyW','ArrowUp')||held.has('forward'),reverse:pressed('KeyS','ArrowDown')||held.has('back'),
   left:pressed('KeyA','ArrowLeft')||held.has('left'),right:pressed('KeyD','ArrowRight')||held.has('right'),brake:keys.has('Space')||held.has('brake')};
  if(car.speed||car.airborne||controls.forward||controls.reverse){
   advanceCar(car,controls,dt,finishChoice.value==='brick',otherObstacle);showCar(driving);
   [x,z]=world([car.x,car.z]);y=car.y;yaw=car.yaw;dirty=true;
  }
 }else if(!panel.open){
  const f=Number(keys.has('KeyW')||keys.has('ArrowUp')||held.has('forward'))-Number(keys.has('KeyS')||keys.has('ArrowDown')||held.has('back'));
  const r=Number(keys.has('KeyD')||held.has('right'))-Number(keys.has('KeyA')||held.has('left'));
  const turn=Number(keys.has('ArrowRight'))-Number(keys.has('ArrowLeft'));
  if(turn){yaw+=turn*dt*1.55;dirty=true}
  const stride=wheel.advance(dt);
  if(walkFov!==69&&(riding||f||r||turn||stride||pointer!==null))leavingPhoto=true;
  if(leavingPhoto){
   const decay=Math.exp(-dt*9);walkFov=69+(walkFov-69)*decay;lensShift*=decay;
   if(Math.abs(walkFov-69)<.05){walkFov=69;lensShift=0;leavingPhoto=false}
   projectView();dirty=true;
  }
  if(!riding&&(f||r||stride)){
   const speed=wheel.rate*(keys.has('ShiftLeft')||keys.has('ShiftRight')?5.2:2.9)*dt/Math.max(1,Math.hypot(f,r));
   const ahead=f*speed+stride,side=r*speed;
   const dx=ahead*Math.sin(yaw)+side*Math.cos(yaw),dz=-ahead*Math.cos(yaw)+side*Math.sin(yaw);
   const n=Math.max(1,Math.ceil(Math.hypot(dx,dz)/.07));for(let i=0;i<n;i++)step(dx/n,dz/n);dirty=true;
  }
 }
 const [gx,gz]=grid([x,z]),frame=Math.floor(time/300);
 const streetTraffic=isOutside(gx,gz)&&!panel.open&&(gx< -48||gz>475||gx>430||inRect(gx,gz,northGarageBounds)&&y>8);
 trafficTime+=dt;
 let trafficDirty=false;
 if(streetTraffic&&trafficTime>=1/15){
  trafficDirty=motors.updateTraffic(Math.min(trafficTime,.1),true,{x:gx,z:gz,y},coupes);trafficTime=0;
 }else if(!streetTraffic){trafficDirty=motors.updateTraffic(0,false);trafficTime=0}
 if(level()===2 && gx>190 && gz>176 && gz<262 && !panel.open && frame!==lastArcadeFrame){
  model.refreshScreens(frame);lastArcadeFrame=frame;dirty=true;
 }
 if(Math.abs(eyeY-y)>.001){eyeY+=(y-eyeY)*(1-Math.exp(-dt*16));dirty=true}
 else eyeY=y;
 if(dirty){
  const area=isOutside(gx,gz)?'outdoor':y<-.5?'lower':'interior';
  // The enclosed shopping floors have no sightline to the freeway.
  model.setFreewayVisible(area==='outdoor'||gx<0||gz<57||gz>425);
  applyLighting(timeChoice.value,area,finishChoice.value==='photo');
  if(driving>=0)positionCarCamera(coupes[driving]);
  else{camera.position.set(x,eyeY+1.64,z);camera.rotation.set(pitch,-yaw,0,'YXZ')}
  updateLabels();dirty=false;trafficDirty=true;if(first){$('loading').hidden=true;first=false}
 }
 if(trafficDirty)renderer.render(scene,camera);
}
const settings=new URLSearchParams(window.location.search);
changeTime(settings.get('time')||root.dataset.initialTime);
const initialFinish=settings.get('finish')||root.dataset.initialFinish;
changeFinish(initialFinish==='1981'?'brick':'photo');
const requestedView=window.location.hash.slice(1)||root.dataset.start;
go(places.find(p=>p.id===requestedView)||places[0],false);
window.addEventListener('hashchange',()=>{
 const destination=places.find(p=>p.id===window.location.hash.slice(1));
 if(destination)go(destination,false);
});
function openStillViews(){
 const sheet=new Image(),still=$('store-still'),notice=$('loading');
 const views=['elevator-court','inside-comic-city','inside-kb-toys','inside-foot-locker','inside-millers-outpost',
  'inside-software-etc','inside-metropolis-clothing','inside-sam-goody','inside-radio-shack'];
 const plazaIds=['lower-plaza','peye-mcflys','lower-parking','north-parking','may-north-entrance','robinsons-bikes','robinsons-counters','atrium'];
 const weatherModes=['day','night','cloudy','sunset'];
 const extraViews=new Map();
 redrawStill=()=>{
  const courtyard=viewId==='elevator-court',weather=courtyard||viewId==='ventura-view';
  const plazaIndex=plazaIds.indexOf(viewId),tiled=weather||plazaIndex!==-1;
  const sheetId=weather?'weather-files':plazaIndex!==-1?'plaza-files':viewId+'-files';
  const asset=$(sheetId)?.dataset,extra=asset?.model;
  still.classList.toggle('rendered-light',weather||viewId==='cinema-screen');
  const originalFinish=finishChoice.value==='brick';
  let i=views.indexOf(viewId);
  if(viewId==='theatre')i=originalFinish?10:9;
  if(viewId==='elevator-court'&&originalFinish)i=11;
  if(extra&&!extraViews.has(extra)){
   const img=new Image();extraViews.set(extra,img);img.onload=redrawStill;img.src=extra;
  }
  const separate=extraViews.get(extra);
  if(!extra&&i>=0&&!sheet.src)sheet.src=root.dataset.fallbackViews;
  const available=extra?separate?.naturalWidth>0:i>=0&&sheet.naturalWidth>0;
  still.hidden=!available;notice.classList.toggle('still-notice',available);
  notice.textContent=available?'Still view · Walking and driving require WebGL':'Walking and driving require WebGL. Open the directory to visit the shops.';
  if(!available)return;
  const w=still.clientWidth,h=still.clientHeight;if(!w||!h)return;
  still.width=w;still.height=h;
  if(separate?.naturalWidth&&tiled){
   const columns=4,rows=weather?3:2,sw=separate.naturalWidth/columns,sh=separate.naturalHeight/rows;
   const index=weather?(courtyard?(originalFinish?1:0):2)*4+weatherModes.indexOf(timeChoice.value):plazaIndex;
   const scale=Math.max(w/sw,h/sh),dw=sw*scale,dh=sh*scale;
   still.getContext('2d').drawImage(separate,(index%columns)*sw,Math.floor(index/columns)*sh,sw,sh,(w-dw)/2,(h-dh)/2,dw,dh);return;
  }
  if(separate?.naturalWidth){
   const paired=asset.paired==='true';
   const sw=separate.naturalWidth,sh=separate.naturalHeight/(paired?2:1);
   const scale=Math.min(w/sw,h/sh);
   const dw=scale*sw,dh=scale*sh,ctx=still.getContext('2d');
   ctx.fillStyle='#2b302c';ctx.fillRect(0,0,w,h);ctx.drawImage(separate,0,paired&&originalFinish?sh:0,sw,sh,(w-dw)/2,(h-dh)/2,dw,dh);return;
  }
  const sw=sheet.naturalWidth/3,sh=sheet.naturalHeight/4;
  const scale=Math.max(w/sw,h/sh),dw=sw*scale,dh=sh*scale;
  still.getContext('2d').drawImage(sheet,i%3*sw,Math.floor(i/3)*sh,sw,sh,(w-dw)/2,(h-dh)/2,dw,dh);
 };
 sheet.onload=redrawStill;
 new ResizeObserver(redrawStill).observe(canvas);redrawStill();
}
try{initialise();requestAnimationFrame(tick)}catch(error){console.error(error);openStillViews()}
