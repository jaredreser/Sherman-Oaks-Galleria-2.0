// A broad 1980s bookseller selection. Publication years refer to the first
// edition of each work; these compact illustrated jackets are authored for
// the game, rather than presented as scans of a particular printing.
const catalogue=[
 ['It','Stephen King',1986,'Bestsellers','#28304b','#cb493c','balloon'],
 ['The Hunt for Red October','Tom Clancy',1984,'Bestsellers','#b73c2d','#f2dfba','submarine'],
 ['The Handmaid’s Tale','Margaret Atwood',1985,'Bestsellers','#e9d9bd','#ab3439','cloak'],
 ['The Joy Luck Club','Amy Tan',1989,'Bestsellers','#253f40','#e6b373','window'],
 ['The Hobbit','J. R. R. Tolkien',1937,'Fiction & classics','#29483e','#dfc487','mountain'],
 ['Dune','Frank Herbert',1965,'Fiction & classics','#bf713f','#f5d291','dunes'],
 ['Fahrenheit 451','Ray Bradbury',1953,'Fiction & classics','#efc66d','#bc3e27','flame'],
 ['The Hitchhiker’s Guide to the Galaxy','Douglas Adams',1979,'Fiction & classics','#253e6a','#71c38d','galaxy'],
 ['Cosmos','Carl Sagan',1980,'Science & ideas','#222d59','#e3b978','orbit'],
 ['A Brief History of Time','Stephen Hawking',1988,'Science & ideas','#253c59','#a6c6c5','clock'],
 ['The Selfish Gene','Richard Dawkins',1976,'Science & ideas','#e8ddbd','#3c6c5a','helix'],
 ['The Emperor’s New Mind','Roger Penrose',1989,'Science & ideas','#49374d','#d6ad77','steps']
];

