import {protectorStop,protectorBlocks} from './protector-display.mjs';
import {roofWalkHeight,roofAccess,roofSkylight} from './roof-walk.mjs';
import {boothView,boothFurniture} from './window-booth.mjs';
import {makeAuditoriumPlan} from './auditorium.mjs';
import {mayDoor,northGarageHeight} from './north-parking.mjs';
import {northLinkHeight,mallFloorRise} from './north-garage-stairs.mjs';
import {robinsonsStairHeight} from './robinsons-stairs-plan.mjs';
import {lowerPlazaHeight,lowerPlaces,onParkingDrive,lowerParking} from './lower-plaza-plan.mjs';
import {historyWallStop} from './history-wall.mjs';
import {arcadeGamesForEra} from './arcade-art.mjs';
import {retailTenantName} from './retail-tenants.mjs';
import {districtHeight,nearSegment,streetPlaces,inRect,pointInOutline,gridMetres} from './district-plan.mjs';
import {worldDamage} from './world-damage.mjs';
import {vehicleRamp} from './vehicle-ramp-plan.mjs';
import {barrysCarBlocked} from './barrys-cars-plan.mjs';
import {freewayHeight} from './freeway-plan.mjs';
import {regionalRoadHeight} from './regional-roads-plan.mjs';
import {basinHeightAt} from './sepulveda-basin-plan.mjs';
import {foodCourtBlocked} from './food-court-plan.mjs';
import {renovatedFoodBlocks,renovatedFoodCourtViews,renovatedNorthRetail,renovatedArcadePlacement} from './renovated-food-court-plan.mjs';
// Plan coordinates are a normalized tracing grid. North is decreasing z.
// The retail directory is diagrammatic. Metres and elevations are estimates.
export const SCALE = gridMetres;
export const RISE = mallFloorRise;
export const world = ([x,z]) => [(x-150)*SCALE,(z-195)*SCALE];
export const grid = ([x,z]) => [x/SCALE+150,z/SCALE+195];
export const outer = [
 [[0,57],[215,57],[238,80],[238,146],[301,146],[301,380],[280,380],[280,425],[128,425],[128,402],[120,402],[84,260],[60,260]],
 [[0,57],[214,57],[240,83],[240,153],[251,167],[251,188],[272,193],[284,218],[284,429],[132,429],[132,407],[101,407]],
 [[0,57],[214,57],[239,82],[239,148],[282,192],[282,427],[109,427],[109,399],[98,399]]
];
// Both the visible perimeter and collision use these exact door openings.
export const mallWalls=outer.map((loop,f)=>loop.flatMap((a,i)=>{
 const b=loop[(i+1)%loop.length];
 if(i===0)return [[a,[mayDoor[0],57]],[[mayDoor[1],57],b]];
 if(f===0 && i===7)return [[a,[213,425]],[[187,425],b]];
 if(f===1 && i===6)return [[a,[274.4,198]],[[280.16,210],b]];
 return [[a,b]];
}));
const suites = {
 "350": "Pacific Four Theaters",
 "144": "Comic City",
 "106": "KB Toys",
 "279": "Metropolis Clothing",
 "352": "The Chipyard",
 "245": "Kirwin's Restaurant and Bar",
 "251": "McDonald’s",
 "258": "The Winner",
 "309": "Buccaneer Smoke Shop",
 "215": "California Sportsman",
 "368": "Eyeglasses by Dr. Mast",
 "223": "Merlo’s Cutlery",
 "383": "Michal's Toys",
 "169": "O'Malley's Rowers",
 "149": "Ritz Camera",
 "337": "Time-Out",
 "364": "Vince's Pets",
 "214": "Western Luggage",
 "250": "G.H.Q. for Men",
 "372": "Mon Marte",
 "154": "Richman Bros.",
 "201": "La Mariee",
 "162": "Leather Bound",
 "312": "Loco Shirts",
 "133": "Miller's Outpost",
 "310": "Motherhood Maternity",
 "314": "National Uniform",
 "205": "Simply Italian",
 "329": "The Gap",
 "226": "Casual Corner",
 "206": "Clothes for Eve",
 "145": "Contempo Casuals",
 "230": "Judy's",
 "207": "Land & Sea",
 "283": "Lane Bryant",
 "138": "Limited",
 "118": "Limited",
 "127": "MGA",
 "229": "Pappagallo",
 "101": "Private Moments",
 "122": "Sandy Lane",
 "104": "Seline",
 "295": "Whip Cream",
 "130": "Windsor Fashion",
 "121": "B. Dalton Bookseller",
 "270": "Carousel Gifts",
 "225": "Crabtree & Evelyn",
 "384": "Cute Things",
 "354": "Donna's Hallmark",
 "153": "Farr’s Hallmark",
 "182": "Gallery 10",
 "113": "Heaven",
 "202": "Howick's Fine Gifts",
 "109": "Incredible Machine",
 "356": "Music Box & Clock Shoppe",
 "308": "Very, Very Best",
 "242": "Baldwin Piano",
 "125": "Licorice Pizza",
 "380": "Radio Shack",
 "313": "Video Concepts",
 "234": "C.H. Baker",
 "246": "Cherokee",
 "219": "Connie Shoes",
 "264": "Jay Jordan",
 "137": "Joyce Selby",
 "275": "Malings",
 "267": "Naturalizer West",
 "222": "Red Cross Shoes",
 "114": "Foot Locker",
 "110": "Lady Foot Locker",
 "325": "Second Sole",
 "317": "Gallenkamp",
 "170": "Kinney's Shoes",
 "379": "Stride Rite",
 "210": "Thom McAn",
 "141": "Helen Grace Chocolates",
 "271": "House of Almonds",
 "287": "Thee Imitator",
 "363": "Amir's Falafel",
 "365": "Chinese Little Eating Place",
 "369": "Hot Dog on a Stick",
 "357": "Kaboby",
 "359": "Mexican Dan's",
 "367": "New York Deli",
 "343": "Orange Julius",
 "335": "Papa's Famous Hot Dogs",
 "355": "Perry's Pizza",
 "333": "Potatoes, Potatoes",
 "331": "Pretzels with Cheese",
 "341": "Sandwiches Unlimited",
 "353": "Swensen's Ice Cream",
 "371": "Thai Pavilion",
 "375": "Sam Goody Records",
 "361": "Yanagi Sushi",
 "150": "Earringtree",
 "360": "Elza Jewelers",
 "322": "Kay Jewelers",
 "238": "Software Etc.",
 "146": "Schaffer & Sons",
 "126": "Slavick's Jewelers",
 "233": "Weisfield's",
 "263": "Florsheim Shoes",
 "142": "Regal Shoes",
 "211": "Casual Gourmet",
 "376": "Delicious Furniture",
 "165": "Eastman West",
 "306": "Frost Art",
 "117": "Home Shop",
 "218": "Martin Lawrence Galleries",
 "178": "R B Furniture",
 "129": "Galleria Fitness Center",
 "254": "General Nutrition Center",
 "259": "Great Earth Vitamins",
 "237": "Great Expectations",
 "157": "Hoffman Barber & Beauty Supply",
 "391": "Sunglass Hut",
 "392": "Things Remembered",
 "399": "Rest Rooms"
};
// Documented early tenants and later recollections have separate identities.
// The source notes in retail-tenants distinguish exact bays from nearby memories.
export const suiteName=(id,finish='photo')=>retailTenantName(id,suites[id]||'',finish);
export function placeName(place,finish='photo'){
 if(place.suite)return (place.shopInterior?'Inside ':'')+suiteName(place.suite,finish);
 const era=finish==='brick'?'1980s':'1990s';
 if(place.id==='arcade')return 'Time-Out · '+era+' arcade';
 if(place.id==='arcade-floor')return 'Inside Time-Out · '+era;
 if(place.id==='arcade-favorites')return 'Time-Out · '+era+' multiplayer';
 if(place.id==='arcade-fighters')return 'Time-Out · '+era+(finish==='brick'?' action games':' fighting games');
 if(place.id==='canyon-flight')return 'Time-Out · '+(finish==='brick'?'Felix the Cat pinball':'Thunder Blade');
 return place.name;
}
// Each row lists its public frontage in walking order, then the back boundary.
// Breaks in a frontage are retained even where the next suite changes angle.
const block=(front,back,ids,signFaces)=>({front,poly:[...front,...back],ids,...(signFaces?{signFaces}:{})});
// Pacific Four and Kay share this corner on the atrium walk in the 1981 top-level sketch.
const kayCorner=[138,239],kayRear=[137,370];
export const blocks=[
 [
 block([[56,64],[93,64],[105,81],[105,101],[105,121],[105,142],[105,166],[114,177],[128,195],[128,213]],[[73,213],[73,196],[48,196],[17,83],[56,83]],[182,178,170,162,154,162,150,146,142]),
 // Jared's southwest rotation keeps stable tenant identities and every shell edge:
 // Foot Locker takes Limited's diagonal bay, KB takes Foot Locker's atrium-facing
 // bay, and Limited keeps a storefront in KB's former east-facing bay.
 block([[128,216],[128,228],[149,253],[149,262],[164,279],[180,299],[192,310],[192,326],[192,341],[192,355],[185,364],[185,371]],[[122,371],[91,258],[65,258],[50,204],[72,204],[72,219]],[138,130,126,122,114,106,118,110,104,102,102]),
 block([[129,65],[129,83],[129,102],[129,121],[129,141],[138,154],[151,169],[166,187],[178,200],[187,197],[221,156]],[[229,152],[229,83],[217,68]],[169,165,157,153,149,145,144,141,141,141],{141:7}),
 block([[236,155],[213,181],[194,203],[208,219],[208,238],[208,258],[208,280],[208,297],[215,305],[215,326],[215,350],[221,361],[221,369]],[[293,369],[293,155]],[129,129,133,127,125,121,117,113,109,105,105,101],{129:0,133:2})
 ],[
 block([[26,71],[91,71],[107,87],[107,106],[107,124],[107,139],[101,148],[101,160],[101,174],[101,188],[115,205],[121,218]],[[94,218],[94,188],[60,188],[60,201],[49,201],[19,94],[26,92]],[270,264,260,258,256,254,250,246,242,238,234]),
 block([[74,226],[121,226],[138,246],[150,260],[160,272],[174,284],[174,303],[174,324],[174,344],[181,355],[184,378]],[[103,378],[53,208],[74,208]],[380,380,226,222,218,215,214,210,206,202],{380:1}),
 block([[129,71],[129,91],[129,111],[129,126],[132,140],[145,152],[157,167],[170,182],[187,200]],[[197,202],[197,130],[237,130],[237,91],[218,71]],[295,291,289,283,279,275,267,263]),
 block([[202,201],[218,201],[238,201],[250,190],[250,170]],[[240,156],[240,135],[205,135]],[258,251,251,251]),
 block([[235,220],[215,220],[204,234],[204,248],[204,258],[197,268],[197,285],[197,300],[197,320],[197,340],[207,351],[216,363],[216,382]],[[280,382],[280,295],[236,295]],[233,233,229,225,223,219,215,213,211,207,205,201]),
 block([[244,222],[251,217],[261,208],[270,209],[279,222]],[[279,284],[244,284]],[245,245,245,245])
 ],[
 block([[26,64],[93,64],[109,81],[109,101],[109,121],[109,131],[98,144],[98,165],[87,178],[60,178]],[[60,193],[46,193],[17,85],[26,84]],[384,230,376,372,368,368,364,364,364],{364:6}),
 block([[71,217],[91,217],[91,192],[102,180],[109,190],[109,219],[109,231],kayCorner],[kayRear,[99,361],[50,200],[71,200]],[354,354,352,352,352,354,350],{354:5}),
 block([kayCorner,[157,258],[172,275],[172,285],[172,297],[172,309],[172,319],[172,331],[180,343],[180,355],[180,370]],[kayRear],[322,322,318,318,314,312,310,308,306,302]),
 block([[126,61],[126,78],[126,91],[151,91],[173,91],[201,91],[201,86],[219,86],[231,86]],[[212,60]],[383,379,379,379,379,379,379,379]),
 // The supplied east-up food-court plan orders this row from Chipyard to the restrooms.
 // Sam Goody shares its enlarged north frontage with the later mall. The
 // neighboring early Food Park tenants keep their identities in the remaining run.
 block([[126,97],[126,106],[133,115],[166,115],[173,124],[184,124],[195,124],[206,124],[217,114],[230,114]],[[230,92],[207,92],[207,97]],[375,375,375,371,369,367,365,363,399],{375:2}),
 // Yanagi, Mexican Dan's, Kaboby, Perry's, Swensen's, Julius and Sandwiches share this cluster.
 // A wrapping frontage still has one principal sign, chosen on the public seating/passage side.
 block([[230,120],[211,120],[201,133],[201,140],[192,147],[192,159],[201,167],[201,178],[201,193],[224,193],[231,200],[238,196],[254,180]],[[226,149],[221,149],[221,135],[230,135]],[361,361,361,359,357,357,355,353,343,341,341,341],{361:1,357:4}),
 // The island's rear/service edges are walls, not additional restaurant fronts.
 block([[201,215],[213,215],[224,215],[230,211],[236,216]],[[236,240],[216,240],[201,240]],[331,333,335,335],{335:2}),
 block([[230,211],[230,204],[237,204],[255,185],[260,185]],[[270,196],[270,240],[237,240],[237,215]],[337,337,337,337]),
 block([[201,241],[201,252],[192,263],[192,280],[192,294],[192,308],[192,322],[192,330],[202,342],[216,355],[216,369]],[[265,369],[265,350],[271,350],[271,241]],[329,329,325,321,317,313,313,306,305,301])
 ]
];
// Interpretive compact shops occupy the former blind pocket south of the
// Vince's / Chipyard alcove. These IDs are implementation identities, not
// recovered directory suite numbers. The north alcove and its phone remain open.
export const westAlcoveShops=block([[71,200],[81,200],[91,200]],[[91,217],[71,217]],[391,392]);
blocks[2].push(westAlcoveShops);
export const arcade = blocks[2][7];
const renovatedArcade={...arcade,id:'renovated-time-out',level:2,finish:'photo',renovatedArcade:true,
 front:arcade.front.map(renovatedArcadePlacement.point),poly:arcade.poly.map(renovatedArcadePlacement.point)};
