// Actual production geometry, collision and discovery checks for the Batman
// artwork and public street fixtures. Canvas calls are recorded, not rasterized.
import assert from 'node:assert/strict';
import * as T from '../dist/vendor/three.module.min.js';
import {SCALE,world,heightAt} from '../dist/plan.mjs';
import {animationStudio,animationStudioDiscoveries} from '../dist/animation-studio-plan.mjs';
import {animationAtlasRegions} from '../dist/animation-studio-art.mjs';
import {intersectionPayphones,intersectionMailboxes,intersectionStreetlights,intersectionFurnitureSolids,intersectionFurnitureBlocked} from '../dist/intersection-furniture-plan.mjs';
import {onBoulevard,venturaPoint} from '../dist/road-grid.mjs';
import {phoneSolids} from '../dist/film-phones.mjs';
import {filmObstacle,publicPhones} from '../dist/movie-locations.mjs';
import {busStops} from '../dist/bus-stops.mjs';
import {billboardSites} from '../dist/billboards.mjs';
import {modernStairs} from '../dist/modern-galleria-plan.mjs';
import {towerEntranceStop,towerLobbyStop} from '../dist/executive-tower-plan.mjs';
import {createExplorationProgress} from '../dist/exploration-progress.mjs';
import {explorationCatalog,createExplorationObserver} from '../dist/exploration-catalog.mjs';