function cover(title,author,ground,accent,motif){
 return(g,w,h)=>{
  g.save();g.scale(w/160,h/250);
  const box=(c,x,y,a,b)=>{g.fillStyle=c;g.fillRect(x,y,a,b)};
  const line=(c,a,...p)=>{g.strokeStyle=c;g.lineWidth=a;g.beginPath();p.forEach(([x,y],i)=>i?g.lineTo(x,y):g.moveTo(x,y));g.stroke()};
  const oval=(c,x,y,rx,ry)=>{g.fillStyle=c;g.beginPath();g.ellipse(x,y,rx,ry,0,0,Math.PI*2);g.fill()};
  const poly=(c,...p)=>{g.fillStyle=c;g.beginPath();for(let i=0;i<p.length;i+=2)i?g.lineTo(p[i],p[i+1]):g.moveTo(p[i],p[i+1]);g.closePath();g.fill()};
  box(ground,0,0,160,250);box('#ffffff18',6,0,2,250);box('#00000025',0,0,5,250);
  const pale='#f8edcf',dark='#172537';
  g.strokeStyle=accent;g.lineWidth=.9;g.strokeRect(12,12,136,226);
  if(['orbit','galaxy','clock'].includes(motif)){
   for(let i=0;i<35;i++)oval(i%3?accent:pale,18+(i*37)%124,94+(i*29)%111,i%5?.7:1.3,i%5?.7:1.3);
  }
  if(motif==='balloon'){
   poly('#182338',9,201,36,160,58,186,81,152,127,187,151,164,151,226,9,226);
   oval(accent,92,136,24,31);oval('#f48662',84,124,5,9);poly(accent,90,165,96,165,94,171);
   g.strokeStyle=pale;g.lineWidth=1;g.beginPath();g.moveTo(94,171);g.bezierCurveTo(73,187,104,191,86,218);g.stroke();
  }else if(motif==='submarine'){
   for(let i=0;i<6;i++)line('#f4b86d',.8,[16,120+i*16],[145,111+i*16]);
   oval(dark,81,172,61,15);box(dark,61,139,25,31);box(dark,66,131,3,13);
   poly(dark,25,166,17,147,21,176,17,191,31,180);line(pale,1.2,[48,168],[113,168]);
  }else if(motif==='cloak'){
   oval(dark,81,127,17,22);poly(accent,82,135,105,162,130,218,35,218,56,160);
   poly(pale,70,112,53,113,48,137,69,153,64,130);poly('#f7eeda',86,112,104,119,109,136,90,149,95,129);
  }else if(motif==='window'){
   box(accent,30,105,100,113);box(ground,36,111,88,101);
   for(const x of [55,79,103])box(accent,x,111,2,101);
   for(const y of [131,156,181])box(accent,36,y,88,2);
   oval('#a34f41',81,164,23,23);poly(ground,62,146,91,151,76,174,68,182);
  }else if(motif==='mountain'){
   oval('#e9d8a4',112,118,18,18);
   poly('#6f8d76',14,184,49,116,84,173,117,128,148,180,148,218,14,218);
   poly(accent,36,142,49,116,64,143,52,136,47,145);
   poly('#182f2b',14,203,55,174,83,188,117,174,148,204,148,219,14,219);
   g.strokeStyle=accent;g.lineWidth=4;g.beginPath();g.moveTo(76,219);g.bezierCurveTo(112,200,48,198,83,183);g.stroke();
  }else if(motif==='dunes'){
   oval('#ffe2a3',110,119,22,22);
   for(let i=0;i<4;i++){
    g.fillStyle=['#f2bd72','#d99454','#9e5035','#663b35'][i];g.beginPath();g.moveTo(12,165+i*15);
    g.bezierCurveTo(53,131+i*14,103,182+i*9,148,151+i*17);g.lineTo(148,221);g.lineTo(12,221);g.fill();
   }
  }else if(motif==='flame'){
   poly(accent,25,215,22,168,51,186,45,132,75,159,91,105,107,163,134,138,128,194,116,218);
   poly('#f9e7aa',54,219,48,191,71,177,83,140,99,184,109,195,96,219);
   box(dark,54,201,51,7);line(dark,2,[80,202],[80,187]);
  }else if(motif==='galaxy'){
   g.strokeStyle=accent;g.lineWidth=2.4;
   for(let j=0;j<3;j++){g.beginPath();g.ellipse(82,164,56-j*12,21-j*4,-.52,0,Math.PI*2);g.stroke()}
   oval(pale,82,163,8,8);poly(accent,28,188,34,159,41,176,52,183,37,185);
  }else if(motif==='orbit'){
   const glow=g.createRadialGradient(80,161,3,80,161,42);glow.addColorStop(0,pale);glow.addColorStop(.36,accent);glow.addColorStop(1,'#e3b97800');
   oval(glow,80,161,42,42);g.strokeStyle=accent;g.lineWidth=1.4;
   for(let j=0;j<3;j++){g.beginPath();g.ellipse(80,161,51,15+j*12,j*.7,0,Math.PI*2);g.stroke()}
  }else if(motif==='clock'){
   g.strokeStyle=accent;g.lineWidth=1;
   for(let j=0;j<6;j++){g.beginPath();g.ellipse(80,160,58-j*8,58-j*8,0,0,Math.PI*2);g.stroke()}
   for(let j=0;j<12;j++){const a=j*Math.PI/6;line(pale,1,[80+47*Math.sin(a),160+47*Math.cos(a)],[80+53*Math.sin(a),160+53*Math.cos(a)])}
   line(pale,2.2,[80,126],[80,160],[110,178]);oval(accent,80,160,4,4);
  }else if(motif==='helix'){
   for(let j=0;j<22;j++){
    const y=103+j*5,x1=80+32*Math.sin(j*.35),x2=80-32*Math.sin(j*.35);
    line(accent,1.5,[x1,y],[x2,y]);oval(dark,x1,y,2.2,2.2);oval(accent,x2,y,2.2,2.2);
   }
  }else if(motif==='steps'){
   for(let j=0;j<7;j++){
    const x=29+j*13,y=180-j*8;poly(accent,x,y,x+13,y-8,x+29,y,x+16,y+8);
    poly('#9c7357',x+16,y+8,x+29,y,x+29,y+15,x+16,y+23);
    poly('#e3c394',x,y,x+16,y+8,x+16,y+23,x,y+15);
   }
  }
  g.textAlign='center';g.textBaseline='middle';g.fillStyle=['#e9d9bd','#e8ddbd','#efc66d'].includes(ground)?dark:pale;
  g.font='bold 11px Arial';g.fillText(author.toUpperCase(),80,29,126);
  const words=title.toUpperCase().split(' '),lines=[];let row='';g.font='bold 19px Georgia';
  for(const word of words){const next=row?row+' '+word:word;if(g.measureText(next).width>130&&row){lines.push(row);row=word}else row=next}if(row)lines.push(row);
  const lineHeight=lines.length>3?16:19;g.font='bold '+(lines.length>3?16:19)+'px Georgia';
  lines.forEach((t,i)=>g.fillText(t,80,53+i*lineHeight,132));
  g.restore();
 };
}
export const bookStock1980s=Object.freeze(catalogue.map(([name,author,year,genre,ground,accent,motif])=>Object.freeze({
 name,author,year,genre,detail:author+' · '+genre+' · '+year,size:[.15,.235,.026],
 art:cover(name,author,ground,accent,motif)
})));
