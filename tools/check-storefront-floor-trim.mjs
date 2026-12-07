import assert from 'node:assert/strict';
import {resolve} from 'node:path';
import {pathToFileURL} from 'node:url';
import * as T from '../dist/vendor/three.module.min.js';
import * as plan from '../dist/plan.mjs';
import {joinedFloorTrim,unionFloorTrim,originalFloorTrim as trim} from '../dist/storefront-floor-trim.mjs';

// These checks target the observed failure: carpet holes and overlapping top
// faces where independently capped strips previously met at angled storefronts.
const {blocks,shopFace,isArcadeBlock,cinema,cinemaEntrance,SCALE,RISE,heightAt}=plan;
const area=poly=>poly.reduce((s,a,i)=>{const b=poly[(i+1)%poly.length];return s+a[0]*b[1]-b[0]*a[1]},0)/2;
const cross=(a,b,c)=>(b[0]-a[0])*(c[1]-a[1])-(b[1]-a[1])*(c[0]-a[0]);
const near=(a,b)=>Math.hypot(a[0]-b[0],a[1]-b[1])<1e-7;
const onEdge=(p,a,b)=>Math.abs(cross(a,b,p))<1e-7&&p[0]>=Math.min(a[0],b[0])-1e-7&&p[0]<=Math.max(a[0],b[0])+1e-7&&p[1]>=Math.min(a[1],b[1])-1e-7&&p[1]<=Math.max(a[1],b[1])+1e-7;
const contains=(p,poly)=>plan.inside(...p,poly)||poly.some((a,i)=>onEdge(p,a,poly[(i+1)%poly.length]));
const intersects=(a,b,c,d)=>cross(a,b,c)*cross(a,b,d)<-1e-10&&cross(c,d,a)*cross(c,d,b)<-1e-10||onEdge(a,c,d)||onEdge(b,c,d)||onEdge(c,a,b)||onEdge(d,a,b);
const rows=[],supportSamples=[];
let segments=0,runs=0,joins=0,triangles=0,rays=0,filledGapSamples=0,removedOverlapSamples=0;
assert.equal(trim.outer-trim.inner,1.22);
assert.equal(trim.top-trim.bottom,.023);
assert(Math.abs(trim.top-(.014+.023/2))<1e-12,'The visible top keeps its existing height');
for(const [floor,list] of blocks.entries())for(const [row,b] of list.entries()){
 const edges=[];
 for(let i=0;i<b.front.length-1;i++){
  if(isArcadeBlock(b)||(b===cinema&&i===cinemaEntrance)||(b.ids[i]===251&&b.front[i][0]===250&&b.front[i+1][0]===250))continue;
  const {point}=shopFace(b,i),p=point(.5),q=point(.5,1),n=[q[0]-p[0],q[1]-p[1]],length=Math.hypot(...n);
  edges.push({a:b.front[i],b:b.front[i+1],normal:n.map(v=>v/length)});
 }
 const polygons=joinedFloorTrim(edges,SCALE),scene=new T.Group();segments+=edges.length;runs+=polygons.length;
 for(const poly of polygons){
  assert(poly.flat().every(Number.isFinite),'Nonfinite trim corner');assert(area(poly)>0,'Trim contour winding');
  for(let i=0;i<poly.length;i++)for(let j=i+1;j<poly.length;j++){
   if(j===i+1||i===0&&j===poly.length-1)continue;
   assert(!intersects(poly[i],poly[(i+1)%poly.length],poly[j],poly[(j+1)%poly.length]),`Self-intersection in floor ${floor} row ${row}`);
  }
  const shape=new T.Shape(poly.map(([x,z])=>new T.Vector2(x*SCALE,-z*SCALE))),geometry=new T.ShapeGeometry(shape);
  const p=geometry.attributes.position,ids=geometry.index;let covered=0;
  for(let i=0;i<ids.count;i+=3){
   const vertices=[0,1,2].map(k=>[p.getX(ids.getX(i+k)),p.getY(ids.getX(i+k))]);
   const a=Math.abs(cross(...vertices))/2;assert(a>1e-9,'Degenerate trim top triangle');covered+=a;triangles++;
  }
  assert(Math.abs(covered-area(poly)*SCALE*SCALE)<.001,`The triangulated top covers its full simple contour once: floor ${floor} row ${row}, area error ${covered-area(poly)*SCALE*SCALE}`);
  geometry.rotateX(-Math.PI/2);const mesh=new T.Mesh(geometry,new T.MeshBasicMaterial());mesh.position.y=floor*RISE+trim.top;scene.add(mesh);
 }
 scene.updateMatrixWorld(true);
 const oldCoverage=p=>edges.reduce((count,e)=>{
  const d=[e.b[0]-e.a[0],e.b[1]-e.a[1]],length=Math.hypot(...d),v=[p[0]-e.a[0],p[1]-e.a[1]],along=(v[0]*d[0]+v[1]*d[1])/length,offset=(v[0]*e.normal[0]+v[1]*e.normal[1])*SCALE;
  return count+Number(along>=0&&along<=length&&offset>trim.inner&&offset<trim.outer);
 },0);
 const ray=new T.Raycaster(),down=new T.Vector3(0,-1,0);
 for(let i=1;i<edges.length;i++){
  const a=edges[i-1],b=edges[i];if(!near(a.b,b.a))continue;
  joins++;const n=[a.normal[0]+b.normal[0],a.normal[1]+b.normal[1]],denominator=1+a.normal[0]*b.normal[0]+a.normal[1]*b.normal[1];
  for(const offset of [.12,.35,.62,.9,1.11])for(const shift of [-.015,.015]){
   const p=b.a.map((v,k)=>v+n[k]*offset/(denominator*SCALE)+(b.b[k]-b.a[k])*shift/Math.hypot(b.b[0]-b.a[0],b.b[1]-b.a[1]));
   assert.equal(polygons.filter(poly=>contains(p,poly)).length,1,`A corner has a gap or overlap on floor ${floor} row ${row}`);
   const old=oldCoverage(p);if(old===0)filledGapSamples++;if(old>1)removedOverlapSamples++;
   ray.set(new T.Vector3(p[0]*SCALE,floor*RISE+.2,p[1]*SCALE),down);ray.near=.001;ray.far=.3;
   const hit=ray.intersectObject(scene,true)[0];assert(hit,'Actual triangulated border is missing at a corner');assert(Math.abs(hit.point.y-floor*RISE-trim.top)<1e-6);rays++;
   supportSamples.push([p[0],p[1],floor*RISE]);
  }
 }
 rows.push({floor,row,segments:edges.length,runs:polygons.length,polygons});
}
assert(filledGapSamples>100,'The check must exercise the visible old square-cap gaps');
assert(removedOverlapSamples>100,'The check must exercise the old overlapping inside corners');
// The upper two-shop infill meets the cinema-side frontage in a T. The merged
// floor surface must remove that overlap while preserving every corner sample.
let mergedSurfaces=0,mergedTriangles=0,overlapAreaRemoved=0;
for(let floor=0;floor<3;floor++){
 const polygons=rows.filter(row=>row.floor===floor).flatMap(row=>row.polygons),surfaces=unionFloorTrim(polygons);
 mergedSurfaces+=surfaces.length;
 const surfaceArea=surfaces.reduce((n,s)=>n+area(s.poly)+s.holes.reduce((n,h)=>n+area(h),0),0);
 overlapAreaRemoved+=(polygons.reduce((n,p)=>n+area(p),0)-surfaceArea)*SCALE*SCALE;
 const outlines=surfaces.flatMap(s=>[s.poly,...s.holes]);
 for(let i=0;i<outlines.length;i++)for(let j=i+1;j<outlines.length;j++){
  const a=outlines[i],b=outlines[j];
  for(let k=0;k<a.length;k++)for(let l=0;l<b.length;l++)assert(!intersects(a[k],a[(k+1)%a.length],b[l],b[(l+1)%b.length]),'Merged trim outlines intersect');
 }
 for(const surface of surfaces){
  const points=p=>p.map(([x,z])=>new T.Vector2(x*SCALE,-z*SCALE)),shape=new T.Shape(points(surface.poly));shape.holes=surface.holes.map(h=>new T.Path(points(h)));
  const geometry=new T.ShapeGeometry(shape),p=geometry.attributes.position,ids=geometry.index;let covered=0;
  for(let i=0;i<ids.count;i+=3){const vertices=[0,1,2].map(k=>[p.getX(ids.getX(i+k)),p.getY(ids.getX(i+k))]);covered+=Math.abs(cross(...vertices))/2;mergedTriangles++}
  assert(Math.abs(covered-(area(surface.poly)+surface.holes.reduce((n,h)=>n+area(h),0))*SCALE*SCALE)<.001,'Merged top has no overlapping or missing triangle area');
 }
 for(const [x,z,y] of supportSamples.filter(p=>p[2]===floor*RISE))assert.equal(surfaces.filter(s=>contains([x,z],s.poly)&&!s.holes.some(h=>contains([x,z],h))).length,1,'Union preserves a single surface through every joined corner');
 if(floor===2)for(const p of [[89,198],[220,117]])assert.equal(surfaces.filter(s=>contains(p,s.poly)).length,1,'The cinema T-junction and narrow Food Park passage each have a single merged surface');
}
assert(overlapAreaRemoved>1.22**2,'The old T-junction and narrow Food Park passage overlaps are removed');
let preservedSupport=0,preservedPlans=0;
const baselineArg=process.argv[2];
if(baselineArg){
 const baseline=await import(pathToFileURL(resolve(baselineArg,'plan.mjs')));
 for(const key of ['SCALE','RISE','outer','mallWalls','holes','groundCourtOutline','flights','halfLandings','bridgeRims','landings','liftDock','escalatorEnds']){
  assert.deepEqual(plan[key],baseline[key],'Preserved support/opening plan: '+key);preservedPlans++;
 }
 assert.deepEqual(blocks.map(f=>f.map(b=>[b.front,b.poly])),baseline.blocks.map(f=>f.map(b=>[b.front,b.poly])),'Storefront footprint positions remain unchanged');preservedPlans++;
 for(const [x,z,y] of supportSamples){assert.equal(heightAt(x,z,y,0,true),baseline.heightAt(x,z,y,0,true),'Decorative trim must not change walking support');preservedSupport++}
}
console.log(JSON.stringify({ok:true,segments,runs,joins,mergedSurfaces,topTriangles:mergedTriangles,cornerRays:rays,filledGapSamples,removedOverlapSamples,overlapAreaRemoved,preservedPlans,preservedSupport,width:trim.outer-trim.inner,top:trim.top,bottom:trim.bottom},null,2));
