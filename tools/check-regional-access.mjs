// Exercise complete new ground routes through the actual controller and scene.
import assert from 'node:assert/strict';
import * as T from '../dist/vendor/three.module.min.js';
import {SCALE,world,grid,heightAt} from '../dist/plan.mjs';
import {regionalAccessRoads,regionalRiverBridges,regionalAccessHeight,regionalAccessSolids,regionalAccessReservedAt} from '../dist/regional-access-plan.mjs';
import {freewayVehiclePassages,freewayDeck,freewayDeckHeight,freewayVehicleHeight,freewayPassageCeiling,westPoint} from '../dist/freeway-plan.mjs';
import {pointNearRiver} from '../dist/regional-roads-plan.mjs';
import {basinLakes,basinLandingClearances,basinInsideRect} from '../dist/sepulveda-basin-plan.mjs';
import {vanNuysAirport} from '../dist/van-nuys-airport-plan.mjs';
import {createDriveState,fleetHomes,advanceCar} from '../dist/driving.mjs';
import {worldDamage} from '../dist/world-damage.mjs';

const dt=1/60,clear=()=>false,near=(a,b,message)=>assert(Number.isFinite(a)&&Math.abs(a-b)<.04,`${message}: ${a} / ${b}`);
const coupe=fleetHomes[0],optimus=fleetHomes.find(h=>h.id==='optimus-prime');
const truck={...optimus,id:'access-clearance-probe',profile:'access-clearance-probe',name:'Tall truck',power:null};
let drives=0,frames=0,walking=0,clearanceRays=0,floorRays=0;
assert.equal(regionalRiverBridges.length,3);assert.equal(freewayVehiclePassages.length,3);
assert(truck.body.height>=3.9&&truck.body.halfLength>=6.5,'Probe retains the complete tall, long truck body');
function straight(home,a,b,era){
 const dx=b[0]-a[0],dz=b[1]-a[1],length=Math.hypot(dx,dz),modern=era==='modern';
 const car=createDriveState({...home,p:a,y:0,yaw:Math.atan2(dx,-dz)});
 let progress=0,stalled=0;
 for(let frame=0;frame<6000&&progress<length-1;frame++){
  advanceCar(car,{forward:car.speed<11,brake:car.speed>13},dt,era==='brick',clear,false,modern);frames++;
  assert([car.x,car.z,car.y,car.speed].every(Number.isFinite),'Controller remains finite');
  assert(!car.airborne,'A road connector must not require jumping');
  progress=((car.x-a[0])*dx+(car.z-a[1])*dz)/length;
  stalled=car.speed===0?stalled+1:0;
  assert(stalled<20,`${era} ${home.name} stalled on ${a} to ${b} at ${car.x},${car.z},${car.y}`);
 }
 assert(progress>=length-1,`${era} ${home.name} did not finish ${a} to ${b}`);
 assert(Math.abs(car.y)<.20,'Routes remain on the ground with no elevator effect');
 drives++;return car;
}
for(const era of ['brick','photo','modern']){
 worldDamage.setEra(era);worldDamage.restoreCurrentEra();
 for(const road of regionalAccessRoads)for(let i=1;i<road.points.length;i++){
  const a=road.points[i-1],b=road.points[i];
  for(const home of [coupe,truck]){straight(home,a,b,era);straight(home,b,a,era)}
  const dx=b[0]-a[0],dz=b[1]-a[1],length=Math.hypot(dx,dz),n=Math.ceil(length/3);
  for(let j=0;j<=n;j++)for(const side of [-15,0,15]){
   const x=a[0]+dx*j/n-dz/length*side,z=a[1]+dz*j/n+dx/length*side;
   near(heightAt(x,z,0,0,era==='brick',era==='modern'),0,`${era} walkable access ${road.id} at ${x},${z}`);walking++;
  }
 }
 for(const passage of freewayVehiclePassages){
  const center=westPoint([(freewayDeck.west+freewayDeck.east)/2,passage.z]);
  assert(freewayPassageCeiling(...center)>4.7,'Actual slab clearance permits ordinary trucks');
  assert.equal(freewayVehicleHeight(...center,0,4.85),null,'Overheight vehicles cannot pass through the retained ceiling');
  for(const local of [freewayDeck.west+22,freewayDeck.east-22]){
   const p=westPoint([local,passage.z]);near(freewayVehicleHeight(...p,freewayDeckHeight(passage.z),1.55),freewayDeckHeight(passage.z),'405 traffic stays supported above new portal');
  }
 }
 for(const bridge of regionalRiverBridges){
  const [w,n,e,s]=bridge.bounds,p=[(w+e)/2,(n+s)/2];
  assert(pointNearRiver(...p),bridge.name+' spans the actual river channel');
  near(regionalAccessHeight(...p,0),0,'Bridge deck supports the river crossing');
 }
}
// The northern approach reaches the airport's west entrance without crossing
// its buildings or runway. The lake water remains clear of new roads.
for(const [label,bounds] of [['airport runway',vanNuysAirport.runway.bounds],...vanNuysAirport.buildings.map(b=>[b.id,b.bounds]),...basinLakes.map(l=>[l.name,l.bounds])]){
 for(let z=bounds[1];z<=bounds[3];z+=12)for(let x=bounds[0];x<=bounds[2];x+=12)
  assert(!regionalAccessReservedAt(x,z,2),'New roads avoid '+label);
}
// A flat connector can cross a jump's landing lawn, but its guardrails cannot.
for(const solid of regionalAccessSolids)for(const bounds of basinLandingClearances){
 const [w,n,e,s]=solid.bounds;
 assert(![[w,n],[e,n],[w,s],[e,s]].some(p=>basinInsideRect(...p,bounds,2)),'Bridge rail blocks a dam landing');
}
// Every physical railing remains a real obstacle beside the open lane.
for(const solid of regionalAccessSolids){
 const [w,n,e,s]=solid.bounds;assert.equal(regionalAccessHeight((w+e)/2,(n+s)/2,0),null,'Bridge rail blocks walking off the span');
}

