import {collisionParts} from './vehicle-scenery-policy.mjs';
// Photo-based exterior at the east side of Hayvenhurst's southern turnaround.
// A single plan supplies the visible driveway, steps, roofs and solid fixtures.
// Coordinates are 0.31 m units; +x is east and +z is south.
const M=.31,F=Object.freeze;
const point=p=>F([...p]),bounds=b=>F([...b]);
const inside=(x,z,b,margin=0)=>x>=b[0]-margin&&x<=b[2]+margin&&z>=b[1]-margin&&z<=b[3]+margin;
const solid=(id,b,base,top,finish='stucco')=>F({id,bounds:bounds(b),base,top,finish});
const roofs=F([
 F({id:'garage-hip',bounds:bounds([-991,1295,-950,1330]),eave:6.2,top:7.30,thickness:.12}),
 F({id:'north-wing-hip',bounds:bounds([-958,1295,-881,1333]),eave:3.9,top:4.8,thickness:.12}),
 F({id:'garden-wing-hip',bounds:bounds([-912,1327,-881,1404]),eave:3.9,top:4.65,thickness:.12})
]);
export function southernHouseRoofPlaneHeight(roof,x,z){
 const [w,n,e,s]=roof.bounds,half=Math.min(e-w,s-n)/2;
 const inset=Math.max(0,Math.min(x-w,e-x,z-n,s-z));
 return roof.eave+(roof.top-roof.eave)*Math.min(1,inset/half);
}
// These are the exact polygons used by the renderer, including both short hip
// ends. Shared vertices avoid a separate flat approximation for aircraft.
export function southernHouseRoofFaces(roof){
 const [w,n,e,s]=roof.bounds,h=roof.eave,t=roof.top;
 if(e-w>=s-n){
  const z=(n+s)/2,a=w+(s-n)/2,b=e-(s-n)/2;
  return [[[w,h,n],[e,h,n],[b,t,z],[a,t,z]],[[e,h,n],[e,h,s],[b,t,z]],
   [[e,h,s],[w,h,s],[a,t,z],[b,t,z]],[[w,h,s],[w,h,n],[a,t,z]]];
 }
 const x=(w+e)/2,a=n+(e-w)/2,b=s-(e-w)/2;
 return [[[w,h,n],[e,h,n],[x,t,a]],[[e,h,n],[e,h,s],[x,t,b],[x,t,a]],
  [[e,h,s],[w,h,s],[x,t,b]],[[w,h,s],[w,h,n],[x,t,a],[x,t,b]]];
}
const wallTop=(r,x,z)=>southernHouseRoofPlaneHeight(r,x,z)-r.thickness;
const walls=F([
 solid('garage-base',[-985,1298,-955,1326],0,2.73),
 solid('projecting-upper-floor',[-988,1298,-953,1327],2.73,wallTop(roofs[0],-988,1298)),
 solid('north-living-wing',[-955,1298,-884,1330],0,wallTop(roofs[1],-955,1298)),
 solid('east-garden-wing',[-909,1330,-884,1401],0,wallTop(roofs[2],-909,1330))
]);
const stairs=F([
 [-1010,-1008,.15],[-1008,-1006,.30],[-1006,-1004,.45],[-1004,-1002,.60],
 [-1002,-996,.60],[-996,-994,.75],[-994,-992,.90],[-992,-990,1.05],[-990,-988,1.20]
].map(([w,e,top],i)=>solid('entry-step-'+i,[w,1339,e,1347],-.02,top,'stone')));
const fixtures=F([
 solid('entry-landing',[-988,1336,-974,1350],0,1.2,'stone'),
 solid('closed-entry-gate',[-977.15,1337.5,-976.85,1348.5],1.2,3.25,'gate'),
 solid('entry-north-wall',[-988,1334.8,-976.7,1337.5],0,2.15),
 solid('entry-south-wall',[-988,1348.5,-976.7,1351.2],0,2.15),
 solid('garden-front-wall',[-983,1351.2,-981.8,1391],0,.92,'stone'),
 solid('driveway-stone-pier',[-1011.4,1295.2,-1008.6,1298],0,.82,'stone'),
 solid('chimney',[-899.5,1374.5,-895.5,1378.5],3.6,5.35),
 solid('chimney-cap',[-900,1374,-895,1379],5.35,5.52,'roof')
]);
const palms=F([
 [[-1004,1294],17.5,2.35,.38,'fan'],[[-1001,1333],18,2.4,.40,'fan'],
 [[-1003,1354],16.7,2.3,.36,'fan'],[[-991,1399],7.8,4.4,.45,'date']
].map(([p,height,crown,radius,style],i)=>F({id:'hayvenhurst-house-palm-'+i,p:point(p),height,crown,radius,
 style,zone:'hayvenhurst-house',yaw:i*2.399963,tint:i%4})));
