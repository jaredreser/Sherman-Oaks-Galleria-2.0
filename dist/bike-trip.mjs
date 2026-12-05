import * as T from './vendor/three.module.min.js';
import {world,SCALE,outer,inside,heightAt} from './plan.mjs';
import {anchorBounds,robinsonsIslands,robinsonsCaseSize,inRect,bikeTripStart} from './district-plan.mjs';
import {northGarageBounds,mayBounds} from './north-parking.mjs';
import {camarillo,freewayDeck,footPassage,camarilloExit} from './freeway-plan.mjs';

const rack={x:179.7,z:508.68,h:0,yaw:Math.PI/2+.10};
const start=bikeTripStart;
const actionCopy={mount:'Ride red bike',push:'Walk the bike',remount:'Get back on',lock:'Lock at rack',sample:'Take cologne sample'};
const distance=(a,b,c,d)=>Math.hypot(a-c,b-d)*SCALE;
const approach=(v,target,amount)=>v+Math.sign(target-v)*Math.min(amount,Math.abs(target-v));
function nearTunnel(x,z,extra=0){
 return x>freewayDeck.west-extra&&x<freewayDeck.east+extra&&Math.abs(z-camarillo.center)<6;
}
function nearScent(x,z,h){
 return Math.abs(h)<.3&&robinsonsIslands.some(i=>i.dept==='cologne'&&
   Math.abs(x-i.p[0])*SCALE<robinsonsCaseSize[0]/2+1.45&&Math.abs(z-i.p[1])*SCALE<1.6);
}
export function createBikeTrip(){
 const s={...rack,mode:'locked',speed:0,roll:0,sampled:false,arrived:false};
 const active=()=>s.mode==='riding'||s.mode==='pushing';
 function startAtCamarillo(){Object.assign(s,start,{mode:'parked',speed:0,roll:0,sampled:false,arrived:false})}
 function closeTunnel(){
  const exit=camarilloExit(s.x,s.z,s.h);
  if(exit){s.x=exit[0];s.z=exit[1];s.h=0;s.speed=0}
 }
 function park(){if(active()){s.mode='parked';s.speed=0}}
 function action(x,z,h){
  if(active()){
   if(distance(s.x,s.z,rack.x,rack.z)<3.25)return 'lock';
   if(s.mode==='riding')return 'push';
   return nearTunnel(s.x,s.z,4)?'':'remount';
  }
  if(Math.abs(h-s.h)<.52&&distance(x,z,s.x,s.z)<2.9)return 'mount';
  if(!s.sampled&&nearScent(x,z,h))return 'sample';
  return '';
 }
 function perform(id){
  if(id==='sample'){s.sampled=true;return}
  if(id==='lock'){Object.assign(s,rack,{mode:'locked',speed:0,arrived:true});return}
  if(id==='mount'&&s.mode==='locked')Object.assign(s,{x:180,z:513,h:heightAt(180,513,s.h)??s.h,yaw:Math.PI/2});
  if(id==='push'||(id==='mount'&&nearTunnel(s.x,s.z,4))){
   s.mode='pushing';
   // Straighten the handlebars at the lip of the 1.55 m-wide pedestrian passage.
   const towardEast=s.x<freewayDeck.west&&s.x>freewayDeck.west-footPassage.apron&&Math.sin(s.yaw)>.88;
   const towardWest=s.x>freewayDeck.east&&s.x<freewayDeck.east+footPassage.apron&&Math.sin(s.yaw)<-.88;
   if((towardEast||towardWest)&&Math.abs(s.z-camarillo.center)<3.25){
    s.yaw=towardEast?Math.PI/2:-Math.PI/2;s.z=camarillo.center;
   }
  }
  else if(id==='mount'||id==='remount')s.mode='riding';
  s.speed=0;
 }
 function legal(x,z,h,brick,blocked){
  if(inRect(x,z,anchorBounds)||inRect(x,z,mayBounds)||inRect(x,z,northGarageBounds)||inside(x,z,outer[0]))return null;
  if(s.mode==='riding'&&nearTunnel(x,z,1.3))return null;
  if(blocked(x,z,h))return null;
  const y=heightAt(x,z,h,0,brick);
  return y!==null&&Math.abs(y)<.29?y:null;
 }
 function footprint(x,z,yaw,brick,blocked){
  const c=Math.cos(yaw),d=Math.sin(yaw);
  for(const along of [-.8,.8]){
   for(const side of [-.23,.23]){
    const xx=x+(along*d+side*c)/SCALE,zz=z+(-along*c+side*d)/SCALE;
    if(legal(xx,zz,s.h,brick,blocked)===null)return null;
   }
  }
  return legal(x,z,s.h,brick,blocked);
 }
 function advance(dt,forward,turn,brake,brick,blocked,speedScale=1){
  if(!active()||(!s.speed&&!forward&&!turn))return false;
  const scale=Number.isFinite(speedScale)?Math.max(1,Math.min(3,speedScale)):1;
  const walking=s.mode==='pushing',top=(walking?1.65:6.6)*scale;
  const slowing=forward*s.speed<0||Math.abs(s.speed)>(forward<0?top*.42:top);
  s.speed=approach(s.speed,brake?0:forward>0?top:forward<0?-top*.42:0,dt*(brake?9:forward?4.3*(slowing?1:scale):2.9));
  const rotation=turn*dt*(walking?1.8:1.95)*(s.speed<-.1?-1:1);
  const ticks=Math.max(1,Math.ceil(Math.abs(s.speed)*dt/.105));
  for(let i=0;i<ticks;i++){
   const yaw=s.yaw+rotation/ticks,ds=s.speed*dt/ticks;
   const x=s.x+Math.sin(yaw)*ds/SCALE,z=s.z-Math.cos(yaw)*ds/SCALE;
   const h=footprint(x,z,yaw,brick,blocked);
   if(h===null){
    if(rotation&&footprint(s.x,s.z,yaw,brick,blocked)!==null)s.yaw=yaw;
    s.speed=0;break;
   }
   Object.assign(s,{x,z,h,yaw});s.roll+=ds/.322;
  }
  return true;
 }
 function status(brick){
  if(!active())return s.mode==='locked'&&s.arrived&&!s.sampled?'Bike locked · Cologne inside':'Red road bike';
  if(distance(s.x,s.z,rack.x,rack.z)<3.25)return 'Robinson’s bicycle rack';
  if(nearTunnel(s.x,s.z,19))return !brick?'Passage sealed · use Ventura':s.mode==='pushing'?'Walk through Camarillo':'Pedestrian passage ahead';
  return s.mode==='pushing'?'Walking the bike':'Riding · '+Math.round(Math.abs(s.speed)*2.237)+' mph';
 }
 return {s,active,startAtCamarillo,closeTunnel,park,action,perform,advance,status,label:id=>actionCopy[id],nearScent};
}

