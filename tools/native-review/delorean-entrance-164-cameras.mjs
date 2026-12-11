// Review the actual starter car, its curb, and the Galleria entrance together.
import {writeFile,mkdir} from 'node:fs/promises';
import {dirname,resolve} from 'node:path';
import {pathToFileURL} from 'node:url';
const [outputArg,era='brick',distArg]=process.argv.slice(2);
if(!outputArg||!['brick','photo','modern'].includes(era))throw new Error('Usage: node tools/native-review/delorean-entrance-164-cameras.mjs OUTPUT [brick|photo|modern] [DIST]');
const dist=resolve(distArg||'dist'),output=resolve(outputArg);
const {fleetHomes}=await import(pathToFileURL(resolve(dist,'driving.mjs')));
const {world}=await import(pathToFileURL(resolve(dist,'plan.mjs')));
const {venturaYaw}=await import(pathToFileURL(resolve(dist,'road-grid.mjs')));
const {cameraNear,cameraFar}=await import(pathToFileURL(resolve(dist,'render-depth.mjs')));
const home=fleetHomes.find(home=>home.profile==='DeLorean'),[x,z]=world(home.p);
const approach=era==='modern'?[324.5,503.5]:[321.5,501.5],[ex,ez]=world(approach);
const s=Math.sin(-venturaYaw),c=Math.cos(-venturaYaw);
const cameras={'delorean-front-entrance':{
 eye:[x+c*8-s*14,3.6,z+s*8+c*14],look:[(x+ex)/2,1.4,(z+ez)/2],
 fov:56,near:cameraNear,far:cameraFar,area:'outdoor',mode:'day',lensShift:0
}};
await mkdir(dirname(output),{recursive:true});await writeFile(output,JSON.stringify(cameras,null,2)+'\n');
console.log(JSON.stringify({output,era,home:home.p,entranceApproach:approach,views:Object.keys(cameras)}));