const poolCenter=[-940,1374];
const poolControls=[[-2,-4],[-.7,-4.6],[.8,-4.4],[2.1,-3.4],[2.45,-1.7],[1.9,-.4],[1.7,.8],[2.1,2.2],
 [1.3,3.9],[-.2,4.65],[-1.6,4.25],[-2.55,3],[-2.8,1.2],[-2.5,-.3],[-2.8,-2],[-2.5,-3.3]];
// A small, closed Catmull-Rom outline gives the photographed kidney shape.
const poolOutline=[];
for(let i=0;i<poolControls.length;i++)for(let j=0;j<3;j++){
 const p0=poolControls[(i+poolControls.length-1)%poolControls.length],p1=poolControls[i],p2=poolControls[(i+1)%poolControls.length],p3=poolControls[(i+2)%poolControls.length],t=j/3;
 poolOutline.push(point([0,1].map(k=>poolCenter[k]+.5*((2*p1[k])+(-p0[k]+p2[k])*t+(2*p0[k]-5*p1[k]+4*p2[k]-p3[k])*t*t+(-p0[k]+3*p1[k]-3*p2[k]+p3[k])*t*t*t)/M)));
}
function outset(path,d){return F(path.map((p,i)=>{
 const a=path[(i+path.length-1)%path.length],b=path[(i+1)%path.length],ax=p[0]-a[0],az=p[1]-a[1],bx=b[0]-p[0],bz=b[1]-p[1];
 const al=Math.hypot(ax,az),bl=Math.hypot(bx,bz),n1=[az/al,-ax/al],n2=[bz/bl,-bx/bl],v=[n1[0]+n2[0],n1[1]+n2[1]],den=v[0]*n1[0]+v[1]*n1[1];
 return point([p[0]+d*v[0]/den,p[1]+d*v[1]/den]);
}));}
export function southernHouseInPolygon(x,z,poly){
 let hit=false;
 for(let i=0,j=poly.length-1;i<poly.length;j=i++){
  const a=poly[i],b=poly[j];
  if((a[1]>z)!==(b[1]>z)&&x<(b[0]-a[0])*(z-a[1])/(b[1]-a[1])+a[0])hit=!hit;
 }
 return hit;
}
const pool=F({center:point(poolCenter),outline:F(poolOutline),coping:outset(poolOutline,.23/M),
 floorHeight:-.15,waterHeight:-.025,copingHeight:.06,deckHeight:.02,deck:bounds([-973,1333,-912,1401])});
