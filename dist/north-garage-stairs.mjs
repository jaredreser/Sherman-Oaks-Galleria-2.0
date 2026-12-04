// Upper May Co. galleries open onto a two-lane exterior stair. Alternate runs
// meet the mall and garage at their actual, independently spaced floor heights.
export const mallFloorRise=5.15;
export const garageDeckRise=2.91;
export const northStair={west:146,center:155,east:164,garageDoor:-80,first:-75.4,last:-53.5,mallDoor:-49};
export const mayGallery={west:108,east:124,bend:-27,south:57};
export const stairDecks=[1,3,4];
const {west,center,east,garageDoor,first,last,mallDoor}=northStair;
const outerMargin=.65,stepReach=.24;
function flight(w,e,start,end,low,high){
 const count=Math.round((high-low)/.17);
 return {w,e,start,end,low,high,count,riser:(high-low)/count};
}
const flights=[
 flight(west,center,last,first,0,garageDeckRise),
 flight(center,east,first,last,garageDeckRise,mallFloorRise),
 flight(west,center,last,first,mallFloorRise,3*garageDeckRise),
 flight(center,east,first,last,3*garageDeckRise,2*mallFloorRise),
 flight(west,center,last,first,2*mallFloorRise,4*garageDeckRise)
];
const mallLandings=[0,mallFloorRise,2*mallFloorRise];
const garageLandings=stairDecks.map(deck=>deck*garageDeckRise);
function tread(run,t){
 const step=Math.max(1,Math.min(run.count,Math.ceil(t*run.count)));
 return run.low+run.riser*step;
}
export function northLinkHeight(x,z,previous){
 // Only the enclosed upper passages and their vestibules have an exterior
 // floor at mall height. The original sales floor remains open underneath.
 if(z>=mallDoor&&z<=mayGallery.south){
  if(previous<mallFloorRise-stepReach)return undefined;
  if(x<mayGallery.west+outerMargin||x>east-outerMargin)return undefined;
  if(z>mayGallery.bend-outerMargin&&x>mayGallery.east-outerMargin)return null;
  if(z<mallDoor+outerMargin&&x<west+outerMargin)return null;
  const h=Math.round(previous/mallFloorRise)*mallFloorRise;
  return h<=2*mallFloorRise&&Math.abs(h-previous)<stepReach?h:null;
 }
 if(z<garageDoor-1.5||z>=mallDoor||x<west||x>east)return undefined;
 if(z>=last||z<=first){
  const levels=z>=last?mallLandings:garageLandings;
  for(const h of levels){
   if(Math.abs(previous-h)<stepReach){
    if(h>0&&(x<west+outerMargin||x>east-outerMargin))return null;
    // The roof flight serves the west half. A guard closes the unused half.
    if(h===garageLandings[2]&&z>first-outerMargin&&x>center-outerMargin)return null;
    return h;
   }
  }
  return undefined;
 }
 // The space under the higher treads stays open at ground level. Only the
 // lowest run takes up ground-floor headroom as it rises from the entrance.
 const westLane=x<=center;
 for(const run of flights){
  if((run.w===west)!==westLane)continue;
  const t=(z-run.start)/(run.end-run.start),h=tread(run,t);
  if(Math.abs(previous-h)<stepReach){
   if(x<run.w+outerMargin||x>run.e-outerMargin)return null;
   return h;
  }
  if(run.low===0&&Math.abs(previous)<stepReach&&h<2.15)return null;
 }
 return previous>.30?null:undefined;
}

