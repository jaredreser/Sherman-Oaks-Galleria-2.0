import {specialtyStock} from './stock-specialty.mjs';
import {applyLicoriceAlbumCovers} from './licorice-album-art.mjs';

// Representative era collections. Tenant identity is supplied by store-stock.mjs.
// Original LP fronts replace the early illustrated jackets, which remain useful
// loading fallbacks. Later CD artwork stays with its existing collection.
const LP=[.315,.315,.009],CD=[.142,.125,.010];
const soul='R&B / Soul',rock='Pop / Rock',rap='Hip-hop';

function jacket(paint){
 return (g,w,h)=>{
  g.save();g.scale(w/120,h/120);
  g.beginPath();g.rect(0,0,120,120);g.clip();
  const rect=(c,x,y,a,b)=>{g.fillStyle=c;g.fillRect(x,y,a,b)};
  const path=(c,...p)=>{g.fillStyle=c;g.beginPath();p.forEach(([x,y],i)=>i?g.lineTo(x,y):g.moveTo(x,y));g.closePath();g.fill()};
  const disc=(c,x,y,r)=>{g.fillStyle=c;g.beginPath();g.arc(x,y,r,0,Math.PI*2);g.fill()};
  const oval=(c,x,y,a,b)=>{g.fillStyle=c;g.beginPath();g.ellipse(x,y,a,b,0,0,Math.PI*2);g.fill()};
  const line=(c,width,...p)=>{g.strokeStyle=c;g.lineWidth=width;g.beginPath();p.forEach(([x,y],i)=>i?g.lineTo(x,y):g.moveTo(x,y));g.stroke()};
  const type=(s,x,y,size,c,font='bold Arial',max=110)=>{g.fillStyle=c;g.font=font.replace('Arial',size+'px Arial').replace('Georgia',size+'px Georgia');g.textAlign='center';g.textBaseline='middle';g.fillText(s,x,y,max)};
  const person=(x,y,skin,coat,hair,scale=1)=>{
   g.save();g.translate(x,y);g.scale(scale,scale);
   path(coat,[-18,39],[-14,14],[-5,7],[6,7],[15,15],[20,39]);oval(skin,0,0,10,14);
   path(hair,[-10,-1],[-11,-10],[-7,-16],[5,-16],[11,-9],[10,-1],[6,-8],[-5,-8]);
   line('#3a3033',1.2,[-5,0],[-2,0]);line('#3a3033',1.2,[3,0],[6,0]);line('#67453e',1.3,[-3,8],[4,8]);g.restore();
  };
  paint({g,rect,path,disc,oval,line,type,person});g.restore();
 };
}

function jewelCase(cover){
 return (g,w,h)=>{
  g.save();g.scale(w/136,h/120);g.fillStyle='#b8c1c5';g.fillRect(0,0,136,120);
  g.fillStyle='#343941';g.fillRect(2,2,10,116);
  for(let y=8;y<118;y+=5){g.fillStyle=y%2?'#626a70':'#444b53';g.fillRect(3,y,7,1)}
  g.save();g.translate(13,2);cover(g,120,116);g.restore();
  g.strokeStyle='#edf0e8';g.lineWidth=1;g.strokeRect(.5,.5,135,119);
  g.strokeStyle='#8b979c';g.strokeRect(12.5,1.5,121,117);g.restore();
 };
}

function album(artist,name,year,category,paint,{format='CD',note='',memory=false,backCatalog=false}={}){
 const cover=jacket(paint);
 return {artist,name,year,releaseYear:year,category,genre:category,format,
  detail:artist+' · '+year+' · '+format+(backCatalog?' · BACK CATALOG':'')+(note?' · '+note:''),
  size:format==='vinyl LP'?LP:CD,art:format==='vinyl LP'?cover:jewelCase(cover),
  memory,backCatalog};
}

function existing(name,year,category,{format='vinyl LP',backCatalog=false,note=''}={}){
 const source=specialtyStock[375].find(item=>item.name===name);
 if(!source)throw new Error('Missing preserved album: '+name);
 return {...source,year,releaseYear:year,category,genre:category,format,backCatalog,
  detail:source.artist+' · '+year+' · '+format+(backCatalog?' · BACK CATALOG':'')+(note?' · '+note:''),
  size:format==='CD'?CD:LP,art:format==='CD'?jewelCase(source.art):source.art};
}

