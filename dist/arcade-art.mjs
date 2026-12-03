// Original miniature attract scenes and typographic marquees, drawn at runtime.
export const cabinetGames=[
 {title:'Pac-Man',body:'#f2be16',ink:'#fdde32',accent:'#ff5048',control:'stick',buttons:0,scene:maze},
 {title:'Donkey Kong',body:'#39a6d2',ink:'#ff6753',accent:'#ffeac4',control:'stick',buttons:1,scene:girders},
 {title:'Galaga',body:'#181e2b',ink:'#9ddd57',accent:'#ed4448',control:'stick',buttons:1,scene:formation},
 {title:'Defender',body:'#1f2229',ink:'#ffc453',accent:'#ea5439',control:'stick',buttons:4,scene:horizon},
 {title:'Space Invaders Deluxe',body:'#973834',ink:'#fff2ca',accent:'#f16c44',control:'buttons',buttons:3,scene:invaders},
 {title:'Frogger',body:'#805638',ink:'#91e95f',accent:'#f7d738',control:'stick',buttons:0,scene:crossing},
 {title:'Centipede',body:'#f0e4ca',ink:'#a3ea61',accent:'#e4568c',control:'ball',buttons:1,scene:garden},
 {title:'Tempest',body:'#171b24',ink:'#42e9ff',accent:'#ffda39',control:'dial',buttons:2,scene:tunnel},
 {title:'Missile Command',body:'#242734',ink:'#ffe27d',accent:'#ee504b',control:'ball',buttons:3,scene:missiles}
];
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
export function cabinetMarquee(game){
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
