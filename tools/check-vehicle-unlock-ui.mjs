// Bounded real-DOM check and layout fixture. This is not the live 3D game.
// node tools/check-vehicle-unlock-ui.mjs OUTPUT_DIRECTORY [BACKGROUND_PNG]
import assert from 'node:assert/strict';
import {readFileSync,writeFileSync,mkdirSync} from 'node:fs';
import {resolve,dirname} from 'node:path';
import {fileURLToPath} from 'node:url';
import {createHash} from 'node:crypto';
import {createServer} from 'node:http';
import {createRequire} from 'node:module';
import {vehicleUnlockData,vehicleUnlockMessage} from '../dist/vehicle-unlock-data.mjs';
import {vehicleLocationHint} from '../dist/vehicle-location-data.mjs';
import {VEHICLE_UNLOCK_SECONDS} from '../dist/vehicle-unlock-ui.mjs';
import {DELOREAN_MESSAGE} from '../dist/time-travel.mjs';
const require=createRequire(import.meta.url),{chromium}=require('playwright');
const repository=resolve(dirname(fileURLToPath(import.meta.url)),'..');
const output=resolve(process.argv[2]||'/tmp/galleria-unlock-ui-174');
const background=process.argv[3]?resolve(process.argv[3]):null;
const rewards=['ecto-1','a-team-van','tmnt-van','kitt','jurassic-explorer','mystery-machine',
 'simpsons-sedan','inspectormobile','kaneda-bike','batmobile-1989','optimus-prime','airwolf',
 'ferris-ferrari','cobra-hiss','benny-cab','thundertank'];
const sources=JSON.parse(readFileSync(resolve(repository,'tools/reference/vehicle-unlock-years-163.json')));
assert.equal(VEHICLE_UNLOCK_SECONDS,6);
assert.equal(DELOREAN_MESSAGE,'If you want to keep traveling through time, you’ll need to find your DeLorean. Can you remember where you parked it?');
const timeCard=readFileSync(resolve(repository,'dist/index.html'),'utf8').match(/<aside id="time-travel-notice"[\s\S]*?<\/aside>/)?.[0];
assert(timeCard,'The fixture uses the actual index.html time-travel card');
assert.equal(Object.keys(vehicleUnlockData).length,20);
assert.deepEqual(Object.keys(vehicleUnlockData).filter(id=>!vehicleUnlockData[id].starter).sort(),[...rewards].sort());
for(const entry of sources.entries){
 assert.equal(entry.year,vehicleUnlockData[entry.id].year);
 assert.equal(entry.name,vehicleUnlockData[entry.id].name);
 assert(entry.sources.length&&entry.sources.every(source=>source.url.startsWith('https://')));
}
for(const id of rewards)assert.match(vehicleUnlockMessage(id),/^You unlocked the .+ \(\d{4}\)$/);
const hints=Object.fromEntries(rewards.map(id=>[id,vehicleLocationHint(id)]));
assert(Object.values(hints).every(hint=>typeof hint==='string'&&hint.length>20));
assert.equal(new Set(Object.values(hints)).size,16,'Each reward needs its own landmark clue');
for(const id of ['delorean','lafd-truck-88','angelyne-corvette','montana-realty-van','constructor','__proto__','missing'])
 assert.equal(vehicleUnlockMessage(id),'');
