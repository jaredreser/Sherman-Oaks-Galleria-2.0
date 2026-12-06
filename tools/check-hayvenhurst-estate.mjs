import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import * as T from '../dist/vendor/three.module.min.js';
import {SCALE,heightAt,world} from '../dist/plan.mjs';
import {hayvenhurstRoad,hayvenhurstX as streetX,venturaCenterZ,onHayvenhurst,hayvenhurstAsphalt,onVentura} from '../dist/road-grid.mjs';
import {hayvenhurstEstate as estate,hayvenhurstSurfaceHeight,hayvenhurstSolidHeight,insideHayvenhurstGallery} from '../dist/hayvenhurst-estate-plan.mjs';
import {regionalBounds} from '../dist/regional-roads-plan.mjs';
import {valleyTributes} from '../dist/valley-tributes.mjs';
import {liberaceHouse} from '../dist/liberace-house-plan.mjs';
import {pioneerChicken} from '../dist/pioneer-chicken-plan.mjs';
import {sevenEleven} from '../dist/seven-eleven-plan.mjs';
import {backgroundBuildings} from '../dist/district-scenery.mjs';
import {flightSolidHeight} from '../dist/delorean-flight.mjs';
import {fleetHomes,createDriveState,advanceCar,carExitPoint,carBody} from '../dist/driving.mjs';
import {explorationCatalog,createExplorationObserver} from '../dist/exploration-catalog.mjs';
import {createExplorationProgress} from '../dist/exploration-progress.mjs';

// A new street and an enterable alcove must share their actual visible floors
// with pedestrian, vehicle, flight and discovery logic. All samples use the
// production modules; no independent collision model is substituted here.
const eras=['brick','photo','modern'],r=hayvenhurstRoad,[w,n,e,s]=estate.lot;
const center=([w,n,e,s])=>[(w+e)/2,(n+s)/2];
const separated=(a,b)=>a[2]<=b[0]||a[0]>=b[2]||a[3]<=b[1]||a[1]>=b[3];
assert(e<r.centerX-r.halfWidth,'The estate lies west of Hayvenhurst');
assert(r.centerX<=-1010&&w>=regionalBounds[0]&&s<=regionalBounds[3],'The avenue sits several blocks farther west with the entire parcel inside the playable map');
for(const [x,z] of hayvenhurstAsphalt.slice(0,2)){
 assert.equal(z,venturaCenterZ(x)+40,'Both visible road edges meet the skewed Ventura curb');
 assert(onHayvenhurst(x,z+.001)&&onVentura(x,z-.001),'The map and rendered junction share the traversable road edge');
}
assert(!onHayvenhurst(-680,1000),'The former Hayvenhurst road is no longer active');
assert.equal(hayvenhurstSurfaceHeight(-980,888),undefined,'The previous mansion no longer blocks pedestrians or vehicles');
for(const [id,offset] of [['gable',-37]]){
 const site=valleyTributes.find(t=>t.id===id);
 assert.equal(site.p[0],streetX(offset),id+' stays on its side of the relocated avenue');
 assert(onHayvenhurst(r.centerX,site.p[1]),id+' faces the public road');
}
const shaq=valleyTributes.find(t=>t.id==='shaq');
assert(Math.hypot(shaq.p[0]-r.centerX,shaq.p[1]-1060)*SCALE>500,
 'Shaq has moved well away from the Jackson-family estate');
assert(shaq.p[0]>539&&shaq.p[1]<-330&&shaq.p[1]>-430,
 'The relocated driveway is beside the quieter east Sepulveda sidewalk south of the 101');
assert.equal(shaq.discovery,'tribute-shaq','Moving the tribute preserves saved discovery credit');
assert(n>venturaCenterZ(r.centerX)+40,'The estate lies south of Ventura');
for(const other of [liberaceHouse.lot,pioneerChicken.bounds,sevenEleven.bounds,...backgroundBuildings.map(b=>b.bounds)])
 assert(separated(estate.lot,other),'The new parcel does not overlap an existing landmark or background building');

