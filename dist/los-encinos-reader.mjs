import {losEncinosPark,losEncinosParkPoint,losEncinosGroundBlocked} from './los-encinos-plan.mjs';
import {losEncinosStory} from './los-encinos-history.mjs';

// Both visible signs offer the same readable history. This is a nearby place
// marker, not a hidden tribute: no gaze puzzle or separate Easter egg is needed.
const signs=[
 {p:losEncinosParkPoint(losEncinosPark.sign.u,losEncinosPark.sign.v),radius:6},
 {p:losEncinosParkPoint(losEncinosPark.historySign.u,losEncinosPark.historySign.v),radius:5}
];
export function nearbyLosEncinosStory(x,z,height=0){
 if(!Number.isFinite(x)||!Number.isFinite(z)||Math.abs(height)>.55||losEncinosGroundBlocked(x,z,height))return null;
 return signs.some(({p,radius})=>Math.hypot(x-p[0],z-p[1])*.31<=radius)?losEncinosStory:null;
}
