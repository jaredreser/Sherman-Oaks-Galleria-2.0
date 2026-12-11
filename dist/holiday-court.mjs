import {gridMetres} from './district-plan.mjs';

// Match the clear elevator-court arrival, outside the stairs and display island.
export const christmasCourt={id:'christmas-court',name:'Christmas in the atrium',level:0,p:[160,222],target:[159,211],pitch:.078,fov:77};
export const holidayTreePoint=[155,211],santaPoint=[164,209],santaYaw=-2.55;

// The tree skirt and the Santa display occupy a single island on the ground floor.
export function holidayObstacle(gx,gz,height){
 if(Math.abs(height)>.35||Math.abs(gx-160)>12||Math.abs(gz-210)>8)return false;
 const tx=(gx-holidayTreePoint[0])*gridMetres,tz=(gz-holidayTreePoint[1])*gridMetres;
 if(tx*tx+tz*tz<1.30*1.30)return true;
 const dx=(gx-santaPoint[0])*gridMetres,dz=(gz-santaPoint[1])*gridMetres;
 return Math.abs(dx*Math.cos(santaYaw)-dz*Math.sin(santaYaw))<1.52 &&
        Math.abs(dx*Math.sin(santaYaw)+dz*Math.cos(santaYaw))<.70;
}
