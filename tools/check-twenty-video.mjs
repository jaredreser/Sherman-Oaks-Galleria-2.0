import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import {fileURLToPath} from 'node:url';
import crypto from 'node:crypto';
import * as T from '../dist/vendor/three.module.min.js';
import {twentyVideo as site,twentyVideoHeight,twentyVideoGroundBlocked,twentyVideoRoofHeight,twentyVideoFlightHeight,twentyVideoCeiling,twentyVideoReservedAt} from '../dist/twenty-video-plan.mjs';
import {buildTwentyVideo} from '../dist/twenty-video.mjs';
import {northRetailSites,northRetailHeight} from '../dist/north-retail-plan.mjs';
import {basinWorldBounds} from '../dist/sepulveda-basin-plan.mjs';
import {valleyCollegeReservedAt} from '../dist/valley-college-plan.mjs';

const M=.31,up=new T.Vector3(0,1,0),down=new T.Vector3(0,-1,0),scene=new T.Scene(),maps=[],paintedText=[];
const center=b=>[(b[0]+b[2])/2,(b[1]+b[3])/2];
const near=(a,b,label,t=.04)=>assert(Number.isFinite(a)&&Math.abs(a-b)<=t,label+': '+a+' / '+b);
const at=(p,y)=>new T.Vector3((p[0]-150)*M,y,(p[1]-195)*M);
const material=(name,color,opts={})=>new T.MeshStandardMaterial({name,color,...opts});
function add(g,m,p=new T.Vector3(),q=new T.Quaternion(),s=new T.Vector3(1,1,1)){
 const mesh=new T.Mesh(g.clone(),m);mesh.position.copy(p);mesh.quaternion.copy(q);mesh.scale.copy(s);scene.add(mesh);
}
function box(p,y,w,h,d,m,yaw=0){const g=new T.BoxGeometry(w,h,d);add(g,m,at(p,y),new T.Quaternion().setFromAxisAngle(up,yaw));g.dispose()}
function panel(a,b,y,h,d,m){const dx=(b[0]-a[0])*M,dz=(b[1]-a[1])*M;box([(a[0]+b[0])/2,(a[1]+b[1])/2],y,Math.hypot(dx,dz),h,d,m,-Math.atan2(dz,dx))}
function shape(poly,holes,y,m){const points=p=>p.map(([x,z])=>new T.Vector2((x-150)*M,-(z-195)*M)),s=new T.Shape(points(poly));s.holes=holes.map(p=>new T.Path(points(p)));const g=new T.ShapeGeometry(s);g.rotateX(-Math.PI/2);add(g,m,new T.Vector3(0,y,0));g.dispose()}
function canvasMap(w,h,paint){const ctx=new Proxy({fillText:(text)=>paintedText.push(text)},{get:(o,k)=>k in o?o[k]:()=>{},set:(o,k,v)=>(o[k]=v,true)});paint(ctx,w,h);const map=new T.CanvasTexture({width:w,height:h});maps.push(map);return map}
const stats=buildTwentyVideo({material,box,panel,shape,add,at,canvasMap});scene.updateMatrixWorld(true);
const ray=new T.Raycaster();
function cast(p,y,dir,far=4){ray.set(at(p,y),dir);ray.near=.00001;ray.far=far;return ray.intersectObject(scene,true)}

assert.equal(site.name,'20 / 20 Video');assert.equal(site.closed,true);
assert.deepEqual(site.signs.map(s=>s.side),['west','north','east','south']);
assert.equal(maps.length,1);assert.equal(paintedText.filter(t=>t===site.name).length,1,'One exact name atlas is reused on all sides');
const costco=northRetailSites.find(s=>s.id==='costco');
assert(site.lot[3]<costco.lot[1],'The video lot is north of Costco');
assert.equal(site.connection[3],costco.lot[1],'A flush connection meets the existing Costco north edge');
assert(site.connection[0]>costco.lot[0]&&site.connection[2]<costco.lot[2]);
for(const p of site.lotOutline){assert(p[0]>basinWorldBounds[0]&&p[0]<basinWorldBounds[2]&&p[1]>basinWorldBounds[1]&&p[1]<basinWorldBounds[3]);assert(!valleyCollegeReservedAt(...p,2),'New lot avoids the college')}
assert(!twentyVideoReservedAt(754.7212849219734,-1922.7656623242856,6),'The concave green corner retains the existing palm');
assert(!twentyVideoReservedAt(710,-2040,6),'The northern house remains outside the reservation');

