// Original procedural garment illustrations for the walkthrough, not catalog photographs.
// The Metropolis assortment follows Jared's memories and spans the 1990s.
// Echo used its original spelling before the 1997 Ecko change:
// https://www.wipo.int/amc/en/domains/decisions/html/2007/d2007-1262.html
// Additional label Phat Farm dates to 1992: https://www.phatfarm.com/about/
// Laury's is named among the boutiques in Jared's Galleria research; its suite is interpretive.
const garmentSize=[.32,.37,.035];

function apparelArt(paint){
 return (g,w,h)=>{
  g.save();g.scale(w/120,h/120);
  const rect=(color,x,y,width,height)=>{g.fillStyle=color;g.fillRect(x,y,width,height)};
  const path=(color,points)=>{g.beginPath();points.forEach(([x,y],i)=>i?g.lineTo(x,y):g.moveTo(x,y));g.closePath();g.fillStyle=color;g.fill()};
  const disc=(color,x,y,r)=>{g.beginPath();g.arc(x,y,r,0,Math.PI*2);g.fillStyle=color;g.fill()};
  const line=(color,points,width=1)=>{g.beginPath();points.forEach(([x,y],i)=>i?g.lineTo(x,y):g.moveTo(x,y));g.strokeStyle=color;g.lineWidth=width;g.stroke()};
  const type=(word,x,y,px,color,maxWidth=54,face='900 sans-serif')=>{
   const split=face.lastIndexOf(' ');
   g.fillStyle=color;g.textAlign='center';g.textBaseline='middle';g.font=face.slice(0,split)+` ${px}px `+face.slice(split+1);g.fillText(word,x,y,maxWidth);
  };
  rect('#ece6dc',0,0,120,120);
  paint({g,rect,path,disc,line,type});g.restore();
 };
}

function tee(brand,detail,main,collar,paint){
 return {name:brand+' logo T-shirt',detail,size:[...garmentSize],art:apparelArt(a=>{
  const {rect,path,line}=a;
  // Short sleeves, a broad front, visible neck opening and a stitched lower hem.
  path('#cec9c0',[[38,17],[51,15],[70,15],[83,17],[105,26],[117,50],[98,62],[91,49],[92,114],[32,114],[34,49],[26,62],[7,50],[19,26]]);
  path(main,[[37,14],[49,11],[54,18],[66,18],[71,11],[83,14],[103,23],[115,47],[96,58],[87,42],[89,110],[31,110],[33,42],[24,58],[5,47],[17,23]]);
  path('rgba(0,0,0,.11)',[[33,42],[38,51],[38,108],[31,110]]);
  path('rgba(255,255,255,.10)',[[83,28],[86,44],[88,108],[83,108]]);
  path(collar,[[47,12],[51,10],[55,16],[65,16],[69,10],[73,12],[69,22],[51,22]]);
  path('#d4cdc2',[[52,11],[68,11],[65,16],[55,16]]);
  rect('#f5eee2',57,13,6,2.5);
  line('rgba(0,0,0,.18)',[[8,46],[24,55]],.7);
  line('rgba(0,0,0,.18)',[[96,55],[112,46]],.7);
  line('rgba(0,0,0,.18)',[[34,106],[86,106]],.7);
  paint(a);
 })};
}

