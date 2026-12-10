// Supplementary production-camera views for the enlarged record store and the
// Level 2 north-stair repair. Keep these separate from public fallback cameras.
import {writeFile,mkdir} from 'node:fs/promises';
import {resolve,dirname} from 'node:path';
import {fileURLToPath,pathToFileURL} from 'node:url';

const [outputArg,era='photo',distArg]=process.argv.slice(2);
if(!outputArg||!['brick','photo'].includes(era))throw new Error('Usage: node tools/native-review/sam-goody-stairs-152-cameras.mjs OUTPUT [brick|photo] [DIST]');
const output=resolve(outputArg),dist=resolve(distArg||fileURLToPath(new URL('../../dist',import.meta.url)));
const {places,placeForEra,world,RISE}=await import(pathToFileURL(resolve(dist,'plan.mjs')).href);
const {cameraNear, cameraFar}=await import(pathToFileURL(resolve(dist,'render-depth.mjs')).href);
function camera(p){
 const [x,z]=world(p.p),[tx,tz]=world(p.target),height=(p.height??p.level*RISE)+1.64;
 return {eye:[x,height,z],look:[tx,height+Math.hypot(tx-x,tz-z)*Math.tan(p.pitch??0),tz],
  fov:p.fov||69,near:cameraNear,far:cameraFar,area:'indoor',mode:'day',lensShift:p.lensShift||0};
}
const views={};
for(const id of ['sam-goody','inside-sam-goody'])views[id]=camera(placeForEra(places.find(p=>p.id===id),era));
views['north-stairs-level2']=camera({p:[142.45304524469225,156.70398049306112],
 target:[138.95100139532352,177.71792083934312],height:5.14,pitch:.31,fov:70});
await mkdir(dirname(output),{recursive:true});
await writeFile(output,JSON.stringify(views,null,2)+'\n');
console.log(JSON.stringify({era,views:Object.keys(views),output}));
