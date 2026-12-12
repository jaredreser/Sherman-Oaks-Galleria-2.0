import {mallFloorRise} from './north-garage-stairs.mjs';

// A new indoor connection in Robinson's existing south foyer. Coordinates
// remain inside all three classic floor outlines and clear the Ventura aisle.
// This is a playable reconstruction, not a recovered historic stair location.
const west=236,east=254,north=389,turn=405,south=412;
const westLane=[west,244.4],eastLane=[245.6,east],steps=15;
const rectangle=(w,n,e,s)=>[[w,n],[e,n],[e,s],[w,s]];
const freezePoints=points=>Object.freeze(points.map(p=>Object.freeze(p)));
const flight=(id,lane,start,end,low,high)=>Object.freeze({id,w:lane[0],e:lane[1],start,end,low,high,steps,riser:(high-low)/steps});
export const robinsonsStairFlights=Object.freeze([0,1].flatMap(level=>[
 flight('robinsons-'+(level+1)+'-out',westLane,north,turn,level*mallFloorRise,(level+.5)*mallFloorRise),
 flight('robinsons-'+(level+1)+'-return',eastLane,turn,north,(level+.5)*mallFloorRise,(level+1)*mallFloorRise)
]));
export const robinsonsStairLandings=Object.freeze([.5,1.5].map(level=>Object.freeze({
 height:level*mallFloorRise,poly:freezePoints(rectangle(west,turn,east,south))
})));
export const robinsonsStairs=Object.freeze({west,east,north,turn,south,
 westCenter:(westLane[0]+westLane[1])/2,eastCenter:(eastLane[0]+eastLane[1])/2,
 westLane:Object.freeze(westLane),eastLane:Object.freeze(eastLane),
 rise:mallFloorRise,steps,cutout:freezePoints(rectangle(west,north,east,south)),
 landingThickness:.22,treadThickness:mallFloorRise/(2*steps)+.12,
 railHeight:1.04,clearance:.64,stepReach:.255
});

export function robinsonsTreadHeight(run,index){return run.low+(index+1)*run.riser}
export function robinsonsTreadPoint(run,t,across=.5){
 return [run.w+(run.e-run.w)*across,run.start+(run.end-run.start)*t];
}

// One guard list drives both the visible rails and the pedestrian boundary.
// Mouths stay open at connected levels; Level 3 closes the unused west mouth.
const guards=[];
const guard=(a,b,low,high=low,kind='edge')=>guards.push(Object.freeze({a:Object.freeze(a),b:Object.freeze(b),low,high,kind}));
for(const run of robinsonsStairFlights)for(const x of [run.w,run.e])guard([x,run.start],[x,run.end],run.low,run.high,'flight');
for(const {height} of robinsonsStairLandings){
 guard([west,turn],[west,south],height);guard([east,turn],[east,south],height);
 guard([west,south],[east,south],height);
}
for(const level of [1,2]){
 const height=level*mallFloorRise;
 guard([west,north],[west,south],height);guard([east,north],[east,south],height);
 guard([west,south],[east,south],height);
 guard([level===2?west:westLane[1],north],[eastLane[0],north],height);
}
export const robinsonsStairGuards=Object.freeze(guards);

function guardBlocks(x,z,previous,rail){
 const dx=rail.b[0]-rail.a[0],dz=rail.b[1]-rail.a[1],length2=dx*dx+dz*dz;
 const t=Math.max(0,Math.min(1,((x-rail.a[0])*dx+(z-rail.a[1])*dz)/length2));
 const h=rail.low+(rail.high-rail.low)*t;
 return Math.hypot(x-rail.a[0]-dx*t,z-rail.a[1]-dz*t)<robinsonsStairs.clearance&&
  previous+1.80>h+.04&&previous<h+robinsonsStairs.railHeight+.08;
}

export function robinsonsStairHeight(x,z,previous){
 const {clearance,stepReach}=robinsonsStairs;
 if(x<west-clearance||x>east+clearance||z<north-clearance||z>south+clearance)return undefined;
 if(robinsonsStairGuards.some(rail=>guardBlocks(x,z,previous,rail)))return null;
 if(x<west||x>east||z<north||z>south)return undefined;
 let underside=Infinity;
 for(const run of robinsonsStairFlights){
  if(x<run.w||x>run.e||z<Math.min(run.start,run.end)||z>Math.max(run.start,run.end))continue;
  const t=(z-run.start)/(run.end-run.start),index=Math.max(0,Math.min(steps-1,Math.floor(t*steps)));
  const h=robinsonsTreadHeight(run,index);
  if(Math.abs(previous-h)<stepReach)return h;
  if(h>previous)underside=Math.min(underside,h-robinsonsStairs.treadThickness);
 }
 if(z>=turn){
  for(const landing of robinsonsStairLandings){
   if(Math.abs(previous-landing.height)<stepReach)return landing.height;
   if(landing.height>previous)underside=Math.min(underside,landing.height-robinsonsStairs.landingThickness);
  }
 }
 // The ground floor is still present below the high treads. Upper slabs are
 // actually cut open, so their former support may never fill the stair void.
 if(Math.abs(previous)<stepReach)return underside>=1.82?0:null;
 return null;
}
