import {vanNuysAirport} from './van-nuys-airport-plan.mjs';
import {vehicleCurbHome} from './vehicle-curb-plan.mjs';
import {vehicleLocationLabel} from './vehicle-location-data.mjs';

// Deliberately compact game proportions, not surveyed aircraft dimensions.
// Local -Z is the nose. Keep the overhead rotor separate from the ground hull
// so a visitor can walk underneath it to the cockpit door.
const mainRotor=Object.freeze({center:Object.freeze([0,3.48,-.65]),radius:5.20,halfThickness:.055});
const tailRotor=Object.freeze({center:Object.freeze([.36,2.37,5.35]),radius:.78,halfThickness:.045});
const body=Object.freeze({halfLength:6.25,halfWidth:1.82,height:3.75,wheelbase:4.25,
 doorAlong:2.10,driverEye:1.75,mainRotor,flightHalfWidth:5.20,flightHalfLength:6.25});

export const airwolfDimensions=Object.freeze({body,mainRotor,tailRotor,
 labels:Object.freeze({text:'AIRWOLF',halfWidth:1.121,z:.01,y:1.70,width:2.20,height:.30})});

export const airwolfHome=Object.freeze({
 id:'airwolf',profile:'Airwolf',name:'Airwolf helicopter',canFly:true,
 p:vanNuysAirport.airwolfPad,y:0,yaw:Math.PI/4,body,
 handling:Object.freeze({forwardSpeed:7,reverseSpeed:3,acceleration:2.4,reverseAcceleration:1.8,brake:7,steerResponse:2.3,steerReturn:3.1}),
 camera:Object.freeze({type:'aircraft',followDistance:15,followHeight:6.2,targetHeight:2.0})
});

const curbAirwolf=vehicleCurbHome(airwolfHome),curbViewDistance=8/.31;
export const airwolfStop=Object.freeze({id:'airwolf',vehicleId:'airwolf',name:'Airwolf · '+vehicleLocationLabel('airwolf'),level:0,height:curbAirwolf.y,
 p:Object.freeze([curbAirwolf.p[0]+Math.cos(curbAirwolf.yaw)*curbViewDistance,curbAirwolf.p[1]+Math.sin(curbAirwolf.yaw)*curbViewDistance]),
 target:curbAirwolf.p,pitch:.025,fov:62,outdoor:true,shared:true});
