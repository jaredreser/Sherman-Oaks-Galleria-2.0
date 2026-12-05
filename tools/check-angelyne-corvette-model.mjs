import assert from 'node:assert/strict';
import * as T from '../dist/vendor/three.module.min.js';
import {angelyneCorvetteSpec as spec} from '../dist/angelyne-corvette-plan.mjs';
import {createAngelyneCorvette} from '../dist/angelyne-corvette.mjs';

const material=new T.MeshStandardMaterial({vertexColors:true}),model=createAngelyneCorvette(material),meshes=[];
model.traverse(node=>{assert(!node.isLight,'The pink Corvette must add no lights');if(node.isMesh)meshes.push(node)});
assert.equal(spec.id,'angelyne-corvette');assert.equal(spec.profile,'Pink Corvette');
assert.equal(spec.plate,'ANGELYNE','Preserve all eight letters in the exact requested spelling');
assert.equal(model.userData.plateText,'ANGELYNE');
assert.equal(model.rotation.order,'YXZ');
assert.equal(meshes.length,1,'The whole car including plate lettering uses one mesh');
assert.strictEqual(meshes[0].material,material,'Reuse the ordinary fleet material');
for(const value of Object.values(material))assert(!value?.isTexture,'No texture assets are required');
const geometry=meshes[0].geometry;
for(const attribute of Object.values(geometry.attributes))assert(attribute.array.every(Number.isFinite),'All geometry must be finite');
geometry.computeBoundingBox();const bounds=geometry.boundingBox,body=spec.body;
assert(bounds.min.y>=-.001&&bounds.min.y<.001,'Tires meet the road');
assert(bounds.max.y<=body.height+.001);
assert(Math.max(Math.abs(bounds.min.x),Math.abs(bounds.max.x))<=body.halfWidth+.001);
assert(Math.max(Math.abs(bounds.min.z),Math.abs(bounds.max.z))<=body.halfLength+.001);
assert.equal(model.userData.wheelCount,4);
assert.equal(new Set(spec.wheelCenters.map(p=>p.join('/'))).size,4);
model.updateMatrixWorld(true);
for(const [x,,z] of spec.wheelCenters){
 const tire=new T.Raycaster(new T.Vector3(x,-.1,z),new T.Vector3(0,1,0),0,.12);
 assert(tire.intersectObject(model,true).length,'Each wheel has actual ground-contact geometry');
}
for(const plate of spec.plates){
 const normal=plate.front?-1:1,[,y,z]=plate.center;
 // Scan every plate cell on its actual outward face. The ink must be the
 // frontmost visible geometry, so the body cannot conceal the eight letters.
 const textWidth=.461,textHeight=.104,columns=47,cell=textWidth/columns;
 const colors=geometry.attributes.color,expected=new T.Color(0x163566),visibleLetters=[];
 for(let index=0;index<8;index++){
  let pixels=0;
  for(let col=0;col<5;col++)for(let row=0;row<7;row++){
   const x=normal*(-textWidth/2+(index*6+col+.5)*cell);
   const yy=y-.012+textHeight/2-(row+.5)*textHeight/7;
   const ray=new T.Raycaster(new T.Vector3(x,yy,z+normal*.06),new T.Vector3(0,0,-normal),0,.10);
   const hit=ray.intersectObject(model,true)[0];assert(hit,'Every letter position has a visible plate surface');
   const c=new T.Color().fromBufferAttribute(colors,hit.face.a);
   if(Math.abs(c.r-expected.r)+Math.abs(c.g-expected.g)+Math.abs(c.b-expected.b)<.012)pixels++;
  }
  assert(pixels>=8,'Every one of the eight plate letters must have visible foreground ink');visibleLetters.push(pixels);
 }
 assert.equal(visibleLetters.length,8);
 const background=new T.Color(0xfff9e6);
 for(const [x,offsetY] of [[-.24,-.08],[.24,-.08],[0,-.085]]){
  const ray=new T.Raycaster(new T.Vector3(x,y+offsetY,z+normal*.06),new T.Vector3(0,0,-normal),0,.10);
  const hit=ray.intersectObject(model,true)[0],c=new T.Color().fromBufferAttribute(colors,hit.face.a);
  assert(Math.abs(c.r-background.r)+Math.abs(c.g-background.g)+Math.abs(c.b-background.b)<.012,
   'The pale plate must sit in front of its metallic frame without coplanar flicker');
 }
}
const bytes=Object.values(geometry.attributes).reduce((sum,a)=>sum+a.array.byteLength,0);
assert(bytes<600_000,'Keep this compact car below 600 kB of geometry');
console.log('Angelyne Corvette model passed: exact ANGELYNE spelling on both visible plates, all eight glyphs present, four grounded tires, finite geometry, shared single mesh/material, no textures/lights, and body-envelope fit.');
console.log(JSON.stringify({...model.userData.stats,bounds:bounds,plate:spec.plate}));
