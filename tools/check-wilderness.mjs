import assert from 'node:assert/strict';
import * as T from '../dist/vendor/three.module.min.js';
import {SCALE,world} from '../dist/plan.mjs';
import {districtBounds} from '../dist/district-plan.mjs';
import {createWilderness,wildernessTrees,wildernessHeightAt,wildernessObstacle} from '../dist/wilderness.mjs';
import {venturaTrailZ,venturaTrailHalfWidth,trailSign} from '../dist/ventura-trail.mjs';
import {createMallLighting} from '../dist/mall-lighting.mjs';

const [west,north,east,south]=districtBounds;
for(const point of [[west,north],[east,south],[200,200],[-27,-139]])assert.equal(wildernessHeightAt(...point),0);
for(const point of [[west-.01,north],[east,south+.01],[NaN,0]])assert.equal(wildernessHeightAt(...point),null);
assert(wildernessTrees.length>=500,'The natural landscape has many more trees than the modern sidewalks.');
// The entire DeLorean footprint and both doors have space in its arrival clearing.
for(let x=-39;x<=-15;x+=1)for(let z=-151;z<=-127;z+=1)assert.equal(wildernessObstacle(x,z,0,1),false);
const tree=wildernessTrees.find(t=>!t.distant);
assert(wildernessObstacle(tree.x,tree.z,0),'Visible tree trunk blocks movement.');
assert(!wildernessObstacle(tree.x,tree.z,tree.height+1),'A trunk does not create an invisible vertical wall.');
assert.equal(wildernessObstacle(tree.x+(tree.radius+.4)/SCALE,tree.z,0),false);
assert.equal(wildernessObstacle(tree.x+(tree.radius+.4)/SCALE,tree.z,0,.3),true);
for(let x=west;x<=east;x+=2){
 for(const side of [-1,0,1])assert.equal(wildernessObstacle(x,venturaTrailZ(x)+side*venturaTrailHalfWidth(x)/SCALE,0,.3),false,'The dirt path remains clear of trunks and the sign.');
}
assert(wildernessObstacle(trailSign.x,trailSign.z,0),'The visible sign blocks walking and driving.');
assert(!wildernessObstacle(trailSign.x,trailSign.z,trailSign.y+trailSign.height/2+.1));

const labelText=[],makeCanvas=()=>({getContext:()=>({fillRect(){},fillText(text){labelText.push(text)}})});
const scene=new T.Scene(),landscape=createWilderness(scene,makeCanvas),count=landscape.root.children.length;
assert(labelText.some(text=>text.includes('Approximate route')),'The interpretive sign identifies the route as approximate.');
assert.equal(landscape.root.visible,false);
landscape.setVisible(true);assert.equal(landscape.root.visible,true);
landscape.setVisible(false);landscape.setVisible(true);
assert.equal(landscape.root.children.length,count,'Changing eras reuses the landscape without duplicating trees.');
assert.equal(scene.children.length,1);
assert.equal(landscape.root.children.filter(o=>o.isLight).length,0,'The landscape introduces no artificial lights.');
const [wx,wz]=world([-27,-139]);
landscape.root.updateMatrixWorld(true);
const ground=landscape.root.getObjectByName('Open grassland');
const ray=new T.Raycaster(new T.Vector3(wx,10,wz),new T.Vector3(0,-1,0));
assert(Math.abs(ray.intersectObject(ground)[0].point.y)<1e-6,'Visible grass and walking collision share ground height.');
const path=landscape.root.getObjectByName('Approximate Ventura dirt path');
const [tx,tz]=world([trailSign.x,venturaTrailZ(trailSign.x)]);
ray.ray.origin.set(tx,10,tz);
assert(Math.abs(ray.intersectObject(path)[0].point.y-.012)<1e-6,'The dirt ribbon faces upward just above the grass.');

const litScene=new T.Scene(),renderer={shadowMap:{}},apply=createMallLighting(litScene,renderer);
const [hemi,sun,,fill,sky]=litScene.children;
apply('day','outdoor',false);
const modern={fill:fill.intensity,ground:hemi.groundColor.getHex(),target:sun.target.position.clone()};
assert.equal(sky.material.uniforms.daySun.value,0);
apply('day','outdoor',false,true);
assert.equal(sky.material.uniforms.daySun.value,1,'Natural daylight has a visible sun.');
assert.equal(fill.intensity,0,'The valley has no artificial window-light fill.');
assert.equal(sun.target.position.x,wx);assert.equal(sun.target.position.z,wz);
for(const mode of ['cloudy','night','sunset','xmas']){
 apply(mode,'outdoor',false,true);
 assert.equal(fill.intensity,0);assert.equal(sky.material.uniforms.daySun.value,0);
}
apply('day','outdoor',false);
assert.equal(fill.intensity,modern.fill);assert.equal(hemi.groundColor.getHex(),modern.ground);
assert(sun.target.position.equals(modern.target),'Returning to the modern era restores its shadow coverage.');
assert.equal(sky.material.uniforms.daySun.value,0);
console.log('Verified oak landscape, clear dirt path, interpretive sign, DeLorean clearing, collisions, ground height, natural sunlight and modern lighting restoration.');
