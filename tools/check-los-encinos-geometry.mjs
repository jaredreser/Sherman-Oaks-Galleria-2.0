import assert from 'node:assert/strict';
import * as T from '../dist/vendor/three.module.min.js';
import {world} from '../dist/plan.mjs';
import {losEncinosPark as site,losEncinosRoofHeight,losEncinosCeiling} from '../dist/los-encinos-plan.mjs';
import {createLosEncinosPark} from '../dist/los-encinos.mjs';

// Inspect the actual static model. Pixel appearance is reviewed separately
// with native Canvas and the GLES scene renderer; this fixture needs no GPU.
const texts=[],canvases=[];
function makeCanvas(){
 const canvas={width:1,height:1},noop=()=>{};
 const state={canvas,fillText:text=>texts.push(String(text))};
 canvas.getContext=()=>new Proxy(state,{get:(o,k)=>k in o?o[k]:noop,set:(o,k,v)=>(o[k]=v,true)});
 canvases.push(canvas);return canvas;
}
const parent=new T.Group(),model=createLosEncinosPark(parent,makeCanvas);parent.updateMatrixWorld(true);
const meshes=[];model.group.traverse(o=>{if(o.isMesh)meshes.push(o);assert(!o.isLight,'No new light or animation dependency')});
assert.equal(parent.children.length,1);assert.equal(model.group.parent,parent);
assert.equal(model.group.name,'Los Encinos State Historic Park');assert.equal(model.group.matrixAutoUpdate,false);
assert.equal(canvases.length,1);assert.equal(canvases[0].width,1024);assert.equal(canvases[0].height,512);
assert.equal(model.plaqueMeshes.length,1);assert.equal(model.signFocus,site.signFocus);
for(const text of ['LOS ENCINOS','STATE HISTORIC PARK','De la Ossa Adobe · 1849','Garnier Building · 1872','Spring-fed pond · 1874','READ THE PARK’S STORY'])assert(texts.includes(text),'Readable atlas text: '+text);
const maps=new Set(meshes.map(m=>m.material.map).filter(Boolean)),materials=new Set(meshes.map(m=>m.material));
assert.equal(maps.size,1);assert.equal(materials.size,4);
assert(model.stats.meshes<=26);assert(model.stats.triangles<30000);assert(model.stats.geometryBytes<2200000);
let triangles=0,bytes=0;
for(const mesh of meshes){
 assert.equal(mesh.matrixAutoUpdate,false);assert(mesh.geometry.boundingBox&&mesh.geometry.boundingSphere);
 const geo=mesh.geometry;
 for(const attribute of Object.values(geo.attributes))for(const value of attribute.array)assert(Number.isFinite(value),'Finite geometry in '+mesh.name);
 if(mesh.material.vertexColors)assert(geo.attributes.color,'Painted parts retain vertex colors');
 triangles+=(geo.index?geo.index.count:geo.attributes.position.count)/3;
 bytes+=Object.values(geo.attributes).reduce((n,a)=>n+a.array.byteLength,geo.index?.array.byteLength||0);
}
assert.equal(model.stats.triangles,triangles);assert.equal(model.stats.geometryBytes,bytes);
const V=(p,y)=>{const [x,z]=world(p);return new T.Vector3(x,y,z)},L=(u,y,v)=>V(site.point(u,v),y);
for(const [u,v] of [[0,0],[-29,37.2],[32,97],[-23.85,69],[29.5,91]]){
 const transformed=new T.Vector3(u,0,-v).applyMatrix4(model.group.matrixWorld),expected=V(site.point(u,v),0);
 assert(transformed.distanceTo(expected)<1e-9,'Local model and collision plan use exactly the same transform');
}

