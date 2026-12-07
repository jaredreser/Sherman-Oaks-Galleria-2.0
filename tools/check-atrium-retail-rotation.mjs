// Production geometry, shelf UV, collision and mounted-sign checks for release 128.
// --baseline <dist> also verifies the three-way move against the prior release.
// --output <folder> writes the receipt and native-review cameras.
import assert from 'node:assert/strict';
import {createHash} from 'node:crypto';
import {readFileSync,writeFileSync,mkdirSync} from 'node:fs';
import {resolve} from 'node:path';
import {pathToFileURL} from 'node:url';
import * as T from '../dist/vendor/three.module.min.js';
import * as plan from '../dist/plan.mjs';
import {stockFor,allStockItems} from '../dist/store-stock.mjs';
import {shoppingStops,shoppingSolids} from '../dist/film-shopping.mjs';
import {movieById,filmObstacle} from '../dist/movie-locations.mjs';
import {neighborhoodBuildings,infillPoint,neighborhoodGroundBlocked} from '../dist/neighborhood-infill-plan.mjs';

const option=name=>{const i=process.argv.indexOf(name);return i>=0?resolve(process.argv[i+1]):null};
const output=option('--output'),baseline=option('--baseline');if(output)mkdirSync(output,{recursive:true});
const {blocks,retailRooms,places,shopFace,heightAt,inside,world,grid,SCALE,RISE,suiteName}=plan;
const digest=value=>createHash('sha256').update(value).digest('hex');
const sourceFiles=['plan.mjs','architecture.mjs','film-shopping.mjs','movie-locations.mjs','neighborhood-infill-plan.mjs','neighborhood-infill.mjs',
 'store-windows.mjs','store-stock.mjs','stock-toys.mjs','stock-shoes.mjs','retail-tenants.mjs','shop-signs.mjs','classic-retail-signs.mjs','classic-retail-sign-traces.mjs'];
const sourceHashes=Object.fromEntries(sourceFiles.map(file=>[file,digest(readFileSync(new URL('../dist/'+file,import.meta.url)))]));
const near=(a,b,label,tolerance=1e-7)=>assert(Math.abs(a-b)<=tolerance,`${label}: ${a} vs ${b}`);
const distance=(a,b)=>Math.hypot(a[0]-b[0],a[1]-b[1])*SCALE;
const at=(p,y)=>{const [x,z]=world(p);return new T.Vector3(x,y,z)};
const area=poly=>Math.abs(poly.reduce((sum,p,i)=>{const q=poly[(i+1)%poly.length];return sum+p[0]*q[1]-q[0]*p[1]},0))*SCALE*SCALE/2;
const supported=(p,era)=>heightAt(...p,0,0,era==='brick')===0&&!filmObstacle(...p,0,era);
const bay=blocks[0][1],mapping=[{id:114,index:4,previousId:118},{id:106,index:5,previousId:114},{id:118,index:6,previousId:106}];
assert.deepEqual(bay.ids.slice(4,7),[114,106,118]);assert.equal(bay.ids[0],138,'The separate northern Limited stays in place');
for(const {id,index} of mapping){assert.equal(bay.ids.filter(n=>n===id).length,1);assert(shopFace(bay,index).open);}
assert.equal(suiteName(106,'brick'),'Kay-Bee Toys');assert.equal(suiteName(106,'photo'),'KB Toys');
assert.equal(suiteName(114,'brick'),'Foot Locker');assert.equal(suiteName(114,'photo'),'Foot Locker');
assert.equal(suiteName(118),'Limited');
let baselineChecks=null;
if(baseline){
 const before=await import(pathToFileURL(resolve(baseline,'plan.mjs')));
 const beforeInfill=await import(pathToFileURL(resolve(baseline,'neighborhood-infill-plan.mjs')));
 for(let level=0;level<blocks.length;level++)for(let index=0;index<blocks[level].length;index++){
  const now=blocks[level][index],old=before.blocks[level][index];
  assert.deepEqual(now.front,old.front,'Every physical public frontage is retained');assert.deepEqual(now.poly,old.poly,'Every tenant block boundary is retained');
  const ids=old.ids.slice();if(level===0&&index===1)ids.splice(4,3,114,106,118);assert.deepEqual(now.ids,ids,'Only the approved three tenant identities rotate');
 }
 for(const r of retailRooms){const old=before.retailRooms.find(q=>q.id===r.id);assert(old);if(![106,114].includes(r.id))assert.deepEqual(r.poly,old.poly,'Other full retail rooms stay in place');}
 for(const id of [106,114]){
  const now=retailRooms.find(r=>r.id===id),old=before.retailRooms.find(r=>r.id===id);
  near(area(now.poly),area(old.poly),id+' complete room floor area retained');
  const lengths=r=>r.racks.map(q=>q.length).sort((a,b)=>a-b);lengths(now).forEach((n,i)=>near(n,lengths(old)[i],id+' full shelf-wall lengths retained'));
 }
 for(const file of ['store-stock.mjs','stock-toys.mjs','stock-shoes.mjs','store-windows.mjs','retail-tenants.mjs','shop-signs.mjs','classic-retail-signs.mjs','classic-retail-sign-traces.mjs'])
  assert.equal(sourceHashes[file],digest(readFileSync(resolve(baseline,file))),file+' retains its complete artwork/stock implementation');
 for(let i=0;i<neighborhoodBuildings.length;i++){
  const expected={...beforeInfill.neighborhoodBuildings[i]};if(i===0){expected.name='Cea-Lo L.A. Soul Food';expected.category='restaurant'}
  assert.deepEqual(neighborhoodBuildings[i],expected,'Neighborhood identity change preserves every footprint, door contract and neighbor');
 }
 for(const rack of before.retailRooms.find(r=>r.id===106).racks)for(const era of ['brick','photo'])
  assert(supported(rack.point(.5,.25),era),'Former KB shelf collision is removed from Limited’s new bay');
 baselineChecks={allMallFrontagesAndBlockPolygonsPreserved:true,onlyThreeSuiteAssignmentsChanged:true,otherRetailRoomsPreserved:true,
  fullRoomAreasAndShelfLengthsPreserved:true,stockAndPeriodArtModulesPreserved:8,neighborhoodGeometryAndOtherIdentitiesPreserved:true};
}

