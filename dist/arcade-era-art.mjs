// Original, compact attract-mode vignettes. These are illustrative pixel scenes,
// not ROM frames. A four-frame strip is baked once by arcade-art.mjs.
export const additions1980s=[
 {title:'Ms. Pac-Man',year:1982,body:'#5397c3',ink:'#ffbedc',accent:'#ffe749',control:'stick',buttons:0,scene:roseMaze},
 {title:'Dig Dug',year:1982,body:'#e8e0bb',ink:'#f8efb3',accent:'#ee5839',control:'stick',buttons:1,scene:digging},
 {title:'Q*bert',year:1982,body:'#ebbd35',ink:'#ffe47a',accent:'#b663e0',control:'stick',buttons:0,scene:cubePyramid},
 {title:'Joust',year:1982,body:'#7a422d',ink:'#ffda57',accent:'#ec6865',control:'stick',players:2,buttons:1,scene:flyingJoust},
 {title:'Robotron: 2084',year:1982,body:'#c7cecc',ink:'#f2ead4',accent:'#ee503f',control:'dual',buttons:0,scene:robotArena,marquee:['ROBOTRON','2084','wing']},
 {title:'Gauntlet',year:1985,body:'#482f27',ink:'#efdc86',accent:'#d66b3b',control:'stick',players:4,buttons:2,scene:dungeon,marquee:['GAUNTLET','WARRIOR  •  VALKYRIE  •  WIZARD  •  ELF','wing']},
 {title:'Double Dragon',year:1987,body:'#9b273c',ink:'#ffe56a',accent:'#4cafe0',control:'stick',players:2,buttons:3,scene:alleyFight,marquee:['DOUBLE DRAGON','','dragon']},
 {title:'Rampage',year:1986,body:'#333f46',ink:'#e8ed6c',accent:'#dc5143',control:'stick',players:3,buttons:2,scene:cityMonsters,marquee:['RAMPAGE','','hunter']},
 {title:'R-Type',year:1987,body:'#252b3c',ink:'#dbeaff',accent:'#6fa4f2',control:'stick',buttons:2,scene:biomechanicalFlight},
 {title:'Ghosts ’n Goblins',year:1985,body:'#29354c',ink:'#e6da92',accent:'#82b3d7',control:'stick',buttons:2,scene:graveyard,marquee:['GHOSTS ’N GOBLINS','','skull']},
 {title:'Bubble Bobble',year:1986,body:'#266f63',ink:'#f5e870',accent:'#7bdff0',control:'stick',players:2,buttons:2,scene:bubbleCavern,marquee:['BUBBLE BOBBLE','','wing']}
];

export const additions1990s=[
 {title:'Mortal Kombat II',year:1993,body:'#262124',ink:'#f0e1b5',accent:'#b42a38',control:'stick',players:2,buttons:5,scene:moonlitDuel,marquee:['MORTAL KOMBAT II','','dragon']},
 {title:'NBA Jam',year:1993,body:'#173779',ink:'#ffe264',accent:'#ec7d28',control:'stick',players:4,buttons:3,scene:hoops,marquee:['NBA JAM','TWO ON TWO','wing']},
 {title:'The Simpsons',year:1991,body:'#3272a1',ink:'#ffe255',accent:'#fa9186',control:'stick',players:4,buttons:2,scene:familyStreet,marquee:['THE SIMPSONS','','wing']},
 {title:'Teenage Mutant Ninja Turtles: Turtles in Time',year:1991,body:'#357b61',ink:'#f6e449',accent:'#9d72d1',control:'stick',players:4,buttons:2,scene:turtleClock,marquee:['TURTLES IN TIME','TEENAGE MUTANT NINJA TURTLES','shell']},
 {title:'Virtua Fighter 2',year:1994,body:'#f2eeee',ink:'#e7f0fc',accent:'#4d9dd6',control:'stick',players:2,buttons:3,scene:polygonRing,marquee:['VIRTUA FIGHTER 2','','brush']},
 {title:'Tekken 2',year:1995,body:'#302e3c',ink:'#f6de91',accent:'#e64e45',control:'stick',players:2,buttons:4,scene:mountainRing,marquee:['TEKKEN 2','','brush']},
 {title:'Marvel vs. Capcom: Clash of Super Heroes',year:1998,body:'#2f4e86',ink:'#ffdd3c',accent:'#ee4546',control:'stick',players:2,buttons:6,scene:comicClash,marquee:['MARVEL vs. CAPCOM','CLASH OF SUPER HEROES','mutant']},
 {title:'Metal Slug',year:1996,body:'#a61f2d',ink:'#ece6cb',accent:'#e3bc4a',control:'stick',players:2,buttons:4,scene:militaryRun,marquee:['METAL SLUG','SUPER VEHICLE-001','wing']},
 {title:'The King of Fighters ’94',year:1994,body:'#b32635',ink:'#faf0d4',accent:'#6eb6d4',control:'stick',players:2,buttons:4,scene:teamTournament,marquee:['THE KING OF FIGHTERS','’94','brush']},
 {title:'Sunset Riders',year:1991,body:'#835c39',ink:'#ffe388',accent:'#f09261',control:'stick',players:4,buttons:2,scene:westernTown,marquee:['SUNSET RIDERS','','wing']}
];

