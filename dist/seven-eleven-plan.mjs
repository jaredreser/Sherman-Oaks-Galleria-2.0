import {venturaCenterZ} from './road-grid.mjs';

// A requested nostalgic convenience-store addition west of the Marriott.
// This location is part of the playable interpretation, not an occupancy claim.
export const sevenEleven=Object.freeze({
 bounds:Object.freeze([-474,377,-400,423]),
 roof:4.60,
 roofEquipment:Object.freeze([-467,383,-452,395]),
 lot:Object.freeze([[-497,353],[-365,353],[-365,venturaCenterZ(-365)-40.15],[-497,venturaCenterZ(-497)-40.15]]),
 entrance:Object.freeze([-434,423]),
 pylon:Object.freeze([-378,448]),
 pylonTop:8.80,
});

export function sevenElevenFixture(x,z){
 return Math.hypot(x-sevenEleven.pylon[0],z-sevenEleven.pylon[1])*.31<.34;
}