let geometryRays=0,signRays=0,walkingSamples=0,driveRoutes=0,closedDoorStops=0;
for(const solid of site.solids){
 const p=center(solid.bounds),top=twentyVideoFlightHeight(...p),hit=cast(p,top+1,down,top+2)[0];
 assert(hit,'Missing visible solid '+solid.id);near(hit.point.y,top,'Visible top matches plan '+solid.id);geometryRays++;
}
const cp=center(site.canopy.bounds);
near(cast(cp,1.65,up,3)[0]?.point.y,twentyVideoCeiling(...cp,0),'Visible canopy underside matches ceiling');geometryRays++;
near(twentyVideoHeight(...cp,0),0,'Pedestrian fits below canopy');
assert.equal(twentyVideoHeight(...cp,0,{vehicle:true,bodyHeight:3.9}),null,'Tall vehicle respects canopy');
assert.equal(twentyVideoHeight(...center(site.building),0),null,'Solid store has no enterable interior');
near(twentyVideoHeight(...center(site.building),site.roof),site.roof,'Landed player stays on actual roof');
near(twentyVideoRoofHeight(...center(site.building)),site.roof,'Central roof is an actual landing surface');

const printed=scene.children.filter(o=>o.isMesh&&o.material.name==='20 / 20 Video shared printed artwork');
assert.equal(printed.length,8,'Four names plus four window posters share one artwork material');
for(const sign of site.signs){
 const candidates=printed.filter(o=>o.geometry.parameters.width>10),mesh=candidates.find(o=>o.position.distanceTo(at(sign.p,sign.bottom+sign.height/2))<.2);
 assert(mesh,'Mounted name exists on '+sign.side);
 const normal=new T.Vector3(0,0,1).applyQuaternion(mesh.quaternion),expected=new T.Vector3(sign.normal[0],0,sign.normal[1]);
 assert(normal.dot(expected)>.999999,'Name faces outward on '+sign.side);
 const pos=mesh.geometry.attributes.position,uv=mesh.geometry.attributes.uv;
 const vertices=Array.from({length:pos.count},(_,i)=>({i,u:uv.getX(i),v:uv.getY(i),p:new T.Vector3().fromBufferAttribute(pos,i).applyMatrix4(mesh.matrixWorld)}));
 const topRow=vertices.filter(v=>v.v===Math.max(...vertices.map(v=>v.v))).sort((a,b)=>a.u-b.u);
 const right=up.clone().cross(expected),delta=topRow.at(-1).p.clone().sub(topRow[0].p);
 assert(delta.dot(right)>0,'Artwork reads left to right from outside on '+sign.side);
 assert(Math.min(...vertices.map(v=>v.v))>=1-144/512-1e-6,'Every name uses the exact top atlas row');
 for(const u of [-.36,0,.36])for(const v of [-.32,0,.32]){
  const target=at(sign.p,sign.bottom+sign.height/2).add(right.clone().multiplyScalar(u*sign.width));target.y+=v*sign.height;
  const origin=target.clone().addScaledVector(expected,4),p=[origin.x/M+150,origin.z/M+195];
  const hit=cast(p,origin.y,expected.clone().negate(),4.4)[0];
  assert.equal(hit?.object,mesh,'Mounted name is the first visible surface on '+sign.side);signRays++;
 }
}
for(const route of [site.walkRoute,[...site.walkRoute].reverse()])for(let segment=1;segment<route.length;segment++){
 const a=route[segment-1],b=route[segment],n=Math.ceil(Math.hypot(b[0]-a[0],b[1]-a[1])/1.5);
 for(let i=0;i<=n;i++){
  const p=[a[0]+(b[0]-a[0])*i/n,a[1]+(b[1]-a[1])*i/n];
  near(twentyVideoHeight(...p,0)??northRetailHeight(...p,0),0,'Continuous parking-to-front-door surface');walkingSamples++;
  if(twentyVideoReservedAt(...p)){
   const floor=cast(p,1.65,down,1.8)[0];assert(floor&&floor.point.y>=0&&floor.point.y<.05,'The approach has actual flush paving');geometryRays++;
  }
 }
}
let triangles=0;const materials=new Set();scene.traverse(o=>{assert(!o.isLight);if(o.isMesh){triangles+=(o.geometry.index?.count??o.geometry.attributes.position.count)/3;materials.add(o.material)}});
assert(triangles<2500,'The compact closed store exceeds its geometry budget');

