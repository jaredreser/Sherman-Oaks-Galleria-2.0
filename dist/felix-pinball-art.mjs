import {pinballTable} from './felix-pinball-plan.mjs';

// Original cartoon artwork shared by the playable table and its physical
// cabinet. The yellow patterned bag follows the classic character design.
// Reference: Smithsonian Cooper Hewitt, Determined Productions: Felix the Cat,
// collection object2000-26-167. No external image or sprite is loaded.
const ink='#17252a',cream='#fff3ce',gold='#efb92f',red='#c4463d',teal='#327575';
function ellipse(g,x,y,rx,ry,color){g.fillStyle=color;g.beginPath();g.ellipse(x,y,rx,ry,0,0,Math.PI*2);g.fill()}
function line(g,points,color,width){
 g.strokeStyle=color;g.lineWidth=width;g.beginPath();points.forEach((p,i)=>i?g.lineTo(...p):g.moveTo(...p));g.stroke();
}
function polygon(g,points,color){g.fillStyle=color;g.beginPath();points.forEach((p,i)=>i?g.lineTo(...p):g.moveTo(...p));g.closePath();g.fill()}
function star(g,x,y,r,color){
 const p=[];for(let i=0;i<10;i++){const a=-Math.PI/2+i*Math.PI/5,rr=i%2?r*.42:r;p.push([x+Math.cos(a)*rr,y+Math.sin(a)*rr])}polygon(g,p,color);
}
function magicBag(g,x,y,size){
 g.save();g.translate(x,y);g.scale(size/100,size/100);
 g.lineWidth=5;g.strokeStyle=ink;g.lineJoin='round';g.fillStyle=gold;
 g.beginPath();g.moveTo(-45,-19);g.quadraticCurveTo(-42,-32,-29,-32);g.lineTo(29,-32);g.quadraticCurveTo(42,-32,45,-19);g.lineTo(48,25);g.quadraticCurveTo(46,36,34,36);g.lineTo(-34,36);g.quadraticCurveTo(-47,36,-48,25);g.closePath();g.fill();g.stroke();
 g.beginPath();g.moveTo(-15,-32);g.lineTo(-13,-47);g.quadraticCurveTo(0,-56,13,-47);g.lineTo(15,-32);g.stroke();
 g.strokeStyle='#8a631d';g.lineWidth=2;g.beginPath();g.moveTo(-42,-15);g.lineTo(41,-15);g.stroke();
 for(const [xx,yy] of [[-28,0],[0,2],[28,0],[-15,23],[16,23]]){
  line(g,[[xx-4,yy-4],[xx+4,yy+4]],ink,3);line(g,[[xx-4,yy+4],[xx+4,yy-4]],ink,3);
 }
 ellipse(g,0,-15,5,5,red);g.restore();
}

// A complete silhouette, oversized oval eyes, triangular ears and curved tail
// keep the small illustration readable both on glass and in the arcade view.
export function drawFelix(g,x,y,size){
 g.save();g.translate(x,y);g.scale(size/150,size/150);g.lineCap='round';g.lineJoin='round';
 g.strokeStyle=ink;g.lineWidth=15;g.beginPath();g.moveTo(29,45);g.bezierCurveTo(77,67,97,30,74,20);g.bezierCurveTo(62,15,59,29,70,31);g.stroke();
 ellipse(g,0,42,30,42,ink);ellipse(g,-22,77,23,12,ink);ellipse(g,22,77,23,12,ink);
 line(g,[[-17,25],[-40,47],[-48,37]],ink,12);line(g,[[20,24],[41,39],[51,19]],ink,12);
 ellipse(g,-49,36,10,10,ink);ellipse(g,52,18,10,10,ink);
 polygon(g,[[-43,-24],[-46,-76],[-11,-47]],ink);polygon(g,[[14,-48],[48,-75],[46,-18]],ink);
 ellipse(g,0,-20,53,43,ink);
 ellipse(g,-18,-30,20,29,'#fffdf0');ellipse(g,18,-30,20,29,'#fffdf0');
 ellipse(g,-11,-24,7.5,18,ink);ellipse(g,25,-24,7.5,18,ink);
 ellipse(g,-13,-31,2.4,5,'#fffdf0');ellipse(g,23,-31,2.4,5,'#fffdf0');
 ellipse(g,0,3,39,22,'#fffdf0');ellipse(g,-22,0,18,16,'#fffdf0');ellipse(g,22,0,18,16,'#fffdf0');
 ellipse(g,0,-5,10,7.5,ink);
 g.strokeStyle=ink;g.lineWidth=3.4;g.beginPath();g.moveTo(-27,4);g.quadraticCurveTo(0,30,28,3);g.stroke();
 g.beginPath();g.moveTo(-27,4);g.lineTo(-31,0);g.moveTo(28,3);g.lineTo(31,-1);g.stroke();
 line(g,[[-37,-1],[-58,-5]],ink,2.5);line(g,[[-37,5],[-58,8]],ink,2.5);
 line(g,[[38,-1],[57,-6]],ink,2.5);line(g,[[39,5],[59,8]],ink,2.5);
 g.restore();
}