const raisingHell=album('Run-D.M.C.','Raising Hell',1986,rap,({rect,line,type,person})=>{
 rect('#274744',0,0,120,120);rect('#37675c',5,33,110,67);
 person(28,65,'#906a50','#252c32','#24272b',.85);person(60,62,'#a57a59','#2b3035','#24272b',1);person(95,66,'#81573f','#24292c','#23262b',.86);
 for(const [x,y] of [[28,49],[60,45],[95,50]]){rect('#262b2b',x-12,y,24,5);rect('#262b2b',x-8,y-5,16,7);line('#a99e80',1,[x-7,y+28],[x,y+36],[x+7,y+28])}
 rect('#19302f',0,0,120,34);line('#cf7b4a',3,[12,4],[108,4]);type('RUN-D.M.C.',60,18,21,'#eee9d2');line('#cf7b4a',3,[12,31],[108,31]);
 rect('#244840',0,99,120,21);type('RAISING HELL',60,109,15,'#ebe8cb');
},{format:'vinyl LP'});

const threeFeet=album('De La Soul','3 Feet High and Rising',1989,rap,({rect,path,disc,type,person})=>{
 rect('#eadf68',0,0,120,120);
 for(const [x,y,c] of [[15,48,'#d779a3'],[101,72,'#dc9663'],[89,30,'#8cb6a2'],[28,95,'#bd85ad']]){
  for(let i=0;i<6;i++){const a=i*Math.PI/3;disc(c,x+Math.cos(a)*9,y+Math.sin(a)*9,7)}disc('#f1e8a2',x,y,5);
 }
 path('#86bdb5',[36,42],[72,34],[94,57],[82,95],[42,104],[23,71]);
 person(40,65,'#976344','#303c40','#272b30',.66);person(63,59,'#80543e','#b27962','#28262d',.74);person(83,69,'#976749','#32404b','#252a2e',.62);
 type('DE LA SOUL',60,14,20,'#344648');rect('#e8df78',8,102,104,15);type('3 FEET HIGH AND RISING',60,110,10,'#3d5350');
},{format:'vinyl LP'});

// Shared, face-out LPs for Licorice Pizza and modern Tower Records.
// Dates and cover references: https://www.zappa.com/releases-archive/hot-rats/
// https://store.tompetty.com/products/damn-the-torpedoes-remastered
// These illustrations remain as the loading fallback for the original fronts.
const hotRats=album('Frank Zappa','Hot Rats',1969,rock,({g,rect,path,oval,line,type})=>{
 rect('#eec5c6',0,0,120,120);
 // Infrared pink foliage above the pale lip of an empty concrete pool.
 for(let i=0;i<19;i++){
  const x=(i*37)%125,y=29+(i*17)%48;
  oval(i%3?'#b4568f':'#d47ca4',x,y,12+i%4,10+i%5);
 }
 path('#d8c3b9',[0,74],[38,61],[120,83],[120,120],[0,120]);
 path('#797270',[0,94],[38,76],[120,94],[120,120],[0,120]);
 path('#c8b8ab',[0,83],[38,69],[120,88],[120,96],[38,78],[0,95]);
 line('#f1d5c5',2,[0,82],[38,68],[120,87]);
 // The red-haired figure peeks over the far pool edge.
 oval('#8d334e',75,54,14,20);oval('#d09d8b',75,54,8,11);
 path('#6b303d',[62,59],[61,41],[66,31],[77,29],[87,39],[88,58],[83,48],[77,39],[66,46],[67,58]);
 path('#cc9990',[65,67],[69,60],[81,61],[85,72]);
 line('#42383d',1,[70,53],[73,53]);line('#42383d',1,[78,53],[81,52]);
 line('#9b5b63',1,[73,59],[78,59]);
 rect('#efcad0',0,0,120,24);type('FRANK ZAPPA',60,13,16,'#29232d');
 rect('#ead4c7',0,104,120,16);type('HOT RATS',60,112,16,'#29232d');
},{format:'vinyl LP',backCatalog:true});

