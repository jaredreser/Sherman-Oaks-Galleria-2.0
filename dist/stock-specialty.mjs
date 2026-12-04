// These jackets and catalog illustrations are drawn for the walkthrough.
function specialtyArt(paint){
 return (g,w,h)=>{
  g.save();g.scale(w/120,h/120);
  const rect=(color,x,y,ww,hh)=>{g.fillStyle=color;g.fillRect(x,y,ww,hh)};
  const path=(color,points)=>{g.beginPath();points.forEach(([x,y],i)=>i?g.lineTo(x,y):g.moveTo(x,y));g.closePath();g.fillStyle=color;g.fill()};
  const disc=(color,x,y,r)=>{g.beginPath();g.arc(x,y,r,0,2*Math.PI);g.fillStyle=color;g.fill()};
  const type=(word,x,y,px,color,face='bold')=>{g.fillStyle=color;g.textAlign='center';g.textBaseline='middle';g.font=face+' '+px+'px sans-serif';g.fillText(word,x,y,111)};
  paint({rect,path,disc,type});g.restore();
 };
}
const specialtyLP=[.315,.315,.009];
const specialtyAlbums=[
 {name:'Purple Rain',detail:'Prince and the Revolution · LP · 1984',size:specialtyLP,art:specialtyArt(({rect,path,disc,type})=>{
  rect('#35225b',0,0,120,120);rect('#593881',7,28,106,79);
  for(let i=0;i<18;i++){const x=(i*31)%112,y=32+i%5*9;path('#9f72c5',[[x,y],[x+2,y],[x-6,y+15]])}
  disc('#d9bbec',92,49,14);path('#39305f',[[0,101],[24,72],[39,84],[72,64],[120,95],[120,112],[0,112]]);
  for(const x of [38,84]){disc('#191829',x,91,12);disc('#ac94bf',x,91,7);disc('#29203d',x,91,4)}
  path('#774db3',[[27,85],[45,76],[55,80],[64,69],[76,68],[86,86],[76,89],[66,78],[57,92],[36,92]]);
  path('#dbc9df',[[74,73],[82,61],[85,62],[79,75]]);type('PRINCE',60,14,16,'#fff2da');type('Purple Rain',60,106,18,'#e3befb','italic bold');
 })},
 {name:'Rio',detail:'Duran Duran · LP · 1982',size:specialtyLP,art:specialtyArt(({rect,path,disc,type})=>{
  rect('#aa216c',0,0,120,120);rect('#175e83',0,72,120,48);
  path('#182349',[[4,96],[23,51],[44,35],[82,35],[98,53],[87,74],[112,103],[74,88],[58,109],[31,83]]);
  path('#f6b6a0',[[35,59],[65,43],[83,49],[78,71],[65,87],[50,82],[40,72]]);path('#1b2245',[[58,62],[69,56],[75,58],[66,60]]);
  path('#da395d',[[56,72],[70,69],[63,76]]);disc('#e7c65f',79,75,4);
  type('DURAN DURAN',60,17,15,'#fff0c8');type('RIO',96,105,22,'#ffe475','italic bold');
 })},
 {name:'Violator',detail:'Depeche Mode · LP · 1990',size:specialtyLP,art:specialtyArt(({rect,path,disc,type})=>{
  rect('#17191e',0,0,120,120);path('#3d8662',[[17,106],[59,69],[78,47],[80,49],[62,73],[18,110]]);
  path('#498c66',[[49,80],[39,59],[47,62],[53,76]]);path('#548b70',[[60,70],[73,65],[84,66],[74,73]]);
  for(const [x,y,r,c] of [[77,48,11,'#b41934'],[86,41,10,'#db3343'],[78,37,9,'#ec4a4c'],[69,42,7,'#c02739'],[78,43,5,'#8a1830']])disc(c,x,y,r);
  type('DEPECHE MODE',60,13,11,'#e5dfd2');type('violator',91,102,14,'#df3b47','italic');
 })}
];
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
