import assert from 'node:assert/strict';
import * as T from '../dist/vendor/three.module.min.js';
import {easternHouse as site,easternHouseHeight,easternHouseGroundHeight,easternHouseGroundBlocked,easternHouseRoofHeight,easternHouseCeiling,easternHouseInPolygon} from '../dist/eastern-house-plan.mjs';
import {buildEasternHouse} from '../dist/eastern-house.mjs';
import {SCALE,heightAt,world} from '../dist/plan.mjs';
import {createDriveState,advanceCar,fleetHomes,toggleVehicleFlight,carExitPoint} from '../dist/driving.mjs';
import {baseFlightSolidHeight} from '../dist/delorean-flight.mjs';
import {groundCameraSolidHeight,cameraStreetFixture} from '../dist/car-camera-clearance.mjs';
import {regionalBounds,regionalTerrainBounds} from '../dist/regional-roads-plan.mjs';
import {districtPalms} from '../dist/district-palms-plan.mjs';
import {scatteredHouses} from '../dist/scattered-houses-plan.mjs';
import {worldDamage} from '../dist/world-damage.mjs';
const near=(a,b,label,t=.025)=>assert(Number.isFinite(a)&&Math.abs(a-b)<=t,label+': '+a+' versus '+b),clear=()=>false;
assert.deepEqual(regionalTerrainBounds,regionalBounds,'Visible grass and actual outer driving limits stay aligned');
assert.equal(districtPalms.length,344,'All existing district palms remain');assert.equal(scatteredHouses.length,62,'All existing scattered houses remain');
const scene=new T.Group(),snowGroup=new T.Group(),materials=new Set(),up=new T.Vector3(0,1,0),down=new T.Vector3(0,-1,0);scene.add(snowGroup);snowGroup.visible=false;
const at=(p,y)=>{const a=world(p);return new T.Vector3(a[0],y,a[1])};
const snow=new T.MeshStandardMaterial({name:'Eastern house snow',color:0xffffff,side:T.DoubleSide});
const material=(name,color,options={})=>{const m=new T.MeshStandardMaterial({name,color,...options});materials.add(m);return m};
function add(g,m,p=new T.Vector3(),q=new T.Quaternion(),s=new T.Vector3(1,1,1)){const mesh=new T.Mesh(g.clone(),m);mesh.position.copy(p);mesh.quaternion.copy(q);mesh.scale.copy(s);(m===snow?snowGroup:scene).add(mesh);return mesh;}
function box(p,y,w,h,d,m,yaw=0){add(new T.BoxGeometry(w,h,d),m,at(p,y),new T.Quaternion().setFromAxisAngle(up,yaw))}
function panel(a,b,y,h,d,m){const dx=(b[0]-a[0])*SCALE,dz=(b[1]-a[1])*SCALE;box([(a[0]+b[0])/2,(a[1]+b[1])/2],y,Math.hypot(dx,dz),h,d,m,-Math.atan2(dz,dx))}
function beam(a,ay,b,by,r,m,rect=false){const p=at(a,ay),q=at(b,by),d=q.clone().sub(p);add(rect?new T.BoxGeometry(r,d.length(),r):new T.CylinderGeometry(r,r,d.length(),10),m,p.add(q).multiplyScalar(.5),new T.Quaternion().setFromUnitVectors(up,d.normalize()))}
function shape(poly,holes,y,m){const pts=p=>p.map(q=>{const a=world(q);return new T.Vector2(a[0],-a[1])}),s=new T.Shape(pts(poly));s.holes=holes.map(p=>new T.Path(pts(p)));const g=new T.ShapeGeometry(s);g.rotateX(-Math.PI/2);add(g,m,new T.Vector3(0,y,0))}
function quad(points,m){const p=[];for(const i of points.length===3?[0,1,2]:[0,1,2,0,2,3])p.push(...points[i].toArray());const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(p,3));g.computeVertexNormals();add(g,m)}
const stats=buildEasternHouse({material,box,panel,beam,shape,quad,add,at,snowCaps:snow});scene.updateMatrixWorld(true);
const ray=new T.Raycaster(),visible=o=>{for(let p=o;p;p=p.parent)if(!p.visible)return false;return true};
function cast(p,y,direction,distance){ray.set(at(p,y),direction);ray.near=.001;ray.far=distance;return ray.intersectObject(scene,true).filter(h=>visible(h.object))}
const box3=new T.Box3().setFromObject(scene),east=box3.max.x/SCALE+150;
assert(east<regionalBounds[2],'Every roof, pool, tree crown and hedge stays inside the green east edge');
assert(site.visitorStop.p[0]<site.building[0],'Bookmark looks east at the west-facing front');
let roofRays=0,wallRays=0,surfaceRays=0,accessRays=0,walkingSamples=0,routes=0,stops=0,landings=0,controllerFrames=0;
// Actual mesh rays test the shared roof envelope, including intersecting front
// gables and the carport, rather than testing the formulas against themselves.
for(const r of site.roofs){const [w,n,e,s]=r.bounds;
 for(const fx of [.06,.24,.5,.76,.94])for(const fz of [.07,.28,.5,.72,.93]){
  const p=[w+(e-w)*fx,n+(s-n)*fz],h=easternHouseRoofHeight(...p);
  const hit=cast(p,h+.5,down,1).find(h=>h.object.material.name==='Eastern house gray shingles');
  assert(hit,'Actual pitched roof missing '+p);near(hit.point.y,h,'Visible pitched roof matches support',.018);assert(hit.face.normal.y>0,'Roof top faces outward');roofRays++;
 }
}
const chimney=cast([1564.35,-752.65],9,down,2)[0];near(chimney.point.y,8.13,'Real chimney cap');roofRays++;
for(const [a,b,y] of [[[1518,-785],[1534,-785],1.2],[[1525,-785],[1536,-785],6.5],[[1520,-771.5],[1537,-771.5],6.4],[[1545,-799],[1545,-788],1.4],[[1573,-780],[1563,-780],1.4]]){
 const d=at(b,y).sub(at(a,y)),hit=cast(a,y,d.clone().normalize(),d.length()).find(h=>h.object.material.name==='Eastern house golden yellow stucco');assert(hit,'Actual wall or filled gable missing '+a);
 const gx=hit.point.x/SCALE+150,gz=hit.point.z/SCALE+195;assert(easternHouseGroundBlocked(gx,gz,Math.max(0,y-.4),1),'Visible wall has matching collision');wallRays++;
}
// Roof underside and balcony overhang permit real body-sized openings.
for(const [p,start] of [[[1541,-741],1.8],[[1527,-758],1.8]]){const hit=cast(p,start,up,3)[0];assert(hit,'Missing visible overhead surface');near(hit.point.y,easternHouseCeiling(...p,easternHouseHeight(...p,0)),'True underside clearance',.035);surfaceRays++;}
for(const z of [-743,-741,-739]){const hits=cast([1520,z],1.4,new T.Vector3(1,0,0),(1552-1520)*SCALE);assert.equal(hits.length,0,'Carport front remains visibly open '+z);accessRays++;}
const rearGate=cast([1549,-741],1.2,new T.Vector3(1,0,0),2)[0];assert(rearGate&&rearGate.object.material.name.includes('wood'),'Rear carport gate is visible');
const rail=cast([1521,-757.3],3.62,new T.Vector3(1,0,0),2).find(h=>h.object.material.name.includes('balcony rail'));assert(rail,'Bowed balcony bars are visible');
assert(easternHouseGroundBlocked(1524.5,-757,3.1),'Actual balcony edge blocks a body at deck height');
for(const [p,h] of [[[1514,-741],.012],[[1539,-741],.012],[[1522,-761],.09],[[1527,-761],.18],[[1571,-780],.012]]){
 const hit=cast(p,1,down,2)[0];assert(hit,'Paving or entry support missing');near(hit.point.y,h,'Visible surface and movement height agree',.009);surfaceRays++;
}
for(const p of [[1581,-789],[1581,-780],[1581,-771]]){
 assert(easternHouseInPolygon(...p,site.pool.outline));const hits=cast(p,1,down,2);
 near(hits[0].point.y,site.pool.waterHeight,'Visible water is inside deck cutout');const basin=hits.find(h=>h.object.material.name==='Eastern house rear pool basin');assert(basin);near(basin.point.y,easternHouseGroundHeight(...p),'Real shallow basin support');surfaceRays+=2;
}
for(const i of [2,9,17,24]){const a=site.pool.outline[i],b=site.pool.coping[i],p=[(a[0]+b[0])/2,(a[1]+b[1])/2];near(cast(p,1,down,2)[0].point.y,site.pool.copingHeight,'Rounded pool coping',.009);surfaceRays++;}
snowGroup.visible=true;for(const p of [[1535,-785],[1535,-771.5],[1550,-772],[1541,-741]]){const h=easternHouseRoofHeight(...p),hit=cast(p,h+.3,down,1)[0];assert.equal(hit.object.material,snow);near(hit.point.y,h+.014,'Snow follows roof pitches',.003);}snowGroup.visible=false;
const truck={halfLength:4.7,halfWidth:1.23,height:3.8,wheelbase:5.1},van={halfLength:2.6,halfWidth:.95,height:2.5,wheelbase:3.2};
for(const era of ['brick','photo','modern']){
 worldDamage.setEra(era);const modern=era==='modern',open=era==='brick';near(heightAt(...site.visitorStop.p,0,0,open,modern),0,'Bookmark has actual ground support');
 for(const reverse of [false,true])for(const z of [-762.5,-761,-759.5]){let y=reverse?.18:0;
  for(let i=0;i<=80;i++){const x=reverse?1530-i*.5:1490+i*.5,next=heightAt(x,z,y,0,open,modern);assert(Number.isFinite(next),'West entry route blocked '+JSON.stringify({era,x,z,y,next}));assert(Math.abs(next-y)<=.34,'Entry step exceeds normal step height');y=next;walkingSamples++;}
  near(y,reverse?0:.18,'Entrance route reaches real floor',.015);
 }
 for(let z=-800;z<=-747;z+=1)for(const x of [1571,1578,1583,1589,1593]){const h=heightAt(x,z,0,0,open,modern);assert(Number.isFinite(h),'Rear pool garden or east-edge walk has an invisible blocker');walkingSamples++;}
 for(let x=1508;x<=1593;x+=1)for(const z of [-824,-718]){near(heightAt(x,z,0,0,open,modern),0,'Open north/south route remains level',.02);walkingSamples++;}
 assert.equal(heightAt(1533,-761,.18,0,open,modern),null,'Front door is closed');assert.equal(heightAt(1554,-741,0,0,open,modern),null,'Carport rear gate is closed');
 near(heightAt(1541,-741,0,0,open,modern),.012,'Walker can enter real open carport');assert.equal(easternHouseHeight(1541,-741,0,{bodyHeight:3.8}),null,'Tall body cannot pass roof underside');
 for(const t of site.trees){assert.equal(heightAt(...t.p,0,0,open,modern),null,'Actual tree stem blocks walking');near(baseFlightSolidHeight(...t.p,modern),t.stemHeight,'Flight sees exact trunk');assert(cameraStreetFixture(...t.p),'Chase view ignores narrow trunk');}
 for(const p of [[1550,-772],[1535,-785]]){const h=easternHouseRoofHeight(...p);near(heightAt(...p,h,0,open,modern),h,'Roof walking support');near(baseFlightSolidHeight(...p,modern),h,'Aircraft uses same roof');near(groundCameraSolidHeight(...p,modern),h,'Camera sees actual building roof');}
 // Full car and long-truck bodies travel both ways along the street and the
 // north/south routes, including an eastward approach close to the real edge.
 for(const body of [undefined,truck])for(const route of [[[1490,-850],[1490,-680]],[[1490,-824],[1574,-824]],[[1490,-718],[1574,-718]]])for(const reverse of [false,true]){
  const [a,b]=reverse?[route[1],route[0]]:route,yaw=Math.atan2(b[0]-a[0],a[1]-b[1]);const car=createDriveState({p:a,y:heightAt(...a,0,0,open,modern),yaw,profile:body?'truck':'coupe',...(body?{body}:{})});let best=Infinity;
  for(let i=0;i<1100&&best>1.8;i++){advanceCar(car,{forward:true},1/60,open,clear,false,modern);controllerFrames++;best=Math.min(best,Math.hypot(car.x-b[0],car.z-b[1])*SCALE);}
  assert(best<=1.8,'Street or outer-yard full-body route blocked '+JSON.stringify({era,body:!!body,a,b,best}));car.speed=0;assert(carExitPoint(car,open,clear,false,modern),'Safe exit near eastern house');routes++;
 }
 for(const body of [undefined,van])for(const reverse of [false,true]){
  const a=reverse?[1539,-741]:[1490,-741],b=reverse?[1490,-741]:[1539,-741];const car=createDriveState({p:a,y:.012,yaw:Math.PI/2,profile:'coupe',...(body?{body}:{})});let best=Infinity;
  for(let i=0;i<950&&best>1.1;i++){advanceCar(car,reverse?{reverse:true}:{forward:true},1/60,open,clear,false,modern);controllerFrames++;best=Math.min(best,Math.hypot(car.x-b[0],car.z-b[1])*SCALE);}
  assert(best<=1.1,'Car/van cannot enter or reverse out of roofed carport '+JSON.stringify({era,van:!!body,reverse,best}));routes++;
 }
 for(const [p,y,label,limit,body] of [[[1490,-741],0,'carport rear gate',1547,undefined],[[1490,-741],0,'low carport roof',1517,truck],[[1503,-761],0,'closed front door',1526,undefined],[[1503,-785],0,'shade-tree stem',1516,undefined]]){
  const car=createDriveState({p,y,yaw:Math.PI/2,profile:body?'truck':'coupe',...(body?{body}:{})});for(let i=0;i<300;i++){advanceCar(car,{forward:true},1/60,open,clear,false,modern);controllerFrames++;}assert.equal(car.speed,0,'Vehicle stops at '+label);assert(car.x<limit,'Vehicle passes through '+label);const x=car.x;
  for(let i=0;i<180;i++){advanceCar(car,{reverse:true},1/60,open,clear,false,modern);controllerFrames++;}assert(car.x<x-8,'Vehicle cannot reverse away from '+label);stops++;
 }
 const home=fleetHomes.find(h=>h.profile==='DeLorean'),p=[1550,-772],h=easternHouseRoofHeight(...p);const car=createDriveState({...home,p,y:h+5,yaw:Math.PI/2});Object.assign(car,{flightMode:'hover',flightBlend:1,hoverTarget:car.y});const request=toggleVehicleFlight(car,clear,modern);assert(request.ok&&request.mode==='landing');
 for(let i=0;i<900&&car.flightMode!=='drive';i++){advanceCar(car,{},1/60,open,clear,false,modern);controllerFrames++;}assert.equal(car.flightMode,'drive','DeLorean lands on the main hip roof');near(car.y,h,'Actual pitched roof landing',.28);landings++;
}
let triangles=0;for(const m of scene.children)if(m.isMesh)triangles+=(m.geometry.index?.count??m.geometry.attributes.position.count)/3;
for(const m of materials)assert(!m.map,'No image-texture overhead');assert(triangles<24000,'Compact authored exterior geometry');
console.log(JSON.stringify({ok:true,...stats,triangles,eastmostGeometry:east,roofRays,wallRays,surfaceRays,accessRays,walkingSamples,routes,stops,landings,controllerFrames}));
