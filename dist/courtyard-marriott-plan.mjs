import {venturaCenterZ} from './road-grid.mjs';

// A light exterior landmark based on Marriott's Sherman Oaks gallery and the
// supplied neighborhood map. Proportions are an interpretation, not a survey.
// The requested branding is shared by the three built eras of the game.
// Reference: https://www.marriott.com/en-us/hotels/laxsf-courtyard-los-angeles-sherman-oaks/photos/
const bounds=[-335,350,-150,461];
const tower=[-328,353,-169,406];
const curbZ=x=>venturaCenterZ(x)-40;
const apron=[[-354,330],[-132,330],[-132,curbZ(-132)],[-354,curbZ(-354)]];

export const courtyardHotel={
 bounds,tower,apron,roof:43,podiumHeight:10.2,
 guestRows:11,guestBase:10.5,guestRise:2.8,
 canopy:[-274,460.8,-214,471.6],
 entrance:[-244,461],
 driveway:[[-143,332],[-143,472],[-244,475]],
 boulevardEntry:[-143,curbZ(-143)],
};

// Ground collisions use only the solid podium. The entire forecourt and the
// cantilevered entrance canopy remain open to walking and vehicle movement.
export const courtyardBuildingBounds=[bounds];
export const courtyardHotelStop={
 id:'courtyard-marriott',name:'Courtyard Marriott',
 directoryName:'Courtyard Marriott · west of the 405',
 level:0,p:[-113,555],target:[-246,402],pitch:.48,fov:66,outdoor:true,
};
