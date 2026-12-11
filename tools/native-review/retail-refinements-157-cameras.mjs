// Focused review of the actual window figures, all Sam Goody frontages and
// alternate Comic City interior face. These do not replace player bookmarks.
import {writeFile,mkdir} from 'node:fs/promises';
import {resolve,dirname} from 'node:path';
import {fileURLToPath,pathToFileURL} from 'node:url';
const [outputArg,era='photo',distArg]=process.argv.slice(2);
if(!outputArg||!['brick','photo'].includes(era))
 throw new Error('Usage: node tools/native-review/retail-refinements-157-cameras.mjs OUTPUT [brick|photo] [DIST]');
const output=resolve(outputArg),dist=resolve(distArg||fileURLToPath(new URL('../../dist',import.meta.url)));
const {places,placeForEra,world,RISE,retailRooms,blocksForEra,shopFace}=await import(pathToFileURL(resolve(dist,'plan.mjs')));
const {cameraNear,cameraFar}=await import(pathToFileURL(resolve(dist,'render-depth.mjs')));
const defaults={near:cameraNear,far:cameraFar,area:'indoor',mode:'day',lensShift:0},views={};
const pose=(p,target,base,eyeHeight=1.64,lookHeight=2.0,fov=69)=>{
 const [x,z]=world(p),[tx,tz]=world(target);
 return {...defaults,eye:[x,base+eyeHeight,z],look:[tx,base+lookHeight,tz],fov};
};
for(const room of retailRooms.filter(r=>[106,144,375].includes(r.id))){
 const base=room.level*RISE;
 for(const id of [room.slug,room.view.id]){
  const raw=places.find(p=>p.id===id);if(!raw)continue;
  const p=placeForEra(raw,era),[x,z]=world(p.p),[tx,tz]=world(p.target),height=(p.height??base)+1.64;
  views[id]={...defaults,eye:[x,height,z],look:[tx,height+Math.hypot(tx-x,tz-z)*Math.tan(p.pitch??0),tz],fov:p.fov||69};
 }
 views[room.slug+'-display']=pose(room.front.point(.5,4.1),room.front.point(.5,-.48),base,1.64,2.30,72);
}
let samFace=0;
for(const [level,rows] of blocksForEra(era).entries())for(const block of rows)for(const [index,id] of block.ids.entries()){
 if(![106,375].includes(id))continue;
 const face=shopFace(block,index),base=level*RISE;
 if(id===106){
  const names=era==='brick'?['optimus-prime','luke-skywalker']:['dino-megazord','iron-man'];
  face.windows.forEach(([lo,hi],i)=>{
   const u=(lo+hi)/2;
   views['kb-'+names[i]]=pose(face.point(u,2.45),face.point(u,-.45),base,1.92,1.90,48);
  });
 }else{
  // Separate flank poses expose panes hidden from the main entrance view.
  views['sam-goody-frontage-'+samFace++]=pose(face.point(.5,Math.max(3.2,face.w*.52)),face.point(.5,-.45),base,1.64,2.05,75);
 }
}
await mkdir(dirname(output),{recursive:true});
await writeFile(output,JSON.stringify(views,null,2)+'\n');
console.log(JSON.stringify({era,views:Object.keys(views),output}));
