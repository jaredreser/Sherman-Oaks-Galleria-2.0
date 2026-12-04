import * as T from './vendor/three.module.min.js';
import {districtBounds,anchorBounds,plazaBounds,plazaStairs,plazaLink,districtBuildings,rectOutline,inRect,boulevard} from './district-plan.mjs';
import {storeStock} from './store-stock.mjs';
import {shopFontFamilies} from './shop-signs.mjs';
import {buildMall} from './architecture.mjs';
import {world,grid,RISE,outer,holes,blocks,inside,retailRooms,places,heightAt,landings,halfLandings,flights,flightPoint,liftDock,escalatorDocks,liftCenter,inCabin} from './plan.mjs';
import {archiveViews,createVisits} from './visits.mjs';
import {createWheelWalk} from './wheel-walk.mjs';
const root=document.getElementById('galleria-window');
const $=id=>root.querySelector('#'+id);
const canvas=$('walk'), keys=new Set(),held=new Set(),panel=$('panel');
const wheel=createWheelWalk();
let x=0,z=0,y=0,yaw=0,pitch=0,mapLevel=0,dirty=true,renderer,camera,scene,sun,hemisphere,bounce,lastLightMode,model,lastArcadeFrame=-1,ready=false,first=true;
let walkFov=69,lensShift=0,leavingPhoto=false,nearVisit=null;
const visits=createVisits($,(program,film)=>{model?.setCinemaProgram(program,film);dirty=true});
function projectView(){
 if(!camera)return;
 camera.fov=walkFov;camera.updateProjectionMatrix();camera.projectionMatrix.elements[9]+=lensShift;
 camera.projectionMatrixInverse.copy(camera.projectionMatrix).invert();
}
const finishChoice=$('finish-choice');
const eraButtons=Array.from(root.querySelectorAll('[data-finish]'));
// On the public walkthrough the address doubles as a bookmark for a directory stop.
function updateBookmark(){
 if(window.self!==window.top || !/^https?:$/.test(location.protocol) || !viewId)return;
 const url=new URL(location.href);url.hash=viewId;
 if(finishChoice.value==='brick')url.searchParams.set('finish','1981');
 else url.searchParams.delete('finish');
 if(url.href!==location.href)history.replaceState(history.state,'',url);
}
function changeFinish(finish,bookmark=false){
 const photo=finish==='photo';
 finishChoice.value=finish;
 for(const button of eraButtons)button.setAttribute('aria-pressed',String(button.dataset.finish===finish));
 if(model){model.setFinish(photo);renderer.shadowMap.needsUpdate=true}
 lastLightMode=undefined;dirty=true;redrawStill?.();if(bookmark)updateBookmark();
}
for(const button of eraButtons)button.onclick=()=>changeFinish(button.dataset.finish,true);
finishChoice.onchange=()=>changeFinish(finishChoice.value,true);
let redrawStill=null,viewId=null;
let liftY=0,liftTarget=0,eyeY=0;
const liftMoving=()=>liftY!==liftTarget;
const level=()=>Math.max(0,Math.min(2,Math.round(y/RISE)));
const go=(p,bookmark=true)=>{
 wheel.clear();viewId=p.id;[x,z]=world(p.p);y=p.level*RISE;eyeY=y;
 leavingPhoto=false;walkFov=p.fov||69;lensShift=p.lensShift||0;projectView();
 if(archiveViews[p.id])changeFinish(archiveViews[p.id].finish);
 yaw=Math.atan2(p.target[0]-p.p[0],-(p.target[1]-p.p[1]));pitch=p.pitch;dirty=true;updateLabels();if(panel.open)panel.close();
 if(bookmark)updateBookmark();redrawStill?.();canvas.focus({preventScroll:true});
};
function isOutside(gx,gz){
 const f=level();
 if(f===0&&inRect(gx,gz,anchorBounds))return false;
 return !inside(gx,gz,outer[f]);
}
function streetLocation(gx,gz){
 if(inRect(gx,gz,plazaStairs))return 'Promenade steps';
 if(inRect(gx,gz,plazaBounds)||inRect(gx,gz,plazaLink))return 'Raised promenade';
 if(gx>425&&gx<580&&gz>498&&gz<650)return 'Ventura & Sepulveda';
 if(gx>539&&gx<775&&gz>=609&&gz<=740)return 'Valley Executive Tower plaza';
 if(gz>502)return gz>609?'Across Ventura Boulevard':'Ventura Boulevard';
 if(gx>445)return 'Sepulveda Boulevard';
 return 'Galleria grounds';
}
function currentMap(){const [gx,gz]=grid([x,z]);return isOutside(gx,gz)?-1:level()}
const exteriorShopViews=new Set(retailRooms.map(room=>room.slug));
const mapFloors=[-1,0,1,2].map(f=>places.filter(p=>f===-1?p.outdoor:!p.outdoor&&p.level===f&&!exteriorShopViews.has(p.id)));
const mapPlaces=f=>mapFloors[f+1];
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
 const aboard=inCabin(gx,gz),near=aboard||(gx>159&&gx<171.4&&Math.abs(gz-232)<3);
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
 const site=nearestPlace(outside?-1:f,gx,gz);
 let name=['Ground concourse','Second-floor concourse','Third-floor concourse'][f];
 if(outside)name=['corner-sign','robinsons-sign','valley-executive-tower'].includes(site?.id)&&Math.hypot(site.p[0]-gx,site.p[1]-gz)<12?site.name:streetLocation(gx,gz);
 else if(f===0&&gz>=376)name='Robinson’s';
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
 $('level').textContent=outside?'STREET & PLAZA':'LEVEL '+(f+1);$('location-name').textContent=name;
 $('street-switch').textContent=outside?'Atrium':'Street view';
 updateLift(gx,gz);
 $('needle').style.transform='rotate('+(-yaw)+'rad)';
}
const mapFrame=f=>f===-1?{x:52,y:101,s:.335}:{x:14,y:-18,s:1};
function renderMap(){
 const c=$('map'),g=c.getContext('2d'),f=mapLevel;
 g.clearRect(0,0,c.width,c.height);g.save();const frame=mapFrame(f);g.translate(frame.x,frame.y);g.scale(frame.s,frame.s);
 const draw=(points,fill,stroke)=>{g.beginPath();points.forEach(([a,b],i)=>i?g.lineTo(a,b):g.moveTo(a,b));g.closePath();g.fillStyle=fill;g.fill();if(stroke){g.strokeStyle=stroke;g.stroke()}};
 if(f===-1){
  draw(rectOutline(districtBounds),'#efe9d8','#828f7c');
  const [w,n,e,s]=districtBounds,[vn,vs]=boulevard.ventura,[sw,se]=boulevard.sepulveda;
  draw(rectOutline([w,vn,e,vs]),'#abb8af');draw(rectOutline([sw,n,se,s]),'#abb8af');
  draw(outer[0],'#b2bea8','#607261');draw(rectOutline(anchorBounds),'#b2bea8','#607261');
  for(const b of districtBuildings)draw(b.outline||rectOutline(b.bounds),'#c4c8b7','#86917e');
  draw(rectOutline(plazaBounds),'#d9bba0','#8c7156');draw(rectOutline(plazaStairs),'#d9bba0');
  g.textAlign='center';g.font='bold 25px Arial';g.fillStyle='#314a40';
  g.fillText('GALLERIA',149,290);g.fillText('VENTURA BLVD',170,580);
  g.save();g.translate(511,235);g.rotate(-Math.PI/2);g.fillText('SEPULVEDA BLVD',0,0);g.restore();
 }else{
  draw(outer[f],'#efe9d8','#4a5a4c');for(const b of blocks[f])draw(b.poly,'#c2cab6','#82917b');
  if(f)draw(holes[f],'#fcf8ec','#a49b83');
  for(const deck of [...landings[f],liftDock,...escalatorDocks])draw(deck,'#e3d6ba','#b4a98f');
  for(const platform of halfLandings.filter(p=>Math.abs(p.height-f*RISE)<=RISE*.51))draw(platform.poly,'#e5d2b5','#99856e');
  for(const flight of flights.filter(r=>Math.abs(r.base+RISE/4-f*RISE)<.76*RISE)){
   const {start,end,halfWidth:w}=flight;
   draw([[start,-w],[start,w],[end,w],[end,-w]].map(([r,s])=>flightPoint(flight,r,s)),'#dccebb','#95836e');
  }
  g.textAlign='center';g.font='bold 10px Arial';g.fillStyle='#46594b';g.fillText('MAY CO.',107,53);g.fillText('ROBINSON’S',203,402);
 }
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
 if(dir){mapLevel=currentMap();renderMap()}if(!panel.open)panel.showModal();(stock?$('stock-select'):type==='photo'?$('photo-hold'):type==='cinema'?$('program-date'):$('close')).focus();
}
$('directory').onclick=()=>openPanel('directory');$('help').onclick=()=>openPanel('help');$('close').onclick=()=>panel.close();
panel.addEventListener('close',()=>{visits.reset();keys.clear();held.clear();canvas.focus({preventScroll:true})});
panel.addEventListener('click',e=>{if(e.target!==panel)return;const r=panel.getBoundingClientRect();if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)panel.close()});
$('street-switch').onclick=()=>go(currentMap()===-1?places[0]:places.find(p=>p.id==='ventura-view'));
$('reset').onclick=()=>go(places[0]);
root.querySelectorAll('[data-floor]').forEach(b=>b.onclick=()=>{mapLevel=+b.dataset.floor;renderMap()});
$('map').onclick=e=>{const r=e.target.getBoundingClientRect();
 const scale=Math.min(r.width/340,r.height/435),frame=mapFrame(mapLevel),px=((e.clientX-r.left-(r.width-340*scale)/2)/scale-frame.x)/frame.s,pz=((e.clientY-r.top-(r.height-435*scale)/2)/scale-frame.y)/frame.s;
 const match=nearestPlace(mapLevel,px,pz,15/frame.s);if(match)go(match);
};
let pointer=null,lx=0,ly=0;
canvas.addEventListener('pointerdown',e=>{if(pointer!==null)return;canvas.focus({preventScroll:true});pointer=e.pointerId;lx=e.clientX;ly=e.clientY;canvas.setPointerCapture(pointer)});
canvas.addEventListener('pointermove',e=>{if(pointer!==e.pointerId)return;yaw+=(e.clientX-lx)*.0042;pitch=T.MathUtils.clamp(pitch-(e.clientY-ly)*.0036,-1.15,1.28);lx=e.clientX;ly=e.clientY;dirty=true});
canvas.addEventListener('lostpointercapture',()=>pointer=null);
const movementKeys=['KeyW','KeyA','KeyS','KeyD','ArrowUp','ArrowDown','ArrowLeft','ArrowRight','ShiftLeft','ShiftRight'];
root.addEventListener('keydown',e=>{if(panel.open||e.ctrlKey||e.metaKey||e.altKey)return;
 if(movementKeys.includes(e.code)){e.preventDefault();keys.add(e.code)}
 if(e.code==='KeyE'&&(currentShop||nearVisit)&&!e.repeat){e.preventDefault();if(currentShop)openPanel('stock');else openVisit()}
 if(e.code==='KeyM'){e.preventDefault();openPanel('directory')}
});
window.addEventListener('keyup',e=>keys.delete(e.code));
function releaseMovement(){keys.clear();held.clear();wheel.clear()}
window.addEventListener('blur',releaseMovement);
document.addEventListener('visibilitychange',()=>{if(document.hidden)releaseMovement()});
const walkingKeys=['KeyW','KeyA','KeyS','KeyD','ArrowUp','ArrowDown'];
canvas.addEventListener('wheel',event=>{
 if(!ready||panel.open||event.ctrlKey||event.metaKey||event.altKey||!event.deltaY||Math.abs(event.deltaX)>Math.abs(event.deltaY))return;
 if(window.self!==window.top&&document.activeElement!==canvas)return;
 event.preventDefault();
 if(liftMoving()&&inCabin(...grid([x,z])))return;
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
 const attempt=(xx,zz)=>{const [a,b]=grid([xx,zz]);if(liftMoving()&&inCabin(a,b))return false;const h=heightAt(a,b,y,liftY);if(h===null)return false;x=xx;z=zz;y=h;return true};
 if(!attempt(x+dx,z+dz)){attempt(x+dx,z);attempt(x,z+dz)}
}
function initialise(){
 renderer=new T.WebGLRenderer({canvas,antialias:true,powerPreference:'high-performance',alpha:false});
 renderer.setPixelRatio(Math.min(window.devicePixelRatio||1,1.65));renderer.outputColorSpace=T.SRGBColorSpace;
 renderer.toneMapping=T.ACESFilmicToneMapping;renderer.toneMappingExposure=1.12;
 renderer.shadowMap.enabled=true;renderer.shadowMap.type=T.PCFSoftShadowMap;renderer.shadowMap.autoUpdate=false;renderer.shadowMap.needsUpdate=true;
 scene=new T.Scene();scene.background=new T.Color(0x97bfe0);scene.fog=new T.FogExp2(0xe1d9c4,.0053);
 camera=new T.PerspectiveCamera(69,1,.065,2250);camera.rotation.order='YXZ';
 hemisphere=new T.HemisphereLight(0xf0f5ff,0xcdae9b,1.8);scene.add(hemisphere);
 sun=new T.DirectionalLight(0xffeed3,3.05);sun.position.set(-12,45,-15);sun.target.position.set(0,0,-2);
 sun.castShadow=true;sun.shadow.mapSize.set(2048,2048);Object.assign(sun.shadow.camera,{left:-37,right:37,top:39,bottom:-39,near:1,far:110});
 sun.shadow.normalBias=.026;sun.shadow.bias=-.00013;scene.add(sun,sun.target);
 bounce=new T.DirectionalLight(0xffd8b2,.55);bounce.position.set(14,7,25);scene.add(bounce);
 const sky=new T.ShaderMaterial({
  side:T.BackSide,depthWrite:false,
  vertexShader:`varying vec3 ray;void main(){ray=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,
  fragmentShader:`varying vec3 ray;
  float hash(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);}
  float noise(vec2 p){vec2 i=floor(p),u=fract(p);u=u*u*(3.-2.*u);
   return mix(mix(hash(i),hash(i+vec2(1,0)),u.x),mix(hash(i+vec2(0,1)),hash(i+1.),u.x),u.y);}
  float cloud(vec2 p){return .52*noise(p)+.27*noise(p*2.07)+.14*noise(p*4.13)+.07*noise(p*8.29);}
  void main(){vec3 d=normalize(ray);float h=max(d.y,0.);
   vec3 sky=mix(vec3(.87,.84,.76),vec3(.29,.53,.74),clamp(sqrt(h)*1.35,0.,1.));
   vec2 p=d.xz*(2.1/max(.12,h+.10))+vec2(17.3,9.6);
   float field=cloud(p);float density=smoothstep(.49,.68,field)*smoothstep(.025,.18,h);
   vec3 cloudColor=mix(vec3(.78,.80,.83),vec3(1.,.985,.943),clamp(.55+3.*(field-cloud(p+vec2(.16,.11))),0.,1.));
   gl_FragColor=vec4(mix(sky,cloudColor,density*.94),1.);}`
 });
 scene.add(new T.Mesh(new T.SphereGeometry(1750,48,24),sky));
 model=buildMall(scene);changeFinish(finishChoice.value,true);ready=true;
 if(document.fonts){
  Promise.allSettled(shopFontFamilies.map(family=>document.fonts.load('72px "'+family+'"'))).then(()=>{
   model.redrawStorefrontSigns();dirty=true;
  });
 }
 function resize(){const w=canvas.clientWidth,h=canvas.clientHeight;if(!w||!h)return;
  camera.aspect=w/h;projectView();renderer.setSize(w,h,false);dirty=true}
 new ResizeObserver(resize).observe(canvas);resize();
}
let prevTime=0;
function tick(time){
 requestAnimationFrame(tick);if(!ready)return;
 const dt=Math.min(.05,Math.max(0,(time-prevTime)/1000));prevTime=time;
 const riding=liftMoving()&&inCabin(...grid([x,z]));
 if(liftMoving()){
  const remaining=liftTarget-liftY;
  liftY=Math.abs(remaining)<=dt*1.95?liftTarget:liftY+Math.sign(remaining)*dt*1.95;
  model.moveCabin(liftY);if(riding)y=liftY;dirty=true;
 }
 if(!panel.open){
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
 if(level()===2 && gx>190 && gz>176 && gz<262 && !panel.open && frame!==lastArcadeFrame){
  model.refreshScreens(frame);lastArcadeFrame=frame;dirty=true;
 }
 if(Math.abs(eyeY-y)>.001){eyeY+=(y-eyeY)*(1-Math.exp(-dt*16));dirty=true}
 else eyeY=y;
 if(dirty){
  const outside=currentMap()===-1;
  if(outside!==lastLightMode){
   const photo=!outside&&finishChoice.value==='photo';
   hemisphere.groundColor.set(photo?0xbfc5ca:0xcdae9b);
   sun.color.set(photo?0xfff8ec:0xffeed3);bounce.color.set(photo?0xeef2fa:0xffd8b2);
   lastLightMode=outside;const span=outside?138:38;
   const focus=outside?world([365,405]):[0,-2];sun.target.position.set(focus[0],0,focus[1]);
   sun.position.copy(sun.target.position).add(outside?new T.Vector3(-51,106,78):new T.Vector3(-12,45,-13));
   Object.assign(sun.shadow.camera,{left:-span,right:span,top:span,bottom:-span,far:outside?330:110});
   sun.shadow.camera.updateProjectionMatrix();renderer.shadowMap.needsUpdate=true;
   scene.fog=outside?new T.Fog(0xc1c5b5,140,1500):new T.FogExp2(0xe1d9c4,.0053);
  }
  camera.position.set(x,eyeY+1.64,z);camera.rotation.set(pitch,-yaw,0,'YXZ');renderer.render(scene,camera);
  updateLabels();dirty=false;if(first){$('loading').hidden=true;first=false}
 }
}
const initialFinish=new URLSearchParams(window.location.search).get('finish')||root.dataset.initialFinish;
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
 const extraViews=new Map();
 redrawStill=()=>{
  const extra=$(viewId+'-files')?.dataset.model;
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
  notice.textContent=available?'Still view · 3D walking requires WebGL':'3D walking requires WebGL. Open the directory to visit the shops.';
  if(!available)return;
  const w=still.clientWidth,h=still.clientHeight;if(!w||!h)return;
  still.width=w;still.height=h;
  if(separate?.naturalWidth){
   const scale=Math.min(w/separate.naturalWidth,h/separate.naturalHeight);
   const dw=scale*separate.naturalWidth,dh=scale*separate.naturalHeight,ctx=still.getContext('2d');
   ctx.fillStyle='#2b302c';ctx.fillRect(0,0,w,h);ctx.drawImage(separate,(w-dw)/2,(h-dh)/2,dw,dh);return;
  }
  const sw=sheet.naturalWidth/3,sh=sheet.naturalHeight/4;
  const scale=Math.max(w/sw,h/sh),dw=sw*scale,dh=sh*scale;
  still.getContext('2d').drawImage(sheet,i%3*sw,Math.floor(i/3)*sh,sw,sh,(w-dw)/2,(h-dh)/2,dw,dh);
 };
 sheet.onload=redrawStill;
 new ResizeObserver(redrawStill).observe(canvas);redrawStill();
}
try{initialise();requestAnimationFrame(tick)}catch(error){console.error(error);openStillViews()}
