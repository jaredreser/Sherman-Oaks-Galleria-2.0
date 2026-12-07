// Static, plan-grid street geometry. Road unions are computed once while the
// scene is built; the walking/driving queries reuse cached boundaries.
const EPS=1e-7,SNAP=1e6;
const cross=(a,b)=>a[0]*b[1]-a[1]*b[0],sub=(a,b)=>[a[0]-b[0],a[1]-b[1]];
const mix=(a,b,t)=>[a[0]+(b[0]-a[0])*t,a[1]+(b[1]-a[1])*t];
const key=p=>Math.round(p[0]*SNAP)+','+Math.round(p[1]*SNAP);
const snapped=p=>p.map(v=>Math.round(v*SNAP)/SNAP);
export const streetRingArea=ring=>ring.reduce((sum,a,i)=>sum+cross(a,ring[(i+1)%ring.length]),0)/2;
export const streetBounds=ring=>ring.reduce((b,p)=>[Math.min(b[0],p[0]),Math.min(b[1],p[1]),Math.max(b[2],p[0]),Math.max(b[3],p[1])],[Infinity,Infinity,-Infinity,-Infinity]);
const inBounds=(x,z,b,m=0)=>x>=b[0]-m&&x<=b[2]+m&&z>=b[1]-m&&z<=b[3]+m;
export function streetSegmentDistance(x,z,a,b){
 const dx=b[0]-a[0],dz=b[1]-a[1],t=Math.max(0,Math.min(1,((x-a[0])*dx+(z-a[1])*dz)/(dx*dx+dz*dz||1)));
 return Math.hypot(x-a[0]-dx*t,z-a[1]-dz*t);
}
export function insideStreetRing(x,z,ring){
 let winding=0;
 for(let i=0;i<ring.length;i++){
  const a=ring[i],b=ring[(i+1)%ring.length],side=(b[0]-a[0])*(z-a[1])-(x-a[0])*(b[1]-a[1]);
  if(a[1]<=z&&b[1]>z&&side>0)winding++;
  else if(a[1]>z&&b[1]<=z&&side<0)winding--;
 }
 return winding;
}
export const insideStreetRegion=(x,z,rings)=>rings.reduce((n,r)=>n+insideStreetRing(x,z,r),0)!==0;
const positive=ring=>streetRingArea(ring)<0?ring.slice().reverse():ring;
function tidy(ring){
 const out=ring.filter((p,i)=>key(p)!==key(ring[(i+ring.length-1)%ring.length]));
 let changed=true;
 while(changed&&out.length>3){
  changed=false;
  for(let i=0;i<out.length;i++){
   const a=out[(i+out.length-1)%out.length],b=out[i],c=out[(i+1)%out.length];
   if(Math.abs(cross(sub(b,a),sub(c,b)))<EPS&&streetSegmentDistance(...b,a,c)<EPS){out.splice(i,1);changed=true;break}
  }
 }
 return out;
}

