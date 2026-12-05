// The N5 stair ends at the roof. Beyond it, the real slabs and glazing are
// walkable surfaces, with no elevated catwalk over the atrium.
import {garageDeckRise,mallFloorRise,northStair} from './north-garage-stairs.mjs';
import {mayBounds} from './north-parking.mjs';
import {buildRoofKeepsake} from './roof-keepsake.mjs';
import {skylightOutline,skylightTriangles,skylightSillPanels} from './skylight-plan.mjs';

const garageRoof=4*garageDeckRise,roofBase=3*mallFloorRise+.10;
const levels={main:roofBase-.08,may:3*mallFloorRise,robinsons:3*mallFloorRise+.95,eave:roofBase+.34};
const mainOutline=[[0,57],[214,57],[239,82],[239,148],[282,192],[282,427],[109,427],[109,399],[98,399]];
const rectangle=([w,n,e,s])=>[[w,n],[e,n],[e,s],[w,s]];
const mayOutline=rectangle(mayBounds),robinsonsOutline=rectangle([55,425,301,501]);
const outlines=[mayOutline,mainOutline,robinsonsOutline];
const ridgeStart=[109,128],ridgeVector=[74,129],ridgeLength=Math.hypot(...ridgeVector);
const tangent=ridgeVector.map(d=>d/ridgeLength),normal=[tangent[1],-tangent[0]];
// Retain the original local coordinate helper for existing view bookmarks.
// The skylight itself follows the north-up aerial outline, not this axis.
export function roofAt(t,w){return ridgeStart.map((value,i)=>value+ridgeVector[i]*t+normal[i]*w)}
const glassOutline=skylightOutline;
const entryX=(northStair.center+northStair.east)/2;
const centerline=[[entryX,-78.8],[entryX,northStair.first],[entryX,-50],[entryX,-42]];
const heights=[garageRoof,garageRoof,levels.may,levels.may],stairHalfWidth=4.35;
const robinsonsSteps={west:109,east:282,north:414,south:425,count:6};
export const roofPlan={centerline,glassOutline,mainOutline,outlines,levels,robinsonsSteps};

function triangle(a,b,c){
 const denominator=(b[1]-c[1])*(a[0]-c[0])+(c[0]-b[0])*(a[1]-c[1]);
 return {a,b,c,denominator,west:Math.min(a[0],b[0],c[0]),east:Math.max(a[0],b[0],c[0]),north:Math.min(a[1],b[1],c[1]),south:Math.max(a[1],b[1],c[1])};
}
const triangulate=quad=>[triangle(quad[0],quad[1],quad[2]),triangle(quad[0],quad[2],quad[3])];
function triangleHeight(face,x,z){
 const {a,b,c,denominator,west,east,north,south}=face;
 if(Math.abs(denominator)<1e-9||x<west-1e-7||x>east+1e-7||z<north-1e-7||z>south+1e-7)return undefined;
 const u=((b[1]-c[1])*(x-c[0])+(c[0]-b[0])*(z-c[1]))/denominator;
 const v=((c[1]-a[1])*(x-c[0])+(a[0]-c[0])*(z-c[1]))/denominator;
 if(u< -1e-7||v< -1e-7||u+v>1+1e-7)return undefined;
 return u*a[2]+v*b[2]+(1-u-v)*c[2];
}
// Rendered panes and pedestrian support share these exact triangles, including
// the two stepped shoulders and the pointed southern end.
const glazingFaces=skylightTriangles.map(vertices=>triangle(...vertices));
const area=poly=>poly.reduce((sum,a,i)=>{const b=poly[(i+1)%poly.length];return sum+a[0]*b[1]-b[0]*a[1]},0);
const sillPanels=skylightSillPanels;
const sillFaces=sillPanels.flatMap(triangulate);
function inside(poly,x,z){
 let odd=false;
 for(let i=0,j=poly.length-1;i<poly.length;j=i++){
  const a=poly[i],b=poly[j],dx=b[0]-a[0],dz=b[1]-a[1],length2=dx*dx+dz*dz;
  const t=length2?Math.max(0,Math.min(1,((x-a[0])*dx+(z-a[1])*dz)/length2)):0;
  if((x-a[0]-dx*t)**2+(z-a[1]-dz*t)**2<1e-12)return true;
  if((a[1]>z)!==(b[1]>z)&&x<(b[0]-a[0])*(z-a[1])/(b[1]-a[1])+a[0])odd=!odd;
 }
 return odd;
}
const onFootprint=(x,z)=>outlines.some(poly=>inside(poly,x,z));
const edgeOffsets=[[.65,0],[-.65,0],[0,.65],[0,-.65],[.46,.46],[.46,-.46],[-.46,.46],[-.46,-.46]];
function safeRoofEdge(x,z){return edgeOffsets.every(([dx,dz])=>onFootprint(x+dx,z+dz))}
export function roofSurfaceHeight(x,z){
 if(!onFootprint(x,z))return undefined;
 for(const face of glazingFaces){const h=triangleHeight(face,x,z);if(h!==undefined)return h}
 for(const face of sillFaces){const h=triangleHeight(face,x,z);if(h!==undefined)return h}
 const steps=robinsonsSteps;
 if(x>=steps.west&&x<=steps.east&&z>=steps.north&&z<steps.south){
  const count=Math.max(1,Math.min(steps.count,Math.ceil((z-steps.north)/(steps.south-steps.north)*steps.count)));
  return levels.main+(levels.robinsons-levels.main)*count/steps.count;
 }
 if(inside(robinsonsOutline,x,z))return levels.robinsons;
 if(inside(mainOutline,x,z))return levels.main;
 return levels.may;
}

