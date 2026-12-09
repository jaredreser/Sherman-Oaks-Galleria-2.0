// Focused real-mesh and real-canvas checks for the requested neighborhood names
// and La Reina programs. Optional output folder writes visual review sheets.
import assert from 'node:assert/strict';
import {createHash} from 'node:crypto';
import {createRequire} from 'node:module';
import {mkdirSync,writeFileSync} from 'node:fs';
import {resolve} from 'node:path';
import {pathToFileURL} from 'node:url';
import * as T from '../dist/vendor/three.module.min.js';
import {SCALE,world,heightAt} from '../dist/plan.mjs';
import {buildNeighborhoodInfill} from '../dist/neighborhood-infill.mjs';
import {neighborhoodBuildings,madisonApartments,infillPoint} from '../dist/neighborhood-infill-plan.mjs';
import {buildSepulvedaApartments} from '../dist/sepulveda-apartments.mjs';
import {sepulvedaApartments} from '../dist/sepulveda-apartments-plan.mjs';
import {buildCourtyardApartments} from '../dist/courtyard-apartments.mjs';
import {courtyardApartments} from '../dist/courtyard-apartments-plan.mjs';
import {buildLaReina} from '../dist/la-reina.mjs';
import {laReinaPlan,laReinaPrograms} from '../dist/la-reina-plan.mjs';
import {unionBounds} from '../dist/ventura-office-corners-plan.mjs';

const [outputArg,baselineArg]=process.argv.slice(2),output=outputArg&&resolve(outputArg);
if(output)mkdirSync(output,{recursive:true});
const require=createRequire(resolve(process.env.CODEX_PRIMARY_RUNTIME_NODE_MODULES||'/opt/codex/runtimes/codex-primary-runtime/dependencies/node/node_modules','identity-check.cjs'));
const {createCanvas,GlobalFonts,Path2D}=require('@napi-rs/canvas');
globalThis.Path2D=Path2D;
for(const [family,base] of [['Arial','LiberationSans'],['Georgia','LiberationSerif']])
 for(const style of ['Regular','Bold','Italic','BoldItalic'])assert(GlobalFonts.registerFromPath('/usr/share/fonts/truetype/liberation/'+base+'-'+style+'.ttf',family));
