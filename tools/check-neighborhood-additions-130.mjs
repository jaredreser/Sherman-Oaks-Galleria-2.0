import assert from 'node:assert/strict';
import {readFile,writeFile} from 'node:fs/promises';
import {resolve} from 'node:path';
import {pathToFileURL} from 'node:url';
import {createHash} from 'node:crypto';
import {heightAt,places} from '../dist/plan.mjs';
import {districtBuildings} from '../dist/district-plan.mjs';
import {regionalBounds} from '../dist/regional-roads-plan.mjs';
import {hayvenhurstRoad} from '../dist/road-grid.mjs';
import {districtPalms} from '../dist/district-palms-plan.mjs';
import {scatteredHouses} from '../dist/scattered-houses-plan.mjs';
import {northRetailSites} from '../dist/north-retail-plan.mjs';
import {hayvenhurstHouse} from '../dist/hayvenhurst-house-plan.mjs';
import {hayvenhurstRanch,ranchHeight,ranchRoofHeight,ranchPoint} from '../dist/hayvenhurst-ranch-plan.mjs';
import {twentyVideo,twentyVideoHeight,twentyVideoRoofHeight} from '../dist/twenty-video-plan.mjs';
import {baseFlightSolidHeight} from '../dist/delorean-flight.mjs';
import {groundCameraSolidHeight,cameraStreetFixture} from '../dist/car-camera-clearance.mjs';
import {explorationCatalog,createExplorationObserver} from '../dist/exploration-catalog.mjs';
import {createExplorationProgress} from '../dist/exploration-progress.mjs';
import {worldDamage} from '../dist/world-damage.mjs';

const arg=name=>{const i=process.argv.indexOf(name);return i<0?undefined:process.argv[i+1]};
const near=(a,b,label,t=.025)=>assert(Number.isFinite(a)&&Math.abs(a-b)<=t,label+': '+a+' versus '+b);
const center=b=>[(b[0]+b[2])/2,(b[1]+b[3])/2];
const fresh=()=>{const progress=createExplorationProgress({catalog:explorationCatalog,storage:null});return {progress,observer:createExplorationObserver(progress)}};
const sites=[hayvenhurstRanch,twentyVideo];
const ids=sites.map(s=>s.id);
const costco=northRetailSites.find(s=>s.id==='costco');
assert(hayvenhurstRanch.building[2]<hayvenhurstRoad.centerX&&hayvenhurstHouse.building[0]>hayvenhurstRoad.centerX,'The new east-facing ranch is across the street from the existing house');
assert.equal(hayvenhurstRanch.facing,'east');
assert(twentyVideo.building[3]<costco.lot[1],'The new video shop is north of Costco');
assert.equal(twentyVideo.closed,true);
for(const site of sites){
 const [w,n,e,s]=site.bounds,[rw,rn,re,rs]=regionalBounds;
 assert(w>=rw&&n>=rn&&e<=re&&s<=rs,'New parcel must fit the existing map bounds');
 assert.equal(places.filter(p=>p.id===site.id).length,1,'Exactly one reachable public bookmark per addition');
 assert.equal(explorationCatalog.areas.filter(p=>p.id===site.id).length,1,'Exactly one discovery entry per addition');
 assert.equal(districtBuildings.filter(p=>p.id===site.id).length,1,'Exactly one map footprint per addition');
}