function walk(points,era,startHeight=0){
 let height=startHeight;
 for(let j=1;j<points.length;j++){
  const a=points[j-1],b=points[j],steps=Math.max(1,Math.ceil(Math.hypot(b[0]-a[0],b[1]-a[1])*SCALE/.12));
  for(let i=0;i<=steps;i++){
   const t=i/steps,x=a[0]+(b[0]-a[0])*t,z=a[1]+(b[1]-a[1])*t;
   const next=heightAt(x,z,height,0,era==='brick',era==='modern');
   assert(Number.isFinite(next),`${era}: path blocked at [${x.toFixed(2)}, ${z.toFixed(2)}]`);
   assert(Math.abs(next-height)<.34,'Road, gate, courtyard and gallery have continuous floor support');
   height=next;
  }
 }
 return height;
}
const arrival=[[r.centerX,venturaCenterZ(r.centerX)],[r.centerX,estate.gate.p[1]],
 [estate.gate.p[0],estate.gate.p[1]],[streetX(-120),895],[streetX(-120),986],[streetX(-221),986],[streetX(-221),951],estate.discovery.p];
const browse=[estate.discovery.p,[streetX(-243),939],[streetX(-243),963],estate.discovery.p];
const rear=estate.rearPassage,batmobile=fleetHomes.find(h=>h.id==='batmobile-1989');
const longBody=fleetHomes.find(h=>h.id==='optimus-prime').body;
let rearTrips=0,rearSamples=0;
assert((rear.east-rear.west)*SCALE>=13,'The rear lawn openings admit full-size vehicles with room to steer');
function driveStraight(start,end,era,body,home=fleetHomes[0]){
 const dx=end[0]-start[0],dz=end[1]-start[1],total=Math.hypot(dx,dz)*SCALE;
 const car=createDriveState({...home,p:start,y:heightAt(...start,0,0,era==='brick',era==='modern')??0,
  yaw:Math.atan2(dx,-dz),...(body?{body}:{})});
 for(let frame=0;frame<2400&&Math.hypot(car.x-start[0],car.z-start[1])*SCALE<total;frame++)
  advanceCar(car,{forward:car.speed<4.0,brake:car.speed>4.6},1/30,era==='brick',()=>false,false,era==='modern');
 for(let frame=0;frame<60;frame++)advanceCar(car,{brake:true},1/30,era==='brick',()=>false,false,era==='modern');
 return car;
}
for(const era of eras){
 assert.equal(walk(arrival,era,-.11),0,era+' reaches the memorabilia from Ventura');
 assert.equal(walk(browse,era),0,era+' has a continuous browsing aisle');
 assert.equal(walk([...arrival].reverse(),era),-.11,era+' can return from the gallery to Ventura');
 for(const p of [center(estate.main),center(estate.northWing),estate.fountain.p])
  assert.equal(heightAt(...p,0,0,era==='brick',era==='modern'),null,'The visible building and fountain remain solid');
 assert.equal(heightAt(streetX(-255),889,0,0,era==='brick',era==='modern'),0,'The U-shaped inner court is not a solid bounding box');
 const southbound=driveStraight([r.centerX,venturaCenterZ(r.centerX)],[r.centerX,estate.gate.p[1]],era);
 assert(southbound.z>=estate.gate.p[1],era+' can drive from Ventura to the estate entrance');
 const entryCar=driveStraight([r.centerX,895],[streetX(-127),895],era);
 assert(entryCar.x<=streetX(-127),'An ordinary car can cross the open driveway gate');
 assert(carExitPoint(entryCar,era==='brick',()=>false,false,era==='modern'),'The courtyard allows a safe exit from the car');
 const exitCar=driveStraight([streetX(-127),895],[r.centerX,895],era);
 assert(exitCar.x>=r.centerX,'An ordinary car can leave the courtyard for the street');
 const galleryCar=driveStraight([streetX(-221),951],[streetX(-242),951],era);
 assert(galleryCar.x<=streetX(-242),'A normal-height car can fit beneath the gallery ceiling');
 const tallBody={...carBody(galleryCar),height:estate.gallery.ceiling+.7};
 const tall=driveStraight([streetX(-221),951],[streetX(-242),951],era,tallBody);
 assert(tall.x>estate.gallery.openX,'An oversized vehicle stops before the low gallery ceiling');
 // The green rear strip has continuous north/south access, including both
 // approach lawns. Test the real Batmobile and a long truck body without
 // Optimus's destruction power so a wall cannot be silently smashed away.
 for(const reverse of [false,true]){
  const route=reverse?[...rear.route].reverse():rear.route;
  assert.equal(walk(route,era,-.11),-.11,era+' rear lawn reconnects to Hayvenhurst in both directions');
  const a=route[1],b=route[2],sign=Math.sign(b[1]-a[1]);
  for(const [home,body] of [[fleetHomes[0],undefined],[batmobile,undefined],[fleetHomes[0],longBody]]){
   const car=driveStraight(a,b,era,body,home);
   assert(sign*(car.z-b[1])>=0,`${era}: ${home.name} cannot cross the rear lawn ${reverse?'northbound':'southbound'}`);
   assert(carExitPoint(car,era==='brick',()=>false,false,era==='modern'),'The rear exit offers a safe place to get out');rearTrips++;
  }
  for(const [a,b] of [[route[0],route[1]],[route[2],route[3]]]){
   const car=driveStraight(a,b,era,longBody),sign=Math.sign(b[0]-a[0]);
   assert(sign*(car.x-b[0])>=0,era+' a long vehicle can reach and leave the rear passage from the street');rearTrips++;
  }
 }
 for(let z=rear.route[0][1];z<=rear.route[2][1];z+=3)for(const offset of [-12,-6,0,6,12]){
  assert.equal(heightAt(rear.centerX+offset,z,0,0,era==='brick',era==='modern'),0,'The visible rear lawn has no narrow invisible barrier');rearSamples++;
 }
 for(const z of [rear.north,rear.south]){
  assert.equal(hayvenhurstSolidHeight(rear.centerX,z),undefined,'The rear openings have no residual flight wall');
  assert.equal(heightAt(rear.east+12,z,0,0,era==='brick',era==='modern'),null,'The remaining visible boundary wall stays solid');
 }
 for(const p of [center(estate.main),center(estate.northWing),center(estate.southWing)])
  assert(flightSolidHeight(...p,era==='modern')>=estate.wallTop,'Flight recognizes the mansion roofs');
 assert.equal(flightSolidHeight(streetX(-120),986,era==='modern'),0,'Open courtyard does not inherit a building roof');
}
assert.equal(hayvenhurstSurfaceHeight(...estate.discovery.p,0,{vehicleHeight:4}),null,'Gallery ceiling has a physical clearance limit');

