import * as T from './vendor/three.module.min.js';
import {mallDisplays,buildMallDisplay} from './tribute-mall-and-service.mjs';
import {roadsideDisplays,buildRoadsideDisplay} from './tribute-residential-and-roadside.mjs';
import {plazaDisplays,buildPlazaDisplay} from './tribute-plaza-rooftop-and-ranch.mjs';
import {recreationDisplays,buildRecreationDisplay} from './tribute-antiques-and-ballfields.mjs';
import {heritageDisplays,buildHeritageDisplay} from './tribute-valley-heritage.mjs';
import {cultureDisplays,buildCultureDisplay} from './tribute-valley-culture.mjs';
import {pioneerDisplays,buildPioneerDisplay} from './tribute-valley-pioneers.mjs';
import {tributeHistories} from './tribute-history.mjs';
import {valleyHeritageHistories} from './valley-heritage-history.mjs';
import {valleyCultureHistories} from './valley-culture-history.mjs';
import {encinoOakTribute} from './encino-oak-plan.mjs';
import {createTributeKit} from './tribute-kit.mjs';
import {world,grid} from './plan.mjs';
import {worldDamage,preservesDamageSupport} from './world-damage.mjs';
import {liberaceHouse} from './liberace-house-plan.mjs';
import {createTributeOcclusion} from './tribute-occlusion.mjs';

const histories={...tributeHistories,...valleyHeritageHistories,...valleyCultureHistories};
const sets=[[mallDisplays,buildMallDisplay],[roadsideDisplays,buildRoadsideDisplay],[plazaDisplays,buildPlazaDisplay],[recreationDisplays,buildRecreationDisplay],
 [heritageDisplays,buildHeritageDisplay],[[encinoOakTribute],null],
 [cultureDisplays,buildCultureDisplay],[pioneerDisplays,buildPioneerDisplay]];
export const valleyTributes=sets.flatMap(([locations,build])=>locations.map(location=>({
 ...location,...histories[location.id],build,
 discovery:location.id==='liberace'?liberaceHouse.discovery.id:'tribute-'+location.id
})));

export function createValleyTributes(parent,batch){
 const up=new T.Vector3(0,1,0),ray=new T.Raycaster(),screen=new T.Vector3(),delta=new T.Vector3();
 const occlusion=createTributeOcclusion();
 const roots=new Map(),targets=new Map();
 const objects=new T.Group();objects.name='Valley tributes';parent.add(objects);
 for(const t of valleyTributes){
  const [x,z]=world(t.p),origin=new T.Vector3(x,t.y,z);
  const aim=new T.Vector3(...t.aim).applyAxisAngle(up,t.yaw).add(origin);
  targets.set(t.id,aim);
  if(t.id==='liberace'||t.external)continue; // Existing landmarks own their geometry and era state.
  const group=new T.Group();group.name='Valley tribute · '+t.title;group.userData.tributeId=t.id;
  group.position.copy(origin);group.rotation.y=t.yaw;objects.add(group);roots.set(t.id,group);
  t.build(t.id,createTributeKit(group));
  if(batch)batch(group);
 }
 function setEra(era){
  for(const t of valleyTributes){const g=roots.get(t.id);if(g)g.visible=t.eras.includes(era)}
 }
 // Run only near a candidate and only while the player can actually see the set.
 // Ignore clear glazing, but allow closed walls, vehicles and shrubs to hide a prop.
 function find(camera,era,player,scene,ownCar){
  camera.updateMatrixWorld();
  let sampledScene=false;
  for(const t of valleyTributes){
   if(!t.eras.includes(era))continue;
   const aim=targets.get(t.id),pool=t.id==='liberace';
   const aerial=pool&&camera.position.y>aim.y+4;
   const reach=pool?(aerial?65:16):6;
   if(Math.hypot(player.x-aim.x,player.z-aim.z)>reach||Math.abs(player.y-aim.y)>reach)continue;
   if(!pool&&Math.abs(player.y+1.5-aim.y)>3.2)continue;
   screen.copy(aim).project(camera);
   if(screen.z< -1||screen.z>1||Math.abs(screen.x)>.94||Math.abs(screen.y)>.88)continue;
   delta.subVectors(aim,camera.position);
   if(!pool&&(delta.x*Math.sin(t.yaw)+delta.z*Math.cos(t.yaw))>0)continue;
   const length=delta.length();if(length<.08)continue;
   ray.set(camera.position,delta.normalize());ray.near=.04;ray.far=length+.12;
   // Facing/projection changes do not change a fixed camera-to-target ray.
   // Scene state is checked independently so moving cars/lifts, hidden objects,
   // material changes and damage cannot leave a stale through-wall prompt.
   if(!sampledScene){occlusion.begin(scene,ownCar);sampledScene=true}
   const hits=occlusion.intersect(ray,t.id);
   for(const hit of hits){
    const mat=Array.isArray(hit.object.material)?hit.object.material[hit.face?.materialIndex??0]:hit.object.material;
    if(!mat||mat.transparent&&mat.opacity<.70)continue;
    // The damage shader can remove a visible fragment without changing the
    // triangles used by Three's raycaster. Match that cut when testing a view.
    if(worldDamage.activeEra){
     const [gx,gz]=grid([hit.point.x,hit.point.z]);
     if(worldDamage.surfaceRemoved(gx,gz,hit.point.y,{support:preservesDamageSupport(mat)&&hit.face?.normal.y>.5})){
      let clipped=false;
      for(let p=hit.object;p;p=p.parent){
       if(p.userData.noWorldDamage)break;
       if(p===parent.parent){clipped=true;break}
      }
      if(clipped)continue;
     }
    }
    if(pool&&/^Liberace .*?(pool|key|water)/i.test(mat.name))return t;
    // Externally owned, batched landmarks can identify their story material.
    if(t.external&&mat.userData?.tributeId===t.id)return t;
    for(let p=hit.object;p;p=p.parent)if(p.userData.tributeId===t.id)return t;
    break;
   }
  }
  return null;
 }
 return {setEra,find,prepare:occlusion.prepare};
}
