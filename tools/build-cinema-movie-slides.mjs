#!/usr/bin/env node
// Optimize the reviewed screen-only edits and append them after the original
// cinema photographs. The uploaded originals and edit masters stay outside dist.
// Usage: node tools/build-cinema-movie-slides.mjs ORIGINAL_DIRECTORY EDIT_DIRECTORY [SOURCE_MANIFEST]
import assert from 'node:assert/strict';
import {createHash} from 'node:crypto';
import {readFile,writeFile,mkdir} from 'node:fs/promises';
import {createRequire} from 'node:module';
import path from 'node:path';
import {fileURLToPath} from 'node:url';

if(![4,5].includes(process.argv.length))throw new Error('Usage: node tools/build-cinema-movie-slides.mjs ORIGINAL_DIRECTORY EDIT_DIRECTORY [SOURCE_MANIFEST]');
const root=fileURLToPath(new URL('../',import.meta.url));
const originals=path.resolve(process.argv[2]),edits=path.resolve(process.argv[3]);
const require=createRequire(process.env.CODEX_PRIMARY_RUNTIME_NODE_MODULES?
 path.join(process.env.CODEX_PRIMARY_RUNTIME_NODE_MODULES,'index.js'):import.meta.url);
const sharp=require('sharp');
const hash=data=>createHash('sha256').update(data).digest('hex');
const sourceFile=process.argv[4]?path.resolve(process.argv[4]):path.join(root,'tools/reference/cinema-slides-168-sources.json');
const source=JSON.parse(await readFile(sourceFile,'utf8'));
const batches={
 168:{count:10,previous:[159],module:'cinema-movie-slides-data.mjs',export:'cinemaMovieSlides'},
 169:{count:8,previous:[159,168],module:'cinema-more-movie-slides-data.mjs',export:'cinemaMoreMovieSlides'}
};
const batch=batches[source.release];
assert(batch,'Unsupported movie photograph batch');assert.equal(source.entries.length,batch.count);
const previous=await Promise.all(batch.previous.map(async release=>JSON.parse(await readFile(path.join(root,'tools/reference/cinema-slides-'+release+'.json'),'utf8'))));
const originalEntries=previous.flatMap(manifest=>manifest.entries);
assert.equal(originalEntries.length,source.release===169?20:10);
const ids=new Set(),entries=[];
for(const entry of originalEntries){
 assert.equal(hash(await readFile(path.join(root,entry.output))),entry.outputSha256,'An existing cinema image changed: '+entry.id);
 ids.add(entry.id);
}
await mkdir(path.join(root,'dist/cinema-slides'),{recursive:true});
for(const [index,entry] of source.entries.entries()){
 assert(/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(entry.id)&&!ids.has(entry.id),'Invalid or repeated movie slide id');
 ids.add(entry.id);assert.equal(entry.sequenceAfterTitle,originalEntries.length+index+1);
 assert.equal(path.basename(entry.filename),entry.filename);assert.equal(path.basename(entry.edit.filename),entry.edit.filename);
 const uploaded=await readFile(path.join(originals,entry.filename));
 assert.equal(hash(uploaded),entry.sha256,entry.id+': uploaded source changed');
 const uploadedMeta=await sharp(uploaded).metadata();
 assert.deepEqual([uploadedMeta.width,uploadedMeta.height],entry.sourceDimensions);
 const edited=await readFile(path.join(edits,entry.edit.filename));
 assert.equal(hash(edited),entry.edit.sha256,entry.id+': reviewed crop changed');
 const editedMeta=await sharp(edited).metadata();
 assert.deepEqual([editedMeta.width,editedMeta.height],entry.edit.dimensions);
 const bytes=await sharp(edited).rotate().removeAlpha().resize({width:entry.maxEdge,height:entry.maxEdge,
  fit:'inside',withoutEnlargement:true,kernel:'lanczos3'})
  .webp({quality:entry.encoding.quality,effort:entry.encoding.effort,smartSubsample:true}).toBuffer();
 const meta=await sharp(bytes).metadata(),output='dist/cinema-slides/'+entry.id+'.webp';
 await writeFile(path.join(root,output),bytes);
 entries.push({...entry,sourceBytes:uploaded.length,editBytes:edited.length,output,width:meta.width,height:meta.height,
  bytes:bytes.length,outputSha256:hash(bytes),decodedRgbaBytes:meta.width*meta.height*4});
}
const all=[...originalEntries,...entries];
const records=entries.map(({id,title,width,height})=>{
 const record=JSON.stringify({id,title,width,height},null,2).slice(0,-2);
 return 'Object.freeze('+record+",\n  source:new URL('./cinema-slides/"+id+".webp',import.meta.url).href\n})";
});
await writeFile(path.join(root,'dist',batch.module),[
 '// Added movie-screen edits: tools/reference/'+path.basename(sourceFile)+'.',
 '// Rebuild these optimized additions with tools/build-cinema-movie-slides.mjs.',
 '// cinema-slides-data.mjs appends them after the earlier batches.',
 'export const '+batch.export+'=Object.freeze([',records.join(',\n'),']);',''
].join('\n'));
const receipt={release:source.release,sourceManifest:path.basename(sourceFile),method:source.transformation,
 retainedBatches:batch.previous.map(release=>'cinema-slides-'+release+'.json'),originalTitleAsset:'Existing photo-views/galleria-title.webp remains unchanged.',
 entries,totalSourceBytes:entries.reduce((sum,e)=>sum+e.sourceBytes,0),
 totalBytes:entries.reduce((sum,e)=>sum+e.bytes,0),
 totalDecodedRgbaBytes:entries.reduce((sum,e)=>sum+e.decodedRgbaBytes,0),
 completePhotoCount:all.length,completePictureCount:all.length+1,slideMs:5000,loopMs:(all.length+1)*5000};
await writeFile(path.join(root,'tools/reference/cinema-slides-'+source.release+'.json'),JSON.stringify(receipt,null,2)+'\n');
console.log(JSON.stringify({status:'built',added:entries.length,totalPictures:all.length+1,loopMs:receipt.loopMs,
 totalSourceBytes:receipt.totalSourceBytes,totalBytes:receipt.totalBytes,totalDecodedRgbaBytes:receipt.totalDecodedRgbaBytes,
 outputs:entries.map(({id,width,height,bytes})=>({id,width,height,bytes}))}));
