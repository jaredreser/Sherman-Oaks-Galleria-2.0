import assert from 'node:assert/strict';
import * as T from '../dist/vendor/three.module.min.js';
import {sepulvedaApartments as site,apartmentReservedAt,apartmentHeight,apartmentGroundBlocked,
 apartmentRoofHeight,apartmentFlightHeight,apartmentCeiling} from '../dist/sepulveda-apartments-plan.mjs';
import {buildSepulvedaApartments} from '../dist/sepulveda-apartments.mjs';
import {buildDistrictPalms} from '../dist/district-palms.mjs';
import {districtPalms,districtPalmSolidHeight} from '../dist/district-palms-plan.mjs';
import {SCALE,heightAt,world} from '../dist/plan.mjs';
import {createDriveState,advanceCar,fleetHomes,toggleVehicleFlight,carExitPoint} from '../dist/driving.mjs';
import {baseFlightSolidHeight} from '../dist/delorean-flight.mjs';
import {groundCameraSolidHeight,cameraStreetFixture} from '../dist/car-camera-clearance.mjs';
import {pointNearRiver,regionalRoadHeight} from '../dist/regional-roads-plan.mjs';
import {fireStationPlan} from '../dist/fire-station-plan.mjs';
import {worldDamage} from '../dist/world-damage.mjs';

const near=(a,b,what,tolerance=.06)=>assert(Number.isFinite(a)&&Math.abs(a-b)<=tolerance,what+': '+a+' versus '+b);
const clear=()=>false,center=b=>[(b[0]+b[2])/2,(b[1]+b[3])/2];
assert(site.bounds[0]>539&&site.bounds[1]>-1008,'Keep the lawn east of Sepulveda and south of the complete college approach');
assert(site.bounds[1]<fireStationPlan.bounds[3]&&site.bounds[3]>fireStationPlan.bounds[1],'Place the apartment frontage across from Station 88');
assert.equal(site.visitorStop.p[0],455,'Full-façade viewpoint remains on the west-side apron');
assert(site.visitorStop.target[0]>site.visitorStop.p[0],'Face east toward the west-facing facade');
for(let x=site.bounds[0];x<=site.bounds[2];x+=5)for(let z=site.bounds[1];z<=site.bounds[3];z+=5){
 assert(!pointNearRiver(x,z),'The apartment parcel overlaps the river');
 assert.equal(regionalRoadHeight(x,z,0),undefined,'The apartment parcel overlaps a freeway');
}
for(const palm of districtPalms)if(apartmentReservedAt(...palm.p,6))
 assert(site.palms.includes(palm),'An old generated palm survives inside the reserved garden');

