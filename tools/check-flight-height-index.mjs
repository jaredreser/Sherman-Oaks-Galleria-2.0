import assert from 'node:assert/strict';
import {createFlightHeightIndex} from '../dist/flight-height-index.mjs';
import {districtBuildings,inRect} from '../dist/district-plan.mjs';
import {portalHouses,backgroundBuildings} from '../dist/district-scenery.mjs';
import {regionalBounds} from '../dist/regional-roads-plan.mjs';

// Compare candidates against a complete scan at the real building boundaries
// and throughout the map. Exact height logic still runs on every candidate.
let samples=0,linearCandidates=0,indexedCandidates=0;
for(const entries of [districtBuildings,[...portalHouses,...backgroundBuildings]]){
 const at=createFlightHeightIndex(entries),points=[];
 for(const entry of entries){
  const [w,n,e,s]=entry.bounds;
  for(const x of [w-1e-8,w,(w+e)/2,e,e+1e-8])
   for(const z of [n-1e-8,n,(n+s)/2,s,s+1e-8])points.push([x,z]);
 }
 let seed=166;
 const random=()=>{seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed/4294967296};
 const [w,n,e,s]=regionalBounds;
 for(let i=0;i<5000;i++)points.push([w+(e-w)*random(),n+(s-n)*random()]);
 for(const [x,z] of points){
  const candidates=at(x,z),expected=entries.filter(entry=>inRect(x,z,entry.bounds));
  assert.deepEqual(candidates.filter(entry=>inRect(x,z,entry.bounds)),expected,'Same exact entries and source order at '+[x,z]);
  samples++;linearCandidates+=entries.length;indexedCandidates+=candidates.length;
 }
}
assert(indexedCandidates<linearCandidates*.1,'The broad phase should skip at least 90% of unrelated entries in this workload');
console.log(JSON.stringify({status:'PASS',samples,linearCandidates,indexedCandidates,
 reductionPercent:Number((100*(1-indexedCandidates/linearCandidates)).toFixed(2)),
 checks:['Exact footprint membership','Source order','Negative grid cells','Inclusive object edges','Full current district and scenery catalogues']}));
