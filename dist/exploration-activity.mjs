// Count time spent interacting with the walkthrough, not an open background tab.
export function createActivePlayClock(idleSeconds=30){
 let previous=null,lastInput=-Infinity;
 return {
  note(time){if(Number.isFinite(time))lastInput=time},
  pause(){previous=null;lastInput=-Infinity},
  advance(time,{active=true,held=false}={}){
   if(!Number.isFinite(time))return 0;
   const elapsed=previous===null?0:(time-previous)/1000;previous=time;
   if(active&&held)lastInput=time;
   if(!active||elapsed<=0||elapsed>2||time-lastInput>idleSeconds*1000)return 0;
   return elapsed;
  }
 };
}