const rect=(g,c,x,y,w,h)=>{g.fillStyle=c;g.fillRect(Math.round(x),Math.round(y),w,h)};
function line(g,c,p,w=1){g.strokeStyle=c;g.lineWidth=w;g.beginPath();p.forEach(([x,y],i)=>i?g.lineTo(x,y):g.moveTo(x,y));g.stroke()}
function poly(g,c,p){g.fillStyle=c;g.beginPath();p.forEach(([x,y],i)=>i?g.lineTo(x,y):g.moveTo(x,y));g.closePath();g.fill()}
function disk(g,c,x,y,r){g.fillStyle=c;g.beginPath();g.arc(x,y,r,0,Math.PI*2);g.fill()}
function bars(g,f){
 for(const x of [4,54]){rect(g,'#ede5c5',x,10,38,4);rect(g,'#702d41',x+1,11,36,2);rect(g,x===4?'#eccd4c':'#7bc98f',x+1,11,30-f*2,2)}
}
function stars(g,f){for(let i=0;i<32;i++)rect(g,i%3?'#707ba5':'#cebac8',(i*31-f*2+192)%96,12+(i*19)%46,1,1)}
function smallPerson(g,x,y,f,shirt,trousers,skin='#e2b284',facing=1){
 const step=f%2?2:0;
 rect(g,'#172331',x-4,y,9,1);rect(g,trousers,x-3-step,y-5,3,5);rect(g,trousers,x+1+step,y-5,3,5);
 rect(g,shirt,x-3,y-12,7,8);rect(g,skin,x-2,y-17,5,5);rect(g,shirt,x+facing*4-(facing<0?3:0),y-11,4,3);
 rect(g,skin,x+facing*7-(facing<0?2:0),y-11,2,3);
}
function fighter(g,x,y,f,body,trim,skin='#deb28b',side=1,angular=false){
 const step=[0,2,1,-1][f],jab=[1,4,7,2][f];g.save();g.translate(x,y);g.scale(side,1);
 rect(g,'#212030',-8,0,17,2);
 if(angular){
  poly(g,trim,[[-4,-12],[0,-11],[-2-step,-4],[-7-step,0],[-8-step,-2]]);
  poly(g,body,[[1,-12],[5,-12],[7+step,-2],[3+step,0],[1,-7]]);
  poly(g,body,[[-4,-22],[4,-23],[6,-14],[2,-10],[-5,-13]]);
  poly(g,trim,[[-4,-22],[-1,-16],[-5,-13],[-7,-18]]);
  poly(g,skin,[[-2,-28],[3,-27],[4,-23],[-1,-21],[-3,-24]]);
  poly(g,skin,[[4,-22],[8,-18],[11+jab,-19],[12+jab,-16],[7,-14],[3,-18]]);
 }else{
  rect(g,trim,-6-step,-5,4,5);rect(g,trim,3+step,-6,4,6);
  rect(g,body,-4,-12,4,8);rect(g,body,1,-12,4,8);rect(g,body,-4,-22,9,11);rect(g,trim,-4,-12,9,2);
  rect(g,skin,-2,-28,5,6);rect(g,trim,-3,-29,6,3);
  rect(g,body,-7,-21,4,8);rect(g,skin,-6,-15,5,3);rect(g,body,4,-21,4,4);rect(g,skin,7,-20,jab,3);
 }
 g.restore();
}