const near=(a,b,label,t=1e-5)=>assert(Math.abs(a-b)<=t,label+': '+a+' vs '+b);
const hash=data=>createHash('sha256').update(data).digest('hex');
const digest=value=>hash(JSON.stringify(value));
const up=new T.Vector3(0,1,0),at=(p,y)=>{const q=world(p);return new T.Vector3(q[0],y,q[1])};
function makeKit(){
 const scene=new T.Group(),snowGroup=new T.Group(),originalGroup=new T.Group(),renovatedGroup=new T.Group();
 scene.add(snowGroup,originalGroup,renovatedGroup);snowGroup.visible=false;
 const materials=[],textures=[],drawnTexts=[];let parent=scene;
 const material=(name,color,options={})=>{const m=new T.MeshStandardMaterial({name,color,...options});materials.push(m);return m};
 const snowCaps=material('Identity review snow',0xffffff,{side:T.DoubleSide});
 function add(g,m,p=new T.Vector3(),q=new T.Quaternion(),s=new T.Vector3(1,1,1)){
  const mesh=new T.Mesh(g.clone(),m);mesh.position.copy(p);mesh.quaternion.copy(q);mesh.scale.copy(s);(m===snowCaps?snowGroup:parent).add(mesh);return mesh;
 }
 function box(p,y,w,h,d,m,yaw=0){return add(new T.BoxGeometry(w,h,d),m,at(p,y),new T.Quaternion().setFromAxisAngle(up,yaw))}
 function panel(a,b,y,h,d,m){const dx=(b[0]-a[0])*SCALE,dz=(b[1]-a[1])*SCALE;return box([(a[0]+b[0])/2,(a[1]+b[1])/2],y,Math.hypot(dx,dz),h,d,m,-Math.atan2(dz,dx))}
 function beam(a,ay,b,by,r,m,rect=false){const p=at(a,ay),q=at(b,by),d=q.clone().sub(p);return add(rect?new T.BoxGeometry(r,d.length(),r):new T.CylinderGeometry(r,r,d.length(),10),m,p.add(q).multiplyScalar(.5),new T.Quaternion().setFromUnitVectors(up,d.normalize()))}
 function shape(poly,holes,y,m){const points=p=>p.map(q=>{const a=world(q);return new T.Vector2(a[0],-a[1])}),s=new T.Shape(points(poly));s.holes=holes.map(p=>new T.Path(points(p)));const g=new T.ShapeGeometry(s);g.rotateX(-Math.PI/2);return add(g,m,new T.Vector3(0,y,0))}
 function quad(points,m){const p=[];for(const i of points.length===3?[0,1,2]:[0,1,2,0,2,3])p.push(...points[i].toArray());const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(p,3));g.computeVertexNormals();return add(g,m)}
 const cylinder=(p,y,r,h,m)=>add(new T.CylinderGeometry(r,r,h,20),m,at(p,y));
 function canvasMap(w,h,draw){const c=createCanvas(w,h),g=c.getContext('2d'),text=g.fillText.bind(g);g.fillText=(s,...args)=>{drawnTexts.push(s);text(s,...args)};draw(g,w,h);const t=new T.CanvasTexture(c);textures.push(t);return t}
 const group=(target,fn)=>{const previous=parent;parent=target;try{fn()}finally{parent=previous}};
 const ctx={material,add,box,panel,beam,shape,quad,cylinder,at,canvasMap,snowCaps,
  original:fn=>group(originalGroup,fn),renovated:fn=>group(renovatedGroup,fn)};
 return {scene,ctx,materials,textures,drawnTexts,originalGroup,renovatedGroup};
}
function meshes(kit){const found=[];kit.scene.traverse(o=>{if(o.isMesh)found.push(o)});return found}
function geometryDigest(mesh){
 mesh.updateMatrixWorld();return digest({material:mesh.material.name,matrix:mesh.matrixWorld.elements,
  index:mesh.geometry.index&&Array.from(mesh.geometry.index.array),attributes:Object.fromEntries(Object.entries(mesh.geometry.attributes).map(([k,a])=>[k,Array.from(a.array)]))});
}
function verifyAttached(kit,text,normal,width){
 kit.scene.updateMatrixWorld(true);
 const labels=meshes(kit).filter(m=>m.geometry.name==='Apartment lettering: '+text);assert.equal(labels.length,1,'One exact label: '+text);
 const label=labels[0],n=new T.Vector3(0,0,1).applyQuaternion(label.quaternion);near(n.distanceTo(new T.Vector3(...normal)),0,'Label faces the public approach');
 label.geometry.computeBoundingBox();near(label.geometry.boundingBox.max.x-label.geometry.boundingBox.min.x,width,'Requested label width',1e-5);
 const p=label.geometry.attributes.position,index=label.geometry.index,ray=new T.Raycaster();let samples=0;
 for(let i=0;i<(index?.count??p.count);i+=3*Math.max(1,Math.floor((index?.count??p.count)/72))){
  const center=new T.Vector3();for(let j=0;j<3;j++)center.add(new T.Vector3().fromBufferAttribute(p,index?index.getX(i+j):i+j));
  center.multiplyScalar(1/3).applyMatrix4(label.matrixWorld);ray.set(center.clone().addScaledVector(n,.45),n.clone().negate());ray.near=.0001;ray.far=.48;
  const hit=ray.intersectObject(kit.scene,true)[0];assert.equal(hit?.object,label,'Letter contour is visible above its existing panel: '+text);samples++;
 }
 return {label,samples,triangles:(index?.count??p.count)/3};
}
function saveLetterSheet(labels){
 if(!output)return;const c=createCanvas(1080,labels.length*145+5),g=c.getContext('2d');g.fillStyle='#ede9df';g.fillRect(0,0,c.width,c.height);
 labels.forEach(({label},i)=>{const geo=label.geometry,p=geo.attributes.position,idx=geo.index,b=geo.boundingBox,w=b.max.x-b.min.x,h=b.max.y-b.min.y,s=Math.min(920/w,75/h),y=60+i*145;
  g.fillStyle=i===0?'#8b7350':i===1?'#303a38':'#59685a';g.fillRect(40,y-45,1000,105);g.fillStyle='#eeeee1';
  g.beginPath();for(let k=0;k<(idx?.count??p.count);k+=3){for(let j=0;j<3;j++){const n=idx?idx.getX(k+j):k+j,x=540+p.getX(n)*s,yy=y-p.getY(n)*s;j?g.lineTo(x,yy):g.moveTo(x,yy)}g.closePath()}g.fill();
 });writeFileSync(resolve(output,'apartment-letter-contours.png'),c.toBuffer('image/png'));
}