// A real steering maneuver fits in the turning circle, and can rejoin the
// northbound street without an invisible end wall.
const turn=createDriveState({...fleetHomes[0],p:[r.centerX-10,r.endZ-16],y:-.11,yaw:Math.PI});
for(let i=0;i<200&&turn.z<r.endZ;i++)advanceCar(turn,{forward:turn.speed<2,brake:turn.speed>2.5},1/30,true);
for(let i=0;i<420&&turn.yaw>.10;i++)advanceCar(turn,{forward:turn.speed<2,brake:turn.speed>2.5,left:true},1/30,true);
assert(turn.yaw<.15,'Turning circle admits a full low-speed U-turn');
assert(onHayvenhurst(turn.x,turn.z),'The turn stays on the paved circle');
for(let i=0;i<500&&turn.z>r.endZ-55;i++)advanceCar(turn,{forward:turn.speed<3,brake:turn.speed>3.5},1/30,true);
assert(turn.z<r.endZ-55,'The car can leave the turning circle northbound');

const discovery=estate.discovery;
assert(explorationCatalog.eggs.some(egg=>egg.id===discovery.id),'The display contributes one discovery');
for(const era of eras){
 const progress=createExplorationProgress({catalog:explorationCatalog,storage:null}),observer=createExplorationObserver(progress);
 const state={era,gx:discovery.p[0],gz:discovery.p[1],height:0,
  yaw:Math.atan2(discovery.target[0]-discovery.p[0],discovery.p[1]-discovery.target[1])};
 for(const other of [{...state,era:'wilderness'},{...state,height:8},{...state,yaw:state.yaw+Math.PI},
  {...state,gx:r.centerX},{...state,gx:streetX(-261)}])observer.sample(other);
 assert(!progress.has('eggs',discovery.id),'Wilderness, remote, wrong-level, rear-facing and through-wall views do not discover the display');
 observer.sample(state);assert(progress.has('eggs',discovery.id),era+' discovers the memorabilia from the accessible gallery');
 assert.equal(observer.sample(state),false,'Repeat visits do not award duplicate credit');
}

