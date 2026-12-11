// Actual westbound curb homes. These overview cameras never move fleet models.
import {writeFile,mkdir} from 'node:fs/promises';
import {dirname,resolve} from 'node:path';
import {pathToFileURL} from 'node:url';
const [outputArg,distArg]=process.argv.slice(2);
if(!outputArg)throw new Error('Usage: node tools/native-review/vehicle-curb-163-cameras.mjs OUTPUT [DIST]');
const dist=resolve(distArg||'dist'),output=resolve(outputArg);
const {fleetHomes}=await import(pathToFileURL(resolve(dist,'driving.mjs')));
const {vehicleHomeId}=await import(pathToFileURL(resolve(dist,'vehicle-curb-plan.mjs')));
const {world}=await import(pathToFileURL(resolve(dist,'plan.mjs')));
const {venturaYaw}=await import(pathToFileURL(resolve(dist,'road-grid.mjs')));
const {cameraNear,cameraFar}=await import(pathToFileURL(resolve(dist,'render-depth.mjs')));
const s=Math.sin(-venturaYaw),c=Math.cos(-venturaYaw),cameras={};
function add(id,ids,height,distance,fov,targetHeight=.8){
 const homes=ids.map(id=>fleetHomes.find(home=>vehicleHomeId(home)===id));
 if(homes.some(home=>!home))throw new Error('Missing curb vehicle in '+id);
 const points=homes.map(home=>world(home.p));
 const x=(Math.min(...points.map(p=>p[0]))+Math.max(...points.map(p=>p[0])))/2;
 const z=(Math.min(...points.map(p=>p[1]))+Math.max(...points.map(p=>p[1])))/2;
 cameras[id]={eye:[x-s*distance,height,z+c*distance],look:[x,targetHeight,z],fov,
  near:cameraNear,far:cameraFar,area:'outdoor',mode:'day',lensShift:0};
}
add('curb-west', ['delorean','ecto-1','a-team-van','tmnt-van','kitt'],18,25,58);
add('curb-middle', ['jurassic-explorer','mystery-machine','simpsons-sedan','inspectormobile','kaneda-bike'],16,24,57);
add('curb-junction', ['ferris-ferrari','cobra-hiss','benny-cab','thundertank','angelyne-corvette'],16,24,57);
add('curb-east', ['batmobile-1989','optimus-prime','lafd-truck-88','montana-realty-van','airwolf'],34,27,61,6);
await mkdir(dirname(output),{recursive:true});await writeFile(output,JSON.stringify(cameras,null,2)+'\n');
console.log(JSON.stringify({output,views:Object.keys(cameras),vehicles:20,dist}));
