#!/usr/bin/env node
// Render every actual production package-art function from the frozen local sheet.
// Usage: node tools/render-toy-package-gallery.mjs OUTPUT_DIRECTORY [DIST]
import {createRequire} from 'node:module';
import {createHash} from 'node:crypto';
import {existsSync,mkdirSync,readFileSync,writeFileSync} from 'node:fs';
import {isAbsolute,relative,resolve,sep} from 'node:path';
import {fileURLToPath,pathToFileURL} from 'node:url';

const [outputArg,distArg]=process.argv.slice(2);
if(!outputArg)throw new Error('Usage: node tools/render-toy-package-gallery.mjs OUTPUT_DIRECTORY [DIST]');
const dist=resolve(distArg||fileURLToPath(new URL('../dist',import.meta.url))),output=resolve(outputArg);
if(output===dist||output.startsWith(dist+sep))throw new Error('Gallery output must be outside production dist');
const hash=data=>createHash('sha256').update(data).digest('hex');
const runtime=process.env.CODEX_PRIMARY_RUNTIME_NODE_MODULES||'/opt/codex/runtimes/codex-primary-runtime/dependencies/node/node_modules';
const require=createRequire(resolve(runtime,'toy-gallery-loader.cjs'));
const {createCanvas,Image:NativeImage,GlobalFonts}=require('@napi-rs/canvas');
for(const style of ['Regular','Bold']){
 const font='/usr/share/fonts/truetype/liberation/LiberationSans-'+style+'.ttf';
 if(!existsSync(font)||!GlobalFonts.registerFromPath(font,'Arial'))throw new Error('Missing production review font: '+font);
}
const pending=[],assets={};
class TrackedImage extends NativeImage{
 set src(value){
  const text=String(value);
  if(/^https?:/.test(text))throw new Error('Gallery requires frozen local artwork');
  const path=text.startsWith('file:')?fileURLToPath(new URL(text)):resolve(dist,text),name=relative(dist,path);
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
const modulePaths=['stock-toys.mjs','toy-art-data.mjs','retail-image-atlas.mjs'];
const sourceHashes=Object.fromEntries(modulePaths.map(name=>[name,hash(readFileSync(resolve(dist,name)))]));
const mod=name=>import(pathToFileURL(resolve(dist,name)).href);
const {toyStock80,toyStock90}=await mod('stock-toys.mjs');
const {TOY_ART_ATLAS}=await mod('toy-art-data.mjs');
const {onRetailImageReady,drawRetailImage}=await mod('retail-image-atlas.mjs');
let artworkReady=false;onRetailImageReady(TOY_ART_ATLAS,()=>{artworkReady=true});
await Promise.all(pending);
if(!artworkReady||pending.length!==1)throw new Error('Expected one fully loaded shared toy package image');
const probe=createCanvas(1,1);
if(!drawRetailImage(TOY_ART_ATLAS,[0,0,1,1],probe.getContext('2d'),1,1))throw new Error('Production artwork is still pending');
function lines(g,text,width){
 const result=[];let line='';
 for(const word of text.split(/\s+/)){
  const candidate=line?line+' '+word:word;
  if(line&&g.measureText(candidate).width>width){result.push(line);line=word}else line=candidate;
 }
 if(line)result.push(line);return result;
}
function gallery(name,title,items){
 const columns=5,cellWidth=300,artWidth=272,artHeight=290,header=82,gap=18,labelHeight=76,cellHeight=artHeight+labelHeight+gap;
 const canvas=createCanvas(columns*cellWidth+gap*2,header+Math.ceil(items.length/columns)*cellHeight+gap),g=canvas.getContext('2d');
 g.fillStyle='#eeeae2';g.fillRect(0,0,canvas.width,canvas.height);
 g.fillStyle='#173f38';g.font='bold 28px Arial';g.fillText(title,gap,36);
 g.fillStyle='#4c5551';g.font='16px Arial';g.fillText(items.length+' original package fronts | production artwork and original front proportions',gap,62);
 const packages=[];
 items.forEach((item,index)=>{
  const aspect=item.toyPackage?.aspect;
  if(!(aspect>0))throw new Error('Missing package aspect: '+item.name);
  const height=Math.round(Math.min(artHeight,artWidth/aspect)),width=Math.round(height*aspect);
  const card=createCanvas(width,height);item.art(card.getContext('2d'),width,height);
  const cellX=gap+(index%columns)*cellWidth,cellY=header+Math.floor(index/columns)*cellHeight;
  g.drawImage(card,cellX+(cellWidth-width)/2,cellY+(artHeight-height)/2);
  g.fillStyle='#253c35';g.font='bold 16px Arial';g.textAlign='center';g.textBaseline='top';
  let baseline=cellY+artHeight+10;
  for(const text of lines(g,item.name,cellWidth-20)){g.fillText(text,cellX+cellWidth/2,baseline);baseline+=18}
  g.font='13px Arial';g.fillStyle='#5a625d';g.fillText(item.year+' debut · '+item.era,cellX+cellWidth/2,baseline+3);
  if(baseline+20>cellY+cellHeight)throw new Error('Label would overlap next row: '+item.name);
  packages.push({name:item.name,year:item.year,era:item.era,aspect,sourceRect:item.toyPackage.rect,renderedPixels:[width,height],modelSize:item.size});
 });
 const path=resolve(output,name+'.jpg'),bytes=canvas.toBuffer('image/jpeg',94);writeFileSync(path,bytes);
 return{path,width:canvas.width,height:canvas.height,bytes:bytes.length,sha256:hash(bytes),packages};
}
mkdirSync(output,{recursive:true});
const galleries=[gallery('1980s-toy-packages','Kay-Bee Toys · 1980s',toyStock80),gallery('1990s-toy-packages','KB Toys · 1990s',toyStock90)];
for(const [name,digest] of Object.entries(sourceHashes))if(hash(readFileSync(resolve(dist,name)))!==digest)throw new Error('Source changed while rendering: '+name);
for(const [name,digest] of Object.entries(assets))if(hash(readFileSync(resolve(dist,name)))!==digest)throw new Error('Artwork changed while rendering: '+name);
writeFileSync(resolve(output,'toy-gallery-receipt.json'),JSON.stringify({sourceHashes,assets,sourceRequests:pending.length,artworkReady,galleries},null,2)+'\n');
console.log(JSON.stringify({sourceRequests:pending.length,artworkReady,totalPackages:galleries.reduce((sum,g)=>sum+g.packages.length,0),galleries:galleries.map(({packages,...g})=>({...g,count:packages.length}))},null,2));
