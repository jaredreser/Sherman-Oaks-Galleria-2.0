// Reproduce compact original comic fronts from documented source scans.
// Usage: node tools/build-comic-artwork.mjs [source-cache-directory] [source-manifest]
// Source downloads remain outside the deployed game.
import fs from 'node:fs/promises';
import path from 'node:path';
import {createHash} from 'node:crypto';
import {createRequire} from 'node:module';
import {fileURLToPath} from 'node:url';
const require=createRequire(process.env.CODEX_PRIMARY_RUNTIME_NODE_MODULES
 ?path.join(process.env.CODEX_PRIMARY_RUNTIME_NODE_MODULES,'index.js'):import.meta.url);
const sharp=require('sharp');
const root=path.resolve(path.dirname(fileURLToPath(import.meta.url)),'..');
const cache=path.resolve(process.argv[2]||'/tmp/galleria-comic-artwork-sources');
const sourcePath=path.resolve(process.argv[3]||path.join(root,'tools/reference/comic-artwork-150-sources.json'));
const sourceManifest=JSON.parse(await fs.readFile(sourcePath,'utf8'));
const release=sourceManifest.release;
if(!Number.isInteger(release)||!Array.isArray(sourceManifest.entries)||!sourceManifest.entries.length)
 throw new Error('Invalid comic artwork source manifest');
const hash=data=>createHash('sha256').update(data).digest('hex');
const gutter=2,processed=[],identities=new Set();

// The same source-pixel homography used for the supplied NES photograph.
// This optional path straightens an angled physical cover without redrawing it.
function projective(quad){
 const matrix=[];
 for(const [[u,v],[x,y]] of [[0,0],[1,0],[1,1],[0,1]].map((uv,i)=>[uv,quad[i]]))
  matrix.push([u,v,1,0,0,0,-u*x,-v*x,x],[0,0,0,u,v,1,-u*y,-v*y,y]);
 for(let col=0;col<8;col++){
  let pivot=col;for(let r=col+1;r<8;r++)if(Math.abs(matrix[r][col])>Math.abs(matrix[pivot][col]))pivot=r;
  [matrix[col],matrix[pivot]]=[matrix[pivot],matrix[col]];
  const divisor=matrix[col][col];if(Math.abs(divisor)<1e-12)throw new Error('Degenerate comic cover crop');
  for(let c=col;c<=8;c++)matrix[col][c]/=divisor;
  for(let r=0;r<8;r++)if(r!==col){const factor=matrix[r][col];for(let c=col;c<=8;c++)matrix[r][c]-=factor*matrix[col][c]}
 }
 return matrix.map(row=>row[8]);
}
async function rectify(bytes,entry,meta){
 const quad=entry.sourceQuad,size=entry.rectifiedSize;
 if(!Array.isArray(quad)||quad.length!==4||quad.some(p=>!Array.isArray(p)||p.length!==2||
  !p.every(Number.isFinite)||p[0]<0||p[0]>=meta.width||p[1]<0||p[1]>=meta.height)||
  !Array.isArray(size)||size.length!==2||!size.every(v=>Number.isInteger(v)&&v>0))
  throw new Error(entry.id+': invalid perspective crop');
 const scale=Math.min(192/size[0],272/size[1],1),width=Math.round(size[0]*scale),height=Math.round(size[1]*scale);
 const {data,info}=await sharp(bytes).flatten({background:'#ece7dc'}).removeAlpha().raw().toBuffer({resolveWithObject:true});
 const h=projective(quad),w2=width*2,h2=height*2,warped=Buffer.alloc(w2*h2*3);
 const sample=(x,y,channel)=>{
  x=Math.max(0,Math.min(info.width-1.001,x));y=Math.max(0,Math.min(info.height-1.001,y));
  const ix=Math.floor(x),iy=Math.floor(y),fx=x-ix,fy=y-iy,at=(xx,yy)=>data[(yy*info.width+xx)*info.channels+channel];
  return Math.round((at(ix,iy)*(1-fx)+at(ix+1,iy)*fx)*(1-fy)+(at(ix,iy+1)*(1-fx)+at(ix+1,iy+1)*fx)*fy);
 };
 for(let y=0;y<h2;y++)for(let x=0;x<w2;x++){
  const u=(x+.5)/w2,v=(y+.5)/h2,den=h[6]*u+h[7]*v+1,sx=(h[0]*u+h[1]*v+h[2])/den,sy=(h[3]*u+h[4]*v+h[5])/den;
  for(let c=0;c<3;c++)warped[(y*w2+x)*3+c]=sample(sx,sy,c);
 }
 return sharp(warped,{raw:{width:w2,height:h2,channels:3}}).resize(width,height,{kernel:'lanczos3'}).raw().toBuffer({resolveWithObject:true});
}
await fs.mkdir(cache,{recursive:true});
for(const entry of sourceManifest.entries){
 if(identities.has(entry.id))throw new Error('Duplicate comic artwork identity: '+entry.id);
 identities.add(entry.id);
 if(!/^[a-z0-9-]+\.(?:png|jpg|jpeg|webp)$/i.test(entry.filename))throw new Error(entry.id+': invalid cache filename');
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
 if(crop.length!==4||!crop.every(Number.isInteger)||left<0||top<0||width<1||height<1||left+width>meta.width||top+height>meta.height)
  throw new Error(entry.id+': invalid front rectangle');
 const {data,info}=entry.sourceQuad?await rectify(bytes,entry,meta):await sharp(bytes).extract({left,top,width,height})
  .flatten({background:'#ece7dc'})
  .resize(192,272,{fit:'inside',withoutEnlargement:true,kernel:'lanczos3'})
  .removeAlpha().raw().toBuffer({resolveWithObject:true});
 if(info.channels!==3)throw new Error(entry.id+': expected RGB pixels');
 processed.push({entry,crop,data,width:info.width,height:info.height,sourceBytes:bytes.length});
}