let walkingSamples=0,roofSamples=0,discoveryChecks=0;
for(const era of ['brick','photo','modern']){
 worldDamage.setEra(era);const open=era==='brick',modern=era==='modern';
 for(const site of sites){
  const stop=site.visitorStop;
  near(heightAt(...stop.p,stop.height,0,open,modern),stop.height,'Supported public bookmark '+site.id);
  const route=site.walkRoute;let previous=heightAt(...route[0],0,0,open,modern);
  assert(Number.isFinite(previous),'Walking route starts on actual supported ground');
  for(let i=1;i<route.length;i++){
   const a=route[i-1],b=route[i],steps=Math.ceil(Math.hypot(b[0]-a[0],b[1]-a[1])/.75);
   for(let j=1;j<=steps;j++){
    const x=a[0]+(b[0]-a[0])*j/steps,z=a[1]+(b[1]-a[1])*j/steps;
    const h=heightAt(x,z,previous,0,open,modern);
    assert(Number.isFinite(h),'Integrated walking route blocked: '+JSON.stringify({era,id:site.id,x,z,previous}));
    assert(Math.abs(h-previous)<=.34,'Integrated route contains an excessive step');previous=h;walkingSamples++;
   }
  }
  const discovery=site.discovery??{p:site.visitorStop.p,height:site.visitorStop.height};
  const {progress,observer}=fresh();
  observer.sample({era,gx:discovery.p[0],gz:discovery.p[1],height:discovery.height,yaw:0});
  assert(progress.has('areas',site.id),'New destination discovery works in '+era+': '+site.id);discoveryChecks++;
  assert.equal(heightAt(...center(site.building),0,0,open,modern),null,'Closed building body blocks walking');
 }
 for(const [p,roofHeight,support] of [
  [[815,-1950],twentyVideoRoofHeight,twentyVideoHeight],
  [ranchPoint(-9.5,4.5),ranchRoofHeight,ranchHeight],
  [ranchPoint(8,4.5),ranchRoofHeight,ranchHeight],
  [ranchPoint(-1,5.1),ranchRoofHeight,ranchHeight],
 ]){
  const h=roofHeight(...p);assert(Number.isFinite(h));
  near(support(...p,h),h,'Plan roof supports a landed visitor');
  near(heightAt(...p,h,0,open,modern),h,'World walking uses the actual roof');
  near(baseFlightSolidHeight(...p,modern),h,'Flight does not add a generic box above the actual roof');
  near(groundCameraSolidHeight(...p,modern),h,'Chase camera respects the actual roof');roofSamples++;
 }
 near(heightAt(...hayvenhurstHouse.visitorStop.p,0,0,open,modern),0,'Existing opposite-house bookmark remains usable');
 for(const tree of hayvenhurstRanch.trees){
  assert.equal(heightAt(...tree.p,0,0,open,modern),null,'Authored tree stems block walking');
  assert(cameraStreetFixture(...tree.p),'Chase camera can pass a slender garden stem');
  near(baseFlightSolidHeight(...tree.p,modern),tree.stemHeight,'Flight retains the tree stem');
  assert(groundCameraSolidHeight(...tree.p,modern)<tree.stemHeight,'Ground chase camera ignores the slender stem');
 }
}
for(const site of sites){
 const discovery=site.discovery??site.visitorStop,{progress,observer}=fresh();
 observer.sample({era:'wilderness',gx:discovery.p[0],gz:discovery.p[1],height:discovery.height??0,yaw:0});
 assert(!progress.has('areas',site.id),'Developed property cannot be discovered in the 1880s');discoveryChecks++;
}

let baselineComparison=null;
const baseline=arg('--baseline-dist');
if(baseline){
 const load=name=>import(pathToFileURL(resolve(baseline,name)).href);
 const oldPalms=(await load('district-palms-plan.mjs')).districtPalms;
 const retained=oldPalms.filter(p=>p.id!=='district-palm-158');
 assert.deepEqual(districtPalms,retained,'Only the one palm replaced by the reference-house garden may change');
 assert.deepEqual(scatteredHouses,(await load('scattered-houses-plan.mjs')).scatteredHouses,'Every existing scattered house is retained');
 assert.deepEqual(districtBuildings.filter(p=>!ids.includes(p.id)),(await load('district-plan.mjs')).districtBuildings,'Existing named building footprints remain');
 assert.deepEqual(regionalBounds,(await load('regional-roads-plan.mjs')).regionalBounds,'No map expansion');
 const beforeCatalog=(await load('exploration-catalog.mjs')).explorationCatalog;
 assert.deepEqual({...explorationCatalog,areas:explorationCatalog.areas.filter(p=>!ids.includes(p.id))},beforeCatalog,'Existing discovery IDs and labels remain');
 const files=['north-retail-plan.mjs','north-retail.mjs','hayvenhurst-house-plan.mjs','hayvenhurst-house.mjs','road-grid.mjs','scattered-houses-plan.mjs','regional-roads-plan.mjs'];
 for(const name of files)assert.deepEqual(await readFile(new URL('../dist/'+name,import.meta.url)),await readFile(resolve(baseline,name)),'Retained neighboring source changed: '+name);
 baselineComparison={retainedPalms:retained.length,removedPalms:['district-palm-158'],retainedScatteredHouses:scatteredHouses.length,retainedNeighborFiles:files,oldCatalogPreserved:true,mapBoundsPreserved:true};
}
const hash=async relative=>createHash('sha256').update(await readFile(new URL('../'+relative,import.meta.url))).digest('hex');
const files=['dist/twenty-video-plan.mjs','dist/twenty-video.mjs','dist/hayvenhurst-ranch-plan.mjs','dist/hayvenhurst-ranch.mjs','dist/exterior.mjs','dist/district-plan.mjs','dist/district-palms-plan.mjs','dist/driving.mjs','dist/delorean-flight.mjs','dist/car-camera-clearance.mjs','dist/exploration-catalog.mjs','dist/walk.mjs','dist/index.html','dist/hayvenhurst-road.mjs'];
const receipt={release:130,status:'PASS',scope:'Actual neighborhood walking, roof/flight/chase-camera support, new discovery gates and retained neighbors',walkingSamples,roofSamples,discoveryChecks,baselineComparison,sourceHashes:Object.fromEntries(await Promise.all(files.map(async p=>[p,await hash(p)])))};
if(arg('--out'))await writeFile(arg('--out'),JSON.stringify(receipt,null,2)+'\n');
console.log(JSON.stringify(receipt,null,2));
