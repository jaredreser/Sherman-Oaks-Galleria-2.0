import {paintFoodSigns80A} from './food-signs-1980s-a.mjs';
import {paintFoodSigns80B,paintOptionalFoodSign80B} from './food-signs-1980s-b.mjs';

// Artwork only. The original Food Park's facade presentation chooses the
// wordmark and menu mounts independently from the unchanged shop footprints.
// ID 390 is the additional Belgian Waffle presentation, not a traced suite.
export const foodSignSuites80=Object.freeze([331,333,335,341,343,352,353,355,357,359,361,363,365,367,369,371,390]);

export function paintFoodCourt80(g,w,id){
 if(id===390)return paintOptionalFoodCourt80(g,w,'belgian-waffle');
 return paintFoodSigns80A(g,w,id)||paintFoodSigns80B(g,w,id);
}

// These remaining PDF references have no assigned primary in the current plan.
// The optional dispatcher also retains the source painter now used by ID 390.
export const optionalFoodSigns80=Object.freeze(['smooth-moves','fast-natural']);
export function paintOptionalFoodCourt80(g,w,name){
 return paintOptionalFoodSign80B(g,w,name);
}