export const isArcadeBlock=b=>b===arcade||b===renovatedArcade;
// The renovated north arcade and perimeter food banks release the old arcade
// and stall islands to one broad central dining room beside the atrium.
const renovatedBlocks=[blocks[0],blocks[1],[...blocks[2].slice(0,3),renovatedNorthRetail,...renovatedFoodBlocks,renovatedArcade,blocks[2][8],westAlcoveShops]];
export const blocksForEra=(finish='photo')=>finish==='brick'?blocks:renovatedBlocks;
const arcadeViewIds=new Set(['arcade','arcade-floor','arcade-favorites','arcade-fighters','canyon-flight']);
export function placeForEra(place,finish='photo'){
 if(!place)return place;
 const view=place.eraOverrides?.[finish]??place.eraViews?.[finish]??(finish==='photo'?renovatedFoodCourtViews[place.id]:null);
 if(view)return {...place,...view};
 if(arcadeViewIds.has(place.id)){
  // Directory and hash navigation may resolve an already resolved view.
  // Always transform the canonical bookmark so a second resolution is stable.
  const source=places.find(p=>p.id===place.id)??place;
  const point=finish==='photo'?renovatedArcadePlacement.point:p=>p;
  return {...place,p:point(source.p),...(source.target?{target:point(source.target)}:{})};
 }
 return place;
}
export function foodCourtFace(id,finish='photo'){
 const b=blocksForEra(finish)[2].find(b=>b.ids.includes(id));
 if(!b)return undefined;
 const i=b.signFaces?.[id]??b.ids.reduce((best,suite,index)=>{
  if(suite!==id)return best;
  const length=j=>Math.hypot(b.front[j+1][0]-b.front[j][0],b.front[j+1][1]-b.front[j][1]);
  return best<0||length(index)>length(best)?index:best;
 },-1);
 return {...shopFace(b,i),block:b,index:i};
}
// Both eras keep the same full-size local room layout. The later room is moved
// as a rigid unit, preserving the center bank and both three-metre play aisles.
const westWall=238.6,eastWall=268.4,bankCenter=253.5,bankOffset=1.3;
const westFacing=-Math.PI/2,eastFacing=Math.PI/2;
const stationZ=[212.6,218.2,223.8,229.4];
const arcadeWallSlots=[
 ...stationZ.map(z=>({p:[eastWall,z],yaw:westFacing})),
 ...[216.8,231.4,236.0].map(z=>({p:[westWall,z],yaw:eastFacing})),
 ...[245.4,261.6].map(x=>({p:[x,238.4],yaw:Math.PI})),
 {p:[eastWall,206.8],yaw:westFacing},
 {p:[westWall,212.2],yaw:eastFacing},
 {p:[bankCenter,238.4],yaw:Math.PI}
];
const arcadeCenterSlots=[
 ...stationZ.map(z=>({p:[bankCenter-bankOffset,z],yaw:westFacing})),
 ...stationZ.map(z=>({p:[bankCenter+bankOffset,z],yaw:eastFacing}))
];
function makeArcadeCabinets(finish){
 const games=arcadeGamesForEra(finish),wide=games.filter(game=>game.players>2);
 if(games.length!==arcadeWallSlots.length+arcadeCenterSlots.length||wide.length>arcadeCenterSlots.length)
  throw new RangeError('Time-Out needs twenty games with at most eight large multiplayer cabinets.');
 // Fill spare island positions with two-player games, then later single-player
 // selections. This leaves the early classics available for the perimeter.
 const centerGames=[...wide,...games.filter(game=>game.players===2),
  ...games.filter(game=>(game.players||1)===1).reverse()].slice(0,arcadeCenterSlots.length);
 const centerSet=new Set(centerGames),wallGames=games.filter(game=>!centerSet.has(game));
 const fit=(slot,game)=>({...slot,game,width:[.87,1.12,1.37,1.59][(game.players||1)-1]});
 return [...arcadeWallSlots.map((slot,i)=>fit(slot,wallGames[i])),
  ...arcadeCenterSlots.map((slot,i)=>fit(slot,centerGames[i]))];
}
const arcadeLayouts={brick:makeArcadeCabinets('brick'),photo:makeArcadeCabinets('photo').map(c=>
 ({...c,p:renovatedArcadePlacement.point(c.p),yaw:c.yaw+renovatedArcadePlacement.yaw}))};