function roseMaze(g,f){
 g.strokeStyle='#ec95ae';g.lineWidth=1.6;
 for(const b of [[3,13,90,48],[11,19,17,9],[36,19,24,8],[69,19,16,9],[12,42,15,11],[37,44,22,9],[70,42,15,11]])g.strokeRect(...b);
 for(let x=8;x<91;x+=5)rect(g,'#f8dfb4',x,34,1,1);
 const x=18+f*6;g.fillStyle='#ffe342';g.beginPath();g.moveTo(x,35);g.arc(x,35,4,.18+f%2*.35,Math.PI*2-.18-f%2*.35);g.fill();
 poly(g,'#f57499',[[x-3,30],[x,32],[x+3,29],[x+3,33],[x,32],[x-3,34]]);rect(g,'#fa577a',x+3,37,2,1);
 for(let i=0;i<3;i++){const xx=59+i*10-f;disk(g,['#e75055','#7edee1','#fab271'][i],xx,35,3);rect(g,['#e75055','#7edee1','#fab271'][i],xx-3,35,6,3);rect(g,'#fff6e5',xx-2,34,1,1);rect(g,'#fff6e5',xx+1,34,1,1)}
}
function digging(g,f){
 rect(g,'#87c9e8',0,10,96,7);rect(g,'#c58232',0,17,96,16);rect(g,'#b35a31',0,33,96,15);rect(g,'#9a3d2c',0,48,96,15);
 for(let i=0;i<60;i++)rect(g,i%2?'#e2b85c':'#d47743',(i*19)%96,18+(i*13)%44,1,1);
 line(g,'#171521',[[11,17],[11,37],[47,37],[47,55],[79,55]],7);
 line(g,'#171521',[[76,19],[76,28],[54,28]],7);line(g,'#171521',[[14,51],[28,51]],7);
 const x=27+f*3;smallPerson(g,x,40,f,'#f3f4ed','#f7f4e8');rect(g,'#4fa0db',x-3,24,7,4);rect(g,'#eb5457',x+2,31,3,2);
 line(g,'#d9e2e2',[[x+5,33],[58+f,33]],1);disk(g,'#ee665b',65,34,4+f*.6);rect(g,'#f4d66b',62,31,6,2);
 disk(g,'#6dad61',74,27,3);rect(g,'#f3ebcc',73,25,2,1);rect(g,'#5dbd65',24,49,5,5);
 for(const [rx,ry] of [[33,20],[57,44]]){rect(g,'#c9be9b',rx,ry,7,5);rect(g,'#eee1bf',rx+1,ry,5,1)}
}
function cubePyramid(g,f){
 for(let r=0;r<6;r++)for(let c=0;c<=r;c++){
  const x=48-r*6+c*12,y=16+r*7,top=(r+c+f)%5===0?'#c3d867':'#eec951';
  poly(g,top,[[x,y],[x+6,y+3],[x,y+6],[x-6,y+3]]);poly(g,'#ab633e',[[x-6,y+3],[x,y+6],[x,y+11],[x-6,y+8]]);poly(g,'#874b7e',[[x,y+6],[x+6,y+3],[x+6,y+8],[x,y+11]]);
 }
 const px=42+f%2*12,py=28+f%2*7;disk(g,'#f48235',px,py,3.5);rect(g,'#f48235',px+2,py,5,2);rect(g,'#f9f1df',px,py-2,1,1);
 line(g,'#ef9d4e',[[px-1,py+3],[px-3,py+6]],2);line(g,'#ef9d4e',[[px+2,py+3],[px+4,py+5]],2);
 disk(g,'#ba70db',54,44-f%2,3);line(g,'#a775db',[[54,46],[51,50],[56,52]],2);disk(g,'#c8e6ed',14,40,4);disk(g,'#c8e6ed',82,40,4);
}
function flyingJoust(g,f){
 rect(g,'#281723',0,10,96,52);rect(g,'#d25335',0,60,96,3);rect(g,'#f49b32',0,61,96,1);
 for(const [x,y,w] of [[0,53,28],[35,46,25],[73,54,23],[9,31,25],[59,26,28]]){rect(g,'#8b6340',x,y,w,4);rect(g,'#c59d53',x,y,w,1)}
 for(const [x,y,c,dir] of [[27+f*3,35-f%2*3,'#ffda52',1],[70-f*2,43-f%2*4,'#ed6575',-1]]){
  rect(g,c,x-5,y,10,4);poly(g,c,[[x-2,y+2],[x-8,y-4+f%2*4],[x+1,y-1]]);rect(g,c,x+dir*5-1,y-5,3,6);rect(g,c,x+dir*6-2,y-7,5,3);
  rect(g,'#e8d0a2',x-2,y-6,4,6);rect(g,'#82d8dc',x-2,y-9,4,3);line(g,'#ededc1',[[x,y-5],[x+dir*15,y-5]],1);
  line(g,c,[[x-2,y+4],[x-4,y+8]],1);line(g,c,[[x+2,y+4],[x+4,y+8]],1);
 }
 disk(g,'#e4cf8b',43,43,2);
}
function robotArena(g,f){
 g.strokeStyle='#e94765';g.lineWidth=1;g.strokeRect(3,12,90,49);
 for(let i=0;i<13;i++){
  const x=10+(i*23+f*(i%2?1:-1)+100)%77,y=18+(i*17)%35;
  rect(g,i%3?'#d84d4c':'#c978e3',x,y,5,6);rect(g,'#e7e4da',x+1,y-2,3,3);rect(g,'#f7ce62',x+2,y-1,1,1);rect(g,'#d95048',x-1,y+6,2,2);rect(g,'#d95048',x+4,y+6,2,2);
 }
 smallPerson(g,45+f,43,f,'#ebf7ec','#8be9ed');smallPerson(g,74,53,f,'#62d865','#dfe5d3');smallPerson(g,20,52,f,'#e676cb','#e4dd74');
 for(let i=0;i<4;i++){const x=48+(f*7+i*12)%35;rect(g,'#e9ea62',x,32,3,1)}
 for(const [x,y] of [[30,17],[68,24],[56,54]])rect(g,'#f04e49',x,y,3,3);
}
function dungeon(g,f){
 rect(g,'#55504b',0,10,96,53);
 for(let y=12;y<64;y+=6)for(let x=(y%12?0:-5);x<96;x+=11)rect(g,'#777060',x,y,9,4);
 const walls=[[0,10,96,4],[0,10,4,53],[92,10,4,53],[0,59,96,4],[18,13,4,22],[18,34,31,4],[46,34,4,25],[65,24,28,4]];
 for(const [x,y,w,h] of walls){rect(g,'#a39575',x,y,w,h);rect(g,'#c1ac84',x,y,w,1)}
 for(const [i,x,y,c] of [[0,29,28,'#d7684b'],[1,38,24,'#e6d9bf'],[2,57,45,'#7987e0'],[3,68,46,'#70b265']])smallPerson(g,x+(i%2?-f:f),y,(f+i)%4,c,c,'#dbc09b');
 for(let i=0;i<5;i++){const x=9+(i*17)%77,y=46+(i%2)*8;rect(g,'#c7d4a5',x,y,4,5);rect(g,'#182f2e',x+1,y+1,1,1)}
 rect(g,'#dbb14f',74,17,5,2);rect(g,'#dbb14f',78,18,1,3);disk(g,'#d7483a',34,51,2);rect(g,'#edc371',32,53,4,1);
}
function alleyFight(g,f){
 rect(g,'#4b3e62',0,10,96,42);rect(g,'#7c594f',0,19,96,28);
 for(let y=20;y<44;y+=5)for(let x=y%2*6-6;x<96;x+=13)rect(g,'#ad7861',x,y,11,3);
 rect(g,'#343749',60,20,24,26);rect(g,'#666b7d',63,21,18,3);rect(g,'#766967',0,47,96,16);
 rect(g,'#bc714a',3,38,12,11);rect(g,'#4f4243',5,41,8,1);rect(g,'#4f4243',5,46,8,1);
 fighter(g,29+f,60,f,'#3e8acc','#d9e9dc','#e5b080');fighter(g,68-f,58,(f+2)%4,'#c34e44','#3c4458','#e5b080',-1);
}
function cityMonsters(g,f){
 rect(g,'#638caa',0,10,96,51);rect(g,'#384658',0,59,96,4);
 for(const [x,h,c] of [[5,29,'#ac8970'],[31,41,'#bfafa1'],[60,34,'#bc7254']]){
  rect(g,c,x,59-h,22,h);rect(g,'#d1c9b4',x-1,57-h,24,2);
  for(let y=63-h;y<56;y+=7)for(let xx=x+3;xx<x+20;xx+=6)rect(g,'#374958',xx,y,3,4);
 }
 const x=35+f;rect(g,'#92949a',x-5,35,11,16);rect(g,'#a8a8ab',x-4,28,9,8);rect(g,'#43404c',x-3,30,6,3);rect(g,'#c1b3a5',x-2,34,5,2);
 rect(g,'#8c9197',x-10-f%2*3,36,6,12);rect(g,'#8c9197',x+6,33-f%2*3,6,12);rect(g,'#777f89',x-7,48,5,9);rect(g,'#777f89',x+2,48,5,9);
 const xx=70;rect(g,'#68a55b',xx-5,39,11,18);poly(g,'#73bb65',[[xx-4,39],[xx-7,32],[xx+3,29],[xx+8,34],[xx+3,39]]);rect(g,'#eff1c9',xx+2,32,2,1);line(g,'#76b962',[[xx+4,53],[xx+14,57],[xx+21,52]],3);
 rect(g,'#eac159',17+f*3,17,9,3);line(g,'#303f54',[[12+f*3,15],[31+f*3,15]],1);rect(g,'#e1bf46',39+f*2,38+f,3,3);
}
function biomechanicalFlight(g,f){
 stars(g,f);for(let i=0;i<8;i++){
  const x=i*14-f*2;poly(g,'#43445d',[[x,10],[x+11,10],[x+14,17+i%3*3],[x+6,20],[x,15]]);
  poly(g,'#59604c',[[x,62],[x+13,62],[x+13,53-i%2*3],[x+7,50],[x,55]]);
 }
 const x=20+f;poly(g,'#e1e4de',[[x-8,34],[x+5,34],[x+12,38],[x+4,41],[x-8,41],[x-4,37]]);rect(g,'#5d9dbd',x+1,35,6,2);rect(g,'#edaf5c',x-11,36,6,3);
 disk(g,'#e8a34a',x+18,38,4);disk(g,'#f6e4a2',x+18,38,2);line(g,'#8adcf8',[[x+24+f*3,38],[x+32+f*3,38]],2);
 for(const [xx,yy] of [[69-f*3,29],[84-f*3,44]]){disk(g,'#a76384',xx,yy,6);rect(g,'#e0b7aa',xx-4,yy-2,7,3);disk(g,'#f56754',xx-2,yy,2);line(g,'#9a618c',[[xx+3,yy+3],[xx+8,yy+8],[xx+12,yy+6]],2)}
}
function graveyard(g,f){
 rect(g,'#19304b',0,10,96,46);disk(g,'#ddd6a3',73,23,8);
 for(const x of [8,44,87])line(g,'#191f32',[[x,51],[x-2,31],[x-9,22],[x-2,29],[x+5,22]],3);
 rect(g,'#607447',0,53,96,9);rect(g,'#92a26b',0,53,96,2);
 for(const [x,y] of [[6,45],[44,41],[77,47]]){rect(g,'#89999b',x,y,6,10);rect(g,'#a6b5ad',x-2,y+2,10,3)}
 const x=25+f;smallPerson(g,x,58,f,'#e4e9df','#aab9bd');rect(g,'#d6e5e4',x-3,40,6,4);rect(g,'#26384a',x+1,42,2,1);line(g,'#e2cba2',[[x+6,48],[x+17+f*4,48]],1);
 smallPerson(g,65-f,59,(f+1)%4,'#a4b796','#786896','#b6c1a6',-1);poly(g,'#dc6658',[[50,26],[56,19+f%2*4],[60,26],[65,20+f%2*4],[71,27],[60,31]]);
}
function bubbleCavern(g,f){
 rect(g,'#183148',0,10,96,53);
 for(const [x,y,w] of [[0,15,96],[0,58,96],[0,35,28],[39,35,22],[72,35,24],[12,47,33],[58,47,25]]){
  rect(g,'#7bd19a',x,y,w,3);for(let xx=x;xx<x+w;xx+=5)rect(g,'#cae66e',xx,y,3,1);
 }
 for(const [x,y,c] of [[23+f,55,'#68d695'],[69-f,44,'#79bcec']]){rect(g,c,x-4,y-9,7,9);disk(g,c,x+1,y-9,4);rect(g,'#f5f3c4',x+1,y-11,2,3);rect(g,'#173a50',x+2,y-10,1,1);rect(g,c,x-5,y,9,2);rect(g,'#e5f4b9',x-2,y-5,3,5)}
 for(let i=0;i<6;i++){const x=11+i*15,y=24+((i*7-f*3+28)%27);g.strokeStyle=['#8cebc1','#8ac7ef','#f5a6ce'][i%3];g.lineWidth=1;g.beginPath();g.arc(x,y,3+i%2,0,Math.PI*2);g.stroke();rect(g,'#d5f7ef',x-2,y-2,1,1)}
 rect(g,'#d58dce',44,28,5,5);rect(g,'#e1c477',82,51,5,5);
}

