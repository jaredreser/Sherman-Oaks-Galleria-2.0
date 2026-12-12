// Bounded production-geometry checks for the retained release 121 storefront
// moves and the release 122 open 1990s food court.
// Canvas records drawing commands only. Sign locations, shelves, visibility
// groups, ray intersections and walking collision come from production code.
import assert from 'node:assert/strict';
import {readFileSync,writeFileSync,mkdirSync} from 'node:fs';
import {createHash} from 'node:crypto';
import {dirname} from 'node:path';
import * as T from '../dist/vendor/three.module.min.js';
import * as plan from '../dist/plan.mjs';
import {stockFor,hasStockEraChange} from '../dist/store-stock.mjs';
import {foodSignSuites80} from '../dist/food-signs-1980s.mjs';
import {foodCourtTenants90} from '../dist/food-court-tenants-1990s.mjs';

const {blocks,blocksForEra,retailRooms,retailRoomActive,places,heightAt,inside,world,SCALE,RISE}=plan;
const eras=['brick','photo'];
const neighborsOnly=process.argv.includes('--chipyard-neighbors');
const sourceFiles=['architecture.mjs','plan.mjs','storefront-sign-placement.mjs','retail-tenants.mjs','shop-signs.mjs','food-signs-1980s.mjs','renovated-food-court-plan.mjs','food-court-tenants-1990s.mjs','time-out-room.mjs'];
const digest=value=>createHash('sha256').update(value).digest('hex');
const sourceHashes=Object.fromEntries(sourceFiles.map(file=>[file,digest(readFileSync(new URL('../dist/'+file,import.meta.url)))]));
const near=(a,b,label,epsilon=1e-7)=>assert(Math.abs(a-b)<=epsilon,`${label}: ${a} differs from ${b}`);
const pointNear=(a,b,label)=>a.forEach((v,i)=>near(v,b[i],label));
const distance=(a,b)=>Math.hypot(a[0]-b[0],a[1]-b[1])*SCALE;
const at=(p,y)=>{const [x,z]=world(p);return new T.Vector3(x,y,z)};
const supported=(p,level,era)=>heightAt(...p,level*RISE,0,era==='brick')===level*RISE;

