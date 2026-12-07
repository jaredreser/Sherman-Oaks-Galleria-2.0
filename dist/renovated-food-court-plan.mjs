// Interpretive 1992-93 reconstruction from Jared's supplied research brief and
// broad atrium dining photographs. Full-width perimeter counters surround
// one open dining room, with no inner return hiding the north-side arcade.
// Exact tenant assignments remain estimates.
// Grid +x is east, +z is south, and one grid unit is 0.31 metres.
const freeze=Object.freeze;
const points=list=>freeze(list.map(p=>freeze([...p])));
function row(id,front,back,ids,options={}){
 return freeze({id,front:points(front),poly:points([...front,...back]),ids:freeze([...ids]),
  level:2,finish:'photo',...options});
}

// Preserve the complete game room with one rigid transform. Its old main
// entrance midpoint moves to the north bank and its opening faces due south.
// Three.js yaw has the opposite sign to this conventional X/Z rotation.
const origin=freeze([246,194.5]),anchor=freeze([198.2,118]);
const rotation=-Math.PI+Math.atan2(19,18),cs=Math.cos(rotation),sn=Math.sin(rotation);
export const renovatedArcadePlacement=freeze({origin,anchor,rotation,yaw:-rotation,
 point:([x,z])=>[anchor[0]+cs*(x-origin[0])-sn*(z-origin[1]),anchor[1]+sn*(x-origin[0])+cs*(z-origin[1])],
 toLocal:([x,z])=>[origin[0]+cs*(x-anchor[0])+sn*(z-anchor[1]),origin[1]-sn*(x-anchor[0])+cs*(z-anchor[1])]
});

// The arcade replaces only the east end of this later-era retail strip.
// Its remaining Michal's/Stride Rite frontage keeps the north approach open.
export const renovatedNorthRetail=row('renovated-north-retail',
 [[126,61],[126,78],[126,91],[151,91],[173,91]],[[173,60]],[383,379,379,379]);

// Sam Goody's original faces and record-shop room remain intact. Two food
// tenants separate it from Time-Out; the existing era roster owns their names.
export const renovatedSamGoody=row('renovated-sam-goody',
 [[126,97],[126,106],[133,115],[153,115]],[[153,97]],[375,375,375]);
export const renovatedRestrooms=row('renovated-restrooms',
 [[175,87],[191,87]],[[191,65],[175,65]],[399]);

// Follow the retained east shell with a constant-depth band. The former
// z=145 north return projected into the dining room in front of Time-Out.
// Removing that return leaves a continuous public apron along the arcade.
// Sbarro is the first west-facing bay immediately beside its right wing;
// a south-facing bay here would be hidden behind the next shop's end wall.
const wallSetback=.35,shopDepth=4.2/.31,inset=wallSetback+shopDepth;
const cornerSlope=(Math.hypot(43,44)-44)/43;
const eastUpperX=239-inset,eastLowerX=282-inset;
const upperCornerZ=148+cornerSlope*inset,lowerCornerZ=192+cornerSlope*inset;
const eastDiagonal=Array.from({length:5},(_,i)=>[eastUpperX+43*i/4,upperCornerZ+44*i/4]);
const eastFront=[[eastUpperX,124],[eastUpperX,(124+upperCornerZ)/2],...eastDiagonal,
 [eastLowerX,(lowerCornerZ+224)/2],[eastLowerX,224]];
const eastBack=[[282-wallSetback,224],[282-wallSetback,192+cornerSlope*wallSetback],
 [239-wallSetback,148+cornerSlope*wallSetback],[239-wallSetback,124]];
const southXs=Array.from({length:4},(_,i)=>201+(eastLowerX-201)*i/3);
export const renovatedFoodBanks=freeze([
 row('renovated-north-food-bank',[[153,115],[166,115],[181,115]],[[181,97],[153,97]],
  [341,343],{renovatedFoodBank:true,doorWidth:1.2,doorWidths:freeze({343:1}),bank:'north'}),
 row('renovated-east-food-bank',eastFront,eastBack,
  [357,371,369,367,359,365,363,361],{renovatedFoodBank:true,doorWidth:1.2,bank:'east'}),
 // Perry's and Swensen's belong to the original Food Park. The later south
 // bank has three wider surviving restaurants backed onto the Gap partition.
 row('renovated-south-food-bank',southXs.map(x=>[x,224]),[[eastLowerX,241],[201,241]],
  [333,331,335],{renovatedFoodBank:true,doorWidth:1.2,bank:'south'})
]);
export const renovatedFoodBlocks=freeze([renovatedSamGoody,renovatedRestrooms,...renovatedFoodBanks]);

export const foodCourtRenovation=freeze({
 corridor:freeze({start:freeze([151,168]),end:freeze([230,168]),north:115,south:224,
  // A clear cross-court promenade runs between freely grouped dining tables.
  // No parallel floor stripes or close restaurant walls define this route.
  clearNorth:164,clearSouth:172}),
 // Brightness now sits above the eastern restaurants. A full-height blank
 // east screen would conceal the newly restored perimeter storefronts.
 // 'glazed' is a high internal transom, not a new hole in the exterior shell.
 eastTerminus:freeze({mode:'open-bright',modes:freeze(['opaque','glazed','open-bright']),
  a:freeze([238.75,148.6]),b:freeze([281.7,192.55]),axisEnd:freeze([232,168])}),
 evidence:freeze({geometry:'one open dining room with full-depth shops against the perimeter, a clear north-side arcade and Sbarro immediately to its right, following Jared\'s correction',
  tenants:'decade-wide 1990s options; exact lease dates and bay assignments remain unverified',
  eastWindow:'unresolved',stairs:'retain until an individual removal is established'})
});

// The main view looks across the single dining room toward the uncovered
// arcade and its neighboring Sbarro bay. The eastern view shows the wall bank.
export const renovatedFoodCourtViews=freeze({
 food:freeze({p:freeze([205,183]),target:freeze([205,121]),pitch:.10,fov:90}),
 'food-court-signs':freeze({p:freeze([203,184]),target:freeze([243,163]),pitch:.08,fov:100}),
 'food-court-seating':freeze({p:freeze([196,205]),target:freeze([155,143]),pitch:.04,fov:86}),
 'orange-julius':freeze({p:freeze([173.5,122]),target:freeze([173.5,114]),pitch:-.12,fov:68}),
 'sam-goody':freeze({p:freeze([143,120]),target:freeze([143,110]),pitch:.24})
});

// Twenty-nine four-seat tables occupy the broad center and atrium terrace.
// The whole 1.05 m chair footprint clears the shell, void, columns, shops,
// landings and escalator approach; the 1980s seating is defined elsewhere.
export const renovatedFoodCourtTables=points([
 [122,126],[135,128],[148,128],[161,128],[175,129],
 [123,141],[136,141],[149,141],[162,141],[178,144],
 [125,154],[138,154],[151,154],[164,154],[178,158],[194,159],[209,159],
 [163,176],[177,177],[191,179],[205,178],[221,177],
 [186,194],[200,193],[214,193],[229,194],
 [205,211],[219,211],[235,211]
]);
export const renovatedFoodCourtPlanting=freeze([
 freeze({id:'renovated-west-atrium-flowers',a:freeze([156,178]),b:freeze([160,185]),seasonal:true}),
 freeze({id:'renovated-east-edge-flowers',a:freeze([256,203]),b:freeze([256,214]),seasonal:true})
]);
