// Exact public arrivals and supplementary eye-height shelf reviews for Sam
// Goody's photographed vinyl, enlarged cassettes and compact discs. These QA
// poses do not replace any shipped bookmark or fallback-image camera.
import {writeFile,mkdir} from 'node:fs/promises';
import {resolve,dirname} from 'node:path';
import {fileURLToPath,pathToFileURL} from 'node:url';

const [outputArg,era='photo',distArg]=process.argv.slice(2);
if(!outputArg||!['brick','photo'].includes(era))
 throw new Error('Usage: node tools/native-review/sam-goody-music-153-cameras.mjs OUTPUT [brick|photo] [DIST]');
const output=resolve(outputArg),dist=resolve(distArg||fileURLToPath(new URL('../../dist',import.meta.url)));
const {places,placeForEra,world,RISE,retailRooms,heightAt}=await import(pathToFileURL(resolve(dist,'plan.mjs')).href);
const {cameraNear,cameraFar}=await import(pathToFileURL(resolve(dist,'render-depth.mjs')).href);
const room=retailRooms.find(r=>r.id===375),floor=room.level*RISE;
const base={near:cameraNear,far:cameraFar,area:'indoor',mode:'day'};
function publicCamera(p){
 const [x,z]=world(p.p),[tx,tz]=world(p.target),height=(p.height??p.level*RISE)+1.64;
 return {...base,eye:[x,height,z],look:[tx,height+Math.hypot(tx-x,tz-z)*Math.tan(p.pitch??0),tz],
  fov:p.fov||69,lensShift:p.lensShift||0};
}
function shelfCamera(side,u,depth=1.55,targetHeight=1.45,fov=62){
 const rack=room.racks[side],p=rack.point(u,depth),target=rack.point(u,.27);
 if(heightAt(...p,floor,0,era==='brick')!==floor)
  throw new Error('Shelf camera is not on a reachable sales-floor position');
 const [x,z]=world(p),[tx,tz]=world(target);
 return {...base,eye:[x,floor+1.64,z],look:[tx,floor+targetHeight,tz],fov,lensShift:0};
}
const views={};
for(const id of ['sam-goody','inside-sam-goody'])
 views[id]=publicCamera(placeForEra(places.find(p=>p.id===id),era));
if(era==='brick'){
 views['vinyl-shelf']=shelfCamera(0,.48,1.60,1.44,66);
 views['cassette-shelf']=shelfCamera(1,.22,1.60,1.45,66);
 views['cassette-portrait']=shelfCamera(1,.22,1.55,1.46,58);
}else{
 views['cd-soul-shelf']=shelfCamera(0,.48,1.60,1.41,66);
 views['cd-shelf']=shelfCamera(2,.48,1.50,1.41,66);
 views['cd-pop-shelf']=shelfCamera(1,.45,1.52,1.42,66);
}
await mkdir(dirname(output),{recursive:true});
await writeFile(output,JSON.stringify(views,null,2)+'\n');
console.log(JSON.stringify({era,views:Object.keys(views),output}));
