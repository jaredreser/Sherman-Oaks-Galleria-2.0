#!/usr/bin/env node
// Supplementary photo-house QA views. These are not player bookmarks or
// fallback replacements; all poses derive from the production house plan.
import {writeFile,mkdir} from 'node:fs/promises';
import {resolve,dirname} from 'node:path';
import {pathToFileURL} from 'node:url';
const output=resolve(process.argv[2]||'/tmp/galleria177-native/qa-cameras.json');
const dist=resolve(process.argv[3]||'dist'),mod=name=>import(pathToFileURL(resolve(dist,name)).href);
const [{collettHousePoint:point},{world},{cameraNear,cameraFar}]=await Promise.all([mod('collett-house-plan.mjs'),mod('plan.mjs'),mod('render-depth.mjs')]);
const position=(p,h)=>{const [x,z]=world(point(...p));return [x,h,z];};
const pose=(eye,y,look,h,fov)=>({eye:position(eye,y),look:position(look,h),fov,near:cameraNear,far:cameraFar,area:'outdoor',mode:'day',lensShift:0});
const cameras={
 'collett-house-front':pose([18,2.2],2.10,[-3,.2],3.10,55),
 // Keep the oblique camera west of the neighboring Marriott footprint.
 'collett-house-southeast':pose([12,11.5],3.80,[-4,0],3.20,57),
 // From the northeast, clear of the Marriott tower. This includes the house,
 // the 7-Eleven to its south, the east access lane, and the western park edge.
 'collett-house-context':pose([48.05,-43.4],78,[-6.2,13.95],0,60),
 'collett-house-entry':pose([12,-8],2.10,[-1.9,-5.5],2.20,54)
};
await mkdir(dirname(output),{recursive:true});
await writeFile(output,JSON.stringify(cameras,null,2)+'\n');
console.log(JSON.stringify({output,cameras:Object.keys(cameras),dist}));
