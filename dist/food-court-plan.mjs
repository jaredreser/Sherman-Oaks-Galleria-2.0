// Compact planting beside the original level-three food-court seating.
// Grid positions match plan.mjs; lengths, widths and elevations are metres.
import {renovatedFoodCourtTables,renovatedFoodCourtPlanting} from './renovated-food-court-plan.mjs';
const M=.31,F=Object.freeze;
const point=p=>F([...p]);

// Keep the established table/stool locations and surrounding aisles intact.
export const foodCourtTables=F([
 [146,154],[152,158],[171,175],[179,179],
 [185,187],[190,193],[197,199],[155,150]
].map(point));

function planter(id,a,b,tree){
 const dx=b[0]-a[0],dz=b[1]-a[1],gridLength=Math.hypot(dx,dz);
 const width=.62,height=.60,nx=-dz/gridLength,nz=dx/gridLength;
 const offset=(p,side)=>point([p[0]+nx*side*width/(2*M),p[1]+nz*side*width/(2*M)]);
 return F({
  id,a:point(a),b:point(b),center:point([(a[0]+b[0])/2,(a[1]+b[1])/2]),
  width,height,length:gridLength*M,
  outline:F([offset(a,-1),offset(b,-1),offset(b,1),offset(a,1)]),
  ...(tree?{tree:F({...tree,p:point(tree.p)})}:{})
 });
}

export const foodCourtPlanters=F([
 planter('north-seating-planter',[162,159],[171,159],{
  p:[166.5,159],height:2.6,crownRadius:.7,stemRadius:.055
 }),
 planter('atrium-seating-planter',[167,184],[175,188.4])
]);
export const renovatedFoodCourtPlanters=F(renovatedFoodCourtPlanting.map(bed=>
 F({...planter(bed.id,bed.a,bed.b),seasonal:bed.seasonal})));
export const foodCourtTablesForEra=(finish='photo')=>finish==='brick'?foodCourtTables:renovatedFoodCourtTables;
export const foodCourtPlantersForEra=(finish='photo')=>finish==='brick'?foodCourtPlanters:renovatedFoodCourtPlanters;

// A small pedestrian allowance hugs the actual trough; no broad barrier is
// added across the adjacent tables, atrium edge or storefront approaches.
export function foodCourtBlocked(x,z,level=2,margin=.12,finish='brick'){
 if(level!==2)return false;
 return foodCourtPlantersForEra(finish).some(p=>{
  const dx=p.b[0]-p.a[0],dz=p.b[1]-p.a[1],n=Math.hypot(dx,dz);
  const along=((x-p.a[0])*dx+(z-p.a[1])*dz)/n*M;
  const across=((z-p.a[1])*dx-(x-p.a[0])*dz)/n*M;
  return along>=-margin&&along<=p.length+margin&&Math.abs(across)<=p.width/2+margin;
 });
}
