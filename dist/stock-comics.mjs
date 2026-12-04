// Original shelf-size illustrations for real back issues. Dates follow the cover year.
export const comicStock=(()=>{
 const ink='#151827',paper='#fff2cf';
 function shape(g,c,pts,outline=''){
  g.beginPath();pts.forEach(([x,y],i)=>i?g.lineTo(x,y):g.moveTo(x,y));g.closePath();
  g.fillStyle=c;g.fill();if(outline){g.strokeStyle=outline;g.lineWidth=2;g.stroke()}
 }
 function oval(g,x,y,rx,ry,c,angle=0){
  g.beginPath();g.ellipse(x,y,rx,ry,angle,0,Math.PI*2);g.fillStyle=c;g.fill();
 }
 function stripe(g,pts,c,w){
  g.beginPath();pts.forEach(([x,y],i)=>i?g.lineTo(x,y):g.moveTo(x,y));
  g.strokeStyle=c;g.lineWidth=w;g.stroke();
 }
 function words(g,s,x,y,size,color,max,edge='',face='sans-serif'){
  g.textAlign='center';g.textBaseline='middle';g.font='900 '+size+'px '+face;g.lineJoin='round';
  if(edge){g.strokeStyle=edge;g.lineWidth=3.5;g.strokeText(s,x,y+1,max)}
  g.fillStyle=color;g.fillText(s,x,y,max);
 }
 function skyline(g,y,c){
  g.fillStyle=c;
  for(let i=0;i<13;i++){const h=18+(i*41)%52,x=i*17-8;
   g.fillRect(x,y-h,14,h+90);if(i%3===0)g.fillRect(x+6,y-h-12,2,12);
   g.fillStyle='#e9b564';for(let k=0;k<h/10;k++)g.fillRect(x+3+(k%2)*5,y-h+5+k*8,2,3);g.fillStyle=c;
  }
 }
 function bat(g){
  oval(g,151,104,38,38,'#e1d0a4');skyline(g,229,'#4a4e5d');
  shape(g,ink,[[0,252],[19,205],[57,178],[69,146],[65,106],[78,127],[96,124],[110,99],[114,142],[109,164],[128,180],[148,183],[198,210],[171,204],[156,207],[135,200],[110,205],[89,196],[65,218],[40,212],[24,233]]);
  shape(g,'#35455b',[[77,143],[96,147],[111,137],[105,166],[91,176],[80,165]]);
  shape(g,paper,[[78,142],[90,146],[83,148]]);shape(g,paper,[[94,146],[106,139],[102,147]]);
  for(let i=0;i<12;i++)stripe(g,[[9+i*23,68],[i*23-23,120]],'#87929b',1);
 }
 function superman(g){
  skyline(g,236,'#453d52');stripe(g,[[61,245],[93,83]],'#d0c9ac',4);
  shape(g,'#bf2934',[[93,89],[111,94],[121,90],[139,100],[167,88],[188,91],[176,110],[194,105],[169,129],[177,129],[157,144],[169,148],[145,156],[150,181],[142,173],[140,206],[128,189],[125,212],[107,182],[96,168],[76,160]],ink);
  shape(g,'#821c35',[[91,99],[99,105],[87,153],[116,171],[126,201],[107,181],[78,159]]);
  shape(g,'#f5bd45',[[108,111],[138,113],[150,121],[123,146],[102,120]],'#8f2535');
  words(g,'S',125,124,27,'#bc2737',31);
 }
 function league(g){
  const heads=[[49,169,'#315aab'],[143,153,'#d1a379'],[96,197,'#658f59']];
  for(const [i,[x,y,skin]] of heads.entries()){
   shape(g,['#224a84','#30714d','#21364d'][i],[[x-48,y+78],[x-35,y+37],[x-10,y+27],[x+15,y+27],[x+39,y+41],[x+53,y+80]],ink);
   shape(g,skin,[[x-24,y-29],[x-9,y-38],[x+16,y-35],[x+24,y-20],[x+20,y+16],[x+5,y+32],[x-9,y+28],[x-23,y+8]],ink);
   if(i===0){oval(g,x-10,y-7,11,9,'#f4bf46');oval(g,x+11,y-9,10,8,'#f4bf46');stripe(g,[[x-18,y-14],[x+2,y-8],[x+20,y-17]],ink,2)}
   if(i===1){shape(g,'#a34428',[[x-23,y-15],[x-27,y-32],[x-12,y-40],[x+23,y-36],[x+23,y-20],[x+10,y-24],[x-9,y-21]]);stripe(g,[[x-14,y-6],[x-4,y-4]],ink,2);stripe(g,[[x+5,y-5],[x+15,y-7]],ink,2)}
   if(i===2){stripe(g,[[x-16,y-12],[x-5,y-7]],'#ee6849',4);stripe(g,[[x+4,y-7],[x+15,y-13]],'#ee6849',4);stripe(g,[[x-25,y+43],[x+15,y+70]],'#cf3e3a',8);stripe(g,[[x+32,y+41],[x-5,y+70]],'#cf3e3a',8)}
  }
 }
 function wolverine(g){
  oval(g,142,143,49,49,'#f9b957');
  shape(g,'#805537',[[16,256],[22,210],[65,174],[119,170],[156,198],[183,260]],ink);
  shape(g,'#cf982f',[[33,212],[68,181],[92,200],[118,181],[149,211],[123,249],[57,251]],ink);
  shape(g,'#e6ae49',[[60,142],[71,109],[98,101],[125,114],[131,149],[113,176],[88,185],[65,166]],ink);
  shape(g,'#3f3032',[[38,82],[78,112],[92,137],[102,132],[138,81],[130,137],[119,156],[105,151],[95,165],[83,146],[67,151],[52,135]]);
  shape(g,'#d79568',[[78,154],[88,158],[95,169],[105,156],[117,158],[108,174],[92,181],[84,174]]);
  for(const x of [100,116,132])shape(g,'#efede2',[[x-40,244],[x+37,152],[x+43,138],[x+39,157],[x-32,245]],ink);
 }
 function spawn(g){
  shape(g,'#a3263c',[[0,78],[38,89],[65,116],[90,131],[112,124],[155,92],[199,73],[175,119],[192,127],[161,143],[199,183],[146,172],[192,244],[128,225],[90,254],[64,218],[8,240],[31,194],[0,209],[35,155],[6,148],[32,132]],ink);
  shape(g,'#192a2d',[[26,254],[42,196],[70,170],[63,126],[76,108],[100,103],[120,119],[129,144],[115,170],[143,192],[163,249]]);
  shape(g,'#dddccd',[[72,116],[91,131],[96,146],[105,131],[119,118],[115,144],[105,155],[97,173],[85,149],[73,140]]);
  for(const [x,dir] of [[82,1],[111,-1]])shape(g,'#75f58e',[[x-5*dir,133],[x+10*dir,140],[x+5*dir,144]]);
  for(let i=0;i<10;i++){const x=43+i*10,y=180+Math.sin(i*.39)*15;oval(g,x,y,7,3.5,'#c5c5b1',i%2?.5:-.4);oval(g,x,y,4,1.4,ink)}
 }
 function spider(g){
  for(let i=0;i<9;i++){const a=i*Math.PI/4;stripe(g,[[45,165],[45+235*Math.cos(a),165+235*Math.sin(a)]],'#c0c7be',1.3)}
  for(const r of [26,48,75,108,143]){g.strokeStyle='#a8bbb7';g.lineWidth=1;g.beginPath();g.arc(45,165,r,0,7);g.stroke()}
  shape(g,'#263d66',[[30,262],[47,216],[88,193],[126,178],[172,212],[191,267]],ink);
  g.save();g.translate(107,158);g.rotate(.18);oval(g,0,0,40,55,'#d4493d');
  g.save();g.beginPath();g.ellipse(0,0,40,55,0,0,Math.PI*2);g.clip();
  for(let i=-2;i<=2;i++)stripe(g,[[0,10],[i*29,-62]],ink,1.7);
  for(const y of [-26,-9,12,31])stripe(g,[[-41,y-8],[-23,y],[-4,y-5],[17,y+1],[42,y-7]],ink,1.6);
  g.restore();
  shape(g,paper,[[-36,-20],[-22,-13],[-6,1],[-13,13],[-26,10],[-33,-1]],ink);
  shape(g,paper,[[33,-22],[31,-2],[24,10],[11,10],[5,1],[19,-12]],ink);g.restore();
 }
 function xmen(g){
  shape(g,'#273d78',[[23,261],[34,210],[78,179],[119,172],[163,205],[185,262]],ink);
  shape(g,'#e7b734',[[48,209],[60,192],[130,242],[115,256]]);
  shape(g,'#c48664',[[75,122],[86,106],[112,105],[126,122],[130,148],[119,175],[100,187],[83,175]],ink);
  shape(g,'#4b382e',[[73,132],[66,108],[76,113],[75,99],[92,103],[98,89],[111,101],[127,102],[132,114],[124,127],[117,114],[90,115]],ink);
  shape(g,'#f6c744',[[74,133],[128,126],[130,141],[77,149]],ink);
  shape(g,'#dd3142',[[80,136],[126,131],[200,92],[200,130],[125,139],[81,143]]);
  stripe(g,[[83,139],[125,135],[200,110]],'#fff5b2',3);
 }
 function avengers(g){
  skyline(g,226,'#394550');oval(g,119,146,34,44,'#67375d');
  for(let j=0;j<5;j++)stripe(g,[[94+j*11,114],[101+j*9,173]],'#422a45',2);
  shape(g,'#ebbb5e',[[83,132],[113,137],[149,130],[151,140],[113,149],[87,142]],ink);
  for(const [r,c] of [[61,'#ba3341'],[52,'#eee1bc'],[44,'#bb3343'],[32,'#234968']])oval(g,57,222,r,r,c);
  const star=Array.from({length:10},(_,i)=>[57+Math.cos(i*Math.PI/5-Math.PI/2)*(i%2?11:24),222+Math.sin(i*Math.PI/5-Math.PI/2)*(i%2?11:24)]);shape(g,paper,star);
 }
 function issue(title,no,year,pub,story,colors,paint){
  return {name:title+' #'+no,detail:pub+' · '+year+' cover',size:[.22,.32,.012],art(g,w,h){
   g.save();g.scale(w/200,h/280);g.beginPath();g.rect(0,0,200,280);g.clip();g.fillStyle=colors[0];g.fillRect(0,0,200,280);paint(g);
   g.fillStyle=ink;g.fillRect(0,0,200,19);words(g,pub.toUpperCase(),58,10,10,paper,106);words(g,'#'+no,167,10,13,'#ffe79c',57);
   words(g,title.replace(/^The /,'').toUpperCase(),100,44,40,colors[1],192,ink);
   g.fillStyle=ink;g.fillRect(0,253,200,27);words(g,story.toUpperCase(),100,267,14,paper,187);g.restore();
  }};
 }
 return [
  issue('Batman',404,1987,'DC Comics','Year One',['#67707a','#f8cb55'],bat),
  issue('Superman',75,1993,'DC Comics','Doomsday!',['#b29192','#ee554a'],superman),
  issue('Justice League',1,1987,'DC Comics','Born Again!',['#d4c7a4','#e5f4ef'],league),
  issue('Wolverine',1,1982,'Marvel','Limited series',['#a34236','#ffdf79'],wolverine),
  issue('Spawn',1,1992,'Image Comics','Todd McFarlane',['#3c625c','#eb716a'],spawn),
  issue('Spider-Man',1,1990,'Marvel','Torment • Part One',['#355251','#ffde62'],spider),
  issue('X-Men',1,1991,'Marvel','Mutant Genesis',['#6789a2','#ffce38'],xmen),
  issue('The Avengers',273,1986,'Marvel','Rites of Conquest!',['#9e7e57','#e75344'],avengers),
  {...issue('Uncanny X-Men',241,1989,'Marvel','Inferno',['#a44236','#ffd154'],g=>{
   skyline(g,172,'#403345');
   for(let i=0;i<12;i++){const x=i*18-8,y=150+i*39%77;shape(g,'#ef8c37',[[x-14,257],[x+3,y+34],[x+1,y],[x+16,y+26],[x+11,y+13],[x+32,256]])}
   g.save();g.translate(19,43);g.scale(.83,.82);xmen(g);g.restore();
  }),name:'Uncanny X-Men #241 · Inferno',detail:'Marvel · February 1989 cover date. An issue from the crossover Jared remembers finding in the back-issue bins years later.'}
 ];
})();
