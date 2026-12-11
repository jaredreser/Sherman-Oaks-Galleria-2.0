import {northRoofLaunch} from './north-parking.mjs';

// Two rooftop discoveries share the highest north-garage deck. Their homes
// append to the fleet so every established vehicle and journal ID stays put.
const freeze=Object.freeze;
export const jetsonsFlightCeiling=70;
export const cartoonVehicleBodies=freeze({
 'flintstones-car':freeze({halfLength:2.65,halfWidth:1.35,height:2.40,wheelbase:2.9,driverEye:1.60}),
 'jetsons-car':freeze({halfLength:2.75,halfWidth:1.85,height:2.55,wheelbase:2.5,driverEye:1.40,flightTiltEnvelope:true})
});
const flintstonesHandling=freeze({forwardSpeed:13,reverseSpeed:4.0,acceleration:4.2,reverseAcceleration:3.2,
 brake:12,steerResponse:4.0,steerReturn:4.6,fastSteer:.25});
export const flintstonesHome=freeze({id:'flintstones-car',profile:'Flintstones car',name:'The Flintstones family car',
 p:freeze([27,-136]),y:northRoofLaunch.roof,yaw:Math.PI,body:cartoonVehicleBodies['flintstones-car'],handling:flintstonesHandling});
export const jetsonsHome=freeze({id:'jetsons-car',profile:'Jetsons car',name:'The Jetsons flying car',
 p:freeze([63,-136]),y:northRoofLaunch.roof,yaw:Math.PI,body:cartoonVehicleBodies['jetsons-car'],canFly:true});
export const cartoonVehicleHomes=freeze([flintstonesHome,jetsonsHome]);
export const cartoonVehicleIds=new Set(cartoonVehicleHomes.map(home=>home.id));
export const cartoonVehicleStops=freeze(cartoonVehicleHomes.map(home=>freeze({
 id:home.id,vehicleId:home.id,name:home.name,directoryName:home.name+' · north garage roof',
 p:freeze([home.p[0]+(home.body.halfWidth+.85)/.31,home.p[1]+2]),target:home.p,
 height:home.y,level:0,pitch:.08,fov:68,outdoor:true,regional:true,shared:true
})));
