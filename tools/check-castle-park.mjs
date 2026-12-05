import assert from 'node:assert/strict';
import {heightAt,SCALE} from '../dist/plan.mjs';
import {districtBuildings,regionalPlaces} from '../dist/district-plan.mjs';
import {castlePark,castleParkPaths,castleParkProps,castleParkHoles,castleParkStops,castleParkFences,
 insideCastlePark,castleParkVehicleBlocked,castleParkSolidHeight} from '../dist/castle-park-plan.mjs';
import {castleParkPropSpecs} from '../dist/castle-park-prop-specs.mjs';
import {castleArcadeCabinets,castleFeaturedGames,castleArcadeBlocked} from '../dist/castle-arcade-plan.mjs';
import {pointNearRiver,regionalRoads} from '../dist/regional-roads-plan.mjs';
import {onBoulevard} from '../dist/road-grid.mjs';
import {createDriveState,advanceCar,toggleDeLoreanFlight} from '../dist/driving.mjs';
import {flightSolidHeight} from '../dist/delorean-flight.mjs';

const close=(a,b,message)=>assert(Math.abs(a-b)<1e-7,message+': '+a+' versus '+b);
const parkBuilding=districtBuildings.find(b=>b.id==='castle-park');
assert.strictEqual(parkBuilding.bounds,castlePark.castle,'District building shares the castle footprint');
assert.equal(castleParkHoles.length,18,'Three compact six-hole groups');
assert.deepEqual([...new Set(castleParkHoles.map(h=>h.course))],[0,1,2]);
assert.equal(castleParkProps.length,6);
assert(castlePark.castle[2]<463&&castlePark.castle[3]<-550,'Castle is west of Sepulveda, north of the 101');
for(const hole of castleParkHoles)for(const p of hole.poly){
 assert(insideCastlePark(...p),'Hole '+hole.id+' is within the visible grounds');
 assert(!pointNearRiver(...p),'Hole '+hole.id+' clears the river');
}
for(const stop of castleParkStops)assert(regionalPlaces.some(p=>p.id===stop.id),'Region registers '+stop.id);

function samples(a,b,spacing=.6){
 const count=Math.max(1,Math.ceil(Math.hypot(b[0]-a[0],b[1]-a[1])/spacing));
 return Array.from({length:count+1},(_,i)=>[a[0]+(b[0]-a[0])*i/count,a[1]+(b[1]-a[1])*i/count]);
}
let walkingRoutes=0,drivingRoutes=0,reachable=0;
function walk(points,era,label){
 let height=onBoulevard(...points[0])?-.11:0;
 for(let j=1;j<points.length;j++)for(const p of samples(points[j-1],points[j])){
  const next=heightAt(...p,height,0,era==='brick',era==='modern');
  assert.notEqual(next,null,era+' '+label+' blocked at '+p);
  assert(Math.abs(next-height)<.34,era+' '+label+' has a step');height=next;
 }
 walkingRoutes++;
}
const body={halfLength:3.42,halfWidth:1.29,height:1.69,wheelbase:3.55};
function drive(a,b,era,label){
 const dx=b[0]-a[0],dz=b[1]-a[1],length=Math.hypot(dx,dz);
 const car=createDriveState({p:a,y:onBoulevard(...a)?-.11:0,yaw:Math.atan2(dx,-dz),body});
 let stalls=0,old=[car.x,car.z];
 for(let tick=0;tick<1800;tick++){
  if(((car.x-a[0])*dx+(car.z-a[1])*dz)/length>=length-1){drivingRoutes++;return}
  advanceCar(car,{forward:true},1/30,era==='brick',()=>false,false,era==='modern');
  if(Math.hypot(car.x-old[0],car.z-old[1])<1e-8)stalls++;else stalls=0;
  assert(stalls<12,era+' '+label+' stalled at '+[car.x,car.z]);old=[car.x,car.z];
 }
 throw Error(label+' driving timeout');
}

