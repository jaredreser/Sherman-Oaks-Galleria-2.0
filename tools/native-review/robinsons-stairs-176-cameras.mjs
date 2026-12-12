// Actual standing viewpoints at the foot and top of the new classic indoor
// staircase. These QA views do not replace public bookmarks or fallbacks.
import {writeFile,mkdir} from 'node:fs/promises';
import {dirname,resolve} from 'node:path';
import {fileURLToPath,pathToFileURL} from 'node:url';

const [outputArg,distArg]=process.argv.slice(2);
if(!outputArg)throw new Error('Usage: node tools/native-review/robinsons-stairs-176-cameras.mjs OUTPUT [DIST]');
const output=resolve(outputArg),dist=resolve(distArg||fileURLToPath(new URL('../../dist',import.meta.url)));
const {world,RISE}=await import(pathToFileURL(resolve(dist,'plan.mjs')).href);
const {cameraNear, cameraFar}=await import(pathToFileURL(resolve(dist,'render-depth.mjs')).href);
const camera=(p,height,target,lookHeight,fov=72)=>{
 const [x,z]=world(p),[tx,tz]=world(target);
 return {eye:[x,height+1.64,z],look:[tx,lookHeight,tz],fov,near:cameraNear,far:cameraFar,area:'indoor',mode:'day'};
};
const cameras={
 'robinsons-stairs-ground':camera([228,382],0,[245,402],3.1),
 'robinsons-stairs-level3':camera([257,384],2*RISE,[245,402],1.5*RISE+.65)
};
await mkdir(dirname(output),{recursive:true});await writeFile(output,JSON.stringify(cameras,null,2)+'\n');
console.log(JSON.stringify({output,views:Object.keys(cameras)}));