// A planar boundary arrangement dissolves overlaps before triangulation.
// This preserves real holes in road loops and never draws coplanar road pads.
export function combineStreetRegions(regions,exclude=[]){
 const prepare=group=>({rings:group,bounds:streetBounds(group.flat())});
 const include=regions.filter(r=>r.length).map(prepare),omit=exclude.filter(r=>r.length).map(prepare);
 const contains=(x,z,list)=>list.some(r=>inBounds(x,z,r.bounds)&&insideStreetRegion(x,z,r.rings));
 const filled=(x,z)=>contains(x,z,include)&&!contains(x,z,omit);
 const edges=[...include,...omit].flatMap(({rings})=>rings.flatMap(r=>r.map((a,i)=>{
  const b=r[(i+1)%r.length];return {a,b,v:sub(b,a),bounds:streetBounds([a,b]),cuts:[0,1]};
 }))).filter(e=>Math.hypot(...e.v)>EPS);
 const add=(edge,t)=>{if(t>-EPS&&t<1+EPS)edge.cuts.push(Math.max(0,Math.min(1,t)))};
 for(let i=0;i<edges.length;i++)for(let j=i+1;j<edges.length;j++){
  const a=edges[i],b=edges[j],A=a.bounds,B=b.bounds;
  if(A[2]<B[0]-EPS||A[0]>B[2]+EPS||A[3]<B[1]-EPS||A[1]>B[3]+EPS)continue;
  const delta=sub(b.a,a.a),den=cross(a.v,b.v);
  if(Math.abs(den)>EPS){
   const t=cross(delta,b.v)/den,u=cross(delta,a.v)/den;
   if(t>=-EPS&&t<=1+EPS&&u>=-EPS&&u<=1+EPS){add(a,t);add(b,u)}
  }else if(Math.abs(cross(delta,a.v))<EPS){
   const project=(p,e)=>((p[0]-e.a[0])*e.v[0]+(p[1]-e.a[1])*e.v[1])/(e.v[0]*e.v[0]+e.v[1]*e.v[1]);
   add(a,project(b.a,a));add(a,project(b.b,a));add(b,project(a.a,b));add(b,project(a.b,b));
  }
 }
 const pieces=new Map(),nodes=new Map();
 // Intersections computed from opposite edge directions can differ by a few
 // ulps. Weld those endpoints by distance, not just a rounding-bin boundary.
 const canonical=p=>{
  const cell=.0001,x=Math.floor(p[0]/cell),z=Math.floor(p[1]/cell);
  for(let i=x-1;i<=x+1;i++)for(let j=z-1;j<=z+1;j++)for(const q of nodes.get(i+','+j)||[])
   if(Math.hypot(p[0]-q[0],p[1]-q[1])<.00002)return q;
  const q=snapped(p),k=x+','+z;if(!nodes.has(k))nodes.set(k,[]);nodes.get(k).push(q);return q;
 };
 for(const edge of edges){
  const cuts=[...new Set(edge.cuts.map(t=>Math.round(t*1e10)/1e10))].sort((a,b)=>a-b);
  const length=Math.hypot(...edge.v),normal=[-edge.v[1]/length,edge.v[0]/length];
  for(let i=1;i<cuts.length;i++){
   if((cuts[i]-cuts[i-1])*length<1e-5)continue;
   const mid=mix(edge.a,edge.b,(cuts[i]+cuts[i-1])/2),epsilon=Math.min(.0001,(cuts[i]-cuts[i-1])*length*.01);
   const left=filled(mid[0]+normal[0]*epsilon,mid[1]+normal[1]*epsilon),right=filled(mid[0]-normal[0]*epsilon,mid[1]-normal[1]*epsilon);
   if(left===right)continue;
   const a=canonical(mix(edge.a,edge.b,left?cuts[i-1]:cuts[i])),b=canonical(mix(edge.a,edge.b,left?cuts[i]:cuts[i-1]));
   if(key(a)!==key(b))pieces.set(key(a)+'>'+key(b),{a,b,used:false});
  }
 }
 const starts=new Map();
 for(const e of pieces.values()){const k=key(e.a);if(!starts.has(k))starts.set(k,[]);starts.get(k).push(e)}
 const rings=[];
 for(const first of pieces.values()){
  if(first.used)continue;
  const ring=[],start=key(first.a);let edge=first;
  for(let guard=0;guard<=pieces.size;guard++){
   edge.used=true;ring.push(edge.a);
   if(key(edge.b)===start)break;
   const next=(starts.get(key(edge.b))||[]).filter(e=>!e.used);
   if(!next.length)throw new Error('Open street boundary at '+key(edge.b));
   const incoming=sub(edge.b,edge.a);
   next.sort((a,b)=>{
    const turn=e=>{const v=sub(e.b,e.a);return Math.atan2(cross(incoming,v),incoming[0]*v[0]+incoming[1]*v[1])};
    return turn(b)-turn(a);
   });
   edge=next[0];
   if(guard===pieces.size)throw new Error('Street boundary did not close');
  }
  const clean=tidy(ring);if(clean.length>=3&&Math.abs(streetRingArea(clean))>1e-5)rings.push(clean);
 }
 return rings;
}
export function streetShapes(rings){
 const shapes=rings.filter(r=>streetRingArea(r)>0).map(outline=>({outline,holes:[]}));
 for(const hole of rings.filter(r=>streetRingArea(r)<0)){
  const owner=shapes.filter(s=>insideStreetRing(...hole[0],s.outline)).sort((a,b)=>streetRingArea(a.outline)-streetRingArea(b.outline))[0];
  if(!owner)throw new Error('Street hole has no outer boundary');owner.holes.push(hole);
 }
 return shapes;
}

