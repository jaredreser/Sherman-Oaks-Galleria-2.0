// Original, inexpensive vector drawings for the reconstructed animation office.
// Every picture and label shares this one 1024-square canvas texture.
export const animationAtlasRegions=Object.freeze({
 brand:{x:0,y:0,w:1024,h:192},
 looney:{x:0,y:192,w:512,h:384},
 batman:{x:512,y:192,w:512,h:256},
 batmanStudy:{x:512,y:448,w:256,h:128},
 acme:{x:0,y:576,w:256,h:192},
 bugs:{x:256,y:576,w:256,h:192},
 daffy:{x:512,y:576,w:256,h:192},
 animaniacs:{x:768,y:576,w:256,h:192},
 history:{x:0,y:768,w:512,h:256},
 process:{x:512,y:768,w:512,h:256}
});

function label(g,text,x,y,size=24,color='#243d50',weight='700'){
 g.fillStyle=color;g.font=`${weight} ${size}px Arial, Helvetica, sans-serif`;
 g.textAlign='center';g.textBaseline='middle';g.fillText(text,x,y);
}
function ellipse(g,x,y,rx,ry,color,rot=0){g.fillStyle=color;g.beginPath();g.ellipse(x,y,rx,ry,rot,0,Math.PI*2);g.fill();}
function path(g,points,color){g.fillStyle=color;g.beginPath();points.forEach(([x,y],i)=>i?g.lineTo(x,y):g.moveTo(x,y));g.closePath();g.fill();}
function bugs(g,x,y,s=1){
 g.save();g.translate(x,y);g.scale(s,s);
 ellipse(g,-22,-53,15,61,'#8d9b9e',-.15);ellipse(g,22,-53,15,61,'#8d9b9e',.14);
 ellipse(g,-22,-55,6,47,'#d8aca5',-.15);ellipse(g,22,-55,6,47,'#d8aca5',.14);
 ellipse(g,0,18,45,56,'#8d9b9e');ellipse(g,-16,5,15,27,'#fff6d9',-.09);ellipse(g,16,5,15,27,'#fff6d9',.09);
 ellipse(g,-13,11,4,12,'#253544');ellipse(g,13,11,4,12,'#253544');
 ellipse(g,-28,40,27,20,'#fff9df',-.14);ellipse(g,28,40,27,20,'#fff9df',.14);
 ellipse(g,0,30,10,7,'#c79592');path(g,[[-5,42],[5,42],[4,58],[-4,58]],'#fffef5');
 g.strokeStyle='#35424a';g.lineWidth=2;for(const side of[-1,1])for(const dy of[-5,3,11]){
  g.beginPath();g.moveTo(side*31,40+dy);g.lineTo(side*65,38+dy*1.5);g.stroke();
 }
 g.restore();
}
function daffy(g,x,y,s=1){
 g.save();g.translate(x,y);g.scale(s,s);
 ellipse(g,0,0,40,53,'#1e2930');path(g,[[-11,-43],[-5,-68],[3,-48],[12,-66],[14,-40]],'#1e2930');
 ellipse(g,-13,-9,12,24,'#fff9df');ellipse(g,12,-9,12,24,'#fff9df');
 ellipse(g,-10,-3,3.5,11,'#24313b');ellipse(g,10,-3,3.5,11,'#24313b');
 path(g,[[-34,9],[35,7],[59,22],[24,34],[-45,29]],'#f0a02a');
 g.strokeStyle='#8b5424';g.lineWidth=2;g.beginPath();g.moveTo(-36,23);g.quadraticCurveTo(10,29,49,22);g.stroke();
 ellipse(g,0,49,24,6,'#f8f4da');g.restore();
}
function shield(g,x,y,s=1){
 g.save();g.translate(x,y);g.scale(s,s);
 path(g,[[-58,-66],[58,-66],[65,-4],[46,43],[0,72],[-46,43],[-65,-4]],'#e1b957');
 path(g,[[-49,-57],[49,-57],[55,-5],[39,35],[0,59],[-39,35],[-55,-5]],'#235380');
 label(g,'WB',0,-1,60,'#efcf79','900');g.restore();
}
function bat(g,x,y,s=1,color='#101623'){
 g.save();g.translate(x,y);g.scale(s,s);
 path(g,[[-86,-20],[-52,-5],[-35,-18],[-18,-8],[-12,-28],[-6,-16],[6,-16],[12,-28],[18,-8],[35,-18],[52,-5],[86,-20],[69,13],[51,6],[39,25],[23,15],[0,42],[-23,15],[-39,25],[-51,6],[-69,13]],color);
 g.restore();
}
function brand(g,w,h){
 g.fillStyle='#173c5a';g.fillRect(0,0,w,h);g.fillStyle='#d7b765';g.fillRect(0,h-8,w,8);
 shield(g,97,89,.91);label(g,'WARNER BROS. ANIMATION',596,77,49,'#fff4d5','900');
 label(g,'SHERMAN OAKS  •  ANIMATION STUDIO',596,135,26,'#d9c686');
}
function looney(g,w,h){
 g.fillStyle='#a82d24';g.fillRect(0,0,w,h);
 for(let i=5;i>=0;i--)ellipse(g,w/2,h/2,280-i*34,236-i*28,i%2?'#d75a3f':'#9c3028');
 ellipse(g,w/2,182,111,116,'#173f64');shield(g,w/2,171,.78);
 bugs(g,104,218,.84);daffy(g,410,230,.95);
 label(g,'LOONEY TUNES',w/2,40,35,'#fff0c8','900');
 g.fillStyle='#f2e7cf';g.fillRect(36,317,w-72,44);
 label(g,'CHARACTERS START WITH A PENCIL',w/2,340,17,'#643c2b');
}
function batmanHead(g,x,y,s=1,profile=false){
 g.save();g.translate(x,y);g.scale(s,s);
 if(profile){
  path(g,[[-23,29],[-24,-18],[-26,-52],[-9,-29],[10,-28],[21,-17],[22,-5],[38,3],[23,9],[23,28],[8,39]],'#101722');
  path(g,[[22,9],[30,10],[26,17],[24,31],[8,39],[7,17]],'#d7b69b');
  path(g,[[7,-7],[24,-4],[17,1],[8,0]],'#fff8dd');
  path(g,[[-21,27],[-7,16],[-7,-24],[-17,-29]],'#293b53');
 }else{
  path(g,[[-23,17],[-25,-51],[-11,-30],[12,-30],[25,-51],[23,17],[14,34],[-14,34]],'#101722');
  path(g,[[-23,-16],[-13,-22],[-13,7],[-20,13]],'#2f4661');
  path(g,[[-16,9],[16,9],[13,28],[3,34],[-12,28]],'#d7b69b');
  path(g,[[-18,-5],[-4,-2],[-7,3],[-17,1]],'#fff8dd');
  path(g,[[18,-5],[4,-2],[7,3],[17,1]],'#fff8dd');
  g.strokeStyle='#6e4d44';g.lineWidth=1.5;g.beginPath();g.moveTo(-7,22);g.lineTo(8,22);g.stroke();
 }
 g.restore();
}
function batmanFigure(g,x,y,s=1){
 g.save();g.translate(x,y);g.scale(s,s);
 // Broad shoulders, a square jaw, white eyes and the yellow oval make the
 // character readable at game distance without another image or texture.
 path(g,[[-27,-47],[-62,-29],[-91,85],[-55,71],[-30,96],[0,78],[30,96],[55,71],[91,85],[62,-29],[27,-47]],'#0b101b');
 path(g,[[25,-39],[56,-27],[82,75],[52,62],[32,77],[17,58]],'#253851');
 path(g,[[-48,-28],[-26,-45],[26,-45],[48,-28],[33,17],[27,46],[-27,46],[-33,17]],'#8f9eaa');
 path(g,[[5,-38],[26,-45],[45,-28],[31,17],[27,46],[8,46]],'#62768b');
 path(g,[[-47,-27],[-59,18],[-47,38],[-35,30],[-34,-10]],'#8f9eaa');
 path(g,[[47,-27],[59,18],[47,38],[35,30],[34,-10]],'#62768b');
 path(g,[[-59,14],[-49,8],[-35,16],[-35,35],[-48,43],[-59,32]],'#101722');
 path(g,[[59,14],[49,8],[35,16],[35,35],[48,43],[59,32]],'#101722');
 path(g,[[-26,43],[0,45],[-7,85],[-29,85]],'#8f9eaa');
 path(g,[[0,45],[26,43],[29,85],[7,85]],'#62768b');
 path(g,[[-29,72],[-8,72],[-9,96],[-39,96],[-36,89]],'#101722');
 path(g,[[8,72],[29,72],[36,89],[39,96],[9,96]],'#101722');
 ellipse(g,0,-18,23,12,'#e0ba42');bat(g,0,-20,.235,'#101722');
 g.fillStyle='#d5aa3e';g.fillRect(-29,34,58,10);
 for(const bx of[-23,-10,10,23]){g.fillStyle='#f0d36b';g.fillRect(bx-3,35,6,8)}
 g.strokeStyle='#4f6278';g.lineWidth=1.4;g.beginPath();g.moveTo(-21,8);g.lineTo(-5,15);g.lineTo(6,15);g.lineTo(22,8);g.stroke();
 batmanHead(g,0,-64,.68);g.restore();
}
function batman(g,w,h){
 g.fillStyle='#922d32';g.fillRect(0,0,w,h);
 g.fillStyle='#ad4040';g.fillRect(0,10,w,98);
 ellipse(g,432,40,24,24,'#e9d4a4');bat(g,432,36,.22,'#303548');
 // An original tribute to the series' dark, angular Gotham backgrounds.
 for(const[x,width,height]of[[7,43,108],[57,34,130],[99,45,96],[152,30,151],[190,45,122],[243,31,89],[282,48,113],[339,39,142],[388,51,104],[447,56,122]]){
  const y=h-height;g.fillStyle=x%2?'#29354a':'#202c3d';g.fillRect(x,y,width,height);
  path(g,[[x,y],[x+width/2,y-16],[x+width,y]],'#354258');
  for(let yy=y+14;yy<h-8;yy+=18)for(let xx=x+8;xx<x+width-6;xx+=13){g.fillStyle='#ac925e';g.fillRect(xx,yy,3,6);}
 }
 batmanFigure(g,146,145,1.03);
 g.fillStyle='#101724';g.fillRect(242,78,257,65);
 label(g,'BATMAN',371,99,42,'#f5e2b8','900');
 label(g,'THE ANIMATED SERIES',371,129,17,'#f0c778');
 g.fillStyle='#101724';g.fillRect(265,182,225,51);
 label(g,'GOTHAM CITY',377,199,24,'#f5e2b8','900');
 label(g,'LIGHT DRAWN OUT OF DARKNESS',377,221,11,'#efc77b');
 g.fillStyle='#d6b66e';g.fillRect(0,0,w,4);g.fillRect(0,h-4,w,4);
}
function batmanStudy(g,w,h){
 g.fillStyle='#f2e8ce';g.fillRect(0,0,w,h);
 g.strokeStyle='#d6c9aa';g.lineWidth=1;
 for(const y of[34,66,99]){g.beginPath();g.moveTo(9,y);g.lineTo(w-9,y);g.stroke();}
 label(g,'BATMAN  •  CHARACTER MODEL SHEET',w/2,12,11,'#263b52','900');
 batmanFigure(g,46,74,.36);batmanHead(g,126,68,.70);batmanHead(g,204,68,.70,true);
 label(g,'CAPE & COSTUME',46,116,8,'#4b5561');
 label(g,'FRONT',126,108,8,'#4b5561');label(g,'PROFILE',204,108,8,'#4b5561');
}
function acme(g,w,h){
 g.fillStyle='#ddbb68';g.fillRect(0,0,w,h);g.strokeStyle='#77563b';g.lineWidth=7;g.strokeRect(8,8,w-16,h-16);
 label(g,'ACME',w/2,60,58,'#b23c29','900');label(g,'ANVIL CO.',w/2,112,27,'#313b3d','900');
 label(g,'HANDLE WITH CARTOON LOGIC',w/2,153,13,'#4a4537');
}
function sketch(g,w,h,character){
 g.fillStyle='#efeadb';g.fillRect(0,0,w,h);
 g.strokeStyle='#d4cbb8';g.lineWidth=1;for(let y=30;y<h;y+=22){g.beginPath();g.moveTo(12,y);g.lineTo(w-12,y);g.stroke();}
 label(g,character==='bugs'?'BUGS BUNNY':'DAFFY DUCK',w/2,19,20,'#35505a');
 if(character==='bugs')bugs(g,w/2,111,.55);else daffy(g,w/2,103,.8);
 label(g,'EXPRESSION STUDIES',w/2,174,12,'#4f6066');
}
function animaniacs(g,w,h){
 g.fillStyle='#6a2e58';g.fillRect(0,0,w,h);label(g,'ANIMANIACS',w/2,24,27,'#efd669','900');
 for(const[x,y,scale,accent]of[[60,112,.71,'#e8bc55'],[129,112,.8,'#6589ad'],[201,117,.65,'#d18ab7']]){
  ellipse(g,x-12,y-50,10*scale,37*scale,'#202735',-.12);ellipse(g,x+12,y-50,10*scale,37*scale,'#202735',.12);
  ellipse(g,x,y,27*scale,33*scale,'#202735');ellipse(g,x,y+1,23*scale,25*scale,'#fff1db');
  ellipse(g,x-7,y-5,3,6,'#2a2930');ellipse(g,x+7,y-5,3,6,'#2a2930');ellipse(g,x,y+5,6,5,'#d65c4f');
  g.fillStyle=accent;g.fillRect(x-21*scale,y+29*scale,42*scale,17*scale);
 }
 label(g,'YAKKO • WAKKO • DOT',w/2,170,14,'#fff1c9');
}
function history(g,w,h){
 g.fillStyle='#eee6d1';g.fillRect(0,0,w,h);label(g,'ANIMATION IN SHERMAN OAKS',w/2,29,25,'#23465c');
 const lines=[
  'Warner Bros. Animation once worked in the Galleria',
  'office tower, before moving to the old May Company',
  'building. This studio is a playful reconstruction,',
  'inspired by that connection to the Valley.',
  'The desks, drawings and cartoon props are imagined.'
 ];
 lines.forEach((s,i)=>label(g,s,w/2,76+i*29,18,'#354c53','400'));
 label(g,'LOOK AROUND. LEAVE THE ANVIL WHERE IT IS.',w/2,235,13,'#92513a');
}
function process(g,w,h){
 g.fillStyle='#e4dfcd';g.fillRect(0,0,w,h);label(g,'FROM PENCIL TO PICTURE',w/2,31,26,'#24465a');
 const captions=['STORY','DRAW','PAINT','CAMERA'];
 for(let i=0;i<4;i++){
  const x=22+i*124;g.strokeStyle='#70828b';g.lineWidth=2;g.strokeRect(x,68,100,118);
  if(i===0){for(let j=0;j<3;j++){g.strokeRect(x+10,80+j*31,80,23);g.beginPath();g.moveTo(x+15,99+j*31);g.lineTo(x+41,86+j*31);g.lineTo(x+77,99+j*31);g.stroke();}}
  if(i===1)bugs(g,x+50,137,.31);
  if(i===2){ellipse(g,x+50,126,32,42,'#aabd9e');for(const[dx,dy,c]of[[-12,-19,'#bc6653'],[13,-14,'#dcbd64'],[17,13,'#708faf'],[-13,16,'#749b7f']])ellipse(g,x+50+dx,126+dy,8,8,c);}
  if(i===3){g.fillStyle='#3e5058';g.fillRect(x+24,116,48,36);ellipse(g,x+35,103,14,14,'#3e5058');ellipse(g,x+62,103,14,14,'#3e5058');path(g,[[x+72,125],[x+91,114],[x+91,152],[x+72,143]],'#3e5058');}
  label(g,captions[i],x+50,211,18,'#23455b');
 }
}

export function createAnimationStudioCanvas(){
 const canvas=document.createElement('canvas');canvas.width=canvas.height=1024;
 const g=canvas.getContext('2d');
 const paint={brand,looney,batman,batmanStudy,acme,bugs:(g,w,h)=>sketch(g,w,h,'bugs'),daffy:(g,w,h)=>sketch(g,w,h,'daffy'),animaniacs,history,process};
 for(const[key,r]of Object.entries(animationAtlasRegions)){
  g.save();g.translate(r.x,r.y);g.beginPath();g.rect(0,0,r.w,r.h);g.clip();paint[key](g,r.w,r.h);g.restore();
 }
 return canvas;
}
