import assert from 'node:assert/strict';
import * as T from '../dist/vendor/three.module.min.js';
import {SCALE,heightAt} from '../dist/plan.mjs';
import {regionalBounds,regionalRoads,pointNearRiver} from '../dist/regional-roads-plan.mjs';
import {basinBounds,basinRoads,futureAirportParcel} from '../dist/sepulveda-basin-plan.mjs';
import {northRetailSites} from '../dist/north-retail-plan.mjs';
import {fireStationPlan} from '../dist/fire-station-plan.mjs';
import {sceneryBuildingBounds} from '../dist/district-scenery.mjs';
import {neighborhoodBuildings} from '../dist/neighborhood-infill-plan.mjs';
import {distantBuildings} from '../dist/distant-neighborhood.mjs';
import {vanNuysAirport as site,airportLocalLayout,airportOffset,airportPlanePoint,airportGroundBlocked,airportFlightHeight,airportCeiling,airportSolidsAt} from '../dist/van-nuys-airport-plan.mjs';
import {buildVanNuysAirport} from '../dist/van-nuys-airport.mjs';
import {airwolfHome} from '../dist/airwolf-plan.mjs';
import {createDriveState,fleetHomes,carContains,carBody,advanceCar,carExitPoint} from '../dist/driving.mjs';
import {regionalAccessRoads} from '../dist/regional-access-plan.mjs';
import {baseFlightSolidHeight} from '../dist/delorean-flight.mjs';
import {worldDamage} from '../dist/world-damage.mjs';

const overlap=(a,b)=>a[0]<b[2]&&a[2]>b[0]&&a[1]<b[3]&&a[3]>b[1];
assert(site.bounds[0]>regionalBounds[0]&&site.bounds[1]>regionalBounds[1]&&site.bounds[2]<regionalBounds[2]&&site.bounds[3]<regionalBounds[3]);
assert(site.bounds[0]>=futureAirportParcel[0]&&site.bounds[1]>=futureAirportParcel[1]&&site.bounds[2]<=futureAirportParcel[2]&&site.bounds[3]<=futureAirportParcel[3],'The complete airport occupies its compact western reservation');
assert(site.bounds[3]<basinBounds[1],'The airport remains north of the recreation area');
assert(site.bounds[3]<Math.min(...regionalRoads.find(r=>r.id==='us101').points.map(p=>p[1])),'The airport remains north of US 101');
assert(Math.abs((site.bounds[0]+site.bounds[2])/2+1060)<100,'The airport is aligned generally north of Hayvenhurst');
assert.deepEqual([site.bounds[2]-site.bounds[0],site.bounds[3]-site.bounds[1],site.runway.width],[760,550,22],'Relocation preserves the complete airport and runway dimensions');
const costco=northRetailSites.find(s=>s.id==='costco');
assert(Math.abs((site.bounds[1]+site.bounds[3]-costco.building[1]-costco.building[3])/2)*SCALE<10,'Airport stays within ten metres of Costco’s latitude, with its full grounds clear of the river');
assert.deepEqual(airportOffset,[-2055,-535]);
assert.deepEqual(site.airwolfPad,airportLocalLayout.airwolfPad.map((n,i)=>n+airportOffset[i]),'Airwolf keeps its original spot relative to the runway');
const excludedAirportParts=[site.runway.bounds,...site.buildings.map(b=>b.bounds),...site.planeFootprints.map(p=>[Math.min(...p.map(v=>v[0])),Math.min(...p.map(v=>v[1])),Math.max(...p.map(v=>v[0])),Math.max(...p.map(v=>v[1]))])];
for(const road of basinRoads)for(let i=1;i<road.points.length;i++){
 const a=road.points[i-1],b=road.points[i],count=Math.ceil(Math.hypot(b[0]-a[0],b[1]-a[1])/8);
 for(let j=0;j<=count;j++){
  const x=a[0]+(b[0]-a[0])*j/count,z=a[1]+(b[1]-a[1])*j/count,h=road.halfWidth;
  assert(excludedAirportParts.every(bounds=>!overlap(bounds,[x-h,z-h,x+h,z+h])),'A basin road crosses the relocated airport');
 }
}
for(const b of [fireStationPlan.bounds,...sceneryBuildingBounds,...neighborhoodBuildings.map(b=>b.bounds),...distantBuildings.map(b=>b.bounds)])assert(!overlap(site.bounds,b),'Existing regional scenery must remain clear of the airport');
for(const road of regionalRoads)for(const [x,z] of road.points)assert(!overlap(site.bounds,[x-road.halfWidth,z-road.halfWidth,x+road.halfWidth,z+road.halfWidth]));
for(const p of site.outline)assert(!pointNearRiver(...p));
assert.equal(site.planes.length,2);assert.equal(site.hangars.length,2);
assert.equal(airportSolidsAt(0,0),airportSolidsAt(200,200),'Global movement queries should reuse the broad-phase empty value');
assert(Object.isFrozen(airportSolidsAt(0,0)));
assert.equal(airportSolidsAt(740,-1130).length,0,'The former northeast terminal must not retain an airport collider');
assert.equal(airportSolidsAt(-1315,-3130).length,0,'The former far-north terminal must not retain an airport collider');