// Tight shelf packing preserves each complete cover and its printed borders.
const sorted=processed.map((item,index)=>({item,index,w:item.width+gutter*2,h:item.height+gutter*2}))
 .sort((a,b)=>b.h-a.h||b.w-a.w||a.index-b.index);
let layout;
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
 if(!layout||width*height<layout.width*layout.height)layout={width,height,positions};
}
if(!layout)throw new Error('Comic artwork exceeds the 2048-pixel sheet bound');
const {width,height,positions}=layout,raw=Buffer.alloc(width*height*3),entries=[];
for(const item of processed){
 const rect=positions.get(item.entry.id),[x0,y0]=rect;
 for(let y=-gutter;y<item.height+gutter;y++)for(let x=-gutter;x<item.width+gutter;x++){
  const sx=Math.max(0,Math.min(item.width-1,x)),sy=Math.max(0,Math.min(item.height-1,y));
  const src=(sy*item.width+sx)*3,dest=((y0+y)*width+x0+x)*3;
  item.data.copy(raw,dest,src,src+3);
 }
 entries.push({...item.entry,sourceCrop:item.crop,rect,sourceBytes:item.sourceBytes,rawCropSha256:hash(item.data)});
}
const directory=path.join(root,'dist/comic-art');
await fs.mkdir(directory,{recursive:true});
const bytes=await sharp(raw,{raw:{width,height,channels:3}})
 .webp({quality:82,effort:6,smartSubsample:true}).toBuffer();
await fs.writeFile(path.join(directory,'comic-covers.webp'),bytes);
const atlas={file:'dist/comic-art/comic-covers.webp',width,height,bytes:bytes.length,sha256:hash(bytes),gutter,
 encoding:'WebP quality82',entries:entries.length};
const runtime=entries.map(entry=>({id:entry.id,name:entry.name,rect:entry.rect}));
const module=[
 '// Generated by tools/build-comic-artwork.mjs from original comic-cover scans.',
 `// Source credits and exact crops: tools/reference/${path.basename(sourcePath)}.`,
 `export const comicCoverAtlas=Object.freeze({width:${width},height:${height},source:new URL('./comic-art/comic-covers.webp',import.meta.url).href});`,
 `export const comicCovers=Object.freeze(${JSON.stringify(runtime,null,2)}.map(entry=>Object.freeze({...entry,rect:Object.freeze(entry.rect)})));`
].join('\n')+'\n';
await fs.writeFile(path.join(root,'dist/comic-art-data.mjs'),module);
const receipt={release,method:'Original source-pixel comic fronts; explicit rectangles or recorded four-corner perspective correction; proportional downsizing to fit192×272; two-pixel edge-extruded gutters; one shared WebP sheet.',
 sourceManifest:path.basename(sourcePath),atlas,entries};
await fs.writeFile(path.join(root,`tools/reference/comic-artwork-${release}.json`),JSON.stringify(receipt,null,2)+'\n');
console.log(JSON.stringify({atlas,originalBytes:processed.reduce((sum,item)=>sum+item.sourceBytes,0),runtimeMetadata:'dist/comic-art-data.mjs'}));
