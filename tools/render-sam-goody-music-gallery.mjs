#!/usr/bin/env node
// Render production Sam Goody package-art functions against the frozen local
// music atlas. Labels sit outside each product; game geometry is not recreated.
// Usage: node tools/render-sam-goody-music-gallery.mjs OUTPUT_DIRECTORY [DIST]
import {createRequire} from 'node:module';
import {createHash} from 'node:crypto';
import {existsSync,mkdirSync,readFileSync,writeFileSync} from 'node:fs';
import {isAbsolute,relative,resolve,sep} from 'node:path';
import {fileURLToPath,pathToFileURL} from 'node:url';

const [outputArg,distArg]=process.argv.slice(2);
if(!outputArg){console.error('Usage: node tools/render-sam-goody-music-gallery.mjs OUTPUT_DIRECTORY [DIST]');process.exit(2)}
const dist=resolve(distArg||fileURLToPath(new URL('../dist',import.meta.url)));
const output=resolve(outputArg);
if(output===dist||output.startsWith(dist+sep))throw new Error('Gallery output must be outside production dist');
const hash=data=>createHash('sha256').update(data).digest('hex');
const runtime=process.env.CODEX_PRIMARY_RUNTIME_NODE_MODULES||'/opt/codex/runtimes/codex-primary-runtime/dependencies/node/node_modules';
const require=createRequire(resolve(runtime,'sam-goody-gallery-loader.cjs'));
const {createCanvas,Image:NativeImage,GlobalFonts}=require('@napi-rs/canvas');
for(const style of ['Regular','Bold','Italic','BoldItalic']){
 const font='/usr/share/fonts/truetype/liberation/LiberationSans-'+style+'.ttf';
 if(!existsSync(font)||!GlobalFonts.registerFromPath(font,'Arial'))throw new Error('Missing production review font: '+font);
}

const pending=[],assets={};
class TrackedImage extends NativeImage{
 set src(value){
  const text=String(value);
  if(/^https?:/.test(text))throw new Error('Gallery requires frozen local artwork');
  const path=text.startsWith('file:')?fileURLToPath(new URL(text)):resolve(dist,text);
  const name=relative(dist,path);
  if(name.startsWith('..'+sep)||isAbsolute(name))throw new Error('Image is outside production dist: '+text);
  const bytes=readFileSync(path);assets[name]=hash(bytes);
  const onload=this.onload,onerror=this.onerror;let complete,fail;
  pending.push(new Promise((resolve,reject)=>{complete=resolve;fail=reject}));
  this.onload=(...args)=>{try{onload?.apply(this,args);complete()}catch(error){fail(error)}};
  this.onerror=(...args)=>{try{onerror?.apply(this,args)}finally{fail(args[0] instanceof Error?args[0]:new Error('Artwork decode failed'))}};
  try{super.src=bytes}catch(error){fail(error)}
 }
 get src(){return super.src}
}
globalThis.Image=TrackedImage;globalThis.window={dispatchEvent(){return true}};
const modulePaths=['stock-sam-goody.mjs','music-art-data.mjs','retail-image-atlas.mjs'];
const sourceHashes=Object.fromEntries(modulePaths.map(name=>[name,hash(readFileSync(resolve(dist,name)))]));
const mod=name=>import(pathToFileURL(resolve(dist,name)).href);
const {samGoodyVinyl,samGoodyCassettes,samGoodyMusic1990s}=await mod('stock-sam-goody.mjs');
const {musicAtlas}=await mod('music-art-data.mjs');
const {onRetailImageReady,drawRetailImage}=await mod('retail-image-atlas.mjs');
let artworkReady=false;onRetailImageReady(musicAtlas,()=>{artworkReady=true});
await Promise.all(pending);
if(!artworkReady||pending.length!==1)throw new Error('Expected one fully loaded shared music image');
const probe=createCanvas(1,1);
if(!drawRetailImage(musicAtlas,[0,0,1,1],probe.getContext('2d'),1,1))throw new Error('Production artwork is still pending');