// The optional real Canvas2D adapter produces the actual procedural artwork
// for CPU texture review. Routine checks need no native canvas dependency.
const output=process.argv[2],canvasModule=process.env.GALLERIA_RENDER_CANVAS_MODULE;
const realCanvas=canvasModule?(await import(canvasModule)).createCanvas:null;
const canvases=[];
class Element{
 constructor(tag){this.tagName=tag.toUpperCase();this.children=[];this.dataset={};this.attributes={};this.textContent='';this.hidden=false;this.className='';}
 append(...children){this.children.push(...children)}
 replaceChildren(...children){this.children=[...children]}
 setAttribute(name,value){this.attributes[name]=value}
}
function makeCanvas(){
 const canvas=realCanvas?realCanvas(1,1):new Element('canvas'),texts=[];
 let context;
 if(realCanvas){
  const raw=canvas.getContext('2d');
  context=new Proxy(raw,{get:(o,k)=>k==='texts'?texts:k==='fillText'?((...args)=>{texts.push({text:args[0],x:args[1],y:args[2]});return raw.fillText(...args)}):typeof o[k]==='function'?o[k].bind(o):o[k],set:(o,k,v)=>(o[k]=v,true)});
 }else{
  canvas.width=canvas.height=0;
  const no=()=>{},gradient=()=>({addColorStop:no}),state={canvas,texts,createLinearGradient:gradient,createRadialGradient:gradient,
   createImageData:(width,height)=>({width,height,data:new Uint8ClampedArray(width*height*4)}),
   measureText:text=>({width:String(text).length*(parseFloat(String(state.font).match(/([\d.]+)px/)?.[1])||16)*.55,actualBoundingBoxAscent:73,actualBoundingBoxDescent:0}),
   fillText:(text,x,y)=>texts.push({text,x,y}),fillRect:no,clearRect:no};
  context=new Proxy(state,{get:(o,k)=>k in o?o[k]:no,set:(o,k,v)=>(o[k]=v,true)});
 }
 canvas.getContext=()=>context;canvases.push(canvas);return canvas;
}
globalThis.document={createElement:tag=>tag==='canvas'?makeCanvas():new Element(tag),createElementNS:()=>({addEventListener(){},removeEventListener(){}})};
const {buildMall}=await import('../dist/architecture.mjs');
const scene=new T.Group(),model=buildMall(scene);scene.updateMatrixWorld(true);
const shared=scene.getObjectByName('Shared neighborhood and parking');
assert(shared,'The estate uses the existing era-managed neighborhood parent');
const parts=node=>node.material?(Array.isArray(node.material)?node.material:[node.material]):[];
const estateMeshes=[];shared.traverse(node=>{for(const material of parts(node))if(/^Hayvenhurst /i.test(material.name))estateMeshes.push({node,material})});
assert(estateMeshes.length>=5,'Actual mansion and memorabilia geometry is present');
for(const {node} of estateMeshes)for(const value of node.geometry.attributes.position.array)assert(Number.isFinite(value),'Geometry has finite coordinates');
for(const era of eras){model.setFinish(era!=='brick');model.setModern(era==='modern');assert(shared.visible,'The three built eras display the estate');assert(estateMeshes.every(({node})=>node.parent===shared),'All estate parts share the wilderness-hidden neighborhood parent')}
model.setModern(false);model.setSnow(false);scene.updateMatrixWorld(true);
const visible=[];shared.traverseVisible(node=>{if(node.isMesh)visible.push(node)});
function firstHit(p,y,direction){
 const [x,z]=world(p),ray=new T.Raycaster(new T.Vector3(x,y,z),new T.Vector3(...direction).normalize());
 return ray.intersectObjects(visible,false)[0];
}
for(const p of [[r.centerX+7,710],[r.centerX+7,r.endZ],[r.centerX,r.northAt(r.centerX)+2]]){
 const hit=firstHit(p,12,[0,-1,0]);
 assert(hit&&Math.abs(hit.point.y+.111)<.02,'The road asphalt is visible and not covered by a higher sidewalk plane');
}
for(const p of [center(estate.main),[streetX(-255),837],[streetX(-255),973]]){
 const hit=firstHit(p,25,[0,-1,0]);
 assert(hit&&hit.point.y>estate.wallTop,'FrontSide roofs are visible from the sky');
 assert(Math.abs(hayvenhurstSolidHeight(...p)-hit.point.y)<.3,'Visible roof and flight clearance agree');
}
// Rays through the rear gates verify the actual wall meshes were opened along
// with their walking/driving queries, while the adjacent brick remains visible.
for(const [z,direction] of [[rear.north,[0,0,1]],[rear.south,[0,0,-1]]]){
 const start=z-direction[2]*5;
 const opening=firstHit([rear.centerX,start],1.0,direction);
 assert(!opening||opening.distance>10,'No rendered wall closes a rear lawn opening');
 const intact=firstHit([rear.east+12,start],1.0,direction);
 assert(intact&&intact.distance<2,'The adjacent visible boundary wall is preserved');
}
const floor=firstHit(estate.discovery.p,1.7,[0,-1,0]),ceiling=firstHit(estate.discovery.p,1.7,[0,1,0]);
assert(floor&&Math.abs(floor.point.y)<.08,'Gallery has a real floor beneath the visitor');
assert(ceiling&&ceiling.point.y>3.1,'Gallery has visible head clearance');
function readableFrom(p,target){
 const [sx,sz]=world(p),[tx,tz]=world([target[0],target[2]]);
 const hit=firstHit(p,1.7,[tx-sx,target[1]-1.7,tz-sz]);
 assert(hit&&hit.object.material.name==='Hayvenhurst memorabilia captions','The actual visitor ray reaches a front-facing caption without a wall or prop hiding it');
}
for(const z of [estate.gallery.display.centerZ+2.6/SCALE,estate.gallery.display.centerZ,estate.gallery.display.centerZ-2.6/SCALE])
 readableFrom([streetX(-243),z],[estate.gallery.display.backX+.23/SCALE,.65,z]);
