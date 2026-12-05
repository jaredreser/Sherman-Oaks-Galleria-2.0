// A short released press followed by another press raises that direction's
// speed for the final hold. Keyboard repeat and overlapping aliases are one
// continuous hold, so neither can increase the tier. Times are milliseconds.
export const tapSpeedWindow=330;
export const tapSpeedMultipliers=Object.freeze([1,2,3]);

export function createTapSpeed(){
 const opposite={forward:'reverse',reverse:'forward',rise:'descend',descend:'rise'};
 const states=new Map(Object.keys(opposite).map(action=>[action,{held:new Set(),taps:0,lastPress:-Infinity}]));
 const owners=new Map();
 const clearChain=state=>{state.taps=0;state.lastPress=-Infinity};
 function multiplier(action){
  const state=states.get(action);
  return state?.held.size?tapSpeedMultipliers[Math.max(0,state.taps-1)]:1;
 }
 function press(action,token,time){
  const state=states.get(action);
  if(!state||typeof token!=='string'||!token||!Number.isFinite(time))return 1;
  // A physical key or captured pointer must be released before its next tap.
  if(owners.has(token))return multiplier(action);
  const other=states.get(opposite[action]);
  clearChain(other);
  if(other.held.size)clearChain(state);
  if(!state.held.size){
   const interval=time-state.lastPress;
   state.taps=interval>=0&&interval<=tapSpeedWindow?Math.min(3,state.taps+1):1;
   state.lastPress=time;
  }
  state.held.add(token);owners.set(token,action);
  return multiplier(action);
 }
 function release(token){
  const action=owners.get(token);
  if(!action)return false;
  owners.delete(token);states.get(action).held.delete(token);
  return true;
 }
 function reset(){
  owners.clear();
  for(const state of states.values()){state.held.clear();clearChain(state)}
 }
 return {press,release,multiplier,reset};
}