const driveway=F({bounds:bounds([-1033,1302,-985,1322]),westHeight:-.11,eastHeight:.08});
const approach=F({bounds:bounds([-1028,1339,-1010,1347]),westHeight:-.11,eastHeight:0});
export const hayvenhurstHouse=F({
 id:'hayvenhurst-house',name:'Southern Hayvenhurst house',bounds:bounds([-1014,1285,-875,1425]),
 building:bounds([-988,1298,-884,1401]),
 outline:F([[-988,1298],[-884,1298],[-884,1401],[-909,1401],[-909,1330],[-953,1330],[-953,1327],[-988,1327]].map(point)),
 walls,roofs,stairs,fixtures,palms,pool,driveway,approach,roofTop:7.30,
 hedges:F([bounds([-984,1354,-978,1389]),bounds([-981,1407,-885,1413]),bounds([-882,1290,-876,1412]),bounds([-986,1287,-883,1293])]),
 visitorStop:F({id:'hayvenhurst-house',name:'Southern Hayvenhurst house',p:point([-1112,1344]),target:point([-963,1344]),
  height:0,level:0,pitch:.14,fov:46,outdoor:true,regional:true,shared:true,
  description:'The palm-lined split-level house at the southern end of Hayvenhurst.'}),
 discovery:F({p:point([-999,1343]),height:.6}),
 walkRoute:F([[-1028,1343],[-1010.1,1343],[-1000,1343],[-991,1343],[-981,1343]].map(point))
});
export const southernHouseReservedAt=(x,z,margin=0)=>inside(x,z,hayvenhurstHouse.bounds,margin);
const ownedAt=(x,z,margin=0)=>southernHouseReservedAt(x,z,margin)||inside(x,z,driveway.bounds,margin)||inside(x,z,approach.bounds,margin);
const slopeHeight=(surface,x)=>surface.westHeight+(surface.eastHeight-surface.westHeight)*Math.max(0,Math.min(1,(x-surface.bounds[0])/(surface.bounds[2]-surface.bounds[0])));
export function southernHouseGroundHeight(x,z){
 if(inside(x,z,driveway.bounds))return slopeHeight(driveway,x);
 if(inside(x,z,approach.bounds))return slopeHeight(approach,x);
 if(southernHouseInPolygon(x,z,pool.outline))return pool.floorHeight;
 if(southernHouseInPolygon(x,z,pool.coping))return pool.copingHeight;
 if(inside(x,z,pool.deck))return pool.deckHeight;
 return 0;
}
export function southernHouseRoofHeight(x,z){
 let height;
 for(const roof of roofs)if(inside(x,z,roof.bounds))height=Math.max(height??-Infinity,southernHouseRoofPlaneHeight(roof,x,z));
 for(const p of fixtures)if(p.id.startsWith('chimney')&&inside(x,z,p.bounds))height=Math.max(height??-Infinity,p.top);
 return height;
}
function partsAt(x,z,margin=0,vehicle=false){
 const parts=[],gridMargin=margin/M;
 for(const p of [...walls,...stairs,...collisionParts(fixtures,vehicle)])if(inside(x,z,p.bounds,gridMargin))parts.push([p.base,p.top]);
 for(const roof of roofs)if(inside(x,z,roof.bounds)){
  const top=southernHouseRoofPlaneHeight(roof,x,z);parts.push([top-roof.thickness,top]);
 }
 return parts;
}
export function southernHouseGroundBlocked(x,z,y=0,bodyHeight=1.64,margin=.12,vehicle=false){
 if(!ownedAt(x,z,margin/M))return false;
 return partsAt(x,z,margin,vehicle).some(([base,top])=>y<top-.035&&y+bodyHeight>base+.015)||
  !vehicle&&palms.some(p=>Math.hypot(x-p.p[0],z-p.p[1])*M<p.radius+margin&&y<p.height&&y+bodyHeight>0);
}
export function southernHouseHeight(x,z,previous,{vehicle=false,bodyHeight=1.64,margin=.12,step=.34}={}){
 if(!ownedAt(x,z,margin/M))return undefined;
 const ground=southernHouseGroundHeight(x,z),candidates=[ground,...partsAt(x,z,margin,vehicle).map(p=>p[1])]
  .filter(top=>Math.abs(previous-top)<=step).sort((a,b)=>b-a);
 for(const top of candidates)if(!southernHouseGroundBlocked(x,z,top,bodyHeight,margin,vehicle))return top;
 if(southernHouseGroundBlocked(x,z,previous,bodyHeight,margin,vehicle))return null;
 return undefined;
}
export function southernHouseFlightHeight(x,z,{vehicle=false}={}){
 if(!ownedAt(x,z))return undefined;
 return Math.max(southernHouseGroundHeight(x,z),...partsAt(x,z,0,vehicle).map(part=>part[1]));
}
export function southernHouseCeiling(x,z,floor=0,{vehicle=false}={}){
 if(!ownedAt(x,z))return Infinity;
 return Math.min(Infinity,...partsAt(x,z,0,vehicle).filter(([,top])=>top>floor+.05).map(([base])=>base));
}
