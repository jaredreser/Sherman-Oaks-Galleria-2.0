import assert from 'node:assert/strict';
import {createRequire} from 'node:module';
import {createHash} from 'node:crypto';
import {readFileSync,writeFileSync} from 'node:fs';
import {resolve} from 'node:path';
import {pathToFileURL} from 'node:url';
import * as T from '../dist/vendor/three.module.min.js';
import {gymnasticsBuilding as gym,gymnasticsPoint as gp,gymnasticsStops,gymRopePlan,gymGameScores,insideGymnasticsBuilding} from '../dist/gymnastics-plan.mjs';
import {createGymRopeClimb} from '../dist/gymnastics-rope.mjs';
import {valleyCollege as site,valleyCollegeStops,valleyCollegeHeight,valleyCollegeGroundBlocked,valleyCollegeCeiling,valleyCollegeFlightHeight,valleyCollegeRoofHeight} from '../dist/valley-college-plan.mjs';
import {buildValleyCollege} from '../dist/valley-college.mjs';
import {heightAt,SCALE} from '../dist/plan.mjs';

const [baselineArg,outputArg]=process.argv.slice(2),baseline=baselineArg&&resolve(baselineArg);
const runtime=process.env.CODEX_PRIMARY_RUNTIME_NODE_MODULES||'/opt/codex/runtimes/codex-primary-runtime/dependencies/node/node_modules';
const require=createRequire(resolve(runtime,'gymnastics-check.cjs'));
const {createCanvas,GlobalFonts}=require('@napi-rs/canvas');
for(const style of ['Regular','Bold','Italic','BoldItalic'])GlobalFonts.registerFromPath('/usr/share/fonts/truetype/liberation/LiberationSans-'+style+'.ttf','Arial');
const near=(a,b,label,t=.035)=>assert(Number.isFinite(a)&&Math.abs(a-b)<=t,label+': '+a+' vs '+b);
const hash=b=>createHash('sha256').update(b).digest('hex');
const up=new T.Vector3(0,1,0),down=new T.Vector3(0,-1,0);
function build(builder){
 const scene=new T.Scene(),maps=[],loaded=[];
 const at=(p,y)=>new T.Vector3(p[0]*SCALE,y,p[1]*SCALE);
 const material=(name,color,extra={})=>new T.MeshStandardMaterial({name,color,...extra});
 const add=(g,m,p=new T.Vector3(),q=new T.Quaternion(),s=new T.Vector3(1,1,1))=>{const mesh=new T.Mesh(g.clone(),m);mesh.position.copy(p);mesh.quaternion.copy(q);mesh.scale.copy(s);scene.add(mesh)};
 const box=(p,y,w,h,d,m,a=0)=>{const g=new T.BoxGeometry(w,h,d);add(g,m,at(p,y),new T.Quaternion().setFromAxisAngle(up,a));g.dispose()};
 const cylinder=(p,y,r,h,m)=>{const g=new T.CylinderGeometry(r,r,h,12);add(g,m,at(p,y));g.dispose()};
 const beam=(a,ay,b,by,r,m,square=false)=>{const p=at(a,ay),q=at(b,by),v=q.clone().sub(p),g=square?new T.BoxGeometry(r,v.length(),r):new T.CylinderGeometry(r,r,v.length(),10);add(g,m,p.add(q).multiplyScalar(.5),new T.Quaternion().setFromUnitVectors(up,v.normalize()));g.dispose()};
 const panel=(a,b,y,h,d,m)=>{const dx=(b[0]-a[0])*SCALE,dz=(b[1]-a[1])*SCALE;box([(a[0]+b[0])/2,(a[1]+b[1])/2],y,Math.hypot(dx,dz),h,d,m,-Math.atan2(dz,dx))};
 const shape=(poly,holes,y,m)=>{const points=p=>p.map(([x,z])=>new T.Vector2(x*SCALE,-z*SCALE)),s=new T.Shape(points(poly));s.holes=holes.map(p=>new T.Path(points(p)));const g=new T.ShapeGeometry(s);g.rotateX(-Math.PI/2);add(g,m,new T.Vector3(0,y,0));g.dispose()};
 const canvasMap=(w,h,paint)=>{const canvas=createCanvas(w,h);paint(canvas.getContext('2d'),w,h);const t=new T.CanvasTexture(canvas);maps.push(t);return t};
 const loadTexture=url=>{loaded.push(url);const t=new T.Texture();t.userData.assetUrl=url;maps.push(t);return t};
 const stats=builder({material,box,panel,beam,cylinder,shape,add,at,canvasMap,loadTexture});scene.updateMatrixWorld(true);
 return {scene,maps,loaded,stats,at};
}
const built=build(buildValleyCollege),ray=new T.Raycaster();
const cast=(p,y,dir,max=20)=>{ray.set(built.at(p,y),dir);ray.near=.0001;ray.far=max;return ray.intersectObject(built.scene,true).filter(h=>!h.object.material.transparent)};
let walkingSamples=0,geometryRays=0,entranceRays=0,ropeFrames=0,baselineMeshesRetained=0,baselineTriangles=null;
let layoutSamples=0,layoutRays=0,retainedGymPlans=0;
assert.deepEqual(gym.bounds,[1375,-1470,1454,-1245]);
assert(gym.width*gym.length>1.6*(1430-1375)*(1460-1265)*SCALE*SCALE);
assert(gym.bounds[2]<site.street[0]&&gym.bounds[3]<-1239.5,'Street and quad cross-walk keep their clearance');
assert.equal(site.buildings.find(b=>b.id==='arts').name,'Gymnastics building');
assert.equal(gymGameScores[0].name,'Major Kim G.');assert.equal(gymGameScores[0].rank,1);
assert(Object.isFrozen(gymGameScores)&&gymGameScores.every(Object.isFrozen),'Authored game records remain permanent');
assert.deepEqual(valleyCollegeStops.slice(-3).map(p=>p.id),gymnasticsStops.map(p=>p.id));
assert(gym.ropes.every(r=>r.p[0]<gym.bounds[0]+(gym.bounds[2]-gym.bounds[0])*.45&&r.p[1]<gym.bounds[1]+(gym.bounds[3]-gym.bounds[1])*.20),'Ropes are in the northwest corner');
const spring=gym.mats.find(m=>m.id==='spring-floor'),ropeLanding=gym.mats.find(m=>m.id==='rope-landing'),pit=gym.pit;
const overlaps=(a,b)=>a[0]<b[2]&&a[2]>b[0]&&a[1]<b[3]&&a[3]>b[1];
assert(spring.bounds[3]<gym.length*.25&&pit.bounds[1]>gym.length*.75,'The spring floor is north and the foam pit is south');
near(spring.bounds[2]-spring.bounds[0],14.6,'Full spring-floor width',1e-8);
near(spring.bounds[3]-spring.bounds[1],14.6,'Full spring-floor length',1e-8);
near(pit.bounds[2]-pit.bounds[0],8.5,'Retained foam-pit width',1e-8);
near(pit.bounds[3]-pit.bounds[1],12.55,'Retained foam-pit length',1e-8);
assert(!overlaps(spring.bounds,ropeLanding.bounds),'North floor does not overlap the rope landing');
for(const mat of gym.mats)assert(!overlaps(mat.bounds,[pit.bounds[0]-.16,pit.bounds[1]-.16,pit.bounds[2]+.16,pit.bounds[3]+.16]),'Foam pit and its visible rim clear '+mat.id);
for(const era of ['brick','photo','modern']){
 for(let u=spring.bounds[0]+.5;u<spring.bounds[2]-.49;u+=1.35)for(let v=spring.bounds[1]+.5;v<spring.bounds[3]-.49;v+=1.35){
  const p=gp(u,v),h=heightAt(...p,0,0,era==='brick',era==='modern');
  near(h,spring.height,'Entire north mat is supported and clear',1e-8);assert(!valleyCollegeGroundBlocked(...p,h));layoutSamples++;
  if(era==='photo'){
   const hit=cast(p,2,down,2)[0];assert(hit,'Visible north mat');near(hit.point.y,spring.height,'Visible north mat matches walking support',.003);
   assert.equal(hit.object.material.name,'Gymnastics bright blue training mats');layoutRays++;
  }
 }
 const formerPit=gp(18,9.475),formerFloor=gp(10,59.5);
 near(heightAt(...formerPit,0,0,era==='brick',era==='modern'),spring.height,'The former northern pit is now walkable mat',1e-8);
 assert.equal(heightAt(...formerFloor,0,0,era==='brick',era==='modern'),null,'The southern pit is a visible blocked apparatus, not an invisible floor');
}
const pitCenter=gp((pit.bounds[0]+pit.bounds[2])/2,(pit.bounds[1]+pit.bounds[3])/2),pitHit=cast(pitCenter,2,down,3)[0];
assert(pitHit?.object.material.name.startsWith('Gymnastics blue foam cubes'),'Foam geometry moves with its southern collision volume');layoutRays++;
for(const era of ['brick','photo','modern']){
 for(const route of gym.routes)for(const direction of [route,[...route].reverse()])for(const side of [-.35,0,.35]){
  let previous=0;
  for(let segment=1;segment<direction.length;segment++){
   const a=direction[segment-1],b=direction[segment],dx=b[0]-a[0],dz=b[1]-a[1],distance=Math.hypot(dx,dz),count=Math.ceil(distance*SCALE/.22);
   for(let i=0;i<=count;i++){
    const p=[a[0]+dx*i/count-dz/distance*side/SCALE,a[1]+dz*i/count+dx/distance*side/SCALE];
    const h=heightAt(...p,previous,0,era==='brick',era==='modern');assert(h!==null&&h!==undefined,`Clear gym route ${era} ${p}`);
    assert(Math.abs(h-previous)<.47,'The route has no inaccessible step');assert(!valleyCollegeGroundBlocked(...p,h),'No solid blocks the route');
    if(era==='photo'&&side===0&&i%8===0){const hit=cast(p,h+1.64,down,1.8)[0];assert(hit,'Visible floor below route');near(hit.point.y,h,'Visible and walking floor agree',.06);geometryRays++}
    previous=h;walkingSamples++;
   }
  }
 }
 for(const stop of gymnasticsStops){near(heightAt(...stop.p,stop.height,0,era==='brick',era==='modern'),stop.height,'Supported bookmark '+stop.id,.00001);assert.equal(insideGymnasticsBuilding(...stop.p,stop.height),stop.outdoor===false)}
}
// Actual mesh rays cover both new doorways, including every internal finish
// layer. The former west entry must be a visible and collision-solid wall.
assert.deepEqual(gym.doors.map(d=>d.id),['north','south']);
for(const door of gym.doors){
 for(let offset=-1.85;offset<=1.85;offset+=.10)for(const y of [.25,1.0,1.65,2.5]){
  const start=[door.p[0]+offset/SCALE,door.p[1]+door.normal[1]*4/SCALE];
  assert.equal(cast(start,y,new T.Vector3(0,0,-door.normal[1]),5.1).length,0,door.id+' entrance has no hidden wall/trim');entranceRays++;
 }
 const threshold=[door.p[0],door.p[1]-door.normal[1]*.15/SCALE];
 assert.equal(valleyCollegeHeight(...threshold,0,{vehicle:true,bodyHeight:3.9}),null,door.id+' real header stops tall vehicles');
 const sign=gym.entranceSigns.find(s=>s.id===door.id),outside=[door.p[0],door.p[1]+door.normal[1]*7/SCALE];
 const signDirection=built.at(sign.p,sign.y).sub(built.at(outside,1.64));
 const signHit=cast(outside,1.64,signDirection.clone().normalize(),signDirection.length()+.2)[0];
 assert.equal(signHit?.object.material.name,'Valley College opaque campus titles',door.id+' sign is visible from its outside approach');geometryRays++;
}
for(let offset=-1.85;offset<=1.85;offset+=.10)for(const y of [.25,1.0,1.65,2.5]){
 const hits=cast(gp(-1,49.6+offset),y,new T.Vector3(1,0,0),1.5);
 assert(hits.some(h=>h.object.material.name==='Gymnastics warm cream walls'),'Former west door has a complete visible wall');entranceRays++;
}
assert.equal(valleyCollegeHeight(...gp(.15,49.6),0),null,'The former west opening is solid for walking');
assert(!site.paths.some(p=>p.id==='gymnastics-entrance-walk'),'Old path no longer directs players into the sealed west wall');
for(const p of [gp(12,18),gp(12,49.6),gp(12,60)]){
 near(valleyCollegeRoofHeight(...p),11.86,'Roof support');near(valleyCollegeFlightHeight(...p),11.86,'Aircraft roof collision');
 const hit=cast(p,14,down,15)[0];near(hit.point.y,11.86,'Visible roof matches flight support');geometryRays++;
 assert(!insideGymnasticsBuilding(...p,11.86),'The roof remains outdoors');
}
const score=gym.scoreboard,scorePoint=[score.p[0],score.p[1]+.152/SCALE],approach=gp(6.2,5.8),start=built.at(approach,score.y),target=built.at(scorePoint,score.y),direction=target.clone().sub(start);
const hit=cast(approach,score.y,direction.clone().normalize(),direction.length()+.3)[0];
assert.equal(hit?.object.material.name,'Gymnastics game high-score lettering','The actual scoreboard front is readable and uncovered');geometryRays++;
for(const r of gymRopePlan){
 const control=createGymRopeClimb();assert.equal(control.nearby(0,0,0),null);assert(!control.start(...r.stance,3));
 assert(control.start(...r.stance,r.baseHeight));assert(control.active());
 let p=control.update(.1,0);near(p.height,0,'Hold at mat',.000001);assert(!p.finished);
 let peaks=0;
 for(let i=0;i<150;i++){
  p=control.update(1/30,1);ropeFrames++;if(p.reachedTop)peaks++;
  assert(insideGymnasticsBuilding(p.x,p.z,p.y));assert(!valleyCollegeGroundBlocked(p.x,p.z,p.y),'Climbing stance has real body clearance');
  assert(valleyCollegeCeiling(p.x,p.z,p.y)>p.y+1.64,'Climbing stance clears roof, truss and ducts');
 }
 near(p.height,r.maxHeight,'Full rope climb',.000001);assert.equal(peaks,1);
 const held=p.y;for(let i=0;i<30;i++){p=control.update(1/30,0);near(p.y,held,'Hold height',.000001);ropeFrames++}
 const head=cast(r.stance,r.baseHeight+r.maxHeight+1.64,up,20)[0];assert(head&&head.distance>.45,'Visible overhead clearance above climber');geometryRays++;
 assert(control.lower());let previous=p.y,ended=0;
 while(control.active()){
  p=control.update(1/30,1);ropeFrames++;assert(p.lowering);assert(p.y<=previous+.000001&&previous-p.y<.071,'Controlled descent is bounded');previous=p.y;
  if(p.finished){near(p.y,r.baseHeight,'Only finish on mat',.000001);ended++}
 }
 assert.equal(ended,1);assert.equal(control.update(.1,1),null);
 assert(control.start(...r.stance,r.baseHeight));control.lower();control.cancel();assert(!control.active());
 assert(control.start(...r.stance,r.baseHeight));assert.equal(control.update(.1,0).lowering,false,'Cancel clears automatic descent');control.cancel();
}
let retainedTitleRows=0,oldGymPlan=null;
if(baseline){
 const oldPlan=await import(pathToFileURL(resolve(baseline,'valley-college-plan.mjs')).href),oldBuilder=await import(pathToFileURL(resolve(baseline,'valley-college.mjs')).href);
 const baselineHasGym=oldPlan.valleyCollegeStops.some(stop=>stop.id==='gymnastics-building');
 for(const key of ['bounds','grounds','approach','approaches','street','athleticsBounds','publicConnector','canopies','unionRails','quad','walkRoutes','driveRoutes','drives','parking','track','field','bleachers','signs','goals','lights','campusLamps','tables','benches','trees','visitorStop','stadiumStop']){
  const clean=v=>JSON.parse(JSON.stringify(v));assert.deepEqual(clean(site[key]),clean(oldPlan.valleyCollege[key]),'Retained campus plan '+key);
 }
 assert.deepEqual(site.buildings.filter(b=>b.id!=='arts'),oldPlan.valleyCollege.buildings.filter(b=>b.id!=='arts'));
 assert.deepEqual(site.paths.filter(p=>!p.id.startsWith('gymnastics-')),oldPlan.valleyCollege.paths.filter(p=>!p.id.startsWith('gymnastics-')));
 const removed=new Set(['arts','arts-parapet-0','arts-parapet-1','arts-parapet-2','arts-parapet-3','roof-plant-4']);
 assert.deepEqual(site.solids.filter(s=>!s.id.startsWith('gym-')),oldPlan.valleyCollege.solids.filter(s=>!removed.has(s.id)&&!s.id.startsWith('gym-')));
 assert.deepEqual(site.roundSolids.filter(s=>!s.id.startsWith('gym-')),oldPlan.valleyCollege.roundSolids.filter(s=>!s.id.startsWith('gym-')));
 assert.deepEqual(site.roofs.filter(s=>!s.id.startsWith('gym-')),oldPlan.valleyCollege.roofs.filter(s=>s.id!=='arts'&&!s.id.startsWith('gym-')));
 if(baselineHasGym){
  const {gymnasticsBuilding:oldGym}=await import(pathToFileURL(resolve(baseline,'gymnastics-plan.mjs')).href);
  oldGymPlan=oldGym;
  for(const key of ['bounds','width','length','wall','wallTop','windowBottom','windowTop','envelope','roof','ducts','beams','bars','vault','stacks','scoreboard','ropes','ropeAnchor','ropeHangers']){
   assert.deepEqual(gym[key],oldGym[key],'Retained gym plan '+key);retainedGymPlans++;
  }
  assert.deepEqual(gym.mats,oldGym.mats,'Every apparatus mat retains its exact position');
  assert.deepEqual(gym.pit,oldGym.pit,'Southern foam pit retains its exact position');
 }
 const old=build(oldBuilder.buildValleyCollege),title=maps=>maps.find(m=>m.name==='Valley College shared complete campus titles').image;
 baselineTriangles=old.scene.children.reduce((n,m)=>n+(m.geometry.index?.count??m.geometry.attributes.position.count)/3,0);
 const a=title(old.maps),b=title(built.maps);assert.equal(a.width,b.width);assert.equal(a.height,b.height);
 for(let row=0;row<12;row++){
  const left=a.getContext('2d').getImageData(0,row*128,a.width,128).data,right=b.getContext('2d').getImageData(0,row*128,b.width,128).data;
  if(row!==4||baselineHasGym){assert.deepEqual(left,right,'Unrelated title pixels retained');retainedTitleRows++}else assert.notEqual(hash(left),hash(right),'Gym title replaces former arts title');
 }
 const meshKey=mesh=>{
  const h=createHash('sha256');h.update(mesh.material.name);h.update(JSON.stringify(mesh.matrixWorld.toArray()));
  for(const name of ['position','normal','uv']){const a=mesh.geometry.attributes[name]?.array;if(a)h.update(Buffer.from(a.buffer,a.byteOffset,a.byteLength))}
  const i=mesh.geometry.index?.array;if(i)h.update(Buffer.from(i.buffer,i.byteOffset,i.byteLength));return h.digest('hex');
 };
 const keys=new Map();for(const mesh of built.scene.children){const k=meshKey(mesh);keys.set(k,(keys.get(k)||0)+1)}
 for(const mesh of old.scene.children){
  const b=new T.Box3().setFromObject(mesh),intersects=b.max.x>=gym.bounds[0]*SCALE-.25&&b.min.x<=gym.bounds[2]*SCALE+.25&&b.max.z>=gym.bounds[1]*SCALE-.25&&b.min.z<=gym.bounds[3]*SCALE+.25;
  const oldSign=oldGymPlan?.entranceSign.solid.bounds;
  const replacedSign=oldSign&&b.min.x>=oldSign[0]*SCALE-.06&&b.max.x<=oldSign[2]*SCALE+.06&&b.min.z>=oldSign[1]*SCALE-.06&&b.max.z<=oldSign[3]*SCALE+.06;
  if(intersects||replacedSign)continue;const k=meshKey(mesh);assert(keys.get(k)>0,'Unrelated campus geometry retained: '+mesh.material.name);keys.set(k,keys.get(k)-1);baselineMeshesRetained++;
 }
}
const scoreboardMap=built.maps.find(m=>m.name==='Gymnastics authored game scoreboard with permanent first place');assert(scoreboardMap);
const triangles=built.scene.children.reduce((n,m)=>n+(m.geometry.index?.count??m.geometry.attributes.position.count)/3,0);
const report={release:135,scope:'North and south entrances, sealed west wall, retained north spring floor, south foam pit and ropes in all three developed eras',footprintGrid:gym.bounds,footprintMetres:[gym.width,gym.length],doors:gym.doors,springFloorBounds:spring.bounds,foamPitBounds:pit.bounds,ropeLandingBounds:ropeLanding.bounds,layoutSamples,layoutRays,retainedGymPlans,walkingSamples,geometryRays,entranceRays,ropeFrames,baselineMeshesRetained,retainedTitleRows,baselineTriangles,triangles,triangleDelta:baselineTriangles===null?null:triangles-baselineTriangles,scoreboardFirst: gymGameScores[0],publicStops:gymnasticsStops.map(s=>({id:s.id,p:s.p,height:s.height,outdoor:s.outdoor})),builderStats:built.stats,sourceHashes:Object.fromEntries(['gymnastics-plan.mjs','gymnastics.mjs','gymnastics-rope.mjs','valley-college-plan.mjs','valley-college.mjs'].map(name=>[name,hash(readFileSync(new URL('../dist/'+name,import.meta.url)))]))};
if(outputArg)writeFileSync(resolve(outputArg),JSON.stringify(report,null,2)+'\n');
console.log(JSON.stringify(report,null,2));
