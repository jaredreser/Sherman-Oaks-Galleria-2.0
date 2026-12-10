#!/usr/bin/env node
// Supplementary house-review views; public arrivals remain in cameras.mjs.
import {writeFile,mkdir} from 'node:fs/promises';
import {resolve,dirname} from 'node:path';
import {pathToFileURL} from 'node:url';
const output=resolve(process.argv[2]||'/tmp/galleria145-native/qa-cameras.json');
const dist=resolve(process.argv[3]||'dist'),mod=name=>import(pathToFileURL(resolve(dist,name)).href);
const [{airportHousePoint:point},{world},{cameraNear,cameraFar}]=await Promise.all([mod('airport-house-plan.mjs'),mod('plan.mjs'),mod('render-depth.mjs')]);
const position=(p,h)=>{const [x,z]=world(point(...p));return [x,h,z];};
const pose=(eye,y,look,h,fov)=>({eye:position(eye,y),look:position(look,h),fov,near:cameraNear,far:cameraFar,area:'outdoor',mode:'day',lensShift:0});
const cameras={
 'airport-house-front':pose([-19,.4],2.5,[3,.3],1.8,55),
 'airport-house-aerial':pose([-20,-27],34,[8,.8],.4,58),
 'airport-house-drive':pose([-12,9],2.1,[12,7.4],1.5,58),
 'airport-house-rear':pose([26,-8],3.2,[16,5.8],1.7,56)
};
await mkdir(dirname(output),{recursive:true});await writeFile(output,JSON.stringify(cameras,null,2)+'\n');console.log(JSON.stringify({output,cameras:Object.keys(cameras),dist}));
