// Measure existing merchandise without changing its shelf dimensions or model.
// Window presentations fit inside the same glass, fascia and door openings.
const measured=new WeakMap();
export function windowItemBounds(item){
 if(measured.has(item))return measured.get(item);
 const min=[Infinity,Infinity,Infinity],max=[-Infinity,-Infinity,-Infinity];
 const point=(x,y,z)=>{for(const [i,value] of [x,y,z].entries()){min[i]=Math.min(min[i],value);max[i]=Math.max(max[i],value)}};
 function block(x,y,z,w,h,d,angle=0){
  const c=Math.abs(Math.cos(angle)),s=Math.abs(Math.sin(angle));
  const hx=(w*c+d*s)/2,hz=(w*s+d*c)/2;
  point(x-hx,y-h/2,z-hz);point(x+hx,y+h/2,z+hz);
 }
 if(item.model)item.model({
  box:(x,y,z,w,h,d,_color,angle=0)=>block(x,y,z,w,h,d,angle),
  cylinder:(x,y,z,r,h)=>block(x,y,z,r*2,h,r*2),
  oval:(x,y,z,rx,ry,rz)=>block(x,y,z,rx*2,ry*2,rz*2),
  mesh:(geometry,x,y,z,_color,angle=0)=>{
   geometry.computeBoundingBox();const b=geometry.boundingBox,c=Math.cos(angle),s=Math.sin(angle);
   for(const xx of [b.min.x,b.max.x])for(const yy of [b.min.y,b.max.y])for(const zz of [b.min.z,b.max.z])
    point(x+xx*c+zz*s,y+yy,z-xx*s+zz*c);
  }
 });
 else{
  const [w,h,d]=item.size;point(-w/2,0,-d/2);point(w/2,h,d/2+.002);
 }
 const result={min,max,size:max.map((n,i)=>n-min[i]),center:max.map((n,i)=>(n+min[i])/2)};
 if(result.size.some(n=>!Number.isFinite(n)||n<=0))throw new Error('Invalid window merchandise bounds: '+item.name);
 measured.set(item,result);return result;
}

export function fitWindowBounds(bounds,paneWidth,maxScale=Infinity){
 const [width,height,depth]=bounds.size;
 const scale=Math.min(maxScale,paneWidth*.82/width,2.16/height,.56/depth);
 return {bounds,scale,xOffset:-bounds.center[0]*scale,depth:-.45-bounds.center[2]*scale,
  lift:.822-bounds.min[1]*scale};
}
export const fitWindowItem=(item,paneWidth,maxScale)=>fitWindowBounds(windowItemBounds(item),paneWidth,maxScale);
