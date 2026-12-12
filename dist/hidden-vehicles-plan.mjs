// Hidden, drivable film/TV visitors. These have no directory destinations or
// location labels, so players discover them while exploring the neighborhood.
// These reference poses and aprons remain intact; vehicle-curb-plan.mjs resolves
// the current landmark homes shared by parked models and driving state.
import {racingHandling} from './vehicle-powers.mjs';
import {basinRecreation} from './sepulveda-basin-plan.mjs';
import {fashionSquareFerrariParking} from './fashion-square-plan.mjs';
const picnicParking=basinRecreation.picnicParking;
const turtleHome=Object.freeze([(picnicParking[0]+picnicParking[2])/2,(picnicParking[1]+picnicParking[3])/2]);
// Always available: at each tap tier, the Batmobile's forward limit is twice
// the Ferrari's Racing-mode limit. Reverse retains the normal car controls.
const batmobileHandling=Object.freeze({forwardSpeed:racingHandling.forwardSpeed*2,
 acceleration:racingHandling.acceleration*2,brake:racingHandling.brake*2,
 steerResponse:racingHandling.steerResponse,steerReturn:racingHandling.steerReturn,
 fastSteer:.14,steerSpeedLimit:racingHandling.steerSpeedLimit});
export const hiddenVehicleHomes=Object.freeze([
 Object.freeze({id:'tmnt-van',p:turtleHome,yaw:Math.PI/2,profile:'Turtle van',name:'Teenage Mutant Ninja Turtles Party Wagon',body:Object.freeze({halfLength:2.66,halfWidth:1.29,height:2.71,wheelbase:2.70})}),
 Object.freeze({id:'ferris-ferrari',p:fashionSquareFerrariParking.p,yaw:fashionSquareFerrariParking.yaw,profile:'Ferris Ferrari',name:'Ferris Bueller’s Ferrari',body:Object.freeze({halfLength:2.26,halfWidth:1.00,height:1.31,wheelbase:2.60})}),
 Object.freeze({id:'kitt',p:[731,420],yaw:Math.PI,profile:'KITT',name:'Knight Rider KITT',body:Object.freeze({halfLength:2.50,halfWidth:1.09,height:1.42,wheelbase:2.81})}),
 Object.freeze({id:'batmobile-1989',p:[208,762],yaw:Math.PI/2,profile:'1989 Batmobile',name:'1989 Batmobile',body:Object.freeze({halfLength:3.42,halfWidth:1.26,height:1.69,wheelbase:3.55}),handling:batmobileHandling}),
 Object.freeze({id:'optimus-prime',p:[1000,500],yaw:Math.PI/2,profile:'Optimus Prime',name:'Optimus Prime · cartoon truck',
  body:Object.freeze({halfLength:6.55,halfWidth:1.65,height:3.9,wheelbase:4,doorAlong:4.6,driverEye:2.65}),
  handling:Object.freeze({forwardSpeed:14,reverseSpeed:3.5,acceleration:3,reverseAcceleration:2.2,brake:8.2})})
]);
export const hiddenVehicleAprons=Object.freeze([
 picnicParking,fashionSquareFerrariParking.apron,[720,402,742,438],[187,751,229,773],[972,485,1043,517]
]);
