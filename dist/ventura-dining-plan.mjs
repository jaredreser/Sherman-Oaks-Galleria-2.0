import {venturaCenterZ,venturaYaw} from './road-grid.mjs';

// Both restaurants face the same sloping stretch of Ventura. Each local plan
// uses metres east along the curb (u) and back into its own property (v).
const centerX=-650,metres=.31;
const eastX=Math.cos(venturaYaw),eastZ=-Math.sin(venturaYaw);
export function diningParcel(side){
 const curbZ=venturaCenterZ(centerX)+side*40;
 function point(u,v){
  return [centerX+(u*eastX-side*v*eastZ)/metres,curbZ+(u*eastZ+side*v*eastX)/metres];
 }
 function local(x,z){
  const dx=(x-centerX)*metres,dz=(z-curbZ)*metres;
  return [eastX*dx+eastZ*dz,side*(-eastZ*dx+eastX*dz)];
 }
 return {point,local};
}
const north=diningParcel(-1),south=diningParcel(1);
// Two parallel white stripes link the pedestrian approaches on Ventura.
export const diningCrosswalk=[2.5,5.5].map(u=>[north.point(u,-.18),south.point(u,-.18)]);
export const venturaDiningStop={
 id:'ventura-restaurants',name:'Ventura Boulevard · IHOP & McDonald’s',directoryName:'Ventura Boulevard · IHOP & McDonald’s',
 p:south.point(-44,-8),target:south.point(1,-8.73),height:-.11,level:0,pitch:.0716,fov:52,outdoor:true,regional:true
};