const damnTheTorpedoes=album('Tom Petty & the Heartbreakers','Damn the Torpedoes',1979,rock,({g,rect,path,oval,line,type})=>{
 rect('#b83d65',0,0,120,120);
 // Blond hair, black jacket and Rickenbacker silhouette against the red sleeve.
 path('#20202b',[31,120],[35,69],[45,59],[65,60],[77,80],[84,120]);
 path('#8a263f',[49,66],[58,64],[67,113],[47,116]);
 oval('#d5a38b',55,49,10,15);
 path('#d7bb82',[43,60],[40,47],[43,31],[50,25],[62,28],[69,39],[67,59],[62,53],[64,39],[56,34],[46,40],[47,54]);
 path('#b99960',[43,45],[46,31],[53,28],[49,38],[46,49]);
 line('#342831',1,[49,48],[52,48]);line('#342831',1,[58,47],[61,47]);
 line('#9c5a5c',1,[52,57],[58,57]);
 path('#e5d2ba',[53,77],[63,84],[66,94],[60,104],[45,103],[40,94],[44,86],[48,86]);
 path('#8d482e',[53,80],[61,87],[62,96],[57,100],[47,99],[44,92],[48,86]);
 line('#d7b895',5,[58,87],[99,64]);line('#75533a',2.6,[58,87],[99,64]);
 path('#d3ba93',[96,65],[105,60],[108,64],[101,70]);
 for(let i=0;i<4;i++)line('#e6d4bd',.5,[57,88+i*.45],[103,63+i*.5]);
 oval('#c9967d',82,76,7,4);oval('#cea08b',48,92,5,6);
 type('TOM PETTY',60,10,16,'#f1eee3');type('AND THE HEARTBREAKERS',60,22,8,'#f1eee3');
 g.save();g.translate(72,109);g.rotate(-.12);type('Damn the Torpedoes',0,0,10,'#f4eee0','italic bold Georgia',95);g.restore();
},{format:'vinyl LP',backCatalog:true});

export const classicVinylAlbums=[hotRats,damnTheTorpedoes];

// The earlier collection keeps all twelve existing 1980s jackets selected for this project.
export const musicStock1980s=[
 existing('Thriller',1982,rock),
 existing('Purple Rain',1984,rock),
 existing('H2O',1982,rock),
 existing('Never Too Much',1981,soul),
 existing('Sports',1983,rock),
 existing('Street Called Desire',1985,soul),
 existing('Whitney',1987,soul),
 existing('Control',1986,soul),
 existing('Can’t Slow Down',1983,soul),
 existing('Make It Last Forever',1987,soul),
 existing('Rapture',1986,soul),
 existing('Diamond Life',1984,soul),
 raisingHell,threeFeet,...classicVinylAlbums
];
// Hot Rats and Damn the Torpedoes intentionally retain their existing shared
// objects in Tower Records; their two original fronts are reused there too.
applyLicoriceAlbumCovers(musicStock1980s);

const loveAlways=album('K-Ci & JoJo','Love Always',1997,soul,({g,rect,oval,line,type,person})=>{
 const warm=g.createLinearGradient(0,0,120,120);warm.addColorStop(0,'#e0c7aa');warm.addColorStop(1,'#877862');rect(warm,0,0,120,120);
 oval('#d6c4aa',56,79,56,47);person(34,65,'#987154','#e4dfd3','#252d2c',1.27);person(83,67,'#805a43','#d6d2c7','#272a2a',1.22);
 line('#c8b89a',2,[18,89],[35,94],[48,88]);line('#bdb49a',2,[68,91],[86,96],[101,89]);
 type('K-Ci & JoJo',60,17,22,'#2f3837','bold Georgia');rect('#b8a68c',0,102,120,18);type('Love Always',60,111,17,'#303b35','italic bold Georgia');
},{memory:true,note:'includes You Bring Me Up, remembered in Jared’s 1997 visit'});

const eiht=album('MC Eiht','We Come Strapped',1994,rap,({rect,path,line,type,person})=>{
 rect('#293749',0,0,120,120);rect('#72838b',4,31,112,66);
 for(let i=0;i<8;i++){const x=i*17;rect('#424e58',x,50-i%3*7,14,50+i%3*7);rect('#a1a49a',x+3,56-i%3*7,3,5)}
 person(62,64,'#977965','#8c9aa1','#2a3138',1.18);
 for(let x=42;x<85;x+=9)line('#354b5c',2,[x,81],[x+2,110]);for(let y=85;y<112;y+=7)line('#d2c9b6',1,[42,y],[83,y]);
 path('#243343',[48,47],[51,38],[70,37],[75,48],[84,51],[49,52]);
 type('MC EIHT',60,16,24,'#e5e2d0');rect('#243242',0,104,120,16);type('WE COME STRAPPED',60,112,12,'#e4dfc7');
},{note:'representative MC Eiht album; the blog does not name the album'});

