// Stable reward identities, independent of scene geometry and display copy.
// The DeLorean and local service/tribute vehicles remain available at the start.
const rewardIds=[
 'ecto-1','a-team-van','tmnt-van','kitt','jurassic-explorer','mystery-machine',
 'simpsons-sedan','inspectormobile','kaneda-bike','batmobile-1989','optimus-prime',
 'airwolf','ferris-ferrari','cobra-hiss','benny-cab','thundertank'
];
export const vehicleUnlockSteps=Object.freeze(rewardIds.map((id,index)=>Object.freeze({id,percent:(index+1)*5})));
const thresholds=new Map(vehicleUnlockSteps.map(step=>[step.id,step.percent]));
export const isRewardVehicle=id=>thresholds.has(id);
export const vehicleUnlockThreshold=id=>thresholds.get(id)||0;
export function vehicleUnlocksAtPercent(percent){
 if(!Number.isFinite(percent))return [];
 return vehicleUnlockSteps.filter(step=>percent>=step.percent);
}
