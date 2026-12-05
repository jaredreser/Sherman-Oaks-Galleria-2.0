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
// residential spur meets Ventura flush and ends in a drivable turning circle.
export const hayvenhurstRoad=Object.freeze({
 centerX:-1060,halfWidth:22,endZ:1332,turnRadius:40,sidewalk:5,
 northAt:x=>venturaCenterZ(x)+40,
});
// East-west offsets keep the street, estate and its neighboring driveways aligned.
export const hayvenhurstX=offset=>hayvenhurstRoad.centerX+offset;
function hayvenhurstOutline(width,radius){
 const {centerX:x,endZ,northAt}=hayvenhurstRoad;
 const start=-Math.acos(width/radius),end=Math.PI+Math.acos(width/radius);
 return [[x-width,northAt(x-width)],[x+width,northAt(x+width)],
  ...Array.from({length:49},(_,i)=>{
   const angle=start+(end-start)*i/48;
   return [x+radius*Math.cos(angle),endZ+radius*Math.sin(angle)];
  })];
}
export const hayvenhurstAsphalt=hayvenhurstOutline(hayvenhurstRoad.halfWidth,hayvenhurstRoad.turnRadius);
export const hayvenhurstSidewalk=hayvenhurstOutline(hayvenhurstRoad.halfWidth+hayvenhurstRoad.sidewalk,hayvenhurstRoad.turnRadius+hayvenhurstRoad.sidewalk);
export function onHayvenhurst(x,z){
 const r=hayvenhurstRoad;
 return Math.abs(x-r.centerX)<=r.halfWidth&&z>=r.northAt(x)&&z<=r.endZ||
  Math.hypot(x-r.centerX,z-r.endZ)<=r.turnRadius;
}
export const onBoulevard=(x,z)=>onVentura(x,z)||onSepulveda(x,z)||onHayvenhurst(x,z);
export function sepulvedaLine(a,b){
 if(a[1]>b[1])return sepulvedaLine(b,a).reverse();
 const steps=Math.max(1,Math.ceil((b[1]-a[1])/40));
 return Array.from({length:steps+1},(_,i)=>sepulvedaPoint([a[0]+(b[0]-a[0])*i/steps,a[1]+(b[1]-a[1])*i/steps]));
}
