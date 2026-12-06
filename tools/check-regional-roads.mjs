// Drive the actual vehicle controller through all four regional connections.
import assert from 'node:assert/strict';
import {advanceCar,createDriveState,carExitPoint} from '../dist/driving.mjs';
import {heightAt,SCALE} from '../dist/plan.mjs';
import {freewayDeck,freewayVehicleHeight,westPoint} from '../dist/freeway-plan.mjs';
import {regionalRoads,regionalRoadHeight,regional405Openings,riverPoints,riverUnder405,pointNearRiver,freeway101Ends} from '../dist/regional-roads-plan.mjs';
import {regionalAccessHeight} from '../dist/regional-access-plan.mjs';

const tick=1/40,clamp=(v,a,b)=>Math.max(a,Math.min(b,v));
const angle=v=>Math.atan2(Math.sin(v),Math.cos(v));
const main=regionalRoads.find(road=>road.id==='us101');
function distanceToLine(x,z,points){
 let closest=Infinity;
 for(let i=1;i<points.length;i++){
  const a=points[i-1],b=points[i],dx=b[0]-a[0],dz=b[1]-a[1];
  const t=clamp(((x-a[0])*dx+(z-a[1])*dz)/(dx*dx+dz*dz),0,1);
  closest=Math.min(closest,Math.hypot(x-a[0]-t*dx,z-a[1]-t*dz));
 }
 return closest;
}
function lane101(x,side){
 let i=1;while(i<main.points.length-1&&main.points[i][0]<x)i++;
 const a=main.points[i-1],b=main.points[i],t=(x-a[0])/(b[0]-a[0]);
 return [x,a[1]+(b[1]-a[1])*t+side*24,11.8];
}
const lane405=(side,z)=>[...westPoint([side==='east'?freewayDeck.east-18:freewayDeck.west+18,z]),freewayDeck.height];
const ends={
 'north-to-east':[lane405('east',-275),lane101(440,1)],
 'east-to-north':[lane101(440,-1),lane405('east',-1120)],
 'north-to-west':[lane405('west',-1120),lane101(-930,-1)],
 'west-to-south':[lane101(-1030,1),lane405('west',-270)]
};
function densify(points){
 const result=[];
 for(let i=1;i<points.length;i++){
  const a=points[i-1],b=points[i],n=Math.ceil(Math.hypot(b[0]-a[0],b[1]-a[1]));
  for(let j=0;j<n;j++)result.push([a[0]+(b[0]-a[0])*j/n,a[1]+(b[1]-a[1])*j/n]);
 }
 result.push(points.at(-1).slice(0,2));return result;
}
function follow(car,path){
 let nearest=0,stalled=0,min=car.y,max=car.y;
 for(let i=0;i<20000;i++){
  const distance=j=>Math.hypot(path[j][0]-car.x,path[j][1]-car.z);
  while(nearest+1<path.length&&distance(nearest+1)<=distance(nearest))nearest++;
  if(nearest>=path.length-3)return {min,max};
  const [tx,tz]=path[Math.min(nearest+9,path.length-1)],dx=tx-car.x,dz=tz-car.z;
  const error=angle(Math.atan2(dx,-dz)-car.yaw);
  const curvature=2*Math.sin(error)/(Math.hypot(dx,dz)*SCALE);
  const lock=.65-.39*Math.min(1,Math.abs(car.speed)/18),steer=Math.atan(2.42*curvature)/lock;
  advanceCar(car,{forward:car.speed<3.6,brake:car.speed>4.6,right:clamp(steer,0,1),left:clamp(-steer,0,1)},tick,true);
  min=Math.min(min,car.y);max=Math.max(max,car.y);
  stalled=car.speed===0?stalled+1:0;
  assert(stalled<15,'Vehicle stalled near route sample '+nearest+' at '+JSON.stringify(car));
 }
 assert.fail('Regional trajectory timed out');
}
function stop(car){for(let i=0;i<160;i++)advanceCar(car,{brake:true},tick,true);assert.equal(car.speed,0)}

