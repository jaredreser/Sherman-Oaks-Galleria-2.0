import {arcadeGamesForEra,arcadeEraLabel,cabinetArtFor,thunderBlade} from './arcade-art.mjs';
import {castleArcadeGames} from './castle-arcade-plan.mjs';

function element(tag,text,className){
 const node=document.createElement(tag);
 if(text)node.textContent=text;if(className)node.className=className;
 return node;
}

function gameCards(games){
 const list=element('ul',null,'arcade-lineup-grid');
 for(const game of games){
  const card=element('li',null,'arcade-game-card'),art=cabinetArtFor(game),canvas=document.createElement('canvas');
  canvas.width=192;canvas.height=160;canvas.setAttribute('aria-hidden','true');
  const g=canvas.getContext('2d');g.imageSmoothingEnabled=false;
  g.fillStyle=game.body;g.fillRect(0,0,192,160);
  g.fillStyle='#12131b';g.fillRect(5,5,182,47);g.fillRect(29,57,134,87);g.fillRect(12,148,168,12);
  g.drawImage(art.marquee,8,8,176,41);g.drawImage(art.screen,96,0,96,72,48,64,96,72);
  g.fillStyle=game.accent;g.fillRect(0,52,192,3);g.fillRect(21,153,11,5);g.fillRect(146,152,6,6);g.fillRect(158,152,6,6);
  card.dataset.game=game.title;card.dataset.year=game.year;
  card.append(canvas,element('h3',game.title),element('p','Arcade release: '+game.year));list.append(card);
 }
 return list;
}

// The readers use the same catalogs and miniature artwork as the 3D cabinets.
export function renderArcadeLineup(container,finish,onFeaturedGame){
 const games=arcadeGamesForEra(finish),era=arcadeEraLabel(finish),early=finish==='brick';
 const intro=element('p',era+' Time-Out: '+games.length+' upright cabinets, plus '+(early?'a playable Felix the Cat pinball table.':'the Thunder Blade motion cabinet.'));
 intro.id='arcade-lineup-intro';intro.tabIndex=-1;
 const note=element('p',finish==='brick'
  ?'The upright games here were released before 1990. Felix pinball is an original table created for this walkthrough. Pac-Man and Galaga also appear when you travel to the 1990s.'
  :'A selection from across the 1990s, with Pac-Man and Galaga carried over from the earlier room. The Time-Out motion cabinet belongs to this era. The original 1989 Teenage Mutant Ninja Turtles is another older favorite.');
 const list=gameCards(games);
 const motion=element('div',null,'arcade-motion-note');
 const button=element('button',early?'Go to Felix pinball':'Go to Thunder Blade');button.type='button';button.onclick=onFeaturedGame;
 motion.append(element('h3',early?'Felix the Cat Pinball':thunderBlade.title+' · '+thunderBlade.year),element('p',early?'Find the pinball table near the entrance and choose Play Felix pinball. Launch three balls, work the flippers, and light the FELIX targets for a bonus multiplier.':'Find the motion cabinet near the entrance and choose Play Thunder Blade for the original eight-gate flight course.'),button);
 const context=element('p','The upright screens are original animated illustrations. These era-appropriate selections combine Jared’s memories with additional games; they are not a verified inventory of every cabinet at this location.','arcade-lineup-note');
 container.replaceChildren(intro,note,list,motion,context);
 return intro;
}

export function renderCastleArcadeLineup(container,{onFelix,onThunderBlade}={}){
 const intro=element('p','Castle Park: '+castleArcadeGames.length+' upright classics from the 1980s and 1990s, plus Felix the Cat pinball and Thunder Blade.');
 intro.id='arcade-lineup-intro';intro.tabIndex=-1;
 const note=element('p','This castle arcade brings both decades together in each of the three built eras. Walk between the cabinets, read their marquees, or try either of the two featured playable games.');
 const features=element('div',null,'arcade-motion-note');
 for(const [name,description,label,action] of [
  ['Felix the Cat Pinball','Launch three balls, work the flippers, and light the FELIX targets to build your bonus multiplier.','Go to Felix pinball',onFelix],
  [thunderBlade.title+' · '+thunderBlade.year,'Fly the helicopter through the eight-gate canyon course.','Go to Thunder Blade',onThunderBlade]
 ]){
  const section=element('section'),button=element('button',label);button.type='button';button.onclick=action;
  section.append(element('h3',name),element('p',description),button);features.append(section);
 }
 const context=element('p','The upright screens are original animated illustrations. This mixed retro collection reuses the walkthrough’s Time-Out games and is an imagined selection for Castle Park.','arcade-lineup-note');
 container.replaceChildren(intro,note,gameCards(castleArcadeGames),features,context);
 return intro;
}
