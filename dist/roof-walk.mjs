// A reversible service walk from N5 to the ridge of the real glazed atrium.
// Horizontal dimensions are in directory grid units and heights are metres.
import {garageDeckRise,mallFloorRise,northStair} from './north-garage-stairs.mjs';
import {buildRoofKeepsake} from './roof-keepsake.mjs';

const garageRoof=4*garageDeckRise,mallRoof=3*mallFloorRise+.10;
const walkLevel=mallRoof+.09,ridgeLevel=mallRoof+5.48;
const ridgeStart=[109,128],ridgeVector=[74,129],ridgeLength=Math.hypot(...ridgeVector);
const tangent=ridgeVector.map(d=>d/ridgeLength),normal=[tangent[1],-tangent[0]];
export const ribStations=[[-.10,12],[0,21],[.12,24],[.24,26],[.36,26],[.48,26],[.60,26],[.72,26],[.84,25],[.95,22],[1.06,13]];
export function roofAt(t,w){
 return ridgeStart.map((value,i)=>value+ridgeVector[i]*t+normal[i]*w);
}
const glassOutline=[...ribStations.map(([t,w])=>roofAt(t,-w)),...ribStations.slice().reverse().map(([t,w])=>roofAt(t,w))];
const entryX=(northStair.center+northStair.east)/2;
const centerline=[[entryX,-78.8],[entryX,northStair.first],[entryX,-50],[entryX,-42],
 roofAt(-.47,0),roofAt(-.37,0),roofAt(-.09,0),roofAt(.60,0),roofAt(.66,0),roofAt(.91,0)];
const heights=[garageRoof,garageRoof,walkLevel,walkLevel,walkLevel,walkLevel,ridgeLevel,ridgeLevel,ridgeLevel,ridgeLevel];
const widths=[4.35,4.35,4.35,4.35,3.65,3.65,3.65,3.65,6.75,6.75];
export const roofPlan={centerline,glassOutline};
const keepPoint=roofAt(.862,-3.65),keepYaw=Math.atan2(-ridgeVector[0],-ridgeVector[1]);
export const roofAccess={id:'mall-roof-access',name:'Mall roof access · North garage N5',p:[entryX,-78.6],target:[entryX,-49],pitch:.24,fov:70,height:garageRoof,level:2,outdoor:true};
export const roofSkylight={id:'roof-skylight',name:'Mall roof · Skylight overlook',p:roofAt(.812,0),target:roofAt(.69,0),pitch:-1.18,fov:70,height:ridgeLevel,level:2,outdoor:true};
export const roofServiceLanding={id:'roof-service-landing',name:'Roof service landing',p:roofAt(.839,-1.2),target:keepPoint,pitch:-.81,fov:65,height:ridgeLevel,level:2,outdoor:true};
export function atRoofKeepsake(x,z,height){
 return Math.abs(height-ridgeLevel)<.3&&Math.hypot(x-keepPoint[0],z-keepPoint[1])<5.8;
}
const normalOf=([x,z],[u,v])=>{const length=Math.hypot(u-x,v-z);return [(v-z)/length,(x-u)/length]};
const axes=centerline.slice(1).map((p,i)=>normalOf(centerline[i],p));
const sections=centerline.map(([x,z],i)=>{
 const a=axes[Math.max(0,i-1)],b=axes[Math.min(i,axes.length-1)],m=[a[0]+b[0],a[1]+b[1]],d=m[0]*b[0]+m[1]*b[1];
 return {x,z,nx:m[0]/d,nz:m[1]/d,width:widths[i]};
});
function crossSection(s,side,inset=0){
 const w=(s.width-inset)*side;return [s.x+s.nx*w,s.z+s.nz*w];
}
const mix=(a,b,t)=>[a[0]+t*(b[0]-a[0]),a[1]+t*(b[1]-a[1])];
const runs=sections.slice(1).map((b,i)=>{
 const a=sections[i],dx=b.x-a.x,dz=b.z-a.z,len2=dx*dx+dz*dz;
 const low=heights[i],high=heights[i+1];
 const steps=Math.round((high-low)/.166);
 const edge=side=>[crossSection(a,side),crossSection(b,side)];
 const usable=[crossSection(a,-1,.62),crossSection(b,-1,.62),crossSection(b,1,.62),crossSection(a,1,.62)];
 return {a,b,low,high,steps,dx,dz,len2,left:edge(-1),right:edge(1),usable};
});
function contains(poly,x,z){
 // The four corners wind clockwise around every mitered section.
 for(let i=0;i<poly.length;i++){
  const a=poly[i],b=poly[(i+1)%poly.length];
  if((b[0]-a[0])*(z-a[1])-(b[1]-a[1])*(x-a[0])>.00001)return false;
 }
 return true;
}
function atRun(run,t){
 const n=run.steps;if(!n)return run.low;
 return run.low+Math.min(n,Math.max(1,Math.ceil(t*n)))*(run.high-run.low)/n;
}
function behindKeepsake(x,z){
 const dx=x-keepPoint[0],dz=z-keepPoint[1];
 const across=dx*normal[0]+dz*normal[1],along=dx*tangent[0]+dz*tangent[1];
 return Math.abs(across)<1.55&&Math.abs(along)<1.03;
}
export function roofWalkHeight(x,z,previous){
 if(previous<garageRoof-.21||x<63||x>200||z< -80||z>260)return undefined;
 for(const run of runs){
  if(!contains(run.usable,x,z))continue;
  const t=((x-run.a.x)*run.dx+(z-run.a.z)*run.dz)/run.len2;
  const h=atRun(run,t);
  if(Math.abs(h-previous)<.245){
   if(h===ridgeLevel&&behindKeepsake(x,z))return null;
   return h;
  }
 }
 return undefined;
}
export function isOnMallRoof(x,z,h){
 const y=roofWalkHeight(x,z,h);
 return typeof y==='number'&&Math.abs(h-y)<.245;
}

