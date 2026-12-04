import {ramboBox} from './remembered-games.mjs';
import {comicStock} from './stock-comics.mjs';
import {gameStock} from './stock-games.mjs';
import {toyStock} from './stock-toys.mjs';
import {shoeStock} from './stock-shoes.mjs';
import {specialtyStock} from './stock-specialty.mjs';

// Left wall, rear wall, right wall, as seen from the door.
export const storeStock={
 electronics:{items:[ramboBox]},
 144:{featured:8,items:comicStock,wall:'#463f46',trim:'#bb4937',floor:'#827969',headers:['DC COMICS','FEATURED ISSUES','MARVEL & IMAGE'],groups:[[0,1,2,10,11,15],[8,9,13,12,10,11],[3,4,5,6,7,14]]},
 238:{featured:18,items:gameStock,wall:'#374a61',trim:'#286d91',floor:'#62667a',headers:['PLAYSTATION  /  SEGA SATURN','NINTENDO 64  /  HARDWARE','NES  /  SEGA GENESIS'],groups:[[18,20,0,1,2,3,4,5,6,7],[21,22,23,14,15,16,17],[19,10,11,24,8,9,12,13]]},
 114:{items:shoeStock,wall:'#e3e0d6',trim:'#a93730',floor:'#929392',headers:['BASKETBALL','FOOT LOCKER','RUNNING & COURT'],groups:[[0,1,2],[0,1,2,3,4,5],[3,4,5]]},
 106:{featured:6,items:toyStock,wall:'#e7c489',trim:'#a83b33',floor:'#9c8879',headers:['ACTION FIGURES','KAY-BEE TOYS','TOY CLASSICS'],groups:[[6,0,1,2],[6,0,1,2,3,4,5],[3,4,5]]},
 375:{featured:5,items:specialtyStock[375],wall:'#4e3d43',trim:'#ad3c3b',floor:'#77665c',headers:['R&B  /  NEW JACK SWING','SAM GOODY RECORDS','CLASSIC SOUL'],groups:[[5,9,2,4,11],[6,7,10,0,8,3,1],[13,12,11,2,4,8]]},
 380:{items:specialtyStock[380],wall:'#bcb8a8',trim:'#ae3730',floor:'#77746d',headers:['PORTABLE COMPUTING','RADIO SHACK','HOME COMPUTERS']},
 133:{items:specialtyStock[133],wall:'#9b795a',trim:'#514239',floor:'#937a64',headers:['WESTERN WEAR','MILLER’S OUTPOST','DENIM']},
 279:{items:specialtyStock[279],wall:'#575869',trim:'#238d8c',floor:'#737481',headers:['OUTERWEAR','METROPOLIS','GRAPHICS']}
};
