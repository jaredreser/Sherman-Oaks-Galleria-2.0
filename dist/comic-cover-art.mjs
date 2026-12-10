import {comicCoverAtlas,comicCovers} from './comic-art-data.mjs';
import {applyCoverArtwork} from './retail-image-atlas.mjs';

// Original covers decorate the existing issue objects and use the same local
// image loader and shared shelf texture as Software Etc.'s game artwork.
export function applyComicCovers(items){
 for(const spec of comicCovers){
  const item=items.find(item=>item.name===spec.name);
  if(item)applyCoverArtwork(item,comicCoverAtlas,spec);
 }
}