export const metropolisStock=[
 tee('FUBU','Red cotton tee with a large white chest wordmark.','#b6353e','#8d2331',({rect,type})=>{
  rect('#f3eee3',36,39,48,2);type('FUBU',60,57,24,'#fff9eb',52,'900 sans-serif');
  type('05',60,82,22,'#fff9eb',34,'900 sans-serif');
 }),
 tee('Mecca','Deep purple tee with a bold golden MECCA print.','#4b3f74','#30294a',({rect,type})=>{
  rect('#e7ba45',36,39,48,3);type('MECCA',60,61,22,'#ffdc65',53,'900 sans-serif');
  rect('#e7ba45',36,77,48,3);
 }),
 tee('Echo Unlimited','Ivory tee with the original Echo spelling in navy and red.','#f4eddb','#344766',({path,type})=>{
  path('#d35846',[[34,44],[86,35],[86,38],[34,47]]);
  type('ECHO',60,61,23,'#283d5b',51,'900 sans-serif');
  type('UNLIMITED',60,79,9,'#b33a3d',50,'bold sans-serif');
 }),
 tee('Cross Colours','Golden yellow tee with a bright red and green chest graphic.','#f2c951','#3f6450',({rect,type})=>{
  rect('#397858',34,37,52,23);rect('#c54242',34,60,52,25);
  type('CROSS',60,49,18,'#fff3cc',48,'900 sans-serif');
  type('COLOURS',60,73,14,'#fff3cc',48,'900 sans-serif');
 }),
 tee('Karl Kani','Cream tee with a flowing dark blue chest signature.','#e6dfcb','#273d54',({line,type})=>{
  type('Karl',59,48,25,'#233e59',49,'italic bold serif');
  type('Kani',61,73,26,'#233e59',51,'italic bold serif');
  line('#a57246',[[38,90],[79,85]],1.7);
 }),
 tee('Wu Wear','Black tee with large golden WU WEAR lettering.','#24252a','#17191d',({rect,type})=>{
  type('WU',60,50,29,'#f4c843',49,'900 sans-serif');
  rect('#f4c843',37,67,46,2);type('WEAR',60,83,18,'#f4c843',49,'900 sans-serif');
 }),
 tee('Rocawear','Navy tee with an oversized white ROCAWEAR chest print.','#22394f','#17283b',({rect,type})=>{
  rect('#c5554d',35,41,50,4);type('ROCAWEAR',60,64,18,'#f5eedf',54,'italic 900 sans-serif');
  rect('#c5554d',35,82,50,4);
 }),
 tee('Enyce','Forest green tee with an ivory ENYCE wordmark.','#2c5a4d','#1f3e37',({rect,type})=>{
  rect('#e7d5a4',35,43,50,31);rect('#2c5a4d',37,45,46,27);
  type('ENYCE',60,60,21,'#fff0cb',49,'900 sans-serif');
 }),
 tee('Ecko Unltd.','Charcoal tee with the later ECKO UNLTD. spelling.','#34353c','#202128',({rect,type})=>{
  rect('#ac343b',34,39,52,39);type('ECKO',60,53,21,'#fff5df',48,'900 sans-serif');
  type('UNLTD.',60,70,10,'#fff5df',43,'bold sans-serif');
 }),
 tee('Phat Farm','Burgundy tee with a cream collegiate PHAT FARM print.','#723744','#4f2632',({line,type})=>{
  type('PHAT',60,49,20,'#f6e6c3',49,'900 serif');
  type('FARM',60,73,20,'#f6e6c3',49,'900 serif');
  line('#c59e72',[[37,88],[83,88]],1.8);
 })
];

function boutiqueGarment(name,detail,paint){
 return {name,detail,size:[...garmentSize],art:apparelArt(paint)};
}

