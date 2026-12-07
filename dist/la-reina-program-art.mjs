// Original small display illustrations for the curated La Reina programs.
// These evoke each film's setting; they do not reproduce official poster art.
export function drawLaReinaFilmPoster(g,width,height,film,decade){
 g.save();g.scale(width/185,height/278);
 const palettes={
  ghostbusters:['#111e2c','#eeebe0','#ed3936'],goonies:['#152e3b','#f4daa1','#b88945'],
  'princess-bride':['#352641','#fce3aa','#c59b5f'],'home-alone':['#352334','#fff2cb','#d84d3e'],
  'men-in-black':['#0c1b31','#e6f3f3','#64b4d0'],mummy:['#36291e','#ffe2a6','#d49d4d'],
  shrek:['#254f3e','#fff0b4','#a4c34f'],'school-of-rock':['#532039','#ffe3a4','#ec8846'],
  'finding-nemo':['#07557b','#f5f4ce','#ff9c42']
 };
 const [dark,paper,accent]=palettes[film.id];
 const rect=(x,y,w,h,c)=>{g.fillStyle=c;g.fillRect(x,y,w,h)};
 const ellipse=(x,y,rx,ry,c,angle=0)=>{g.fillStyle=c;g.beginPath();g.ellipse(x,y,rx,ry,angle,0,Math.PI*2);g.fill()};
 const poly=(points,c)=>{g.fillStyle=c;g.beginPath();points.forEach(([x,y],i)=>i?g.lineTo(x,y):g.moveTo(x,y));g.closePath();g.fill()};
 const stroke=(points,c,w=2)=>{g.strokeStyle=c;g.lineWidth=w;g.lineCap='round';g.lineJoin='round';g.beginPath();points.forEach(([x,y],i)=>i?g.lineTo(x,y):g.moveTo(x,y));g.stroke()};
 const text=(s,x,y,size,color,max=163)=>{g.fillStyle=color;g.textAlign='center';g.textBaseline='middle';g.font='bold '+size+'px Arial';g.fillText(s,x,y,max)};
 rect(0,0,185,278,paper);rect(5,5,175,268,dark);
 text(decade.toUpperCase()+' FAVORITES',92.5,20,10,paper);
 g.save();g.beginPath();g.rect(10,35,165,164);g.clip();
 switch(film.id){
  case 'ghostbusters':{
   for(let i=0;i<10;i++){const x=6+i*18,y=151+(i*17)%29;rect(x,y,16,58,'#304654');rect(x+4,y+7,3,5,'#e3c46e')}
   g.strokeStyle=accent;g.lineWidth=13;g.beginPath();g.arc(92,111,58,0,Math.PI*2);g.stroke();
   g.fillStyle=paper;g.strokeStyle=dark;g.lineWidth=3;g.beginPath();g.moveTo(56,142);g.bezierCurveTo(67,123,61,100,72,80);g.bezierCurveTo(78,58,107,58,117,79);g.bezierCurveTo(124,94,115,109,132,120);g.bezierCurveTo(157,116,148,137,132,140);g.lineTo(142,162);g.lineTo(118,153);g.lineTo(103,166);g.lineTo(86,151);g.lineTo(66,158);g.lineTo(70,141);g.bezierCurveTo(49,153,43,144,56,142);g.closePath();g.fill();g.stroke();
   ellipse(83,91,5,8,dark);ellipse(105,91,5,8,dark);ellipse(94,111,10,14,dark);
   stroke([[52,69],[132,153]],accent,12);break;
  }
  case 'goonies':{
   poly([[23,46],[157,39],[166,182],[32,191]],'#c79c58');poly([[28,50],[152,45],[159,177],[37,184]],'#ead19a');
   g.setLineDash([3,4]);stroke([[41,144],[62,128],[53,105],[90,91],[121,65]],'#9d6541',2);g.setLineDash([]);
   stroke([[114,59],[128,72]],'#a64335',3);stroke([[126,58],[114,73]],'#a64335',3);
   poly([[47,151],[139,144],[126,166],[65,171]],'#3c4140');stroke([[94,77],[99,149]],'#493d31',3);
   poly([[91,80],[64,133],[94,130]],'#fff0c1');poly([[98,83],[130,123],[100,126]],'#e1b770');
   ellipse(43,70,13,13,'#b78e51');stroke([[43,58],[43,82]],dark,2);stroke([[31,70],[55,70]],dark,2);
   for(let i=0;i<5;i++)ellipse(115+i*9,179-(i%2)*4,5,3,'#ffdf75');break;
  }
  case 'princess-bride':{
   ellipse(135,70,26,26,'#bc8c94');poly([[8,171],[36,121],[66,171],[98,131],[176,179],[176,199],[8,199]],'#796b83');
   rect(64,102,58,64,'#e0bf89');for(const x of [60,87,116]){rect(x,83,13,83,'#f2d49c');poly([[x-3,84],[x+6.5,66],[x+16,84]],'#a75558')}
   ellipse(96,160,8,15,'#5c475e');
   stroke([[40,174],[139,60]],'#f7f1dc',4);stroke([[145,174],[46,60]],'#f7f1dc',4);
   stroke([[32,148],[60,171]],accent,5);stroke([[126,170],[154,148]],accent,5);
   stroke([[40,174],[31,185]],accent,5);stroke([[145,174],[154,185]],accent,5);break;
  }
  case 'home-alone':{
   rect(10,35,165,164,'#123947');ellipse(143,58,15,15,'#f6edc4');
   for(let i=0;i<22;i++)ellipse(16+(i*37)%157,41+(i*29)%151,1.3,1.3,'#e2edf0');
   rect(30,106,125,87,'#964c3e');poly([[21,108],[93,56],[165,108]],'#f4e8d4');poly([[35,103],[93,65],[151,103]],'#693848');
   for(const x of [43,75,124]){rect(x,119,18,29,'#ffe085');stroke([[x+9,119],[x+9,148]],'#743b35',2);stroke([[x,134],[x+18,134]],'#743b35',2)}
   poly([[64,196],[70,168],[114,168],[123,196]],'#e9d3b3');ellipse(92,148,25,31,'#f4c48e');
   poly([[68,140],[70,117],[85,110],[107,118],[117,135],[104,127],[96,132],[84,123]],'#d9a657');
   ellipse(83,145,2.5,3,dark);ellipse(101,145,2.5,3,dark);ellipse(92,165,7,10,'#773a36');
   ellipse(66,162,6,18,'#ffd5a0',-.18);ellipse(118,162,6,18,'#ffd5a0',.18);break;
  }
  case 'men-in-black':{
   for(let i=0;i<29;i++)ellipse(14+(i*41)%157,39+(i*31)%143,i%4?1:1.8,i%4?1:1.8,paper);
   ellipse(93,120,66,63,'#1a4d75');ellipse(83,117,53,55,'#286f91');
   for(const [x,y,skin] of [[64,94,'#c29a78'],[117,88,'#b98e6d']]){
    poly([[x-24,y+100],[x-17,y+31],[x-9,y+23],[x+10,y+23],[x+21,y+37],[x+27,y+100]],'#090f1a');
    poly([[x-10,y+25],[x,y+58],[x+9,y+25]],paper);poly([[x,y+29],[x-3,y+38],[x,y+54],[x+3,y+38]],'#111727');
    ellipse(x,y+5,12,17,skin);rect(x-13,y-6,26,7,'#0a1421');rect(x-11,y+1,22,5,'#101c2c');
    stroke([[x-5,y+4],[x-1,y+4]],'#6c8da2',1);stroke([[x+3,y+4],[x+8,y+4]],'#6c8da2',1);
   }break;
  }
  case 'mummy':{
   const sky=g.createLinearGradient(0,35,0,199);sky.addColorStop(0,'#765332');sky.addColorStop(.6,'#c4924b');sky.addColorStop(1,'#edd096');rect(10,35,165,164,sky);
   ellipse(93,85,50,50,'#987144');
   for(let i=0;i<7;i++)stroke([[51+i%2*4,53+i*10],[135-i%3*5,48+i*10]],'#bc935d',6);
   poly([[57,78],[78,72],[87,83],[64,87]],'#2b261e');poly([[98,83],[108,72],[129,78],[122,87]],'#2b261e');ellipse(73,80,3,3,'#fbd892');ellipse(115,80,3,3,'#fbd892');
   poly([[15,187],[62,116],[112,187]],'#c49451');poly([[62,116],[112,187],[75,175]],'#886336');
   poly([[94,187],[139,136],[178,187]],'#e0b877');poly([[139,136],[178,187],[149,182]],'#a87b43');
   stroke([[86,178],[96,154],[103,177]],'#3e3427',4);ellipse(96,149,4,5,'#3e3427');break;
  }
  case 'shrek':{
   rect(10,35,165,164,'#5d9475');poly([[10,176],[35,143],[60,169],[93,144],[139,167],[175,143],[175,199],[10,199]],'#32724b');
   for(const [x,y] of [[29,114],[137,108]]){rect(x,y,16,69,'#bad49b');poly([[x-3,y],[x+8,y-21],[x+19,y]],'#677c74')}
   poly([[49,199],[58,163],[76,154],[110,154],[129,170],[139,199]],'#e5ddbb');
   poly([[49,199],[58,165],[74,157],[76,199]],'#786344');poly([[111,158],[129,170],[139,199],[110,199]],'#786344');
   stroke([[64,93],[48,76]],'#b8d154',10);stroke([[122,93],[139,76]],'#b8d154',10);ellipse(45,73,8,6,'#91ad3a',-.7);ellipse(142,73,8,6,'#91ad3a',.7);
   ellipse(93,119,40,44,'#b4cd53');ellipse(93,129,16,11,'#a4bc47');
   for(const x of [77,108]){ellipse(x,106,9,7,'#fff6d7');ellipse(x+1,108,3,4,'#5a5431')}
   stroke([[68,94],[83,96]],'#6b7736',4);stroke([[101,96],[117,94]],'#6b7736',4);stroke([[75,145],[85,151],[102,151],[113,143]],'#68753a',3);break;
  }
  case 'school-of-rock':{
   rect(10,35,165,164,'#4b1b32');for(const x of [12,30,48,138,156])rect(x,35,10,164,'#7e2942');
   poly([[83,35],[19,195],[146,195]],'#ad6a43');poly([[127,35],[45,195],[173,195]],'#c0834a');
   g.save();g.translate(92,126);g.rotate(.45);
   ellipse(-12,33,24,29,'#ef923d');ellipse(14,29,22,25,'#ef923d');ellipse(0,15,18,22,'#ef923d');
   poly([[-10,16],[-10,-13],[9,-13],[9,16],[23,30],[11,51],[-11,51],[-20,34]],'#ef923d');
   rect(-5,-66,10,97,'#d3ad70');rect(-8,-87,16,25,'#d3ad70');rect(-9,20,18,14,'#382837');
   for(const x of [-2,0,2])stroke([[x,-81],[x,43]],'#fff0c8',.7);
   for(const y of [-80,-72,-64]){ellipse(-10,y,3,2,'#d9d3b4');ellipse(10,y,3,2,'#d9d3b4')}
   g.restore();stroke([[143,92],[143,190]],'#181d28',3);ellipse(141,89,5,9,'#dbd8ca',.55);
   for(let i=0;i<10;i++){const x=14+i*17;ellipse(x,194-(i%3)*3,6,6,'#201c2a')}break;
  }
  case 'finding-nemo':{
   const sea=g.createLinearGradient(0,35,0,199);sea.addColorStop(0,'#0b85ad');sea.addColorStop(1,'#084467');rect(10,35,165,164,sea);
   for(let i=0;i<15;i++){g.strokeStyle='#71cddd';g.lineWidth=1;g.beginPath();g.arc(20+(i*37)%148,43+(i*29)%140,2+i%3,0,Math.PI*2);g.stroke()}
   for(const x of [22,42,147,161]){stroke([[x,199],[x,171],[x-7,160]],'#db9b96',4);stroke([[x,180],[x+8,164]],'#f5be9e',3)}
   poly([[123,98],[149,83],[149,114]],'#ed8a33');ellipse(90,102,40,29,'#ff9a34');
   g.save();g.beginPath();g.ellipse(90,102,40,29,0,0,Math.PI*2);g.clip();for(const [x,w] of [[65,10],[99,10],[119,6]]){rect(x-2,72,w+4,62,'#713b29');rect(x,72,w,62,'#fff2d8')}g.restore();
   ellipse(66,94,10,12,'#fff5dd');ellipse(63,95,4,6,'#263d46');stroke([[57,110],[67,115],[75,111]],'#8d4d2e',2);
   poly([[96,127],[110,143],[88,135]],'#e8792f');poly([[100,75],[105,64],[81,74]],'#e8792f');
   poly([[70,159],[51,148],[51,171]],'#f2c53f');ellipse(97,159,29,14,'#4098c6');poly([[81,150],[106,152],[115,163],[92,168]],'#183b70');ellipse(118,156,5,6,paper);ellipse(120,156,2,3,dark);break;
  }
 }
 g.restore();rect(10,200,165,59,dark);
 const lines=film.lines,step=lines.length===1?31:26,top=lines.length===1?224:214;
 lines.forEach((s,i)=>text(s,92.5,top+i*step,lines.length===1?23:24,paper));
 text(String(film.year),92.5,263,11,accent);g.restore();
}
