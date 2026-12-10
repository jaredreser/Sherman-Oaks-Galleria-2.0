// These controls use pointer events for holding or dragging, not synthesized
// clicks. Cancel Safari's separate long-press behavior only on those surfaces.
export const heldGameplaySelector='#walk,[data-move],[data-flight],#canyon-left,#canyon-right,#pinball-left,#pinball-right,#photo-hold';
export function installGameplayTouchGuards(root){
 const nodes=[...root.querySelectorAll(heldGameplaySelector)];
 const prevent=event=>{if(event.cancelable)event.preventDefault()};
 for(const node of nodes){
  node.addEventListener('contextmenu',prevent);
  node.addEventListener('selectstart',prevent);
  node.addEventListener('touchstart',prevent,{passive:false});
 }
 return ()=>{for(const node of nodes){
  node.removeEventListener('contextmenu',prevent);
  node.removeEventListener('selectstart',prevent);
  node.removeEventListener('touchstart',prevent);
 }};
}

// Yaw is negated when assigned to the Three.js camera. These signs mean a
// right/up finger motion looks right/up; fixed scenery moves the opposite way.
// A deliberate Drag scene preference reverses both axes for touch only.
export function lookDelta(dx,dy,{pointerType='mouse',invertTouch=false}={}){
 const direction=pointerType==='touch'&&invertTouch?-1:1;
 return {yaw:(Number.isFinite(dx)?dx:0)*.0042*direction,pitch:-(Number.isFinite(dy)?dy:0)*.0036*direction};
}

export function createLookGesture(){
 let owner=null;
 const owns=event=>owner!==null&&event?.pointerId===owner.id;
 const validPoint=event=>Number.isFinite(event?.clientX)&&Number.isFinite(event?.clientY);
 const delta=event=>{
  const dx=event.clientX-owner.x,dy=event.clientY-owner.y;
  owner.x=event.clientX;owner.y=event.clientY;owner.travel+=Math.hypot(dx,dy);
  return {dx,dy,pointerType:owner.type,travel:owner.travel};
 };
 return {
  get pointerId(){return owner?.id??null},
  get pointerType(){return owner?.type??null},
  get travel(){return owner?.travel??0},
  start(event){
   if(owner!==null||event?.pointerId==null||!validPoint(event))return false;
   // The looking finger may be a secondary touch while another holds an arrow.
   owner={id:event.pointerId,type:event.pointerType||'mouse',x:event.clientX,y:event.clientY,travel:0};return true;
  },
  move(event){if(!owns(event)||!validPoint(event))return null;return delta(event)},
  end(event){
   if(!owns(event))return null;
   if(validPoint(event))delta(event);
   const result={tap:event.button===0&&owner.travel<5,pointerType:owner.type,travel:owner.travel};
   owner=null;return result;
  },
  cancel(event){
   if(owner===null||event!==undefined&&!owns(event))return false;
   owner=null;return true;
  }
 };
}
