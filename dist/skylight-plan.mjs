// Original Galleria roof opening traced from Jared's supplied 1981 aerial
// (IMG_9796.jpeg, checked against IMG_9795.jpeg). North is decreasing z.
// The asymmetric plan has two eastward steps and a pointed southern end.
// Registration and roof pitch are estimates; existing floors stay in place.
// Every surface vertex is [grid x, grid z, height in metres]. No scene imports.
export const skylightNormalizedOutline=[
 [0,0],[.32,0],[.32,.18],[.65,.18],[.65,.40],
 [1,.40],[1,.85],[.66,1],[0,.64]
];
export const skylightBounds={west:100,north:102,width:106,length:184};
export const skylightLevels={main:15.47,eave:15.89,peak:17.69};
export const skylightOutline=skylightNormalizedOutline.map(([x,z])=>[
 skylightBounds.west+x*skylightBounds.width,
 skylightBounds.north+z*skylightBounds.length
]);

const EPS=1e-7,gridMetres=.31,roofPitch=.22,maxRise=1.8;
const round=n=>Math.round(n*1e8)/1e8;
const area=poly=>poly.reduce((sum,a,i)=>{
 const b=poly[(i+1)%poly.length];return sum+a[0]*b[1]-b[0]*a[1];
},0)/2;
const boundary=skylightOutline.map((a,i)=>[a,skylightOutline[(i+1)%skylightOutline.length]]);
function distanceToBoundary(x,z){
 let distance=Infinity;
 for(const [a,b] of boundary){
  const dx=b[0]-a[0],dz=b[1]-a[1],length2=dx*dx+dz*dz;
  const t=Math.max(0,Math.min(1,((x-a[0])*dx+(z-a[1])*dz)/length2));
  distance=Math.min(distance,Math.hypot(x-a[0]-dx*t,z-a[1]-dz*t));
 }
 return distance;
}
const vertices=new Map();
const pointKey=p=>round(p[0])+','+round(p[1]);
function vertex(p){
 const key=pointKey(p);
 if(!vertices.has(key)){
  const x=round(p[0]),z=round(p[1]),distance=distanceToBoundary(x,z);
  const rise=distance<EPS?0:Math.min(maxRise,distance*gridMetres*roofPitch);
  vertices.set(key,[x,z,skylightLevels.eave+rise]);
 }
 return vertices.get(key);
}
function unique(values){return [...new Set(values.map(round))].sort((a,b)=>a-b)}
function subdivide(values,maxSpan){
 const result=[values[0]];
 for(let i=1;i<values.length;i++){
  const a=values[i-1],b=values[i],count=Math.ceil((b-a)/maxSpan);
  for(let j=1;j<=count;j++)result.push(a+(b-a)*j/count);
 }
 return unique(result);
}
// Include the existing column rows. Infill rows are placed only in the gaps,
// so there are no almost coincident trusses beside those structural supports.
export const skylightRibStations=subdivide(unique([
 ...skylightOutline.map(p=>p[1]),152,185.60577136594006,193,213,243
]),15);
const rows=unique(skylightRibStations.flatMap((z,i)=>i?
 [(z+skylightRibStations[i-1])/2,z]:[z]));
const columns=subdivide(unique([100,133.92,168.9,206]),8.8);
const ribRows=new Set(skylightRibStations.map(round));

