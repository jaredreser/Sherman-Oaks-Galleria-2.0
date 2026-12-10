import {graphicsPixelRatio} from './graphics-settings.mjs';

// Reconfigure the existing renderer. Do not rebuild the world, textures or
// saved game when a player changes quality, and avoid reallocating an already
// correctly sized drawing buffer on repeated resize notifications.
export function applyGraphicsProfile(renderer,profile,devicePixelRatio){
 const ratio=graphicsPixelRatio(profile,devicePixelRatio);
 let changed=false;
 if(renderer.getPixelRatio()!==ratio){renderer.setPixelRatio(ratio);changed=true}
 if(renderer.shadowMap.enabled!==profile.shadows){
  renderer.shadowMap.enabled=profile.shadows;
  renderer.shadowMap.needsUpdate=profile.shadows;
  changed=true;
 }
 return changed;
}
