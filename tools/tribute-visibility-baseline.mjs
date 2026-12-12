import * as T from '../dist/vendor/three.module.min.js';
import {valleyTributes} from '../dist/valley-tributes.mjs';
import {world,grid} from '../dist/plan.mjs';
import {worldDamage,preservesDamageSupport} from '../dist/world-damage.mjs';

// Frozen release-174 visibility algorithm. This deliberately has no cache or
// broad phase, so both optimizations are checked against the original semantics.
export function baselinePicker(parent){
 const up=new T.Vector3(0,1,0),ray=new T.Raycaster(),screen=new T.Vector3(),delta=new T.Vector3();
 const targets=new Map(valleyTributes.map(t=>{const [x,z]=world(t.p);return [t.id,new T.Vector3(...t.aim).applyAxisAngle(up,t.yaw).add(new T.Vector3(x,t.y,z))]}));
 return function find(camera,era,player,scene,ownCar){
  camera.updateMatrixWorld();
  for(const t of valleyTributes){
   if(!t.eras.includes(era))continue;
   const aim=targets.get(t.id),pool=t.id==='liberace',aerial=pool&&camera.position.y>aim.y+4,reach=pool?(aerial?65:16):6;
   if(Math.hypot(player.x-aim.x,player.z-aim.z)>reach||Math.abs(player.y-aim.y)>reach)continue;
   if(!pool&&Math.abs(player.y+1.5-aim.y)>3.2)continue;
   screen.copy(aim).project(camera);
   if(screen.z< -1||screen.z>1||Math.abs(screen.x)>.94||Math.abs(screen.y)>.88)continue;
   delta.subVectors(aim,camera.position);
   if(!pool&&(delta.x*Math.sin(t.yaw)+delta.z*Math.cos(t.yaw))>0)continue;
   const length=delta.length();if(length<.08)continue;
   ray.set(camera.position,delta.normalize());ray.near=.04;ray.far=length+.12;
   const candidates=[];scene.traverseVisible(o=>{
    if(!o.isMesh||o.material?.visible===false||o.material?.transparent&&o.material.opacity<.70)return;
    if(ownCar){for(let p=o;p;p=p.parent)if(p===ownCar)return}candidates.push(o);
   });
   for(const hit of ray.intersectObjects(candidates,false)){
    const mat=Array.isArray(hit.object.material)?hit.object.material[hit.face?.materialIndex??0]:hit.object.material;
    if(!mat||mat.transparent&&mat.opacity<.70)continue;
    if(worldDamage.activeEra){
     const [gx,gz]=grid([hit.point.x,hit.point.z]);
     if(worldDamage.surfaceRemoved(gx,gz,hit.point.y,{support:preservesDamageSupport(mat)&&hit.face?.normal.y>.5})){
      let clipped=false;for(let p=hit.object;p;p=p.parent){if(p.userData.noWorldDamage)break;if(p===parent.parent){clipped=true;break}}
      if(clipped)continue;
     }
    }
    if(pool&&/^Liberace .*?(pool|key|water)/i.test(mat.name))return t;
    if(t.external&&mat.userData?.tributeId===t.id)return t;
    for(let p=hit.object;p;p=p.parent)if(p.userData.tributeId===t.id)return t;
    break;
   }
  }
  return null;
 };
}

