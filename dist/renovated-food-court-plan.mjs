// Interpretive 1992-93 reconstruction from Jared's supplied research brief and
// broad atrium dining photographs. North/south perimeter counters frame one
// open central dining room. Exact tenant assignments remain estimates.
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
// tenants, Sandwiches Unlimited and Orange Julius, separate it from Time-Out.
export const renovatedSamGoody=row('renovated-sam-goody',
 [[126,97],[126,106],[133,115],[153,115]],[[153,97]],[375,375,375]);
export const renovatedRestrooms=row('renovated-restrooms',
 [[175,87],[191,87]],[[191,65],[175,65]],[399]);

const southXs=[198,211,221,228.125,235.25,242.375,249.5,256.625,263.75,270.875,278];
export const renovatedFoodBanks=freeze([
 row('renovated-north-food-bank',[[153,115],[163.5,115],[181,115]],[[181,97],[153,97]],
  [341,343],{renovatedFoodBank:true,doorWidth:1.2,bank:'north'}),
 row('renovated-east-north-food-bank',[[208,145],[218,145],[228,145],[238,145]],[[238,127],[208,127]],
  [371,369,367],{renovatedFoodBank:true,doorWidth:1.2,bank:'north'}),
 row('renovated-south-food-bank',southXs.map(x=>[x,224]),[[278,240],[198,240]],
  [355,353,359,357,365,363,361,331,333,335],{renovatedFoodBank:true,doorWidth:1.2,bank:'south'})
]);
export const renovatedFoodBlocks=freeze([renovatedSamGoody,renovatedRestrooms,...renovatedFoodBanks]);

export const foodCourtRenovation=freeze({
 corridor:freeze({start:freeze([151,168]),end:freeze([249,168]),north:115,south:224,
  // A clear cross-court promenade runs between freely grouped dining tables.
  // No parallel floor stripes or close restaurant walls define this route.
  clearNorth:164,clearSouth:172}),
 // Configuration only, not a visitor-facing historical claim or setting.
 // 'glazed' adds an internal screen while the exterior shell stays intact.
 eastTerminus:freeze({mode:'open-bright',modes:freeze(['opaque','glazed','open-bright']),
  a:freeze([242,152]),b:freeze([259,169]),axisEnd:freeze([248,168])}),
 evidence:freeze({geometry:'documented main corridor; broad atrium dining and north/south perimeter frontage reconstructed from photographs and recollection',
  tenants:'existing game roster retained; exact 1992-93 lease assignments unverified',
  eastWindow:'unresolved',stairs:'retain until an individual removal is established'})
});

// Look across the dining room toward the skylight and north-bank arcade,
// rather than down the covered eastern side of the former narrow corridor.
export const renovatedFoodCourtViews=freeze({
 food:freeze({p:freeze([207,202]),target:freeze([174,132]),pitch:.12,fov:86}),
 'food-court-signs':freeze({p:freeze([193,168]),target:freeze([194,115]),pitch:.08,fov:90}),
 'food-court-seating':freeze({p:freeze([196,205]),target:freeze([155,143]),pitch:.04,fov:86}),
 'perrys-pizza':freeze({p:freeze([204.5,218]),target:freeze([204.5,225]),pitch:-.10,fov:66}),
 'orange-julius':freeze({p:freeze([174,122]),target:freeze([174,114]),pitch:-.12,fov:68}),
 'sam-goody':freeze({p:freeze([143,120]),target:freeze([143,110]),pitch:.24})
});

// Thirty-one four-seat tables occupy the broad center and atrium terrace.
// The whole 1.05 m chair footprint clears the shell, void, columns, shops,
// landings and escalator approach; the 1980s seating is defined elsewhere.
export const renovatedFoodCourtTables=points([
 [122,126],[135,128],[148,128],[161,128],[175,129],[191,133],
 [123,141],[136,141],[149,141],[162,141],[178,144],[194,145],
 [125,154],[138,154],[151,154],[164,154],[178,158],[194,159],[209,159],
 [163,176],[177,177],[191,179],[205,178],[221,177],
 [186,194],[200,193],[214,193],[229,194],
 [205,211],[219,211],[235,211]
]);
export const renovatedFoodCourtPlanting=freeze([
 freeze({id:'renovated-west-atrium-flowers',a:freeze([156,178]),b:freeze([160,185]),seasonal:true}),
 freeze({id:'renovated-east-edge-flowers',a:freeze([270,202]),b:freeze([276,210]),seasonal:true})
]);
