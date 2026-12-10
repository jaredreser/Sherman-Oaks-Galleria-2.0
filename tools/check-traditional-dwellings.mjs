// Real production geometry, movement/flight solids and era visibility.
// Run with node tools/check-traditional-dwellings.mjs [optional receipt path].
import assert from 'node:assert/strict';
import {createHash} from 'node:crypto';
import {mkdirSync,readFileSync,writeFileSync} from 'node:fs';
import {dirname,resolve} from 'node:path';
import * as T from '../dist/vendor/three.module.min.js';
import {SCALE,world} from '../dist/plan.mjs';
import {createWilderness,wildernessTrees} from '../dist/wilderness.mjs';
import {wildernessCabins,wildernessTipis,wildernessTuleDwellings,wildernessTuleProfile,wildernessPoint,
 wildernessReservedArea,wildernessSettlementObstacle,wildernessSettlementSolidHeight} from '../dist/wilderness-plan.mjs';

assert.equal(wildernessTipis.length,4,'Some of the existing teepees remain');
assert.equal(wildernessTuleDwellings.length,6,'Six local-style tule domes replace the other teepees');
assert.equal(wildernessCabins.length,10,'The timber cabin count is unchanged');
assert.equal(new Set([...wildernessTipis,...wildernessTuleDwellings].map(s=>s.p.join(','))).size,10,'Every shelter keeps a distinct site');

const scene=new T.Scene(),landscape=createWilderness(scene,()=>({getContext:()=>({fillRect(){},fillText(){}})}));
const mesh=landscape.root.getObjectByName('Six traditional tule dwellings');
const tipis=landscape.root.getObjectByName('Four canvas teepees');
assert(mesh?.isInstancedMesh&&tipis?.isInstancedMesh);
assert.equal(mesh.count,6);assert.equal(tipis.count,4);
assert.equal(mesh.material,tipis.material,'The domes reuse the settlement material');
assert.equal(mesh.material.map,null,'The colored thatch adds no texture allocation');
const geometry=mesh.geometry,attributes=Object.values(geometry.attributes);
const geometryBytes=attributes.reduce((sum,a)=>sum+a.array.byteLength,0)+(geometry.index?.array.byteLength||0);
const triangles=(geometry.index?.count??geometry.attributes.position.count)/3;
assert(geometry.index,'Smooth shell corners share indexed geometry');
assert(geometryBytes<330000&&triangles<4000,'One compact shared mesh serves all six domes');
for(const a of attributes)assert(a.array.every(Number.isFinite),'The geometry has no invalid positions/normals/colors');

const visibleNodes=()=>{const nodes=new Set();scene.traverseVisible(node=>nodes.add(node));return nodes};
assert(!visibleNodes().has(mesh),'The shelters start hidden outside the 1880s');
const childCount=landscape.root.children.length,matrixArray=mesh.instanceMatrix.array;
for(let i=0;i<6;i++){
 landscape.setVisible(true);assert(visibleNodes().has(mesh));assert(visibleNodes().has(tipis));
 landscape.setVisible(false);assert(!visibleNodes().has(mesh));assert(!visibleNodes().has(tipis));
}
assert.equal(landscape.root.children.length,childCount);assert.equal(mesh.geometry,geometry);assert.equal(mesh.instanceMatrix.array,matrixArray);
let lights=0;landscape.root.traverse(node=>{if(node.isLight)lights++});assert.equal(lights,0);
landscape.setVisible(true);landscape.root.updateMatrixWorld(true);

