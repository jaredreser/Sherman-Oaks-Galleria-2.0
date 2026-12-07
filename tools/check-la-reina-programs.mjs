// Exercise the actual La Reina painters, mounted UVs and era setter, and derive
// exclusions from the same Pacific Four programs used by its posters and tickets.
import assert from 'node:assert/strict';
import {createHash} from 'node:crypto';
import {createRequire} from 'node:module';
import {mkdirSync,readFileSync,writeFileSync} from 'node:fs';
import {resolve} from 'node:path';
import {pathToFileURL} from 'node:url';
import * as T from '../dist/vendor/three.module.min.js';
import {SCALE,world} from '../dist/plan.mjs';
import {buildLaReina,paintLaReinaAtlas,laReinaAtlasRegions as regions} from '../dist/la-reina.mjs';
import {laReinaPlan,laReinaPoint,laReinaPrograms,laReinaProgramForEra} from '../dist/la-reina-plan.mjs';
import {cinemaPrograms,drawCinemaPoster} from '../dist/cinema-programs.mjs';
import {buildModernGalleria} from '../dist/modern-galleria.mjs';

const [outputArg,baselineArg]=process.argv.slice(2),output=outputArg&&resolve(outputArg);
if(output)mkdirSync(output,{recursive:true});
const require=createRequire(resolve(process.env.CODEX_PRIMARY_RUNTIME_NODE_MODULES||'/opt/codex/runtimes/codex-primary-runtime/dependencies/node/node_modules','la-reina-check.cjs'));
const {createCanvas,GlobalFonts,Path2D}=require('@napi-rs/canvas');globalThis.Path2D=Path2D;
for(const [family,base] of [['Arial','LiberationSans'],['Georgia','LiberationSerif']])
 for(const style of ['Regular','Bold','Italic','BoldItalic'])assert(GlobalFonts.registerFromPath('/usr/share/fonts/truetype/liberation/'+base+'-'+style+'.ttf',family));
const hash=data=>createHash('sha256').update(data).digest('hex'),digest=value=>hash(JSON.stringify(value));
const normalize=s=>String(s).normalize('NFKD').toLowerCase().replace(/[^a-z0-9]/g,'');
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

const activeInventory=Object.fromEntries(Object.entries(cinemaPrograms).map(([era,p])=>[era,p.films.map(f=>({id:f.id,title:f.name,year:f.year,posterTitle:f.lines.join(' ')}))]));
const excluded=new Set(Object.values(activeInventory).flatMap(films=>films.flatMap(f=>[normalize(f.title),normalize(f.posterTitle)])));
let exercisedPacificPosters=0;
for(const program of Object.values(cinemaPrograms))for(const film of program.films){
 const canvas=createCanvas(360,420),g=canvas.getContext('2d'),drawn=[],fill=g.fillText.bind(g);
 g.fillText=(s,...args)=>{drawn.push(String(s));fill(s,...args)};drawCinemaPoster(g,360,420,film);
 for(const line of film.lines)assert(drawn.some(s=>normalize(s)===normalize(line)),'Production Pacific poster uses the inventoried title: '+film.name);
 exercisedPacificPosters++;
}
const allFilms=Object.values(laReinaPrograms).flatMap(p=>p.films);
assert.equal(allFilms.length,9);assert.equal(new Set(allFilms.map(f=>normalize(f.title))).size,9,'All nine La Reina selections are distinct');
for(const [era,program] of Object.entries(laReinaPrograms)){
 assert.equal(program.era,era);assert.equal(program.films.length,3,'Three films in every era');
 const decade=Number(program.decade.slice(0,4));
 for(const film of program.films){
  assert(film.year>=decade&&film.year<decade+10,'Release year is inside the advertised decade');
  assert.equal(normalize(film.lines.join(' ')),normalize(film.title),'Poster line breaks preserve the complete title');
  assert(!excluded.has(normalize(film.title)),'No overlap with any in-mall film or poster: '+film.title);
 }
}
assert.equal(laReinaProgramForEra('unknown'),laReinaPrograms.photo,'Unsupported era preserves the existing fallback');

// Capture all text drawn by the actual modern builder, including ArcLight's
// signs and adjoining display atlases. Its current cinema has no film roster.
const modernTexts=[],modernCanvases=[];
const modern=buildModernGalleria(new T.Group(),()=>{
 const c=createCanvas(1,1),g=c.getContext('2d'),fill=g.fillText.bind(g);modernCanvases.push(c);
 g.fillText=(s,...args)=>{modernTexts.push(String(s));fill(s,...args)};return c;
});
assert(modernTexts.length>0,'The modern scene painters were exercised');
const normalizedModern=normalize(modernTexts.join(' '));
for(const film of allFilms)assert(!normalizedModern.includes(normalize(film.title)),'No La Reina film is advertised by the active modern painters: '+film.title);

