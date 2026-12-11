// Differential audit against the release-165 narrow queries, kept below
// without their new broad-phase lookup. Geometry and seeded plans are shared.
// Timing is reported, never a pass/fail threshold on a shared runner.
import assert from 'node:assert/strict';
import {performance} from 'node:perf_hooks';
import {neighborhoodBuildings,infillLocal,infillPoint,neighborhoodSolidHeight} from '../dist/neighborhood-infill-plan.mjs';
import {districtPalms,districtPalmGroundBlocked,districtPalmSolidHeight} from '../dist/district-palms-plan.mjs';
import {hayvenhurstEstate,hayvenhurstSolidHeight} from '../dist/hayvenhurst-estate-plan.mjs';
import {isHayvenhurstRevealed,setHayvenhurstRevealed} from '../dist/hayvenhurst-reveal.mjs';

const M=.31,CELL=28,oldCells=new Map();
const key=(x,z)=>Math.floor(x/CELL)+','+Math.floor(z/CELL);
for(const palm of districtPalms){const k=key(...palm.p);if(!oldCells.has(k))oldCells.set(k,[]);oldCells.get(k).push(palm)}
function oldStem(x,z,margin=0){
 const cx=Math.floor(x/CELL),cz=Math.floor(z/CELL);
 for(let a=cx-1;a<=cx+1;a++)for(let b=cz-1;b<=cz+1;b++)for(const t of oldCells.get(a+','+b)||[])
  if((t.zone!=='hayvenhurst-house'||isHayvenhurstRevealed())&&Math.hypot(x-t.p[0],z-t.p[1])*M<t.radius+margin)return t;
}
function oldPalmHeight(x,z){return oldStem(x,z,.04)?.height}
function oldPalmBlocked(x,z,y=0,bodyHeight=1.64,margin=.14){
 const t=oldStem(x,z,margin);return !!t&&y<t.height&&y+bodyHeight>0;
}
function oldNeighborhoodHeight(x,z){
 let top;
 for(const b of neighborhoodBuildings){
  const [u,v]=infillLocal(b,x,z),w=b.width/2,d=b.depth/2;
  if(Math.abs(u)<=w+.25&&Math.abs(v)<=d+.25){
   const height=b.style==='spanish-office'?b.height+1.3*(1-Math.min(1,Math.abs(u)/w)):
    b.style==='midcentury'?b.height+.20+.85*Math.min(1,Math.abs(u)/w):b.roofHeight;
   top=Math.max(top??0,height+.05);
  }
  if(b.awning&&Math.abs(u)<w-.45&&v< -d&&v> -d-.93)top=Math.max(top??0,2.99);
  if(b.style==='walkup'&&Math.abs(u)<w-.41&&v< -d&&v> -d-.84)top=Math.max(top??0,v< -d-.76?4.98:4.01);
 }
 return top;
}
const inRect=(x,z,[w,n,e,s])=>x>=w&&x<=e&&z>=n&&z<=s;
const distance=(x,z,p)=>Math.hypot(x-p[0],z-p[1])*M;
function nearLine(x,z,{a,b},margin=.19/M){
 const dx=b[0]-a[0],dz=b[1]-a[1],t=Math.max(0,Math.min(1,((x-a[0])*dx+(z-a[1])*dz)/(dx*dx+dz*dz)));
 return Math.hypot(x-a[0]-dx*t,z-a[1]-dz*t)<=margin;
}
function gableHeight(x,z,roof){
 if(!inRect(x,z,roof.bounds))return -Infinity;
 const [w,n,e,s]=roof.bounds,cross=roof.axis==='z'?x:z,lo=roof.axis==='z'?w:n,hi=roof.axis==='z'?e:s;
 return roof.eave+(roof.ridge-roof.eave)*(1-Math.abs(cross-(lo+hi)/2)/((hi-lo)/2))+.06;
}
function oldEstateHeight(x,z){
 let top=-Infinity;
 for(const r of hayvenhurstEstate.roofs)top=Math.max(top,gableHeight(x,z,r));
 for(const t of hayvenhurstEstate.turrets){
  const d=Math.hypot(x-t.p[0],z-t.p[1]);
  if(d<=t.radius+1.0)top=Math.max(top,t.eave+(t.peak-t.eave)*Math.max(0,1-d/(t.radius+1.0))+.06);
 }
 for(const c of hayvenhurstEstate.chimneys){
  const [w,n,e,s]=c.bounds;
  if(inRect(x,z,[w-.3,n-.3,e+.3,s+.3]))top=Math.max(top,c.top+.15);
  for(const px of [w+1.5,e-1.5])if(Math.hypot(x-px,z-(n+s)/2)*M<.22)top=Math.max(top,c.top+.52);
 }
 const f=hayvenhurstEstate.fountain,d=distance(x,z,f.p);
 if(d<f.radius)top=Math.max(top,f.rimHeight);
 if(d<1.25)top=Math.max(top,f.top);
 for(const fence of hayvenhurstEstate.fences)if(nearLine(x,z,fence))top=Math.max(top,fence.height+.06);
 for(const p of hayvenhurstEstate.gatePosts)if(Math.abs(x-p[0])*M<.56&&Math.abs(z-p[1])*M<.56)top=Math.max(top,2.42);
 if(inRect(x,z,hayvenhurstEstate.awning.bounds))top=Math.max(top,hayvenhurstEstate.awning.top+.04);
 if(inRect(x,z,hayvenhurstEstate.gallery.plinth))top=Math.max(top,.18);
 return Number.isFinite(top)?top:undefined;
}

