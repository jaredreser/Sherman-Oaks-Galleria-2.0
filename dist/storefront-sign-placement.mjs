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
// The west alcove reaches Hallmark's short return beside the Chipyard. Keep
// its theatre-side primary and label only the exposed part of this return;
// the south end of the old face now abuts Things Remembered. End clear of
// that perpendicular sign, at [91,192.5] to [91,198.5] in the tracing grid.
const hallmarkAlcoveReturn=freeze({signId:354,facadeId:354,menuId:null,
 signRange:freeze([.02,.26]),faceType:'return-wordmark'});

export function resolveStorefrontPresentation(block,index,era,primarySignBoolean){
 const id=block.ids[index];
 const presentation={signId:primarySignBoolean?id:null,facadeId:id,
  menuId:primarySignBoolean&&[355,357,359].includes(id)?id:null,menuWidth:null};
 if(block===blocks[2][1]&&index===1)return {...presentation,...hallmarkAlcoveReturn};
 if(era!=='brick')return presentation;
 if(block===blocks[2][4]&&index===7)return {...presentation,...originalNorthWaffle};
 if(block===blocks[2][5]&&Object.hasOwn(originalCentralFaces,index))
  return {...presentation,...originalCentralFaces[index]};
 return presentation;
}