let walkingSamples=0,rackSamples=0,roomSamples=0;
function clearSegment(a,b,era,label){
 const steps=Math.max(1,Math.ceil(distance(a,b)/.10));
 for(let i=0;i<=steps;i++){const p=a.map((v,k)=>v+(b[k]-v)*i/steps);assert(supported(p,era),`${era} ${label} blocked at ${p}`);walkingSamples++;}
}
const rooms=retailRooms.filter(r=>[106,114].includes(r.id)),roomResults=[];
for(const room of rooms){
 assert(room.front.open);assert.equal(room.level,0);near(distance(room.poly[0],room.poly[3]),4.36,'Full-width entrance-side floor');
 const doorway=(room.front.windows[1][0]-room.front.windows[0][1])*room.front.w;near(doorway,2.1,'Actual public doorway');
 const center=room.poly[0].map((_,axis)=>room.poly.reduce((sum,p)=>sum+p[axis]/room.poly.length,0));
 for(let x=room.bounds[0];x<=room.bounds[2];x+=.50)for(let z=room.bounds[1];z<=room.bounds[3];z+=.50){
  if(!inside(x,z,room.poly))continue;assert(inside(x,z,bay.poly),'Room stays behind the existing shell');
  assert(!rooms.some(other=>other!==room&&inside(x,z,other.poly)),'Relocated rooms do not overlap');roomSamples++;
 }
 const exterior=places.find(p=>p.id===room.slug),interior=places.find(p=>p.id==='inside-'+room.slug);
 assert.equal(exterior.suite,room.id);assert.equal(interior.suite,room.id);assert.deepEqual(interior.p,room.view.p);
 near(distance(exterior.target,room.front.point(.5)),0,'Bookmark target follows the storefront');
 for(const era of ['brick','photo']){
  assert(stockFor(room.id,era)?.items.length);assert(plan.retailRoomActive(room,era));
  clearSegment(exterior.p,room.front.point(.5,.55),era,room.slug+' public approach');
  clearSegment(room.front.point(.5,.55),interior.p,era,room.slug+' entrance');clearSegment(interior.p,center,era,room.slug+' center');
  for(const lane of [-.35,0,.35])clearSegment(room.front.point(.5+lane/room.front.w,.9),room.front.point(.5+lane/room.front.w,-1.2),era,room.slug+' doorway lane');
  // Browse the central run of each shelf. Acute rear corners legitimately
  // contain the neighboring shelf rather than a second crossing aisle.
  for(const rack of room.racks)for(const u of [.4,.5,.6]){
   assert.equal(heightAt(...rack.point(u,.25),0,0,era==='brick'),null,'A shelf has actual walking collision');
   const p=rack.point(u,.95);assert(inside(...p,room.poly));clearSegment(center,p,era,room.slug+' shelf browsing');rackSamples++;
  }
 }
 roomResults.push({id:room.id,slug:room.slug,frontage:room.front.w,doorway,area:area(room.poly),rackLengths:room.racks.map(r=>r.length),poly:room.poly,
  exterior:{id:exterior.id,p:exterior.p,target:exterior.target},interior:{id:interior.id,p:interior.p,target:interior.target}});
}
const vans=shoppingStops.find(p=>p.id==='spicolis-vans'),foot=rooms.find(r=>r.id===114),vansSolid=shoppingSolids[1];
assert.strictEqual(movieById.get(vans.id),vans,'The existing film discovery resolves the same stable visit');
assert.equal(vans.where,'Foot Locker');assert(inside(...vans.p,foot.poly));assert(inside(...vansSolid.p,foot.poly));
for(const era of ['brick','photo'])clearSegment(foot.view.p,vans.p,era,'Spicoli’s relocated Vans visit');