// Round the actual route, retaining its endpoints and elevations. Tight short
// jogs keep a bounded bevel instead of producing an inverted inner curve.
export function roundStreetPath(points,halfWidth){
 if(points.length<3)return points.map(p=>[...p]);
 const closed=key(points[0])===key(points.at(-1)),path=closed?points.slice(0,-1):points,result=closed?[]:[[...points[0]]];
 for(let i=closed?0:1;i<(closed?path.length:path.length-1);i++){
  const a=path[(i+path.length-1)%path.length],p=path[i],b=path[(i+1)%path.length],u=sub(p,a),v=sub(b,p),al=Math.hypot(...u),bl=Math.hypot(...v);
  u[0]/=al;u[1]/=al;v[0]/=bl;v[1]/=bl;
  const angle=Math.atan2(cross(u,v),u[0]*v[0]+u[1]*v[1]),tangent=Math.tan(Math.abs(angle)/2);
  if(Math.abs(angle)<.025||Math.abs(angle)>Math.PI-.1){result.push([...p]);continue}
  const radius=Math.min(halfWidth*1.65,al*.42/tangent,bl*.42/tangent);
  if(radius<halfWidth*1.12){result.push([...p]);continue}
  const cut=radius*tangent,sign=Math.sign(angle),start=[p[0]-u[0]*cut,p[1]-u[1]*cut],center=[start[0]-u[1]*radius*sign,start[1]+u[0]*radius*sign];
  const begin=Math.atan2(start[1]-center[1],start[0]-center[0]),count=Math.ceil(Math.abs(angle)/(Math.PI/30));
  for(let j=0;j<=count;j++){
   const theta=begin+angle*j/count,q=[center[0]+Math.cos(theta)*radius,center[1]+Math.sin(theta)*radius];
   if(p.length>2)q.push(p[2]);result.push(q);
  }
 }
 result.push([...(closed?result[0]:points.at(-1))]);return result;
}
export function streetStroke(points,halfWidth){
 const patches=[],segments=points.slice(1).map((b,i)=>{
  const a=points[i],v=sub(b,a),length=Math.hypot(...v),u=v.map(n=>n/length),normal=[-u[1],u[0]];
  const offset=(p,s)=>[p[0]+normal[0]*halfWidth*s,p[1]+normal[1]*halfWidth*s];
  patches.push(positive([offset(a,-1),offset(b,-1),offset(b,1),offset(a,1)]));
  return {a,b,u,normal};
 });
 const closed=key(points[0])===key(points.at(-1));
 for(let i=closed?0:1;i<segments.length;i++){
  const a=segments[(i+segments.length-1)%segments.length],b=segments[i],p=b.a,turn=cross(a.u,b.u);
  if(Math.abs(turn)<EPS)continue;
  const side=-Math.sign(turn),offset=n=>[p[0]+n[0]*halfWidth*side,p[1]+n[1]*halfWidth*side];
  const first=offset(a.normal),last=offset(b.normal),den=1+a.u[0]*b.u[0]+a.u[1]*b.u[1];
  const miter=[p[0]+(a.normal[0]+b.normal[0])*halfWidth*side/den,p[1]+(a.normal[1]+b.normal[1])*halfWidth*side/den];
  patches.push(positive(Math.hypot(miter[0]-p[0],miter[1]-p[1])<=halfWidth*2.5?[p.slice(0,2),first,miter,last]:[p.slice(0,2),first,last]));
 }
 return combineStreetRegions(patches.map(p=>[p]));
}
const surfaceCache=new WeakMap();
export function streetSurface(road){
 let surface=surfaceCache.get(road);
 if(!surface){const rings=streetStroke(road.points,road.halfWidth);surface={rings,bounds:streetBounds(rings.flat())};surfaceCache.set(road,surface)}
 return surface;
}
export function onStreetSurface(road,x,z,margin=0){
 const {rings,bounds}=streetSurface(road);if(!inBounds(x,z,bounds,Math.max(0,margin)))return false;
 const inside=insideStreetRegion(x,z,rings);
 if(!margin)return inside||rings.some(r=>r.some((a,i)=>streetSegmentDistance(x,z,a,r[(i+1)%r.length])<EPS));
 if(margin>0&&inside||margin<0&&!inside)return inside;
 let distance=Infinity;
 for(const ring of rings)for(let i=0;i<ring.length;i++)distance=Math.min(distance,streetSegmentDistance(x,z,ring[i],ring[(i+1)%ring.length]));
 return margin>0?distance<=margin:distance>=-margin;
}
export function offsetStreetPath(points,offset){
 return points.map((p,i)=>{
  const a=points[Math.max(0,i-1)],b=points[Math.min(points.length-1,i+1)];
  const before=sub(p,a),after=sub(b,p),al=Math.hypot(...before),bl=Math.hypot(...after);
  const u=al?before.map(v=>v/al):after.map(v=>v/bl),v=bl?after.map(v=>v/bl):u;
  const den=Math.max(.4,1+u[0]*v[0]+u[1]*v[1]);
  return [p[0]-(u[1]+v[1])*offset/den,p[1]+(u[0]+v[0])*offset/den];
 });
}
// Clip paint by exact junction boundaries, with a small curb/paint setback.
export function clipStreetLine(a,b,regions,{keepInside=false}={}){
 const v=sub(b,a),length=Math.hypot(...v),cuts=[0,1];if(length<EPS)return [];
 const bounds=streetBounds([a,b]),candidates=regions.filter(r=>{const q=streetBounds(r.flat());return bounds[2]>=q[0]&&bounds[0]<=q[2]&&bounds[3]>=q[1]&&bounds[1]<=q[3]});
 for(const rings of candidates)for(const ring of rings)for(let i=0;i<ring.length;i++){
  const c=ring[i],d=ring[(i+1)%ring.length],w=sub(d,c),den=cross(v,w);if(Math.abs(den)<EPS)continue;
  const delta=sub(c,a),t=cross(delta,w)/den,u=cross(delta,v)/den;
  if(t>0&&t<1&&u>=0&&u<=1)cuts.push(t);
 }
 cuts.sort((x,y)=>x-y);const runs=[];
 for(let i=1;i<cuts.length;i++){
  const from=cuts[i-1],to=cuts[i];if((to-from)*length<1e-5)continue;
  const mid=mix(a,b,(from+to)/2),inside=candidates.some(r=>insideStreetRegion(...mid,r));
  if(inside===keepInside)runs.push([mix(a,b,from),mix(a,b,to)]);
 }
 return runs;
}
export function streetDashes(points,{spacing=30,length=12,phase=12,endInset=10}={}){
 const segments=[];let total=0;
 for(let i=1;i<points.length;i++){const a=points[i-1],b=points[i],d=Math.hypot(b[0]-a[0],b[1]-a[1]);segments.push({a,b,from:total,to:total+d});total+=d}
 const out=[];
 for(let start=Math.max(phase,endInset);start<total-endInset;start+=spacing){
  const end=Math.min(start+length,total-endInset);
  for(const s of segments){const lo=Math.max(start,s.from),hi=Math.min(end,s.to);if(hi-lo>1e-5)out.push([mix(s.a,s.b,(lo-s.from)/(s.to-s.from)),mix(s.a,s.b,(hi-s.from)/(s.to-s.from))])}
 }
 return out;
}
