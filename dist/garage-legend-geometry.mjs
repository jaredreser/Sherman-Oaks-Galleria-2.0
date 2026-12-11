import {metalwork} from './movie-vehicles.mjs';

// Static geometry helpers for the garage visitors. All primitives join the
// caller's one vertex-colour body and use its existing shared fleet material.
export function garageLegendGeometry(material){
 const b=metalwork(material);
 function hull(rows,ink,{bottom=ink,bevel=.08,opening=null}={}){
  const rings=rows.map(([z,lo,hi,w])=>{
   const cut=Math.min(bevel,w*.3,(hi-lo)*.3);
   return [[-w+cut,lo,z],[w-cut,lo,z],[w,lo+cut,z],[w,hi-cut,z],
    [w-cut,hi,z],[-w+cut,hi,z],[-w,hi-cut,z],[-w,lo+cut,z]];
  });
  for(let k=1;k<rings.length;k++)for(let i=0;i<8;i++){
   const j=(i+1)%8,middle=(rows[k-1][0]+rows[k][0])/2;
   if(i===4&&opening&&middle>opening.near&&middle<opening.far){
    for(const side of [-1,1]){
     const a=rings[k-1][side===1?4:5],d=rings[k][side===1?4:5];
     b.polygon([a,[side*opening.halfWidth,a[1],a[2]],[side*opening.halfWidth,d[1],d[2]],d],ink,[0,1,0]);
    }
   }else b.quad(rings[k-1][i],rings[k-1][j],rings[k][j],rings[k][i],i===0?bottom:ink);
  }
  b.polygon(rings[0],ink,[0,0,-1]);b.polygon(rings.at(-1),ink,[0,0,1]);
 }
 function bevelBox(x,y,z,w,h,l,bevel,ink){
  const cut=Math.min(bevel,w*.25,h*.25,l*.25),lo=y-h/2,hi=y+h/2;
  const rows=[[z-l/2,lo+cut,hi-cut,w/2-cut],[z-l/2+cut,lo,hi,w/2],
   [z+l/2-cut,lo,hi,w/2],[z+l/2,lo+cut,hi-cut,w/2-cut]];
  if(x===0){hull(rows,ink,{bevel:cut});return}
  const rings=rows.map(([zz,low,high,half])=>{
   const c=Math.min(cut,half*.3,(high-low)*.3);
   return [[x-half+c,low,zz],[x+half-c,low,zz],[x+half,low+c,zz],[x+half,high-c,zz],
    [x+half-c,high,zz],[x-half+c,high,zz],[x-half,high-c,zz],[x-half,low+c,zz]];
  });
  for(let k=1;k<rings.length;k++)for(let i=0;i<8;i++){const j=(i+1)%8;b.quad(rings[k-1][i],rings[k-1][j],rings[k][j],rings[k][i],ink)}
  b.polygon(rings[0],ink,[0,0,-1]);b.polygon(rings.at(-1),ink,[0,0,1]);
 }
 function ellipsoid(x,y,z,rx,ry,rz,ink,segments=16,rings=8){
  const point=(i,j)=>{const a=i*Math.PI*2/segments,v=-Math.PI/2+j*Math.PI/rings,c=Math.cos(v);return [x+rx*Math.cos(a)*c,y+ry*Math.sin(v),z+rz*Math.sin(a)*c]};
  for(let j=0;j<rings;j++)for(let i=0;i<segments;i++){
   if(j===0)b.tri([x,y-ry,z],point(i,1),point(i+1,1),ink);
   else if(j===rings-1)b.tri(point(i,j),[x,y+ry,z],point(i+1,j),ink);
   else b.quad(point(i,j),point(i,j+1),point(i+1,j+1),point(i+1,j),ink);
  }
 }
 function latheX(x,y,z,profile,ink,segments=20){
  const point=(ring,i)=>[x+ring[0],y+Math.cos(i*Math.PI*2/segments)*ring[1],z+Math.sin(i*Math.PI*2/segments)*ring[1]];
  for(let j=1;j<profile.length;j++)for(let i=0;i<segments;i++)b.quad(point(profile[j-1],i),point(profile[j-1],i+1),point(profile[j],i+1),point(profile[j],i),ink);
  b.polygon(Array.from({length:segments},(_,i)=>point(profile[0],i)),ink,[-1,0,0]);
  b.polygon(Array.from({length:segments},(_,i)=>point(profile.at(-1),i)),ink,[1,0,0]);
 }
 function extrudeX(x,width,points,ink){
  const left=points.map(([z,y])=>[x-width/2,y,z]),right=points.map(([z,y])=>[x+width/2,y,z]);
  b.polygon(left,ink,[-1,0,0]);b.polygon(right,ink,[1,0,0]);
  const area=points.reduce((sum,p,i)=>{const q=points[(i+1)%points.length];return sum+p[0]*q[1]-q[0]*p[1]},0);
  for(let i=0;i<points.length;i++){
   const j=(i+1)%points.length;
   if(area<0)b.quad(left[i],left[j],right[j],right[i],ink);else b.quad(right[i],right[j],left[j],left[i],ink);
  }
 }
 return {...b,hull,bevelBox,ellipsoid,latheX,extrudeX};
}
