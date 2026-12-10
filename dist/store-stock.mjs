import {ramboBox} from './remembered-games.mjs';
import {comicStock80,comicStock90} from './stock-comics.mjs';
import {bookStock1980s} from './stock-books.mjs';
import {gameStock1980s,gameStock1990s,nesPhotoStock} from './stock-games.mjs';
import {toyStock80,toyStock90} from './stock-toys.mjs';
import {musicStock1980s,musicStock1990s} from './stock-music.mjs';
import {shoeStock} from './stock-shoes.mjs';
import {specialtyStock} from './stock-specialty.mjs';
import {laurysStock} from './stock-apparel.mjs';
import {sunglassStock,engravedGiftStock} from './gap-shop-stock.mjs';
import {applySoftwareGameCovers} from './software-game-art.mjs';

const indices=(items,predicate)=>items.flatMap((item,i)=>predicate(item)?[i]:[]);
const partition=items=>[0,1,2].map(side=>items.flatMap((_,i)=>i%3===side?[i]:[]));
const musicGroups=items=>['R&B / Soul','Pop / Rock','Hip-hop'].map(genre=>indices(items,item=>item.genre===genre));
const earlyGames=[ramboBox,...gameStock1980s.filter(item=>item.name!=='Rambo')];
const lateGames=[...gameStock1990s,ramboBox];
const earlyShoes=shoeStock.filter(item=>item.year<1990);

