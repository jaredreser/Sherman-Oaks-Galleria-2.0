import {paintFoodSigns80A} from './food-signs-1980s-a.mjs';
import {paintFoodSigns80B,paintOptionalFoodSign80B} from './food-signs-1980s-b.mjs';

// Artwork only. The original Food Park's tenant allocation, physical sign
// frames and menu panels are still supplied by the existing architecture.
export const foodSignSuites80=Object.freeze([331,333,335,341,343,353,355,357,359,361,363,365,367,369,371,375]);

export function paintFoodCourt80(g,w,id){
 return paintFoodSigns80A(g,w,id)||paintFoodSigns80B(g,w,id);
}

// These additional PDF references have no vacant bay in the current plan.
// Keep their artwork ready without displacing a tenant or repeating a sign.
export const optionalFoodSigns80=Object.freeze(['belgian-waffle','smooth-moves','fast-natural']);
export function paintOptionalFoodCourt80(g,w,name){
 return paintOptionalFoodSign80B(g,w,name);
}
