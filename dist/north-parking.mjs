import {garageDeckRise,mayGallery,northStair,stairDecks,buildMayGallery,buildNorthGarageStairs} from './north-garage-stairs.mjs';
// The rear arrival is interpretive. Coordinates follow the mall tracing grid.
export const northGarageBounds = [-49,-149,238,-80];
export const mayBounds = [-17,-49,215,57];
export const mayDoor = [mayGallery.west,mayGallery.east];
const [west,north,east,south] = northGarageBounds;
const [mw,mn,me,ms] = mayBounds;
const [left,right] = mayDoor;
const deckRise = garageDeckRise;
const deckCount = 5;
const garageRamp = {start:-5,end:90,north:-110,south:-87};
export const northRoofLaunch = {start:200,lip:east,north:-129,south:-107,roof:(deckCount-1)*deckRise,lift:1.55};
const rampFraction = x=>(x-garageRamp.start)/(garageRamp.end-garageRamp.start);
const launchFraction = x=>(x-northRoofLaunch.start)/(northRoofLaunch.lip-northRoofLaunch.start);

const mayWalls = [
 [[mw,mn],[left,mn]],[[right,mn],[northStair.west,mn]],[[northStair.east,mn],[me,mn]],
 [[mw,mn],[mw,ms]],[[me,mn],[me,ms]],
 [[mw,ms],[0,ms]]
]; // The mall perimeter supplies the remaining south wall.
const garageWalls = [
 [[west,north],[east,north]],[[west,north],[west,-128]],[[west,-106],[west,south]],
 [[east,north],[east,-127]],[[east,-110],[east,south]]
];
const garageCols = [-44,4,52,99,137,185,233].flatMap(x=>[-144,-85].map(z=>[x,z]));
const fixtures = [23,61,88,145,174].flatMap(x=>[-21,18,44].map(z=>[x,z]));
const doorPosts = [[105,-52],[127,-52],[105,-77],[127,-77]];
const lightPosts = [[-19,-55],[188,-55]];
const stallStarts = [-39,133];
const parkingRows = [-137,-93];
export const northParkedCars = [
 [-34,-137,1],[-14,-137,2],[26,-137,0],[66,-137,3],[148,-137,2],[178,-137,1],
 [208,-137,3],[-35,-93,3],[46,-137,1],[86,-137,0],[158,-93,2],[198,-93,0]
].map(([x,z,tint],i)=>({p:[x,z],angle:i%3===1?Math.PI/2:-Math.PI/2,tint}));
for(const [deck,x,tint] of [[1,151,1],[2,175,0],[3,151,2],[4,175,3]]){
 northParkedCars.push({p:[x,-138],angle:-Math.PI/2,tint,y:deck*deckRise});
}
export const northParkingPlaces = [
 {id:'north-garage-stairs',name:'North garage stairs',level:0,p:[212,-62],target:[154,-65],pitch:.24,fov:68,outdoor:true},
 {id:'north-garage-landing',name:'North garage stairs · Level 3 landing',level:2,p:[151,-50.4],target:[151,-89],pitch:-.07,fov:74,outdoor:true},
 {id:'north-parking',name:'North parking garage',level:0,p:[211,-66],target:[126,-92],pitch:.07,outdoor:true},
 {id:'may-north-entrance',name:'May Co. north entrance',level:0,p:[115,-76],target:[116,-42],pitch:.105,outdoor:true}
];
const overlaps=(x,z,[a,b],rx,rz)=>Math.abs(x-a)<rx&&Math.abs(z-b)<rz;
export function northArrivalBlocked(x,z,nearSegment){
 if(x<west-2||x>east+2||z<north-2||z>ms+2)return false;
 return garageWalls.some(w=>nearSegment(x,z,w,1.35))
  || mayWalls.some(w=>nearSegment(x,z,w,1.05))
  || garageCols.some(p=>overlaps(x,z,p,1.65,1.65))
  || fixtures.some(p=>overlaps(x,z,p,3.95,5.35))
  || doorPosts.some(p=>overlaps(x,z,p,1.06,1.06))
  || lightPosts.some(p=>overlaps(x,z,p,1.5,1.5));
}

