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
const stations=Array.from({length:83},(_,i)=>-1680+i*40);
export const sepulvedaOutline=[...stations.map(z=>sepulvedaPoint([463,z])),...stations.slice().reverse().map(z=>sepulvedaPoint([539,z]))];
export const onVentura=(x,z)=>Math.abs(z-venturaCenterZ(x))<=40;
export const onSepulveda=(x,z)=>Math.abs(x-sepulvedaCenterX(z))<=38;
// Hayvenhurst is deliberately compressed toward the Galleria. Its southern
// residential spur and shorter north office block meet the two Ventura curbs.
export const hayvenhurstRoad=Object.freeze({
 centerX:-1060,halfWidth:22,endZ:1332,northEndZ:195,turnRadius:40,sidewalk:5,
 northAt:x=>venturaCenterZ(x)+40,
});
// East-west offsets keep the street, estate and its neighboring driveways aligned.
export const hayvenhurstX=offset=>hayvenhurstRoad.centerX+offset;
function hayvenhurstOutline(width,radius,direction=1){
 const {centerX:x,endZ,northEndZ}=hayvenhurstRoad;
 const endCenter=direction===1?endZ:northEndZ;
 const mouth=x=>venturaCenterZ(x)+direction*40;
 const start=-Math.acos(width/radius),end=Math.PI+Math.acos(width/radius);
 return [[x-width,mouth(x-width)],[x+width,mouth(x+width)],
  ...Array.from({length:49},(_,i)=>{
   const angle=start+(end-start)*i/48;
   return [x+radius*Math.cos(angle),endCenter+direction*radius*Math.sin(angle)];
  })];
}
export const hayvenhurstAsphalt=hayvenhurstOutline(hayvenhurstRoad.halfWidth,hayvenhurstRoad.turnRadius);
export const hayvenhurstSidewalk=hayvenhurstOutline(hayvenhurstRoad.halfWidth+hayvenhurstRoad.sidewalk,hayvenhurstRoad.turnRadius+hayvenhurstRoad.sidewalk);
export const hayvenhurstNorthAsphalt=hayvenhurstOutline(hayvenhurstRoad.halfWidth,hayvenhurstRoad.turnRadius,-1);
export const hayvenhurstNorthSidewalk=hayvenhurstOutline(hayvenhurstRoad.halfWidth+hayvenhurstRoad.sidewalk,hayvenhurstRoad.turnRadius+hayvenhurstRoad.sidewalk,-1);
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
 const r=hayvenhurstRoad;
 return Math.abs(x-r.centerX)<=r.halfWidth&&z>=r.northEndZ&&z<=r.endZ||
  Math.hypot(x-r.centerX,z-r.endZ)<=r.turnRadius||Math.hypot(x-r.centerX,z-r.northEndZ)<=r.turnRadius;
}
export const onBoulevard=(x,z)=>onVentura(x,z)||onSepulveda(x,z)||onHayvenhurst(x,z);
export function sepulvedaLine(a,b){
 if(a[1]>b[1])return sepulvedaLine(b,a).reverse();
 const steps=Math.max(1,Math.ceil((b[1]-a[1])/40));
 return Array.from({length:steps+1},(_,i)=>sepulvedaPoint([a[0]+(b[0]-a[0])*i/steps,a[1]+(b[1]-a[1])*i/steps]));
}
