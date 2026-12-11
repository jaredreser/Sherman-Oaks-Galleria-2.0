// Restore real source detail for the few covers enlarged in storefront windows.
// Usage: node tools/build-window-covers.mjs SOURCE_CACHE [SOURCE_MANIFEST]
// Shelf artwork remains in its existing compact atlases.
import fs from 'node:fs/promises';
import path from 'node:path';
import {createHash} from 'node:crypto';
import {createRequire} from 'node:module';
import {fileURLToPath} from 'node:url';
const require=createRequire(process.env.CODEX_PRIMARY_RUNTIME_NODE_MODULES
 ?path.join(process.env.CODEX_PRIMARY_RUNTIME_NODE_MODULES,'index.js'):import.meta.url);
const sharp=require('sharp'),root=path.resolve(path.dirname(fileURLToPath(import.meta.url)),'..');
if(!process.argv[2])throw new Error('Supply the original source cache directory.');
const cache=path.resolve(process.argv[2]);
const sourcePath=path.resolve(process.argv[3]||path.join(root,'tools/reference/window-covers-158-sources.json'));
const manifest=JSON.parse(await fs.readFile(sourcePath,'utf8'));
// Optional output names allow a small window-only addition without rebuilding
// the approved cover atlases or changing their source records.
const output=manifest.output||{},release=manifest.release||158;
const atlasPrefix=output.atlasPrefix||'covers',moduleFile=output.module||'window-cover-data.mjs';
const exportName=output.exportName||'windowCoverArt',receiptFile=output.receipt||'window-covers-158.json';
for(const value of [atlasPrefix,moduleFile,receiptFile])if(!/^[a-z0-9.-]+$/i.test(value))throw new Error('Invalid output name');
if(!/^[A-Za-z_$][\w$]*$/.test(exportName))throw new Error('Invalid exported name');
const hash=bytes=>createHash('sha256').update(bytes).digest('hex');
const gutter=2,limit=2048,maxEdge=508,entries=[],ids=new Set();

function homography(quad){
 const rows=[];
 for(const [[u,v],[x,y]] of [[0,0],[1,0],[1,1],[0,1]].map((uv,i)=>[uv,quad[i]]))
  rows.push([u,v,1,0,0,0,-u*x,-v*x,x],[0,0,0,u,v,1,-u*y,-v*y,y]);
 for(let c=0;c<8;c++){
  let pivot=c;for(let r=c+1;r<8;r++)if(Math.abs(rows[r][c])>Math.abs(rows[pivot][c]))pivot=r;
  [rows[c],rows[pivot]]=[rows[pivot],rows[c]];
  const divisor=rows[c][c];if(Math.abs(divisor)<1e-12)throw new Error('Degenerate source quadrilateral');
  for(let k=c;k<=8;k++)rows[c][k]/=divisor;
  for(let r=0;r<8;r++)if(r!==c){const factor=rows[r][c];for(let k=c;k<=8;k++)rows[r][k]-=factor*rows[c][k]}
 }
 return rows.map(row=>row[8]);
}
async function correctedPhoto(bytes,entry){
 const {data,info}=await sharp(bytes).flatten({background:'#161419'}).removeAlpha().raw().toBuffer({resolveWithObject:true});
 const quad=entry.sourceQuad,H=homography(quad);
 const distance=(a,b)=>Math.hypot(a[0]-b[0],a[1]-b[1]);
 const nativeW=Math.floor(Math.min(distance(quad[0],quad[1]),distance(quad[3],quad[2])));
 const nativeH=Math.floor(Math.min(distance(quad[0],quad[3]),distance(quad[1],quad[2])));
 const aspect=entry.frontAspect||nativeW/nativeH;
 const height=Math.min(maxEdge,nativeH,Math.floor(nativeW/aspect)),width=Math.round(height*aspect);
 const raw=Buffer.alloc(width*height*3);
 for(let y=0;y<height;y++)for(let x=0;x<width;x++){
  const u=(x+.5)/width,v=(y+.5)/height,den=H[6]*u+H[7]*v+1;
  const sx=Math.max(0,Math.min(info.width-1.001,(H[0]*u+H[1]*v+H[2])/den));
  const sy=Math.max(0,Math.min(info.height-1.001,(H[3]*u+H[4]*v+H[5])/den));
  const ix=Math.floor(sx),iy=Math.floor(sy),fx=sx-ix,fy=sy-iy;
  for(let c=0;c<3;c++){
   const at=(a,b)=>data[(b*info.width+a)*info.channels+c];
   raw[(y*width+x)*3+c]=Math.round((at(ix,iy)*(1-fx)+at(ix+1,iy)*fx)*(1-fy)+(at(ix,iy+1)*(1-fx)+at(ix+1,iy+1)*fx)*fy);
  }
 }
 return {raw,width,height,sourceCropDimensions:[nativeW,nativeH]};
}

