import assert from 'node:assert/strict';
import * as T from '../dist/vendor/three.module.min.js';
import {buildCastlePark} from '../dist/castle-park.mjs';
import {buildCourtyardMarriott} from '../dist/courtyard-marriott.mjs';
import {courtyardHotel} from '../dist/courtyard-marriott-plan.mjs';
import {SCALE,RISE,world,outer} from '../dist/plan.mjs';
import {buildGalleriaWestSign} from '../dist/galleria-branding.mjs';

// Record the production builders without a browser or a GPU. The checks cover
// the actual atlas mutation and sign placement, not a second implementation.
const maps=[],materials=[],geometry=[],boxes=[],texts=[];
const at=(p,y)=>{const [x,z]=world(p);return new T.Vector3(x,y,z)};
const no=()=>{};
function material(name,color,extra={}){
 const mat=new T.MeshStandardMaterial({color,...extra});mat.name=name;materials.push(mat);return mat;
}
function canvasMap(width,height,paint){
 const canvas={width,height},state={canvas,texts:[],draws:0};
 const context=new Proxy(state,{get(o,key){
  if(key==='fillRect')return (...args)=>{if(args.join(',')===[0,0,width,height].join(',')){state.texts.length=0;state.draws++}};
  if(key==='fillText')return text=>state.texts.push(text);
  return key in o?o[key]:no;
 },set(o,key,value){o[key]=value;return true}});
 canvas.getContext=()=>context;paint(context,width,height);
 const map=new T.CanvasTexture(canvas);maps.push({map,context});return map;
}
const adapter={material,canvasMap,at,box:(...args)=>boxes.push(args),panel:no,shape:no,cylinder:no,beam:no,
 sign:(...args)=>texts.push(args),add:(g,mat,p,q=new T.Quaternion(),scale=new T.Vector3(1,1,1))=>{
  assert([...p,...q,...scale].every(Number.isFinite),'Geometry transforms must be finite');
  geometry.push({kind:g.type,mat,p:p.clone(),q:q.clone(),scale:scale.clone()});
 }};
for(const key of ['asphalt','paint','curb','black','trim','glow','white','buff','dark','bronze'])adapter[key]=material(key,0xffffff);
const park=buildCastlePark(adapter),atlasRecord=maps.find(r=>r.map.name==='Castle Park shared shield and course signs');
const atlas=atlasRecord.map,ctx=atlasRecord.context,count=maps.length,matCount=materials.length,geoCount=geometry.length;
const atlasMat=materials.find(m=>m.name==='Castle Park sign atlas');
assert.strictEqual(atlasMat.map,atlas);assert.strictEqual(atlasMat.emissiveMap,atlas);
const has=text=>ctx.texts.includes(text);
assert(has('Castle Park')&&has('CASTLE PARK'));
for(const era of ['brick','photo','modern','brick',1980,'1980s','modern','photo','brick']){
 const version=atlas.version,draws=ctx.draws,prior=has('Malibu Castle');
 park.setEra(era);
 const original=era==='brick'||era===1980||era==='1980s';
 assert.equal(has('Malibu Castle'),original,'Roadside shield follows '+era);
 assert.equal(has('MALIBU CASTLE'),original,'Castle facade follows '+era);
 assert.equal(has('Castle Park'),!original,'Later shield retains Castle Park');
 assert.equal(has('CASTLE PARK'),!original,'Later facade retains Castle Park');
 assert(has('MINIATURE GOLF')&&has('ARCADE')&&has('PARKING  ←')&&has('18'),'Course and wayfinding regions survive redraw');
 assert.equal(atlas.version,version+Number(original!==prior),'Only changed names upload the existing texture');
 assert.equal(ctx.draws,draws+Number(original!==prior));
 assert.strictEqual(atlasMat.map,atlas);assert.strictEqual(atlasMat.emissiveMap,atlas);
}
assert.equal(maps.length,count);assert.equal(materials.length,matCount);assert.equal(geometry.length,geoCount);

