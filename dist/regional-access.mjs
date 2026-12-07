import {regionalRiverBridges,regionalAccessSolids} from './regional-access-plan.mjs';

// Low roads and true river spans share the collision plan. Everything joins
// the existing static scene batches, without lights, textures or animation.
export function buildRegionalAccess({shape,box,panel,beam,sign,asphalt,curb,buff,paint,gold,metal}){
 const M=.31;
 // The shared surface-streets builder owns pavement, shoulders and paint.
 // Only the retained bridge structures and exact railing solids live here.
 for(const bridge of regionalRiverBridges){
  const [w,n,e,s]=bridge.bounds,p=[(w+e)/2,(n+s)/2];
  // The continuous asphalt is above a visible concrete span. Its soffit and
  // short riverbank abutments never occupy the roadway or close the channel.
  box(p,-.23,(e-w)*M,.46,(s-n)*M,curb);
  for(const side of [-1,1]){
   if(bridge.axis==='x'){
    const x=side<0?w+5:e-5;
    box([x,p[1]],-.94,1.28,1.42,(s-n-2)*M,buff);
   }else{
    const z=side<0?n+5:s-5;
    box([p[0],z],-.94,(e-w-2)*M,1.42,1.28,buff);
   }
  }
  for(const rail of regionalAccessSolids.filter(r=>r.id.startsWith(bridge.id+'-rail-'))){
   const [rw,rn,re,rs]=rail.bounds,center=[(rw+re)/2,(rn+rs)/2];
   box(center,.20,(re-rw)*M,.40,(rs-rn)*M,curb);
   const a=bridge.axis==='x'?[rw,center[1]]:[center[0],rn],b=bridge.axis==='x'?[re,center[1]]:[center[0],rs];
   beam(a,.70,b,.70,.055,metal,true);beam(a,1.06,b,1.06,.08,metal,true);
   const length=Math.hypot(b[0]-a[0],b[1]-a[1]),count=Math.ceil(length*M/2.5);
   for(let i=0;i<=count;i++){
    const q=a.map((v,k)=>v+(b[k]-v)*i/count);beam(q,.40,q,1.06,.048,metal,true);
   }
  }
  // Side-rail plaques identify each crossing without adding roadside posts.
  if(bridge.axis==='x'){
   sign([p[0]-18,s+.8],[p[0]+18,s+.8],.69,.42,bridge.name.toUpperCase(),7);
   sign([p[0]+18,n-.8],[p[0]-18,n-.8],.69,.42,bridge.name.toUpperCase(),7);
  }else{
   sign([e+.8,p[1]+18],[e+.8,p[1]-18],.69,.42,bridge.name.toUpperCase(),7);
   sign([w-.8,p[1]-18],[w-.8,p[1]+18],.69,.42,bridge.name.toUpperCase(),7);
  }
 }
}
