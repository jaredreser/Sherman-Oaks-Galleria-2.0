import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';
import {fileURLToPath,pathToFileURL} from 'node:url';
import * as T from '../dist/vendor/three.module.min.js';
import {world} from '../dist/plan.mjs';
import {buildHayvenhurstRoad} from '../dist/hayvenhurst-road.mjs';
import {hayvenhurstAsphalt,hayvenhurstSidewalk,hayvenhurstNorthAsphalt,hayvenhurstNorthSidewalk} from '../dist/road-grid.mjs';
import {hayvenhurstEndHouse as site,endHouseReservedAt} from '../dist/hayvenhurst-end-house-plan.mjs';
import {districtPalms} from '../dist/district-palms-plan.mjs';
import {scatteredHouses} from '../dist/scattered-houses-plan.mjs';

const args=process.argv.slice(2),value=key=>args[args.indexOf(key)+1];
if(!args.includes('--baseline-dist'))throw new Error('Pass --baseline-dist with the frozen preceding release dist directory');
const baseline=path.resolve(value('--baseline-dist')),dist=fileURLToPath(new URL('../dist',import.meta.url));
const old=async file=>import(pathToFileURL(path.join(baseline,file)).href);
const [{buildHayvenhurstRoad:oldRoad},{districtPalms:oldPalms},{scatteredHouses:oldHouses}]=await Promise.all([
 old('hayvenhurst-road.mjs'),old('district-palms-plan.mjs'),old('scattered-houses-plan.mjs')
]);
assert.equal(site.facing,'north');
assert.deepEqual(districtPalms,oldPalms,'All pre-existing palms retain their complete data');
assert.deepEqual(scatteredHouses,oldHouses,'All scattered houses retain their complete data');
for(const p of districtPalms)assert(!endHouseReservedAt(...p.p,6),'Existing palm intrudes into the new house parcel: '+p.id);
const preservedFiles=[
 'road-grid.mjs','street-geometry.mjs','surface-streets-plan.mjs','regional-roads-plan.mjs',
 'hayvenhurst-house-plan.mjs','hayvenhurst-house.mjs','hayvenhurst-ranch-plan.mjs','hayvenhurst-ranch.mjs',
 'hayvenhurst-estate-plan.mjs','hayvenhurst-estate.mjs','scattered-houses-plan.mjs'
];
const hash=b=>crypto.createHash('sha256').update(b).digest('hex'),preservedHashes={};
for(const file of preservedFiles){
 const a=fs.readFileSync(path.join(dist,file)),b=fs.readFileSync(path.join(baseline,file));
 assert(a.equals(b),'Existing neighbor or road source changed: '+file);preservedHashes[file]=hash(a);
}