const hotel=buildCourtyardMarriott(adapter),logos=geometry.filter(item=>item.mat.name==='Courtyard Marriott red wordmark');
assert.equal(logos.length,3);
// The hotel also has its existing dark lettering atlas on the western wall.
assert.equal(maps.length,count+2);
assert.equal(hotel.logoMap.image.width,1024);assert.equal(hotel.logoMap.image.height,256);
assert(logos.every(item=>item.mat===logos[0].mat&&item.mat.map===hotel.logoMap),'All hotel faces share one material and map');
assert(texts.some(args=>args.includes('Courtyard Marriott')),'Hotel entrance retains Courtyard identity');
const [tw,tn,te,ts]=courtyardHotel.tower,[w,n,e,s]=courtyardHotel.bounds;
const highestGlass=courtyardHotel.guestBase+(courtyardHotel.guestRows-1)*courtyardHotel.guestRise+1.16+2.18/2;
for(const [i,face] of hotel.logoFaces.entries()){
 const normal=new T.Vector3(0,0,1).applyQuaternion(logos[i].q),expected=face.id==='Freeway tower'?new T.Vector3(1,0,0):new T.Vector3(0,0,1);
 assert(normal.distanceTo(expected)<1e-8,'Hotel sign faces the road');
 const wall=face.id==='Freeway tower'?te:face.id==='Ventura tower'?ts:s,index=face.id==='Freeway tower'?0:1;
 const rear=(face.back[index]-wall)*SCALE-face.depth/2;
 assert(rear<=0&&rear>-.03,'Every backing physically meets the building');
 const gap=(face.p[index]-face.back[index])*SCALE-face.depth/2;
 assert(Math.abs(gap-.012)<1e-8,'Logo is fixed to the backing surface');
 if(face.id.includes('tower')){
  assert(face.y-face.height/2>highestGlass,'High logo leaves guest windows clear');
  assert(face.y+face.height/2<courtyardHotel.roof,'High logo fits below the roof');
 }else{
  assert(face.y-face.height/2>3.55,'Large logo leaves the storefront and entry clear');
  assert(face.y+face.height/2<courtyardHotel.podiumHeight);
 }
 const half=face.width/SCALE/2,axis=face.id==='Freeway tower'?1:0;
 const limits=face.id==='Freeway tower'?[tn,ts]:face.id==='Ventura tower'?[tw,te]:[w,e];
 assert(face.back[axis]-half>limits[0]&&face.back[axis]+half<limits[1],'Sign remains on its facade');
}
// The large mall name is a surface print on the real third-floor west wall.
// Its face must be readable from the freeway side without protruding into a
// route, crossing either department-store sign, or floating off its facade.
const mallSign=buildGalleriaWestSign({...adapter,wall:[outer[2][0],outer[2].at(-1)],rise:RISE});
const mallFaces=geometry.filter(item=>item.mat.name==='Galleria west facade heritage sign');
assert.equal(mallFaces.length,1,'A single two-triangle face supplies the entire wordmark');
const face=mallFaces[0],outward=new T.Vector3(0,0,1).applyQuaternion(face.q);
const textRight=new T.Vector3(1,0,0).applyQuaternion(face.q);
assert(outward.x<-.9&&Math.abs(outward.y)<1e-10,'Lettering faces west toward Galleria Lane');
assert(textRight.z>.9,'Text reads north to south from the west, without mirroring');
assert(mallSign.width>=20&&mallSign.height>=3,'The mall identity reads at neighborhood scale');
assert(mallSign.y-mallSign.height/2>2*RISE&&mallSign.y+mallSign.height/2<3*RISE,
 'The complete sign fits the upper wall below the roof');
const wallStart=at(outer[2][0],0),wallEnd=at(outer[2].at(-1),0);
const attachDistance=face.p.clone().sub(wallStart).dot(outward);
assert(Math.abs(attachDistance-.08)<.02,'The sign attaches immediately outside the 16 cm facade');
const along=face.p.clone().sub(wallStart).dot(textRight);
assert(along-mallSign.width/2>0&&along+mallSign.width/2<wallStart.distanceTo(wallEnd),
 'All lettering stays between the May and Robinsons ends of the western wall');
assert.equal(mallSign.material.toneMapped,false,'Identity colors remain stable across light modes');
assert.equal(mallSign.material.side,T.FrontSide,'A rear-facing mirrored sign is never displayed');
assert.equal(mallSign.material.alphaTest,.08,'The wall remains visible between the separate letters');
console.log('Landmark signs passed: period-correct shield and castle facade, stable atlas resources, shared Marriott vector logo, and a large outward-facing Galleria identity attached to the upper western wall.');