for(const x of [streetX(-254.6),streetX(-246.6),streetX(-238.6)])readableFrom([x,941],[x,.98,estate.gallery.bounds[1]+.61]);
readableFrom([streetX(-246),961],[streetX(-246),1.66,estate.gallery.bounds[3]-.35]);
const labels=canvases.flatMap(canvas=>canvas.getContext('2d').texts||[]).map(t=>String(t.text));
for(const name of ['MICHAEL JACKSON','THRILLER','MUSIC & MOVEMENT','STAGE ICONS','OFF THE WALL','BAD'])
 assert(labels.some(label=>label.includes(name)),name+' is spelled out on a real display texture');
assert(!estateMeshes.some(({material})=>/white glove/i.test(material.name)),'The relocated glove must not remain as a second sculpture at Hayvenhurst');
const estateCaptions=estateMeshes.find(({material})=>material.name==='Hayvenhurst memorabilia captions')?.material.map.image.getContext('2d').texts||[];
assert(!estateCaptions.some(({text})=>String(text).includes('THE WHITE GLOVE')),'The vacated glove case now describes its replacement music panel');

function resources(){
 const sets={geometries:new Set(),materials:new Set(),textures:new Set()};
 scene.traverse(node=>{if(node.geometry)sets.geometries.add(node.geometry);for(const material of parts(node)){sets.materials.add(material);for(const value of Object.values(material))if(value?.isTexture)sets.textures.add(value)}});
 return sets;
}
model.setFinish(true);model.setModern(false);model.setSnow(false);const before=resources(),canvasCount=canvases.length;
for(let i=0;i<3;i++)for(const era of eras){model.setFinish(era!=='brick');model.setModern(era==='modern');model.setSnow(i%2===0)}
model.setFinish(true);model.setModern(false);model.setSnow(false);
for(const [key,value] of Object.entries(resources()))assert.deepEqual(value,before[key],key+' identities stay stable across weather and era changes');
assert.equal(canvases.length,canvasCount,'Repeated visits allocate no new canvases');

