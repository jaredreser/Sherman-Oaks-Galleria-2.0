import {comicWindowCoverArt} from './comic-window-cover-data.mjs';
import {createWindowPosterItems} from './window-artwork.mjs';

// Explicit window features leave the 267-item shelf catalogue untouched.
// The existing Uncanny X-Men #268 uses its original catalogue/HD cover object.
export const comicWindowSpecs=Object.freeze([
 ['cover-spider-man-1-1990',1990,'Todd McFarlane'],
 ['cover-x-men-1-1991',1991,'Jim Lee'],
 ['cover-new-mutants-98-1991',1991,'Rob Liefeld']
].map(([id,year,coverArtist])=>{
 const cover=comicWindowCoverArt[id],aspect=cover.rect[2]/cover.rect[3];
 return Object.freeze({...cover,title:cover.name,storeId:144,era:'photo',year,coverArtist,
  size:Object.freeze([aspect,1,.012])});
}));
export const comicWindowItems=createWindowPosterItems(comicWindowSpecs);
