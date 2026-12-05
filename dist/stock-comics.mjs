// Original shelf-size illustrations for real period issues, not scans of covers.
// `year` is the original on-sale year; cover dates are named separately where different.
const comicEras=(()=>{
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
 function spider(g,blackSuit=false){
  for(let i=0;i<9;i++){const a=i*Math.PI/4;stripe(g,[[45,165],[45+235*Math.cos(a),165+235*Math.sin(a)]],'#c0c7be',1.3)}
  for(const r of [26,48,75,108,143]){g.strokeStyle='#a8bbb7';g.lineWidth=1;g.beginPath();g.arc(45,165,r,0,7);g.stroke()}
  shape(g,blackSuit?'#272c38':'#263d66',[[30,262],[47,216],[88,193],[126,178],[172,212],[191,267]],ink);
  if(blackSuit){oval(g,108,221,7,14,paper);for(const s of [-1,1])for(let i=0;i<3;i++)stripe(g,[[108,216+i*5],[108+s*17,207+i*8],[108+s*26,204+i*11]],paper,3)}
  g.save();g.translate(107,158);g.rotate(.18);oval(g,0,0,40,55,blackSuit?'#272c38':'#d4493d');
  g.save();g.beginPath();g.ellipse(0,0,40,55,0,0,Math.PI*2);g.clip();
  if(!blackSuit){
   for(let i=-2;i<=2;i++)stripe(g,[[0,10],[i*29,-62]],ink,1.7);
   for(const y of [-26,-9,12,31])stripe(g,[[-41,y-8],[-23,y],[-4,y-5],[17,y+1],[42,y-7]],ink,1.6);
  }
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
 function watchmen(g){
  skyline(g,248,'#302f43');
  for(let y=90;y<245;y+=29)stripe(g,[[0,y],[200,y-31]],'#846256',2);
  oval(g,102,158,67,67,'#e5bd36');oval(g,80,143,7,12,ink);oval(g,124,143,7,12,ink);
  g.beginPath();g.arc(102,155,38,.18,Math.PI-.18);g.lineWidth=6;g.strokeStyle=ink;g.stroke();
  stripe(g,[[111,97],[116,114],[124,123]],'#9d2839',8);
  oval(g,124,125,5,7,'#9d2839');
  for(let i=0;i<12;i++){const a=i*Math.PI/6;stripe(g,[[102+72*Math.cos(a),158+72*Math.sin(a)],[102+78*Math.cos(a),158+78*Math.sin(a)]],paper,1.4)}
 }
 function darkKnight(g){
  for(const dx of [-4,4])stripe(g,[[144+dx,63],[116+dx,104],[137+dx,101],[94+dx,164],[117+dx,159],[64+dx,245]],'#dce6ed',4);
  shape(g,ink,[[9,244],[34,193],[61,175],[67,133],[77,107],[81,128],[96,129],[103,105],[109,140],[105,164],[139,183],[193,240],[161,222],[145,224],[123,206],[108,214],[89,201],[70,218],[56,213],[31,236]]);
  shape(g,'#555c70',[[74,169],[92,177],[107,168],[126,194],[110,213],[80,206],[60,198]]);
  stripe(g,[[77,149],[84,151]],paper,2);stripe(g,[[92,151],[101,146]],paper,2);
 }
 function secretWars(g){
  for(let i=0;i<16;i++){const a=i*Math.PI/8;stripe(g,[[100,160],[100+210*Math.cos(a),160+210*Math.sin(a)]],'#e5bd36',2)}
  const heroes=[[44,170,'#315aab'],[105,126,'#bf2934'],[154,174,'#658f59']];
  for(const [x,y,c] of heroes){shape(g,c,[[x-34,y+76],[x-25,y+30],[x-13,y+20],[x+16,y+18],[x+31,y+39],[x+37,y+76]],ink);oval(g,x,y,22,28,c)}
  shape(g,'#f2b843',[[91,109],[115,107],[121,120],[114,145],[96,145],[87,125]],ink);
  stripe(g,[[93,122],[100,124]],ink,3);stripe(g,[[107,124],[115,120]],ink,3);
  for(const [r,c] of [[37,'#bf2934'],[29,paper],[21,'#bf2934'],[13,'#315aab']])oval(g,43,218,r,r,c);
  words(g,'★',43,218,26,paper,28);stripe(g,[[145,174],[151,170]],ink,3);stripe(g,[[161,170],[168,174]],ink,3);
 }
 function turtleComic(g){
  skyline(g,250,'#292d3c');oval(g,149,107,32,32,'#d5d8c4');
  shape(g,'#455443',[[32,251],[46,205],[69,188],[126,182],[153,205],[177,253]],ink);
  oval(g,97,151,46,40,'#63805b');oval(g,101,174,42,20,'#63805b');
  shape(g,'#b73339',[[48,139],[81,144],[125,139],[146,146],[141,159],[101,157],[64,161],[47,152],[27,162],[17,153],[39,143]],ink);
  stripe(g,[[66,148],[78,151]],paper,3);stripe(g,[[116,149],[131,147]],paper,3);stripe(g,[[76,177],[111,181],[128,172]],ink,3);
  stripe(g,[[35,235],[149,95]],'#acb8c1',5);stripe(g,[[28,223],[48,239]],'#825232',5);
  for(let i=0;i<8;i++)stripe(g,[[5+i*23,250],[18+i*23,227]],'#7e897b',1);
 }
 function giJoe(g){
  for(let i=0;i<7;i++)stripe(g,[[0,91+i*23],[200,68+i*23]],i%2?'#d1c6a4':'#a44338',10);
  shape(g,'#293b44',[[12,253],[28,200],[63,175],[130,173],[177,202],[191,253]],ink);
  oval(g,98,141,38,51,'#303b43');shape(g,'#afbac0',[[62,124],[133,119],[137,141],[66,146]],ink);
  stripe(g,[[67,131],[130,127]],'#dce6d9',4);stripe(g,[[80,181],[69,248]],'#858e7e',12);
  for(let y=194;y<241;y+=13){g.fillStyle='#bca772';g.fillRect(59,y,18,8)}
 }
 function transformer(g){
  for(let i=0;i<10;i++){stripe(g,[[i*23,78],[i*23,252]],'#73929b',1);stripe(g,[[0,90+i*19],[200,90+i*19]],'#73929b',1)}
  shape(g,'#bf3937',[[12,251],[19,191],[55,180],[60,160],[141,160],[148,185],[186,195],[193,253]],ink);
  shape(g,'#2f4b80',[[62,161],[61,108],[71,108],[72,84],[84,84],[88,111],[114,111],[118,84],[130,84],[133,110],[143,111],[139,161]],ink);
  shape(g,'#a9c0cc',[[78,145],[122,145],[121,171],[102,181],[80,169]],ink);
  stripe(g,[[77,132],[93,135]],'#8ed7f0',5);stripe(g,[[110,135],[128,131]],'#8ed7f0',5);
  for(const x of [37,107]){g.fillStyle='#b7ccd0';g.fillRect(x,193,56,32);g.fillStyle='#5088a5';g.fillRect(x+4,197,48,24)}
  for(let x=66;x<143;x+=13)stripe(g,[[x,233],[x,250]],'#a9c0cc',6);
 }
 function crisis(g){
  for(const [x,y,r,c] of [[58,123,39,'#699f9b'],[153,168,53,'#c77263'],[78,224,47,'#a38db5']]){
   oval(g,x,y,r,r,c);g.strokeStyle=paper;g.lineWidth=1.5;g.beginPath();g.ellipse(x,y,r*.46,r,0,0,7);g.stroke();stripe(g,[[x-r,y],[x+r,y]],paper,1.5);
  }
  stripe(g,[[125,69],[91,136],[114,137],[77,196],[101,191],[68,252]],'#f9e395',8);
  shape(g,ink,[[137,245],[138,210],[148,196],[147,170],[155,162],[165,174],[163,194],[175,208],[186,246]]);
  shape(g,'#b93c4b',[[143,200],[125,245],[139,235],[151,242],[160,235],[177,243],[165,199]]);
 }
 function xforce(g){
  for(let i=0;i<11;i++)stripe(g,[[i*23,260],[i*17-13,75]],'#cf8c41',3);
  shape(g,'#334774',[[10,253],[21,204],[66,178],[120,174],[164,197],[192,254]],ink);
  shape(g,'#e6b884',[[72,112],[91,103],[116,109],[130,130],[123,166],[103,182],[83,171],[70,145]],ink);
  shape(g,'#e1e1cf',[[68,130],[65,106],[78,100],[83,84],[95,96],[106,84],[113,99],[125,98],[130,116],[117,109],[90,116],[78,132]],ink);
  stripe(g,[[81,137],[94,140]],'#ffdd6a',7);stripe(g,[[107,138],[119,133]],ink,3);
  shape(g,'#a8b3ba',[[130,181],[157,184],[179,211],[180,250],[149,250],[145,216]],ink);
  for(let y=202;y<250;y+=12)stripe(g,[[150,y],[178,y+1]],'#657783',3);
  for(let i=0;i<4;i++){g.fillStyle='#c8a56e';g.fillRect(54+i*18,192,13,22)}
 }
 function knightfall(g){
  oval(g,148,128,38,45,ink);shape(g,'#dddccc',[[123,91],[131,113],[145,122],[158,114],[168,92],[172,130],[162,150],[133,149],[120,133]]);
  shape(g,'#262f38',[[134,112],[145,120],[157,112],[155,143],[137,144]]);
  oval(g,134,130,5,5,'#c74539');oval(g,160,129,5,5,'#c74539');
  g.save();g.translate(-16,63);g.scale(.88,.77);bat(g);g.restore();
  stripe(g,[[151,79],[141,99]],'#79b06d',6);stripe(g,[[167,82],[169,102]],'#79b06d',6);
 }
 function marvels(g){
  skyline(g,244,'#665550');
  for(let i=0;i<13;i++){const x=42+i*9,y=123+Math.sin(i)*19;shape(g,'#d37b40',[[x-13,218],[x,y],[x+7,y+23],[x+15,107+i*7],[x+20,227]])}
  shape(g,'#f4c16a',[[87,211],[91,174],[77,145],[82,136],[102,159],[115,125],[126,129],[116,176],[122,210]],ink);
  oval(g,106,117,14,20,'#f4c16a');
  shape(g,'#292d35',[[24,251],[35,221],[48,216],[51,196],[66,196],[67,216],[82,226],[86,251]]);
  oval(g,59,192,21,5,'#4a3d36');g.fillStyle='#4a3d36';g.fillRect(47,179,22,15);g.fillStyle='#bbb6a4';g.fillRect(63,217,15,12);oval(g,75,223,5,5,ink);
 }
 function bone(g){
  shape(g,'#849b77',[[0,191],[35,161],[72,188],[115,158],[155,185],[200,164],[200,253],[0,253]]);
  for(let i=0;i<7;i++)stripe(g,[[i*33,216],[i*31+19,196]],'#d9c698',4);
  oval(g,102,193,31,47,paper);oval(g,102,141,32,37,paper);oval(g,123,148,30,19,paper);
  oval(g,89,135,3,6,ink);oval(g,111,133,3,6,ink);stripe(g,[[107,163],[122,163]],ink,2);
  stripe(g,[[78,184],[61,202],[54,197]],paper,11);stripe(g,[[125,182],[143,196],[149,190]],paper,11);
  oval(g,83,236,21,9,paper);oval(g,120,236,21,9,paper);
 }
 function gen13(g){
  for(let i=0;i<8;i++)stripe(g,[[0,89+i*24],[200,74+i*24]],'#d9b956',3);
  shape(g,'#b34c32',[[53,191],[49,132],[61,106],[93,95],[124,103],[140,131],[147,192],[120,180],[87,185]]);
  shape(g,'#e7b18d',[[75,126],[102,111],[123,127],[123,154],[108,175],[89,172],[75,153]],ink);
  shape(g,'#c76239',[[59,139],[62,112],[81,100],[106,102],[128,113],[131,131],[109,115],[96,126],[85,130],[77,147]]);
  shape(g,'#3e816c',[[36,254],[46,204],[82,177],[113,177],[150,202],[171,254]],ink);
  shape(g,'#e7b18d',[[72,184],[90,180],[104,192],[122,181],[136,191],[122,221],[83,223]],ink);
  shape(g,'#3e816c',[[86,204],[120,201],[132,254],[75,254]]);words(g,'13',104,237,27,paper,36);
  stripe(g,[[84,145],[93,144]],ink,2);stripe(g,[[106,143],[115,142]],ink,2);stripe(g,[[96,160],[107,160]],'#9b4d4e',2);
 }
 function sandman(g){
  for(let i=0;i<34;i++)oval(g,9+i*41%184,80+i*29%166,i%7===0?2:1,i%7===0?2:1,paper);
  oval(g,153,120,34,34,'#d4cfa9');oval(g,166,112,32,32,'#34465b');
  shape(g,ink,[[14,253],[33,202],[69,180],[67,143],[77,115],[100,102],[125,118],[134,147],[126,177],[153,197],[189,253]]);
  shape(g,'#d9dfd7',[[80,138],[99,125],[119,136],[123,159],[112,177],[96,181],[83,169]],ink);
  shape(g,ink,[[62,153],[62,121],[77,125],[75,102],[92,111],[104,91],[113,113],[133,105],[129,128],[145,132],[125,155],[114,136],[100,144],[92,131],[77,155]]);
  oval(g,91,153,5,3,ink);oval(g,114,151,5,3,ink);stripe(g,[[95,170],[107,171]],ink,2);
  g.fillStyle='#bfa276';g.fillRect(58,214,86,29);stripe(g,[[101,214],[101,243]],'#6c5748',2);
 }
 function issue(title,no,year,pub,story,colors,paint,coverYear=year){
  return {name:title+' #'+no,year,coverYear,detail:pub+' · '+year+' original issue'+(coverYear!==year?' · '+coverYear+' cover date':''),size:[.22,.32,.012],art(g,w,h){
   g.save();g.scale(w/200,h/280);g.beginPath();g.rect(0,0,200,280);g.clip();g.fillStyle=colors[0];g.fillRect(0,0,200,280);paint(g);
   g.fillStyle=ink;g.fillRect(0,0,200,19);words(g,pub.toUpperCase(),58,10,10,paper,106);words(g,'#'+no,167,10,13,'#ffe79c',57);
   words(g,title.replace(/^The /,'').toUpperCase(),100,44,40,colors[1],192,ink);
   g.fillStyle=ink;g.fillRect(0,253,200,27);words(g,story.toUpperCase(),100,267,14,paper,187);g.restore();
  }};
 }
 const eighties=[
  issue('Batman',404,1986,'DC Comics','Year One',['#67707a','#f8cb55'],bat,1987),
  issue('Wolverine',1,1982,'Marvel','Limited series',['#a34236','#ffdf79'],wolverine),
  {...issue('Uncanny X-Men',142,1980,'Marvel','Days of Future Past',['#865b67','#f9d382'],sentinel,1981),detail:'Marvel · Released in 1980; February 1981 cover. Days of Future Past, part two.'},
  issue('Watchmen',1,1986,'DC Comics','Who watches the Watchmen?',['#846256','#ffe15b'],watchmen),
  issue('The Dark Knight Returns',1,1986,'DC Comics','The Dark Knight Returns',['#45638c','#f4ecd6'],darkKnight),
  issue('Secret Wars',1,1984,'Marvel','The heroes gather',['#8b4559','#ffe15b'],secretWars),
  {...issue('Amazing Spider-Man',252,1984,'Marvel','The new black costume',['#6c7983','#f4ecd6'],g=>spider(g,true)),detail:'Marvel · 1984 original issue. Spider-Man returns from Battleworld wearing the black costume.'},
  issue('Teenage Mutant Ninja Turtles',1,1984,'Mirage Studios','Original Mirage first issue',['#727b7c','#d74a41'],turtleComic),
  issue('G.I. Joe',1,1982,'Marvel','A Real American Hero',['#8b967b','#f4ecd6'],giJoe),
  issue('The Transformers',1,1984,'Marvel','Robots in disguise',['#3c5974','#edc76b'],transformer),
  issue('Crisis on Infinite Earths',1,1985,'DC Comics','Worlds will change',['#463c63','#f4d38a'],crisis),
  issue('Justice League',1,1987,'DC Comics','Born Again!',['#d4c7a4','#e5f4ef'],league)
 ];
 const nineties=[
  issue('Spawn',1,1992,'Image Comics','Todd McFarlane',['#3c625c','#eb716a'],spawn),
  issue('Spider-Man',1,1990,'Marvel','Torment · Part One',['#355251','#ffde62'],spider),
  issue('X-Men',1,1991,'Marvel','Mutant Genesis',['#6789a2','#ffce38'],xmen),
  issue('X-Force',1,1991,'Marvel','A force to be reckoned with',['#6c4845','#ffd15d'],xforce),
  {...issue('Superman',75,1992,'DC Comics','The Death of Superman',['#b29192','#ee554a'],superman,1993),detail:'DC Comics · Released November 1992; January 1993 cover. The Death of Superman.'},
  issue('Batman',497,1993,'DC Comics','Knightfall · Broken Bat',['#6c606b','#f8cb55'],knightfall),
  issue('Marvels',1,1993,'Marvel','A Time of Marvels',['#92745d','#f3e4bd'],marvels,1994),
  issue('Bone',1,1991,'Cartoon Books','Out from Boneville',['#bac6ad','#f4ecd6'],bone),
  issue('Gen 13',1,1994,'Image / WildStorm','Original limited series',['#6c8c9a','#eac955'],gen13),
  issue('The Sandman',50,1993,'DC / Vertigo','Ramadan',['#34465b','#dbca99'],sandman),
  {...issue('Uncanny X-Men',241,1988,'Marvel','Inferno · Back issue',['#a44236','#ffd154'],g=>{
   skyline(g,172,'#403345');
   for(let i=0;i<12;i++){const x=i*18-8,y=150+i*39%77;shape(g,'#ef8c37',[[x-14,257],[x+3,y+34],[x+1,y],[x+16,y+26],[x+11,y+13],[x+32,256]])}
   g.save();g.translate(19,43);g.scale(.83,.82);xmen(g);g.restore();
  },1989),name:'Uncanny X-Men #241 · Inferno',backIssue:true,detail:'Back issue · Marvel · Released 1988; February 1989 cover. Part of the Inferno crossover Jared remembers admiring as old stock around 1998.'},
  {...issue('Iron Man',1,1968,'Marvel','The Golden Avenger',['#53888c','#ffcf4f'],ironMan),
   backIssue:true,detail:'Back issue · Marvel · 1968. The first issue of Iron Man’s solo ongoing series.'},
  {...issue('Action Comics',252,1959,'DC Comics','Supergirl arrives',['#a2cbd1','#f2594e'],supergirl),
   backIssue:true,detail:'Back issue · DC Comics · May 1959 cover. Supergirl’s first appearance.'},
  {...issue('Detective Comics',359,1966,'DC Comics','Batgirl’s debut · Back issue',['#a589a5','#ffe166'],batgirl,1967),
   backIssue:true,detail:'Back issue · DC Comics · Released 1966; January 1967 cover. Barbara Gordon makes her debut as Batgirl.'}
 ];
 // Shelf era is independent of publication year for clearly marked back issues.
 for(const item of eighties)item.era='1980s';
 for(const item of nineties)item.era='1990s';
 return {eighties,nineties};
})();
export const comicStock80=comicEras.eighties;
export const comicStock90=comicEras.nineties;
export const comicStock=comicStock90;
