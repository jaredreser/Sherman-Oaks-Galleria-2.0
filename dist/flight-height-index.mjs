// A static broad phase for point-height queries. Preserve source order and
// leave the exact footprint/height tests with each plan's existing resolver.
// Bounds are in the map's tracing grid, not world metres.
const empty=Object.freeze([]);
export function createFlightHeightIndex(entries,cellSize=128){
 const columns=new Map();
 for(const entry of entries){
  const [west,north,east,south]=entry.bounds;
  for(let x=Math.floor(west/cellSize);x<=Math.floor(east/cellSize);x++){
   let column=columns.get(x);
   if(!column){column=new Map();columns.set(x,column)}
   for(let z=Math.floor(north/cellSize);z<=Math.floor(south/cellSize);z++){
    let bucket=column.get(z);
    if(!bucket){bucket=[];column.set(z,bucket)}
    bucket.push(entry);
   }
  }
 }
 return (x,z)=>columns.get(Math.floor(x/cellSize))?.get(Math.floor(z/cellSize))??empty;
}
