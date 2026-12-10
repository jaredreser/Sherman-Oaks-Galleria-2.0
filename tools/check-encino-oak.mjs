import assert from 'node:assert/strict';
import * as T from '../dist/vendor/three.module.min.js';
import {world} from '../dist/plan.mjs';
import {encinoOak as oak,encinoOakTribute as tribute,encinoOakPoint as point,encinoOakLocal as local,
 encinoOakGroundBlocked as blocked,encinoOakVehicleBlocked as vehicleBlocked,encinoOakFlightHeight as flightHeight,
 encinoOakHeight as height,encinoOakReservedAt as reserved} from '../dist/encino-oak-plan.mjs';
import {createEncinoOak} from '../dist/encino-oak.mjs';
import {genestaPark} from '../dist/genesta-park-plan.mjs';
import {venturaCenterZ,onVentura} from '../dist/road-grid.mjs';
import {scatteredHouseGroundBlocked} from '../dist/scattered-houses-plan.mjs';
import {neighborhoodGroundBlocked} from '../dist/neighborhood-infill-plan.mjs';
import {districtPalms,districtPalmSiteClear,districtPalmGroundBlocked} from '../dist/district-palms-plan.mjs';
import {sceneryBuildingBounds} from '../dist/district-scenery.mjs';

const M=.31,eras=['brick','photo','modern','wilderness'];
const existingBlocked=(x,z)=>scatteredHouseGroundBlocked(x,z)||neighborhoodGroundBlocked(x,z)||districtPalmGroundBlocked(x,z)||
 sceneryBuildingBounds.some(([w,n,e,s])=>x>=w&&x<=e&&z>=n&&z<=s);
assert.deepEqual(tribute.eras,eras,'The single landmark discovery is present in every approved era');
assert.equal(tribute.id,'encino-oak');assert.equal(tribute.external,true);
assert(oak.anchor[1]>venturaCenterZ(oak.anchor[0])+40,'The oak is south of Ventura');
assert(genestaPark.anchor[1]<venturaCenterZ(genestaPark.anchor[0])-40,'Genesta Park is opposite, on the north side');
assert(Math.abs(oak.anchor[0]-genestaPark.anchor[0])*M<8,'The tree stays opposite the park, not on a distant block');
assert((oak.anchor[1]-venturaCenterZ(oak.anchor[0])-40)*M-oak.rootRadius>10,'Preserve sidewalk and traffic clearance');
// Native review found this single retained feather palm obscuring the oak's
// front. Move its position only, along the same verge, preserving its identity.
const foregroundPalm=districtPalms.find(t=>t.id==='district-palm-1');
assert(foregroundPalm,'The foreground palm is relocated, not deleted');
assert.deepEqual({...foregroundPalm,p:[-1430,509.14]},
 {id:'district-palm-1',p:[-1430,509.14],zone:'ventura',style:'feather',height:9.323252878448693,
  radius:.22,crown:2.95,yaw:2.014025704643279,tint:1},'The relocated palm retains all original non-position metadata');
assert(Math.hypot(...local(...foregroundPalm.p).map((v,i)=>v-[-18,12.365093292655265][i]))<1e-9,'The palm moves west along its original verge');
assert(districtPalmSiteClear(...foregroundPalm.p),'The new palm site respects existing parcel and road reservations');
assert((foregroundPalm.p[1]-venturaCenterZ(foregroundPalm.p[0])-40)*M>foregroundPalm.crown+1.5,'The moved crown preserves the road and sidewalk');
for(const q of oak.crowns){
 const [u,v]=local(...foregroundPalm.p);
 assert(((q.u-u)/(q.rx+foregroundPalm.crown))**2+((q.v-v)/(q.rz+foregroundPalm.crown))**2>1,
  'The moved palm crown clears every expanded oak canopy ellipse');
}
for(const t of districtPalms)if(t!==foregroundPalm)
 assert(Math.hypot(t.p[0]-foregroundPalm.p[0],t.p[1]-foregroundPalm.p[1])*M>t.crown+foregroundPalm.crown+1,
  'The moved palm does not overlap another retained palm crown');
