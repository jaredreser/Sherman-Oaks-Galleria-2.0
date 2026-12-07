import {insideStreetRegion,streetSegmentDistance} from './street-geometry.mjs';
// Shared street corridors, in the original mall tracing grid (0.31 m/unit).
// Modern reference maps guide the bearings; the old mall remains schematic.
export const streetGrid={ventura:[529,609],sepulveda:[463,539]};
const venturaSlope=.06;
export const venturaYaw=-Math.atan(venturaSlope);
export const venturaCenterZ=x=>569+venturaSlope*(x-501);
export const sepulvedaCenterX=z=>501-.00055*Math.max(0,Math.min(805,z-795))**2;
export const venturaPoint=([x,z])=>[x,z+venturaCenterZ(x)-569];
export const sepulvedaPoint=([x,z])=>[x+sepulvedaCenterX(z)-501,z];
export const venturaOutline=[[-1600,529],[1600,529],[1600,609],[-1600,609]].map(venturaPoint);
const stations=Array.from({length:206},(_,i)=>-1680+i*16);
export const sepulvedaOutline=[...stations.map(z=>sepulvedaPoint([463,z])),...stations.slice().reverse().map(z=>sepulvedaPoint([539,z]))];
export const onVentura=(x,z)=>Math.abs(z-venturaCenterZ(x))<=40;
export const onSepulveda=(x,z)=>Math.abs(x-sepulvedaCenterX(z))<=38;
// Hayvenhurst is deliberately compressed toward the Galleria. Its southern
// residential spur and shorter north office block meet the two Ventura curbs.
export const hayvenhurstRoad=Object.freeze({
 centerX:-1060,halfWidth:22,endZ:1356,northEndZ:195,turnRadius:0,sidewalk:5,
 northAt:x=>venturaCenterZ(x)+40,
});
// East-west offsets keep the street, estate and its neighboring driveways aligned.
export const hayvenhurstX=offset=>hayvenhurstRoad.centerX+offset;
function hayvenhurstOutline(sidewalk=0,direction=1){
 const {centerX:x,halfWidth,endZ,northEndZ}=hayvenhurstRoad,width=halfWidth+sidewalk;
 const mouth=x=>venturaCenterZ(x)+direction*40;
 if(direction<0)return [[x-width,mouth(x-width)],[x+width,mouth(x+width)],[x+width,northEndZ],[x-width,northEndZ]];
 // A short turning apron keeps both house arrivals connected. The four small
 // clipped corners are curb radii, not a circular road end.
 return [[x-width,mouth(x-width)],[x+width,mouth(x+width)],
  [x+width,1290-sidewalk],[-1028+sidewalk,1296-sidewalk],[-1028+sidewalk,endZ-4+sidewalk],
  [-1032+sidewalk,endZ+sidewalk],[x-width+4,endZ+sidewalk],[x-width,endZ-4+sidewalk]];
}
export const hayvenhurstAsphalt=hayvenhurstOutline();
export const hayvenhurstSidewalk=hayvenhurstOutline(hayvenhurstRoad.sidewalk);
export const hayvenhurstNorthAsphalt=hayvenhurstOutline(0,-1);
export const hayvenhurstNorthSidewalk=hayvenhurstOutline(hayvenhurstRoad.sidewalk,-1);
// Preserve the original seed reservation so a smaller road end cannot add a
// new palm and renumber all subsequent deterministic planting.
export const hayvenhurstPlantingEnvelope=[1,-1].map(direction=>{
 const x=hayvenhurstRoad.centerX,width=22,radius=40,end=direction>0?1332:195;
 const start=-Math.acos(width/radius),finish=Math.PI+Math.acos(width/radius);
 return [[x-width,venturaCenterZ(x-width)+direction*40],[x+width,venturaCenterZ(x+width)+direction*40],
  ...Array.from({length:49},(_,i)=>{const a=start+(finish-start)*i/48;return [x+radius*Math.cos(a),end+direction*radius*Math.sin(a)]})];
});
// The mast coordinates are shared by the street model and the clearance queries.
// dx/dz point from the sidewalk across the approaching traffic lanes.
export const hayvenhurstSignals=[[-1,-1,1,0],[1,1,-1,0],[1,-1,0,1],[-1,1,0,-1]].map(([ew,ns,dx,dz])=>{
 const x=hayvenhurstRoad.centerX+ew*(hayvenhurstRoad.halfWidth+3);
 return {x,z:venturaCenterZ(x)+ns*44,dx,dz};
});
export function hayvenhurstSignalHeight(x,z,groundOnly=false){
 if(Math.abs(x-hayvenhurstRoad.centerX)>28||Math.abs(z-venturaCenterZ(x))>47)return undefined;
 for(const mast of hayvenhurstSignals){
  const gx=x-mast.x,gz=z-mast.z;
  if(gx*gx+gz*gz<.8)return 5.95;
  if(groundOnly)continue;
  const t=gx*mast.dx+gz*mast.dz,lateral=Math.abs(gx*mast.dz-gz*mast.dx);
  if(t>=0&&t<=31&&lateral<.9)return 5.95;
 }
}
export function hayvenhurstPostBlocks(x,z,height){
 const top=hayvenhurstSignalHeight(x,z,true);
 return top!==undefined&&height<top;
}
export function onHayvenhurst(x,z){
 const roads=[hayvenhurstAsphalt,hayvenhurstNorthAsphalt];
 return insideStreetRegion(x,z,roads)||roads.some(r=>r.some((p,i)=>streetSegmentDistance(x,z,p,r[(i+1)%r.length])<1e-7));
}
export const onBoulevard=(x,z)=>onVentura(x,z)||onSepulveda(x,z)||onHayvenhurst(x,z);
export function sepulvedaLine(a,b){
 if(a[1]>b[1])return sepulvedaLine(b,a).reverse();
 const steps=Math.max(1,Math.ceil((b[1]-a[1])/16));
 return Array.from({length:steps+1},(_,i)=>sepulvedaPoint([a[0]+(b[0]-a[0])*i/steps,a[1]+(b[1]-a[1])*i/steps]));
}