const nevermind=album('Nirvana','Nevermind',1991,rock,({g,rect,oval,line,type})=>{
 const sea=g.createLinearGradient(0,0,0,120);sea.addColorStop(0,'#9bd9de');sea.addColorStop(.55,'#438cad');sea.addColorStop(1,'#246786');rect(sea,0,0,120,120);
 for(let i=0;i<7;i++)line('#9bcad4',.8,[-5,37+i*9],[27,31+i*9],[66,37+i*9],[124,29+i*9]);
 for(const [x,y,r] of [[31,51,7],[36,72,4],[18,94,3],[63,48,2]]){g.strokeStyle='#c0e1db';g.lineWidth=1;g.beginPath();g.arc(x,y,r,0,Math.PI*2);g.stroke()}
 line('#e5e7cc',.8,[109,24],[95,62]);rect('#a7b28a',79,60,28,13);rect('#d5d4af',82,62,22,9);oval('#849474',93,66.5,4,3);
 type('NIRVANA',60,15,23,'#e6e9ce','bold Georgia');type('NEVERMIND',60,109,14,'#d8e4d9');
});

const chronic=album('Dr. Dre','The Chronic',1992,rap,({rect,oval,line,type,person})=>{
 rect('#e9dfc1',0,0,120,120);oval('#ad8a52',60,66,37,40);oval('#f1e7ca',60,66,34,37);
 person(60,62,'#a27d5b','#27362f','#242b29',1.14);line('#b89a64',1,[17,34],[103,34]);
 type('DR. DRE',60,15,24,'#2b453a','bold Georgia');type('THE CHRONIC',60,109,18,'#314f43','bold Georgia');
});

const chambers=album('Wu-Tang Clan','Enter the Wu-Tang (36 Chambers)',1993,rap,({rect,path,oval,type})=>{
 rect('#3d2e28',0,0,120,120);for(let i=0;i<6;i++){const x=10+i*19,y=46+i%2*14;path('#795842',[x-12,104],[x-9,y+7],[x,y-8],[x+10,y+7],[x+15,105]);oval('#242a28',x,y+10,7,10);path('#b39a7b',[x-5,y+12],[x+5,y+12],[x+4,y+17],[x-4,y+17]);}
 type('WU-TANG CLAN',60,16,18,'#e4c171');rect('#332c28',0,96,120,24);type('ENTER THE WU-TANG',60,104,10,'#e4c171');type('36 CHAMBERS',60,115,11,'#eee0b7');
});

const ten=album('Pearl Jam','Ten',1991,rock,({rect,path,oval,line,type})=>{
 rect('#a44467',0,0,120,120);rect('#b9637b',4,31,112,72);
 const shades=['#7f424a','#a67167','#b98e74','#8d5a52','#b78772'];
 for(let i=0;i<5;i++){const x=15+i*22;oval('#33303c',x,92+i%2*3,9,12);path('#403545',[x-12,116],[x-9,103],[x+8,103],[x+14,120]);line(shades[i],7,[x,107],[49+i*5,64]);oval(shades[i],49+i*5,60,4,7);}
 type('PEARL JAM',60,15,21,'#e0c0b0');type('TEN',99,109,14,'#e3bfb3');
});

const dookie=album('Green Day','Dookie',1994,rock,({rect,path,disc,line,type})=>{
 rect('#c5b79a',0,0,120,120);
 for(let i=0;i<9;i++){const x=i*15,y=58+i%3*7;rect(i%2?'#96745b':'#746758',x,y,13,62);for(let n=0;n<4;n++)rect('#c5bca0',x+3,y+5+n*9,3,4);}
 path('#ddaa58',[39,97],[45,76],[31,68],[47,65],[48,48],[62,61],[77,43],[76,66],[98,62],[82,78],[90,96]);
 for(const [x,y,r] of [[40,95,13],[65,91,19],[88,94,13]])disc('#d1b88a',x,y,r);
 path('#8b5b42',[67,67],[77,42],[83,40],[81,50]);line('#dcca9d',3,[55,91],[76,55]);type('GREEN DAY',60,15,22,'#5b533f');rect('#d4c3a4',0,101,120,19);type('dookie',60,109,16,'#494e42','bold Georgia');
});