function lines(g,text,width){
 const result=[];let line='';
 for(const word of text.split(/\s+/)){
  const candidate=line?line+' '+word:word;
  if(line&&g.measureText(candidate).width>width){result.push(line);line=word}else line=candidate;
 }
 if(line)result.push(line);return result;
}
function gallery(name,title,items,columns,cellWidth,artHeight){
 const header=82,gap=18,labelHeight=92,cellHeight=artHeight+labelHeight+gap;
 const canvas=createCanvas(columns*cellWidth+gap*2,header+Math.ceil(items.length/columns)*cellHeight+gap);
 const g=canvas.getContext('2d');g.fillStyle='#eeeae2';g.fillRect(0,0,canvas.width,canvas.height);
 g.fillStyle='#173f38';g.font='bold 28px Arial';g.fillText(title,gap,36);
 g.fillStyle='#4c5551';g.font='16px Arial';g.fillText(items.length+' packages | actual production artwork and case proportions',gap,62);
 const packages=[];
 items.forEach((item,index)=>{
  const width=Math.round(artHeight*item.size[0]/item.size[1]);
  if(width>cellWidth-gap)throw new Error('Package is wider than its gallery cell: '+item.id);
  const card=createCanvas(width,artHeight);item.art(card.getContext('2d'),width,artHeight);
  const x=gap+(index%columns)*cellWidth+(cellWidth-width)/2,y=header+Math.floor(index/columns)*cellHeight;
  g.drawImage(card,x,y);
  g.fillStyle='#253c35';g.font='bold 15px Arial';g.textAlign='center';g.textBaseline='top';
  const mid=gap+(index%columns)*cellWidth+cellWidth/2;let baseline=y+artHeight+10;
  for(const text of lines(g,item.artist,cellWidth-20)){g.fillText(text,mid,baseline);baseline+=17}
  g.fillStyle='#343a37';g.font='14px Arial';
  for(const text of lines(g,item.name,cellWidth-20)){g.fillText(text,mid,baseline);baseline+=16}
  g.font='12px Arial';g.fillStyle='#5a625d';g.fillText(item.year+' · '+item.format,mid,baseline+3);
  if(baseline+19>y+cellHeight)throw new Error('Product label would overlap the next row: '+item.id);
  packages.push({id:item.id,artist:item.artist,name:item.name,year:item.year,format:item.format,size:item.size,renderedPixels:[width,artHeight]});
 });
 const path=resolve(output,name+'.jpg'),bytes=canvas.toBuffer('image/jpeg',94);writeFileSync(path,bytes);
 return {path,width:canvas.width,height:canvas.height,bytes:bytes.length,sha256:hash(bytes),packages};
}
mkdirSync(output,{recursive:true});
const galleries=[
 gallery('1980s-vinyl','Sam Goody · 1980s vinyl',samGoodyVinyl,6,244,216),
 gallery('1980s-cassettes','Sam Goody · 1980s enlarged cassettes',samGoodyCassettes,6,226,276),
 gallery('1990s-cds','Sam Goody · 1990s CDs',samGoodyMusic1990s,5,282,224)
];
for(const [name,digest] of Object.entries(sourceHashes))if(hash(readFileSync(resolve(dist,name)))!==digest)throw new Error('Production source changed while rendering: '+name);
for(const [name,digest] of Object.entries(assets))if(hash(readFileSync(resolve(dist,name)))!==digest)throw new Error('Production artwork changed while rendering: '+name);
const receipt={sourceHashes,assets,sourceRequests:pending.length,artworkReady,galleries};
writeFileSync(resolve(output,'music-gallery-receipt.json'),JSON.stringify(receipt,null,2)+'\n');
console.log(JSON.stringify({sourceRequests:pending.length,artworkReady,totalPackages:galleries.reduce((sum,g)=>sum+g.packages.length,0),galleries:galleries.map(({packages,...gallery})=>({...gallery,count:packages.length}))},null,2));
