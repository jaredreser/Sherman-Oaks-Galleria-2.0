// Focused production-reader and exterior-case checks for the original posters.
// Usage: node tools/check-cinema-posters.mjs [REVIEW_OUTPUT_DIRECTORY]
import assert from 'node:assert/strict';
import {readFileSync,mkdirSync,writeFileSync} from 'node:fs';
import {createHash} from 'node:crypto';
import {createRequire} from 'node:module';
import {resolve} from 'node:path';
import {fileURLToPath} from 'node:url';
import * as T from '../dist/vendor/three.module.min.js';
import {cinemaPrograms,drawCinemaPoster} from '../dist/cinema-programs.mjs';
import {CINEMA_ART_ATLAS,CINEMA_POSTERS} from '../dist/cinema-art-data.mjs';
import {buildPacificTheater} from '../dist/pacific-theater.mjs';
import {createVisits} from '../dist/visits.mjs';

const runtime=process.env.CODEX_PRIMARY_RUNTIME_NODE_MODULES||'/opt/codex/runtimes/codex-primary-runtime/dependencies/node/node_modules';
const require=createRequire(resolve(runtime,'cinema-check.cjs'));
const {createCanvas,Image:NativeImage,GlobalFonts}=require('@napi-rs/canvas');
for(const [family,font] of [['Arial','LiberationSans'],['Georgia','LiberationSerif']])
 for(const style of ['Regular','Bold'])GlobalFonts.registerFromPath('/usr/share/fonts/truetype/liberation/'+font+'-'+style+'.ttf',family);
const hash=value=>createHash('sha256').update(value).digest('hex');
const pixels=canvas=>hash(canvas.toBuffer('image/png'));
const requests=[],events=[];
class DelayedImage extends NativeImage{
 set src(value){this.url=value;requests.push(this)}
 get src(){return super.src}
 finish(){return new Promise((resolve,reject)=>{
  const loaded=this.onload,failed=this.onerror;
  this.onload=(...args)=>{try{loaded?.apply(this,args);resolve()}catch(error){reject(error)}};
  this.onerror=(...args)=>{failed?.apply(this,args);reject(new Error('Poster image decoding failed'))};
  super.src=readFileSync(fileURLToPath(new URL(this.url)));
 })}
}
globalThis.Image=DelayedImage;
globalThis.window={dispatchEvent:event=>events.push(event.type),addEventListener(){}};
function element(){return {style:{},dataset:{},hidden:true,children:[],attributes:{},selectedIndex:0,
 replaceChildren(...children){this.children=children},querySelectorAll(){return this.children},
 setAttribute(k,v){this.attributes[k]=v},focus(){},setPointerCapture(){}}}
const canvases=[];
function canvas(){const c=createCanvas(1,1);canvases.push(c);return c}
globalThis.document={createElement:tag=>tag==='canvas'?canvas():element()};
const nodes=new Map(),$=id=>{
 if(!nodes.has(id)){
  const value=id==='program-poster'?Object.assign(createCanvas(360,432),{attributes:{},setAttribute(k,v){this.attributes[k]=v}}):element();
  nodes.set(id,value);
 }
 return nodes.get(id);
};

const group=new T.Group(),up=new T.Vector3(0,1,0),at=(p,y)=>new T.Vector3(p[0],y,p[1]);
const add=(geometry,material,p=new T.Vector3(),q=new T.Quaternion(),scale=new T.Vector3(1,1,1))=>{
 const mesh=new T.Mesh(geometry.clone(),material);mesh.position.copy(p);mesh.quaternion.copy(q);mesh.scale.copy(scale);group.add(mesh);return mesh;
};
const box=(p,y,w,h,d,m,yaw=0)=>add(new T.BoxGeometry(w,h,d),m,at(p,y),new T.Quaternion().setFromAxisAngle(up,yaw));
const material=(name,color,options={})=>new T.MeshStandardMaterial({name,color,...options});
const width=8.2,point=(u,offset=0)=>[u*width,offset];
const setCase=buildPacificTheater({point,w:width,base:0,windows:[[0,.31],[.69,1]],box,at,add,material,
 trim:material('trim',0xd9c5a1),black:material('black',0x101014),mountedLettering(){},
 panel:(a,b,y,h,d,m)=>box([(a[0]+b[0])/2,(a[1]+b[1])/2],y,Math.hypot(b[0]-a[0],b[1]-a[1]),h,d,m),
 cylinder:(p,y,r,h,m)=>add(new T.CylinderGeometry(r,r,h,12),m,at(p,y))});
const views=createVisits($,setCase),reader=$('program-poster');
const caseMesh=group.children.find(mesh=>mesh.material.map?.image.height===648&&mesh.material.map.image.width!==540);
assert(caseMesh,'The actual exterior poster case is present');
const caseTexture=caseMesh.material.map,caseCanvas=caseTexture.image;
assert(Math.abs(caseMesh.geometry.parameters.width/caseMesh.geometry.parameters.height-caseCanvas.width/caseCanvas.height)<1/648,
 'Poster canvas matches its physical case plane without stretched artwork');

