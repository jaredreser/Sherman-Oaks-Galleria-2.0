import {setHudProperty,setHudAttribute} from './hud-updates.mjs';

const directions=['N','NE','E','SE','S','SW','W','NW'];
const names=['north','northeast','east','southeast','south','southwest','west','northwest'];

// The plan's north is -Z. Walking, bikes and vehicles use a clockwise yaw:
// 0 looks north, +PI/2 east. A ladder driver's look offset is added by walk.
export function compassBearing(yaw){
 if(!Number.isFinite(yaw))return null;
 return (Math.round(yaw*180/Math.PI)%360+360)%360;
}

export function createCompass({element,direction,bearing}){
 let previous=null;
 return {
  update(yaw){
   const degrees=compassBearing(yaw);
   if(degrees===null||degrees===previous)return;
   previous=degrees;
   const index=Math.round(degrees/45)%8,label=`Facing ${names[index]}, ${degrees} degrees clockwise from north`;
   setHudProperty(direction,'textContent',directions[index]);
   setHudProperty(bearing,'textContent',String(degrees).padStart(3,'0')+'°');
   setHudAttribute(element,'aria-label',label);
   setHudProperty(element,'title',label);
  }
 };
}
