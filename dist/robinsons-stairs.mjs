import {robinsonsStairs,robinsonsStairFlights,robinsonsStairLandings,robinsonsStairGuards,robinsonsTreadHeight} from './robinsons-stairs-plan.mjs';

// All parts join the mall's existing static material batches. No separate
// scene traversal, texture, light, animation or per-frame work is introduced.
export function buildRobinsonsStairs({box,panel,beam,shape,sign,SCALE,stairMat,cream,trim,brass,wood}){
 const s=robinsonsStairs;
 for(const run of robinsonsStairFlights){
  for(let i=0;i<run.steps;i++){
   const a=run.start+(run.end-run.start)*i/run.steps,b=run.start+(run.end-run.start)*(i+1)/run.steps;
   const h=robinsonsTreadHeight(run,i),center=[(run.w+run.e)/2,(a+b)/2];
   box(center,h-s.treadThickness/2,(run.e-run.w)*SCALE,s.treadThickness,Math.abs(b-a)*SCALE,cream);
   box(center,h+.006,(run.e-run.w)*SCALE,.012,Math.abs(b-a)*SCALE,stairMat);
   panel([run.w,a],[run.e,a],h+.010,.018,.045,trim);
  }
  for(const x of [run.w+.18,run.e-.18])beam([x,run.start],run.low-.12,[x,run.end],run.high-.12,.17,cream,true);
 }
 for(const {height,poly} of robinsonsStairLandings){
  box([(s.west+s.east)/2,(s.turn+s.south)/2],height-s.landingThickness/2,
   (s.east-s.west)*SCALE,s.landingThickness,(s.south-s.turn)*SCALE,cream);
  shape(poly,[],height+.006,stairMat);
 }
 // The slab edges finish at the real stair mouths, flush with each floor.
 for(const level of [1,2])for(let i=0;i<s.cutout.length;i++){
  const a=s.cutout[i],b=s.cutout[(i+1)%s.cutout.length];
  panel(a,b,level*s.rise-.195,.39,.035,cream);
 }
 for(const rail of robinsonsStairGuards){
  const length=Math.hypot(rail.b[0]-rail.a[0],rail.b[1]-rail.a[1])*SCALE;
  const posts=Math.max(1,Math.ceil(length/1.1));
  for(let i=0;i<=posts;i++){
   const t=i/posts,p=rail.a.map((v,j)=>v+(rail.b[j]-v)*t),h=rail.low+(rail.high-rail.low)*t;
   beam(p,h,p,h+s.railHeight,.038,brass,true);
  }
  beam(rail.a,rail.low+.48,rail.b,rail.high+.48,.026,brass,true);
  beam(rail.a,rail.low+s.railHeight,rail.b,rail.high+s.railHeight,.063,wood,true);
 }
 // These three small plates reuse the existing wayfinding atlas and mount
 // against a guarded side, leaving the full width of every mouth unobstructed.
 for(const [level,label] of [[0,'STAIRS UP · LEVELS 2 + 3'],[1,'LEVEL 2 · UP 3 / DOWN 1'],[2,'STAIRS DOWN · LEVELS 2 + 1']]){
  const a=[s.west-.17,397],b=[s.west-.17,405],y=level*s.rise+(level?.72:1.38);
  panel(a,b,y,.39,.055,wood);
  sign([a[0]-.10,a[1]],[b[0]-.10,b[1]],y,.31,label,3);
 }
}