export const arcadeCabinetsForEra=(finish='photo')=>arcadeLayouts[finish==='brick'?'brick':'photo'];
export const arcadeCabinets=arcadeCabinetsForEra();
export const inside=pointInOutline;
// One frontage definition cuts the same doorway in display glass and collision.
export function shopFace(b,i){
 let a=b.front[i],c=b.front[i+1];
 const d=Math.hypot(c[0]-a[0],c[1]-a[1]),w=d*SCALE;
 let nx=-(c[1]-a[1])/d,nz=(c[0]-a[0])/d;
 if(inside((a[0]+c[0])/2+nx*.15,(a[1]+c[1])/2+nz*.15,b.poly)){
  [a,c]=[c,a];nx=-nx;nz=-nz;
 }
 const point=(u,offset=0)=>[a[0]+(c[0]-a[0])*u+nx*offset/SCALE,a[1]+(c[1]-a[1])*u+nz*offset/SCALE];
 const layout=b.finish==='photo'?renovatedBlocks:blocks;
 const f=b.level??layout.findIndex(rows=>rows.includes(b)),approach=point(.5,.70);
 const open=!isArcadeBlock(b) && w>=3 && inside(...point(.5,-1.45),b.poly) && inside(...approach,outer[f])
  && !layout[f].some(other=>other!==b&&inside(...approach,other.poly));
 // Perry's compact frontage retains a one-metre entry between its serving counters.
 const half=Math.min(.31,(b.ids[i]===355?.50:(b.doorWidths?.[b.ids[i]]??b.doorWidth??2.1)/2)/w);
 const windows=open?[[0,.5-half],[.5+half,1]]:[[0,1]];
 return {point,open,w,windows};
}
// Clearances are in metres. The tapered bays follow the angled directory frontage.
const retailBays=[
 [144,'comic-city',3.05,-3.05,3.05,5.10,5.10],
 // The toy room's taper is mirrored to fit its new diagonal frontage; its
 // width, depth, area, stock and three complete shelf walls are retained.
 [106,'kb-toys',2.18,-.62,2.85,3.95,3.95],
 [114,'foot-locker',2.18,-.58,2.80,3.95,3.95],
 [133,'millers-outpost',3.12,-3.12,3.12,5.20,5.20],
 [238,'software-etc',2.36,-2.36,2.36,5.10,3.30],
 [279,'metropolis-clothing',2.04,-2.04,2.04,4.70,4.70],
 [375,'sam-goody',4.50,-4.50,4.50,4.65,4.65],
 [380,'radio-shack',2.31,-2.31,2.31,4.65,4.65],
 [125,'licorice-pizza',2.55,-2.55,2.55,4.65,4.65,'brick'],
 [121,'b-dalton',2.55,-2.55,2.55,4.65,4.65,'brick'],
 [391,'sunglass-hut',1.35,-1.35,1.35,4.60,4.60],
 [392,'things-remembered',1.35,-1.35,1.35,4.60,4.60]
];
export const retailRoomActive=(room,finish='photo')=>!room.finish||room.finish===finish;
function shelfEdge(a,b){
 const dx=b[0]-a[0],dz=b[1]-a[1],length=Math.hypot(dx,dz)*SCALE;
 const tx=dx*SCALE/length,tz=dz*SCALE/length;
 const point=(u,depth=0)=>[a[0]+dx*u-tz*depth/SCALE,a[1]+dz*u+tx*depth/SCALE];
 return {a,b,length,point,yaw:-Math.atan2(dz,dx),blocks(x,z){
  const px=(x-a[0])*SCALE,pz=(z-a[1])*SCALE,along=px*tx+pz*tz;
  const depth=-px*tz+pz*tx;
  return along>-.12 && along<length+.12 && depth>-.12 && depth<.57;
 }};
}
export const retailRooms=retailBays.map(([id,slug,half,left,right,ld,rd,finish])=>{
 const level=blocks.findIndex(rows=>rows.some(b=>b.ids.includes(id)));
 const b=blocks[level].find(b=>b.ids.includes(id));
 const selected=b.signFaces?.[id];
 const preferred=Number.isInteger(selected)&&b.ids[selected]===id?shopFace(b,selected):null;
 const front=preferred?.open?preferred:b.ids.flatMap((suite,i)=>suite===id?[shopFace(b,i)]:[]).filter(f=>f.open).sort((a,b)=>b.w-a.w)[0];
 const pos=(x,z)=>front.point(.5+x/front.w,z);
 const poly=[pos(-half,-.94),pos(left,-ld),pos(right,-rd),pos(half,-.94)];
 const racks=poly.slice(0,3).map((p,i)=>shelfEdge(p,poly[i+1]));
 const xs=poly.map(p=>p[0]),zs=poly.map(p=>p[1]);
 const bounds=[Math.min(...xs)-2,Math.min(...zs)-2,Math.max(...xs)+2,Math.max(...zs)+2];
 const view={id:'inside-'+slug,name:'Inside '+suiteName(id,finish),suite:id,shopInterior:true,finish,level,p:pos(0,-1.08),target:pos((left+right)/2,-(ld+rd)/2),pitch:-.07,...(id===375?{fov:82}:{})};
 return {id,slug,level,finish,front,pos,poly,racks,bounds,view};
});
export const courtBenches=[
 {p:[128,147],yaw:-.54},{p:[147,224],yaw:-.62},
 {p:[169,245],yaw:-.53},{p:[191,253],yaw:.14}
];
function atBench(x,z,{p,yaw}){
 const dx=(x-p[0])*SCALE,dz=(z-p[1])*SCALE;
 return Math.abs(dx*Math.cos(yaw)-dz*Math.sin(yaw))<1.30 &&
  Math.abs(dx*Math.sin(yaw)+dz*Math.cos(yaw))<.38;
}
export const cinema=blocks[2][1];
export const cinemaEntrance=cinema.ids.indexOf(350);
export const cinemaFace=shopFace(cinema,cinemaEntrance);
export const pacificAuditorium=makeAuditoriumPlan(cinemaFace,SCALE);
export function backWalls(b){
 // Kay already supplies the full party wall on the east side of the theaters.
 const first=b.front.length-1+(b===cinema?1:0);
 return b.poly.slice(first).map((p,j)=>[p,b.poly[(first+j+1)%b.poly.length]]);
}
export const cinemaBooth={u:.68,offset:1.60,radius:.80};
const boxOfficeCenter=cinemaFace.point(cinemaBooth.u,cinemaBooth.offset);
const arcadeFront=shopFace(arcade,2);
// The public passage is narrow. Recess the arch enough to read from across the
// passage, ending its jambs before the visitor reaches the two play aisles.
const portalRecess=2.35;
export const arcadePortal={w:arcadeFront.w,recess:portalRecess,point:(u,depth=0)=>arcadeFront.point(u,depth-portalRecess)};
export const arcadeJambWidth=.60;
const jambFraction=arcadeJambWidth/arcadePortal.w;
const arcadeJambs=[[0,jambFraction],[1-jambFraction,1]].map(([a,b])=>[arcadePortal.point(a,.05),arcadePortal.point(b,.05)]);
export const canyonCabinet=[266.4,201.6];
export const canyonCabinetYaw=westFacing;
export const arcadeChanger={p:[263.55,191.02],yaw:-Math.atan2(11,10)};
export const arcadeCounterBounds=[237,219,238.6,228];
const originalArcadeState={block:arcade,point:p=>p,toLocal:p=>p,yaw:0,portal:arcadePortal,
 canyon:{p:canyonCabinet,yaw:canyonCabinetYaw,base:2*RISE},soundCenter:[251,212]};
