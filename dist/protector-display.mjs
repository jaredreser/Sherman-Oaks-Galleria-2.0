import {gridMetres} from './district-plan.mjs';

// Suite 109 opens west onto the Level 1 concourse.
export const protectorCenter=[226.1,315.8];
export const protectorYaw=-1.49;
export const protectorWall={x:234,z:315.5,width:4.8,halfRoom:10,front:218};
export const protectorStop={id:'chopping-mall-bot',name:'Incredible Machine',directoryName:'Incredible Machine · Chopping Mall bot',level:0,p:[217.8,312.9],target:protectorCenter,pitch:-.22,fov:54};

export function nearProtector(x,z,y){
 if(Math.abs(y)>.18||x<215.5||x>=protectorWall.x||z<305||z>326)return false;
 return Math.hypot(x-protectorCenter[0],z-protectorCenter[1])*gridMetres<3.65;
}

export function protectorBlocks(x,z){
 const dx=(x-protectorCenter[0])*gridMetres,dz=(z-protectorCenter[1])*gridMetres;
 if(Math.abs(dx)<1.1&&Math.abs(dz)<1.1){
  const c=Math.cos(protectorYaw),s=Math.sin(protectorYaw);
  if(Math.abs(c*dx-s*dz)<.78&&Math.abs(s*dx+c*dz)<.62)return true;
 }
 const {x:rear,z:middle,halfRoom,front}=protectorWall;
 if(x<front-.45||x>rear+.55)return false;
 const across=Math.abs(z-middle);
 return (Math.abs(x-rear)*gridMetres<.17&&across<=halfRoom+.4)||
  Math.abs(across-halfRoom)*gridMetres<.14;
}
