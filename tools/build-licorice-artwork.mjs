// Pack ten original LP fronts; six further Licorice Pizza albums reuse the
// unchanged Sam Goody source sheet. Source originals stay outside dist.
// Usage: node tools/build-licorice-artwork.mjs SOURCE_CACHE_DIRECTORY
import fs from 'node:fs/promises';
import path from 'node:path';
import {createHash} from 'node:crypto';
import {createRequire} from 'node:module';
import {fileURLToPath} from 'node:url';
const require=createRequire(process.env.CODEX_PRIMARY_RUNTIME_NODE_MODULES
 ?path.join(process.env.CODEX_PRIMARY_RUNTIME_NODE_MODULES,'index.js'):import.meta.url);
const sharp=require('sharp');
const root=path.resolve(path.dirname(fileURLToPath(import.meta.url)),'..');
const cache=path.resolve(process.argv[2]||'/tmp/galleria-licorice-artwork-sources');
const sourcePath=path.join(root,'tools/reference/licorice-artwork-155-sources.json');
const manifest=JSON.parse(await fs.readFile(sourcePath,'utf8'));
if(manifest.release!==155||manifest.entries.length!==10||manifest.reused.length!==6)
 throw new Error('Expected ten new and six reused Licorice Pizza fronts');
const hash=data=>createHash('sha256').update(data).digest('hex');
const size=192,gutter=2,cell=size+gutter*2,columns=4,rows=3;
const width=columns*cell,height=rows*cell,raw=Buffer.alloc(width*height*3),entries=[],ids=new Set();
for(const [index,entry] of manifest.entries.entries()){
 if(!entry.id||ids.has(entry.id))throw new Error('Missing or duplicate album id');
 ids.add(entry.id);
 const source=await fs.readFile(path.join(cache,entry.filename));
 if(hash(source)!==entry.sha256)throw new Error(entry.id+': source checksum changed');
 const metadata=await sharp(source).metadata();
 if(metadata.width!==entry.width||metadata.height!==entry.height)
  throw new Error(entry.id+': source dimensions changed');
 const [left,top,cropWidth,cropHeight]=entry.crop;
 if(entry.crop.length!==4||!entry.crop.every(Number.isInteger)||left<0||top<0||cropWidth<1||cropHeight<1
  ||left+cropWidth>metadata.width||top+cropHeight>metadata.height)
  throw new Error(entry.id+': invalid full-front crop');
 const data=await sharp(source).extract({left,top,width:cropWidth,height:cropHeight})
  .flatten({background:'#161419'}).resize(size,size,{fit:'contain',background:'#161419',kernel:'lanczos3'})
  .removeAlpha().raw().toBuffer();
 if(data.length!==size*size*3)throw new Error(entry.id+': expected RGB front');
 const x0=index%columns*cell+gutter,y0=Math.floor(index/columns)*cell+gutter;
 for(let y=-gutter;y<size+gutter;y++)for(let x=-gutter;x<size+gutter;x++){
  const sx=Math.max(0,Math.min(size-1,x)),sy=Math.max(0,Math.min(size-1,y));
  const from=(sy*size+sx)*3,to=((y0+y)*width+x0+x)*3;
  data.copy(raw,to,from,from+3);
 }
 entries.push({...entry,sourceCrop:entry.crop,rect:[x0,y0,size,size],sourceBytes:source.length,rawCropSha256:hash(data)});
}
const oldReceipt=JSON.parse(await fs.readFile(path.join(root,'tools/reference/music-artwork-153.json'),'utf8'));
const existing=await fs.readFile(path.join(root,oldReceipt.atlas.file));
if(hash(existing)!==oldReceipt.atlas.sha256)throw new Error('The reused Sam Goody sheet changed');
for(const reused of manifest.reused){
 const source=oldReceipt.entries.find(entry=>entry.id===reused.id);
 if(!source||source.sha256!==reused.sourceSha256||JSON.stringify(source.rect)!==JSON.stringify(reused.rect))
  throw new Error(reused.id+': reused artwork provenance changed');
}
const directory=path.join(root,'dist/music-art');
await fs.mkdir(directory,{recursive:true});
const encoded=await sharp(raw,{raw:{width,height,channels:3}}).webp({quality:84,effort:6,smartSubsample:true}).toBuffer();
await fs.writeFile(path.join(directory,'licorice-albums.webp'),encoded);
const atlas={file:'dist/music-art/licorice-albums.webp',width,height,bytes:encoded.length,sha256:hash(encoded),
 gutter,coverSize:size,encoding:'WebP quality84',entries:entries.length};
const runtime=Object.fromEntries(entries.map(entry=>[entry.id,{id:entry.id,artist:entry.artist,name:entry.name,
 year:entry.year,rect:entry.rect,sourceUrl:entry.sourcePage,sourceImageUrl:entry.downloadUrl}]));
await fs.writeFile(path.join(root,'dist/licorice-art-data.mjs'),[
 '// Generated from original album-front pixels by tools/build-licorice-artwork.mjs.',
 '// Sources and full-front crops: tools/reference/licorice-artwork-155-sources.json.',
 `export const licoriceAtlas=Object.freeze({width:${width},height:${height},source:new URL('./music-art/licorice-albums.webp',import.meta.url).href});`,
 `export const licoriceCoverArt=Object.freeze(Object.fromEntries(Object.entries(${JSON.stringify(runtime,null,2)}).map(([id,spec])=>[id,Object.freeze({...spec,rect:Object.freeze(spec.rect)})])));`
].join('\n')+'\n');
const receipt={release:155,method:manifest.method,sourceManifest:path.basename(sourcePath),atlas,entries,
 reusedAtlas:oldReceipt.atlas,reused:manifest.reused};
await fs.writeFile(path.join(root,'tools/reference/licorice-artwork-155.json'),JSON.stringify(receipt,null,2)+'\n');
console.log(JSON.stringify({atlas,reusedFronts:manifest.reused.length,
 originalBytes:entries.reduce((sum,entry)=>sum+entry.sourceBytes,0),
 estimatedDecodedSourceBytes:width*height*4,runtimeMetadata:'dist/licorice-art-data.mjs'}));