const scene=new T.Group(),snowGroup=new T.Group(),materials=new Set(),up=new T.Vector3(0,1,0),down=new T.Vector3(0,-1,0);
scene.add(snowGroup);snowGroup.visible=false;
const at=(p,y)=>{const a=world(p);return new T.Vector3(a[0],y,a[1])};
const snow=new T.MeshStandardMaterial({name:'Apartment test snow',color:0xffffff,side:T.DoubleSide});
const material=(name,color,options={})=>{const m=new T.MeshStandardMaterial({name,color,...options});materials.add(m);return m};
function add(g,m,p=new T.Vector3(),q=new T.Quaternion(),s=new T.Vector3(1,1,1)){
 const mesh=new T.Mesh(g.clone(),m);mesh.position.copy(p);mesh.quaternion.copy(q);mesh.scale.copy(s);(m===snow?snowGroup:scene).add(mesh);return mesh;
}
function box(p,y,w,h,d,m,yaw=0){add(new T.BoxGeometry(w,h,d),m,at(p,y),new T.Quaternion().setFromAxisAngle(up,yaw))}
function panel(a,b,y,h,d,m){const dx=(b[0]-a[0])*SCALE,dz=(b[1]-a[1])*SCALE;box([(a[0]+b[0])/2,(a[1]+b[1])/2],y,Math.hypot(dx,dz),h,d,m,-Math.atan2(dz,dx))}
function beam(a,ay,b,by,r,m,rect=false){const p=at(a,ay),q=at(b,by),d=q.clone().sub(p);add(rect?new T.BoxGeometry(r,d.length(),r):new T.CylinderGeometry(r,r,d.length(),10),m,p.add(q).multiplyScalar(.5),new T.Quaternion().setFromUnitVectors(up,d.normalize()))}
function shape(poly,holes,y,m){const pts=p=>p.map(q=>{const a=world(q);return new T.Vector2(a[0],-a[1])}),s=new T.Shape(pts(poly));s.holes=holes.map(p=>new T.Path(pts(p)));const g=new T.ShapeGeometry(s);g.rotateX(-Math.PI/2);add(g,m,new T.Vector3(0,y,0))}
function quad(points,m){const positions=[];for(const i of points.length===3?[0,1,2]:[0,1,2,0,2,3])positions.push(...points[i].toArray());const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(positions,3));g.computeVertexNormals();add(g,m)}
const stats=buildSepulvedaApartments({material,box,panel,beam,shape,quad,add,at,snowCaps:snow});
const palms=buildDistrictPalms({parent:scene,at});scene.updateMatrixWorld(true);
const ray=new T.Raycaster(),visible=o=>{for(let p=o;p;p=p.parent)if(!p.visible)return false;return true};
function cast(p,y,direction,distance){ray.set(at(p,y),direction);ray.near=.001;ray.far=distance;return ray.intersectObject(scene,true).filter(h=>visible(h.object))}
let roofRays=0,wallRays=0,approachRays=0,walkingSamples=0,controllerFrames=0,routes=0,stops=0,landings=0;
for(const x of [584,587,598,609.5,621,632,635])for(const z of [-996,-981,-966,-952,-940,-928,-914,-889,-883]){
 const h=apartmentRoofHeight(x,z);if(h===undefined)continue;
 const hit=cast([x,z],h+2,down,3).find(h=>h.object.material.name?.includes('apartments'));
 assert(hit,'Missing rendered roof at '+[x,z]);near(hit.point.y,h,'Exact shared roof at '+[x,z],.08);roofRays++;
}
for(const x of [578,580,582])for(const z of [-952,-946,-940,-934,-928]){
 const h=apartmentRoofHeight(x,z),hit=cast([x,z],h+1,down,2).find(h=>h.object.material.name?.includes('apartments'));
 assert(hit,'Missing entrance cross-gable');near(hit.point.y,h,'Entrance roof height',.08);roofRays++;
}
for(const [a,b] of [[[575,-967],[590,-967]],[[642,-974],[628,-974]],[[610,-1001],[610,-992]],[[610,-880],[610,-890]]]){
 const delta=at(b,1.5).sub(at(a,1.5)),hit=cast(a,1.5,delta.clone().normalize(),delta.length()).find(h=>h.object.material.name==='Sepulveda apartments warm tan stucco');
 assert(hit,'A solid wall must be rendered');const gx=hit.point.x/SCALE+150,gz=hit.point.z/SCALE+195;
 assert(apartmentGroundBlocked(gx,gz,0),'A visible building wall has no collision');wallRays++;
}
for(const [a,direction,y] of [[[575,-940],new T.Vector3(1,0,0),7.5],[[609.5,-1001],new T.Vector3(0,0,1),7.2],[[609.5,-879],new T.Vector3(0,0,-1),7.2]]){
 const hit=cast(a,y,direction,4).find(h=>h.object.material.name==='Sepulveda apartments warm tan stucco');
 assert(hit,'An outward-facing stucco gable must be visible above the eaves');wallRays++;
}
for(const z of [-942.8,-940,-937.2]){
 const hits=cast([539,z],1.4,new T.Vector3(1,0,0),(589.2-539)*SCALE);
 assert.equal(hits.length,0,'The central approach is visually obstructed at '+z);approachRays++;
}
const ceiling=cast([585,-940],1.64,up,2)[0];assert(ceiling,'Missing real entrance overhang');near(ceiling.point.y,apartmentCeiling(585,-940,0),'Shared entrance headroom',.015);
snowGroup.visible=true;
for(const p of [[609.5,-974],[600,-955],[580,-940]]){
 const h=apartmentRoofHeight(...p),hit=cast(p,h+1,down,2)[0];assert(hit?.object.material===snow);near(hit.point.y,h+.015,'Snow follows pitched roof',.003);
}snowGroup.visible=false;

