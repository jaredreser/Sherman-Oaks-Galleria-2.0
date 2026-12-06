// Additional ground-level vehicle routes preserve the historic Camarillo
// foot passage and its era-specific closure. Positions use the district grid.
const freeze=Object.freeze;
export const freewayVehiclePassages=freeze([
 freeze({id:'basin-underpass',name:'Basin connector',z:-1110,halfWidth:18}),
 freeze({id:'north-neighborhood-underpass',name:'North neighborhood',z:-300,halfWidth:18}),
 freeze({id:'south-neighborhood-underpass',name:'South neighborhood',z:1100,halfWidth:18})
]);
export const freewayPassageAtZ=(z,margin=0)=>freewayVehiclePassages.find(p=>Math.abs(z-p.z)<p.halfWidth-margin);