mkdirSync(output,{recursive:true});
const fixture=[
 '<!doctype html><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">',
 '<title>Vehicle unlock UI layout fixture</title><link rel="stylesheet" href="/dist/style.css"><link rel="stylesheet" href="/dist/vehicle-unlocks.css">',
 '<style>html,body{margin:0;width:100%;height:100%;font-family:Arial,sans-serif}#galleria-window{display:flex;flex-direction:column;height:100%;background:#d9e0cc}header,footer{box-sizing:border-box;padding:12px 16px;color:#173c31;background:#f4efdf;font-size:13px}header{font-weight:700}footer{font-size:12px}.view{position:relative;flex:1;min-height:0;overflow:hidden;background:#648e89}#walk{position:absolute;inset:0;width:100%;height:100%;background:',
 background?'url(/background.png) center / cover':'linear-gradient(135deg,#769b86,#273e4a)',
 '}.fixture-button{position:absolute;right:12px;bottom:12px;padding:12px;background:#fff;border:1px solid #244b3d}</style>',
 '<main id="galleria-window"><header>Sherman Oaks Galleria · Unlock notice layout fixture</header>',
 '<section class="view"><canvas id="walk" tabindex="0" aria-label="Movement surface"></canvas>',
 '<aside id="graphics-recovery" hidden>Recovery placeholder</aside>',
 timeCard,
 '<button class="fixture-button">Movement control</button></section><footer>Isolated UI fixture over a still image. No live 3D scene.</footer>',
 '<dialog id="panel">Reader placeholder</dialog></main>',
 '<script type="module">import {createVehicleUnlockUI} from "/dist/vehicle-unlock-ui.mjs";',
 'import {DELOREAN_MESSAGE} from "/dist/time-travel.mjs";',
 'window.fixtureBlocked=false;window.fixtureHidden=false;window.canvasClicks=0;',
 'Object.defineProperty(document,"hidden",{get:()=>window.fixtureHidden,configurable:true});',
 'window.resetUnlockUI=()=>{window.unlockUI?.destroy();window.fixtureBlocked=false;window.fixtureHidden=false;',
 'document.querySelector("#galleria-window").classList.remove("filming");document.querySelector("#panel").open=false;',
 'document.querySelector("#graphics-recovery").hidden=true;document.querySelector("#time-travel-notice").hidden=true;',
 'document.querySelector("#time-travel-message").textContent=DELOREAN_MESSAGE;document.querySelector("#time-travel-detail").textContent="";',
 'window.unlockUI=createVehicleUnlockUI({root:document.querySelector("#galleria-window"),view:document.querySelector(".view"),isBlocked:()=>window.fixtureBlocked});};',
 'document.querySelector("#walk").addEventListener("click",()=>window.canvasClicks++);',
 'window.resetUnlockUI();window.fixtureReady=true;</script>'
].join('');
const server=createServer((request,response)=>{
 const route=new URL(request.url,'http://localhost').pathname;
 if(route==='/'){response.setHeader('Content-Type','text/html');response.end(fixture);return}
 if(route==='/background.png'&&background){response.setHeader('Content-Type','image/png');response.end(readFileSync(background));return}
 if(['/dist/style.css','/dist/time-travel.mjs','/dist/vehicle-unlocks.css','/dist/vehicle-unlock-ui.mjs','/dist/vehicle-unlock-data.mjs','/dist/vehicle-location-data.mjs'].includes(route)){
  response.setHeader('Content-Type',route.endsWith('.css')?'text/css':'text/javascript');
  response.end(readFileSync(resolve(repository,'.'+route)));return;
 }
 response.statusCode=404;response.end();
});
await new Promise(ready=>server.listen(0,'127.0.0.1',ready));
let browser;
try{
 browser=await chromium.launch({headless:true,executablePath:process.env.CHROMIUM_EXECUTABLE||'/usr/bin/chromium',args:['--no-sandbox','--disable-gpu']});
 const page=await browser.newPage({viewport:{width:1200,height:720}});
 await page.goto('http://127.0.0.1:'+server.address().port+'/');
 await page.waitForFunction(()=>window.fixtureReady);
 const behavior=await page.evaluate(({rewards,hints})=>{
  const check=(condition,message)=>{if(!condition)throw new Error(message)};
  const root=document.querySelector('#galleria-window'),canvas=document.querySelector('#walk');
  const panel=document.querySelector('#panel'),recovery=document.querySelector('#graphics-recovery');
  const timeNotice=document.querySelector('#time-travel-notice');
  const notice=()=>document.querySelector('#vehicle-unlock-notice');
  const live=()=>document.querySelector('#vehicle-unlock-announcement');
  canvas.focus();const focused=document.activeElement;
  check(window.unlockUI.enqueue([{id:'ecto-1',percent:10},{id:'ecto-1',percent:10},{id:'a-team-van',percent:15},{id:'delorean'},{id:'constructor'}])===2,'Queue accepts only unique rewards');
  check(notice().hidden&&live().textContent==='','Enqueue waits for a playable frame');
  timeNotice.hidden=false;window.unlockUI.advance(60);
  check(notice().hidden&&live().textContent==='','A visible time-travel reminder holds a new reward without announcing it');
  timeNotice.hidden=true;
  window.unlockUI.advance(0);
  check(notice().dataset.vehicleId==='ecto-1'&&!notice().hidden,'First earned vehicle is displayed');
  check(notice().querySelector('.vehicle-unlock-message').textContent==='You unlocked the Ghostbusters Ecto-1 (1984)','The name/year line is preserved');
  check(notice().querySelector('.vehicle-unlock-cue').textContent===hints['ecto-1'],'The secondary line gives this vehicle’s landmark clue');
  check(notice().dataset.unlockPercent==='10','The first reward names the new ten-percent milestone');
  check(live().textContent===notice().textContent,'Visible and accessible copy match');
  check(live().getAttribute('role')==='status'&&live().getAttribute('aria-live')==='polite'&&live().getAttribute('aria-atomic')==='true','Polite atomic announcement');
  check(notice().getAttribute('aria-hidden')==='true','Visible copy does not duplicate the live region');
  window.unlockUI.advance(1);
  const blockers=[
   [()=>panel.open=true,()=>panel.open=false,'dialog'],
   [()=>recovery.hidden=false,()=>recovery.hidden=true,'recovery'],
   [()=>timeNotice.hidden=false,()=>timeNotice.hidden=true,'time-travel reminder'],
   [()=>root.classList.add('filming'),()=>root.classList.remove('filming'),'filming'],
   [()=>window.fixtureHidden=true,()=>window.fixtureHidden=false,'hidden document'],
   [()=>window.fixtureBlocked=true,()=>window.fixtureBlocked=false,'supplied blocker']
  ];
  for(const [block,unblock,label] of blockers){
   block();window.unlockUI.advance(60);check(notice().hidden,label+' hides the message');
   unblock();window.unlockUI.advance(0);check(!notice().hidden&&notice().dataset.vehicleId==='ecto-1',label+' preserves current item and dwell time');
  }
  window.unlockUI.advance(4.65);check(notice().dataset.phase==='show','Full readable interval survives pauses');
  window.unlockUI.advance(.1);check(notice().dataset.phase==='fade','Short fade begins near the end');
  window.unlockUI.advance(.26);check(notice().hidden,'First message expires after active dwell');
  window.unlockUI.advance(.2);check(notice().dataset.vehicleId==='a-team-van'&&!notice().hidden,'Next earned vehicle follows');
  check(document.activeElement===focused,'Messages never move focus');
  window.unlockUI.clear();check(notice().hidden&&live().textContent==='','Clear removes current and pending copy');
  const burst=rewards.map((id,index)=>({id,percent:10+index*5}));
  check(window.unlockUI.enqueue(burst.concat(burst))===16,'Catch-up burst is bounded to sixteen unique rewards');
  const shown=[];
  for(const expected of rewards){
   window.unlockUI.advance(.2);check(notice().dataset.vehicleId===expected&&!notice().hidden,'Catch-up preserves milestone order');
   check(notice().querySelector('.vehicle-unlock-cue').textContent===hints[expected],'Every reward shows its own concrete landmark clue');
   shown.push(notice().textContent);window.unlockUI.advance(6.01);
  }
  window.unlockUI.advance(10);check(notice().hidden,'Queue ends after the final reward');
  check(window.unlockUI.enqueue(burst)===0,'Repeated snapshots cannot replay shown rewards');
  check(!root.querySelector('#vehicle-unlock-notice button,#vehicle-unlock-notice a,#vehicle-unlock-notice input'),'No interactive popup controls');
  window.unlockUI.destroy();
  check(!notice()&&!live(),'Destroy removes only the notice nodes');
  check(window.unlockUI.enqueue(burst)===0&&!window.unlockUI.advance(10),'Destroyed queue is inert');
  window.resetUnlockUI();
  return {status:'pass',activeSeconds:6,catchUpMessages:shown,blockers:blockers.map(item=>item[2]),heldBeforeFirstAnnouncement:true,focusPreserved:true};
 },{rewards,hints});
 const screenshots=[];
 for(const [name,viewport,reducedMotion] of [
  ['desktop',{width:1200,height:720},'no-preference'],
  ['mobile',{width:320,height:568},'reduce']
 ]){
  await page.setViewportSize(viewport);await page.emulateMedia({reducedMotion});
  await page.evaluate(()=>{window.resetUnlockUI();window.unlockUI.enqueue([{id:'tmnt-van',percent:20}]);window.unlockUI.advance(0)});
  const layout=await page.evaluate(()=>{
   const node=document.querySelector('#vehicle-unlock-notice'),text=node.querySelector('.vehicle-unlock-message'),cue=node.querySelector('.vehicle-unlock-cue');
   const n=node.getBoundingClientRect(),v=document.querySelector('.view').getBoundingClientRect(),t=text.getBoundingClientRect(),c=cue.getBoundingClientRect(),css=getComputedStyle(node);
   const messageStyle=getComputedStyle(text),cueStyle=getComputedStyle(cue);
   return {color:css.color,pointerEvents:css.pointerEvents,textAlign:css.textAlign,transition:css.transitionDuration,
    centerError:[Math.abs((n.left+n.width/2)-(v.left+v.width/2)),Math.abs((n.top+n.height/2)-(v.top+v.height/2))],
    contentCenterError:[Math.abs((t.left+t.width/2)-(v.left+v.width/2)),Math.abs((t.top+c.bottom)/2-(v.top+v.height/2))],
    textWithinView:t.left>=v.left&&t.right<=v.right&&t.top>=v.top&&t.bottom<=v.bottom,
    cueWithinView:c.left>=v.left&&c.right<=v.right&&c.top>=v.top&&c.bottom<=v.bottom,
    messageColor:messageStyle.color,cueColor:cueStyle.color,messageFont:parseFloat(messageStyle.fontSize),cueFont:parseFloat(cueStyle.fontSize),cueGap:c.top-t.bottom,
    horizontalOverflow:document.documentElement.scrollWidth>innerWidth,
    centerElement:document.elementFromPoint(v.left+v.width/2,v.top+v.height/2)?.id};
  });
  assert.equal(layout.color,'rgb(255, 255, 255)');assert.equal(layout.pointerEvents,'none');
  assert.equal(layout.textAlign,'center');assert(layout.centerError.every(error=>error<1));
  assert(layout.contentCenterError.every(error=>error<1));
  assert.equal(layout.messageColor,'rgb(255, 255, 255)');assert.equal(layout.cueColor,'rgb(255, 255, 255)');
  assert(layout.cueFont<layout.messageFont&&layout.cueGap>=10);
  assert(layout.textWithinView&&layout.cueWithinView&&!layout.horizontalOverflow);assert.equal(layout.centerElement,'walk');
  if(reducedMotion==='reduce')assert.equal(layout.transition,'0s');
  const file=resolve(output,'unlock-'+name+'.png');await page.screenshot({path:file});
  screenshots.push({name,file,viewport,reducedMotion,layout,sha256:createHash('sha256').update(readFileSync(file)).digest('hex')});
 }
 // Use the real card and stylesheet at the narrowest requested viewport.
 // An already visible reward keeps its remaining dwell while this card reads.
 await page.evaluate(()=>{
  window.resetUnlockUI();window.unlockUI.enqueue([{id:'tmnt-van',percent:20}]);window.unlockUI.advance(0);window.unlockUI.advance(1);
  document.querySelector('#walk').focus();document.querySelector('#time-travel-notice').hidden=false;window.unlockUI.advance(30);
 });
 const reminderLayout=await page.evaluate(()=>{
  const card=document.querySelector('#time-travel-notice'),copy=document.querySelector('#time-travel-message'),detail=document.querySelector('#time-travel-detail');
  const c=card.getBoundingClientRect(),t=copy.getBoundingClientRect(),v=document.querySelector('.view').getBoundingClientRect();
  return {text:copy.textContent,detail:detail.textContent,role:card.getAttribute('role'),ariaLive:card.getAttribute('aria-live'),
   cardWithinView:c.left>=v.left&&c.right<=v.right&&c.top>=v.top&&c.bottom<=v.bottom,
   textWithinCard:t.left>=c.left&&t.right<=c.right&&t.top>=c.top&&t.bottom<=c.bottom,
   clippedText:copy.scrollWidth>copy.clientWidth||copy.scrollHeight>copy.clientHeight,
   horizontalOverflow:document.documentElement.scrollWidth>innerWidth,
   rewardHidden:document.querySelector('#vehicle-unlock-notice').hidden,focusId:document.activeElement?.id,
   cardRect:{x:c.x,y:c.y,width:c.width,height:c.height},messageRect:{x:t.x,y:t.y,width:t.width,height:t.height}};
 });
 assert.equal(reminderLayout.text,DELOREAN_MESSAGE);assert.equal(reminderLayout.detail,'');
 assert.equal(reminderLayout.role,'status');assert.equal(reminderLayout.ariaLive,'polite');
 assert(reminderLayout.cardWithinView&&reminderLayout.textWithinCard&&!reminderLayout.clippedText&&!reminderLayout.horizontalOverflow);
 assert(reminderLayout.rewardHidden);assert.equal(reminderLayout.focusId,'walk');
 const reminderFile=resolve(output,'time-reminder-mobile.png');await page.screenshot({path:reminderFile});
 const resumed=await page.evaluate(()=>{
  document.querySelector('#time-travel-notice').hidden=true;window.unlockUI.advance(0);
  const notice=document.querySelector('#vehicle-unlock-notice');window.unlockUI.advance(4.65);
  return {visible:!notice.hidden,id:notice.dataset.vehicleId,phase:notice.dataset.phase};
 });
 assert.deepEqual(resumed,{visible:true,id:'tmnt-van',phase:'show'});
 const timeReminder={file:reminderFile,viewport:{width:320,height:568},layout:reminderLayout,resumed,
  markupSource:'dist/index.html #time-travel-notice',stylesheet:'dist/style.css',messageSource:'dist/time-travel.mjs DELOREAN_MESSAGE',
  sha256:createHash('sha256').update(readFileSync(reminderFile)).digest('hex')};
 const receipt={release:174,status:'pass',kind:'Isolated Chromium UI fixture',behavior,screenshots,
  timeReminder,
  background:background?{file:background,sha256:createHash('sha256').update(readFileSync(background)).digest('hex'),kind:'Prior native still used only as fixture background'}:null,
  runtimeFiles:Object.fromEntries(['dist/vehicle-unlock-ui.mjs','dist/vehicle-unlocks.css','dist/vehicle-unlock-data.mjs','dist/vehicle-location-data.mjs','dist/time-travel.mjs','dist/style.css','dist/index.html'].map(file=>[file,createHash('sha256').update(readFileSync(resolve(repository,file))).digest('hex')])),
  metadata:{total:20,rewards:16,starters:4,sourceReceipt:'tools/reference/vehicle-unlock-years-163.json'},
  limitations:['The actual production UI module, metadata and CSS are exercised in a small document, not the complete walkthrough.','The optional background is a native still image. These screenshots do not establish live 3D integration, driving or frame rate.']};
 writeFileSync(resolve(output,'vehicle-unlock-ui-174.json'),JSON.stringify(receipt,null,2)+'\n');
 console.log(JSON.stringify({status:'pass',rewards:16,blockingCases:6,screenshots:[...screenshots.map(item=>item.file),timeReminder.file],receipt:resolve(output,'vehicle-unlock-ui-174.json')},null,2));
}finally{await browser?.close();await new Promise(done=>server.close(done))}
