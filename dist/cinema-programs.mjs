import {drawOriginalCinemaPoster} from './cinema-poster-art.mjs';

// The two bills are curated retrospective programs. Performances belong to the simulation.
function cinemaFilm(id,name,year,blurb,lines,colors,screen,times){
 return {id,name,year,blurb,lines,colors,screen,times};
}
export const cinemaPrograms={
 brick:{era:'1980s',films:[
  cinemaFilm('empire','The Empire Strikes Back',1980,'A darker, higher-stakes chapter in the Star Wars saga.',['The Empire','Strikes Back'],['#101e30','#98cdcb','#f2e5c0','#355676'],1,['1:00 pm','7:00 pm']),
  cinemaFilm('shining','The Shining',1980,'A tense, isolated psychological horror classic.',['The Shining'],['#361c26','#ed673f','#ffd8a1','#892e2c'],2,['1:30 pm','7:30 pm']),
  cinemaFilm('raiders','Raiders of the Lost Ark',1981,'Fast-paced action and adventure that set the bar for the decade.',['Raiders of the','Lost Ark'],['#332723','#e9b24f','#f9e4ab','#925039'],3,['2:00 pm','8:00 pm']),
  cinemaFilm('future','Back to the Future',1985,'Breezy time-travel comedy with nonstop momentum.',['Back to','the Future'],['#162846','#f79538','#fff2af','#28758a'],4,['2:30 pm','8:30 pm']),
  cinemaFilm('ferris',"Ferris Bueller's Day Off",1986,'Playful, high-energy comedy about skipping school in Chicago.',["Ferris Bueller’s",'Day Off'],['#283a45','#dc5e4d','#ffe5b5','#73a5a3'],1,['4:00 pm','10:00 pm']),
  cinemaFilm('stand','Stand by Me',1986,'A nostalgic coming-of-age journey for four friends.',['Stand by Me'],['#283931','#c58b46','#f4e3ae','#6b836a'],2,['4:30 pm','10:30 pm'])
 ]},
 photo:{era:'1990s',films:[
  cinemaFilm('jurassic','Jurassic Park',1993,'Groundbreaking visual effects paired with a suspenseful theme-park thriller.',['Jurassic Park'],['#25372e','#e08e30','#ffdea2','#6e7750'],2,['1:30 pm','7:30 pm']),
  cinemaFilm('groundhog','Groundhog Day',1993,'A smart, funny comedy built around a time loop.',['Groundhog Day'],['#23354d','#e68159','#fff0bf','#839eb2'],1,['1:00 pm','7:00 pm']),
  cinemaFilm('pulp','Pulp Fiction',1994,'Non-linear crime storytelling with sharp dialogue and dark humor.',['Pulp Fiction'],['#241f31','#da5440','#f7c960','#755851'],3,['2:00 pm','8:00 pm']),
  cinemaFilm('toy','Toy Story',1995,'The landmark computer-animated buddy comedy that kicked off a new era.',['Toy Story'],['#23435c','#ea9243','#fff0bd','#6db2bf'],4,['2:30 pm','8:30 pm']),
  cinemaFilm('fargo','Fargo',1996,'Deadpan Midwest crime comedy with a chilly atmosphere.',['Fargo'],['#263b48','#c85043','#e9eee0','#81a1ad'],1,['4:00 pm','10:00 pm']),
  cinemaFilm('will','Good Will Hunting',1997,'A heartfelt drama about talent, mentorship, and moving forward.',['Good Will','Hunting'],['#203a32','#c68d61','#f8e8bd','#658374'],2,['4:30 pm','10:30 pm'])
 ]}
};

