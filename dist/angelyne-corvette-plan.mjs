import {venturaPoint,venturaYaw} from './road-grid.mjs';

// Compact C4-inspired proportions. Local -Z is forward and y=0 is the road.
// The plate deliberately uses the user's exact eight-letter spelling.
export const angelyneCorvetteSpec=Object.freeze({
 id:'angelyne-corvette',profile:'Pink Corvette',name:'Angelyne’s pink Corvette',
 // Westbound at the north curb, just west of the Valley Cleaners window.
 p:Object.freeze(venturaPoint([833,533])),y:-.11,yaw:-Math.PI/2-venturaYaw,
 plate:'ANGELYNE',
 body:Object.freeze({halfLength:2.30,halfWidth:.99,height:1.29,wheelbase:2.45}),
 // Automatic, controllable rear-wheel slip. Ordinary parking and reversing
 // keep full grip; faster tap tiers retain a manageable turning radius.
 handling:Object.freeze({steerSpeedLimit:18,drift:Object.freeze({
  startSpeed:7,fullSpeed:18,maxAngle:.42,buildRate:3.1,gripRate:5.6,brakeGripRate:10,counterSteerRate:8
 })}),
 wheelCenters:Object.freeze([-1.25,1.20].flatMap(z=>[-1,1].map(side=>Object.freeze([side*.74,.31,z])))),
 plates:Object.freeze([
  Object.freeze({front:true,center:Object.freeze([0,.36,-2.288]),width:.51,height:.19}),
  Object.freeze({front:false,center:Object.freeze([0,.46,2.288]),width:.51,height:.19})
 ])
});