const ray=new T.Raycaster(),down=new T.Vector3(0,-1,0),from=new T.Vector3(),to=new T.Vector3();
const matColors=[0x8e774e,0x9c8356,0xa18a60,0x927b51].map(hex=>new T.Color(hex));
const surfaceColor=new T.Color();
let roofSamples=0,collisionSamples=0,reservationSamples=0,maxRoofUnderestimate=0,maxRoofOverestimate=0;
for(const [index,dwelling] of wildernessTuleDwellings.entries()){
 assert(dwelling.radius*2>=4.5&&dwelling.radius*2<=5.5,'Domes have a broad 4.5 to 5.5 m footprint');
 assert(dwelling.height/(dwelling.radius*2)<.55,'Domes are low and round, not conical');
 const matrix=new T.Matrix4();mesh.getMatrixAt(index,matrix);
 const translation=new T.Vector3().setFromMatrixPosition(matrix),[cx,cz]=world(dwelling.p);
 assert(Math.hypot(translation.x-cx,translation.z-cz)<.0001,'The rendered instance follows its plan center');
 // Cast onto the actual thatch/vent/frame rather than merely testing a copied
 // analytic formula. The small conservative allowance covers reed thickness.
 for(const fraction of [0,.1,.25,.5,.75,.9,.98])for(let a=0;a<12;a++){
  const angle=a*Math.PI/6,p=wildernessPoint(dwelling,Math.sin(angle)*dwelling.radius*fraction,Math.cos(angle)*dwelling.radius*fraction);
  const [x,z]=world(p);ray.set(from.set(x,8,z),down);ray.far=10;
  const hit=ray.intersectObject(mesh).find(h=>h.instanceId===index);
  assert(hit,'Every sampled dome footprint has a visible roof or closed vent');
  const solid=wildernessSettlementSolidHeight(...p),under=hit.point.y-solid,over=solid-hit.point.y;
  maxRoofUnderestimate=Math.max(maxRoofUnderestimate,under);maxRoofOverestimate=Math.max(maxRoofOverestimate,over);
  assert(under<.045,`Flight height must cover the rendered thatch and door frame (${dwelling.id}, r=${fraction}, angle=${a}, under=${under})`);
  assert(over<.22,`Flight height follows the curved dome with only a small frame allowance (${dwelling.id}, r=${fraction}, angle=${a}, over=${over})`);
  if(fraction===.5)assert(hit.point.y>dwelling.height*.78,'The actual shell has a rounded half-orange profile');
  roofSamples++;
 }
 for(const fraction of [0,.4,.75,.92])for(let a=0;a<8;a++)for(const margin of [0,.3]){
  const height=dwelling.height*fraction,angle=a*Math.PI/4;
  const radius=dwelling.radius*Math.sqrt(1-fraction*fraction);
  for(const [distance,expected] of [[Math.max(0,radius-.12),true],[radius+.18+wildernessTuleProfile.thatchOffset+margin+.15,false]]){
   const p=wildernessPoint(dwelling,Math.sin(angle)*distance,Math.cos(angle)*distance);
   assert.equal(wildernessSettlementObstacle(...p,height,margin),expected,'Walking/vehicle probes follow the round height profile');collisionSamples++;
  }
 }
 assert(!wildernessSettlementObstacle(...dwelling.p,dwelling.height+.2),'No pole or invisible wall remains above a dome');
 assert(!wildernessSettlementObstacle(...dwelling.p,-.4),'No shelter collision projects below natural ground');
 for(let a=0;a<12;a++){
  const angle=a*Math.PI/6,p=wildernessPoint(dwelling,Math.sin(angle)*(dwelling.radius+4.9),Math.cos(angle)*(dwelling.radius+4.9));
  assert(wildernessReservedArea(...p),'The larger round footprint and its tree clearance are reserved');reservationSamples++;
 }
 for(const tree of wildernessTrees)assert(Math.hypot(tree.x-dwelling.p[0],tree.z-dwelling.p[1])*SCALE>=dwelling.radius+5,'No regenerated trunk grows into a shelter or its approach');
 // At eye level the front is visibly covered by its woven mat. The store is
 // still the only enterable settlement building, with no fake dark doorway.
 const front=wildernessPoint(dwelling,0,dwelling.radius+1.5),center=wildernessPoint(dwelling,0,0);
 const [fx,fz]=world(front),[tx,tz]=world(center);
 from.set(fx,1,fz);to.set(tx,1,tz).sub(from).normalize();ray.set(from,to);ray.far=5;
 const door=ray.intersectObject(mesh).find(h=>h.instanceId===index);assert(door,'The front is covered');
 surfaceColor.fromBufferAttribute(geometry.attributes.color,door.face.a);
 assert(matColors.some(c=>Math.abs(c.r-surfaceColor.r)+Math.abs(c.g-surfaceColor.g)+Math.abs(c.b-surfaceColor.b)<.00001),'The visible first front surface is the closed woven mat');
 assert(wildernessSettlementObstacle(...wildernessPoint(dwelling,0,dwelling.radius-.5),0,.3),'The closed shelter does not expose a false entrance');
}

const sourceFiles=['dist/wilderness-plan.mjs','dist/wilderness-settlement.mjs','dist/wilderness.mjs','tools/check-traditional-dwellings.mjs'];
const receipt={title:'Traditional tule dwellings: production geometry and collision checks',shelters:{tuleDwellings:6,retainedTeepees:4,timberCabins:10},
 geometry:{triangles,geometryBytes,instanceMatrixBytes:matrixArray.byteLength,newTextures:0,newLights:0},
 roofSamples,collisionSamples,reservationSamples,maxRoofUnderestimate,maxRoofOverestimate,
 visibility:'Six hide/show cycles reuse the same mesh, geometry and instance allocation',
 sources:Object.fromEntries(sourceFiles.map(file=>[file,createHash('sha256').update(readFileSync(new URL('../'+file,import.meta.url))).digest('hex')]))};
if(process.argv[2]){const path=resolve(process.argv[2]);mkdirSync(dirname(path),{recursive:true});writeFileSync(path,JSON.stringify(receipt,null,2)+'\n')}
console.log(JSON.stringify(receipt,null,2));