export function drawCinemaPoster(g,width,height,film){
 if(drawOriginalCinemaPoster(g,width,height,film))return;
 const [dark,accent,paper,mid]=film.colors;
 const rect=(x,y,w,h,c)=>{g.fillStyle=c;g.fillRect(x,y,w,h)};
 const ellipse=(x,y,a,b,c)=>{g.fillStyle=c;g.beginPath();g.ellipse(x,y,a,b,0,0,Math.PI*2);g.fill()};
 const path=(points,c,weight=0)=>{
  g.beginPath();points.forEach(([x,y],i)=>i?g.lineTo(x,y):g.moveTo(x,y));
  if(weight){g.strokeStyle=c;g.lineWidth=weight;g.stroke()}else{g.closePath();g.fillStyle=c;g.fill()}
 };
 const text=(s,x,y,size,c,font='sans-serif',limit=320)=>{
  do{g.font='bold '+size+'px '+font}while(g.measureText(s).width>limit && --size>8);
  g.fillStyle=c;g.fillText(s,x,y);
 };
 const star=(x,y,r,c)=>{
  path(Array.from({length:10},(_,i)=>{const a=i*Math.PI/5-Math.PI/2,rr=i%2?r*.42:r;return [x+Math.cos(a)*rr,y+Math.sin(a)*rr]}),c);
 };
 const pine=(x,y,h,c)=>{path([[x,y-h],[x+h*.21,y-h*.52],[x+h*.09,y-h*.52],[x+h*.29,y-h*.16],[x+h*.04,y-h*.16],[x+h*.04,y],[x-h*.04,y],[x-h*.04,y-h*.16],[x-h*.29,y-h*.16],[x-h*.09,y-h*.52],[x-h*.21,y-h*.52]],c)};
 g.save();g.scale(width/360,height/432);rect(0,0,360,432,dark);
 g.textBaseline='alphabetic';g.textAlign='left';text('PACIFIC  FOUR',18,25,13,paper);
 g.textAlign='right';text('CINEMA  /  '+film.year,342,25,12,paper);
 g.save();g.translate(18,38);g.beginPath();g.rect(0,0,324,224);g.clip();rect(0,0,324,224,mid);
 g.lineJoin='round';g.lineCap='round';
 switch(film.id){
  case 'empire':{
   ellipse(241,64,45,45,paper);ellipse(254,55,41,41,mid);
   for(const [x,y] of [[21,26],[57,40],[87,18],[139,47],[169,19],[293,25]])ellipse(x,y,1.6,1.6,paper);
   path([[0,143],[63,86],[89,111],[139,58],[208,136],[254,94],[324,149],[324,224],[0,224]],accent);
   path([[25,121],[63,86],[76,100],[60,96],[47,113]],paper);path([[103,98],[139,58],[164,86],[145,76],[135,89],[128,84]],paper);
   path([[0,164],[73,139],[150,159],[235,130],[324,153],[324,224],[0,224]],paper);
   // An Imperial walker crossing the ridge, backlit by an icy moon.
   path([[91,103],[145,101],[152,111],[170,113],[172,124],[152,126],[147,121],[139,130],[98,127],[88,116]],dark);
   for(const [i,x] of [97,109,131,141].entries()){
    const dx=i%2?8:-8;path([[x,123],[x+dx,144],[x+dx-2,157],[x+dx+5,157]],dark,5);
   }
   path([[0,191],[117,170],[197,180],[324,152],[324,157],[199,187],[121,179],[0,206]],mid);
   break;
  }
  case 'shining':{
   rect(0,0,324,224,accent);path([[0,0],[80,0],[142,86],[141,150],[0,224]],mid);
   path([[324,0],[244,0],[181,86],[183,150],[324,224]],mid);
   rect(140,85,44,67,dark);rect(147,92,30,60,paper);rect(150,96,24,56,mid);ellipse(169,129,2,2,paper);
   for(const p of [[12,14,50,192],[67,47,90,171],[105,70,119,157]]){
    const [x,y,r,b]=p;for(const sign of [1,-1]){g.save();if(sign<0){g.translate(324,0);g.scale(-1,1)}path([[x,y],[r,y+24],[r,b],[x,b+21]],dark);g.restore()}
   }
   for(const [x,y,r] of [[101,27,10],[140,60,5],[151,74,2]]){ellipse(x,y,r,r*.4,paper);ellipse(324-x,y,r,r*.4,paper)}
   for(const [y,step] of [[167,13],[188,21],[214,31]])for(let x=-40;x<360;x+=step*2)path([[x,y],[x+step*.45,y-5],[x+step*1.4,y-5],[x+step*1.85,y]],dark,3);
   break;
  }
  case 'raiders':{
   rect(0,0,324,224,accent);ellipse(242,66,45,45,paper);
   for(let i=0;i<5;i++)path([[-5,116+i*11],[57,81+i*11],[122,110+i*11],[177,87+i*11],[226,104+i*11],[324,76+i*11]],mid,2);
   path([[0,166],[77,142],[150,152],[225,136],[324,174],[324,224],[0,224]],mid);
   // Hammered gold idol on a stepped plinth.
   path([[120,198],[124,184],[135,178],[132,157],[118,147],[107,110],[110,70],[126,44],[157,34],[185,45],[198,75],[199,116],[187,148],[175,158],[177,179],[189,184],[194,198]],dark);
   path([[129,72],[143,57],[166,54],[182,74],[184,98],[171,90],[153,91],[138,88],[124,99]],accent);
   path([[125,105],[141,98],[151,102],[149,110],[133,114]],paper);path([[161,103],[173,99],[185,106],[183,113],[169,112]],paper);
   path([[153,108],[146,132],[161,135],[169,129],[156,129]],accent);
   path([[137,146],[151,141],[172,145],[159,152],[144,151]],paper);rect(126,185,61,5,accent);rect(117,199,83,8,dark);
   break;
  }
  case 'future':{
   rect(0,0,324,224,dark);
   for(let i=0;i<7;i++)path([[0,160+i*7],[324,107+i*6]],mid,2);
   path([[27,210],[111,143],[133,137],[63,210]],accent);path([[139,207],[191,137],[199,136],[166,207]],paper);
   rect(178,85,49,57,mid);path([[170,86],[202,59],[237,86]],mid);rect(185,89,34,8,dark);
   for(let i=0;i<4;i++)rect(184+i*10,101,4,32,paper);
   ellipse(202,75,8,8,paper);path([[202,69],[202,75],[208,75]],dark,1.8);
   path([[140,-4],[112,45],[134,42],[103,91],[168,28],[143,31],[165,-4]],paper);
   // Angular coupe igniting twin trails on the clock-tower square.
   path([[69,153],[97,138],[118,117],[159,113],[184,131],[197,135],[193,147],[172,153],[98,161]],accent);
   path([[111,136],[126,122],[153,120],[167,132]],dark);ellipse(103,153,9,9,dark);ellipse(171,145,8,8,dark);
   break;
  }
  case 'ferris':{
   rect(0,0,324,224,paper);ellipse(242,63,46,46,accent);
   for(const [x,w,h] of [[0,41,45],[45,29,77],[77,22,48],[106,39,95],[149,21,72],[176,34,124],[214,29,64],[248,32,80],[283,51,48]]){
    rect(x,157-h,w,h,mid);for(let y=164-h;y<150;y+=11)for(let a=x+4;a<x+w-2;a+=8)rect(a,y,3,3,paper);
   }
   rect(181,22,4,14,dark);rect(201,26,3,13,dark);rect(0,156,324,68,dark);
   path([[0,182],[324,162],[324,168],[0,191]],mid);path([[26,205],[84,198]],paper,3);path([[220,183],[260,179]],paper,2);
   path([[52,172],[72,163],[131,152],[149,134],[174,134],[174,153],[219,154],[238,160],[241,171],[223,174],[74,185],[52,182]],accent);
   path([[137,151],[153,136],[166,136],[168,152]],mid);
   for(const [x,y] of [[87,178],[211,168]]){ellipse(x,y,12,12,dark);ellipse(x,y,6,6,paper)}
   break;
  }
  case 'stand':{
   rect(0,0,324,224,paper);ellipse(172,61,37,37,accent);
   for(let j=0;j<25;j++){const x=j*15-12;pine(x,128,28+Math.abs(x-163)*.35+(j*13%25),mid)}
   rect(0,126,324,98,mid);path([[28,224],[144,120],[174,120],[296,224]],dark);
   for(const t of [0,.13,.25,.38,.55,.76,1]){const y=125+92*t*t;path([[143-95*t*t,y],[175+95*t*t,y]],accent,2+5*t)}
   path([[47,224],[146,122]],paper,4);path([[274,224],[172,122]],paper,4);
   for(const [i,x] of [129,151,172,191].entries()){const y=126+(i%2)*3;ellipse(x,y-23,4,4,dark);path([[x,y-17],[x-2,y-5],[x-6,y+6]],dark,5);path([[x,y-6],[x+4,y+6]],dark,4);path([[x,y-16],[x+6,y-7]],dark,3)}
   break;
  }
  case 'groundhog':{
   rect(0,0,324,224,paper);ellipse(236,64,47,47,accent);
   path([[0,125],[63,85],[109,109],[150,74],[226,125],[271,100],[324,124],[324,224],[0,224]],mid);
   for(let i=0;i<13;i++)pine(i*29-12,161,19+(i*19%42),dark);
   rect(0,158,324,66,mid);
   g.save();g.translate(161,137);g.rotate(-.065);
   rect(-95,-38,190,82,dark);rect(-88,-31,176,62,accent);rect(-81,-26,162,52,dark);
   g.textAlign='center';text('6 : 00',0,15,47,paper,'monospace',141);
   path([[-82,0],[81,0]],mid,1);rect(-75,43,14,6,dark);rect(61,43,14,6,dark);g.restore();
   break;
  }
  case 'jurassic':{
   rect(0,0,324,224,dark);ellipse(163,102,82,82,accent);ellipse(155,95,68,68,paper);ellipse(148,97,63,63,accent);
   // Amber with a fossil mosquito enclosed in resin.
   g.save();g.translate(162,107);g.rotate(-.32);ellipse(0,0,21,5,dark);ellipse(22,-2,6,5,dark);
   for(const sign of [-1,1]){
    path([[-5,0],[-24,sign*16],[-44,sign*23]],dark,2);path([[4,0],[-2,sign*17],[-15,sign*33]],dark,2);
    path([[12,0],[21,sign*14],[37,sign*20]],dark,2);
    path([[6,0],[-16,sign*26],[-35,sign*32],[-23,sign*15],[2,0]],dark,2);
   }
   path([[25,-2],[48,-8]],dark,2);g.restore();
   for(const [cx,cy,sign] of [[0,221,1],[324,216,-1]]){g.save();g.translate(cx,cy);g.scale(sign,1);
    path([[0,0],[66,-58],[78,-88]],mid,3);for(let k=0;k<7;k++){const px=9+k*9,py=-k*8-5;path([[px,py],[px-4,py-32],[px+4,py-12]],mid);path([[px,py],[px+32,py-3],[px+6,py+4]],mid)}g.restore()}
   break;
  }
  case 'pulp':{
   rect(0,0,324,224,accent);
   for(let j=0;j<4;j++)for(let i=0;i<13;i++)if((i+j)%2===0)rect(i*27,151+j*19,27,19,paper);
   path([[0,165],[324,118],[324,147],[0,190]],dark);
   // A diner briefcase opens onto an unexplained gold light.
   path([[81,114],[95,49],[217,32],[235,90],[222,102],[94,127]],dark);
   path([[94,108],[104,59],[209,44],[221,84]],mid);
   path([[83,114],[225,86],[244,119],[113,160],[74,140]],dark);
   path([[90,118],[218,93],[232,113],[115,145]],paper);
   for(const [x,y] of [[68,32],[110,8],[157,17],[203,5]])path([[140,114],[x,y]],paper,2);
   path([[75,141],[114,162],[244,123],[244,131],[113,172],[74,150]],dark);
   break;
  }
  case 'toy':{
   rect(0,0,324,224,mid);
   for(const [x,y,s] of [[13,56,.8],[231,38,.6],[262,133,1],[69,174,.6]]){for(const [dx,dy,r] of [[-24,0,17],[0,-9,23],[22,0,16]])ellipse(x+dx*s,y+dy*s,r*s,r*s,paper);rect(x-39*s,y,76*s,9*s,paper)}
   g.save();g.translate(193,98);g.rotate(.43);
   path([[-11,29],[-17,64],[0,50],[12,67],[12,24]],accent);
   path([[-16,7],[-31,26],[-31,45],[-10,30],[12,30],[31,44],[29,22],[14,6]],dark);
   path([[-15,28],[-18,7],[-15,-20],[-7,-44],[0,-55],[10,-38],[18,-12],[17,13],[12,28]],paper);
   path([[-14,-24],[-8,-43],[0,-55],[10,-38],[15,-24]],accent);ellipse(0,-4,10,10,dark);ellipse(0,-4,6,6,mid);g.restore();
   g.save();g.translate(94,137);g.rotate(-.12);star(0,0,40,dark);star(0,-3,34,accent);ellipse(0,-3,11,11,paper);g.restore();
   break;
  }
  case 'fargo':{
   rect(0,0,324,224,paper);rect(0,0,324,83,mid);ellipse(235,35,15,15,paper);
   for(let i=0;i<18;i++)pine(4+i*20,87,8+(i*17)%19,dark);
   for(const d of [0,9]){
    path([[62+d,224],[105+d,194],[156+d,161],[188+d,133],[200+d,111],[192+d,96]],mid,3);
    for(let i=0;i<10;i++)path([[62+d+i*8,223-i*5.5],[65+d+i*8,221-i*5.5]],dark,1);
   }
   path([[175,122],[171,115],[176,108],[185,104],[188,96],[212,95],[220,102],[231,104],[234,112],[234,117]],accent);
   path([[188,104],[192,98],[209,97],[215,102]],dark);ellipse(182,118,4,4,dark);ellipse(222,113,4,4,dark);
   rect(48,73,4,34,dark);rect(53,77,3,20,dark);path([[38,78],[65,76]],dark,2);path([[0,81],[38,78],[65,76],[86,79]],dark,1);
   break;
  }
  case 'will':{
   rect(0,0,324,224,dark);g.globalAlpha=.65;
   for(let i=0;i<15;i++)path([[6+i*23,12],[6+i*23,204]],mid,.6);
   for(let i=0;i<9;i++)path([[5,15+i*23],[315,15+i*23]],mid,.6);
   g.globalAlpha=1;g.textAlign='left';text('f(x) = sin x',15,39,16,paper,'serif');
   text('∑',268,61,29,accent,'serif');text('n = 1',269,75,10,paper,'serif');
   for(const [a,b] of [[[45,113],[102,76]],[[45,113],[113,133]],[[102,76],[157,91]],[[113,133],[157,91]],[[102,76],[113,133]],[[157,91],[195,65]]])path([a,b],mid,2);
   for(const [x,y] of [[45,113],[102,76],[113,133],[157,91],[195,65]]){ellipse(x,y,5,5,paper);ellipse(x,y,2.5,2.5,dark)}
   g.save();g.translate(165,134);g.rotate(-.035);
   for(let j=0;j<3;j++)rect(-46,3+j*6,102,4,accent);
   rect(-51,28,111,5,paper);rect(-38,19,4,27,mid);rect(43,19,4,27,mid);
   rect(-46,24,4,11,mid);rect(51,23,4,12,mid);g.restore();path([[0,195],[324,180]],mid,2);
   break;
  }
 }
 g.restore();
 const lines=film.lines.map(s=>s.toUpperCase());g.textAlign='left';g.textBaseline='middle';
 const serif=['raiders','stand','will','groundhog'].includes(film.id);
 if(lines.length===1)text(lines[0],18,320,46,paper,serif?'Georgia, serif':'sans-serif',324);
 else{ text(lines[0],18,295,39,paper,serif?'Georgia, serif':'sans-serif',324);text(lines[1],18,338,43,paper,serif?'Georgia, serif':'sans-serif',324) }
 rect(18,369,324,2,accent);g.textBaseline='alphabetic';
 text('SCREEN 0'+film.screen,18,393,15,accent);g.textAlign='right';text(film.times.join('  /  ').toUpperCase(),342,393,13,paper);
 g.textAlign='left';text('SHERMAN OAKS GALLERIA',18,415,10,paper);g.textAlign='right';text('SIMULATED SHOWINGS',342,415,10,paper);
 g.restore();
}

