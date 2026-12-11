import {mallFloorRise} from './north-garage-stairs.mjs';

// Eight fictional visitors occupy existing P1 stalls, facing the main aisle.
// These are deliberately present in every developed era. Existing fleet slots
// and saved vehicle identities remain stable because the new homes append.
const bodies={
 'jurassic-explorer':{halfLength:2.65,halfWidth:1.17,height:2.09,wheelbase:2.83,driverEye:1.62},
 thundertank:{halfLength:2.64,halfWidth:1.40,height:1.70,wheelbase:2.60,driverEye:1.38},
 'benny-cab':{halfLength:1.88,halfWidth:.98,height:1.56,wheelbase:2.00,driverEye:1.20},
 'mystery-machine':{halfLength:2.40,halfWidth:1.21,height:2.24,wheelbase:2.93,driverEye:1.72},
 'simpsons-sedan':{halfLength:2.63,halfWidth:1.09,height:1.87,wheelbase:2.85,driverEye:1.34},
 inspectormobile:{halfLength:2.39,halfWidth:1.12,height:1.83,wheelbase:2.80,driverEye:1.35},
 'kaneda-bike':{halfLength:1.59,halfWidth:.56,height:1.46,wheelbase:2.10,driverEye:1.08},
 'cobra-hiss':{halfLength:2.38,halfWidth:1.21,height:2.52,wheelbase:2.60,driverEye:1.78}
};
export const garageLegendBodies=Object.freeze(Object.fromEntries(Object.entries(bodies).map(([id,body])=>[id,Object.freeze(body)])));
const specs=[
 ['jurassic-explorer','Jurassic Park Explorer','Jurassic Park tour SUV',229],
 ['thundertank','Thundertank','ThunderCats Thundertank',251],
 ['benny-cab','Benny the Cab','Benny the Cab',262],
 ['mystery-machine','Mystery Machine','Scooby-Doo Mystery Machine',273],
 ['simpsons-sedan','Simpsons sedan','The Simpsons family sedan',284],
 ['inspectormobile','Inspectormobile','Inspector Gadget Inspectormobile',295],
 ['kaneda-bike','Kaneda bike',"Kaneda’s bike · Akira",306],
 ['cobra-hiss','Cobra H.I.S.S.','Cobra H.I.S.S. tank',317]
];
const tankHandling=Object.freeze({forwardSpeed:10,reverseSpeed:3.8,acceleration:3.2,reverseAcceleration:2.8,brake:10,steerResponse:3.6,steerReturn:4.2,fastSteer:.18});
export const garageLegendHomes=Object.freeze(specs.map(([id,profile,name,x])=>Object.freeze({
 id,profile,name,p:Object.freeze([x,300]),y:-mallFloorRise,yaw:0,body:garageLegendBodies[id],
 ...(['thundertank','cobra-hiss'].includes(id)?{handling:tankHandling}:{})
})));
export const garageLegendIds=new Set(garageLegendHomes.map(home=>home.id));