for(const entry of manifest.entries){
 if(!entry.id||ids.has(entry.id))throw new Error('Missing or duplicate cover id');ids.add(entry.id);
 const source=await fs.readFile(path.join(cache,entry.filename));
 if(hash(source)!==entry.sha256)throw new Error(entry.id+': source checksum changed');
 const meta=await sharp(source).metadata();
 if(meta.width!==entry.width||meta.height!==entry.height)throw new Error(entry.id+': source dimensions changed');
 let extracted;
 if(entry.sourceQuad)extracted=await correctedPhoto(source,entry);
 else{
  const [left,top,width,height]=entry.crop||[0,0,meta.width,meta.height];
  if(![left,top,width,height].every(Number.isInteger)||left<0||top<0||width<1||height<1||left+width>meta.width||top+height>meta.height)
   throw new Error(entry.id+': invalid complete-front crop');
  const album=entry.kind==='album-cover',size=album?Math.min(maxEdge,width,height):maxEdge;
  const {data,info}=await sharp(source).extract({left,top,width,height}).flatten({background:'#161419'})
   .resize(size,size,{fit:album?'contain':'inside',background:'#161419',withoutEnlargement:true,kernel:'lanczos3'}).removeAlpha().raw().toBuffer({resolveWithObject:true});
  extracted={raw:data,width:info.width,height:info.height,sourceCropDimensions:[width,height]};
 }
 if(extracted.raw.length!==extracted.width*extracted.height*3)throw new Error('Expected RGB crop');
 entries.push({...entry,...extracted,sourceDimensions:[meta.width,meta.height],sourceBytes:source.length,rawCropSha256:hash(extracted.raw)});
}

// Deterministic shelf packing, sorted by size. Full square album fronts pack
// four across; taller comic/game fronts occupy the remaining compact page.
const pages=[];
for(const entry of [...entries].sort((a,b)=>b.height-a.height||b.width-a.width||a.id.localeCompare(b.id))){
 const w=entry.width+gutter*2,h=entry.height+gutter*2;
 let page=pages.at(-1);
 if(!page){page={x:0,y:0,row:0,usedWidth:0,height:0,entries:[]};pages.push(page)}
 if(page.x+w>limit){page.x=0;page.y+=page.row;page.row=0}
 if(page.y+h>limit){page={x:0,y:0,row:0,usedWidth:0,height:0,entries:[]};pages.push(page)}
 entry.page=pages.length-1;entry.rect=[page.x+gutter,page.y+gutter,entry.width,entry.height];
 page.entries.push(entry);page.x+=w;page.row=Math.max(page.row,h);page.usedWidth=Math.max(page.usedWidth,page.x);page.height=Math.max(page.height,page.y+h);
}
const out=path.join(root,'dist/window-art');await fs.mkdir(out,{recursive:true});
const atlases=[];
for(const [index,page] of pages.entries()){
 const width=page.usedWidth,height=page.height,raw=Buffer.alloc(width*height*3);
 for(const entry of page.entries){
  const [left,top,w,h]=entry.rect;
  for(let y=-gutter;y<h+gutter;y++)for(let x=-gutter;x<w+gutter;x++){
   const sx=Math.max(0,Math.min(w-1,x)),sy=Math.max(0,Math.min(h-1,y));
   entry.raw.copy(raw,((top+y)*width+left+x)*3,(sy*w+sx)*3,(sy*w+sx)*3+3);
  }
 }
 const filename=`${atlasPrefix}-${index+1}.webp`;
 const bytes=await sharp(raw,{raw:{width,height,channels:3}}).webp({quality:87,effort:6,smartSubsample:true}).toBuffer();
 await fs.writeFile(path.join(out,filename),bytes);
 atlases.push({filename,file:'dist/window-art/'+filename,width,height,bytes:bytes.length,sha256:hash(bytes)});
}
const specs=Object.fromEntries(entries.map(entry=>[entry.id,{id:entry.id,name:entry.name,atlasIndex:entry.page,rect:entry.rect,sourceCropDimensions:entry.sourceCropDimensions}]));
await fs.writeFile(path.join(root,'dist',moduleFile),[
 '// Generated from original source pixels by tools/build-window-covers.mjs.',
 `// Full sources, rights-holder links and crops: tools/reference/${path.basename(sourcePath)}.`,
 `const atlases=[${atlases.map(a=>`Object.freeze({width:${a.width},height:${a.height},source:new URL('./window-art/${a.filename}',import.meta.url).href})`).join(',\n')}];`,
 `export const ${exportName}=Object.freeze(Object.fromEntries(Object.entries(${JSON.stringify(specs,null,2)}).map(([id,spec])=>[id,Object.freeze({...spec,atlas:atlases[spec.atlasIndex],rect:Object.freeze(spec.rect),sourceCropDimensions:Object.freeze(spec.sourceCropDimensions)})])));`
 ].join('\n')+'\n');
const receipt={release,method:'Recorded complete-front crops from retained original source files; Lanczos3 reduction without enlargement; supplied quadrilateral photographs use their recorded projective crops at native sampled detail; two-pixel edge gutters; WebP quality87.',sourceManifest:path.basename(sourcePath),maxEdge,gutter,atlases,entries:entries.map(({raw,...entry})=>entry)};
await fs.writeFile(path.join(root,'tools/reference',receiptFile),JSON.stringify(receipt,null,2)+'\n');
console.log(JSON.stringify({covers:entries.length,atlases,bytes:atlases.reduce((s,a)=>s+a.bytes,0),decodedSourceBytes:atlases.reduce((s,a)=>s+a.width*a.height*4,0)}));
