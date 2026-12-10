// Reproduce compact, source-pixel Software Etc. artwork from pinned image URLs.
// Usage: node tools/build-software-artwork.mjs [source-cache-directory] [source-manifest]
// Only the resulting WebP sheets are deployed, not the original downloads.
import fs from 'node:fs/promises';
import path from 'node:path';
import {createHash} from 'node:crypto';
import {createRequire} from 'node:module';
import {fileURLToPath} from 'node:url';
const require=createRequire(process.env.CODEX_PRIMARY_RUNTIME_NODE_MODULES
 ?path.join(process.env.CODEX_PRIMARY_RUNTIME_NODE_MODULES,'index.js'):import.meta.url);
const sharp=require('sharp');
const root=path.resolve(path.dirname(fileURLToPath(import.meta.url)),'..');
const cache=path.resolve(process.argv[2]||'/tmp/galleria-software-artwork-sources');
const sourcePath=path.resolve(process.argv[3]||path.join(root,'tools/reference/software-artwork-149-sources.json'));
const sourceManifest=JSON.parse(await fs.readFile(sourcePath,'utf8'));
const release=sourceManifest.release;
if(!Number.isInteger(release)||!Array.isArray(sourceManifest.entries))throw new Error('Invalid artwork source manifest');
const hash=data=>createHash('sha256').update(data).digest('hex');
await fs.mkdir(cache,{recursive:true});
const gutter=2;
const processed=[];
for(const entry of sourceManifest.entries){
 const file=path.join(cache,entry.filename);
 let bytes;
 try{bytes=await fs.readFile(file)}catch(error){
  if(error.code!=='ENOENT')throw error;
  const response=await fetch(entry.downloadUrl);
  if(!response.ok)throw new Error(entry.id+': HTTP '+response.status);
  bytes=Buffer.from(await response.arrayBuffer());
  if(hash(bytes)!==entry.sha256)throw new Error(entry.id+': downloaded source hash mismatch');
  await fs.writeFile(file,bytes);
 }
 if(hash(bytes)!==entry.sha256)throw new Error(entry.id+': cached source hash mismatch');
 const meta=await sharp(bytes).metadata();
 if(meta.width!==entry.width||meta.height!==entry.height)throw new Error(entry.id+': source dimensions changed');
 const crop=entry.crop||[0,0,meta.width,meta.height];
 const [left,top,width,height]=crop;
 if(!crop.every(Number.isInteger)||left<0||top<0||width<1||height<1||left+width>meta.width||top+height>meta.height)
  throw new Error(entry.id+': invalid front rectangle');
 const screen=entry.kind==='screen';
 const {data,info}=await sharp(bytes).extract({left,top,width,height})
  .flatten({background:screen?'#000000':'#ece7dc'})
  .resize(screen?256:272,screen?240:272,{fit:'inside',withoutEnlargement:true,kernel:screen&&entry.pixelArt?'nearest':'lanczos3'})
  .removeAlpha().raw().toBuffer({resolveWithObject:true});
 if(info.channels!==3)throw new Error(entry.id+': expected RGB pixels');
 processed.push({entry,crop,data,width:info.width,height:info.height,sourceBytes:bytes.length});
}

// Shelf packing retains each complete front and reduces unused decoded pixels.
// No cover rotation, stretching, trimming of printed borders, or invented art.
function packed(items){
 const sorted=items.map((item,index)=>({item,index,w:item.width+gutter*2,h:item.height+gutter*2}))
  .sort((a,b)=>b.h-a.h||b.w-a.w||a.index-b.index);
 let best;
 for(const limit of [512,640,768,896,1024,1152,1280,1408,1536]){
  const rows=[],positions=new Map();
  for(const box of sorted){
   let row=rows.filter(row=>box.h<=row.height&&row.used+box.w<=limit)
    .sort((a,b)=>(limit-a.used-box.w)-(limit-b.used-box.w))[0];
   if(!row){row={y:rows.reduce((sum,row)=>sum+row.height,0),height:box.h,used:0};rows.push(row)}
   positions.set(box.item.entry.id,[row.used+gutter,row.y+gutter,box.item.width,box.item.height]);
   row.used+=box.w;
  }
  const width=Math.max(...rows.map(row=>row.used)),height=rows.reduce((sum,row)=>sum+row.height,0);
  if(width>2048||height>2048)continue;
  if(!best||width*height<best.width*best.height)best={width,height,positions};
 }
 if(!best)throw new Error('Artwork does not fit within the 2048-pixel atlas bound');
 return best;
}

