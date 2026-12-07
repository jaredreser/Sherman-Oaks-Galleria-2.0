import {foodCourtTenants90} from './food-court-tenants-1990s.mjs';
import {paintFoodSigns90A} from './food-signs-1990s-a.mjs';
import {paintFoodSigns90B} from './food-signs-1990s-b.mjs';
import {paintFoodSigns90Classic,paintFoodMenu90} from './food-signs-1990s-classic.mjs';

export {paintFoodMenu90};
export const foodSignSuites90=Object.freeze(Object.keys(foodCourtTenants90).map(Number));
export function paintFoodCourt90(g,w,id){
 const tenant=foodCourtTenants90[id];if(!tenant)return false;
 return paintFoodSigns90A(g,w,tenant.key)||paintFoodSigns90B(g,w,tenant.key)||paintFoodSigns90Classic(g,w,tenant.key);
}
