import {basinWorldBounds} from './sepulveda-basin-plan.mjs';

// Keep the distant landmark anchored to the same sampled silhouette as the
// existing mountain scenery. Plan coordinates are north-up; heights are metres.
export const ridgeSegments=120;
// Rays in the northern half leave the full playable rectangle before reaching
// the first ridge. The same displacement is shared by the retrowave mountains.
// Southern scenery, including the Nike summit, retains its original position.
export function northernSceneryExpansion(dx,dz){
 if(dz>=0)return 0;
 const [w,n,e]=basinWorldBounds,edgeX=dx>=0?e+450:w-450;
 const rx=Math.abs(dx)<1e-8?Infinity:(edgeX-360)/dx;
 const rz=(n-700-385)/dz;
 return Math.max(0,Math.min(rx,rz)-2700);
}
export function ridgeVertex(layer,index){
 const angle=(index%ridgeSegments)/ridgeSegments*Math.PI*2;
 const radius=4300-layer*800+northernSceneryExpansion(Math.sin(angle),Math.cos(angle)),base=20-layer*7;
 const rolling=24*Math.sin(3*angle+.7)+14*Math.sin(8*angle+layer)+8*Math.cos(17*angle)+4*Math.sin(36*angle);
 const height=base+95*Math.max(0,Math.cos(angle-.12))+(24+rolling)*(.65+.35*Math.cos(angle));
 return {p:[360+radius*Math.sin(angle),385+radius*Math.cos(angle)],height,angle};
}

// San Vicente's former Nike radar/control tower has a broad, square platform
// on a southwest peak, beyond the playable map, distinct from palm crowns.
// This is a compressed scenic placement, not a surveyed geographic coordinate.
const summit=ridgeVertex(2,107);
export const nikeRadarLandmark=Object.freeze({
 id:'san-vicente-nike-tower',p:Object.freeze(summit.p),baseHeight:summit.height-.18,
 height:16.2,platformHeight:13.8,platformWidth:12.4,postRadius:.54
});
