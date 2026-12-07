// Interpretive 1992-93 reconstruction from Jared's supplied research brief.
// The documented change is one main corridor with restaurants on either side.
// Bay widths, tenant assignments and the east-end treatment remain estimates;
// they are deliberately separate from the retained 1980s tracing in plan.mjs.
// Grid +x is east, +z is south, and one grid unit is 0.31 metres.
const freeze=Object.freeze;
const points=list=>freeze(list.map(p=>freeze([...p])));
function row(id,front,back,ids,options={}){
 return freeze({id,front:points(front),poly:points([...front,...back]),ids:freeze([...ids]),
  level:2,finish:'photo',...options});
}

// Retain Sam Goody's three original faces and its existing record-shop room.
// A three-metre passage separates its doorway from the new north bank's rear.
export const renovatedSamGoody=row('renovated-sam-goody',
 [[126,97],[126,106],[133,115],[153,115]],[[153,97]],[375,375,375]);
export const renovatedRestrooms=row('renovated-restrooms',
 [[209,114],[230,114]],[[230,92],[207,92],[207,97],[209,97]],[399]);

const northXs=[140,151,162,173,184,195,206,216,236];
const southXs=[172,185,195,205,215,225,235,245];
export const renovatedFoodBanks=freeze([
 row('renovated-north-food-bank',northXs.map(x=>[x,142]),[[236,125],[140,125]],
  [371,369,367,365,363,361,341,343],{renovatedFoodBank:true,doorWidth:1.2,bank:'north'}),
 row('renovated-south-food-bank',southXs.map(x=>[x,176]),[[245,190],[172,190]],
  [355,353,359,357,331,333,335],{renovatedFoodBank:true,doorWidth:1.2,bank:'south'})
]);
export const renovatedFoodBlocks=freeze([renovatedSamGoody,renovatedRestrooms,...renovatedFoodBanks]);

export const foodCourtRenovation=freeze({
 corridor:freeze({start:freeze([150,158]),end:freeze([242,158]),north:142,south:176,
  // Furniture remains outside this continuous, 3.4-metre-wide walking band.
  clearNorth:153,clearSouth:164}),
 // Configuration only, not a visitor-facing historical claim or setting.
 // 'glazed' can add an internal screen while the exterior shell stays intact.
 eastTerminus:freeze({mode:'open-bright',modes:freeze(['opaque','glazed','open-bright']),
  a:freeze([242,152]),b:freeze([259,169]),axisEnd:freeze([244,158])}),
 evidence:freeze({geometry:'documented linear corridor; inferred compass orientation and bay widths',
  tenants:'existing game roster retained; exact 1992-93 lease assignments unverified',
  eastWindow:'unresolved',stairs:'retain until an individual removal is established'})
});

// The familiar public bookmark IDs acquire era-specific camera positions.
// Keeping this separate preserves the 1980s view objects byte-for-byte.
export const renovatedFoodCourtViews=freeze({
 food:freeze({p:freeze([160,158]),target:freeze([244,158]),pitch:-.025,fov:82}),
 'food-court-signs':freeze({p:freeze([166,158]),target:freeze([219,159]),pitch:.08,fov:88}),
 'food-court-seating':freeze({p:freeze([184,159]),target:freeze([153,174]),pitch:-.09,fov:82}),
 'perrys-pizza':freeze({p:freeze([178.5,170]),target:freeze([178.5,177]),pitch:-.10,fov:66}),
 'orange-julius':freeze({p:freeze([226,153]),target:freeze([226,141]),pitch:-.12,fov:68}),
 'sam-goody':freeze({p:freeze([143,120]),target:freeze([143,110]),pitch:.24})
});

// More usable public space comes from removed stall islands, without expanding
// the historic shell or filling the atrium. Seating stays at the side of the
// principal aisle and on the retained balcony overlooking the atrium.
export const renovatedFoodCourtTables=points([
 [129,137],[133,147],[151,149],[165,149],[179,149],[193,149],[208,149],[224,149],
 [163,174],[168,183],[184,196],[198,201],
 [185,168],[200,168],[215,168],[231,168]
]);
export const renovatedFoodCourtPlanting=freeze([
 freeze({id:'renovated-west-atrium-flowers',a:freeze([153,167]),b:freeze([157,175]),seasonal:true}),
 freeze({id:'renovated-south-atrium-flowers',a:freeze([178,195]),b:freeze([187,200]),seasonal:true})
]);
