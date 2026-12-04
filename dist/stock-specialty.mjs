// These jackets and catalog illustrations are drawn for the walkthrough.
function specialtyArt(paint){
 return (g,w,h)=>{
  g.save();g.scale(w/120,h/120);
  const rect=(color,x,y,ww,hh)=>{g.fillStyle=color;g.fillRect(x,y,ww,hh)};
  const path=(color,points)=>{g.beginPath();points.forEach(([x,y],i)=>i?g.lineTo(x,y):g.moveTo(x,y));g.closePath();g.fillStyle=color;g.fill()};
  const disc=(color,x,y,r)=>{g.beginPath();g.arc(x,y,r,0,2*Math.PI);g.fillStyle=color;g.fill()};
  const type=(word,x,y,px,color,face='bold')=>{g.fillStyle=color;g.textAlign='center';g.textBaseline='middle';g.font=face+' '+px+'px sans-serif';g.fillText(word,x,y,111)};
  paint({g,rect,path,disc,type});g.restore();
 };
}
const specialtyLP=[.315,.315,.009];
const specialtyAlbums=[
 album('Prince and the Revolution','Purple Rain',1984,({rect,path,disc,type})=>{
  rect('#35225b',0,0,120,120);rect('#593881',7,28,106,79);
  for(let i=0;i<18;i++){const x=(i*31)%112,y=32+i%5*9;path('#9f72c5',[[x,y],[x+2,y],[x-6,y+15]])}
  disc('#d9bbec',92,49,14);path('#39305f',[[0,101],[24,72],[39,84],[72,64],[120,95],[120,112],[0,112]]);
  for(const x of [38,84]){disc('#191829',x,91,12);disc('#ac94bf',x,91,7);disc('#29203d',x,91,4)}
  path('#774db3',[[27,85],[45,76],[55,80],[64,69],[76,68],[86,86],[76,89],[66,78],[57,92],[36,92]]);
  path('#dbc9df',[[74,73],[82,61],[85,62],[79,75]]);type('PRINCE',60,14,16,'#fff2da');type('Purple Rain',60,106,18,'#e3befb','italic bold');
 }),
 album('Daryl Hall & John Oates','H2O',1982,({g,rect,disc,type})=>{
  rect('#142e43',0,0,120,120);
  const blue=g.createLinearGradient(0,25,0,120);blue.addColorStop(0,'#163d52');blue.addColorStop(1,'#42798b');rect(blue,0,34,120,86);
  g.strokeStyle='#6fadb6';g.lineWidth=1.15;
  for(let i=0;i<4;i++){g.beginPath();g.ellipse(60,96,15+i*17,2+i*2.5,0,0,2*Math.PI);g.stroke()}
  g.fillStyle='#88c9d2';g.beginPath();g.moveTo(61,37);g.bezierCurveTo(54,52,38,65,38,77);g.bezierCurveTo(38,102,82,101,82,77);g.bezierCurveTo(82,65,69,53,61,37);g.fill();
  g.fillStyle='#40849a';g.beginPath();g.moveTo(63,51);g.bezierCurveTo(82,76,78,88,66,90);g.bezierCurveTo(77,78,66,62,63,51);g.fill();
  disc('#d9f2ec',47,73,3);type('H₂O',60,77,37,'#102b44','italic bold');
  type('DARYL HALL',60,10,16,'#f8f1d8');type('& JOHN OATES',60,25,15,'#f8f1d8');rect('#ed5947',11,33,98,2);
 }),
 album('Luther Vandross','Never Too Much',1981,({g,rect,path,disc,type})=>{
  rect('#432839',0,0,120,120);const light=g.createRadialGradient(58,57,6,58,57,55);
  light.addColorStop(0,'#ddb47c');light.addColorStop(.79,'#975757');light.addColorStop(1,'#603341');rect(light,6,31,108,69);
  // A profile at a studio microphone, cut in warm ink and paper tones.
  path('#342334',[[19,102],[30,85],[48,76],[51,68],[45,62],[44,50],[48,43],[59,39],[68,43],[71,49],[71,54],[77,59],[73,62],[72,70],[66,74],[63,82],[77,88],[83,101]]);
  g.fillStyle='#744a40';g.beginPath();g.moveTo(53,48);g.quadraticCurveTo(61,44,70,49);g.lineTo(70,55);g.lineTo(76,59);g.lineTo(71,61);g.lineTo(70,67);g.quadraticCurveTo(65,73,60,68);g.lineTo(56,57);g.fill();
  disc('#5e3840',52,56,4);path('#bb8166',[[65,61],[69,60],[72,61],[68,62]]);
  path('#edc593',[[49,78],[59,82],[64,77],[69,86],[59,93]]);path('#643b3f',[[43,79],[50,76],[57,99],[49,91]]);
  g.save();g.translate(84,65);g.rotate(.53);rect('#422a38',-2,1,4,30);
  rect('#d1b1a1',-2,0,4,13);g.fillStyle='#54414d';g.beginPath();g.ellipse(0,-1,4.2,5.4,0,0,Math.PI*2);g.fill();for(let i=-2;i<=2;i+=2)rect('#ceaba1',-3,i-1,6,.7);g.restore();
  type('LUTHER',60,11,20,'#f7ddb0');type('VANDROSS',60,25,13,'#f7ddb0');rect('#d6a77e',21,35,78,.8);
  rect('#442737',0,99,120,21);type('Never Too Much',60,109,14,'#f9d9a4','italic bold');
 }),
 album('Huey Lewis and the News','Sports',1983,({g,rect,path,disc,type})=>{
  rect('#162624',0,0,120,120);rect('#384737',2,38,116,60);
  for(let i=0;i<5;i++)rect(i%2?'#3c4334':'#4e4737',3+i*24,38,22,59);
  rect('#694e34',0,66,120,4);rect('#cda465',0,67,120,1);
  // The pool-room motif reads even where jackets are only a few pixels wide.
  path('#221e22',[[-7,106],[27,63],[89,63],[128,96],[128,122],[-7,122]]);
  path('#c08d51',[[-6,103],[28,64],[90,64],[124,95],[124,103],[0,117]]);
  path('#39857a',[[0,101],[30,67],[89,67],[117,94]]);
  path('#e2c38b',[[14,102],[86,73],[87,73],[16,104]]);
  for(const [x,y,c] of [[63,78,'#e4b341'],[68,79,'#a45148'],[65,82,'#1c272a'],[30,92,'#faf1cf']]){disc(c,x,y,2.7);disc('#f8e8ce',x-1,y-.7,.55)}
  rect('#ae966d',63,34,1.3,6);path('#1b5449',[[56,41],[70,41],[79,49],[47,49]]);
  path('#eed58b',[[47,49],[79,49],[74,51],[51,51]]);
  type('HUEY LEWIS',60,12,18,'#e9d4ab');type('AND THE NEWS',60,28,12,'#efe6d1');
  rect('#a74238',0,102,120,18);type('SPORTS',60,111,20,'#fff0cf','italic bold');
 }),
 album('René & Angela','Street Called Desire',1985,({g,rect,path,disc,type})=>{
  rect('#172941',0,0,120,120);
  const dusk=g.createLinearGradient(0,18,0,86);dusk.addColorStop(0,'#24334c');dusk.addColorStop(1,'#9e596b');rect(dusk,0,24,120,70);
  disc('#d8948b',85,49,16);
  path('#243047',[[0,35],[15,38],[15,47],[31,51],[31,59],[45,63],[45,70],[56,72],[61,77],[0,96]]);
  path('#34283a',[[120,37],[108,39],[108,47],[98,49],[96,58],[84,60],[84,68],[71,71],[66,77],[120,94]]);
  const road=g.createLinearGradient(0,74,0,103);road.addColorStop(0,'#be8078');road.addColorStop(1,'#44364c');path(road,[[59,74],[67,74],[120,100],[0,100]]);
  for(const [x,y] of [[6,48],[13,50],[20,55],[24,57],[104,54],[112,51],[90,64]])rect('#f0bc86',x,y,2,4);
  path('#fcd8ae',[[62,78],[63,78],[62,83],[60,83]]);path('#f1b19d',[[59,89],[61,89],[59,98],[55,98]]);
  rect('#e7ad90',17,58,1.6,30);path('#24544e',[[7,54],[31,58],[31,64],[7,60]]);path('#e9bd9f',[[9,56],[28,59],[28,60],[9,57]]);
  type('RENÉ & ANGELA',60,13,14,'#ffdfc1');rect('#db9187',13,25,94,1.4);
  rect('#263147',0,97,120,23);type('Street Called Desire',60,108,13,'#ffc8af','italic bold');
 })
];
// Original illustrated jackets for the Sam Goody listening and browsing racks.
function album(artist,name,year,paint){
 return {name,artist,detail:artist+' · LP · '+year,size:specialtyLP,art:specialtyArt(paint)};
}
specialtyAlbums.push(
 album('Jodeci','Forever My Lady',1991,({g,rect,path,disc,type})=>{
  rect('#192536',0,0,120,120);
  const dusk=g.createLinearGradient(0,29,0,91);
  dusk.addColorStop(0,'#9ba8b5');dusk.addColorStop(1,'#d4a68f');rect(dusk,5,30,110,62);
  path('#59606a',[[5,63],[15,63],[15,49],[28,49],[28,58],[40,58],[40,44],[49,44],[49,53],[62,53],[62,40],[78,40],[78,48],[95,48],[95,55],[108,55],[108,46],[115,46],[115,91],[5,91]]);
  for(const [x,y] of [[18,54],[24,54],[44,49],[67,46],[73,46],[84,53],[103,59]])rect('#e3be9f',x,y,2,4);
  for(const [x,y,shade,coat] of [[20,59,'#825540','#eee9d8'],[46,55,'#98684c','#dae0dd'],[73,58,'#754d3e','#f9ebe0'],[99,56,'#986953','#d8e1e4']]){
   path('#2c3542',[[x-10,y+43],[x-5,y+13],[x+5,y+13],[x+11,y+43]]);
   path(coat,[[x-13,y+19],[x-5,y+12],[x,y+16],[x+5,y+12],[x+13,y+18],[x+16,y+36],[x+7,y+35],[x+7,y+43],[x-7,y+43],[x-8,y+34],[x-15,y+36]]);
   path('#75828b',[[x-5,y+13],[x,y+17],[x+5,y+13],[x+1,y+24]]);
   disc(shade,x,y+5,7);path('#262832',[[x-8,y+4],[x-5,y-4],[x+5,y-4],[x+7,y+1],[x+9,y+3]]);
   rect('#272d3c',x-5,y+4,10,2);
  }
  rect('#182535',0,96,120,24);type('JODECI',60,15,28,'#f0e9d9');type('Forever My Lady',60,108,14,'#efbf9e','italic bold');
 }),
 album('Whitney Houston','Whitney',1987,({rect,path,disc,type})=>{
  rect('#eaaeb0',0,0,120,120);
  path('#db5369',[[0,17],[61,27],[40,48],[0,41]]);path('#9ed6d4',[[74,23],[120,0],[120,53],[91,58]]);
  path('#f2c478',[[0,88],[120,44],[120,76],[0,109]]);
  path('#853744',[[31,101],[47,83],[60,76],[65,62],[80,58],[89,77],[84,91],[99,101]]);
  for(const [x,y,r] of [[56,44,9],[63,37,10],[74,38,10],[81,45,11],[84,54,10],[80,62,8],[61,55,12],[54,52,7]])disc('#352e34',x,y,r);
  path('#aa6953',[[59,44],[68,42],[73,45],[73,51],[79,55],[76,57],[79,59],[75,63],[70,66],[67,72],[72,77],[56,84],[52,81],[61,69],[59,60],[55,55]]);
  path('#f9dfbe',[[69,56],[75,56],[74,58],[70,58]]);disc('#fbe7a7',59,60,2.1);
  path('#ed835f',[[33,101],[44,87],[52,81],[64,85],[70,79],[85,92],[100,103]]);
  path('#e5dfcf',[[81,68],[84,65],[105,81],[102,84]]);disc('#475255',80,65,4.2);
  type('WHITNEY HOUSTON',60,13,12,'#382e38');rect('#b33654',0,99,120,21);
  type('Whitney',60,107,23,'#fff0dc','italic bold');
 }),
 album('Janet Jackson','Control',1986,({g,rect,path,disc,type})=>{
  rect('#181d24',0,0,120,120);
  path('#ed494e',[[7,33],[82,22],[120,30],[120,86],[18,95]]);
  path('#ab253f',[[13,70],[103,32],[120,30],[120,50],[15,89]]);
  g.save();g.translate(55,65);g.rotate(-.18);
  for(const [x,y] of [[-16,-9],[-10,-15],[-2,-16],[6,-13],[8,-6],[-17,-1],[-10,2]])disc('#211e29',x,y,7);
  path('#b57b60',[[-9,-11],[1,-10],[4,-5],[4,-1],[8,2],[5,4],[5,8],[1,11],[-1,16],[-10,14],[-7,7],[-12,2]]);
  path('#25202c',[[-24,29],[-20,18],[-10,12],[-3,15],[1,12],[12,16],[20,22],[33,10],[38,14],[24,34],[14,35],[7,29],[6,40],[-22,40]]);
  path('#b57b60',[[31,12],[33,7],[38,4],[47,2],[46,4],[40,7],[43,9],[37,15]]);
  for(const [x,y] of [[-16,24],[-6,20],[-18,30],[-8,26]])disc('#e4bf87',x,y,1.1);
  g.restore();
  rect('#191b21',0,92,120,28);type('JANET JACKSON',60,12,14,'#f6f0df');
  type('CONTROL',60,105,23,'#f06262','italic bold');
 }),
 album('Lionel Richie','Can’t Slow Down',1983,({g,rect,path,type})=>{
  rect('#da9a4e',0,0,120,120);
  const glow=g.createLinearGradient(0,25,105,100);glow.addColorStop(0,'#f3cc8b');glow.addColorStop(1,'#9f5136');rect(glow,5,26,110,67);
  for(let i=0;i<5;i++)path('#f1c280',[[5,52+i*7],[44+i*7,35],[45+i*7,36],[5,54+i*7]]);
  g.save();g.translate(63,61);g.rotate(-.38);
  rect('#342826',-41,-15,82,36);rect('#e6d3aa',-38,-12,76,25);
  for(let i=1;i<12;i++)rect('#493731',-38+i*6.3,-12,.8,25);
  for(const i of [1,2,4,5,6,8,9,11])rect('#322c2a',-40+i*6.3,-12,3.9,15);
  rect('#a46437',-41,15,82,2);g.restore();
  rect('#654331',0,95,120,25);type('LIONEL RICHIE',60,13,14,'#3d2c2c');type('Can’t Slow Down',60,107,14,'#ffdf99','italic bold');
 }),
 album('Keith Sweat','Make It Last Forever',1987,({g,rect,path,disc,type})=>{
  rect('#283537',0,0,120,120);rect('#6a8472',6,31,108,61);
  rect('#374d45',11,37,98,47);rect('#c9a16a',14,41,92,24);
  for(const x of [36,83]){
   g.strokeStyle='#5b5440';
   for(let i=0;i<11;i++){
    const a=(211+i*11.8)*Math.PI/180;
    g.lineWidth=1;g.beginPath();g.moveTo(x+Math.cos(a)*16,64+Math.sin(a)*16);g.lineTo(x+Math.cos(a)*19,64+Math.sin(a)*19);g.stroke();
   }
   path('#a33e36',[[x-1,64],[x+1,64],[x+10,47]]);disc('#3c443b',x,64,2);
  }
  rect('#2e463d',14,65,92,4);
  for(let i=0;i<6;i++)rect(i===4?'#bd6148':'#869783',18+i*10,74,7,4);
  disc('#c5be9a',95,75,5);disc('#55685e',95,75,3);
  type('KEITH SWEAT',60,15,16,'#f2d5a2');type('MAKE IT LAST',60,99,12,'#f1e1bb');type('FOREVER',60,112,15,'#dfaa78');
 }),
 album('Michael Jackson','Thriller',1982,({g,rect,path,disc,type})=>{
  rect('#172039',0,0,120,120);
  const night=g.createRadialGradient(77,47,2,77,47,60);
  night.addColorStop(0,'#73839b');night.addColorStop(1,'#172039');rect(night,0,25,120,75);
  disc('#f2ddac',85,50,18);disc('#d3c8a6',90,45,3);disc('#d3c8a6',77,54,2);
  path('#18243a',[[0,74],[17,66],[35,72],[52,61],[75,72],[94,64],[120,68],[120,98],[0,98]]);
  path('#cc473c',[[21,95],[29,79],[44,69],[50,67],[59,76],[67,66],[82,70],[92,83],[101,97]]);
  path('#472a37',[[43,70],[58,80],[69,68],[74,70],[58,89],[38,74]]);
  path('#2a2834',[[50,65],[55,60],[51,53],[52,47],[59,44],[64,46],[65,52],[70,55],[67,57],[67,62],[61,65],[60,72]]);
  for(const [x,y,r] of [[54,45,5],[57,41,5],[64,42,4],[51,50,4],[52,57,3],[65,46,3]])disc('#202432',x,y,r);
  path('#f07c54',[[28,81],[32,79],[24,94],[22,94]]);rect('#161d30',0,97,120,23);
  type('MICHAEL JACKSON',60,12,12,'#efe0bb');type('Thriller',60,107,24,'#f78b68','italic bold');
 }),
 album('Anita Baker','Rapture',1986,({g,rect,path,disc,type})=>{
  rect('#3d2741',0,0,120,120);
  const pool=g.createRadialGradient(59,62,4,59,62,49);pool.addColorStop(0,'#cb97a0');pool.addColorStop(1,'#422d46');rect(pool,8,30,104,65);
  for(const x of [8,13,20,94,102,107])rect('#67455a',x,30,2,66);
  path('#e9c4a4',[[47,96],[50,64],[54,64],[51,96]]);path('#633b4c',[[52,92],[55,65],[57,65],[55,92]]);
  g.save();g.translate(55,54);g.rotate(.28);rect('#433343',-9,-10,18,25);
  rect('#d8af9f',-10,-5,20,12);disc('#d8af9f',0,-5,10);disc('#d8af9f',0,6,10);
  for(let y=-8;y<=8;y+=4)rect('#765161',-7,y,14,1.8);rect('#e6c7ac',-1,-10,2,22);g.restore();
  disc('#e9c29a',81,43,2);disc('#dba88e',89,54,1);type('ANITA BAKER',60,14,15,'#f3d9bd');type('Rapture',60,105,21,'#f7d3b9','italic bold');
 }),
 album('Sade','Diamond Life',1984,({rect,path,type})=>{
  rect('#183333',0,0,120,120);rect('#a88b59',8,26,104,68);rect('#183638',9.5,27.5,101,65);
  path('#8cc4b5',[[24,52],[40,37],[80,37],[97,52],[61,87]]);
  path('#d6dcad',[[24,52],[40,37],[48,53]]);path('#60968c',[[40,37],[59,38],[48,53]]);
  path('#aed3bb',[[48,53],[59,38],[73,53]]);path('#e5d3a0',[[59,38],[80,37],[73,53]]);
  path('#517e7c',[[80,37],[97,52],[73,53]]);path('#3b706d',[[24,52],[48,53],[61,87]]);
  path('#82b7a8',[[48,53],[73,53],[61,87]]);path('#56918e',[[73,53],[97,52],[61,87]]);
  type('SADE',60,14,21,'#ddc593');type('Diamond Life',60,107,16,'#e9d8af','italic bold');
 }),
 album('Marvin Gaye','What’s Going On',1971,({rect,path,disc,type})=>{
  rect('#e8d6a4',0,0,120,120);rect('#78a3a0',6,28,108,66);disc('#ecbd76',82,48,14);
  path('#527577',[[6,68],[21,60],[39,63],[49,56],[67,62],[86,55],[114,60],[114,94],[6,94]]);
  rect('#343f47',24,53,2,27);path('#cf895d',[[16,46],[36,42],[38,53],[18,57]]);
  rect('#413f41',69,51,2,24);path('#d6c893',[[59,40],[80,43],[78,53],[57,51]]);
  for(const [x,y,r,color] of [[13,74,4,'#835e4d'],[26,70,5,'#a07b59'],[40,75,4,'#73534b'],[52,68,6,'#b88963'],[72,76,5,'#98644f'],[85,73,4,'#71544b'],[97,68,5,'#9d7859'],[109,74,4,'#705246']]){
   disc(color,x,y,r);path('#394e50',[[x-r-3,94],[x-r-2,y+9],[x-2,y+r],[x+1,y+r],[x+r+3,y+9],[x+r+6,94]]);
  }
  type('MARVIN GAYE',60,14,16,'#343e3c');type('What’s Going On',60,107,14,'#544739','italic bold');
 })
);
function specialtyComputer(name,detail,kind,w,h,d){
 const pocket=kind===2,color=kind===0,lcd=!color,body=color?'#aaada9':pocket?'#a5a9a2':'#d6d2bc';
 return {name,detail,size:[w,h,d],art:specialtyArt(({rect,type})=>{
  rect('#eadfc9',0,0,120,120);rect('#a83a36',0,0,120,19);type('Radio Shack',60,10,11,'#fff3d1');
  rect(body,10,28,100,57);rect('#333638',15,35,90,43);
  if(lcd)rect('#85946f',19,37,67,kind===2?8:13);
  for(let r=0;r<4;r++)for(let k=0;k<13;k++)rect(color?'#82847d':'#d1d0bc',19+k*6.2,52+r*5.7,4.7,3.5);
  type(name.replace('TRS-80 ',''),60,99,13,'#28363a');type('TRS-80',60,113,8,'#93443b');
 }),model({box}){
  const b=(x,y,z,ww,hh,dd,c)=>box(x*w,y*h,z*d,ww*w,hh*h,dd*d,c);
  b(0,.4,0,1,.8,1,body);b(0,.81,lcd?.12:0,.92,.03,lcd?.62:.75,'#303238');
  if(lcd){b(-.06,.82,-.29,.72,.045,kind===2?.16:.25,'#303631');b(-.06,.86,-.29,.65,.04,kind===2?.11:.19,'#929d79')}
  else{
   for(let i=0;i<4;i++)b(-.41+i*.032,.82,-.43,.028,.035,.041,['#b43d41','#dfaa53','#6b9b64','#538db5'][i]);
   for(let i=0;i<11;i++)b(.08+i*.028,.82,-.43,.012,.035,.065,'#535653');
  }
  const rows=kind===2?4:5,cols=color?13:14;
  for(let r=0;r<rows;r++)for(let k=0;k<cols;k++){
   if(r===rows-1 && k>3 && k<10)continue;
   b(r===rows-1&&k===3?-.01:(k-(cols-1)/2)*.063,.91,(lcd?-.10:-.27)+r*(lcd?.10:.13),r===rows-1&&k===3?.43:.053,.16,.072,color?'#494849':pocket?'#e5ddc4':'#454644');
  }
 }};
}
function specialtyGarment(name,detail,main,accent,style){
 const jeans=style==='jeans';
 return {name,detail,size:[.32,.37,.035],art:specialtyArt(({rect,path,disc,type})=>{
  rect('#ede4ce',0,0,120,120);
  if(jeans){
   path(main,[[30,17],[90,17],[86,101],[67,101],[59,55],[51,101],[32,101]]);
   rect(accent,31,20,58,2);rect('#394655',37,21,4,8);rect('#394655',80,21,4,8);
   path(accent,[[33,26],[49,26],[46,36],[35,38]]);rect('#c8a273',69,16,16,7);
  }else{
   path(main,[[44,19],[51,15],[69,15],[77,19],[94,25],[108,60],[92,67],[78,45],[80,99],[40,99],[42,45],[28,67],[12,60],[26,25]]);
   path(accent,[[45,18],[53,15],[60,21],[69,15],[77,18],[66,31],[60,24],[54,31]]);
   if(style==='tee'){
    disc(accent,60,50,12);for(let i=0;i<7;i++)rect('#132c42',44+i*4.5,45+(i*7)%16,4,22-(i*7)%16);
   }else if(style==='wind'||style==='track'){
    path(accent,[[20,40],[44,34],[69,52],[96,31],[101,42],[70,63],[42,45],[17,51]]);
    rect('#dedcc6',59,25,2,72);
   }else{
    rect(accent,59,25,2,72);for(const x of [44,65]){rect('#254257',x,35,12,12);path(accent,[[x,35],[x+12,35],[x+6,40]])}
    for(let i=0;i<5;i++)disc('#e6d9b8',60,39+i*11,1.2);
   }
  }
  type(name,60,111,10,'#293542');
 })};
}
export const specialtyStock={
 375:specialtyAlbums,
 380:[
  specialtyComputer('TRS-80 Color Computer','Home computer · 1980',0,.4,.084,.28),
  specialtyComputer('TRS-80 Model 100','Portable computer · 1983',1,.30,.05,.216),
  specialtyComputer('TRS-80 Pocket Computer','Pocket BASIC computer · 1980',2,.18,.018,.08)
 ],
 133:[
  specialtyGarment('Straight-leg jeans','Indigo denim','#395b7a','#c59c60','jeans'),
  specialtyGarment('Western snap shirt','Pearl snaps and pointed yoke','#6990a3','#d6c7a5','western'),
  specialtyGarment('Sherpa denim jacket','Fleece collar, stonewashed denim','#55738e','#e5d5b1','jacket')
 ],
 279:[
  specialtyGarment('Colorblock windbreaker','Nylon in teal and magenta','#377d82','#db527f','wind'),
  specialtyGarment('Track jacket','Black knit and electric-blue stripe','#2c303b','#638ccc','track'),
  specialtyGarment('City graphic tee','Screen-printed skyline','#272a38','#f3a454','tee')
 ]
};
