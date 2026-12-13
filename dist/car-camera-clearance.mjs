import {baseFlightSolidHeight} from './delorean-flight.mjs';
import {junctionSolidHeight} from './ventura-junction-plan.mjs';
import {hayvenhurstSignalHeight} from './road-grid.mjs';
import {intersectionStreetlights} from './intersection-furniture-plan.mjs';
import {districtPalmGroundBlocked} from './district-palms-plan.mjs';
import {fashionSquareCameraFixture} from './fashion-square-plan.mjs';
import {easternHouseTreeBlocked} from './eastern-house-plan.mjs';
import {airportHouseTreeBlocked} from './airport-house-plan.mjs';
import {collettHouseTreeBlocked} from './collett-house-plan.mjs';
import {ranchTreeBlocked} from './hayvenhurst-ranch-plan.mjs';
import {endHouseTreeBlocked} from './hayvenhurst-end-house-plan.mjs';
import {isHayvenhurstRevealed} from './hayvenhurst-reveal.mjs';
import {newcastleTreeBlocked} from './newcastle-towers-plan.mjs';
import {courtyardTreeBlocked} from './courtyard-apartments-plan.mjs';
import {vehicleRamp} from './vehicle-ramp-plan.mjs';
import {SCALE} from './plan.mjs';

// Vehicle mode follows the same pass-through scenery policy as driving.
// Structural roofs and the temporary ramp retain their camera clearance.
export function groundCameraSolidHeight(x,z,modern=false,wilderness=false,vehicle=false){
 const base=baseFlightSolidHeight(x,z,modern,wilderness,true,vehicle);
 return wilderness?base:Math.max(base,vehicleRamp.solidHeight(x,z)??-Infinity);
}

// Walking support deliberately blocks poles. Ignore only those exact footprints
// in the camera's ground probe, leaving phones, mailboxes and other blockers.
export function cameraStreetFixture(x,z,y=0,wilderness=false){
 if(wilderness)return false;
 if(districtPalmGroundBlocked(x,z,y))return true;
 if(fashionSquareCameraFixture(x,z,y))return true;
 if(easternHouseTreeBlocked(x,z,y,1.64,0))return true;
 if(airportHouseTreeBlocked(x,z,y,1.64,0))return true;
 if(collettHouseTreeBlocked(x,z,y,1.64,0))return true;
 if(isHayvenhurstRevealed()&&(ranchTreeBlocked(x,z,y,1.64,0)||endHouseTreeBlocked(x,z,y,1.64,0)))return true;
 if(newcastleTreeBlocked(x,z,y,1.64,0))return true;
 if(courtyardTreeBlocked(x,z,y,1.64,0))return true;
 if(y<(junctionSolidHeight(x,z,true)??-Infinity)||y<(hayvenhurstSignalHeight(x,z,true)??-Infinity))return true;
 return Math.abs(y)<=.34&&intersectionStreetlights.some(p=>Math.hypot(x-p.p[0],z-p.p[1])*SCALE<.28);
}
