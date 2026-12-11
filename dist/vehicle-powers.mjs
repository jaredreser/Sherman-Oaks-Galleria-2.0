// Vehicle identity and ability state have no scene dependencies. Recreating a
// drive state from its fleet home therefore restores the same capability.
const specs={
 ghost:{kind:'ghost',name:'Ghost drive',action:null,automatic:true,description:'Ecto-1 passes through obstacles automatically and stays level on the ground.'},
 smash:{kind:'smash',name:'Smash through',action:null,automatic:true,description:'Optimus Prime cuts lasting passages through whatever is in the way.'},
 race:{kind:'race',name:'Racing mode',action:'Racing mode',automatic:false,description:'Switch the Ferrari into racing mode for stronger acceleration, brakes and higher road speed.'},
 jump:{kind:'jump',name:'Turbo Boost',action:'Turbo Boost',automatic:false,description:'Launch KITT into a forward jump. Land before boosting again.'},
 ramp:{kind:'ramp',name:'Build a ramp',action:'Build ramp',automatic:false,description:'The A-Team van can build a driveable ramp on clear, level ground.'},
 flight:{kind:'flight',name:'Hover and fly',action:'Hover / land',automatic:false,description:'Airwolf, the DeLorean and the Jetsons car can hover, fly and land.'}
};
for(const spec of Object.values(specs))Object.freeze(spec);
const identities={
 'ecto-1':'ghost','Ecto-1':'ghost',
 'optimus-prime':'smash','Optimus Prime':'smash',
 'ferris-ferrari':'race','Ferris Ferrari':'race',
 kitt:'jump',KITT:'jump',
 'a-team-van':'ramp','A-Team van':'ramp',
 delorean:'flight',DeLorean:'flight'
};
export function abilityFor(vehicle){
 if(!vehicle)return null;
 const kind=typeof vehicle==='string'?(identities[vehicle]||vehicle):
  vehicle.power||identities[vehicle.id]||identities[vehicle.vehicleId]||identities[vehicle.profile]||(vehicle.canFly?'flight':null);
 return specs[kind]||null;
}
export function initialPowerState(home){
 return {vehicleId:home.id||null,power:abilityFor(home)?.kind||null,raceMode:false,
  powerCooldown:0,powerMessage:'',jumpKind:null,rampDeparture:null};
}
export const racingHandling=Object.freeze({forwardSpeed:36,reverseSpeed:6.8,acceleration:12,
 reverseAcceleration:5.4,brake:24,steerResponse:4.4,steerReturn:5.2,fastSteer:.21,steerSpeedLimit:36});
export function handlingFor(car){return abilityFor(car)?.kind==='race'&&car.raceMode?racingHandling:car.handling}
export const turboBoost=Object.freeze({verticalSpeed:9.2,forwardSpeed:14,impulse:5,cooldown:2.4});
export function activateVehiclePower(car){
 const kind=abilityFor(car)?.kind;
 if(kind==='race'){
  car.raceMode=!car.raceMode;
  car.powerMessage=car.raceMode?'Racing mode on':'Racing mode off';
  return {ok:true,kind,message:car.powerMessage};
 }
 if(kind==='jump'){
  if(car.airborne||car.flightMode&&car.flightMode!=='drive')return {ok:false,kind,message:'Land before using Turbo Boost again.'};
  if(car.powerCooldown>0)return {ok:false,kind,message:'Turbo Boost is recharging.'};
  car.airborne=true;car.jumpKind='turbo';car.verticalSpeed=turboBoost.verticalSpeed;
  car.speed=Math.max(turboBoost.forwardSpeed,car.speed+turboBoost.impulse);
  car.powerCooldown=turboBoost.cooldown;car.powerMessage='Turbo Boost!';
  return {ok:true,kind,message:car.powerMessage};
 }
 return {ok:false,kind:kind||null,message:kind&&specs[kind].automatic?'This ability is always active.':'No activated ability for this vehicle.'};
}
