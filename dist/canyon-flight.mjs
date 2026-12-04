// Original single-stick time trial for the motion simulator in Time-Out.
const course=[-.25,.53,.19,-.65,-.34,.46,.72,-.17],secondsPerGate=3;
const clamp=(value,lo,hi)=>Math.max(lo,Math.min(hi,value));
export function newFlight(){
 return {time:0,x:0,velocity:0,bank:0,gate:0,hits:0,score:0,last:''};
}
export function flyCanyon(run,input,dt){
 if(run.gate>=course.length)return;
 const oldGate=run.gate;
 // Substeps keep steering consistent when the browser misses a frame.
 for(let left=Math.min(.1,Math.max(0,dt));left>.00001;){
  const step=Math.min(left,1/120);left-=step;
  const ease=1-Math.exp(-8*step);
  run.velocity+=(clamp(input,-1,1)*1.15-run.velocity)*ease;
  run.x=clamp(run.x+run.velocity*step,-1,1);
  run.bank+=(input-run.bank)*ease;run.time+=step;
  if(run.time+.000001>=(run.gate+1)*secondsPerGate){
   const miss=Math.abs(run.x-course[run.gate]);run.gate++;
   if(miss<.29){
    const pts=200+Math.round(100*(1-miss/.29));run.score+=pts;run.hits++;
    run.last='Gate '+run.gate+' clear  +'+pts;
   }else run.last='Gate '+run.gate+' missed';
   if(run.gate===course.length)break;
  }
 }
 return oldGate!==run.gate;
}
const W=420,H=242,horizon=71,heliY=182;
function polygon(g,color,points){
 g.fillStyle=color;g.beginPath();for(let i=0;i<points.length;i+=2){
  if(i===0)g.moveTo(points[i],points[i+1]);else g.lineTo(points[i],points[i+1]);
 }
 g.closePath();g.fill();
}
function landPath(g,run,side){
 const palette=side<0?['#874954','#a55b50','#c1775c']:['#b86b54','#ce8662','#e7a66c'];
 // Adjacent cliffs use the same winding points to stay joined as the canyon scrolls.
 const travel=run.time*.80,segment=Math.floor(travel),phase=travel-segment;
 const slices=[];
 for(let i=15;i>=0;i--){
  const k=segment+i,depth=i-phase,scale=1/(1+Math.max(-.48,depth)*.39);
  const bend=47*Math.sin(k*.64)+19*Math.sin(k*.31),wall=161+28*Math.sin(k*1.42+side);
  const x=W/2+(bend+side*wall-run.x*58)*scale;
  const y=horizon+118*scale,ledge=43+23*Math.sin(k*.87+side);
  slices.push({x,y,top:y-ledge*scale,tip:x+side*11*scale,k});
 }
 for(let i=1;i<slices.length;i++){
  const a=slices[i-1],b=slices[i],edge=side<0?-5:W+5;
  polygon(g,palette[0],[a.x,a.y,b.x,b.y,edge,b.y,edge,a.y]);
  polygon(g,palette[(b.k%2)+1],[a.tip,a.top,b.tip,b.top,b.x,b.y,a.x,a.y]);
  polygon(g,palette[1],[a.tip,a.top,b.tip,b.top,edge,b.top,edge,a.top]);
 }
}
function drawHelicopter(g,run,reduced){
 g.save();g.translate(W/2+run.x*96,heliY);g.rotate(run.bank*(reduced?.03:.21));
 g.strokeStyle='#142f39';g.lineWidth=2;
 for(const x of [-13,13]){g.beginPath();g.moveTo(x*.6,4);g.lineTo(x,13);g.lineTo(x+5,13);g.stroke()}
 polygon(g,'#234453',[-11,-5,-8,-13,7,-13,14,-6,12,5,4,10,-8,7,-13,1]);
 polygon(g,'#85c9c6',[-8,-9,-5,-13,5,-13,9,-8,7,-4,-7,-4]);
 polygon(g,'#eda052',[-12,-1,13,-1,12,3,-12,3]);
 g.fillStyle='#283742';g.fillRect(-1,-18,2,8);
 const reach=reduced?30:17+15*Math.abs(Math.cos(20*run.time));
 g.fillRect(-reach,-19,reach*2,2);g.fillStyle='#d7c9a3';g.fillRect(-reach,-19,5,2);
 g.restore();
}
export function canyonPicture(canvas,run,reduced=false){
 const g=canvas.getContext('2d');
 g.save();g.scale(canvas.width/W,canvas.height/H);
 g.fillStyle='#628b9a';g.fillRect(0,0,W,H);g.fillStyle='#a6c7bf';g.fillRect(0,34,W,40);
 g.fillStyle='#ffe29a';g.beginPath();g.arc(308,41,15,0,Math.PI*2);g.fill();
 polygon(g,'#918389',[0,80,0,63,30,61,43,45,69,46,78,60,116,68,156,49,188,50,202,64,238,67,261,49,284,47,298,60,345,66,368,54,401,51,420,61,420,80]);
 g.fillStyle='#d9a773';g.fillRect(0,horizon,W,H-horizon);
 const width=14+7*Math.sin(run.time*.53),bend=32*Math.sin(run.time*.38)-run.x*46;
 polygon(g,'#74a6a6',[208,horizon,212,horizon,225+bend,100,183+bend,125,250+bend,158,279+bend+width,H,240+bend-width,H,226+bend,164,172+bend,126,217+bend,99]);
 landPath(g,run,-1);landPath(g,run,1);
 for(let i=Math.min(course.length-1,run.gate+3);i>=run.gate;i--){
  const dist=(i+1)*secondsPerGate-run.time,scale=1/(1+dist*.91);
  const cx=W/2+course[i]*96*scale-run.x*35*(1-scale),cy=horizon+(heliY-horizon)*scale;
  g.beginPath();g.ellipse(cx,cy,28*scale,23*scale,0,0,Math.PI*2);
  g.lineWidth=Math.max(3,8*scale);g.strokeStyle='#755047';g.stroke();
  g.lineWidth=Math.max(1,4*scale);g.strokeStyle=i===run.gate?'#ffe16c':'#f2bc75';g.stroke();
  if(i===run.gate){g.fillStyle='#fff3b7';g.fillRect(cx-2,cy-23*scale-4,4,4)}
 }
 drawHelicopter(g,run,reduced);
 g.fillStyle='#152e38';g.fillRect(0,0,W,20);g.fillRect(0,H-18,W,18);
 g.font='bold 11px monospace';g.fillStyle='#f6d795';g.textAlign='left';g.fillText('THUNDER BLADE',10,14);
 g.textAlign='center';g.fillStyle='#c5e3d4';g.fillText('GATE '+Math.min(course.length,run.gate+1)+' / '+course.length,W/2,14);
 g.textAlign='right';g.fillStyle='#f6d795';g.fillText(Math.min(24,Math.max(0,Math.ceil(24-run.time)))+' SEC',W-10,14);
 g.textAlign='left';g.fillText(run.last||'FLY THROUGH THE GOLD RINGS',10,H-5);g.textAlign='right';g.fillText(String(run.score).padStart(4,'0')+' PTS',W-10,H-5);
 g.restore();
}
export function createCanyonGame($,seatBank){
 const display=$('canyon-screen'),start=$('canyon-start'),status=$('canyon-score');
 const storageKey='galleria.canyon-relay.best',held=new Set(),reduced=window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
 let run=newFlight(),active=false,frame=0,last=0,best=0;
 try{best=Number(localStorage.getItem(storageKey))||0}catch{}
 function scores(){return 'CHR  1450   ·   YOUR BEST  '+String(best).padStart(4,'0')}
 function suspend(){if(frame)cancelAnimationFrame(frame);frame=0;last=0;held.clear()}
 function close(){active=false;suspend();seatBank(0)}
 function paint(){canyonPicture(display,run,reduced);seatBank(reduced?0:run.bank)}
 function tick(time){
  if(!active||document.hidden){suspend();return}
  const left=held.has('ArrowLeft')||held.has('KeyA')||held.has('left');
  const right=held.has('ArrowRight')||held.has('KeyD')||held.has('right');
  const scored=flyCanyon(run,Number(right)-Number(left),last?(time-last)/1000:0);last=time;
  paint();
  if(run.gate===course.length){
   close();best=Math.max(best,run.score);
   try{localStorage.setItem(storageKey,String(best))}catch{}
   status.textContent='Course complete. '+run.hits+' of 8 gates, '+run.score+' points. '+scores();start.hidden=false;start.textContent='Fly again';start.focus();return;
  }
  if(scored)status.textContent=run.last+'. '+run.score+' points.';
  frame=requestAnimationFrame(tick);
 }
 function ready(){
  close();run=newFlight();start.hidden=false;start.textContent='Start flight';status.textContent=scores();paint();
 }
 start.onclick=()=>{if(active)return;run=newFlight();active=true;status.textContent='Flight started.';start.hidden=true;display.focus();frame=requestAnimationFrame(tick)};
 const section=$('canyon-content'),keys=['ArrowLeft','KeyA','ArrowRight','KeyD'];
 section.addEventListener('keydown',e=>{if(active&&keys.includes(e.code)){e.preventDefault();held.add(e.code)}});
 window.addEventListener('keyup',e=>held.delete(e.code));
 window.addEventListener('blur',()=>held.clear());
 document.addEventListener('visibilitychange',()=>{
  if(document.hidden)suspend();else if(active&&!frame)frame=requestAnimationFrame(tick);
 });
 for(const side of ['left','right']){
  const b=$('canyon-'+side);
  b.onpointerdown=e=>{if(!active)return;e.preventDefault();b.setPointerCapture(e.pointerId);held.add(side)};
  b.onlostpointercapture=()=>held.delete(side);
 }
 return {ready,close};
}