if(output){
 const triangles=[],maps=[],mapIds=new Map(),v=new T.Vector3(),uv=new T.Vector2();
 const bounds=[w-5,r.northAt(r.centerX)-10,r.centerX+Math.max(r.halfWidth+r.sidewalk,r.turnRadius+r.sidewalk)+5,r.endZ+r.turnRadius+r.sidewalk+5];
 const included=([x,y,z])=>x>=(bounds[0]-150)*SCALE&&x<=(bounds[2]-150)*SCALE&&z>=(bounds[1]-195)*SCALE&&z<=(bounds[3]-195)*SCALE&&y>-1&&y<25;
 const dir=path.dirname(output);fs.mkdirSync(dir,{recursive:true});
 function mapInfo(map){
  if(!map||!map.image?.toBuffer)return null;
  if(!mapIds.has(map)){const index=maps.length,filename='map-'+index+'.png';fs.writeFileSync(path.join(dir,filename),map.image.toBuffer('image/png'));mapIds.set(map,index);maps.push({file:filename,name:map.name})}
  map.updateMatrix();return mapIds.get(map);
 }
 shared.traverseVisible(node=>{
  if(!node.isMesh||node.isInstancedMesh)return;
  const material=parts(node)[0];if(!material||material.opacity===0)return;
  const p=node.geometry.attributes.position,index=node.geometry.index,uvs=node.geometry.attributes.uv,count=index?index.count:p.count;
  const color=material.color.clone().convertLinearToSRGB().toArray();
  let mapIndex;
  for(let i=0;i<count;i+=3){
   const points=[],coords=[];
   for(let j=0;j<3;j++){const k=index?index.getX(i+j):i+j;points.push(v.fromBufferAttribute(p,k).applyMatrix4(node.matrixWorld).toArray());if(uvs)coords.push(uv.fromBufferAttribute(uvs,k).toArray())}
   if(!points.every(included))continue;
   if(mapIndex===undefined)mapIndex=mapInfo(material.map);
   triangles.push({p:points,c:color,name:material.name,side:material.side,opacity:material.opacity,alphaTest:material.alphaTest,map:mapIndex,
    ...(mapIndex!==null?{uv:coords,matrix:material.map.matrix.elements,flipY:material.map.flipY,wrapS:material.map.wrapS,wrapT:material.map.wrapT}:{})});
  }
 });
 fs.writeFileSync(output,JSON.stringify({lot:estate.lot,bounds,scale:SCALE,gallery:estate.gallery,gate:estate.gate,discovery,triangles,maps}));
 console.log('Exported '+triangles.length+' actual scene triangles and '+maps.length+' texture maps for CPU review.');
}
console.log(`Hayvenhurst passed: ${rearTrips} bidirectional rear-lawn driving trips and ${rearSamples} lawn samples, visible rear openings with intact neighboring walls, connected road/turnaround, gallery/ceiling clearance, real roof/road surfaces, discovery gating, stable era/weather resources.`);
