// Use the normal pedestrian resolver from Level 3 through N5 onto the mall roof.
// The glass platform and keepsake have the same footprint in both eras.
import assert from 'node:assert/strict';
import {heightAt,RISE,places} from '../dist/plan.mjs';
import {roofPlan,roofAccess,roofSkylight,roofAt,roofServiceLanding,atRoofKeepsake,isOnMallRoof} from '../dist/roof-walk.mjs';
import {northStair} from '../dist/north-garage-stairs.mjs';
const {centerline,glassOutline}=roofPlan;
function walk(path,previous,early){
 for(let i=1;i<path.length;i++){
  const [x,z]=path[i-1],[u,v]=path[i],n=Math.max(1,Math.ceil(Math.hypot(u-x,v-z)/.21));
  for(let k=1;k<=n;k++){
   const gx=x+(u-x)*k/n,gz=z+(v-z)*k/n,h=heightAt(gx,gz,previous,0,early);
   assert(typeof h==='number'&&Math.abs(h-previous)<.21,`Missing tread near (${gx.toFixed(1)}, ${gz.toFixed(1)}) at ${previous.toFixed(2)} m`);
   previous=h;
  }
 }
 return previous;
}
assert(places.includes(roofAccess)&&places.includes(roofSkylight)&&!places.includes(roofServiceLanding));
assert.equal(glassOutline.length,22);
const n5Height=roofAccess.height,overlookHeight=roofSkylight.height;
const up=(northStair.center+northStair.west)/2;
const mayToStairs=[[116,83],[116,-37],[up,-37],[up,-51],[up,-78.8],[centerline[0][0],-78.8]];
const toView=[...mayToStairs,...centerline.slice(1,-1),roofSkylight.p];
for(const early of [true,false]){
 assert.equal(walk(toView,2*RISE,early),overlookHeight);
 assert.equal(walk(toView.slice().reverse(),overlookHeight,early),2*RISE);
 const traverse=[roofSkylight.p,roofServiceLanding.p,roofAt(.897,1),roofAt(.897,-1),roofServiceLanding.p,roofSkylight.p];
 assert.equal(walk(traverse,overlookHeight,early),overlookHeight);
 const fromGarage=[[159.5,-105],...centerline.slice(0,-1),roofSkylight.p];
 assert.equal(walk(fromGarage,n5Height,early),overlookHeight);
 assert.equal(walk(fromGarage.slice().reverse(),overlookHeight,early),n5Height);
 const [x,z]=roofAt(.812,9);
 assert.equal(heightAt(x,z,overlookHeight,0,early),null,'Cannot step out of the observation platform onto the glazing');
 assert.equal(heightAt(...roofAt(.862,-3.65),overlookHeight,0,early),null,'The cabinet takes up space');
 assert.equal(heightAt(...roofAt(.95,0),overlookHeight,0,early),null,'The end of the catwalk is guarded');
 const accessibleSlope=heightAt(159.5,-68,12.9,0,early);
 assert(typeof accessibleSlope==='number'&&heightAt(149,-68,accessibleSlope,0,early)===null);
}
assert(atRoofKeepsake(...roofServiceLanding.p,overlookHeight));
assert(!atRoofKeepsake(...roofServiceLanding.p,2*RISE));
assert(!atRoofKeepsake(...roofSkylight.p,overlookHeight));
assert.equal(isOnMallRoof(...roofSkylight.p,overlookHeight),true);
assert.equal(isOnMallRoof(...roofSkylight.p,2*RISE),false);
assert.equal(isOnMallRoof(200,-100,n5Height),false);
console.log('Walked both ways from Level 3 and N5 via the service stairs to the skylight and hidden landing in both finishes; checked roof rails, cabinet and original circulation.');
