// A compact interpretation of Liberace's Sherman Oaks home and piano pool.
// The silhouette follows the 1954 pool photograph and historic house postcard;
// placement and dimensions are adapted to the game's compressed neighborhood.
// References: https://patch.com/california/shermanoaks/liberaces-onetime-home-a-local-landmark
// https://planning.lacity.gov/odocument/ec00f76d-9f9c-424f-b6d8-17cfdde67786/Encino-Tarzana_Individual_Resources.pdf
const SCALE=.31;
const rect=([w,n,e,s])=>[[w,n],[e,n],[e,s],[w,s]];
const inRect=(x,z,[w,n,e,s])=>x>=w&&x<=e&&z>=n&&z<=s;
export function insideLiberaceOutline(x,z,points){
 let inside=false;
 for(let i=0,j=points.length-1;i<points.length;j=i++){
  const [ax,az]=points[i],[bx,bz]=points[j];
  if((az>z)!==(bz>z)&&x<(bx-ax)*(z-az)/(bz-az)+ax)inside=!inside;
 }
 return inside;
}
function curve(points,a,b,c,steps=6){
 const from=points[points.length-1];
 for(let i=1;i<=steps;i++){
  const t=i/steps,u=1-t;
  points.push([u*u*u*from[0]+3*u*u*t*a[0]+3*u*t*t*b[0]+t*t*t*c[0],u*u*u*from[1]+3*u*u*t*a[1]+3*u*t*t*b[1]+t*t*t*c[1]]);
 }
}
const water=[[-459,904],[-459,862]];
curve(water,[-459,851],[-454,846],[-445,846]);
curve(water,[-436,846],[-432,851],[-432,858]);
curve(water,[-432,867],[-434,872],[-429,877]);
curve(water,[-424,882],[-419,883],[-419,894]);
water.push([-419,904]);
function outset(path,d){
 return path.map((p,i)=>{
  const prev=path[(i+path.length-1)%path.length],next=path[(i+1)%path.length];
  const ax=p[0]-prev[0],az=p[1]-prev[1],bx=next[0]-p[0],bz=next[1]-p[1];
  const al=Math.hypot(ax,az),bl=Math.hypot(bx,bz),n1=[az/al,-ax/al],n2=[bz/bl,-bx/bl];
  const mx=n1[0]+n2[0],mz=n1[1]+n2[1],den=mx*n1[0]+mz*n1[1];
  return [p[0]+d*mx/den,p[1]+d*mz/den];
 });
}
const main=[-512,770,-410,802],wing=[-512,802,-482,837],entry=[-453,767,-437,775];
const outline=[[-512,770],[-453,770],[-453,767],[-437,767],[-437,770],[-410,770],[-410,802],[-482,802],[-482,837],[-512,837]];
const fences=[
 {a:[-528,765],b:[-528,920],height:1.25},
 {a:[-528,920],b:[-352,920],height:1.25},
 {a:[-352,856],b:[-352,920],height:1.25},
 {a:[-361,780],b:[-361,807],height:1.05,music:true}
];
export const liberaceHouse=Object.freeze({
 id:'liberace-house',name:'Liberace’s house',bounds:[-512,767,-410,837],outline,
 lot:[-530,754,-350,924],main,wing,entry,wallTop:3.20,roofTop:5.72,
 roofMain:{bounds:[-514,768,-408,804],eave:3.20,ridge:5.25},
 roofWing:{bounds:[-514,800,-480,839],eave:3.20,ridge:4.85},
 dormers:[[-433.5,772,-425.5,783],[-419,772,-411,783]],
 chimneys:[{p:[-505,788],h:5.22},{p:[-419,790],h:4.65}],
 pool:{water,coping:outset(water,2.1),deck:[-468,836,-397,917],keyboard:[-461.1,906.1,-416.9,913.1],waterHeight:-.025,floorHeight:-.16,copingHeight:.055,board:[-447.5,836,-444.5,850]},
 fences,
 discovery:{id:'liberace-piano-pool',name:'Liberace’s piano pool',p:[-397,900],target:[-439,875],height:0},
 plaque:{p:[-395,838],a:[-390,838],b:[-400,838]},
 driveway:[[-407,754],[-365,754],[-365,838],[-394,838],[-394,773],[-407,773]],
 frontPath:[[-450,754],[-439,754],[-439,767],[-450,767]],
});
function nearFence(x,z,fence,pad=.20/SCALE){
 const dx=fence.b[0]-fence.a[0],dz=fence.b[1]-fence.a[1];
 const t=Math.max(0,Math.min(1,((x-fence.a[0])*dx+(z-fence.a[1])*dz)/(dx*dx+dz*dz)));
 return Math.hypot(x-fence.a[0]-dx*t,z-fence.a[1]-dz*t)<=pad;
}
export function liberaceFixtureBlocked(x,z){
 return fences.some(f=>nearFence(x,z,f))||inRect(x,z,liberaceHouse.pool.board);
}
export function liberaceSurfaceHeight(x,z,previous=0,{vehicle=false}={}){
 if(!inRect(x,z,liberaceHouse.lot))return undefined;
 if(!Number.isFinite(previous)||previous>.34||previous<-.50)return null;
 if(insideLiberaceOutline(x,z,outline)||!vehicle&&liberaceFixtureBlocked(x,z))return null;
 return !vehicle&&insideLiberaceOutline(x,z,water)?liberaceHouse.pool.floorHeight:0;
}
function hipHeight(x,z,{bounds:[w,n,e,s],eave,ridge}){
 if(!inRect(x,z,[w,n,e,s]))return -Infinity;
 const distance=Math.min(x-w,e-x,z-n,s-z),half=Math.min(e-w,s-n)/2;
 return eave+(ridge-eave)*Math.max(0,Math.min(1,distance/half))+.045;
}
export function liberaceSolidHeight(x,z,{vehicle=false}={}){
 let height=Math.max(hipHeight(x,z,liberaceHouse.roofMain),hipHeight(x,z,liberaceHouse.roofWing));
 if(inRect(x,z,entry))height=Math.max(height,5.72);
 if(liberaceHouse.dormers.some(b=>inRect(x,z,b)))height=Math.max(height,4.94);
 for(const chimney of liberaceHouse.chimneys)if(Math.abs(x-chimney.p[0])<.40/SCALE&&Math.abs(z-chimney.p[1])<.49/SCALE)height=Math.max(height,chimney.h+.12);
 if(vehicle)return Number.isFinite(height)?height:undefined;
 if(inRect(x,z,liberaceHouse.pool.board))height=Math.max(height,.62);
 for(const fence of fences)if(nearFence(x,z,fence))height=Math.max(height,fence.height);
 return Number.isFinite(height)?height:undefined;
}
export const liberaceRectOutline=rect;
