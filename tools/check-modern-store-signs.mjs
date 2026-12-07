// Bounded sign-only checks. Add --canvas to compare real production pixels
// with @napi-rs/canvas from CODEX_PRIMARY_RUNTIME_NODE_MODULES.
import assert from 'node:assert/strict';
import {createHash} from 'node:crypto';
import {createRequire} from 'node:module';
import {resolve} from 'node:path';
import * as T from '../dist/vendor/three.module.min.js';
import {buildModernGalleria} from '../dist/modern-galleria.mjs';
import {modernShopSigns,MODERN_SCALE,modernBuildings,modernPlaces,modernSiteObstacle} from '../dist/modern-galleria-plan.mjs';
import {world,heightAt} from '../dist/plan.mjs';
import {modernBrandForLabel,modernStoreBrands,paintModernStoreSign} from '../dist/modern-store-signs.mjs';

let createCanvas,canvasCount=0;
if(process.argv.includes('--canvas')){
 const root=process.env.CODEX_PRIMARY_RUNTIME_NODE_MODULES;
 assert(root,'Set CODEX_PRIMARY_RUNTIME_NODE_MODULES for native Canvas checks');
 const runtime=createRequire(resolve(root,'modern-sign-check-loader.cjs'))('@napi-rs/canvas');
 createCanvas=runtime.createCanvas;
 for(const [family,base] of [['Arial','LiberationSans'],['Georgia','LiberationSerif']])for(const style of ['Regular','Bold','Italic','BoldItalic'])
  assert(runtime.GlobalFonts.registerFromPath('/usr/share/fonts/truetype/liberation/'+base+'-'+style+'.ttf',family));
}
const mock=()=>({getContext:()=>new Proxy({},{get:(_,key)=>key==='measureText'?s=>({width:String(s).length*20}):()=>{},set:()=>true})});
const makeCanvas=()=>{canvasCount++;return createCanvas?createCanvas(1,1):mock()};
const root=new T.Group(),model=buildModernGalleria(root,makeCanvas);
let map,pf,signMesh;
root.traverse(o=>{
 if(o.material?.name==='2000s shared sign atlas'){map=o.material.map;signMesh=o}
 if(o.material?.name==='P.F. Chang’s curved red title and China Bistro')pf=o;
});
assert(map&&pf,'Both the general atlas and permanent northern court sign must exist');
assert.deepEqual([map.image.width,map.image.height],[2048,1024]);
const tiles=map.userData.signTiles;
assert.equal(tiles.length,27);assert.equal(model.stats.atlasLabels,27);
assert.equal(new Set(tiles.map(t=>t.key)).size,tiles.length);
assert.equal(new Set(tiles.map(t=>t.x+','+t.y)).size,tiles.length);
for(const t of tiles){
 assert(t.x>=0&&t.y>=0&&t.x+t.width<=2048&&t.y+t.height<=1024,'Allocated tile must remain inside the sheet');
 assert.deepEqual([t.width,t.height],[512,128]);assert(Number.isFinite(t.aspect)&&t.aspect>0);
}
const activeBrands=[...new Set(tiles.map(t=>t.brand).filter(Boolean))].sort();
assert.deepEqual(activeBrands,['arclight','ben-jerrys','burke-williams','cheesecake-factory','dsw','el-torito','fitness','robeks','starbucks','tower-records']);
assert.equal(modernStoreBrands.length,12,'Eleven active identities plus the dormant Comerica painter');
assert(!modernBuildings.some(b=>b.id==='comerica'),'The deliberately excluded Comerica mass stays excluded');
assert(!tiles.some(t=>t.brand==='comerica'),'Do not claim an installed sign for the dormant bank branch');
for(const s of modernShopSigns){
 const path=s.path||[s.a,s.b],length=path.slice(1).reduce((n,p,i)=>n+Math.hypot(p[0]-path[i][0],p[1]-path[i][1])*MODERN_SCALE,0);
 const brand=modernBrandForLabel(s.name);
 assert(tiles.some(t=>t.label===s.name&&(!brand||Math.abs(t.aspect-length/s.h)<1e-9)),s.id+' must use the complete fascia aspect');
}
assert.equal(tiles.filter(t=>t.brand==='tower-records').length,3,'Interior, short curved and long Tower fronts need separate proportions');
assert.equal(tiles.filter(t=>t.brand==='cheesecake-factory').length,2,'Both Cheesecake fronts retain their own physical proportions');
const geometryHash=mesh=>{
 const h=createHash('sha256');for(const key of ['position','normal'])h.update(new Uint8Array(mesh.geometry.attributes[key].array.buffer));
 h.update(new Uint8Array(mesh.geometry.index.array.buffer));return h.digest('hex');
};
// Captured independently from release 122. Only the intended texture and UV
// layout can change; all mounted sign triangles and normals remain exact.
assert.equal(geometryHash(signMesh),'fa9545479cbe24befb2f3141205a047baa630bb07a0f496a8367a3f0d2bc78dc');
assert.equal(geometryHash(pf),'7970544a31b03d27da2dfad259068e7ffe96783570b8cc2eb7284c665a13365f');
const allocation=canvasCount,geometry=signMesh.geometry;
for(let i=0;i<40;i++)model.setVisible(i%2===0);
assert.equal(canvasCount,allocation);assert.equal(signMesh.geometry,geometry);assert.equal(signMesh.material.map,map);
assert.equal(model.northernCourt.seasonal.children.length,0,'Normal mode must keep holiday geometry lazy');

