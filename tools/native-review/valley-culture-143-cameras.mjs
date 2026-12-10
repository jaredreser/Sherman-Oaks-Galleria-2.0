#!/usr/bin/env node
// Eye-height review poses for the actual Batch 2 models; no public bookmarks.
import {writeFile,mkdir} from 'node:fs/promises';
import {resolve,dirname} from 'node:path';
import {pathToFileURL} from 'node:url';
const output=resolve(process.argv[2]||'/tmp/galleria143-native/qa-cameras.json');
const dist=resolve(process.argv[3]||'dist'),mod=name=>import(pathToFileURL(resolve(dist,name)).href);
const [{cultureDisplays},{pioneerDisplays},{world},{cameraNear,cameraFar}]=await Promise.all([
 mod('tribute-valley-culture.mjs'),mod('tribute-valley-pioneers.mjs'),mod('plan.mjs'),mod('render-depth.mjs')]);
const cameras={};
for(const display of [...cultureDisplays,...pioneerDisplays]){
 const [x,z]=world(display.p),s=Math.sin(display.yaw),c=Math.cos(display.yaw),distance=4.7;
 cameras['culture-'+display.id]={eye:[x+s*distance,display.y+1.64,z+c*distance],look:[x,display.y+1.45,z],
  fov:47,near:cameraNear,far:cameraFar,area:'outdoor',mode:'day',lensShift:0};
}
await mkdir(dirname(output),{recursive:true});await writeFile(output,JSON.stringify(cameras,null,2)+'\n');
console.log(JSON.stringify({output,cameras:Object.keys(cameras),dist}));
