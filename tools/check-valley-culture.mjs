// Exercise real walking support and stored discovery compatibility for Batch 2.
// Canvas/DOM adapters provide state only; this is not a browser GPU benchmark.
import assert from 'node:assert/strict';
import {readFile,writeFile} from 'node:fs/promises';
import {createHash} from 'node:crypto';
import {valleyTributes} from '../dist/valley-tributes.mjs';
import {cultureDisplays} from '../dist/tribute-valley-culture.mjs';
import {pioneerDisplays} from '../dist/tribute-valley-pioneers.mjs';
import {valleyCultureHistories} from '../dist/valley-culture-history.mjs';
import {createExplorationProgress} from '../dist/exploration-progress.mjs';
import {explorationCatalog} from '../dist/exploration-catalog.mjs';
import * as parkPlan from '../dist/los-encinos-plan.mjs';
import {nearbyLosEncinosStory} from '../dist/los-encinos-reader.mjs';
import {SCALE,world} from '../dist/plan.mjs';

const ids=['sound-city','phil-hartman','wayne-gretzky','levar-burton','paula-abdul','sally-ride','haim','aviation-pioneers','the-office'];
const developed=['brick','photo','modern'],newIds=new Set(ids);
const displays=[...cultureDisplays,...pioneerDisplays];
const hash=value=>createHash('sha256').update(value).digest('hex');
assert.equal(valleyTributes.length,34);
assert.equal(new Set(valleyTributes.map(t=>t.id)).size,34,'No duplicated story IDs');
assert.equal(new Set(valleyTributes.map(t=>t.discovery)).size,34,'Each story has a unique saved ID');
assert.deepEqual(displays.map(t=>t.id).sort(),[...ids].sort());
assert.deepEqual(Object.keys(valleyCultureHistories).sort(),[...ids].sort());
const legacy=valleyTributes.filter(t=>!newIds.has(t.id)).map(({build,...entry})=>entry);
assert.equal(legacy.length,25);
assert.equal(hash(JSON.stringify(legacy)),'03c6b069e732e76a9bbacd8f53d91129a83a57ee995c1db3819609a70015fbc3',
 'All 25 preexisting locations, clues, stories, sources, era rules and saved IDs remain byte-identical');

const wordCounts={};
for(const t of valleyTributes.filter(t=>newIds.has(t.id))){
 assert.deepEqual(t.eras,developed,t.id+' is present in all developed eras and absent in the wilderness');
 assert.equal(t.discovery,'tribute-'+t.id);
 assert.equal(t.body,valleyCultureHistories[t.id].body);
 assert(t.clue.length>35&&t.title&&t.connection&&t.body);
 const count=t.body.trim().split(/\s+/).length;wordCounts[t.id]=count;
 assert(count>=120&&count<=(t.id==='aviation-pioneers'?240:190),t.id+' has a compact complete story: '+count+' words');
 assert(!/[\u2014]/.test(t.body),t.id+' respects the requested punctuation');
 assert(t.sources.length>=1&&t.sources.length<=4,t.id+' has curated sources');
 assert.deepEqual(t.source,t.sources[0]);
 for(const source of t.sources){assert(source.label);assert.equal(new URL(source.url).protocol,'https:')}
 assert.equal(t.p.length,2);assert(t.p.every(Number.isFinite)&&Number.isFinite(t.y)&&Number.isFinite(t.yaw));
 assert(t.aim.length===3&&t.aim.every(Number.isFinite));
}

// Restore a save from before this release: every old story is collected and
// the new discoveries must start uncollected, then persist once each.
const storageMap=new Map([['galleria-exploration-v1',JSON.stringify({version:1,discovered:{eggs:legacy.map(t=>t.discovery)}})]]);
const storage={getItem:key=>storageMap.get(key)??null,setItem:(key,value)=>storageMap.set(key,value)};
const journal=()=>createExplorationProgress({catalog:explorationCatalog,storage});
const progress=journal();
for(const t of legacy)assert(progress.has('eggs',t.discovery),'Legacy saved story retained: '+t.id);
for(const id of ids){
 const key='tribute-'+id;assert(!progress.has('eggs',key));
 assert(progress.discover('eggs',key));assert(!progress.discover('eggs',key));
}
progress.flush();
for(const t of valleyTributes)assert(journal().has('eggs',t.discovery),'Saved story survives reload: '+t.id);

