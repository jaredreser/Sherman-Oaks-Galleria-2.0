import {garageLegendIds} from './garage-legends-plan.mjs';
import {createGarageLegendAModel} from './garage-legends-a.mjs';
import {createGarageLegendBModel} from './garage-legends-b.mjs';
import {addGarageLegendArt} from './garage-legend-art.mjs';

const groupA=new Set(['jurassic-explorer','thundertank','benny-cab','mystery-machine']);
export function createGarageLegendVehicle(id,material){
 if(!garageLegendIds.has(id))throw new Error('Unknown P1 vehicle: '+id);
 const root=groupA.has(id)?createGarageLegendAModel(id,material):createGarageLegendBModel(id,material);
 root.userData.garageLegendId=id;
 addGarageLegendArt(root,root.userData.garageLegendDecals||[]);
 return root;
}
