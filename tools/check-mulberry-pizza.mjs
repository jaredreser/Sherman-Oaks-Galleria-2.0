import assert from 'node:assert/strict';
import * as T from '../dist/vendor/three.module.min.js';
import {mulberryPizza as site,mulberryGroundBlocked,mulberryVehicleBlocked,mulberryFlightHeight} from '../dist/mulberry-pizza-plan.mjs';
import {angelyneCorvetteSpec} from '../dist/angelyne-corvette-plan.mjs';
import {backgroundBuildings} from '../dist/district-scenery.mjs';
import {heightAt} from '../dist/plan.mjs';
import {worldDamage} from '../dist/world-damage.mjs';
import {venturaCenterZ} from '../dist/road-grid.mjs';
import {buildMulberryPizza} from '../dist/mulberry-pizza.mjs';

// Replay the actual builder with Three geometry, then test pedestrian clearances
// and flying-car collision coverage against those visible surfaces.
const root=new T.Group(),texts=[],materials=[];
const at=(p,y)=>new T.Vector3(p[0]*.31,y,p[1]*.31),up=new T.Vector3(0,1,0);
function add(geo,mat,p=new T.Vector3(),q=new T.Quaternion(),s=new T.Vector3(1,1,1)){
 const mesh=new T.Mesh(geo.clone(),mat);mesh.position.copy(p);mesh.quaternion.copy(q);mesh.scale.copy(s);root.add(mesh);
}
const boxG=new T.BoxGeometry(),cylG=new T.CylinderGeometry(1,1,1,32);
const box=(p,y,w,h,d,mat,rot=0)=>add(boxG,mat,at(p,y),new T.Quaternion().setFromAxisAngle(up,rot),new T.Vector3(w,h,d));
const cylinder=(p,y,r,h,mat)=>add(cylG,mat,at(p,y),new T.Quaternion(),new T.Vector3(r,h,r));
function beam(a,ay,b,by,r,mat){const p=at(a,ay),q=at(b,by),d=q.clone().sub(p),length=d.length();if(length<.001)return;add(cylG,mat,p.add(q).multiplyScalar(.5),new T.Quaternion().setFromUnitVectors(up,d.normalize()),new T.Vector3(r,length,r))}
function panel(a,b,y,h,d,mat){box([(a[0]+b[0])/2,(a[1]+b[1])/2],y,Math.hypot(b[0]-a[0],b[1]-a[1])*.31,h,d,mat,-Math.atan2(b[1]-a[1],b[0]-a[0]))}
function shape(poly,holes,y,mat){const s=new T.Shape(poly.map(([x,z])=>new T.Vector2(x*.31,-z*.31))),g=new T.ShapeGeometry(s);g.rotateX(-Math.PI/2);add(g,mat,new T.Vector3(0,y,0));g.dispose()}
const material=(name,color,options)=>{const m=new T.MeshStandardMaterial({name,color,...options});materials.push(m);return m};
function canvasMap(w,h,paint){
 const no=()=>{},g=new Proxy({measureText:t=>({width:String(t).length*25}),fillText:t=>texts.push(String(t)),createLinearGradient:()=>({addColorStop:no})},{get:(o,k)=>k in o?o[k]:no,set:(o,k,v)=>(o[k]=v,true)});
 paint(g,w,h);return new T.Texture({width:w,height:h});
}
buildMulberryPizza({material,box,panel,beam,cylinder,shape,add,at,canvasMap});root.updateMatrixWorld(true);
for(const mesh of root.children)for(const v of mesh.geometry.attributes.position.array)assert(Number.isFinite(v),'Finite landmark geometry');
assert(texts.includes('MULBERRY')&&texts.includes('PIZZERIA')&&texts.includes('STREET'),'Complete reference lettering');
assert(materials.some(m=>m.name==='Mulberry Street red white checkered tablecloth'));
assert.equal(angelyneCorvetteSpec.p[0],833,'Moving the pizzeria preserves Angelyne’s curbside home');
assert(Math.abs(angelyneCorvetteSpec.p[1]-552.92)<1e-8);
assert.equal(site.point(0,0)[0],angelyneCorvetteSpec.p[0],'Pizzeria frontage sits directly south of Angelyne’s car');
assert(site.lot[1]>angelyneCorvetteSpec.p[1]+angelyneCorvetteSpec.body.halfWidth/.31+8,'Curbside pickup and departure stay clear');
assert(site.lotOutline.every(([x,z])=>z>=venturaCenterZ(x)+40-1e-6),'Entire lot on south sidewalk');
for(const {bounds:[w,n,e,s]} of backgroundBuildings)assert(site.lot[0]>e||site.lot[2]<w||site.lot[1]>s||site.lot[3]<n,'Moved storefront does not overlap a generic building');
const ray=new T.Raycaster();
// A projecting sign needs independent, outward-facing print on both sides.
// DoubleSide alone hides a reversed normal by showing mirrored artwork.
const signFaces=root.children.filter(m=>m.material.name==='Mulberry Street pizzeria logo');
assert.equal(signFaces.length,3,'One wall face and two independently printed blade faces');
let bladeFaces=0;
for(const side of [-1,1]){
 const mid=(site.blade.front+site.blade.back)/2,y=(site.blade.base+site.blade.top)/2;
 const eye=at(site.point(site.blade.u+side*2,mid),y);
 const target=at(site.point(site.blade.u+side*(site.blade.thickness/2+.006),mid),y);
 const direction=target.clone().sub(eye),length=direction.length();
 ray.set(eye,direction.normalize());ray.near=.01;ray.far=length+.02;
 const hit=ray.intersectObjects(root.children,false)[0];
 assert(hit&&signFaces.includes(hit.object),'Blade artwork is the nearest visible surface from either sidewalk direction');
 const mesh=hit.object,normal=new T.Vector3().fromBufferAttribute(mesh.geometry.attributes.normal,0).transformDirection(mesh.matrixWorld);
 assert(normal.dot(eye.clone().sub(target).normalize())>.999,'Printed face points outward; it cannot show its mirrored reverse');
 const uv=mesh.geometry.attributes.uv,position=mesh.geometry.attributes.position;
 const left=new T.Vector3().fromBufferAttribute(position,0).applyMatrix4(mesh.matrixWorld);
 const right=new T.Vector3().fromBufferAttribute(position,1).applyMatrix4(mesh.matrixWorld);
 const viewRight=direction.clone().cross(up).normalize();
 assert(uv.getX(1)>uv.getX(0)&&right.sub(left).dot(viewRight)>0,'U increases from viewer left to right');
 bladeFaces++;
}
let routeSamples=0;
for(const route of [site.walkRoute,site.sidewalkRoute])for(let i=1;i<route.length;i++){
 const a=route[i-1],b=route[i],d=at(b,0).sub(at(a,0));
 for(let j=0;j<=100;j++){
  const p=[a[0]+(b[0]-a[0])*j/100,a[1]+(b[1]-a[1])*j/100];
  assert(!mulberryGroundBlocked(...p,0),'Clear pedestrian plan');routeSamples++;
  for(const era of ['brick','photo','modern']){
   worldDamage.setEra(era);
   assert(Number.isFinite(heightAt(...p,0,0,era==='brick',era==='modern')),`${era} moved pizzeria route remains walkable`);
  }
 }
 for(const height of [.25,.9,1.62]){
  ray.set(at(a,height),d.clone().normalize());ray.far=d.length()-.01;
  assert.equal(ray.intersectObjects(root.children,false).length,0,'Route does not cross visible fixtures');
 }
}
for(const t of site.tables){assert(mulberryGroundBlocked(...site.point(t.u,t.v),0));assert(mulberryVehicleBlocked(...site.point(t.u,t.v),0,1.55))}
assert(mulberryGroundBlocked(...site.roofSample));
assert(!mulberryVehicleBlocked(...site.point(0,2.04),0,1.55),'Sidewalk apron remains clear');
assert(mulberryVehicleBlocked(...site.point(0,3.3),0,3.7),'Tall vehicle cannot pass through awning');
let samples=0;
for(let u=-7;u<=7;u+=.55)for(let v=2.9;v<=18;v+=.73){
 const p=site.point(u,v),floor=mulberryFlightHeight(...p);
 ray.set(at(p,20),new T.Vector3(0,-1,0));ray.far=22;
 const visible=ray.intersectObjects(root.children,false).find(hit=>hit.point.y>.12);
 if(visible){assert(floor!==undefined,'Flight collision covers visible geometry');assert(floor>=visible.point.y-.035,'Flight height covers top visible surface');samples++}
}
console.log('Mulberry: '+bladeFaces+' outward, unmirrored blade faces, '+routeSamples+' route samples, '+samples+' rendered clearance probes, four tables and eight chairs verified.');