const restaurant=neighborhoodBuildings.find(b=>b.id==='infill-1');
assert.equal(restaurant.name,'Cea-Lo L.A. Soul Food');assert.equal(restaurant.category,'restaurant');assert.equal(restaurant.index,0);
assert.deepEqual(restaurant.p,[585,-310]);assert.equal(restaurant.yaw,Math.PI/2);
assert(!neighborhoodBuildings.some(b=>/VALLEY TAILORS/i.test(b.name)));
const restaurantApproach=infillPoint(restaurant,0,-restaurant.depth/2-2.4);
assert(!neighborhoodGroundBlocked(...restaurantApproach));assert(neighborhoodGroundBlocked(...restaurant.p),'Restaurant retains its existing closed shell');

// Observe the existing production sign allocation without editing runtime source.
// Canvas records text here; mounted output is reviewed separately through native scenes.
const noop=()=>{},canvases=[],drawnTexts=[];
globalThis.document={createElement(tag){
 assert.equal(tag,'canvas');const canvas={width:0,height:0},state={canvas,
  createLinearGradient:()=>({addColorStop:noop}),createRadialGradient:()=>({addColorStop:noop}),
  createImageData:(w,h)=>({width:w,height:h,data:new Uint8ClampedArray(w*h*4)}),
  measureText:text=>({width:String(text).length*(parseFloat(String(state.font).match(/([\d.]+)px/)?.[1])||16)*.55,actualBoundingBoxAscent:73,actualBoundingBoxDescent:0}),
  fillText(text){drawnTexts.push({canvas,text:String(text)})}};
 canvas.getContext=()=>new Proxy(state,{get:(o,k)=>k in o?o[k]:noop,set:(o,k,v)=>{o[k]=v;return true}});canvases.push(canvas);return canvas;
},createElementNS:()=>({addEventListener(){},removeEventListener(){}})};
const signs=[];globalThis.__atriumRetailCapture=sign=>signs.push(sign);
const architecture=readFileSync(new URL('../dist/architecture.mjs',import.meta.url),'utf8');
const allocation='const {mat,u,v,du,dv}=storefrontSigns.allocate(id,name,width/height,faceType,era);';
assert.equal(architecture.split(allocation).length,2);
const moduleBase=new URL('../dist/',import.meta.url).href;
const observed=architecture.replace(/from\s*(['"])\.\//g,(_,q)=>'from '+q+moduleBase).replace(allocation,allocation+
 "globalThis.__atriumRetailCapture({start,end,y,height,id,name,faceType:faceType||'wordmark',era,width,mat,visibility:batches===shared?'both':batches===original?'brick':'photo'});");
const {buildMall}=await import('data:text/javascript;base64,'+Buffer.from(observed).toString('base64'));
const scene=new T.Group(),model=buildMall(scene);scene.updateMatrixWorld(true);delete globalThis.__atriumRetailCapture;
assert(drawnTexts.some(r=>r.text===restaurant.name),'Production neighborhood atlas paints the exact requested name');
assert(!drawnTexts.some(r=>/VALLEY TAILORS/i.test(r.text)),'Former tailor wording is absent from the actual atlas');
const mall=scene.getObjectByName('Original enclosed Galleria');assert(mall);
const materials=n=>n.material?(Array.isArray(n.material)?n.material:[n.material]):[];
const opaque=m=>m&&m.visible!==false&&m.depthWrite!==false&&m.opacity>=.8&&!m.alphaTest;
const boxes=new WeakMap();
function bounds(n){if(!boxes.has(n)){
 if(n.isInstancedMesh){if(!n.boundingBox)n.computeBoundingBox();boxes.set(n,n.boundingBox.clone().applyMatrix4(n.matrixWorld))}
 else{if(!n.geometry.boundingBox)n.geometry.computeBoundingBox();boxes.set(n,n.geometry.boundingBox.clone().applyMatrix4(n.matrixWorld))}
}return boxes.get(n)}
const primary=(id,era)=>{const s=signs.filter(s=>s.id===id&&s.faceType==='wordmark'&&(s.visibility===era||s.visibility==='both'));assert.equal(s.length,1);return s[0]};
const central=places.find(p=>p.id==='atrium').p,ray=new T.Raycaster(),visibility=[],stockResults=[];
for(const era of ['brick','photo']){
 model.setFinish(era==='photo');scene.updateMatrixWorld(true);const meshes=[];mall.traverseVisible(n=>{if(n.isMesh)meshes.push(n)});
 const occluders=meshes.filter(n=>materials(n).some(opaque));
 assert(supported(central,era));assert(!blocks[0].some(b=>inside(...central,b.poly)),'Use the actual public central-atrium bookmark');
 for(const id of [106,114]){
  const s=primary(id,era),a=at(s.start,s.y),b=at(s.end,s.y),eye=at(central,1.64),center=a.clone().add(b).multiplyScalar(.5);
  const tangent=b.clone().sub(a).normalize(),normal=new T.Vector3(-tangent.z,0,tangent.x),toward=eye.clone().sub(center);toward.y=0;toward.normalize();
  const facing=normal.dot(toward);assert(facing>.30,'Main wordmark faces the central atrium');near(s.y,3.84,'Ground-floor sign height');
  let clear=0;for(const u of [.15,.5,.85])for(const v of [-.25,0,.25]){
   const target=a.clone().lerp(b,u);target.y+=v*s.height;const direction=target.clone().sub(eye),length=direction.length();
   ray.set(eye,direction.normalize());ray.near=.01;ray.far=length+.03;
   const hit=ray.intersectObjects(occluders.filter(n=>ray.ray.intersectsBox(bounds(n))),false).find(h=>opaque(Array.isArray(h.object.material)?h.object.material[h.face.materialIndex]:h.object.material));
   const m=hit&&(Array.isArray(hit.object.material)?hit.object.material[hit.face.materialIndex]:hit.object.material);
   assert(hit&&m.map===s.mat.map&&Math.abs(hit.distance-length)<.025,`${era} ${id} sign is obscured from the center atrium at ${u},${v}: ${m?.name}`);clear++;
  }
  visibility.push({era,id,view:'central-atrium',p:central,name:s.name,facingCosine:facing,clearSamples:clear});
 }
 for(const {id,index} of mapping){const s=primary(id,era),mid=s.start.map((v,i)=>(v+s.end[i])/2);near(distance(mid,shopFace(bay,index).point(.5,.262)),0,'Primary sign follows its moved storefront');}
 primary(138,era);
 const mapped=[];
 for(const mesh of meshes){
  const texture=materials(mesh).find(m=>m.map?.userData.stockItems)?.map;if(!texture)continue;
  assert.strictEqual(texture.userData.stockItems,allStockItems);
  const {position,uv}=mesh.geometry.attributes,index=mesh.geometry.index,count=index?.count??position.count,columns=texture.userData.atlasColumns,cell=texture.image.width/columns;
  for(let i=0;i<count;i+=3){
   const first=index?index.getX(i):i,x=uv.getX(first)*texture.image.width,y=(1-uv.getY(first))*texture.image.height,row=Math.floor(y/cell);
   if((y-row*cell)/cell*256<=200)continue;
   const item=texture.userData.stockItems[row*columns+Math.floor(x/cell)],center=new T.Vector3();
   for(let j=0;j<3;j++)center.add(new T.Vector3().fromBufferAttribute(position,index?index.getX(i+j):i+j).applyMatrix4(mesh.matrixWorld));center.multiplyScalar(1/3);
   if(center.y>.4&&center.y<2.5)mapped.push({item,p:grid([center.x,center.z])});
  }
 }
 for(const room of rooms){
  const items=[...new Set(mapped.filter(t=>inside(...t.p,room.poly)).map(t=>t.item.name))].sort();
  assert.deepEqual(items,stockFor(room.id,era).items.map(i=>i.name).sort(),'Actual relocated shelf UVs contain every period item and no neighboring stock');
  stockResults.push({era,id:room.id,items});
 }
}
const resource=()=>{const nodes=new Set(),geometries=new Set(),materialsSet=new Set(),textures=new Set();scene.traverse(n=>{nodes.add(n);if(n.geometry)geometries.add(n.geometry);for(const m of materials(n)){materialsSet.add(m);for(const v of Object.values(m))if(v?.isTexture)textures.add(v)}});return {nodes,geometries,materials:materialsSet,textures,canvases:new Set(canvases)}};
// The existing floor treatment changes which retained texture is referenced.
// Compare each era with its own warmed resource set rather than the other era.
model.setFinish(false);const earlyResources=resource();model.setFinish(true);const lateResources=resource();
for(const photo of [false,true,false,true]){model.setFinish(photo);const next=resource();for(const [key,values] of Object.entries(photo?lateResources:earlyResources)){assert.equal(values.size,next[key].size);for(const value of values)assert(next[key].has(value),'Era switch must retain '+key)}}

const camera=(p,target,y=1.64,lookY=2.3,fov=66,area='indoor')=>({eye:at(p,y).toArray(),look:at(target,lookY).toArray(),fov,near:.065,far:2250,area,mode:'day'});
const kb=rooms.find(r=>r.id===106),cameras={
 'atrium-relocated-shops':camera(central,[179.5,296.7],1.64,2.7,52),
 'kb-toys-front':camera(places.find(p=>p.id==='kb-toys').p,kb.front.point(.5),1.64,2.3,70),
 'kb-toys-stock':camera(kb.view.p,kb.view.target,1.64,1.7,84),
 'foot-locker-front':camera(places.find(p=>p.id==='foot-locker').p,foot.front.point(.5),1.64,2.3,82),
 'foot-locker-stock':camera(foot.view.p,foot.view.target,1.64,1.7,84),
 'spicolis-vans':camera(vans.p,vans.target,1.64,1.36,vans.fov),
 'cea-lo-front':camera(infillPoint(restaurant,0,-restaurant.depth/2-10),infillPoint(restaurant,0,-restaurant.depth/2),1.64,2.25,66,'outdoor')
};
for(const file of sourceFiles)assert.equal(digest(readFileSync(new URL('../dist/'+file,import.meta.url))),sourceHashes[file],file+' changed during verification');
const report={status:'PASS',mapping:mapping.map(q=>({...q,start:bay.front[q.index],end:bay.front[q.index+1]})),baselineChecks,rooms:roomResults,
 walkingSamples,rackSamples,roomSamples,visibility,raySamples:visibility.reduce((sum,q)=>sum+q.clearSamples,0),stock:stockResults,
 discovery:{id:vans.id,p:vans.p,footprint:vansSolid,stableMovieDirectory:true},restaurant:{id:restaurant.id,name:restaurant.name,category:restaurant.category,p:restaurant.p,
  yaw:restaurant.yaw,outline:restaurant.outline,actualAtlasText:true,closedShellRetained:true},resourceStableEraFlips:4,
 sourceHashes,cameraIds:Object.keys(cameras),method:'Production Three.js triangles, primary-lettering allocations, shelf UV identities, floor/shelf/film-prop collision, stable era resources and actual Canvas text calls. Native mounted views are a separate visual review; this does not measure browser GPU performance.'};
if(output){writeFileSync(resolve(output,'retail-rotation-checks.json'),JSON.stringify(report,null,2)+'\n');writeFileSync(resolve(output,'retail-qa-cameras.json'),JSON.stringify(cameras,null,2)+'\n')}
console.log(JSON.stringify(report,null,2));