// Return the closest connected deck or ramp. Columns and edge guards apply to both
// walkers and cars. The caller handles parked cars at their current positions.
export function northGarageHeight(x,z,previous,{vehicle=false}={}){
 const margin=1.35;
 if(x<west-margin||x>east+margin||z<north-margin||z>south+margin)return undefined;
 const level=Math.round(previous/deckRise);
 const onGround=Math.abs(previous)<.38;
 const atLevel=level>=0&&level<deckCount&&Math.abs(previous-level*deckRise)<.38;
 const launch=northRoofLaunch;
 const atLaunch=x>=launch.start&&z>=launch.north&&z<=launch.south&&previous>launch.roof-.38;
 if(x>east&&atLaunch)return undefined;
 const westGate=onGround&&z>=-128+margin&&z<=-106-margin;
 const eastGate=onGround&&z>=-127+margin&&z<=-110-margin;
 if(!vehicle&&(z<north+margin || (z>south-margin&&!onGround) || (x<west+margin&&!westGate)
   || (x>east-margin&&!eastGate&&!atLaunch)))return null;
 if(x<west||x>east||z>south)return undefined;
 if(previous<launch.roof-.38&&garageCols.some(p=>overlaps(x,z,p,1.65,1.65)))return null;
 if(atLaunch){
  if(!vehicle&&(z<launch.north+.7||z>launch.south-.7))return null;
  const h=launch.roof+launchFraction(x)*launch.lift;
  return Math.abs(h-previous)<.38?h:null;
 }
 const ramp=garageRamp;
 if(x>=ramp.start&&x<=ramp.end&&z>=ramp.north-.55&&z<=ramp.south+.55){
  const fraction=rampFraction(x),slope=fraction*deckRise;
  // There is room to walk or park beneath the high end of the first flight.
  if(onGround&&slope>=2.28)return 0;
  if(!vehicle&&(z<=ramp.north+.55||z>=ramp.south-.55))return null;
  const flight=Math.round((previous-slope)/deckRise);
  const h=flight*deckRise+slope;
  return flight>=0&&flight<deckCount-1&&Math.abs(h-previous)<.38?h:null;
 }
 return atLevel?level*deckRise:null;
}

