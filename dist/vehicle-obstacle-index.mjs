import {carBody,carContains} from './driving.mjs';
import {SCALE} from './plan.mjs';

// Flight checks hundreds of rotor points against the parked fleet. Keep the
// exact carContains test, but visit only cars whose conservative footprint
// reaches the query's cell. All coordinates here use the tracing grid.
const cellSize=64,padding=1e-7;
export function createVehicleObstacleIndex(cars,{contains=carContains}={}){
 const rows=new Map(),entries=[],unindexed=new Set();
 function remove(slot){
  const old=entries[slot];
  if(old)for(let x=old.w;x<=old.e;x++)for(let z=old.n;z<=old.s;z++){
   const row=rows.get(x),cell=row?.get(z);
   cell?.delete(slot);
   if(cell?.size===0)row.delete(z);
   if(row?.size===0)rows.delete(x);
  }
  entries[slot]=null;unindexed.delete(slot);
 }
 function update(slot){
  const car=cars[slot];
  if(!car){remove(slot);return}
  const {halfLength,halfWidth,height,mainRotor}=carBody(car);
  const reach=Math.max(halfLength+halfWidth,mainRotor?mainRotor.radius+Math.abs(mainRotor.center[0])+Math.abs(mainRotor.center[2]):0)/SCALE+padding;
  if(!Number.isFinite(car.x)||!Number.isFinite(car.z)||!Number.isFinite(reach)||reach<0){remove(slot);unindexed.add(slot);return}
  const w=Math.floor((car.x-reach)/cellSize),e=Math.floor((car.x+reach)/cellSize),
   n=Math.floor((car.z-reach)/cellSize),s=Math.floor((car.z+reach)/cellSize);
  // An unusual oversized body still uses the exact fallback without making
  // an unbounded cell allocation. Current fleet footprints use at most four.
  if((e-w+1)*(s-n+1)>64){remove(slot);unindexed.add(slot);return}
  const next={w,e,n,s,height,rotorTop:mainRotor?mainRotor.center[1]+mainRotor.halfThickness:null},old=entries[slot];
  if(old&&old.w===w&&old.e===e&&old.n===n&&old.s===s){entries[slot]=next;return}
  remove(slot);entries[slot]=next;
  for(let x=w;x<=e;x++){
   let row=rows.get(x);if(!row){row=new Map();rows.set(x,row)}
   for(let z=n;z<=s;z++){
    let cell=row.get(z);if(!cell){cell=new Set();row.set(z,cell)}cell.add(slot);
   }
  }
 }
 function hit(slot,x,z,y,margin,exclude,ignore){
  const car=cars[slot];
  if(!car||slot===exclude||slot===ignore||car.available===false||car.power==='ghost')return false;
  const entry=entries[slot];
  if(entry&&Math.abs(y-car.y)>Math.max(entry.height,entry.rotorTop===null?0:entry.rotorTop+margin))return false;
  return contains(car,x,z,y,margin);
 }
 function blocked(x,z,y,margin=0,exclude=-1,ignore=-1){
  // Preserve the original callback's behavior for unsupported numeric input.
  // Normal gameplay uses finite coordinates and nonnegative small margins.
  if(!Number.isFinite(x)||!Number.isFinite(z)||!Number.isFinite(y)||!Number.isFinite(margin)||margin<0||margin>cellSize*SCALE){
   return cars.some((car,slot)=>slot!==exclude&&slot!==ignore&&car.power!=='ghost'&&contains(car,x,z,y,margin));
  }
  const expand=1.42*margin/SCALE+padding,w=Math.floor((x-expand)/cellSize),e=Math.floor((x+expand)/cellSize),
   n=Math.floor((z-expand)/cellSize),s=Math.floor((z+expand)/cellSize);
  for(let cx=w;cx<=e;cx++){
   const row=rows.get(cx);if(!row)continue;
   for(let cz=n;cz<=s;cz++){
    const cell=row.get(cz);if(!cell)continue;
    for(const slot of cell)if(hit(slot,x,z,y,margin,exclude,ignore))return true;
   }
  }
  for(const slot of unindexed)if(hit(slot,x,z,y,margin,exclude,ignore))return true;
  return false;
 }
 cars.forEach((_car,slot)=>update(slot));
 return {update,blocked};
}