const scene=new T.Scene(),labels=[],up=new T.Vector3(0,1,0),down=new T.Vector3(0,-1,0);
const at=(p,y)=>new T.Vector3(p[0]*SCALE,y,p[1]*SCALE);
function add(g,m,p=new T.Vector3(),q=new T.Quaternion(),s=new T.Vector3(1,1,1)){
 const mesh=new T.Mesh(g.clone(),m);mesh.position.copy(p);mesh.quaternion.copy(q);mesh.scale.copy(s);scene.add(mesh);return mesh;
}
const material=(name,color,extra={})=>{const m=new T.MeshStandardMaterial({color,...extra});m.name=name;return m};
function box(p,y,w,h,d,m,yaw=0){const g=new T.BoxGeometry(w,h,d);add(g,m,at(p,y),new T.Quaternion().setFromAxisAngle(up,yaw));g.dispose()}
function cylinder(p,y,r,h,m){const g=new T.CylinderGeometry(r,r,h,10);add(g,m,at(p,y));g.dispose()}
function panel(a,b,y,h,d,m){const dx=(b[0]-a[0])*SCALE,dz=(b[1]-a[1])*SCALE;box([(a[0]+b[0])/2,(a[1]+b[1])/2],y,Math.hypot(dx,dz),h,d,m,-Math.atan2(dz,dx))}
function beam(a,ay,b,by,r,m){const p=at(a,ay),q=at(b,by),d=q.clone().sub(p),g=new T.CylinderGeometry(r,r,d.length(),8);add(g,m,p.add(q).multiplyScalar(.5),new T.Quaternion().setFromUnitVectors(up,d.normalize()));g.dispose()}
function shape(poly,holes,y,m){const points=p=>p.map(([x,z])=>new T.Vector2(x*SCALE,-z*SCALE)),s=new T.Shape(points(poly));s.holes=holes.map(p=>new T.Path(points(p)));const g=new T.ShapeGeometry(s);g.rotateX(-Math.PI/2);add(g,m,new T.Vector3(0,y,0));g.dispose()}
function quad(points,m){const vertices=[];for(const i of points.length===3?[0,1,2]:[0,1,2,0,2,3])vertices.push(...points[i].toArray());const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(vertices,3));g.computeVertexNormals();add(g,m);g.dispose()}
function canvasMap(width,height,draw){const ctx=new Proxy({fillText:text=>labels.push(text)},{get:(o,k)=>o[k]||(()=>{}),set:()=>true});draw(ctx,width,height);return new T.CanvasTexture({width,height})}
const snowCaps=material('test snow caps',0xffffff,{side:T.DoubleSide});
buildVanNuysAirport({material,box,panel,beam,cylinder,shape,quad,add,at,canvasMap,snowCaps});scene.updateMatrixWorld(true);
const ordinary=scene.children.filter(m=>m.material!==snowCaps),ray=new T.Raycaster();
function cast(p,y,direction=down,far=30,objects=ordinary){ray.set(at(p,y),direction);ray.near=0;ray.far=far;return ray.intersectObjects(objects,false)}
function samples(path,spacing=.3){const result=[];for(let i=1;i<path.length;i++){
 const a=path[i-1],b=path[i],n=Math.ceil(Math.hypot(b[0]-a[0],b[1]-a[1])*SCALE/spacing);
 for(let j=0;j<=n;j++)result.push(a.map((v,k)=>v+(b[k]-v)*j/n));
}return result}

