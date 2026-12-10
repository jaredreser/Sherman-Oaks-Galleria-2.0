// Mainstream superhero additions for the original and renovated Comic City.
// Original cover fronts are attached by comic-cover-art after cataloguing.
const issues=[
 ['Avengers #223',1982,1982,'1980s','Marvel','1982 original issue.'],
 ['Fantastic Four #249',1982,1982,'1980s','Marvel','1982 original issue.'],
 ['Thor #337',1983,1983,'1980s','Marvel','1983 original issue.'],
 ['Justice League of America #200',1981,1982,'1980s','DC Comics','Released in 1981; March 1982 cover.'],
 ['The New Teen Titans #1',1980,1980,'1980s','DC Comics','Original 1980 series · November 1980 cover.'],
 ['The Flash #323',1983,1983,'1980s','DC Comics','July 1983 cover.'],
 ['Avengers #1 (1998)',1997,1998,'1990s','Marvel','1998 series · Released in 1997; February 1998 cover.'],
 ['Fantastic Four #1 (1998)',1997,1998,'1990s','Marvel','1998 series · Released in 1997; January 1998 cover.'],
 ['Captain America #444',1995,1995,'1990s','Marvel','October 1995 cover.'],
 ['JLA #1',1996,1997,'1990s','DC Comics','Released in 1996; January 1997 cover.'],
 ['The Flash #92',1994,1994,'1990s','DC Comics','July 1994 cover.'],
 ['Green Lantern #48',1993,1994,'1990s','DC Comics','Released in 1993; January 1994 cover.']
];
const additions=issues.map(([name,year,coverYear,era,publisher,note])=>({
 name,year,coverYear,era,detail:publisher+' · '+note,size:[.22,.32,.012],
 art(g,w,h){
  // A neutral issue card remains readable while its local scan is loading.
  g.fillStyle='#eee5cf';g.fillRect(0,0,w,h);g.fillStyle=publisher==='Marvel'?'#a23b3a':'#314f74';g.fillRect(0,0,w,h*.14);
  g.textAlign='center';g.textBaseline='middle';g.fillStyle='#fff7df';
  g.font='bold '+Math.max(10,w*.09)+'px Arial';g.fillText(publisher.toUpperCase(),w*.5,h*.075,w*.92);
  const title=name.split(' #')[0],number=name.split(' #')[1];
  g.fillStyle='#253d4d';g.font='bold '+Math.max(11,w*.09)+'px Arial';
  const words=title.split(' '),lines=[];let line='';
  for(const word of words){if((line+' '+word).trim().length>17&&line){lines.push(line);line=word}else line+=(line?' ':'')+word}
  if(line)lines.push(line);
  lines.forEach((text,i)=>g.fillText(text,w*.5,h*.34+i*h*.11,w*.92));
  g.font='bold '+Math.max(13,w*.12)+'px Arial';g.fillText('#'+number,w*.5,h*.72,w*.91);
  g.font=Math.max(10,w*.07)+'px Arial';g.fillText(String(coverYear),w*.5,h*.89,w*.8);
 }
}));
export const comicMainstream80=Object.freeze(additions.filter(item=>item.era==='1980s'));
export const comicMainstream90=Object.freeze(additions.filter(item=>item.era==='1990s'));
export const comicSlotReplacements=Object.freeze(comicMainstream80.slice(0,2));