for(const road of regionalRoads.filter(road=>road.kind==='ramp')){
 // Grade changes begin outside the adjoining deck. A functional height
 // lookup alone would permit a ramp to pass through the freeway's slab.
 const samples=road.points.flatMap((p,i)=>i===0?[p]:[p,p.map((v,k)=>(v+road.points[i-1][k])/2)]);
 for(const [x,z,h] of samples){
  const gap101=Math.abs(h-11.8),gap405=Math.abs(h-freewayDeck.height);
  if(distanceToLine(x,z,main.points)<main.halfWidth+road.halfWidth)
   assert(gap101<=.3||gap101>=3,road.id+' must merge level with the101 or leave underpass clearance');
  const left=westPoint([freewayDeck.west,z])[0],right=westPoint([freewayDeck.east,z])[0];
  if(x+road.halfWidth>left&&x-road.halfWidth<right)
   assert(gap405<=.3||gap405>=3,road.id+' must merge level with the405 or leave overpass clearance');
 }
 const [before,after]=ends[road.id],path=densify([before,...road.points,after]);
 const car=createDriveState({p:path[0],y:before[2],yaw:Math.atan2(path[1][0]-path[0][0],path[0][1]-path[1][1])});
 const levels=follow(car,path);stop(car);
 assert(Math.abs(car.y-after[2])<.06,road.id+' reaches its destination freeway height');
 assert(levels.min<freewayDeck.height+.05&&levels.max>11.75,road.id+' connects both elevations');
 assert(carExitPoint(car,true),road.id+' has a safe pedestrian exit on the destination road');
 console.log('Drove '+road.name+' from its source lane through both merges.');

 const edge=road.side405==='east'?freewayDeck.east:freewayDeck.west;
 const mergePoints=road.points.filter(([x,z,h])=>h<=freewayDeck.height+1&&Math.abs(x-westPoint([edge,z])[0])<=road.halfWidth+3);
 assert(mergePoints.length>0,'Ramp must actually meet the 405 outside parapet');
 for(const [,z] of mergePoints)assert(regional405Openings.some(opening=>opening.side===road.side405&&z>=opening.from&&z<=opening.to),'405 parapet opening covers the complete merge');

 // Query all fifteen vehicle footprint probes through the bends and grades.
 // This catches a centreline that works while a wheel or nose hits a gap.
 for(let i=2;i<road.points.length-2;i++){
  const a=road.points[i-1],p=road.points[i],b=road.points[i+1],length=Math.hypot(b[0]-a[0],b[1]-a[1]);
  const ux=(b[0]-a[0])/length,uz=(b[1]-a[1])/length;
  for(const along of [-2.18,-1.09,0,1.09,2.18])for(const side of [-.98,0,.98]){
   const x=p[0]+(ux*along-uz*side)/SCALE,z=p[1]+(uz*along+ux*side)/SCALE;
   const h=regionalRoadHeight(x,z,p[2],true)??freewayVehicleHeight(x,z,p[2]);
   assert(h!==null&&h!==undefined,road.id+' supports the whole vehicle footprint');
  }
 }
}

// Median tests use points away from any connecting ramp.
for(const i of [4,7,55,62])assert.equal(regionalRoadHeight(...main.points[i],true),undefined,'The 101 median cannot be bypassed through a neighbouring segment');
// The terminal ramps now descend to open ground. Exercise the whole grade in
// both directions and actually leave the pavement, rather than expecting the
// old elevated turnaround barrier that predates the freeway-end update.
for(const [name,terminal] of Object.entries(freeway101Ends)){
 const west=name==='west',side=west?-1:1;
 const section=main.points.filter(p=>west?p[0]<=terminal.crest:p[0]>=terminal.crest);
 if(west)section.reverse();
 const end=section.at(-1),inside=section.at(-2);
 assert.equal(end[2],0,name+' 101 endpoint is at ground level');
 assert.equal(regionalRoadHeight(...end,true),0,name+' terminal center has no raised median or end barrier');
 const length=Math.hypot(end[0]-inside[0],end[1]-inside[1]),ux=(end[0]-inside[0])/length,uz=(end[1]-inside[1])/length;
 const lanes=section.map(([x,z,h])=>[x,z+side*24,h]);
 const outside=[end[0]+ux*30,end[1]+side*24+uz*30,0];
 assert.equal(heightAt(outside[0],outside[1],0),0,name+' ground continues beyond the paved endpoint');
 const outward=densify([...lanes,outside]);
 const make=(path,y)=>createDriveState({p:path[0],y,yaw:Math.atan2(path[1][0]-path[0][0],path[0][1]-path[1][1])});
 const leaving=make(outward,11.8),descent=follow(leaving,outward);stop(leaving);
 assert(descent.max>11.75&&descent.min<.05,name+' actual car descends the complete terminal grade');
 assert(Math.abs(leaving.y)<1e-8,name+' car arrives on the ground');
 assert((leaving.x-end[0])*ux+(leaving.z-end[1]-side*24)*uz>15,name+' car can drive beyond the old freeway end');
 assert(carExitPoint(leaving,true),name+' ground apron permits a safe pedestrian exit');
 const inward=[...outward].reverse(),returning=make(inward,0),ascent=follow(returning,inward);stop(returning);
 assert(ascent.min<.05&&ascent.max>11.75,name+' actual car can climb back onto the 101');
 assert(Math.abs(returning.y-11.8)<.06,name+' ascent reaches the normal freeway deck');
 console.log('Drove the '+name+' 101 terminal ramp down to open ground and back up.');
}

for(const p of riverPoints.slice(2,-2)){
 assert(pointNearRiver(...p));
 if(p[0]>600){
  const bridge=regionalAccessHeight(...p,0);
  assert.equal(heightAt(...p,0),Number.isFinite(bridge)?bridge:null,'River ground support is limited to a designated bridge');
 }
}
const riverZ=(riverUnder405[0]+riverUnder405[1])/2;
const riverDeck=westPoint([freewayDeck.east-18,riverZ]);
assert.equal(freewayVehicleHeight(...riverDeck,freewayDeck.height),freewayDeck.height,'405 remains supported above the river opening');
assert(pointNearRiver(...riverDeck),'The retaining-fill opening crosses the actual river');
console.log('Regional roads passed: four driven connectors, full vehicle footprints, deck clearance, 405 merge openings, 101 medians and terminal ground connections, safe exits and river separation.');