const standalone=process.argv.includes('--standalone');
if(!standalone){
 const {heightAt}=await import('../dist/plan.mjs');
 const {createDriveState,fleetHomes,advanceCar,carBody}=await import('../dist/driving.mjs');
 const {flightSolidHeight}=await import('../dist/delorean-flight.mjs');
 const {worldDamage}=await import('../dist/world-damage.mjs');
 const carHome=fleetHomes.find(h=>h.profile!=='DeLorean'&&!h.canFly&&!h.power),truckHome=fleetHomes.find(h=>h.id==='optimus-prime');
 assert(carHome&&truckHome);
 const truck={...truckHome,id:'twenty-video-truck-probe',profile:'twenty-video-truck-probe',power:null};
 for(const era of ['brick','photo','modern']){
  const original=era==='brick',modern=era==='modern';worldDamage.setEra(era);worldDamage.restoreCurrentEra();
  for(const p of site.walkRoute)near(heightAt(...p,0,0,original,modern),0,'Actual '+era+' approach is supported');
  assert.equal(heightAt(...center(site.building),0,0,original,modern),null,'Actual '+era+' store remains closed');
  near(flightSolidHeight(...center(site.building),modern,false),site.roof,'Actual '+era+' flight uses the roof');
  for(const home of [carHome,truck])for(const direction of [1,-1]){
   const route=direction>0?site.driveRoute:[...site.driveRoute].reverse(),p=route[0],next=route[1];
   const car=createDriveState({...home,p,y:0,yaw:Math.atan2(next[0]-p[0],p[1]-next[1])});let target=1,stalled=0;
   for(let f=0;f<3500&&target<route.length;f++){
    const p=route[target],distance=Math.hypot(p[0]-car.x,p[1]-car.z)*M;
    if(distance<1.9){target++;continue}
    const desired=Math.atan2(p[0]-car.x,car.z-p[1]),error=Math.atan2(Math.sin(desired-car.yaw),Math.cos(desired-car.yaw));
    const speed=Math.abs(error)>.38?2.7:4.5,turn=Math.max(-1,Math.min(1,error*4));
    advanceCar(car,{forward:car.speed<speed-.04,brake:car.speed>speed+.12,left:Math.max(0,-turn),right:Math.max(0,turn)},1/60,original,()=>false,false,modern);
    assert([car.x,car.z,car.y,car.yaw,car.speed].every(Number.isFinite));assert(!car.airborne&&Math.abs(car.y)<.2);
    stalled=car.speed<.02?stalled+1:0;assert(stalled<150,'Actual vehicle stalled on '+era+' arrival');
   }
   assert.equal(target,route.length,'Actual vehicle completes '+era+' route');driveRoutes++;
  }
  for(const home of [carHome,truck]){
   const car=createDriveState({...home,p:[748,-1950],y:0,yaw:Math.PI/2});
   for(let f=0;f<720;f++)advanceCar(car,{forward:true},1/60,original,()=>false,false,modern);
   assert.equal(car.speed,0,'Actual car stops before closed storefront');
   const front=car.x+carBody(car).halfLength/M,edge=home===truck?site.canopy.bounds[0]:site.building[0];
   assert(front<=edge+.7&&front>edge-3,'Body stop agrees with visible wall/canopy');closedDoorStops++;
  }
 }
 worldDamage.restoreCurrentEra();
}
const root=path.resolve(path.dirname(fileURLToPath(import.meta.url)),'..');
const sourceHashes=Object.fromEntries(['dist/twenty-video-plan.mjs','dist/twenty-video.mjs','tools/check-twenty-video.mjs'].map(p=>[p,crypto.createHash('sha256').update(fs.readFileSync(path.join(root,p))).digest('hex')]));
const report={release:130,status:'PASS',scope:'Closed four-sided video shop north of Costco',integrated:!standalone,building:site.building,lotOutline:site.lotOutline,connection:site.connection,walkingSamples,driveRoutes,closedDoorStops,geometryRays,signRays,triangles,materials:materials.size,textures:maps.length,signFaces:4,stats,sourceHashes};
const outputIndex=process.argv.indexOf('--output');if(outputIndex>=0)fs.writeFileSync(process.argv[outputIndex+1],JSON.stringify(report,null,2)+'\n');
console.log(JSON.stringify(report));