for(const era of ['brick','photo','modern']){
 worldDamage.setEra(era);const modern=era==='modern',open=era==='brick';
 near(heightAt(...site.visitorStop.p,0,0,open,modern),0,'Clear west-side viewpoint');
 for(let x=539;x<=588;x+=.75)for(const dz of [-2.9,0,2.9]){
  const z=-940+dz,h=heightAt(x,z,0,0,open,modern);
  near(h,x<=539?-.11:0,'Continuous real entrance approach');walkingSamples++;
 }
 for(const p of [[548,-980],[549,-961],[550,-920],[550,-895],[644,-975],[644,-920]]){
  near(heightAt(...p,0,0,open,modern),0,'Open lawn and side yards');walkingSamples++;
 }
 assert.equal(heightAt(587,-967,0,0,open,modern),null,'Actual pedestrian query must block the building');
 assert.equal(heightAt(590.5,-940,0,0,open,modern),null,'The closed entrance has no invented interior');
 for(const p of [[609.5,-975],[622,-975],[580,-940]]){
  const h=apartmentRoofHeight(...p);near(heightAt(...p,h,0,open,modern),h,'Pitched roof supports walkers');
  near(baseFlightSolidHeight(...p,modern),h,'Production aircraft roof');near(groundCameraSolidHeight(...p,modern),h,'Production chase-camera roof');
 }
 for(const palm of site.palms){
  assert.equal(heightAt(...palm.p,0,0,open,modern),null,'A visible palm stem blocks walking');
  assert(apartmentGroundBlocked(...palm.p),'The car support query must include its authored stem');
  near(districtPalmSolidHeight(...palm.p),palm.height,'Flight uses exact trunk height');
  assert(cameraStreetFixture(...palm.p),'The chase camera still ignores slender stems');
 }
 // Complete bodies travel along the road, access street, open lawn and rear
 // yard, in both directions. Production support, steering and braking run.
 for(const body of [undefined,{halfLength:4.7,halfWidth:1.23,height:3.8,wheelbase:5.1}]){
  for(const route of [[[501,-1080],[501,-865]],[[501,-1030],[740,-1030]],[[548,-1003],[548,-872]],[[645,-1003],[645,-872]]])for(const reverse of [false,true]){
   const [a,b]=reverse?[route[1],route[0]]:route,yaw=Math.atan2(b[0]-a[0],a[1]-b[1]);
   const car=createDriveState({p:a,y:heightAt(...a,0,0,open,modern),yaw,profile:body?'truck':'coupe',...(body?{body}:{})});
   let best=Infinity;
   for(let i=0;i<950&&best>2;i++){
    advanceCar(car,{forward:true},1/60,open,clear,false,modern);controllerFrames++;
    best=Math.min(best,Math.hypot(car.x-b[0],car.z-b[1])*SCALE);
   }
   assert(best<=2,'Blocked full-body route '+era+' '+JSON.stringify({body:!!body,a,b,best}));
   car.speed=0;assert(carExitPoint(car,open,clear,false,modern),'Cannot get out on clear ground');routes++;
  }
 }
 for(const [p,label,maxX] of [[[545,-967],'visible facade',580],[[539,-982],'visible palm stem',555.2],[[546,-940],'closed recessed door',584]]){
  const car=createDriveState({p,yaw:Math.PI/2,profile:'coupe'});
  for(let i=0;i<240;i++){advanceCar(car,{forward:true},1/60,open,clear,false,modern);controllerFrames++}
  assert.equal(car.speed,0,'The car must stop at '+label);assert(car.x<maxX,'Car passed through '+label+' at '+car.x);
  const stoppedX=car.x;for(let i=0;i<180;i++){advanceCar(car,{reverse:true},1/60,open,clear,false,modern);controllerFrames++}
  assert(car.x<stoppedX-8,'The car cannot reverse clear of '+label);stops++;
 }
 const tall=createDriveState({p:[545,-940],yaw:Math.PI/2,profile:'truck',body:{halfLength:4.7,halfWidth:1.23,height:3.8,wheelbase:5.1}});
 for(let i=0;i<240;i++){advanceCar(tall,{forward:true},1/60,open,clear,false,modern);controllerFrames++}
 assert.equal(tall.speed,0,'Tall vehicle must stop below the visible entrance header');assert(tall.x<565.6);stops++;
 const home=fleetHomes.find(h=>h.profile==='DeLorean'),p=[609.5,-974],h=apartmentRoofHeight(...p);
 const car=createDriveState({...home,p,y:h+5,yaw:0});Object.assign(car,{flightMode:'hover',flightBlend:1,hoverTarget:car.y});
 const request=toggleVehicleFlight(car,clear,modern);assert(request.ok&&request.mode==='landing');
 for(let i=0;i<900&&car.flightMode!=='drive';i++){advanceCar(car,{},1/60,open,clear,false,modern);controllerFrames++}
 assert.equal(car.flightMode,'drive','Aircraft must land on the pitched roof');near(car.y,h,'Aircraft lands on actual roof ridge',.28);landings++;
}
let triangles=0;for(const mesh of scene.children)if(mesh.isMesh)triangles+=(mesh.geometry.index?.count??mesh.geometry.attributes.position.count)/3;
assert(materials.size===15,'The exterior should use 15 shared materials and no image textures');assert(triangles<14000,'Exterior geometry budget');
assert.equal(new Set(palms.children.map(mesh=>mesh.geometry)).size,5,'New palms reuse five detailed shapes across spatial draw batches');
console.log(JSON.stringify({ok:true,...stats,materials:materials.size,triangles,roofRays,wallRays,approachRays,walkingSamples,routes,stops,landings,controllerFrames,districtPalms:districtPalms.length}));
