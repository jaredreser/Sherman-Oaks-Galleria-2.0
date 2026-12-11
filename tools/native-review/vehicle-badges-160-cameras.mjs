// Offline close-up photographs use the actual fleet homes and body poses.
// These QA cameras do not create discovery bookmarks or alter player views.
import {writeFile,mkdir} from 'node:fs/promises';
import {resolve,dirname} from 'node:path';
import {pathToFileURL} from 'node:url';
const [outputArg,distArg]=process.argv.slice(2);
if(!outputArg)throw new Error('Usage: node tools/native-review/vehicle-badges-160-cameras.mjs OUTPUT [DIST]');
const dist=resolve(distArg||'dist'),output=resolve(outputArg);
const {fleetHomes}=await import(pathToFileURL(resolve(dist,'driving.mjs')));
const {world}=await import(pathToFileURL(resolve(dist,'plan.mjs')));
const {cameraNear,cameraFar}=await import(pathToFileURL(resolve(dist,'render-depth.mjs')));
const cameras={};
function add(id,vehicle,eye,look,fov=52){
 const home=fleetHomes.find(h=>h.id===vehicle);if(!home)throw new Error('Unknown fleet vehicle '+vehicle);
 const [x,z]=world(home.p),yaw=-home.yaw,c=Math.cos(yaw),s=Math.sin(yaw);
 const point=([a,b,d])=>[x+c*a+s*d,(home.y??0)+b,z-s*a+c*d];
 cameras[id]={eye:point(eye),look:point(look),fov,near:cameraNear,far:cameraFar,area:'outdoor',mode:'day',lensShift:0};
}
add('ecto-driver','ecto-1',[-6.7,2.7,-7.4],[0,1.4,0],53);
add('ecto-passenger','ecto-1',[6.7,2.7,-7.4],[0,1.4,0],53);
add('ecto-rear','ecto-1',[4.0,2.2,7.5],[0,1.35,1.0],49);
add('ecto-badge','ecto-1',[-3.0,1.0,-.82],[-1.04,.85,-.82],44);
add('optimus-driver','optimus-prime',[-12,5.1,-12],[0,1.9,0],60);
add('optimus-passenger','optimus-prime',[12,5.1,-12],[0,1.9,0],60);
add('optimus-cab-badge','optimus-prime',[-3.5,2.66,-3.95],[-1.22,2.66,-3.95],39);
add('optimus-trailer-badge','optimus-prime',[-4.5,2.45,1.2],[-1.34,2.45,1.2],47);
await mkdir(dirname(output),{recursive:true});await writeFile(output,JSON.stringify(cameras,null,2)+'\n');
console.log(JSON.stringify({output,views:Object.keys(cameras),dist}));
