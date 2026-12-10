// Public arrival and supplementary eye-height package reviews for both KB eras.
// QA poses do not change shipped bookmark cameras or fallback-image framing.
import {writeFile,mkdir} from 'node:fs/promises';
import {resolve,dirname} from 'node:path';
import {fileURLToPath,pathToFileURL} from 'node:url';
const [outputArg,era='photo',distArg]=process.argv.slice(2);
if(!outputArg||!['brick','photo'].includes(era))
 throw new Error('Usage: node tools/native-review/toy-packages-154-cameras.mjs OUTPUT [brick|photo] [DIST]');
const output=resolve(outputArg),dist=resolve(distArg||fileURLToPath(new URL('../../dist',import.meta.url)));
const {places,placeForEra,world,RISE,retailRooms,heightAt}=await import(pathToFileURL(resolve(dist,'plan.mjs')).href);
const {cameraNear,cameraFar}=await import(pathToFileURL(resolve(dist,'render-depth.mjs')).href);
const room=retailRooms.find(r=>r.id===106),floor=room.level*RISE,base={near:cameraNear,far:cameraFar,area:'indoor',mode:'day'};
function publicCamera(p){
 const [x,z]=world(p.p),[tx,tz]=world(p.target),height=(p.height??p.level*RISE)+1.64;
 return{...base,eye:[x,height,z],look:[tx,height+Math.hypot(tx-x,tz-z)*Math.tan(p.pitch??0),tz],fov:p.fov||69,lensShift:p.lensShift||0};
}
function shelfCamera(side,u=.5,depth=1.4,targetHeight=1.45,fov=70){
 const rack=room.racks[side],p=rack.point(u,depth),target=rack.point(u,.27);
 if(heightAt(...p,floor,0,era==='brick')!==floor)throw new Error('Shelf camera is not on reachable sales floor');
 const [x,z]=world(p),[tx,tz]=world(target);
 return{...base,eye:[x,floor+1.64,z],look:[tx,floor+targetHeight,tz],fov,lensShift:0};
}
const views={};
for(const id of ['kb-toys','inside-kb-toys'])views[id]=publicCamera(placeForEra(places.find(p=>p.id===id),era));
for(let side=0;side<3;side++)views['package-shelf-'+side]=shelfCamera(side);
views['package-portrait']=shelfCamera(0,.5,1.15,1.46,58);
await mkdir(dirname(output),{recursive:true});await writeFile(output,JSON.stringify(views,null,2)+'\n');
console.log(JSON.stringify({era,views:Object.keys(views),output}));