const atlases={},entries=[];
for(const kind of ['cover','screen']){
 const items=processed.filter(item=>item.entry.kind===kind),layout=packed(items);
 const {width,height,positions}=layout,raw=Buffer.alloc(width*height*3);
 for(const item of items){
  const rect=positions.get(item.entry.id),[x0,y0]=rect;
  for(let y=-gutter;y<item.height+gutter;y++)for(let x=-gutter;x<item.width+gutter;x++){
   const sx=Math.max(0,Math.min(item.width-1,x)),sy=Math.max(0,Math.min(item.height-1,y));
   const src=(sy*item.width+sx)*3,dest=((y0+y)*width+x0+x)*3;
   item.data.copy(raw,dest,src,src+3);
  }
  entries.push({...item.entry,sourceCrop:item.crop,rect,sourceBytes:item.sourceBytes,rawCropSha256:hash(item.data)});
 }
 const filename=kind==='cover'?'game-covers.webp':'game-screens.webp';
 const output=path.join(root,'dist/game-art',filename);
 await fs.mkdir(path.dirname(output),{recursive:true});
 const bytes=await sharp(raw,{raw:{width,height,channels:3}})
  .webp(kind==='screen'?{lossless:true,effort:6}:{quality:80,effort:6,smartSubsample:true}).toBuffer();
 await fs.writeFile(output,bytes);
 atlases[kind]={file:'dist/game-art/'+filename,width,height,bytes:bytes.length,sha256:hash(bytes),gutter,
  encoding:kind==='screen'?'lossless WebP':'WebP quality80',entries:items.length};
}

const runtimeEntry=entry=>({id:entry.id,name:entry.name,platform:entry.platform,rect:entry.rect,
 ...(entry.kind==='screen'?{era:entry.era,slot:entry.slot,displayAspect:4/3}:{})});
const ordered=sourceManifest.entries.map(source=>entries.find(entry=>entry.id===source.id));
const module=[
 '// Generated by tools/build-software-artwork.mjs from pinned original artwork.',
 `// Source credits and exact crops: tools/reference/${path.basename(sourcePath)}.`,
 'const freezeEntries=entries=>Object.freeze(entries.map(entry=>Object.freeze({...entry,rect:Object.freeze(entry.rect)})));',
 ...[['cover','gameCoverAtlas','gameCovers','game-covers.webp'],['screen','gameScreenAtlas','gameScreens','game-screens.webp']].flatMap(([kind,atlasName,entriesName,filename])=>[
  `export const ${atlasName}=Object.freeze({width:${atlases[kind].width},height:${atlases[kind].height},source:new URL('./game-art/${filename}',import.meta.url).href});`,
  `export const ${entriesName}=freezeEntries(${JSON.stringify(ordered.filter(entry=>entry.kind===kind).map(runtimeEntry),null,2)});`
 ])
].join('\n')+'\n';
await fs.writeFile(path.join(root,'dist/game-art-data.mjs'),module);
const receipt={release,method:'Pinned source images; explicit front crops; aspect-preserving downsizing; edge-extruded gutters; compact shared sheets. Screens retain the original gameplay pixels, with 4:3 CRT display metadata.',
 sourceManifest:path.basename(sourcePath),atlases,entries:ordered};
await fs.writeFile(path.join(root,`tools/reference/software-artwork-${release}.json`),JSON.stringify(receipt,null,2)+'\n');
console.log(JSON.stringify({atlases,originalBytes:processed.reduce((sum,item)=>sum+item.sourceBytes,0),runtimeMetadata:'dist/game-art-data.mjs'}));
