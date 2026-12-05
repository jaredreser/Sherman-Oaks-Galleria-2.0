// Original miniature attract scenes and typographic marquees, drawn at runtime.
import {additions1980s,additions1990s} from './arcade-era-art.mjs';
const originalCabinetGames=[
 {title:'Pac-Man',body:'#f2be16',ink:'#fdde32',accent:'#ff5048',control:'stick',buttons:0,scene:maze},
 {title:'Donkey Kong',body:'#39a6d2',ink:'#ff6753',accent:'#ffeac4',control:'stick',buttons:1,scene:girders},
 {title:'Galaga',body:'#181e2b',ink:'#9ddd57',accent:'#ed4448',control:'stick',buttons:1,scene:formation},
 {title:'Defender',body:'#1f2229',ink:'#ffc453',accent:'#ea5439',control:'stick',buttons:4,scene:horizon},
 {title:'Space Invaders Deluxe',body:'#973834',ink:'#fff2ca',accent:'#f16c44',control:'buttons',buttons:3,scene:invaders},
 {title:'Frogger',body:'#805638',ink:'#91e95f',accent:'#f7d738',control:'stick',buttons:0,scene:crossing},
 {title:'Centipede',body:'#f0e4ca',ink:'#a3ea61',accent:'#e4568c',control:'ball',buttons:1,scene:garden},
 {title:'Tempest',body:'#171b24',ink:'#42e9ff',accent:'#ffda39',control:'dial',buttons:2,scene:tunnel},
 {title:'Missile Command',body:'#242734',ink:'#ffe27d',accent:'#ee504b',control:'ball',buttons:3,scene:missiles},
 {title:'Alien vs. Predator',body:'#2c414a',ink:'#cefd92',accent:'#65c690',control:'stick',players:3,buttons:3,scene:alienDock,marquee:['ALIEN vs. PREDATOR','', 'hunter']},
 {title:'Mortal Kombat',body:'#211718',ink:'#ffdf85',accent:'#e24930',control:'stick',players:2,buttons:5,scene:templeDuel,marquee:['MORTAL KOMBAT','','dragon']},
 {title:'The Punisher',body:'#23364b',ink:'#e7e8e3',accent:'#fa533d',control:'stick',players:2,buttons:2,scene:punisherStreet,marquee:['THE PUNISHER','','skull']},
 {title:'Street Fighter Alpha: Warriors’ Dreams',body:'#2d5378',ink:'#ffd52b',accent:'#e64e50',control:'stick',players:2,buttons:6,scene:alphaDuel,marquee:['STREET FIGHTER','ALPHA  •  WARRIORS’ DREAMS','brush']},
 {title:'Super Street Fighter II: The New Challengers',body:'#1e4165',ink:'#ffd748',accent:'#689ff4',control:'stick',players:2,buttons:6,scene:challengersDuel,marquee:['SUPER STREET FIGHTER II','THE NEW CHALLENGERS','wing']},
 {title:'Teenage Mutant Ninja Turtles',body:'#324034',ink:'#c7ee74',accent:'#f5a039',control:'stick',players:4,buttons:2,scene:turtleStreet,marquee:['TURTLES','TEENAGE MUTANT NINJA','shell']},
 {title:'X-Men',body:'#26557a',ink:'#ffe23f',accent:'#e13b38',control:'stick',players:4,buttons:3,scene:sentinelStreet,marquee:['X-MEN','','mutant']},
 {title:'X-Men: Children of the Atom',body:'#35254f',ink:'#ffcf39',accent:'#72cdec',control:'stick',players:2,buttons:6,scene:atomDuel,marquee:['X-MEN','CHILDREN OF THE ATOM','atom']}
];
// US arcade release years. These are decade selections, not a single-year inventory.
const originalYears=[1980,1981,1981,1981,1980,1981,1981,1981,1980,1994,1992,1993,1995,1993,1989,1992,1994];
originalCabinetGames.forEach((game,i)=>game.year=originalYears[i]);
export const games1980s=Object.freeze([...originalCabinetGames.slice(0,9),...additions1980s]);
export const games1990s=Object.freeze([...originalCabinetGames.slice(9),originalCabinetGames[0],originalCabinetGames[2],...additions1990s]);
export const cabinetGames=Object.freeze([...originalCabinetGames,...additions1980s,...additions1990s]);
export const arcadeGamesForEra=(finish='photo')=>finish==='brick'?games1980s:games1990s;
export const arcadeEraLabel=(finish='photo')=>finish==='brick'?'1980s':'1990s';
export const thunderBlade={title:'Thunder Blade',year:1987};
const gameArtwork=new WeakMap();
export function cabinetArtFor(game){
 if(!gameArtwork.has(game))gameArtwork.set(game,{marquee:cabinetMarquee(game),screen:attractStrip(game)});
 return gameArtwork.get(game);
}
function arcadeCanvas(w,h){const c=document.createElement('canvas');c.width=w;c.height=h;return c}
function rect(g,c,x,y,w,h){g.fillStyle=c;g.fillRect(Math.round(x),Math.round(y),w,h)}
function path(g,c,points,width=1){
 g.strokeStyle=c;g.lineWidth=width;g.beginPath();
 points.forEach(([x,y],i)=>i?g.lineTo(x,y):g.moveTo(x,y));g.stroke();
}
function disk(g,c,x,y,r){g.fillStyle=c;g.beginPath();g.arc(x,y,r,0,Math.PI*2);g.fill()}
function maze(g,f){
 for(const [x,y,w,h] of [[2,14,91,47],[10,21,18,8],[39,21,18,7],[67,21,18,8],[10,40,11,12],[30,40,10,13],[54,40,11,13],[75,40,10,12]]){
  g.strokeStyle='#485eff';g.lineWidth=1.7;g.strokeRect(x,y,w,h);
 }
 for(let x=6;x<92;x+=5)rect(g,'#ffdfad',x,34,1.5,1.5);
 const x=22+f*5;g.fillStyle='#ffdb21';g.beginPath();g.moveTo(x,34);g.arc(x,34,4,.12+f%2*.3,Math.PI*2-.12-f%2*.3);g.fill();
 for(let i=0;i<2;i++){const xx=60+i*10+f;disk(g,i?'#fa93b0':'#f55040',xx,34,3.5);rect(g,i?'#fa93b0':'#f55040',xx-3,34,7,3);rect(g,'#fff',xx,33,1,1)}
}
function girders(g,f){
 for(let i=0;i<4;i++){
  const y=20+i*12,dy=i%2?4:-4;
  path(g,'#e34352',[[6,y],[89,y+dy]],2);path(g,'#fe8f84',[[6,y+3],[89,y+dy+3]]);
  const x=i%2?17:72;for(const dx of [0,4])rect(g,'#51cadf',x+dx,y,1,12);
  for(let j=0;j<3;j++)rect(g,'#51cadf',x,y+j*4,4,1);
 }
 disk(g,'#ef8c35',40+5*f,39,3);rect(g,'#9c5031',8,10,10,7);rect(g,'#ea5648',45+f,52,4,5);rect(g,'#58a2eb',45+f,56,4,2);
}
function starDots(g,f){
 for(let i=0;i<35;i++)rect(g,i%4?'#7e90bd':'#f98b91',(i*31)%94,12+(17*i+f*2)%49,1,1);
}
function formation(g,f){
 starDots(g,f);for(let j=0;j<4;j++)for(let i=0;i<8;i++){
  const x=10+i*10+f,y=17+j*6,c=['#f7a83d','#e7586f','#7c9bfa','#57cbea'][j];
  rect(g,c,x,y,3,3);rect(g,c,x-2,y+(f%2),2,1);rect(g,c,x+3,y+(f%2),2,1);
 }
 path(g,'#e8effb',[[45+f,60],[49+f,54],[53+f,60]],2);rect(g,'#f66c58',48+f,57,2,4);rect(g,'#9feafb',49+f,48-f*2,1,3);
}
function horizon(g,f){
 starDots(g,f);const ridge=[];for(let x=0;x<98;x+=3)ridge.push([x,53+6*Math.sin((x+f*3)*.13)+3*Math.sin(x*.41)]);path(g,'#8bce52',ridge);
 path(g,'#f6d390',[[18+f,34],[27+f,34],[22+f,30],[22+f,33],[14+f,35],[27+f,35]]);rect(g,'#ff7255',32+f*4,34,12,1);
 for(let i=0;i<4;i++){const x=55+i*10-f;rect(g,'#f483c1',x,22+i%2*6,5,2);rect(g,'#66edc3',x+2,20+i%2*6,1,2)}
}
function invaders(g,f){
 for(let j=0;j<4;j++)for(let i=0;i<8;i++){
  const x=8+i*10+f,y=16+j*7,c=['#fa9584','#f4c476','#c7efa5','#75eb91'][j];
  rect(g,c,x+1,y,4,2);rect(g,c,x,y+2,6,2);rect(g,c,x+(f%2),y+4,1,1);rect(g,c,x+5-(f%2),y+4,1,1);
 }
 for(let i=0;i<4;i++){const x=11+i*22;rect(g,'#63c577',x,50,10,5);rect(g,'#071019',x+4,53,3,2)}
 rect(g,'#a6f181',32+f*3,60,9,2);rect(g,'#a6f181',36+f*3,58,1,3);rect(g,'#e5efec',36+f*3,48-f*2,1,3);
}
function crossing(g,f){
 rect(g,'#133769',0,15,96,20);for(let row=0;row<3;row++)for(let i=0;i<4;i++){const x=(i*28+row*11+f*(row%2?2:4))%110-12;rect(g,'#b87643',x,17+row*6,16,3)}
 rect(g,'#539d46',0,36,96,4);rect(g,'#539d46',0,59,96,4);
 for(let j=0;j<3;j++)for(let i=0;i<3;i++){const x=(i*31+j*12+f*(j%2?2:-3)+96)%96;rect(g,['#ecca55','#e98593','#89cdef'][j],x,41+j*6,9,3)}
 rect(g,'#8df254',43,57-f*4,5,4);rect(g,'#c8f7a3',42,56-f*4,2,2);rect(g,'#c8f7a3',47,56-f*4,2,2);
}
function garden(g,f){
 for(let i=0;i<38;i++){const x=4+(i*19)%88,y=13+(i*11)%42;rect(g,'#e65796',x,y,4,2);rect(g,'#f8b4cf',x+1,y+2,2,2)}
 for(let i=0;i<11;i++)disk(g,i===10?'#ffd14f':'#94d857',14+i*5+f*2,25+Math.sin(i*.5+f*.5)*4,2.4);
 rect(g,'#82dce5',50+f,58,5,3);rect(g,'#c2ffff',52+f,46-f*2,1,5);
}
function tunnel(g,f){
 const ring=k=>Array.from({length:13},(_,i)=>{const a=i*Math.PI/6;return [48+Math.cos(a)*40*k,36+Math.sin(a)*25*k]});
 const outer=ring(1),inner=ring(.28);path(g,'#5089fd',outer);path(g,'#5974df',inner);
 for(let i=0;i<12;i++)path(g,'#586be8',[outer[i],inner[i]]);
 const lane=outer[(f+8)%12];disk(g,'#ffdd56',...lane,2.7);path(g,'#fc695c',[[51,45],[54,44-f],[58,48],[61,46-f]]);
}
function missiles(g,f){
 for(let i=0;i<6;i++){const x=6+i*15;rect(g,'#58a6dd',x,54,8,5);rect(g,'#9fcddd',x+3,52,3,3)}
 rect(g,'#8a7740',0,60,96,3);
 for(let i=0;i<4;i++){const x=8+i*25;path(g,'#ec6e59',[[x,10],[x+7+i,22+f*4+i*3]]);}
 for(const [x,y] of [[34,37],[66,33]]){disk(g,'#ef7f44',x,y,3+f*1.5);disk(g,'#ffc65a',x,y,2+f)}
 path(g,'#65b5fc',[[49,58],[65,35]]);
}
// Each figure is posed in monitor pixels. The asymmetric hands and feet make the
// four-frame motion legible even when the screen is small in the walkthrough.
function arcadeFighter(g,x,y,frame,body,trim,skin,side=1){
 const stride=[0,2,1,-1][frame],jab=[1,4,7,2][frame];
 g.save();g.translate(x,y);g.scale(side,1);
 rect(g,'#191923',-6,0,14,2);rect(g,trim,-6-stride,-5,4,5);rect(g,trim,3+stride,-6,4,6);
 rect(g,body,-4,-11,4,7);rect(g,body,1,-11,4,7);
 rect(g,body,-4,-20,9,11);rect(g,trim,-4,-11,9,2);rect(g,trim,-4,-19,2,8);
 rect(g,skin,-2,-26,5,6);rect(g,trim,-3,-27,6,3);
 rect(g,body,-7,-19,4,8);rect(g,skin,-6,-14,5,3);
 rect(g,body,3,-19,5,4);rect(g,skin,6,-18,jab,3);rect(g,trim,5+jab,-19,3,4);
 g.restore();
}
function arcadeLifeBars(g,frame){
 for(const x of [4,53]){
  rect(g,'#e4d2a8',x,10,39,4);rect(g,'#5d283b',x+1,11,37,2);
  rect(g,x===4?'#e7b33f':'#a4d34e',x+1,11,(x===4?32:26)-frame,2);
 }
}
function alienDock(g,f){
 rect(g,'#23383e',0,10,96,48);
 for(let i=0;i<6;i++){
  const x=i*17;rect(g,'#52656a',x,12,2,42);rect(g,'#1c272e',x+3,16,11,25);
  for(let j=0;j<4;j++)rect(g,'#42585c',x+4,19+j*4,9,2);
 }
 rect(g,'#4b4d44',0,48,96,15);
 for(let i=0;i<13;i++)path(g,'#d9aa49',[[i*8,49],[i*8+3,46]],2);
 const x=27+f;
 arcadeFighter(g,x,57,f,'#796859','#b7c7ac','#bbb083');
 rect(g,'#b2b5a6',x-4,30,8,6);rect(g,'#734b3e',x+1,32,3,1);
 for(let i=0;i<3;i++)rect(g,'#263434',x-5-i*2,34+i,2,7);
 path(g,'#c3d3bd',[[x+10,38],[x+20,31]],2);
 const xx=66-f*2;
 path(g,'#71a49f',[[xx,48],[xx+8,52],[xx+17,46],[xx+20,38],[xx+17,34]],2);
 rect(g,'#182b35',xx-4,38,10,12);rect(g,'#6d8f8c',xx-7,32,12,5);rect(g,'#89b3a4',xx-8,34,4,4);
 path(g,'#5f8b82',[[xx-1,47],[xx-5,53],[xx-2,56]]);path(g,'#82a69a',[[xx+4,48],[xx+8,55],[xx+4,56]]);
}
function templeDuel(g,f){
 rect(g,'#963e2f',0,10,96,43);disk(g,'#ffc265',48,29,11);
 for(const x of [12,48,84]){
  path(g,'#3d262e',[[x-16,30],[x-8,28],[x,20],[x+8,28],[x+16,30]],3);
  rect(g,'#3d262e',x-9,31,3,15);rect(g,'#3d262e',x+7,31,3,15);
 }
 rect(g,'#64504d',0,49,96,13);
 for(let x=0;x<96;x+=14)rect(g,'#968079',x,51,10,2);
 arcadeFighter(g,22+f,58,f,'#282632','#e7b538','#ca995d');
 arcadeFighter(g,73-f,58,(f+2)%4,'#163b63','#529de1','#c89e74',-1);
 arcadeLifeBars(g,f);
}
function punisherStreet(g,f){
 rect(g,'#263950',0,10,96,50);
 for(let i=0;i<6;i++){
  const x=i*17,top=16+(i%3)*3;rect(g,'#48505a',x,top,16,46-top);
  rect(g,'#e3b36e',x+2,top+5,3,5);rect(g,'#8ea5a4',x+9,top+5,3,5);
 }
 rect(g,'#81483d',0,37,96,10);rect(g,'#4b4c56',0,48,96,15);
 arcadeFighter(g,26+f,59,f,'#303746','#e4e1d1','#cba981');
 rect(g,'#ece2d3',24+f,40,5,4);rect(g,'#ebe4d4',25+f,43,3,2);rect(g,'#393945',25+f,41,1,1);
 arcadeFighter(g,70-f,58,(f+1)%4,'#865347','#556d9a','#bfa277',-1);
}
function alphaDuel(g,f){
 rect(g,'#c6b3d0',0,10,96,39);disk(g,'#efcf9d',72,22,7);
 for(const x of [4,23,44,75]){rect(g,'#85728a',x,27-x%7,13,20);rect(g,'#675d73',x+3,31,3,9)}
 rect(g,'#cc9080',0,44,96,18);path(g,'#f2ba9c',[[0,55],[96,55]],2);
 arcadeFighter(g,24,57,f,'#e7e0cf','#c44548','#d6a07b');
 path(g,'#d84747',[[21,33],[14,31-f%2],[11,34]]);
 arcadeFighter(g,74-f,57,(f+1)%4,'#bf3a39','#edb954','#db9d74',-1);
 const x=39+f*5;disk(g,'#6088fe',x,41,5);disk(g,'#beefff',x+1,41,3);arcadeLifeBars(g,f);
}
function challengersDuel(g,f){
 rect(g,'#7298b5',0,10,96,40);rect(g,'#9b7657',0,36,96,13);
 for(let i=0;i<5;i++){const x=i*21;path(g,'#704d4c',[[x-3,32],[x+10,20],[x+23,32]],4);rect(g,'#cc9766',x+1,33,18,10)}
 rect(g,'#ba895b',0,48,96,14);
 for(let i=0;i<8;i++)path(g,'#765446',[[i*15,48],[i*16-3,61]]);
 arcadeFighter(g,25+f,57,f,'#537b48','#ca4d48','#d9b07a');rect(g,'#f4d86d',22+f,32,2,10);
 arcadeFighter(g,71-f,57,(f+1)%4,'#3c7197','#f1ddc8','#d3aa8f',-1);
 disk(g,'#f1ece1',72-f,31,3);disk(g,'#f1ece1',67-f,31,2);arcadeLifeBars(g,f);
}
function turtleStreet(g,f){
 rect(g,'#784948',0,10,96,50);
 for(let y=13;y<43;y+=5)for(let x=-(y%2)*6;x<96;x+=13)rect(g,'#ae6c55',x,y,11,3);
 rect(g,'#414455',68,17,19,29);rect(g,'#9c8e87',69,17,2,30);rect(g,'#696277',0,47,96,15);
 for(const [i,x] of [14,31,51,70].entries()){
  const y=55+(i%2)*5,xx=x+(i%2?-f:f),mask=['#658df2','#df623d','#c58ed6','#f1ad39'][i];
  const step=(f+i)%3;
  rect(g,'#5a6235',xx-5,y-11,4,7);rect(g,'#72a043',xx-2,y-12,7,9);rect(g,'#d6b66b',xx,y-10,4,5);
  rect(g,'#92bb55',xx-1,y-17,7,6);rect(g,mask,xx-3,y-16,9,2);rect(g,'#f5e7c5',xx+4,y-16,1,1);
  rect(g,'#578944',xx-4-step,y-4,4,5);rect(g,'#6d9848',xx+2+step,y-3,4,4);rect(g,'#87a348',xx+4,y-11,5,3);
  if(i===0||i===2)path(g,i===2?'#bc8c61':'#d7dddd',[[xx+6,y-5],[xx+12,y-18]],2);
 }
}
function sentinelStreet(g,f){
 rect(g,'#536085',0,10,96,42);
 for(let i=0;i<8;i++){const x=i*13,top=15+(i*7)%18;rect(g,i%2?'#384565':'#35405b',x,top,12,48-top);rect(g,'#ddb787',x+3,top+4,4,2)}
 rect(g,'#736f86',0,46,96,16);
 arcadeFighter(g,24+f,57,f,'#3556a1','#ead446','#d6ac81');
 rect(g,'#e8473d',23+f,33,6,2);rect(g,'#f35d5d',28+f,33,22+f*7,1);
 const x=67-f%2;
 rect(g,'#555eaf',x-9,20,18,20);rect(g,'#c977af',x-6,16,12,10);rect(g,'#f4c762',x-2,18,6,2);
 rect(g,'#c377aa',x-12,30,5,13);rect(g,'#bd75a7',x+9,27,5,16);
 for(const leg of [-7,4]){rect(g,'#5e67a4',x+leg,40,5,11);rect(g,'#aa659a',x+leg-1,51,7,8)}
}
function atomDuel(g,f){
 rect(g,'#2b2551',0,9,96,44);starDots(g,f);disk(g,'#8178c5',69,24,12);
 path(g,'#a4a9e4',[[47,29],[74,20],[87,19],[77,23],[55,30],[47,29]],2);
 for(let i=0;i<7;i++)rect(g,'#4e5d8b',i*15,39+(i%3)*3,12,13);
 rect(g,'#516688',0,51,96,11);
 arcadeFighter(g,25+f,59,f,'#e1ad28','#345b9e','#dbaa76');
 for(let i=0;i<3;i++)path(g,'#e0f1e8',[[34+f,40+i*2],[42+f,35+i*2]]);
 g.fillStyle='#773f85';g.beginPath();g.moveTo(73,32);g.lineTo(85,53-f%2);g.lineTo(69,50);g.fill();
 arcadeFighter(g,70-f,55,(f+2)%4,'#ab445e','#704d94','#dbab96',-1);
 arcadeLifeBars(g,f);
}
export function attractStrip(game){
 const w=96,h=72,c=arcadeCanvas(w*4,h),g=c.getContext('2d');
 for(let frame=0;frame<4;frame++){
  g.save();g.translate(w*frame,0);g.beginPath();g.rect(0,0,w,h);g.clip();
  rect(g,'#080c19',0,0,w,h);game.scene(g,frame);
  g.font='bold 6px monospace';g.fillStyle=game.ink;g.fillText('1UP   002400',4,7);
  g.fillStyle='#ffe6a1';g.fillText('INSERT COIN',27,70);
  for(let y=11;y<64;y+=3)rect(g,'rgba(0,0,0,.13)',0,y,w,1);
  g.restore();
 }
 return c;
}
function marqueeBadge(g,game,mark){
 const ink=game.ink,accent=game.accent;
 g.save();g.translate(39,44);
 if(mark==='dragon'){
  disk(g,'#e8a14f',0,0,28);disk(g,'#612d26',0,0,25);
  g.fillStyle='#f2c16e';g.beginPath();g.moveTo(-12,19);g.bezierCurveTo(-28,-6,-10,-20,3,-18);
  g.lineTo(0,-24);g.lineTo(11,-17);g.lineTo(20,-16);g.lineTo(13,-11);g.lineTo(22,-7);g.lineTo(14,-4);
  g.bezierCurveTo(-3,-12,-11,-5,0,4);g.bezierCurveTo(13,14,-6,20,-12,19);g.fill();
 }else if(mark==='skull'){
  disk(g,'#e5e4de',0,-4,18);rect(g,'#e5e4de',-14,-4,28,14);
  for(let i=0;i<4;i++)rect(g,'#e5e4de',-11+i*6,7,4,12-Math.abs(1-i)*2);
  path(g,'#1e2936',[[-12,-5],[-4,-1],[-11,0]],3);path(g,'#1e2936',[[12,-5],[4,-1],[11,0]],3);
  path(g,'#1e2936',[[-2,6],[0,2],[2,6]],2);
 }else if(mark==='hunter'){
  for(const k of [-1,0,1])path(g,ink,[[-12+k*7,20],[8+k*7,-17],[13+k*7,-22]],3);
  path(g,accent,[[-24,-13],[-24,-24],[-13,-24]]);path(g,accent,[[24,13],[24,24],[13,24]]);
 }else if(mark==='mutant'||mark==='atom'){
  if(mark==='atom'){
   for(let i=0;i<3;i++){g.save();g.rotate(i*Math.PI/3);g.strokeStyle=accent;g.lineWidth=1.7;g.beginPath();g.ellipse(0,0,31,11,0,0,Math.PI*2);g.stroke();g.restore()}
  }
  disk(g,mark==='atom'?'#9ad8e0':'#ffe26c',0,0,mark==='atom'?17:24);
  disk(g,'#a73939',0,0,mark==='atom'?14:20);
  const r=mark==='atom'?10:14;path(g,ink,[[-r,-r],[r,r]],5);path(g,ink,[[r,-r],[-r,r]],5);
 }else if(mark==='shell'){
  for(let i=0;i<4;i++){
   const xx=i%2*22-13,yy=Math.floor(i/2)*21-11;
   disk(g,'#7eab44',xx,yy,11);rect(g,['#426db3','#dc4433','#9471b2','#f2943b'][i],xx-11,yy-2,22,4);
   rect(g,'#fff6c9',xx-5,yy-1,3,2);rect(g,'#fff6c9',xx+4,yy-1,3,2);
  }
 }else if(mark==='brush'){
  g.strokeStyle=accent;g.lineWidth=5;g.beginPath();g.arc(0,0,21,.7,5.7);g.stroke();
  path(g,ink,[[-22,16],[15,-15],[-1,12],[23,-5]],5);
 }else{
  for(let i=0;i<4;i++)path(g,i%2?ink:accent,[[-24,-17+i*7],[-4+i*3,-4+i*5],[20,-18+i*6]],3);
 }
 g.restore();
}
function laterMarquee(game){
 const c=arcadeCanvas(384,96),g=c.getContext('2d'),[main,sub,mark]=game.marquee;
 const band=g.createLinearGradient(0,0,384,72);
 band.addColorStop(0,game.body);band.addColorStop(.45,'#121421');band.addColorStop(1,game.body);
 g.fillStyle=band;g.fillRect(0,0,384,96);
 const brush=mark==='brush'||mark==='wing',comic=['atom','mutant','shell','skull'].includes(mark);
 g.save();g.globalAlpha=.32;
 if(brush){
  for(let i=0;i<6;i++)path(g,game.accent,[[55+i*50,80],[105+i*50,57],[108+i*50,63],[127+i*50,50]],2+i%2);
 }else if(comic){
  for(let y=9;y<89;y+=8)for(let x=6+(y%3);x<382;x+=9)disk(g,game.accent,x,y,x<65?1.6:.9);
 }else{
  for(let i=-1;i<9;i++){const x=i*53;path(g,game.accent,[[x,74],[x+13,61],[x+37,61],[x+43,54]],1.7)}
 }
 g.restore();rect(g,game.accent,4,4,376,2);rect(g,game.ink,6,90,372,1);
 marqueeBadge(g,game,mark);
 const font=mark==='dragon'?'Georgia,serif':brush||comic?'Impact,Arial Black,sans-serif':'Arial,sans-serif';
 const turtle=mark==='shell';
 g.save();g.translate(224,turtle?58:sub?35:48);
 if(brush||mark==='mutant'||mark==='atom')g.transform(1,0,-.12,1,0,0);
 g.font='900 '+(main.length>17?36:main.length<9?57:43)+'px '+font;
 g.textAlign='center';g.textBaseline='middle';g.lineJoin='round';
 g.lineWidth=6;g.strokeStyle='#0b101b';g.strokeText(main,1,3,295);
 g.lineWidth=2;g.strokeStyle=mark==='dragon'?'#fff0c8':game.accent;g.strokeText(main,0,0,295);
 const light=g.createLinearGradient(0,-19,0,22);light.addColorStop(0,'#fff3bf');light.addColorStop(.44,game.ink);light.addColorStop(1,brush?'#f48539':game.ink);
 g.fillStyle=light;g.fillText(main,0,0,295);g.restore();
 if(sub){
  g.font='bold '+(turtle?16:18)+'px Arial,sans-serif';g.textAlign='center';g.textBaseline='middle';
  const y=turtle?19:71;g.fillStyle='#121623';g.fillRect(82,y-10,284,21);
  g.fillStyle=turtle?'#ef5a41':game.ink;g.fillText(sub,224,y+1,278);
 }
 return c;
}
export function cabinetMarquee(game){
 if(game.marquee)return laterMarquee(game);
 const c=arcadeCanvas(320,88),g=c.getContext('2d');
 const bg=g.createLinearGradient(0,0,0,88);bg.addColorStop(0,'#131426');bg.addColorStop(.55,'#31293b');bg.addColorStop(1,'#11131b');
 g.fillStyle=bg;g.fillRect(0,0,320,88);
 for(let i=0;i<3;i++){path(g,game.accent,[[0,60+i*6],[35,38+i*6],[65,38+i*6]],2.5);path(g,game.accent,[[255,42+i*6],[283,42+i*6],[320,20+i*6]],2.5)}
 const lines=game.title==='Space Invaders Deluxe'?['SPACE INVADERS','DELUXE']:[game.title.toUpperCase()];
 g.textAlign='center';g.textBaseline='middle';g.font='900 '+(lines.length===2?30:42)+'px Arial, sans-serif';
 lines.forEach((s,i)=>{const y=lines.length===2?29+32*i:45;g.lineWidth=5;g.strokeStyle='#171527';g.strokeText(s,160,y,276);g.fillStyle=game.ink;g.fillText(s,160,y,276)});
 rect(g,game.accent,8,4,304,2);rect(g,game.ink,8,82,304,1);
 return c;
}
