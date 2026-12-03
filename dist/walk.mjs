import * as T from './vendor/three.module.min.js';
import {buildMall} from './architecture.mjs';
import {world,grid,RISE,outer,holes,blocks,inside,places,heightAt,bridge} from './plan.mjs';
const root=document.getElementById('galleria-window');
const $=id=>root.querySelector('#'+id);
const canvas=$('walk'), keys=new Set(),held=new Set(),panel=$('panel');
let x=0,z=0,y=0,yaw=0,pitch=0,active='',mapLevel=0,dirty=true,renderer,camera,scene,ready=false,first=true;
const level=()=>Math.max(0,Math.min(2,Math.round(y/RISE)));
const go=p=>{
 [x,z]=world(p.p);y=p.level*RISE;
 yaw=Math.atan2(p.target[0]-p.p[0],-(p.target[1]-p.p[1]));pitch=p.pitch;active=p.id;dirty=true;updateLabels();if(panel.open)panel.close();
 canvas.focus({preventScroll:true});
};
function updateLabels(){
 const f=level(),[gx,gz]=grid([x,z]);let site=places.filter(p=>p.level===f).sort((a,b)=>Math.hypot(a.p[0]-gx,a.p[1]-gz)-Math.hypot(b.p[0]-gx,b.p[1]-gz))[0];
 const name=(Math.abs(y-f*RISE)>.45)?'North stairs':site&&Math.hypot(site.p[0]-gx,site.p[1]-gz)<36?site.name:['Ground concourse','Second-floor concourse','Third-floor concourse'][f];
 $('level').textContent='LEVEL '+(f+1);$('location-name').textContent=name;
 $('needle').style.transform='rotate('+(-yaw)+'rad)';
}
function renderMap(){
 const c=$('map'),g=c.getContext('2d'),f=mapLevel;
 g.clearRect(0,0,c.width,c.height);g.save();g.translate(14,-18);
 const draw=(points,fill,stroke)=>{g.beginPath();points.forEach(([a,b],i)=>i?g.lineTo(a,b):g.moveTo(a,b));g.closePath();g.fillStyle=fill;g.fill();if(stroke){g.strokeStyle=stroke;g.stroke()}};
 draw(outer[f],'#efe9d8','#4a5a4c');for(const b of blocks[f])draw(b.poly,'#c2cab6','#82917b');
 if(f)draw(holes[f],'#fcf8ec','#a49b83');draw(bridge,'#e3d6ba','#b4a98f');
 g.textAlign='center';g.font='bold 10px Arial';g.fillStyle='#46594b';g.fillText('MAY CO.',107,53);g.fillText('ROBINSON’S',203,402);
 const list=places.filter(p=>p.level===f);
 list.forEach((p,i)=>{g.beginPath();g.arc(...p.p,8,0,2*Math.PI);g.fillStyle='#a84329';g.fill();g.fillStyle='#fffaf0';g.font='bold 10px Arial';g.fillText(String(i+1),p.p[0],p.p[1]+3.5)});
 if(f===level()){
  const [px,pz]=grid([x,z]);g.translate(px,pz);g.rotate(yaw);g.beginPath();g.moveTo(0,-13);g.lineTo(5,-3);g.lineTo(-5,-3);g.closePath();g.fillStyle='#163f3c';g.fill();g.beginPath();g.arc(0,0,3.8,0,2*Math.PI);g.fill();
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
 if(dir){mapLevel=level();renderMap()}if(!panel.open)panel.showModal();$('close').focus();
}
$('directory').onclick=()=>openPanel('directory');$('help').onclick=()=>openPanel('help');$('close').onclick=()=>panel.close();
panel.addEventListener('close',()=>{keys.clear();held.clear();canvas.focus({preventScroll:true})});
panel.addEventListener('click',e=>{if(e.target!==panel)return;const r=panel.getBoundingClientRect();if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)panel.close()});
$('reset').onclick=()=>go(places[0]);
root.querySelectorAll('[data-floor]').forEach(b=>b.onclick=()=>{mapLevel=+b.dataset.floor;renderMap()});
$('map').onclick=e=>{const r=e.target.getBoundingClientRect();
 const scale=Math.min(r.width/340,r.height/435),px=(e.clientX-r.left-(r.width-340*scale)/2)/scale-14,pz=(e.clientY-r.top-(r.height-435*scale)/2)/scale+18;
 const match=places.filter(p=>p.level===mapLevel).find(p=>Math.hypot(px-p.p[0],pz-p.p[1])<=15);if(match)go(match);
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
 camera=new T.PerspectiveCamera(69,1,.055,190);camera.rotation.order='YXZ';
 scene.add(new T.HemisphereLight(0xf0f5ff,0xcdae9b,1.8));
 const sun=new T.DirectionalLight(0xffeed3,3.05);sun.position.set(-12,45,-15);sun.target.position.set(0,0,-2);
 sun.castShadow=true;sun.shadow.mapSize.set(2048,2048);Object.assign(sun.shadow.camera,{left:-37,right:37,top:39,bottom:-39,near:1,far:110});
 sun.shadow.normalBias=.026;sun.shadow.bias=-.00013;scene.add(sun,sun.target);
 const bounce=new T.DirectionalLight(0xffd8b2,.55);bounce.position.set(14,7,25);scene.add(bounce);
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
  camera.position.set(x,y+1.64,z);camera.rotation.set(pitch,-yaw,0,'YXZ');renderer.render(scene,camera);
  updateLabels();dirty=false;if(first){$('loading').hidden=true;first=false}
 }
}
go(places[0]);
try{initialise();requestAnimationFrame(tick)}catch(error){console.error(error);$('loading').textContent='3D requires WebGL. You can still explore the floor directory.'}
