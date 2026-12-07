import {gymRopePlan} from './gymnastics-plan.mjs';

// The caller owns era availability, camera pose and keyboard/touch input.
// This controller never teleports an elevated visitor to the floor: lowering
// descends at a bounded speed and only finishes after reaching the landing mat.
export function createGymRopeClimb(){
 let rope=null,height=0,lowering=false,topReached=false;
 const nearby=(x,z,y=0)=>gymRopePlan.find(r=>Math.abs(y-r.baseHeight)<.36&&Math.hypot(x-r.stance[0],z-r.stance[1])*.31<=r.approachRadius)||null;
 function cancel(){rope=null;height=0;lowering=false;topReached=false}
 return {
  nearby,active:()=>!!rope,
  start(x,z,y=0){
   if(rope)return false;const found=nearby(x,z,y);if(!found)return false;
   rope=found;height=0;lowering=false;topReached=false;return true;
  },
  lower(){if(!rope)return false;lowering=true;return true},
  cancel,
  update(dt,axis=0){
   if(!rope)return null;
   const seconds=Math.max(0,Math.min(.1,Number.isFinite(dt)?dt:0)),input=lowering?-1:Math.max(-1,Math.min(1,Number.isFinite(axis)?axis:0));
   height=Math.max(0,Math.min(rope.maxHeight,height+input*(input<0?rope.lowerSpeed:rope.climbSpeed)*seconds));
   const reachedTop=height>=rope.maxHeight&&!topReached;if(reachedTop)topReached=true;
   const finished=height===0&&input<0;
   const pose={x:rope.stance[0],z:rope.stance[1],y:rope.baseHeight+height,height,maxHeight:rope.maxHeight,reachedTop,finished,lowering,ropeId:rope.id};
   if(finished)cancel();return pose;
  }
 };
}