// These two pre-existing direct links previously arrived against glass or
// faced an unrelated rotunda wall. Check only their new local walking areas
// and actual opaque-triangle sightlines, with production floor heights.
root.updateMatrixWorld(true);
const ray=new T.Raycaster(),meshes=[];root.traverse(o=>{if(o.isMesh)meshes.push(o)});
let arrivalSamples=0,arrivalRays=0;
for(const signId of ['starbucks','burke-williams']){
 const arrival=modernPlaces.find(p=>p.id==='modern-'+signId),board=modernShopSigns.find(s=>s.id===signId);
 assert.equal(arrival.height,1.2);assert.equal(arrival.level,0);
 for(let x=-.6;x<=.6001;x+=.2)for(let z=-.6;z<=.6001;z+=.2){
  const p=[arrival.p[0]+x/MODERN_SCALE,arrival.p[1]+z/MODERN_SCALE];
  assert.equal(heightAt(...p,arrival.height,0,false,true),1.2,signId+' local arrival must have a supported floor');
  assert(!modernSiteObstacle(...p,arrival.height,.24),signId+' local arrival must have walking clearance');arrivalSamples++;
 }
 const a=board.a,b=board.b,dx=b[0]-a[0],dz=b[1]-a[1],length=Math.hypot(dx,dz),nx=-dz/length,nz=dx/length;
 const [ex,ez]=world(arrival.p),eye=new T.Vector3(ex,arrival.height+1.64,ez);
 const [tx,tz]=world(arrival.target),aimHeight=eye.y+Math.hypot(tx-ex,tz-ez)*Math.tan(arrival.pitch);
 assert(Math.abs(aimHeight-board.y)<1e-9,signId+' bookmark must aim at its actual sign height');
 for(const u of [.2,.5,.8])for(const v of [-.25,0,.25]){
  const p=[a[0]+dx*u+nx*.302/MODERN_SCALE,a[1]+dz*u+nz*.302/MODERN_SCALE], [x,z]=world(p);
  const target=new T.Vector3(x,board.y+board.h*v,z),direction=target.clone().sub(eye),distance=direction.length();
  ray.set(eye,direction.normalize());ray.near=.065;ray.far=distance+.04;
  const hits=ray.intersectObjects(meshes,false),face=hits.find(h=>h.object===signMesh);
  assert(face&&Math.abs(face.distance-distance)<.04,signId+' ray must reach the intended sign');
  const blocker=hits.find(h=>h.distance<face.distance-.005&&!h.object.material.transparent&&h.object.material.opacity>=.95);
  assert(!blocker,signId+' sign is hidden behind '+blocker?.object.material.name);arrivalRays++;
 }
}

let pixelComparisons=0;
if(createCanvas){
 const hash=data=>createHash('sha256').update(data).digest('hex'),atlas=map.image.getContext('2d');
 const isolatedCanvas=createCanvas(2048,1024),isolatedContext=isolatedCanvas.getContext('2d');
 for(const tile of tiles.filter(t=>t.brand)){
  const cv=createCanvas(640,256),g=cv.getContext('2d');g.fillStyle='#c035d0';g.fillRect(0,0,640,256);
  g.save();g.translate(64,64);assert(paintModernStoreSign(g,tile.label,512,128,tile.aspect));g.restore();
  const all=g.getImageData(0,0,640,256).data;
  for(let y=0;y<256;y++)for(let x=0;x<640;x++)if(x<64||x>=576||y<64||y>=192){
   const p=(y*640+x)*4;assert(all[p]===192&&all[p+1]===53&&all[p+2]===208&&all[p+3]===255,tile.label+' paints outside its tile');
  }
  // Use the same absolute origin for exact Skia edge rasterization. The
  // separately offset magenta guard above checks the clipping contract.
  isolatedContext.clearRect(0,0,2048,1024);isolatedContext.save();isolatedContext.translate(tile.x,tile.y);
  paintModernStoreSign(isolatedContext,tile.label,512,128,tile.aspect);isolatedContext.restore();
  const isolated=isolatedContext.getImageData(tile.x,tile.y,512,128).data,actual=atlas.getImageData(tile.x,tile.y,512,128).data;
  assert.equal(hash(actual),hash(isolated),tile.label+' must match the isolated painter after neighboring tiles are drawn');pixelComparisons++;
 }
 for(const [brand,predicate] of [['starbucks',(r,g,b)=>g>r*1.4&&g>b*1.2],['fitness',(r,g,b)=>r>g*1.5&&r>b*1.4]]){
  const tile=tiles.find(t=>t.brand===brand),rgba=atlas.getImageData(tile.x,tile.y,512,128).data;let count=0;
  for(let i=0;i<rgba.length;i+=4)if(predicate(rgba[i],rgba[i+1],rgba[i+2]))count++;
  assert(count>500,brand+' recognizable brand color is missing');
 }
}
console.log(JSON.stringify({activeIdentities:activeBrands.length+1,dormantIdentity:'comerica',atlasSize:[2048,1024],atlasLabels:tiles.length,brandedTiles:13,pixelComparisons,geometryPreserved:true,visibilityToggles:40,arrivalSamples,arrivalRays,stats:model.stats}));
console.log('PASS: all active modern identities, complete fascia proportions, bounded atlas, exact mounting geometry, stable era visibility, lazy seasonal geometry'+(createCanvas?', isolated pixel equivalence and tile clipping.':'.'));
