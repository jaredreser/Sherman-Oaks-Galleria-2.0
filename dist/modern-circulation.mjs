// Geometry shared by the rebuilt site's visible surfaces and movement queries.
// Plan points and stair half-widths are grid units; elevations and fixture
// radii are metres. No original-mall walls or elevations belong in this file.
const SCALE=.31,STEP=.34,HEADROOM=2.08;
const clamp=(n,a,b)=>Math.max(a,Math.min(b,n));
const inBounds=(x,z,b,m=0)=>!b||x>=b[0]-m&&x<=b[2]+m&&z>=b[1]-m&&z<=b[3]+m;
function segmentDistance(x,z,a,b){
 const dx=b[0]-a[0],dz=b[1]-a[1],den=dx*dx+dz*dz;
 const t=den?clamp(((x-a[0])*dx+(z-a[1])*dz)/den,0,1):0;
 return Math.hypot(x-a[0]-t*dx,z-a[1]-t*dz);
}
export function modernPolygonContains(x,z,poly){
 if(!poly?.length)return false;
 let hit=false;
 for(let i=0,j=poly.length-1;i<poly.length;j=i++){
  const a=poly[j],b=poly[i];
  if(segmentDistance(x,z,a,b)<1e-7)return true;
  if((a[1]>z)!==(b[1]>z)&&x<(b[0]-a[0])*(z-a[1])/(b[1]-a[1])+a[0])hit=!hit;
 }
 return hit;
}
const nearEdge=(x,z,poly,r)=>poly.some((a,i)=>segmentDistance(x,z,a,poly[(i+1)%poly.length])<r);
const holesOf=item=>item.holes||(item.hole?[item.hole]:[]);
function onSurface(surface,x,z){
 return inBounds(x,z,surface.bounds)&&modernPolygonContains(x,z,surface.poly)&&
  !holesOf(surface).some(hole=>modernPolygonContains(x,z,hole));
}
// The broad corner flight has bowed nosings. Store its eight arc positions
// in the same measured parameter used to place each visible tread.
export function modernTreadRun(stair,t,side){
 if(!stair.bow)return t;
 const length=Math.hypot(stair.b[0]-stair.a[0],stair.b[1]-stair.a[1]);
 // Each nosing is rendered as 16 connected chords across the full width.
 const band=Math.min(7,Math.floor(Math.abs(side)*8)),fraction=Math.abs(side)*8-band;
 const squared=((1-fraction)*band*band+fraction*(band+1)*(band+1))/64;
 return t-stair.bow/length*4*t*(1-t)*(1-squared);
}
function stairParameter(stair,x,z){
 if(!inBounds(x,z,stair.bounds))return undefined;
 if(stair.poly&&!modernPolygonContains(x,z,stair.poly))return undefined;
 const dx=stair.b[0]-stair.a[0],dz=stair.b[1]-stair.a[1],len2=dx*dx+dz*dz;
 if(!len2)return undefined;
 const u=((x-stair.a[0])*dx+(z-stair.a[1])*dz)/len2;
 const side=Math.abs((x-stair.a[0])*dz-(z-stair.a[1])*dx)/Math.sqrt(len2);
 if(u< -1e-7||u>1+1e-7||side>(stair.halfWidth??Infinity)+1e-7)return undefined;
 if(stair.bow){
  for(let i=1;i<=stair.steps;i++){
   const end=modernTreadRun(stair,i/stair.steps,side/stair.halfWidth);
   if(u<=end+1e-9)return u<=1e-9?0:i/stair.steps;
  }
 }
 return clamp(u,0,1);
}
export function modernStairSurface(stair,x,z){
 const u=stairParameter(stair,x,z);
 if(u===undefined)return undefined;
 if(stair.kind==='ramp'||!stair.steps)return stair.low+(stair.high-stair.low)*u;
 const step=u<1e-9?0:Math.min(stair.steps,Math.ceil(u*stair.steps-1e-9));
 return stair.low+(stair.high-stair.low)*step/stair.steps;
}
function withinBuilding(building,x,z,y,pad,scale){
 // An elevated retail slab still has a solid facade down to street level.
 const bottom=Math.min(0,building.base??0),top=building.height??Infinity;
 if(y<bottom-.25||y>=top+.12)return false;
 const edge=(building.wallMargin??.16)/scale+pad/scale;
 if(!inBounds(x,z,building.bounds,edge))return false;
 const outer=modernPolygonContains(x,z,building.poly)||nearEdge(x,z,building.poly,edge);
 if(!outer)return false;
 const room=building.interior;
 if(room&&y>=room.floor-.25&&y<room.ceiling-.1){
  const door=room.door,doorway=Math.abs(x-door.x)<door.width/(2*scale)-pad/scale&&Math.abs(z-door.z)<1.3+pad/scale;
  if(modernPolygonContains(x,z,room.poly)||doorway){
   if(room.walls.some(([a,b])=>segmentDistance(x,z,a,b)<edge))return true;
   return room.fixtures.some(f=>y<room.floor+f.height+.2&&inBounds(x,z,f.bounds,(.08+pad)/scale));
  }
  return true;
 }
 // A courtyard or opening has clearance only beyond its actual wall edge.
 return !holesOf(building).some(hole=>modernPolygonContains(x,z,hole)&&!nearEdge(x,z,hole,edge));
}
export function modernObstacle(layout,x,z,y=0,margin=0){
 const scale=layout.scale??SCALE,pad=Math.max(0,margin);
 if((layout.buildings||[]).some(b=>withinBuilding(b,x,z,y,pad,scale)))return true;
 const railBlocks=rail=>{
  const dx=rail.b[0]-rail.a[0],dz=rail.b[1]-rail.a[1],length2=dx*dx+dz*dz;
  const t=length2?clamp(((x-rail.a[0])*dx+(z-rail.a[1])*dz)/length2,0,1):0;
  const start=rail.y??rail.base??0,base=start+((rail.by??start)-start)*t,top=base+(rail.height??1.05);
  return y>=base-.25&&y<top+.08&&segmentDistance(x,z,rail.a,rail.b)*scale<(rail.radius??.13)+pad;
 };
 if((layout.rails||[]).some(railBlocks))return true;
 for(const stair of layout.stairs||[]){
  if(!stair.rails)continue;
  const dx=stair.b[0]-stair.a[0],dz=stair.b[1]-stair.a[1],length=Math.hypot(dx,dz);
  if(!length)continue;
  const normal=[-dz/length*stair.halfWidth,dx/length*stair.halfWidth];
  for(const side of [-1,1]){
   const a=stair.a.map((v,i)=>v+normal[i]*side),b=stair.b.map((v,i)=>v+normal[i]*side);
   if(railBlocks({a,b,y:stair.low,by:stair.high,height:.97}))return true;
  }
 }
 const round=(p,r,base,height)=>y>=base-.24&&y<base+height+.20&&Math.hypot(x-p[0],z-p[1])*scale<r+pad;
 const fountain=layout.fountain;
 if(fountain&&y>=fountain.base-.24&&y<fountain.base+(fountain.height??.68)+.20){
  const dx=(x-fountain.p[0])*scale,dz=(z-fountain.p[1])*scale,c=Math.cos(fountain.yaw||0),s=Math.sin(fountain.yaw||0);
  const rx=(fountain.radiusX??fountain.radius)+pad,rz=(fountain.radiusZ??fountain.radius)+pad;
  if(((dx*c+dz*s)/rx)**2+((-dx*s+dz*c)/rz)**2<1)return true;
 }
 for(const palm of layout.palms||[]){
  if(round(palm.p,palm.potRadius??.72,palm.base??0,palm.potHeight??.65)||
   round(palm.p,palm.trunkRadius??.20,palm.base??0,palm.height??8))return true;
 }
 for(const planter of layout.planters||[]){
  if(round(planter.p,planter.radius,planter.base??0,planter.height??.62))return true;
  if(planter.tree&&round(planter.p,planter.trunkRadius??.15,(planter.base??0)+(planter.height??.62),planter.treeHeight??3.8))return true;
 }
 for(const table of layout.tables||[]){
  if(round(table.p,table.radius??1.18,table.base??0,table.height??1.15))return true;
 }
 for(const bench of layout.benches||[]){
  const base=bench.base??0;
  if(y<base-.24||y>base+(bench.height??1.05))continue;
  const dx=(x-bench.p[0])*scale,dz=(z-bench.p[1])*scale,c=Math.cos(bench.yaw||0),s=Math.sin(bench.yaw||0);
  if(Math.abs(dx*c+dz*s)<(bench.width??1.9)/2+pad&&Math.abs(-dx*s+dz*c)<(bench.depth??.8)/2+pad)return true;
 }
 const lift=layout.lift;
 if(lift&&y>=(lift.base??0)-.2&&y<=(lift.base??0)+(lift.height??0)&&
  inBounds(x,z,lift.bounds,pad/scale+.1)&&(!lift.poly||modernPolygonContains(x,z,lift.poly)))return true;
 return false;
}
export function modernHeight(layout,x,z,previous=0){
 if(!inBounds(x,z,layout.bounds))return undefined;
 const surfaces=layout.surfaces||[],stairs=layout.stairs||[];
 const flights=stairs.map(stair=>({stair,h:modernStairSurface(stair,x,z)})).filter(f=>f.h!==undefined);
 // Treads take precedence over the floor at their foot. Only a nearby tread
 // can be selected, so a stair on another storey cannot capture the walker.
 const nearFlights=flights.filter(f=>Math.abs(f.h-previous)<=STEP).sort((a,b)=>Math.abs(a.h-previous)-Math.abs(b.h-previous));
 for(const {h} of nearFlights)if(!modernObstacle(layout,x,z,h))return h;
 const floors=surfaces.filter(surface=>Math.abs(surface.height-previous)<=STEP&&onSurface(surface,x,z))
  .sort((a,b)=>Math.abs(a.height-previous)-Math.abs(b.height-previous));
 for(const floor of floors){
  // Block low overhead treads. A floor above a lower flight remains usable.
  const headBlocked=flights.some(({h,stair})=>h>floor.height+STEP&&h-(stair.thickness??.18)<floor.height+HEADROOM);
  if(!headBlocked&&!modernObstacle(layout,x,z,floor.height))return floor.height;
 }
 if(modernObstacle(layout,x,z,previous))return null;
 // Every positive result must correspond to a rendered floor or tread. In
 // particular, neither a stairwell nor an atrium hole supplies a hidden floor.
 const claimed=flights.length||surfaces.some(surface=>modernPolygonContains(x,z,surface.poly))||
  layout.property&&modernPolygonContains(x,z,layout.property);
 if(claimed)return null;
 // The shared district owns ordinary street and garden ground beyond this
 // property's surfaces, including the unchanged garage and parking mouths.
 return Math.abs(previous)<=STEP?undefined:null;
}
