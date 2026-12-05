import assert from 'node:assert/strict';
import {pinballTable as table} from '../dist/felix-pinball-plan.mjs';
import {newPinballGame,launchPinball,stepPinball} from '../dist/felix-pinball.mjs';
const tick=(run,controls,seconds,rate=120)=>{for(let i=0;i<Math.round(seconds*rate)&&run.status==='playing';i++)stepPinball(run,controls,1/rate)};
const ready=newPinballGame(),initial=JSON.stringify(ready);
stepPinball(ready,{left:true},1);assert.equal(JSON.stringify(ready),initial,'An unlaunched table has no hidden simulation.');
assert(launchPinball(ready));assert(!launchPinball(ready),'A second press cannot relaunch an active ball.');
let leftShooter=false,minY=ready.ball.y;
for(let i=0;i<1200&&ready.status==='playing';i++){
 stepPinball(ready,{},1/120);leftShooter||=ready.ball.x<360;minY=Math.min(minY,ready.ball.y);
}
assert(leftShooter,'The real launch impulse and curved rail must deliver the ball to the main table.');
assert(minY<100,'The spring launches to the top arch.');
const free=newPinballGame();launchPinball(free);Object.assign(free.ball,{x:210,y:450,vx:0,vy:0});
tick(free,{},.1);assert(free.ball.y>452&&free.ball.vy>50,'Gravity accelerates a free ball toward the drain.');

for(let side=0;side<2;side++){
 const spec=table.flippers[side],at=36;
 const point={x:spec.pivot[0]+Math.cos(spec.rest)*at,y:spec.pivot[1]+Math.sin(spec.rest)*at};
 // Place the ball just above the physical rubber, where a moving flipper can save it.
 const nx=side===0?Math.sin(spec.rest):-Math.sin(spec.rest),ny=side===0?-Math.cos(spec.rest):Math.cos(spec.rest);
 const prepare=()=>{const r=newPinballGame();launchPinball(r);Object.assign(r.ball,{x:point.x+nx*14.8,y:point.y+ny*14.8,vx:0,vy:80});return r};
 const passive=prepare(),active=prepare();stepPinball(passive,{},1/240);stepPinball(active,{[spec.id]:true},1/240);
 assert(active.ball.vy<passive.ball.vy-100,'The '+spec.id+' moving flipper must transfer physical velocity to the ball.');
 assert(active.ball.vy<0,'The '+spec.id+' flipper must propel the ball upward.');
 assert.equal(active.score,0,'Flipper buttons never award free points.');
 const stationary=prepare();Object.assign(stationary.ball,{x:198,y:430,vx:0,vy:0});tick(stationary,{[spec.id]:true},.1);
 assert.equal(stationary.score,0,'Pressing a flipper away from the ball cannot manufacture score.');
}
const bumper=newPinballGame();launchPinball(bumper);Object.assign(bumper.ball,{x:130,y:210,vx:0,vy:220});stepPinball(bumper,{},1/240);
assert.equal(bumper.score,100);assert(bumper.ball.vy< -300,'A pop bumper reflects and kicks an actual contact.');
const scoreBefore=bumper.score;stepPinball(bumper,{},1/240);assert.equal(bumper.score,scoreBefore,'Contact cooldown prevents per-frame duplicate points.');
const letters=newPinballGame();launchPinball(letters);
for(const target of table.targets){Object.assign(letters.ball,{x:target.x,y:target.y,vx:0,vy:0});stepPinball(letters,{},1/240)}
assert.equal(letters.score,1250);assert.equal(letters.multiplier,2);assert.equal(letters.bonus,1000);assert(letters.targetHits.every(Boolean));
const game=newPinballGame();
for(let number=1;number<=3;number++){
 assert(launchPinball(game));assert.equal(game.ballNumber,number);
 Object.assign(game.ball,{x:198,y:730,vx:0,vy:100});stepPinball(game,{},1/120);
 assert.equal(game.status,number===3?'over':'drained');
}
assert(!launchPinball(game));assert.equal(newPinballGame().score,0,'A fresh replay resets the score.');

// Variable frame rates follow the same substepped game with no NaNs or runaway ball speeds.
for(const rate of [30,60,144]){
 const run=newPinballGame();launchPinball(run);
 for(let frame=0;frame<rate*90;frame++){
  if(run.status==='drained'||run.status==='ready')launchPinball(run);
  if(run.status==='over')break;
  stepPinball(run,{left:frame%(rate*.7)<rate*.2,right:frame%(rate*.9)>rate*.5},1/rate);
  assert(Object.values(run.ball).every(Number.isFinite),'Ball state stays finite at '+rate+'fps.');
  assert(run.ball.x>=table.ballRadius&&run.ball.x<=table.width-table.ballRadius);
  assert(Math.hypot(run.ball.vx,run.ball.vy)<=1150.00001);
  assert(run.score>=0&&Number.isInteger(run.score));
 }
}
console.log('Felix pinball passed: real launcher delivery, gravity, independent flipper impulses, bumper scoring, FELIX bonus, three-ball drain/replay, and stable finite motion at30/60/144fps.');
