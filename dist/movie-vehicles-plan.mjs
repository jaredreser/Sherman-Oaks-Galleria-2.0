import {freewayDeck,camarillo} from './freeway-plan.mjs';
import {towerPoint} from './executive-tower-plan.mjs';

// Playful film/television visitors use the ordinary driving system. Their
// larger bodies share one set of dimensions for collision, exits and shadows.
export const movieVehicleBodies=Object.freeze({
 'Ecto-1':Object.freeze({halfLength:3.34,halfWidth:1.15,height:3.05,wheelbase:3.86}),
 'A-Team van':Object.freeze({halfLength:2.70,halfWidth:1.22,height:2.55,wheelbase:3.10})
});
const ecto=[freewayDeck.west-47,camarillo.south+12],van=towerPoint(24,44);
export const movieVehicleHomes=Object.freeze([
 Object.freeze({id:'ecto-1',p:ecto,yaw:Math.PI,profile:'Ecto-1',name:'Ghostbusters Ecto-1',body:movieVehicleBodies['Ecto-1']}),
 Object.freeze({id:'a-team-van',p:van,yaw:0,profile:'A-Team van',name:'A-Team van',body:movieVehicleBodies['A-Team van']})
]);
export const movieVehicleStops=Object.freeze([
 {id:'ghostbusters-car',vehicleId:'ecto-1',name:'Ghostbusters Ecto-1 · west tunnel exit',directoryName:'Ghostbusters Ecto-1 · west of the 405',level:0,p:[ecto[0]+6,ecto[1]+2],target:ecto,pitch:-.12,fov:76,outdoor:true},
 {id:'a-team-van',vehicleId:'a-team-van',name:'A-Team van · behind Executive Tower',directoryName:'A-Team van · behind Executive Tower',level:0,p:[van[0]-6.5,van[1]+2],target:van,pitch:.03,fov:76,outdoor:true}
]);
export const movieVehicleAprons=Object.freeze([
 [ecto[0]-10,camarillo.south-1,ecto[0]+10,ecto[1]+17],
 [van[0]-11,van[1]-15,van[0]+11,van[1]+17]
]);
