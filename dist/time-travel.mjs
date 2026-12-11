// A new lighting choice replenishes the five free era changes. State lives
// for the current visit; entering the DeLorean keeps it unlocked after exiting.
export const DELOREAN_MESSAGE='If you want to keep traveling through time, you’ll need to find your DeLorean. Can you remember where you parked it?';
export const WILDERNESS_LOCKED_MESSAGE='Enter the DeLorean to unlock the 1880s.';
export const TIME_TRAVEL_LIMIT=5;
const years=Object.freeze({wilderness:1880,brick:1980,photo:1990,modern:2000});

function checkEra(era){
 if(!Object.hasOwn(years,era))throw new RangeError('Unknown time travel era: '+era);
}

export function createTimeTravelState(initialEra='brick'){
 checkEra(initialEra);
 if(initialEra==='wilderness')throw new RangeError('The 1880s must be unlocked by entering the DeLorean.');
 return {era:initialEra,switches:0,unlocked:false};
}

export function unlockTimeTravel(state){
 return state.unlocked?state:{...state,unlocked:true};
}

// The header's hidden shortcut removes the visit's ordinary era-switch limit.
// DeLorean discovery and the 1880s remain a separate, earned unlock.
export function unlockEraSwitching(state){
 return state.unlimitedSwitches?state:{...state,unlimitedSwitches:true};
}

export function refreshTimeTravelAllowance(state){
 return state.unlocked||state.unlimitedSwitches||state.switches===0?state:{...state,switches:0};
}

// Evaluate before changing scenery, URL, vehicle placement, or the selected
// control. Assign result.state only after the requested scene change succeeds.
// count:false is for initial loading, and does not bypass either travel lock.
export function requestEraChange(state,era,{count=true}={}){
 checkEra(era);
 if(era===state.era)return {allowed:true,changed:false,message:null,state};
 if(!state.unlocked){
  const message=era==='wilderness'?WILDERNESS_LOCKED_MESSAGE:
   !state.unlimitedSwitches&&state.switches>=TIME_TRAVEL_LIMIT&&years[era]>years[state.era]?DELOREAN_MESSAGE:null;
  if(message)return {allowed:false,changed:false,message,state};
 }
 return {allowed:true,changed:true,message:null,
  state:{...state,era,switches:state.switches+(count?1:0)}};
}