// Frozen former room footprints detect both stale collision and leftover
// physical merchandise. These are release 120 geometry fixtures, not formulas
// copied from the new room selector.
const formerRooms=[
 {id:133,level:0,poly:[[233.4396363910142,162.47080701387375],[243.73229883039815,171.5758545564057],[230.39532778218236,186.652430523954],[220.10266534279842,177.54738298142206]],
  rackPoints:[[238.05163383473598,167.62736027101906],[236.4597838204109,178.57980876420964],[225.7833303384606,181.49587726680866]]},
 {id:380,level:2,poly:[[103.89898213409772,80.00446709737118],[95.18407254412901,88.2067349467535],[84.9699276750869,77.35420602339624],[93.6848372650556,69.15193817401392]],
  rackPoints:[[98.98881387217386,83.5183429634391],[90.66425816823119,82.22775701813536],[89.88009593701076,73.84033015732831]]}
];
let walkingSamples=0,rackSamples=0,oldRackSamples=0,roomFootprintSamples=0;
function clearSegment(a,b,level,era,label){
 const steps=Math.max(1,Math.ceil(distance(a,b)/.10));
 for(let i=0;i<=steps;i++){
  const p=a.map((value,k)=>value+(b[k]-value)*i/steps);
  assert(supported(p,level,era),`${era} ${label} is blocked at ${p}`);walkingSamples++;
 }
}
const roomResults=[];
for(const [id,level,width,rear] of [[133,0,6.24,5.2],[380,1,4.62,4.65]]){
 const matches=retailRooms.filter(r=>r.id===id);assert.equal(matches.length,1,'One complete room for suite '+id);
 const room=matches[0],owner=blocks[level].find(b=>b.ids.includes(id));
 assert(owner,'The moved room belongs to its intended public floor');assert.equal(room.level,level);
 assert(!hasStockEraChange(id),'Both eras retain this shared merchandise collection');
 near(distance(room.poly[0],room.poly[3]),width,id+' room width');
 near(distance(room.poly[0],room.poly[1]),rear-.94,id+' room depth');
 assert(room.front.open,'A relocated room must retain an actual entrance');
 const doorway=(room.front.windows[1][0]-room.front.windows[0][1])*room.front.w;
 near(doorway,2.1,id+' public doorway width');
 assert(room.front.w-width>.30,id+' full-width room retains side clearance behind its frontage');
 for(let x=-width/2;x<=width/2+.0001;x+=.15)for(let depth=.94;depth<=rear+.0001;depth+=.15){
  const p=room.pos(x,-depth);assert(inside(...p,owner.poly),id+' room footprint escapes its tenant block');roomFootprintSamples++;
 }
 for(const p of room.poly)assert(inside(...p,owner.poly),id+' room corner escapes its tenant block');
 const exterior=places.find(p=>p.id===room.slug),interior=places.find(p=>p.id==='inside-'+room.slug);
 assert(exterior&&interior,'Both exterior and interior bookmarks follow the moved room');
 assert.equal(exterior.level,level);assert.equal(interior.level,level);
 pointNear(interior.p,room.view.p,id+' inside bookmark');
 assert(distance(exterior.p,room.front.point(.5))>=3,id+' exterior arrival can frame its complete sign');
 assert(distance(exterior.target,room.front.point(.5))<1,id+' exterior arrival looks into the new frontage');
 const center=room.poly[0].map((_,axis)=>room.poly.reduce((sum,p)=>sum+p[axis]/room.poly.length,0));
 for(const era of eras){
  assert(retailRoomActive(room,era)&&stockFor(id,era),id+' room and stock exist in '+era);
  assert(supported(exterior.p,level,era)&&supported(interior.p,level,era),id+' bookmarks have floor support in '+era);
  clearSegment(exterior.p,room.front.point(.5,.55),level,era,id+' exterior approach');
  clearSegment(room.front.point(.5,.55),interior.p,level,era,id+' entrance');
  clearSegment(interior.p,center,level,era,id+' interior center');
  for(const lane of [-.35,0,.35]){
   const u=.5+lane/room.front.w;
   clearSegment(room.front.point(u,.9),room.front.point(u,-1.2),level,era,id+' doorway lane');
  }
  for(const rack of room.racks)for(const u of [.25,.5,.75]){
   const blocked=rack.point(u,.25),approach=rack.point(u,.93);
   assert.equal(heightAt(...blocked,level*RISE,0,era==='brick'),null,id+' rendered shelf must block walking in '+era);
   assert(inside(...approach,room.poly),id+' shelf browsing lane fits inside the room');
   clearSegment(center,approach,level,era,id+' shelf browsing approach');rackSamples++;
  }
  const old=formerRooms.find(r=>r.id===id);
  for(const p of old.rackPoints){
   assert(supported(p,old.level,era),id+' left a rack collision at its former location in '+era);oldRackSamples++;
  }
 }
 roomResults.push({id,level,width,footprintDepth:rear-.94,doorway,sideClearance:(room.front.w-width)/2});
}

// The added label occupies the upper fascia, not the narrow phone alcove or
// either neighboring shop entrance. Keep those actual floor routes usable.
const neighborWalkStart=walkingSamples;
for(const era of eras){
 const routes=[[[114,172],[102,171],[90,184],[74,190.5]],[[90,184],[83,191],[83,196]]];
 for(const id of [391,392]){
  const room=retailRooms.find(r=>r.id===id),outside=places.find(p=>p.id===room.slug);
  routes.push([[90,184],[82,190],outside.p,room.front.point(.5,.55),room.view.p,room.pos(0,-2.65)]);
 }
 for(const route of routes)for(let i=1;i<route.length;i++)clearSegment(route[i-1],route[i],2,era,'Chipyard neighboring alcove');
}
const neighborWalkingSamples=walkingSamples-neighborWalkStart;