export function felixBackglass(canvas){
 const g=canvas.getContext('2d'),W=720,H=360;
 g.save();g.scale(canvas.width/W,canvas.height/H);
 g.fillStyle=cream;g.fillRect(0,0,W,H);
 g.fillStyle=teal;g.fillRect(0,0,W,20);g.fillRect(0,H-24,W,24);
 g.fillStyle=gold;g.fillRect(0,22,W,8);g.fillRect(0,H-34,W,8);
 for(let i=0;i<10;i++){const x=25+i*75;star(g,x,58+(i%2)*210,9,i%2?red:gold)}
 drawFelix(g,150,196,202);magicBag(g,291,258,86);
 g.textAlign='center';g.textBaseline='middle';
 g.font='900 84px Georgia, serif';g.fillStyle=ink;g.fillText('FELIX',480,98,420);
 g.font='bold 33px Georgia, serif';g.fillStyle=red;g.fillText('THE CAT',482,158,340);
 g.fillStyle=ink;g.fillRect(335,198,325,2);
 g.font='bold 25px Arial, sans-serif';g.fillStyle=teal;g.fillText('MAGIC BAG PINBALL',494,231,380);
 g.font='bold 18px Arial, sans-serif';g.fillStyle=ink;g.fillText('FLIP • BOUNCE • MAKE MISCHIEF',487,276,390);
 g.restore();return canvas;
}

