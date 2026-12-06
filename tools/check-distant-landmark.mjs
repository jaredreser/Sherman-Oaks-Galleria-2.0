import assert from 'node:assert/strict';
import * as T from '../dist/vendor/three.module.min.js';
import {SCALE,world,heightAt} from '../dist/plan.mjs';
import {streetPlaces} from '../dist/district-plan.mjs';
import {filmObstacle} from '../dist/movie-locations.mjs';
import {modernSiteObstacle} from '../dist/modern-galleria-plan.mjs';
import {towerRoofStop} from '../dist/executive-tower-plan.mjs';
import {regionalBounds} from '../dist/regional-roads-plan.mjs';
import {nikeRadarLandmark,ridgeVertex} from '../dist/distant-ridge-plan.mjs';

// Construct the real exterior, including foreground buildings and all three
// mountain layers. Canvas/image adapters avoid a browser or texture downloads.
const noop=()=>{},gradient=()=>({addColorStop:noop});
globalThis.document={
 createElement:tag=>{
  assert.equal(tag,'canvas');const canvas={width:0,height:0};
  const state={canvas,createLinearGradient:gradient,createRadialGradient:gradient,
   createImageData:(w,h)=>({width:w,height:h,data:new Uint8ClampedArray(w*h*4)}),
   measureText:t=>({width:String(t).length*16,actualBoundingBoxAscent:73,actualBoundingBoxDescent:0})};
  const ink=new Proxy(state,{get:(o,k)=>k in o?o[k]:noop,set:(o,k,v)=>(o[k]=v,true)});
  canvas.getContext=()=>ink;return canvas;
 },
 createElementNS:(_namespace,tag)=>{assert.equal(tag,'img');return {addEventListener(){},removeEventListener(){}}}
};
const {buildMall}=await import('../dist/architecture.mjs');
const developedWorld=new T.Group(),mall=buildMall(developedWorld);
const surrounding=developedWorld.getObjectByName('Shared neighborhood and parking');
const ray=new T.Raycaster(),site=nikeRadarLandmark;
const vector=(p,y)=>{const[x,z]=world(p);return new T.Vector3(x,y,z)};
const visibleMeshes=()=>{const out=[];developedWorld.traverseVisible(n=>{if(n.isMesh)out.push(n)});return out};
const isTower=n=>n.material?.name==='San Vicente distant radar tower';
const towerNodes=[];surrounding.traverse(n=>{if(n.isMesh&&isTower(n))towerNodes.push(n)});
assert.equal(towerNodes.length,1,'A single static material batch forms the distant landmark');
const tower=towerNodes[0],material=tower.material,geometry=tower.geometry;
assert.equal(material.map,null,'The distant landmark needs no texture');
assert.equal(material.transparent,false);assert.equal(material.emissive.getHex(),0);
let lights=0;surrounding.traverse(n=>{if(n.isLight)lights++});
assert.equal(lights,0,'The shared exterior adds no GPU lights for the distant antenna');
const triangleCount=(geometry.index?.count??geometry.attributes.position.count)/3;
assert(triangleCount<2000,'The tiny landmark must stay low polygon');
const [west,north,east,south]=regionalBounds;
const nearest=[Math.min(east,Math.max(west,site.p[0])),Math.min(south,Math.max(north,site.p[1]))];
const distanceOutside=Math.hypot(site.p[0]-nearest[0],site.p[1]-nearest[1])*SCALE;
assert(distanceOutside>250,'The landmark is scenery well beyond the playable ground');
const intersection=streetPlaces.find(p=>p.id==='intersection');
assert(intersection&&intersection.p[0]===568&&intersection.p[1]===631,'Use the public intersection arrival');
assert(site.p[0]<intersection.p[0]&&site.p[1]>intersection.p[1],'The tower is southwest of Ventura and Sepulveda');
const summit=ridgeVertex(2,107);
assert.deepEqual(site.p,summit.p);assert(Math.abs(site.baseHeight+.18-summit.height)<1e-9,'The base is anchored to its mountain crest');
// The photographed Valley Center garage now correctly occludes the original
// corner ray. Walking 26 m south along the same Sepulveda sidewalk clears both
// its screen and the existing Karate billboard, without inventing a hole in
// either structure. Verify that connection as well as the actual sightline.
const streetView={id:'sepulveda-near-intersection',p:[568,715]};
const viewStops=[streetView,towerRoofStop];
let sightlines=0;
const angularSizes=[];
for(const era of ['brick','photo','modern']){
 mall.setModern(era==='modern');mall.setFinish(era==='photo');developedWorld.updateMatrixWorld(true);
 assert(visibleMeshes().includes(tower),'The landmark remains visible in '+era);
 let sidewalkHeight=0;
 const samples=Math.ceil(Math.hypot(streetView.p[0]-intersection.p[0],streetView.p[1]-intersection.p[1])/.35);
 for(let i=0;i<=samples;i++){
  const p=intersection.p.map((v,k)=>v+(streetView.p[k]-v)*i/samples);
  const next=heightAt(...p,sidewalkHeight,0,era==='brick',era==='modern');
  assert(Number.isFinite(next)&&Math.abs(next-sidewalkHeight)<.34,era+' sidewalk approach to radar view must be walkable');
  const obstacle=era==='modern'?modernSiteObstacle(...p,next):filmObstacle(...p,next,era);
  assert(!obstacle,era+' sidewalk approach to radar view must clear street fixtures');
  sidewalkHeight=next;
 }
 assert(Math.abs(sidewalkHeight)<.01,'The street viewpoint must remain at ground level');
 const bounds=new T.Box3().setFromObject(tower),height=bounds.max.y-bounds.min.y;
 assert(height>16&&height<17,'The actual tower matches the compact scenic design');
 for(const view of viewStops){
  const eye=vector(view.p,(view.height??0)+1.64);
  const range=eye.distanceTo(vector(site.p,site.baseHeight));
  const platformAngle=2*Math.atan(site.platformWidth/(2*range))*180/Math.PI;
  const heightAngle=2*Math.atan(height/(2*range))*180/Math.PI;
  assert(platformAngle<1.0&&heightAngle<1.3,'The broader platform retains a distant skyline scale');
  if(era==='brick')angularSizes.push({view:view.id,distanceMetres:Math.round(range),platformDegrees:+platformAngle.toFixed(3),heightDegrees:+heightAngle.toFixed(3)});
  for(const h of [site.platformHeight,16.13]){
   const target=vector(site.p,site.baseHeight+h),direction=target.clone().sub(eye),distance=direction.length();
   ray.set(eye,direction.normalize());ray.near=.005;ray.far=distance+.05;
   const hit=ray.intersectObjects(visibleMeshes(),false).find(h=>!h.object.material.transparent);
   assert(hit&&isTower(hit.object),era+' '+view.id+' landmark is hidden by '+hit?.object.material?.name);
   sightlines++;
  }
 }
}
for(const era of ['brick','photo','modern','brick']){
 mall.setModern(era==='modern');mall.setFinish(era==='photo');
 assert.strictEqual(tower.geometry,geometry);assert.strictEqual(tower.material,material);
}
developedWorld.visible=false;
assert(!visibleMeshes().includes(tower),'Hiding the developed world for 1880s also hides the Nike site');
console.log(JSON.stringify({sightlines,triangleCount,metresBeyondMap:Math.round(distanceOutside),angularSizes}));
console.log('Distant Nike landmark passed: actual platform and antenna rays clear buildings and mountain layers from the nearby Sepulveda sidewalk and tower roof in all developed eras; sidewalk route from intersection verified, tiny southwest silhouette, beyond map limits, one material, no textures/lights, stable resources, and 1880s hiding.');
