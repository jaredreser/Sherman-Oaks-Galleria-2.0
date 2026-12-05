import {hayvenhurstRoad as road} from './road-grid.mjs';

// A short, shared residential street. It uses the existing street materials
// and adds neither traffic simulation nor runtime geometry updates.
export function buildHayvenhurstRoad({shape,panel,box,beam,cylinder,sign,asphalt,curb,paint,gold,metal,iron,glow}){
 const {centerX:x,halfWidth:r,endZ,turnRadius,sidewalk}=road;
 const outline=(width,radius)=>{
  const start=-Math.acos(width/radius),end=Math.PI+Math.acos(width/radius);
  return [[x-width,road.northAt(x-width)],[x+width,road.northAt(x+width)],
   ...Array.from({length:49},(_,i)=>{
    const a=start+(end-start)*i/48;return [x+radius*Math.cos(a),endZ+radius*Math.sin(a)];
   })];
 };
 const inner=outline(r,turnRadius),outer=outline(r+sidewalk,turnRadius+sidewalk);
 // A continuous road outline avoids overlapping asphalt at the turning bulb.
 // Sidewalk strips surround it, with the Ventura mouth left completely open.
 shape(inner,[],-.111,asphalt);
 for(let i=1;i<inner.length;i++){
  const j=(i+1)%inner.length;
  shape([outer[i],outer[j],inner[j],inner[i]],[],-.006,curb);
 }
 // Modest markings distinguish the new street without crowding the estate.
 for(let z=road.northAt(x)+34;z<endZ-turnRadius;z+=36)
  panel([x,z],[x,z+17],-.099,.012,.09,gold);
 for(const side of [-1,1]){
  const sx=x+side*(r-1.1);
  panel([sx,road.northAt(sx)+8],[sx,endZ-turnRadius],-.099,.012,.08,paint);
 }
 // The street-name blade is attached to one post at Ventura. The same
 // name is printed on both faces, so both arriving and leaving players see it.
 const post=[x-r-3,road.northAt(x-r-3)+10],a=[post[0]-8,post[1]],b=[post[0]+8,post[1]];
 cylinder(post,1.85,.055,3.7,metal);
 panel(a,b,3.45,.55,.075,iron);
 sign([a[0],a[1]+.13],[b[0],b[1]+.13],3.45,.49,'HAYVENHURST AVE',7);
 sign([b[0],b[1]-.13],[a[0],a[1]-.13],3.45,.49,'HAYVENHURST AVE',7);
 // Three simple lamps use the scene's existing warm fixture material.
 for(const z of [624,1024,1244]){
  const p=[x+r+3,z],tip=[x+r-4,z];
  beam(p,0,p,5.35,.07,metal,true);beam(p,5.35,tip,5.66,.065,metal,true);
  box(tip,5.63,.46,.10,.70,iron);box(tip,5.565,.36,.025,.52,glow);
 }
}