export function buildRoofWalk({add,at,material,box,panel,beam,quad,sign,trim}){
 const steel=material('Skylight galvanized steel',0x667879,{roughness:.59,metalness:.35});
 const deck=material('Roof walk tread plates',0x9ba6a3,{roughness:.85});
 const edge=material('Roof stair nosing',0xcca65b,{roughness:.88});
 const rail=material('Skylight service handrails',0x456259,{roughness:.59,metalness:.26});
 const clearDeck=material('Skylight inspection glass',0x9bb4b6,{transparent:true,opacity:.075,depthWrite:false,roughness:.28});
 const roofDeck=(left,right,h,mat=deck)=>{
  quad([at(left[0],h),at(left[1],h),at(right[1],h),at(right[0],h)],mat);
 };
 for(const [j,run] of runs.entries()){
  const {left,right,low,high,steps}=run;
  // N5 already provides this landing, posts and slab.
  if(j===0)continue;
  const n=steps||1;
  for(let i=0;i<n;i++){
   const t=i/n,u=(i+1)/n,top=low+(high-low)*u;
   const l0=mix(...left,t),l1=mix(...left,u),r0=mix(...right,t),r1=mix(...right,u);
   roofDeck([l0,l1],[r0,r1],top,j>=7?clearDeck:deck);
   if(j>=7){
    panel(l0,r0,top-.03,.075,.055,steel);
    if(j===8)for(const u of [.32,.65,1])panel(mix(l0,l1,u),mix(r0,r1,u),top-.03,.075,.055,steel);
   }
   if(steps){
    const rise=(high-low)/n;
    panel(l0,r0,top-rise/2,rise,.035,steel);
    panel(l0,r0,top+.008,.016,.055,i===0||i===n-1?edge:trim);
   }
  }
  for(const ends of [left,right]){
   const [a,b]=ends,d=Math.hypot(b[0]-a[0],b[1]-a[1]),posts=Math.ceil(d/6.8);
   beam(a,low-.09,b,high-.09,.18,steel,true);
   for(const [h,size] of [[1.01,.044],[.49,.027]])beam(a,low+h,b,high+h,size,rail);
   for(let k=0;k<=posts;k++){
    if(j>1&&k===0)continue;
    const t=k/posts,p=mix(a,b,t);
    box(p,low+(high-low)*t+.50,.046,1.01,.046,rail);
   }
  }
 }
 // Two low beams carry the ridge walk over periodically spaced glazing ribs.
 // Their supports bear on truss joints, leaving the angled viewing bays open.
 for(const [t,w] of ribStations.filter(([t])=>t>=-.1&&t<=.91)){
  const glassY=mallRoof+.34+w*.31*.57;
  for(const offset of [-2.1,2.1])beam(roofAt(t,offset),glassY-.20,roofAt(t,offset),ridgeLevel-.08,.09,steel,true);
  panel(roofAt(t,-3.62),roofAt(t,3.62),ridgeLevel-.14,.16,.11,steel);
 }
 for(const t of [-.29,-.19,-.09]){
  // Slender steel trestles pick up the freestanding service stair on the roof.
  const top=walkLevel+(ridgeLevel-walkLevel)*(t+.37)/.28;
  for(const side of [-3.1,3.1])beam(roofAt(t,side),mallRoof-.07,roofAt(t,side),top-.12,.11,steel,true);
 }
 const end=sections.at(-1),left=crossSection(end,-1),right=crossSection(end,1);
 for(const h of [.49,1.01])beam(left,ridgeLevel+h,right,ridgeLevel+h,.045,rail);
 const endCenter=centerline.at(-1);beam(endCenter,ridgeLevel,endCenter,ridgeLevel+1.01,.045,rail,true);
 // A high lintel marks the turn up to the mall roof from the N5 landing.
 const signZ=-65.9,sloped=runs[1],surface=atRun(sloped,(signZ-sloped.a.z)/sloped.dz);
 const py=surface+2.67;
 for(const x of [northStair.center+.4,northStair.east-.4])box([x,signZ],surface+1.30,.067,2.66,.067,steel);
 const signW=northStair.center+.30,signE=northStair.east-.3;
 panel([signW,signZ],[signE,signZ],py,.49,.08,rail);
 sign([signE,signZ-.18],[signW,signZ-.18],py,.38,'ROOF  •  SKYLIGHT',7);
 sign([signW,signZ+.18],[signE,signZ+.18],py,.38,'NORTH GARAGE  •  N5',7);
 buildRoofKeepsake({add,at,material},keepPoint,keepYaw,ridgeLevel);
}
