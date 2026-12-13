#!/usr/bin/env node
// Supplementary native QA poses for the two fixed cars at Barry's house.
// These do not register playable bookmarks or replace public fallbacks.
import {writeFile,mkdir} from 'node:fs/promises';
import {resolve,dirname} from 'node:path';
import {pathToFileURL} from 'node:url';
const output=resolve(process.argv[2]||'/tmp/galleria178-native/qa-cameras.json');
const dist=resolve(process.argv[3]||'dist'),mod=name=>import(pathToFileURL(resolve(dist,name)).href);
const [{collettHousePoint:point},{barrysCars},{world},{cameraNear,cameraFar}]=await Promise.all([
 mod('collett-house-plan.mjs'),mod('barrys-cars-plan.mjs'),mod('plan.mjs'),mod('render-depth.mjs')
]);
const position=(p,h)=>{const [x,z]=world(point(...p));return [x,h,z];};
const pose=(eye,y,look,h,fov)=>({eye:position(eye,y),look:position(look,h),fov,near:cameraNear,far:cameraFar,area:'outdoor',mode:'day',lensShift:0});
const center=barrysCars.reduce((p,c)=>p.map((v,i)=>v+c.local[i]/barrysCars.length),[0,0]);
const cameras={
 'barrys-house-front':pose([18,2.2],2.10,[-3,.2],3.10,55),
 // This oblique pose stays west of the neighboring Marriott footprint.
 'barrys-house-southeast':pose([12,11.5],3.80,[-4,0],3.20,57),
 'barrys-cars-front':pose([center[0]+9.7,center[1]],1.65,center,.95,60),
 'barrys-cars-oblique':pose([12,8.5],2.40,center,1.00,58),
 'barrys-house-entry':pose([12,-8],2.10,[-1.9,-5.5],2.20,54)
};
await mkdir(dirname(output),{recursive:true});
await writeFile(output,JSON.stringify(cameras,null,2)+'\n');
console.log(JSON.stringify({output,cameras:Object.keys(cameras),dist}));