const keepPoint=[92,239],keepYaw=0;
export const roofAccess={id:'mall-roof-access',name:'Mall roof access · North garage N5',p:[entryX,-78.6],target:[entryX,-49],pitch:.24,fov:70,height:garageRoof,level:2,outdoor:true};
const overlookPoint=roofAt(.812,0);
export const roofSkylight={id:'roof-skylight',name:'Mall roof · Walk on the skylight',p:overlookPoint,target:roofAt(.69,0),pitch:-1.18,fov:70,height:roofSurfaceHeight(...overlookPoint),level:2,outdoor:true};
export const roofServiceLanding={id:'roof-service-landing',name:'Roof service cabinet',p:[92,244],target:keepPoint,pitch:-.47,fov:65,height:levels.main,level:2,outdoor:true};
export function atRoofKeepsake(x,z,height){return Math.abs(height-levels.main)<.3&&Math.hypot(x-keepPoint[0],z-keepPoint[1])<5.8}
function behindKeepsake(x,z){
 const dx=x-keepPoint[0],dz=z-keepPoint[1];
 return Math.abs(dx)<1.55&&Math.abs(dz)<1.03;
}
const runs=centerline.slice(1).map((b,i)=>{
 const a=centerline[i],low=heights[i],high=heights[i+1];
 return {a,b,low,high,steps:Math.round((high-low)/.166),left:[[a[0]-stairHalfWidth,a[1]],[b[0]-stairHalfWidth,b[1]]],right:[[a[0]+stairHalfWidth,a[1]],[b[0]+stairHalfWidth,b[1]]]};
});
function atRun(run,t){return run.steps?run.low+Math.min(run.steps,Math.max(1,Math.ceil(t*run.steps)))*(run.high-run.low)/run.steps:run.low}
export function roofWalkHeight(x,z,previous){
 if(previous<garageRoof-.21||x< -18||x>302||z< -80||z>502)return undefined;
 for(const run of runs){
  if(Math.abs(x-entryX)>stairHalfWidth-.62||z<run.a[1]||z>run.b[1])continue;
  const h=atRun(run,(z-run.a[1])/(run.b[1]-run.a[1]));
  if(Math.abs(h-previous)<.245)return h;
 }
 const h=roofSurfaceHeight(x,z);
 if(h===undefined||Math.abs(h-previous)>=.245)return undefined;
 if(!safeRoofEdge(x,z))return null;
 if(Math.abs(h-levels.main)<.02&&behindKeepsake(x,z))return null;
 return h;
}
export function isOnMallRoof(x,z,h){const y=roofWalkHeight(x,z,h);return typeof y==='number'&&Math.abs(h-y)<.245}