const renovatedArcadeState={...renovatedArcadePlacement,block:renovatedArcade,
 portal:{...arcadePortal,point:(u,depth=0)=>renovatedArcadePlacement.point(arcadePortal.point(u,depth))},
 canyon:{p:renovatedArcadePlacement.point(canyonCabinet),yaw:canyonCabinetYaw+renovatedArcadePlacement.yaw,base:2*RISE},
 soundCenter:renovatedArcadePlacement.point(originalArcadeState.soundCenter)};
export const arcadeForEra=(finish='photo')=>finish==='brick'?originalArcadeState:renovatedArcadeState;
function makeShopWalls(layout){return layout.map(floor=>floor.flatMap(b=>{
 const walls=[];
 for(let i=0;i<b.front.length-1&&!isArcadeBlock(b);i++){
  const {point,windows}=shopFace(b,i);
  for(const [from,to] of windows){
   walls.push([point(from,-.12),point(to,-.12)],[point(from,-.82),point(to,-.82)]);
  }
 }
 for(const [a,q] of backWalls(b)){
  if(Math.hypot(q[0]-a[0],q[1]-a[1])>.01)walls.push([a,q]);
 }
 return walls;
}));}
export const shopWalls=makeShopWalls(blocks);
const renovatedShopWalls=makeShopWalls(renovatedBlocks);
export const shopWallsForEra=(finish='photo')=>finish==='brick'?shopWalls:renovatedShopWalls;
// North court, in a local frame aligned with the vaulted atrium. The central
// pier carries the round half-landings and the bridges at both shopping floors.
export const northPier=[138.5,184.5];
const courtX=-.5,courtZ=-Math.sqrt(.75);
export function stairPoint(t,s){
 return [northPier[0]+courtX*t+courtZ*s,northPier[1]+courtZ*t-courtX*s];
}
const radius=7.6,halfWidth=3.4,run=15.2;
const mouth=Math.sqrt(radius*radius-halfWidth*halfWidth),outsideEnd=mouth+run;
const branchAngle=.59;
const radialFlight=(angle,inward,base)=>({
 dt:Math.cos(angle),ds:Math.sin(angle),angle,halfWidth,
 start:inward?outsideEnd:mouth,end:inward?mouth:outsideEnd,
 base:base*RISE,steps:15
});
export const flights=[
 radialFlight(Math.PI,true,0),radialFlight(branchAngle,false,.5),
 radialFlight(-branchAngle,true,1),radialFlight(branchAngle,false,1.5)
];
export function flightPoint(flight,along,across=0){
 const {dt,ds}=flight;return stairPoint(dt*along-ds*across,ds*along+dt*across);
}
export function treadHeight(flight,i){return flight.base+(i+1)*RISE/(2*flight.steps)}
function makeLookout(level,openFlights){
 // Straight chords fit each stair mouth, with curved rail only on the free rim.
 const delta=Math.asin(halfWidth/radius),turn=Math.PI*2;
 const angles=openFlights.map(f=>(f.angle+turn)%turn).sort((a,b)=>a-b);
 const poly=[],guardArcs=[];
 for(let i=0;i<angles.length;i++){
  const start=angles[i]+delta,end=angles[(i+1)%angles.length]+(i===angles.length-1?turn:0)-delta;
  const count=Math.ceil((end-start)*radius/1.2),arc=[];
  for(let k=0;k<=count;k++){
   const a=start+(end-start)*k/count;arc.push(stairPoint(radius*Math.cos(a),radius*Math.sin(a)));
  }
  poly.push(...arc);guardArcs.push(arc);
 }
 return {height:level*RISE,poly,guardArcs};
}
export const halfLandings=[makeLookout(.5,flights.slice(0,2)),makeLookout(1.5,flights.slice(2))];
function bridgeRails(){
 const lip=[];
 for(let i=0;i<=20;i++){
  const a=(-58+116*i/20)*Math.PI/180;
  lip.push([-radius*Math.cos(a),radius*Math.sin(a)]);
 }
 const front=[[-.5,-19],...lip,[-.5,20]],back=[[5,20],[2.9,7],[3.5,0],[2.9,-7],[5,-19]];
 return [front,back].map(edge=>edge.map(([t,s])=>stairPoint(t,s)));
}
export const bridgeRims=bridgeRails();
const bridgeOutline=bridgeRims.flat();
function apron(f){
 return [[outsideEnd,-halfWidth],[outsideEnd,halfWidth],[outsideEnd+8,halfWidth],[outsideEnd+8,-halfWidth]].map(([r,s])=>flightPoint(f,r,s));
}
export const landings=[[apron(flights[0])],[bridgeOutline,apron(flights[1]),apron(flights[2])],[bridgeOutline,apron(flights[3])]];
export const escalatorEnds=[[185,236],[173.5,201]];
// The axial coordinate runs uphill from the first comb plate to the second.
// Side offsets are metres so the floor opening tracks the actual balustrades.
export function escalatorPoint(t,side=0){
 const [a,b]=escalatorEnds,dx=b[0]-a[0],dz=b[1]-a[1],span=Math.hypot(dx,dz)*SCALE;
 return [a[0]+t*dx-dz*side/span,a[1]+t*dz+dx*side/span];
}
function atriumOpening(f,landingRim){
 return [
  ...(f===1?[stairPoint(21,-13.4),stairPoint(9,-12.6),stairPoint(-12,-13.3),...landingRim,[187,213]]:
   [stairPoint(21,-15.8),stairPoint(9,-17),stairPoint(-12,-16),[193,206]]),
  [f===1?187:193,241],[176,f===1?255:258],[134,219],
  stairPoint(-12,17),stairPoint(9,17.5),stairPoint(21,16.3)
 ];
}
// The edge follows both balustrades to the top tread so neither the fascia
// nor the floor slab crosses a rider's path before the comb plate.
const middleLandingRim=[[.85,-.83],[1,-.83],[1,.83],[.72,.83]].map(([t,s])=>escalatorPoint(t,s));
// Clear the full width of the upper north flight. The former straight edge
// crossed its first four treads and carried balcony rails/planters through it.
// Keep the original ground-court inset and the upper opening unchanged.
const secondFloorNorthRim=[stairPoint(21,-17.2),stairPoint(9,-16.4)];
export const holes=[[],[...secondFloorNorthRim,...atriumOpening(1,middleLandingRim).slice(2)],atriumOpening(2)];
export const groundCourtOutline=atriumOpening(1,[[175,207]]);
export const liftCenter=[175,232];
export function inCabin(x,z){return x>=170.95&&x<=178.4&&Math.abs(z-232)<=3.44}
// Set the southeast support back onto the balcony so the whole approach to
// the upper escalator remains clear. The same centers place the columns,
// rounded lookout decks, curved guards, and walking obstacles.
export const lookouts=[[111,152],stairPoint(9,17.8),[132,213],[159,193],[191,213],[194,243]];
export const liftDock=[[142,229],[171.4,229],[171.4,235],[142,235]];
function escalatorLanding(start,end,left,right){
 return [[start,left],[start,right],[end,right],[end,left]].map(([t,s])=>escalatorPoint(t,s));
}
export const escalatorDocks=[escalatorLanding(0,-.20,-.84,1.85),escalatorLanding(1,1.25,-.84,.84)];
export function floorEscalatorDocks(f){return f===0?[escalatorDocks[0]]:f===2?[escalatorDocks[1]]:escalatorDocks}
const onPad=(x,z,poly,margin=.09)=>inside(x,z,poly)||poly.some((a,i)=>nearSegment(x,z,[a,poly[(i+1)%poly.length]],margin));
export const nearEscalatorDock=(x,z,f,margin=.09)=>floorEscalatorDocks(f).some(p=>onPad(x,z,p,margin));
export const isDeck=(x,z,f)=>landings[f].some(p=>onPad(x,z,p))||onPad(x,z,liftDock)||nearEscalatorDock(x,z,f)||lookouts.some(p=>Math.hypot(p[0]-x,p[1]-z)<3.86);
// Balcony decorations must clear both the treads and their approach aprons.
// The margin is in plan-grid units, matching the other deck-clearance queries.
export function nearNorthStairAccess(x,z,level,margin=0){
 const dx=x-northPier[0],dz=z-northPier[1],t=dx*courtX+dz*courtZ,s=dx*courtZ-dz*courtX;
 return flights.some(flight=>{
  const floor=level*RISE;
  if(Math.abs(floor-flight.base)>.001&&Math.abs(floor-flight.base-RISE/2)>.001)return false;
  const r=t*flight.dt+s*flight.ds,across=s*flight.dt-t*flight.ds;
  return Math.abs(across)<=flight.halfWidth+margin&&r>=Math.min(flight.start,flight.end)-margin&&r<=outsideEnd+8+margin;
 });
}

