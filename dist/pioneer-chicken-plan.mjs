import {venturaCenterZ} from './road-grid.mjs';

// User-placed nostalgic landmark, with its appearance taken from the supplied
// Pioneer Chicken photograph. The site is across Ventura from the Marriott.
// Plan coordinates are shared with actual solid-wall collision and the map.
export const pioneerChicken={
 bounds:[-288,608,-200,666],
 roof:4.65,
 lot:[[-314,venturaCenterZ(-314)+40.25],[-158,venturaCenterZ(-158)+40.25],[-158,692],[-314,692]],
 pylon:[-180,583],
};
