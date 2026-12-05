import assert from 'node:assert/strict';
import * as T from '../dist/vendor/three.module.min.js';
import {createTimeMachine,pinesSigns} from '../dist/delorean.mjs';

// Read the actual texture triangles and car body. A recording canvas is enough
// for these visibility and resource checks; no WebGL renderer is required.
const lettering=[];
const ink=new Proxy({fillText:text=>lettering.push(text)},{get:(target,key)=>target[key]??(()=>{})});
let canvases=0;
globalThis.document={createElement(tag){assert.equal(tag,'canvas');canvases++;return {getContext:()=>ink}}};
const car=createTimeMachine(),root=car.root;
car.setOccupied(true);root.updateMatrixWorld(true);
const signs=root.getObjectByName('DeLorean dashboard signs');
assert(signs?.isMesh,'The production dashboard needs its shared printed mesh');
assert.equal(signs.material.side,T.FrontSide,'Printed faces must not show mirrored text through their backs');
const pos=signs.geometry.attributes.position,uv=signs.geometry.attributes.uv;
const triangles=[];
for(let i=0;i<pos.count;i+=3){
 if([0,1,2].every(j=>uv.getX(i+j)<.5&&uv.getY(i+j)>.62)){
  triangles.push([0,1,2].map(j=>new T.Vector3().fromBufferAttribute(pos,i+j)));
 }
}
assert.equal(triangles.length,2,'One inward-facing pine sign, with no outward duplicate');
const vertices=[...new Map(triangles.flat().map(p=>[p.toArray().join(','),p])).values()];
const bounds=new T.Box3().setFromPoints(vertices),center=bounds.getCenter(new T.Vector3());
const normal=new T.Vector3().subVectors(triangles[0][1],triangles[0][0])
 .cross(new T.Vector3().subVectors(triangles[0][2],triangles[0][0])).normalize();
assert(normal.z>.98,'The printed face points into the cabin toward the seats');
for(const p of vertices){
 const windshieldY=.753+(p.z+.962)*(.450/.658);
 assert(p.y<windshieldY-.03,'The entire plaque must sit inside, clear of the windshield');
}
const meshes=()=>{const result=[];root.traverseVisible(n=>{if(n.isMesh)result.push(n)});return result};
const hits=(eye,target)=>new T.Raycaster(eye,new T.Vector3().subVectors(target,eye).normalize(),.0001,20)
 .intersectObjects(meshes(),false);
const opaque=found=>found.filter(h=>!h.object.material.transparent);
const samples=[];
const [a,b,c,d]=[vertices[0],vertices[1],vertices[2],vertices[3]];
// The actual decal stores bottom-left, bottom-right, top-right, top-left.
for(const u of [.12,.5,.88])for(const v of [.12,.5,.88]){
 samples.push(new T.Vector3().lerpVectors(a,b,u).lerp(new T.Vector3().lerpVectors(d,c,u),v));
}
let interiorRays=0,exteriorRays=0,windshieldRays=0;
for(const occupied of [true,false]){
 car.setOccupied(occupied);root.updateMatrixWorld(true);
 for(const eye of [new T.Vector3(-.397,1.07,.08),new T.Vector3(-.397,1.12,.16)]){
  for(const target of samples){
   const first=opaque(hits(eye,target))[0];
   assert.equal(first?.object,signs,'A seated driver sees the pine artwork above the dashboard');interiorRays++;
  }
 }
 // Standing viewpoints across the nose and windshield cannot read the print.
 for(const x of [-1.3,-.65,0,.65,1.3])for(const y of [1.2,1.64,1.9]){
  for(const target of samples){
   const eye=new T.Vector3(x,y,-2.6),ray=new T.Raycaster(eye,new T.Vector3().subVectors(target,eye).normalize(),.0001,20);
   const print=ray.intersectObject(signs,false).filter(h=>h.uv.x<.5&&h.uv.y>.62);
   assert.equal(print.length,0,'No pine lettering may render through the windshield from outside');exteriorRays++;
  }
 }
 for(const x of [-.45,0,.45]){
  const found=hits(new T.Vector3(x,1.64,-2.6),center);
  assert(found.some(h=>h.object.material.transparent),'The exterior ray must pass through actual windshield glass');
  assert.notEqual(opaque(found)[0]?.object,signs,'The exterior ray sees a plain opaque back, not printed artwork');windshieldRays++;
 }
}
// The same material also carries the correctly oriented exterior emblems.
for(const [eye,target,label] of [
 [new T.Vector3(0,.55,-3),new T.Vector3(0,.552,-2.105),'DMC grille'],
 [new T.Vector3(0,.49,3),new T.Vector3(0,.4925,2.084),'OUTATIME plate']
])assert.equal(opaque(hits(eye,target))[0]?.object,signs,label+' must retain its exterior face');
const original={geometry:signs.geometry,material:signs.material,texture:signs.material.map};
const ids=()=>{const values=new Set();root.traverse(n=>{values.add(n);if(n.geometry)values.add(n.geometry);if(n.material)values.add(n.material)});return values};
const before=ids();
for(let repeat=0;repeat<5;repeat++)for(const era of Object.keys(pinesSigns)){
 lettering.length=0;car.setEra(era);
 assert(lettering.includes(pinesSigns[era].label),era+' retains its correct pine wording');
 assert.strictEqual(signs.geometry,original.geometry);assert.strictEqual(signs.material,original.material);assert.strictEqual(signs.material.map,original.texture);
}
assert.deepEqual(ids(),before);assert.equal(canvases,1,'All four eras reuse the existing instrument atlas');
assert.equal(original.texture.image.width,512);assert.equal(original.texture.image.height,256);
console.log(`DeLorean pine sign passed: ${interiorRays} seated-driver rays, ${exteriorRays} exterior text rays, ${windshieldRays} actual glass/backing rays, one printed face, inward orientation, windshield clearance, both exterior emblems, four era labels, and stable resources.`);