export function heightAt(x,z,previous,liftY=0,openTunnel=false,modern=false) {
 if(barrysCarBlocked(x,z,previous))return null;
 const ramp=vehicleRamp.heightAt(x,z,previous);
 if(ramp!==undefined)return ramp;
 const base=baseHeightAt(x,z,previous,liftY,openTunnel,modern);
 if(Number.isFinite(base)){
  const same=h=>Number.isFinite(h)&&Math.abs(h-base)<.001;
  const support=Math.abs(base)<.26||same(northGarageHeight(x,z,previous))||
   same(freewayHeight(x,z,previous,openTunnel))||same(regionalRoadHeight(x,z,previous))||same(basinHeightAt(x,z,previous))||
   (onParkingDrive(x,z)||inRect(x,z,lowerParking))&&same(lowerPlazaHeight(x,z,previous,RISE,modern));
  if(!worldDamage.surfaceRemoved(x,z,base,{support}))return base;
 }
 const passage=worldDamage.floorAt(x,z,previous);
 if(passage!==undefined)return passage;
 return null;
}

// Undamaged architecture is also used to validate a new temporary ramp.
export function baseHeightAt(x,z,previous,liftY=0,openTunnel=false,modern=false) {
 // The rebuilt property has its own circulation and elevations. Shared parking
 // stays in exactly the same coordinates, while the vanished mall has no floors.
 if(modern){
  const north=z< -49?northLinkHeight(x,z,previous):undefined;
  if(north!==undefined)return north;
  const garage=northGarageHeight(x,z,previous);
  if(garage!==undefined)return garage;
  const lower=lowerPlazaHeight(x,z,previous,RISE,true);
  if(lower!==undefined)return lower;
  return districtHeight(x,z,previous,RISE,false,true);
 }
 const roof=roofWalkHeight(x,z,previous);
 if(roof!==undefined)return roof;
 const northLink=northLinkHeight(x,z,previous);
 if(northLink!==undefined)return northLink;
 const garage=northGarageHeight(x,z,previous);
 if(garage!==undefined)return garage;
 const lower=lowerPlazaHeight(x,z,previous,RISE);
 if(lower!==undefined)return lower;
 const robinsons=robinsonsStairHeight(x,z,previous);
 if(robinsons!==undefined)return robinsons;
 const [ax,az]=escalatorEnds[0],[bx,bz]=escalatorEnds[1],dx=bx-ax,dz=bz-az,d2=dx*dx+dz*dz;
 const u=((x-ax)*dx+(z-az)*dz)/d2,offset=Math.abs((x-ax)*dz-(z-az)*dx)/Math.sqrt(d2);
 if(u>=0&&u<=1&&offset<1.85){
  for(let f=0;f<2;f++){
   const h=(f+Math.min(30,Math.floor(u*30)+1)/30)*RISE;
   if(Math.abs(h-previous)<.34)return h;
  }
 }
 if(x>=170.95&&x<=179.2&&Math.abs(z-232)<4.2){
  if(!inCabin(x,z))return null;
  return Math.abs(liftY-previous)<.22?liftY:null;
 }
 const dxPier=x-northPier[0],dzPier=z-northPier[1];
 if(Math.hypot(dxPier,dzPier)<1.65)return null;
 const t=dxPier*courtX+dzPier*courtZ,s=dxPier*courtZ-dzPier*courtX;
 if(Math.abs(t)<32&&Math.abs(s)<25){
  for(const flight of flights){
   const r=t*flight.dt+s*flight.ds,across=s*flight.dt-t*flight.ds;
   const u=(r-flight.start)/(flight.end-flight.start);
   if(Math.abs(across)>=flight.halfWidth||u<-.000001||u>1.000001)continue;
   const i=Math.max(0,Math.min(flight.steps-1,Math.floor(u*flight.steps)));
   const h=treadHeight(flight,i);if(Math.abs(h-previous)<.27)return h;
  }
  for(const platform of halfLandings){
   if(Math.abs(previous-platform.height)<.27&&onPad(x,z,platform.poly))return platform.height;
  }
 }
 const f=Math.round(previous/RISE);
 if(f<0||f>2)return districtHeight(x,z,previous,RISE,openTunnel);
 if(mallWalls[f].some(edge=>nearSegment(x,z,edge)))return null;
 if(!inside(x,z,outer[f]))return districtHeight(x,z,previous,RISE,openTunnel);
 if(Math.abs(f*RISE-previous)>.34)return null;
 if(lookouts.some(p=>Math.hypot(x-p[0],z-p[1])<1.12))return null;
 if(f===1&&boothFurniture(x,z))return null;
 if(f===0 && protectorBlocks(x,z))return null;
 if(f===0 && courtBenches.some(b=>atBench(x,z,b)))return null;
 if(foodCourtBlocked(x,z,f,.12,openTunnel?'brick':'photo'))return null;
 if(f===2&&pacificAuditorium.blocked(x,z))return null;
 if(retailRooms.some(r=>r.level===f && retailRoomActive(r,openTunnel?'brick':'photo') && inRect(x,z,r.bounds) && r.racks.some(s=>s.blocks(x,z))))return null;
 if(isDeck(x,z,f))return f*RISE;
 if(f && inside(x,z,holes[f]))return null;
 if(shopWallsForEra(openTunnel?'brick':'photo')[f].some(edge=>nearSegment(x,z,edge,.55)))return null;
 if(f===2 && Math.hypot(x-boxOfficeCenter[0],z-boxOfficeCenter[1])*SCALE<cinemaBooth.radius+.08)return null;
 if(f===2){
  const [localX,localZ]=arcadeForEra(openTunnel?'brick':'photo').toLocal([x,z]);
  if(inRect(localX,localZ,arcadeCounterBounds)||Math.hypot(localX-arcadeChanger.p[0],localZ-arcadeChanger.p[1])<1.6||arcadeJambs.some(line=>nearSegment(localX,localZ,line,.72)))return null;
  if(Math.abs(localX-canyonCabinet[0])*SCALE<1.13 && Math.abs(localZ-canyonCabinet[1])*SCALE<.74)return null;
 }
 if(f===2 && arcadeCabinetsForEra(openTunnel?'brick':'photo').some(({p,yaw,width})=>{
  const a=(x-p[0])*SCALE,b=(z-p[1])*SCALE;
  const depth=a*Math.sin(yaw)+b*Math.cos(yaw);
  return Math.abs(a*Math.cos(yaw)-b*Math.sin(yaw))<width/2+.015 && depth>-.405 && depth<.57;
 }))return null;

 return f*RISE;
}
export const places=[
 {id:"atrium",name:"Central atrium",level:0,p:[155,232],target:[124,146],pitch:.21},
 roofAccess,roofSkylight,protectorStop,
 {id:"photo-north-stairs",name:"North stairs · 1981 photograph",level:0,p:[162,228],target:[154.4673,198.9611],pitch:.0659211,fov:109.64,lensShift:.56},
 {id:"photo-elevator-court",name:"Elevator court · renovation photograph",level:0,p:[157.5,199],target:[164.4341,228.1876],pitch:.14522885,fov:83.362},
 {id:"north-stairs",name:"North stairs",level:0,p:stairPoint(-50,1.5),target:northPier,pitch:.24},
 boothView,
 {id:"gallery",name:"Second-floor balcony",level:1,p:[150,241],target:[138,161],pitch:.10},
 {id:'simply-italian',name:'Simply Italian · Pink neon sign',suite:205,level:1,p:[201.17741935483872,364.741935483871],target:[211.5,357],pitch:.50,fov:65},
 {id:"food",name:"Food court",level:2,p:[190,178],target:[218,197],pitch:-.045},
 {id:"perrys-pizza",name:"Perry’s Pizza counter",finish:'brick',level:2,p:[197.1,172.5],target:[201,172.5],pitch:-.10},
 {id:"orange-julius",name:"Orange Julius counter",level:2,p:[212.5,201],target:[212.5,193],pitch:-.12},
 {id:"food-court-signs",name:"Food court storefronts",level:2,p:[172,144],target:[198,156],pitch:.14},
 {id:'food-court-seating',name:'Food court seating',level:2,p:[190,178],target:[150,146],pitch:-.04090980153962186,fov:75},
 {id:"arcade",name:"Time-Out arcade",level:2,p:[243.1,191.7],target:[251.5,199.7],pitch:.11,fov:80},
 {id:"theatre",name:suiteName(350),directoryName:"Pacific Four Theaters · beside Kay Jewelers",level:2,p:[123,216.2],target:[123.5,235],pitch:.11},
 {id:"escalator-landing",name:"Escalator landing",level:1,p:[171,193.1],target:[182.7,229],pitch:-.38,fov:76},
 {id:"ritz-camera",name:"Ritz Camera · 35 mm film window",level:0,p:[130.6538,152.7397],target:[137.7961,150.8719],pitch:.085,fov:48},
 {id:"glass-lift",name:"Glass elevator",level:0,p:[165,232],target:[175,232],pitch:.04},
 {id:"canyon-flight",name:"Time-Out · Thunder Blade",level:2,p:[258.5,205.4],target:[268,201.6],pitch:-.16,fov:68},
 {id:"arcade-floor",name:"Inside Time-Out",level:2,p:[247.0,203.0],target:[254.0,222],pitch:-.055,fov:80},
 {id:"arcade-favorites",name:"Time-Out multiplayer cabinets",level:2,p:[262.5,210.5],target:[254.8,218.4],pitch:-.045,fov:74},
 {id:"arcade-fighters",name:"Time-Out fighting games",level:2,p:[261.6,214],target:[268.4,218.2],pitch:-.045,fov:74},
 {id:"court-overlook",name:"Elevator court overlook",level:2,p:[142,191],target:[175,232],pitch:-.11},
 historyWallStop,
 // Start on the open court floor, with a full approach to the first stair tread.
 // The former [149,201] point sat over the third tread while arriving at y=0.
 {id:"elevator-court",name:"Elevator court",level:0,p:[160,222],target:[175,232],pitch:.14},
 // Eye-level approaches to the remembered shops keep each name in the floor directory.
 ...[
  ['comic-city',144,0,[147,188],[159,178],.31],
  ['metropolis-clothing',279,1,[122,158],[134.5,148.5],.27],
  ['software-etc',238,1,[119,187],[108,196.5],.28],
  ['sam-goody',375,2,[149.5,134],[149.5,115],.35,82],
  ['chipyard',352,2,[122,205],[109,204.5],.30]
 ].map(([id,suite,level,p,target,pitch,fov])=>({id,suite,name:suiteName(suite),level,p,target,pitch,...(fov?{fov}:{})})),
 ...[[114,.27,0],[106,.29,0],[133,.38,0],[380,.20,-.7]].map(([suite,pitch,offset])=>{
  const room=retailRooms.find(r=>r.id===suite);
  return {id:room.slug,suite,name:suiteName(suite),level:room.level,p:room.front.point(.5,3.6),target:room.front.point(.5,offset),pitch};
 }),
 ...retailRooms.filter(r=>[121,125].includes(r.id)).map(r=>({id:r.slug,suite:r.id,name:suiteName(r.id,'brick'),level:r.level,p:r.front.point(.5,1.8),target:r.front.point(.5,-1),pitch:.18})),
 ...retailRooms.filter(r=>[391,392].includes(r.id)).map(r=>({id:r.slug,suite:r.id,name:suiteName(r.id),level:r.level,p:r.front.point(.5,2.4),target:r.front.point(.5,-.3),pitch:.30})),
 {id:"slavicks-plaza",name:"Slavick’s · Lower Plaza entrance",level:0,p:[173,263],target:[149,254.5],pitch:.07},
 pacificAuditorium.view,
 ...lowerPlaces,
 ...retailRooms.map(r=>r.view),
 ...streetPlaces
];
