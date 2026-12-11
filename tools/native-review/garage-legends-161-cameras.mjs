// Offline photographs of the eight production models in their actual P1 stalls.
import {writeFile,mkdir} from 'node:fs/promises';
import {resolve,dirname} from 'node:path';
import {pathToFileURL} from 'node:url';
const [outputArg,distArg]=process.argv.slice(2);
if(!outputArg)throw new Error('Usage: node tools/native-review/garage-legends-161-cameras.mjs OUTPUT [DIST]');
const dist=resolve(distArg||'dist'),output=resolve(outputArg);
const {garageLegendHomes}=await import(pathToFileURL(resolve(dist,'garage-legends-plan.mjs')));
const {world,RISE}=await import(pathToFileURL(resolve(dist,'plan.mjs')));
const {cameraNear,cameraFar}=await import(pathToFileURL(resolve(dist,'render-depth.mjs')));
const cameras={};
function add(id,vehicle,eye,look,fov=54){
 const home=garageLegendHomes.find(h=>h.id===vehicle);if(!home)throw new Error('Unknown P1 vehicle '+vehicle);
 const [x,z]=world(home.p),yaw=-home.yaw,c=Math.cos(yaw),s=Math.sin(yaw);
 const point=([a,b,d])=>[x+c*a+s*d,home.y+b,z-s*a+c*d];
 cameras[id]={eye:point(eye),look:point(look),fov,near:cameraNear,far:cameraFar,area:'lower',mode:'day',lensShift:0};
}
for(const home of garageLegendHomes){
 const small=home.id==='benny-cab'||home.id==='kaneda-bike';
 add(home.id,home.id,small?[-3.5,1.85,-4.6]:[-4.5,2.35,-5.9],[0,home.body.height*.49,0],55);
}
// Rear and flank close-ups expose source markings hidden by a front photograph.
add('thundertank-hatch','thundertank',[1.8,2.30,4.05],[0,1.15,1.65],52);
add('benny-rear','benny-cab',[1.75,1.70,3.5],[0,.75,1.35],49);
add('jurassic-door','jurassic-explorer',[-2.15,1.45,.19],[-.96,.98,.19],60);
add('mystery-side','mystery-machine',[-3.40,1.60,-.1],[-1.16,1.35,.1],68);
add('kaneda-side','kaneda-bike',[-2.30,1.38,-.20],[-.40,.80,-.42],64);
add('hiss-side','cobra-hiss',[-3.30,1.87,-.45],[-.90,1.62,-.15],67);
const eye=world([274,266]),look=world([274,300]);
cameras['p1-collection']={eye:[eye[0],-RISE+1.9,eye[1]],look:[look[0],-RISE+1.12,look[1]],fov:82,
 near:cameraNear,far:cameraFar,area:'lower',mode:'day',lensShift:0};
await mkdir(dirname(output),{recursive:true});await writeFile(output,JSON.stringify(cameras,null,2)+'\n');
console.log(JSON.stringify({output,views:Object.keys(cameras),dist}));