const carRoutes=[
 ['Sepulveda underpass',[480,-365],[480,-640]],
 ['parking entrance',[480,-640],[360,-640]],
 ['west parking aisle',[360,-640],[360,-724]],
 ['north parking aisle',[360,-724],[446,-724]],
 ['east parking aisle',[446,-724],[446,-615]],
 ['parking exit',[446,-615],[480,-615]]
];
for(const era of ['brick','photo','modern']){
 for(const path of castleParkPaths){walk(path.points,era,path.id);walk([...path.points].reverse(),era,path.id+' return')}
 walk([[480,-365],[480,-640],[390,-640],[390,-690],[325,-690],[238,-690],[213,-690]],era,'street to castle and garden');
 for(const [label,a,b] of carRoutes){drive(a,b,era,label);drive(b,a,era,label+' return')}
 for(const p of [[238,-710],[325,-710],[280,-732],[280,-648],...castlePark.turrets.map(t=>t.p)])
  assert.equal(heightAt(...p,0,0,era==='brick',era==='modern'),null,'Physical castle wall blocks '+p);
 for(const p of [castlePark.entrance,castlePark.gardenEntrance,[280,-690]])
  assert.equal(heightAt(...p,0,0,era==='brick',era==='modern'),0,'Open central aisle '+p);
 for(const prop of castleParkProps){
  assert.equal(heightAt(...prop.p,0,0,era==='brick',era==='modern'),null,'Solid '+prop.type);
  close(flightSolidHeight(...prop.p,era==='modern'),castleParkPropSpecs[prop.type].height*prop.scale,'Flight respects '+prop.type);
 }
 const approaching=createDriveState({p:[374,-690],yaw:-Math.PI/2});
 for(let i=0;i<180;i++)advanceCar(approaching,{forward:true},1/30,era==='brick',()=>false,false,era==='modern');
 assert(approaching.x>castlePark.gate.x,'Visible entrance bollards stop a car before the walking route');
 assert.equal(approaching.speed,0,'Vehicle stops at bollards');
 close(flightSolidHeight(280,-690,era==='modern'),castlePark.roofTop,'Castle roof flight height');
 close(flightSolidHeight(325,-732,era==='modern'),7.1,'East turret flight height');
 close(flightSolidHeight(...castlePark.sign.p,era==='modern'),castlePark.sign.height,'Sign flight height');
 close(flightSolidHeight(...castlePark.parkingSign.p,era==='modern'),castlePark.parkingSign.height,'Parking sign flight height');
 assert.equal(heightAt(...castlePark.parkingSign.p,0,0,era==='brick',era==='modern'),null,'Parking sign has a physical panel and posts');
 for(const palm of castlePark.palms){
  assert.equal(heightAt(...palm.p,0,0,era==='brick',era==='modern'),null,'Palm trunk has collision');
  close(flightSolidHeight(...palm.p,era==='modern'),palm.height,'Palm crown flight height');
 }
 close(flightSolidHeight(390,-670,era==='modern'),0,'Clear parking sky');
 const flying=createDriveState({p:[390,-670],yaw:0,profile:'DeLorean'});
 assert(toggleDeLoreanFlight(flying,()=>false,era==='modern').ok,'Can hover in the lot');
 for(let i=0;i<120;i++)advanceCar(flying,{rise:true,riseSpeedScale:3},1/60,era==='brick',()=>false,false,era==='modern');
 assert(flying.y>8,'Can rise over the park');
 assert(toggleDeLoreanFlight(flying,()=>false,era==='modern').ok,'Can land in the lot');
 for(let i=0;i<700&&flying.flightMode!=='drive';i++)advanceCar(flying,{},1/60,era==='brick',()=>false,false,era==='modern');
 assert.equal(flying.flightMode,'drive','Landing finishes in the lot');close(flying.y,0,'Landing returns to parking ground');
}

// Flood the actual pedestrian collision map. Every hole tee, cabinet viewing
// point and featured-game approach must connect to the Sepulveda arrival.
const minX=66,minZ=-782,step=1.5,width=280,height=153;
const cell=(x,z)=>[Math.round((x-minX)/step),Math.round((z-minZ)/step)];
const index=(x,z)=>z*width+x,passable=new Uint8Array(width*height),seen=new Uint8Array(width*height);
for(let z=0;z<height;z++)for(let x=0;x<width;x++)
 passable[index(x,z)]=heightAt(minX+x*step,minZ+z*step,0,0,false,false)!==null?1:0;
const start=cell(374,-690),queue=[start];seen[index(...start)]=1;
for(let head=0;head<queue.length;head++){
 const [x,z]=queue[head];
 for(const [dx,dz] of [[1,0],[-1,0],[0,1],[0,-1]]){
  const a=x+dx,b=z+dz;if(a<0||a>=width||b<0||b>=height)continue;
  const at=index(a,b);if(passable[at]&&!seen[at]){seen[at]=1;queue.push([a,b])}
 }
}
const targets=[...castleParkHoles.map(h=>({id:'hole '+h.id,p:h.tee})),...castleParkStops.map(s=>({id:s.id,p:s.p})),
 ...castleArcadeCabinets.map(c=>({id:c.game.title,p:[c.p[0]+Math.sin(c.yaw)*1.3/SCALE,c.p[1]+Math.cos(c.yaw)*1.3/SCALE]})),
 ...castleFeaturedGames.map(c=>({id:c.id,p:c.approach}))];
for(const target of targets){
 assert.equal(heightAt(...target.p,0,0),0,target.id+' approach is open');
 const [x,z]=cell(...target.p);let connected=false;
 for(let dz=-1;dz<=1;dz++)for(let dx=-1;dx<=1;dx++)if(seen[index(x+dx,z+dz)])connected=true;
 assert(connected,target.id+' connects to the arrival');reachable++;
}
for(const cabinet of castleArcadeCabinets)assert(castleArcadeBlocked(...cabinet.p),'Cabinet body has collision');
for(const edge of castleParkFences){
 const p=edge[0].map((v,i)=>(v+edge[1][i])/2);
 assert(castleParkVehicleBlocked(...p),'Fence blocks vehicles');
 assert(castleParkSolidHeight(...p)>=.95,'Fence participates in aerial collision');
}
assert(castleParkProps.every(prop=>!pointNearRiver(...prop.p)),'All scenery is south of the river');
// The castle and every golf tee remain clear of the elevated road footprints.
for(const p of [castlePark.entrance,castlePark.gardenEntrance,...castleParkHoles.map(h=>h.tee)]){
 for(const road of regionalRoads)for(let i=1;i<road.points.length;i++){
  const a=road.points[i-1],b=road.points[i],dx=b[0]-a[0],dz=b[1]-a[1];
  const t=Math.max(0,Math.min(1,((p[0]-a[0])*dx+(p[1]-a[1])*dz)/(dx*dx+dz*dz)));
  assert(Math.hypot(p[0]-a[0]-t*dx,p[1]-a[1]-t*dz)>road.halfWidth,'Park feature clears '+road.id);
 }
}
console.log(`Castle Park passed: ${walkingRoutes} walking routes, ${drivingRoutes} driving routes, ${reachable} connected stops/greens/cabinets, solid walls and props, both castle doors, river/freeway separation, and safe hover/landing in all three built eras.`);