const counts={map:0,neighborhood:0,estate:0,palmHeights:0,palmBodies:0};
const eps=1e-8,edge=value=>[value-eps,value,value+eps];
function compare(actual,expected,x,z,label){
 assert.equal(actual(x,z),expected(x,z),label+' at '+[x,z]);
}
// Misses, boundaries between parcels, and mixed plan hits throughout the map.
for(let z=-3500;z<=1550;z+=23)for(let x=-1750;x<=1750;x+=23){
 compare(neighborhoodSolidHeight,oldNeighborhoodHeight,x,z,'Map infill');
 compare(hayvenhurstSolidHeight,oldEstateHeight,x,z,'Map estate');
 compare(districtPalmSolidHeight,oldPalmHeight,x,z,'Map palms');counts.map++;
}
for(const b of neighborhoodBuildings){
 const w=b.width/2,d=b.depth/2;
 const us=[0,...[-w-.25,-w+.41,-w+.45,w-.45,w-.41,w+.25].flatMap(edge)];
 const vs=[0,...[-d-.93,-d-.84,-d-.76,-d-.25,-d,d+.25].flatMap(edge)];
 for(const u of us)for(const v of vs){
  const [x,z]=infillPoint(b,u,v);
  compare(neighborhoodSolidHeight,oldNeighborhoodHeight,x,z,b.id+' rotated wall/awning/balcony');counts.neighborhood++;
 }
}

function estatePoint(x,z){compare(hayvenhurstSolidHeight,oldEstateHeight,x,z,'Estate roof or fixture');counts.estate++}
const [west,north,east,south]=hayvenhurstEstate.lot;
for(let z=north-4;z<=south+4;z+=2.3)for(let x=west-4;x<=east+4;x+=2.3)estatePoint(x,z);
for(const bounds of [hayvenhurstEstate.lot,hayvenhurstEstate.awning.bounds,hayvenhurstEstate.gallery.plinth,
 ...hayvenhurstEstate.roofs.map(r=>r.bounds),...hayvenhurstEstate.chimneys.map(c=>c.bounds)]){
 const [w,n,e,s]=bounds;
 for(const x of [w-.31,...edge(w),(w+e)/2,...edge(e),e+.31])
  for(const z of [n-.31,...edge(n),(n+s)/2,...edge(s),s+.31])estatePoint(x,z);
}
for(const fence of hayvenhurstEstate.fences)for(const t of [0,.001,.5,.999,1]){
 const x=fence.a[0]+(fence.b[0]-fence.a[0])*t,z=fence.a[1]+(fence.b[1]-fence.a[1])*t;
 for(const r of edge(.19/M))for(let i=0;i<16;i++)estatePoint(x+Math.cos(i*Math.PI/8)*r,z+Math.sin(i*Math.PI/8)*r);
}
for(const [x,z] of hayvenhurstEstate.gatePosts)for(const dx of [-.56/M,0,.56/M].flatMap(edge))
 for(const dz of [-.56/M,0,.56/M].flatMap(edge))estatePoint(x+dx,z+dz);
