// Additional North American games for the later Software Etc. collection.
// Original package fronts are applied by software-game-art after cataloguing.
const releases=[
 ['super-metroid','Super Metroid','Super Nintendo',1994],
 ['zelda-a-link-to-the-past','The Legend of Zelda: A Link to the Past','Super Nintendo',1992],
 ['donkey-kong-country','Donkey Kong Country','Super Nintendo',1994],
 ['chrono-trigger','Chrono Trigger','Super Nintendo',1995],
 ['super-mario-kart','Super Mario Kart','Super Nintendo',1992],
 ['sonic-the-hedgehog-3','Sonic the Hedgehog 3','Sega Genesis',1994],
 ['mortal-kombat-ii','Mortal Kombat II','Sega Genesis',1994],
 ['resident-evil','Resident Evil','PlayStation',1996],
 ['tomb-raider','Tomb Raider','PlayStation',1996],
 ['metal-gear-solid','Metal Gear Solid','PlayStation',1998],
 ['spyro-the-dragon','Spyro the Dragon','PlayStation',1998],
 ['mario-kart-64','Mario Kart 64','Nintendo 64',1997],
 ['star-fox-64','Star Fox 64','Nintendo 64',1997],
 ['panzer-dragoon','Panzer Dragoon','Sega Saturn',1995],
 ['quake','Quake','MS-DOS',1996]
];
function pendingArt(name,platform){
 return (g,w,h)=>{
  g.fillStyle='#28384b';g.fillRect(0,0,w,h);g.fillStyle='#b9493c';g.fillRect(0,0,w,h*.12);
  g.fillStyle='#f7efdc';g.textAlign='center';g.textBaseline='middle';
  g.font='bold '+Math.max(10,w*.055)+'px Arial';g.fillText(platform,w*.5,h*.065,w*.9);
  const lines=[];let line='';
  for(const word of name.split(' ')){if((line+' '+word).trim().length>19&&line){lines.push(line);line=word}else line+=(line?' ':'')+word}
  if(line)lines.push(line);
  g.font='bold '+Math.max(11,w*.07)+'px Arial';
  lines.forEach((text,i)=>g.fillText(text,w*.5,h*.40+i*h*.10,w*.9));
 };
}
export const gameStockExpansion1990s=Object.freeze(releases.map(([id,name,platform,year])=>{
 const wide=platform==='Super Nintendo'||platform==='Nintendo 64',pc=platform==='MS-DOS';
 const saturn=platform==='Sega Saturn',playstation=platform==='PlayStation',doubleCase=name==='Metal Gear Solid';
 const size=wide?[.252,.178,.041]:pc?[.23,.28,.045]:saturn?[.16,.23,.027]:playstation?[.142,.125,doubleCase?.028:.016]:[.17,.23,.04];
 const format=pc?'PC big box · CD-ROM':saturn?'CD longbox':playstation?(doubleCase?'CD double jewel case':'CD jewel case'):platform==='Sega Genesis'?'cartridge box':'cartridge carton';
 return {id,name,platform,year,releaseYear:year,region:'North America',format,size,
  detail:platform+' · '+year+' · '+format,art:pendingArt(name,platform)};
}));
