// Additional ground-level vehicle routes preserve the historic Camarillo
// foot passage and its era-specific closure. Positions use the district grid.
const freeze=Object.freeze;
export const freewayVehiclePassages=freeze([
 freeze({id:'basin-underpass',name:'Basin connector',z:-1110,halfWidth:18}),
 // Align with the East Valley street, leaving the historic foot passage
 // separate and restoring solid retaining fill at the former z=-300 portal.
 freeze({id:'north-neighborhood-underpass',name:'Recreation access',z:-415,halfWidth:18}),
 freeze({id:'south-neighborhood-underpass',name:'South neighborhood',z:1100,halfWidth:18})
]);
export const freewayPassageAtZ=(z,margin=0)=>freewayVehiclePassages.find(p=>Math.abs(z-p.z)<p.halfWidth-margin);