// Between every pair of corner rows this outline has a single interval in x.
// A band's trapezoid is convex, making its clipped panel cells unambiguous.
function section(z,toward){
 const probe=z+(toward-z)*1e-6,edges=boundary.filter(([a,b])=>
  probe>Math.min(a[1],b[1])&&probe<Math.max(a[1],b[1]));
 const xs=edges.map(([a,b])=>a[0]+(b[0]-a[0])*(z-a[1])/(b[1]-a[1]));
 return [Math.min(...xs),Math.max(...xs)];
}
function clipX(poly,x,keepEast){
 const out=[],inside=p=>keepEast?p[0]>=x-EPS:p[0]<=x+EPS;
 for(let i=0;i<poly.length;i++){
  const a=poly[(i+poly.length-1)%poly.length],b=poly[i],ai=inside(a),bi=inside(b);
  if(ai!==bi){
   const t=(x-a[0])/(b[0]-a[0]);out.push([x,a[1]+(b[1]-a[1])*t]);
  }
  if(bi)out.push(b);
 }
 return out.filter((p,i)=>pointKey(p)!==pointKey(out[(i+out.length-1)%out.length]));
}
const frameEdges=new Map();
export const skylightTriangles=[];
function frameEdge(a,b){
 if(Math.hypot(b[0]-a[0],b[1]-a[1])<EPS)return;
 const key=[pointKey(a),pointKey(b)].sort().join('|');
 const transverse=Math.abs(a[1]-b[1])<EPS&&ribRows.has(round(a[1]));
 const onBoundary=distanceToBoundary((a[0]+b[0])/2,(a[1]+b[1])/2)<EPS;
 const kind=transverse||onBoundary?'rib':'bar';
 if(!frameEdges.has(key)||kind==='rib')frameEdges.set(key,{a,b,kind});
}
for(let row=1;row<rows.length;row++){
 const north=rows[row-1],south=rows[row];
 const [nw,ne]=section(north,south),[sw,se]=section(south,north);
 const band=[[nw,north],[ne,north],[se,south],[sw,south]];
 for(let col=1;col<columns.length;col++){
  let panel=clipX(clipX(band,columns[col-1],true),columns[col],false);
  if(panel.length<3||Math.abs(area(panel))<EPS)continue;
  panel=panel.map(vertex);
  // Negative x/z winding gives upward normals after [x,z,h] -> [x,h,z].
  if(area(panel)>0)panel.reverse();
  for(let i=1;i<panel.length-1;i++){
   const face=[panel[0],panel[i],panel[i+1]];
   if(Math.abs(area(face))>EPS)skylightTriangles.push(face);
  }
  for(let i=0;i<panel.length;i++)frameEdge(panel[i],panel[(i+1)%panel.length]);
 }
}

export const skylightFraming=[...frameEdges.values()];
for(const z of skylightRibStations){
 const top=[...vertices.values()].filter(p=>Math.abs(p[1]-z)<EPS).sort((a,b)=>a[0]-b[0]);
 for(let i=1;i<top.length;i++){
  const a=top[i-1],b=top[i],lowA=[a[0],a[1],skylightLevels.eave],lowB=[b[0],b[1],skylightLevels.eave];
  if(Math.max(a[2],b[2])-skylightLevels.eave<.025)continue;
  skylightFraming.push({a:lowA,b:lowB,kind:'tie'});
  skylightFraming.push(i%2?{a:lowA,b,kind:'web'}:{a,b:lowB,kind:'web'});
  if(i%2===0&&a[2]-skylightLevels.eave>.15)skylightFraming.push({a:lowA,b:a,kind:'web'});
 }
}

// A shallow, walkable mitered sill joins every edge to the existing flat roof.
// Offset the polygon itself, including both concave stepped corners.
const outward=boundary.map(([a,b])=>{
 const dx=b[0]-a[0],dz=b[1]-a[1],length=Math.hypot(dx,dz);
 return [dz/length,-dx/length];
});
export const skylightSillOutline=skylightOutline.map(([x,z],i)=>{
 const a=outward[(i+outward.length-1)%outward.length],b=outward[i];
 const mx=a[0]+b[0],mz=a[1]+b[1],denominator=mx*b[0]+mz*b[1];
 if(Math.abs(denominator)<EPS)throw new Error('Invalid skylight sill corner');
 const scale=2.8/denominator;return [x+mx*scale,z+mz*scale];
});
export const skylightSillPanels=skylightOutline.map((a,i)=>{
 const next=(i+1)%skylightOutline.length;
 const panel=[
  [...a,skylightLevels.eave],[...skylightOutline[next],skylightLevels.eave],
  [...skylightSillOutline[next],skylightLevels.main],[...skylightSillOutline[i],skylightLevels.main]
 ];
 return area(panel)>0?panel.reverse():panel;
});