function moonlitDuel(g,f){
 rect(g,'#1d2548',0,10,96,49);disk(g,'#cadbc9',72,25,10);
 poly(g,'#101b30',[[0,43],[8,35],[17,39],[25,27],[38,42],[52,34],[66,44],[82,34],[96,41],[96,62],[0,62]]);
 for(const x of [7,34,61,88]){rect(g,'#71798a',x,42,4,14);rect(g,'#a7a5a6',x-1,40,6,2)}
 rect(g,'#646b7c',0,54,96,8);rect(g,'#bcc0be',0,53,96,2);
 fighter(g,26+f,59,f,'#283049','#5d89d1','#c99a7b');fighter(g,71-f,59,(f+2)%4,'#342d49','#ad60b7','#ccae89',-1);
 disk(g,'#81cce9',43+f*4,40,3);disk(g,'#d0fbf8',43+f*4,40,1);bars(g,f);
}
function hoops(g,f){
 rect(g,'#34415a',0,10,96,27);
 for(let i=0;i<60;i++){const x=(i*17)%96,y=15+(i*7)%19;rect(g,['#db7667','#ead7a9','#76a6c1','#8e84be'][i%4],x,y,2,2)}
 poly(g,'#c38e56',[[10,35],[86,35],[96,62],[0,62]]);line(g,'#efe2ac',[[9,58],[16,39],[81,39],[89,58],[9,58]],1);
 g.strokeStyle='#eddc9b';g.lineWidth=1;g.beginPath();g.ellipse(48,49,12,6,0,0,Math.PI*2);g.stroke();line(g,'#ebdbab',[[48,35],[48,62]],1);
 rect(g,'#cedde4',80,24,13,9);rect(g,'#4c7794',85,26,5,4);line(g,'#ec713f',[[80,32],[88,32]],2);line(g,'#e5dcd2',[[81,33],[83,38],[86,38],[88,33]],1);
 smallPerson(g,28+f*2,56,f,'#cf443b','#cf443b','#ad765a');rect(g,'#f3dbb9',27+f*2,44,2,3);
 smallPerson(g,51-f,51,f,'#e9e8df','#3b73bc','#c09771');smallPerson(g,66+f*2,51-f*3,f,'#d1453c','#d1453c','#b98566');smallPerson(g,77,57,(f+1)%4,'#efe7d6','#3b73bc','#a37559');
 disk(g,'#ee923f',71+f*3,31-f*2,2.5);line(g,'#8f4c30',[[69+f*3,31-f*2],[73+f*3,31-f*2]],1);
}
function familyStreet(g,f){
 rect(g,'#8fc7da',0,10,96,38);rect(g,'#e6b8ba',0,22,28,25);rect(g,'#ae8db4',31,17,28,30);rect(g,'#d9c887',62,24,34,23);
 for(const [x,y] of [[6,28],[37,24],[72,28]]){rect(g,'#4e819b',x,y,13,13);rect(g,'#f4e2ad',x+5,y,2,13)}
 rect(g,'#a9b1b8',0,46,96,17);rect(g,'#d7d4c2',0,47,96,2);
 smallPerson(g,17+f,58,f,'#f0ede3','#5d9bd0','#f6d75e');rect(g,'#f3d55c',14+f,39,7,5);
 smallPerson(g,38+f,56,(f+1)%4,'#86c96c','#86c96c','#f8d555');rect(g,'#4272b9',35+f,30,5,10);disk(g,'#4272b9',37+f,30,2.5);
 smallPerson(g,57-f,59,(f+2)%4,'#e46c4e','#619bbd','#f7d35b');poly(g,'#f7d35b',[[55-f,42],[54-f,38],[56-f,40],[58-f,37],[59-f,41],[61-f,39],[61-f,44]]);
 smallPerson(g,76-f,58,(f+1)%4,'#dc5b4d','#dc5b4d','#f6d657');poly(g,'#f6d657',[[72-f,43],[70-f,39],[73-f,40],[74-f,37],[76-f,40],[79-f,38],[79-f,42]]);
 rect(g,'#bd6554',52-f,61,13,1);disk(g,'#34354a',54-f,62,1);disk(g,'#34354a',62-f,62,1);
}
function turtleClock(g,f){
 rect(g,'#392f6c',0,10,96,51);stars(g,f);disk(g,'#857db4',48,30,18);disk(g,'#c3b9c3',48,30,15);disk(g,'#5f5483',48,30,12);
 for(let i=0;i<12;i++){const a=i*Math.PI/6;rect(g,'#eed7ab',48+Math.sin(a)*10,30-Math.cos(a)*10,1,2)}
 const a=f*Math.PI/2;line(g,'#f8dfad',[[48,30],[48+Math.sin(a)*8,30-Math.cos(a)*8]],2);line(g,'#f8dfad',[[48,30],[42,27]],1);
 rect(g,'#66527b',0,49,96,14);for(let x=0;x<96;x+=12)line(g,'#9a719a',[[x,49],[x-5,63]],1);
 for(const [i,xx] of [13,35,58,80].entries()){
  const x=xx+(i%2?-f:f),y=58+(i%2)*3,mask=['#6598ee','#e9654e','#ba8cd8','#efa341'][i];
  rect(g,'#4f7743',x-5,y-11,3,8);rect(g,'#7fb353',x-2,y-12,7,9);rect(g,'#d4c180',x,y-10,4,5);rect(g,'#86ba5c',x-1,y-18,7,6);rect(g,mask,x-3,y-16,9,2);rect(g,'#edf2d1',x+4,y-16,1,1);
  rect(g,'#79a64d',x-4-f%2,y-4,4,5);rect(g,'#6e9d48',x+2+f%2,y-4,4,5);line(g,i===2?'#b99165':'#d4e4e5',[[x+5,y-9],[x+10,y-19]],1);
 }
}
function polygonRing(g,f){
 rect(g,'#8ac8de',0,10,96,38);poly(g,'#748695',[[0,33],[18,19],[36,34],[53,23],[77,35],[96,21],[96,47],[0,47]]);
 poly(g,'#c6bd9d',[[12,39],[84,39],[96,62],[0,62]]);for(let x=-30;x<120;x+=15)line(g,'#a69e8b',[[48+(x-48)*.6,39],[x,62]],1);for(const y of [45,52,60])rect(g,'#ded4b7',0,y,96,1);
 fighter(g,27+f,59,f,'#f4eee1','#b7493d','#d9ad82',1,true);fighter(g,70-f,59,(f+2)%4,'#356c96','#254b6c','#dba87c',-1,true);bars(g,f);
}
function mountainRing(g,f){
 rect(g,'#9d83a5',0,10,96,37);disk(g,'#eab7a8',74,24,8);
 poly(g,'#635b82',[[0,40],[19,25],[28,32],[43,19],[64,37],[78,29],[96,42],[96,49],[0,49]]);
 for(const x of [7,78]){rect(g,'#523e58',x,23,4,26);poly(g,'#443952',[[x-9,22],[x+2,17],[x+14,23]]);rect(g,'#a47a75',x-5,25,16,2)}
 rect(g,'#806f7d',0,47,96,16);for(let i=0;i<8;i++)line(g,'#a49192',[[i*15,48],[i*17-10,63]],1);
 fighter(g,26+f,60,f,'#272638','#b9474c','#dcb290',1,true);poly(g,'#232536',[[23+f,33],[22+f,28],[26+f,30],[29+f,28],[28+f,34]]);
 fighter(g,71-f,60,(f+1)%4,'#7d3990','#cfa6bb','#d5aa87',-1,true);bars(g,f);
}
function comicClash(g,f){
 rect(g,'#4277a2',0,10,96,48);
 for(let i=0;i<7;i++){const x=i*15,top=18+(i*7)%16;rect(g,i%2?'#354e7a':'#293e68',x,top,13,49-top);for(let y=top+3;y<47;y+=6)rect(g,'#e2b959',x+4,y,5,2)}
 rect(g,'#587e8a',0,49,96,13);
 fighter(g,23+f,59,f,'#c74444','#2c6fb4','#d74b49');line(g,'#a8ced8',[[29+f,34],[47+f*5,24],[55+f*5,27]],1);
 fighter(g,73-f,59,(f+2)%4,'#2c70bf','#87bee5','#dfb391',-1);rect(g,'#3c87ce',69-f,29,8,7);rect(g,'#b3e4ef',70-f,29,3,2);
 poly(g,'#f7ea81',[[47,34],[53,37],[59,33],[56,40],[63,44],[55,46],[52,52],[48,46],[40,47],[44,41],[39,36]]);disk(g,'#fcfbca',51,41,3+f%2);bars(g,f);
}
function militaryRun(g,f){
 rect(g,'#9fb3b1',0,10,96,40);poly(g,'#5b716a',[[0,41],[17,24],[38,37],[61,21],[83,35],[96,26],[96,50],[0,50]]);
 rect(g,'#767161',45,28,41,23);rect(g,'#484d48',53,34,24,17);rect(g,'#a59c83',42,26,46,3);rect(g,'#8e876e',0,51,96,12);
 for(let i=0;i<13;i++)rect(g,'#b5a17e',i*8,56+i%3,4,1);
 const x=23+f*2;rect(g,'#475f57',x-14,45,29,11);rect(g,'#9ca98d',x-8,40,15,8);rect(g,'#536c61',x-4,36,11,6);rect(g,'#b7ba98',x+5,39,16,2);rect(g,'#cdd0aa',x-6,41,4,2);
 for(let i=0;i<5;i++){disk(g,'#273638',x-10+i*5,55,3);disk(g,'#9b9d78',x-10+i*5,55,1)}
 smallPerson(g,68-f,56,f,'#bda566','#6a6e55','#ddbd8c',-1);rect(g,'#6a6a52',65-f,38,7,2);rect(g,'#51493c',56-f,44,10,2);
 poly(g,'#ffdb72',[[x+21,39],[x+27+f*2,35],[x+25,39],[x+29,43],[x+21,41]]);rect(g,'#d7c070',8,24,2,5);
}
function teamTournament(g,f){
 rect(g,'#aaa6bd',0,10,96,38);
 for(let i=0;i<7;i++){const x=i*15;rect(g,'#698199',x,22+i%3*4,12,27);rect(g,'#b2c6d1',x+2,27+i%3*4,3,8)}
 rect(g,'#cccbaf',0,46,96,4);rect(g,'#687b83',0,50,96,13);line(g,'#e8d7a4',[[0,56],[96,56]],1);
 for(const [x,body] of [[4,'#cd443b'],[13,'#ebe4cf'],[82,'#418799'],[91,'#b9a1cb']])smallPerson(g,x,49,f,body,'#394659');
 fighter(g,28+f,61,f,'#373d55','#ebdfb7','#dfb68f');rect(g,'#eae4d0',26+f,34,6,2);
 fighter(g,70-f,61,(f+1)%4,'#d64c42','#4e6c9d','#dbad80',-1);rect(g,'#d7443c',66-f,31,8,3);bars(g,f);
}
function westernTown(g,f){
 rect(g,'#e7b785',0,10,96,42);rect(g,'#be9368',0,48,96,15);
 for(const [x,w,c] of [[0,25,'#ac7050'],[29,30,'#926745'],[64,32,'#b77e52']]){
  rect(g,c,x,23,w,27);rect(g,'#704e3d',x-1,20,w+2,4);rect(g,'#d7b582',x+1,30,w-2,3);rect(g,'#473b37',x+6,35,10,14);rect(g,'#c5a474',x+4,24,w-8,4);
 }
 rect(g,'#ddc4a0',33,24,22,5);g.fillStyle='#654734';g.font='bold 4px monospace';g.fillText('SALOON',34,28);
 for(const [i,xx,c] of [[0,13,'#7290d5'],[1,35,'#e5b956'],[2,59,'#db757a'],[3,81,'#98b86c']]){
  const x=xx+(i%2?-f:f),y=59+(i%2);smallPerson(g,x,y,(f+i)%4,c,'#655a68','#e0b085',i<2?1:-1);rect(g,'#7e5539',x-5,y-18,11,2);rect(g,'#b68b58',x-3,y-21,6,4);
  const side=i<2?1:-1;rect(g,'#d5d5bf',x+side*8-(side<0?5:0),y-11,5,1);
 }
 rect(g,'#f1e6a8',44+f*4,47,3,1);rect(g,'#8e6f4f',4,56,4,1);rect(g,'#8e6f4f',69,54,5,1);
}