export function drawCinemaListings(g,width,height,program){
 g.save();g.scale(width/420,height/504);
 const ink='#282a30',paper='#fff0cf',red='#872f28',line='#bb955e';
 g.fillStyle=paper;g.fillRect(0,0,420,504);g.fillStyle=red;g.fillRect(0,0,420,73);
 g.textBaseline='middle';g.textAlign='left';g.fillStyle=paper;g.font='bold 35px Georgia, serif';g.fillText('NOW SHOWING',16,31);
 g.font='bold 15px sans-serif';g.fillText(program.era+' RETROSPECTIVE  ·  PACIFIC FOUR',17,57);
 for(const [i,f] of program.films.entries()){
  const y=78+i*66;g.fillStyle=i%2?'#f2ddaf':paper;g.fillRect(0,y,420,66);
  const title=f.name.toUpperCase();let size=29;
  do{g.font='bold '+size+'px sans-serif'}while(g.measureText(title).width>386 && --size>23);
  g.textAlign='left';g.fillStyle=ink;
  if(g.measureText(title).width<=386)g.fillText(title,17,y+22);
  else{g.font='bold 22px sans-serif';g.fillText(f.lines[0].toUpperCase(),17,y+13);g.fillText(f.lines[1].toUpperCase(),17,y+34)}
  g.font='bold 14px sans-serif';g.fillStyle=red;g.fillText('SCREEN 0'+f.screen+'   /   '+f.year,17,y+53);
  g.textAlign='right';g.fillText(f.times.join('   ·   ').toUpperCase(),403,y+53);g.fillStyle=line;g.fillRect(16,y+65,388,1);
 }
 g.textAlign='center';g.fillStyle=ink;g.font='bold 13px sans-serif';g.fillText('SIMULATED PERFORMANCES',210,490);g.restore();
}
