#!/usr/bin/env node
// Reproducible eye-height geometry review poses for the release 142 discoveries.
// These are separate QA poses; they must never replace public bookmark cameras.
import {writeFile,mkdir} from 'node:fs/promises';
import {resolve,dirname} from 'node:path';
import {pathToFileURL} from 'node:url';

const output=resolve(process.argv[2]||'/tmp/galleria142-native/qa-cameras.json');
const dist=resolve(process.argv[3]||'dist');
const mod=name=>import(pathToFileURL(resolve(dist,name)).href);
const [{heritageDisplays},{encinoOak,encinoOakPoint},{world,grid,heightAt},{cameraNear,cameraFar}]=await Promise.all([
 mod('tribute-valley-heritage.mjs'),mod('encino-oak-plan.mjs'),mod('plan.mjs'),mod('render-depth.mjs')
]);
const cameras={};
function camera(eye,look,fov=46){return {eye,look,fov,near:cameraNear,far:cameraFar,area:'outdoor',mode:'day',lensShift:0}}
for(const display of heritageDisplays){
 const [x,z]=world(display.p),s=Math.sin(display.yaw),c=Math.cos(display.yaw),distance=4;
 const eyeX=x+s*distance,eyeZ=z+c*distance,[gx,gz]=grid([eyeX,eyeZ]);
 const floor=heightAt(gx,gz,0,0,false,false)??0;
 cameras['heritage-'+display.id]=camera([eyeX,floor+1.64,eyeZ],[x,display.id==='encino-man'?1.44:1.32,z]);
}
const [oakX,oakZ]=world(encinoOak.anchor);
const [overviewX,overviewZ]=world(encinoOakPoint(0,34));
cameras['heritage-oak-overview']=camera([overviewX,1.64,overviewZ],[oakX,9.5,oakZ],56);
const [readerX,readerZ]=world(encinoOak.readerPoint);
cameras['heritage-oak-trunk']=camera([readerX,1.64,readerZ],[oakX,1.10,oakZ],56);
const {sign}=encinoOak,[markerX,markerZ]=world(encinoOakPoint(sign.u,sign.v));
const [markerEyeX,markerEyeZ]=world(encinoOakPoint(sign.u,sign.v+4));
cameras['heritage-oak-marker']=camera([markerEyeX,1.64,markerEyeZ],[markerX,sign.y,markerZ]);
// A low oblique view records the 2000s cut surface and the same surviving roots.
const [stumpX,stumpZ]=world(encinoOakPoint(-3.4,8.0));
cameras['heritage-oak-stump']=camera([stumpX,2.15,stumpZ],[oakX,.95,oakZ],48);
await mkdir(dirname(output),{recursive:true});
await writeFile(output,JSON.stringify(cameras,null,2)+'\n');
console.log(JSON.stringify({output,cameras:Object.keys(cameras),dist}));
