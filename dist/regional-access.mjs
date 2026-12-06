import {regionalAccessRoads,regionalRiverBridges,regionalAccessSolids} from './regional-access-plan.mjs';

// Low roads and true river spans share the collision plan. Everything joins
// the existing static scene batches, without lights, textures or animation.
export function buildRegionalAccess({shape,box,panel,beam,sign,asphalt,curb,buff,paint,gold,metal}){
 const M=.31;
 const circle=(p,r)=>Array.from({length:20},(_,i)=>[p[0]+Math.cos(i*Math.PI/10)*r,p[1]+Math.sin(i*Math.PI/10)*r]);
 for(const road of regionalAccessRoads){
  const half=road.halfWidth;
  for(let i=1;i<road.points.length;i++){
   const a=road.points[i-1],b=road.points[i],dx=b[0]-a[0],dz=b[1]-a[1],length=Math.hypot(dx,dz);
   const normal=[-dz/length,dx/length],p=(t,offset)=>[a[0]+dx*t+normal[0]*offset,a[1]+dz*t+normal[1]*offset];
   const strip=(width,y,mat)=>shape([p(0,-width),p(0,width),p(1,width),p(1,-width)],[],y,mat);
   strip(half+2,.004,buff);strip(half,.012,asphalt);
   for(let k=12;k<length-12;k+=30){
    const start=k/length,end=Math.min(length-12,k+12)/length;
    panel(p(start,0),p(end,0),.026,.012,.11,gold);
   }
   for(const side of [-1,1])panel(p(0,side*(half-1.4)),p(1,side*(half-1.4)),.024,.012,.085,paint);
  }
  // Small round junction pads keep the two bends and street connections smooth.
  for(const p of road.points){shape(circle(p,half+2),[],.004,buff);shape(circle(p,half),[],.012,asphalt)}
 }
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