// Reuse the established bounded harness for the production walk functions,
// without running the legacy full-suite URL cases or adding a fake collider.
const flowURL=new URL('./check-time-travel-flow.mjs',import.meta.url);
const flowText=await readFile(flowURL,'utf8'),boundary='// Exercise the actual URL/embedded-start bootstrap';
assert.equal(flowText.split(boundary).length,2);
const foundation=flowText.slice(0,flowText.indexOf(boundary))
 .replace(/from\s*(['"])\.\.\/dist\//g,(_,quote)=>'from '+quote+new URL('../dist/',import.meta.url).href)
 .replaceAll('import.meta.url',JSON.stringify(flowURL.href));
const {harness}=await import('data:text/javascript;base64,'+Buffer.from(foundation+'\nexport {harness};').toString('base64'));
const h=harness(),e=h.ctx;Object.assign(e,parkPlan,{nearbyLosEncinosStory});
let walkingSteps=0,approaches=0,readerPositions=0;
const close=(actual,expected,label)=>assert(Number.isFinite(actual)&&Math.abs(actual-expected)<1e-6,label+': '+actual+' versus '+expected);
for(const era of developed){
 e.timeTravel={...e.timeTravel,era};e.finishChoice.value=era;
 e.ready=true;e.document.hidden=false;e.driving=-1;e.boothReturn=null;e.towerRide=null;
 e.worldDamage.setEra(era);e.worldDamage.restoreCurrentEra();e.vehicleRamp.clear({force:true});e.vehicleRamp.setEra(era);
 for(const display of displays){
  const route=display.walkRoute;assert(route?.length>=2,display.id+' has a public approach');
  const initial=h.flow.walkHeight(...route[0],0);
  assert(Number.isFinite(initial),era+' '+display.id+' supported start');
  [e.x,e.z]=world(route[0]);e.y=e.eyeY=initial;e.viewId=null;
  for(let segment=1;segment<route.length;segment++){
   const a=route[segment-1],b=route[segment],n=Math.max(1,Math.ceil(Math.hypot(b[0]-a[0],b[1]-a[1])*SCALE/.15));
   for(let step=1;step<=n;step++){
    const target=[a[0]+(b[0]-a[0])*step/n,a[1]+(b[1]-a[1])*step/n],p=world(target);
    h.flow.step(p[0]-e.x,p[1]-e.z);
    close(e.x,p[0],era+' '+display.id+' walk x');close(e.z,p[1],era+' '+display.id+' walk z');
    assert(Number.isFinite(e.y)&&!h.flow.otherObstacle(...target,e.y),era+' '+display.id+' open route');walkingSteps++;
   }
  }
  const reader=display.readerPoint??route.at(-1),[rx,rz]=world(reader),[x,z]=world(display.p);
  close(e.x,rx,display.id+' route ends at reader x');close(e.z,rz,display.id+' route ends at reader z');
  assert(Math.hypot(rx-x,rz-z)<5.5,display.id+' prompt is within reach');
  close(e.y,display.y,display.id+' reader stands at the intended elevation');
  approaches++;
  // These are the exact eye-height front positions used by the real-world
  // portrait raycast test. They must also be supported and walkable.
  for(const d of [2.1,4]){
   const u=display.aim[0],v=display.aim[2]+d,s=Math.sin(display.yaw),c=Math.cos(display.yaw);
   const gridPoint=[display.p[0]+(u*c+v*s)/SCALE,display.p[1]+(-u*s+v*c)/SCALE];
   assert(Number.isFinite(h.flow.walkHeight(...gridPoint,display.y)),era+' '+display.id+' front camera has support');
   assert(!h.flow.otherObstacle(...gridPoint,display.y),era+' '+display.id+' front camera is not inside a collider');readerPositions++;
  }
 }
}
const modules=['valley-tributes.mjs','valley-culture-history.mjs','tribute-valley-culture.mjs','tribute-valley-pioneers.mjs'];
const hashes=Object.fromEntries(await Promise.all(modules.map(async name=>[name,hash(await readFile(new URL('../dist/'+name,import.meta.url)))])));
const receipt={status:'PASS',release:143,subjects:ids,guideEntries:34,legacyEntries:25,legacyMetadataUnchanged:true,
 walkingSteps,approaches,readerPositions,savedStories:34,wordCounts,hashes,
 limitations:['Production movement and save logic run with state adapters, not a browser renderer.','This does not measure physical-device stability, GPU memory or frame rate.']};
if(process.argv[2])await writeFile(process.argv[2],JSON.stringify(receipt,null,2)+'\n');
console.log(JSON.stringify(receipt,null,2));
