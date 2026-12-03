import * as T from './vendor/three.module.min.js';
import {districtBounds,anchorBounds,plazaBounds,plazaStairs,plazaLink,districtBuildings,rectOutline,inRect,boulevard} from './district-plan.mjs';
import {buildMall} from './architecture.mjs';
import {world,grid,RISE,outer,holes,blocks,inside,places,heightAt,bridge} from './plan.mjs';
const root=document.getElementById('galleria-window');
const $=id=>root.querySelector('#'+id);
const canvas=$('walk'), keys=new Set(),held=new Set(),panel=$('panel');
let x=0,z=0,y=0,yaw=0,pitch=0,mapLevel=0,dirty=true,renderer,camera,scene,sun,lastLightMode,ready=false,first=true;
const level=()=>Math.max(0,Math.min(2,Math.round(y/RISE)));
const go=p=>{
 [x,z]=world(p.p);y=p.level*RISE;
 yaw=Math.atan2(p.target[0]-p.p[0],-(p.target[1]-p.p[1]));pitch=p.pitch;dirty=true;updateLabels();if(panel.open)panel.close();
 canvas.focus({preventScroll:true});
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
 if(gz>502)return gz>609?'Across Ventura Boulevard':'Ventura Boulevard';
 if(gx>445)return 'Sepulveda Boulevard';
 return 'Galleria grounds';
}
function currentMap(){const [gx,gz]=grid([x,z]);return isOutside(gx,gz)?-1:level()}
function mapPlaces(f){return places.filter(p=>f===-1?p.outdoor:!p.outdoor&&p.level===f)}
function updateLabels(){
 const f=level(),[gx,gz]=grid([x,z]),outside=isOutside(gx,gz);
 const site=mapPlaces(f).sort((a,b)=>Math.hypot(a.p[0]-gx,a.p[1]-gz)-Math.hypot(b.p[0]-gx,b.p[1]-gz))[0];
 let name=['Ground concourse','Second-floor concourse','Third-floor concourse'][f];
 if(outside)name=streetLocation(gx,gz);
 else if(f===0&&gz>=376)name='Robinson’s';
 else if(Math.abs(y-f*RISE)>.45)name='North stairs';
 else if(site&&Math.hypot(site.p[0]-gx,site.p[1]-gz)<36)name=site.name;
 $('level').textContent=outside?'STREET & PLAZA':'LEVEL '+(f+1);$('location-name').textContent=name;
 $('street-switch').textContent=outside?'Atrium':'Street view';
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
  for(const b of districtBuildings)draw(rectOutline(b.bounds),'#c4c8b7','#86917e');
  draw(rectOutline(plazaBounds),'#d9bba0','#8c7156');draw(rectOutline(plazaStairs),'#d9bba0');
  g.textAlign='center';g.font='bold 25px Arial';g.fillStyle='#314a40';
  g.fillText('GALLERIA',149,290);g.fillText('VENTURA BLVD',170,580);
  g.save();g.translate(511,235);g.rotate(-Math.PI/2);g.fillText('SEPULVEDA BLVD',0,0);g.restore();
 }else{
  draw(outer[f],'#efe9d8','#4a5a4c');for(const b of blocks[f])draw(b.poly,'#c2cab6','#82917b');
  if(f)draw(holes[f],'#fcf8ec','#a49b83');draw(bridge,'#e3d6ba','#b4a98f');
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
 list.forEach((p,i)=>{const b=document.createElement('button'),n=document.createElement('span');n.className='place-index';n.textContent=i+1;b.append(n,document.createTextNode(p.name));b.onclick=()=>go(p);listEl.append(b)});
}
function openPanel(type){
 keys.clear();held.clear();const dir=type==='directory';
 $('panel-title').textContent=dir?'Floor directory':'Visitor guide';$('panel-kicker').textContent='SHERMAN OAKS GALLERIA';
 $('directory-content').hidden=!dir;$('help-content').hidden=dir;
 if(dir){mapLevel=currentMap();renderMap()}if(!panel.open)panel.showModal();$('close').focus();
}
$('directory').onclick=()=>openPanel('directory');$('help').onclick=()=>openPanel('help');$('close').onclick=()=>panel.close();
panel.addEventListener('close',()=>{keys.clear();held.clear();canvas.focus({preventScroll:true})});
panel.addEventListener('click',e=>{if(e.target!==panel)return;const r=panel.getBoundingClientRect();if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)panel.close()});
$('street-switch').onclick=()=>go(currentMap()===-1?places[0]:places.find(p=>p.id==='ventura-view'));
$('reset').onclick=()=>go(places[0]);
root.querySelectorAll('[data-floor]').forEach(b=>b.onclick=()=>{mapLevel=+b.dataset.floor;renderMap()});
$('map').onclick=e=>{const r=e.target.getBoundingClientRect();
 const scale=Math.min(r.width/340,r.height/435),frame=mapFrame(mapLevel),px=((e.clientX-r.left-(r.width-340*scale)/2)/scale-frame.x)/frame.s,pz=((e.clientY-r.top-(r.height-435*scale)/2)/scale-frame.y)/frame.s;
 const match=mapPlaces(mapLevel).sort((a,b)=>Math.hypot(px-a.p[0],pz-a.p[1])-Math.hypot(px-b.p[0],pz-b.p[1])).find(p=>Math.hypot(px-p.p[0],pz-p.p[1])<=15/frame.s);if(match)go(match);
};
let pointer=null,lx=0,ly=0;
canvas.addEventListener('pointerdown',e=>{if(pointer!==null)return;canvas.focus({preventScroll:true});pointer=e.pointerId;lx=e.clientX;ly=e.clientY;canvas.setPointerCapture(pointer)});
canvas.addEventListener('pointermove',e=>{if(pointer!==e.pointerId)return;yaw+=(e.clientX-lx)*.0042;pitch=T.MathUtils.clamp(pitch-(e.clientY-ly)*.0036,-1.15,1.28);lx=e.clientX;ly=e.clientY;dirty=true});
canvas.addEventListener('lostpointercapture',()=>pointer=null);
const movementKeys=['KeyW','KeyA','KeyS','KeyD','ArrowUp','ArrowDown','ArrowLeft','ArrowRight','ShiftLeft','ShiftRight'];
root.addEventListener('keydown',e=>{if(panel.open||e.ctrlKey||e.metaKey||e.altKey)return;
 if(movementKeys.includes(e.code)){e.preventDefault();keys.add(e.code)}
 if(e.code==='KeyM'){e.preventDefault();openPanel('directory')}
});
window.addEventListener('keyup',e=>keys.delete(e.code));
window.addEventListener('blur',()=>{keys.clear();held.clear()});
root.querySelectorAll('[data-move]').forEach(b=>{
 b.onpointerdown=e=>{e.preventDefault();b.setPointerCapture(e.pointerId);held.add(b.dataset.move)};
 b.onlostpointercapture=()=>held.delete(b.dataset.move);
});
function step(dx,dz){
 const attempt=(xx,zz)=>{const [a,b]=grid([xx,zz]),h=heightAt(a,b,y);if(h===null)return false;x=xx;z=zz;y=h;return true};
 if(!attempt(x+dx,z+dz)){attempt(x+dx,z);attempt(x,z+dz)}
}
function initialise(){
 renderer=new T.WebGLRenderer({canvas,antialias:true,powerPreference:'high-performance',alpha:false});
 renderer.setPixelRatio(Math.min(window.devicePixelRatio||1,1.65));renderer.outputColorSpace=T.SRGBColorSpace;
 renderer.toneMapping=T.ACESFilmicToneMapping;renderer.toneMappingExposure=1.12;
 renderer.shadowMap.enabled=true;renderer.shadowMap.type=T.PCFSoftShadowMap;renderer.shadowMap.autoUpdate=false;renderer.shadowMap.needsUpdate=true;
 scene=new T.Scene();scene.background=new T.Color(0x97bfe0);scene.fog=new T.FogExp2(0xe1d9c4,.0053);
 camera=new T.PerspectiveCamera(69,1,.065,2250);camera.rotation.order='YXZ';
 scene.add(new T.HemisphereLight(0xf0f5ff,0xcdae9b,1.8));
 sun=new T.DirectionalLight(0xffeed3,3.05);sun.position.set(-12,45,-15);sun.target.position.set(0,0,-2);
 sun.castShadow=true;sun.shadow.mapSize.set(2048,2048);Object.assign(sun.shadow.camera,{left:-37,right:37,top:39,bottom:-39,near:1,far:110});
 sun.shadow.normalBias=.026;sun.shadow.bias=-.00013;scene.add(sun,sun.target);
 const bounce=new T.DirectionalLight(0xffd8b2,.55);bounce.position.set(14,7,25);scene.add(bounce);
 const skyGeo=new T.SphereGeometry(1750,48,24),skyColors=[];
 const horizon=new T.Color(0xe4d7c0),zenith=new T.Color(0x5689b3),skyColor=new T.Color();
 for(let i=0;i<skyGeo.attributes.position.count;i++){
  const h=Math.max(0,skyGeo.attributes.position.getY(i)/1750);skyColor.copy(horizon).lerp(zenith,Math.min(1,Math.pow(h,.5)*1.28));
  skyColors.push(skyColor.r,skyColor.g,skyColor.b);
 }
 skyGeo.setAttribute('color',new T.Float32BufferAttribute(skyColors,3));
 scene.add(new T.Mesh(skyGeo,new T.MeshBasicMaterial({side:T.BackSide,vertexColors:true,fog:false,toneMapped:false})));
 buildMall(scene);ready=true;
 function resize(){const w=canvas.clientWidth,h=canvas.clientHeight;if(!w||!h)return;
  camera.aspect=w/h;camera.updateProjectionMatrix();renderer.setSize(w,h,false);dirty=true}
 new ResizeObserver(resize).observe(canvas);resize();
}
let prevTime=0;
function tick(time){
 requestAnimationFrame(tick);if(!ready)return;
 const dt=Math.min(.05,Math.max(0,(time-prevTime)/1000));prevTime=time;
 if(!panel.open){
  const f=Number(keys.has('KeyW')||keys.has('ArrowUp')||held.has('forward'))-Number(keys.has('KeyS')||keys.has('ArrowDown')||held.has('back'));
  const r=Number(keys.has('KeyD')||held.has('right'))-Number(keys.has('KeyA')||held.has('left'));
  const turn=Number(keys.has('ArrowRight'))-Number(keys.has('ArrowLeft'));
  if(turn){yaw+=turn*dt*1.55;dirty=true}
  if(f||r){
   const speed=(keys.has('ShiftLeft')||keys.has('ShiftRight')?5.2:2.9)*dt/Math.max(1,Math.hypot(f,r));
   const dx=(f*Math.sin(yaw)+r*Math.cos(yaw))*speed,dz=(-f*Math.cos(yaw)+r*Math.sin(yaw))*speed;
   const n=Math.max(1,Math.ceil(Math.hypot(dx,dz)/.07));for(let i=0;i<n;i++)step(dx/n,dz/n);dirty=true;
  }
 }
 if(dirty){
  const outside=currentMap()===-1;
  if(outside!==lastLightMode){
   lastLightMode=outside;const span=outside?138:38;
   const focus=outside?world([365,405]):[0,-2];sun.target.position.set(focus[0],0,focus[1]);
   sun.position.copy(sun.target.position).add(outside?new T.Vector3(-51,106,78):new T.Vector3(-12,45,-13));
   Object.assign(sun.shadow.camera,{left:-span,right:span,top:span,bottom:-span,far:outside?330:110});
   sun.shadow.camera.updateProjectionMatrix();renderer.shadowMap.needsUpdate=true;
   scene.fog=outside?new T.Fog(0xc1c5b5,140,1500):new T.FogExp2(0xe1d9c4,.0053);
  }
  camera.position.set(x,y+1.64,z);camera.rotation.set(pitch,-yaw,0,'YXZ');renderer.render(scene,camera);
  updateLabels();dirty=false;if(first){$('loading').hidden=true;first=false}
 }
}
const requestedView=window.location.hash.slice(1)||root.dataset.start;
go(places.find(p=>p.id===requestedView)||places[0]);
try{initialise();requestAnimationFrame(tick)}catch(error){console.error(error);$('loading').textContent='3D requires WebGL. You can still explore the floor directory.'}
