// Actual storefront and interior bookmarks for the enlarged window displays
// and matching indoor signs. QA poses do not replace public fallback cameras.
import {writeFile,mkdir} from 'node:fs/promises';
import {resolve,dirname} from 'node:path';
import {fileURLToPath,pathToFileURL} from 'node:url';
const [outputArg,era='photo',distArg]=process.argv.slice(2);
if(!outputArg||!['brick','photo'].includes(era))
 throw new Error('Usage: node tools/native-review/retail-displays-156-cameras.mjs OUTPUT [brick|photo] [DIST]');
const output=resolve(outputArg),dist=resolve(distArg||fileURLToPath(new URL('../../dist',import.meta.url)));
const {places,placeForEra,world,RISE,retailRooms}=await import(pathToFileURL(resolve(dist,'plan.mjs')).href);
const {cameraNear,cameraFar}=await import(pathToFileURL(resolve(dist,'render-depth.mjs')).href);
const base={near:cameraNear,far:cameraFar,area:'indoor',mode:'day',lensShift:0};
function camera(p){
 const [x,z]=world(p.p),[tx,tz]=world(p.target),height=(p.height??p.level*RISE)+1.64;
 return {...base,eye:[x,height,z],look:[tx,height+Math.hypot(tx-x,tz-z)*Math.tan(p.pitch??0),tz],fov:p.fov||69,lensShift:p.lensShift||0};
}
const views={};
for(const room of retailRooms.filter(r=>[106,144,238,375,125].includes(r.id)&&(!r.finish||r.finish===era))){
 for(const id of [room.slug,room.view.id]){
  const p=places.find(p=>p.id===id);if(p)views[id]=camera(placeForEra(p,era));
 }
 // A centered window review includes both display alcoves and the fascia.
 const p=room.front.point(.5,4.1),t=room.front.point(.5,-.48),[x,z]=world(p),[tx,tz]=world(t);
 views[room.slug+'-display']={...base,eye:[x,room.level*RISE+1.64,z],look:[tx,room.level*RISE+2.30,tz],fov:72};
}
await mkdir(dirname(output),{recursive:true});
await writeFile(output,JSON.stringify(views,null,2)+'\n');
console.log(JSON.stringify({era,views:Object.keys(views),output}));
