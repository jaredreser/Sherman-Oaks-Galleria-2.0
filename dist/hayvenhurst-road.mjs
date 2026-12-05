import {hayvenhurstRoad as road,hayvenhurstAsphalt as inner,hayvenhurstSidewalk as outer,hayvenhurstNorthAsphalt,hayvenhurstNorthSidewalk,venturaCenterZ} from './road-grid.mjs';

// A short, shared residential street. It uses the existing street materials
// and adds neither traffic simulation nor runtime geometry updates.
export function buildHayvenhurstRoad({shape,panel,box,beam,asphalt,curb,paint,gold,metal,iron,glow}){
 const {centerX:x,halfWidth:r,endZ,northEndZ,turnRadius}=road;
 // A continuous road outline avoids overlapping asphalt at the turning bulb.
 // Sidewalk strips surround it, with the Ventura mouth left completely open.
 for(const [paving,sidewalk] of [[inner,outer],[hayvenhurstNorthAsphalt,hayvenhurstNorthSidewalk]]){
  shape(paving,[],-.111,asphalt);
  for(let i=1;i<paving.length;i++){
   const j=(i+1)%paving.length;
   shape([sidewalk[i],sidewalk[j],paving[j],paving[i]],[],-.006,curb);
  }
 }
 const junction=venturaCenterZ(x);
 for(const [start,end] of [[northEndZ+turnRadius,junction-64],[junction+74,endZ-turnRadius]]){
  for(let z=start;z+17<=end;z+=36)panel([x,z],[x,z+17],-.099,.012,.09,gold);
 }
 for(const side of [-1,1]){
  const sx=x+side*(r-1.1),middle=venturaCenterZ(sx);
  panel([sx,northEndZ+turnRadius],[sx,middle-55],-.099,.012,.08,paint);
  panel([sx,middle+55],[sx,endZ-turnRadius],-.099,.012,.08,paint);
 }
 // Each crossing follows its own curb. Leave the center open to turning cars.
 const stripe=(a,b,w)=>panel(a,b,-.096,.011,w,paint);
 for(const side of [-1,1]){
  const cx=x+side*(r+8),z=venturaCenterZ(cx),offset=side*49;
  for(let k=-35;k<=35;k+=7)stripe([cx-3.5,z+k],[cx+3.5,z+k+.42],.64);
  for(let k=-18;k<=18;k+=6)stripe([x+k,venturaCenterZ(x+k)+offset-3.5],[x+k,venturaCenterZ(x+k)+offset+3.5],.62);
  const sx=cx+side*8,sz=venturaCenterZ(sx);
  stripe([sx,sz],[sx,sz-side*38],.34);
  stripe([x,junction+side*57],[x+side*(r-1),venturaCenterZ(x+side*(r-1))+side*57],.34);
 }
 // Three simple lamps use the scene's existing warm fixture material.
 for(const z of [624,1024,1244]){
  const p=[x+r+3,z],tip=[x+r-4,z];
  beam(p,0,p,5.35,.07,metal,true);beam(p,5.35,tip,5.66,.065,metal,true);
  box(tip,5.63,.46,.10,.70,iron);box(tip,5.565,.36,.025,.52,glow);
 }
}
