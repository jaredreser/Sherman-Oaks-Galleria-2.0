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
 function ironMan(g){
  const scarlet='#b72d30',gold='#f2b843',shadow='#914d2f';
  // Repulsor flares radiate out of the foreshortened palm.
  for(let i=0;i<12;i++){
   const a=i*Math.PI/6;
   stripe(g,[[143+34*Math.cos(a),183+34*Math.sin(a)],[143+170*Math.cos(a),183+170*Math.sin(a)]],'#87b4ad',2);
  }
  shape(g,scarlet,[[1,255],[13,212],[48,188],[75,179],[100,187],[120,206],[141,193],[172,211],[154,259]],ink);
  shape(g,'#71283b',[[0,253],[20,222],[38,211],[36,230],[21,254]]);
  oval(g,65,147,40,52,scarlet);oval(g,31,148,7,16,shadow);
  shape(g,gold,[[36,127],[46,119],[52,128],[66,130],[76,120],[91,120],[99,132],[98,151],[90,160],[85,176],[65,185],[48,175],[40,157]],ink);
  stripe(g,[[43,142],[57,147],[63,146]],ink,4);stripe(g,[[71,145],[89,137]],ink,4);
  stripe(g,[[54,168],[61,165],[75,165],[81,163]],ink,3);
  for(const [x,y,r] of [[117,169,-.45],[127,153,-.15],[141,150,.02],[155,153,.20],[167,164,.35]])oval(g,x,y,6,18,scarlet,r);
  oval(g,143,182,28,29,'#d14637');oval(g,143,182,18,18,shadow);oval(g,143,182,13,13,'#ffe9a1');oval(g,141,179,5,5,paper);
  oval(g,63,215,18,16,shadow);oval(g,63,214,13,12,'#ffd77a');
 }
 function supergirl(g){
  skyline(g,254,'#65778a');
  // A silver rocket leads the eye along Kara's flight path.
  g.save();g.translate(140,139);g.rotate(.58);
  shape(g,'#ffb848',[[-8,28],[0,80],[8,26]]);
  shape(g,'#cc443b',[[-9,21],[-20,37],[-16,12],[-8,1],[8,1],[16,12],[20,37],[8,21]],ink);
  shape(g,'#d6e3d9',[[0,-62],[9,-43],[12,-15],[8,25],[-8,25],[-12,-15],[-9,-43]],ink);
  oval(g,0,-20,7,10,'#3c788e');g.restore();
  shape(g,'#b92f39',[[75,129],[94,132],[100,154],[74,174],[44,219],[15,216],[36,184],[12,190],[42,160]],ink);
  shape(g,'#e9bd52',[[54,134],[51,117],[60,99],[75,92],[87,98],[91,109],[100,123],[87,128],[72,118],[64,136]],ink);
  oval(g,76,113,11,15,'#eeb984',.14);
  shape(g,'#f6d773',[[59,111],[65,97],[77,94],[89,103],[77,101],[72,108],[65,110],[62,121]]);
  stripe(g,[[79,109],[84,109]],ink,1.8);stripe(g,[[84,111],[86,116],[82,117]],'#985d4b',1.4);
  stripe(g,[[77,121],[82,122],[85,120]],'#9a4146',1.6);
  shape(g,'#397d9c',[[68,127],[81,126],[94,135],[113,118],[137,89],[144,94],[128,127],[98,154],[87,152],[85,174],[56,171]],ink);
  shape(g,'#255f86',[[57,168],[86,169],[95,192],[48,193]],ink);
  shape(g,'#f5b849',[[63,137],[79,137],[83,142],[72,155],[60,142]],ink);words(g,'S',72,143,13,'#9e293b',13);
  stripe(g,[[59,194],[54,217],[43,235]],'#e5b77f',7);stripe(g,[[79,194],[75,218],[64,238]],'#e5b77f',7);
  stripe(g,[[52,218],[45,234],[37,240]],'#b53339',9);stripe(g,[[74,218],[66,236],[59,242]],'#b53339',9);
 }
 function batgirl(g){
  oval(g,55,118,39,39,'#f2d485');skyline(g,248,'#453b56');
  shape(g,'#7d594b',[[61,128],[70,112],[98,107],[114,115],[119,137],[131,161],[151,170],[126,178],[94,159],[67,150]],ink);
  shape(g,'#71578f',[[2,240],[20,193],[53,170],[74,145],[79,124],[103,129],[109,148],[98,167],[134,173],[169,184],[199,215],[169,205],[153,209],[137,198],[120,205],[100,194],[82,200],[65,221],[50,218],[30,241]],ink);
  stripe(g,[[27,215],[63,180],[76,159]],'#aa83ac',3);stripe(g,[[167,196],[125,178],[104,170]],'#aa83ac',3);
  shape(g,'#4b3c69',[[64,146],[67,108],[74,84],[84,102],[96,102],[108,81],[111,123],[105,141],[87,154]],ink);
  shape(g,'#daa77e',[[75,133],[86,136],[96,132],[103,126],[101,141],[89,149],[80,144]]);
  stripe(g,[[71,120],[82,123]],paper,3);stripe(g,[[92,122],[104,116]],paper,3);
  shape(g,'#e1b94a',[[53,184],[67,181],[70,175],[74,182],[90,181],[96,173],[100,179],[118,174],[108,184],[98,185],[91,192],[82,189],[73,192],[67,186]],ink);
 }
 function surfer(g){
  oval(g,151,112,38,38,'#e7ab62');oval(g,164,106,30,28,'#d58a65');
  for(let i=0;i<19;i++){const x=7+i*67%185,y=78+i*43%150,r=i%4===0?2:1;oval(g,x,y,r,r,'#f7e9be')}
  stripe(g,[[-10,237],[26,225],[65,219],[130,199],[180,175]],'#f0a391',3);
  shape(g,'#e1f0e9',[[14,233],[46,216],[108,198],[159,178],[181,162],[174,178],[148,193],[88,216],[45,227]],ink);
  shape(g,'#b8d2d6',[[59,214],[76,205],[91,181],[104,169],[108,158],[94,149],[88,152],[82,173],[69,183],[53,186],[47,181],[64,177],[73,164],[79,144],[90,132],[106,128],[115,136],[128,140],[144,136],[162,119],[169,120],[155,143],[136,151],[119,154],[128,167],[124,180],[109,194],[105,202],[99,204],[99,197],[113,177],[103,184],[87,205],[75,214]],ink);
  oval(g,103,118,10,15,'#c9e1dd',.27);stripe(g,[[98,116],[101,112],[105,111]],paper,2);
  stripe(g,[[103,116],[110,115]],'#496578',1.5);stripe(g,[[106,119],[108,122],[104,123]],'#70929a',1);
  stripe(g,[[84,149],[91,138],[100,135]],paper,3);stripe(g,[[101,163],[111,161],[117,168]],'#6a8998',3);
 }
 function juggernaut(g){
  // The masonry frame breaks around the silhouette of Cain Marko's helmet.
  const brick=['#a35b4c','#be7760','#92504b'];
  for(let y=0;y<8;y++)for(let x=-1;x<7;x++){
   const left=x*36+(y%2)*18,top=78+y*22;
   if((left<33||left>153||y===0)&&!(x===0&&y===3)){g.fillStyle=brick[(x+y+4)%3];g.fillRect(left+2,top,33,19)}
  }
  shape(g,'#7c423a',[[10,257],[20,207],[43,182],[72,168],[121,168],[151,179],[182,205],[193,258]],ink);
  oval(g,98,156,49,54,'#9b513b');oval(g,99,149,41,44,'#b66d46');
  shape(g,'#784035',[[51,160],[60,143],[77,138],[96,146],[113,136],[130,138],[144,153],[145,170],[131,188],[114,200],[79,199],[61,185]],ink);
  shape(g,'#d49668',[[64,153],[77,148],[90,153],[84,161],[66,163]],ink);shape(g,'#d49668',[[105,153],[122,147],[133,151],[131,161],[110,162]],ink);
  stripe(g,[[70,156],[77,154],[83,157]],ink,2.5);stripe(g,[[112,155],[120,151],[126,152]],ink,2.5);
  oval(g,77,156,2,2,ink);oval(g,120,153,2,2,ink);
  shape(g,'#bb805b',[[79,176],[111,169],[127,173],[121,188],[101,193],[89,187]],ink);
  stripe(g,[[83,186],[97,181],[119,179]],ink,3);stripe(g,[[54,185],[69,201],[95,206],[127,199],[144,183]],'#c17b52',4);
  for(const [x,y,a] of [[25,158,-.5],[165,125,.5],[30,210,.45],[164,216,-.25]]){g.save();g.translate(x,y);g.rotate(a);g.fillStyle='#df9970';g.fillRect(-8,-4,16,8);g.restore()}
 }
 function sentinel(g){
  skyline(g,225,'#372f52');
  shape(g,'#64527b',[[13,250],[29,212],[68,189],[120,183],[164,192],[191,220],[202,255]],ink);
  shape(g,'#92566c',[[51,183],[50,116],[64,96],[76,94],[88,77],[118,76],[130,91],[141,96],[152,116],[148,175],[120,199],[80,202]],ink);
  shape(g,'#74779a',[[61,124],[74,114],[126,109],[140,118],[133,156],[119,178],[102,185],[78,174],[68,153]],ink);
  stripe(g,[[65,135],[84,140],[96,135]],'#ffbf85',6);stripe(g,[[103,135],[124,125],[136,125]],'#ffbf85',6);
  stripe(g,[[83,165],[97,169],[123,158]],ink,3);stripe(g,[[52,122],[75,112],[87,102],[118,98],[141,108]],'#c07c92',4);
  shape(g,'#d5b47b',[[0,252],[24,228],[39,221],[30,218],[54,199],[66,201],[57,208],[92,215],[132,228],[150,233],[179,251]],ink);
  stripe(g,[[9,241],[48,216],[74,220]],'#fae1a0',4);
 }
 function highwayBatman(g){
  // A divided coin and a two-lane road frame the Two-Face story.
  oval(g,148,122,38,38,'#ddae51');g.save();
  g.beginPath();g.rect(148,82,41,80);g.clip();oval(g,148,122,38,38,'#826658');
  for(let i=0;i<5;i++)stripe(g,[[147+i*10,99],[138+i*10,141]],ink,1.6);g.restore();
  shape(g,'#555a66',[[0,252],[72,186],[111,159],[127,158],[105,181],[174,252]]);
  stripe(g,[[91,210],[91,222]],'#e5b248',3);stripe(g,[[91,229],[90,247]],'#e5b248',5);stripe(g,[[102,178],[99,184]],'#e5b248',2);
  shape(g,'#212835',[[0,238],[18,212],[40,191],[54,158],[58,113],[64,83],[76,107],[91,105],[108,76],[110,125],[105,148],[95,157],[98,174],[123,177],[150,194],[161,202],[137,199],[125,202],[109,195],[90,204],[73,200],[38,239]],ink);
  shape(g,'#858f9b',[[77,142],[89,145],[102,136],[99,149],[89,155],[80,151]]);stripe(g,[[65,130],[76,132]],paper,2.5);stripe(g,[[89,131],[101,124]],paper,2.5);
  g.fillStyle='#ebcb79';g.fillRect(16,225,168,20);words(g,'2016  /  COLLECTOR’S PICK',100,235,12,ink,158);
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
  }),name:'Uncanny X-Men #241 · Inferno',detail:'Marvel · February 1989 cover date. An issue from the crossover Jared remembers finding in the back-issue bins years later.'},
  {...issue('Iron Man',1,1968,'Marvel','The Golden Avenger',['#53888c','#ffcf4f'],ironMan),
   detail:'Marvel · 1968 · Silver Age. The first issue of Iron Man’s solo ongoing series.'},
  {...issue('Action Comics',252,1959,'DC Comics','Supergirl arrives',['#a2cbd1','#f2594e'],supergirl),
   detail:'DC Comics · May 1959 · Silver Age. Supergirl arrives on Earth in her first appearance.'},
  {...issue('Detective Comics',359,1967,'DC Comics','Batgirl’s debut',['#a589a5','#ffe166'],batgirl),
   detail:'DC Comics · 1967 · Silver Age. Barbara Gordon makes her debut as Batgirl.'},
  {...issue('Fantastic Four',48,1966,'Marvel','The coming of Galactus!',['#544667','#ffdb72'],surfer),
   detail:'Marvel · 1966 · Silver Age. The Silver Surfer makes his first appearance as the Galactus trilogy begins.'},
  {...issue('The X-Men',12,1965,'Marvel','The Juggernaut!',['#d6b683','#e7e896'],juggernaut),
   detail:'Marvel · July 1965 · Silver Age. Cain Marko makes his first appearance as the Juggernaut.'},
  {...issue('Uncanny X-Men',142,1981,'Marvel','Days of Future Past',['#865b67','#f9d382'],sentinel),
   detail:'Marvel · February 1981 · The second chapter of Days of Future Past.'},
  {...issue('All-Star Batman',1,2016,'DC Comics','My Own Worst Enemy',['#a1a6a2','#f2e9bb'],highwayBatman),
   detail:'Later collector’s pick · DC Comics, 2016. Scott Snyder and John Romita Jr. take Batman and Two-Face on the road.'}
 ];
})();