// A single vertex-colored frame and one instanced wheel pair. The moving spokes
// share geometry, and all tubing is batched once when the scene opens.
export function createBikeModel(scene){
 const group=new T.Group();group.name='Red road bicycle';scene.add(group);
 const mat=new T.MeshStandardMaterial({vertexColors:true,roughness:.58,metalness:.20});
 const red=0xbc3234,black=0x252a2a,metal=0xbec8c9,cream=0xe9d6a9,brass=0xa59865;
 const up=new T.Vector3(0,1,0);
 let xyz=[],normals=[],colors=[];
 function bake(geo,color){
  const g=geo.index?geo.toNonIndexed():geo,pp=g.attributes.position,nn=g.attributes.normal,col=new T.Color(color);
  for(let i=0;i<pp.count;i++){
   xyz.push(pp.getX(i),pp.getY(i),pp.getZ(i));normals.push(nn.getX(i),nn.getY(i),nn.getZ(i));colors.push(col.r,col.g,col.b);
  }
  if(g!==geo)g.dispose();geo.dispose();
 }
 function finish(){
  const g=new T.BufferGeometry();
  g.setAttribute('position',new T.Float32BufferAttribute(xyz,3));g.setAttribute('normal',new T.Float32BufferAttribute(normals,3));g.setAttribute('color',new T.Float32BufferAttribute(colors,3));
  xyz=[];normals=[];colors=[];return g;
 }
 function beam(a,b,r,color){
  const A=new T.Vector3(...a),B=new T.Vector3(...b),d=B.clone().sub(A);
  const g=new T.CylinderGeometry(r,r,d.length(),6,1,true);
  g.applyQuaternion(new T.Quaternion().setFromUnitVectors(up,d.normalize()));A.lerp(B,.5);g.translate(A.x,A.y,A.z);bake(g,color);
 }
 const box=(x,y,z,w,h,d,color)=>bake(new T.BoxGeometry(w,h,d).translate(x,y,z),color);
 const bb=[0,.31,-.035],seat=[0,.776,.209],head=[0,.79,-.326],fork=[0,.638,-.375];
 beam(bb,seat,.021,red);beam(seat,head,.020,red);beam(fork,bb,.024,red);beam(head,fork,.024,red);
 beam([0,.775,.21],[0,.885,.245],.012,metal);box(0,.892,.231,.14,.048,.218,black);
 for(const side of [-1,1]){
  beam([side*.057,.33,.53],seat,.012,red);beam([side*.057,.33,.53],bb,.012,red);beam(fork,[side*.05,.33,-.53],.014,red);
  beam([side*.155,.955,-.426],[side*.216,.955,-.426],.018,metal);
  beam([side*.216,.955,-.426],[side*.216,.902,-.478],.018,black);
  beam([side*.216,.902,-.478],[side*.216,.847,-.444],.017,black);
  beam([side*.216,.847,-.444],[side*.216,.837,-.351],.017,black);
  beam([side*.172,.944,-.431],[side*.178,.886,-.448],.009,metal);
  beam([side*.09,.315,0],[side*.09,.315+side*.085,side*.076],.012,metal);
  box(side*.124,.315+side*.085,side*.076,.083,.022,.059,black);
 }
 beam([0,.79,-.326],[0,.955,-.303],.013,metal);beam([0,.955,-.303],[0,.955,-.426],.015,metal);beam([-.155,.955,-.426],[.155,.955,-.426],.014,metal);
 beam([0,.410,-.098],[0,.545,-.208],.025,cream);
 const ring=new T.TorusGeometry(.081,.011,5,16);ring.rotateY(Math.PI/2);ring.translate(.061,.31,-.035);bake(ring,brass);
 beam([.062,.39,-.035],[.06,.356,.53],.005,black);beam([.062,.230,-.035],[.06,.303,.53],.005,black);
 box(0,.843,.324,.052,.035,.023,red);
 const frame=new T.Mesh(finish(),mat);group.add(frame);
 for(const [r,t,color] of [[.311,.021,black],[.294,.012,metal],[.308,.005,cream]]){
  const hoop=new T.TorusGeometry(r,t,6,32);hoop.rotateY(Math.PI/2);bake(hoop,color);
 }
 for(let i=0;i<16;i++){const a=i*Math.PI/8;beam([i%2?.028:-.028,0,0],[0,.286*Math.sin(a),.286*Math.cos(a)],.0037,metal)}
 beam([-.067,0,0],[.067,0,0],.014,metal);
 const wheels=new T.InstancedMesh(finish(),mat,2);wheels.frustumCulled=false;group.add(wheels);
 // The U-lock spans the rear triangle and the metal stand when the bike is racked.
 for(const z of [.11,.26])beam([-.23,.69,z],[.06,.74,z],.011,black);
 beam([-.23,.69,.11],[-.23,.69,.26],.011,black);box(.06,.74,.185,.035,.038,.19,black);
 const lock=new T.Mesh(finish(),mat);group.add(lock);
 const wheel=new T.Object3D();
 return function sync(s){
  const [wx,wz]=world([s.x,s.z]);group.position.set(wx,s.h,wz);group.rotation.y=-s.yaw;
  lock.visible=s.mode==='locked';
  frame.rotation.z=s.mode==='locked'||s.mode==='parked'?-.045:0;
  wheel.rotation.x=-s.roll;
  for(let i=0;i<2;i++){wheel.position.set(0,.333,i?.53:-.53);wheel.updateMatrix();wheels.setMatrixAt(i,wheel.matrix)}
  wheels.instanceMatrix.needsUpdate=true;
 };
}
