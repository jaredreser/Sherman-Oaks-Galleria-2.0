import {districtHeight,nearSegment,streetPlaces} from './district-plan.mjs';
// Plan coordinates are a normalized tracing grid. North is decreasing z.
// The retail directory is diagrammatic. Metres and elevations are estimates.
export const SCALE = 0.31;
export const RISE = 5.15;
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
 if(f===0 && i===7)return [[a,[213,425]],[[187,425],b]];
 if(f===1 && i===6)return [[a,[274.4,198]],[[280.16,210],b]];
 return [[a,b]];
}));
export const holes = [[],[[118,146],[135,164],[149,168],[158,177],[182,198],[187,204],[187,244],[176,255],[162,242],[148,233],[132,213],[132,180],[112,160],[112,153]],[[118,135],[126,148],[140,157],[152,172],[163,176],[177,194],[190,207],[193,236],[176,258],[134,218],[131,207],[131,175],[110,157],[110,145]]];
const suites = {
 "350": "Pacific Four Theatres",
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
 "114": "Footlocker",
 "110": "Lady Footlocker",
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
 "353": "Swenson's Ice Cream",
 "371": "Thai Pavilion",
 "375": "The Chipyard chocolate chip cookies",
 "361": "Yanagi Sushi",
 "150": "Earringtree",
 "360": "Elza Jewelers",
 "322": "Kay Jewelers",
 "238": "Orofino Fine Jewelers",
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
 "399": "Rest Rooms"
};
export const suiteName=id=>suites[id]||('Suite '+id);
// Each row lists its public frontage in walking order, then the back boundary.
// Breaks in a frontage are retained even where the next suite changes angle.
const block=(front,back,ids)=>({front,poly:[...front,...back],ids});
export const blocks=[
 [
 block([[56,64],[93,64],[105,81],[105,101],[105,121],[105,142],[105,166],[114,177],[128,195],[128,213]],[[73,213],[73,196],[48,196],[17,83],[56,83]],[182,178,170,162,154,162,150,146,142]),
 block([[128,216],[128,228],[149,253],[149,262],[164,279],[180,299],[192,310],[192,326],[192,341],[192,355],[185,364],[185,371]],[[122,371],[91,258],[65,258],[50,204],[72,204],[72,219]],[138,130,126,122,118,114,106,109,106,102,102]),
 block([[129,65],[129,83],[129,102],[129,121],[129,141],[138,154],[151,169],[166,187],[178,200],[187,197],[221,156]],[[229,152],[229,83],[217,68]],[169,165,157,153,149,145,144,141,141,141]),
 block([[236,155],[213,181],[194,203],[208,219],[208,238],[208,258],[208,280],[208,297],[215,305],[215,326],[215,350],[221,361],[221,369]],[[293,369],[293,155]],[133,133,129,127,125,121,118,107,109,105,105,101])
 ],[
 block([[26,71],[91,71],[107,87],[107,106],[107,124],[107,139],[101,148],[101,160],[101,174],[101,188],[115,205],[121,218]],[[94,218],[94,188],[60,188],[60,201],[49,201],[19,94],[26,92]],[270,264,260,258,256,254,250,246,242,238,234]),
 block([[74,226],[121,226],[138,246],[150,260],[160,272],[174,284],[174,303],[174,324],[174,344],[181,355],[184,378]],[[103,378],[53,208],[74,208]],[230,230,226,222,218,215,214,210,206,202]),
 block([[129,71],[129,91],[129,111],[129,126],[129,142],[140,155],[153,170],[167,185],[182,202]],[[197,202],[197,130],[237,130],[237,91],[218,71]],[295,291,289,283,279,275,267,263]),
 block([[202,201],[218,201],[238,201],[250,190],[250,170]],[[240,156],[240,135],[205,135]],[258,251,251,251]),
 block([[235,220],[215,220],[204,234],[204,248],[204,258],[197,268],[197,285],[197,300],[197,320],[197,340],[207,351],[216,363],[216,382]],[[280,382],[280,295],[236,295]],[233,233,229,225,221,219,215,213,211,207,205,201]),
 block([[244,222],[251,217],[261,208],[270,209],[279,222]],[[279,284],[244,284]],[245,245,245,245])
 ],[
 block([[26,64],[93,64],[109,81],[109,101],[109,121],[109,131],[98,144],[98,165],[87,178],[60,178]],[[60,193],[46,193],[17,85],[26,84]],[384,380,376,372,368,368,364,364,364]),
 block([[71,217],[91,217],[91,192],[102,180],[109,190],[109,219],[109,238],[129,238],[129,361]],[[99,361],[50,200],[71,200]],[354,354,363,363,363,354,350,350]),
 block([[138,239],[157,258],[172,275],[172,285],[172,297],[172,309],[172,319],[172,331],[180,343],[180,355],[180,370]],[[137,370]],[322,322,320,320,302,308,306,308,306,301]),
 block([[126,61],[126,78],[126,91],[151,91],[173,91],[201,91],[201,86],[219,86],[231,86]],[[212,60]],[383,379,379,379,379,379,379,379]),
 block([[126,97],[126,106],[133,115],[153,115],[161,124],[172,124],[185,124],[198,124],[209,114],[230,114]],[[230,92],[207,92],[207,97]],[375,375,375,361,363,365,369,367,399]),
 block([[230,120],[211,120],[201,133],[201,140],[192,147],[192,159],[201,167],[201,178],[201,193],[224,193],[231,200],[238,196],[254,180]],[[226,149],[221,149],[221,135],[230,135]],[399,357,357,357,359,359,355,355,353,353,353,353]),
 block([[201,215],[213,215],[224,215],[230,211],[236,216],[236,240],[216,240],[201,240]],[],[331,333,335,335,335,343,333]),
 block([[230,211],[230,204],[237,204],[255,185],[260,185]],[[270,196],[270,240],[237,240],[237,215]],[337,337,337,337]),
 block([[201,241],[201,252],[192,263],[192,280],[192,294],[192,308],[192,322],[192,330],[202,342],[216,355],[216,369]],[[265,369],[265,350],[271,350],[271,241]],[329,329,325,321,317,313,313,306,305,301])
 ]
];
export const arcade = blocks[2][7];
export function inside(x,z,path) {
 let odd=false;
 for(let i=0,j=path.length-1;i<path.length;j=i++){
  const [ax,az]=path[i],[bx,bz]=path[j];
  if((az>z)!==(bz>z) && x<(bx-ax)*(z-az)/(bz-az)+ax) odd=!odd;
 }
 return odd;
}
// A switchback between the two north lookouts, inferred from period photographs.
export const stairs={origin:[121,146],direction:[.53,.848],length:32,width:6.4,gap:1.1};
export function stairPoint(t,s) {
 const {origin:[x,z],direction:[dx,dz]}=stairs;return [x+dx*t+dz*s,z+dz*t-dx*s];
}
export function stairFrame(x,z) {
 const {origin,direction:[dx,dz]}=stairs;const a=x-origin[0],b=z-origin[1];return [a*dx+b*dz,a*dz-b*dx];
}
export const bridge=[stairPoint(-7,-9),stairPoint(1,-9),stairPoint(1,14),stairPoint(-7,14)];
export const liftCenter=[175,232];
export function heightAt(x,z,previous) {
 const [t,s]=stairFrame(x,z),{length,width,gap}=stairs;
 const lane= s>=-width && s<=0 ? 0 : s>=gap && s<=gap+width ? 1 : -1;
 const stepped=[];
 for(let f=0;f<2;f++){
  if(t>=-.35 && t<=length+.05 && lane>=0) stepped.push((f+(lane===0?t/length/2:1-t/length/2))*RISE);
  if(t>=length-.2 && t<=length+7 && s>=-width && s<=gap+width) stepped.push((f+.5)*RISE);
 }
 const nearby=stepped.filter(y=>Math.abs(y-previous)<.33).sort((a,b)=>Math.abs(a-previous)-Math.abs(b-previous));
 if(nearby.length) return nearby[0];
 const f=Math.round(previous/RISE);
 if(f<0||f>2)return null;
 if(mallWalls[f].some(edge=>nearSegment(x,z,edge)))return null;
 if(!inside(x,z,outer[f]))return districtHeight(x,z,previous,RISE);
 if(Math.abs(f*RISE-previous)>.34)return null;
 if(inside(x,z,bridge))return f*RISE;
 if(f && inside(x,z,holes[f]))return null;
 if(blocks[f].some(b=>b!==arcade&&inside(x,z,b.poly)))return null;
 if(inside(x,z,arcade.poly) && f===2 && (x>266||z>237))return null;
 if(Math.hypot(x-liftCenter[0],z-liftCenter[1])<4.8)return null;
 return f*RISE;
}
export const places=[
 {id:"atrium",name:"Central atrium",level:0,p:[155,232],target:[124,146],pitch:.21},
 {id:"north-stairs",name:"North stairs",level:0,p:[115,135],target:[143,179],pitch:.10},
 {id:"gallery",name:"Second-floor balcony",level:1,p:[150,241],target:[138,161],pitch:.10},
 {id:"food",name:"Food court",level:2,p:[190,178],target:[218,197],pitch:-.045},
 {id:"arcade",name:"Time-Out arcade",level:2,p:[215,205],target:[247,197],pitch:.105},
 {id:"theatre",name:"Pacific Four Theatres",level:2,p:[134,298],target:[127,303],pitch:.035},
 ...streetPlaces
];
