import {gameCoverAtlas,gameCovers,gameScreenAtlas,gameScreens} from './game-art-data.mjs';
import {applyCoverArtwork,drawRetailImage} from './retail-image-atlas.mjs';

// Decorate the established products so catalogue indices, era selection and
// remembered-game metadata keep the same identities and order.
export function applySoftwareGameCovers(items){
 for(const spec of gameCovers){
  const item=items.find(item=>item.name===spec.name&&item.platform===spec.platform&&!item.model);
  if(item)applyCoverArtwork(item,gameCoverAtlas,spec);
 }
}

// Static demo frames occupy six additional slots in the existing shop texture.
// They are display artwork, not extra products in the shelf browser.
export const softwareDemoScreens=gameScreens.map(spec=>({...spec,atlas:gameScreenAtlas,
 art(g,w,h){
  if(drawRetailImage(gameScreenAtlas,spec.rect,g,w,h))return;
  g.fillStyle='#101825';g.fillRect(0,0,w,h);
  g.fillStyle='#d9e6df';g.font='bold '+Math.max(10,w*.07)+'px Arial';
  g.textAlign='center';g.textBaseline='middle';g.fillText(spec.name,w*.5,h*.5,w*.9);
 }
}));
export const softwareScreensFor=finish=>softwareDemoScreens.filter(screen=>screen.era===finish).sort((a,b)=>a.slot-b.slot);
