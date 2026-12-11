// Review the actual enlarged storefront artwork and period advertisements.
// QA camera poses are separate from the unchanged player bookmarks.
import {writeFile,mkdir} from 'node:fs/promises';
import {resolve,dirname} from 'node:path';
import {fileURLToPath,pathToFileURL} from 'node:url';
const [outputArg,era='photo',distArg]=process.argv.slice(2);
if(!outputArg||!['brick','photo'].includes(era))
 throw new Error('Usage: node tools/native-review/window-artwork-158-cameras.mjs OUTPUT [brick|photo] [DIST]');
const output=resolve(outputArg),dist=resolve(distArg||fileURLToPath(new URL('../../dist',import.meta.url)));
const {world,RISE,retailRooms,blocksForEra,shopFace}=await import(pathToFileURL(resolve(dist,'plan.mjs')));
const {cameraNear,cameraFar}=await import(pathToFileURL(resolve(dist,'render-depth.mjs')));
const defaults={near:cameraNear,far:cameraFar,area:'indoor',mode:'day',lensShift:0},views={};
const pose=(p,target,base,eyeHeight=1.64,lookHeight=2.0,fov=69)=>{
 const [x,z]=world(p),[tx,tz]=world(target);
 return {...defaults,eye:[x,base+eyeHeight,z],look:[tx,base+lookHeight,tz],fov};
};
for(const room of retailRooms.filter(r=>[144,238,375,380,125].includes(r.id)&&(!r.finish||r.finish===era)))
 views[room.slug+'-display']=pose(room.front.point(.5,4.1),room.front.point(.5,-.45),room.level*RISE,1.64,2.30,72);
const counts=new Map();
for(const [level,rows] of blocksForEra(era).entries())for(const block of rows)for(const [index,id] of block.ids.entries()){
 if(![144,238,375,380,125].includes(id))continue;
 const face=shopFace(block,index),base=level*RISE,slug=retailRooms.find(room=>room.id===id)?.slug||String(id);
 const count=counts.get(id)||0;counts.set(id,count+1);
 if(id===375||id===380)
  views[slug+'-frontage-'+count]=pose(face.point(.5,Math.max(3.2,face.w*.52)),face.point(.5,-.45),base,1.64,2.05,75);
 if([144,238,375,380].includes(id))face.windows.forEach(([lo,hi],side)=>{
  const spans=Math.max(1,Math.ceil(face.w*(hi-lo)/2.5));
  for(let pane=0;pane<spans;pane++){
   const u=lo+(hi-lo)*(pane+.5)/spans;
   views[`${slug}-detail-${count}-${side}-${pane}`]=pose(face.point(u,2.4),face.point(u,-.45),base,1.90,1.91,48);
  }
 });
}
await mkdir(dirname(output),{recursive:true});
await writeFile(output,JSON.stringify(views,null,2)+'\n');
console.log(JSON.stringify({era,views:Object.keys(views),output}));
