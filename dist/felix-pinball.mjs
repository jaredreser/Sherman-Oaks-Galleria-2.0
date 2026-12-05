import {pinballTable as table} from './felix-pinball-plan.mjs';
import {pinballPicture} from './felix-pinball-art.mjs';

const clamp=(value,lo,hi)=>Math.max(lo,Math.min(hi,value));
const approach=(value,target,step)=>value+clamp(target-value,-step,step);
const serve=()=>({x:table.launch.x,y:table.launch.y,vx:0,vy:0});
export function newPinballGame(){
 return {ball:serve(),flippers:table.flippers.map(f=>({angle:f.rest,velocity:0})),
  score:0,ballNumber:1,ballsTotal:3,status:'ready',started:false,time:0,ballAge:0,
  hits:{},cooldowns:{},targetHits:table.targets.map(()=>false),letterReset:0,multiplier:1,bonus:0,
  lastMessage:'Launch a ball, then keep it in play with both flippers.',
  announcement:'Three balls. Press Space or Launch ball to begin.'};
}
export function launchPinball(run){
 if(!run||!['ready','drained'].includes(run.status))return false;
 if(run.status==='drained')run.ballNumber++;
 run.ball=serve();run.ball.vy=-table.launch.speed;run.status='playing';run.started=true;run.ballAge=0;
 run.lastMessage='Ball '+run.ballNumber+' launched';
 run.announcement='Ball '+run.ballNumber+' of '+run.ballsTotal+'. Use A and D or the left and right arrows for the flippers.';
 return true;
}
function recordHit(run,id,points,message){
 if(run.cooldowns[id]>0)return false;
 run.cooldowns[id]=.12;run.hits[id]=.19;
 const award=points*run.multiplier;run.score+=award;
 run.lastMessage=message+' +'+award;return true;
}
function segmentContact(ball,a,b,radius,restitution=1,surface={x:0,y:0}){
 const dx=b[0]-a[0],dy=b[1]-a[1],length=dx*dx+dy*dy;
 const fraction=clamp(((ball.x-a[0])*dx+(ball.y-a[1])*dy)/length,0,1);
 const px=a[0]+dx*fraction,py=a[1]+dy*fraction;
 let nx=ball.x-px,ny=ball.y-py,distance=Math.hypot(nx,ny);
 if(distance>=radius)return null;
 if(distance<1e-7){
  nx=-dy;ny=dx;distance=Math.hypot(nx,ny);
  if(nx*(ball.vx-surface.x)+ny*(ball.vy-surface.y)>0){nx=-nx;ny=-ny}
 }
 nx/=distance;ny/=distance;
 ball.x=px+nx*(radius+.015);ball.y=py+ny*(radius+.015);
 const impact=(ball.vx-surface.x)*nx+(ball.vy-surface.y)*ny;
 if(impact<0){ball.vx-=(1+restitution)*impact*nx;ball.vy-=(1+restitution)*impact*ny}
 return {nx,ny,impact,fraction};
}
function circleContact(ball,item,restitution){
 const dx=ball.x-item.x,dy=ball.y-item.y,distance=Math.hypot(dx,dy),reach=table.ballRadius+item.radius;
 if(distance>=reach)return null;
 const nx=distance>1e-7?dx/distance:0,ny=distance>1e-7?dy/distance:-1;
 ball.x=item.x+nx*(reach+.015);ball.y=item.y+ny*(reach+.015);
 const impact=ball.vx*nx+ball.vy*ny;
 if(impact<0){ball.vx-=(1+restitution)*impact*nx;ball.vy-=(1+restitution)*impact*ny}
 return {nx,ny,impact};
}
function impulseOut(ball,contact,speed){
 const along=ball.vx*contact.nx+ball.vy*contact.ny,boost=Math.max(0,speed-along);
 ball.vx+=contact.nx*boost;ball.vy+=contact.ny*boost;
}
function drain(run){
 run.ball.vx=run.ball.vy=0;run.multiplier=1;run.targetHits.fill(false);run.letterReset=0;
 run.status=run.ballNumber>=run.ballsTotal?'over':'drained';
 run.lastMessage=run.status==='over'?'Game over':'Ball drained';
 run.announcement=run.status==='over'?'Game over. '+run.score+' points. Press Space or New game to play again.':
  'Ball '+run.ballNumber+' drained. '+(run.ballsTotal-run.ballNumber)+' ball'+(run.ballNumber===1?'s':'')+' left. Press Space or Launch ball.';
}
function physicsStep(run,input,dt){
 run.time+=dt;run.ballAge+=dt;
 for(const list of [run.hits,run.cooldowns])for(const id in list){list[id]=Math.max(0,list[id]-dt)}
 if(run.letterReset>0){run.letterReset=Math.max(0,run.letterReset-dt);if(run.letterReset===0)run.targetHits.fill(false)}
 const ball=run.ball;
 const movingFlippers=table.flippers.map((flipper,i)=>{
  const state=run.flippers[i],held=!!input[flipper.id],before=state.angle;
  state.angle=approach(before,held?flipper.active:flipper.rest,dt*(held?14:9));
  state.velocity=(state.angle-before)/dt;
  return {flipper,state,end:[flipper.pivot[0]+Math.cos(state.angle)*flipper.length,flipper.pivot[1]+Math.sin(state.angle)*flipper.length]};
 });
 ball.vy+=table.gravity*dt;
 const drag=Math.exp(-.035*dt);ball.vx*=drag;ball.vy*=drag;
 ball.x+=ball.vx*dt;ball.y+=ball.vy*dt;
 // Re-entering the shooter lane does not cost a ball. Its spring waits for a
 // deliberate new launch, rather than trapping the ball below the divider.
 if(ball.x>374&&ball.y>679&&ball.vy>0&&run.ballAge>1){
  run.ball=serve();run.status='ready';run.announcement='Ball returned to the launcher. Press Space or Launch ball to shoot again.';return;
 }
 if(ball.y>table.height+table.ballRadius){drain(run);return}
 for(const wall of table.walls)segmentContact(ball,wall.a,wall.b,table.ballRadius,.82);
 for(const bumper of table.bumpers){
  const contact=circleContact(ball,bumper,.95);
  if(contact&&contact.impact<0&&recordHit(run,bumper.id,bumper.points,bumper.id==='bag-bumper'?'Magic Bag':'Pop bumper')){
   impulseOut(ball,contact,390);
   // A tiny tangential kick avoids a perfectly vertical, endless bumper orbit.
   const tangent=Math.sin(run.time*7.1+bumper.x)*12;ball.vx-=contact.ny*tangent;ball.vy+=contact.nx*tangent;
  }
 }
 for(const sling of table.slings){
  for(let i=0;i<sling.points.length;i++){
   const contact=segmentContact(ball,sling.points[i],sling.points[(i+1)%sling.points.length],table.ballRadius,.92);
   if(contact&&contact.impact<0&&recordHit(run,sling.id,sling.value,'Slingshot')){
    // Slightly varied rubber kicks avoid a self-sustaining mirror orbit
    // between the slings. The ball still needs real flipper saves below.
    impulseOut(ball,contact,290+80*Math.sin(run.time*5.3+(sling.id==='left-sling'?0:1.7)));
    const tangent=70*Math.cos(run.time*3.7);ball.vx-=contact.ny*tangent;ball.vy+=contact.nx*tangent;
   }
  }
 }
 for(const {flipper,state,end} of movingFlippers){
  const dx=end[0]-flipper.pivot[0],dy=end[1]-flipper.pivot[1];
  const u=clamp(((ball.x-flipper.pivot[0])*dx+(ball.y-flipper.pivot[1])*dy)/(flipper.length*flipper.length),0,1);
  const surface={x:-state.velocity*dy*u,y:state.velocity*dx*u};
  segmentContact(ball,flipper.pivot,end,table.ballRadius+flipper.radius,.77,surface);
 }
 for(let i=0;i<table.targets.length;i++){
  const target=table.targets[i];
  if(run.letterReset>0||run.targetHits[i]||Math.hypot(ball.x-target.x,ball.y-target.y)>table.ballRadius+target.radius)continue;
  run.targetHits[i]=true;recordHit(run,target.id,target.points,'Letter '+target.letter);
  if(run.targetHits.every(Boolean)){
   const award=1000*run.multiplier;run.score+=award;run.bonus+=award;run.multiplier=Math.min(5,run.multiplier+1);run.letterReset=1.2;
   run.lastMessage='FELIX! Magic Bag bonus +'+award+' · '+run.multiplier+'×';run.announcement=run.lastMessage;
  }
 }
 const speed=Math.hypot(ball.vx,ball.vy);
 if(speed>1150){ball.vx*=1150/speed;ball.vy*=1150/speed}
 // The continuous side rails and small substeps keep this clamp a last-resort
 // numerical guard. The open bottom remains a real drain.
 ball.x=clamp(ball.x,table.ballRadius,table.width-table.ballRadius);
 ball.y=Math.max(table.ballRadius,ball.y);
}
export function stepPinball(run,input={},dt=0){
 if(!run||run.status!=='playing'||!Number.isFinite(dt)||dt<=0)return run;
 const elapsed=Math.min(.1,dt),steps=Math.max(1,Math.ceil(elapsed*240)),step=elapsed/steps;
 for(let i=0;i<steps&&run.status==='playing';i++)physicsStep(run,input,step);
 return run;
}

