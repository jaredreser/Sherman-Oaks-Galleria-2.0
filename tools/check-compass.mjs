// Exercise real HUD bindings and camera poses, including the ladder viewpoint.
// No renderer or graphics context is needed to inspect a Three.js view vector.
import assert from 'node:assert/strict';
import {readFile,writeFile} from 'node:fs/promises';
import {createHash} from 'node:crypto';
import {createCompass,compassBearing} from '../dist/compass.mjs';

const hudURL=new URL('./check-hud-updates.mjs',import.meta.url),hudSource=await readFile(hudURL,'utf8');
const marker='const scenarios=[';
assert.equal(hudSource.split(marker).length,2,'Reuse the established production HUD harness');
const distURL=new URL('../dist/',import.meta.url).href;
const foundation=hudSource.slice(0,hudSource.indexOf(marker))
 .replace(/^const baselineSource=[^\n]+/m,'const baselineSource=null;')
 .replace(/from\s*(['"])\.\.\/dist\//g,(_,q)=>'from '+q+distURL)
 .replaceAll("import('../dist/'",'import('+JSON.stringify(distURL))
 .replace(/(?<!['"])import\.meta\.url/g,JSON.stringify(hudURL.href));
const {observedHUD,source}=await import('data:text/javascript;base64,'+Buffer.from(foundation+'\nexport {observedHUD,source};').toString('base64'));
const binding=source.match(/^const compass=createCompass\([^\n]+/m)?.[0];
assert(binding,'Use the actual game compass node binding');
const bind=new Function('$','createCompass',binding.replace('const compass=','return '));
const rotations=source.match(/camera\.rotation\.set\(pitch,-yaw,0,'YXZ'\)/g)||[];
assert.equal(rotations.length,2,'Walking and bicycle views retain their shared yaw convention');
const positionOnFoot=new Function('camera','pitch','yaw',rotations[0]);
const scenarios=[
 {id:'walking',era:'brick',place:'elevator-court'},
 {id:'bicycle',era:'brick',place:'intersection',bike:true},
 {id:'2000s',era:'modern',place:'modern-corner'},
 {id:'1880s',era:'wilderness',place:'intersection'},
 {id:'ordinary-car',era:'brick',place:'intersection',car:'ordinary'},
 {id:'ghost-car',era:'brick',place:'intersection',car:'ordinary',ghost:true},
 {id:'DeLorean-flight',era:'brick',place:'intersection',car:'delorean',flight:true},
 {id:'Airwolf-flight',era:'brick',place:'intersection',car:'airwolf',flight:true},
 {id:'ladder-look',era:'brick',place:'intersection',car:'lafd-truck-88',lookOffset:.9},
 {id:'still-view-bookmark',era:'brick',place:'elevator-court',still:true}
];
const samples=[
 [0,'N','000°'],[45,'NE','045°'],[90,'E','090°'],[135,'SE','135°'],
 [180,'S','180°'],[225,'SW','225°'],[270,'W','270°'],[315,'NW','315°'],
 [-90,'W','270°'],[-360,'N','000°'],[450,'E','090°'],[719.9,'N','000°']
];
const results=[];
for(const spec of scenarios){
 const h=observedHUD(),e=h.e;
 e.compass=bind(h.get,createCompass);
 e.timeTravel={...e.timeTravel,era:spec.era==='wilderness'?'brick':spec.era,unlocked:true};e.finishChoice.value=e.timeTravel.era;
 h.flow.go(e.linkedPlace(spec.place),false);
 if(spec.era==='wilderness')e.timeTravel.era='wilderness';
 if(spec.bike){Object.assign(e.bike.s,{mode:'riding',x:500,z:1100,h:0});[e.x,e.z]=e.world([500,1100]);e.y=e.eyeY=0}
 if(spec.car){
  const slot=spec.car==='ordinary'?0:e.fleetHomes.findIndex(car=>car.id===spec.car||spec.car==='delorean'&&car.profile==='DeLorean');
  assert(slot>=0,'Vehicle exists: '+spec.car);e.driveMode(slot);
  Object.assign(e.cars[slot],{x:500,z:1100,y:spec.flight?30:0,pitch:0,yaw:0});
  if(spec.flight)Object.assign(e.cars[slot],{flightMode:'hover',flightBlend:1});
  if(spec.ghost)e.cars[slot].power='ghost';
  [e.x,e.z]=e.world([500,1100]);e.y=e.eyeY=e.cars[slot].y;
 }
 if(spec.still){e.ready=false;e.usingStillViews=true}
 e.gaze=new e.T.Vector3();
 const forward=new e.T.Vector3();
 for(const [degrees,label,bearing] of samples){
  const heading=degrees*Math.PI/180,offset=spec.lookOffset||0;
  e.yaw=heading-offset;e.ladderLookYaw=offset;
  if(e.driving>=0)e.cars[e.driving].yaw=e.yaw;
  if(spec.bike)e.bike.s.yaw=e.yaw;
  e.actualUpdateLabels();
  assert.equal(h.get('compass-direction').textContent,label,spec.id+' direction at '+degrees);
  assert.equal(h.get('compass-bearing').textContent,bearing,spec.id+' bearing at '+degrees);
  assert.match(h.get('compass').getAttribute('aria-label'),/^Facing [a-z]+, \d+ degrees clockwise from north$/);
  assert.equal(h.get('compass').getAttribute('aria-live'),null,'Turning cannot flood a live announcement');
  if(e.driving>=0)h.flow.positionCarCamera(e.cars[e.driving]);
  else positionOnFoot(e.camera,-.2,e.yaw);
  e.camera.getWorldDirection(forward);
  const projectedBearing=(Math.round(Math.atan2(forward.x,-forward.z)*180/Math.PI)%360+360)%360;
  assert.equal(Number.parseInt(bearing,10),projectedBearing,spec.id+' label agrees with the real camera forward vector');
 }
 h.reset();for(let frame=0;frame<120;frame++)e.actualUpdateLabels();
 assert.equal(h.counts.properties+h.counts.attributes,0,spec.id+' unchanged heading produces no redundant HUD writes');
 results.push({scenario:spec.id,headings:samples.length,cameraMatches:samples.length,unchangedFrames:120});
}
for(const invalid of [NaN,Infinity,-Infinity,undefined,null,'90'])assert.equal(compassBearing(invalid),null,'Ignore invalid headings');
assert.equal(compassBearing(-.001),0,'Tiny negative headings wrap to zero');
const receipt={status:'PASS',headingCases:results.reduce((n,r)=>n+r.headings,0),unchangedFrames:results.reduce((n,r)=>n+r.unchangedFrames,0),
 walkSha256:createHash('sha256').update(source).digest('hex'),results,
 limitations:['Camera vectors and HUD state are verified without a browser GPU. Responsive native DOM layout is covered separately by check-mobile-layout.mjs.']};
if(process.argv[2])await writeFile(process.argv[2],JSON.stringify(receipt,null,2)+'\n');
console.log(JSON.stringify(receipt,null,2));
