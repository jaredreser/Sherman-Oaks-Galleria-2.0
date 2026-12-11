// Before/after photographs of the four existing production vehicles at home.
// Review poses never move fleet cars or change the player's discovery views.
import {writeFile,mkdir} from 'node:fs/promises';
import {resolve,dirname} from 'node:path';
import {pathToFileURL} from 'node:url';
const [outputArg,distArg]=process.argv.slice(2);
if(!outputArg)throw new Error('Usage: node tools/native-review/vehicle-decals-162-cameras.mjs OUTPUT [DIST]');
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
add('tmnt-driver','tmnt-van',[-4.9,2.65,-1.0],[0,1.45,.2],49);
add('tmnt-passenger','tmnt-van',[4.9,2.65,-1.0],[0,1.45,.2],49);
add('tmnt-front','tmnt-van',[0,1.70,-5.0],[0,1.30,-2.30],55);
add('tmnt-shell','tmnt-van',[2.7,4.8,-.3],[0,2.30,.23],52);
add('tmnt-rear','tmnt-van',[0,1.58,4.65],[0,1.08,2.60],50);
add('ateam-driver','a-team-van',[-5.5,2.5,-6.4],[0,1.18,0],55);
add('ateam-grille','a-team-van',[0,1.10,-4.0],[0,.86,-2.53],55);
add('ateam-plate','a-team-van',[.40,1.35,4.00],[0,1.00,2.59],45);
add('batmobile-front','batmobile-1989',[-4.4,3.0,-5.7],[0,.78,-.6],54);
add('batmobile-hood','batmobile-1989',[-1.8,2.6,-3.7],[0,.94,-1.70],45);
add('optimus-rear','optimus-prime',[-4.5,3.1,11.0],[0,2.1,5.4],49);
add('optimus-rear-badge','optimus-prime',[0,2.6,9.2],[0,2.55,6.42],48);
await mkdir(dirname(output),{recursive:true});await writeFile(output,JSON.stringify(cameras,null,2)+'\n');
console.log(JSON.stringify({output,views:Object.keys(cameras),dist}));