// The animation belongs only to the open game panel. Hidden tabs and window
// blur pause the ball and release the held flippers, so returning is safe.
export function createFelixPinball($,onPlay=()=>{}){
 const section=$('pinball-content'),canvas=$('pinball-screen'),launch=$('pinball-launch');
 const score=$('pinball-score'),message=$('pinball-message'),held=new Set(),pointers=new Map();
 const reduced=!!window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
 const storageKey='galleria.felix-pinball.best';
 let run=newPinballGame(),opened=false,paused=false,frame=0,last=0,best=0,lastScore='',lastMessage='';
 try{best=Math.max(0,Number(localStorage.getItem(storageKey))||0)}catch{}
 const input=()=>({left:held.has('KeyA')||held.has('ArrowLeft')||held.has('left')||[...pointers.values()].includes('left'),
  right:held.has('KeyD')||held.has('ArrowRight')||held.has('right')||[...pointers.values()].includes('right')});
 function cancel(){if(frame)cancelAnimationFrame(frame);frame=0;last=0}
 function release(){held.clear();pointers.clear()}
 function keepBest(){
  if(run.score<=best)return;
  best=run.score;try{localStorage.setItem(storageKey,String(best))}catch{}
 }
 function paint(){
  pinballPicture(canvas,run,reduced);
  const value='SCORE '+String(run.score).padStart(6,'0')+'   ·   BALL '+run.ballNumber+' / '+run.ballsTotal+'   ·   '+run.multiplier+'×   ·   BEST '+Math.max(best,run.score);
  if(value!==lastScore){score.textContent=value;lastScore=value}
  const note=paused?'Paused. Return to the game to continue.':run.announcement;
  if(note!==lastMessage){message.textContent=note;lastMessage=note}
  launch.disabled=run.status==='playing';launch.textContent=run.status==='over'?'New game':'Launch ball';
  for(const side of ['left','right'])$('pinball-'+side).setAttribute('aria-pressed',String(input()[side]));
 }
 function finishBall(){
  cancel();release();
  if(run.status==='over')keepBest();
  paint();launch.focus({preventScroll:true});
 }
 function tick(time){
  frame=0;
  if(!opened||paused||document.hidden||section.hidden){last=0;return}
  stepPinball(run,input(),last?(time-last)/1000:0);last=time;paint();
  if(run.status!=='playing'){finishBall();return}
  frame=requestAnimationFrame(tick);
 }
 function schedule(){if(opened&&!paused&&!document.hidden&&!section.hidden&&run.status==='playing'&&!frame)frame=requestAnimationFrame(tick)}
 function start(){
  if(!opened||section.hidden||paused||document.hidden||run.status==='playing')return;
  if(run.status==='over')run=newPinballGame();
  const first=!run.started;
  if(!launchPinball(run))return;
  if(first)onPlay();canvas.focus({preventScroll:true});last=0;paint();schedule();
 }
 function pause(){if(!opened)return;paused=true;cancel();release();paint()}
 function resume(){
  if(!opened||document.hidden||section.hidden)return;
  if(paused){paused=false;last=0}
  paint();schedule();
 }
 function close(){if(opened)keepBest();opened=false;paused=false;cancel();release()}
 function ready(){close();run=newPinballGame();opened=true;lastScore=lastMessage='';paint()}
 launch.addEventListener('click',start);
 section.addEventListener('keydown',event=>{
  if(!opened||section.hidden||event.ctrlKey||event.metaKey||event.altKey)return;
  if(['ArrowLeft','ArrowRight','KeyA','KeyD'].includes(event.code)){
   event.preventDefault();resume();held.add(event.code);paint();return;
  }
  if(event.code==='Space'){
   // Native buttons already synthesize clicks for Space. All other elements
   // launch directly, without scrolling the page or accidentally double-firing.
   if(event.target===launch)return;
   event.preventDefault();if(!event.repeat){resume();start()}
  }
 });
 window.addEventListener('keyup',event=>{if(held.delete(event.code)&&opened)paint()});
 window.addEventListener('blur',pause);window.addEventListener('focus',resume);
 document.addEventListener('visibilitychange',()=>document.hidden?pause():resume());
 for(const side of ['left','right']){
  const button=$('pinball-'+side);
  button.addEventListener('pointerdown',event=>{
   if(!opened||section.hidden)return;event.preventDefault();resume();
   button.setPointerCapture?.(event.pointerId);pointers.set(event.pointerId,side);paint();
  });
  const lift=event=>{if(pointers.delete(event.pointerId)&&opened)paint()};
  for(const name of ['pointerup','pointercancel','lostpointercapture'])button.addEventListener(name,lift);
  button.addEventListener('keydown',event=>{
   if(!opened||!['Space','Enter'].includes(event.code))return;event.preventDefault();event.stopPropagation();resume();held.add(side);paint();
  });
  button.addEventListener('keyup',event=>{if(['Space','Enter'].includes(event.code)){event.preventDefault();event.stopPropagation();held.delete(side);paint()}});
  button.addEventListener('blur',()=>{held.delete(side);for(const [id,value] of pointers)if(value===side)pointers.delete(id);if(opened)paint()});
 }
 return {ready,close};
}