for(const t of hayvenhurstEstate.turrets)for(const r of [0,...edge(t.radius+1)])
 for(let i=0;i<16;i++)estatePoint(t.p[0]+Math.cos(i*Math.PI/8)*r,t.p[1]+Math.sin(i*Math.PI/8)*r);
for(const r of [0,...edge(1.25/M),...edge(hayvenhurstEstate.fountain.radius/M)])for(let i=0;i<16;i++)
 estatePoint(hayvenhurstEstate.fountain.p[0]+Math.cos(i*Math.PI/8)*r,hayvenhurstEstate.fountain.p[1]+Math.sin(i*Math.PI/8)*r);

const previousReveal=isHayvenhurstRevealed();
try{
 for(const revealed of [false,true]){
  setHayvenhurstRevealed(revealed);
  for(const palm of districtPalms){
   for(const margin of [-.4,0,.04,.14,.8,2,12])for(const r of edge((palm.radius+margin)/M))for(let i=0;i<8;i++){
    const x=palm.p[0]+Math.cos(i*Math.PI/4)*r,z=palm.p[1]+Math.sin(i*Math.PI/4)*r;
    compare(districtPalmSolidHeight,oldPalmHeight,x,z,'Palm stem edge and reveal');counts.palmHeights++;
    for(const y of [-4,0,palm.height-eps,palm.height,palm.height+eps]){
     assert.equal(districtPalmGroundBlocked(x,z,y,3.9,margin),oldPalmBlocked(x,z,y,3.9,margin),'Palm margin/height/reveal at '+[x,z,y,margin]);counts.palmBodies++;
    }
   }
   // Retain the old cell-scan order even for unusually broad margins.
   for(const margin of [25,Infinity,NaN])for(const [x,z] of [palm.p,[palm.p[0]+28,palm.p[1]],[palm.p[0]-28,palm.p[1]+28]]){
    assert.equal(districtPalmGroundBlocked(x,z,0,1.64,margin),oldPalmBlocked(x,z,0,1.64,margin));counts.palmBodies++;
   }
  }
 }
}finally{setHayvenhurstRevealed(previousReveal)}
for(const [x,z] of [[NaN,0],[0,NaN],[NaN,NaN]]){
 compare(neighborhoodSolidHeight,oldNeighborhoodHeight,x,z,'Invalid infill query');
 compare(hayvenhurstSolidHeight,oldEstateHeight,x,z,'Invalid estate query');
 compare(districtPalmSolidHeight,oldPalmHeight,x,z,'Invalid palm query');
}

// A stable mix of moving helicopter footprint samples and direct solid hits.
const samples=Array.from({length:8192},(_,i)=>{
 if(i%8===0)return districtPalms[(i/8)%districtPalms.length].p;
 if(i%8===1)return neighborhoodBuildings[Math.floor(i/8)%neighborhoodBuildings.length].p;
 if(i%8===2)return [west+(i*.71)%(east-west),north+(i*.53)%(south-north)];
 return [771-i*.18+Math.sin(i*.7)*18,565+Math.cos(i*.61)*18];
});
let checksum=0;
function elapsed(fn){const start=performance.now();for(const [x,z] of samples){const h=fn(x,z);if(Number.isFinite(h))checksum+=h}return performance.now()-start}
const timings=[];
for(const [name,old,fast] of [['neighborhood',oldNeighborhoodHeight,neighborhoodSolidHeight],['palms',oldPalmHeight,districtPalmSolidHeight],['estate',oldEstateHeight,hayvenhurstSolidHeight]]){
 elapsed(old);elapsed(fast);const before=[],after=[];
 for(let i=0;i<5;i++){before.push(elapsed(old));after.push(elapsed(fast))}
 const median=values=>values.sort((a,b)=>a-b)[2],oldMs=median(before),newMs=median(after);
 timings.push({name,queries:samples.length,oldMs,newMs,speedup:oldMs/newMs});
}
assert(Number.isFinite(checksum));
console.log(JSON.stringify({status:'PASS',baseline:'release 165 narrow queries',counts,timings,
 preserved:['rotated padded walls, roof slopes, awnings and balconies','estate gate pillars outside parcel edge, fences, turrets, chimney pots and fountain','palm strict radius and altitude boundaries, arbitrary margins, prior candidate order and reveal gating'],
 limitations:['Node timings measure these query functions, not browser FPS or GPU rendering','The three APIs have no ignoreTrees option; their caller decides when tree queries are skipped']},null,2));
