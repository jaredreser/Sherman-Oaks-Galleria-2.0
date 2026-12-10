// Box-front photographs supplied by Jared, cropped into one small shared image.
// Rows follow the supplied photograph. Inner rectangles omit the extruded gutters.
import {applyCoverArtwork,onRetailImageReady} from './retail-image-atlas.mjs';
export const nesPhotoAtlas=Object.freeze({
 width:980,height:828,columns:5,cellWidth:196,cellHeight:276,gutter:2,
 coverWidth:192,coverHeight:272,
 source:new URL('./game-art/nes-boxes.webp',import.meta.url).href
});
export const nesPhotoBoxes=Object.freeze([
 ['tetris','Tetris',1989],
 ['donkey-kong-classics','Donkey Kong Classics',1988],
 ['hogans-alley',"Hogan's Alley",1985],
 ['blades-of-steel','Blades of Steel',1988],
 ['back-to-the-future','Back to the Future',1989],
 ['life-force','Life Force',1988],
 ['castlevania','Castlevania',1987],
 ['super-mario-bros-duck-hunt','Super Mario Bros. / Duck Hunt',1988],
 ['tmnt-ii','Teenage Mutant Ninja Turtles II: The Arcade Game',1990],
 ['dr-mario','Dr. Mario',1990],
 ['super-mario-bros-3','Super Mario Bros. 3',1990],
 ['contra','Contra',1988],
 ['bubble-bobble','Bubble Bobble',1988],
 ['kirbys-adventure',"Kirby's Adventure",1993],
 ['batman','Batman: The Video Game',1990]
].map(([id,name,year],index)=>Object.freeze({id,name,year,index,
 rect:Object.freeze([index%5*196+2,Math.floor(index/5)*276+2,192,272])
})));

// Subscribers repaint once after decoding. There is no timer, polling or new
// GPU texture; existing shelf fronts and the open browse panel share this image.
export function onNESPhotoReady(callback){
 return onRetailImageReady(nesPhotoAtlas,callback);
}

function pendingCover(spec,g,w,h){
 g.save();g.fillStyle='#242c37';g.fillRect(0,0,w,h);
 g.fillStyle='#dd493b';g.fillRect(0,0,w,h*.12);
 g.fillStyle='#f5edce';g.textAlign='center';g.textBaseline='middle';
 g.font='bold '+Math.max(10,w*.055)+'px Arial';g.fillText('NINTENDO',w*.5,h*.065,w*.88);
 const words=spec.name.split(' '),lines=[];let line='';
 for(const word of words){if((line+' '+word).trim().length>21&&line){lines.push(line);line=word}else line+=(line?' ':'')+word}
 if(line)lines.push(line);
 g.font='bold '+Math.max(11,w*.073)+'px Arial';
 lines.forEach((text,i)=>g.fillText(text,w*.5,h*.42+i*h*.085,w*.88));
 g.font=Math.max(10,w*.05)+'px Arial';g.fillText('NES · '+spec.year,w*.5,h*.88,w*.88);g.restore();
}

export function applyNESPhoto(item,spec){
 const previous=item.art;
 item.nesPhoto=spec;
 return applyCoverArtwork(item,nesPhotoAtlas,spec,previous||((g,w,h)=>pendingCover(spec,g,w,h)));
}
