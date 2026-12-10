// Eight additional original issues join Comic City without changing the
// identities or atlas positions of its established comic collection.
const issues=[
 ['Amazing Spider-Man',238,1982,1983,'1980s','Released November 1982; March 1983 cover.'],
 ['Amazing Spider-Man',300,1988,1988,'1980s','1988 original issue.'],
 ['Uncanny X-Men',141,1980,1981,'1980s','Released in 1980; January 1981 cover.'],
 ['Uncanny X-Men',213,1986,1987,'1980s','Released September 1986; January 1987 cover.'],
 ['Amazing Spider-Man',361,1992,1992,'1990s','1992 original issue.'],
 ['Amazing Spider-Man',375,1993,1993,'1990s','Released January 1993; March 1993 cover.'],
 ['Uncanny X-Men',266,1990,1990,'1990s','1990 original issue.'],
 ['Uncanny X-Men',268,1990,1990,'1990s','September 1990 cover date.']
];
const additions=issues.map(([title,number,year,coverYear,era,note])=>({
 name:title+' #'+number,year,coverYear,era,detail:'Marvel · '+note,size:[.22,.32,.012],
 art(g,w,h){
  // A readable loading card remains available if the local cover image fails.
  g.fillStyle='#efe4c7';g.fillRect(0,0,w,h);g.fillStyle='#922f39';g.fillRect(0,0,w,h*.14);
  g.textAlign='center';g.textBaseline='middle';g.fillStyle='#fff4d9';
  g.font='bold '+Math.max(10,w*.1)+'px Arial';g.fillText('MARVEL',w*.5,h*.075,w*.9);
  g.fillStyle='#253d4d';g.font='bold '+Math.max(12,w*.1)+'px Arial';
  title.split(' ').forEach((word,i)=>g.fillText(word,w*.5,h*.31+i*h*.11,w*.9));
  g.font='bold '+Math.max(16,w*.18)+'px Arial';g.fillText('#'+number,w*.5,h*.71,w*.85);
  g.font=Math.max(10,w*.07)+'px Arial';g.fillText(String(coverYear),w*.5,h*.89,w*.8);
 }
}));
export const comicExpansion80=Object.freeze(additions.filter(item=>item.era==='1980s'));
export const comicExpansion90=Object.freeze(additions.filter(item=>item.era==='1990s'));
