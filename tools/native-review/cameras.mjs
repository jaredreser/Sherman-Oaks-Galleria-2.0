// Extract exact public bookmark cameras and their fallback layouts. No browser
// or production source is modified. Extra review poses belong in a separate
// JSON file so a QA camera cannot silently replace a shipped bookmark.
import {readFile,writeFile,mkdir} from 'node:fs/promises';
import {resolve,dirname} from 'node:path';
import {pathToFileURL,fileURLToPath} from 'node:url';

const args=process.argv.slice(2),eraIndex=args.indexOf('--era');
const era=eraIndex<0?'photo':args[eraIndex+1];
if(!['brick','photo','modern'].includes(era))throw new Error('--era must be brick, photo or modern');
if(eraIndex>=0)args.splice(eraIndex,2);
const output=resolve(args[0]||'native-cameras.json');
const dist=resolve(args[1]||fileURLToPath(new URL('../../dist',import.meta.url)));
const mod=name=>import(pathToFileURL(resolve(dist,name)).href);
// Sources before release136 retain their original clipping range in comparisons.
const {cameraNear=.065,cameraFar=2250}=await mod('render-depth.mjs').catch(error=>{
 if(error.code==='ERR_MODULE_NOT_FOUND')return {};throw error;
});
const [plan,{modernPlaces},{retrowaveHorizon},{movieStops}]=await Promise.all([
 mod('plan.mjs'),mod('modern-galleria-plan.mjs'),mod('district-plan.mjs'),mod('movie-locations.mjs')
]);
const {places,world,RISE}=plan;
// Frozen older sources predate the remodel's per-era arrival resolver.
const placeForEra=plan.placeForEra||((place)=>place);
const html=await readFile(resolve(dist,'index.html'),'utf8');
const stops=new Map([...places,...modernPlaces,...movieStops,retrowaveHorizon].map(p=>[p.id,p]));
const cameras={},layouts={};
for(const match of html.matchAll(/<i\b[^>]*\bid="([^"]+)-files"[^>]*>/g)){
 const id=match[1],base=stops.get(id),p=base&&placeForEra(base,era);if(!p?.p||!p.target)continue;
 const data=Object.fromEntries([...match[0].matchAll(/data-([\w-]+)="([^"]*)"/g)].map(m=>[m[1],m[2]]));
 if(!data.model||data.times==='era'||data.junction)continue;
 const [x,z]=world(p.p),[tx,tz]=world(p.target),height=(p.height??p.level*RISE)+1.64;
 cameras[id]={eye:[x,height,z],look:[tx,height+Math.hypot(tx-x,tz-z)*Math.tan(p.pitch??0),tz],fov:p.fov||69,near:cameraNear,far:cameraFar,area:p.outdoor?'outdoor':'indoor',mode:'day',lensShift:p.lensShift||0};
 const cells=data.eras==='all-developed'?[['brick','day'],['photo','day'],['modern','day']]:
  data.eras==='historic-modern'?[['photo','day'],['modern','day']]:
  data.paired==='true'?[['photo','day'],['brick','day']]:
  data.times==='true'?['day','night','cloudy','sunset'].map(mode=>['photo',mode]):[[id.startsWith('modern-')?'modern':'photo','day']];
 layouts[id]={file:data.model.replace(/^\.\//,''),columns:data.eras==='all-developed'?3:data.eras==='historic-modern'||data.times==='true'?2:1,rows:data.paired==='true'||data.times==='true'?2:1,cells};
}
await mkdir(dirname(output),{recursive:true});
await writeFile(output,JSON.stringify(cameras,null,2)+'\n');
await writeFile(output.replace(/\.json$/,'.layouts.json'),JSON.stringify(layouts,null,2)+'\n');
console.log(JSON.stringify({cameras:Object.keys(cameras).length,era,output}));
