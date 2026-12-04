// The rear arrival is interpretive. Coordinates follow the mall tracing grid.
export const northGarageBounds = [-49,-149,238,-80];
export const mayBounds = [-17,-49,215,57];
export const mayDoor = [108,124];
const [west,north,east,south] = northGarageBounds;
const [mw,mn,me,ms] = mayBounds;
const [left,right] = mayDoor;
const mayWalls = [
 [[mw,mn],[left,mn]],[[right,mn],[me,mn]],[[mw,mn],[mw,ms]],[[me,mn],[me,ms]],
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
 [-34,-137,1],[-14,-137,2],[26,-137,0],[66,-137,3],[138,-137,2],[178,-137,1],
 [208,-137,3],[-14,-93,3],[46,-93,1],[76,-93,0],[158,-93,2],[198,-93,0]
].map(([x,z,tint],i)=>({p:[x,z],angle:i%3===1?Math.PI/2:-Math.PI/2,tint}));
export const northParkingPlaces = [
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

export function buildNorthArrival(id,{slab,box,panel,cylinder,lettering,material,white,buff,curb,iron,
 asphalt,paint,gold,glow,bronze,smoked,wood,tiles,cream,metal,rise}){
 if(id==='north-garage'){
  slab([west,north,east,mn],.003,.012,asphalt);
  const line=(a,b,ink=paint,thick=.082)=>panel(a,b,.014,.012,thick,ink);
  for(const start of stallStarts){
   const count=start<0?14:10;
   for(let i=0;i<=count;i++){
    const x=start+i*10;
    for(const z of parkingRows)line([x,z-9],[x,z+9]);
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
  const deck=2.91;
  for(let level=1;level<5;level++){
   const h=level*deck;
   slab(northGarageBounds,h,.26,curb);
   for(const z of [north,south])panel([west,z],[east,z],h+.33,.68,.24,white);
   for(const x of [west,east])panel([x,north],[x,south],h+.33,.68,.24,white);
  }
  for(const x of [-19,38,84,116,167,212]){
   for(const z of [-134,-116,-91]){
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
  return;
 }
 // May Co. keeps its original upper mass. Both ends of the public ground floor are open.
 const ceiling=4.28,roof=3*rise;
 slab(mayBounds,roof,roof-ceiling,white);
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
 for(const [x0,x1] of [[71,left-1],[right+1,161]]){
  panel([x0,mn-.57],[x1,mn-.57],1.52,2.53,.08,smoked);
  for(let x=x0;x<x1;x+=8)panel([x,mn-.73],[x+.45,mn-.73],1.51,2.60,.065,bronze);
  panel([x0,mn-.70],[x1,mn-.70],.86,.064,.11,bronze);
 }
 slab([68,mn-5,164,mn+1],3.60,.24,white);
 lettering([142,mn-.60],[91,mn-.60],5.83,2.18,'May Co.',{ink:'#42352a',face:'italic bold 102px Georgia',wordWidth:.78});
 const guide={ink:'#fff4d7',paper:'#554239',face:'bold 79px Arial'};
 lettering([128,mn-5.3],[104,mn-5.3],3.51,.43,'MALL ENTRANCE',guide);
 lettering([104,ms+.78],[128,ms+.78],3.32,.52,'MAY CO.  /  PARKING',guide);
 lettering([128,ms-.78],[104,ms-.78],3.32,.54,'GALLERIA  ↑',guide);
 lettering([104,mn+.84],[128,mn+.84],3.31,.50,'NORTH PARKING  ↑',guide);
}
