import assert from 'node:assert/strict';
import * as T from '../dist/vendor/three.module.min.js';
import {SCALE,world,heightAt} from '../dist/plan.mjs';
import {neighborhoodBuildings,neighborhoodRetailStores,neighborhoodRetailStops,infillPoint,neighborhoodGroundBlocked,neighborhoodSolidHeight} from '../dist/neighborhood-infill-plan.mjs';
import {buildNeighborhoodInfill} from '../dist/neighborhood-infill.mjs';
import {worldDamage} from '../dist/world-damage.mjs';

assert.equal(neighborhoodBuildings.length,32,'Retail conversions must preserve the existing parcel count');
assert.deepEqual(neighborhoodBuildings.map(b=>b.id),Array.from({length:32},(_,i)=>'infill-'+(i+1)),'Existing infill identities must stay stable');
assert.deepEqual(neighborhoodRetailStores.map(b=>[b.id,b.infillId]),[['cvs','infill-25'],['fedex','infill-26'],['marshalls','infill-27']]);
assert.deepEqual(neighborhoodRetailStops,neighborhoodRetailStores.map(b=>b.visitorStop));
assert(neighborhoodRetailStores[0].width*neighborhoodRetailStores[0].depth>12.8*10.4*2.5,'CVS needs a visibly larger building');
assert(neighborhoodRetailStores[2].width*neighborhoodRetailStores[2].depth>11.2*11.4*3.5,'Marshalls needs a visibly larger building');
assert(!neighborhoodBuildings.some(b=>['VENTURA TRAVEL','MAGNOLIA PRINTS','RAMONA TAILORS'].includes(b.name)),'Replaced business identities must not remain');