// Capture the production road builder and triangulate the actual sidewalk
// polygons with Three.js. Rays test the finished holes, not just plan bounds.
function capture(build){
 const group=new T.Group(),decorations=[],material=new T.MeshBasicMaterial({side:T.DoubleSide});
 const convert=poly=>poly.map(p=>{const [x,z]=world(p);return new T.Vector2(x,-z)});
 const shape=(outline,holes,y,m)=>{
  assert.equal(m,'curb');
  const s=new T.Shape(convert(outline));s.holes=holes.map(h=>new T.Path(convert(h)));
  const g=new T.ShapeGeometry(s);g.rotateX(-Math.PI/2);
  const mesh=new T.Mesh(g,material);mesh.position.y=y;group.add(mesh);
 };
 const record=name=>(...parts)=>decorations.push([name,...parts]);
 build({shape,panel:record('panel'),box:record('box'),beam:record('beam'),
  asphalt:'asphalt',curb:'curb',paint:'paint',gold:'gold',metal:'metal',iron:'iron',glow:'glow'});
 group.updateMatrixWorld(true);return {group,decorations};
}
const before=capture(oldRoad),after=capture(buildHayvenhurstRoad);
assert.deepEqual(after.decorations,before.decorations,'All road paint, crossing stripes and lamps remain exact');
const ray=new T.Raycaster(),down=new T.Vector3(0,-1,0);
const curbAt=(group,p)=>{
 const [x,z]=world(p);ray.set(new T.Vector3(x,1,z),down);ray.near=0;ray.far=2;
 return ray.intersectObject(group,true).length>0;
};
function inPolygon([x,z],poly){
 let hit=false;
 for(let i=0,j=poly.length-1;i<poly.length;j=i++){
  const a=poly[i],b=poly[j];
  if((a[1]>z)!==(b[1]>z)&&x<(b[0]-a[0])*(z-a[1])/(b[1]-a[1])+a[0])hit=!hit;
 }
 return hit;
}
assert.equal(site.curbOpenings.length,2,'Driveway and walking apron each have a south curb opening');
let curbSamples=0,clearedSamples=0,preservedSamples=0;
function sample(p){
 const was=curbAt(before.group,p),now=curbAt(after.group,p),opening=site.curbOpenings.some(poly=>inPolygon(p,poly));
 assert.equal(now,was&&!opening,'Unexpected sidewalk coverage at '+JSON.stringify(p));
 if(was&&opening){assert(!now,'A raised curb remains across an entry');clearedSamples++;}
 if(was&&!opening)preservedSamples++;
 curbSamples++;
}
for(const [inner,outer] of [[hayvenhurstAsphalt,hayvenhurstSidewalk],[hayvenhurstNorthAsphalt,hayvenhurstNorthSidewalk]]){
 for(let i=1;i<inner.length;i++){
  const j=(i+1)%inner.length,count=Math.max(2,Math.ceil(Math.hypot(inner[j][0]-inner[i][0],inner[j][1]-inner[i][1])/3));
  for(let k=0;k<count;k++)for(const width of [.19,.51,.81]){
   const t=(k+.37)/count;
   const a=inner[i].map((v,n)=>v+(inner[j][n]-v)*t),b=outer[i].map((v,n)=>v+(outer[j][n]-v)*t);
   sample(a.map((v,n)=>v+(b[n]-v)*width));
  }
 }
}
// Dense outlet rays include the clipped west corner and both independent
// openings. Away from those outlets the retained curb must be unchanged.
for(let x=-1087.37;x<-1022;x+=.73)for(let z=1351.29;z<1363;z+=.61)sample([x,z]);
assert(clearedSamples>100,'The expected south curb outlets were not exercised');
assert(preservedSamples>1000,'Retained sidewalks were not adequately sampled');
for(const [id,poly] of site.curbOpenings.entries()){
 let removed=0;
 for(let x=-1085.23;x<-1045;x+=.63)for(let z=1356.21;z<1360.9;z+=.53){
  const p=[x,z];if(inPolygon(p,poly)&&curbAt(before.group,p)){assert(!curbAt(after.group,p),'Blocked opening '+id);removed++;}
 }
 assert(removed>30,'Opening '+id+' has no usable gap through the actual curb');
}
const sourceFiles=['dist/hayvenhurst-road.mjs','dist/district-palms-plan.mjs','dist/hayvenhurst-end-house-plan.mjs'];
const repo=path.dirname(dist),receipt={release:131,status:'PASS',scope:'Southern Hayvenhurst curb openings and exact retained neighbors',
 retainedPalms:districtPalms.length,retainedScatteredHouses:scatteredHouses.length,preservedFiles:preservedHashes,
 unchangedRoadDecorationCalls:before.decorations.length,curbSamples,clearedSamples,preservedSamples,curbOpenings:site.curbOpenings,
 sourceHashes:Object.fromEntries(sourceFiles.map(f=>[f,hash(fs.readFileSync(path.join(repo,f)))]))};
if(args.includes('--out')){const out=path.resolve(value('--out'));fs.mkdirSync(path.dirname(out),{recursive:true});fs.writeFileSync(out,JSON.stringify(receipt,null,2)+'\n');}
console.log(JSON.stringify(receipt,null,2));
