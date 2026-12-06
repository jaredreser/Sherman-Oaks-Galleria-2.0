// Exact legacy-cell preservation, rectangular shader indexing and safe saves.
import assert from 'node:assert/strict';
import {createWorldDamage,WORLD_DAMAGE_BOUNDS,WORLD_DAMAGE_LEGACY_BOUNDS,
 WORLD_DAMAGE_DIMENSIONS,WORLD_DAMAGE_STORAGE_KEY} from '../dist/world-damage.mjs';

const memory=()=>{const data=new Map();return {data,getItem:key=>data.get(key)??null,setItem:(key,value)=>data.set(key,value)}};
const storage=memory(),n=768,oldCount=n*n,[width,rows]=WORLD_DAMAGE_DIMENSIONS;
const oldBounds=[-1500,-1550,1500,1520],oldDx=3000/n,oldDz=3070/n;
const [west,north,east,south]=WORLD_DAMAGE_BOUNDS;
assert.deepEqual(WORLD_DAMAGE_LEGACY_BOUNDS,oldBounds);
assert.equal((east-west)/width,oldDx,'The original x cell pitch is exact');
assert.equal((south-north)/rows,oldDz,'The original z cell pitch is exact');
assert.equal(west+39*oldDx,oldBounds[0]);assert.equal(north+513*oldDz,oldBounds[1]);
assert.equal(west+(39+768)*oldDx,oldBounds[2]);assert.equal(north+(513+768)*oldDz,oldBounds[3]);
assert(west<=-1650&&north<=-3600&&east>=1595&&south>=1520,'The mask covers every playable edge');

// These are literal v1 packed values, including underground, elevated and
// extreme valid height codes. Runs cross row ends and touch every old edge.
const ground=8192*65536+9298,underground=6873*65536+7980,roof=20889*65536+21997,tall=65536+65535;
const legacy={version:1,resolution:n,bounds:oldBounds,eras:{
 brick:[0,3,ground,766,5,underground,100*n+750,800,roof,oldCount-3,3,tall],
 photo:[767,3,roof,384*n,768,ground,oldCount-n,1,underground],
 modern:[0,1,underground,1535,770,tall,oldCount-1,1,roof]
}};
const raw=JSON.stringify(legacy);storage.setItem(WORLD_DAMAGE_STORAGE_KEY,raw);
const damage=createWorldDamage({storage,saveDelay:-1});
assert.equal(damage.persistenceError,null);
assert.equal(damage.stats.textureBytes,4263168,'The extension adds only 1.816 MiB to the one GPU mask');
const oldCells=Object.fromEntries(Object.entries(legacy.eras).map(([era,runs])=>{
 const cells=new Uint32Array(oldCount);
 for(let i=0;i<runs.length;i+=3)cells.fill(runs[i+2],runs[i],runs[i]+runs[i+1]);
 return [era,cells];
}));
const low=value=>(value>>>16)/256-32,high=value=>(value&65535)/256-32;
function textureCode(instance,x,z){
 const u=instance.uniforms.uGalleriaDamageBounds.value,b=instance.texture.image;
 const worldX=(x-150)*.31,worldZ=(z-195)*.31;
 const ix=Math.floor((worldX-u.x)/u.z*b.width),iz=Math.floor((worldZ-u.y)/u.w*b.height),at=(iz*b.width+ix)*4;
 return ((b.data[at]*256+b.data[at+1])*65536+b.data[at+2]*256+b.data[at+3])>>>0;
}
let preservedCells=0,boundaryProbes=0;
for(const [era,cells] of Object.entries(oldCells)){
 damage.setEra(era);
 const expected=new Uint8Array(width*rows*4);let size=0;
 for(let i=0;i<oldCount;i++)if(cells[i]){
  const ix=i%n,iz=Math.floor(i/n),value=cells[i],at=((iz+513)*width+ix+39)*4;
  expected[at]=value>>>24;expected[at+1]=(value>>>16)&255;expected[at+2]=(value>>>8)&255;expected[at+3]=value&255;size++;
  const x=oldBounds[0]+(ix+.5)*oldDx,z=oldBounds[1]+(iz+.5)*oldDz;
  assert.equal(textureCode(damage,x,z),value,'Shader UVs select the unchanged packed legacy cell');
  assert(damage.clears(x,z,low(value),(high(value)-low(value))*.5),'CPU queries find the same old opening');
  // Probe both sides of each original cell boundary, including grid edges.
  for(const [px,pz] of [[x-oldDx/2-1e-6,z],[x-oldDx/2+1e-6,z],[x+oldDx/2-1e-6,z],[x+oldDx/2+1e-6,z],
   [x,z-oldDz/2-1e-6],[x,z-oldDz/2+1e-6],[x,z+oldDz/2-1e-6],[x,z+oldDz/2+1e-6]]){
   const cx=Math.floor((px-oldBounds[0])/oldDx),cz=Math.floor((pz-oldBounds[1])/oldDz);
   const prior=cx<0||cz<0||cx>=n||cz>=n?0:cells[cz*n+cx];
   const removed=prior!==0&&2>low(prior)+.03&&2<=high(prior);
   assert.equal(damage.surfaceRemoved(px,pz,2),removed,'An original cut edge has not moved');boundaryProbes++;
  }
 }
 assert.equal(damage.stats.activeCells,size);
 assert(Buffer.from(damage.texture.image.data).equals(Buffer.from(expected)),'Every restored byte is in its exact aligned cell, with all padded cells empty');
 preservedCells+=size;
}
assert(damage.flush());assert.equal(storage.getItem(WORLD_DAMAGE_STORAGE_KEY),raw,'Reading/migrating does not overwrite the legacy save');

