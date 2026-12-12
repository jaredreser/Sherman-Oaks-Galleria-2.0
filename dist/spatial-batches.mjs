// Coarse world-space cells keep repeated scenery instanced while allowing
// the renderer to reject whole off-screen groups. The cell size balances
// saved vertex work against extra mesh submissions; no instance is removed.
export const vegetationCellSize=256;

export function spatialCells(items,position,cellSize=vegetationCellSize){
 if(!Number.isFinite(cellSize)||cellSize<=0)throw new RangeError('Spatial cell size must be positive');
 const cells=new Map();
 for(const item of items){
  const p=position(item);
  if(!Number.isFinite(p.x)||!Number.isFinite(p.z))throw new TypeError('Spatial instances need finite positions');
  const x=Math.floor(p.x/cellSize),z=Math.floor(p.z/cellSize),key=x+','+z;
  if(!cells.has(key))cells.set(key,{cell:[x,z],items:[]});
  cells.get(key).items.push(item);
 }
 return [...cells.values()];
}