// Print adapters do not replace geometry or controller behavior. Existing
// remote billboard images are irrelevant to this indoor, synchronous check.
let canvasCount=0;
const noop=()=>{};
globalThis.document={
 createElement(tag){
  assert.equal(tag,'canvas');canvasCount++;
  const canvas={width:0,height:0},state={canvas,
   createLinearGradient:()=>({addColorStop:noop}),createRadialGradient:()=>({addColorStop:noop}),
   createImageData:(width,height)=>({width,height,data:new Uint8ClampedArray(width*height*4)}),
   measureText:text=>({width:String(text).length*(parseFloat(String(state.font).match(/([\d.]+)px/)?.[1])||16)*.55,actualBoundingBoxAscent:73,actualBoundingBoxDescent:0})};
  const context=new Proxy(state,{get:(o,k)=>k in o?o[k]:noop,set:(o,k,v)=>{o[k]=v;return true}});
  canvas.getContext=type=>{assert.equal(type,'2d');return context};return canvas;
 },
 createElementNS:(_namespace,tag)=>{assert.equal(tag,'img');return {addEventListener(){},removeEventListener(){}}}
};

// Observe the established mountedLettering allocation hook in memory. The
// production source remains untouched; every sign is still built normally.
const signs=[];
globalThis.__storefrontVisibilityCapture=sign=>signs.push(sign);
const architecture=readFileSync(new URL('../dist/architecture.mjs',import.meta.url),'utf8');
const allocation='const {mat,u,v,du,dv}=storefrontSigns.allocate(id,name,width/height,faceType,era);';
assert.equal(architecture.split(allocation).length,2,'The production lettering allocation hook is unique');
const moduleBase=new URL('../dist/',import.meta.url).href;
const observed=architecture.replace(/from\s*(['"])\.\//g,(_,quote)=>'from '+quote+moduleBase)
 .replace(allocation,allocation+"globalThis.__storefrontVisibilityCapture({start,end,y,height,id,name,faceType:faceType||'wordmark',era,width,mat,u,v,du,dv,visibility:batches===shared?'both':batches===original?'brick':batches===renovated?'photo':'unknown'});");
const {buildMall}=await import('data:text/javascript;base64,'+Buffer.from(observed).toString('base64'));
const scene=new T.Group(),model=buildMall(scene);scene.updateMatrixWorld(true);
delete globalThis.__storefrontVisibilityCapture;
const mall=scene.getObjectByName('Original enclosed Galleria');assert(mall);
const visibleSigns=era=>signs.filter(s=>s.visibility==='both'||s.visibility===era);
const primary=(id,era)=>{
 const matches=visibleSigns(era).filter(s=>s.id===id&&s.faceType==='wordmark');
 assert.equal(matches.length,1,`${era} suite ${id} has exactly one visible primary wordmark`);return matches[0];
};
const alcoveReturn=era=>{
 const matches=visibleSigns(era).filter(s=>s.id===354&&s.faceType==='return-wordmark');
 assert.equal(matches.length,1,`${era} Hallmark has one secondary alcove label`);
 return matches[0];
};
const foodCounts={};
for(const era of eras){
 const ids=era==='brick'?[...foodSignSuites80]:Object.keys(foodCourtTenants90).map(Number);
 // California Crisp's former later bay is already part of the expanded Sam Goody.
 assert.equal(ids.length,era==='brick'?17:12,era+' food brand catalogue count');
 assert.equal(new Set(ids).size,ids.length,'Food identities are unique');
 for(const id of ids)primary(id,era);foodCounts[era]=ids.length;
 for(const id of [354,364,141,133,380,230,129])primary(id,era);
 for(const id of era==='brick'?[355,357,359]:[357,359])assert.equal(visibleSigns(era).filter(s=>s.id===id&&s.faceType==='counter-menu').length,1,
  `${era} suite ${id} keeps one corresponding suspended menu`);
}
assert.equal(visibleSigns('photo').filter(s=>s.id===390).length,0,'The new Belgian Waffle cannot leak into the renovated era');
for(const id of [353,355,367])assert.equal(visibleSigns('photo').filter(s=>s.id===id).length,0,
 'Removed 1990s restaurants cannot retain a primary sign or suspended menu: '+id);
assert.equal(primary(141,'brick').name,'Helen Grace Chocolates');
assert.equal(primary(141,'photo').name,'Swiss Jewelers');
for(const id of [354,364,133,380,230,129])assert.strictEqual(primary(id,'brick'),primary(id,'photo'),id+' uses one shared physical sign');
const hallmarkReturn=alcoveReturn('brick');
assert.strictEqual(hallmarkReturn,alcoveReturn('photo'),'The alcove Hallmark label is shared by both classic eras');
assert.equal(hallmarkReturn.name,plan.suiteName(354,'brick'),'The blank return belongs to the retained Hallmark tenant');
assert(hallmarkReturn.start[0]<91&&hallmarkReturn.end[0]<91,'The label faces the public west alcove');
assert(hallmarkReturn.start[1]<199&&hallmarkReturn.end[1]>192,'The label stays on the exposed return and clears Things Remembered');
assert(hallmarkReturn.width>1.7&&hallmarkReturn.width<2,'The return label fits its short public frontage');
const dans=primary(359,'brick'),dansMenu=visibleSigns('brick').find(s=>s.id===359&&s.faceType==='counter-menu');
near(dansMenu.width,2.6509078633554957,'Mexican Dan’s relocated menu keeps its original width');
const midpoint=s=>s.start.map((v,i)=>(v+s.end[i])/2);
near(distance(midpoint(dans),midpoint(dansMenu)),1.902,'Mexican Dan’s menu follows the new sign frontage');

// The central positions are independent public fixtures. They are outside
// tenant footprints and must remain supported. The southern atrium bookmark
// sits behind the escalator, so the ground-floor pair is checked beside the
// actual stair approach, where the user requested the labels to be readable.
const visibilityCases=[
 {id:354,level:2,p:[123,216.2],label:'theatre-side central balcony',eras},
 {id:354,level:2,p:[83,191],label:'Chipyard west alcove approach',returnSign:true,eras},
 {id:354,level:2,p:[83,196],label:'Things Remembered side of the alcove',returnSign:true,eras},
 {id:352,level:2,p:[122,205],label:'Chipyard main frontage',eras},
 {id:391,level:2,p:[75,192],label:'Sunglass Hut alcove frontage',eras},
 {id:392,level:2,p:[86,192],label:'Things Remembered alcove frontage',eras},
 {id:364,level:2,p:[142,191],label:'central court overlook',eras},
 {id:141,level:0,p:[162,201],label:'central stair approach',eras},
 {id:133,level:0,p:[162,201],label:'central stair approach',eras},
 {id:380,level:1,p:[150,241],label:'second-floor central balcony',eras},
 {id:230,level:2,p:[111,63],label:'northern corner approach',eras},
 {id:129,level:0,p:[218,162],label:'northeastern corridor approach',eras},
 {id:363,level:2,p:[172,144],label:'central food-court sign view',eras:['brick']},
 {id:359,level:2,p:[183,166],label:'central food-court seating',eras:['brick']},
 {id:341,level:2,p:[214,205],label:'southern food-court passage',eras:['brick']},
 {id:390,level:2,p:[196,133],label:'northern food-court passage',eras:['brick']},
 {id:357,level:2,p:[198,155],label:'open food court beside Time-Out',eras:['photo']},
 {id:357,level:2,p:[205,183],label:'renovated food-court arrival',eras:['photo']},
 {id:371,level:2,p:[198,155],label:'open food court beside Time-Out',eras:['photo']},
 {id:369,level:2,p:[198,155],label:'open food court beside Time-Out',eras:['photo']},
 {id:359,level:2,p:[205,183],label:'renovated food-court arrival',eras:['photo']}
];
const opaque=material=>material&&material.visible!==false&&material.depthWrite!==false&&material.opacity>=.8&&!material.alphaTest;
const materials=node=>Array.isArray(node.material)?node.material:[node.material];
const worldBounds=new WeakMap();
function bounds(node){
 if(!worldBounds.has(node)){
  if(node.isInstancedMesh){if(!node.boundingBox)node.computeBoundingBox();worldBounds.set(node,node.boundingBox.clone().applyMatrix4(node.matrixWorld));}
  else{if(!node.geometry.boundingBox)node.geometry.computeBoundingBox();worldBounds.set(node,node.geometry.boundingBox.clone().applyMatrix4(node.matrixWorld));}
 }
 return worldBounds.get(node);
}
const ray=new T.Raycaster(),rayResults=[];
let physicalStockTriangles=0;
for(const era of eras){
 model.setFinish(era==='photo');scene.updateMatrixWorld(true);
 const meshes=[];mall.traverseVisible(node=>{if(node.isMesh&&materials(node).some(opaque))meshes.push(node)});
 for(const item of visibilityCases.filter(item=>item.eras.includes(era)&&(!neighborsOnly||[352,354,391,392].includes(item.id)))){
  assert(supported(item.p,item.level,era),item.label+' is a real supported public arrival in '+era);
  assert(!blocksForEra(era)[item.level].some(b=>inside(...item.p,b.poly)),item.label+' must be in public circulation');
  const sign=item.returnSign?alcoveReturn(era):primary(item.id,era),a=at(sign.start,sign.y),b=at(sign.end,sign.y),center=a.clone().add(b).multiplyScalar(.5);
  near(sign.y,item.level*RISE+3.84,item.id+' sign stays on its intended floor');
  const eye=at(item.p,item.level*RISE+1.64),tangent=b.clone().sub(a).normalize(),normal=new T.Vector3(-tangent.z,0,tangent.x);
  const toward=eye.clone().sub(center);toward.y=0;toward.normalize();
  const facing=normal.dot(toward);assert(facing>.25,`${era} ${item.id} faces away or is edge-on from ${item.label}: ${facing}`);
  let clear=0;
  for(const u of [.15,.5,.85])for(const v of [-.25,0,.25]){
   const target=a.clone().lerp(b,u);target.y+=v*sign.height;
   const direction=target.clone().sub(eye),length=direction.length();ray.set(eye,direction.normalize());ray.near=.01;ray.far=length+.03;
   const candidates=meshes.filter(node=>ray.ray.intersectsBox(bounds(node)));
   const hit=ray.intersectObjects(candidates,false).find(hit=>opaque(Array.isArray(hit.object.material)?hit.object.material[hit.face.materialIndex]:hit.object.material));
   const material=hit&&(Array.isArray(hit.object.material)?hit.object.material[hit.face.materialIndex]:hit.object.material);
   assert(hit&&material.map===sign.mat.map&&Math.abs(hit.distance-length)<.025,
    `${era} ${item.id} sign is hidden from ${item.label} at sample ${u},${v}; first surface ${material?.name||material?.map?.name||'none'}, hit ${hit?.point.toArray()}, distance ${hit?.distance}, target ${length}`);
   clear++;
  }
  rayResults.push({era,id:item.id,view:item.label,position:item.p,facingCosine:facing,clearSamples:clear});
 }
 if(era==='photo'&&!neighborsOnly){
  // Time-Out uses its own clock-sign graphic rather than the shop atlas.
  // Trace the actual entrance artwork from two public dining-room views.
  const {portal}=plan.arcadeForEra(era);
  const logoMaps=new Set(meshes.flatMap(node=>materials(node).filter(mat=>mat.map?.image?.width===824&&mat.map?.image?.height===152).map(mat=>mat.map)));
  assert.equal(logoMaps.size,1,'The production Time-Out entrance clock artwork is present');
  for(const clock of [
   {a:portal.point(.245,.255),b:portal.point(.755,.255),y:3.82,height:.72,name:'entrance'},
   {a:[204.1,121.43],b:[211.1,121.43],y:3.50,height:.57,name:'south-facing hanging sign'}
  ]){
  const a=at(clock.a,2*RISE+clock.y),b=at(clock.b,2*RISE+clock.y),signHeight=clock.height;
  const tangent=b.clone().sub(a).normalize(),normal=new T.Vector3(-tangent.z,0,tangent.x);
  if(clock.name.includes('hanging'))assert(normal.z>.999,'The hanging clock sign faces south into the court');
  for(const p of [[198,155],[205,183]]){
   const eye=at(p,2*RISE+1.64);let clear=0;
   for(const u of [.15,.5,.85])for(const v of [-.25,0,.25]){
    const target=a.clone().lerp(b,u);target.y+=v*signHeight;
    const direction=target.clone().sub(eye),length=direction.length();ray.set(eye,direction.normalize());ray.near=.01;ray.far=length+.03;
    const candidates=meshes.filter(node=>ray.ray.intersectsBox(bounds(node)));
    const hit=ray.intersectObjects(candidates,false).find(hit=>opaque(Array.isArray(hit.object.material)?hit.object.material[hit.face.materialIndex]:hit.object.material));
    const mat=hit&&(Array.isArray(hit.object.material)?hit.object.material[hit.face.materialIndex]:hit.object.material);
    assert(hit&&logoMaps.has(mat.map)&&Math.abs(hit.distance-length)<.025,
     `Time-Out ${clock.name} is hidden from the open dining room at ${p}, sample ${u},${v}; first surface ${mat?.name||mat?.map?.name||'none'}`);
    clear++;
   }
   rayResults.push({era,id:337,view:'unobstructed Time-Out '+clock.name,position:p,clearSamples:clear});
  }
  }
 }
 // Old labels disappearing is insufficient: test the real stock atlas UVs to
 // ensure the former room no longer contains a duplicated physical showroom.
 for(const mesh of meshes){
  const mat=materials(mesh).find(m=>m.map?.userData.stockItems);if(!mat)continue;
  assert(!Array.isArray(mesh.material),'Stock is still a single-material production batch');
  const texture=mat.map,geometry=mesh.geometry,index=geometry.index,positions=geometry.attributes.position,uv=geometry.attributes.uv;
  const columns=texture.userData.atlasColumns,cell=texture.image.width/columns,count=index?index.count:positions.count;
  const p=new T.Vector3(),center=new T.Vector3();
  for(let i=0;i<count;i+=3){
   const first=index?index.getX(i):i,x=uv.getX(first)*texture.image.width,y=(1-uv.getY(first))*texture.image.height;
   const item=texture.userData.stockItems[Math.floor(y/cell)*columns+Math.floor(x/cell)];
   const former=formerRooms.find(r=>stockFor(r.id,era).items.includes(item));if(!former)continue;
   center.set(0,0,0);
   for(let j=0;j<3;j++){p.fromBufferAttribute(positions,index?index.getX(i+j):i+j).applyMatrix4(mesh.matrixWorld);center.add(p)}
   center.multiplyScalar(1/3);physicalStockTriangles++;
   if(center.y>former.level*RISE+.1&&center.y<(former.level+1)*RISE-.1){
    const position=plan.grid([center.x,center.z]);
    assert(!inside(...position,former.poly),`${era} ${former.id} left physical merchandise in its former room: ${item.name}`);
   }
  }
 }
 console.log(`${era}: ${rayResults.filter(r=>r.era===era).length} storefront views passed actual opaque-triangle rays.`);
}
for(const file of sourceFiles)assert.equal(digest(readFileSync(new URL('../dist/'+file,import.meta.url))),sourceHashes[file],file+' changed during the check');
const report={status:'PASS',scope:neighborsOnly?'Chipyard and adjacent tenants':'all storefront fixtures',foodCounts,allocations:signs.length,letteringSheets:new Set(signs.map(s=>s.mat.map)).size,
 rooms:roomResults,roomFootprintSamples,walkingSamples,neighborWalkingSamples,rackSamples,oldRackSamples,physicalStockTriangles,
 visibility:rayResults,raySamples:rayResults.reduce((sum,r)=>sum+r.clearSamples,0),canvasCount,sourceHashes,
 method:'Production mounted-lettering allocations and opaque Three.js triangle intersections; translucent glass and alpha-cutout foliage excluded. Walking and shelf collisions use the production heightAt and room selectors. This does not rasterize sign artwork or measure browser GPU performance.'};
const reportIndex=process.argv.indexOf('--report');
if(reportIndex>=0){const path=process.argv[reportIndex+1];assert(path,'--report requires a path');mkdirSync(dirname(path),{recursive:true});writeFileSync(path,JSON.stringify(report,null,2)+'\n')}
console.log(JSON.stringify(report,null,2));
