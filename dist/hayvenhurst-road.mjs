import {hayvenhurstRoad as road,hayvenhurstAsphalt as inner,hayvenhurstSidewalk as outer,hayvenhurstNorthAsphalt,hayvenhurstNorthSidewalk,venturaCenterZ} from './road-grid.mjs';
import {hayvenhurstHouse} from './hayvenhurst-house-plan.mjs';
import {hayvenhurstRanch} from './hayvenhurst-ranch-plan.mjs';
import {hayvenhurstEndHouse} from './hayvenhurst-end-house-plan.mjs';
import {combineStreetRegions,streetShapes} from './street-geometry.mjs';
import {clipPrincipalStreetPaint} from './surface-streets-plan.mjs';

// A short, shared residential street. It uses the existing street materials
// and adds neither traffic simulation nor runtime geometry updates.
export function buildHayvenhurstRoad({shape,panel,box,beam,asphalt,curb,paint,gold,metal,iron,glow}){
 const {centerX:x,halfWidth:r,northEndZ}=road;
 const openings=[
  ...[hayvenhurstHouse.driveway.bounds,hayvenhurstHouse.approach.bounds].map(([w,n,e,s])=>[[[w-1,n],[e,n],[e,s],[w-1,s]]]),
  ...[hayvenhurstRanch.driveway.bounds,hayvenhurstRanch.approach.bounds].map(([w,n,e,s])=>[[[w,n],[e+1,n],[e+1,s],[w,s]]]),
  ...hayvenhurstEndHouse.curbOpenings.map(outline=>[outline])
 ];
 // The common street builder draws pavement. Sidewalks leave Ventura, the
 // north continuation and all three house arrivals genuinely open.
 for(const [paving,sidewalk,north] of [[inner,outer,false],[hayvenhurstNorthAsphalt,hayvenhurstNorthSidewalk,true]]){
  for(let i=1;i<paving.length;i++){
   if(north&&i===2)continue;
   const j=(i+1)%paving.length;
   for(const {outline,holes} of streetShapes(combineStreetRegions([[[sidewalk[i],sidewalk[j],paving[j],paving[i]]]],openings)))shape(outline,holes,-.006,curb);
  }
 }
 const junction=venturaCenterZ(x);
 const roadPaint=(a,b,width,mat)=>{for(const [p,q] of clipPrincipalStreetPaint(a,b))panel(p,q,-.099,.012,width,mat)};
 for(const [start,end] of [[northEndZ,junction-64],[junction+74,1288]]){
  for(let z=start;z+17<=end;z+=36)roadPaint([x,z],[x,z+17],.09,gold);
 }
 for(const side of [-1,1]){
  const sx=x+side*(r-1.1),middle=venturaCenterZ(sx);
  roadPaint([sx,northEndZ],[sx,middle-55],.08,paint);
  roadPaint([sx,middle+55],[sx,1288],.08,paint);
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
