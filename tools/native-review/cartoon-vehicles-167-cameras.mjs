// Review the production cartoon cars in their actual top-deck homes.
import {writeFile,mkdir} from 'node:fs/promises';
import {resolve,dirname} from 'node:path';
import {pathToFileURL} from 'node:url';
const [outputArg,distArg]=process.argv.slice(2);
if(!outputArg)throw new Error('Usage: node tools/native-review/cartoon-vehicles-167-cameras.mjs OUTPUT [DIST]');
const dist=resolve(distArg||'dist'),output=resolve(outputArg);
const {cartoonVehicleHomes}=await import(pathToFileURL(resolve(dist,'cartoon-vehicles-plan.mjs')));
const {world}=await import(pathToFileURL(resolve(dist,'plan.mjs')));
const {cameraNear,cameraFar}=await import(pathToFileURL(resolve(dist,'render-depth.mjs')));
const cameras={};
function add(id,home,eye,look,fov=53){
 const [x,z]=world(home.p),yaw=-home.yaw,c=Math.cos(yaw),s=Math.sin(yaw);
 const point=([a,b,d])=>[x+c*a+s*d,home.y+b,z-s*a+c*d];
 cameras[id]={eye:point(eye),look:point(look),fov,near:cameraNear,far:cameraFar,area:'outdoor',mode:'day',lensShift:0};
}
for(const home of cartoonVehicleHomes){
 add(home.id,home,[-5.0,3.0,-6.7],[0,1.15,0]);
 add(home.id+'-side',home,[-6.2,2.25,.35],[0,1.1,0],54);
}
const center=cartoonVehicleHomes.reduce((p,h)=>[p[0]+h.p[0]/2,p[1]+h.p[1]/2],[0,0]);
const eye=world([center[0]+9,center[1]+57]),look=world(center);
cameras['north-roof-cartoons']={eye:[eye[0],cartoonVehicleHomes[0].y+6.0,eye[1]],look:[look[0],cartoonVehicleHomes[0].y+1.1,look[1]],
 fov:58,near:cameraNear,far:cameraFar,area:'outdoor',mode:'day',lensShift:0};
await mkdir(dirname(output),{recursive:true});await writeFile(output,JSON.stringify(cameras,null,2)+'\n');
console.log(JSON.stringify({output,views:Object.keys(cameras),dist}));
