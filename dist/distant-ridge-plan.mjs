// Keep the distant landmark anchored to the same sampled silhouette as the
// existing mountain scenery. Plan coordinates are north-up; heights are metres.
export const ridgeSegments=120;
export function ridgeVertex(layer,index){
 const angle=(index%ridgeSegments)/ridgeSegments*Math.PI*2;
 const radius=4300-layer*800,base=20-layer*7;
 const rolling=24*Math.sin(3*angle+.7)+14*Math.sin(8*angle+layer)+8*Math.cos(17*angle)+4*Math.sin(36*angle);
 const height=base+95*Math.max(0,Math.cos(angle-.12))+(24+rolling)*(.65+.35*Math.cos(angle));
 return {p:[360+radius*Math.sin(angle),385+radius*Math.cos(angle)],height,angle};
}

// San Vicente's former Nike radar/control tower is represented by a tiny
// pole-and-platform silhouette on a southwest peak, beyond the playable map.
// This is a compressed scenic placement, not a surveyed geographic coordinate.
const summit=ridgeVertex(2,107);
export const nikeRadarLandmark=Object.freeze({
 id:'san-vicente-nike-tower',p:Object.freeze(summit.p),baseHeight:summit.height-.18,
 height:16.2,platformHeight:13.8,platformWidth:5.8,postRadius:.54
});
