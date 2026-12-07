import {blocks} from './plan.mjs';

// Sign identities can move between existing facade segments without changing
// the traced shop footprints, counter fittings or film-display anchors.
const freeze=Object.freeze;
const originalCentralFaces=freeze({
 3:freeze({signId:363,facadeId:363,menuId:null}),
 // Preserve the former Mexican Dan's menu width while moving the whole
 // lightbox to the blank return between Kaboby and Perry's.
 5:freeze({signId:359,facadeId:359,menuId:359,menuWidth:2.6509078633554957}),
 9:freeze({signId:341,facadeId:341,menuId:null}),
 11:freeze({signId:null,facadeId:341,menuId:null})
});
const originalNorthWaffle=freeze({signId:390,facadeId:390,menuId:null});

export function resolveStorefrontPresentation(block,index,era,primarySignBoolean){
 const id=block.ids[index];
 const presentation={signId:primarySignBoolean?id:null,facadeId:id,
  menuId:primarySignBoolean&&[355,357,359].includes(id)?id:null,menuWidth:null};
 if(era!=='brick')return presentation;
 if(block===blocks[2][4]&&index===7)return {...presentation,...originalNorthWaffle};
 if(block===blocks[2][5]&&Object.hasOwn(originalCentralFaces,index))
  return {...presentation,...originalCentralFaces[index]};
 return presentation;
}