// New damage uses the same sparse format across the enlarged northern area.
const truck={halfLength:6.55,halfWidth:1.65,height:3.9};
damage.setEra('brick');damage.carveSegment({x:40,z:-3300,y:0,yaw:Math.PI/2},{x:100,z:-3300,y:0,yaw:Math.PI/2},truck);
assert(damage.clears(70,-3300,0,3.9));assert(damage.flush());
const saved=JSON.parse(storage.getItem(WORLD_DAMAGE_STORAGE_KEY));
assert.equal(saved.version,2);assert.equal(saved.width,width);assert.equal(saved.height,rows);
assert.deepEqual(saved.bounds,WORLD_DAMAGE_BOUNDS);
const reloaded=createWorldDamage({storage,saveDelay:-1});
assert(reloaded.clears(70,-3300,0,3.9),'New northern holes survive a fresh instance');
for(const [era,cells] of Object.entries(oldCells)){
 reloaded.setEra(era);
 for(let i=0;i<oldCount;i++)if(cells[i]){
  const x=oldBounds[0]+(i%n+.5)*oldDx,z=oldBounds[1]+(Math.floor(i/n)+.5)*oldDz;
  assert.equal(textureCode(reloaded,x,z),cells[i],'All legacy height bits survive writing and reloading version 2');
 }
}
reloaded.setEra('modern');assert(reloaded.restoreCurrentEra());
const restored=createWorldDamage({storage,saveDelay:-1});
assert(restored.clears(70,-3300,0,3.9));restored.setEra('modern');assert.equal(restored.stats.activeCells,0);
restored.setEra('photo');assert.equal(restored.stats.activeCells,772,'Restoring one era does not erase another');

// Explicit square APIs retain their old dimensions and default bounds, and
// both old and new records round-trip without production-grid assumptions.
const customStore=memory(),customLegacy={version:1,resolution:16,bounds:oldBounds,eras:{brick:[15,3,ground]}};
customStore.setItem(WORLD_DAMAGE_STORAGE_KEY,JSON.stringify(customLegacy));
const custom=createWorldDamage({resolution:16,storage:customStore,saveDelay:-1});
assert.equal(custom.persistenceError,null);assert.equal(custom.texture.image.width,16);assert.equal(custom.texture.image.height,16);
assert.equal(custom.stats.activeCells,3);assert(custom.clears(-1500+1500/16,-1550+3070/16*1.5,0,3.9));
custom.carveSegment({x:0,z:0,y:0,yaw:0},{x:0,z:50,y:0,yaw:0},truck);assert(custom.flush());
const customReload=createWorldDamage({resolution:16,storage:customStore,saveDelay:-1});
assert.equal(customReload.persistenceError,null);assert(customReload.clears(0,25,0,3.9));
const explicit=createWorldDamage({resolution:8,bounds:[0,0,80,160],storage:null,saveDelay:-1});
assert.equal(explicit.stats.textureBytes,8*8*4);explicit.carveSegment({x:30,z:20,y:0,yaw:0},{x:30,z:60,y:0,yaw:0},truck);
assert(explicit.clears(30,40,0,3.9));

// Unknown formats and a bad later era must never partially restore or replace
// any saved data, even if the live instance subsequently receives new damage.
const invalidRecords=[
 {...legacy,version:99},
 {...legacy,bounds:[-1500,-1551,1500,1520]},
 {...legacy,eras:{...legacy.eras,future:[0,1,ground]}},
 {...legacy,eras:{brick:legacy.eras.brick,photo:[0,0,ground]}},
 {...legacy,eras:{brick:[0,2,ground,1,2,ground]}},
 {...legacy,eras:{brick:[oldCount-1,2,ground]}},
 {...legacy,eras:{brick:[0,1,65536]}},
 {...saved,height:rows+1}
];
for(const record of invalidRecords){
 const bad=memory(),raw=JSON.stringify(record);bad.setItem(WORLD_DAMAGE_STORAGE_KEY,raw);
 const rejected=createWorldDamage({storage:bad,saveDelay:-1});
 assert(rejected.persistenceError);assert.equal(rejected.stats.storedCells,0,'Validation is atomic across every era');
 rejected.carveSegment({x:0,z:0,y:0,yaw:0},{x:0,z:30,y:0,yaw:0},truck);
 assert.equal(rejected.flush(),false);assert.equal(bad.getItem(WORLD_DAMAGE_STORAGE_KEY),raw,'Unrecognized or corrupt data remains recoverable');
 rejected.dispose();
}
for(const instance of [damage,reloaded,restored,custom,customReload,explicit])instance.dispose();
console.log(`World damage migration passed: ${preservedCells} exact legacy cells, ${boundaryProbes} unchanged cut-edge probes, all three eras, row-crossing/edge runs, rectangular shader bytes, version 2 save/reload/restore, custom square grids and eight rejected-save preservation cases.`);