export const laurysStock=[
 boutiqueGarment('Pastel bow blouse','Dusty pink blouse with a tied neckline and gathered cuffs.',({rect,path,disc,line})=>{
  path('#d8c7c2',[[33,19],[45,14],[75,14],[87,19],[108,92],[97,97],[83,50],[85,111],[35,111],[37,50],[23,97],[12,92]]);
  path('#dca4ad',[[31,17],[46,12],[74,12],[89,17],[106,90],[95,94],[80,43],[82,108],[38,108],[40,43],[25,94],[14,90]]);
  path('#eed1d1',[[44,13],[56,15],[60,28],[64,15],[76,13],[66,35],[54,35]]);
  path('#b77f8c',[[60,31],[44,23],[41,35],[58,38],[48,57],[54,60],[62,39],[73,57],[78,52],[65,36],[79,31],[73,23]]);
  disc('#e5bdc2',61,34,4);line('#bc8792',[[61,42],[61,106]],.8);
  for(const y of [57,72,87,101])disc('#f4e6d6',61,y,1.4);
  rect('#bd8492',15,87,10,7);rect('#bd8492',95,87,10,7);
 }),
 boutiqueGarment('Geometric sweatshirt','Soft teal sweatshirt with a large magenta, cream, and navy geometric pattern.',({rect,path,line})=>{
  path('#c2c7c2',[[34,17],[49,13],[71,13],[86,17],[110,89],[97,96],[82,48],[84,111],[36,111],[38,48],[23,96],[10,89]]);
  path('#4c9996',[[33,14],[49,10],[53,18],[67,18],[71,10],[87,14],[108,88],[95,93],[80,44],[82,108],[38,108],[40,44],[25,93],[12,88]]);
  path('#b65c89',[[39,36],[80,46],[80,73],[39,64]]);
  path('#eedcc0',[[43,30],[75,78],[43,83]]);
  path('#2a465c',[[61,43],[78,67],[63,72],[48,48]]);
  for(const x of [46,51,56])line('#2a465c',[[x,88],[x+10,82],[x+16,89]],1.5);
  rect('#397876',38,101,44,7);rect('#397876',13,85,12,8);rect('#397876',95,85,12,8);
  line('#397876',[[49,12],[53,21],[67,21],[71,12]],3);
 }),
 boutiqueGarment('Belted cobalt dress','Structured shoulders, a fitted waist, and a contrasting cream belt.',({rect,path,disc,line})=>{
  path('#c7c7c8',[[40,17],[50,12],[70,12],[80,17],[99,45],[87,53],[76,35],[74,62],[88,112],[32,112],[46,62],[44,35],[33,53],[21,45]]);
  path('#496f9f',[[38,15],[50,10],[56,15],[64,15],[70,10],[82,15],[97,43],[85,49],[74,31],[71,60],[85,109],[35,109],[49,60],[46,31],[35,49],[23,43]]);
  path('#d7dccc',[[49,11],[58,15],[60,29],[62,15],[71,11],[65,33],[55,33]]);
  rect('#e9dbb6',48,57,25,5);rect('#aa8355',57,56,8,7);rect('#eee0bd',59,58,4,3);
  line('#345780',[[50,68],[43,106]],1);line('#345780',[[61,66],[61,107]],1);line('#345780',[[70,68],[78,106]],1);
  for(const y of [39,47,54])disc('#ebd6a8',60,y,1.2);
 }),
 boutiqueGarment('Ivory cropped jacket','A boxy boutique jacket with broad lapels and gold-tone buttons.',({rect,path,disc,line})=>{
  path('#ccc8c0',[[34,19],[47,14],[73,14],[86,19],[104,96],[93,99],[78,47],[81,110],[39,110],[42,47],[27,99],[16,96]]);
  path('#e2d8bd',[[32,16],[47,11],[73,11],[88,16],[102,94],[91,97],[76,43],[79,106],[41,106],[44,43],[29,97],[18,94]]);
  path('#433e51',[[50,15],[70,15],[66,90],[54,90]]);
  path('#f6efdc',[[47,11],[59,37],[52,49],[43,30],[47,27],[42,21]]);
  path('#f6efdc',[[73,11],[61,37],[68,49],[77,30],[73,27],[78,21]]);
  path('#eee5cf',[[43,49],[55,48],[60,60],[61,104],[41,106]]);
  for(const y of [62,77,92])disc('#ab844c',65,y,2);
  rect('#c9ba9a',44,79,11,2);rect('#c9ba9a',69,79,7,2);
  line('#c8b997',[[42,102],[78,102]],.8);
 })
];
