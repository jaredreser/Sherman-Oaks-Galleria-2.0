// Exercise the production pedestrian resolver over the whole mall roof and
// the actual faceted skylight, including the retained stair access and return.
import assert from 'node:assert/strict';
import {heightAt,RISE,places,outer} from '../dist/plan.mjs';
import {roofPlan,roofAccess,roofSkylight,roofSurfaceHeight,roofServiceLanding,atRoofKeepsake,isOnMallRoof} from '../dist/roof-walk.mjs';
import {skylightTriangles} from '../dist/skylight-plan.mjs';
import {northStair} from '../dist/north-garage-stairs.mjs';
const {centerline,glassOutline,levels}=roofPlan;
function walk(path,previous,early){
 for(let i=1;i<path.length;i++){
  const [x,z]=path[i-1],[u,v]=path[i],n=Math.max(1,Math.ceil(Math.hypot(u-x,v-z)/.21));
  for(let k=1;k<=n;k++){
   const gx=x+(u-x)*k/n,gz=z+(v-z)*k/n,h=heightAt(gx,gz,previous,0,early);
   assert(typeof h==='number'&&Math.abs(h-previous)<.21,`Missing roof surface near (${gx.toFixed(2)}, ${gz.toFixed(2)}) at ${previous.toFixed(3)} m`);
   previous=h;
  }
 }
 return previous;
}
const close=(actual,expected)=>assert(Math.abs(actual-expected)<1e-7,`${actual} differs from ${expected}`);
assert(places.includes(roofAccess)&&places.includes(roofSkylight)&&!places.includes(roofServiceLanding));
assert.equal(centerline.length,4,'The route drawn on the map contains only the N5 access stair');
assert.equal(centerline.at(-1)[1],-42,'No catwalk continues across the roof');
assert.deepEqual(roofPlan.mainOutline,outer[2],'Main roof follows the existing upper-floor perimeter');
const expectedOutline=[[100,102],[133.92,102],[133.92,135.12],[168.9,135.12],
 [168.9,175.60],[206,175.60],[206,258.40],[169.96,286],[100,219.76]];
assert.equal(glassOutline.length,expectedOutline.length,'The aerial outline has two shoulders and a pointed south end');
glassOutline.forEach((p,i)=>p.forEach((value,k)=>close(value,expectedOutline[i][k])));
const n5Height=roofAccess.height,overlookHeight=roofSkylight.height;
const up=(northStair.center+northStair.west)/2;
const mayToStairs=[[116,83],[116,-37],[up,-37],[up,-51],[up,-78.8],[centerline[0][0],-78.8]];
const ontoGlass=[[159.5,90],[116,90],[116,114],[116,160],[160,205],roofSkylight.p];
const toView=[...mayToStairs,...centerline.slice(1),...ontoGlass];
for(const early of [true,false]){
 close(walk(toView,2*RISE,early),overlookHeight);
 close(walk(toView.slice().reverse(),overlookHeight,early),2*RISE);
 const fromGarage=[[159.5,-105],...centerline,...ontoGlass];
 close(walk(fromGarage,n5Height,early),overlookHeight);
 close(walk(fromGarage.slice().reverse(),overlookHeight,early),n5Height);
 // Cross each of the three widths, both shoulders, and the pointed end. The
 // endpoints are on flat roof and the path crosses the real glazing sill.
 for(const z of [110,125,145,165,190,220,250,275]){
  const path=[[90,z],[218,z]];
  close(walk(path,levels.main,early),levels.main);
  close(walk(path.slice().reverse(),levels.main,early),levels.main);
 }
 for(const path of [[[116,90],[116,300]],[[160,90],[160,300]],[[190,90],[190,300]],
  [[128,128],[143,143]],[[161,168],[176,183]],[[94,213],[106,231]]]){
  const start=roofSurfaceHeight(...path[0]),end=roofSurfaceHeight(...path.at(-1));
  close(walk(path,start,early),end);close(walk(path.slice().reverse(),end,early),start);
 }
 // The movement resolver must use the exact faceted surface at vertices and
 // triangle interiors, including those close to the reentrant shoulders.
 for(const face of skylightTriangles){
  for(const [x,z,h] of [...face,face[0].map((v,i)=>(v+face[1][i]+face[2][i])/3)]){
   close(heightAt(x,z,h,0,early),h);
  }
 }
 // A broad roof circuit covers May Co., both sides of the mall, the low
 // Robinson's junction treads and the south anchor, far beyond the old path.
 const circuit=[[159.5,-42],[205,-35],[205,55],[227,100],[230,145],[273,200],[273,407],[273,435],[290,488],[65,488],[65,435],[112,435],[118,410],[110,390],[53,215],[18,95],[14,64],[-6,49],[-6,-35],[159.5,-35],[159.5,-42]];
 close(walk(circuit,levels.may,early),levels.may);
 close(walk(circuit.slice().reverse(),levels.may,early),levels.may);
 const toKeepsake=[roofSkylight.p,[90,roofSkylight.p[1]],[90,roofServiceLanding.p[1]],roofServiceLanding.p];
 close(walk(toKeepsake,overlookHeight,early),levels.main);
 close(walk(toKeepsake.slice().reverse(),levels.main,early),overlookHeight);
 assert.equal(heightAt(...roofServiceLanding.target,levels.main,0,early),null,'The small cabinet remains solid');
 assert.equal(heightAt(302,480,levels.robinsons,0,early),null,'Cannot step off the Robinson’s roof');
 assert.equal(heightAt(-18,10,levels.may,0,early),null,'Cannot step off May Co.');
 assert.equal(heightAt(282.2,300,levels.main,0,early),null,'Cannot step off the mall roof');
 const accessibleSlope=heightAt(159.5,-68,12.9,0,early);
 assert(typeof accessibleSlope==='number'&&heightAt(149,-68,accessibleSlope,0,early)===null,'Access stair retains its outside boundary');
}
assert(atRoofKeepsake(...roofServiceLanding.p,levels.main));
assert(!atRoofKeepsake(...roofServiceLanding.p,2*RISE));
assert(!atRoofKeepsake(...roofSkylight.p,overlookHeight));
assert.equal(isOnMallRoof(...roofSkylight.p,overlookHeight),true);
assert.equal(isOnMallRoof(...roofSkylight.p,2*RISE),false);
assert.equal(isOnMallRoof(200,-100,n5Height),false);
console.log('Roof circulation passed: Level 3 and N5 stairs, complete roof circuit, full-width and end-to-end skylight crossings, exact glazing elevations, Robinson’s connection, keepsake, and safe perimeter in both original mall eras.');
