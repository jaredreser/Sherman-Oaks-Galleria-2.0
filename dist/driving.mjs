import {deloreanHome} from './delorean.mjs';
import {motorInnBounds,motorInnWing,motorInnFixture} from './motor-inn.mjs';
import {SCALE,RISE,heightAt} from './plan.mjs';
import {boulevard,districtBounds,inRect,streetCars} from './district-plan.mjs';
import {camarillo,freewayVehicleHeight,westShift,westPoint} from './freeway-plan.mjs';
import {lowerParking,lowerPlazaHeight,onParkingDrive,lowerCars} from './lower-plaza-plan.mjs';
import {northGarageBounds,northGarageHeight,northRoofLaunch} from './north-parking.mjs';

export const playerCarSpawn={p:westPoint([-64,431]),yaw:0};
const halfLength=2.18,halfWidth=.98,wheelbase=2.42;
const [west,north,east,south]=northGarageBounds;
const westDrive=[-78,camarillo.center,-52,boulevard.ventura[0]];
const garageMouth=[-52,-128,west,-106];
const eastApron=[east,-142,boulevard.sepulveda[0],-91];
const eastSpur=[255,camarillo.south,290,eastApron[1]];
const clamp=(x,lo,hi)=>Math.max(lo,Math.min(hi,x));
const approach=(from,to,step)=>from+clamp(to-from,-step,step);
const clear=()=>false;
const paints=[0xcfbd8a,0x8d503e,0x7696a1,0xdbd7bd];
const roofs=[0xeee2bd,0xdcba9d,0xcdd8d1,0xdad1bc];
const finishes=['Champagne','Copper','Slate blue','Ivory'];
const undergroundPaint={burgundy:0x834255,teal:0x418081,cream:0xd9c8a2};
export const fleetHomes=[
 {...playerCarSpawn,profile:'coupe',paint:0x993548,roof:0xf0dbb8,name:'Garnet touring coupe'},
 {p:[274,-98],yaw:-Math.PI/2,profile:'coupe',paint:0x45777d,roof:0xe0d7b9,name:'Pacific teal touring coupe'},
 ...streetCars.map(({p,angle,tint,y},i)=>{
  const onBoulevard=p[1]>=boulevard.ventura[0]&&p[1]<=boulevard.ventura[1]||
   p[0]>=boulevard.sepulveda[0]&&p[0]<=boulevard.sepulveda[1];
  const profile=i%3===1?'wagon':'sedan';
  return {p,y:y??(onBoulevard?-.11:0),yaw:Math.PI/2-angle,profile,paint:paints[tint],roof:roofs[tint],name:finishes[tint]+' '+profile};
 }),
 ...lowerCars.map(({p,color,yaw=0},i)=>{
  const profile=i%3===0?'wagon':'sedan';
  return {p,y:-RISE,yaw,profile,paint:undergroundPaint[color],roof:0xe1d8c1,name:color[0].toUpperCase()+color.slice(1)+' '+profile};
 }),
 deloreanHome
];
export function createDriveState(home=playerCarSpawn){
 return {x:home.p[0],z:home.p[1],y:home.y??0,yaw:home.yaw,speed:0,steer:0,pitch:0,
  airborne:false,verticalSpeed:0,landedOffroad:false};
}
export function nearestParkedCar(cars,x,z,y){
 let nearest=-1,distance=Infinity;
 for(let i=0;i<cars.length;i++){
  const car=cars[i];
  if(!canEnterCar(car,x,z,y))continue;
  const d=(car.x-x)**2+(car.z-z)**2;
  if(d<distance){nearest=i;distance=d}
 }
 return nearest;
}
export function carContains(car,x,z,y,margin=0){
 const dx=(x-car.x)*SCALE,dz=(z-car.z)*SCALE;
 if(Math.abs(y-car.y)>1.55||Math.abs(dx)>2.4+1.42*margin||Math.abs(dz)>2.4+1.42*margin)return false;
 const s=Math.sin(car.yaw),c=Math.cos(car.yaw);
 return Math.abs(dx*s-dz*c)<halfLength+margin&&Math.abs(dx*c+dz*s)<halfWidth+margin;
}
function onStreet(x,z){
 return (z>=boulevard.ventura[0]&&z<=boulevard.ventura[1])||
  (x>=boulevard.sepulveda[0]&&x<=boulevard.sepulveda[1])||
  (z>=camarillo.north&&z<=camarillo.south&&x>=camarillo.west&&x<=camarillo.east)||
  inRect(x-westShift(z),z,westDrive)||inRect(x,z,garageMouth)||inRect(x,z,eastApron)||inRect(x,z,eastSpur);
}
// x and z use the original tracing grid. Heights, velocities and car dimensions use metres.
function support(x,z,previous,blocked,offroad=false,wilderness=false){
 if(blocked(x,z,wilderness?0:previous))return null;
 if(wilderness)return inRect(x,z,districtBounds)?0:null;
 const highway=freewayVehicleHeight(x,z,previous);
 if(highway!==undefined)return highway;
 if(!inRect(x,z,districtBounds))return null;
 if(inRect(x,z,motorInnBounds)||inRect(x,z,motorInnWing)||motorInnFixture(x,z))return null;
 if(inRect(x,z,northGarageBounds))return northGarageHeight(x,z,previous)??null;
 if(onParkingDrive(x,z)||inRect(x,z,lowerParking))return lowerPlazaHeight(x,z,previous,RISE)??null;
 if(Math.abs(previous)>.4)return null;
 if(onStreet(x,z))return z>=boulevard.ventura[0]&&z<=boulevard.ventura[1]||
  x>=boulevard.sepulveda[0]&&x<=boulevard.sepulveda[1]?-.11:0;
 // An angled roof jump can land on the open grounds bordering the east apron.
 // Keep that short trip back to the pavement on unobstructed ground.
 if(offroad&&x>east&&z>camarillo.south&&z<south+28&&x<boulevard.sepulveda[0])return 0;
 return null;
}
function beyondLip(x,z){
 return x>northRoofLaunch.lip&&z>northRoofLaunch.north&&z<northRoofLaunch.south;
}
function launchHeight(x){
 const ramp=northRoofLaunch;
 return ramp.roof+ramp.lift*clamp((x-ramp.start)/(ramp.lip-ramp.start),0,1);
}
function bodyGround(x,z,yaw,previous,blocked,offroad,wilderness=false){
 const ground=support(x,z,previous,blocked,offroad,wilderness);
 if(ground===null)return null;
 const s=Math.sin(yaw)/SCALE,c=Math.cos(yaw)/SCALE;
 const approachingLip=!wilderness&&ground>=northRoofLaunch.roof&&x>=northRoofLaunch.start&&x<=northRoofLaunch.lip;
 // Probe both edges and the centre at five stations, using the adjoining station's
 // height to cross ramp crests without accidentally selecting another garage deck.
 const sample=(along,side,near)=>{
  const px=x+s*along+c*side,pz=z-c*along+s*side;
  if(approachingLip&&beyondLip(px,pz)&&!blocked(px,pz,near))return launchHeight(px);
  return support(px,pz,near,blocked,offroad,wilderness);
 };
 if(sample(0,-halfWidth,ground)===null||sample(0,halfWidth,ground)===null)return null;
 let front=ground,rear=ground;
 for(const sign of [-1,1]){
  let h=ground;
  for(let row=1;row<=2;row++){
   const along=sign*row*halfLength/2;
   h=sample(along,0,h);
   if(h===null||sample(along,-halfWidth,h)===null||sample(along,halfWidth,h)===null)return null;
  }
  if(sign===1)front=h;else rear=h;
 }
 return {y:ground,pitch:Math.atan2(front-rear,2*halfLength)};
}
function moveAirborne(car,dt){
 const vx=Math.sin(car.yaw)*car.speed,vz=-Math.cos(car.yaw)*car.speed;
 car.x+=vx*dt/SCALE;car.z+=vz*dt/SCALE;
 car.y+=car.verticalSpeed*dt-4.905*dt*dt;car.verticalSpeed-=9.81*dt;
 car.pitch=approach(car.pitch,Math.max(-.24,Math.atan2(car.verticalSpeed,Math.max(1,Math.abs(car.speed)))),dt*.55);
 if(car.y>0)return;
 car.x=Math.max(east+halfLength/SCALE+.1,car.x);
 car.y=0;car.airborne=false;car.verticalSpeed=0;car.pitch=0;car.speed*=.79;
 car.landedOffroad=true;
}
function driveStep(car,controls,dt,blocked,wilderness=false){
 // The garage, ramps and streets do not exist in the landscape era.
 if(wilderness){car.y=0;car.pitch=0;car.airborne=false;car.verticalSpeed=0;car.landedOffroad=false}
 if(car.airborne){moveAirborne(car,dt);return}
 const gas=Number(controls.forward||0)-Number(controls.reverse||0);
 const turn=Number(controls.right||0)-Number(controls.left||0);
 const fast=Math.min(1,Math.abs(car.speed)/18);
 const maxSteer=.65-.39*fast;
 car.steer=approach(car.steer,clamp(turn,-1,1)*maxSteer,(turn?2.9:3.8)*dt);
 if(controls.brake)car.speed=approach(car.speed,0,11*dt);
 else if(gas) {
  const braking=gas*car.speed<0;
  const acceleration=braking?8.4:gas>0?4.6:3;
  car.speed=clamp(car.speed+gas*acceleration*dt,-4.6,18);
 }else car.speed=approach(car.speed,0,(.85+.045*Math.abs(car.speed))*dt);
 if(car.speed===0)return;
 const distance=car.speed*dt,rotation=distance*Math.tan(car.steer)/wheelbase;
 const mid=car.yaw+rotation*.5,nextYaw=car.yaw+rotation;
 const x=car.x+distance*Math.sin(mid)/SCALE,z=car.z-distance*Math.cos(mid)/SCALE;
 if(!wilderness&&car.y>=northRoofLaunch.roof&&car.x<=northRoofLaunch.lip&&beyondLip(x,z)){
  car.airborne=true;
  const grade=northRoofLaunch.lift/((northRoofLaunch.lip-northRoofLaunch.start)*SCALE);
  car.verticalSpeed=Math.sin(mid)*car.speed*grade;
  car.x=x;car.z=z;car.y=launchHeight(x);car.yaw=nextYaw;return;
 }
 const ground=bodyGround(x,z,nextYaw,car.y,blocked,car.landedOffroad,wilderness);
 if(!ground){car.speed=0;return}
 car.x=x;car.z=z;car.y=ground.y;car.yaw=nextYaw;
 car.pitch=approach(car.pitch,ground.pitch,dt*1.35);
 if(car.landedOffroad&&inRect(x,z,[east+8,eastApron[1]+8,eastApron[2]-8,eastApron[3]-8]))car.landedOffroad=false;
}
// Small swept increments keep fast cars behind bollards and narrow barriers at any frame rate.
export function advanceCar(car,controls,dt,openTunnel,blocked=clear,wilderness=false){
 if(!Number.isFinite(dt)||dt<=0)return car;
 const elapsed=Math.min(dt,.25);
 const steps=Math.max(1,Math.ceil(elapsed*120));
 for(let i=0;i<steps;i++)driveStep(car,controls,elapsed/steps,blocked,wilderness);
 return car;
}
export function canEnterCar(car,x,z,y){
 return !car.airborne&&Math.abs(car.speed)<.25&&Math.abs(y-car.y)<.65&&
  Math.hypot(x-car.x,z-car.z)*SCALE<3.25;
}
export function carExitPoint(car,openTunnel,blocked=clear,wilderness=false){
 if(car.airborne||Math.abs(car.speed)>.25)return null;
 const s=Math.sin(car.yaw),c=Math.cos(car.yaw);
 for(const [side,along] of [[-1.42,0],[1.42,0],[-1.42,-.85],[1.42,-.85],[0,-2.68],[0,2.68]]){
  const dx=(side*c+along*s)/SCALE,dz=(side*s-along*c)/SCALE;
  let h=car.y,reachable=true;
  for(let i=1;i<=6;i++){
   const px=car.x+dx*i/6,pz=car.z+dz*i/6;
   if(blocked(px,pz,h)){reachable=false;break}
   const next=wilderness?(inRect(px,pz,districtBounds)?0:null):heightAt(px,pz,h,0,openTunnel);
   if(next===null||next===undefined||Math.abs(next-h)>.34){reachable=false;break}
   h=next;
  }
  if(reachable)return {p:[car.x+dx,car.z+dz],height:h};
 }
 return null;
}
