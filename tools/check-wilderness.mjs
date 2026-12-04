import assert from 'node:assert/strict';
import * as T from '../dist/vendor/three.module.min.js';
import {SCALE,world} from '../dist/plan.mjs';
import {districtBounds} from '../dist/district-plan.mjs';
import {createWilderness,wildernessTrees,wildernessHeightAt,wildernessObstacle} from '../dist/wilderness.mjs';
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

const scene=new T.Scene(),landscape=createWilderness(scene),count=landscape.root.children.length;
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
console.log('Verified wooded landscape, DeLorean clearing, tree collision, ground height, natural sunlight and modern lighting restoration.');
