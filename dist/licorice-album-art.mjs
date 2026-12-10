import {musicAtlas,musicCoverArt} from './music-art-data.mjs';
import {licoriceAtlas,licoriceCoverArt} from './licorice-art-data.mjs';
import {applyCoverArtwork} from './retail-image-atlas.mjs';

// Reuse six already downloaded Sam Goody fronts. The other ten albums occupy
// one small local sheet. Existing LP objects and catalogue positions stay put.
const ids=new Map([
 ['Thriller','thriller'],['Purple Rain','purple-rain'],['H2O','h2o'],
 ['Never Too Much','never-too-much'],['Sports','sports'],
 ['Street Called Desire','street-called-desire'],['Whitney','whitney'],
 ['Control','control'],['Can’t Slow Down','cant-slow-down'],
 ['Make It Last Forever','make-it-last-forever'],['Rapture','rapture'],
 ['Diamond Life','diamond-life'],['Raising Hell','raising-hell'],
 ['3 Feet High and Rising','3-feet-high-and-rising'],
 ['Hot Rats','hot-rats'],['Damn the Torpedoes','damn-the-torpedoes']
]);

export function applyLicoriceAlbumCovers(items){
 for(const item of items){
  const id=ids.get(item.name),existing=musicCoverArt[id],spec=existing||licoriceCoverArt[id];
  if(!spec)throw new Error('Missing Licorice Pizza album cover: '+item.name);
  applyCoverArtwork(item,existing?musicAtlas:licoriceAtlas,spec);
 }
}