const allEyez=album('2Pac','All Eyez on Me',1996,rap,({rect,path,oval,line,type,person})=>{
 rect('#293347',0,0,120,120);rect('#4e6071',6,29,108,74);person(62,70,'#a37d5e','#262e3a','#26303b',1.55);
 path('#394b62',[46,51],[48,41],[70,40],[77,50],[65,46],[58,50]);line('#cabda3',1,[49,45],[70,44]);
 for(const x of [29,91]){oval('#a48266',x,87,9,10);line('#b99876',4,[x-3,84],[x-9,67]);line('#b99876',4,[x+2,83],[x+2,64]);}
 type('2PAC',60,15,24,'#c6ae8e','bold Georgia');rect('#283344',0,104,120,16);type('ALL EYEZ ON ME',60,112,13,'#d6c0a0','bold Georgia');
});

const miseducation=album('Lauryn Hill','The Miseducation of Lauryn Hill',1998,soul,({rect,path,oval,line,type})=>{
 rect('#a47b4e',0,0,120,120);for(let i=0;i<17;i++)line(i%2?'#a88456':'#977044',.7,[0,i*8],[29,i*8-2],[70,i*8+1],[120,i*8-3]);
 oval('#725939',62,70,28,31);
 for(let i=0;i<11;i++)line('#5a4730',3,[41+i*4,51],[38+i*4,34+i%4*3],[31+i*5,74],[39+i*4,98]);
 oval('#b19061',62,69,16,25);
 line('#6e5438',1.5,[51,66],[58,65]);line('#6e5438',1.5,[66,65],[73,65]);line('#765a3a',1.3,[62,66],[59,76],[65,76]);line('#735336',2,[56,83],[66,84]);
 type('THE MISEDUCATION',60,11,10,'#4f402c');type('OF LAURYN HILL',60,23,13,'#4f402c');type('LAURYN HILL',60,109,14,'#53422b');
});

const okComputer=album('Radiohead','OK Computer',1997,rock,({rect,path,line,type})=>{
 rect('#dce6de',0,0,120,120);path('#7babc1',[0,75],[120,39],[120,89],[0,119]);
 for(let i=0;i<7;i++)line('#e7eee5',1,[0,81+i*5],[120,46+i*5]);
 for(const [x,y] of [[19,79],[56,66],[88,59]]){rect('#47768b',x,y,10,4);rect('#a9c4c4',x+1,y-2,6,3)}
 path('#b5c5bd',[0,34],[40,46],[29,94],[0,88]);line('#56869a',3,[92,24],[81,105]);line('#84a9ae',2,[104,29],[92,109]);
 rect('#cbdbd1',10,34,54,18);type('RADIOHEAD',60,12,19,'#315b70');type('OK COMPUTER',60,111,13,'#365c6a');
});

const crazySexyCool=album('TLC','CrazySexyCool',1994,soul,({rect,oval,type,person})=>{
 rect('#813c42',0,0,120,120);oval('#ad5d5b',59,72,57,42);
 person(22,71,'#b58368','#36343c','#36303a',1.1);person(62,61,'#9f735d','#41363c','#392d37',1.3);person(99,72,'#b7896d','#343540','#312b33',1.05);
 type('TLC',60,14,27,'#dec6b2');rect('#6e373f',0,103,120,17);type('CRAZYSEXYCOOL',60,112,12,'#dfc7b6');
});

// Older titles remain in a labeled back-catalog section, preserving the selected classics.
export const musicStock1990s=[
 loveAlways,eiht,
 existing('Forever My Lady',1991,soul,{format:'CD'}),
 nevermind,chronic,chambers,ten,dookie,allEyez,miseducation,okComputer,crazySexyCool,
 existing('Thriller',1982,rock,{backCatalog:true}),
 existing('Purple Rain',1984,rock,{backCatalog:true}),
 existing('Rapture',1986,soul,{backCatalog:true}),
 existing('Diamond Life',1984,soul,{backCatalog:true}),
 existing('What’s Going On',1971,soul,{backCatalog:true}),
 ...classicVinylAlbums
];