let palmClearanceSamples=0;
for(let r=0;r<=foregroundPalm.crown+.1;r+=.25)for(let i=0;i<72;i++){
 const q=point(-18+r*Math.cos(i*Math.PI/36),12.365093292655265+r*Math.sin(i*Math.PI/36));
 assert(!onVentura(...q)&&!scatteredHouseGroundBlocked(...q,0,12)&&!neighborhoodGroundBlocked(...q,0,12)&&
  !sceneryBuildingBounds.some(([w,n,e,s])=>q[0]>=w&&q[0]<=e&&q[1]>=n&&q[1]<=s),
  'The entire relocated crown disk clears roads, houses and scenery buildings');palmClearanceSamples++;
}
for(const q of [[0,0],[-10,5],[7,-11],[2.4,14]]){
 const result=local(...point(...q));assert(Math.hypot(result[0]-q[0],result[1]-q[1])<1e-9);
}
let routeSamples=0,laneSamples=0,eraSamples=0;
for(let i=1;i<oak.walkRoute.length;i++){
 const a=oak.walkRoute[i-1],b=oak.walkRoute[i],length=Math.hypot(b[0]-a[0],b[1]-a[1])*M,steps=Math.ceil(length/.20);
 for(let j=0;j<=steps;j++)for(const offset of [-.55,0,.55]){
  const p=[a[0]+(b[0]-a[0])*j/steps+offset/M,a[1]+(b[1]-a[1])*j/steps];
  assert(!existingBlocked(...p),'The approach must not pass through a retained house, palm or building');
  for(const era of eras)assert(!blocked(...p,0,1.64,era),'The approach must stay clear of oak fixtures');routeSamples++;
 }
}
for(let u=-24;u<=24;u+=.6)for(const offset of [-36,0,36]){
 const x=oak.anchor[0]+u/M,z=venturaCenterZ(x)+offset;
 assert(onVentura(x,z));
 for(const era of eras)assert(!vehicleBlocked(x,z,-.11,4.1,era,.9),'Keep the Ventura driving corridor clear');laneSamples++;
}
for(const era of eras){
 assert(blocked(...point(0,0),0,1.64,era)&&vehicleBlocked(...point(0,0),0,1.55,era),'The visible trunk needs collision');
 assert(blocked(...point(0,1.4),1.1,0,era),'The shared visible bark supports point probes in every era');
 assert(!blocked(...point(9,0),0,1.64,era),'The canopy footprint must not become a ground wall');
 assert(!blocked(...point(0,5.6),0,1.64,era),'Retain open space in front of the trunk');
 assert.equal(height(...point(0,0),0,era),null);
 const top=flightHeight(...point(0,0),{era});
 if(era==='modern'){
  assert(top>1.6&&top<1.81,'The modern collision is only the remaining stump');
  assert(!blocked(...point(0,0),2.0,1.64,era),'No invisible old trunk remains above the stump');
  assert.equal(flightHeight(...point(9,0),{era}),undefined,'No old canopy collision survives in the 2000s');
 }else assert(top>20,'The mature tree retains tall flight collision');
 eraSamples+=7;
}
assert(reserved(...oak.anchor)&&!reserved(...point(20,20)),'Wilderness planting clears only the oak footprint');

// Inspect the actual production model with real Three raycasting. Canvas
// painting is stubbed here; native visual review separately checks its pixels.
const ctx=new Proxy({},{get:(o,key)=>o[key]??(()=>{})});
const scene=new T.Scene(),model=createEncinoOak(scene,()=>({getContext:()=>ctx}));
const geometryIds=[],textureIds=new Set();model.group.traverse(o=>{if(o.isMesh){geometryIds.push(o.geometry.uuid);if(o.material.map)textureIds.add(o.material.map.uuid)}});
assert.equal(textureIds.size,1,'Both era signs share a single modest texture');
assert(model.stats.geometryBytes<600000&&model.stats.triangles<7000&&model.stats.meshes<=8,'Keep the landmark lightweight');
const ray=new T.Raycaster(),up=new T.Vector3(0,1,0),[originX,originZ]=world(tribute.p);
const target=new T.Vector3(...tribute.aim).applyAxisAngle(up,tribute.yaw).add(new T.Vector3(originX,0,originZ));
const [readerX,readerZ]=world(oak.readerPoint),eye=new T.Vector3(readerX,1.64,readerZ);
let rayChecks=0;
for(const era of [...eras,'brick','modern','photo']){
 model.setEra(era);scene.updateMatrixWorld(true);
 assert.equal(model.marker.visible,era!=='wilderness');
 assert.equal(model.living.visible,era!=='modern');assert.equal(model.stump.visible,era==='modern');
 const visible=[];scene.traverseVisible(o=>{if(o.isMesh)visible.push(o)});
 ray.set(eye,target.clone().sub(eye).normalize());ray.near=.04;ray.far=eye.distanceTo(target)+.12;
 const hits=ray.intersectObjects(visible,false);assert(hits.length,'The north-side reader aim must hit visible bark in every era');
 assert.equal(hits[0].object.userData.tributeId,'encino-oak');
 ray.set(new T.Vector3(originX,35,originZ),new T.Vector3(0,-1,0));ray.far=40;
 const canopyHits=ray.intersectObjects(visible,false);assert(canopyHits.length);
 const actual=canopyHits[0].point.y;
 if(era==='modern')assert(actual<1.81,'The visible crown and high branches disappear completely');
 else assert(actual>20&&actual<21.3,'The living silhouette is substantially larger than ordinary park oaks');
 assert(Math.abs(actual-flightHeight(...oak.anchor,{era}))<.45,'Flight clearance tracks the actual era geometry');
 rayChecks+=2;
}
const after=[];model.group.traverse(o=>{if(o.isMesh)after.push(o.geometry.uuid)});assert.deepEqual(after,geometryIds,'Changing time reuses geometry');
console.log(JSON.stringify({ok:true,routeSamples,laneSamples,eraSamples,rayChecks,palmClearanceSamples,stats:model.stats,anchor:oak.anchor}));
