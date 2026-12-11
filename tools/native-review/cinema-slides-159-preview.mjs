#!/usr/bin/env node
// Capture the current complete slideshow through the real production auditorium painter.
// Usage: node tools/native-review/cinema-slides-159-preview.mjs OUTPUT_DIRECTORY
// Native canvas review preserves source pixels; it is not a browser/WebGL test.
import assert from 'node:assert/strict';
import {createHash} from 'node:crypto';
import {mkdirSync,readFileSync,writeFileSync} from 'node:fs';
import {createRequire} from 'node:module';
import {resolve} from 'node:path';
import {fileURLToPath} from 'node:url';
import * as T from '../../dist/vendor/three.module.min.js';
import {buildAuditorium} from '../../dist/auditorium.mjs';
import {pacificAuditorium,world} from '../../dist/plan.mjs';
import {cinemaSlides} from '../../dist/cinema-slides-data.mjs';

if(process.argv.length!==3)throw new Error('Usage: node tools/native-review/cinema-slides-159-preview.mjs OUTPUT_DIRECTORY');
const output=resolve(process.argv[2]),dist=fileURLToPath(new URL('../../dist/',import.meta.url));
if(output===dist.slice(0,-1)||output.startsWith(dist))throw new Error('Review captures must stay outside production dist');
mkdirSync(output,{recursive:true});
const runtime=process.env.CODEX_PRIMARY_RUNTIME_NODE_MODULES||'/opt/codex/runtimes/codex-primary-runtime/dependencies/node/node_modules';
const require=createRequire(resolve(runtime,'cinema-slides-preview.cjs'));
const {createCanvas,loadImage,GlobalFonts}=require('@napi-rs/canvas');
for(const [family,font] of [['Arial','LiberationSans'],['Georgia','LiberationSerif']])
 for(const style of ['Regular','Bold'])GlobalFonts.registerFromPath('/usr/share/fonts/truetype/liberation/'+font+'-'+style+'.ttf',family);
const hash=data=>createHash('sha256').update(data).digest('hex');
globalThis.document={createElement(tag){
 if(tag!=='canvas')throw new Error('Unexpected auditorium DOM request: '+tag);
 return createCanvas(1,1);
}};
let projection,projectionMaterials=0;
const showProjection=buildAuditorium({room:pacificAuditorium,base:0,box(){},panel(){},
 at:(p,y)=>{const [x,z]=world(p);return new T.Vector3(x,y,z)},
 add(geometry,material){
  if(material.map?.image.width===1280&&material.fog===false){projection=material;projectionMaterials++}
 }
});
assert.equal(projectionMaterials,1,'Capture the one real auditorium projection material');
const canvas=projection.map.image,ctx=canvas.getContext('2d');
assert.deepEqual([canvas.width,canvas.height],[1280,487]);
const originalDraw=ctx.drawImage.bind(ctx),draws=[];
ctx.drawImage=(image,...rectangle)=>{draws.push(rectangle);return originalDraw(image,...rectangle)};
const title={id:'back-to-sherman-oaks',title:'Back to the Sherman Oaks Galleria',source:new URL('../../dist/photo-views/galleria-title.webp',import.meta.url).href};
const slides=[title,...cinemaSlides],captures=[];
const contact=createCanvas(1280,Math.ceil(slides.length/2)*274),g=contact.getContext('2d');
g.fillStyle='#272730';g.fillRect(0,0,contact.width,contact.height);
g.font='18px Arial';g.textBaseline='top';
for(const [index,slide] of slides.entries()){
 const sourceBytes=readFileSync(fileURLToPath(slide.source));
 const image=await loadImage(sourceBytes);
 if(index)assert.deepEqual([image.width,image.height],[slide.width,slide.height],slide.id+': decoded dimensions');
 const version=projection.map.version,firstDraw=draws.length;
 showProjection(image);
 assert.equal(projection.map.version,version+1,'Reuse and update the one projection texture');
 assert.equal(draws.length,firstDraw+1,'One complete-image draw per slide');
 const rectangle=draws.at(-1);
 assert.equal(rectangle.length,4,'Production painter uses the complete source image');
 const [x,y,w,h]=rectangle;
 assert(x>=0&&y>=0&&x+w<=canvas.width&&y+h<=canvas.height,'Complete image fits within the screen');
 assert(Math.abs(w/h-image.width/image.height)<1e-10,'Projection preserves source aspect');
 const filename=String(index).padStart(2,'0')+'-'+slide.id+'.png';
 const bytes=canvas.toBuffer('image/png');
 writeFileSync(resolve(output,filename),bytes);
 captures.push({index,id:slide.id,title:slide.title,source:slide.source.split('/dist/')[1],
  sourceSha256:hash(sourceBytes),sourceDimensions:[image.width,image.height],
  projectionDimensions:[canvas.width,canvas.height],drawnRectangle:rectangle,
  filename,bytes:bytes.length,sha256:hash(bytes)});
 const col=index%2,row=Math.floor(index/2);
 g.fillStyle='#f5f4ef';g.fillText(index+'. '+slide.title,col*640+12,row*274+7);
 // Decode the frozen PNG so deferred native draws cannot follow the reused canvas.
 const snapshot=await loadImage(bytes);
 g.drawImage(snapshot,col*640,row*274+30,640,243.5);
}
const sheet='cinema-slides-projection-contact.jpg';
writeFileSync(resolve(output,sheet),contact.toBuffer('image/jpeg',92));
const receipt={method:'Actual buildAuditorium.showProjection canvas painter, called with decoded production files. Geometry callbacks are omitted; positions use production Vector3 coordinates. Native canvas only, not browser or WebGL rendering.',
 auditoriumSha256:hash(readFileSync(new URL('../../dist/auditorium.mjs',import.meta.url))),
 slideDataSha256:hash(readFileSync(new URL('../../dist/cinema-slides-data.mjs',import.meta.url))),
 projectionMaterials,sourceImages:slides.length,contactSheet:sheet,captures};
writeFileSync(resolve(output,'cinema-slides-projection-captures.json'),JSON.stringify(receipt,null,2)+'\n');
console.log(JSON.stringify({status:'passed',projectionMaterials,slides:captures.length,projectionSize:[canvas.width,canvas.height],output,contactSheet:sheet}));
