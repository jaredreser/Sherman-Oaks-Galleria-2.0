import {collettHousePoint} from './collett-house-plan.mjs';

// Barry's photographed cars are fixed, locked neighborhood props. They never
// enter the playable fleet, unlock catalogue, discovery count or saved state.
// Positions use the .31 m plan grid; dimensions and query margins use metres.
const M=.31,F=Object.freeze;
const car=(id,name,local,length,width,height)=>F({
 id,name,p:F(collettHousePoint(...local)),local:F(local),yaw:Math.PI/2,baseY:.012,
 length,width,height,drivable:false,static:true,facing:'east'
});
export const barrysCars=F([
 car('barrys-mercedes','Barry’s 1997 Mercedes-Benz S-Class',[4.3,3.45],5.24,2.18,1.53),
 car('barrys-land-cruiser','Barry’s 1997 Toyota Land Cruiser',[4.3,-1.55],5.02,2.20,2.04)
]);

const localPoint=(car,x,z)=>{
 const dx=(x-car.p[0])*M,dz=(z-car.p[1])*M,c=Math.cos(car.yaw),s=Math.sin(car.yaw);
 return [c*dx+s*dz,-s*dx+c*dz];
};
const inside=(car,x,z,margin=0)=>{
 const [u,v]=localPoint(car,x,z);
 return Math.abs(u)<=car.width/2+margin&&Math.abs(v)<=car.length/2+margin;
};
export function barrysCarFootprint(car,margin=0){
 const w=car.width/2+margin,l=car.length/2+margin,c=Math.cos(car.yaw),s=Math.sin(car.yaw);
 return [[-w,-l],[w,-l],[w,l],[-w,l]].map(([u,v])=>[car.p[0]+(c*u-s*v)/M,car.p[1]+(s*u+c*v)/M]);
}
const corners=barrysCars.flatMap(car=>barrysCarFootprint(car));
const parcel=F([Math.min(...corners.map(p=>p[0])),Math.min(...corners.map(p=>p[1])),Math.max(...corners.map(p=>p[0])),Math.max(...corners.map(p=>p[1]))]);
const outside=(x,z,margin=0)=>{const m=margin/M;return x<parcel[0]-m||z<parcel[1]-m||x>parcel[2]+m||z>parcel[3]+m;};
export function barrysCarBlocked(x,z,y=0,bodyHeight=1.64,margin=.12){
 if(outside(x,z,margin))return false;
 return barrysCars.some(car=>y<car.baseY+car.height-.015&&y+bodyHeight>car.baseY+.015&&inside(car,x,z,margin));
}
export function barrysCarSolidHeight(x,z,margin=0){
 if(outside(x,z,margin))return undefined;
 let top;
 for(const car of barrysCars)if(inside(car,x,z,margin))top=Math.max(top??-Infinity,car.baseY+car.height);
 return top;
}
export function nearbyBarrysCar(x,z,y=0,range=2){
 if(outside(x,z,range))return null;
 let found=null,best=Infinity;
 for(const car of barrysCars){
  if(y>car.baseY+car.height+.35||y+1.64<car.baseY-.10)continue;
  const [u,v]=localPoint(car,x,z),distance=Math.hypot(Math.max(0,Math.abs(u)-car.width/2),Math.max(0,Math.abs(v)-car.length/2));
  if(distance<=range&&distance<best){found=car;best=distance;}
 }
 return found;
}