export function pinballPicture(canvas,run={},reduced=false){
 const g=canvas.getContext('2d'),p=pinballTable,W=p.width,H=p.height;
 g.save();g.scale(canvas.width/W,canvas.height/H);g.lineCap='round';g.lineJoin='round';
 g.fillStyle=ink;g.fillRect(0,0,W,H);
 g.fillStyle='#ddb46a';g.fillRect(13,14,W-26,H-28);
 g.fillStyle=cream;g.fillRect(23,24,343,H-48);
 // Restrained painted sunbursts remain static underneath the moving hardware.
 for(let i=0;i<18;i++){
  const a=i*Math.PI/9,b=a+.055;
  polygon(g,[[198,428],[198+Math.cos(a)*205,428+Math.sin(a)*205],[198+Math.cos(b)*205,428+Math.sin(b)*205]],i%2?'#efdca9':'#e7d8ad');
 }
 g.fillStyle='#e7cf9a';g.fillRect(367,55,32,647);
 g.textAlign='center';g.textBaseline='middle';g.font='bold 20px Georgia, serif';g.fillStyle=red;g.fillText('FELIX THE CAT',200,29,320);
 g.font='bold 12px Arial, sans-serif';g.fillStyle=teal;g.fillText('LIGHT F E L I X FOR A MAGIC BAG BONUS',198,184,314);
 for(const [x,y,r] of [[61,251,10],[333,264,11],[53,362,8],[332,392,9],[110,437,6],[287,446,7]])star(g,x,y,r,y%2?red:gold);
 drawFelix(g,198,437,135);
 g.textAlign='center';g.font='bold 16px Georgia, serif';g.fillStyle=teal;g.fillText('MAGIC BAG',198,521,175);
 g.font='bold 11px Arial, sans-serif';g.fillStyle=ink;g.fillText('THREE BALLS • ONE LUCKY CAT',198,543,230);
 // Every wall, sling and flipper is drawn at its actual physics coordinates.
 for(const w of p.walls){line(g,[w.a,w.b],'#233c42',9);line(g,[w.a,w.b],'#b6c1b5',5);line(g,[w.a,w.b],'#f5f3d4',1.5)}
 for(const t of p.targets){
  const lit=!!run.targetHits?.[p.targets.indexOf(t)],flash=!reduced&&(run.hits?.[t.id]||0)>0;
  ellipse(g,t.x,t.y,t.radius+5,t.radius+5,ink);
  ellipse(g,t.x,t.y,t.radius+2,t.radius+2,flash?'#fffbe3':lit?gold:'#bfcab1');
  ellipse(g,t.x,t.y,t.radius-2,t.radius-2,lit?'#ffd75d':'#f7edcd');
  g.fillStyle=lit?red:teal;g.font='bold 16px Georgia, serif';g.fillText(t.letter,t.x,t.y+1);
 }
 for(const b of p.bumpers){
  const flash=!reduced&&(run.hits?.[b.id]||0)>0;
  ellipse(g,b.x+2,b.y+5,b.radius+6,b.radius+6,'#82694f');
  ellipse(g,b.x,b.y,b.radius+4,b.radius+4,ink);
  ellipse(g,b.x,b.y,b.radius+1,b.radius+1,flash?'#fff8b8':gold);
  ellipse(g,b.x,b.y,b.radius-4,b.radius-4,b.id==='bag-bumper'?cream:red);
  if(b.id==='bag-bumper')magicBag(g,b.x,b.y+2,34);
  else{star(g,b.x,b.y,b.radius-8,cream);g.fillStyle=ink;g.font='bold 10px Arial, sans-serif';g.fillText('100',b.x,b.y+1)}
  g.strokeStyle='#fff2b9';g.lineWidth=2;g.beginPath();g.arc(b.x-1,b.y-1,b.radius-1,Math.PI*1.1,Math.PI*1.75);g.stroke();
 }
 for(const sling of p.slings){
  const flash=!reduced&&(run.hits?.[sling.id]||0)>0;
  polygon(g,sling.points,ink);line(g,[...sling.points,sling.points[0]],'#afbaa9',6);
  const cx=sling.points.reduce((s,v)=>s+v[0],0)/3,cy=sling.points.reduce((s,v)=>s+v[1],0)/3;
  polygon(g,sling.points.map(([x,y])=>[cx+(x-cx)*.80,cy+(y-cy)*.8]),flash?gold:teal);
  star(g,cx,cy+2,10,cream);
 }
 const multiplier=Math.max(1,run.multiplier||1);
 for(let i=1;i<=3;i++){
  ellipse(g,146+i*26,575,9,9,ink);ellipse(g,146+i*26,575,6,6,multiplier>=i?gold:'#798c7e');
  g.font='bold 8px Arial, sans-serif';g.fillStyle=multiplier>=i?ink:cream;g.fillText(i+'×',146+i*26,575);
 }
 p.flippers.forEach((f,i)=>{
  const angle=run.flippers?.[i]?.angle??f.rest,[x,y]=f.pivot,end=[x+Math.cos(angle)*f.length,y+Math.sin(angle)*f.length];
  line(g,[[x+1,y+4],[end[0]+1,end[1]+4]],'#a58a68',f.radius*2+6);
  line(g,[[x,y],end],ink,f.radius*2+4);line(g,[[x,y],end],cream,f.radius*2);
  line(g,[[x+Math.cos(angle)*9,y+Math.sin(angle)*9],[end[0]-Math.cos(angle)*6,end[1]-Math.sin(angle)*6]],red,4);
  ellipse(g,x,y,4,4,gold);
 });
 // The steel ball is a crisp high-contrast disk, without extra glow textures.
 const ball=run.ball||p.launch;
 if(run.status!=='over'&&Number.isFinite(ball.x)&&Number.isFinite(ball.y)){
  ellipse(g,ball.x+2,ball.y+3,p.ballRadius,p.ballRadius,'#8e795c');
  ellipse(g,ball.x,ball.y,p.ballRadius,p.ballRadius,ink);
  const shine=g.createRadialGradient(ball.x-3,ball.y-3,1,ball.x,ball.y,p.ballRadius);
  shine.addColorStop(0,'#ffffff');shine.addColorStop(.37,'#f3f4df');shine.addColorStop(.72,'#a2b8b8');shine.addColorStop(1,'#4c7079');
  ellipse(g,ball.x,ball.y,p.ballRadius-1,p.ballRadius-1,shine);
 }
 g.save();g.translate(383,421);g.rotate(-Math.PI/2);g.font='bold 12px Arial, sans-serif';g.fillStyle=teal;g.fillText('MAGIC BAG LAUNCH',0,0);g.restore();
 g.fillStyle=ink;g.fillRect(81,679,265,25);g.fillStyle=cream;g.font='bold 12px Arial, sans-serif';
 const status=run.status||'ready';
 const apron=status==='over'?'GAME OVER':status==='drained'?'NEXT BALL':status==='playing'?'KEEP THE MAGIC ALIVE':'SPACE TO LAUNCH';
 g.fillText(apron,213,692,248);
 g.restore();return canvas;
}
