// Wheel distances are in metres. Small trackpad deltas accumulate like mouse detents.
export function createWheelWalk(){
 const rates=[.65,1,1.5,2,3];
 let pace=1,remainder=0,travel=0;
 return {
  get rate(){return rates[pace]},
  clear(){travel=0;remainder=0},
  roll(pixels,walking){
   if(!Number.isFinite(pixels)||!pixels)return;
   if(walking){
    travel=0;remainder-=pixels;
    const ticks=Math.trunc(remainder/75);
    if(ticks){pace=Math.max(0,Math.min(rates.length-1,pace+ticks));remainder-=ticks*75}
   }else{
    remainder=0;
    if(travel*pixels>0)travel=0;
    travel=Math.max(-2.8,Math.min(2.8,travel-pixels*.015));
   }
  },
  advance(seconds){
   const stride=Math.sign(travel)*Math.min(Math.abs(travel),8*seconds);
   travel-=stride;return stride;
  }
 };
}