export function buildNorthArrival(id,{slab,box,panel,cylinder,lettering,sign,signboard,at,quad,beam,material,white,buff,curb,iron,
 asphalt,paint,gold,glow,bronze,smoked,wood,tiles,cream,metal,rise}){
 if(id==='north-garage'){
  slab([west,north,east,mn],.003,.012,asphalt);
  // The east gate and rooftop landing share a paved return to Camarillo and Sepulveda.
  slab([east,-142,463,-91],.003,.012,asphalt);
  slab([255,-158,290,-142],.003,.012,asphalt);
  const line=(a,b,ink=paint,thick=.082)=>panel(a,b,.014,.012,thick,ink);
  for(const start of stallStarts){
   const count=start<0?14:10;
   for(let i=0;i<=count;i++){
    const x=start+i*10;
    for(const z of parkingRows){
     if(z===-93&&x>=garageRamp.start&&x<=garageRamp.end)continue;
     line([x,z-9],[x,z+9]);
    }
   }
   for(const z of [-146,-84])line([start,z],[start+count*10,z]);
  }
  // A pedestrian lane and two zebra crossings at the car aisle and the loading drive.
  for(const x of [left,right])line([x,-146],[x,-49],gold,.11);
  for(const [a,b] of [[-127,-104],[-77,-53]])
   for(let z=a;z<b;z+=3.4)line([left+.6,z],[right-.6,z],paint,.42);
  for(let x=west+4;x<east-4;x+=19){
   if(x<left-10||x>right+2)line([x,-65],[x+8,-65],gold);
  }
  for(const [a,b] of garageWalls)panel(a,b,.53,1.06,.39,buff);
  for(const p of garageCols){
   box(p,5.83,.63,11.66,.63,curb);
   box(p,.87,.65,.25,.65,gold);
  }
  const ramp=garageRamp,launch=northRoofLaunch;
  // Up-facing winding in the world's x/z grid. Draw the underside as well so the
  // ramps are visible from the floor below. Both faces share the static batches.
  function incline(x0,x1,z0,z1,y0,y1){
   const a=[x0,z0],b=[x0,z1],c=[x1,z1],d=[x1,z0],depth=.19;
   quad([at(a,y0),at(b,y0),at(c,y1),at(d,y1)],curb);
   quad([at(d,y1-depth),at(c,y1-depth),at(b,y0-depth),at(a,y0-depth)],buff);
   for(const z of [z0,z1]){
    beam([x0,z],y0+.08,[x1,z],y1+.08,.18,gold,true);
    beam([x0,z],y0+.43,[x1,z],y1+.43,.08,iron,true);
    for(const t of [0,.25,.5,.75,1])box([x0+t*(x1-x0),z],y0+t*(y1-y0)+.24,.075,.50,.075,iron);
   }
  }
  for(let level=0;level<deckCount;level++){
   const h=level*deckRise,roof=level===deckCount-1;
   if(level){
    for(const bounds of [[west,north,east,ramp.north],[west,ramp.south,east,south],
      [west,ramp.north,ramp.start,ramp.south],[ramp.end,ramp.north,east,ramp.south]])slab(bounds,h,.26,curb);
    panel([west,north],[east,north],h+.33,.68,.24,white);
    const openings=stairDecks.includes(level)?[[west,northStair.west],[northStair.east,east]]:[[west,east]];
    for(const [a,b] of openings)panel([a,south],[b,south],h+.33,.68,.24,white);
    panel([west,north],[west,south],h+.33,.68,.24,white);
    if(roof){
     panel([east,north],[east,launch.north],h+.33,.68,.24,white);
     panel([east,launch.south],[east,south],h+.33,.68,.24,white);
    }else panel([east,north],[east,south],h+.33,.68,.24,white);
    for(const z of [ramp.north,ramp.south]){
     panel([ramp.start,z],[ramp.end,z],h+.31,.63,.17,buff);
     panel([ramp.start,z],[ramp.end,z],h+.64,.045,.19,gold);
    }
    for(let x=-33;x<east-6;x+=12){
     panel([x,north+2],[x,north+13],h+.009,.014,.076,paint);
    }
   }
   if(!roof){
    incline(ramp.start,ramp.end,ramp.north,ramp.south,h,h+deckRise);
    const middle=(ramp.north+ramp.south)/2;
    for(let x=ramp.start+5;x<ramp.end-3;x+=15){
     beam([x,middle],h+rampFraction(x)*deckRise+.012,
       [x+5,middle],h+rampFraction(x+5)*deckRise+.012,.065,paint,true);
    }
   }
   if(level>0){
    sign([30,north+.8],[50,north+.8],h+.40,.49,roof?'ROOF PARKING':`N${level+1}  •  PARKING`,7);
   }
  }
  incline(launch.start,launch.lip,launch.north,launch.south,launch.roof,launch.roof+launch.lift);
  const midZ=(launch.north+launch.south)/2;
  for(let x=launch.start+4;x<launch.lip-4;x+=8){
   const y=launch.roof+launchFraction(x)*launch.lift+.026;
   const yTip=launch.roof+launchFraction(x+3)*launch.lift+.026;
   for(const dz of [-5.4,5.4])beam([x,midZ+dz],y,[x+3,midZ],yTip,.14,gold,true);
  }
  const launchSignZ=launch.north-2;
  for(const x of [launch.start-8,launch.start+7])box([x,launchSignZ],launch.roof+.32,.06,.64,.06,iron);
  signboard([launch.start-9,launchSignZ],[launch.start+8,launchSignZ],launch.roof+.75,.46,'EAST LAUNCH  →','←  EAST LAUNCH');
  // Signs are mounted clear of the lane on the uprights, including on the roof.
  for(let level=0;level<deckCount-1;level++){
   const h=level*deckRise;
   const z=ramp.north-.40;
   for(const x of [ramp.start-3,ramp.start+14])box([x,z],h+.39,.06,.78,.06,iron);
   signboard([ramp.start-4,z],[ramp.start+15,z],h+.85,.46,'UP RAMP  →','←  UP RAMP');
   if(level){
    // Painted arrows continue the loop to the next uphill flight.
    const arrows=[[101,-114,0,-1],[63,-127,-1,0],[-12,-127,-1,0],[-26,-113,0,1]];
    for(const [x,az,dx,dz] of arrows){
     const tip=[x+4*dx,az+4*dz];
     panel([x-4*dx,az-4*dz],tip,h+.018,.022,.13,gold);
     for(const side of [-2.2,2.2])panel([x+side*dz,az-side*dx],tip,h+.018,.022,.13,gold);
    }
   }
  }
  for(let x=east+14;x<455;x+=22)line([x,-112],[x+9,-112],gold,.09);
  for(const x of [-19,38,84,116,167,212]){
   for(const z of [-134,-116,-91]){
    if(x>=ramp.start-4&&x<=ramp.end+4&&z>=ramp.north&&z<=ramp.south)continue;
    box([x,z],2.735,1.80,.07,.26,iron);
    box([x,z],2.675,1.65,.05,.16,glow);
   }
  }
  const parkInk={ink:'#fff9dc',paper:'#304d4d',face:'bold 84px Arial'};
  lettering([103,south+.55],[129,south+.55],3.20,.70,'NORTH PARKING',parkInk);
  box([116,south-.33],2.43,8.74,.53,.16,iron);
  for(const x of [105,127])box([x,south-.33],2.70,.05,.10,.05,bronze);
  lettering([130,south-.65],[102,south-.65],2.43,.52,'↑  MAY CO. / MALL',parkInk);
  box([(left+right+45)/2,north+.45],1.82,12.75,.71,.13,iron);
  for(const x of [122,155])box([x,north+.45],2.43,.06,.55,.06,bronze);
  lettering([left+10,north+.8],[right+35,north+.8],1.82,.71,'N1   •   EXIT →',parkInk);
  for(const p of doorPosts){
   cylinder(p,.41,.13,.82,gold);cylinder(p,.66,.131,.095,iron);
  }
  for(const [x,z] of lightPosts){
   cylinder([x,z],.23,.28,.46,curb);cylinder([x,z],2.93,.089,5.43,metal);
   panel([x,z],[x,z-5],5.59,.14,.12,bronze);box([x,z-5],5.51,.56,.17,.76,iron);
   box([x,z-5],5.40,.50,.07,.68,glow);
  }
  buildNorthGarageStairs({slab,panel,box,beam,material,curb,white,metal,gold,iron,sign});
  return;
 }
 const ceiling=4.28;
 buildMayGallery({slab,panel,box,sign,white,tiles,buff,bronze,glow},mayBounds,ceiling);
 slab(mayBounds,.013,.018,tiles);
 for(const [a,b] of mayWalls)panel(a,b,ceiling/2,ceiling,.29,buff);
 const hallFloor=material('May Co. cream terrazzo',0xc8b89f,{roughness:.49});
 slab([102,mn,130,ms],.024,.014,hallFloor);
 for(const x of [103,129])panel([x,mn],[x,ms],.036,.01,.055,bronze);
 for(const p of fixtures){
  box(p,.455,2.12,.91,2.93,wood);
  box(p,1.005,2.12,.19,2.93,smoked);
  box(p,1.124,2.18,.055,3.0,buff);
  for(const dx of [-1.5,1.5])box([p[0]+dx,p[1]],1.235,.53,.16,.98,cream);
 }
 for(const x of [31,86,116,146,183])for(const z of [-34,-6,25,48]){
  box([x,z],ceiling-.04,2.04,.10,.57,bronze);
  box([x,z],ceiling-.10,1.92,.04,.47,glow);
 }
 for(const z of [mn,ms]){
  for(const x of [left-.55,right+.55]){
   box([x,z],1.65,.23,3.3,.39,bronze);
   box([x,z],.79,.25,.06,.45,gold);
  }
  panel([left-.8,z],[right+.8,z],3.26,.18,.41,bronze);
 }
 // Set the glazing on the open north face just forward of its envelope.
 for(const [x0,x1] of [[71,left-1],[right+1,northStair.west-1]]){
  panel([x0,mn-.57],[x1,mn-.57],1.52,2.53,.08,smoked);
  for(let x=x0;x<x1;x+=8)panel([x,mn-.73],[x+.45,mn-.73],1.51,2.60,.065,bronze);
  panel([x0,mn-.70],[x1,mn-.70],.86,.064,.11,bronze);
 }
 slab([68,mn-5,164,mn+1],3.60,.24,white);
 lettering([142,mn-.60],[91,mn-.60],5.83,2.18,'May Co.',{ink:'#42352a',face:'italic bold 102px Georgia',wordWidth:.78});
 const guide={ink:'#fff4d7',paper:'#554239',face:'bold 79px Arial'};
 lettering([128,mn-5.3],[104,mn-5.3],3.51,.43,'MALL ENTRANCE',guide);
 lettering([104,ms+.78],[128,ms+.78],3.32,.52,'MAY CO.  /  PARKING',{...guide,anchor:{brand:'may',caption:'PARKING'}});
 lettering([128,ms-.78],[104,ms-.78],3.32,.54,'GALLERIA  ↑',guide);
 lettering([104,mn+.84],[128,mn+.84],3.31,.50,'NORTH PARKING  ↑',guide);
 lettering([northStair.west,mn+.84],[northStair.east,mn+.84],3.12,.43,'PARKING STAIRS  ↑',guide);
}