const canvases=[],written=[];
const noop=()=>{},gradient=()=>({addColorStop:noop});
globalThis.document={
 createElement:tag=>{
  assert.equal(tag,'canvas');const canvas={width:0,height:0};
  const state={canvas,createLinearGradient:gradient,createRadialGradient:gradient,
   createImageData:(w,h)=>({width:w,height:h,data:new Uint8ClampedArray(w*h*4)}),
   measureText:t=>({width:String(t).length*16,actualBoundingBoxAscent:73,actualBoundingBoxDescent:0}),
   fillText:t=>written.push(String(t)),strokeText:t=>written.push(String(t))};
  const context=new Proxy(state,{get:(o,k)=>k in o?o[k]:noop,set:(o,k,v)=>(o[k]=v,true)});
  canvas.getContext=()=>context;canvases.push(canvas);return canvas;
 },
 createElementNS:(_namespace,tag)=>{assert.equal(tag,'img');return {addEventListener(){},removeEventListener(){}}}
};
const {buildMall}=await import('../dist/architecture.mjs');
const developedWorld=new T.Group(),mall=buildMall(developedWorld),ray=new T.Raycaster();
const mats=n=>n.material?(Array.isArray(n.material)?n.material:[n.material]):[];
const meshes=()=>{const out=[];developedWorld.traverseVisible(n=>{if(n.isMesh)out.push(n)});return out};
const v3=(p,h)=>{const[x,z]=world(p);return new T.Vector3(x,h,z)};
const select=era=>{mall.setModern(era==='modern');mall.setFinish(era==='photo');developedWorld.updateMatrixWorld(true)};
const local=(p,x,z)=>[p.p[0]+(Math.cos(p.yaw)*x+Math.sin(p.yaw)*z)/SCALE,p.p[1]+(-Math.sin(p.yaw)*x+Math.cos(p.yaw)*z)/SCALE];
function hitAt(origin,target){
 const direction=target.clone().sub(origin),distance=direction.length();
 ray.set(origin,direction.normalize());ray.near=.005;ray.far=distance+.05;
 return ray.intersectObjects(meshes(),false)[0];
}
function artFaces(key){
 const r=animationAtlasRegions[key],out=[];
 for(const node of meshes()){
  const material=mats(node).find(m=>m.name==='animation studio shared picture atlas');if(!material)continue;
  const {width,height}=material.map.image,g=node.geometry,uv=g.attributes.uv,p=g.attributes.position,index=g.index;
  for(let t=0;t<(index?.count??p.count);t+=3){
   const indices=[0,1,2].map(j=>index?index.getX(t+j):t+j);
   const u=indices.reduce((n,i)=>n+uv.getX(i)/3,0),v=indices.reduce((n,i)=>n+uv.getY(i)/3,0);
   if(u<=r.x/width||u>=(r.x+r.w)/width||v<=1-(r.y+r.h)/height||v>=1-r.y/height)continue;
   const points=indices.map(i=>new T.Vector3().fromBufferAttribute(p,i).applyMatrix4(node.matrixWorld));
   const normal=points[1].clone().sub(points[0]).cross(points[2].clone().sub(points[0])).normalize();
   out.push({node,face:t/3,points,normal});
  }
 }
 return out;
}
let artworkRays=0,fixtureRays=0,walkingSamples=0;
function visibleArt(from,faces,label){
 assert(faces.length>=2,label+' is missing its actual art plane');
 const bounds=new T.Box3().setFromPoints(faces.flatMap(f=>f.points)),center=bounds.getCenter(new T.Vector3()),size=bounds.getSize(new T.Vector3());
 // Center and upper image details must be readable above the animator's desk.
 for(const dx of [-.23,0,.23]){
  const target=center.clone();target.x+=size.x*dx;target.y+=dx===0?0:size.y*.2;
  const hit=hitAt(v3(from,1.64),target);
  assert(hit&&faces.some(f=>f.node===hit.object&&f.face===hit.faceIndex),label+' is back-facing or hidden by '+hit?.object.material?.name);
  artworkRays++;
 }
}
function walk(a,b,era,label){
 let h=heightAt(...a,0,0,era==='brick',era==='modern');
 assert(Number.isFinite(h),label+' starts on unsupported ground');
 const steps=Math.ceil(Math.hypot(b[0]-a[0],b[1]-a[1])*SCALE/.12);
 for(let i=1;i<=steps;i++){
  const p=a.map((v,j)=>v+(b[j]-v)*i/steps),next=heightAt(...p,h,0,era==='brick',era==='modern');
  assert(Number.isFinite(next),label+' is blocked at '+p);h=next;walkingSamples++;
 }
}
assert.equal(intersectionPayphones.length,10,'Ten additional payphones');
assert.equal(intersectionMailboxes.length,4,'Four blue collection boxes');
assert.equal(intersectionStreetlights.length,6,'Six additional streetlights');
assert.equal(new Set(intersectionFurnitureSolids.map(p=>p.id)).size,20,'Distinct fixture placements');
// Measure the actual footprint around the crossing, including Robinson’s
// independent historic pair. A label on a still-crowded sidewalk would pass
// a check that merely grouped items by name.
const distances=(a,b)=>Math.hypot(a[0]-b[0],a[1]-b[1])*SCALE;
const junction=[501,569],inJunction=p=>distances(p.p,junction)<=50;
assert.equal([...intersectionPayphones,...phoneSolids.filter(p=>p.y===0)].filter(inJunction).length,2,'Two payphones by the crossing');
assert.equal(intersectionMailboxes.filter(inJunction).length,2,'Two collection boxes by the crossing');
const publicFixtures=[...intersectionPayphones,...intersectionMailboxes];
for(const p of publicFixtures.filter(p=>!inJunction(p))){
 assert(distances(p.p,junction)>95,p.id+' should serve another block');
 for(const other of publicFixtures)
  if(other!==p)assert(distances(p.p,other.p)>30,p.id+' crowds '+other.id);
}
for(const p of intersectionFurnitureSolids){
 for(const x of [-p.width/2-.12,p.width/2+.12])for(const z of [-p.depth/2-.12,p.depth/2+.12])
  assert(!onBoulevard(...local(p,x,z)),p.id+' intrudes into a traffic lane');
 assert.equal(intersectionFurnitureBlocked(...p.p,3),false,p.id+' must not block another floor');
}
// A local-facing ray from right in front of the hood also passes a phone
// facing the wall. Start these rays on the actual adjacent boulevard instead.
let streetPhoneRays=0,streetMailboxRays=0;
function curbDistance(item){
 let distance=0;
 while(distance<24&&!onBoulevard(...local(item,0,distance)))distance+=.15;
 assert(distance<24,(item.id||'Robinson’s entrance phone')+' must face its boulevard');
 return distance;
}
function verifyStreetPhone(phone,era,robinsons=false){
 const id=phone.id||'Robinson’s entrance phone';
 const roadDistance=curbDistance(phone),origin=v3(local(phone,0,roadDistance+1),1.56);
 for(const [part,x,y,z,print] of [
  ['receiver',-.148,1.573,.215,null],
  ['keypad',.085,1.352,.148,'outdoor telephone keys'],
  ['directory',.096,.885,.132,'telephone directory cover']
 ]){
  const target=v3(local(phone,x,z),y),hit=hitAt(origin,target);
  assert(hit&&hit.point.distanceTo(target)<.042,era+' '+id+' '+part+' obscured from street');
  if(print)assert.equal(hit.object.material.name,robinsons?print:'intersection shared printed details',id+' '+part+' legend');
  streetPhoneRays++;
 }
 for(const side of [-.55,.55])walk(local(phone,side,roadDistance),local(phone,side,.70),era,id+' street approach');
 if(robinsons){
  assert(filmObstacle(...phone.p,0,era),id+' has a solid cabinet');
  assert(!filmObstacle(...local(phone,0,.70),0,era),id+' has a clear standing position');
 }
}
const crossings=[
 [[450,511.5],[552,511.5]],[[450,625.5],[552,625.5]],
 [[445.5,515],[445.5,625]].map(venturaPoint),[[558.5,515],[558.5,625]].map(venturaPoint)
];
for(const era of ['brick','photo','modern']){
 select(era);
 // The preserved Imperial Bank tower keeps its studio in all three eras.
 {
  const rear=artFaces('batman').filter(f=>f.normal.z>.99);
  visibleArt(animationStudio.entry,rear,era+' entrance-facing Batman poster');
  visibleArt(animationStudioDiscoveries.batman.p,rear,era+' Batman discovery view');
  const studies=artFaces('batmanStudy');assert.equal(studies.length,4,era+' wall and desk model sheets');
  const east=studies.filter(f=>f.normal.x<-.99),center=new T.Box3().setFromPoints(east.flatMap(f=>f.points)).getCenter(new T.Vector3());
  const from=[center.x/SCALE+150-2.2/SCALE,center.z/SCALE+195];
  assert.equal(heightAt(...from,0,0,era==='brick',era==='modern'),0,'Model sheet viewing point is walkable');
  visibleArt(from,east,era+' east-wall Batman model sheet');
  const egg=animationStudioDiscoveries.batman;assert(egg.eras.includes(era));
  assert.equal(heightAt(...egg.p,0,0,era==='brick',era==='modern'),0,'Batman discovery point is walkable');
  const progress=createExplorationProgress({catalog:explorationCatalog,storage:null}),observer=createExplorationObserver(progress);
  const state={era,gx:egg.p[0],gz:egg.p[1],height:0,yaw:Math.atan2(egg.target[0]-egg.p[0],egg.p[1]-egg.target[1])};
  observer.sample({...state,yaw:state.yaw+Math.PI});assert(!progress.has('eggs',egg.id),'Facing away must not award Batman discovery');
  observer.sample(state);assert(progress.has('eggs',egg.id),era+' awards Batman discovery');
  assert.equal(observer.sample(state),false,'Repeat looks do not duplicate rewards');
  walk(animationStudio.entrance,animationStudio.entry,era,era+' preserved studio entrance');
 }
 if(era==='modern'){
  for(const stair of modernStairs.filter(s=>s.wide)){
   const dx=stair.b[0]-stair.a[0],dz=stair.b[1]-stair.a[1],length=Math.hypot(dx,dz);
   const a=[stair.a[0]-dx/length*4,stair.a[1]-dz/length*4];
   walk(a,stair.b,era,stair.id+' approach');
  }
 }
 for(const [i,[a,b]] of crossings.entries())walk(a,b,era,era+' crossing '+i);
 walk(towerEntranceStop.p,towerLobbyStop.p,era,era+' express-lift door');
 for(const p of intersectionFurnitureSolids){
  assert.equal(heightAt(...p.p,0,0,era==='brick',era==='modern'),null,era+' '+p.id+' must be a solid foot obstacle');
  const streetlight=p.kind==='streetlight',height=streetlight?1.5:p.kind==='mailbox'?.79:1.355;
  const origin=local(p,0,1.5),target=v3(p.p,height),hit=hitAt(v3(origin,height),target);
  const expected=streetlight?'streetlight aluminum':'intersection shared printed details';
  assert.equal(hit?.object.material?.name,expected,era+' '+p.id+' lacks a readable, outward-facing fixture');
  fixtureRays++;
  if(!streetlight)walk(local(p,0,2),local(p,0,.85),era,era+' '+p.id+' approach');
 }
 for(const p of intersectionPayphones)verifyStreetPhone(p,era);
 for(const box of intersectionMailboxes){
  const curb=curbDistance(box);
  const target=v3(local(box,0,.314),.79);
  const hit=hitAt(v3(local(box,0,curb+1),1.56),target);
  assert(hit&&hit.point.distanceTo(target)<.025&&hit.object.material.name==='intersection shared printed details',
   era+' '+box.id+' postal emblem is hidden from the street');
  walk(local(box,0,curb),local(box,0,.85),era,box.id+' curb to collection slot');
  streetMailboxRays++;
 }
 if(era!=='modern'){
  for(const p of phoneSolids.filter(p=>p.y===0))verifyStreetPhone(p,era,true);
  assert.equal(heightAt(...publicPhones.p,publicPhones.height,0,era==='brick'),publicPhones.height,'Robinson’s public phone saved view');
 }
}
// Check the printed faces in the completed mall scene, including the gated
// campaign sign and the curbside approach to each bus bench.
assert.equal(busStops.length,8);
assert.equal(billboardSites.length,7);
for(const era of ['brick','photo','modern']){
 select(era);
 const height=p=>heightAt(...p,0,0,era==='brick',era==='modern');
 // The crown is a solid silhouette on the inn's two-sided roadside sign.
 for(const z of [-157,-129]){
  const crown=hitAt(v3([454,z],6.68),v3([454,-143],6.68))?.object.material;
  assert.equal(crown?.name,'Motor Inn red cartoon crown',era+' 777 sign crown');
  assert(crown.color.r>crown.color.g*3&&crown.color.r>crown.color.b*3,era+' crown should read red');
 }
 for(const stop of busStops){
  if(era==='modern')continue;
  assert(!onBoulevard(...stop.p),stop.id+' must sit on the sidewalk');
  assert.equal(height(stop.p),null,stop.id+' seat should be solid');
  const approach=local(stop,0,1.5);
  assert(Number.isFinite(height(approach)),stop.id+' sidewalk approach');
  const mesh=hitAt(v3(approach,1.01),v3(local(stop,0,-.117),1.01))?.object;
  assert.equal(mesh?.material?.name,'bus bench advertisement',stop.id+' printed bench');
 }
 assert.equal(meshes().some(n=>n.material?.name==='RTD period-style bus stop sign'),era!=='modern');
 for(const board of billboardSites){
  const visible=['secession','gta-sherman-oaks'].includes(board.id)||
   era!=='modern'&&(!board.onlyRenovated||era==='photo');
  const face=meshes().find(n=>n.name===board.name+' artwork');
  assert.equal(Boolean(face),visible,era+' '+board.name);
  if(visible){
   const hit=hitAt(v3(local(board,0,6),9.15),v3(board.p,9.15));
   assert(hit?.object===face,board.id+' artwork obscured by '+(hit?.object?.material?.name||'missing geometry'));
   // The Power 106 and Universal displays stand back from the boulevard.
   // Follow the face normal to the first traffic lane for a driver's view.
   let streetView;
   for(let distance=14;distance<=100;distance+=2){
    const point=local(board,0,distance);
    if(onBoulevard(...point)){streetView=point;break}
   }
   // Power 106's perpendicular road ray crosses an existing workshop wall.
   // A nearby lane view looks through the gap between those storefronts.
   if(board.id==='power-106')streetView=[536,48];
   assert(streetView,board.id+' front should face a boulevard within view');
   assert(onBoulevard(...streetView)&&Number.isFinite(height(streetView)),board.id+' driver view is on accessible roadway');
   const fromStreet=hitAt(v3(streetView,1.6),v3(board.p,9.15));
   assert.equal(fromStreet?.object?.name,face.name,board.id+' artwork should be visible from driver height');
   assert.equal(height(local(board,4.35,-.7)),null,board.id+' support');
  }else if(board.onlyRenovated){
   assert(Number.isFinite(height(local(board,4.35,-.7))),board.id+' hidden support');
  }
 }
}
console.log('Roadside checks passed for eight RTD stops, seven artwork faces, and era-specific visibility and collision. GTA and Valley Vote remain visible in every developed era.');
const all=new Set();let exteriorLights=0;
developedWorld.traverse(n=>{for(const m of mats(n))all.add(m)});
developedWorld.getObjectByName('Shared neighborhood and parking').traverse(n=>{if(n.isLight)exteriorLights++});
const fixtureMaterials=[...all].filter(m=>m.name.startsWith('intersection '));
assert.equal(fixtureMaterials.length,3,'The fixtures use three shared material batches');
const atlas=fixtureMaterials.find(m=>m.name==='intersection shared printed details').map;
assert.equal(atlas.image.width,512);assert.equal(atlas.image.height,512);
assert.equal(new Set(fixtureMaterials.map(m=>m.map).filter(Boolean)).size,1,'One shared fixture atlas');
const blue=fixtureMaterials.find(m=>m.name==='intersection public-service blue').color;
assert(blue.b>blue.g&&blue.g>blue.r,'Collection boxes must be blue');
assert.equal(exteriorLights,0,'Street lamps and telephone hoods must add no GPU lights');
assert(written.some(t=>t==='BATMAN')&&written.some(t=>t.includes('THE ANIMATED SERIES')),'The actual studio atlas contains named Batman artwork');
assert.equal(streetMailboxRays,12,'Street-facing postal emblem on every collection box in each developed era');
assert.equal(streetPhoneRays,102,'Three street-facing details on ten common and two historic phones in their eras');
assert(written.includes('PHONE BOOK')&&written.includes('WXY'),'Phone-book and keypad legends');
assert(written.includes('U.S. MAIL')&&written.includes('POSTAL SERVICE'),'The mailbox atlas identifies postal collection boxes');
const resources=()=>{
 const nodes=new Set(),geometries=new Set(),materials=new Set(),maps=new Set();
 developedWorld.traverse(n=>{nodes.add(n);if(n.geometry)geometries.add(n.geometry);for(const m of mats(n)){materials.add(m);if(m.map)maps.add(m.map)}});
 return [nodes,geometries,materials,maps,new Set(canvases)];
};
const before=resources();
for(let i=0;i<4;i++)for(const era of ['brick','photo','modern'])select(era);
for(const [i,set] of resources().entries())assert.deepEqual(set,before[i],'Repeated era switches must reuse resources');
// The live wilderness transition hides this parent, so every new fixture must
// remain a descendant and disappear together with the developed neighborhood.
developedWorld.visible=false;assert.equal(meshes().length,0,'1880s hides all developed street fixtures');
console.log(`Studio and street details passed: ${artworkRays} actual artwork rays, ${fixtureRays} fixture-face rays, ${streetPhoneRays} street-to-phone sightlines, ${streetMailboxRays} street-to-mailbox sightlines, ${walkingSamples} route samples, 10 phones, 4 blue mailboxes, 6 lamps, both classic Batman discoveries, all developed eras, no added GPU lights, and stable shared resources.`);
