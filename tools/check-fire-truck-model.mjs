import assert from 'node:assert/strict';
import * as T from '../dist/vendor/three.module.min.js';
import {createFireTruck} from '../dist/fire-truck.mjs';
import {fireTruckSpec} from '../dist/fire-truck-plan.mjs';

const material=new T.MeshStandardMaterial({vertexColors:true});
const model=createFireTruck(material),meshes=[];
model.traverse(node=>{assert(!node.isLight,'The static truck adds no lights');if(node.isMesh)meshes.push(node)});
assert.equal(meshes.length,1,'The complete truck and aerial share a single merged mesh');
assert.strictEqual(meshes[0].material,material,'The existing fleet material is reused');
for(const value of Object.values(material))assert(!value?.isTexture,'No new texture maps are needed');
assert.equal(model.userData.wheelCount,6);
assert.equal(new Set(model.userData.wheelCenters.map(p=>p.join('/'))).size,6);
assert.equal(model.userData.extendedLadder,true);
assert.equal(model.userData.camera.type,'ladder');
assert.strictEqual(model.userData.camera,fireTruckSpec.camera);
assert(fireTruckSpec.camera.eye[1]>24,'The eye sits high at the ladder tip');
assert(fireTruckSpec.body.height<3.5,'The ground envelope excludes the playful raised aerial');
const mesh=meshes[0],geometry=mesh.geometry;
for(const attribute of Object.values(geometry.attributes))assert(attribute.array.every(Number.isFinite));
geometry.computeBoundingBox();
assert(geometry.boundingBox.min.y>=-.001&&geometry.boundingBox.min.y<.01,'All tires sit on the road');
assert(geometry.boundingBox.max.y>23.5&&geometry.boundingBox.max.y<fireTruckSpec.camera.eye[1],'The basket surrounds the deck below the eye');
const v=new T.Vector3(),body=fireTruckSpec.body,vertices=geometry.attributes.position;
for(let i=0;i<vertices.count;i++){
 v.fromBufferAttribute(vertices,i);
 if(v.y>body.height)continue;
 assert(Math.abs(v.x)<=body.halfWidth+.001,'Cab, tires and mirrors remain inside the body width');
 assert(Math.abs(v.z)<=body.halfLength+.001,'Bumpers and low equipment remain inside the body length');
}
model.updateMatrixWorld(true);
for(const [x,,z] of fireTruckSpec.wheelCenters){
 const ray=new T.Raycaster(new T.Vector3(x,-.1,z),new T.Vector3(0,1,0),0,.12);
 assert(ray.intersectObject(model,true).length,'Each claimed tire has actual road contact');
}
const eye=new T.Vector3(...fireTruckSpec.camera.eye),pitch=fireTruckSpec.camera.pitch;
const direction=new T.Vector3(0,Math.sin(pitch),-Math.cos(pitch));
assert.equal(new T.Raycaster(eye,direction,.065,10).intersectObject(model,true).length,0,'The default downward view clears front rails and ladder bars');
for(const aspect of [4/3,16/9]){
 const camera=new T.PerspectiveCamera(69,aspect,.065,2250);
 camera.position.copy(eye);camera.rotation.set(pitch,0,0,'YXZ');camera.updateMatrixWorld(true);
 for(const x of [-.75,-.5,-.25,0,.25,.5,.75])for(const y of [-.5,-.25,0,.25,.5,.75]){
  const ray=new T.Raycaster();ray.setFromCamera(new T.Vector2(x,y),camera);ray.near=.065;ray.far=5;
  assert.equal(ray.intersectObject(model,true).length,0,'The broad forward field must clear basket rails, not just the center ray');
 }
}
const deck=new T.Raycaster(eye,new T.Vector3(0,-1,0),.065,2).intersectObject(model,true);
assert(deck.length,'The camera stands directly above the physical basket deck');
assert(Math.abs(deck[0].point.y-(fireTruckSpec.ladder.basketDeck[1]+.06))<.01,'The closest surface under the camera is the basket floor');
const bytes=Object.values(geometry.attributes).reduce((sum,a)=>sum+a.array.byteLength,0);
assert(bytes<1_700_000,'The entire truck should stay below1.7MB of geometry attributes');
console.log('Fire truck model passed: six grounded tires, one mesh and shared material, real open ladder and basket, finite geometry, correct body envelope, and broad unobstructed ladder-tip views at 4:3 and 16:9.');
console.log(JSON.stringify({...model.userData.stats,bounds:geometry.boundingBox,eye:fireTruckSpec.camera.eye}));