// Use the model itself to verify uninterrupted pavement and headroom. The
// northern taxi route avoids the helicopter even while it occupies its pad.
let routeSamples=0;
const parkedWolf=createDriveState(airwolfHome),route=samples(site.driveRoute);
const entrancePavingStart=Math.min(...site.accessOutline.map(p=>p[0]));
for(const p of route){
 assert(!airportGroundBlocked(...p));assert(!carContains(parkedWolf,...p,0));
 if(p[0]>entrancePavingStart+1){const hit=cast(p,1.64)[0];assert(hit&&hit.point.y>=.035&&hit.point.y<.08,'Missing visible airport paving at '+p+': '+hit?.point.y)}
 assert(!cast(p,1.64,up,4)[0],'Taxi route has an overhead obstruction at '+p);
 for(const era of ['brick','photo','modern']){
  worldDamage.setEra(era);assert(Number.isFinite(heightAt(...p,0,0,era==='brick',era==='modern')),'Production walking route blocked in '+era+' at '+p);
 }
 routeSamples++;
}
for(const stop of site.stops)for(const era of ['brick','photo','modern']){
 worldDamage.setEra(era);assert(Number.isFinite(heightAt(...stop.p,stop.height,0,era==='brick',era==='modern')),'Airport bookmark is inaccessible');
}
for(let r=0;r<site.helipadRadius;r+=1.5)for(let i=0;i<32;i++){
 const a=i*Math.PI/16,p=[site.airwolfPad[0]+Math.cos(a)*r/SCALE,site.airwolfPad[1]+Math.sin(a)*r/SCALE];
 assert(!airportGroundBlocked(...p,0,4),'The helicopter pad must be clear before adding the vehicle');
 assert.equal(airportFlightHeight(...p),undefined);
}

// Test full-width runway navigation, including an unobstructed ground-to-sky
// column. Fixed aircraft are parked on the apron, outside this corridor.
let runwaySamples=0;
for(let z=site.runway.north+4;z<site.runway.south-4;z+=8)for(const dx of [-9,-4,0,4,9]){
 const p=[site.runway.center+dx/SCALE,z];
 assert(!airportGroundBlocked(...p,0,4));assert.equal(airportFlightHeight(...p),undefined);
 assert(cast(p,1.64)[0]?.point.y>=.035);assert(!cast(p,.2,up,20)[0]);runwaySamples++;
}
const center=b=>[(b[0]+b[2])/2,(b[1]+b[3])/2];
const blockingPoints=[...site.hangars.map(h=>center(h.bounds)),center(site.terminal.bounds),center(site.tower.base),site.windsock.p,...site.entranceSign.posts];
for(const p of blockingPoints)assert(airportGroundBlocked(...p),'Visible airport obstruction needs a ground collider');
for(const p of site.planes){
 const wingPoint=airportPlanePoint(p,4,(p.wing.n+p.wing.s)/2),hit=cast(wingPoint,.2,up,4)[0];
 assert(hit&&Math.abs(hit.point.y-p.wing.bottom)<.015,'Wing underside disagrees with its collider');
 assert.equal(airportCeiling(...wingPoint),p.wing.bottom);
 assert.equal(airportGroundBlocked(...wingPoint,0,1.64),p.twin,'Only the high wing leaves pedestrian headroom');
 assert(airportGroundBlocked(...wingPoint,0,3.7),'Tall vehicles cannot pass through a parked wing');
 assert(airportGroundBlocked(...airportPlanePoint(p,0,0)), 'The aircraft fuselage must be solid');
 for(const sign of [-1,1])assert(airportGroundBlocked(...airportPlanePoint(p,sign*1.08,1.13),0,.7),'Landing gear needs a low obstacle');
}