const ray=new T.Raycaster(),opaque=meshes.filter(m=>!m.material.map&&m.material.name==='Los Encinos painted stone, timber and foliage');
function cast(a,b,parts=meshes){const delta=b.clone().sub(a);ray.set(a,delta.clone().normalize());ray.near=.0001;ray.far=delta.length();return ray.intersectObjects(parts,false)}
let routeRays=0;
// Sweep a standing person's center and shoulders through every planned route.
for(const route of site.walkRoutes)for(let i=1;i<route.length;i++){
 const a=V(route[i-1],0),b=V(route[i],0),d=b.clone().sub(a).normalize(),side=new T.Vector3(-d.z,0,d.x);
 for(const y of [.75,1.50])for(const offset of [-.22,0,.22]){
  const start=a.clone().addScaledVector(side,offset);start.y=y;const end=b.clone().addScaledVector(side,offset);end.y=y;
  const hit=cast(start,end,opaque)[0];assert(!hit,'Clear physical walking route '+routeRays+(hit?' blocked by '+hit.object.name+' at '+hit.point.toArray():''));routeRays++;
 }
}
let signRays=0;
for(const [s,stand,name] of [[site.sign,site.signFocus,'welcome'],[site.historySign,site.readerPoint,'history']]){
 for(const fu of [-.40,-.365,0,.365,.40])for(const fy of [-.32,0,.32]){
  const target=L(s.u+fu*s.width,(s.top+s.bottom)/2+fy*(s.top-s.bottom),s.v-s.depth/2-.006),hit=cast(V(stand,1.64),target.clone().add(target.clone().sub(V(stand,1.64)).normalize().multiplyScalar(.08)))[0];
  assert(hit&&hit.object.material.map,'The '+name+' text and borders remain visible in front of both support posts');
  assert(hit.object.name.includes(name+' sign'),'The '+name+' reading ray reaches the correct mounted sign');signRays++;
 }
}

const roofMeshes=opaque.filter(m=>/Adobe|limestone building|storehouses/.test(m.name));let roofRays=0,ceilingRays=0;
const roofSamples=[];
for(const b of [site.adobe,site.garnier,...site.serviceBuildings]){
 const [w,n,e,s]=b.roof;
 for(const fu of [.15,.44,.77])for(const fv of [.15,.50,.85])roofSamples.push([w+(e-w)*fu,n+(s-n)*fv]);
}
for(const porch of site.adobe.verandas){
 const [w,n,e,s]=porch.bounds;
 for(const fu of [.23,.61])for(const fv of [.25,.75])roofSamples.push([w+(e-w)*fu,n+(s-n)*fv]);
}
for(const c of site.adobe.chimneys)roofSamples.push([(c.bounds[0]+c.bounds[2])/2,(c.bounds[1]+c.bounds[3])/2]);
for(const [u,v] of roofSamples){
 const hit=cast(L(u,15,v),L(u,0,v),roofMeshes)[0],planned=losEncinosRoofHeight(...site.point(u,v));
 assert(hit&&planned!==undefined,'Every planned roof sample has an actual roof');
 assert(Math.abs(hit.point.y-planned)<.075,'Roof and support height agree at '+[u,v]+'; model '+hit.point.y+', plan '+planned);roofRays++;
}
for(const porch of site.adobe.verandas){
 const [w,n,e,s]=porch.bounds;
 for(const fu of [.31,.68])for(const fv of [.33,.67]){
  const u=w+(e-w)*fu,v=n+(s-n)*fv,hit=cast(L(u,1.7,v),L(u,4,v),roofMeshes)[0],planned=losEncinosCeiling(...site.point(u,v));
  assert(hit,'The veranda has a visible underside');assert(Math.abs(hit.point.y-planned)<.045,'Veranda underside matches jump ceiling at '+[u,v]+'; model '+hit.point.y+', plan '+planned);ceilingRays++;
 }
}
// The adobe's alternating red doors are visibly closed, with a solid shell.
for(const i of [0,2,4,6,8,10]){
 const [w,n,e]=site.adobe.bounds,u=w+(i+.5)*(e-w)/11;
 assert(cast(L(u,1.20,n-1.1),L(u,1.20,n+.15),roofMeshes).length,'Closed adobe door '+i);
}
console.log(JSON.stringify({check:'Los Encinos actual geometry',passed:true,routeRays,roofRays,ceilingRays,signRays,closedDoors:6,...model.stats},null,2));
