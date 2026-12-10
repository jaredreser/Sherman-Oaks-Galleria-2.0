import {CINEMA_ART_ATLAS,CINEMA_POSTERS} from './cinema-art-data.mjs';
import {drawRetailImage,onRetailImageReady} from './retail-image-atlas.mjs';

export const cinemaPosterFor=film=>CINEMA_POSTERS[film?.id]||null;
export const onCinemaPosterReady=callback=>onRetailImageReady(CINEMA_ART_ATLAS,callback);

// The complete theatrical art stays in its original proportions inside each case.
export function drawOriginalCinemaPoster(g,width,height,film){
 const spec=cinemaPosterFor(film);if(!spec)return false;
 const scale=Math.min(width/spec.width,height/spec.height),w=spec.width*scale,h=spec.height*scale;
 g.save();g.fillStyle='#08090a';g.fillRect(0,0,width,height);g.translate((width-w)/2,(height-h)/2);
 const painted=drawRetailImage(CINEMA_ART_ATLAS,spec.rect,g,w,h);g.restore();return painted;
}