// Dense actual-model rays catch thin wing, fin, gear, propeller and roof pieces
// that a point at the fuselage center alone would never exercise.
let solidSamples=0;
const highMeshes=ordinary.filter(m=>new T.Box3().setFromObject(m).max.y>.19);
for(const p of site.planes)for(let u=-p.wing.w-.15;u<=p.wing.w+.15;u+=.19)for(let v=p.fuselage.n-.3;v<=p.fuselage.s+.3;v+=.19){
 const pt=airportPlanePoint(p,u,v),hit=cast(pt,13,down,14,highMeshes)[0];
 if(!hit||hit.point.y<.19)continue;
 const top=airportFlightHeight(...pt);assert(top!==undefined&&top>=hit.point.y-.025,'Aircraft collider misses visible top at '+p.id+' '+[u,v]+': '+top+' / '+hit.point.y);
 assert(airportGroundBlocked(...pt,hit.point.y-.03,.06),'Aircraft surface lies outside its vertical solid interval');solidSamples++;
}
for(const bounds of [...site.hangars.map(h=>h.bounds),site.terminal.bounds,site.tower.roof]){
 for(let x=bounds[0]+1;x<bounds[2];x+=5)for(let z=bounds[1]+1;z<bounds[3];z+=5){
  const hit=cast([x,z],15)[0],top=airportFlightHeight(x,z);assert(hit&&top>=hit.point.y-.025,'Airport roof collision is below the roof');
  assert(Math.abs(baseFlightSolidHeight(x,z,false)-top)<.08,'Production flight ignores airport architecture');solidSamples++;
 }
}
for(const title of ['VAN NUYS AIRPORT','GENERAL AVIATION','HANGAR 1','HANGAR 2'])assert(labels.includes(title));
for(const sign of ordinary.filter(m=>m.material.name.endsWith('lettering'))){
 const center=new T.Box3().setFromObject(sign).getCenter(new T.Vector3()),normal=new T.Vector3(0,0,1).transformDirection(sign.matrixWorld);
 ray.set(center.clone().addScaledVector(normal,3),normal.clone().negate());ray.near=0;ray.far=3.01;
 assert.equal(ray.intersectObjects(ordinary,false)[0]?.object,sign,'Airport sign is hidden by its backing or facing inward');
}
const triangles=ordinary.reduce((n,m)=>n+(m.geometry.index?m.geometry.index.count:m.geometry.attributes.position.count)/3,0);
assert(triangles<20000,'Simple scenery must remain modest in size');
assert.equal(new Set(ordinary.map(m=>m.material.map).filter(Boolean)).size,3,'Only three shared sign canvases are needed');
assert.equal(scene.children.filter(m=>m.material===snowCaps).length,6,'Hangars, terminal and tower need shared Christmas roof caps');