for(const [era,first,ids] of [
 ['brick','empire',['empire','shining','raiders','future','ferris','stand']],
 ['photo','jurassic',['jurassic','groundhog','pulp','toy','fargo','will']]
]){
 const films=cinemaPrograms[era].films;
 assert.equal(films.length,6);assert.equal(new Set(films.map(f=>f.id)).size,6);
 assert.equal(films[0].id,first);assert.deepEqual(films.map(f=>f.id),ids);
}
assert.deepEqual(cinemaPrograms.photo.films.find(f=>f.id==='jurassic').times,['1:30 pm','7:30 pm']);
assert.deepEqual(cinemaPrograms.photo.films.find(f=>f.id==='groundhog').times,['1:00 pm','7:00 pm']);
assert.deepEqual(Object.keys(CINEMA_POSTERS),['empire','jurassic']);
views.setFinish('photo');assert.match(reader.attributes['aria-label'],/Jurassic Park/);
views.setFinish('brick');assert.match(reader.attributes['aria-label'],/The Empire Strikes Back/);
const before={reader:pixels(reader),case:pixels(caseCanvas),version:caseTexture.version};
// A ticket is issued before image arrival. Repainting artwork must not reset it.
$('showtimes').children[0].onclick();assert.equal($('ticket').hidden,false);
const ticketText=$('ticket-film').textContent,ticketTime=$('ticket-time').textContent;
assert.equal(requests.length,1,'Both selected posters and their readers share one image request');
assert.equal(requests[0].url,CINEMA_ART_ATLAS.source);
await requests[0].finish();
assert.notEqual(pixels(reader),before.reader);assert.notEqual(pixels(caseCanvas),before.case);
assert.equal(caseTexture.version,before.version+1,'One image completion repaints the existing case texture once');
assert.equal($('ticket').hidden,false);assert.equal($('ticket-film').textContent,ticketText);assert.equal($('ticket-time').textContent,ticketTime);
assert.equal($('showtimes').children[0].attributes['aria-pressed'],'true');
assert.deepEqual(events,['galleria:stock-artwork']);

let checkedSelections=0;
for(const era of ['brick','photo','brick','photo']){
 views.setFinish(era);
 for(const index of [0,1,5]){
  $('program-film').selectedIndex=index;$('program-film').onchange();
  const film=cinemaPrograms[era].films[index];
  for(const actual of [reader,caseCanvas]){
   const expected=createCanvas(actual.width,actual.height);drawCinemaPoster(expected.getContext('2d'),expected.width,expected.height,film);
   assert.equal(pixels(actual),pixels(expected),'Current era/selection reaches both real rendering paths: '+film.id);
  }
  checkedSelections++;
 }
}
assert.equal(requests.length,1,'Repeated era changes and optional films do not fetch more images');
assert.strictEqual(caseMesh.material.map,caseTexture,'Era changes retain the original case texture');
const source=JSON.parse(readFileSync(new URL('./reference/cinema-artwork-155.json',import.meta.url),'utf8'));
assert.equal(hash(readFileSync(new URL('../dist/cinema-art/posters.webp',import.meta.url))),source.atlas.sha256);
for(const entry of source.entries){
 assert.equal(entry.name,CINEMA_POSTERS[entry.id].name);
 assert.deepEqual(entry.crop,[0,0,entry.width,entry.height],'Each photograph retains its full original front');
 const spec=CINEMA_POSTERS[entry.id],calls=[],g=createCanvas(360,432).getContext('2d'),draw=g.drawImage.bind(g);
 g.drawImage=(...args)=>{calls.push(args);draw(...args)};
 drawCinemaPoster(g,360,432,cinemaPrograms[entry.era].films[0]);
 assert.equal(calls.length,1);const c=calls[0];
 assert.deepEqual(c.slice(1,5),spec.rect);assert(Math.abs(c[7]/c[8]-spec.width/spec.height)<1e-12,'Original poster aspect is retained');
}

if(process.argv[2]){
 const output=resolve(process.argv[2]);mkdirSync(output,{recursive:true});
 const preview=createCanvas(780,624),g=preview.getContext('2d');g.fillStyle='#173f38';g.fillRect(0,0,780,624);
 g.fillStyle='#fff4d5';g.font='bold 19px Arial';
 for(const [i,era] of ['brick','photo'].entries()){
  const film=cinemaPrograms[era].films[0],poster=createCanvas(360,576);drawCinemaPoster(poster.getContext('2d'),360,576,film);
  g.fillText(cinemaPrograms[era].era+' · '+film.name,18+i*390,28);g.drawImage(poster,15+i*390,40);
 }
 writeFileSync(resolve(output,'cinema-posters-155-preview.jpg'),preview.toBuffer('image/jpeg',90));
}
console.log(JSON.stringify({status:'passed',originalPosterPhotos:2,programs:2,filmsPerProgram:6,
 defaults:['The Empire Strikes Back','Jurassic Park'],selectionChecks:checkedSelections,delayedLoadRefreshes:['reader','exterior case'],
 ticketPreservedDuringLoad:true,imageRequests:requests.length,newRuntimeGpuTextures:0,atlas:source.atlas}));