// The 1990s favorites retain their modeled destinations. The original-era
// Comic City and Software Etc. counterparts are Jared's requested additions.
export const storeStock={
 electronics:{kind:'games',items:lateGames,featured:0,period:'1990s games · consoles and PC'},
 144:{kind:'comics',featured:0,items:comicStock90,wall:'#463f46',trim:'#bb4937',floor:'#827969',
  headers:['1990s COMICS','COMIC CITY','COLLECTOR BACK ISSUES'],
  groups:[indices(comicStock90,item=>item.year>=1990&&/X-Men|X-Force|Spider|Marvel/.test(item.name)),
   indices(comicStock90,item=>item.year>=1990&&!/X-Men|X-Force|Spider|Marvel/.test(item.name)),
   indices(comicStock90,item=>item.year<1990)],period:'1990s new issues and collector back issues'},
 238:{kind:'games',tradeIn:true,featured:Math.max(0,gameStock1990s.findIndex(item=>item.name==='Mortal Kombat Trilogy')),items:gameStock1990s,
  wall:'#374a61',trim:'#286d91',floor:'#62667a',headers:['PLAYSTATION  /  SEGA SATURN','NINTENDO  /  HARDWARE','GENESIS  /  PC GAMES'],
  groups:[indices(gameStock1990s,item=>/PlayStation|Saturn/.test(item.platform)&&!item.model),
   indices(gameStock1990s,item=>/Nintendo|SNES/.test(item.platform)||item.model),
   indices(gameStock1990s,item=>/Genesis|DOS|PC/.test(item.platform)&&!item.model)],period:'1990s games · PlayStation, Saturn, Nintendo and PC'},
 114:{kind:'shoes',items:shoeStock,wall:'#e3e0d6',trim:'#a93730',floor:'#929392',
  headers:['BASKETBALL CLASSICS','FOOT LOCKER','1990s RUNNING & COURT'],groups:[[0,1,2],[4,5,0,2],[4,5,3]],period:'1990s footwear and earlier favorites'},
 106:{kind:'toys',featured:0,items:toyStock90,wall:'#e7c489',trim:'#a83b33',floor:'#9c8879',
  headers:['1990s ACTION FIGURES','KB TOYS','TV & MOVIE FAVORITES'],groups:partition(toyStock90),period:'1990s action figures and toys'},
 375:{kind:'music',featured:0,items:musicStock1990s,wall:'#4e3d43',trim:'#ad3c3b',floor:'#77665c',
  headers:['R&B  /  SOUL','POP  /  ROCK','HIP-HOP'],groups:musicGroups(musicStock1990s),period:'1990s music · CDs and vinyl back catalog'},
 380:{kind:'electronics',items:specialtyStock[380],wall:'#bcb8a8',trim:'#ae3730',floor:'#77746d',
  headers:['PORTABLE COMPUTING','RADIO SHACK','HOME COMPUTERS'],period:'Classic Radio Shack computers'},
 133:{kind:'apparel',items:specialtyStock[133],wall:'#9b795a',trim:'#514239',floor:'#937a64',
  headers:['WESTERN WEAR','MILLER’S OUTPOST','DENIM']},
 279:{kind:'apparel',items:specialtyStock[279],wall:'#575869',trim:'#238d8c',floor:'#737481',
  headers:['HIP-HOP LABELS','METROPOLIS','GRAPHIC T-SHIRTS'],
  groups:[[0,1,2,3],[4,5,6,7],specialtyStock[279].slice(8).map((_,i)=>i+8)],period:'1990s hip-hop clothing'},
 391:{kind:'accessories',items:sunglassStock,wall:'#d3d6d1',trim:'#315f66',floor:'#8f9691',
  headers:['AVIATOR FRAMES','SUNGLASS HUT','SPORT & EVERYDAY'],period:'Classic sunglasses · metal, acetate and sport frames'},
 392:{kind:'gifts',items:engravedGiftStock,wall:'#d8c7ab',trim:'#6d4140',floor:'#938579',
  headers:['PERSONALIZED GIFTS','THINGS REMEMBERED','ENGRAVED KEEPSAKES'],period:'Personalized keepsakes · classic mall gift-shop displays'}
};
export const originalStock={
 electronics:{kind:'games',items:earlyGames,featured:0,period:'1980s games · cartridges and home computers'},
 // Sam Goody's later collection does not occupy the early Chipyard bay.
 375:null,
 144:{kind:'comics',featured:0,items:comicStock80,wall:'#463f46',trim:'#bb4937',floor:'#827969',
  headers:['MARVEL COMICS','COMIC CITY','MORE 1980s COMICS'],
  groups:[indices(comicStock80,item=>/X-Men|Spider|Secret Wars|G.I.|Transformers/.test(item.name)),
   indices(comicStock80,item=>/Watchmen|Dark Knight|Turtles|TMNT/.test(item.name)),
   indices(comicStock80,item=>!/X-Men|Spider|Secret Wars|G.I.|Transformers|Watchmen|Dark Knight|Turtles|TMNT/.test(item.name))],
  period:'1980s comics · Comic City by the first-floor stairs'},
 121:{kind:'books',featured:0,items:bookStock1980s,wall:'#695140',trim:'#754433',floor:'#9a8266',
  headers:['BESTSELLERS','FICTION  /  CLASSICS','SCIENCE  /  IDEAS'],
  groups:['Bestsellers','Fiction & classics','Science & ideas'].map(genre=>indices(bookStock1980s,item=>item.genre===genre)),
  period:'1980s bookseller · novels, classics and nonfiction'},
 238:{kind:'games',featured:0,items:earlyGames,wall:'#d7c9ad',trim:'#b43b30',floor:'#766b60',
  headers:['NINTENDO GAMES','CONSOLES  /  HARDWARE','SEGA  /  ATARI  /  PC'],
  groups:[indices(earlyGames,item=>/Nintendo/.test(item.platform)&&!item.model),
   indices(earlyGames,item=>Boolean(item.model)),
   indices(earlyGames,item=>!/Nintendo/.test(item.platform)&&!item.model)],
  period:'1980s games · Nintendo, Sega, Atari and home computers'},
 125:{kind:'music',featured:0,items:musicStock1980s,wall:'#73513b',trim:'#a15527',floor:'#9d8060',
  headers:['R&B  /  SOUL','POP  /  ROCK','HIP-HOP'],groups:musicGroups(musicStock1980s),period:'1980s music · vinyl records'},
 106:{kind:'toys',featured:0,items:toyStock80,wall:'#e7c489',trim:'#a83b33',floor:'#9c8879',
  headers:['1980s ACTION FIGURES','KAY-BEE TOYS','TV & MOVIE FAVORITES'],groups:partition(toyStock80),period:'1980s action figures and toys'},
 114:{...storeStock[114],items:earlyShoes,groups:[[0,1,2],[0,1,2,3],[3,1]],headers:['BASKETBALL','FOOT LOCKER','1980s RUNNING & COURT'],period:'1980s footwear'},
 279:{kind:'apparel',items:laurysStock,wall:'#b58b96',trim:'#754b66',floor:'#ad9295',
  headers:['PASTEL TOPS','LAURY’S','BOUTIQUE COLLECTION'],period:'1980s boutique clothing'}
};
export const hasStockEraChange=id=>Object.hasOwn(originalStock,id);
export const stockFor=(id,finish='photo')=>finish==='brick'&&hasStockEraChange(id)?originalStock[id]:storeStock[id];
// Both eras share one bounded texture atlas. Switching never regenerates stock.
// Append the five small alcove-shop items after the existing catalogue so its
// 164 tile positions and 13-column atlas dimensions remain unchanged.
export const allStockItems=[...new Set([
 ...Object.entries(storeStock).filter(([id])=>!['391','392'].includes(id)).map(([,store])=>store),
 ...Object.values(originalStock)
].filter(Boolean).flatMap(store=>store.items)),...sunglassStock,...engravedGiftStock];

// Preserve the first 169 catalogue positions and each established product.
// The complete photograph is a 1990s NES back catalogue; only releases before
// 1990 join the original-era shop. Robinson's endcap keeps its compact stock.
function addNESPhotos(stock,original){
 const photos=nesPhotoStock.filter(item=>!original||item.year<1990);
 const items=[...stock.items,...photos.filter(item=>!stock.items.includes(item))];
 const groups=original?[
  indices(items,item=>/Nintendo/.test(item.platform)&&!item.model),
  indices(items,item=>Boolean(item.model)),
  indices(items,item=>!/Nintendo/.test(item.platform)&&!item.model)
 ]:[
  indices(items,item=>/PlayStation|Saturn/.test(item.platform)&&!item.model),
  indices(items,item=>/Nintendo|SNES/.test(item.platform)||item.model),
  indices(items,item=>/Genesis|DOS|PC/.test(item.platform)&&!item.model)
 ];
 return {...stock,items,groups,period:original?stock.period:'1990s games · NES classics, PlayStation, Saturn, Nintendo and PC'};
}
storeStock[238]=addNESPhotos(storeStock[238],false);
originalStock[238]=addNESPhotos(originalStock[238],true);
for(const item of nesPhotoStock)if(!allStockItems.includes(item))allStockItems.push(item);
applySoftwareGameCovers(allStockItems);