export function buildRoofWalk({add,at,material,box,panel,beam,quad,sign,trim,roofMaterial}){
 const steel=material('Roof stair galvanized steel',0x667879,{roughness:.59,metalness:.35});
 const deck=material('Roof stair tread plates',0x9ba6a3,{roughness:.85});
 const edge=material('Roof stair nosing',0xcca65b,{roughness:.88});
 const rail=material('Roof stair handrails',0x456259,{roughness:.59,metalness:.26});
 const mix=(a,b,t)=>[a[0]+t*(b[0]-a[0]),a[1]+t*(b[1]-a[1])];
 const roofDeck=(left,right,h,mat)=>quad([at(left[0],h),at(left[1],h),at(right[1],h),at(right[0],h)],mat);
 for(const [j,run] of runs.entries()){
  // N5 already provides the lower landing and its slab.
  if(j===0)continue;
  const {left,right,low,high,steps}=run,n=steps||1;
  for(let i=0;i<n;i++){
   const t=i/n,u=(i+1)/n,top=low+(high-low)*u;
   const l0=mix(...left,t),l1=mix(...left,u),r0=mix(...right,t),r1=mix(...right,u);
   roofDeck([l0,l1],[r0,r1],top,deck);
   if(steps){const rise=(high-low)/n;panel(l0,r0,top-rise/2,rise,.035,steel);panel(l0,r0,top+.008,.016,.055,i===0||i===n-1?edge:trim)}
  }
  for(const [a,b] of [left,right]){
   const posts=Math.ceil(Math.hypot(b[0]-a[0],b[1]-a[1])/6.8);
   beam(a,low-.09,b,high-.09,.18,steel,true);
   for(const [h,size] of [[1.01,.044],[.49,.027]])beam(a,low+h,b,high+h,size,rail);
   for(let k=0;k<=posts;k++){
    if(j>1&&k===0)continue;
    const t=k/posts;box(mix(a,b,t),low+(high-low)*t+.50,.046,1.01,.046,rail);
   }
  }
 }
 // Six broad, low treads join the slightly taller Robinson's roof.
 const steps=robinsonsSteps,rise=(levels.robinsons-levels.main)/steps.count;
 for(let i=0;i<steps.count;i++){
  const z=steps.north+(steps.south-steps.north)*i/steps.count,next=steps.north+(steps.south-steps.north)*(i+1)/steps.count,h=levels.main+(i+1)*rise;
  roofDeck([[steps.west,z],[steps.west,next]],[[steps.east,z],[steps.east,next]],h,roofMaterial);
  panel([steps.west,z],[steps.east,z],h-rise/2,rise,.035,roofMaterial);
 }
 for(const vertices of sillPanels){
  const face=area(vertices)>0?vertices.slice().reverse():vertices;
  quad(face.map(([x,z,h])=>at([x,z],h)),roofMaterial);
 }
 const signZ=-65.9,flight=runs[1],surface=atRun(flight,(signZ-flight.a[1])/(flight.b[1]-flight.a[1])),py=surface+2.67;
 for(const x of [northStair.center+.4,northStair.east-.4])box([x,signZ],surface+1.30,.067,2.66,.067,steel);
 const signW=northStair.center+.30,signE=northStair.east-.3;
 panel([signW,signZ],[signE,signZ],py,.49,.08,rail);
 sign([signE,signZ-.18],[signW,signZ-.18],py,.38,'ROOF  •  SKYLIGHT',7);
 sign([signW,signZ+.18],[signE,signZ+.18],py,.38,'NORTH GARAGE  •  N5',7);
 buildRoofKeepsake({add,at,material},keepPoint,keepYaw,levels.main);
}