const theatre=makeKit(),state=buildLaReina(theatre.ctx);theatre.scene.updateMatrixWorld(true);
const mounted=meshes(theatre),geometryBefore=mounted.map(geometryDigest),materialsBefore=mounted.map(m=>m.material),texture=theatre.textures[0],canvas=texture.image;
assert.equal(mounted.length,519,'Preserve the existing theatre mesh count');assert.equal(theatre.textures.length,1);
const readCell=mesh=>{
 const uv=mesh.geometry.attributes.uv;if(!uv||mesh.material.map!==texture)return null;
 let x=0,y=0;for(let i=0;i<uv.count;i++){x+=uv.getX(i)*1024/uv.count;y+=(1-uv.getY(i))*1024/uv.count}
 return Object.entries(regions).find(([,r])=>x>r[0]&&x<r[0]+r[2]&&y>r[1]&&y<r[1]+r[3])?.[0];
};
const cellCounts={},foyerBanks={};
for(const mesh of mounted){const cell=readCell(mesh);if(cell)cellCounts[cell]=(cellCounts[cell]||0)+1}
assert.equal(cellCounts.film,3);assert.equal(cellCounts.shops,3,'All three marquee faces retain the full bill in both visibility groups');
for(const [era,group] of [['original',theatre.originalGroup],['renovated',theatre.renovatedGroup]]){
 const posters=mounted.filter(m=>m.parent===group&&m.material.map===texture&&Math.abs(m.geometry.parameters.height-1.66)<1e-5),cells=posters.map(readCell);
 assert.equal(cells.length,6,'Two banks of three existing foyer posters');
 for(const key of ['filmPoster','noirPoster','shopPoster'])assert.equal(cells.filter(c=>c===key).length,2,'Each bank advertises all three movies');
 foyerBanks[era]=cells;
}
const pixelsByEra={},marqueeMetrics={},paintedTitles={},paintedPosters={};
const sequence=['brick','photo','modern','brick','modern','photo','brick','photo','modern','photo','brick','modern'];
for(const era of sequence){
 theatre.drawnTexts.length=0;state.setEra(era);const program=laReinaPrograms[era];
 for(const film of program.films){assert(theatre.drawnTexts.includes(film.title.toUpperCase()));assert(theatre.drawnTexts.includes(String(film.year)))}
 for(const other of Object.values(laReinaPrograms))if(other!==program)for(const film of other.films)assert(!theatre.drawnTexts.includes(film.title.toUpperCase()),'No stale other-era title');
 assert.equal(theatre.textures[0],texture);assert.equal(texture.image,canvas);assert.equal(theatre.textures.length,1);
 assert.deepEqual(mounted.map(m=>m.material),materialsBefore);assert.deepEqual(mounted.map(geometryDigest),geometryBefore);
 const pixels=canvas.toBuffer('image/png'),h=hash(pixels);if(pixelsByEra[era])assert.equal(h,pixelsByEra[era],'Returning to an era reproduces exact atlas pixels');pixelsByEra[era]=h;
 if(output&&!paintedTitles[era])writeFileSync(resolve(output,'la-reina-'+era+'-atlas.png'),pixels);
 paintedTitles[era]=program.films.map(f=>({title:f.title,year:f.year}));
}
assert.equal(new Set(Object.values(pixelsByEra)).size,3);
for(const [era,program] of Object.entries(laReinaPrograms)){
 const c=createCanvas(1024,1024),g=c.getContext('2d'),drawn=[],fill=g.fillText.bind(g);
 g.fillText=(s,x,y,...args)=>{const m=g.getTransform(),metrics=g.measureText(String(s));drawn.push({text:String(s),x:m.a*x+m.c*y+m.e,y:m.b*x+m.d*y+m.f,width:metrics.width,font:g.font,align:g.textAlign,ascent:metrics.actualBoundingBoxAscent,descent:metrics.actualBoundingBoxDescent});fill(s,x,y,...args)};
 paintLaReinaAtlas(g,era);marqueeMetrics[era]=[];paintedPosters[era]=[];
 for(const key of ['film','shops']){
  const [x,y,w,h]=regions[key],lines=drawn.filter(t=>t.x>=x&&t.x<=x+w&&t.y>y&&t.y<y+h);
  assert.equal(lines.length,6,'Each marquee cell contains exactly three title/year pairs');
  for(const film of program.films){
   const title=lines.find(t=>t.text===film.title.toUpperCase()),year=lines.find(t=>t.text===String(film.year)&&Math.abs(t.y-title.y)<1e-5);
   assert(title&&year);assert.equal(title.align,'left');assert.equal(year.align,'right');
   const gap=year.x-year.width-(title.x+title.width);assert(gap>=24,'Title and year do not collide');
   assert(title.ascent+title.descent<h/3-6,'Title fits within its physical marquee row');
   assert(Number(title.font.match(/([0-9]+)px/)[1])>=39,'Every title retains large readable type');
   marqueeMetrics[era].push({cell:key,title:film.title,font:title.font,titleWidth:title.width,gap,baselineY:title.y-y});
  }
 }
 for(const [i,key] of ['filmPoster','noirPoster','shopPoster'].entries()){
  const [x,y,w,h]=regions[key],texts=drawn.filter(t=>t.x>=x&&t.x<x+w&&t.y>y&&t.y<y+h).map(t=>t.text);
  for(const line of program.films[i].lines)assert(texts.includes(line),'Each mounted poster cell has its own complete title');
  assert(texts.includes(String(program.films[i].year)));paintedPosters[era].push({cell:key,title:program.films[i].title});
 }
}
let baseline={checked:false};
if(baselineArg){
 const old=makeKit(),module=await import(pathToFileURL(resolve(baselineArg,'la-reina.mjs')).href);module.buildLaReina(old.ctx);old.scene.updateMatrixWorld(true);const previous=meshes(old);
 assert.equal(previous.length,mounted.length);
 const changedUVs=[];
 for(let i=0;i<mounted.length;i++){
  const a=mounted[i],b=previous[i];assert.equal(a.material.name,b.material.name);assert.deepEqual(a.matrixWorld.elements,b.matrixWorld.elements);
  assert.deepEqual(a.geometry.index&&Array.from(a.geometry.index.array),b.geometry.index&&Array.from(b.geometry.index.array));
  for(const [key,value] of Object.entries(a.geometry.attributes)){
   const equal=hash(Buffer.from(value.array.buffer,value.array.byteOffset,value.array.byteLength))===hash(Buffer.from(b.geometry.attributes[key].array.buffer,b.geometry.attributes[key].array.byteOffset,b.geometry.attributes[key].array.byteLength));
   if(key==='uv'&&!equal){assert.equal(a.material.map,texture);assert(Math.abs(a.geometry.parameters.height-1.66)<1e-5,'Only existing foyer poster UVs change');changedUVs.push(i)}else assert(equal,'Physical geometry remains exact: '+i+' '+key);
  }
 }
 baseline={checked:true,meshCount:mounted.length,positionsNormalsIndicesTransformsExact:true,changedUVs,changedUVCount:changedUVs.length,changedUVScope:'Existing 1.66 m foyer poster faces only'};
}
const camera=(u,v,eyeY,tu,tv,targetY,fov)=>{const p=world(laReinaPoint(u,v)),q=world(laReinaPoint(tu,tv));return {eye:[p[0],eyeY,p[1]],look:[q[0],targetY,q[1]],fov,near:.065,far:2250,area:'outdoor',mode:'day'}};
const stop=laReinaPlan.visitorStop,p=world(stop.p),q=world(stop.target),eyeY=(stop.height??0)+1.64;
const cameras={
 'la-reina-program':{eye:[p[0],eyeY,p[1]],look:[q[0],eyeY+Math.hypot(q[0]-p[0],q[1]-p[1])*Math.tan(stop.pitch),q[1]],fov:stop.fov,near:.065,far:2250,area:'outdoor',mode:'day'},
 'la-reina-three-films':camera(0,-15,1.64,0,-1,5.25,66),
 'la-reina-poster-bank':camera(0,-.3,1.64,-7.8,5.3,1.76,66)
};
const sourceFiles=['la-reina-plan.mjs','la-reina.mjs','la-reina-program-art.mjs','cinema-programs.mjs','pacific-theater.mjs','auditorium.mjs','modern-galleria.mjs','modern-galleria-plan.mjs','modern-store-signs.mjs'];
const sources=Object.fromEntries(sourceFiles.map(f=>[f,hash(readFileSync(new URL('../dist/'+f,import.meta.url)))]));
const result={ok:true,programs:paintedTitles,activeGalleriaInventory:activeInventory,exercisedPacificPosters,excludedNormalizedTitles:[...excluded],modernAudit:{arcLightProgram:[],arcLightTitlePosters:[],canvasCount:modernCanvases.length,drawnTexts:modernTexts,overlapWithAllNineFilms:false,note:'Current ArcLight model is brand signage only; all actual modern builder Canvas text checked for the nine selections.'},marqueeMetrics,paintedPosters,foyerBanks,cellCounts,atlasHashes:pixelsByEra,eraTransitions:sequence.length,stableResources:{meshCount:mounted.length,canvasCount:1,textureCount:1,materialIdentities:true,geometryAndUVsAcrossTogglesExact:true},baseline,sources,cameras,limits:['Curated decade selections, not historical La Reina booking claims.','Native Canvas metrics and mounted UV checks support readability; final native scene frames require visual review.','No browser GPU performance measurement.']};
if(output){writeFileSync(resolve(output,'la-reina-program-checks.json'),JSON.stringify(result,null,2)+'\n');writeFileSync(resolve(output,'la-reina-program-cameras.json'),JSON.stringify(cameras,null,2)+'\n')}
console.log(JSON.stringify(result));
