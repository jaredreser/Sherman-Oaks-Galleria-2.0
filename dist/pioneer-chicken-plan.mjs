import {venturaCenterZ} from './road-grid.mjs';

// User-placed nostalgic landmark, with its appearance taken from the supplied
// Pioneer Chicken photograph. The site is across Ventura from the Marriott.
// Plan coordinates are shared with actual solid-wall collision and the map.
// Trade frontage with the 76 while retaining the restaurant's original size.
// The narrower forecourt fits between St. Cyril's garden and the new 76 lot.
const w=-384,n=608+venturaCenterZ(-340)-venturaCenterZ(-244),e=w+88,s=n+58;
const lot=[[w-6,venturaCenterZ(w-6)+40.25],[e+8,venturaCenterZ(e+8)+40.25],[e+8,s+26],[w-6,s+26]];
export const pioneerChicken={
 bounds:[w,n,e,s],roof:4.65,lot,lotOutline:lot,pylon:[e-4,n-25],
 doorX:w+34,archX:w+22,archBounds:[w+11,n+6,w+33,n+12],
 roofEquipment:[e-22,s-19,e-8,s-6],
};