const infill=makeKit();buildNeighborhoodInfill(infill.ctx);
const north=makeKit();buildSepulvedaApartments(north.ctx);
const court=makeKit();buildCourtyardApartments(court.ctx);
const letters=[verifyAttached(infill,'The Madison',[-1,0,0],3.86),verifyAttached(north,'MNOP',[0,0,-1],.79),verifyAttached(court,'THE OLD PLACE',[0,0,1],.74),verifyAttached(court,'On that mug',[0,0,1],.50)];
saveLetterSheet(letters);
const mission=neighborhoodBuildings.find(b=>b.name==='MISSION INSURANCE');
assert(mission.bounds[3]<madisonApartments.bounds[1]&&madisonApartments.bounds[3]<unionBounds[1],'Madison fits between Mission Insurance and Union Bank Plaza');
assert.equal(madisonApartments.floors,2);assert.equal(madisonApartments.residential,true);
near(sepulvedaApartments.northDoor.p[0],(586+633)/2,'New door is centered on the actual north wall');
const namedDoor=courtyardApartments.northeastDoorLabel;
assert.deepEqual(namedDoor.door,[700.8,-1162.94],'Named ground-floor door shifts 0.93 m left in its courtyard bay');
const sageDoors=meshes(court).filter(m=>m.material.name==='Courtyard apartments closed sage doors');
const shiftedDoor=sageDoors.filter(m=>m.position.distanceTo(at([700.8,-1162.82],1.68))<1e-5);
assert.equal(shiftedDoor.length,1,'Actual sage door panel follows the shared named-door position');
assert.equal(sageDoors.filter(m=>m.position.distanceTo(at([703.8,-1162.82],4.88))<1e-5).length,1,'Upper-floor unit door keeps its original position');
assert.equal(sageDoors.filter(m=>m.position.distanceTo(at([703.8,-1162.82],1.68))<1e-5).length,0,'No duplicate panel remains at the old ground-floor position');
for(const {label} of letters.slice(2))near(label.position.x,shiftedDoor[0].position.x,'Both name rows stay centered on the shifted door');
for(const era of ['brick','photo','modern']){
 const p=infillPoint(madisonApartments,0,-madisonApartments.depth/2-.5);
 assert.equal(heightAt(...p,0,0,era==='brick',era==='modern'),0,'Madison front entry approach remains walkable');
 assert.equal(heightAt(...madisonApartments.p,0,0,era==='brick',era==='modern'),null,'Madison has an honest closed shell');
}
const theatre=makeKit(),theatreState=buildLaReina(theatre.ctx);theatre.scene.updateMatrixWorld(true);
const theatreMeshes=meshes(theatre),geometryBefore=theatreMeshes.map(geometryDigest),materialsBefore=theatreMeshes.map(m=>m.material),texture=theatre.textures[0],canvas=texture.image;
assert.equal(theatre.textures.length,1,'La Reina uses one existing atlas');
const posterHashes={},marqueeText={};
for(const era of ['brick','photo','modern','brick','modern','photo']){
 theatre.drawnTexts.length=0;theatreState.setEra(era);
 const program=laReinaPrograms[era];
 for(const film of program.films){
  assert(theatre.drawnTexts.includes(film.title.toUpperCase()),'Actual canvas contains each correct era title');
  assert(theatre.drawnTexts.includes(String(film.year)),'Actual marquee identifies each film year');
 }
 for(const other of Object.values(laReinaPrograms))if(other!==program)for(const film of other.films)assert(!theatre.drawnTexts.includes(film.title.toUpperCase()),'No other-era title on the current canvas');
 assert.equal(theatre.textures[0],texture);assert.equal(texture.image,canvas);assert.equal(theatre.textures.length,1);
 assert.deepEqual(theatreMeshes.map(m=>m.material),materialsBefore,'Era switching preserves material identities');
 const pixels=canvas.toBuffer('image/png'),h=hash(pixels);if(posterHashes[era])assert.equal(h,posterHashes[era],'Returning to an era reproduces exact pixels');posterHashes[era]=h;
 marqueeText[era]=program.films.map(film=>({title:film.title,year:film.year}));
 if(output)writeFileSync(resolve(output,'la-reina-'+era+'-atlas.png'),pixels);
}
assert.equal(new Set(Object.values(posterHashes)).size,3,'Three distinct programs');
assert.deepEqual(theatreMeshes.map(geometryDigest),geometryBefore,'Era changes preserve every theatre vertex, UV and transform');
let baseline={checked:false};
if(baselineArg){
 const mod=file=>import(pathToFileURL(resolve(baselineArg,file)).href),oldPlan=await mod('neighborhood-infill-plan.mjs');
 assert.deepEqual(neighborhoodBuildings.slice(0,-1),oldPlan.neighborhoodBuildings,'All 32 previous infill plans remain exact');
 const oldInfill=makeKit();(await mod('neighborhood-infill.mjs')).buildNeighborhoodInfill(oldInfill.ctx);
 // Compare by membership because snow geometry lives in a separate group.
 const currentHashes=new Map();for(const m of meshes(infill)){const h=geometryDigest(m);currentHashes.set(h,(currentHashes.get(h)||0)+1)}
 for(const m of meshes(oldInfill)){const h=geometryDigest(m);assert(currentHashes.get(h)>0,'Every previous infill mesh remains exact');currentHashes.set(h,currentHashes.get(h)-1)}
 assert.equal(hash(infill.textures[0].image.toBuffer('image/png')),hash(oldInfill.textures[0].image.toBuffer('image/png')),'Existing 32-cell name atlas remains byte-exact');
 const oldTheatre=makeKit();(await mod('la-reina.mjs')).buildLaReina(oldTheatre.ctx);oldTheatre.scene.updateMatrixWorld(true);
 assert.deepEqual(geometryBefore,meshes(oldTheatre).map(geometryDigest),'All theatre geometry and atlas UVs stay byte-exact to the preceding release');
 baseline={checked:true,retainedInfillPlans:oldPlan.neighborhoodBuildings.length,retainedInfillMeshes:meshes(oldInfill).length,retainedTheatreMeshes:theatreMeshes.length,nameAtlasExact:true};
}
const camera=(p,eyeY,target,targetY,fov)=>{const a=world(p),b=world(target);return {eye:[a[0],eyeY,a[1]],look:[b[0],targetY,b[1]],fov,near:.065,far:2250,area:'outdoor',mode:'day'}};
const stop=laReinaPlan.visitorStop;
const cameras={
 'madison-front':camera([550,345],1.64,[604,345],3.5,68),
 'madison-neighbors':camera([527,343],6.5,[605,344],4.1,79),
 'mnop-north-door':camera([609.5,-1009],1.64,[609.5,-995],1.6,48),
 'courtyard-mug-door':camera([namedDoor.door[0],-1149],2.28,namedDoor.door,2.19,48),
 'la-reina-program':camera(stop.p,(stop.height??0)+1.64,stop.target,(stop.height??0)+1.64+Math.hypot(stop.target[0]-stop.p[0],stop.target[1]-stop.p[1])*SCALE*Math.tan(stop.pitch),stop.fov)
};
if(output)writeFileSync(resolve(output,'neighborhood-identity-cameras.json'),JSON.stringify(cameras,null,2)+'\n');
const result={ok:true,letters:letters.map(({label,samples,triangles})=>({text:label.geometry.name.replace('Apartment lettering: ',''),samples,triangles})),marqueeText,posterHashes,baseline,cameras:Object.keys(cameras)};
if(output)writeFileSync(resolve(output,'identity-check-receipt.json'),JSON.stringify(result,null,2)+'\n');
console.log(JSON.stringify(result));