// Build the production geometry. Rays catch a visible retained wall, tree or
// support column that a permissive road-height lookup could otherwise hide.
const no=()=>{},gradient=()=>({addColorStop:no});
globalThis.document={
 createElement:tag=>{
  assert.equal(tag,'canvas');const canvas={width:0,height:0};
  const state={canvas,createLinearGradient:gradient,createRadialGradient:gradient,
   createImageData:(w,h)=>({width:w,height:h,data:new Uint8ClampedArray(w*h*4)}),
   measureText:t=>({width:String(t).length*16,actualBoundingBoxAscent:73,actualBoundingBoxDescent:0})};
  const context=new Proxy(state,{get:(o,k)=>k in o?o[k]:no,set:(o,k,v)=>(o[k]=v,true)});
  canvas.getContext=()=>context;return canvas;
 },createElementNS:(_ns,tag)=>({addEventListener:no,removeEventListener:no})
};
const {buildMall}=await import('../dist/architecture.mjs');
const scene=new T.Group(),mall=buildMall(scene),ray=new T.Raycaster();
const v=(p,y)=>{const [x,z]=world(p);return new T.Vector3(x,y,z)};
for(const era of ['brick','photo','modern']){
 mall.setModern(era==='modern');mall.setFinish(era==='photo');scene.updateMatrixWorld(true);
 const meshes=[];scene.traverseVisible(n=>{if(n.isMesh&&!(n.material?.transparent&&n.material?.opacity<.5))meshes.push(n)});
 for(const road of regionalAccessRoads)for(let i=1;i<road.points.length;i++){
  const a=road.points[i-1],b=road.points[i],dx=b[0]-a[0],dz=b[1]-a[1],length=Math.hypot(dx,dz),normal=[-dz/length,dx/length];
  const edge=road.halfWidth*SCALE-.55;
  for(const side of [-edge,-2.1,0,2.1,edge])for(const height of [.40,1.6,3.95]){
   const pa=a.map((q,k)=>q+normal[k]*side/SCALE),pb=b.map((q,k)=>q+normal[k]*side/SCALE);
   const from=v(pa,height),to=v(pb,height),direction=to.sub(from),distance=direction.length();
   ray.set(from,direction.normalize());ray.near=.04;ray.far=distance-.04;
   const hit=ray.intersectObjects(meshes,false)[0];
   assert(!hit,`${era} ${road.id} visible obstruction ${hit?.object.material?.name} at grid${hit&&grid([hit.point.x,hit.point.z])}, ${hit?.distance?.toFixed(2)}m along ${a} to ${b}, side${side},height${height}`);clearanceRays++;
  }
  const samples=Math.ceil(length/28);
  for(let j=1;j<samples;j++){
   const p=[a[0]+dx*j/samples,a[1]+dz*j/samples];ray.set(v(p,2),new T.Vector3(0,-1,0));ray.near=0;ray.far=2.3;
   const hit=ray.intersectObjects(meshes,false)[0];assert(hit&&Math.abs(hit.point.y-.012)<.035,`${era} ${road.id} rendered road supports ${p}`);floorRays++;
  }
 }
}
console.log(JSON.stringify({drives,frames,walking,clearanceRays,floorRays}));
console.log('Regional access passed: three usable river bridges and three clear vehicle tunnels, complete roads and relocated airport approach in both directions with coupe and tall truck, actual rendered floor and body clearance, bridge rails, retained freeway decks, and protected lakes and airport.');