export function buildNorthGarageStairs({slab,panel,box,beam,material,curb,white,metal,gold,iron,sign}){
 const stringer=material('North stairs stringers',0x52645c,{roughness:.72});
 function rail(x,z0,h0,z1,h1){
  for(const [y,r] of [[.98,.056],[.61,.031],[.24,.031]])beam([x,z0],h0+y,[x,z1],h1+y,r,metal,true);
  const panels=Math.ceil(Math.abs(z1-z0)/4.6);
  for(let j=0;j<=panels;j++){
   const t=j/panels;
   box([x,z0+(z1-z0)*t],h0+(h1-h0)*t+.48,.044,.97,.044,metal);
  }
 }
 for(const run of flights){
  for(let i=0;i<run.count;i++){
   const a=run.start+(run.end-run.start)*i/run.count,b=run.start+(run.end-run.start)*(i+1)/run.count;
   const h=run.low+(i+1)*run.riser;
   slab([run.w,Math.min(a,b),run.e,Math.max(a,b)],h,run.riser+.07,curb);
   panel([run.w+.12,a],[run.e-.12,a],h-.016,.032,.025,(i===0||i===run.count-1)?gold:iron);
  }
  for(const x of [run.w+.15,run.e-.15]){
   beam([x,run.start],run.low-.15,[x,run.end],run.high-.15,.23,stringer,true);
   rail(x,run.start,run.low,run.end,run.high);
  }
 }
 for(const [edge,landing,levels] of [[garageDoor,first,garageLandings],[mallDoor,last,mallLandings]]){
  for(const h of levels){
   slab([west,Math.min(edge,landing),east,Math.max(edge,landing)],h,.23,curb);
   for(const x of [west+.15,east-.15])rail(x,edge,h,landing,h);
   panel([west,landing],[east,landing],h-.18,.12,.16,white);
  }
 }
 // Edge of the last landing faces an open stairwell beside its top tread.
 for(const y of [.25,.61,.98])panel([center+.12,first],[east-.15,first],4*garageDeckRise+y,.045,.045,metal);
 for(const x of [center+.15,east-.15])box([x,first],4*garageDeckRise+.48,.045,.97,.045,metal);
 for(const z of [first+.5,last-.5]){
  const h=z===first+.5?4*garageDeckRise:2*mallFloorRise;
  for(const x of [west+.45,east-.45])box([x,z],h/2,.24,h,.28,white);
 }
 for(const [i,deck] of stairDecks.entries()){
  const h=garageLandings[i];
  sign([west-14,garageDoor+.60],[west-1.9,garageDoor+.60],h+.37,.45,'PARKING  N'+(deck+1),7);
 }
}

export function buildMayGallery({slab,panel,box,sign,white,tiles,buff,bronze,glow},bounds,ceiling){
 const [mw,mn,me,ms]=bounds,{west:lo,east:hi,bend}=mayGallery;
 const roof=3*mallFloorRise;
 // The two upper concourses pass through the earlier solid anchor volume.
 for(const section of [[mw,mn,lo,ms],[hi,bend,me,ms],[east,mn,me,bend]])
  slab(section,roof,roof-ceiling,white);
 for(let f=1;f<=3;f++){
  const h=f*mallFloorRise,thickness=f===1?h-ceiling:.27;
  for(const r of [[lo,mn,east,bend],[lo,bend,hi,ms]])slab(r,h,thickness,f===3?white:tiles);
  if(f===3)continue;
  panel([lo,mn],[west,mn],h+mallFloorRise/2,mallFloorRise,.18,buff);
  for(const x of [lo+.50,hi-.50]){
   panel([x,bend+1],[x,ms-1],h+.035,.018,.055,bronze);
   for(let z=bend+9;z<ms;z+=14)box([x,z],h+2.0,.045,2.36,1.7,buff);
  }
  for(let z=bend+6;z<ms;z+=21){
   box([(lo+hi)/2,z],h+mallFloorRise-.34,1.54,.055,.32,glow);
  }
  sign([lo+2,mn+.44],[hi-1,mn+.44],h+2.28,.46,'PARKING  →',7);
  for(const x of [west,east])box([x,mn],h+1.73,.18,3.46,.22,bronze);
  panel([west,mn],[east,mn],h+3.51,.20,.26,bronze);
  sign([west+.50,mn+.46],[east-.50,mn+.46],h+3.51,.19,'NORTH PARKING  •  STAIRS',7);
  sign([east-.50,mn-.46],[west+.50,mn-.46],h+3.51,.19,'MALL  •  LEVEL '+(f+1),7);
 }
}