const scene=new T.Scene(),canvases=[],up=new T.Vector3(0,1,0),down=new T.Vector3(0,-1,0);
const at=(p,y)=>{const [x,z]=world(p);return new T.Vector3(x,y,z)};
const add=(g,m,p=new T.Vector3(),q=new T.Quaternion(),s=new T.Vector3(1,1,1))=>{
 const mesh=new T.Mesh(g.clone(),m);mesh.position.copy(p);mesh.quaternion.copy(q);mesh.scale.copy(s);scene.add(mesh);return mesh;
};
const material=(name,color,extra={})=>{const m=new T.MeshStandardMaterial({color,...extra});m.name=name;return m};
const box=(p,y,w,h,d,m,yaw=0)=>{const g=new T.BoxGeometry(w,h,d);add(g,m,at(p,y),new T.Quaternion().setFromAxisAngle(up,yaw));g.dispose()};
const panel=(a,b,y,h,d,m)=>{const dx=(b[0]-a[0])*SCALE,dz=(b[1]-a[1])*SCALE;box([(a[0]+b[0])/2,(a[1]+b[1])/2],y,Math.hypot(dx,dz),h,d,m,-Math.atan2(dz,dx))};
const beam=(a,ay,b,by,r,m)=>{const p=at(a,ay),q=at(b,by),v=q.clone().sub(p),g=new T.CylinderGeometry(r,r,v.length(),8);add(g,m,p.add(q).multiplyScalar(.5),new T.Quaternion().setFromUnitVectors(up,v.normalize()));g.dispose()};
const shape=(poly,holes,y,m)=>{
 const points=p=>p.map(a=>{const [x,z]=world(a);return new T.Vector2(x,-z)}),s=new T.Shape(points(poly));s.holes=holes.map(p=>new T.Path(points(p)));
 const g=new T.ShapeGeometry(s);g.rotateX(-Math.PI/2);add(g,m,new T.Vector3(0,y,0));g.dispose();
};
const quad=(ps,m)=>{const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute([0,1,2,0,2,3].flatMap(i=>ps[i].toArray()),3));g.computeVertexNormals();add(g,m);g.dispose()};
const canvasMap=(width,height,draw)=>{
 const context=new Proxy({}, {get:()=>()=>{},set:()=>true});draw(context,width,height);
 const texture=new T.CanvasTexture({width,height});canvases.push(texture);return texture;
};
const snowCaps=material('test snow caps',0xffffff,{side:T.DoubleSide});
const built=buildNeighborhoodInfill({material,box,panel,beam,shape,quad,add,at,canvasMap,snowCaps});scene.updateMatrixWorld(true);
assert.equal(built.retailStores,3);assert.equal(canvases.length,1,'The conversions must reuse the single neighborhood sign atlas');
assert.equal(new Set(scene.children.map(m=>m.material.map).filter(Boolean)).size,1);
assert(!scene.children.some(m=>m.isLight),'Retail facades need no additional GPU lights');
const meshes=scene.children.filter(m=>m.material!==snowCaps),signs=meshes.filter(m=>m.material.name==='Neighborhood exact retail wordmarks');
assert.equal(signs.length,3,'Each converted store needs its real wordmark');
const ray=new T.Raycaster();let signRays=0,wallRays=0,roofRays=0,arrivalChecks=0;
for(const b of neighborhoodRetailStores){
 assert.equal(b.floors,1);assert.equal(b.style,'retail-store');assert.equal(b.visitorStop.outdoor,true);assert.equal(b.visitorStop.shared,true);
 assert(!b.visitorStop.interior&&!b.interiorStop,'These stores must remain exterior scenery');
 const front=-b.depth/2,signY=b.height-.35-b.signHeight/2,center=at(infillPoint(b,0,front-.135),signY);
 const sign=signs.find(m=>m.position.distanceTo(center)<.01);assert(sign,'Missing translated sign for '+b.name);
 assert(sign.material.isMeshBasicMaterial&&!sign.material.toneMapped,'Brand colors must remain unlit and free of scene tone mapping');
 sign.geometry.computeBoundingBox();const size=sign.geometry.boundingBox.getSize(new T.Vector3()),uv=sign.geometry.attributes.uv;
 const xs=Array.from({length:uv.count},(_,i)=>uv.getX(i)),ys=Array.from({length:uv.count},(_,i)=>uv.getY(i));
 const pixelAspect=(Math.max(...xs)-Math.min(...xs))*2048/((Math.max(...ys)-Math.min(...ys))*512);
 assert(Math.abs(size.x/size.y-pixelAspect)<.0001,'The real wordmark must not stretch on '+b.name);
 const normal=new T.Vector3(0,0,1).transformDirection(sign.matrixWorld);
 ray.set(center.clone().addScaledVector(normal,3),normal.clone().negate());ray.near=0;ray.far=3.01;
 assert.equal(ray.intersectObjects(meshes,false)[0]?.object,sign,'The wordmark is inward-facing or hidden on '+b.name);signRays++;
 const outside=at(infillPoint(b,0,front-2),1.64),inside=at(infillPoint(b,0,front+.8),1.64),direction=inside.clone().sub(outside);
 ray.set(outside,direction.clone().normalize());ray.near=0;ray.far=direction.length();
 const wall=ray.intersectObjects(meshes,false)[0];assert(wall&&!wall.object.material.transparent,'Decorative doors need an opaque closed facade');wallRays++;
 assert(neighborhoodGroundBlocked(...infillPoint(b,0,front+.25),0,1.64),'A visitor must not enter the decorative doorway');
 ray.set(at(b.p,b.roofHeight+2),down);ray.near=0;ray.far=b.roofHeight+3;
 const roof=ray.intersectObjects(meshes,false)[0];assert(roof&&neighborhoodSolidHeight(...b.p)+.01>=roof.point.y,'Roof mesh must stay within flight clearance');roofRays++;
 for(const era of ['brick','photo','modern']){
  worldDamage.setEra(era);
  for(const p of [b.visitorStop.p,b.discoveryPoint]){assert(Number.isFinite(heightAt(...p,0,0,era==='brick',era==='modern')),'Arrival is blocked for '+b.name+' in '+era);arrivalChecks++}
  assert.equal(heightAt(...b.p,0,0,era==='brick',era==='modern'),null,'The closed store must remain inaccessible in '+era);
 }
}
console.log(`Neighborhood retail passed: 32 stable parcels, 3 closed conversions, ${arrivalChecks} era arrivals, ${signRays} outward unlit wordmarks with exact atlas aspect, ${wallRays} opaque door rays, ${roofRays} roof-clearance rays, and one reused sign texture.`);