// Drive an ordinary car through the live resolver, including both airport
// entrance turns, the taxiway and the full runway, with Airwolf still parked.
worldDamage.setEra('photo');const car=createDriveState({p:site.driveRoute[0],y:-.11,yaw:Math.PI/2,profile:'coupe'}),path=samples(site.driveRoute,.4),tick=1/60;
const blocked=(x,z,h)=>carContains(parkedWolf,x,z,h);let nearest=0;
for(let frame=0;frame<11000&&nearest<path.length-3;frame++){
 let best=Infinity;for(let j=nearest;j<Math.min(path.length,nearest+24);j++){
  const d=Math.hypot(path[j][0]-car.x,path[j][1]-car.z);if(d<best){best=d;nearest=j}
 }
 const target=path[Math.min(path.length-1,nearest+9)],dx=target[0]-car.x,dz=target[1]-car.z,wanted=Math.atan2(dx,-dz),error=Math.atan2(Math.sin(wanted-car.yaw),Math.cos(wanted-car.yaw));
 const curvature=2*Math.sin(error)/Math.max(.001,Math.hypot(dx,dz)*SCALE),lock=.65-.39*Math.min(1,Math.abs(car.speed)/18),turn=Math.atan(carBody(car).wheelbase*curvature)/lock;
 advanceCar(car,{forward:car.speed<3.2,brake:car.speed>3.7,right:Math.max(0,Math.min(1,turn)),left:Math.max(0,Math.min(1,-turn))},tick,false,blocked,false,false);
}
assert(nearest>=path.length-3,'Live vehicle could not reach the end of the runway: '+nearest+' / '+path.length+' at '+[car.x,car.z]);
for(let i=0;i<100;i++)advanceCar(car,{brake:true},tick,false,blocked,false,false);
assert.equal(car.speed,0);assert(carExitPoint(car,false,blocked,false,false),'Driver cannot exit after stopping on the runway');
// Keep the same complete vehicle through the approach's new corners. These
// trips catch a turn that separate straight-segment starts can miss.
const approach=regionalAccessRoads.find(r=>r.id==='airport-approach').points;
const ordinaryTruck={...fleetHomes.find(h=>h.id==='optimus-prime'),id:'airport-clearance-truck',profile:'airport-clearance-truck',power:null};
let approachTrips=0,approachFrames=0;
for(const era of ['brick','photo','modern'])for(const home of [fleetHomes[0],ordinaryTruck])for(const reverse of [false,true]){
 worldDamage.setEra(era);worldDamage.restoreCurrentEra();
 const path=samples(reverse?[...approach].reverse():approach,.4),a=path[0],b=path[1];
 const state=createDriveState({...home,p:a,y:0,yaw:Math.atan2(b[0]-a[0],a[1]-b[1])});
 let closest=0,stalled=0;
 for(let frame=0;frame<18000&&closest<path.length-3;frame++){
  let best=Infinity;for(let j=closest;j<Math.min(path.length,closest+40);j++){
   const distance=Math.hypot(path[j][0]-state.x,path[j][1]-state.z);if(distance<best){best=distance;closest=j}
  }
  const target=path[Math.min(path.length-1,closest+(home===ordinaryTruck?16:10))];
  const dx=target[0]-state.x,dz=target[1]-state.z,wanted=Math.atan2(dx,-dz),error=Math.atan2(Math.sin(wanted-state.yaw),Math.cos(wanted-state.yaw));
  const curvature=2*Math.sin(error)/Math.max(.001,Math.hypot(dx,dz)*SCALE),lock=.65-.39*Math.min(1,Math.abs(state.speed)/18),turn=Math.atan(carBody(state).wheelbase*curvature)/lock;
  advanceCar(state,{forward:state.speed<3.2,brake:state.speed>3.7,right:Math.max(0,Math.min(1,turn)),left:Math.max(0,Math.min(1,-turn))},tick,era==='brick',blocked,false,era==='modern');
  approachFrames++;stalled=state.speed===0?stalled+1:0;
  assert(stalled<25,`${era} ${home.name} stalls on the ${reverse?'outbound':'inbound'} airport approach at ${state.x},${state.z}`);
  assert(!state.airborne&&Math.abs(state.y)<.2,'The airport approach remains a continuous ground drive');
 }
 assert(closest>=path.length-3,`${era} ${home.name} cannot complete the ${reverse?'outbound':'inbound'} airport approach`);
 approachTrips++;
}
console.log(`Van Nuys Airport passed: ${routeSamples} paved access samples in three eras, ${runwaySamples} runway columns, ${solidSamples} actual roof/aircraft collision rays, readable signs, clear helipad, ${triangles} triangles, a live parked-Airwolf bypass/taxi/runway drive, and ${approachTrips} uninterrupted coupe/truck approach trips over ${approachFrames} controller frames.`);
