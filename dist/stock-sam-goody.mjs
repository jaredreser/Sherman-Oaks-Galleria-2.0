import {musicAtlas,musicCoverArt} from './music-art-data.mjs';
import {drawRetailImage} from './retail-image-atlas.mjs';

// Sam Goody has its own photographed collection. Legacy Licorice Pizza and
// Tower Records keep their existing albums and catalogue identities.
const soul='R&B / Soul',rock='Pop / Rock',rap='Hip-hop';
const LP=[.315,.315,.009],CASSETTE=[.22,.32,.026],CD=[.218,.192,.016];

export const samGoodyAlbums1980s=[
 ['thriller','Michael Jackson','Thriller',1982,rock],
 ['purple-rain','Prince and the Revolution','Purple Rain',1984,rock],
 ['like-a-virgin','Madonna','Like a Virgin',1984,rock],
 ['whitney-houston','Whitney Houston','Whitney Houston',1985,soul],
 ['appetite-for-destruction','Guns N’ Roses','Appetite for Destruction',1987,rock],
 ['tango-in-the-night','Fleetwood Mac','Tango in the Night',1987,rock],
 ['rhythm-nation-1814','Janet Jackson','Rhythm Nation 1814',1989,soul],
 ['diamond-life','Sade','Diamond Life',1984,soul],
 ['never-too-much','Luther Vandross','Never Too Much',1981,soul],
 ['it-takes-a-nation-of-millions','Public Enemy','It Takes a Nation of Millions to Hold Us Back',1988,rap],
 ['songs-from-the-big-chair','Tears for Fears','Songs from the Big Chair',1985,rock],
 ['cant-slow-down','Lionel Richie','Can’t Slow Down',1983,soul],
 ['graceland','Paul Simon','Graceland',1986,rock],
 ['private-eyes','Daryl Hall & John Oates','Private Eyes',1981,rock],
 ['sports','Huey Lewis and the News','Sports',1983,rock],
 ['full-moon-fever','Tom Petty','Full Moon Fever',1989,rock],
 ['i-feel-for-you','Chaka Khan','I Feel for You',1984,soul],
 ['heart-break','New Edition','Heart Break',1988,soul]
];

export const samGoodyAlbums1990s=[
 ['tragic-kingdom','No Doubt','Tragic Kingdom',1995,rock],
 ['cooleyhighharmony','Boyz II Men','Cooleyhighharmony',1991,soul],
 ['my-life','Mary J. Blige','My Life',1994,soul],
 ['doggystyle','Snoop Doggy Dogg','Doggystyle',1993,rap],
 ['the-infamous','Mobb Deep','The Infamous',1995,rap],
 ['my-way','Usher','My Way',1997,soul],
 ['never-say-never','Brandy','Never Say Never',1998,soul],
 ['reasonable-doubt','Jay-Z','Reasonable Doubt',1996,rap],
 ['the-chronic','Dr. Dre','The Chronic',1992,rap],
 ['all-eyez-on-me','2Pac','All Eyez on Me',1996,rap],
 ['ready-to-die','The Notorious B.I.G.','Ready to Die',1994,rap],
 ['baby-one-more-time','Britney Spears','…Baby One More Time',1999,rock],
 ['millennium','Backstreet Boys','Millennium',1999,rock],
 ['spice','Spice Girls','Spice',1996,rock],
 ['nevermind','Nirvana','Nevermind',1991,rock],
 ['ten','Pearl Jam','Ten',1991,rock],
 ['music-box','Mariah Carey','Music Box',1993,soul],
 ['crazysexycool','TLC','CrazySexyCool',1994,soul],
 ['one-in-a-million','Aaliyah','One in a Million',1996,soul]
];

function originalFront(g,spec,item,x,y,size){
 g.save();g.translate(x,y);
 if(!drawRetailImage(musicAtlas,spec.rect,g,size,size)){
  // A quiet readable card remains available while the compact sheet loads.
  g.fillStyle='#302f3b';g.fillRect(0,0,size,size);
  g.fillStyle='#fbf3df';g.textAlign='center';g.textBaseline='middle';
  g.font='bold '+size*.088+'px Arial';g.fillText(item.artist,size/2,size*.39,size*.92);
  g.font=size*.077+'px Arial';g.fillText(item.name,size/2,size*.58,size*.92);
 }
 g.restore();
}

function packagedArtwork(item,spec){
 return (g,w,h)=>{
  g.save();
  if(item.format==='vinyl LP'){
   g.scale(w/120,h/120);originalFront(g,spec,item,0,0,120);
  }else if(item.format==='cassette'){
   // A deliberately enlarged portrait case keeps its square photographic
   // J-card readable above a static two-reel cassette window.
   g.scale(w/88,h/128);g.fillStyle='#b8bdc0';g.fillRect(0,0,88,128);
   g.fillStyle='#f1efe5';g.fillRect(2,2,84,124);
   originalFront(g,spec,item,4,4,80);
   g.fillStyle='#302e36';g.fillRect(4,87,80,11);
   g.fillStyle='#faf4de';g.textAlign='center';g.textBaseline='middle';
   g.font='bold 5.6px Arial';g.fillText(item.artist,44,92.5,76);
   g.fillStyle='#242933';g.fillRect(4,101,80,23);
   g.fillStyle='#626e76';g.fillRect(14,106,60,11);
   for(const x of [27,61]){
    g.fillStyle='#c9c9bd';g.beginPath();g.arc(x,111.5,7,0,Math.PI*2);g.fill();
    g.fillStyle='#3a3f48';g.beginPath();g.arc(x,111.5,2.4,0,Math.PI*2);g.fill();
   }
   g.fillStyle='#bdc0b5';g.fillRect(35,108,18,7);
   g.strokeStyle='#f7faf6';g.lineWidth=.8;g.strokeRect(.8,.8,86.4,126.4);
   g.strokeStyle='#626d74';g.strokeRect(2.5,2.5,83,123);
  }else{
   g.scale(w/136,h/120);g.fillStyle='#b8c1c5';g.fillRect(0,0,136,120);
   g.fillStyle='#29313c';g.fillRect(2,2,11,116);
   for(let y=8;y<116;y+=5){g.fillStyle='#69727b';g.fillRect(3,y,8,1)}
   originalFront(g,spec,item,16,2,116);
   g.strokeStyle='#f4f8f3';g.lineWidth=1;g.strokeRect(.5,.5,135,119);
   g.strokeStyle='#7f8c93';g.strokeRect(14.5,1.5,119,117);
  }
  g.restore();
 };
}

function album(specification,format){
 const [id,artist,name,year,genre]=specification,spec=musicCoverArt[id];
 if(!spec)throw new Error('Missing Sam Goody album artwork: '+id);
 const item={id:'sam-goody-'+id+'-'+(format==='vinyl LP'?'lp':format.toLowerCase()),
  musicCoverId:id,musicPackage:true,artist,name,year,releaseYear:year,category:genre,genre,format,
  detail:artist+' · '+year+' · '+format,
  size:[...(format==='vinyl LP'?LP:format==='cassette'?CASSETTE:CD)],
  coverArt:{...spec,atlas:musicAtlas}};
 item.art=packagedArtwork(item,spec);return item;
}

export const samGoodyVinyl=samGoodyAlbums1980s.map(spec=>album(spec,'vinyl LP'));
export const samGoodyCassettes=samGoodyAlbums1980s.map(spec=>album(spec,'cassette'));
export const samGoodyMusic1980s=[...samGoodyVinyl,...samGoodyCassettes];
export const samGoodyMusic1990s=samGoodyAlbums1990s.map(spec=>album(spec,'CD'));
